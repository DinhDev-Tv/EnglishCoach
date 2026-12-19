param(
  [string]$FeSiteName = 'EnglishCoach',
  [string]$FePoolName = 'EnglishCoachPool',
  [int]$FePort = 8080,
  [string]$BeSiteName = 'EnglishCoachAPI',
  [string]$BePoolName = 'EnglishCoachAPIPool',
  [int]$BePort = 8081,
  [int]$NodeBePort = 18401,
  [switch]$SkipModules,
  [switch]$AllowLan
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Error "Script nay can quyen Administrator de cau hinh IIS. Hay bam chuot phai vao RUN-ONCE-AS-ADMIN.cmd va chon 'Run as administrator'."
  exit 1
}

$repoRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$fePath = Join-Path $repoRoot 'deploy\iis-www'
$bePath = Join-Path $repoRoot 'deploy\iis-api'

New-Item -ItemType Directory -Force -Path $fePath | Out-Null
New-Item -ItemType Directory -Force -Path $bePath | Out-Null

# 1. Optionally install IIS URL Rewrite 2.1 + ARR 3.0 for full IIS Reverse Proxy (/api/* & :8081)
$installedNewModule = $false
if (-not $SkipModules) {
  $winget = Get-Command winget -ErrorAction SilentlyContinue
  if ($winget) {
    if (-not (Test-Path 'C:\Windows\System32\inetsrv\rewrite.dll')) {
      Write-Output '[setup-iis] Installing IIS URL Rewrite Module 2.1 via winget...'
      & winget install --id Microsoft.IIS.URLRewrite --exact --silent --accept-package-agreements --accept-source-agreements
      if ($LASTEXITCODE -eq 0) { $installedNewModule = $true }
    }
    if (-not (Test-Path 'C:\Program Files\IIS\Application Request Routing\requestRouter.dll')) {
      Write-Output '[setup-iis] Installing Microsoft Application Request Routing 3.0 via winget...'
      & winget install --id Microsoft.IIS.ApplicationRequestRouting --exact --silent --accept-package-agreements --accept-source-agreements
      if ($LASTEXITCODE -eq 0) { $installedNewModule = $true }
    }
  }
}

# 2. Ensure W3SVC is running (restart if new IIS modules were just installed)
$w3svc = Get-Service -Name W3SVC -ErrorAction Stop
if ($installedNewModule) {
  Write-Output '[setup-iis] Restarting W3SVC to load URL Rewrite & ARR...'
  Restart-Service -Name W3SVC -Force
  $w3svc.WaitForStatus('Running', [TimeSpan]::FromSeconds(15))
} elseif ($w3svc.Status -ne 'Running') {
  Start-Service -Name W3SVC
  $w3svc.WaitForStatus('Running', [TimeSpan]::FromSeconds(15))
}

# 3. Grant IIS worker read permissions & keep current user FullControl on both folders
$currentUser = "$($env:USERDOMAIN)\$($env:USERNAME)"
foreach ($dir in @($fePath, $bePath)) {
  Write-Output "[setup-iis] Cap quyen cho $currentUser + IIS_IUSRS + IUSR tren $dir ..."
  & icacls $dir /grant "${currentUser}:(OI)(CI)F" "IIS_IUSRS:(OI)(CI)RX" "IUSR:(OI)(CI)RX" | Out-Null
  $siteLogsDir = Join-Path $dir 'logs'
  $iisSubLogsDir = Join-Path $siteLogsDir 'iis'
  New-Item -ItemType Directory -Force -Path $iisSubLogsDir | Out-Null
  & icacls $siteLogsDir /grant "${currentUser}:(OI)(CI)F" "IIS_IUSRS:(OI)(CI)M" "IUSR:(OI)(CI)RX" /T | Out-Null
}

Import-Module WebAdministration -ErrorAction Stop

# 4. Enable ARR Reverse Proxy globally if ARR is installed
if (Test-Path 'C:\Program Files\IIS\Application Request Routing\requestRouter.dll') {
  Write-Output '[setup-iis] Enabling IIS ARR Server Proxy...'
  Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Filter 'system.webServer/proxy' -Name 'enabled' -Value 'True'
}

