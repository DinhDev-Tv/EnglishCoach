param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('deploy-backend', 'deploy-frontend', 'verify')]
  [string]$Action,

  [string]$RepoRoot = '',
  [string]$BackendDir = 'C:\Project\EnglishCoachApi',
  [string]$FrontendDir = 'C:\Project\EnglishCoach',
  [string]$FrontendStagingDir = '',
  [string]$ServiceName = 'EnglishCoachAPI',
  [int]$BackendPort = 4001,
  [string]$DeployTarget = 'both',
  [string]$PublicSiteUrl = '',
  [string]$BuildNumber = '',
  [string]$GitCommit = '',
  [switch]$RunDbInit,
  [switch]$ForceNpmInstall,
  [switch]$OverwriteWebConfig
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
  $RepoRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
}

function Invoke-RobocopySafe {
  param(
    [string]$Source,
    [string]$Destination,
    [string[]]$ExtraArgs = @()
  )
  New-Item -ItemType Directory -Force -Path $Destination | Out-Null
  $argsAll = @($Source, $Destination, '/MIR', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/R:2', '/W:2') + $ExtraArgs
  & robocopy @argsAll | Out-Null
  $code = $LASTEXITCODE
  $global:LASTEXITCODE = 0
  if ($code -ge 8) {
    throw "Robocopy failed ($Source -> $Destination) with exit code $code"
  }
}

function Stop-BackendServiceSafe {
  param([string]$Name)
  $svc = Get-Service -Name $Name -ErrorAction SilentlyContinue
  if (-not $svc) {
    Write-Output "[BE] Service '$Name' chua ton tai — bo qua buoc dung service."
    return $false
  }
  if ($svc.Status -ne 'Stopped') {
    Write-Output "[BE] Stopping Windows Service '$Name'..."
    Stop-Service -Name $Name -Force -ErrorAction Stop
    $svc.WaitForStatus('Stopped', [TimeSpan]::FromSeconds(25))
    Start-Sleep -Milliseconds 700
  }
  Write-Output "[BE] Service '$Name' is Stopped."
  return $true
}

function Start-BackendServiceSafe {
  param([string]$Name)
  $svc = Get-Service -Name $Name -ErrorAction SilentlyContinue
  if (-not $svc) {
    throw "Windows Service '$Name' khong ton tai! Hay chay RUN-1-INSTALL-BACKEND-SERVICE-AS-ADMIN.cmd 1 lan truoc."
  }
  Write-Output "[BE] Starting Windows Service '$Name'..."
  Start-Service -Name $Name -ErrorAction Stop
  $svc.WaitForStatus('Running', [TimeSpan]::FromSeconds(25))
  Write-Output "[BE] Service '$Name' is Running."
}

function Write-ProductionPackageJson {
  param(
    [string]$SourceServerPkg,
    [string]$TargetPkg
  )
  # Move msnodesqlv8 -> optionalDependencies so Windows Servers in tedious TCP mode never fail native builds
  $pkgJson = Get-Content -Path $SourceServerPkg -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($pkgJson.dependencies.PSObject.Properties['msnodesqlv8']) {
    $msNodeVer = $pkgJson.dependencies.msnodesqlv8
    $pkgJson.dependencies.PSObject.Properties.Remove('msnodesqlv8')
    if (-not $pkgJson.PSObject.Properties['optionalDependencies']) {
      $pkgJson | Add-Member -MemberType NoteProperty -Name 'optionalDependencies' -Value ([pscustomobject]@{})
    }
    $pkgJson.optionalDependencies | Add-Member -MemberType NoteProperty -Name 'msnodesqlv8' -Value $msNodeVer -Force
  }
  $text = ($pkgJson | ConvertTo-Json -Depth 10) + "`r`n"
  [System.IO.File]::WriteAllText($TargetPkg, $text, $utf8NoBom)
}

function Write-DefaultFrontendWebConfig {
  param(
    [string]$TargetPath,
    [int]$Port
  )
  $xml = @"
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
    </staticContent>
    <security>
      <requestFiltering>
        <hiddenSegments>
          <remove segment="logs" />
          <add segment="logs" />
        </hiddenSegments>
      </requestFiltering>
    </security>
    <rewrite>
      <rules>
        <rule name="Proxy API to Windows Service Node BE" stopProcessing="true">
          <match url="^api/(.*)" />
          <action type="Rewrite" url="http://127.0.0.1:$Port/api/{R:1}" />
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
  [System.IO.File]::WriteAllText($TargetPath, $xml, $utf8NoBom)
}

function Test-BackendHealth {
  param(
    [int]$Port,
    [int]$MaxAttempts = 15,
    [int]$DelaySeconds = 2
  )
  $url = "http://127.0.0.1:$Port/api/health"
  for ($i = 1; $i -le $MaxAttempts; $i++) {
    try {
      $resp = Invoke-RestMethod -Uri $url -Method Get -TimeoutSec 5
      if ($resp.ok -eq $true -or $resp.status -eq 'ok') {
        Write-Output ("[HEALTH] 200 OK ({0}) on attempt {1}/{2}" -f $url, $i, $MaxAttempts)
        return $true
      }
    } catch {
      Write-Output ("[HEALTH] Waiting for {0} ({1}/{2})..." -f $url, $i, $MaxAttempts)
    }
    Start-Sleep -Seconds $DelaySeconds
  }
  return $false
}

# ==============================================================================
# ACTION 1: DEPLOY BACKEND
# ==============================================================================
if ($Action -eq 'deploy-backend') {
  $srcServer = Join-Path $RepoRoot 'server'
  $targetSrc = Join-Path $BackendDir 'src'
  $targetPkg = Join-Path $BackendDir 'package.json'
  $backupDir = Join-Path $BackendDir '.backup-prev'
  $backupSrc = Join-Path $backupDir 'src'

  New-Item -ItemType Directory -Force -Path $BackendDir | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $BackendDir 'logs') | Out-Null

  # Record previous package.json hash to avoid unnecessary npm install
  $prevPkgHash = if (Test-Path $targetPkg) { (Get-FileHash $targetPkg -Algorithm SHA256).Hash } else { '' }

  # 1) Backup current src for instant rollback
  if (Test-Path $targetSrc) {
    Write-Output "[BE] Backing up current src -> $backupSrc ..."
    Invoke-RobocopySafe -Source $targetSrc -Destination $backupSrc
  }

  # 2) Stop service cleanly
  Stop-BackendServiceSafe -Name $ServiceName | Out-Null

  # 3) Mirror server/src (preserves .env, logs/, tools/, node_modules/)
  Write-Output "[BE] Mirroring server/src -> $targetSrc ..."
  Invoke-RobocopySafe -Source (Join-Path $srcServer 'src') -Destination $targetSrc

  # 4) Sync production package.json & deploy-info.json
  Write-ProductionPackageJson -SourceServerPkg (Join-Path $srcServer 'package.json') -TargetPkg $targetPkg
  $newPkgHash = (Get-FileHash $targetPkg -Algorithm SHA256).Hash

  $deployMeta = [ordered]@{
    publishedAt = (Get-Date).ToString('o')
    reason      = if ($BuildNumber) { "jenkins-build-$BuildNumber" } else { 'jenkins-cd' }
    gitCommit   = $GitCommit
    serviceName = $ServiceName
    port        = $BackendPort
  } | ConvertTo-Json -Depth 5
  [System.IO.File]::WriteAllText((Join-Path $BackendDir 'deploy-info.json'), $deployMeta + "`r`n", $utf8NoBom)

  # 5) Install prod dependencies only if needed
  $needInstall = $ForceNpmInstall.IsPresent -or (-not (Test-Path (Join-Path $BackendDir 'node_modules'))) -or ($prevPkgHash -ne $newPkgHash)
  if ($needInstall) {
    Write-Output '[BE] Installing production node_modules (--omit=dev --omit=optional)...'
    Push-Location $BackendDir
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
      & npm.cmd install --omit=dev --omit=optional --no-audit --no-fund
      $npmCode = $LASTEXITCODE
      $global:LASTEXITCODE = 0
      if ($npmCode -ne 0) { throw "Backend npm install failed ($npmCode)." }
    } finally {
      $ErrorActionPreference = $prevEap
      Pop-Location
    }
  } else {
    Write-Output '[BE] package.json unchanged & node_modules present -> skipping npm install.'
  }

  # 6) Optional idempotent SQL Server migration / vocab seed
  if ($RunDbInit.IsPresent) {
    Write-Output '[BE] Running idempotent DB init/migration (node src/db/initDb.js)...'
    Push-Location $BackendDir
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
      & node 'src\db\initDb.js'
      $initCode = $LASTEXITCODE
      $global:LASTEXITCODE = 0
      if ($initCode -ne 0) { throw "DB initDb.js failed ($initCode)." }
    } finally {
      $ErrorActionPreference = $prevEap
      Pop-Location
    }
  }

  # 7) Start service
  Start-BackendServiceSafe -Name $ServiceName
  exit 0
}

