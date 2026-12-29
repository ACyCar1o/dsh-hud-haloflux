# 自动把 DSH HUD 壁纸落到目标屏：优先 iPad（spacedesk 虚拟屏），否则主屏。
# Lively 的 monitor 编号写在 WallpaperLayout.json 的 LivelyScreen.Index 里，
# 换电脑 / 插拔显示器后编号会变，所以每次启动都重新读取，不再写死。
# 用法：powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\fix-wallpaper-screen.ps1
#       可选参数：-Prefer spacedesk|primary   -Library <工程路径>   -Quiet

param(
  [string]$Prefer = 'spacedesk',
  [string]$Library = '',
  [int]$WaitLively = 45,
  [switch]$Quiet
)

$ErrorActionPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public class DshDisp {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
  public struct DISPLAY_DEVICE {
    public int cb;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=32)] public string DeviceName;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=128)] public string DeviceString;
    public int StateFlags;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=128)] public string DeviceID;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=128)] public string DeviceKey;
  }
  [DllImport("user32.dll", CharSet=CharSet.Unicode)]
  public static extern bool EnumDisplayDevices(string lpDevice, uint iDevNum, ref DISPLAY_DEVICE lpDisplayDevice, uint dwFlags);
  public static List<string[]> All() {
    var res = new List<string[]>();
    var d = new DISPLAY_DEVICE(); d.cb = Marshal.SizeOf(d);
    for (uint i = 0; EnumDisplayDevices(null, i, ref d, 0); i++) {
      if ((d.StateFlags & 1) == 0) { d = new DISPLAY_DEVICE(); d.cb = Marshal.SizeOf(d); continue; }
      res.Add(new string[] { d.DeviceName, d.DeviceString });
      d = new DISPLAY_DEVICE(); d.cb = Marshal.SizeOf(d);
    }
    return res;
  }
}
"@

$log = Join-Path $PSScriptRoot 'wallpaper-screen.log'
function Log($msg) {
  $line = '[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
  Add-Content -Path $log -Value $line -Encoding UTF8
  if (-not $Quiet) { Write-Host $line }
}

$exe = 'C:\Program Files\Lively Wallpaper\Lively.exe'
if (-not (Test-Path $exe)) { Log 'Lively 未安装，跳过'; exit 0 }

$deadline = (Get-Date).AddSeconds($WaitLively)
while (-not (Get-Process Lively -ErrorAction SilentlyContinue)) {
  if ((Get-Date) -gt $deadline) { Log '等待 Lively 超时'; exit 0 }
  Start-Sleep -Seconds 2
}
Start-Sleep -Seconds 2

if (-not $Library) { $Library = Join-Path $env:LOCALAPPDATA 'Lively Wallpaper\Library\wallpapers\dshhaloflux.001' }
if (-not (Test-Path (Join-Path $Library 'LivelyInfo.json'))) { Log "找不到壁纸工程：$Library"; exit 0 }

$layoutPath = Join-Path $env:LOCALAPPDATA 'Lively Wallpaper\WallpaperLayout.json'
function Read-Layout {
  try {
    $j = Get-Content $layoutPath -Encoding UTF8 -Raw -ErrorAction Stop | ConvertFrom-Json
    if (-not $j) { return @() }
    return @($j)
  } catch { return @() }
}

# 适配器名（判断哪块是 spacedesk 虚拟屏）
$adapters = @{}
foreach ($d in [DshDisp]::All()) { $adapters[$d[0]] = $d[1] }

function Get-Screens {
  Read-Layout | ForEach-Object {
    [pscustomobject]@{
      Project = [string]$_.LivelyInfoPath
      Index   = [int]$_.LivelyScreen.Index
      Device  = [string]$_.LivelyScreen.DeviceName
      Adapter = [string]$adapters[$_.LivelyScreen.DeviceName]
      Primary = [bool]$_.LivelyScreen.IsPrimary
    }
  }
}

# 按设备名确认实际接收屏幕，不用数组与字符串比较。
$guard = New-Object System.Threading.Mutex($false,'Local\DSH_HUD_ScreenMap')
if (-not $guard.WaitOne(0)) { return }
try {
  $primary = [System.Windows.Forms.Screen]::PrimaryScreen.DeviceName
  $want = $primary
  if ($Prefer -eq 'spacedesk') {
    foreach ($dev in $adapters.Keys) {
      if ($adapters[$dev] -match 'spacedesk') { $want = [string]$dev; break }
    }
  }
  $screens = @(Get-Screens)
  $target = $screens | Where-Object Device -eq $want | Select-Object -First 1
  $tries = @()
  if ($target) { $tries += $target.Index }
  $tries += 1..([Math]::Max(1,$adapters.Count))
  $tries += $screens.Index
  $ok = $false
  foreach ($i in ($tries | Select-Object -Unique)) {
    if ($i -lt 1) { continue }
    $s = Get-Screens | Where-Object Index -eq $i | Select-Object -First 1
    if ($s -and $s.Device -ne $want) { continue }
    if (!$s -or $s.Project -ne $Library) {
      & $exe setwp --file $Library --monitor $i 2>&1 | Out-Null
    }
    for ($k=0;$k -lt 16;$k++) {
      $s = Get-Screens | Where-Object { $_.Index -eq $i -and $_.Project -eq $Library } | Select-Object -First 1
      if ($s) { break }
      Start-Sleep -Milliseconds 500
    }
    if ($s -and $s.Device -eq $want) { $ok=$true; break }
  }
  $all = @(Get-Screens | Where-Object Project -eq $Library)
  if (!$ok) {
    $s = $all | Where-Object Device -eq $primary | Select-Object -First 1
    if (!$s) { Log '目标屏未确认，保留已有壁纸'; return }
  }
  Log ("目标屏 = {0} (Lively monitor {1}, adapter={2})" -f $s.Device,$s.Index,$s.Adapter)
  foreach ($other in $all) {
    if ($other.Index -ne $s.Index -and $other.Device -ne $s.Device) {
      & $exe closewp --monitor $other.Index 2>&1 | Out-Null
    }
  }
} finally { $guard.ReleaseMutex(); $guard.Dispose() }
