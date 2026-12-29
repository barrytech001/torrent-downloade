@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Install Node.js LTS from https://nodejs.org then run this again. & pause & exit /b 1)
echo Building the app. This needs internet and takes a few minutes.
call npm install || goto fail
call npm run dist || goto fail
echo Done. Your app is in the dist folder.
start "" dist
pause
exit /b 0
:fail
echo Build failed. Copy the messages above and send them to Claude.
pause
exit /b 1
