[CmdletBinding(DefaultParameterSetName='Single')]
param(
    [Parameter(ParameterSetName='Single')]
    [ValidateSet('Official', 'Legacy', 'Terrain')]
    [string]$Map = 'Official',
    [Parameter(ParameterSetName='Compare', Mandatory)]
    [switch]$Compare,
    [string]$World,
    [switch]$Experimental
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
if (-not $World) { $World = Join-Path $PSScriptRoot '..\assets\world' }
$Python = Join-Path $PSScriptRoot '..\.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $Python)) { throw "Python ausente: $Python" }
$Validator = Join-Path $PSScriptRoot '..\tools\validate_map.py'
if ($Experimental) {
    if ($Compare -or $Map -ne 'Official') { throw 'Experimental exige mapa Official sem Compare' }
    & $Python -X utf8 -B $Validator --experimental (Join-Path $World 'lumen.tmj')
} elseif ($Compare) {
    & $Python -X utf8 $Validator --compare $World
} elseif ($Map -eq 'Terrain') {
    & $Python -X utf8 $Validator --terrain
} else {
    $Files = @{ Official='lumen.tmj'; Legacy='lumen_map.json' }
    & $Python -X utf8 $Validator (Join-Path $World $Files[$Map])
}
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
