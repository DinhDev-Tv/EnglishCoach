param(
  [int]$BackendPort = 4001,
  [int]$FrontendPort = 8080,
  [string]$ApiBaseUrl = ''
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$repoRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$serverDir = Join-Path $repoRoot 'server'
$clientDir = Join-Path $repoRoot 'client'
$releaseDir = Join-Path $repoRoot 'release-manual'
$beOut = Join-Path $releaseDir 'backend'
$feOut = Join-Path $releaseDir 'frontend'
$zipOut = Join-Path $releaseDir 'english-coach-windows-server.zip'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

Write-Output '[pack] Preparing release-manual/ (preserving any existing backend node_modules or .env)...'
New-Item -ItemType Directory -Force -Path $releaseDir | Out-Null
New-Item -ItemType Directory -Force -Path $beOut | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $beOut 'logs') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $beOut 'tools') | Out-Null
New-Item -ItemType Directory -Force -Path $feOut | Out-Null

# ==============================================================================
# 1. PACK BACKEND (Node.js Windows Service)
# ==============================================================================
Write-Output '[pack] Packaging Backend -> release-manual/backend ...'
$beSrcOut = Join-Path $beOut 'src'
New-Item -ItemType Directory -Force -Path $beSrcOut | Out-Null
& robocopy (Join-Path $serverDir 'src') $beSrcOut /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) {
  throw "Robocopy server/src failed with exit code $LASTEXITCODE"
}

