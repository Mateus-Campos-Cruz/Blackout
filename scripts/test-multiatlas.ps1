param([Parameter(Mandatory)][string]$World, [Parameter(Mandatory)][string]$Destination, [switch]$Artistic)
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
$Project=Split-Path -Parent $PSScriptRoot
$World=(Resolve-Path -LiteralPath $World).ProviderPath
$TempRoot=(Resolve-Path -LiteralPath ([IO.Path]::GetTempPath())).ProviderPath.TrimEnd('\')
$Destination=[IO.Path]::GetFullPath($Destination)
$DestParent=(Resolve-Path -LiteralPath (Split-Path -Parent $Destination)).ProviderPath.TrimEnd('\')
if($DestParent -ne $TempRoot -or (Test-Path -LiteralPath $Destination)){throw 'Destino deve ser novo e diretamente no diretório temporário'}
$Python=Join-Path $Project '.venv\Scripts\python.exe'
$Validator=Join-Path $Project 'tools\validate_map.py'
$Tiled=Join-Path $env:ProgramFiles 'Tiled\tiled.exe'
$MapName=if($Artistic){'lumen_artistic.tmj'}else{'lumen.tmj'}
$TileNames=if($Artistic){@('lumen','collision','tilesets/lumen/lumen_terrain_01','tilesets/lumen/lumen_terrain_02','tilesets/lumen/lumen_terrain_02_completion')}else{@('lumen','collision','tilesets/experimental_a','tilesets/experimental_b')}
$Images=if($Artistic){@('tileset.png','collision.png','tilesets/lumen/lumen_terrain_01.png','tilesets/lumen/lumen_terrain_02.png','tilesets/lumen/lumen_terrain_02_completion.png')}else{@('tileset.png','collision.png','tilesets/experimental_a.png','tilesets/experimental_b.png')}
if($Artistic){$json=Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $World $MapName) | ConvertFrom-Json;if(@($json.tilesets | Where-Object source -eq 'tilesets/lumen/lumen_facades_03.tsj').Count -eq 1){$TileNames+=@('tilesets/lumen/lumen_facades_03');$Images+=@('tilesets/lumen/lumen_facades_03.png')}}
if($Artistic){foreach($id in @('lumen_openings_04','lumen_roofs_05','lumen_building_extras_06','lumen_urban_props_07a','lumen_urban_equipment_07b','lumen_urban_tall_07c')){ $prefix='tilesets/lumen/'+$id; if(@($json.tilesets | Where-Object source -eq ($prefix+'.tsj')).Count -eq 1){$TileNames+=@($prefix);$Images+=@($prefix+'.png')} }}
if($Artistic){foreach($id in @('lumen_signage_08b','lumen_neon_08c','lumen_interactive_terminals_11a','lumen_collectibles_11c','lumen_signs_08a')){ $prefix='tilesets/lumen/'+$id; if(@($json.tilesets | Where-Object source -eq ($prefix+'.tsj')).Count -eq 1){$TileNames+=@($prefix);$Images+=@($prefix+'.png')} }}
if($Artistic){foreach($id in @('lumen_industrial_pipes_09a','lumen_industrial_fences_09b','lumen_ground_vegetation_10a','lumen_urban_plants_10b','lumen_invasive_vegetation_10d','lumen_energy_equipment_09c','lumen_urban_trees_10c')){ $prefix='tilesets/lumen/'+$id; if(@($json.tilesets | Where-Object source -eq ($prefix+'.tsj')).Count -eq 1){$TileNames+=@($prefix);$Images+=@($prefix+'.png')} }}
$files=@($MapName,'lumen_map.json')+@($TileNames | ForEach-Object {"$_.tsj"})+$Images
$before=@($files | ForEach-Object {(Get-FileHash -LiteralPath (Join-Path $World $_) -Algorithm SHA256).Hash})
& $Python -X utf8 -B $Validator --experimental (Join-Path $World $MapName)
if($LASTEXITCODE -ne 0){throw 'Mapa de origem inválido'}
$stage=Join-Path $TempRoot ('blackout-005e-stage-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
New-Item -ItemType Directory -Path (Join-Path $stage 'tilesets') | Out-Null
if($Artistic){New-Item -ItemType Directory -Path (Join-Path $stage 'tilesets/lumen') | Out-Null}
try {
 foreach($f in $files){Copy-Item -LiteralPath (Join-Path $World $f) -Destination (Join-Path $stage $f)}
 if($Artistic){Copy-Item -LiteralPath (Join-Path $stage $MapName) -Destination (Join-Path $stage 'lumen.tmj')}
 function Export-One([string]$Mode,[string]$Source,[string]$Target){
  $args="$Mode json `"$Source`" `"$Target`""
  $watch=[Diagnostics.Stopwatch]::StartNew()
  $proc=Start-Process -FilePath $Tiled -ArgumentList $args -WorkingDirectory $stage -WindowStyle Hidden -Wait -PassThru
  $watch.Stop()
  if($proc.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $Target -PathType Leaf)){throw "Falha do Tiled: $Mode $Source"}
  Write-Output "Tiled ${Mode}: $([math]::Round($watch.Elapsed.TotalMilliseconds,1)) ms"
 }
 Export-One '--export-map' (Join-Path $stage 'lumen.tmj') (Join-Path $stage 'lumen_export.json')
 foreach($f in $TileNames){
  Export-One '--export-tileset' (Join-Path $stage "$f.tsj") (Join-Path $stage "${f}_export.tsj")
 }
 New-Item -ItemType Directory -Path $Destination | Out-Null
 New-Item -ItemType Directory -Path (Join-Path $Destination 'tilesets') | Out-Null
 if($Artistic){New-Item -ItemType Directory -Path (Join-Path $Destination 'tilesets/lumen') | Out-Null}
 foreach($f in (@('lumen_map.json')+$Images)){
  Copy-Item -LiteralPath (Join-Path $stage $f) -Destination (Join-Path $Destination $f)
 }
 Copy-Item -LiteralPath (Join-Path $stage 'lumen_export.json') -Destination (Join-Path $Destination 'lumen.tmj')
 foreach($f in $TileNames){
  $original=Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $stage "$f.tsj") | ConvertFrom-Json
  $exported=Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $stage "${f}_export.tsj") | ConvertFrom-Json
  if($original.tilecount -ne $exported.tilecount){
   Write-Output "Tiled normalizou $f tilecount $($original.tilecount) -> $($exported.tilecount); descritor original preservado"
   Copy-Item -LiteralPath (Join-Path $stage "$f.tsj") -Destination (Join-Path $Destination "$f.tsj")
  }else{Copy-Item -LiteralPath (Join-Path $stage "${f}_export.tsj") -Destination (Join-Path $Destination "$f.tsj")}
 }
 & $Python -X utf8 -B $Validator --experimental --roundtrip $Destination --source (Join-Path $World $MapName)
 if($LASTEXITCODE -ne 0){throw 'Divergência no round trip'}
 # Tiled opens the exported map again and writes a second real export.
 Export-One '--export-map' (Join-Path $Destination 'lumen.tmj') (Join-Path $Destination 'lumen_reimport.json')
 $comparison='import sys; from pathlib import Path; from tools.validate_map import read_map,compare_full; a=read_map(Path(sys.argv[1]),experimental=True); b=read_map(Path(sys.argv[2]),experimental=True); lines,ok=compare_full(a,b); print(*lines,sep=chr(10)); sys.exit(0 if ok else 1)'
 Push-Location $Project
 try{& $Python -X utf8 -B -c $comparison (Join-Path $Destination 'lumen.tmj') (Join-Path $Destination 'lumen_reimport.json')}
 finally{Pop-Location}
 if($LASTEXITCODE -ne 0){throw 'Divergência após reabrir no Tiled'}
 Write-Output "Mapa exportado: $Destination"
} finally {
 $resolved=(Resolve-Path -LiteralPath $stage).ProviderPath
 if((Split-Path -Parent $resolved) -ne $TempRoot -or (Split-Path -Leaf $resolved) -notmatch '^blackout-005e-stage-[a-f0-9]{32}$'){throw 'Temporário inesperado'}
 Remove-Item -LiteralPath $resolved -Recurse -Force
 $after=@($files | ForEach-Object {(Get-FileHash -LiteralPath (Join-Path $World $_) -Algorithm SHA256).Hash})
 if(($before -join ',') -ne ($after -join ',')){throw 'Recursos de origem alterados'}
 Write-Output 'SHA256 de origem preservado'
}
