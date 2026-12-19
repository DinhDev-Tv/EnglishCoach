param(
  [int]$Port = 18401,
  [string]$WorkingDir = '',
  [string]$PidFile = '',
  [string]$DeployMode = 'iis-production',
  [switch]$RestartApi,
  [int]$TimeoutSeconds = 90
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$repoRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$apiPublishDir = Join-Path $repoRoot 'deploy\iis-api'
if ([string]::IsNullOrWhiteSpace($WorkingDir)) {
  if (Test-Path (Join-Path $apiPublishDir 'src\index.js')) {
    $WorkingDir = $apiPublishDir
  } else {
    $WorkingDir = Join-Path $repoRoot 'server'
  }
}

$serverEntry = Join-Path $WorkingDir 'src\index.js'
$logsDir = Join-Path $WorkingDir 'logs'
$iisLogsSubdir = Join-Path $logsDir 'iis'
if ([string]::IsNullOrWhiteSpace($PidFile)) {
  $PidFile = Join-Path $logsDir 'api.pid'
}
$activePortFile = Join-Path $logsDir 'active-be-port.txt'
$legacyPidFile = Join-Path $repoRoot 'deploy\logs\iis-api.pid'
$outLog = Join-Path $logsDir 'stdout.log'
$errLog = Join-Path $logsDir 'stderr.log'
$lifecycleLog = Join-Path $logsDir 'ensure-api.log'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

New-Item -ItemType Directory -Force -Path $logsDir | Out-Null
New-Item -ItemType Directory -Force -Path $iisLogsSubdir | Out-Null

function Write-LifecycleLog {
  param([string]$Message)
  $ts = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss.fff')
  [System.IO.File]::AppendAllText($lifecycleLog, "[$ts] $Message`r`n", $utf8NoBom)
}

function Test-ApiHealth {
  param([string]$Url)
  try {
    $res = Invoke-RestMethod -Uri $Url -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    if ($res -and $res.ok -eq $true) {
      return $res
    }
  } catch {
    return $null
  }
  return $null
}

function Test-ApiProcessListening {
  param([int]$PortToCheck)
  try {
    $res = Invoke-RestMethod -Uri "http://localhost:$PortToCheck/" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    if ($res -and $res.ok -eq $true -and $res.service -eq 'english-coach-api') {
      return $res
    }
  } catch {
    return $null
  }
  return $null
}

function Get-ExcludedTcpRanges {
  $ranges = New-Object System.Collections.Generic.List[object]
  try {
    $lines = & netsh interface ipv4 show excludedportrange protocol=tcp 2>$null
    foreach ($line in $lines) {
      if ($line -match '^\s*(\d+)\s+(\d+)\s*(\*)?') {
        $ranges.Add([pscustomobject]@{
          Start = [int]$Matches[1]
          End   = [int]$Matches[2]
        })
      }
    }
  } catch {
    # Ignore if netsh is unavailable
  }
  return $ranges
}

function Test-PortBindable {
  param(
    [int]$CandidatePort,
    $ExcludedRanges
  )
  foreach ($r in $ExcludedRanges) {
    if ($CandidatePort -ge $r.Start -and $CandidatePort -le $r.End) {
      return $false
    }
  }
  try {
    $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $CandidatePort)
    $listener.Start()
    $listener.Stop()
    return $true
  } catch {
    return $false
  }
}

function Sync-ActivePortConfigs {
  param([int]$ActivePort)

  [System.IO.File]::WriteAllText($activePortFile, [string]$ActivePort, $utf8NoBom)

  $envPath = Join-Path $WorkingDir '.env'
  if (Test-Path $envPath) {
    $envRaw = Get-Content -Path $envPath -Raw -Encoding UTF8
    if ($envRaw -match '(?m)^\s*PORT\s*=') {
      $newEnv = [regex]::Replace($envRaw, '(?m)^\s*PORT\s*=.*$', "PORT=$ActivePort")
    } else {
      $newEnv = $envRaw.TrimEnd() + "`r`nPORT=$ActivePort`r`n"
    }
    [System.IO.File]::WriteAllText($envPath, $newEnv, $utf8NoBom)
  }

  $feWebConfig = Join-Path $repoRoot 'deploy\iis-www\web.config'
  $beWebConfig = Join-Path $WorkingDir 'web.config'
  foreach ($cfgPath in @($feWebConfig, $beWebConfig)) {
    if (Test-Path $cfgPath) {
      $xml = Get-Content -Path $cfgPath -Raw -Encoding UTF8
      $updatedXml = [regex]::Replace($xml, 'http://127\.0\.0\.1:\d+', "http://127.0.0.1:$ActivePort")
      if ($updatedXml -ne $xml) {
        [System.IO.File]::WriteAllText($cfgPath, $updatedXml, $utf8NoBom)
        Write-LifecycleLog "Updated reverse proxy target to 127.0.0.1:$ActivePort in $cfgPath"
      }
    }
  }

  $beDeployInfo = Join-Path $WorkingDir 'deploy-info.json'
  if (Test-Path $beDeployInfo) {
    try {
      $meta = Get-Content -Path $beDeployInfo -Raw -Encoding UTF8 | ConvertFrom-Json
      $meta.bePort = $ActivePort
      [System.IO.File]::WriteAllText($beDeployInfo, ($meta | ConvertTo-Json -Depth 4), $utf8NoBom)
    } catch {
      // ignore invalid deploy-info
    }
  }
}

