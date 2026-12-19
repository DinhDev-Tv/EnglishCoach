param(
  [string]$ServiceName = 'EnglishCoachAPI'
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Error "Script nay can quyen Administrator."
  exit 1
}

$nssmExe = Join-Path $PSScriptRoot 'tools\nssm.exe'
$svc = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
if (-not $svc) {
  Write-Output "Service '$ServiceName' khong ton tai."
  exit 0
}

try { Stop-Service -Name $ServiceName -Force -ErrorAction SilentlyContinue } catch {}
Start-Sleep -Seconds 2

if (Test-Path $nssmExe) {
  & $nssmExe remove $ServiceName confirm
} else {
  & sc.exe delete $ServiceName
}
Write-Output "Da go bo Service '$ServiceName' thanh cong."
