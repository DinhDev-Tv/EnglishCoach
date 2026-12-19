@echo off
setlocal
echo ====================================================================
echo   English Coach - One-Time Full IIS Setup (FE :8080 + BE Proxy :8081)
echo ====================================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-iis-admin.ps1"
set EXIT_CODE=%ERRORLEVEL%
echo.
if %EXIT_CODE% NEQ 0 (
  echo [LOI] Hay bam chuot phai vao file nay va chon "Run as administrator".
) else (
  echo [XONG] Da cau hinh IIS FE (http://localhost:8080) va IIS BE Proxy (http://localhost:8081)!
  echo       Tu nay tro di, moi /start hoac tinh nang moi se tu dong publish ca FE + BE ma khong can quyen Admin.
)
pause
exit /b %EXIT_CODE%
