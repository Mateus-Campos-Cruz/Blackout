"""Verificador portável do pacote ION-A01. Python 3, Pillow e NumPy."""
from pathlib import Path
from collections import Counter
import hashlib, json, math, sys
from PIL import Image
import numpy as np

P=Path(__file__).resolve().parents[1]
def unique(pairs):
    d={}
    for k,v in pairs:
        assert k not in d, ('chave JSON repetida',k)
        d[k]=v
    return d
def read(p): return json.loads((P/p).read_text(encoding='utf-8'),object_pairs_hook=unique)
def meta(n): return read('metadata/ION_'+n+'.json')
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def rgba(p):
    with Image.open(P/p) as im:
        assert im.mode=='RGBA',(p,im.mode)
        return np.array(im)
def digest(a): return hashlib.sha256(a.tobytes()).hexdigest()
def crop(a,rect):
    x,y,w,h=rect
    return a[y:y+h,x:x+w]
def equal(a,b,context):
    assert a.shape==b.shape and np.array_equal(a,b),context
def alpha_bb(a):
    yy,xx=np.where(a[:,:,3]>0)
    return [int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)]
S=meta('SPRITE_REGISTRY'); R=S['assets']; AS={a['file']:a for a in S['atlases']}
A=meta('ANIMATION_REGISTRY'); C=A['clips']; V=A['vfx']; D=meta('DIRECTION_REGISTRY')
DEP=meta('DEPTH_ANCHORS')['entries']; EFFECT=meta('EFFECT_ANCHORS')['entries']
EM=meta('EMISSIVE_MASKS'); M=EM['entries']; roles=EM['roles']; L=meta('LIGHT_EMITTERS')['entries']
PNGS=list(P.rglob('*.png')); jsons=list(P.rglob('*.json'))
for p in jsons: read(p.relative_to(P))
for p in PNGS:
    with Image.open(p) as im:
        assert im.format=='PNG' and im.mode=='RGBA',(p,im.mode)
        im.verify()
    with Image.open(p) as im: im.load()
