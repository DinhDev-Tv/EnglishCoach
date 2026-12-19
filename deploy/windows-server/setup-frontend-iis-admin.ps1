param(
  [string]$SiteName = 'EnglishCoach',
  [string]$PoolName = 'EnglishCoachPool',
  [int]$Port = 8080,
  [int]$BackendPort = 4001
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Error "Script nay can quyen Administrator. Hay bam chuot phai vao RUN-2-SETUP-FRONTEND-IIS-AS-ADMIN.cmd va chon 'Run as administrator'."
  exit 1
}

$feDir = $PSScriptRoot
$logsDir = Join-Path $feDir 'logs\iis'
New-Item -ItemType Directory -Force -Path $logsDir | Out-Null

$w3svc = Get-Service -Name W3SVC -ErrorAction SilentlyContinue
if (-not $w3svc) {
  Write-Error 'May chu nay chua cai dat IIS (World Wide Web Publishing Service / W3SVC). Hay bat Role "Web Server (IIS)" trong Server Manager truoc.'
  exit 1
}

# Check URL Rewrite + ARR
$hasRewrite = Test-Path 'C:\Windows\System32\inetsrv\rewrite.dll'
$hasArr = Test-Path 'C:\Program Files\IIS\Application Request Routing\requestRouter.dll'

if (-not $hasRewrite -or -not $hasArr) {
  $winget = Get-Command winget -ErrorAction SilentlyContinue
  if ($winget) {
    if (-not $hasRewrite) {
      Write-Output '[setup-fe] Installing IIS URL Rewrite 2.1...'
      & winget install --id Microsoft.IIS.URLRewrite --exact --silent --accept-package-agreements --accept-source-agreements
      $hasRewrite = Test-Path 'C:\Windows\System32\inetsrv\rewrite.dll'
    }
    if (-not $hasArr) {
      Write-Output '[setup-fe] Installing IIS Application Request Routing 3.0...'
      & winget install --id Microsoft.IIS.ApplicationRequestRouting --exact --silent --accept-package-agreements --accept-source-agreements
      $hasArr = Test-Path 'C:\Program Files\IIS\Application Request Routing\requestRouter.dll'
    }
  }
}

if ($w3svc.Status -ne 'Running') {
  Start-Service -Name W3SVC
}

# Grant IIS permissions
& icacls $feDir /grant "IIS_IUSRS:(OI)(CI)RX" "IUSR:(OI)(CI)RX" | Out-Null
& icacls (Join-Path $feDir 'logs') /grant "IIS_IUSRS:(OI)(CI)M" "IUSR:(OI)(CI)RX" /T | Out-Null

Import-Module WebAdministration -ErrorAction Stop

if ($hasArr) {
  Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Filter 'system.webServer/proxy' -Name 'enabled' -Value 'True'
}

$poolPath = "IIS:\AppPools\$PoolName"
if (-not (Test-Path $poolPath)) {
  New-WebAppPool -Name $PoolName | Out-Null
}
Set-ItemProperty $poolPath -Name managedRuntimeVersion -Value ''
Set-ItemProperty $poolPath -Name startMode -Value 'AlwaysRunning'

$sitePath = "IIS:\Sites\$SiteName"
if (Test-Path $sitePath) {
  Set-ItemProperty $sitePath -Name physicalPath -Value $feDir
  Set-ItemProperty $sitePath -Name applicationPool -Value $PoolName
} else {
  New-Website -Name $SiteName -Port $Port -PhysicalPath $feDir -ApplicationPool $PoolName -Force | Out-Null
}
Set-ItemProperty $sitePath -Name 'logFile.directory' -Value $logsDir

if ((Get-WebAppPoolState -Name $PoolName).Value -ne 'Started') {
  Start-WebAppPool -Name $PoolName
}
Start-Website -Name $SiteName

$ruleName = "EnglishCoach-Web-TCP-$Port"
if (-not (Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue)) {
  New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Protocol TCP -LocalPort $Port -Action Allow -Profile Any | Out-Null
}

Write-Output ''
Write-Output '============================================================'
Write-Output "IIS Frontend Site : $SiteName (http://localhost:$Port)"
Write-Output "Physical Path     : $feDir"
Write-Output "URL Rewrite       : $hasRewrite"
Write-Output "ARR Reverse Proxy : $hasArr (proxy /api/* -> 127.0.0.1:$BackendPort)"
if (-not $hasRewrite -or -not $hasArr) {
  Write-Warning 'Luu y: Neu Server chua cai URL Rewrite 2.1 hoac ARR 3.0, hay tai tu microsoft.com de dung /api/* proxy va React SPA F5.'
}
Write-Output '============================================================'
