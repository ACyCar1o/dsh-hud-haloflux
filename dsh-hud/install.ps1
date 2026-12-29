# DSH HUD 一键安装（换电脑/重装用）
# 用法：在解压后的目录里运行
#   powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\install.ps1
# 作用：
#   1. 检查 Node.js 与 haloflux 目录
#   2. 写入开机自启（shell:startup\dsh-hud-start.vbs，自动使用当前路径）
#   3. 立即启动服务
#   4. 打印 Lively 壁纸设置步骤

$ErrorActionPreference = 'Stop'

# --- Job 逃逸助手 ------------------------------------------------------------
# DSH 把每条命令的进程树放进 KILL_ON_JOB_CLOSE 的 Job：从命令里 Start-Process 起的
# 常驻进程会被连带杀掉，Job 不空还会让命令永不返回（会话卡住/自动更新超时）。
# 实测：Start-Process 和 explorer.exe 都会落进 Job；只有 WMI Win32_Process.Create 能逃出去。
function Start-Detached {
  param([string]$File, [string]$Arguments = '')
  try {
    $cmd = if ($Arguments) { '"' + $File + '" ' + $Arguments } else { '"' + $File + '"' }
    $r = ([wmiclass]'Win32_Process').Create($cmd)
    if ($r.ReturnValue -eq 0) { return $true }
  } catch {}
  try { Start-Process -FilePath $File -ArgumentList $Arguments -WindowStyle Hidden | Out-Null; return $true } catch {}
  return $false
}
# ---------------------------------------------------------------------------
$here = Split-Path -Parent $PSCommandPath
$root = Split-Path -Parent $here
$halo = Join-Path $root 'haloflux'

Write-Host '== DSH HUD 安装 ==' -ForegroundColor Cyan

. (Join-Path $here 'hud-runtime.ps1')
Test-HudNode
$owner=Get-HudListener
if($owner){Write-Host "已有本项目服务 pid=$owner，更新后请运行 stack.ps1。"}
if (-not (Test-Path (Join-Path $halo 'lab.html'))) {
  Write-Host '缺少 haloflux 目录。请保持 dsh-hud 与 haloflux 在同一个父目录下。' -ForegroundColor Red
  exit 1
}

$startup = [Environment]::GetFolderPath('Startup')
$vbsPath = Join-Path $startup 'dsh-hud-start.vbs'
if((Test-Path -LiteralPath $vbsPath) -and !(Test-HudLauncher $vbsPath)){
  throw '已有其他位置的启动项，请先确认旧安装路径。'
}
$vbs=New-HudLauncher $here
Set-Content -LiteralPath $vbsPath -Value $vbs -Encoding Unicode
Write-Host "已写入开机自启：$vbsPath"

Start-Detached -File 'wscript.exe' -Arguments ('"' + $vbsPath + '"') | Out-Null
$ready=$false
for($i=0;$i -lt 25;$i++){
  Start-Sleep 1
  try { $s=Invoke-RestMethod 'http://127.0.0.1:7788/stats' -TimeoutSec 2 } catch { continue }
  if($s.service -eq 'dsh-hud' -and $s.pid -in @(Get-HudListener)){
    $ready=$true
    break
  }
}
if(!$ready){throw '未确认本项目服务，请检查端口、版本和 server.log。'}
Write-Host "服务已启动：v$($s.version) rss=$($s.rssMB)MB" -ForegroundColor Green

Write-Host ''
Write-Host '接下来设置壁纸：' -ForegroundColor Cyan
Write-Host '  1) 安装 Lively Wallpaper：winget install --id rocksdanister.LivelyWallpaper'
Write-Host '  2) Lively -> 添加壁纸 -> URL -> http://127.0.0.1:7788/wall'
Write-Host '     （或使用 dsh-hud\wall-proj 作为壁纸工程）'
Write-Host '  3) 想换屏幕：Lively.exe setwp --file "<Lively库路径>" --monitor <编号>'
Write-Host ''
Write-Host '预览：http://127.0.0.1:7788/'
