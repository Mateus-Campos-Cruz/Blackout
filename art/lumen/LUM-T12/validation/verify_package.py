#!/usr/bin/env python3
"""Validação independente do pacote. Python 3 + Pillow + NumPy.
Opcional: --references /pasta/com/os/ZIPS LUM-T01...T11 originais.
Sem fontes, valida runtime e metadados, não revalida correspondência externa.
"""
import argparse, hashlib, io, json, re, zipfile
from pathlib import Path
from collections import Counter
from PIL import Image
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--references',type=Path);p.add_argument('--write-results',action='store_true');p.add_argument('--sha',action='store_true');args=p.parse_args()
P=Path(__file__).resolve().parents[1]
def j(n):return json.loads((P/'metadata'/n).read_text(encoding='utf-8'))
def sha(b):return hashlib.sha256(b).hexdigest()
def im(path):return Image.open(path).convert('RGBA')
def ar(x):return np.array(x)
def ck(c,msg):
 if not c:raise AssertionError(msg)
reg=j('TILE_REGISTRY_LUM_T12.json');rs=reg['resources'];ids={r['id']:r for r in rs}
ck(len(ids)==len(rs)==104,'ID count / duplicate')
expected={'A':(8,128,4,2,'lumen_light_masks_12a.png'),'B':(16,32,4,4,'lumen_emissive_12b.png'),'C':(24,32,6,4,'lumen_light_animations_12c.png'),'D':(48,32,6,8,'lumen_atmosphere_12d.png'),'E':(8,32,4,2,'lumen_reflections_12e.png')}
out={'version':'1.0','status':'passed','families':{},'animations':{},'alignment':{},'warnings':[],'checks_executed':[],'pending':['Aprovação artística','Integração experimental 008: Tiled/Canvas, desempenho, render e acessibilidade em execução','Validação de oclusão, energia por estado e comportamento no mapa real da Rua 9']}
pngs=list(P.rglob('*.png'))
for path in pngs:
 with Image.open(path) as check:
  ck(check.format=='PNG',str(path));check.verify()
out['all_png_integrity_verified']=len(pngs)
for f,(count,size,cols,rows,name) in expected.items():
 atlaspath=P/'atlas'/name
 atlas=Image.open(atlaspath)
 ck(atlas.mode=='RGBA' and atlas.size==(cols*size,rows*size),name)
 master=P/'originals'/name.replace('.png','_master.png')
 ck(Image.open(master).mode=='RGBA' and np.array_equal(ar(atlas),ar(im(master))),str(master))
 group=[r for r in rs if r['family']==f];ck(len(group)==count,f)
 ck(sorted(r['local_index'] for r in group)==list(range(count)),f)
 edge=[];alphas=[];uniqueRGB=set()
 for r in group:
  i=r['local_index'];x,y=i%cols*size,i//cols*size
  ck(r['rect_xywh']==[x,y,size,size] and r['size']==[size,size] and r['atlas']=='atlas/'+name,'region '+r['id'])
  individual=Image.open(P/r['file']);ck(individual.mode=='RGBA' and individual.size==(size,size),r['id'])
  v=ar(individual);ck(np.array_equal(v,ar(atlas.crop((x,y,x+size,y+size)))),r['id']+' raw crop')
  a=v[:,:,3];sel=a>0;ck(sel.any() and (~sel).any(),r['id']+' transparency')
  ck(r['bbox_xyxy_exclusive']==list(individual.getbbox()),r['id']+' bbox')
  ck(all(0<=z<=size for z in r['anchor_px']),r['id']+' anchor')
  if np.any(np.concatenate([a[0],a[-1],a[:,0],a[:,-1]])):edge.append(r['id'])
  if f in 'AE':ck(np.all(v[sel,:3]==255),r['id']+' neutral')
  uniqueRGB.update(map(tuple,v[sel,:3].tolist()));alphas.append(len(np.unique(a)))
 # T08 modular straight neon intentionally reaches edges, others do not.
 allowed=['LUM-T12-B-03','LUM-T12-B-04'] if f=='B' else [f'LUM-T12-C-{i:02}' for i in range(6,12)] if f=='C' else []
 ck(edge==allowed,(f,edge))
 if f in 'AE':ck(min(alphas)>2,f+' gradual alpha')
 preview=P/'previews'/name.replace('.png','_preview.png');pi=im(preview);factor=pi.width//atlas.width
 ck(pi.size==(atlas.width*factor,atlas.height*factor) and np.array_equal(ar(pi),ar(atlas.resize(pi.size,Image.Resampling.NEAREST))),f+' nearest')
 out['families'][f]={'atlas':name,'dimensions':list(atlas.size),'cell_px':size,'grid':[cols,rows],'count':count,'exact_crops':count,'transparent_cells':count,'minimum_alpha_levels_including_zero':min(alphas),'edge_touches_intentional':edge,'unique_visible_rgb':len(uniqueRGB),'preview_nearest_factor':factor}