# Move msnodesqlv8 to optionalDependencies so Windows Servers without C++ Build Tools install cleanly in tedious TCP mode
$pkgJson = Get-Content -Path (Join-Path $serverDir 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ($pkgJson.dependencies.PSObject.Properties['msnodesqlv8']) {
  $msNodeVer = $pkgJson.dependencies.msnodesqlv8
  $pkgJson.dependencies.PSObject.Properties.Remove('msnodesqlv8')
  if (-not $pkgJson.PSObject.Properties['optionalDependencies']) {
    $pkgJson | Add-Member -MemberType NoteProperty -Name 'optionalDependencies' -Value ([pscustomobject]@{})
  }
  $pkgJson.optionalDependencies | Add-Member -MemberType NoteProperty -Name 'msnodesqlv8' -Value $msNodeVer -Force
}
$pkgJsonText = ($pkgJson | ConvertTo-Json -Depth 10) + "`r`n"
[System.IO.File]::WriteAllText((Join-Path $beOut 'package.json'), $pkgJsonText, $utf8NoBom)

# Generate strong random JWT secret for target Windows Server template
$rngBytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($rngBytes)
$jwtSecret = [Convert]::ToBase64String($rngBytes).Replace('+', '-').Replace('/', '_').TrimEnd('=')

$envContent = @"
PORT=$BackendPort
DEPLOY_MODE=iis-production
JWT_SECRET=$jwtSecret

# SQL Server qua TCP/IP port 1433 (khong can C++ Build Tools hay ODBC)
DB_DRIVER=tedious
DB_SERVER=127.0.0.1
DB_PORT=1433
DB_NAME=EnglishFlashcardDB
DB_USER=sa
DB_PASSWORD=CHANGE_ME_YOUR_SA_PASSWORD

DEFAULT_MCP_USERNAME=student

# Optional: dien Gemini API Key neu muon bat AI Coach cho tat ca nguoi dung
GEMINI_API_KEY=
GEMINI_MODEL=gemini-4-hydrogen
"@
$envText = $envContent.TrimEnd() + "`r`n"
[System.IO.File]::WriteAllText((Join-Path $beOut '.env.example'), $envText, $utf8NoBom)
if (-not (Test-Path (Join-Path $beOut '.env'))) {
  [System.IO.File]::WriteAllText((Join-Path $beOut '.env'), $envText, $utf8NoBom)
}

$serviceScripts = @(
  'install-backend-service-admin.ps1',
  'RUN-1-INSTALL-BACKEND-SERVICE-AS-ADMIN.cmd',
  'uninstall-backend-service-admin.ps1',
  'RUN-UNINSTALL-BACKEND-SERVICE-AS-ADMIN.cmd'
)
foreach ($f in $serviceScripts) {
  Copy-Item -Path (Join-Path $PSScriptRoot $f) -Destination (Join-Path $beOut $f) -Force
}

# Build self-contained .NET Service Host into tools/ (zero external downloads needed on Windows Server)
$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$hostExeOut = Join-Path $beOut 'tools\EnglishCoachServiceHost.exe'
if (Test-Path $csc) {
  Write-Output '[pack] Compiling native EnglishCoachServiceHost.exe (.NET ServiceBase)...'
  $csTmp = Join-Path $beOut 'tools\ServiceHost.cs'
  $installSrc = Get-Content -Path (Join-Path $PSScriptRoot 'install-backend-service-admin.ps1') -Raw -Encoding UTF8
  if ($installSrc -match "(?s)\`$csCode = @'\r?\n(.*?)\r?\n'@") {
    [System.IO.File]::WriteAllText($csTmp, $Matches[1], $utf8NoBom)
    & $csc /nologo /target:exe /out:$hostExeOut /reference:System.ServiceProcess.dll $csTmp | Out-Null
    Remove-Item $csTmp -ErrorAction SilentlyContinue
    if (Test-Path $hostExeOut) {
      Write-Output '[pack] Bundled native EnglishCoachServiceHost.exe successfully.'
    }
  }
}

# Optional NSSM cache if already cached locally (skip noisy external HTTP 503 during packing)
$nssmExeOut = Join-Path $beOut 'tools\nssm.exe'
$nssmCachedExe = Join-Path $repoRoot 'deploy\windows-server\.cache\nssm.exe'
if (Test-Path $nssmCachedExe) {
  Copy-Item -Path $nssmCachedExe -Destination $nssmExeOut -Force
  Write-Output '[pack] Also included cached NSSM 2.24 (win64/nssm.exe).'
}

# ==============================================================================
# 2. BUILD & PACK FRONTEND (React Vite Static + IIS web.config)
# ==============================================================================
Write-Output '[pack] Building Frontend (Vite production bundle)...'
$prevApiEnv = $env:VITE_API_BASE_URL
if ([string]::IsNullOrWhiteSpace($ApiBaseUrl)) {
  Remove-Item Env:VITE_API_BASE_URL -ErrorAction SilentlyContinue
} else {
  $env:VITE_API_BASE_URL = $ApiBaseUrl
}

Push-Location $clientDir
try {
  & npx vite build --outDir $feOut --emptyOutDir
  if ($LASTEXITCODE -ne 0) {
    throw "Frontend build failed (exit code $LASTEXITCODE)."
  }
} finally {
  if ($null -ne $prevApiEnv) {
    $env:VITE_API_BASE_URL = $prevApiEnv
  } else {
    Remove-Item Env:VITE_API_BASE_URL -ErrorAction SilentlyContinue
  }
  Pop-Location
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
          <action type="Rewrite" url="http://127.0.0.1:$BackendPort/api/{R:1}" />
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
[System.IO.File]::WriteAllText((Join-Path $feOut 'web.config'), $feWebConfig, $utf8NoBom)

foreach ($f in @('setup-frontend-iis-admin.ps1', 'RUN-2-SETUP-FRONTEND-IIS-AS-ADMIN.cmd')) {
  Copy-Item -Path (Join-Path $PSScriptRoot $f) -Destination (Join-Path $feOut $f) -Force
}

# ==============================================================================
# 3. WRITE DEPLOY GUIDE & CREATE CLEAN ZIP ARCHIVE (no node_modules / lockfiles)
# ==============================================================================
$guideMd = @"
# Huong dan Deploy EnglishCoach len Windows Server (163.223.9.17)

Goi nay da duoc dong goi san gom:
- **backend/**: Node.js REST API + Production Skills (`src/prompts/`) + Windows Service Installer (`services.msc`).
- **frontend/**: React Vite da build + IIS `web.config` (proxy `/api/*` -> `127.0.0.1:$BackendPort`).

## Yeu cau tren Windows Server
1. Da cai **Node.js LTS** (`node -v`).
2. Da bat **IIS (Web Server)** + **URL Rewrite 2.1** + **ARR 3.0**.
3. SQL Server da bat TCP/IP port `1433` va tai khoan `sa`.

## 3 Buoc Cai Dat Nhanh

### Buoc 1: Cau hinh mat khau SQL Server
- Giai nen thu muc nay vao vi du `C:\Project\EnglishCoach\` / `C:\Project\EnglishCoachApi\`.
- Mo file `backend\.env`, sua dong:
  `DB_PASSWORD=CHANGE_ME_YOUR_SA_PASSWORD`
  thanh mat khau `sa` tren Windows Server (neu muon dung chung Gemini Key cho moi user thi dien them `GEMINI_API_KEY=...`).

### Buoc 2: Cai Backend thanh Windows Service (chay ngam trong services.msc)
- Vao thu muc `backend\`, bam chuot phai vao **`RUN-1-INSTALL-BACKEND-SERVICE-AS-ADMIN.cmd`** -> chon **Run as administrator**.
- Script se tu dong:
  1. Cai `node_modules` sach (`npm install --omit=dev --omit=optional`).
  2. Chay `src\db\initDb.js` khoi tao DB `EnglishFlashcardDB` (hoac ban Restore file `.bak` truoc buoc nay neu muon giu nguyen du lieu tu may local).
  3. Dang ky Service **`EnglishCoachAPI`** trong `services.msc` (Automatic Startup, tu bat lai sau 2 giay neu gap loi, ghi log vao `backend\logs\`).
  4. Kiem tra `http://127.0.0.1:$BackendPort/api/health` bao `healthy=True`.

### Buoc 3: Cau hinh IIS Frontend
- Vao thu muc `frontend\`, bam chuot phai vao **`RUN-2-SETUP-FRONTEND-IIS-AS-ADMIN.cmd`** -> chon **Run as administrator**.
- Mo trinh duyet truy cap qua `https://www.<ten-mien>` (cho iPhone/Safari Micro + SSL) hoac `http://163.223.9.17:$FrontendPort`.
"@
$guidePath = Join-Path $releaseDir 'HUONG-DAN-DEPLOY-WINDOWS-SERVER.md'
[System.IO.File]::WriteAllText($guidePath, $guideMd, $utf8NoBom)

Write-Output '[pack] Creating clean archive english-coach-windows-server.zip...'
$zipStage = Join-Path ([System.IO.Path]::GetTempPath()) ("english-coach-pack-" + [guid]::NewGuid().ToString("N"))
$stageBe = Join-Path $zipStage 'backend'
$stageFe = Join-Path $zipStage 'frontend'

try {
  New-Item -ItemType Directory -Force -Path $stageBe | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $stageBe 'logs') | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $stageBe 'tools') | Out-Null
  New-Item -ItemType Directory -Force -Path $stageFe | Out-Null

  & robocopy $beSrcOut (Join-Path $stageBe 'src') /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "Failed staging backend/src ($LASTEXITCODE)" }

  & robocopy (Join-Path $beOut 'tools') (Join-Path $stageBe 'tools') /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "Failed staging backend/tools ($LASTEXITCODE)" }

  Copy-Item -Path (Join-Path $beOut 'package.json') -Destination (Join-Path $stageBe 'package.json') -Force
  [System.IO.File]::WriteAllText((Join-Path $stageBe '.env'), $envText, $utf8NoBom)
  [System.IO.File]::WriteAllText((Join-Path $stageBe '.env.example'), $envText, $utf8NoBom)
  foreach ($f in $serviceScripts) {
    Copy-Item -Path (Join-Path $beOut $f) -Destination (Join-Path $stageBe $f) -Force
  }

  & robocopy $feOut $stageFe /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "Failed staging frontend ($LASTEXITCODE)" }

  Copy-Item -Path $guidePath -Destination (Join-Path $zipStage 'HUONG-DAN-DEPLOY-WINDOWS-SERVER.md') -Force

  Compress-Archive -Path @(
    $stageBe,
    $stageFe,
    (Join-Path $zipStage 'HUONG-DAN-DEPLOY-WINDOWS-SERVER.md')
  ) -DestinationPath $zipOut -CompressionLevel Optimal -Force
} finally {
  if (Test-Path $zipStage) {
    Remove-Item -Path $zipStage -Recurse -Force -ErrorAction SilentlyContinue
  }
}

$zipSizeMb = [Math]::Round(((Get-Item $zipOut).Length / 1MB), 2)
Write-Output ''
Write-Output '============================================================'
Write-Output "PACKAGE_READY : $releaseDir"
Write-Output "BACKEND_DIR   : $beOut"
Write-Output "FRONTEND_DIR  : $feOut"
Write-Output "ZIP_ARCHIVE   : $zipOut ($zipSizeMb MB)"
Write-Output '============================================================'
