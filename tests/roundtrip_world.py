"""Real Tiled JSON -> TMX -> JSON in a disposable copy; no editor source writes."""
from pathlib import Path
import json,os,shutil,subprocess,tempfile,sys
ROOT=Path(__file__).resolve().parents[1]
TILED=Path(os.environ['ProgramFiles'])/'Tiled/tiled.exe'
def signature(m):
    # Tiled inserts defaults and changes its own version; compare actual map semantics.
    def props(o):return sorted((p['name'],p['type'],p['value']) for p in o.get('properties',[]))
    refs=sorted(m.get('tilesets',[]),key=lambda r:r['firstgid'])
    def tile(gid):
        if not gid:return None
        ref=next(r for r in reversed(refs) if r['firstgid']<=gid)
        return (ref['source'],gid-ref['firstgid'])
    layers=[]
    for l in m['layers']:
        if l['type']=='tilelayer':payload=[tile(gid) for gid in l['data']]
        else:payload=[(o['id'],o['name'],o['type'],tile(o.get('gid')),o['x'],o['y'],o.get('width',0),o.get('height',0),o.get('point',False),o.get('rotation',0),props(o)) for o in l['objects']]
        layers.append((l['name'],l['type'],l.get('visible',True),l.get('opacity',1),payload))
    return (m['width'],m['height'],m['tilewidth'],m['tileheight'],m['orientation'],m['infinite'],sorted(r['source'] for r in refs),layers)
def main():
    with tempfile.TemporaryDirectory(prefix='blackout-009-tiled-') as temp:
        dest=Path(temp)/'world';shutil.copytree(ROOT/'assets/world',dest)
        descriptors=json.loads((ROOT/'assets/world/maps_010.json').read_text('utf8'))['maps'] if '--definitive' in sys.argv else []
        names=[d['file'][:-4] for d in descriptors]+[d['connections'][:-4] for d in descriptors if d.get('connections')]+[d['npcs'][:-4] for d in descriptors if d.get('npcs')] if descriptors else ['residence_demo','rua9_connections']
        for name in names:
            before=json.loads((dest/(name+'.tmj')).read_text('utf8'))
            for args in (['--export-map','tmx',str(dest/(name+'.tmj')),str(dest/(name+'.tmx'))],['--export-map','json',str(dest/(name+'.tmx')),str(dest/(name+'-roundtrip.tmj'))]):
                run=subprocess.run([str(TILED),*args],cwd=dest,capture_output=True,timeout=30,creationflags=subprocess.CREATE_NO_WINDOW)
                if run.returncode:raise RuntimeError(run.stderr)
            after=json.loads((dest/(name+'-roundtrip.tmj')).read_text('utf8'))
            assert signature(before)==signature(after),name
            # Re-import the exported form only in the disposable copy, then use the real adapter.
            if '--definitive' in sys.argv:(dest/(name+'.tmj')).write_text(json.dumps(after),encoding='utf8')
            print('TILED PASS',name,'JSON/TMX/JSON sem divergência semântica')
        if '--definitive' in sys.argv:
            result=subprocess.run(['node',str(ROOT/'tools/validate-definitive.js'),str(dest)],capture_output=True,encoding='utf8',timeout=30)
            if result.returncode:raise RuntimeError(result.stderr)
            print(result.stdout.strip())
if __name__=='__main__':main()
