@echo off
chcp 65001 >nul
cd /d "%~dp0"
title STTV BETA — FIRST RUN
echo ==============================================
echo        STTV BETA - FIRST OWNER SETUP
echo ==============================================
node setup-owner.js
if errorlevel 1 pause & exit /b 1
echo.
echo Starting STTV...
start "" http://localhost:3320
node server.js
pause
