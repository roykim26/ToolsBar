@echo off
cd /d "%~dp0"
node scripts\local-service.js restart
pause
