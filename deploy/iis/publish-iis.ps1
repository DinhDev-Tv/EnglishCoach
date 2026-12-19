param(
  [string]$Reason = 'manual-publish',
  [int]$IisPort = 8080,
  [int]$IisApiPort = 8081,
  [int]$BePort = 18401,
  [string]$ApiBaseUrl = '',
  [switch]$SkipBuild,
  [switch]$SkipBeRestart,
  [switch]$ForceRewrite
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$repoRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$clientDir = Join-Path $repoRoot 'client'
$serverDir = Join-Path $repoRoot 'server'
$deployDir = Join-Path $repoRoot 'deploy'
$distDir = Join-Path $deployDir 'dist-staging'
$publishDir = Join-Path $deployDir 'iis-www'
$apiPublishDir = Join-Path $deployDir 'iis-api'
$historyLog = Join-Path $deployDir 'deploy-history.log'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

New-Item -ItemType Directory -Force -Path $publishDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $publishDir 'logs') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $publishDir 'logs\iis') | Out-Null
New-Item -ItemType Directory -Force -Path $apiPublishDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $apiPublishDir 'logs') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $apiPublishDir 'logs\iis') | Out-Null
$beLogsDir = Join-Path $apiPublishDir 'logs'
$feLogsDir = Join-Path $publishDir 'logs'

$hasRewrite = $ForceRewrite -or (Test-Path 'C:\Windows\System32\inetsrv\rewrite.dll')
$hasArr = Test-Path 'C:\Program Files\IIS\Application Request Routing\requestRouter.dll'
$useReverseProxy = $hasRewrite -and $hasArr
$spaFallbackMode = if ($hasRewrite) { 'url-rewrite' } else { 'http-errors' }
$publishedAt = (Get-Date).ToString('o')
$iisUrl = "http://localhost:$IisPort"
$iisApiUrl = "http://localhost:$IisApiPort"

# ==============================================================================
# PHASE BE: Deploy Backend (server/ -> deploy/iis-api) & run on dedicated port
# ==============================================================================
Write-Output "[publish-iis] Deploying Backend -> $apiPublishDir (port=$BePort)..."
$serverSrc = Join-Path $serverDir 'src'
$apiSrc = Join-Path $apiPublishDir 'src'
New-Item -ItemType Directory -Force -Path $apiSrc | Out-Null

& robocopy $serverSrc $apiSrc /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
$beRc = $LASTEXITCODE
if ($beRc -ge 8) {
  throw "Robocopy BE src that bai voi exit code $beRc"
}

Copy-Item -Path (Join-Path $serverDir 'package.json') -Destination (Join-Path $apiPublishDir 'package.json') -Force
$serverLock = Join-Path $serverDir 'package-lock.json'
if (Test-Path $serverLock) {
  Copy-Item -Path $serverLock -Destination (Join-Path $apiPublishDir 'package-lock.json') -Force
}

$serverNodeModules = Join-Path $serverDir 'node_modules'
if (-not (Test-Path $serverNodeModules)) {
  throw "Khong tim thay $serverNodeModules. Hay chay 'npm --prefix server install' truoc."
}
$apiNodeModules = Join-Path $apiPublishDir 'node_modules'
if (-not (Test-Path $apiNodeModules)) {
  New-Item -ItemType Junction -Path $apiNodeModules -Target $serverNodeModules | Out-Null
}

