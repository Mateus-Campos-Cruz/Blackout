"""Tiled CLI round trip for the isolated 014 docks map."""
import json, os, shutil, subprocess, tempfile, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
WORLD=ROOT/'assets/world'
TILED=Path(os.environ['ProgramFiles'])/'Tiled'/'tiled.exe'

def load(p): return json.loads(p.read_text(encoding='utf-8-sig'))
def signature(p):
 d=load(p)
 layers=[(l['name'],l.get('width'),l.get('height'),l.get('data')) for l in d['layers'] if l['type']=='tilelayer']
 objects=[(o['id'],o['name'],o['type'],o['x'],o['y'],o.get('width',0),o.get('height',0),o.get('gid'),tuple(sorted((p['name'],p['value']) for p in o.get('properties',[])))) for l in d['layers'] if l['type']=='objectgroup' for o in l['objects']]
 tilesets=[(t.get('source'),t['firstgid']) for t in d['tilesets']]
 return d['width'],d['height'],d['tilewidth'],d['tileheight'],layers,objects,tilesets

def export(source,target):
 r=subprocess.run([str(TILED),'--export-map','json',str(source),str(target)],cwd=source.parent.parent,capture_output=True,text=True,timeout=90)
 if r.returncode or not target.is_file():raise RuntimeError(f'Tiled export failed for {source.name} ({r.returncode}): {r.stderr[-1500:]} {r.stdout[-1500:]}')

def run(revision):
    with tempfile.TemporaryDirectory(prefix='blackout-docks-tiled-') as temp:
        stage=Path(temp)
        paths=[WORLD/'docks'/'docas_r01.tmj',*sorted(WORLD.glob('docas_*_r01.tmj'))] if revision else [WORLD/'docks'/'docas_ferrugem_014.tmj']
        for original in paths:
            source=stage/original.relative_to(WORLD)
            source.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(original,source)
            for ref in load(original)['tilesets']:
                name=ref['source']
                ts=original.parent/name
                target=source.parent/name
                target.parent.mkdir(parents=True,exist_ok=True)
                shutil.copy2(ts,target)
                image=load(ts)['image']
                shutil.copy2(ts.parent/image,target.parent/image)
            first=source.with_suffix('.roundtrip.tmj')
            second=source.with_suffix('.reimport.tmj')
            export(source,first)
            before,after=signature(source),signature(first)
            if before!=after:
                for i,(v,new) in enumerate(zip(before,after)):
                    if v!=new:print('Difference',i,repr(v)[:200],repr(new)[:200])
            assert before==after, f'{original.name}: first export changed contract'
            export(first,second)
            assert signature(first)==signature(second), f'{original.name}: reimport changed contract'
            print('PASS Tiled export and reimport',original.name)

if __name__=='__main__':
    run('--r01' in sys.argv)