# ==============================================================================
# ACTION 2: DEPLOY FRONTEND (IIS)
# ==============================================================================
if ($Action -eq 'deploy-frontend') {
  if ([string]::IsNullOrWhiteSpace($FrontendStagingDir) -or (-not (Test-Path $FrontendStagingDir))) {
    throw "Frontend staging dir khong ton tai: $FrontendStagingDir"
  }

  $backupFe = Join-Path $FrontendDir '.backup-prev'
  New-Item -ItemType Directory -Force -Path $FrontendDir | Out-Null

  if (Test-Path (Join-Path $FrontendDir 'index.html')) {
    Write-Output "[FE] Backing up current IIS frontend -> $backupFe ..."
    Invoke-RobocopySafe -Source $FrontendDir -Destination $backupFe -ExtraArgs @('/XD', '.backup-prev', 'logs')
  }

  Write-Output "[FE] Mirroring $FrontendStagingDir -> $FrontendDir (preserving web.config & logs)..."
  Invoke-RobocopySafe -Source $FrontendStagingDir -Destination $FrontendDir -ExtraArgs @('/XD', '.backup-prev', 'logs', '/XF', 'web.config')

  $webConfigPath = Join-Path $FrontendDir 'web.config'
  if ($OverwriteWebConfig.IsPresent -or (-not (Test-Path $webConfigPath))) {
    Write-Output "[FE] Writing IIS web.config (API proxy -> 127.0.0.1:$BackendPort)..."
    Write-DefaultFrontendWebConfig -TargetPath $webConfigPath -Port $BackendPort
  } else {
    Write-Output '[FE] Preserved existing IIS web.config.'
  }

  exit 0
}

