@echo off
chcp 65001 >nul
cd /d "%~dp0"
title STTV BETA
start "" http://localhost:3320
node server.js
pause
