@echo off
REM ===== AREAKU: siapkan project (jalankan SEKALI setelah ekstrak) =====
cd /d "%~dp0"
echo [1/4] Membuat folder Android...
call flutter create --org id --project-name areaku --platforms android .
if errorlevel 1 goto gagal
echo [2/4] Mengunduh package...
call flutter pub get
if errorlevel 1 goto gagal
echo [3/4] Memasang ikon AREAKU...
call dart run flutter_launcher_icons
echo [4/4] Memasang layar pembuka...
call dart run flutter_native_splash:create
echo.
echo Selesai! Colok HP lalu ketik: flutter run
echo Untuk bikin APK: jalankan build_apk.bat
pause
exit /b 0
:gagal
echo.
echo Ada yang gagal. Screenshot pesan di atas lalu kirim ke Claude.
pause
exit /b 1
