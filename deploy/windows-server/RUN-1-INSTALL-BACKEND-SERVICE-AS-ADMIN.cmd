@echo off
cd /d "%~dp0"
echo ========================================================================
echo   Cai dat EnglishCoach Backend thanh Windows Service (services.msc)
echo ========================================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-backend-service-admin.ps1"
echo.
pause
