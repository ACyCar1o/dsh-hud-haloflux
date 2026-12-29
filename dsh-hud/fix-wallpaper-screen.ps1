# Tablet-only entry point. Never guess monitor numbers or fall back to primary.
param([string]$Prefer='spacedesk',[string]$Library='',[int]$WaitLively=45,
      [switch]$Quiet,[switch]$Watch,[switch]$DryRun)
if ($Prefer -ne 'spacedesk') { return }
if (!$Library) { $Library='auto' }
$script=Join-Path $PSScriptRoot 'tablet-lively.ps1'
if ($PSVersionTable.PSVersion.Major -ge 7) {
  & $script -Library $Library -Watch:$Watch -DryRun:$DryRun -WaitLively $WaitLively
  return
}
$runtime=Join-Path $env:ProgramFiles 'PowerShell\7\pwsh.exe'
if (!(Test-Path $runtime)) {
  $runtime=(Get-Command pwsh.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
}
if (!$runtime) {
  $runtime=Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending |
    ForEach-Object { Join-Path $_.InstallLocation 'dependencies\native\powershell\pwsh.exe' } |
    Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (!$runtime) { throw 'PowerShell 7 unavailable; no display changed.' }
$opts=@('-NoProfile','-WindowStyle','Hidden','-ExecutionPolicy','Bypass','-File',$script,'-Library',$Library,'-WaitLively',$WaitLively)
if ($Watch) { $opts+='-Watch' }
if ($DryRun) { $opts+='-DryRun' }
& $runtime @opts
