"""Real Tiled JSON -> TMX -> JSON in a disposable copy; no editor source writes."""
from pathlib import Path
import json,os,shutil,subprocess,tempfile
ROOT=Path(__file__).resolve().parents[1]
TILED=Path(os.environ['ProgramFiles'])/'Tiled/tiled.exe'
def signature(m):
    # Tiled inserts defaults and changes its own version; compare actual map semantics.
    def props(o):return sorted((p['name'],p['type'],p['value']) for p in o.get('properties',[]))
    layers=[]
    for l in m['layers']:
        if l['type']=='tilelayer':payload=l['data']
        else:payload=[(o['id'],o['name'],o['type'],o.get('gid'),o['x'],o['y'],o.get('width',0),o.get('height',0),o.get('point',False),o.get('rotation',0),props(o)) for o in l['objects']]
        layers.append((l['name'],l['type'],l.get('visible',True),l.get('opacity',1),payload))
    return (m['width'],m['height'],m['tilewidth'],m['tileheight'],m['orientation'],m['infinite'],m.get('tilesets',[]),layers)
def main():
    with tempfile.TemporaryDirectory(prefix='blackout-009-tiled-') as temp:
        dest=Path(temp)/'world';shutil.copytree(ROOT/'assets/world',dest)
        for name in ('residence_demo','rua9_connections'):
            before=json.loads((dest/(name+'.tmj')).read_text('utf8'))
            for args in (['--export-map','tmx',str(dest/(name+'.tmj')),str(dest/(name+'.tmx'))],['--export-map','json',str(dest/(name+'.tmx')),str(dest/(name+'-roundtrip.tmj'))]):
                run=subprocess.run([str(TILED),*args],cwd=dest,capture_output=True,timeout=30,creationflags=subprocess.CREATE_NO_WINDOW)
                if run.returncode:raise RuntimeError(run.stderr)
            after=json.loads((dest/(name+'-roundtrip.tmj')).read_text('utf8'))
            assert signature(before)==signature(after),name
            print('TILED PASS',name,'JSON/TMX/JSON sem divergência semântica')
if __name__=='__main__':main()
