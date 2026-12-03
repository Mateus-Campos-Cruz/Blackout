$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot
Write-Output 'Servidor local em http://localhost:8000 — Ctrl+C para encerrar.'
& (Join-Path $ProjectRoot '.venv\Scripts\python.exe') -m http.server 8000