assert len(AS)==27 and len(roles)==7 and len(R)==927
assert set(R)==set(DEP)==set(M) and set(EFFECT)=={k for k,x in R.items() if x['category']!='vfx'}
counts=Counter(); sizes=[]; hashes={}; pics={}; tips={}; role_counts=Counter(); minmargin=999; atlas_cells=0
for ap,a in AS.items():
    w,h=a['cell']; assert a['margin']==a['spacing']==0
    atlas=rgba(ap); ma={k:rgba(v) for k,v in a['mask_atlases'].items()}
    assert [atlas.shape[1],atlas.shape[0]]==a['size']==[w*a['columns'],h*a['rows']]
    assert set(ma)==set(roles+['union']) and all(x.shape==atlas.shape for x in ma.values())
    entries={x['local_index']:(k,x) for k,x in R.items() if x['atlas']==ap}
    assert len(entries)==a['frame_count']==sum(x['atlas']==ap for x in R.values())
    for idx in range(a['rows']*a['columns']):
        rect=[idx%a['columns']*w,idx//a['columns']*h,w,h]
        s=crop(atlas,rect)
        if idx not in entries:
            assert not s.any() and all(not crop(mm,rect).any() for mm in ma.values()),(ap,idx)
            continue
        k,x=entries[idx]; atlas_cells+=1
        assert x['size']==[w,h] and x['rect_xywh']==rect
        equal(s,rgba(x['file']),(k,'recorte'))
        b=alpha_bb(s); assert b==x['visual_bbox_xyxy']==DEP[k]['visual_bbox_xyxy']
        assert x['anchor_xy']==DEP[k]['body_anchor']
        assert len(np.unique(s[:,:,3]))>1
        counts[x['category']]+=1; hashes[k]=digest(s); pics[k]=s
        role_a=[]; nonzero=set()
        for role in roles:
            r=crop(ma[role],rect); rr=r[:,:,3]; role_a.append(rr)
            assert np.all(r[rr>0,:3]==255),(k,role,'RGB')
            assert np.all(rr<=s[:,:,3]),(k,role,'excede corpo')
            if np.any(rr):
                nonzero.add(role);role_counts[role]+=1
                m=M[k]['active_roles'][role]
                assert m['atlas']==a['mask_atlases'][role] and m['rect_xywh']==rect and m['coverage_px']==int(np.count_nonzero(rr)),(k,role)
        assert set(M[k]['active_roles'])==nonzero and set(M[k]['inactive_roles'])==set(roles)-nonzero
        union=crop(ma['union'],rect)
        assert M[k]['rect_xywh']==rect and M[k]['union_atlas']==a['mask_atlases']['union']
        equal(union,rgba(M[k]['union']),(k,'union individual'))
        equal(union[:,:,3],np.maximum.reduce(role_a),(k,'union alfa'))
        assert np.all(np.sum(np.array(role_a)>0,axis=0)<=1),(k,'sobreposição de papéis')
        assert (k in L)==bool(nonzero)
        if x['category']!='vfx':
            assert [w,h]==[96,80] and x['anchor_xy']==[48,40]
            assert set(np.unique(s[:,:,3]))=={0,255}
            margin=min(b[0],b[1],w-b[2],h-b[3]); assert margin>0; minmargin=min(minmargin,margin)
            t=EFFECT[k]['laser_origin_xy']; assert s[t[1],t[0],3]==255 and EFFECT[k]['interaction_origin_xy']==t
            assert EFFECT[k]['body']==[48,40] and EFFECT[k]['direction']==x['direction']
            assert EFFECT[k]['target_vector']==D['entries'][x['direction']]['vector']; tips[k]=t
            rr,gg,bb=s[:,:,:3].transpose(2,0,1).astype(int)
            lit=(s[:,:,3]==255)&(gg>=80)&(gg-rr>=25)&(bb-rr>=19)&(gg>=bb*.5)
            if x['source'].get('deactivated'): lit[:]=False
            equal(union[:,:,3],lit.astype('uint8')*255,(k,'material ciano'))
            assert x['direction']!='N' or 'eyes' not in nonzero
            sizes.append((b[2]-b[0],b[3]-b[1]))
        else:
            equal(union[:,:,3],s[:,:,3],(k,'alfa VFX'))
        if k in L:
            light=L[k]; lx,ly=light['origin']; assert 0<=lx<w and 0<=ly<h and light['radius_px']>0 and 0<=light['intensity']<=1
assert atlas_cells==len(R)
# Source hashes and the preserved original front. Alpha + visible RGB checked independently.
source=read('originals/source_audit.json')
for v in source['reference_files'].values(): assert sha(P/v['package'])==v['sha256']
for i in range(8):
    p=rgba(f'originals/legacy/ion_hover_{i}.png')
    original=pics[f'HOV_S_{i:02}'][11:69,12:84] # legacy 72×58 embedded by +12,+11
    equal(p[:,:,3],original[:,:,3],('legacy alpha',i))
    equal(p[p[:,:,3]>0],original[p[:,:,3]>0],('legacy visible pixels',i))
legacy_unique=len({digest(rgba(f'originals/legacy/ion_{c}_{i}.png')) for c in ['hover','laser','scan'] for i in range(8)})
assert legacy_unique==4
assert D['order']==['N','NE','E','SE','S','SW','W','NW']
for d,e in D['entries'].items():
    for pref,loop in [('HOV',True),('FLY',True),('LASER',False)]:
        c=C[pref+'_'+d]; assert len(c['frames'])==8 and c['loop']==loop and all(R[k]['direction']==d for k in c['frames'])
        assert c['direction_sequence']==[d]*8
    for key in ['hover','flight','laser','turn_left','turn_right','acceleration','deceleration','return_hover']: assert e[key] in C
    a=C['LASER_'+d]; assert a['beam_frames']==[4,5] and sum(a['durations_ms'][i] for i in [4,5])==a['beam_ms']==200
    for n in range(8):
        assert len(C[f'EN_{n}_{d}']['frames'])==6 and all(R[k]['direction']==d for k in C[f'EN_{n}_{d}']['frames']),('energia',d,n)
    assert hashes[C['EN_6_'+d]['frames'][-1]]==hashes[C['EN_7_'+d]['frames'][0]],('off/on',d)
    for pref in ('HOV','FLY'):
        for k in C[pref+'_'+d]['frames']:
            x,y=tips[k]
            if d in ['NE','E','SE']: assert x>48,(k,tips[k])
            if d in ['NW','W','SW']: assert x<48,(k,tips[k])
            if d=='N': assert y<40
# Temporal metadata and pose continuity measurements; not a claim about visual quality.
duplicates=Counter(); steps=Counter(); max_tip=Counter(); largest_change=Counter(); unique_body=set(); byclips=Counter(); allframes=[]
for name,c in {**C,**V}.items():
    ks=c['frames']; ds=c['durations_ms']; assert len(ks)==len(ds) and all(isinstance(t,int) and t>0 for t in ds) and sum(ds)==c['total_ms']
    allframes.extend(ks); assert all(R[k]['clip']==name and R[k]['frame']==i for i,k in enumerate(ks))
    assert len(set(hashes[k] for k in ks))>1,(name,'sem movimento')
    cat=c['category']; byclips[cat]+=1
    if name in C:
        assert c['body_anchor']==[48,40] and c['direction_sequence']==[R[k]['direction'] for k in ks]
        if 'from_direction' in c: assert R[ks[0]]['direction']==c['from_direction']
        if 'to_direction' in c: assert R[ks[-1]]['direction']==c['to_direction']
        assert all(t=={'frame':ks[i],'duration_ms':ds[i],'at_ms':sum(ds[:i]),'state':R[ks[i]]['state']} for i,t in enumerate(c['timeline']))
        unique_body.update(hashes[k] for k in ks)
        if cat=='turning': assert 4<=len(ks)<=8
    for a,b in zip(ks,ks[1:]+(ks[:1] if c['loop'] else [])):
        steps[cat]+=1; duplicates[cat]+=hashes[a]==hashes[b]
        if a in tips and b in tips: max_tip[cat]=max(max_tip[cat],round(math.dist(tips[a],tips[b]),2))
        change=np.count_nonzero(np.any(pics[a]!=pics[b],axis=2))
        largest_change[cat]=max(largest_change[cat],int(change))
assert len(set(allframes))==len(allframes)==924
for w in [2,4,6]:
    b=pics['BEAM_'+str(w)]; assert (b[:,:,3]>0).sum()==32*w and np.all(b[b[:,:,3]>0,:3]==[71,232,255])
beam=read('vfx/laser/legacy_beam.json'); assert beam['duration_ms']==200 and beam['color']=='#47e8ff'
# Real preview decode, including animation durations and native 2× nearest-neighbor follower.
preview={}
for p in sorted((P/'previews').glob('*.webp')):
    with Image.open(p) as im:
        durations=[]
        for i in range(im.n_frames):
            im.seek(i);im.load();durations.append(im.info.get('duration',0))
            if p.name=='08_ACOMPANHAMENTO.webp':
                a=np.array(im); equal(a,np.repeat(np.repeat(a[::2,::2],2,axis=0),2,axis=1),(p.name,i,'nearest'))
        assert im.n_frames>1 and all(t>0 for t in durations)
        preview[p.name]={'frames':im.n_frames,'duration_ms':sum(durations),'size':list(im.size)}
assert len(preview)==7 and len(list((P/'previews').glob('*.png')))==9
assert not list((P/'approved').iterdir())
stats=dict(pngs=len(PNGS),jsons=len(jsons),atlas_count=len(AS),mask_atlases=len(AS)*8,counts=dict(counts),clips=dict(byclips),body_frames=sum(counts.values())-counts['vfx'],unique_body=len(unique_body),legacy_unique=legacy_unique,atlas_cells=atlas_cells,visual_width=[min(w for w,h in sizes),max(w for w,h in sizes)],visual_height=[min(h for w,h in sizes),max(h for w,h in sizes)],minimum_transparent_margin_px=minmargin,role_frames=dict(role_counts),temporal_steps=dict(steps),identical_steps=dict(duplicates),max_tip_delta_px=dict(max_tip),max_changed_pixels=dict(largest_change),animated_previews=preview)
# Manifest excludes itself; every other file included exactly once.
manifest=P/'SHA256SUMS.txt'
if manifest.exists():
    entries={}
    for ln in manifest.read_text().splitlines():
        h,fn=ln.split('  ',1);assert fn not in entries and sha(P/fn)==h,('hash',fn);entries[fn]=h
    assert set(entries)=={p.relative_to(P).as_posix() for p in P.rglob('*') if p.is_file() and p!=manifest}
    stats['manifest_entries']=len(entries)
print(json.dumps(stats,indent=2,ensure_ascii=False))
