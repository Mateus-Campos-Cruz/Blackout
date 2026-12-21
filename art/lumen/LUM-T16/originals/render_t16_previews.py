from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from bisect import bisect_right
import json, math, numpy as np, hashlib, random
import build_t16 as B
P=Path('LUM-T16');R=Path('t16_refs');D=P/'previews'
BG='#211d2c';CARD='#2b2638';LINE='#41394e';WHITE='#e8ddd8';MUTED='#b8aebb';TEAL='#7ec6c9'
fontfile='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';boldfile='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def ft(n,b=False):return ImageFont.truetype(boldfile if b else fontfile,n)
def txt(draw,xy,t,n=18,col=WHITE,b=False):draw.text(xy,t,fill=col,font=ft(n,b))
def head(draw,title,subtitle, w):
 txt(draw,(24,18),'BLACKOUT   /   LUM-T16',18,TEAL,True)
 txt(draw,(24,45),title,30,WHITE,True)
 txt(draw,(24,83),subtitle,17,MUTED)
 draw.line((24,112,w-24,112),fill=LINE,width=1)
def getnpc(i,di='south',an='idle',f=0):
 a=list(B.C.values())[i-1];pa=P/'frames'/a['id']/f'npc-{i:02}_{di}_{an}_{f:02}.png';return Image.open(pa).convert('RGBA')
