@echo off
chcp 65001 >nul
cd /d %~dp0
echo ==========================================
echo STTV BETA - IMPORT RADARS FROM LOCAL CS2
echo ==========================================
echo.
echo Скрипт найдёт установленную CS2, возьмёт radar/overview из игровых VPK
 echo и сохранит браузерные PNG + pos_x/pos_y/scale в STTV.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\import_cs2_radars.ps1"
echo.
pause
