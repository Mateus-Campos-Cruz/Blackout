[CmdletBinding(DefaultParameterSetName='Single')]
param(
    [Parameter(ParameterSetName='Single')]
    [ValidateSet('Official', 'Legacy', 'Terrain')]
    [string]$Map = 'Official',
    [Parameter(ParameterSetName='Compare', Mandatory)]
    [switch]$Compare,
    [string]$World
)
$ErrorActionPreference = 'Stop'
if (-not $World) { $World = Join-Path $PSScriptRoot '..\assets\world' }
$Python = Join-Path $PSScriptRoot '..\.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $Python)) { throw "Python ausente: $Python" }
$Validator = Join-Path $PSScriptRoot '..\tools\validate_map.py'
if ($Compare) {
    & $Python $Validator --compare $World
} elseif ($Map -eq 'Terrain') {
    & $Python $Validator --terrain
} else {
    $Files = @{ Official='lumen.tmj'; Legacy='lumen_map.json' }
    & $Python $Validator (Join-Path $World $Files[$Map])
}
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