def enlarge(i,k):return i.resize((i.width*k,i.height*k),Image.Resampling.NEAREST)
def cardbg(im,x,y,w,h):ImageDraw.Draw(im).rectangle((x,y,x+w-1,y+h-1),fill=CARD,outline=LINE)
labels=['Maia','Morador adulto','Moradora adulta','Pessoa idosa','Comerciante','Técnico de eletrônica','Trabalhador industrial','Integrante da comunidade']
short=['Maia','Morador A','Moradora B','Pessoa idosa','Comerciante','Técnico','Trabalhador','Comunidade']
# 8 characters side-by-side native 2x sprites and clearly marked IDs; no text in runtime images.
w=1440;h=354
board=Image.new('RGBA',(w,h),BG);d=ImageDraw.Draw(board);head(d,'Cidadãos de Lúmen','Oito moradores  •  64 × 80 px por célula  •  frente / sul  •  2× nearest neighbor',w)
cw=171
for i,a in enumerate(B.C.values(),1):
 x=24+(i-1)*cw
 cardbg(board,x,128,cw-8,200);d=ImageDraw.Draw(board);txt(d,(x+9,138),a['id'],13,TEAL,True)
 im=enlarge(getnpc(i),2);board.alpha_composite(im,(x+(cw-8-128)//2,146))
 d.line((x+10,146+73*2,x+cw-18,146+73*2),fill='#696177',width=1)
 txt(d,(x+8,307),short[i-1],15,WHITE,True)
B.save(board,D/'PRANCHA_NPCS_LUM_T16.png')
# Portraits at 2x, 4 x 2 high-quality accessible plate.
w=1000;h=620
board=Image.new('RGBA',(w,h),BG);d=ImageDraw.Draw(board);head(d,'Retratos de diálogo','Oito bustos pixel art  •  96 × 96 px nativos  •  sem moldura na textura',w)
for i,a in enumerate(B.C.values(),1):
 x=24+((i-1)%4)*241;y=125+((i-1)//4)*238
 cardbg(board,x,y,227,221);d=ImageDraw.Draw(board);p=Image.open(P/'portraits'/f'lumen_npc_{i:02}_{a["slug"]}_portrait.png').convert('RGBA');board.alpha_composite(enlarge(p,2),(x+17,y+4))
 txt(d,(x+12,y+197),f'{a["id"]}  ·  {short[i-1]}',15,WHITE,True)
B.save(board,D/'PRANCHA_RETRATOS_LUM_T16.png')
# Scale reference actual Matteo down idle, explicitly aligned by observed last visible row.
w=1520;h=350
board=Image.new('RGBA',(w,h),BG);d=ImageDraw.Draw(board);head(d,'Comparação de escala com Matteo','Render a 2× nearest  •  base visível alinhada  •  sem redesenho do protagonista',w)
mat=Image.open(R/'mateus_down_idle.png').convert('RGBA');b=mat.getbbox();ref_anchor=(32,b[3])
cellw=163
for i in range(9):
 x=24+i*cellw;cardbg(board,x,128,155,200);d=ImageDraw.Draw(board);im=mat if i==0 else getnpc(i)
 ay=ref_anchor[1] if i==0 else 73;yy=290-ay*2
 board.alpha_composite(enlarge(im,2),(x+13,yy));d.line((x+9,290,x+146,290),fill='#76677d',width=1)
 txt(d,(x+9,137),'REF. EXISTENTE' if i==0 else f'NPC-{i:02}',12,TEAL,True);txt(d,(x+9,307),'Matteo' if i==0 else short[i-1],13,WHITE,True)
B.save(board,D/'COMPARACAO_ESCALA_MATTEO_LUM_T16.png')
# All four orientations, rows; animated boards for each animation. The only changes are the sprites.
# APNG preserves pixel-perfect colors. GIF provided for broad compatibility; palette generated jointly.
def animated(an,start,n,times):
 w=1144;h=842;ims=[]
 for f in range(n):
  b=Image.new('RGBA',(w,h),BG);d=ImageDraw.Draw(b)
  titles={'idle':'Idle — repouso','walk':'Walk — caminhada','talk':'Talk — conversação'}
  head(d,titles[an],f'Quadro {f+1} de {n}  •  {times[f]} ms sugeridos  •  direção explícita  •  2× nearest',w)
  for col in range(8):
   x=93+col*129;txt(d,(x+4,121),f'{col+1:02}  {short[col]}',13,WHITE,True)
  for row,di in enumerate(B.DIRECTIONS):
   y=145+row*170;txt(d,(16,y+63),['SUL','OESTE','LESTE','NORTE'][row],16,TEAL,True)
   for i in range(8):
    x=93+i*129;cardbg(b,x,y,124,164);d=ImageDraw.Draw(b)
    im=enlarge(getnpc(i+1,di,an,f),2);b.alpha_composite(im,(x-2,y+1));d.line((x+5,y+147,x+118,y+147),fill='#51495f',width=1)
  ims.append(b)
 B.save(ims[0],D/f'PRANCHA_{an.upper()}_LUM_T16.png')
 ims[0].save(D/f'LUM_T16_{an.upper()}_ANIMADO.png',format='PNG',save_all=True,append_images=ims[1:],duration=times,loop=0,disposal=0,blend=0)
 # GIF only preview, adaptive common palette; no modification of runtime pixels.
 rgb=[im.convert('RGB') for im in ims];strip=Image.new('RGB',(w,h*n))
 for k,im in enumerate(rgb):strip.paste(im,(0,k*h))
 pal=strip.quantize(colors=256,method=Image.Quantize.MEDIANCUT)
 gif=[im.quantize(palette=pal,dither=Image.Dither.NONE) for im in rgb]
 gif[0].save(D/f'LUM_T16_{an.upper()}_ANIMADO.gif',save_all=True,append_images=gif[1:],duration=times,loop=0,disposal=2,optimize=False)
for an,(st,n,times,_) in B.ANIMS.items():animated(an,st,n,times)
# Per-character annotated 2x full sheets, labels outside textures.
for i,a in enumerate(B.C.values(),1):
 filename=f'lumen_npc_{i:02}_{a["slug"]}.png';s=Image.open(P/'spritesheets'/filename).convert('RGBA');b=Image.new('RGBA',(1150,795),BG);d=ImageDraw.Draw(b);head(d,f'{a["id"]} · {a["label"]}','Idle 0–1   /   Walk 2–5   /   Talk 6–7   •   2× nearest',1150)
 for col in range(8):
  x=104+col*128;txt(d,(x+8,118),['Idle 0','Idle 1','Walk 0','Walk 1','Walk 2','Walk 3','Talk 0','Talk 1'][col],14,TEAL,True)
 for y,lab in zip(range(4),['Sul','Oeste','Leste','Norte']):
  txt(d,(24,141+y*160+65),lab,15,WHITE,True)
 b.alpha_composite(enlarge(s,2),(104,141))
 for col in range(9):d.line((104+col*128,141,104+col*128,781),fill=LINE)
 for row in range(5):d.line((104,141+row*160,1128,141+row*160),fill=LINE)
 B.save(b,D/f'{a["id"]}_SPRITESHEET_PREVIEW.png')
# Read-only actual map layer composition. Not a game render: no lighting, UI, gameplay, scripted patches.
m=json.loads((R/'lumen_artistic.tmj').read_text());ts=json.loads((R/'tilesets.json').read_text());tile_files=json.loads((R/'tiles_manifest.json').read_text());git_by_file={x['file']:x for x in tile_files}
refs={};starts=[]
for t in ts:
 if t['firstgid']==15:continue
 im=Image.open(R/'tiles'/t['data']['image']).convert('RGBA');refs[t['firstgid']]=(im,t);starts.append(t['firstgid'])
starts.sort()
used=set();GID_H=0x80000000;GID_V=0x40000000;GID_D=0x20000000
def gettile(raw):
 gid=raw & 0x0FFFFFFF
 if gid==0:return None,None
 at=starts[bisect_right(starts,gid)-1];img,t=refs[at];data=t['data'];q=gid-at;assert q<data['tilecount'],(gid,at)
 tw,th,cols=data['tilewidth'],data['tileheight'],data['columns'];mar=data.get('margin',0);sp=data.get('spacing',0)
 x=mar+(q%cols)*(tw+sp);y=mar+(q//cols)*(th+sp);crop=img.crop((x,y,x+tw,y+th));used.add(data['image'])
 if raw&GID_D:crop=crop.transpose(Image.Transpose.TRANSPOSE)
 if raw&GID_H:crop=crop.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 if raw&GID_V:crop=crop.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
 return crop,(tw,th)
world=Image.new('RGBA',(m['width']*32,m['height']*32),(24,23,37,255))
layers={l['name']:l for l in m['layers']}
# Source map data read without changing any bytes of the repository; exact tile positions.
for nam in ('terrain','structures','details'):
 l=layers[nam]
 for ix,raw in enumerate(l['data']):
  if not raw:continue
  tile,_=gettile(raw);x=ix%m['width']*32;y=ix//m['width']*32
  if tile.size!=(32,32):tile=tile.resize((32,32),Image.Resampling.NEAREST)
  world.alpha_composite(tile,(x,y))
# Add static tile objects with native GID (Tiled bottom-left anchoring for orthogonal tiles).
entities=layers['Entities']['objects']
for o in sorted(entities,key=lambda k:k['y']):
 if 'gid' not in o or not o.get('visible',True):continue
 tile,_=gettile(o['gid'])
 if not tile:continue
 w,h=int(o['width']),int(o['height'])
 if tile.size!=(w,h):tile=tile.resize((w,h),Image.Resampling.NEAREST)
 world.alpha_composite(tile,(int(o['x']-w/2),int(o['y']-h)))
# actual map snapshot without gameplay. Foreground will be added after NPC overlays.
crop=(128,128,1088,640)
static_base=world.crop(crop);B.save(static_base,D/'RUA9_BASE_REAL_SEM_NPCS.png')
# Suggested placements only; Maia at the position registered in source map.
proposed=[(1,592,432,'east','talk',1),(2,646,434,'west','talk',1),(3,430,383,'south','walk',0),(4,320,454,'east','idle',0),(7,895,456,'west','walk',1),(8,790,413,'west','idle',0)]
# collision cells available from map: verify floor cells and if blocked, choose nearest clear not too close.
col=layers['Collision']['data']
def free(x,y):return col[int(y//32)*m['width']+int(x//32)]==0
print('Proposed Rua9',[(i,x,y,free(x,y)) for i,x,y,_,_,_ in proposed])
def putnpc(im,i,x,y,di,an,f,light=1.0,shadow=True):
 spr=getnpc(i,di,an,f)
 if light!=1:
  arr=np.asarray(spr).copy();arr[:,:,:3]=(arr[:,:,:3].astype(float)*light).clip(0,255).astype('uint8');spr=Image.fromarray(arr)
 if shadow:
  # tiny local ambient contact only in demonstration; no baked shadow in sprites.
  sh=Image.new('RGBA',im.size);dd=ImageDraw.Draw(sh);dd.ellipse((x-9,y-2,x+9,y+3),fill=(12,12,24,100));im.alpha_composite(sh)
 im.alpha_composite(spr,(int(x)-32,int(y)-73))
for i,x,y,di,an,f in sorted(proposed,key=lambda z:z[2]):putnpc(world,i,x,y,di,an,f)
for ix,raw in enumerate(layers['foreground']['data']):
 if not raw:continue
 tile,_=gettile(raw);x=ix%m['width']*32;y=ix//m['width']*32
 if tile.size!=(32,32):tile=tile.resize((32,32),Image.Resampling.NEAREST)
 world.alpha_composite(tile,(x,y))
street=world.crop(crop);B.save(street,D/'DEMONSTRACAO_RUA9_LUM_T16.png')
# Interiors using actual preceding LUM-T14 native composed scenes. Concept proposal; no map altered.
interior_refs=[Path('LUM-T14/previews/demonstrations/03_mercado_native.png'),Path('LUM-T14/previews/demonstrations/04_eletronicos_native.png')]
placements=[[(5,61,219,'east','talk',1),(3,134,218,'west','talk',0),(4,238,226,'north','idle',0)],[(6,377,211,'west','talk',1),(2,321,221,'east','talk',1),(8,215,246,'north','idle',0)]]
ins=[]
for p,placements2 in zip(interior_refs,placements):
 im=Image.open(p).convert('RGBA')
 for i,x,y,di,an,f in sorted(placements2,key=lambda z:z[2]):putnpc(im,i,x,y,di,an,f,.87)
 ins.append(im)
 B.save(im,D/('DEMONSTRACAO_MERCADO_LUM_T16.png' if len(ins)==1 else 'DEMONSTRACAO_ELETRONICOS_LUM_T16.png'))
w=1024;h=486
board=Image.new('RGBA',(w,h),BG);d=ImageDraw.Draw(board);head(d,'Comerciantes em interiores','Montagens estáticas sobre composições reais do pacote LUM-T14; disposição não canônica.',w)
for i,im in enumerate(ins):
 x=24+i*496;txt(d,(x,120),['Mercado','Loja de eletrônicos'][i],17,TEAL,True);board.alpha_composite(im,(x,145))
B.save(board,D/'DEMONSTRACAO_INTERIORES_LUM_T16.png')
# Unified scene plate at 1x native with original source provenance.
w=1024;h=1188
board=Image.new('RGBA',(w,h),BG);d=ImageDraw.Draw(board);head(d,'Moradores da Rua 9','Prévia estática com camadas reais de lumen_artistic.tmj; não é captura do motor.',w);board.alpha_composite(street,(32,128))
txt(d,(24,674),'Comerciantes em interiores',28,WHITE,True);txt(d,(26,708),'Mercado e eletrônicos: cenas artísticas do T14, com os novos NPCs.',17,MUTED)
for i,im in enumerate(ins):
 x=24+i*496;txt(d,(x,756),['Mercado','Loja de eletrônicos'][i],17,TEAL,True);board.alpha_composite(im,(x,780))
txt(d,(24,1134),'MOCKUP ESTÁTICO  •  sem alteração de mapa, colisão, comportamento, IA ou rotinas',15,TEAL,True)
B.save(board,D/'PRANCHA_DEMONSTRACOES_LUM_T16.png')
# source and placement manifest; references not redistributed as runtime.
scene_info={'version':'1.0','reference_repository':'Mateus-Campos-Cruz/Blackout main tree b5838a4424c292802258d497f575f8f842d2de67','source_map':{'path':'assets/world/lumen_artistic.tmj','git_blob_sha1':'05f286fd5b34e1ffff06beea8110e579bf44baec','grid_px':32,'crop_xyxy_exclusive':list(crop),'layers': ['terrain','structures','details','foreground','Entities: only static GID tile objects'],'renderer':'static PIL reproduction from tile data with actual PNGs; no game code, dynamic entities, custom scripted patches or lighting, not definitive export'},'source_tiles':[git_by_file[p] for p in sorted(used)],'npc_placements':[{'id':f'NPC-{i:02}','world_anchor_px':[x,y],'direction':di,'animation_pose':an,'frame':f,'source_collision_cell_free':free(x,y)} for i,x,y,di,an,f in proposed],'interiors':[{'source':str(p),'sha256':B.sha(p),'placements':[{'id':f'NPC-{i:02}','foot_anchor_px':[x,y],'direction':di,'animation_pose':an,'frame':f} for i,x,y,di,an,f in pos]} for p,pos in zip(interior_refs,placements)],'note':'Composições de prévia; nenhum NPC foi colocado no mapa real. O código, o cânone e o mapa original foram preservados.'}
B.write_json(D/'ORIGEM_CENAS_LUM_T16.json',scene_info)
print('PREVIEWS',len(list(D.iterdir())))
