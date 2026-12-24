@echo off
REM ===== AREAKU: tampilkan SHA-1 untuk OAuth client Android di Google Cloud =====
set KS=%USERPROFILE%\.android\debug.keystore
set KT=keytool
where keytool >nul 2>nul
if errorlevel 1 (
  if exist "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" set KT="C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe"
  if exist "E:\Android\Android Studio\jbr\bin\keytool.exe" set KT="E:\Android\Android Studio\jbr\bin\keytool.exe"
  if exist "E:\Android Studio\jbr\bin\keytool.exe" set KT="E:\Android Studio\jbr\bin\keytool.exe"
)
if not exist "%KS%" (
  echo debug.keystore belum ada. Jalankan "flutter run" ke HP sekali dulu, lalu jalankan file ini lagi.
  pause
  exit /b 1
)
%KT% -list -v -keystore "%KS%" -alias androiddebugkey -storepass android -keypass android | findstr /C:"SHA1" /C:"SHA-1"
echo.
echo Salin deretan SHA1 di atas ke Google Cloud ^> Clients ^> Create client ^> Android.
pause