out['checks_executed']+=['PNG integrity, RGBA, sizes, all 104 exact crops, real alpha, anchors and visible bounds','Neutral alpha masks A/E, nearest previews and master equality','Grid boundaries with modular neon exception']
anim=j('ANIMATIONS_LUM_T12.json')['animations'];ck(len(anim)==12,'animation count')
for a in anim:
 frames=a['frames'];ck(len(frames)==6 and a['total_duration_ms']==sum(x['duration_ms'] for x in frames),'duration '+a['id'])
 arys=[];bounds=[]
 for k,v in enumerate(frames):
  r=ids[v['id']];ck(r['frame']==k and r['animation']==a['id'] and r['duration_ms']==v['duration_ms'] and r['anchor_px']==a['frame_anchor_px'],v['id'])
  ck(v['duration_ms']>=90,v['id']+' duration');aa=ar(im(P/r['file']));arys.append(aa);bounds.append(r['bbox_xyxy_exclusive'])
 ck(len(set(f.tobytes() for f in arys))==6,a['id']+' six unique')
 alpha=[x[:,:,3].astype(float) for x in arys];delta=[round(float(np.mean(np.abs(x-y))),4) for x,y in zip(alpha,alpha[1:])]
 seam=round(float(np.mean(np.abs(alpha[-1]-alpha[0]))),4)
 if a['family']=='C':
  base=ar(im(P/ids[a['source_overlay']]['file']))
  for f in arys:
   ck(np.array_equal(f[:,:,3]>0,base[:,:,3]>0),a['id']+' identical support')
   ck(np.array_equal(f[f[:,:,3]>0,:3],base[base[:,:,3]>0,:3]),a['id']+' RGB stable')
 else:
  ck(all(0<b[0]<b[2]<32 and 0<b[1]<b[3]<32 for b in bounds),a['id']+' no clip')
  if a['repeat']=='once':ck(alpha[-1].max()<alpha[0].max(),a['id']+' fade')
 if a['repeat']=='loop':
  ck(seam<=max(delta)*1.25+.05,a['id']+' loop transition outlier')
 gif=Image.open(P/'previews'/f"{a['id'].lower()}_preview.gif")
 ck(gif.n_frames==6,a['id']+' GIF frames')
 gt=[]
 for k in range(6):gif.seek(k);gt.append(gif.info['duration'])
 ck(gt==[x['duration_ms'] for x in frames],a['id']+' GIF time')
 out['animations'][a['id']]={'frames':6,'distinct':6,'duration_ms':gt,'repeat':a['repeat'],'anchor_px':a['frame_anchor_px'],'mean_alpha_change_per_pixel_adjacent':delta,'loop_transition_mean_alpha_change':seam if a['repeat']=='loop' else None,'fixed_emissive_geometry':a['family']=='C'}