# ==============================================================================
# ACTION 3: VERIFY HEALTH GATE + AUTO-ROLLBACK ON FAILURE
# ==============================================================================
if ($Action -eq 'verify') {
  $beHealthy = Test-BackendHealth -Port $BackendPort -MaxAttempts 15 -DelaySeconds 2

  if (-not $beHealthy) {
    Write-Output "[VERIFY] Backend health check FAILED on port $BackendPort!"

    $backupSrc = Join-Path $BackendDir '.backup-prev\src'
    if (($DeployTarget -in @('both', 'backend')) -and (Test-Path $backupSrc)) {
      Write-Output "[ROLLBACK] Restoring previous Backend src from $backupSrc ..."
      Stop-BackendServiceSafe -Name $ServiceName | Out-Null
      Invoke-RobocopySafe -Source $backupSrc -Destination (Join-Path $BackendDir 'src')
      Start-BackendServiceSafe -Name $ServiceName
      $recovered = Test-BackendHealth -Port $BackendPort -MaxAttempts 10 -DelaySeconds 2
      Write-Output ("[ROLLBACK] Previous version recovered: {0}" -f $recovered)
    }

    throw "Health gate failed for http://127.0.0.1:$BackendPort/api/health"
  }

  if (-not [string]::IsNullOrWhiteSpace($PublicSiteUrl)) {
    $probeUrl = $PublicSiteUrl.TrimEnd('/') + '/api/health'
    try {
      $pubRes = Invoke-RestMethod -Uri $probeUrl -Method Get -TimeoutSec 10
      Write-Output ("[VERIFY] Public endpoint OK: {0} -> ok={1}" -f $probeUrl, $pubRes.ok)
    } catch {
      Write-Output ("[VERIFY] WARNING: Public endpoint probe failed ({0}): {1}" -f $probeUrl, $_.Exception.Message)
    }
  }

  Write-Output '[VERIFY] All production health checks PASSED.'
  exit 0
}
