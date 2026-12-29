# No real display, startup entry or process is modified.
$ErrorActionPreference='Stop'
$dir=Join-Path (Split-Path $PSScriptRoot) 'dsh-hud'
. (Join-Path $dir 'hud-runtime.ps1')
Test-HudNode
$fake=Join-Path $env:TEMP '壁纸 path with spaces'
if(!(New-HudLauncher $fake).Contains((Join-Path $fake 'start.ps1'))){throw 'Unicode path lost'}
$scriptPath=Join-Path $dir 'tablet-lively.ps1'
$ast=[Management.Automation.Language.Parser]::ParseFile($scriptPath,[ref]$null,[ref]$null)
$target=$ast.Find({param($item) $item -is [Management.Automation.Language.FunctionDefinitionAst] -and $item.Name -eq 'Get-Target'},$true)
. ([scriptblock]::Create($target.Extent.Text))
$tab=[pscustomobject]@{Name='DISPLAY34';Id='new'}
$screen=[pscustomobject]@{DeviceName='DISPLAY34';DeviceId='new';IsPrimary=$false}
if(!(Get-Target $tab @($screen) 0)){throw 'New target not recognized'}
if(Get-Target $null @($screen) 0){throw 'Disconnected'}
if(Get-Target $tab @($screen,$screen) 0){throw 'Ambiguous target'}
if(Get-Target $tab @($screen) 1){throw 'Shared layout'}
$screen.DeviceId='old'
if(Get-Target $tab @($screen) 0){throw 'Stale ID'}
$screen.DeviceId='new';$screen.IsPrimary=$true
if(Get-Target $tab @($screen) 0){throw 'Primary screen'}
$session=(Get-Process -Id $PID).SessionId
function Get-CimInstance {
  param($Filter)
  foreach($root in @($dir,$fake)){
    [pscustomobject]@{ProcessId=-1;Name='node.exe';CommandLine=('node "'+$root+'\server.mjs"')}
    [pscustomobject]@{ProcessId=-2;Name='powershell.exe';CommandLine=('powershell -File "'+$root+'\daemon.ps1"')}
    [pscustomobject]@{ProcessId=-3;Name='pwsh.exe';CommandLine=('pwsh -File "'+$root+'\tablet-lively.ps1" -Watch')}
  }
  [pscustomobject]@{ProcessId=-4;Name='node.exe';CommandLine=('node elsewhere.js "'+$dir+'\server.mjs"')}
}
if(@(Get-HudProcesses).Count -ne 3){throw 'Process identity mismatch'}
foreach($name in 'server.mjs','recover-wallpaper.ps1','daemon.ps1'){
  if((Get-Content -Raw (Join-Path $dir $name)) -match 'taskkill|Stop-Process|Start-Process.+livelyExe'){throw "Global host control: $name"}
}
'PASS: Unicode launcher, process scope, display selection and host isolation'
