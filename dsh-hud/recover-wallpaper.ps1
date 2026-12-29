
param([switch]$Silent,[switch]$DryRun)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'hud-runtime.ps1')
$server=Get-HudListener
if(!$DryRun){
  & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'start.ps1')
  if($LASTEXITCODE){throw 'HUD failed to start'}
  if(!$server){Start-Sleep 5}
}
# Respect deliberately closed hosts. Only restore an empty tablet.
if(Get-Process Lively -ErrorAction SilentlyContinue){
  & (Join-Path $PSScriptRoot 'fix-wallpaper-screen.ps1') -DryRun:$DryRun
}else{Write-Host 'Lively is closed. No screen changed.'}
if(!$Silent -and !$DryRun -and (Get-HudListener)){Start-Process 'http://127.0.0.1:7788/wall'}
