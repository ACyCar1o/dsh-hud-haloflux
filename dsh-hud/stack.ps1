
# Restart or stop only this installation. Never manage Lively or other Node apps.
[CmdletBinding(SupportsShouldProcess)]
param([switch]$StopOnly,[switch]$Uninstall)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'hud-runtime.ps1')
$launcher=Join-Path ([Environment]::GetFolderPath('Startup')) 'dsh-hud-start.vbs'
if(!$StopOnly -and !$Uninstall){Test-HudNode; $null=Get-HudListener}
$planned=@(Get-HudProcesses)
foreach($role in 'start','daemon','launcher','watch','server'){
  foreach($item in $planned | Where-Object Role -eq $role){
    if(!$PSCmdlet.ShouldProcess("$role pid=$($item.Id)","Stop this HUD process")){continue}
    $proc=Get-Process -Id $item.Id -ErrorAction SilentlyContinue
    if(!$proc){continue}
    # Pin the process handle before checking the command line and creation time again.
    $null=$proc.Handle
    $same=Get-HudProcesses $role | Where-Object { $_.Id -eq $item.Id -and $_.Created -eq $item.Created }
    if($same -and !$proc.HasExited){
      $proc.Kill()
      if(!$proc.WaitForExit(5000)){throw "Timeout stopping $role"}
    }
    $proc.Dispose()
  }
}
if($Uninstall){
  if((Test-HudLauncher $launcher) -and $PSCmdlet.ShouldProcess($launcher,'Remove this startup entry')){
    Remove-Item -LiteralPath $launcher -ErrorAction Stop
  }
  Write-Host 'Files, Lively and optional Codex hooks are retained. See INSTALL.md.'
  return
}
if($StopOnly -or !$PSCmdlet.ShouldProcess($PSScriptRoot,'Start HUD')){return}
$exe=Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
& $exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'start.ps1')
if($LASTEXITCODE){throw 'HUD launcher failed'}
for($i=0;$i -lt 20;$i++){
  Start-Sleep 1
  try{$stats=Invoke-RestMethod 'http://127.0.0.1:7788/stats' -TimeoutSec 2}catch{continue}
  if($stats.service -eq 'dsh-hud' -and $stats.pid -in @(Get-HudListener)){
    Write-Host "Ready: HUD $($stats.version) pid=$($stats.pid)"
    return
  }
}
throw 'HUD did not become ready. Check server.log'
