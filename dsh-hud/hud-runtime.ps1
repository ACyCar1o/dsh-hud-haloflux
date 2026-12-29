
# Dot source from this installation only. Never identify a process by filename alone.
$HudRoot = $PSScriptRoot
function Get-HudProcesses {
  param([string[]]$Roles=@('daemon','server','watch','launcher','start'))
  $session=(Get-Process -Id $PID).SessionId
  $scripts=@{daemon='daemon.ps1';watch='tablet-lively.ps1';launcher='unlock-reload.ps1';start='start.ps1'}
  $filter="SessionId=$session AND (Name='powershell.exe' OR Name='pwsh.exe' OR Name='node.exe')"
  foreach($p in Get-CimInstance Win32_Process -Filter $filter){
    if($p.ProcessId -eq $PID -or !$p.CommandLine){continue}
    $line=$p.CommandLine.Trim()
    $role=$null
    if($p.Name -eq 'node.exe'){
      $path=[regex]::Escape((Join-Path $HudRoot 'server.mjs'))
      if($line -match ('^(?:"[^"]+"|\S+)\s+(?:"'+$path+'"|'+$path+')(?:\s|$)')){$role='server'}
    }elseif($line -match '^(?:"[^"]+"|\S+)\s+(?:(?:-NoProfile|-NonInteractive|-NoLogo|-WindowStyle\s+Hidden|-ExecutionPolicy\s+Bypass)\s+)*-File\s+(?:"([^"]+)"|(\S+))(?:\s|$)'){
      $file=$Matches[1]+$Matches[2]
      foreach($k in $scripts.Keys){if($file -eq (Join-Path $HudRoot $scripts[$k])){$role=$k}}
      if($role -eq 'watch' -and $line -notmatch '\s-Watch(?:\s|$)'){$role=$null}
    }
    if($role -and $role -in $Roles){
      [pscustomobject]@{Role=$role;Id=$p.ProcessId;Created=$p.CreationDate}
    }
  }
}
function Get-HudListener {
  $ports=[Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
  if($ports.Port -notcontains 7788){return}
  $ports=Get-NetTCPConnection -LocalPort 7788 -State Listen -ErrorAction Stop
  $owned=@(Get-HudProcesses server)
  foreach($p in $ports){
    if($p.OwningProcess -notin $owned.Id){throw '7788 已被其他程序占用，未停止任何进程。'}
    $p.OwningProcess
  }
}
function Test-HudNode {
  $node=Get-Command node.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1
  & $node.Source -e "process.exit(typeof require('node:zlib').zstdDecompressSync==='function'?0:1)"
  if($LASTEXITCODE -ne 0){throw '需要支持 Zstd 的 Node.js，请安装 Node.js 24 LTS。'}
}
function New-HudLauncher([string]$Root){
  $path=Join-Path $Root 'start.ps1'
  @"
' DSH HUD auto start at logon
Option Explicit
Dim sh
Set sh = CreateObject("WScript.Shell")
sh.Run "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File ""$path""", 0, False
"@
}
function Test-HudLauncher([string]$Path){
  if(!(Test-Path -LiteralPath $Path)){return $false}
  $content=Get-Content -Raw -LiteralPath $Path
  return ($content -and $content.Contains(('""'+(Join-Path $HudRoot 'start.ps1')+'""')))
}