out['checks_executed']+=['12 animations: 72 unique frames, exact durations, fixed source geometry for C, no D clipping, seam quantitative check, GIF frame counts and durations']
# metadata shape and references
masks=j('EMISSIVE_MASKS_LUM_T12.json')['masks'];lights=j('LIGHT_EMITTERS_LUM_T12.json')['emitters'];anchors=j('DEPTH_ANCHORS_LUM_T12.json')['anchors'];vfx=j('VFX_CONFIG_LUM_T12.json')
ck(len(masks)==len(lights)==16 and len(anchors)==104,'metadata counts')
ck({a['id'] for a in anchors}==set(ids),'anchor id set')
for v in lights:ck(v['overlay'] in ids and v['mask_id'] in ids and 0<=v['intensity_suggested']<=1 and v['radius_px_suggested']>=0,'light ref')
for a in anchors:ck(a['anchor_px']==ids[a['id']]['anchor_px'] and a['collision'] is None,'anchor match')
for path in P.rglob('*.json'):json.loads(path.read_text(encoding='utf-8'))
ck(not any((P/'approved').iterdir()),'approved must be empty')
out['checks_executed']+=['JSON parsing, metadata ID references, anchors, light ranges and empty approved/']
# Independently resolve each exact reference from its ZIP, not the generator's extracted paths.
if args.references:
 prov=json.loads((P/'validation/REFERENCE_PROVENANCE.json').read_text())
 archives={}
 for n,digest in prov['reference_zip_sha256'].items():
  path=args.references/n;ck(sha(path.read_bytes())==digest,n)
  archives[path.stem]=zipfile.ZipFile(path)
 sources=prov['source_files'];loaded={}
 def source(n,box=None):
  if n not in loaded:
   s=sources[n];root,rel=s['path'].split('/',1);raw=archives[root].read(rel)
   ck(sha(raw)==s['sha256'],n+' source hash');loaded[n]=Image.open(io.BytesIO(raw)).convert('RGBA')
  return loaded[n].crop(tuple(box)) if box else loaded[n]
 for n in sources:source(n)
 palette=set()
 for z in archives.values():
  for n in z.namelist():
   if not n.endswith('.png') or any(x in Path(n).parts for x in ('previews','preview','originals','validation')) or any(x in Path(n).name for x in ('preview','test','demo','indices')):continue
   a=ar(Image.open(io.BytesIO(z.read(n))).convert('RGBA'));palette.update(map(tuple,a[a[:,:,3]>0,:3].tolist()))
 for f in 'BCD':
  colors=set()
  for r in rs:
   if r['family']!=f:continue
   a=ar(im(P/r['file']));colors.update(map(tuple,a[a[:,:,3]>0,:3].tolist()))
  ck(colors<=palette,f+' palette')
  out['families'][f]['all_visible_rgb_in_reference_palette']=True
 for m in masks:
  key=m['id'];aa=ar(im(P/ids[key]['file']));sel=aa[:,:,3]>0;src=ar(source(m['source_sprite'],m['source_crop_xyxy']))
  ck(np.all(src[sel,3]>0),key+' source coverage')
  method=m['method'];res={'method':method,'visible_mask_pixels':int(sel.sum()),'pixels_on_opaque_source':int(sel.sum()),'exact_original_rgba':False}
  if method=='exact_state_delta':
   off=ar(source(m['source_sprite'],m['off_crop_xyxy']));ref=src.copy();ref[~(np.any(src!=off,axis=2)&(src[:,:,3]>0))]=0
   ck(np.array_equal(aa,ref),key+' exact delta')
   sec=m['secondary_alignment'];ck(np.array_equal(aa,ar(source(sec['reference_mask'],sec['source_crop_xyxy']))),key+' T06 secondary')
   res.update({'exact_original_rgba':True,'secondary_residential_building_exact':True})
  elif method in ('exact_existing_mask','exact_mask_subset'):
   rr=ar(source(m['reference_mask'],m['source_crop_xyxy']))
   if m['selection_xyxy']:
    x,y,x2,y2=m['selection_xyxy'];ss=np.zeros((32,32),bool);ss[y:y2,x:x2]=True;rr[~ss]=0
   ck(np.array_equal(aa,rr),key+' exact previous mask')
   oo=ar(source(m['reference_off'],m['source_crop_xyxy']));ck(np.all(np.any(src!=oo,axis=2)[sel]),key+' powered/unpowered alignment')
   res['exact_original_rgba']=True
  else:
   res['note']='Novo overlay; cobertura geométrica, sem emissividade original equivalente.'
  out['alignment'][key]=res
 out['reference_archives_verified']=len(archives);out['source_png_hashes_verified']=len(sources);out['prior_visible_palette_rgb_count']=len(palette)
 ck(sum(v['exact_original_rgba'] for v in out['alignment'].values())==13,'exact align count')
 out['checks_executed']+=['12 reference ZIP SHA-256, all used source PNG hashes; exact native palette B/C/D','13 exact comparisons against existing reference or state delta; 3 new geometry-only overlays']
else:out['warnings'].append('External reference comparisons not rerun; use --references.')
out['warnings']+=['B-03/B-04 and C-06..11 reach cell edges deliberately, matching original modular T08 neon; no crop spill.','B-08/B-09 are new geometry overlays and B-15 is an optional standby LED; not pre-existing emissive matches.','Preview compositing is offline and not an engine rendering; alpha/light composition and accessibility need runtime tests.']
if args.sha:
 manifest=(P/'SHA256SUMS.txt').read_text().splitlines();seen=set()
 for line in manifest:
  digest,rel=line.split('  ',1);ck(rel not in seen and sha((P/rel).read_bytes())==digest,rel);seen.add(rel)
 ck(seen=={f.relative_to(P).as_posix() for f in P.rglob('*') if f.is_file() and f.name!='SHA256SUMS.txt'},'SHA coverage')
 print('SHA-256: ',len(seen),'files verified')
if args.write_results:
 (P/'validation'/'validacao.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps({'status':'passed','counts':{f:v['count'] for f,v in out['families'].items()},'animations':len(anim),'pngs':len(pngs),'reference_alignments':sum(v['exact_original_rgba'] for v in out['alignment'].values())},ensure_ascii=False))
