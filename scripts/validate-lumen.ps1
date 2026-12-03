$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Python = Join-Path $ProjectRoot '.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $Python)) { throw "Ambiente Python do projeto não encontrado: $Python" }
& $Python (Join-Path $ProjectRoot 'tools\validate_map.py') (Join-Path $ProjectRoot 'assets\world\lumen.tmj')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
