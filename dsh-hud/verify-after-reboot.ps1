# Verify the DSH HUD wallpaper stack after a reboot.
# usage: pwsh -File dsh-hud/verify-after-reboot.ps1
# Prints one line per check and exits 0 only if everything is healthy.

$ErrorActionPreference = 'SilentlyContinue'
$fail = 0

function Check($name, $ok, $detail) {
  $mark = if ($ok) { '[ OK ]' } else { '[FAIL]' }
  "{0} {1,-28} {2}" -f $mark, $name, $detail
  if (-not $ok) { $script:fail++ }
}

. (Join-Path $PSScriptRoot 'hud-runtime.ps1')
$vbs=Join-Path ([Environment]::GetFolderPath('Startup')) 'dsh-hud-start.vbs'
Check 'startup launcher' (Test-HudLauncher $vbs) $vbs
$procs=@(Get-HudProcesses)
Check 'daemon' (@($procs|Where-Object Role -eq 'daemon').Count -eq 1) 'current installation'
try {
  $owner=Get-HudListener
  if(!$owner){throw 'No listener'}
  $stats=Invoke-RestMethod 'http://127.0.0.1:7788/stats' -TimeoutSec 5 -ErrorAction Stop
  Check 'HUD server' ($stats.pid -in @($owner) -and $stats.service -eq 'dsh-hud') "pid=$($stats.pid) version=$($stats.version)"
  $age=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()-$stats.sampleAt
  Check 'page heartbeat' ($stats.clients -gt 0 -and $age -ge 0 -and $age -lt 20000) "clients=$($stats.clients) Canvas=$($stats.canvasFps) cards=$($stats.cardFps)"
  if($stats.wallSampleAt -and [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()-$stats.wallSampleAt -lt 20000){
    'Recent /wall page detected. This does not verify physical screen delivery.'
  }else{'No recent /wall heartbeat. The tablet may be disconnected or paused.'}
  "Optional tablet watcher count: $(@($procs|Where-Object Role -eq 'watch').Count)"
}catch{Check 'HUD server' $false $_.Exception.Message}
exit $fail