$prevRecordedPort = 0
if (Test-Path $activePortFile) {
  $rawActivePort = (Get-Content -Path $activePortFile -ErrorAction SilentlyContinue | Select-Object -First 1)
  if ($rawActivePort) {
    [void][int]::TryParse($rawActivePort.Trim(), [ref]$prevRecordedPort)
  }
}

# Cleanly restart ONLY the managed IIS-deployed BE process (never touch dev npm run dev / --watch)
if ($RestartApi) {
  foreach ($pf in @($PidFile, $legacyPidFile)) {
    if (Test-Path $pf) {
      $rawPid = (Get-Content -Path $pf -ErrorAction SilentlyContinue | Select-Object -First 1)
      $managedPid = 0
      if ($rawPid -and [int]::TryParse($rawPid.Trim(), [ref]$managedPid) -and $managedPid -gt 0) {
        $proc = Get-Process -Id $managedPid -ErrorAction SilentlyContinue
        if ($proc -and $proc.ProcessName -eq 'node') {
          Write-LifecycleLog "Stopping previous BE PID=$managedPid from $pf"
          Stop-Process -Id $managedPid -Force -ErrorAction SilentlyContinue
          Start-Sleep -Milliseconds 400
        }
      }
      Remove-Item -Path $pf -Force -ErrorAction SilentlyContinue
    }
  }

  # Also catch any untracked --iis-api worker listening on requested or previously active port
  $portsToCheck = @($Port)
  if ($prevRecordedPort -gt 0 -and $prevRecordedPort -ne $Port) {
    $portsToCheck += $prevRecordedPort
  }
  foreach ($p in $portsToCheck) {
    $listeners = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
    foreach ($conn in $listeners) {
      $ownerPid = $conn.OwningProcess
      if ($ownerPid -gt 0) {
        $cimProc = Get-CimInstance Win32_Process -Filter "ProcessId=$ownerPid" -ErrorAction SilentlyContinue
        if ($cimProc -and $cimProc.CommandLine -match '--iis-api') {
          Write-LifecycleLog "Stopping untracked --iis-api listener PID=$ownerPid on port $p"
          Stop-Process -Id $ownerPid -Force -ErrorAction SilentlyContinue
          Start-Sleep -Milliseconds 400
        }
      }
    }
  }
}

# Check if already healthy on requested port or previously active fallback port
$portsToProbe = @($Port)
if ($prevRecordedPort -gt 0 -and $prevRecordedPort -ne $Port) {
  $portsToProbe += $prevRecordedPort
}
foreach ($probePort in $portsToProbe) {
  $existing = Test-ApiHealth -Url "http://localhost:$probePort/api/health"
  if ($existing) {
    Sync-ActivePortConfigs -ActivePort $probePort
    if ($RestartApi) {
      Write-LifecycleLog "RUNNING_EXTERNAL port=$probePort db=$($existing.database) mode=$($existing.deployMode)"
      Write-Output "API_STATUS=RUNNING_EXTERNAL (port=$probePort, db=$($existing.database), mode=$($existing.deployMode))"
    } else {
      Write-LifecycleLog "HEALTHY port=$probePort db=$($existing.database) mode=$($existing.deployMode)"
      Write-Output "API_STATUS=HEALTHY (port=$probePort, db=$($existing.database), driver=$($existing.driver), mode=$($existing.deployMode))"
    }
    exit 0
  }
}

if (-not (Test-Path $serverEntry)) {
  Write-LifecycleLog "ERROR missing backend entry: $serverEntry"
  throw "Khong tim thay backend entry: $serverEntry"
}

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
  Write-LifecycleLog "ERROR node.exe not found in PATH"
  throw "Khong tim thay Node.js trong PATH."
}

# Select bindable port: requested port if free & non-excluded, otherwise safe fallback ports (18401..18410)
$excludedRanges = Get-ExcludedTcpRanges
$candidatePorts = New-Object System.Collections.Generic.List[int]
$candidatePorts.Add($Port)
foreach ($fp in 18401..18410) {
  if ($fp -ne $Port) {
    $candidatePorts.Add($fp)
  }
}

