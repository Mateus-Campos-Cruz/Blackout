from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np, math, random, json, hashlib, zipfile
from collections import Counter
P=Path('LUM-T14');R=Path('ref_unpacked')
for fold in ['originals','atlas','tiles','sprites','complements','emissive','metadata','previews','validation','approved']:
 (P/fold).mkdir(parents=True,exist_ok=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def js(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def save(im,p):im.save(p,'PNG',optimize=True)
def rgba(im):return np.array(im)
def bbox(im):return list(im.getbbox())
def fmt(h):return tuple(bytes.fromhex(h))
# sampled from T01–T12, with exact historical colors used throughout
pal={'ink':(21,21,34),'deep':(40,35,53),'shadow':(54,46,66),'slate':(64,56,76),'grout':(72,65,91),
 'plum':(81,68,93),'violet':(102,83,107),'mauve':(118,96,125),'edge':(132,122,146),'pale':(153,142,162),'cream':(197,187,192),'white':(225,220,226),
 'walnut':(66,57,50),'brown':(81,68,59),'wood':(108,81,65),'wood2':(140,98,75),'oak':(133,105,65),
 'petrol':(41,79,92),'blue':(43,75,107),'night':(35,49,79),'teal':(84,153,163),'cyan':(54,215,218),'ice':(184,239,240),
 'green0':(37,58,53),'green1':(53,72,63),'green2':(67,88,77),'green3':(89,112,90),'olive':(114,135,100),'leaf':(144,155,115),
 'amber':(221,174,68),'gold':(244,211,94),'ochre':(195,147,54),'red':(201,89,102),'wine':(101,51,63),'pink':(239,154,148),
 'lav':(116,107,126),'silver':(169,161,173),'gray':(98,84,105),'bluegray':(35,35,63),'mag':(228,77,155)}
refpal=set()
for path in R.rglob('*.png'):
 if any(x in path.parts for x in ('previews','preview','originals','validation')) or any(x in path.name for x in ('preview','test','demo','indices')):continue
 a=rgba(Image.open(path).convert('RGBA'));refpal.update(map(tuple,a[a[:,:,3]>0,:3].tolist()))
for path in Path('LUM-T12/atlas').glob('*.png'):
 a=rgba(Image.open(path).convert('RGBA'));refpal.update(map(tuple,a[a[:,:,3]>0,:3].tolist()))
assert set(pal.values())<=refpal, set(pal.values())-refpal
def color(c):
 if c is None:return (0,0,0,0)
 if isinstance(c,str):return (*pal[c],255)
 return tuple(c) if len(c)==4 else (*c,255)
def rect(d,b,c):
 if b[2]>=b[0] and b[3]>=b[1]:d.rectangle(tuple(map(int,b)),fill=color(c))
def ln(d,pts,c,w=1):d.line(pts,fill=color(c),width=w)
def poly(d,pts,c):d.polygon(pts,fill=color(c))
def ell(d,b,c):d.ellipse(b,fill=color(c))
def pt(d,x,y,c):d.point((x,y),fill=color(c))
def blank(w=64,h=None):return Image.new('RGBA',(w,h if h else w))
def make(w=64,h=None):im=blank(w,h);return im,ImageDraw.Draw(im)
def inset(d,b,face='plum',shade='shadow',hi='edge',border='ink'):
 x,y,X,Y=b;rect(d,b,border);rect(d,(x+1,y+1,X-1,Y-1),shade)
 if X-x>=4 and Y-y>=4:
  rect(d,(x+2,y+2,X-2,Y-2),face);ln(d,[(x+2,Y-2),(x+2,y+2),(X-2,y+2)],hi)
def panel(d,b,body='violet',top='mauve',front='plum',height=5,trim='edge'):
 x,y,X,Y=b;rect(d,b,'ink');rect(d,(x+1,y+1,X-1,Y-1),front)
 topy=Y-height;rect(d,(x+1,y+1,X-1,topy),body);ln(d,[(x+1,topy),(x+1,y+1),(X-1,y+1)],trim)
 if topy>y+3:ln(d,[(x+2,topy-1),(X-2,topy-1)],top)
 ln(d,[(x+1,topy+1),(X-1,topy+1)],'shadow');ln(d,[(x+2,Y-1),(X-2,Y-1)],'deep')
def knob(d,x,y,c='ochre'):rect(d,(x,y,x+2,y+1),c)
def scratch(d,x,y,length=4,c='shadow'):ln(d,[(x,y),(x+length,y)],c)
def grain(d,box,seed,count=8,cs=('brown','wood2')):
 x,y,X,Y=box;r=random.Random(seed)
 for i in range(count):
  xx=r.randint(x,X-3);yy=r.randint(y,Y);ln(d,[(xx,yy),(min(X,xx+r.randint(1,4)),yy)],cs[i%len(cs)])
def metal(d,box,body='lav',top='pale',front='plum',height=5):panel(d,box,body,'edge',front,height,top)
def shelf(d,x,y,X,books=True,seed=0):
 rect(d,(x,y,X,y+10),'deep');ln(d,[(x,y+10),(X,y+10)],'wood2')
 if books:
  r=random.Random(seed);xx=x+1
  while xx<=X-2:
   w=r.choice([2,3,4]);h=r.choice([6,8,9]);c=r.choice(['wine','petrol','oak','green2','lav','blue'])
   if xx+w>X:break
   rect(d,(xx,y+10-h,xx+w-1,y+9),c)
   if h>6:ln(d,[(xx,y+10-h),(xx+w-1,y+10-h)],'pale' if c=='lav' else 'edge')
   xx+=w+1
def stitch(d,b,c='edge'):
 x,y,X,Y=b
 for xx in range(x+2,X-1,4):pt(d,xx,y,c)
 for yy in range(y+2,Y,4):pt(d,x,yy,c)
def foot(d,x,y,w=3,h=4):rect(d,(x,y,x+w-1,y+h-1),'ink');rect(d,(x+1,y,x+w-1,y+h-2),'shadow')
from PIL import ImageChops
from collections import defaultdict
from itertools import product
# Native authored geometry, palette crosschecked against earlier atlases.
names={
'A':'piso_comercial_claro|piso_comercial_escuro|piso_comercial_desgastado|concreto_industrial|concreto_manchado|concreto_rachado|piso_oficina|piso_antiderrapante|piso_metalico_interno|piso_emborrachado|piso_deposito|piso_sinalizacao_seguranca|piso_manutencao|piso_laboratorio_tecnico|piso_area_carga|superficie_industrial_danificada',
'B':'balcao_comercial|caixa_registradora|expositor_produtos|prateleira_abastecida|prateleira_vazia|geladeira_comercial|vitrine_expositora|terminal_pagamento|mesa_atendimento|cadeira_comercial|maquina_venda_automatica|armario_comercial|balcao_eletronicos|expositor_componentes|carrinho_mercadorias|movel_estoque',
'C':'bancada_programacao|mesa_monitores|computador_manutencao|bancada_eletronica|mesa_soldagem|estacao_diagnostico|inspecao_robotica|plataforma_ion|armario_ferramentas|estante_componentes|carregador_tecnologico|fonte_alimentacao|osciloscopio|bancada_mecanica|mesa_montagem|armazenamento_eletronico',
'D':'gerador|compressor|motor_industrial|bomba_circulacao|painel_manutencao|quadro_eletrico|tanque_pequeno|bateria_industrial|refrigeracao|maquina_inspecao|estacao_diagnostico|armario_tecnico|estacao_carregamento|palete_equipamentos|caixa_distribuicao|equipamento_danificado',
'E':'chaves_manutencao|alicates|ferramentas_eletronicas|cabos_enrolados|circuitos|placas_eletronicas|parafusos|baterias|pecas_drone|componentes_roboticos|monitores_pequenos|livros_tecnicos|caixas_ferramentas|maletas|fitas_industriais|extintor|equipamento_protecao|pacotes_comerciais|caixas_produtos|embalagens_vazias|recipientes|ventilador_pequeno|pano_limpeza|residuos_eletronicos',
'F':'painel_parede|extensao_eletrica|canaleta|cabo_vertical|cabo_horizontal|tubulacao_vertical|tubulacao_horizontal|ventilacao|exaustor|quadro_ferramentas|suporte_monitor|interruptor_industrial|luminaria_comercial|luminaria_oficina|sinalizador_emergencia|indicador_energia',
'G':'estante_industrial_alta|armario_tecnico_alto|servidor_informatica|rack_manutencao|maquina_industrial_vertical|deposito_vertical|estacao_equipamentos|estrutura_suporte_tecnico',
'H':'humanoide_montado_desligado|humanoide_parcial|esqueleto_humanoide|humanoide_suspenso|bancada_montagem_robotica|programacao_diagnostico_humanoides|suporte_pecas_roboticas|robo_manutencao_desativado',
'X':'telhado_intacto|telhado_danificado|abertura_impacto|detritos_impacto'}
names={k:v.split('|') for k,v in names.items()}
files=dict(zip('ABCDEFGH',['lumen_commercial_surfaces_14a.png','lumen_commercial_furniture_14b.png','lumen_matteo_workshop_14c.png','lumen_industrial_equipment_14d.png','lumen_workshop_props_14e.png','lumen_interior_infrastructure_14f.png','lumen_workshop_structures_14g.png','lumen_robotics_assembly_14h.png']))
sizes={k:(32,32) if k in 'AEF' else (64,96) if k in 'GH' else (64,64) for k in names}
cols={k:6 if k=='E' else 4 for k in files}
assets={};masks={};off={};supports={};energy={}
def new(f,k):
 im,d=make(*sizes[f]);m,md=make(*sizes[f]);return im,d,m,md
def finish(f,k,im,m=None,anchor=None,footprint=None,kind=None):
 assert im.getbbox() is not None
 assets[f,k]=im
 x,y,X,Y=im.getbbox()
 if anchor is None:anchor=((x+X)//2,Y-1)
 if footprint is None:
  footprint=(x,max(y,Y-(12 if f in 'GH' else 9)),X-x,min(Y-y,12 if f in 'GH' else 9)) if f in 'BCDGH' else None
 supports[f,k]=(anchor,footprint,kind or ('ground' if f=='A' else 'wall' if f=='F' else 'surface_prop' if f=='E' else 'roof_overlay' if f=='X' else 'floor_object'))
 if m is not None and m.getbbox():
  a=rgba(im).copy();ma=rgba(m).copy();mask=(ma[:,:,3]>0)&(a[:,:,3]>0)&np.all(ma[:,:,:3]==a[:,:,:3],axis=2)
  ma[~mask]=0;ma[mask,:3]=255;m=Image.fromarray(ma,'RGBA');assert m.getbbox();masks[f,k]=m
  # neutral inactive face, varied to preserve distinctions of internal screen markings.
  a[mask,:3]=np.array([pal['night'] if v[0]<100 else pal['slate'] for v in a[mask,:3]])
  off[f,k]=Image.fromarray(a,'RGBA')
def glow(d,md,b,c='cyan'):
 rect(d,b,c);rect(md,b,c)
def dotglow(d,md,x,y,c='cyan'):
 pt(d,x,y,c);pt(md,x,y,c)
def bolt(d,x,y):pt(d,x,y,'ink');pt(d,x,y-1,'pale')
def bolts(d,x,y,X,Y):
 for a,b in [(x,y),(X,y),(x,Y),(X,Y)]:bolt(d,a,b)
def vents(d,x,y,X,Y,c='deep',step=3):
 for yy in range(y,Y+1,step):ln(d,[(x,yy),(X,yy)],c);ln(d,[(x,yy+1),(X,yy+1)],'gray')
def hazard(d,x,y,X,Y):
 rect(d,(x,y,X,Y),'ochre')
 for xx in range(x-5,X+1,8):
  poly(d,[(max(x,xx),Y),(min(X,xx+3),Y),(min(X,xx+8),y),(max(x,xx+5),y)],'deep')
def screen(d,md,x,y,w=20,h=15,mode='code',on=True):
 inset(d,(x,y,x+w-1,y+h-1),'night','deep','edge')
 if on:
  glow(d,md,(x+3,y+3,x+w-4,y+h-4),'petrol')
  if mode=='wave':
   for j in range(3,w-3):
    dotglow(d,md,x+j,y+h//2+round(math.sin(j*.95)*max(1,h//5)),'cyan')
  elif mode=='grid':
   for yy in range(y+4,y+h-4,3):
    for xx in range(x+4,x+w-4,4):dotglow(d,md,xx,yy,'teal')
   glow(d,md,(x+4,y+4,x+6,y+5),'amber')
  else:
   for j,yy in enumerate(range(y+4,y+h-3,3)):
    glow(d,md,(x+4,yy,min(x+w-5,x+5+(j*3)%(w-7)),yy),'teal' if j%3 else 'cyan')
 else:rect(d,(x+3,y+3,x+w-4,y+h-4),'bluegray')
 rect(d,(x+w//2-2,y+h,x+w//2+1,y+h+2),'deep')
def keyboard(d,x,y,w=17):
 inset(d,(x,y,x+w,y+5),'gray','shadow','edge')
 for yy in (y+2,y+4):
  for xx in range(x+2,x+w-1,3):pt(d,xx,yy,'deep')
def board(d,x,y,w=15,h=9):
 rect(d,(x,y,x+w-1,y+h-1),'ink');rect(d,(x+1,y+1,x+w-2,y+h-2),'green2')
 rect(d,(x+4,y+3,x+9,y+5),'deep');ln(d,[(x+2,y+1),(x+2,y+h-3),(x+w-3,y+h-3)],'ochre')
 for xx in (x+3,x+7,x+w-3):pt(d,xx,y+2,'amber')
def carton(d,x,y,w=12,h=10,c='wood'):
 panel(d,(x,y,x+w-1,y+h-1),c,'wood2','brown',3,'oak')
 rect(d,(x+w//2-1,y+1,x+w//2+1,y+h-3),'ochre');rect(d,(x+2,y+h-3,x+4,y+h-2),'cream')
def binbox(d,x,y,w,h,c='plum'):
 panel(d,(x,y,x+w-1,y+h-1),c,'edge','shadow',4,'edge');rect(d,(x+3,y+3,x+w-4,y+h-6),'deep')
def toolbox(d,x,y,w=18,h=10):
 rect(d,(x+w//2-3,y-3,x+w//2+3,y),'deep');rect(d,(x+w//2-1,y-2,x+w//2+1,y-1),None)
 panel(d,(x,y,x+w-1,y+h-1),'wine','red','deep',3,'pink');rect(d,(x+4,y+h-4,x+6,y+h-2),'silver');rect(d,(x+w-7,y+h-4,x+w-5,y+h-2),'silver')
def bench(d,x=4,y=19,X=59,Y=53,body='gray',top='lav',drawers=False):
 for xx in (x+3,X-6):foot(d,xx,Y-2,4,8)
 panel(d,(x,y,X,Y),body,top,'shadow',10,'edge')
 rect(d,(x+3,Y-7,X-3,Y-2),'plum')
 if drawers:
  for xx in (x+5,(x+X)//2+2):
   inset(d,(xx,Y-9,xx+20,Y-2),'slate','shadow','gray');rect(d,(xx+7,Y-7,xx+13,Y-6),'edge')
 else:ln(d,[(x+3,Y-7),(X-3,Y-7)],'gray')
def cabinet(d,x,y,X,Y,doors=2,body='plum',slats=False):
 foot(d,x+2,Y,3,4);foot(d,X-4,Y,3,4);panel(d,(x,y,X,Y),body,'edge','shadow',4,'edge')
 for j in range(doors):
  l=x+3+(X-x-4)*j//doors;r=x+2+(X-x-4)*(j+1)//doors
  inset(d,(l,y+7,r,Y-5),'gray' if body=='plum' else body,'shadow','lav')
  if slats:vents(d,l+3,y+11,r-3,y+21)
  rect(d,(r-4,(y+Y)//2,r-3,(y+Y)//2+5),'silver')
def rack(d,x,y,X,Y,rows=3,stock=True,seed=1):
 rect(d,(x,y,X,Y),'ink');rect(d,(x+2,y+3,X-2,Y-2),'deep')
 rng=random.Random(seed)
 step=(Y-y-6)//rows
 for j in range(rows):
  yy=y+4+j*step
  if stock:
   xx=x+5
   while xx<X-8:
    ww=rng.choice([8,10,12]);hh=min(step-3,rng.choice([7,9,11]))
    carton(d,xx,yy+step-hh-2,min(ww,X-xx-3),hh,rng.choice(['wood','gray','petrol','plum']))
    xx+=ww+3
  rect(d,(x+2,yy+step-2,X-2,yy+step),'gray');ln(d,[(x+2,yy+step-2),(X-2,yy+step-2)],'edge')
 for xx in (x+1,X-2):rect(d,(xx,y+1,xx+1,Y+3),'lav')
 rect(d,(x,y,X,y+3),'plum');ln(d,[(x+1,y),(X-1,y)],'edge')
def fan(d,x,y,r=9):
 ell(d,(x-r,y-r,x+r,y+r),'ink');ell(d,(x-r+2,y-r+2,x+r-2,y+r-2),'gray')
 for dx,dy in [(0,-1),(1,0),(0,1),(-1,0)]:
  poly(d,[(x,y),(x+dx*(r-3)+dy*3,y+dy*(r-3)-dx*3),(x+dx*(r-2),y+dy*(r-2)),(x-dy*2,y+dx*2)],'deep')
 ell(d,(x-2,y-2,x+2,y+2),'silver')
def cylinder(d,x,y,X,Y,c='gray'):
 rect(d,(x,y+5,X,Y-5),'ink');rect(d,(x+1,y+5,X-1,Y-5),c)
 rect(d,(x+3,y+5,x+5,Y-5),'edge');rect(d,(X-5,y+5,X-1,Y-5),'shadow')
 ell(d,(x,Y-10,X,Y),'ink');ell(d,(x+1,Y-9,X-1,Y-1),'plum');ell(d,(x,y,X,y+12),'ink');ell(d,(x+1,y+1,X-1,y+10),'lav');ln(d,[(x+5,y+3),(X-5,y+3)],'edge')
# A: deterministic edge-matched textures and grid/marking treatments; first/last pixels match.
for k in range(16):
 base=['lav','slate','gray','grout','grout','grout','plum','shadow','gray','green1','slate','plum','petrol','lav','gray','plum'][k]
 im=Image.new('RGBA',(32,32),color(base));d=ImageDraw.Draw(im);r=random.Random(1400+k)
 if k in (0,1,2,6,8,10,12,13,14):
  step=16 if k in (0,1,2,13) else 32
  for x in range(0,32,step):
   for y in range(0,32,step):
    rect(d,(x,y,x+step-1,y+step-1),'shadow' if k!=0 else 'gray')
    rect(d,(x+1,y+1,x+step-2,y+step-2),base)
    ln(d,[(x+2,y+2),(x+step-3,y+2)],'edge' if k in (0,8,13) else 'gray')
    if k in (8,12,14):
     for xx,yy in [(x+4,y+4),(x+step-5,y+4),(x+4,y+step-5),(x+step-5,y+step-5)]:bolt(d,xx,yy)
    if k==8:vents(d,x+7,y+7,x+step-8,y+step-8,'slate',5)
    if k==12:rect(d,(x+5,y+5,x+9,y+6),'teal');ln(d,[(x+6,y+24),(x+26,y+24)],'blue')
    if k==14:ln(d,[(x+4,y+8),(x+27,y+8)],'plum',2);ln(d,[(x+4,y+23),(x+27,y+23)],'plum',2)
 elif k==7:
  for y in range(3,30,4):
   for x in range(3+(y//4%2)*2,30,6):ln(d,[(x,y),(x+2,y-1)],'gray');pt(d,x,y+1,'deep')
 elif k==9:
  for y in range(3,30,4):
   for x in range(3,30,4):pt(d,x,y,'green0');pt(d,x+1,y,'green2')
 elif k==11:
  # continuous horizontal safety marking with periodic 8px chevrons
  rect(d,(0,12,31,19),'ochre')
  for x in range(-8,40,8):poly(d,[(x,19),(x+3,19),(x+10,12),(x+7,12)],'deep')
 elif k in (3,4,5,15):
  if k==4:
   poly(d,[(7,8),(14,5),(20,11),(24,11),(25,19),(17,23),(8,19)],'plum')
   poly(d,[(10,10),(16,8),(21,14),(19,20),(13,19)],'slate')
  if k in (5,15):
   ln(d,[(5,5),(10,10),(9,14),(16,18),(18,25),(25,27)],'deep',1 if k==5 else 2)
   ln(d,[(16,18),(22,14),(27,15)],'shadow')
   if k==15:poly(d,[(6,18),(9,17),(12,22),(10,26),(5,25)],'shadow');pt(d,8,22,'mauve')
 for z in range(25 if k<3 else 48 if k in (3,4,5,15) else 15):
  x,y=r.randrange(3,29),r.randrange(3,29);pt(d,x,y,r.choice(['plum','gray','slate'] if k!=0 else ['gray','pale','lav']))
 if k==2:
  for x,y in [(6,9),(19,22),(22,6)]:ln(d,[(x,y),(x+3,y)],'grout')
 a=rgba(im).copy()
 # Periodicity enforced at seam; for safety stripe match the boundary explicitly.
 a[:,-1]=a[:,0];a[-1,:]=a[0,:];im=Image.fromarray(a,'RGBA')
 finish('A',k,im,anchor=(16,31),footprint=None)
# B
for k in range(16):
 im,d,m,md=new('B',k)
 if k==0:
  bench(d,3,23,60,54,'wood','oak',True);rect(d,(5,25,58,29),'brown');ln(d,[(6,31),(56,31)],'wood2');rect(d,(47,37,56,45),'gray')
 elif k==1:
  panel(d,(16,25,49,52),'gray','edge','shadow',7,'pale');screen(d,md,22,14,20,13,'grid');keyboard(d,21,34,22);rect(d,(19,45,46,48),'deep');rect(d,(30,46,35,47),'edge')
 elif k==2:
  rack(d,9,14,55,54,2,True,141);rect(d,(10,11,54,16),'petrol');rect(d,(15,12,43,13),'teal');carton(d,16,19,14,10,'wine');carton(d,34,19,14,10,'gray')
 elif k in (3,4):rack(d,5,10,58,55,3,k==3,14+k)
 elif k==5:
  cabinet(d,13,8,51,56,1,'gray');inset(d,(17,13,46,43),'night','deep','pale');glow(d,md,(19,14,20,41),'ice')
  for y in (24,36):
   ln(d,[(20,y),(43,y)],'teal')
   for j in range(4):rect(d,(22+j*5,y-7,24+j*5,y-1),['ochre','blue','green3','wine'][j])
  rect(d,(44,23,45,34),'cream');vents(d,18,47,45,52)
 elif k==6:
  bench(d,5,20,58,53,'gray','edge',False);inset(d,(8,22,55,40),'petrol','night','pale');glow(d,md,(10,23,53,23),'ice')
  for x,c in [(13,'oak'),(24,'wine'),(37,'lav'),(47,'green3')]:rect(d,(x,28,x+6,35),c);ln(d,[(x,28),(x+5,28)],'pale')
  ln(d,[(9,39),(54,39)],'teal')
 elif k==7:
  panel(d,(23,20,42,50),'plum','edge','shadow',6,'pale');screen(d,md,25,22,16,13,'grid');keyboard(d,25,38,13);glow(d,md,(28,46,30,46),'amber')
 elif k==8:
  bench(d,8,22,55,51,'wood','oak');rect(d,(16,29,33,38),'cream');ln(d,[(18,31),(29,31)],'gray');ln(d,[(18,34),(26,34)],'lav');screen(d,md,38,16,13,10,'code')
 elif k==9:
  foot(d,21,48,4,7);foot(d,40,48,4,7);panel(d,(18,18,46,32),'petrol','teal','deep',4,'edge');panel(d,(17,33,47,50),'plum','mauve','deep',5,'edge');rect(d,(22,36,42,43),'petrol')
 elif k==10:
  cabinet(d,9,7,54,58,1,'petrol');inset(d,(14,13,38,43),'night','deep','edge');glow(d,md,(15,14,16,41),'ice')
  for j in range(3):
   for q in range(3):rect(d,(18+q*6,17+j*8,21+q*6,22+j*8),['wine','ochre','green3','blue'][(j+q)%4])
   ln(d,[(17,24+j*8),(35,24+j*8)],'gray')
  screen(d,md,41,20,10,11,'grid');rect(d,(19,48,36,53),'deep')
 elif k==11:cabinet(d,8,12,55,56,2,'wood')
 elif k==12:
  bench(d,3,22,60,54,'plum','lav',True);inset(d,(7,25,56,42),'night','deep','teal');glow(d,md,(9,26,54,26),'teal')
  board(d,12,29,15,11);board(d,31,30,17,10);screen(d,md,45,13,12,10,'code')
 elif k==13:
  rack(d,6,13,57,55,3,False)
  for yy in (19,32,44):
   for xx in (12,25,38):binbox(d,xx,yy,11,7,'petrol');pt(d,xx+4,yy+2,'silver')
 elif k==14:
  for xx in (12,48):ell(d,(xx,50,xx+5,56),'ink');pt(d,xx+2,53,'edge')
  metal(d,(9,24,55,50),'gray','edge','deep',5);ln(d,[(10,24),(10,16),(18,12),(23,12)],'silver',2);carton(d,16,29,15,15);carton(d,34,28,15,16,'plum')
 elif k==15:rack(d,5,12,58,56,2,True,33);ln(d,[(7,45),(56,45)],'ochre',2)
 finish('B',k,im,m)
# C
for k in range(16):
 im,d,m,md=new('C',k)
 if k==0:
  bench(d,3,24,60,54,'plum','lav',True);screen(d,md,8,10,23,21,'code');screen(d,md,33,13,22,18,'grid');keyboard(d,19,37,23);board(d,45,38,11,8);rect(d,(7,40,13,44),'deep');dotglow(d,md,9,41,'cyan')
 elif k==1:
  bench(d,3,24,60,53,'gray','edge');screen(d,md,5,14,17,17,'wave');screen(d,md,23,8,21,22,'code');screen(d,md,45,14,14,17,'grid');keyboard(d,22,35,21);rect(d,(47,37,51,43),'deep')
 elif k==2:
  metal(d,(12,13,51,55),'plum','lav','shadow',8);screen(d,md,17,18,25,22,'grid');keyboard(d,19,43,22);vents(d,44,21,48,37);glow(d,md,(44,43,47,44),'amber')
 elif k==3:
  bench(d,4,21,59,53,'gray','lav',True);rect(d,(10,26,43,42),'green0');board(d,12,28,23,12);board(d,35,32,17,8);ln(d,[(13,27),(8,20),(8,16),(22,16)],'wine',2);ln(d,[(41,27),(50,18),(53,18)],'blue',2);screen(d,md,43,10,12,11,'wave')
 elif k==4:
  bench(d,4,22,59,53,'plum','lav');rect(d,(9,25,47,43),'wine');board(d,16,30,18,9);inset(d,(43,25,54,35),'gray','deep','edge');glow(d,md,(46,28,49,28),'amber');ln(d,[(48,35),(44,41),(38,41),(33,34)],'deep',2);ln(d,[(33,34),(30,31)],'silver',2);rect(d,(11,28,13,35),'ochre')
 elif k==5:
  bench(d,4,24,59,54,'petrol','teal');screen(d,md,10,10,27,22,'wave');inset(d,(40,18,56,35),'plum','deep','edge')
  glow(d,md,(43,21,53,25),'teal')
  for x in (43,48,52):glow(d,md,(x,29,x+1,30),'amber')
  keyboard(d,16,37,23)
 elif k==6:
  metal(d,(5,22,58,55),'gray','edge','deep',7);inset(d,(12,25,50,45),'slate','shadow','pale');rect(d,(16,31,46,38),'petrol')
  for x in (10,51):
   rect(d,(x-3,9,x+3,33),'deep');rect(d,(x-2,11,x+2,30),'lav');ell(d,(x-5,9,x+5,19),'gray');ln(d,[(x,17),(32,26)],'silver',3)
  glow(d,md,(30,24,34,25),'cyan');glow(d,md,(27,39,36,39),'teal')
 elif k==7:
  # U-shaped docking bed: internal pad x=4..59, y=8..51 inclusive, 56x44.
  metal(d,(1,5,62,58),'gray','edge','shadow',6);rect(d,(4,8,59,51),'slate');rect(d,(6,10,57,49),'petrol')
  for x in range(8,58,8):ln(d,[(x,11),(x,48)],'slate')
  for y in (14,45):ln(d,[(5,y),(58,y)],'gray')
  for x in (3,60):
   rect(d,(x-1 if x==3 else x,10,x if x==3 else x+1,49),'deep')
   for y in (12,27,44):glow(d,md,(x,y,x,y+3),'teal')
  hazard(d,7,53,56,56);glow(d,md,(28,55,35,56),'amber')
 elif k==8:
  cabinet(d,7,8,56,56,2,'wine',True)
  for y in (31,39,47):ln(d,[(11,y),(26,y)],'deep');rect(d,(17,y-3,22,y-2),'silver')
 elif k==9:
  rack(d,5,10,59,55,3,False)
  for yy in (16,29,42):
   for xx in (11,26,41):binbox(d,xx,yy,12,9,'petrol');pt(d,xx+3,yy+2,'ochre');pt(d,xx+6,yy+3,'silver')
 elif k==10:
  metal(d,(12,15,51,55),'petrol','teal','deep',7);inset(d,(17,22,46,44),'slate','shadow','edge')
  for x in (22,31,40):rect(d,(x,27,x+4,39),'ink');glow(d,md,(x+1,29,x+3,31),'cyan')
  screen(d,md,25,11,16,10,'grid');ln(d,[(48,43),(54,45),(54,53)],'deep',2)
 elif k==11:
  metal(d,(12,24,51,53),'gray','edge','plum',5);inset(d,(16,29,47,43),'slate','deep','edge');glow(d,md,(19,31,32,35),'amber');ell(d,(36,30,44,38),'deep');ell(d,(38,32,42,36),'edge');glow(d,md,(19,39,21,40),'red');glow(d,md,(25,39,27,40),'teal');vents(d,17,45,45,49)
 elif k==12:
  metal(d,(10,18,54,52),'plum','lav','shadow',7);screen(d,md,14,22,27,21,'wave')
  for y in (25,33,40):ell(d,(45,y,50,y+5),'deep');pt(d,47,y+2,'silver')
  glow(d,md,(44,46,47,47),'teal')
 elif k==13:
  bench(d,3,21,60,54,'gray','edge',True);rect(d,(8,25,46,43),'shadow')
  for x,y in [(17,30),(27,36),(37,29)]:ell(d,(x-5,y-4,x+5,y+4),'ink');ell(d,(x-3,y-2,x+3,y+2),'lav');ell(d,(x-1,y-1,x+1,y+1),'deep')
  panel(d,(46,25,56,41),'wine','red','deep',4,'edge');rect(d,(47,24,55,28),'silver')
 elif k==14:
  bench(d,4,22,59,54,'petrol','lav');rect(d,(10,27,52,44),'slate');board(d,13,29,18,12);ln(d,[(35,30),(45,39)],'silver',3);ell(d,(34,27,40,33),'gray');ell(d,(43,36,49,42),'gray');toolbox(d,43,20,12,7)
 elif k==15:
  cabinet(d,10,12,53,56,1,'gray')
  for y in (20,30,40):inset(d,(15,y,48,y+7),'deep','slate','gray');glow(d,md,(18,y+2,20,y+3),'teal');rect(d,(26,y+2,43,y+3),'gray')
 finish('C',k,im,m)
# D: distinguish industrial systems by silhouette, casing, tubing and maintenance faces.
for k in range(16):
 im,d,m,md=new('D',k)
 if k==0:
  metal(d,(5,19,58,56),'petrol','edge','deep',7);inset(d,(9,26,40,45),'gray','shadow','edge');vents(d,13,29,36,42,'deep',4);screen(d,md,43,22,12,12,'grid');glow(d,md,(45,39,49,40),'amber');rect(d,(13,13,19,19),'deep');ln(d,[(15,14),(24,14)],'silver',2);hazard(d,8,51,55,54)
 elif k==1:
  cylinder(d,7,25,52,51,'petrol');foot(d,13,49,5,7);foot(d,43,49,5,7);metal(d,(17,12,44,28),'gray','edge','plum',4);fan(d,37,20,6);ell(d,(11,18,21,28),'ink');ell(d,(13,20,19,26),'cream');pt(d,16,23,'red');ln(d,[(48,33),(57,33),(57,18)],'deep',3)
 elif k==2:
  metal(d,(9,28,52,55),'gray','edge','deep',6);cylinder(d,16,16,44,46,'plum')
  for y in range(23,43,4):ln(d,[(17,y),(43,y)],'deep')
  rect(d,(4,32,15,39),'silver');rect(d,(44,31,59,40),'deep');rect(d,(47,33,57,37),'lav');bolt(d,12,49);bolt(d,49,49)
 elif k==3:
  metal(d,(7,39,56,55),'petrol','edge','deep',4);ell(d,(13,17,46,49),'ink');ell(d,(15,19,44,47),'gray');ell(d,(22,26,37,40),'petrol');ell(d,(27,31,32,36),'silver');ln(d,[(30,18),(30,8),(50,8),(50,18)],'deep',7);ln(d,[(30,18),(30,8),(50,8),(50,18)],'lav',4);rect(d,(43,33,57,40),'gray')
 elif k==4:
  cabinet(d,12,9,52,56,1,'petrol');screen(d,md,18,16,28,20,'wave')
  for x in (20,27,34,41):glow(d,md,(x,42,x+2,44),'amber' if x==41 else 'teal')
  hazard(d,16,49,48,52)
 elif k==5:
  cabinet(d,14,9,50,56,2,'gray')
  for y in (19,26,33):rect(d,(19,y,28,y+3),'deep');rect(d,(22,y,24,y+2),'ochre');rect(d,(35,y,44,y+3),'deep');rect(d,(38,y,40,y+2),'lav')
  glow(d,md,(31,45,33,46),'red')
 elif k==6:
  cylinder(d,15,12,49,53,'gray');ell(d,(27,15,38,21),'deep');rect(d,(37,22,43,43),'shadow');ln(d,[(39,25),(39,39)],'teal');ln(d,[(17,46),(47,46)],'deep',2);foot(d,19,51);foot(d,41,51)
 elif k==7:
  metal(d,(8,13,55,55),'wine','edge','deep',6);inset(d,(13,19,50,44),'shadow','deep','lav')
  for x in (17,27,37):rect(d,(x,24,x+7,40),'plum');glow(d,md,(x+2,26,x+5,27),'amber');rect(d,(x+2,31,x+5,37),'gray')
  hazard(d,12,49,51,52);rect(d,(19,10,25,13),'silver');rect(d,(40,10,46,13),'ochre')
 elif k==8:
  metal(d,(6,10,57,57),'gray','edge','deep',6);fan(d,22,30,13);fan(d,45,30,10);vents(d,11,46,52,50);glow(d,md,(45,14,50,15),'teal')
 elif k==9:
  metal(d,(5,20,59,56),'petrol','teal','deep',7);inset(d,(11,24,52,46),'night','deep','edge');glow(d,md,(14,27,49,27),'cyan')
  rect(d,(22,31,41,43),'gray');rect(d,(26,32,37,40),'deep');rect(d,(27,15,36,31),'lav');rect(d,(25,27,38,32),'shadow');glow(d,md,(28,32,35,32),'amber')
 elif k==10:
  cabinet(d,9,11,55,57,1,'petrol');screen(d,md,14,16,35,23,'grid');keyboard(d,18,43,24);glow(d,md,(46,45,48,46),'cyan')
 elif k==11:
  cabinet(d,11,9,53,57,2,'gray',True);rect(d,(18,37,26,39),'ochre');rect(d,(39,37,46,39),'amber')
 elif k==12:
  metal(d,(6,20,58,56),'plum','lav','shadow',5);screen(d,md,16,10,24,14,'grid')
  for x in (13,36):
   inset(d,(x,27,x+15,47),'petrol','deep','edge');rect(d,(x+4,31,x+11,42),'deep');glow(d,md,(x+5,33,x+10,34),'teal');ln(d,[(x+7,45),(x+7,51)],'silver',2)
 elif k==13:
  for x in (7,25,44):rect(d,(x,37,x+9,56),'wood');rect(d,(x,52,x+9,55),'walnut')
  for y in (36,44,51):rect(d,(5,y,58,y+3),'oak')
  carton(d,11,22,22,24,'gray');carton(d,34,26,20,20,'plum');rect(d,(18,23,21,45),'deep');rect(d,(42,27,45,45),'deep')
 elif k==14:
  cabinet(d,11,13,52,56,1,'gray');inset(d,(16,18,47,40),'plum','shadow','edge')
  for x in (20,29,38):
   rect(d,(x,23,x+5,32),'deep');glow(d,md,(x+1,25,x+4,26),'amber');ln(d,[(x+3,32),(x+3,45)],'night',2)
  hazard(d,16,48,47,52)
 elif k==15:
  metal(d,(6,17,57,55),'gray','edge','shadow',8);poly(d,[(11,23),(25,22),(28,29),(42,24),(51,31),(47,46),(12,43)],'deep')
  board(d,17,30,22,13);ln(d,[(38,33),(42,45),(51,46)],'wine',2);ln(d,[(22,31),(12,19),(7,20)],'blue',2);rect(d,(42,17,56,24),'wine');hazard(d,11,49,53,53)
 finish('D',k,im,m)
# E: small objects, distinct forms and materials.
for k in range(24):
 im,d,m,md=new('E',k)
 if k==0:
  for x,y in [(8,8),(17,14)]:
   ln(d,[(x,y),(x+9,y+13)],'ink',4);ln(d,[(x,y),(x+9,y+13)],'silver',2);ell(d,(x-4,y-5,x+3,y+3),'lav');poly(d,[(x-3,y-5),(x,y-5),(x+1,y-2),(x-2,y)],None)
 elif k==1:
  ln(d,[(11,18),(7,27)],'wine',5);ln(d,[(15,18),(21,27)],'wine',5);ln(d,[(13,19),(12,10),(8,5)],'silver',3);ln(d,[(14,19),(17,10),(21,5)],'silver',3);ell(d,(11,14,17,20),'gray');pt(d,14,17,'cream')
 elif k==2:
  ln(d,[(7,22),(21,7)],'silver',2);ln(d,[(7,22),(13,16)],'petrol',5);ln(d,[(18,25),(26,15)],'silver',2);ln(d,[(18,25),(21,21)],'wine',4)
 elif k==3:
  for b in [(5,7,25,26),(8,10,22,23),(11,13,19,20)]:d.ellipse(b,outline=color('deep'),width=3);d.ellipse(b,outline=color('blue'),width=1)
  ln(d,[(25,17),(27,11),(24,7)],'blue',2);rect(d,(23,5,26,7),'silver')
 elif k==4:board(d,6,10,20,14);rect(d,(13,14,20,19),'ink')
 elif k==5:
  board(d,4,6,24,19);board(d,9,15,17,11);rect(d,(14,17,18,21),'bluegray')
 elif k==6:
  for x,y in [(7,8),(18,7),(9,21),(21,21),(15,16)]:ell(d,(x-2,y-2,x+2,y+2),'gray');ln(d,[(x-1,y),(x+1,y)],'ink');pt(d,x-1,y-1,'silver')
 elif k==7:
  for x,y in [(7,10),(18,9)]:
   panel(d,(x,y,x+7,y+15),'petrol','teal','shadow',3,'edge');rect(d,(x+2,y-2,x+5,y),'silver');rect(d,(x+2,y+4,x+5,y+6),'ochre')
 elif k==8:
  for x,y in [(9,10),(23,20)]:
   ell(d,(x-6,y-3,x+6,y+3),'gray');ell(d,(x-3,y-5,x+3,y+5),'plum');ell(d,(x-2,y-2,x+2,y+2),'silver')
  ln(d,[(10,20),(18,11)],'deep',3)
 elif k==9:
  for x,y in [(8,8),(24,23)]:
   ell(d,(x-4,y-4,x+4,y+4),'gray');ell(d,(x-2,y-2,x+2,y+2),'deep')
  ln(d,[(8,8),(13,17),(24,23)],'silver',4);ell(d,(9,13,17,21),'plum');pt(d,13,17,'ochre')
 elif k==10:screen(d,md,6,6,21,17,'grid');rect(d,(10,26,24,27),'gray')
 elif k==11:
  for x,y,c in [(5,13,'petrol'),(10,9,'wine'),(15,5,'wood')]:
   panel(d,(x,y,x+12,y+12),c,'edge','deep',3,'edge');rect(d,(x+2,y+2,x+8,y+3),'cream');ln(d,[(x+1,y+10),(x+10,y+10)],'pale')
 elif k==12:toolbox(d,4,12,24,15)
 elif k==13:
  rect(d,(11,7,20,11),'deep');rect(d,(13,8,18,10),None);metal(d,(5,11,27,25),'gray','edge','deep',4);rect(d,(9,20,11,22),'silver');rect(d,(21,20,23,22),'silver')
 elif k==14:
  for x,y in [(10,19),(20,13)]:
   ell(d,(x-6,y-6,x+6,y+6),'ochre');ell(d,(x-4,y-4,x+4,y+4),'gold');ell(d,(x-2,y-2,x+2,y+2),None)
 elif k==15:
  cylinder(d,10,8,22,28,'wine');rect(d,(13,5,19,8),'deep');ln(d,[(18,6),(24,7),(24,14)],'deep',2);rect(d,(13,15,19,19),'cream')
 elif k==16:
  ell(d,(5,7,25,23),'ink');ell(d,(6,8,24,21),'ochre');rect(d,(7,18,24,22),'amber');rect(d,(4,22,27,24),'deep');rect(d,(9,12,13,15),'gold')
 elif k==17:
  carton(d,4,11,15,15,'wine');carton(d,16,6,13,15,'petrol')
 elif k==18:carton(d,5,7,22,20)
 elif k==19:
  poly(d,[(5,12),(9,6),(22,6),(27,12),(24,26),(7,26)],'brown');rect(d,(8,12,24,24),'wood');poly(d,[(7,12),(12,10),(22,10),(25,12),(24,18),(9,18)],'deep');poly(d,[(5,12),(10,10),(15,15),(9,18)],'oak')
 elif k==20:
  cylinder(d,5,9,16,26,'petrol');cylinder(d,17,6,27,25,'gray')
 elif k==21:
  fan(d,16,13,10);rect(d,(14,22,18,26),'gray');panel(d,(8,25,24,29),'plum','edge','shadow',2,'edge')
 elif k==22:
  poly(d,[(5,11),(15,6),(26,12),(25,20),(20,25),(7,23)],'petrol');poly(d,[(5,11),(15,6),(24,12),(17,13),(14,19),(7,18)],'teal');ln(d,[(14,19),(20,22),(25,20)],'blue')
 elif k==23:
  binbox(d,5,11,23,17,'gray');board(d,9,7,14,9);ln(d,[(12,14),(18,19),(25,14)],'wine',2);rect(d,(12,24,20,25),'ochre')
 finish('E',k,im,m)
# F: wall units, continuous horizontal/vertical infrastructure; no baked light halo.
for k in range(16):
 im,d,m,md=new('F',k)
 if k==0:
  inset(d,(4,5,27,26),'plum','shadow','edge');screen(d,md,8,8,15,12,'grid');glow(d,md,(11,23,13,23),'amber');glow(d,md,(19,23,21,23),'teal')
 elif k==1:
  panel(d,(3,11,28,22),'gray','edge','shadow',3,'pale')
  for x in (7,14,21):rect(d,(x,14,x+3,18),'deep');pt(d,x+1,15,'pale')
  glow(d,md,(25,14,26,15),'amber')
 elif k==2:
  rect(d,(0,12,31,20),'ink');rect(d,(0,13,31,18),'gray');ln(d,[(0,14),(31,14)],'edge')
  for x in (8,24):rect(d,(x,12,x+1,20),'plum')
 elif k in (3,4):
  if k==3:
   ln(d,[(15,0),(15,31)],'deep',5);ln(d,[(15,0),(15,31)],'blue',2);rect(d,(12,14,18,17),'gray')
  else:
   ln(d,[(0,15),(31,15)],'deep',5);ln(d,[(0,15),(31,15)],'blue',2);rect(d,(14,12,17,18),'gray')
 elif k in (5,6):
  if k==5:
   rect(d,(10,0,21,31),'ink');rect(d,(11,0,20,31),'gray');rect(d,(13,0,15,31),'edge');rect(d,(9,13,22,18),'plum');ln(d,[(10,14),(21,14)],'silver')
  else:
   rect(d,(0,10,31,21),'ink');rect(d,(0,11,31,20),'gray');rect(d,(0,13,31,15),'edge');rect(d,(13,9,18,22),'plum');ln(d,[(14,10),(14,21)],'silver')
 elif k==7:inset(d,(3,5,28,26),'gray','shadow','edge');vents(d,6,9,25,22,'deep',3)
 elif k==8:inset(d,(3,3,28,28),'gray','shadow','edge');fan(d,16,16,10);bolts(d,6,7,25,25)
 elif k==9:
  inset(d,(3,4,28,27),'brown','deep','oak')
  for x in (8,16,23):
   for y in (8,15,22):pt(d,x,y,'deep')
  ln(d,[(8,10),(8,23)],'silver',2);ln(d,[(15,8),(20,20)],'silver',2);ln(d,[(22,10),(22,23)],'wine',3)
 elif k==10:rect(d,(13,6,18,26),'gray');rect(d,(7,12,25,18),'deep');screen(d,md,5,6,23,16,'code')
 elif k==11:inset(d,(7,5,25,27),'gray','deep','edge');rect(d,(13,12,20,21),'deep');rect(d,(14,11,19,15),'ochre');glow(d,md,(20,23,22,24),'amber')
 elif k in (12,13):
  panel(d,(2,11,29,21),'gray','edge','deep',4,'edge');glow(d,md,(5,13,26,16),'ice' if k==12 else 'amber')
  if k==13:
   for x in (4,12,20,27):ln(d,[(x,12),(x,18)],'deep');rect(md,(x,12,x,18),None)
 elif k==14:
  inset(d,(8,6,24,26),'wine','deep','edge');glow(d,md,(11,10,21,17),'red');glow(d,md,(13,11,19,12),'pink')
 elif k==15:
  inset(d,(8,7,24,25),'petrol','deep','edge')
  for y in (11,16,21):glow(d,md,(12,y,20,y+1),'teal' if y!=21 else 'amber')
 finish('F',k,im,m,anchor=(16,31),kind='wall_fixture')
# G: 64x96 structures. Bottom contact only, not total visual bbox.
for k in range(8):
 im,d,m,md=new('G',k)
 if k==0:rack(d,5,5,58,85,5,True,81)
 elif k==1:cabinet(d,8,7,55,84,2,'gray',True);hazard(d,12,73,51,78)
 elif k==2:
  cabinet(d,9,5,54,86,1,'petrol')
  for y in range(12,74,10):
   inset(d,(14,y,49,y+8),'deep','slate','gray');vents(d,25,y+2,44,y+5,'shadow',3);glow(d,md,(17,y+2,19,y+3),'teal' if y%3 else 'amber')
 elif k==3:
  rack(d,5,6,58,85,4,False)
  for y in (12,32,52,71):
   panel(d,(11,y,52,y+14),'gray','edge','deep',4,'lav');glow(d,md,(15,y+3,23,y+5),'teal');vents(d,28,y+3,47,y+9,'deep',3)
 elif k==4:
  metal(d,(5,6,58,88),'petrol','edge','shadow',7);inset(d,(11,14,52,62),'deep','shadow','gray');rect(d,(23,17,39,44),'lav');rect(d,(26,43,36,53),'gray');glow(d,md,(27,52,35,54),'amber');rect(d,(15,58,48,60),'plum');screen(d,md,15,67,30,12,'wave');hazard(d,10,81,53,85)
 elif k==5:
  cabinet(d,6,7,57,86,1,'wood')
  for y in (12,35,58):inset(d,(11,y,52,y+18),'plum','shadow','edge');carton(d,16,y+2,17,13);carton(d,35,y+2,14,13,'gray')
 elif k==6:
  rack(d,5,6,58,86,3,False);screen(d,md,12,12,38,21,'code');keyboard(d,18,35,26);board(d,15,47,34,12);toolbox(d,13,72,33,12)
 elif k==7:
  for x in (8,52):rect(d,(x,8,x+4,86),'deep');rect(d,(x+1,10,x+3,84),'lav');foot(d,x-3,85,10,5)
  metal(d,(5,8,59,16),'gray','edge','shadow',4);metal(d,(5,76,59,87),'plum','edge','deep',5);ln(d,[(32,16),(32,35)],'silver',2);ell(d,(26,31,38,43),'deep');ell(d,(29,34,35,40),'gray');hazard(d,12,80,51,84)
 finish('G',k,im,m)
# H: original deactivated articulated robot props, no autonomous behavior.
def limb(d,p,q,r,armor=True,wire=False):
 ln(d,[p,q],'ink',7 if armor else 5);ln(d,[p,q],'gray' if armor else 'silver',4 if armor else 2)
 if armor:ln(d,[(p[0]-1,p[1]),(q[0]-1,q[1])],'edge',1)
 ell(d,(p[0]-4,p[1]-4,p[0]+4,p[1]+4),'ink');ell(d,(p[0]-2,p[1]-2,p[0]+2,p[1]+2),'lav')
 ln(d,[q,r],'ink',7 if armor else 4);ln(d,[q,r],'plum' if armor else 'edge',4 if armor else 2)
 ell(d,(q[0]-4,q[1]-4,q[0]+4,q[1]+4),'deep');ell(d,(q[0]-2,q[1]-2,q[0]+2,q[1]+2),'silver')
 if wire:ln(d,[(p[0]+2,p[1]),(q[0]+3,q[1]),(r[0]+2,r[1])],'wine')
def humanoid(d,cx,dy=0,stage=0,raised=False):
 # utilitarian asymmetrical chassis, recessed dark optical band, original silhouettes.
 def shift(p):return (p[0]+cx,p[1]+dy)
 def R(b,c):rect(d,(b[0]+cx,b[1]+dy,b[2]+cx,b[3]+dy),c)
 def P(pts,c):poly(d,[shift(p) for p in pts],c)
 # mechanical legs and broad support feet.
 for s in (-1,1):
  limb(d,shift((s*7,48)),shift((s*9,66)),shift((s*10,80)),stage==0 or (stage==1 and s==-1),stage!=0)
  P([(s*10-5,78),(s*10+4,78),(s*10+6,84),(s*10-6,84)],'ink')
  R((s*10-4,80,s*10+4,82),'gray')
 R((-9,44,9,52),'deep');R((-7,45,7,49),'lav')
 if stage==2:
  R((-3,24,3,46),'deep');R((-1,24,1,45),'silver')
  for y in (29,34,39):R((-9,y,9,y+2),'gray')
  R((-5,23,5,27),'petrol')
 else:
  P([(-11,23),(11,23),(14,31),(10,44),(-10,44),(-14,31)],'ink')
  P([(-10,25),(10,25),(12,31),(8,43),(-8,43),(-12,31)],'lav' if stage==0 else 'gray')
  R((-7,27,7,30),'petrol');R((-4,32,4,40),'deep')
  if stage==0:R((-3,34,3,36),'bluegray');R((-5,40,5,41),'silver')
  else:board(d,cx-6,dy+31,12,10);ln(d,[shift((-10,32)),shift((-4,36)),shift((-9,43))],'wine',2)
 for s in (-1,1):
  if stage==1 and s==1:
   ell(d,(cx+9,dy+25,cx+17,dy+33),'deep');ln(d,[shift((14,30)),shift((19,36)),shift((16,42))],'wine',2);continue
  limb(d,shift((s*13,29)),shift((s*19,43)),shift((s*17,54)),stage==0,stage!=0)
  R((s*17-3,52,s*17+3,58),'deep');R((s*17-2,54,s*17+2,57),'gray')
 R((-3,19,3,23),'silver')
 if stage==2:
  R((-4,9,4,18),'ink');R((-2,10,2,16),'silver');R((-7,14,7,16),'gray')
 else:
  P([(-7,7),(5,7),(9,10),(9,17),(4,21),(-6,20),(-9,16),(-9,11)],'ink')
  P([(-6,8),(4,8),(7,11),(7,16),(3,19),(-5,18),(-7,15),(-7,11)],'cream' if stage==0 else 'gray')
  R((-6,12,6,15),'night');R((-3,13,0,14),'deep');R((3,13,5,14),'bluegray');R((-5,17,3,17),'petrol')
 for x,y in [(-8,29),(8,40),(-5,49)]:pt(d,cx+x,dy+y,'deep')
for k in range(8):
 im,d,m,md=new('H',k)
 if k in (0,1,2):
  metal(d,(10,80,53,90),'gray','edge','deep',3);humanoid(d,32,0,k)
  if k==1:
   limb(d,(46,62),(51,71),(48,81),False,True);rect(d,(41,83,51,85),'deep')
 elif k==3:
  for x in (5,54):rect(d,(x,5,x+4,87),'deep');rect(d,(x+1,7,x+3,84),'gray');foot(d,x-2,85,9,5)
  metal(d,(3,5,60,13),'gray','edge','deep',3);metal(d,(5,80,58,90),'gray','edge','deep',4);hazard(d,10,83,54,87)
  ln(d,[(21,13),(21,22),(26,25)],'silver',2);ln(d,[(43,13),(43,22),(38,25)],'silver',2);humanoid(d,32,-3,1)
 elif k==4:
  bench(d,4,44,59,82,'gray','edge',True);rect(d,(8,48,55,67),'petrol')
  limb(d,(16,52),(25,57),(18,65),True,True);limb(d,(40,51),(47,58),(43,65),False,True);board(d,27,58,12,9)
  for x in (10,53):rect(d,(x-2,13,x+2,45),'deep');rect(d,(x-1,15,x+1,42),'lav')
  metal(d,(7,10,56,17),'gray','edge','deep',3);toolbox(d,37,39,16,11);foot(d,12,83,4,6);foot(d,48,83,4,6)
 elif k==5:
  rack(d,5,10,58,87,2,False);screen(d,md,10,16,24,24,'code');screen(d,md,36,18,17,22,'grid');keyboard(d,15,45,32)
  inset(d,(10,58,52,78),'petrol','deep','edge');glow(d,md,(13,61,17,63),'teal');ln(d,[(43,57),(58,57),(58,79)],'wine',2);vents(d,26,63,46,74)
 elif k==6:
  rack(d,5,6,58,86,3,False)
  for x in (17,38):
   limb(d,(x,13),(x+5,23),(x,32),False,True)
   ell(d,(x-5,39,x+6,52),'ink');ell(d,(x-3,41,x+4,49),'gray');rect(d,(x-3,44,x+4,46),'night')
   limb(d,(x,59),(x-3,70),(x+3,82),True)
 elif k==7:
  # Original compact service cylinder: asymmetrical offset crown + four articulated low feet,
  # side vents and worn ivory/petrol casing; neither symbols nor source-character geometry.
  metal(d,(12,74,53,89),'plum','edge','deep',3)
  for x,y in [(12,62),(43,62),(19,77),(36,77)]:
   ln(d,[(x+3,y-8),(x,y),(x+3,y+5)],'deep',5);ln(d,[(x+3,y-8),(x,y),(x+3,y+5)],'gray',2)
   panel(d,(x-3,y+3,x+8,y+10),'gray','edge','deep',3,'lav')
  cylinder(d,18,39,46,78,'cream')
  rect(d,(19,51,24,69),'petrol');rect(d,(39,52,44,70),'petrol');inset(d,(27,54,36,70),'gray','shadow','edge');vents(d,29,58,34,66,'deep',3)
  ell(d,(17,29,47,51),'ink');ell(d,(19,30,45,49),'cream');poly(d,[(21,35),(28,31),(41,32),(44,38),(37,40),(25,39)],'petrol')
  rect(d,(29,33,37,35),'bluegray');rect(d,(38,42,41,44),'gray');rect(d,(25,45,30,46),'deep')
  for x,y in [(23,53),(42,58),(27,72),(38,74),(21,34)]:ln(d,[(x,y),(x+2,y)],'gray')
 finish('H',k,im,m)
# X: a native 64px interior section of the T06 workshop roof chosen on the 32px grid.
roofsrc=next(R.rglob('lumen_bld_01_workshop_roof.png'))
source=Image.open(roofsrc).convert('RGBA');crop_box=(96,32,160,96)
intact=source.crop(crop_box);assert intact.size==(64,64) and intact.getextrema()[3]==(255,255)
hole=[(16,20),(24,15),(29,17),(35,11),(40,18),(48,17),(46,26),(53,30),(48,37),(50,43),(41,45),(37,52),(30,46),(24,49),(21,42),(14,39),(17,32),(10,27)]
damaged=intact.copy();d=ImageDraw.Draw(damaged);poly(d,[(x+(x-32)//7,y+(y-32)//7) for x,y in hole],'shadow');poly(d,hole,'ink')
inner=[(int(32+(x-32)*.82),int(32+(y-32)*.82)) for x,y in hole];poly(d,inner,None)
for x,y in hole[::2]:ln(d,[(x,y),(x+(x-32)//4,y+(y-32)//4)],'deep')
for x,y in [(18,19),(39,17),(49,29),(40,46),(24,46),(15,33)]:ln(d,[(x,y),(x+2,y+1),(x+4,y)],'mauve')
opening,od=make();poly(od,[(x+(x-32)//7,y+(y-32)//7) for x,y in hole],'shadow');poly(od,hole,'ink');poly(od,inner,None)
for x,y in [(18,19),(39,17),(49,29),(40,46),(24,46),(15,33)]:ln(od,[(x,y),(x+2,y+1),(x+4,y)],'mauve')
debris,dd=make()
for x,y,w,h in [(11,13,9,5),(39,11,7,8),(19,45,10,7),(49,39,8,6),(33,29,5,4),(44,51,6,5),(12,30,6,4),(29,54,4,3)]:
 poly(dd,[(x,y+2),(x+w//2,y),(x+w,y+h-2),(x+w-3,y+h),(x+1,y+h)],'deep');poly(dd,[(x+1,y+2),(x+w//2,y+1),(x+w-1,y+h-2),(x+2,y+h-1)],'gray');ln(dd,[(x+1,y+2),(x+w//2,y+1)],'lav')
for k,im in enumerate([intact,damaged,opening,debris]):finish('X',k,im,anchor=(32,63),kind='roof_overlay')
# Export canonical atlas, independent native pixels and masks/states.
assert len(assets)==124
(P/'emissive/states').mkdir(exist_ok=True);(P/'emissive/masks').mkdir(exist_ok=True)
def uid(f,k):return f'LUM-T14-{f}-{k:02}'
def basename(f,k):return f'{uid(f,k)}_{names[f][k]}.png'
def rel(f,k):return ('tiles/' if f=='A' else 'complements/' if f=='X' else f'sprites/{f}/')+basename(f,k)
reg=[];depth=[];coll=[];em=[];emitters=[];atlases={};maskatlases={}
for f in files:
 w,h=sizes[f];n=len(names[f]);nc=cols[f];nr=n//nc
 at=blank(w*nc,h*nr);mat=blank(w*nc,h*nr)
 for k in range(n):
  im=assets[f,k];at.paste(im,(k%nc*w,k//nc*h))
  if (f,k) in masks:mat.paste(masks[f,k],(k%nc*w,k//nc*h))
 save(at,P/'atlas'/files[f]);atlases[f]=at
 if mat.getbbox():
  maskatlases[f]=f'emissive/lumen_t14_{f.lower()}_emissive.png';save(mat,P/maskatlases[f])
for f,k in assets:
 im=assets[f,k];w,h=sizes[f];path=P/rel(f,k);path.parent.mkdir(exist_ok=True,parents=True);save(im,path)
 a,fp,kind=supports[f,k];x,y,X,Y=im.getbbox()
 if f=='A':fp=None
 if f=='C' and k==7:fp=[1,5,62,54];a=(32,58)
 if f=='H' and k==7:fp=[12,74,42,16];a=(32,88)
 if f in 'GH' and k!=7:fp=[x,max(y,Y-12),X-x,min(12,Y-y)]
 if f in 'BCD' and k in (1,7) and f=='B':fp=None;kind='surface_prop'
 if f=='E':fp=None
 if f=='F':fp=None
 if f=='X':fp=None
 state='off_only_environmental' if f=='H' and k in (0,1,2,3,6,7) else 'damaged_inactive' if (f,k)==('D',15) else 'static'
 rec={'id':uid(f,k),'family':f,'local_index':k,'resource':names[f][k],'atlas':f'atlas/{files[f]}' if f in files else None,'rect_xywh':[k%cols[f]*w,k//cols[f]*h,w,h] if f in files else [0,0,w,h],'file':rel(f,k),'size_px':[w,h],'visual_bbox_xyxy_exclusive':[x,y,X,Y],'anchor_px':list(a),'category':kind,'recommended_footprint_xywh':list(fp) if fp else None,'state':state,'energy_dependency':'none','runtime_sprite':True}
 if (f,k) in masks:
  mp=f'emissive/masks/{basename(f,k)}';op=f'emissive/states/{basename(f,k).replace(".png","_off.png")}'
  save(masks[f,k],P/mp);save(off[f,k],P/op)
  rec.update(state='powered_default',energy_dependency='emergency_bus_optional' if (f,k)==('F',14) else 'local_power',emissive_mask=mp,off_sprite=op)
  b=masks[f,k].getbbox();cen=[round((b[0]+b[2]-1)/2,1),round((b[1]+b[3]-1)/2,1)]
  c='red' if (f,k)==('F',14) else 'amber' if (f,k) in [('F',13),('D',7),('D',0),('C',11)] else 'ice' if (f,k)==('F',12) else 'teal'
  radius=76 if f=='F' and k in (12,13) else 45 if f in 'CGHD' else 32
  intensity=.65 if f=='F' and k in (12,13) else .34 if f in 'CGHD' else .24
  em.append({'id':uid(f,k),'base':rel(f,k),'mask':mp,'off_sprite':op,'mask_atlas':maskatlases[f],'rect_xywh':rec['rect_xywh'],'visible_pixel_count':int((rgba(masks[f,k])[:,:,3]>0).sum()),'bbox_xyxy_exclusive':list(b),'encoding':'white RGB, binary alpha; use sprite RGB for emission color','exact_source_pixel_positions':True,'states':['powered','off']})
  emitters.append({'id':uid(f,k),'mask':mp,'center_px':cen,'suggested_color':'#'+''.join(f'{v:02x}' for v in pal[c]),'suggested_radius_world_px':radius,'suggested_intensity':intensity,'composition':'surface emission + separate local light buffer','energy_dependency':rec['energy_dependency'],'source_mask_suggestion':'LUM-T12-A-00','state':'powered','suggestions_only':True})
 reg.append(rec);depth.append({'id':uid(f,k),'anchor_px':list(a),'sort':'world_y' if kind=='floor_object' else 'inherit_parent' if kind=='surface_prop' else kind,'support_rect_xywh':list(fp) if fp else None,'visual_bbox_xyxy_exclusive':[x,y,X,Y]})
 coll.append({'id':uid(f,k),'hint_rect_xywh':list(fp) if fp else None,'blocking_default':False if not fp else 'integration_decision','note':'Sugestão local; não é colisão efetiva. Não usar toda a caixa visual.'})
fammeta={f:{'atlas':f'atlas/{files[f]}','cell_px':list(sizes[f]),'grid':[cols[f],len(names[f])//cols[f]],'dimensions':list(atlases[f].size),'count':len(names[f]),'margin':0,'spacing':0} for f in files}
fammeta['X']={'atlas':None,'cell_px':[64,64],'count':4,'independent':True}
js(P/'metadata/TILE_REGISTRY_LUM_T14.json',{'version':'1.0','resource_count':124,'families':fammeta,'gid_assignment':'deferred','coordinates':'top-left, x right, y down, local indices zero-based, rect XYWH, bbox XYXY exclusive','resources':reg})
js(P/'metadata/DEPTH_ANCHORS_LUM_T14.json',{'version':'1.0','coordinate_system':'native local pixels','passes':['floor','wall grid','floor objects y-sorted','surface props inherit parent','wall fixtures','roof overlay','runtime light buffer'],'anchors':depth})
js(P/'metadata/COLLISION_HINTS_LUM_T14.json',{'status':'artistic_hints_only','grid_px':32,'no_map_changes':True,'hints':coll})
js(P/'metadata/EMISSIVE_MASKS_LUM_T14.json',{'version':'1.0','mask_count':len(em),'masks':em,'blend_note':'sample nearest; mask alpha at exact authored emission pixels; no global light baked'})
js(P/'metadata/LIGHT_EMITTERS_LUM_T14.json',{'version':'1.0','suggestions_only':True,'emitters':emitters})
# References used, no copies of old runtime atlases in the new package.
prev=Path('LUM-T13/atlas')
wallfile=prev/'lumen_interior_walls_13b.png';doorfile=prev/'lumen_interior_doors_13c.png'
wallat=Image.open(wallfile).convert('RGBA');doorat=Image.open(doorfile).convert('RGBA')
def wc(k):return wallat.crop((k%8*32,k//8*32,k%8*32+32,k//8*32+32))
def dc(k):return doorat.crop((k%4*32,k//4*64,k%4*32+32,k//4*64+64))
def font(sz=22,bold=False):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',sz)
def textdraw(d,xy,t,sz=17,c=(224,220,226),bold=False):d.text(xy,t,font=font(sz,bold),fill=c)
def enlarge(im,scale):return im.resize((im.width*scale,im.height*scale),Image.Resampling.NEAREST)
def checker(size,step=8):
 im=Image.new('RGBA',size,(31,30,42,255));d=ImageDraw.Draw(im)
 for y in range(0,size[1],step):
  for x in range(0,size[0],step):
   if (x//step+y//step)%2:rect(d,(x,y,min(size[0]-1,x+step-1),min(size[1]-1,y+step-1)),(45,43,55,255))
 return im
def sheet(im,s=3):
 b=checker(im.size);b.alpha_composite(im);return enlarge(b,s)
# Genuine reference comparison for Ion. Character appears in diagnostic preview only.
ion_sha=[];ion_info=[]
ionpanel=Image.new('RGBA',(64*4,64*2),(21,21,34,255))
for k in range(8):
 p=Path(f't14_reference_ion/ion_hover_{k}.png');raw=p.read_bytes();blob=hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
 src=Image.open(p).convert('RGBA');assert src.size==(72,58)
 drawsz=src.resize((65,58),Image.Resampling.NEAREST);b=drawsz.getbbox()
 bb=(b[0]-1,b[1]-1,b[2]-1,b[3]-1);assert 4<=bb[0] and 8<=bb[1] and bb[2]<=60 and bb[3]<=52
 pp=assets['C',7].copy();pp.alpha_composite(drawsz,(-1,-1))
 ionpanel.alpha_composite(pp,(k%4*64,k//4*64))
 ion_info.append({'frame':k,'source':p.name,'git_blob_sha1':blob,'native_px':[72,58],'render_px':[65,58],'visible_bbox_in_platform':list(bb),'pad_rect_xywh':[4,8,56,44],'comparison_translation_px':[-1,-1],'fits':True})
(P/'previews/assembly_tests').mkdir(exist_ok=True);(P/'previews/demonstrations').mkdir(exist_ok=True)
save(enlarge(ionpanel,3),P/'previews/assembly_tests/encaixe_ion_8_frames.png')
js(P/'validation/ION_FIT_CHECK.json',{'source':'Mateus-Campos-Cruz/Blackout main assets/sprites/ion_hover_0.png .. ion_hover_7.png, game.js hover render 65x58','test':'8 bbox checks with original sprites rendered at 65x58 nearest; demonstration only','frames':ion_info,'limitations':'laser render width 72 not validated; no gameplay or landing test'})
# Demonstrations: exact T14 assets + original T13 walls/door, local compositing only.
class Room:
 def __init__(self,name,nx,ny,floor):
  self.name=name;self.nx=nx;self.ny=ny;self.w=nx*32;self.h=ny*32;self.floor=floor;self.regions=[];self.entries=[];self.walls=[];self.door=(nx//2,ny-1)
 def zone(self,x0,y0,x1,y1,k):self.regions.append((x0,y0,x1,y1,k))
 def add(self,f,k,x,y,layer=None,sort=None):
  im=assets[f,k];b=im.getbbox();assert x+b[0]>=0 and y+b[1]>=0 and x+b[2]<=self.w and y+b[3]<=self.h,(self.name,f,k,x,y,b)
  if layer is None:layer=1 if f=='E' else 2 if f=='F' else 0
  a=supports[f,k][0]
  self.entries.append({'family':f,'index':k,'id':uid(f,k),'position_px':[x,y],'layer':layer,'mount_override':'ceiling_at_visual_location' if f=='F' and k in (12,13) and y>32 else None,'sort_y':y+a[1] if sort is None else sort})
 def render(self,powered=True,emergency=False):
  fm=blank(self.w,self.h)
  for x,y in product(range(self.nx),range(self.ny)):
   k=self.floor
   for x0,y0,x1,y1,i in self.regions:
    if x0<=x<=x1 and y0<=y<=y1:k=i
   fm.paste(assets['A',k],(x*32,y*32))
  base=blank(self.w,self.h);base.paste(fm.crop((16,16,self.w-16,self.h-16)),(16,16))
  dx,dy=self.door;base.paste(fm.crop((dx*32,dy*32,dx*32+32,dy*32+32)),(dx*32,dy*32))
  walls=[]
  for y in range(self.ny):
   for x in range(self.nx):
    if (x,y)==self.door:continue
    if y==0:k=9 if x==0 else 10 if x==self.nx-1 else 0
    elif y==self.ny-1:k=8 if x==0 else 11 if x==self.nx-1 else 30 if x==dx-1 else 28 if x==dx+1 else 1
    elif x in (0,self.nx-1):k=2 if x==0 else 3
    else:continue
    base.alpha_composite(wc(k),(x*32,y*32));walls.append({'id':f'LUM-T13-B-{k:02}','grid':[x,y]})
  base.alpha_composite(dc(10),(dx*32,dy*32-32));walls.append({'id':'LUM-T13-C-10','grid':[dx,dy],'top_left':[dx*32,dy*32-32]});self.walls=walls
  lighting=[];emmap=blank(self.w,self.h)
  for en in sorted(self.entries,key=lambda v:(v['layer'],v['sort_y'])):
   f,k=en['family'],en['index'];x,y=en['position_px'];im=assets[f,k]
   live=powered or (emergency and (f,k)==('F',14))
   if (f,k) in masks:
    if live:lighting.append((f,k,x,y))
    else:im=off[f,k]
   base.alpha_composite(im,(x,y))
   # replace emissive contribution in overlapped areas with visible topmost sprite.
   cut=blank(*im.size);ma=rgba(cut)
   if (f,k) in masks and live:
    ma=rgba(im).copy();ma[:,:,3]=rgba(masks[f,k])[:,:,3]
   else:ma=rgba(cut)
   sub=emmap.crop((x,y,x+im.width,y+im.height));sa=rgba(sub).copy();iv=rgba(im)[:,:,3]>0;sa[iv]=ma[iv];emmap.paste(Image.fromarray(sa,'RGBA'),(x,y))
  # fixed baseline for all states, plus local lighting from delivered emitter metadata
  arr=rgba(base).copy();rgb=arr[:,:,:3].astype(float)/255
  amb=np.array([.56,.58,.69]);light=np.zeros((self.h,self.w,3));yy,xx=np.mgrid[:self.h,:self.w]
  for f,k,x,y in lighting:
   e=next(i for i in emitters if i['id']==uid(f,k));cx,cy=e['center_px'];r=e['suggested_radius_world_px'];c=np.array(fmt(e['suggested_color'][1:]))/255
   g=np.maximum(0,1-np.sqrt((xx-x-cx)**2+(yy-y-cy)**2)/r)**1.6
   light+=g[:,:,None]*(.42+c*.58)*e['suggested_intensity']*1.85
  new=np.clip(rgb*(amb+light),0,1);ea=rgba(emmap);visible=ea[:,:,3]>0;new[visible]=np.maximum(new[visible],rgb[visible]*.96)
  arr[:,:,:3]=np.round(new*255).astype('uint8')
  return Image.fromarray(arr,'RGBA'),base
work=Room('oficina_matteo',19,12,6)
work.zone(1,1,8,5,12);work.zone(10,1,17,6,3);work.zone(10,7,17,10,7);work.zone(1,7,8,10,9)
# programming station and shelving at left; humanoid assembly and spare parts at right
for f,k,x,y in [('C',0,37,29),('C',1,108,29),('C',15,183,30),('G',2,248,16),('G',0,37,104),('C',3,108,122),('C',4,181,122),('C',8,37,211),('C',13,108,219),('C',7,189,218),('H',0,327,31),('H',1,393,31),('H',2,459,31),('H',3,525,30),('H',4,330,142),('H',5,402,141),('H',6,477,141),('H',7,526,241),('C',6,331,247),('C',14,405,247),('D',7,475,247),('E',0,116,151),('E',3,155,152),('E',5,203,149),('E',12,125,246),('E',1,430,276),('E',9,351,197)]:work.add(f,k,x,y)
for k,x,y in [(13,47,1),(13,145,1),(13,255,1),(13,340,1),(13,476,1),(14,557,1),(9,1,151),(2,188,1),(15,1,82),(13,193,188),(13,369,111),(13,472,223)]:work.add('F',k,x,y)
market=Room('mercado_lumen',15,10,0);market.zone(1,1,13,2,1);market.zone(11,3,13,8,2)
for f,k,x,y in [('B',5,39,30),('B',5,111,30),('B',10,186,30),('B',3,261,28),('B',11,337,30),('B',3,38,113),('B',2,110,113),('B',4,218,112),('B',3,289,113),('B',6,367,113),('B',0,36,218),('B',1,48,193),('B',7,84,198),('B',9,99,217),('B',14,336,216),('B',15,398,215),('E',17,124,237),('E',18,390,238)]:market.add(f,k,x,y)
for x in (58,152,246,340,408):market.add('F',12,x,1)
electronics=Room('loja_eletronicos',15,10,1);electronics.zone(1,1,13,5,13)
for f,k,x,y in [('B',12,37,30),('B',13,110,30),('G',2,190,18),('B',6,263,30),('B',11,338,30),('B',8,40,126),('B',9,57,181),('B',13,149,116),('B',6,263,120),('B',12,368,120),('B',0,36,220),('B',7,71,197),('B',1,39,195),('C',10,344,221),('C',12,407,222),('E',5,54,148),('E',11,162,149)]:electronics.add(f,k,x,y)
for x in (45,146,245,341,411):electronics.add('F',12,x,1)
deposit=Room('deposito_industrial',16,11,3);deposit.zone(1,1,14,3,14);deposit.zone(1,8,14,9,11);deposit.zone(9,4,14,7,8)
for f,k,x,y in [('G',0,37,18),('G',5,107,18),('G',1,177,18),('D',6,252,38),('D',0,324,38),('D',8,396,38),('D',13,37,132),('D',13,111,132),('D',1,184,132),('D',3,262,132),('D',2,334,132),('D',15,408,132),('D',4,37,223),('D',5,111,223),('D',14,184,223),('D',7,335,223),('D',12,408,223),('E',15,252,276),('E',13,125,268)]:deposit.add(f,k,x,y)
for x in (45,146,245,341,443):deposit.add('F',13,x,1)
deposit.add('F',14,1,149);deposit.add('F',14,475,193)
demos=[]
for room,on,emergency,label,file in [(work,True,False,'Oficina de Matteo • energia ativa','01_oficina_ativa'),(work,False,False,'Oficina de Matteo • apagão','02_oficina_apagao'),(market,True,False,'Pequeno mercado de Lúmen','03_mercado'),(electronics,True,False,'Loja de eletrônicos','04_eletronicos'),(deposit,True,False,'Depósito industrial','05_deposito')]:
 im,base=room.render(on,emergency);save(im,P/'previews/demonstrations'/f'{file}_native.png');save(enlarge(im,2),P/'previews/demonstrations'/f'{file}_2x.png')
 demos.append((label,im,room,on,file))
 js(P/'previews/demonstrations'/f'{file}_composition.json',{'conceptual_layout':True,'game_integration':False,'pixel_size':[room.w,room.h],'powered':on,'floor_default':uid('A',room.floor),'floor_regions':[{'grid_rect_inclusive':list(r[:4]),'id':uid('A',r[4])} for r in room.regions],'previous_walls_and_door':room.walls,'objects':room.entries})
# roof comparison: exact delivered roof asset and same underlying T14 floor/props.
roofscene=[]
for state in (0,1):
 b=blank(128,128)
 for x,y in product(range(4),range(4)):b.paste(assets['A',6],(x*32,y*32))
 b.alpha_composite(assets['E',23],(48,48))
 for x,y in product((0,64),(0,64)):b.alpha_composite(assets['X',0],(x,y))
 # single overlaid patch in right lower quadrant; all surrounding pieces unchanged
 b.paste(assets['A',6],(32,32));b.paste(assets['A',6],(64,32));b.paste(assets['A',6],(32,64));b.paste(assets['A',6],(64,64))
 if state: b.alpha_composite(assets['X',3],(32,32))
 b.alpha_composite(assets['X',state],(32,32));roofscene.append(b)
save(enlarge(roofscene[0],3),P/'previews/demonstrations/06_telhado_intacto_3x.png');save(enlarge(roofscene[1],3),P/'previews/demonstrations/07_telhado_danificado_3x.png')
# Atlas and demo boards (checker only in previews; runtime clean and transparent).
for f,at in atlases.items():save(sheet(at,3),P/'previews'/files[f].replace('.png','_preview_3x.png'))
for f,p in maskatlases.items():save(sheet(Image.open(P/p).convert('RGBA'),3),P/'previews'/f'emissive_{f.lower()}_preview_3x.png')
atlasboard=Image.new('RGB',(1650,1730),(23,23,33));d=ImageDraw.Draw(atlasboard)
textdraw(d,(24,16),'BLACKOUT  /  LUM-T14',32,bold=True);textdraw(d,(26,58),'ATLAS PRINCIPAIS  •  120 RECURSOS + 4 COMPLEMENTOS  •  2× NEAREST',17,c=(150,177,185))
layouts={'A':(26,105),'B':(324,105),'C':(864,105),'D':(26,680),'E':(566,680),'F':(1110,680),'G':(26,1240),'H':(566,1240)}
for f,(x,y) in layouts.items():
 textdraw(d,(x,y),f'T14-{f}  /  '+{'A':'PISOS','B':'COMERCIAL','C':'OFICINA','D':'INDUSTRIAL','E':'OBJETOS','F':'INFRAESTRUTURA','G':'ESTRUTURAS','H':'ROBÓTICA'}[f],19,bold=True)
 atlasboard.paste(sheet(atlases[f],2).convert('RGB'),(x,y+29))
textdraw(d,(1110,1050),'COMPLEMENTOS / TELHADO',18,bold=True)
for k in range(4):atlasboard.paste(sheet(assets['X',k],2).convert('RGB'),(1110+(k%2)*145,1085+(k//2)*145))
save(atlasboard.convert('RGBA'),P/'previews/PRANCHA_ATLAS_LUM_T14.png')
# Separate native-sized demo board with equal-scale workshop side by side.
board=Image.new('RGB',(1320,1220),(22,22,32));d=ImageDraw.Draw(board)
textdraw(d,(24,18),'BLACKOUT  /  LUM-T14',31,bold=True);textdraw(d,(25,62),'PROPOSTAS DE INTERIORES  •  COMPOSIÇÃO NÃO CANÔNICA  •  LUZ EM CAMADA SEPARADA',16,c=(150,177,185))
for (label,im,room,on,file),(x,y) in zip(demos,[(24,105),(660,105),(24,530),(520,530),(24,900)]):
 textdraw(d,(x,y),label,18,bold=True);b=Image.new('RGBA',im.size,(14,15,24,255));b.alpha_composite(im);board.paste(b.convert('RGB'),(x,y+28))
textdraw(d,(600,900),'Impacto no telhado • comparação',18,bold=True)
for j in (0,1):
 b=enlarge(roofscene[j],2);board.paste(b.convert('RGB'),(600+j*275,930));textdraw(d,(600+j*275,1192),['Intacto','Danificado'][j],15)
# extend board height for deposit
if board.height<1280:
 # preserve all content including deposit lower area by recompose extended
 out=Image.new('RGB',(1320,1300),(22,22,32));out.paste(board,(0,0));im=demos[-1][1];b=Image.new('RGBA',im.size,(14,15,24,255));b.alpha_composite(im);out.paste(b.convert('RGB'),(24,928));board=out
save(board.convert('RGBA'),P/'previews/PRANCHA_DEMONSTRACOES_LUM_T14.png')
# Source manifest / compatibility
roofsha=sha(roofsrc)
compat=f"""# Compatibilidade de recursos — LUM-T14 v1.0

## Referências efetivamente utilizadas
- LUM-T01–T12: paleta amostrada dos PNGs runtime disponíveis em ref_unpacked e atlas T12. Cores da nova produção constam na paleta histórica; sem reedição dos anteriores.
- LUM-T13: paredes e divisórias modulares B00–B03, B08–B11, B28, B30; porta aberta C10. Atlas de paredes SHA-256 `{sha(wallfile)}`; atlas de portas SHA-256 `{sha(doorfile)}`. Cenas usam recortes reais source, não cópias de runtime. O registro T13 é a autoridade para encaixes e portas.
- LUM-T06: `{roofsrc.relative_to(R)}`, 192×160 RGBA; X00 é recorte nativo XYWH [96,32,64,64], SHA-256 da fonte `{roofsha}`. X01 conserva borda de 1 pixel e dimensões, com abertura interna alfa 0; X02 é aro de impacto transparente independente; X03 é detrito isolado. A telha usa a malha visível de 16 px do telhado T06 e footprint modular 64 px. Teste visual de repetição não equivale a encaixe de fachada ou colisão; posição no mapa e evento narrativo pendentes.
- Íon: sprites originais hover 0–7 recuperados do repositório Mateus-Campos-Cruz/Blackout, branch main. Arquivos de referência são 72×58; game.js desenha 65×58 no estado hover. O pad C07 tem região de encaixe [4,8,56,44] e a comparação com os oito quadros manteve o tamanho renderizado. O personagem aparece somente na prévia de verificação; nenhum sprite de personagem está em runtime T14. O estado laser de 72 px e comportamento de pouso não foram testados. Veja ION_FIT_CHECK.json.
- T14-H: humanoides e pequeno robô são equipamentos ambientais desligados, não personagens novos com comportamento ou papel canônico. O pequeno robô utiliza carcaça cilíndrica original, quatro apoios baixos articulados, coroa assimétrica, branco envelhecido/azul-petróleo e indicadores apagados; não replica R2-D2. Estágio H05 é equipamento de diagnóstico, com máscara separada; outros H não emitem.
- Grade 32 px; B/C/D 2×2, G/H 2×3. Âncoras pixel-locais e colisões apenas sugeridas. Parede/fixture e objeto de superfície não são bloqueios de piso por omissão.
- As máscaras são neutras em RGB com alfa binário; variantes desligadas alteram exclusivamente pixels selecionados. Motor define luz, ativação, cor, intensidade e energia.
- Nenhum GID global, mapa, código, cânone ou pacote anterior modificado. Sem testes de Tiled/Canvas; demonstrações são montagens estáticas de pixel art, iluminação num buffer local. A planta da oficina não é canônica.
"""
(P/'metadata/ASSET_COMPATIBILITY_LUM_T14.md').write_text(compat,encoding='utf-8')
js(P/'originals/NATIVE_SOURCE_MANIFEST.json',{'method':'native pixel art geometry authored at final dimensions; no conceptual resizing','resource_count':124,'roof_source_crop_xywh':[96,32,64,64],'palette_rgb':pal,'prior_sources':{'t13_wall_sha256':sha(wallfile),'t13_door_sha256':sha(doorfile),'t06_roof_sha256':roofsha},'independent_assets':'tiles/, sprites/, complements/ are canonical native masters','source_script':'originals/native_art_source.py (authoring source; requires prior references to regenerate previews)'})
# Copy authoring source; not game code.
import shutil
shutil.copyfile(__file__,P/'originals/native_art_source.py')
print('Generated',len(reg),'assets',len(em),'emissive masks',len(atlases),'atlases')
