from pathlib import Path
from PIL import Image,ImageChops
import json,hashlib,zipfile, numpy as np
from collections import defaultdict,Counter
import sys
P=Path('LUM-T16');M=P/'metadata';V=P/'validation';R=Path('t16_refs')
def js(p):return json.loads(p.read_text(encoding='utf-8'))
def sa(p):return np.asarray(Image.open(p).convert('RGBA'))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def blob(p):
 raw=p.read_bytes();return hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
def eq(a,b):return np.array_equal(a,b)
reg=js(M/'NPC_REGISTRY_LUM_T16.json')['characters'];ar=js(M/'ANIMATIONS_LUM_T16.json')['animation_records'];dr=js(M/'DEPTH_ANCHORS_LUM_T16.json')['entries'];pr=js(M/'PORTRAIT_REGISTRY_LUM_T16.json')['portraits'];cr=js(M/'COLLISION_HINTS_LUM_T16.json')['entries'];palette=js(P/'originals/ART_DIRECTION_LUM_T16.json')['characters']
dirs=['south','west','east','north'];anims={'idle':(0,2,[650,650]),'walk':(2,4,[135]*4),'talk':(6,2,[360,440])}
assert len(reg)==len(dr)==len(pr)==len(cr)==8 and len(ar)==96
idset={f'NPC-{k:02}' for k in range(1,9)}
assert {r['id'] for r in reg}=={r['id'] for r in dr}=={r['id'] for r in pr}=={r['id'] for r in cr}==idset
assert len({(a['id'],a['direction'],a['animation']) for a in ar})==96
assert len(list((P/'spritesheets').glob('*.png')))==8 and len(list((P/'frames').rglob('*.png')))==256 and len(list((P/'portraits').glob('*.png')))==8
assert not list((P/'approved').iterdir())
runtime=0;crop_ok=0;anchor_ok=0;orientations=0;mirror_checks=0;seqs=0;allframes={};measure={};transition_stats=defaultdict(list);identity=[];all_colors=set();reference=[]
for k,r in enumerate(reg,1):
 a=palette[k-1];p=P/r['spritesheet'];img=Image.open(p);assert img.mode=='RGBA' and img.size==(512,320) and r['sheet_px']==[512,320] and r['cell_px']==[64,80] and r['grid_cols_rows']==[8,4] and r['margin_px']==r['spacing_px']==0
 assert len(r['frames'])==32
 assert r['anchor_px']==[32,73] and r['scale_world_px_per_source_px']==1
 bbs=[];frame_colors=set();p_seen=set()
 for record in r['frames']:
  li=record['local_index'];row=li//8;col=li%8;assert 0<=li<32 and li not in p_seen;p_seen.add(li)
  x,y,w,h=record['rect_xywh'];assert (x,y,w,h)==(col*64,row*80,64,80) and record['direction']==dirs[row]
  pth=P/record['file'];im=Image.open(pth);assert im.mode=='RGBA' and im.size==(64,80)
  exact=img.crop((x,y,x+w,y+h));assert eq(np.asarray(im),np.asarray(exact)),(r['id'],li);crop_ok+=1
  bbox=im.getbbox();assert bbox is not None and list(bbox)==record['visual_bbox_xyxy_exclusive'] and bbox[3]==73 and min(bbox[:2])>=0 and bbox[2]<=64
  array=np.asarray(im);alpha=array[:,:,3];assert set(np.unique(alpha))=={0,255}
  assert alpha[72,:].sum()>0 and not alpha[73:,:].any()
  # Verify a ground contact pixel is near the declared anchor, not off in a hand or accessory.
  assert np.any(alpha[72,20:45]>0),(r['id'],li)
  assert record['foot_anchor_px']==[32,73] and record['ground_contact_in_last_opaque_row']==72
  anchor_ok+=1;bbs.append(bbox);allframes[(r['id'],record['direction'],record['animation'],record['frame'])]=array
  fc={tuple(p[:3]) for p in array.reshape(-1,4) if p[3]>0};frame_colors|=fc;all_colors|=fc
  runtime+=1
 runtime+=1
 assert len(p_seen)==32
 for di in dirs:
  for an,(start,count,times) in anims.items():
   anim=next(x for x in ar if x['id']==r['id'] and x['direction']==di and x['animation']==an)
   assert anim['spritesheet']==r['spritesheet'] and anim['anchor_px']==[32,73] and [q['duration_ms'] for q in anim['frames']]==times and anim['duration_ms_sum']==sum(times)
   assert len(anim['frames'])==count and 'loop' in anim['repeat']
   images=[]
   for i,q in enumerate(anim['frames']):
    idx=dirs.index(di)*8+start+i;rr=r['frames'][idx]
    assert q['local_index']==idx and q['file']==rr['file'] and q['rect_xywh']==rr['rect_xywh'] and q['frame']==i
    images.append(allframes[(r['id'],di,an,i)])
   assert len({v.tobytes() for v in images})==len(images), (r['id'],di,an)
   # Check the loop closure as well; masks should substantially overlap and not teleport.
   for im1,im2 in zip(images,images[1:]+images[:1]):
    m1=im1[:,:,3]>0;m2=im2[:,:,3]>0;inter=(m1&m2).sum();union=(m1|m2).sum();iou=float(inter/union);transition_stats[an].append(iou)
    assert iou>=.80,(r['id'],di,an,iou)
   seqs+=1
  orientations+=1
 for an,(st,n,_) in anims.items():
  for i in range(n):
   left=allframes[(r['id'],'west',an,i)];right=allframes[(r['id'],'east',an,i)]
   assert not eq(left[:,::-1],right),(r['id'],an,i);mirror_checks+=1
 # Each orientation idle frame differs, north must not reuse south.
 assert len({allframes[(r['id'],d,'idle',0)].tobytes() for d in dirs})==4
 dep=next(q for q in dr if q['id']==r['id']);col=next(q for q in cr if q['id']==r['id'])
 assert dep['foot_anchor_px']==[32,73]==col['anchor_px'] and dep['physical_hint_xywh']==col['suggested_local_rect_xywh']
 assert col['final_collision_defined'] is False
 x,y,w,h=col['suggested_local_rect_xywh'];assert x>=0 and y>=0 and x+w<=64 and y+h<=80 and x<=32<=x+w and y<=73<=y+h
 box=[min(b[0] for b in bbs),min(b[1] for b in bbs),max(b[2] for b in bbs),max(b[3] for b in bbs)]
 assert box==r['visual_union_bbox_xyxy_exclusive']==dep['visual_union_bbox_xyxy_exclusive']
 heights=[b[3]-b[1] for b in bbs];widths=[b[2]-b[0] for b in bbs]
 assert dep['visible_height_range_px']==[min(heights),max(heights)] and dep['visible_width_range_px']==[min(widths),max(widths)]
 rp=next(q for q in pr if q['id']==r['id']);po=Image.open(P/rp['portrait']);assert po.mode=='RGBA' and po.size==(96,96) and rp['source_sprite']==r['spritesheet']
 pa=np.asarray(po);assert set(np.unique(pa[:,:,3]))=={0,255} and list(po.getbbox())==rp['bbox_xyxy_exclusive']
 # Chromatic identity: at least 2 exact common palette colors per skin, clothing, hair/helmet.
 pcolors={tuple(p[:3]) for p in pa.reshape(-1,4) if p[3]>0}
 common=pcolors&frame_colors
 category_overlap={}
 for tag in ['skin','cloth','accent' if a['hair']=='helmet' else 'hairc']:
  colors={tuple(bytes.fromhex(v.lstrip('#'))) for v in a[tag]};overlap=common&colors
  assert len(overlap)>=2,(r['id'],tag,overlap)
  category_overlap[tag]=len(overlap)
 identity.append({'id':r['id'],'shared_palette_rgb':len(common),'reference_ramps_exact_shared':category_overlap,'limits':'cromática e visual; não é avaliação estética automática'})
 measure[r['id']]={'width_range_px':[min(widths),max(widths)],'height_range_px':[min(heights),max(heights)],'bbox_union_xyxy_exclusive':box,'anchor_px':[32,73]}
 all_colors|=pcolors;runtime+=1