# Build isolated production .env for deploy/iis-api
$sourceEnv = Join-Path $repoRoot '.env'
if (-not (Test-Path $sourceEnv)) {
  $sourceEnv = Join-Path $repoRoot '.env.example'
}
$envLines = @()
if (Test-Path $sourceEnv) {
  $envLines = Get-Content -Path $sourceEnv -Encoding UTF8
}
$updatedEnv = New-Object System.Collections.Generic.List[string]
$sawPort = $false
$sawMode = $false
$sawLogDir = $false
foreach ($line in $envLines) {
  if ($line -match '^\s*PORT\s*=') {
    $updatedEnv.Add("PORT=$BePort")
    $sawPort = $true
  } elseif ($line -match '^\s*DEPLOY_MODE\s*=') {
    $updatedEnv.Add('DEPLOY_MODE=iis-production')
    $sawMode = $true
  } elseif ($line -match '^\s*LOG_DIR\s*=') {
    $updatedEnv.Add("LOG_DIR=$beLogsDir")
    $sawLogDir = $true
  } else {
    $updatedEnv.Add($line)
  }
}
if (-not $sawPort) { $updatedEnv.Add("PORT=$BePort") }
if (-not $sawMode) { $updatedEnv.Add('DEPLOY_MODE=iis-production') }
if (-not $sawLogDir) { $updatedEnv.Add("LOG_DIR=$beLogsDir") }
[System.IO.File]::WriteAllText((Join-Path $apiPublishDir '.env'), ($updatedEnv -join "`r`n") + "`r`n", $utf8NoBom)

# Generate BE web.config (Reverse Proxy when ARR + Rewrite installed, clean fallback otherwise)
if ($useReverseProxy) {
  $beWebConfig = @"
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <security>
      <requestFiltering>
        <hiddenSegments>
          <remove segment="logs" />
          <add segment="logs" />
          <remove segment=".env" />
          <add segment=".env" />
        </hiddenSegments>
      </requestFiltering>
    </security>
    <rewrite>
      <rules>
        <rule name="Proxy EnglishCoachAPI to Node BE" stopProcessing="true">
          <match url="(.*)" />
          <action type="Rewrite" url="http://127.0.0.1:$BePort/{R:1}" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
"@
} else {
  $beWebConfig = @'
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <directoryBrowse enabled="false" />
    <security>
      <requestFiltering>
        <hiddenSegments>
          <remove segment="logs" />
          <add segment="logs" />
          <remove segment=".env" />
          <add segment=".env" />
        </hiddenSegments>
      </requestFiltering>
    </security>
  </system.webServer>
</configuration>
'@
}
[System.IO.File]::WriteAllText((Join-Path $apiPublishDir 'web.config'), $beWebConfig, $utf8NoBom)

$beFilesCount = (Get-ChildItem -Path $apiSrc -Recurse -File).Count + 3
$beMeta = [ordered]@{
  publishedAt         = $publishedAt
  reason              = $Reason
  bePort              = $BePort
  deployMode          = 'iis-production'
  iisApiUrl           = $iisApiUrl
  reverseProxyEnabled = $useReverseProxy
  filesCount          = $beFilesCount
}
[System.IO.File]::WriteAllText((Join-Path $apiPublishDir 'deploy-info.json'), ($beMeta | ConvertTo-Json -Depth 4), $utf8NoBom)

# Restart deployed BE worker on $BePort unless skipped (used inside Admin bootstrap)
if (-not $SkipBeRestart) {
  Write-Output "[publish-iis] Restarting deployed Backend API on port $BePort..."
  & (Join-Path $PSScriptRoot 'ensure-api.ps1') -Port $BePort -WorkingDir $apiPublishDir -RestartApi
} else {
  Write-Output "[publish-iis] Ensuring deployed Backend API on port $BePort (SkipBeRestart)..."
  & (Join-Path $PSScriptRoot 'ensure-api.ps1') -Port $BePort -WorkingDir $apiPublishDir
}

# Read actual active port (in case ensure-api switched away from an excluded port)
$activePortFile = Join-Path $beLogsDir 'active-be-port.txt'
if (Test-Path $activePortFile) {
  $rawActivePort = (Get-Content -Path $activePortFile -ErrorAction SilentlyContinue | Select-Object -First 1)
  $parsedPort = 0
  if ($rawActivePort -and [int]::TryParse($rawActivePort.Trim(), [ref]$parsedPort) -and $parsedPort -gt 0) {
    $BePort = $parsedPort
  }
}

# ==============================================================================
# PHASE FE: Build React Client & Mirror to deploy/iis-www
# ==============================================================================
if ([string]::IsNullOrWhiteSpace($ApiBaseUrl)) {
  $effectiveApiBase = if ($useReverseProxy) { '' } else { "http://localhost:$BePort" }
} else {
  $effectiveApiBase = $ApiBaseUrl.Trim().TrimEnd('/')
}

