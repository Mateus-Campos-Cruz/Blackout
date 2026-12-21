"""Tiled CLI round trip for the isolated 014 docks map."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
WORLD=ROOT/'assets/world'
TILED=Path(os.environ['ProgramFiles'])/'Tiled'/'tiled.exe'

def load(p): return json.loads(p.read_text(encoding='utf-8-sig'))
def signature(p):
 d=load(p)
 layers=[(l['name'],l.get('width'),l.get('height'),l.get('data')) for l in d['layers'] if l['type']=='tilelayer']
 objects=[(o['id'],o['name'],o['type'],o['x'],o['y'],o.get('width',0),o.get('height',0),tuple(sorted((p['name'],p['value']) for p in o.get('properties',[])))) for l in d['layers'] if l['type']=='objectgroup' for o in l['objects']]
 tilesets=[(t.get('source'),t['firstgid']) for t in d['tilesets']]
 return d['width'],d['height'],d['tilewidth'],d['tileheight'],layers,objects,tilesets

def export(source,target):
 r=subprocess.run([str(TILED),'--export-map',str(source),str(target)],cwd=source.parent.parent,capture_output=True,text=True,timeout=90)
 if r.returncode or not target.is_file():raise RuntimeError(f'Tiled export failed {r.returncode}: {r.stderr[-1500:]} {r.stdout[-1500:]}')

with tempfile.TemporaryDirectory(prefix='blackout-014-tiled-') as t:
 stage=Path(t);shutil.copytree(WORLD/'docks',stage/'docks');shutil.copy2(WORLD/'collision.tsj',stage/'collision.tsj');shutil.copy2(WORLD/'collision.png',stage/'collision.png')
 source=stage/'docks'/'docas_ferrugem_014.tmj'; first=stage/'docks'/'roundtrip.tmj'; second=stage/'docks'/'reimport.tmj'
 original=signature(source);export(source,first);after=signature(first);labels=['dimensions','layers','objects','tilesets'];
 for i,(a,b) in enumerate(zip(original,after)):
  if a!=b:print('DIFF',labels[i] if i<len(labels) else i,repr(a)[:700],repr(b)[:700]);
 assert original==after,'First Tiled export changed layer/object/GID contract';export(first,second);assert signature(first)==signature(second),'Second Tiled import changed contract'
 print('PASS Tiled CLI round trip: map dimensions, all 5 tile layers, GIDs, atlas sources, entities, positions and properties stable')
