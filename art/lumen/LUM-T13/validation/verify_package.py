#!/usr/bin/env python3
"""Independent LUM-T13 verification. Requires Python 3, Pillow, NumPy.
Optional reference ZIP directory and standalone T12 ZIP for palette/hash audit.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np, json, hashlib, zipfile, io, argparse
ap=argparse.ArgumentParser();ap.add_argument('--references',type=Path);ap.add_argument('--t12',type=Path);ap.add_argument('--sha',action='store_true');ap.add_argument('--write-results',action='store_true');args=ap.parse_args()
P=Path(__file__).resolve().parents[1]
def check(c,msg):
 if not c:raise AssertionError(msg)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def j(p):return json.loads((P/p).read_text(encoding='utf-8'))
def ar(im):return np.array(im)
def read(p):return Image.open(P/p).convert('RGBA')
reg=j('metadata/TILE_REGISTRY_LUM_T13.json');rs=reg['resources'];ids={r['id']:r for r in rs}
expected={'A':(16,32,32,4,4,'lumen_interior_floors_13a.png'),'B':(32,32,32,8,4,'lumen_interior_walls_13b.png'),'C':(12,32,64,4,3,'lumen_interior_doors_13c.png'),'D':(16,64,64,4,4,'lumen_interior_furniture_13d.png'),'E':(16,64,64,4,4,'lumen_interior_utilities_13e.png'),'F':(24,32,32,6,4,'lumen_interior_personal_props_13f.png'),'G':(16,32,32,4,4,'lumen_interior_technology_13g.png')}
check(len(ids)==len(rs)==132,'unique stable IDs')
out={'version':'1.0','status':'passed','families':{},'tests_executed':[],'warnings':[],'pending':['Aprovação artística','Importação no Tiled/Canvas, ordem de profundidade com personagem, colisões definitivas, passabilidade física','Validação do sistema de múltiplos mapas, luz 008, estados e desempenho']}
pngs=list(P.rglob('*.png'));out['pngs_verified']=len(pngs)
for p in pngs:
 with Image.open(p) as im:check(im.format=='PNG',str(p));im.verify()
ims={};colors=set()
for f,(n,w,h,cols,rows,name) in expected.items():
 sheet=Image.open(P/'atlas'/name);check(sheet.mode=='RGBA' and sheet.size==(w*cols,h*rows),f+' dims')
 master=Image.open(P/'originals'/name.replace('.png','_master.png'));check(master.mode=='RGBA' and np.array_equal(ar(sheet),ar(master)),f+' master')
 records=[r for r in rs if r['family']==f];check(len(records)==n,f+' count')
 check(sorted(r['local_index'] for r in records)==list(range(n)),f+' index')
 for r in records:
  i=r['local_index'];x,y=i%cols*w,i//cols*h;check(r['rect_xywh']==[x,y,w,h] and r['size_px']==[w,h] and r['atlas']=='atlas/'+name,r['id']+' rect')
  im=Image.open(P/r['file']);a=ar(im);alpha=a[:,:,3];check(im.mode=='RGBA' and im.size==(w,h),r['id']+' PNG')
  check(np.array_equal(a,ar(sheet.crop((x,y,x+w,y+h)))),r['id']+' crop')
  check(set(np.unique(alpha))<=set((0,255)) and (alpha==255).any(),r['id']+' alpha binary')
  if f=='A':check(np.all(alpha==255),r['id']+' opaque floor')
  else:check((alpha==0).any(),r['id']+' true transparent')
  bb=list(im.getbbox());check(bb==r['visual_bbox_xyxy_exclusive'] and [bb[2]-bb[0],bb[3]-bb[1]]==r['visual_size_px'],r['id']+' visual bounds')
  x0,y0=r['anchor_px'];check(0<=x0<w and 0<=y0<h,r['id']+' anchor')
  fp=r['suggested_occupancy_rect_xywh']
  if fp:
   x0,y0,ww,hh=fp;check(0<=x0<w and 0<=y0<h and ww>0 and hh>0 and x0+ww<=w and y0+hh<=h,r['id']+' occupancy')
  if f in 'DEFG':check(bb[0]>0 and bb[1]>0 and bb[2]<w and bb[3]<h,r['id']+' clipping')
  colors.update(map(tuple,a[alpha>0,:3].tolist()));ims[(f,i)]=im
 prev=read('previews/'+name.replace('.png','_preview.png'));s=prev.width//sheet.width
 check(prev.size==(s*sheet.width,s*sheet.height) and np.array_equal(ar(prev),ar(sheet.resize(prev.size,Image.Resampling.NEAREST))),f+' nearest')
 out['families'][f]={'dimensions':[w*cols,h*rows],'grid':[cols,rows],'cell_px':[w,h],'resources':n,'exact_rgba_crops':n,'alpha':'opaque intentional floors' if f=='A' else 'binary with transparent pixels','preview_factor_nearest':s}
out['tests_executed']+=['PNG integrity, seven atlases, 132 exact RGBA crops, binary alpha, dimensions, bounds, anchors, occupancy, no clipping D/E/F/G, master equality, nearest previews']
# Floor tile repeat: all 16 individual edges equal at opposite outer boundary.
floor_repeat=Image.new('RGBA',(384,384))
for i in range(16):
 a=ar(ims[('A',i)])
 check(np.array_equal(a[0],a[-1]) and np.array_equal(a[:,0],a[:,-1]),f'A-{i:02} seamless edges')
 for x in range(3):
  for y in range(3):floor_repeat.paste(ims[('A',i)],((i%4*3+x)*32,(i//4*3+y)*32))
check(np.array_equal(ar(floor_repeat),ar(read('previews/assembly_tests/floor_repeat_16_native.png'))),'floor visual repeat actual tiles')
out['floor_repeat']={'tiles':16,'opposite_edge_pairs':32,'repeated_3x3_preview_exact':True}
# Wall edge signatures & all compatible pairwise matches
def edge(a,c):return {'N':a[0,:,:],'S':a[-1,:,:],'W':a[:,0,:],'E':a[:,-1,:]}[c]
opp={'N':'S','E':'W','S':'N','W':'E'};dirs='NESW'
walls=[r for r in rs if r['family']=='B'];bywall={r['id']:r for r in walls}
regular={c:[] for c in dirs};jambs=0
for r in walls:
 a=ar(ims[('B',r['local_index'])]);cons=r['wall_connections'];face=r['door_interface_facing']
 for c in dirs:
  e=edge(a,c);s=e[:,3]>0
  if c in cons:
   check(np.where(s)[0].tolist()==list(range(8,24)),r['id']+' connector '+c)
   regular[c].append((r['id'],e))
  elif c==face:
   check(np.where(s)[0].tolist()==list(range(8,24)),r['id']+' door face')
   jambs+=1
  else:check(not s.any(),r['id']+' unused side '+c)
pairs=0
for c in 'NE':
 for ida,a in regular[c]:
  for idb,b in regular[opp[c]]:
   check(np.array_equal(a,b),f'wall edge {ida} {c} to {idb} {opp[c]}');pairs+=1
check(jambs==4,'four independent jamb interfaces')
# doors: matching orientation/anchors, all unique, closed meets frame, gap exactly 32px
doors=j('metadata/DOOR_STATES_LUM_T13.json')['doors'];check(len(doors)==4,'directions')
door_sheet=Image.new('RGBA',(288,384))
for row,door in enumerate(doors):
 o=door['orientation'];check(o==dirs[row] and door['gap_width_px']==32 and door['gap_cell_rect_xywh_in_sprite']==[0,32,32,32],'door logical gap')
 a,b=[bywall[x] for x in door['jamb_ids']];check(a['door_interface_facing']==('E' if o in 'NS' else 'S') and b['door_interface_facing']==('W' if o in 'NS' else 'N'),'jamb assignment')
 # both jamb faces end in own tile, so the empty cells between those faces are exactly 32 px
 left=ar(ims[('B',a['local_index'])]);right=ar(ims[('B',b['local_index'])])
 if o in 'NS':
  check(left[16,31,3] and right[16,0,3],'horizontal trim at wall cell edge')
 else:check(left[31,16,3] and right[0,16,3],'vertical trim at wall cell edge')
 for st,name in enumerate(('fechada','parcialmente_aberta','aberta')):
  r=ids[door['states'][name]];check(r['local_index']==st*4+row and r['orientation']==o and r['visual_state']==name and r['anchor_px']==[16,48],'door state alignment')
  im=ims[('C',r['local_index'])];aa=ar(im)
  if st==0:
   if o in 'NS':check(np.all(aa[40:56,0,3]==255) and np.all(aa[40:56,-1,3]==255),r['id']+' spans 32px closed')
   else:check(np.all(aa[32,8:24,3]==255) and np.all(aa[63,8:24,3]==255),r['id']+' spans 32px closed')
  if st==2:
   aa=aa[:,:,3];check(np.sum(aa[:,8:24]>0)<np.sum(ar(ims[('C',row)])[:,8:24,3]>0) if o in 'NS' else np.sum(aa[40:56,:]>0)<np.sum(ar(ims[('C',row)])[40:56,:,3]>0),'open graphic clears central area')
  tile=Image.new('RGBA',(96,96))
  for gx in range(3):
   for gy in range(3):tile.paste(ims[('A',4)],(gx*32,gy*32))
  if o in 'NS':
   tile.alpha_composite(ims[('B',a['local_index'])],(0,32));tile.alpha_composite(ims[('B',b['local_index'])],(64,32))
  else:
   tile.alpha_composite(ims[('B',a['local_index'])],(32,0));tile.alpha_composite(ims[('B',b['local_index'])],(32,64))
  tile.alpha_composite(im,(32,0));door_sheet.paste(tile,(st*96,row*96))
check(len(set(ar(ims[('C',i)]).tobytes() for i in range(12)))==12,'12 explicit unique door sprites')
check(np.array_equal(ar(door_sheet),ar(read('previews/assembly_tests/door_jambs_4x3_native.png'))),'door test actual montage')
out['wall_compatibility']={'tiles':32,'connected_edge_pairwise_checks':pairs,'door_interfaces':4,'door_gap_width_px':32,'door_states':12,'door_test_exact':True}
# validate every demo/test wall graph against modular metadata, not merely filenames
trace=j('validation/DEMO_COMPOSITION_SOURCES.json');graphs=[];delta={'N':(0,-1),'E':(1,0),'S':(0,1),'W':(-1,0)}
for sc in trace['demos']+[trace['wall_test']]:
 nodes={tuple(x['grid']):ids[x['id']] for x in sc['walls_and_doors'] if ids[x['id']]['family']=='B'}
 slots={tuple(x['grid']):ids[x['id']] for x in sc['walls_and_doors'] if ids[x['id']]['family']=='C'}
 for (x,y),r in nodes.items():
  c=''.join(k for k,(dx,dy) in delta.items() if (x+dx,y+dy) in nodes);check(set(c)==set(r['wall_connections']),sc['name']+' graph '+str((x,y)))
 for (x,y),r in slots.items():
  if r['orientation'] in 'NS':a,b=nodes[(x-1,y)],nodes[(x+1,y)];check(a['door_interface_facing']=='E' and b['door_interface_facing']=='W',sc['name']+' horizontal jamb')
  else:a,b=nodes[(x,y-1)],nodes[(x,y+1)];check(a['door_interface_facing']=='S' and b['door_interface_facing']=='N',sc['name']+' vertical jamb')
 for obj in sc['sprites']:
  r=ids[obj['id']];x,y=obj['position'];bb=r['visual_bbox_xyxy_exclusive'];check(x+bb[0]>=0 and y+bb[1]>=0 and x+bb[2]<=sc['size_px'][0] and y+bb[3]<=sc['size_px'][1],sc['name']+' object extent')
 graphs.append({'scene':sc['name'],'wall_tiles':len(nodes),'door_slots':len(slots),'sprites':len(sc['sprites']),'graph_passed':True})
out['composition_graphs']=graphs
# Verify exact nearest enlargement of ALL assembly/demonstration raw previews.
prevchecks=0
for path in (P/'previews').rglob('*_native.png'):
 target=path.with_name(path.name.replace('_native.png','_preview.png'))
 if not target.exists():continue
 a=Image.open(path).convert('RGBA');b=Image.open(target).convert('RGBA');f=b.width//a.width
 check(b.size==(a.width*f,a.height*f) and np.array_equal(ar(b),ar(a.resize(b.size,Image.Resampling.NEAREST))),str(target));prevchecks+=1
# independent mask checks: positions, RGB and source alpha, blank non-emissive atlas cells
masks=j('metadata/EMISSIVE_MASKS_LUM_T13.json')['masks'];lights=j('metadata/LIGHT_EMITTERS_LUM_T13.json')['emitters'];check(len(masks)==len(lights)==15,'masks count')
maskids={m['id']:m for m in masks};check(len(maskids)==15,'duplicate masks')
for f in 'FG':
 sheet=Image.open(P/'emissive'/f'lumen_interior_{f.lower()}_emissive.png');check(sheet.mode=='RGBA' and sheet.size==Image.open(P/'atlas'/expected[f][-1]).size,'mask atlas dims')
 for i in range(expected[f][0]):
  r=ids[f'LUM-T13-{f}-{i:02}'];x,y,w,h=r['rect_xywh'];cut=ar(sheet.crop((x,y,x+w,y+h)));sel=cut[:,:,3]>0
  if r['id'] in maskids:
   m=maskids[r['id']];im=Image.open(P/m['overlay']);a=ar(im);b=ar(ims[(f,i)])
   check(im.mode=='RGBA' and im.size==(32,32) and np.array_equal(a,cut) and sel.any(),r['id']+' mask crop')
   check(np.array_equal(a[sel],b[sel]) and np.all(a[~sel]==0),r['id']+' exact pixel subset')
   check(m['visible_pixel_count']==int(sel.sum()) and m['mask_rect_xywh']==r['rect_xywh'] and m['source']==r['file'] and r['emissive']==m['overlay'],r['id']+' mask metadata')
  else:check(not sel.any() and r['emissive'] is None,r['id']+' non-emissive blank slot')
for f,i,jj in [('F',13,14),('G',11,12)]:
 off=ar(ims[(f,i)]);on=ar(ims[(f,jj)]);mask=ar(read(maskids[f'LUM-T13-{f}-{jj:02}']['overlay']))
 check(np.array_equal(np.any(off!=on,axis=2),mask[:,:,3]>0),f+' exact state delta at '+str(jj))
for l in lights:
 check(l['sprite'] in maskids and l['mask']==maskids[l['sprite']]['overlay'] and l['suggested_radius_world_px']>0 and 0<=l['suggested_intensity']<=1,'light references')
out['emissive']={'individual_exact':15,'F':2,'G':13,'full_state_delta_pairs':2,'mask_atlases':2}
# JSON links, no global assignments/collisions, depth suggestions complete
depth=j('metadata/DEPTH_ANCHORS_LUM_T13.json')['anchors'];hints=j('metadata/COLLISION_HINTS_LUM_T13.json')['hints']
check({d['id'] for d in depth}==set(ids) and {v['id'] for v in hints}==set(ids),'all anchor/hint IDs')
for d in depth:check(d['anchor_px']==ids[d['id']]['anchor_px'] and d['visual_bbox_xyxy_exclusive']==ids[d['id']]['visual_bbox_xyxy_exclusive'],d['id']+' depth')
for path in P.rglob('*.json'):json.loads(path.read_text(encoding='utf-8'))
check(not any((P/'approved').iterdir()),'approved empty')
out['tests_executed']+=['16 floors opposite-edge exact and 3x3 reconstruction','32 walls cardinal edge compatibility and 4 door interfaces','12 unique doors matched to 4×3 alignment test; closed width 32 and open clears central section','6 wall graphs (5 demos + network), all object extents and door adjacency','15 exact source masks and 2 exact state-delta pairs; blank non-emissive cells','JSON parsing, 132 anchor/hint records, empty approved directory']
out['nearest_scene_test_previews']=prevchecks
# Independent palette sample from original reference ZIPs & T12 runtime
if args.references and args.t12:
 provenance=j('validation/REFERENCE_PROVENANCE.json');sample=set();count=0
 for name,digest in provenance['reference_zip_sha256'].items():
  p=args.t12 if 'T12' in name else args.references/name
  check(p.name==name and sha(p)==digest,name+' reference SHA256')
  count+=1
  with zipfile.ZipFile(p) as z:
   for n in z.namelist():
    if not n.endswith('.png'):continue
    if 'T12' in name:
     if '/atlas/' not in n:continue
    elif any(x in Path(n).parts for x in ('previews','preview','originals','validation')) or any(x in Path(n).name for x in ('preview','test','demo','indices')):continue
    a=ar(Image.open(io.BytesIO(z.read(n))).convert('RGBA'));sample.update(map(tuple,a[a[:,:,3]>0,:3].tolist()))
 check(colors<=sample,'palette exact')
 out['palette']={'prior_visible_rgb_count':len(sample),'T13_visible_rgb_count':len(colors),'all_colors_in_prior_palette':True,'reference_archives_sha256_verified':count}
 out['tests_executed'].append('Reference ZIP SHA-256 and exact historical visible RGB compatibility')
else:out['warnings'].append('Reference palettes not rerun; call --references and --t12 to reproduce.')
out['warnings']+=['Floors are intentionally opaque; transparent conventional sprites use binary alpha. Distinct material boundaries are intentional, not guaranteed to blend. Repeated damaged tile repeats the same crack.','Door states are graphics only; actual passability depends on game state and collision logic. Jamb ends at own cell edge.','Box E-11 front/back depth split recommendation, not engine implementation. Ceiling fixtures hidden visually in roof cutaway; emitter still evaluated.','Offline lighting is a demonstration using metadata and analytical falloff; no Tiled/Canvas test performed.']
if args.sha:
 lines=(P/'SHA256SUMS.txt').read_text().splitlines();seen=set()
 for line in lines:
  digest,rel=line.split('  ',1);check(rel not in seen and sha(P/rel)==digest,rel);seen.add(rel)
 check(seen=={f.relative_to(P).as_posix() for f in P.rglob('*') if f.is_file() and f.name!='SHA256SUMS.txt'},'SHA coverage')
 print('SHA-256:',len(seen),'files verified')
if args.write_results:(P/'validation/validacao.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'status':'passed','resources':len(rs),'masks':len(masks),'wall_pairs':pairs,'graphs':len(graphs),'pngs':len(pngs),'palette':out.get('palette')},ensure_ascii=False))
