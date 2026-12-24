@echo off
REM ===== AREAKU: build APK rilis =====
cd /d "%~dp0"
call flutter build apk --release
if errorlevel 1 (
  echo Build gagal. Screenshot pesan di atas lalu kirim ke Claude.
  pause
  exit /b 1
)
copy /Y "build\app\outputs\flutter-apk\app-release.apk" "AREAKU.apk" >nul
echo.
echo APK siap: %~dp0AREAKU.apk
echo Upload file ini ke GitHub Releases (lihat README).
explorer /select,"%~dp0AREAKU.apk"
pause