$effectivePort = 0
foreach ($cand in $candidatePorts) {
  if (Test-PortBindable -CandidatePort $cand -ExcludedRanges $excludedRanges) {
    $effectivePort = $cand
    break
  }
}
if ($effectivePort -eq 0) {
  Write-LifecycleLog "ERROR no bindable TCP port found among candidates ($($candidatePorts -join ','))"
  throw "Khong tim thay cong TCP kha dung cho Backend API."
}

if ($effectivePort -ne $Port) {
  Write-LifecycleLog "Port $Port blocked/excluded by Windows NAT/Hyper-V -> switched automatically to $effectivePort"
  Write-Output "[ensure-api] Port $Port is reserved/blocked by Windows -> auto-switched BE to $effectivePort"
}

Sync-ActivePortConfigs -ActivePort $effectivePort
$healthUrl = "http://localhost:$effectivePort/api/health"

# Wait briefly for SQL Server service during Windows cold boot
$sqlSvc = Get-Service -Name 'MSSQLSERVER' -ErrorAction SilentlyContinue
if ($sqlSvc -and $sqlSvc.Status -ne 'Running') {
  Write-LifecycleLog "Waiting up to 25s for MSSQLSERVER service (current=$($sqlSvc.Status))..."
  $sqlDeadline = (Get-Date).AddSeconds(25)
  while ((Get-Date) -lt $sqlDeadline) {
    Start-Sleep -Seconds 1
    $sqlSvc.Refresh()
    if ($sqlSvc.Status -eq 'Running') {
      Write-LifecycleLog 'MSSQLSERVER reached Running state.'
      break
    }
  }
}

$runnerCmd = Join-Path $logsDir 'start-iis-api.cmd'
$cmdLines = @(
  '@echo off',
  "cd /d `"$WorkingDir`"",
  "set PORT=$effectivePort",
  "set DEPLOY_MODE=$DeployMode",
  "set LOG_DIR=$logsDir",
  "`"$($nodeCmd.Source)`" src/index.js --iis-api > `"$outLog`" 2> `"$errLog`""
)
[System.IO.File]::WriteAllText($runnerCmd, ($cmdLines -join "`r`n") + "`r`n", $utf8NoBom)

$startup = New-CimInstance -ClassName Win32_ProcessStartup -Property @{ ShowWindow = [uint16]0 } -ClientOnly
$wmiRes = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{
  CommandLine               = "cmd.exe /d /c `"$runnerCmd`""
  CurrentDirectory          = $WorkingDir
  ProcessStartupInformation = $startup
}
if ($wmiRes.ReturnValue -ne 0) {
  Write-LifecycleLog "ERROR Win32_Process.Create ReturnValue=$($wmiRes.ReturnValue)"
  throw "Win32_Process.Create failed with ReturnValue=$($wmiRes.ReturnValue)"
}

$deadline = (Get-Date).AddSeconds($TimeoutSeconds)
$healthy = $null
while ((Get-Date) -lt $deadline) {
  Start-Sleep -Milliseconds 500
  $healthy = Test-ApiHealth -Url $healthUrl
  if ($healthy) {
    break
  }
}

if (-not $healthy) {
  $listeningOnly = Test-ApiProcessListening -PortToCheck $effectivePort
  if ($listeningOnly) {
    $nodePid = $wmiRes.ProcessId
    $conn = Get-NetTCPConnection -LocalPort $effectivePort -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($conn -and $conn.OwningProcess -gt 0) {
      $nodePid = $conn.OwningProcess
    }
    [System.IO.File]::WriteAllText($PidFile, [string]$nodePid, $utf8NoBom)
    Write-LifecycleLog "STARTED_WAITING_DB pid=$nodePid port=$effectivePort (Express is up; SQL Server is still warming up)"
    Write-Output "API_STATUS=STARTED_WAITING_DB (pid=$nodePid, port=$effectivePort, mode=$($listeningOnly.deployMode))"
    exit 0
  }

  $errTail = ''
  if (Test-Path $errLog) {
    $errTail = (Get-Content -Path $errLog -Tail 20 -ErrorAction SilentlyContinue) -join "`n"
  }
  Write-LifecycleLog "ERROR backend health timeout (${TimeoutSeconds}s) at $healthUrl | $errTail"
  throw "Deployed BE API khong phan hoi tai $healthUrl sau $TimeoutSeconds giay.`n$errTail"
}

$nodePid = $wmiRes.ProcessId
$conn = Get-NetTCPConnection -LocalPort $effectivePort -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($conn -and $conn.OwningProcess -gt 0) {
  $nodePid = $conn.OwningProcess
}
[System.IO.File]::WriteAllText($PidFile, [string]$nodePid, $utf8NoBom)
Write-LifecycleLog "STARTED pid=$nodePid port=$effectivePort db=$($healthy.database) mode=$($healthy.deployMode) logDir=$logsDir"

Write-Output "API_STATUS=STARTED (pid=$nodePid, port=$effectivePort, db=$($healthy.database), driver=$($healthy.driver), mode=$($healthy.deployMode))"
exit 0
