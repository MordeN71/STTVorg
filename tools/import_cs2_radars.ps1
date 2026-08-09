$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$OutDir = Join-Path $Root 'public\assets\cs2-radar'
$ToolsDir = Join-Path $Root 'tools\vrf'
$TempDir = Join-Path $Root 'tools\radar-temp'
New-Item -ItemType Directory -Force -Path $OutDir,$ToolsDir,$TempDir | Out-Null

function Find-CS2 {
    $roots = @()
    try {
        $steam = (Get-ItemProperty 'HKCU:\Software\Valve\Steam').SteamPath
        if ($steam) { $roots += $steam }
    } catch {}
    foreach ($base in @($roots)) {
        $vdf = Join-Path $base 'steamapps\libraryfolders.vdf'
        if (Test-Path $vdf) {
            Get-Content $vdf | ForEach-Object {
                if ($_ -match '"path"\s+"([^"]+)"') { $roots += ($matches[1] -replace '\\\\','\') }
            }
        }
    }
    foreach ($r in ($roots | Select-Object -Unique)) {
        $g = Join-Path $r 'steamapps\common\Counter-Strike Global Offensive\game\csgo'
        if (Test-Path $g) { return $g }
    }
    throw 'Не нашёл установленную CS2 через Steam libraryfolders.vdf.'
}

function Ensure-VRF {
    $existing = Get-ChildItem -Path $ToolsDir -Filter 'Source2Viewer-CLI.exe' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($existing) { return $existing.FullName }
    Write-Host 'Скачиваю Source 2 Viewer CLI (ValveResourceFormat)...' -ForegroundColor Cyan
    $headers = @{ 'User-Agent' = 'STTV-Radar-Importer' }
    $rel = Invoke-RestMethod 'https://api.github.com/repos/ValveResourceFormat/ValveResourceFormat/releases/latest' -Headers $headers
    $asset = $rel.assets | Where-Object { $_.name -match '(?i)CLI.*(windows|win).*(x64|64).*\.zip$' } | Select-Object -First 1
    if (-not $asset) { $asset = $rel.assets | Where-Object { $_.name -match '(?i)CLI.*\.zip$' } | Select-Object -First 1 }
    if (-not $asset) { throw 'Не нашёл CLI asset в latest release ValveResourceFormat.' }
    $zip = Join-Path $ToolsDir 'vrf-cli.zip'
    Invoke-WebRequest $asset.browser_download_url -Headers $headers -OutFile $zip
    Expand-Archive $zip -DestinationPath $ToolsDir -Force
    Remove-Item $zip -Force
    $exe = Get-ChildItem -Path $ToolsDir -Filter 'Source2Viewer-CLI.exe' -Recurse | Select-Object -First 1
    if (-not $exe) { throw 'Source2Viewer-CLI.exe не найден после распаковки.' }
    return $exe.FullName
}

$Game = Find-CS2
$Vpk = Join-Path $Game 'pak01_dir.vpk'
if (-not (Test-Path $Vpk)) { throw "Не найден $Vpk" }
$Cli = Ensure-VRF
Write-Host "CS2: $Game" -ForegroundColor Green
Write-Host "VPK: $Vpk" -ForegroundColor Green
Write-Host "VRF: $Cli" -ForegroundColor Green

Remove-Item $TempDir -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $TempDir | Out-Null
$Raw = Join-Path $TempDir 'raw'
New-Item -ItemType Directory -Force -Path $Raw | Out-Null

Write-Host 'Извлекаю overheadmaps...' -ForegroundColor Cyan
& $Cli -i $Vpk --output $Raw --vpk_filepath 'panorama/images/overheadmaps' | Out-Null
Write-Host 'Извлекаю overview metadata...' -ForegroundColor Cyan
try { & $Cli -i $Vpk --output $Raw --vpk_filepath 'resource/overviews' | Out-Null } catch {}

$MapNames = @('mirage','dust2','inferno','nuke','anubis','ancient','cache','vertigo')
$Manifest = [ordered]@{ source = 'Local Counter-Strike 2 install'; importedAt = (Get-Date).ToString('o'); maps = [ordered]@{} }
foreach ($name in $MapNames) {
    $base = "de_$name"
    $compiled = Get-ChildItem -Path $Raw -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -match "(?i)^$([regex]::Escape($base))_radar(?!_[a-z]).*\.vtex_c$" } | Select-Object -First 1
    if (-not $compiled) {
        $compiled = Get-ChildItem -Path $Raw -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -match "(?i)^$([regex]::Escape($base))_radar.*\.vtex_c$" } | Select-Object -First 1
    }
    $pngName = "${base}_radar.png"
    $png = Join-Path $OutDir $pngName
    if ($compiled) {
        try {
            & $Cli -i $compiled.FullName -o $png | Out-Null
        } catch {
            Write-Warning "Не смог декомпилировать $($compiled.FullName)"
        }
    }
    if (-not (Test-Path $png)) {
        $ready = Get-ChildItem -Path $Raw -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -match "(?i)^$([regex]::Escape($base))_radar.*\.(png|jpg)$" } | Select-Object -First 1
        if ($ready) { Copy-Item $ready.FullName $png -Force }
    }

    $meta = Get-ChildItem -Path $Raw -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -ieq "$base.txt" } | Select-Object -First 1
    $px=$null;$py=$null;$scale=$null
    if ($meta) {
        $txt = Get-Content $meta.FullName -Raw
        if ($txt -match '(?im)"?pos_x"?\s+"?(-?[0-9.]+)"?') { $px = [double]$matches[1] }
        if ($txt -match '(?im)"?pos_y"?\s+"?(-?[0-9.]+)"?') { $py = [double]$matches[1] }
        if ($txt -match '(?im)"?scale"?\s+"?([0-9.]+)"?') { $scale = [double]$matches[1] }
    }
    if (Test-Path $png) {
        $entry = [ordered]@{ image = "/assets/cs2-radar/$pngName" }
        if ($null -ne $px) { $entry.pos_x = $px }
        if ($null -ne $py) { $entry.pos_y = $py }
        if ($null -ne $scale) { $entry.scale = $scale }
        $Manifest.maps[$name] = $entry
        Write-Host ("OK {0}: PNG={1} calibration={2}" -f $name,$pngName,($null -ne $scale)) -ForegroundColor Green
    } else {
        Write-Warning "Radar для $name не найден в экспортированных ресурсах."
    }
}
$Manifest | ConvertTo-Json -Depth 6 | Set-Content (Join-Path $OutDir 'manifest.json') -Encoding UTF8
Write-Host ''
Write-Host 'ГОТОВО. Перезапусти STTV start.bat.' -ForegroundColor Green
Write-Host ("Manifest: " + (Join-Path $OutDir 'manifest.json'))
Write-Host 'Powered by Source 2 Viewer / ValveResourceFormat.' -ForegroundColor DarkGray
