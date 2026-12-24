"""Validação externa do pacote. Executar com Python, Pillow e NumPy. Usa caminhos relativos ao próprio arquivo."""
from pathlib import Path
from PIL import Image,ImageSequence
import numpy as np, json, hashlib, math, zipfile, io, xml.etree.ElementTree as ET
P=Path(__file__).resolve().parent.parent
assert __debug__,'Executar com assert habilitado'
def read(f):
 def unique(pairs):
  assert len(dict(pairs))==len(pairs)
  return dict(pairs)
 return json.loads((P/f).read_text(),object_pairs_hook=unique)
def j(t):return read('metadata/'+t+'_DOC_T02.json')
def img(p):
 with Image.open(P/p) as im:
  assert im.mode=='RGBA' and im.format=='PNG';im.load()
  return im.copy()
def eq(a,b):return a.size==b.size and a.tobytes()==b.tobytes()
def crop(z,r):x,y,w,h=r;return z.crop((x,y,x+w,y+h))
def sd(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def diff(a,b):return int(np.sum((np.asarray(a)!=np.asarray(b)).any(axis=2)))
def empty(w=256):return Image.new('RGBA',(w,w))
files=list(P.rglob('*.png'))
for f in files:
 with Image.open(f) as t:t.verify()
 z=img(f);assert z.getbbox() or f.is_relative_to(P/'emissive')
assert not list((P/'approved').iterdir())
for f in P.rglob('*.json'):read(f)
assert len(list((P/'metadata').glob('*.json')))==10
reg=j('SPRITE_REGISTRY');a=reg['assets'];raw={k:img(n['file']) for k,n in a.items()}
meta=j('BOSS_REGISTRY');m=j('EMISSIVE_MASKS');em=m['entries'];le=j('LIGHT_EMITTERS')['entries']
dep=j('DEPTH_ANCHORS')['entries'];pv=j('MECHANICAL_PIVOTS');steps=pv['draw_back_to_front']
poses=pv['poses'];vs=j('VULNERABILITY_ANCHORS');hit=j('HITBOX_HINTS');hints=j('COLLISION_HINTS')
assert set(a)==set(raw)==set(dep)=={k for keys in meta['families'].values() for k in keys}
assert set(steps)==set(poses)==set(vs['poses'])==set(hit['poses'])
assert set(le)=={k for k,r in em.items() if r['enabled']}
assert all(h['advisory_only'] for h in [hit,hints])
for k,q in hints['rects'].items():
 w,h=raw[k].size
 for x,y,u,v in q:assert x>=0 and y>=0 and x+u<=w and y+v<=h
for k,xy in meta['ui']['draw_order_xy'].items():
 assert all(0<=i and i+v<=maxv for i,v,maxv in zip(xy,raw[k].size,meta['ui']['size']))
atlas={};nrec=0;maskrec=0
for d in reg['atlases']:
 f=d['file'];z=img(f);atlas[f]=z
 u,v=d['cell'];cols=d['cols'];assert z.size==(u*cols,v*math.ceil(d['count']/cols))==tuple(d['size'])
 if d['mask']:atlas[d['mask']]=img(d['mask']);assert atlas[d['mask']].size==z.size
 ix=[]
 for k,r in a.items():
  if r['atlas']!=f:continue
  i=r['local_index'];ix.append(i)
  assert r['rect']==[i%cols*u,i//cols*v,*raw[k].size] and raw[k].width<=u and raw[k].height<=v
  assert eq(crop(z,r['rect']),raw[k]),k
  nrec+=1
 assert sorted(ix)==list(range(d['count']))
for k,r in a.items():
 im=raw[k];u,v=im.size;x,y=r['anchor']
 assert 0<=x<u and 0<=y<v and dep[k]['anchor']==r['anchor'] and dep[k]['depth']==r['depth']
 assert r['size']==[u,v] and r['visible_xyxy']==list(im.getbbox())
 assert im.getchannel('A').getextrema()[0]==0,k
 if r['atlas'] is None:assert r['rect']==[0,0,u,v]
 if k[0] not in 'FG' and not k.startswith(('I01','I02')):assert set(np.unique(np.array(im)[:,:,3]))=={0,255}
 if k.startswith(('C','F')):assert all(t>0 for t in im.getbbox()[:2]) and im.getbbox()[2]<u and im.getbbox()[3]<v
 if k in em:
  d=em[k];e=img(d['file']);assert e.size==im.size and d['base']==k
  lut={tuple(bytes.fromhex(t[1:]))+(255,) for t in m['rgb']}
  expected=np.fromiter((255 if c in lut else 0 for c in im.getdata()),dtype=np.uint8,count=u*v).reshape(v,u)
  assert np.all(np.asarray(e)==expected[:,:,None]) and int((expected>0).sum())==d['lit_pixels'] and d['enabled']==bool(e.getbbox()),k
  if d.get('atlas'):assert eq(crop(atlas[d['atlas']],d['rect']),e);maskrec+=1
  if k in le:assert all(0<=t<v for t,v in zip(le[k]['center'],im.size))
for k in ['E03','E07','E08','I00']:assert em[k]['lit_pixels']==0
assert all(em['E0'+i]['enabled'] for i in '012456')
assert len(set(raw[k].tobytes() for k in vs['states']))==9
for k in ['H00','H02']:assert eq(raw[k].crop((0,0,1,raw[k].height)),raw[k].crop((raw[k].width-1,0,*raw[k].size)))
for y in [7,71]:
 for x in (0,159):assert eq(raw['H01'].crop((x,y,x+1,y+11)),raw['H00'].crop((0,y,1,y+11)))
for i in range(6):
 lo,hi=[np.asarray(raw['G%02d_%d'%(i,v)])[:,:,3] for v in (0,1)]
 assert np.array_equal(lo>0,hi>0) and lo.max()<hi.max()<255
# Reconstituir com amostragem inversa diretamente em coordenadas de destino.
def layer(k,pos,deg,cut):
 im=raw[k];w,h=im.size;h=cut or h
 x,y=pos;u,v=a[k]['anchor']
 if deg==0:
  l,t,r,b=im.crop((0,0,w,h)).getbbox()
  assert x-u+l>=0 and y-v+t>=0 and x-u+r<=256 and y-v+b<=256
  z=empty();z.paste(im.crop((0,0,w,h)),(x-u,y-v));return z
 c=math.cos(math.radians(deg));s=math.sin(math.radians(deg))
 rng=math.ceil(math.hypot(max(u,w-u),max(v,h-v)))+1
 Y,X=np.mgrid[-rng:rng+1,-rng:rng+1]
 U=(c*X+s*Y+u).round().astype(int);V=(-s*X+c*Y+v).round().astype(int)
 sel=(U>=0)&(U<w)&(V>=0)&(V<h)
 pix=np.array(im)[V[sel],U[sel]];keep=pix[:,3]!=0
 xx=(x+X[sel])[keep];yy=(y+Y[sel])[keep];assert min(xx)>=0 and min(yy)>=0 and max(xx)<256 and max(yy)<256
 canvas=np.zeros((256,256,4),np.uint8);canvas[yy,xx]=pix[keep];return Image.fromarray(canvas)
errors=[];comp=0
for key,ops in steps.items():
 p=poses[key];st=vs['poses'][key];z=empty()
 for k,xy,t,h in ops:z.alpha_composite(layer(k,xy,t,h));comp+=1
 assert eq(z,raw[key]),(key,diff(z,raw[key]))
 assert ops[0]==['A00',[82,220],0,None] and a[key]['anchor']==[82,220]
 assert p['core']==st['center'] and [st['state'],p['core'],0,None] in ops
 assert p['tip']==hit['poses'][key]['contact_center']
 for i,(a0,b0,k,l) in enumerate([('shoulder','elbow','B01',66),('elbow','sheave','B02',58)]):
  p0,p1=p[a0],p[b0];ang=p['angles_deg'][i];t=math.radians(ang)
  assert [k,p0,ang,None] in ops and p1==[p0[0]+round(l*math.cos(t)),p0[1]+round(l*math.sin(t))]
  errors.append(abs(math.dist(p0,p1)-l))
  for pt in [p0,p1]:assert z.getpixel(tuple(pt))[3]==255
 assert p['hook']==[p['sheave'][0],p['sheave'][1]+p['hoist']]
 assert sum(t[3] for t in ops if t[0]=='B12')==p['hoist']
 assert p['tip'][1]-p['hook'][1]==a[p['tool']]['tip'][1]-a[p['tool']]['anchor'][1]
assert max(errors)<.71
for k in ('D00','D01','I00'):
 with zipfile.ZipFile(P/('originals/'+k+'.ora')) as f:
  assert f.testzip()==None;z=empty()
  for e in reversed(ET.fromstring(f.read('stack.xml')).findall('stack/layer')):z.alpha_composite(Image.open(io.BytesIO(f.read(e.attrib['src']))))
  assert eq(z,raw[k]) and eq(z,Image.open(io.BytesIO(f.read('mergedimage.png'))))
cl=j('ANIMATION_REGISTRY')['clips'];ct=[4,8,4,6,8,8,6,4,6,6,4,10,8,12];stats={}
for key,c in cl.items():
 ff=c['frames'];n=len(ff)
 assert n==(ct[int(key[1:])] if key[0]=='C' else 6)
 assert len(c['ms'])==n and sum(c['ms'])==c['duration_ms'] and min(c['ms'])>0
 for i,f in enumerate(ff):
  assert a[f]['anchor']==c['anchor'] and a[f]['local_index']==i and a[f]['atlas']==c['sheet']
  assert c['timeline'][i]['start_ms']==sum(c['ms'][:i])
  if key[0]=='C':assert raw[f].size==(256,256) and c['timeline'][i]['energy']==vs['poses'][f]['state']
 pairs=list(zip(ff,ff[1:]+ff[:int(c['loop'])]))
 delta=[diff(raw[f],raw[g]) for f,g in pairs];assert min(delta)>0,(key,delta)
 offset=max(math.dist(poses[f]['tip'],poses[g]['tip']) for f,g in pairs) if key[0]=='C' else None
 if offset:assert offset<=40
 stats[key]=dict(frames=n,total_ms=c['duration_ms'],loop=c['loop'],changed_pixels=delta,max_tip_step_px=round(offset,2) if offset else None)
assert len({poses[k]['tip'][1] for k in cl['C04']['frames']})==1
assert poses['C05_05']['tip'][1]==max(poses[k]['tip'][1] for k in cl['C05']['frames'])
assert eq(raw['C13_11'],raw['I00']) and eq(raw['I02'],Image.alpha_composite(raw['I00'],raw['I01_00']))
assert eq(raw['D00'],raw['C02_00']) and eq(raw['D01'],raw['C11_09'])
webp=Image.open(P/'previews/GUINDASTE-9_EM_ACAO.webp');edit=read('originals/montagem_previa.json')
assert webp.n_frames==len(edit) and webp.size==(1088,704)
for i,b in enumerate(ImageSequence.Iterator(webp)):
 b.load();assert b.info['duration']==edit[i]['duration_ms']
 ar=np.array(b);assert np.all(ar[::2,::2]==ar[1::2,1::2])
for f in (P/'previews/nativo').glob('*.png'):
 t=P/'previews'/f.name
 if t.exists():assert eq(img(t),img(f).resize((1088,704),Image.Resampling.NEAREST))
for n in range(1,9):assert len(list((P/'previews').glob('%02d_*.png'%n)))==1
if (P/'SHA256SUMS.txt').exists():
 hashes={s[66:]:s[:64] for s in (P/'SHA256SUMS.txt').read_text().splitlines()}
 for k,t in hashes.items():assert sd(P/k)==t,k
 print('SHA-256',len(hashes))
result=dict(png=len(files),registered=len(a),atlas=len(atlas),crops=nrec,mask_count=len(em),mask_crops=maskrec,poses=len(poses),ops=comp,max_error=round(max(errors),4),clips=stats,webp=len(edit),webp_ms=sum(e['duration_ms'] for e in edit))
print(json.dumps(result))