if (-not $SkipBuild) {
  $prevApiBase = $env:VITE_API_BASE_URL
  try {
    $env:VITE_API_BASE_URL = $effectiveApiBase
    Write-Output "[publish-iis] Building Frontend (VITE_API_BASE_URL='$($env:VITE_API_BASE_URL)')..."
    Push-Location $repoRoot
    try {
      & npm --prefix client run build -- --outDir ../deploy/dist-staging --emptyOutDir
      if ($LASTEXITCODE -ne 0) {
        throw "Client build failed with exit code $LASTEXITCODE"
      }
    } finally {
      Pop-Location
    }
  } finally {
    if ($null -eq $prevApiBase) {
      Remove-Item Env:\VITE_API_BASE_URL -ErrorAction SilentlyContinue
    } else {
      $env:VITE_API_BASE_URL = $prevApiBase
    }
  }
}

$distIndex = Join-Path $distDir 'index.html'
if (-not (Test-Path $distIndex)) {
  throw "Khong tim thay build output: $distIndex"
}

Write-Output "[publish-iis] Mirroring $distDir -> $publishDir ..."
& robocopy $distDir $publishDir /MIR /NFL /NDL /NJH /NJS /NP /XF web.config deploy-info.json /XD logs | Out-Null
$feRc = $LASTEXITCODE
if ($feRc -ge 8) {
  throw "Robocopy FE dist that bai voi exit code $feRc"
}

# Generate FE web.config tailored to installed IIS modules
if ($useReverseProxy) {
  $fallbackBlock = @"
    <rewrite>
      <rules>
        <rule name="Proxy API to Deployed BE" stopProcessing="true">
          <match url="^api/(.*)" />
          <action type="Rewrite" url="http://127.0.0.1:$BePort/api/{R:1}" />
        </rule>
        <rule name="React SPA Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>
"@
} elseif ($hasRewrite) {
  $fallbackBlock = @'
    <rewrite>
      <rules>
        <rule name="React SPA Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>
'@
} else {
  $fallbackBlock = @'
    <httpErrors errorMode="Custom" existingResponse="Replace">
      <remove statusCode="404" />
      <error statusCode="404" path="/index.html" responseMode="ExecuteURL" />
    </httpErrors>
'@
}

$feWebConfig = @"
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <defaultDocument>
      <files>
        <clear />
        <add value="index.html" />
      </files>
    </defaultDocument>
    <staticContent>
      <remove fileExtension=".json" />
      <mimeMap fileExtension=".json" mimeType="application/json; charset=utf-8" />
      <remove fileExtension=".svg" />
      <mimeMap fileExtension=".svg" mimeType="image/svg+xml" />
      <remove fileExtension=".woff" />
      <mimeMap fileExtension=".woff" mimeType="font/woff" />
      <remove fileExtension=".woff2" />
      <mimeMap fileExtension=".woff2" mimeType="font/woff2" />
      <remove fileExtension=".webmanifest" />
      <mimeMap fileExtension=".webmanifest" mimeType="application/manifest+json" />
    </staticContent>
    <security>
      <requestFiltering>
        <hiddenSegments>
          <remove segment="logs" />
          <add segment="logs" />
        </hiddenSegments>
      </requestFiltering>
    </security>
$fallbackBlock
  </system.webServer>
  <location path="index.html">
    <system.webServer>
      <httpProtocol>
        <customHeaders>
          <add name="Cache-Control" value="no-cache, no-store, must-revalidate" />
          <add name="Pragma" value="no-cache" />
          <add name="Expires" value="0" />
        </customHeaders>
      </httpProtocol>
    </system.webServer>
  </location>
</configuration>
"@
[System.IO.File]::WriteAllText((Join-Path $publishDir 'web.config'), $feWebConfig, $utf8NoBom)