function Ensure-IisSite {
  param(
    [string]$SiteName,
    [string]$PoolName,
    [int]$Port,
    [string]$PhysicalPath
  )

  $poolPath = "IIS:\AppPools\$PoolName"
  if (-not (Test-Path $poolPath)) {
    New-WebAppPool -Name $PoolName | Out-Null
  }
  Set-ItemProperty $poolPath -Name managedRuntimeVersion -Value ''
  Set-ItemProperty $poolPath -Name startMode -Value 'AlwaysRunning'

  $sitePath = "IIS:\Sites\$SiteName"
  if (Test-Path $sitePath) {
    Set-ItemProperty $sitePath -Name physicalPath -Value $PhysicalPath
    Set-ItemProperty $sitePath -Name applicationPool -Value $PoolName
    $bindings = Get-WebBinding -Name $SiteName -Protocol 'http' -ErrorAction SilentlyContinue
    $hasPortBinding = $false
    foreach ($b in $bindings) {
      if ($b.bindingInformation -like "*:${Port}:*") {
        $hasPortBinding = $true
        break
      }
    }
    if (-not $hasPortBinding) {
      New-WebBinding -Name $SiteName -Protocol 'http' -Port $Port -IPAddress '*' -HostHeader '' | Out-Null
    }
  } else {
    New-Website -Name $SiteName -Port $Port -PhysicalPath $PhysicalPath -ApplicationPool $PoolName -Force | Out-Null
  }

  $iisLogDir = Join-Path $PhysicalPath 'logs\iis'
  New-Item -ItemType Directory -Force -Path $iisLogDir | Out-Null
  Set-ItemProperty $sitePath -Name 'logFile.directory' -Value $iisLogDir

  $poolState = (Get-WebAppPoolState -Name $PoolName).Value
  if ($poolState -ne 'Started') {
    Start-WebAppPool -Name $PoolName
  }
  Start-Website -Name $SiteName
}

# 5. Bind FE Site (EnglishCoach :8080) and BE Reverse Proxy Site (EnglishCoachAPI :8081)
Ensure-IisSite -SiteName $FeSiteName -PoolName $FePoolName -Port $FePort -PhysicalPath $fePath
Ensure-IisSite -SiteName $BeSiteName -PoolName $BePoolName -Port $BePort -PhysicalPath $bePath

if ($AllowLan) {
  foreach ($portNum in @($FePort, $BePort)) {
    $ruleName = "EnglishCoach-IIS-$portNum"
    $existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
    if (-not $existingRule) {
      New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Protocol TCP -LocalPort $portNum -Action Allow | Out-Null
    }
  }
}

# 6. Register non-elevated AtLogOn Scheduled Task so deployed BE (:4001) auto-starts on Windows reboot
try {
  $ensureApiScript = Join-Path $PSScriptRoot 'ensure-api.ps1'
  $taskArgs = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$ensureApiScript`" -Port $NodeBePort"
  $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $taskArgs -WorkingDirectory $repoRoot
  $trigger = New-ScheduledTaskTrigger -AtLogOn -User $currentUser
  $trigger.Delay = 'PT15S'
  $principal = New-ScheduledTaskPrincipal -UserId $currentUser -LogonType Interactive -RunLevel Limited
  $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
  Register-ScheduledTask -TaskName 'EnglishCoach-IIS-API' -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
  Write-Output "[setup-iis] Da dang ky Scheduled Task 'EnglishCoach-IIS-API' tu dong bat BE port $NodeBePort khi dang nhap Windows."
} catch {
  Write-Warning "Khong the dang ky Scheduled Task (co the bo qua): $($_.Exception.Message)"
}

# 7. Rebuild FE & regenerate web.config (keeps existing non-elevated BE process intact)
Write-Output '[setup-iis] Dong bo lai web.config & FE build...'
& (Join-Path $PSScriptRoot 'publish-iis.ps1') -Reason 'admin-iis-fullstack-setup' -IisPort $FePort -IisApiPort $BePort -BePort $NodeBePort -SkipBeRestart

# Ensure current non-admin user keeps FullControl on any folders/files touched during Admin setup
foreach ($dir in @($fePath, $bePath, (Join-Path $repoRoot 'deploy\dist-staging'), (Join-Path $repoRoot 'client\dist'))) {
  if (Test-Path $dir) {
    & icacls $dir /grant "${currentUser}:(OI)(CI)F" /T | Out-Null
  }
}

Start-Sleep -Milliseconds 600
foreach ($checkUrl in @("http://localhost:$FePort/", "http://localhost:$FePort/api/health", "http://localhost:$BePort/api/health")) {
  try {
    $resp = Invoke-WebRequest -Uri $checkUrl -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Output "[setup-iis] OK $checkUrl -> HTTP $($resp.StatusCode) (Server=$($resp.Headers['Server']))"
  } catch {
    Write-Warning "[setup-iis] Probe $checkUrl -> $($_.Exception.Message)"
  }
}
