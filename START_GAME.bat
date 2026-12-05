@echo off
setlocal
cd /d "%~dp0"
echo Installing Project Casino desktop dependencies...
call npm install
if errorlevel 1 (
  echo.
  echo Dependency installation failed. Check your internet connection and Node.js installation.
  pause
  exit /b 1
)
echo.
echo Installing the local multiplayer server dependency...
call npm --prefix server install
if errorlevel 1 (
  echo.
  echo Multiplayer server setup failed. Check your internet connection.
  pause
  exit /b 1
)
echo.
echo Starting Project Casino and its local multiplayer server...
call npm run dev
pause
