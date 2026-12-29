# DSH HUD daemon: keep the wallpaper data service (node server.mjs) alive.
# Windowless by design: launched at logon via
#   conhost.exe --headless powershell.exe -NoProfile -WindowStyle Hidden -File daemon.ps1
# All output goes to server.log.

$ErrorActionPreference = 'SilentlyContinue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$log = Join-Path $here 'server.log'
$lock = Join-Path $here 'daemon.lock'

function Log([string]$m) {
  try { Add-Content -Path $log -Value ('[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $m) -Encoding UTF8 } catch {}
}

# single instance: exclusive file lock
try {
  $script:lockStream = [System.IO.File]::Open($lock, 'OpenOrCreate', 'ReadWrite', 'None')
} catch {
  exit 0
}

function PortBusy {
  try {
    $c = New-Object System.Net.Sockets.TcpClient
    $c.Connect('127.0.0.1', 7788)
    $c.Close()
    return $true
  } catch { return $false }
}

Log 'daemon started'


# Lively owns its own startup. A closed host or unplugged tablet is not a crash.
$server = Join-Path $here 'server.mjs'
$root = Split-Path -Parent $here
$node = (Get-Command node.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
while ($true) {
  if (-not (PortBusy)) {
    try {
      $child=Start-Process -FilePath $node -ArgumentList ('"'+$server+'" "'+$root+'"') -WorkingDirectory $here -WindowStyle Hidden -PassThru
      Log ("server started pid="+$child.Id)
      $child.WaitForExit()
      Log ("server exited code="+$child.ExitCode)
      $child.Dispose()
    } catch { Log ('spawn failed: '+$_.Exception.Message) }
  }
  Start-Sleep -Seconds 4
}
