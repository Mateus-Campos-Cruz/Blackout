$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'validate-lumen.ps1')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
$Tiled = 'C:\Program Files\Tiled\tiled.exe'
if (-not (Test-Path -LiteralPath $Tiled)) { throw "Tiled não encontrado em $Tiled" }
$temp = Join-Path ([System.IO.Path]::GetTempPath()) ('blackout-tiled-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $temp | Out-Null
try {
    $mapOut = Join-Path $temp 'lumen.json'
    $tilesetOut = Join-Path $temp 'lumen.tsj'
    $mapArgs = '--export-map json "' + (Join-Path $ProjectRoot 'assets\world\lumen.tmj') + '" "' + $mapOut + '"'
    $tilesetArgs = '--export-tileset json "' + (Join-Path $ProjectRoot 'assets\world\lumen.tsj') + '" "' + $tilesetOut + '"'
    foreach ($case in @(@($mapArgs, $mapOut), @($tilesetArgs, $tilesetOut))) {
        $process = Start-Process -FilePath $Tiled -ArgumentList $case[0] -WorkingDirectory $ProjectRoot -Wait -PassThru
        if ($process.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $case[1])) {
            throw "comando Tiled falhou: $($case[0]) (código $($process.ExitCode))"
        }
    }
    $smokeArgs = '--evaluate "' + (Join-Path $ProjectRoot 'tiled\scripts\blackout-smoke.js') + '"'
    $process = Start-Process -FilePath $Tiled -ArgumentList $smokeArgs -WorkingDirectory $ProjectRoot -Wait -PassThru
    if ($process.ExitCode -ne 0) { throw "--evaluate falhou (código $($process.ExitCode))" }
    Write-Output 'Integração BLACKOUT/Tiled: PASS'
} finally {
    Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
}
