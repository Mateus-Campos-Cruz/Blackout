param([switch]$ExportTileset, [switch]$Candidate, [string]$World)
$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
if (-not $World) { $World = Join-Path $ProjectRoot 'assets\world' }
$World = (Resolve-Path -LiteralPath $World).ProviderPath
$Tiled = Join-Path $env:ProgramFiles 'Tiled\tiled.exe'
if (-not (Test-Path -LiteralPath $Tiled)) { throw "Tiled ausente: $Tiled" }
$Map = if ($Candidate) { 'Candidate' } else { 'Official' }
& (Join-Path $PSScriptRoot 'validate-lumen.ps1') -Map $Map -World $World
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ($ExportTileset) {
    $Name = if ($Candidate) { 'collision' } else { 'lumen' }
    $Source = Join-Path $World "$Name.tsj"
    $Target = Join-Path $World "$($Name)_export.tsj"
    $Mode = '--export-tileset'
} else {
    $Name = if ($Candidate) { 'lumen_collision_candidate' } else { 'lumen' }
    $Source = Join-Path $World "$Name.tmj"
    $Target = Join-Path $World "$($Name)_export.json"
    $Mode = '--export-map'
}
if (Test-Path -LiteralPath $Target) { throw "Destino ja existe: $Target" }
$Arguments = "$Mode json ""$Source"" ""$Target"""
$Process = Start-Process -FilePath $Tiled -ArgumentList $Arguments -WorkingDirectory $ProjectRoot -WindowStyle Hidden -Wait -PassThru
if ($Process.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $Target -PathType Leaf) -or (Get-Item -LiteralPath $Target).Length -eq 0) {
    throw "Falha Tiled (codigo $($Process.ExitCode)): $Arguments"
}
Write-Output "Tiled $Mode $($Process.ExitCode) | $Name | $((Get-Item -LiteralPath $Target).Length) bytes | $Target"
