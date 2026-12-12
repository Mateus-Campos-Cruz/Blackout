param([string]$World)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$ProjectRoot = Split-Path -Parent $PSScriptRoot
if (-not $World) { $World = Join-Path $ProjectRoot 'assets\world' }
$World = (Resolve-Path -LiteralPath $World).ProviderPath
$Tiled = Join-Path $env:ProgramFiles 'Tiled\tiled.exe'
$Validate = Join-Path $PSScriptRoot 'validate-lumen.ps1'
$Export = Join-Path $PSScriptRoot 'export-lumen.ps1'
$Files = @('lumen_map.json', 'lumen.tmj',
           'lumen.tsj', 'collision.tsj', 'tileset.png', 'collision.png')
function Get-WorldHashes {
    foreach ($File in $Files) {
        (Get-FileHash -LiteralPath (Join-Path $World $File) -Algorithm SHA256).Hash
    }
}

$Before = Get-WorldHashes
& $Validate -World $World
if ($LASTEXITCODE -ne 0) { throw 'Falha na validacao do mapa de origem' }
Write-Output "Tiled $((Get-Item -LiteralPath $Tiled).VersionInfo.ProductVersion)"
$TempRoot = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
$Temp = Join-Path $TempRoot ('blackout-tiled-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $Temp | Out-Null
try {
    # Export beside temporary copies to preserve relative paths in Tiled JSON.
    foreach ($File in $Files) {
        Copy-Item -LiteralPath (Join-Path $World $File) -Destination $Temp
    }
    & $Export -World $Temp
    & $Export -World $Temp -ExportTileset
    & $Export -World $Temp -ExportTileset -Collision

    # Load the exported maps against the exported tilesets, never the originals.
    $Result = New-Item -ItemType Directory -Path (Join-Path $Temp 'roundtrip')
    foreach ($File in @('lumen_map.json', 'tileset.png', 'collision.png')) {
        Copy-Item -LiteralPath (Join-Path $World $File) -Destination $Result.FullName
    }
    Copy-Item -LiteralPath (Join-Path $Temp 'lumen_export.json') -Destination (Join-Path $Result.FullName 'lumen.tmj')
    foreach ($Name in @('lumen', 'collision')) {
        Copy-Item -LiteralPath (Join-Path $Temp "$($Name)_export.tsj") -Destination (Join-Path $Result.FullName "$Name.tsj")
    }
    Push-Location $ProjectRoot
    try {
        & (Join-Path $ProjectRoot '.venv\Scripts\python.exe') -X utf8 tools/validate_map.py --roundtrip $Result.FullName --source (Join-Path $World 'lumen.tmj')
    } finally { Pop-Location }
    if ($LASTEXITCODE -ne 0) { throw 'Divergencia na reimportacao' }

    $SmokeArgs = '--evaluate "' + (Join-Path $ProjectRoot 'tiled\scripts\blackout-smoke.js') + '"'
    $Process = Start-Process -FilePath $Tiled -ArgumentList $SmokeArgs -WorkingDirectory $ProjectRoot -WindowStyle Hidden -Wait -PassThru
    if ($Process.ExitCode -ne 0) { throw "--evaluate falhou (codigo $($Process.ExitCode))" }
} finally {
    $Resolved = (Resolve-Path -LiteralPath $Temp).ProviderPath
    if ($Resolved -ne $Temp -or (Split-Path -Parent $Resolved) -ne $TempRoot.TrimEnd('\') -or
        (Split-Path -Leaf $Resolved) -notmatch '^blackout-tiled-[a-f0-9]{32}$') {
        throw "Diretorio temporario inesperado: $Resolved"
    }
    Remove-Item -LiteralPath $Resolved -Recurse -Force
    if (($Before -join ',') -ne ((Get-WorldHashes) -join ',')) { throw 'SHA256 de origem alterado' }
    Write-Output "SHA256 preservado nos $($Files.Count) arquivos de origem"
}
Write-Output 'Integracao BLACKOUT/Tiled: PASS'
