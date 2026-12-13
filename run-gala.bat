@echo off
title OWWA 2026 Year-End Get Together - gala backdrop
cd /d "%~dp0"

if not exist node_modules (
  echo Installing packages. This takes a minute, once only...
  call npm install
  if errorlevel 1 (
    echo.
    echo npm install failed. Check that Node.js is installed.
    pause
    exit /b 1
  )
)

echo.
echo Starting the app. Keep this window open.
echo   Backdrop : http://127.0.0.1:5180/
echo   Remote   : http://127.0.0.1:5180/#/remote
echo   Judges   : http://127.0.0.1:5180/#/judges
echo.

start "" "http://127.0.0.1:5180/"
call npm run dev -- --port 5180 --host 127.0.0.1

echo.
echo The app has stopped.
pause