$feFilesCount = (Get-ChildItem -Path $publishDir -Recurse -File).Count
$feMeta = [ordered]@{
  publishedAt         = $publishedAt
  reason              = $Reason
  apiBaseUrl          = $effectiveApiBase
  bePort              = $BePort
  iisUrl              = $iisUrl
  iisApiUrl           = $iisApiUrl
  spaFallbackMode     = $spaFallbackMode
  reverseProxyEnabled = $useReverseProxy
  filesCount          = $feFilesCount
}
[System.IO.File]::WriteAllText((Join-Path $publishDir 'deploy-info.json'), ($feMeta | ConvertTo-Json -Depth 4), $utf8NoBom)

$historyLine = "$publishedAt | reason=$Reason | feFiles=$feFilesCount | beFiles=$beFilesCount | fallback=$spaFallbackMode | reverseProxy=$useReverseProxy | iis=$iisUrl | be=http://localhost:$BePort"
[System.IO.File]::AppendAllText($historyLog, "$historyLine`r`n", $utf8NoBom)

# ==============================================================================
# PHASE PROBE: Check live status of FE IIS, BE Direct, and IIS BE Reverse Proxy
# ==============================================================================
$iisFeStatus = 'PENDING_ADMIN_SETUP'
try {
  $feProbe = Invoke-WebRequest -Uri "$iisUrl/deploy-info.json" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
  if ($feProbe.StatusCode -eq 200) {
    $parsedFe = $feProbe.Content | ConvertFrom-Json
    if ($parsedFe.publishedAt -eq $publishedAt) {
      $iisFeStatus = 'LIVE'
    } else {
      $iisFeStatus = 'LIVE_STALE_PATH'
    }
  }
} catch {
  $iisFeStatus = 'PENDING_ADMIN_SETUP'
}

$beDirectStatus = 'DOWN'
try {
  $beProbe = Invoke-RestMethod -Uri "http://localhost:$BePort/api/health" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
  if ($beProbe -and $beProbe.ok -eq $true) {
    $beDirectStatus = 'LIVE'
  }
} catch {
  $beDirectStatus = 'DOWN'
}

$iisBeProxyStatus = if ($useReverseProxy) { 'PENDING_CHECK' } else { 'DIRECT_CORS_MODE' }
if ($useReverseProxy) {
  try {
    $proxyHealth = Invoke-RestMethod -Uri "$iisUrl/api/health" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    $apiSiteHealth = Invoke-RestMethod -Uri "$iisApiUrl/api/health" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    if ($proxyHealth.ok -eq $true -and $apiSiteHealth.ok -eq $true) {
      $iisBeProxyStatus = 'LIVE'
    }
  } catch {
    $iisBeProxyStatus = 'PENDING_ADMIN_SETUP'
  }
}

Write-Output "FE_PUBLISH_DIR=$publishDir"
Write-Output "BE_PUBLISH_DIR=$apiPublishDir"
Write-Output "FE_LOGS_DIR=$feLogsDir"
Write-Output "BE_LOGS_DIR=$beLogsDir"
Write-Output "SPA_FALLBACK_MODE=$spaFallbackMode"
Write-Output "REVERSE_PROXY_ENABLED=$useReverseProxy"
Write-Output "PUBLISHED_AT=$publishedAt"
Write-Output "FE_FILES_COUNT=$feFilesCount"
Write-Output "BE_FILES_COUNT=$beFilesCount"
Write-Output "IIS_URL=$iisUrl"
Write-Output "IIS_API_URL=$iisApiUrl"
Write-Output "BE_DIRECT_URL=http://localhost:$BePort"
Write-Output "IIS_STATUS=$iisFeStatus"
Write-Output "IIS_FE_STATUS=$iisFeStatus"
Write-Output "BE_DIRECT_STATUS=$beDirectStatus"
Write-Output "IIS_BE_PROXY_STATUS=$iisBeProxyStatus"

if (-not $useReverseProxy -or $iisFeStatus -eq 'PENDING_ADMIN_SETUP') {
  $adminCmd = Join-Path $PSScriptRoot 'RUN-ONCE-AS-ADMIN.cmd'
  Write-Output "NOTE=Chay 1 lan voi quyen Administrator de cai URL Rewrite + ARR Proxy va gan IIS BE port $IisApiPort -> $adminCmd"
}

exit 0
