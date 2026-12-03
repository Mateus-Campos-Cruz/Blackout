param([switch]$ExportTileset)
$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Tiled = 'C:\Program Files\Tiled\tiled.exe'
if (-not (Test-Path -LiteralPath $Tiled)) { throw "Tiled não encontrado em $Tiled" }
$Input = Join-Path $ProjectRoot 'assets\world\lumen.tmj'
$Output = Join-Path $ProjectRoot 'assets\world\lumen_export.json'
if ($ExportTileset) {
    $Input = Join-Path $ProjectRoot 'assets\world\lumen.tsj'
    $Output = Join-Path $ProjectRoot 'assets\world\lumen_export.tsj'
    $Arguments = @('--export-tileset', 'json', $Input, $Output)
} else {
    $Arguments = @('--export-map', 'json', $Input, $Output)
}
$argumentLine = ($Arguments | ForEach-Object { '"' + $_.Replace('"', '\"') + '"' }) -join ' '
$process = Start-Process -FilePath $Tiled -ArgumentList $argumentLine -WorkingDirectory $ProjectRoot -Wait -PassThru
if ($process.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $Output)) {
    throw "Exportação Tiled falhou (código $($process.ExitCode)); saída não criada: $Output"
}
Write-Output "Exportado: $Output"
