"""Operational validation for the separate 010 catalog (no legacy map writes)."""
from pathlib import Path
import json,collections
ROOT=Path(__file__).resolve().parents[1];WORLD=ROOT/'assets/world'
def read(p):return json.loads(p.read_text('utf8'))
def validate():
    catalog=read(WORLD/'maps_010.json');descriptors={d['id']:d for d in catalog['maps']};graph={k:set() for k in descriptors};report=[]
    for identity,d in descriptors.items():
        m=read(WORLD/d['file']);w,h=m['width'],m['height'];assert (w,h)==(d['width'],d['height'])
        assert m['orientation']=='orthogonal' and m['tilewidth']==m['tileheight']==32 and not m['infinite']
        layers={l['name']:l for l in m['layers']};assert set(layers)=={'terrain','details','structures','foreground','Entities','Collision'}
        data=layers['Collision']['data'];assert len(data)==w*h and not layers['Collision']['visible']
        refs=m['tilesets'];physical=next(r['firstgid'] for r in refs if r['source']=='collision.tsj');assert all(v in (0,physical) for v in data)
        entities=layers['Entities']['objects'];assert len({o['name'] for o in entities})==len(entities);assert len({o['id'] for o in entities})==len(entities)
        links=read(WORLD/d['connections'])['layers'][0]['objects'] if d.get('connections') else entities
        assert len({o['name'] for o in links})==len(links);assert len({o['id'] for o in links})==len(links)
        gate=next(((int(o['x']//32),int(o['y']//32)) for o in entities if o['type']=='gate'),None)
        def free(x,y,opened=True):return 0<=x<w and 0<=y<h and (not data[y*w+x] or opened and (x,y)==gate)
        arrivals={o['name']:o for o in links if o['type']=='arrival'};assert set(arrivals)==set(d['arrivals'])
        start=arrivals[d['arrivals'][0]];origin=(int(start['x']//32),int(start['y']//32))
        def flood(opened):
            queue=[origin];seen={origin}
            for x,y in queue:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    p=(x+dx,y+dy)
                    if p not in seen and free(*p,opened):seen.add(p);queue.append(p)
            return seen
        seen=flood(True);closed=flood(False)
        for o in links:
            p={p['name']:p['value'] for p in o.get('properties',[])}
            if o['type'] in ('arrival','portal','checkpoint'):
                cell=(int(o['x']//32),int(o['y']//32));assert cell in seen,(identity,o['name'],'unreachable')
                for a,b in ((-10,-9),(10,-9),(-10,9),(10,9)):assert free(int((o['x']+a)//32),int((o['y']+b)//32)),(identity,o['name'],'body blocked')
            if o['type']=='portal':assert p['targetMap'] in descriptors and p['targetSpawn'] in descriptors[p['targetMap']]['arrivals'];graph[identity].add(p['targetMap'])
        # Every graphical reference must resolve to an existing external native atlas.
        spans=[]
        for ref in refs:
            source=(WORLD/d['file']).parent/ref['source'];runtime=(WORLD/d.get('tilesetBase',''))/ref['source'];assert source.resolve()==(WORLD/runtime).resolve(),'Tiled/runtime path mismatch'
            ts=read(source);assert ts['margin']==ts['spacing']==0
            assert source.parent.joinpath(ts['image']).is_file()
            spans.append((ref['firstgid'],ref['firstgid']+ts['tilecount']))
        for l in m['layers']:
            if l['type']=='tilelayer':assert len(l['data'])==w*h
            for gid in l.get('data',[]):assert gid==0 or any(lo<=gid<hi for lo,hi in spans)
        report.append(dict(id=identity,width=w,height=h,free=sum(v==0 for v in data),blocked=sum(v!=0 for v in data),reachable=sum(data[y*w+x]==0 for x,y in seen),reachableGateClosed=len(closed),objects=len(entities),connections=len(links) if d.get('connections') else 0))
    if 'docas_ferrugem' in descriptors and 'rua9' in graph:graph['rua9'].add('docas_ferrugem') # runtime portal installed by campaign-session after Lumen completion
    reached={catalog['initial']};queue=list(reached)
    for k in queue:
        for target in graph[k]:
            if target not in reached:reached.add(target);queue.append(target)
    assert reached==set(descriptors),'Disconnected map graph'
    return report
if __name__=='__main__':
    for item in validate():print('VALID',json.dumps(item,ensure_ascii=False))
