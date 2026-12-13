param([Parameter(Mandatory)][string]$World, [Parameter(Mandatory)][string]$Destination)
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
$files=@('lumen.tmj','lumen_map.json','lumen.tsj','collision.tsj','tileset.png','collision.png',
 'tilesets/experimental_a.tsj','tilesets/experimental_b.tsj','tilesets/experimental_a.png','tilesets/experimental_b.png')
$before=@($files | ForEach-Object {(Get-FileHash -LiteralPath (Join-Path $World $_) -Algorithm SHA256).Hash})
& $Python -X utf8 -B $Validator --experimental (Join-Path $World 'lumen.tmj')
if($LASTEXITCODE -ne 0){throw 'Mapa de origem inválido'}
$stage=Join-Path $TempRoot ('blackout-005e-stage-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
New-Item -ItemType Directory -Path (Join-Path $stage 'tilesets') | Out-Null
try {
 foreach($f in $files){Copy-Item -LiteralPath (Join-Path $World $f) -Destination (Join-Path $stage $f)}
 function Export-One([string]$Mode,[string]$Source,[string]$Target){
  $args="$Mode json `"$Source`" `"$Target`""
  $watch=[Diagnostics.Stopwatch]::StartNew()
  $proc=Start-Process -FilePath $Tiled -ArgumentList $args -WorkingDirectory $stage -WindowStyle Hidden -Wait -PassThru
  $watch.Stop()
  if($proc.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $Target -PathType Leaf)){throw "Falha do Tiled: $Mode $Source"}
  Write-Output "Tiled ${Mode}: $([math]::Round($watch.Elapsed.TotalMilliseconds,1)) ms"
 }
 Export-One '--export-map' (Join-Path $stage 'lumen.tmj') (Join-Path $stage 'lumen_export.json')
 foreach($f in @('lumen','collision','tilesets/experimental_a','tilesets/experimental_b')){
  Export-One '--export-tileset' (Join-Path $stage "$f.tsj") (Join-Path $stage "${f}_export.tsj")
 }
 New-Item -ItemType Directory -Path $Destination | Out-Null
 New-Item -ItemType Directory -Path (Join-Path $Destination 'tilesets') | Out-Null
 foreach($f in @('lumen_map.json','tileset.png','collision.png','tilesets/experimental_a.png','tilesets/experimental_b.png')){
  Copy-Item -LiteralPath (Join-Path $stage $f) -Destination (Join-Path $Destination $f)
 }
 Copy-Item -LiteralPath (Join-Path $stage 'lumen_export.json') -Destination (Join-Path $Destination 'lumen.tmj')
 foreach($f in @('lumen','collision','tilesets/experimental_a','tilesets/experimental_b')){
  $original=Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $stage "$f.tsj") | ConvertFrom-Json
  $exported=Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $stage "${f}_export.tsj") | ConvertFrom-Json
  if($original.tilecount -ne $exported.tilecount){
   Write-Output "Tiled normalizou $f tilecount $($original.tilecount) -> $($exported.tilecount); descritor original preservado"
   Copy-Item -LiteralPath (Join-Path $stage "$f.tsj") -Destination (Join-Path $Destination "$f.tsj")
  }else{Copy-Item -LiteralPath (Join-Path $stage "${f}_export.tsj") -Destination (Join-Path $Destination "$f.tsj")}
 }
 & $Python -X utf8 -B $Validator --experimental --roundtrip $Destination --source (Join-Path $World 'lumen.tmj')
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
