@echo off
cd /d "%~dp0"
if not exist dist\index.html call npm.cmd run build
if errorlevel 1 goto fail
node server.mjs --lan --open
:fail
pause
