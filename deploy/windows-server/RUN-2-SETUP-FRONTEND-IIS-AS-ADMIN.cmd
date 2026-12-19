@echo off
cd /d "%~dp0"
echo ========================================================================
echo   Cau hinh IIS cho EnglishCoach Frontend + Reverse Proxy (/api/*)
echo ========================================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-frontend-iis-admin.ps1"
echo.
pause
