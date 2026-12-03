$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Tiled = 'C:\Program Files\Tiled\tiled.exe'
$Map = Join-Path $ProjectRoot 'assets\world\lumen.tmj'
if (-not (Test-Path -LiteralPath $Tiled)) { throw "Tiled não encontrado em $Tiled" }
Start-Process -FilePath $Tiled -ArgumentList @($Map) -WorkingDirectory $ProjectRoot
