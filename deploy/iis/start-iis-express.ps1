param(
  [int]$Port = 8088
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$repoRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$publishDir = Join-Path $repoRoot 'deploy\iis-www'
$iisExpress = 'C:\Program Files\IIS Express\iisexpress.exe'

if (-not (Test-Path $iisExpress)) {
  throw "Khong tim thay IIS Express tai $iisExpress"
}

if (-not (Test-Path (Join-Path $publishDir 'index.html'))) {
  Write-Output '[iis-express] Chua co ban build, dang chay publish-iis.ps1...'
  & (Join-Path $PSScriptRoot 'publish-iis.ps1') -Reason 'iis-express-preview'
} else {
  & (Join-Path $PSScriptRoot 'ensure-api.ps1') -Port 4000
}

Write-Output "[iis-express] Starting IIS Express at http://localhost:$Port -> $publishDir"
& $iisExpress "/path:$publishDir" "/port:$Port"