assert crop_ok==anchor_ok==256 and runtime==272 and mirror_checks==64 and seqs==96 and orientations==32
# Check all PNG files including animated PNG decoding and preview GIF decoding.
pngs=list(P.rglob('*.png'));gifs=list(P.rglob('*.gif'));pngframes=0
for pth in pngs:
 with Image.open(pth) as im:
  assert im.format=='PNG' and im.mode=='RGBA';im.verify()
 with Image.open(pth) as im:
  for f in range(im.n_frames):im.seek(f);im.load();pngframes+=1
for pth in gifs:
 with Image.open(pth) as im:
  assert im.format=='GIF';assert im.n_frames in (2,4)
  for i in range(im.n_frames):im.seek(i);im.load()
# Animated APNG exact pixel tests: all 256 original sprites at 2x, not scaled with interpolation.
animated_checks=0
for an,(st,n,times) in anims.items():
 pth=P/'previews'/f'LUM_T16_{an.upper()}_ANIMADO.png'
 with Image.open(pth) as im:
  assert im.n_frames==n and im.size==(1144,842) and im.info['loop']==0
  for f in range(n):
   im.seek(f);assert int(im.info['duration'])==times[f];board=np.asarray(im.convert('RGBA'))
   for row,di in enumerate(dirs):
    for i in range(8):
     arr=allframes[(f'NPC-{i+1:02}',di,an,f)]
     big=arr.repeat(2,axis=0).repeat(2,axis=1);mask=big[:,:,3]>0
     x=93+i*129-2;y=145+row*170+1
     assert eq(board[y:y+160,x:x+128,:][mask],big[mask]),(an,f,di,i)
     animated_checks+=1
