param([string]$Library,[switch]$Watch,[switch]$DryRun,[int]$WaitLively=45)
$ErrorActionPreference='Stop'
function Write-TabletLog($text) {
  $line='[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'),$text
  if ($DryRun) { Write-Host $line }
  else { Add-Content (Join-Path $PSScriptRoot 'wallpaper-screen.log') $line -Encoding utf8 }
}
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
      var m = new DISPLAY_DEVICE(); m.cb = Marshal.SizeOf(m);
      if (EnumDisplayDevices(d.DeviceName, 0, ref m, 1))
        res.Add(new string[] { d.DeviceName, d.DeviceString, m.DeviceID });
      d = new DISPLAY_DEVICE(); d.cb = Marshal.SizeOf(d);
    }
    return res;
  }
}
"@


function Get-Tablet {
  $found=@(foreach ($row in [DshDisp]::All()) {
    if ($row[1] -match 'spacedesk' -and $row[2]) {
      [pscustomobject]@{Name=$row[0];Id=$row[2]}
    }
  })
  if ($found.Count -eq 1) { return $found[0] }
}
function Get-Target($tablet,$screens,$mode) {
  if (!$tablet -or !$tablet.Id -or $null -eq $mode -or $mode -ne 0) { return }
  $match=@($screens | Where-Object {
    !$_.IsPrimary -and $_.DeviceName -eq $tablet.Name -and $_.DeviceId -eq $tablet.Id
  })
  if ($match.Count -eq 1) { return $match[0] }
}
$l='C:\Program Files\Lively Wallpaper'
foreach ($n in 'Google.Protobuf','Grpc.Core.Api','GrpcDotNetNamedPipes','Lively.Grpc.Common') {
  [void][Reflection.Assembly]::LoadFrom("$l\$n.dll")
}
$empty=[Google.Protobuf.WellKnownTypes.Empty]::new()
$ct=[Threading.CancellationToken]::None
function Get-ConfirmedTarget {
  $mode=(Get-Content "$env:LOCALAPPDATA\Lively Wallpaper\Settings.json" -Raw | ConvertFrom-Json).WallpaperArrangement
  $screens=$disp.GetScreens($empty,$null,[datetime]::UtcNow.AddSeconds(4),$ct).Screens
  Get-Target (Get-Tablet) $screens $mode
}
function Restore-Tablet($expected) {
  $guard=[Threading.Mutex]::new($false,'Local\DSH_HUD_ScreenMap')
  try {
    if (!$guard.WaitOne(0)) { return $false }
    try {
      $ch=[GrpcDotNetNamedPipes.NamedPipeChannel]::new('.',"Grpc_LIVELY:DESKTOPWALLPAPERSYSTEM$env:USERNAME")
      $disp=[Lively.Grpc.Common.Proto.Display.DisplayService+DisplayServiceClient]::new($ch)
      $desk=[Lively.Grpc.Common.Proto.Desktop.DesktopService+DesktopServiceClient]::new($ch)
      $target=Get-ConfirmedTarget
      if (!$target -or $target.DeviceId -ne $expected) { return $false }
      $call=$desk.GetWallpapers($empty,$null,[datetime]::UtcNow.AddSeconds(4),$ct)
      try {
        while ($call.ResponseStream.MoveNext($ct).GetAwaiter().GetResult()) {
          $wp=$call.ResponseStream.Current
          if ($wp.Screen.DeviceId -eq $expected) {
            Write-TabletLog "Already occupied: $($target.DeviceName), leaving unchanged ($($wp.LivelyInfoPath))"
            return $true
          }
        }
      } finally { $call.Dispose() }
      if (!(Test-Path (Join-Path $Library 'LivelyInfo.json'))) { throw 'Missing wallpaper library' }
      if ((Get-ConfirmedTarget).DeviceId -ne $expected) { return $false }
      $req=[Lively.Grpc.Common.Proto.Desktop.SetWallpaperRequest]::new()
      $req.LivelyInfoPath=$Library
      $req.MonitorId=$expected
      $req.Type=[Lively.Grpc.Common.Proto.Desktop.LibraryItemCategory]::Ready
      Write-TabletLog "Restore target $($target.DeviceName) id=$expected dryRun=$DryRun"
      if ($DryRun) { return $true }
      [void]$desk.SetWallpaper($req,$null,[datetime]::UtcNow.AddSeconds(8),$ct)
      Start-Sleep -Seconds 7
      return $false # verify live wallpaper on next pass
    } finally { $guard.ReleaseMutex() }
  } finally { $guard.Dispose() }
}
if ($Watch) {
  $single=[Threading.Mutex]::new($false,'Local\DSH_HUD_TabletWatch')
  if (!$single.WaitOne(0)) { return }
  Add-Type -AssemblyName System.Windows.Forms
  Register-ObjectEvent -InputObject ([Microsoft.Win32.SystemEvents]) -EventName DisplaySettingsChanged -SourceIdentifier HUDDisplay -ErrorAction SilentlyContinue | Out-Null
  Write-TabletLog "Tablet watcher started pid=$PID"
}
$last=''; $attempts=0
$until=(Get-Date).AddSeconds($WaitLively)
do {
  try {
    if ($Watch -and (Get-Event -SourceIdentifier HUDDisplay -ErrorAction SilentlyContinue)) {
      Remove-Event -SourceIdentifier HUDDisplay -ErrorAction SilentlyContinue
      $last=""
    }
    $tablet=Get-Tablet
    $proc=Get-Process Lively -ErrorAction SilentlyContinue | Select-Object -First 1
    $key=if ($tablet -and $proc) { "$($tablet.Id)/$($tablet.Name)/$($proc.Id)" } else { '' }
    if ($key -ne $last) {
      $last=$key; $attempts=0
      Write-TabletLog "Tablet connection: $key"
    } elseif ($key -and $attempts -lt 5) {
      $attempts++
      if (Restore-Tablet $tablet.Id) {
        if (!$Watch) { break }
        $attempts=5
      }
    } elseif (!$Watch -and (!$tablet -or $attempts -ge 5)) { break }
  } catch { Write-TabletLog "Tablet check failed: $($_.Exception.Message)" }
  Start-Sleep -Seconds 3
} while ($Watch -or (Get-Date) -lt $until)
