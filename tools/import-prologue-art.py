"""Audit LUM-PRO-C01 and copy only native runtime atlases, facade art and masks."""
from pathlib import Path
import hashlib,json,shutil,struct
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'art/lumen/LUM-PRO-C01';DEST=ROOT/'assets/world/campaign/pro-c01'
def read(name):return json.loads((SRC/'metadata'/name).read_text('utf8'))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    hashes={}
    for line in (SRC/'SHA256SUMS.txt').read_text('utf8').splitlines():
        h,name=line.split('  ',1);p=SRC/name
        if not p.is_file() or digest(p)!=h:raise RuntimeError('Invalid package file: '+name)
        hashes[name]=h
    files={p.relative_to(SRC).as_posix() for p in SRC.rglob('*') if p.is_file()}
    assert files==set(hashes)|{'SHA256SUMS.txt'}
    registry=read('ASSET_REGISTRY_PRO_C01.json');animation=read('ANIMATIONS_PRO_C01.json')['animations'][0]
    anchors={a['id']:a for a in read('DEPTH_ANCHORS_PRO_C01.json')['anchors']}
    masks=read('EMISSIVE_MASKS_PRO_C01.json')['masks'];emitters=read('LIGHT_EMITTERS_PRO_C01.json')['emitters']
    assets={};copies=set();prefix='assets/world/campaign/pro-c01/'
    for a in registry['assets']:
        assert a['id'] in anchors and a['anchor_xy']==anchors[a['id']]['anchor_xy']
        image=a.get('atlas') or a['file'];copies.add(image);r=a['region_xywh'];w,h=struct.unpack('>II',(SRC/image).read_bytes()[16:24])
        assert len(r)==4 and r[0]>=0 and r[1]>=0 and r[2:]==a['size'] and r[0]+r[2]<=w and r[1]+r[3]<=h
        entry=dict(id=a['id'],image=prefix+image,rect=r,size=a['size'],anchor=a['anchor_xy'],state=a['state'],category=a['category'])
        for key in ['window_target_xywh','floors','reference_building','map_replacement']:
            if key in a:entry[key]=a[key]
        entry['masks']=[]
        for mask in [m for m in masks if m['asset']==a['id']]:
            f=mask.get('atlas') or mask['file'];copies.add(f)
            assert (SRC/f).is_file() and mask['region_xywh']==r
            entry['masks'].append(dict(kind=mask['kind'],image=prefix+f,rect=mask['region_xywh'],color=mask['suggested_color'],pixels=mask['pixels']))
        entry['emitters']=[e for e in emitters if e['asset']==a['id']]
        assets[a['id']]=entry
    assert len(assets)==17 and len(animation['frames'])==8
    assert sum(f['duration_ms'] for f in animation['frames'])==animation['duration_ms']==1320
    marker=animation['external_vfx']['trigger_frame_index'];assert marker==3
    offset=sum(f['duration_ms'] for f in animation['frames'][:marker]);assert offset==430
    for f in animation['frames']:assert f['rect_xywh']==assets[f['asset']]['rect']
    assert all(a['size']==[128,256] and a['map_replacement'] is False for a in assets.values() if a['category']=='cinematic_only')
    for name in sorted(copies):
        target=DEST/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(SRC/name,target);assert digest(target)==hashes[name]
    pack=dict(version=1,package=registry['package'],packageVersion=registry['version'],manualApproval=False,assets=assets,activation=dict(durationMs=1320,pemAtMs=offset,triggerFrame=marker,frames=[dict(asset=f['asset'],ms=f['duration_ms']) for f in animation['frames']]))
    (DEST.parent/'art.json').write_text(json.dumps(pack,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    audit=dict(package='LUM-PRO-C01',version='1.0',filesVerified=len(hashes),mismatches=[],manifestSha256=digest(SRC/'SHA256SUMS.txt'),runtimeCopies={prefix+p:hashes[p] for p in sorted(copies)},sourceHashes=hashes,activationMs=1320,pemAtMs=430,approvedByDirector=False)
    (ROOT/'docs/012-LUM-PRO-C01-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(f'{len(hashes)} package hashes verified; {len(copies)} native PNG copies; 17 assets; PEM marker at {offset} ms.')
if __name__=='__main__':main()