assert animated_checks==256
# Reference integrity: exact Git blob verification, no redrawing.
ref=js(P/'originals/REFERENCIAS_LUM_T16.json')
for obj in ref['matteo_sources']+[ref['maia_render_source'],ref['maia_screenshot'],ref['map_source']]:
 path=R/obj['local_file'];assert blob(path)==obj['git_blob_sha1'];reference.append(obj['path'])
 if obj['path'].endswith('.png') and 'mateus_' in obj['path']:
  im=Image.open(path);assert im.size==(64,80) and list(im.getbbox())==obj['visual_bbox_xyxy_exclusive']
# Source Maia palette confirmed in exact actual code. New sprite uses corresponding original colors.
source=(R/'game_source.js').read_text(encoding='utf8')
for hexcolor in ref['maia_render_source']['verified_available_colors']:
 assert hexcolor in source
 target=bytes.fromhex(hexcolor[1:])
 assert any(np.any(np.all(v[:,:,:3]==tuple(target),axis=2)&(v[:,:,3]>0)) for q,v in allframes.items() if q[0]=='NPC-01')
# scene metadata actual sources; validate known IDs and proposed anchors source collision cell only.
sc=js(P/'previews/ORIGEM_CENAS_LUM_T16.json')
source_map=js(R/'lumen_artistic_source.tmj');assert source_map==js(R/'lumen_artistic.tmj')
assert sc['source_map']['git_blob_sha1']==blob(R/'lumen_artistic_source.tmj')
assert all(q['id'] in idset for q in sc['npc_placements']);g=next(l for l in source_map['layers'] if l['name']=='Collision')['data']
for q in sc['npc_placements']:
 x,y=q['world_anchor_px'];assert q['source_collision_cell_free'] and g[(y//32)*source_map['width']+x//32]==0
for t in sc['source_tiles']:assert blob(R/'tiles'/t['file'])==t['sha'];reference.append(t['path'])
for q in sc['interiors']:
 assert sha(Path(q['source']))==q['sha256'] and all(p['id'] in idset for p in q['placements'])
# previous local package atlases are byte-identical to prior ZIPs, unchanged by this work.
previous=0
for n in ('12','13','14'):
 with zipfile.ZipFile(f'BLACKOUT_LUM-T{n}_v1.0.zip') as z:
  for path in Path(f'LUM-T{n}/atlas').glob('*.png'):
   assert z.read(str(path))==path.read_bytes()
   previous+=1
# All JSON documents syntactically valid and required metadata linked.
jsons=list(P.rglob('*.json'))
for pth in jsons:js(pth)
metrics={'npc_count':8,'spritesheets':8,'frame_crops_exact':crop_ok,'individual_frames':256,'portraits':8,'runtime_pngs':runtime,'all_pngs_including_previews':len(pngs),'decoded_png_frames':pngframes,'gif_previews':len(gifs),'animation_sequences':seqs,'forward_and_loop_transitions':sum(len(v) for v in transition_stats.values()),'alpha_mask_iou_by_state':{k:{'minimum':round(min(v),4),'mean':round(float(np.mean(v)),4),'count':len(v)} for k,v in transition_stats.items()},'explicit_orientation_sets':orientations,'west_east_non_mirror_checks':mirror_checks,'foot_anchor_checks':anchor_ok,'preview_frame_pixel_checks':animated_checks,'base_runtime_rgb_colors':len(all_colors),'measurements':measure,'portrait_identity':identity,'reference_git_blob_checks':len(reference),'previous_atlas_unchanged':previous,'proposed_street_positions_in_free_source_cells':len(sc['npc_placements']),'json_count_before_metrics':len(jsons)}
(V/'VALIDATION_METRICS_LUM_T16.json').write_text(json.dumps(metrics,ensure_ascii=False,indent=2)+'\n')
# Verify result itself.
json.loads((V/'VALIDATION_METRICS_LUM_T16.json').read_text(encoding='utf8'))
print(json.dumps(metrics,ensure_ascii=False,indent=2))
