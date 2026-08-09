@echo off
chcp 65001 >nul
setlocal
set MATCH=match-sttv-live-test
set PORT=3320
echo ==========================================
echo STTV BETA LOW LATENCY - CS2 GSI INSTALLER
echo ==========================================
echo.
echo 1. Сначала запусти start.bat и оставь окно открытым.
echo 2. Этот установщик добавит GSI config для тестового LIVE матча.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $steam=''; try{$steam=(Get-ItemProperty 'HKCU:\Software\Valve\Steam').SteamPath}catch{}; $roots=@(); if($steam){$roots+=$steam}; if($steam){$vdf=Join-Path $steam 'steamapps\libraryfolders.vdf'; if(Test-Path $vdf){Get-Content $vdf | ForEach-Object{if($_ -match '"path"\s+"([^"]+)"'){$roots+=($matches[1] -replace '\\','\')}}}}; $cfgdir=$null; foreach($r in $roots|Select-Object -Unique){$p=Join-Path $r 'steamapps\common\Counter-Strike Global Offensive\game\csgo\cfg'; if(Test-Path $p){$cfgdir=$p;break}}; if(-not $cfgdir){throw 'Не нашёл папку CS2. Найди game\csgo\cfg вручную.'}; $out=Join-Path $cfgdir 'gamestate_integration_sttv.cfg'; Invoke-WebRequest 'http://127.0.0.1:%PORT%/api/gsi-config/%MATCH%' -UseBasicParsing -OutFile $out; Write-Host ''; Write-Host 'ГОТОВО:' $out -ForegroundColor Green; Write-Host 'Полностью перезапусти CS2.' -ForegroundColor Yellow"
if errorlevel 1 (echo. & echo Ошибка установки. & pause & exit /b 1)
echo.
echo Теперь: подключись к GOTV как spectator и открой страницу матча.
pause
