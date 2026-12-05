@echo off
setlocal
cd /d "%~dp0"
echo Installing Project GTA X desktop dependencies...
call npm install
if errorlevel 1 (
  echo Dependency installation failed. Check your internet connection and Node.js installation.
  pause
  exit /b 1
)
echo.
echo Building the Project GTA X Windows installer...
call npm run dist:win
if errorlevel 1 (
  echo.
  echo Build failed. Copy the error above if you need troubleshooting.
  pause
  exit /b 1
)
echo.
echo Installer should be in the release folder.
pause
