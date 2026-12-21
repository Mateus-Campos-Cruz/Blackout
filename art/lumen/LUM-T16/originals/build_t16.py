from PIL import Image, ImageDraw, ImageFont, ImageChops
from pathlib import Path
from collections import Counter
import json, hashlib, math, zipfile, random, shutil
import numpy as np

P=Path('LUM-T16')
R=Path('t16_refs')
for name in ['originals','spritesheets','frames','portraits','metadata','previews','validation','approved']:
 (P/name).mkdir(exist_ok=True,parents=True)
W,H=64,80
ANCHOR=(32,73) # explicit constant bottom-contact point, exclusive coordinate
DIRECTIONS=['south','west','east','north']
ANIMS={'idle':(0,2,[650,650],True),'walk':(2,4,[135,135,135,135],True),'talk':(6,2,[360,440],True)}
def save(im,path):
 im.save(path,'PNG',optimize=True)
def write_json(path,obj):
 path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def rgb(h):return '#'+h if len(h)==6 else h
def ctuple(h):return tuple(bytes.fromhex(h.lstrip('#')))
def ramp(*h):return tuple(rgb(i) for i in h)
I='#211a2a'; INK='#211b2b'; BOOT=ramp('281f2b','383342','51505b','77717c')
SILVER=ramp('353343','555264','8d859b','c1b3c3')
BLUE=ramp('26303e','344957','4b6471','75848c')
C={
 'maia': dict(id='NPC-01',slug='maia',label='Maia',role='moradora narrativa — proposta visual',hair='bob',skin=ramp('774359','9c6456','df9c79','f2bb97'),hairc=ramp('2b1c3d','442b51','674363','8c637f'),cloth=ramp('392a49','673d6c','8e64b8','b082c5'),accent=ramp('303c5b','4b5c83','78a0ad','9bc2b9'),pants=ramp('292633','433648','62536a','867387'),height=0,head=0,body=0,feature='maia',desc='cabelo escuro ameixa, pele quente, casaco violeta e pequeno fecho azul-petróleo; preserva as cores do protótipo',gest='right'),
 'resident_a': dict(id='NPC-02',slug='resident_a',label='Morador adulto',role='habitante da Rua 9',hair='curls',skin=ramp('452b31','724139','a26b50','c28f68'),hairc=ramp('231d29','362a32','553934','745047'),cloth=ramp('253947','315664','45808a','6ca3a2'),accent=ramp('3c2a2c','764839','b18359','cda475'),pants=ramp('272a39','3b414d','555c64','76767a'),height=-1,head=1,body=1,feature='satchel',desc='cabelo curto crespo, pele escura, jaqueta teal e bolsa de alça física no ombro esquerdo',gest='right'),
 'resident_b': dict(id='NPC-03',slug='resident_b',label='Moradora adulta',role='habitante da Rua 9',hair='bun',skin=ramp('80574e','b68060','e9b68c','f4d0a2'),hairc=ramp('39252e','633537','94503e','b56f4c'),cloth=ramp('4a3430','805f3d','b08755','d2aa71'),accent=ramp('303849','485b69','76929c','a0b0b0'),pants=ramp('302631','503b50','755871','9a7a86'),height=1,head=-1,body=-1,feature='coat',desc='cabelo castanho-acobreado preso, pele clara, sobretudo ocre e bolsa pequena na cintura',gest='left'),
 'elder': dict(id='NPC-04',slug='elder',label='Pessoa idosa',role='moradora antiga do bairro',hair='silver',skin=ramp('654844','a87658','d3a078','ebbf97'),hairc=ramp('413e4c','746f80','aca5b0','d7cdd0'),cloth=ramp('263d40','455c54','71856a','9ca582'),accent=ramp('593341','895361','b07677','d3978d'),pants=ramp('30292d','483d41','65535a','80717a'),height=5,head=0,body=0,feature='glasses',desc='cabelo prateado, óculos, casaco oliva e cachecol vinho, postura ligeiramente inclinada',gest='right'),
 'merchant': dict(id='NPC-05',slug='merchant',label='Comerciante',role='atendimento do mercado',hair='bald',skin=ramp('63423b','9f6950','d2966b','edbe8b'),hairc=ramp('30252c','493237','694841','87624c'),cloth=ramp('473536','724941','a66b55','c88d69'),accent=ramp('30413f','4b6d62','799886','a0b397'),pants=ramp('2a2831','453e46','65595f','87777b'),height=2,head=2,body=3,feature='apron',desc='cabeça raspada com barba curta, silhueta larga, camisa terracota e avental verde acinzentado',gest='right'),
 'technician': dict(id='NPC-06',slug='technician',label='Técnico de eletrônica',role='manutenção tecnológica',hair='undercut',skin=ramp('59403e','8c5a48','c79370','e9b08a'),hairc=ramp('292732','403c44','65515a','8f6b68'),cloth=ramp('293145','374e70','527597','7b9eb4'),accent=ramp('4b353e','815343','c28a52','d9b16b'),pants=ramp('282935','3d4053','596478','7d8a96'),height=-1,head=-1,body=0,feature='tech',desc='corte assimétrico, macacão azul, bolso de ferramentas e protetor auricular no lado esquerdo',gest='left'),
 'industrial_worker': dict(id='NPC-07',slug='industrial_worker',label='Trabalhador industrial',role='infraestrutura e depósitos',hair='helmet',skin=ramp('49303a','794d43','b47b5e','d29e74'),hairc=ramp('25232d','3d2c32','614548','855f52'),cloth=ramp('303b43','53616d','7b8790','aeb5b0'),accent=ramp('634231','9d6736','d6a350','edca74'),pants=ramp('252b35','3e4851','59656e','79848b'),height=-1,head=1,body=2,feature='industrial',desc='capacete âmbar, macacão cinza e tiras refletivas não emissivas, luvas e botas de serviço',gest='right'),
 'community_resident': dict(id='NPC-08',slug='community_resident',label='Integrante da comunidade',role='habitante e cooperação comunitária',hair='braids',skin=ramp('48313a','81503e','ae7454','d29b70'),hairc=ramp('2c202e','49303d','694448','89634e'),cloth=ramp('462d3c','744455','a1636e','c58988'),accent=ramp('283b41','416069','71928f','a3b4a1'),pants=ramp('302b37','4b4057','6a6072','8d7a91'),height=0,head=0,body=-1,feature='scarf',desc='tranças escuras, casaco vinho, lenço verde-petróleo e pequena bolsa utilitária',gest='left')
}
names=list(C)
# Native geometry authoring. Pixel-step contours and discrete four-level shade ramps.
def poly(d,pts,fill,outline=None):
 d.polygon([(int(round(x)),int(round(y))) for x,y in pts],fill=fill,outline=outline)
def rect(d,b,fill):
 x,y,X,Y=map(lambda a:int(round(a)),b)
 if X>=x and Y>=y:d.rectangle((x,y,X,Y),fill=fill)
def line(d,pts,fill,width=1):d.line([(int(round(x)),int(round(y))) for x,y in pts],fill=fill,width=width)
def pix(d,x,y,color):d.point((int(round(x)),int(round(y))),fill=color)
def ell(d,b,fill,outline=None):d.ellipse(tuple(int(round(a)) for a in b),fill=fill,outline=outline)
def tube(d,pts,width,colors):
 # limb of segmented low-res pixels, non-glowing shaded fabric
 line(d,pts,I,width+2);line(d,pts,colors[1],width)
 if width>=5:
  line(d,[(x-1,y) for x,y in pts],colors[2],max(1,width//3))
  line(d,[(x+width//2-1,y) for x,y in pts],colors[0],1)
def stepcolor(a,b):
 return a
class Head:
 # Transform artist-authored polygons to native target coordinates. No raster rescaling.
 def __init__(self,d,cx,ty,sx=1,sy=1):
  self.d=d;self.cx=cx;self.ty=ty;self.sx=sx;self.sy=sy
 def xy(self,x,y):return self.cx+x*self.sx,self.ty+y*self.sy
 def p(self,points,fill,outline=None):poly(self.d,[self.xy(x,y) for x,y in points],fill,outline)
 def r(self,b,fill):
  x,y=self.xy(b[0],b[1]);X,Y=self.xy(b[2],b[3]);rect(self.d,(x,y,X,Y),fill)
 def l(self,points,c,w=1):line(self.d,[self.xy(x,y) for x,y in points],c,w)
 def dot(self,x,y,c):pix(self.d,*self.xy(x,y),c)
 def e(self,b,fill,outline=None):
  x,y=self.xy(b[0],b[1]);X,Y=self.xy(b[2],b[3]);ell(self.d,(x,y,X,Y),fill,outline)
def face(q,a,direction,blink=False,talk=False,portrait=False):
 skin=a['skin'];hair=a['hairc'];cl=a['cloth'];ac=a['accent'];h=a['hair'];s= -1 if direction=='west' else 1
 # head shape: actual silhouette differs per hairstyle, skin geometry separately authored for cardinal view.
 if direction in ('south','north'):
  # Front/back head outline with varied jaw.
  jaw=10+(2 if h in ('bald','curls') else -1 if h=='bun' else 0)
  face_shape=[(-12,5),(-15,10),(-15,21),(-12,27),(-jaw,30),(-5,32),(5,32),(jaw,29),(13,25),(15,20),(15,10),(11,5),(5,3),(-6,3)]
  if direction=='north':
   q.p(face_shape,hair[0],I)
   q.p([(-12,10),(-10,5),(9,5),(13,11),(13,22),(9,29),(-7,30),(-12,23)],hair[1])
   q.p([(-11,9),(-6,5),(5,5),(9,9),(3,15),(-7,14),(-11,20)],hair[2])
   q.p([(-7,27),(-4,30),(4,30),(7,27),(5,33),(-5,33)],skin[1])
  else:
   q.p(face_shape,skin[0],I)
   q.p([(-12,7),(-13,13),(-13,21),(-9,28),(-4,30),(5,30),(10,26),(13,20),(13,12),(10,7),(5,5),(-5,5)],skin[1])
   q.p([(-10,8),(-11,16),(-11,23),(-7,27),(-2,29),(5,28),(9,24),(11,17),(10,9),(4,7),(-5,7)],skin[2])
   q.p([(-11,15),(-10,11),(-7,8),(-2,8),(-4,12),(-8,16),(-10,21)],skin[3])
   q.p([(7,20),(11,17),(12,20),(10,25),(6,28),(0,29),(5,25)],skin[1])
   # ears, facial planes
   q.p([(-16,16),(-13,16),(-12,20),(-13,23),(-16,21)],skin[1],I)
   q.p([(13,16),(16,17),(16,21),(13,23),(12,20)],skin[1],I)
   q.dot(-14,18,skin[3]);q.dot(14,19,skin[2])
   # Eyes are clusters not text; eyebrow shape tuned for archetype.
   eye=18 if h=='bald' else 17
   if h=='silver':eye=18
   q.l([(-10,eye-3),(-7,eye-4),(-3,eye-3)],hair[0],1)
   q.l([(3,eye-3),(7,eye-4),(10,eye-3)],hair[0],1)
   if blink:
    q.l([(-9,eye),(-4,eye)],I);q.l([(4,eye),(9,eye)],I)
   else:
    q.p([(-10,eye),(-8,eye-1),(-4,eye-1),(-3,eye+1),(-5,eye+3),(-9,eye+2)],'#d7c5b6',I)
    q.p([(3,eye+1),(4,eye-1),(8,eye-1),(10,eye),(9,eye+2),(5,eye+3)],'#d7c5b6',I)
    q.r((-7,eye,-5,eye+2),I);q.r((5,eye,7,eye+2),I);q.dot(-7,eye,'#f3d9bb');q.dot(5,eye,'#f3d9bb')
   q.l([(0,eye+1),(-1,eye+5),(1,eye+5)],skin[1]);q.dot(0,eye+3,skin[3]);q.dot(1,eye+5,skin[0])
   q.l([(-3,eye+8),(1,eye+8),(4,eye+7)],skin[0]);q.dot(-1,eye+9,skin[3])
   if talk:q.r((-2,eye+8,2,eye+9),skin[0])
   if h=='bald': # short beard, clear mouth and cheek.
    q.p([(-11,23),(-7,25),(-3,24),(3,24),(7,25),(11,23),(10,28),(5,31),(-5,31),(-10,28)],hair[1])
    q.p([(-7,26),(-3,25),(3,25),(7,26),(4,29),(-4,29)],hair[2]);q.l([(-3,26),(3,26)],hair[0])
   if h=='silver':
    for xx in (-10,9):
     q.l([(xx,22),(xx+1,23)],skin[1]);q.dot(xx-1,21,skin[1])
   if a['feature']=='glasses':
    q.p([(-11,eye-2),(-3,eye-2),(-3,eye+3),(-10,eye+3)],None,'#393842')
    q.p([(3,eye-2),(11,eye-2),(10,eye+3),(3,eye+3)],None,'#393842')
    q.l([(-3,eye),(3,eye)],'#393842');q.dot(-10,eye-1,'#b9b3b4');q.dot(4,eye-1,'#b9b3b4')
   if h=='bob':q.dot(12,24,ac[2]) # single earring; deliberately asymmetric
   if h=='curls':
    q.l([(-2,eye+5),(1,eye+5),(2,eye+4)],skin[0]);q.dot(-2,eye+4,skin[3]);q.l([(-10,eye+4),(-8,eye+4)],skin[1])
    if not blink:q.l([(-9,eye+2),(-5,eye+2)],skin[1]);q.l([(5,eye+2),(9,eye+2)],skin[1])
   if h=='bun':
    q.dot(-9,eye+5,'#c78a76');q.dot(9,eye+5,'#c78a76');q.l([(-3,eye+8),(0,eye+9),(3,eye+8)],skin[0])
   if h=='silver':
    q.l([(-10,eye+5),(-8,eye+6)],skin[1]);q.l([(8,eye+6),(10,eye+5)],skin[1]);q.l([(-5,eye+5),(-6,eye+7)],skin[1]);q.l([(5,eye+5),(6,eye+7)],skin[1])
   if h=='undercut':
    for fx,fy in [(-9,eye+5),(-7,eye+4),(7,eye+4),(9,eye+5)]:q.dot(fx,fy,skin[1])
   if h=='braids':
    q.l([(-4,eye+8),(0,eye+7),(4,eye+8)],skin[0]);q.dot(0,eye+9,skin[3]);q.l([(-10,eye+4),(-8,eye+5)],skin[1])
 else:
  # independently constructed profiles, no image flipping. Physical asymmetry handled below.
  if s==-1:
   pts=[(-12,7),(-16,12),(-16,18),(-17,21),(-16,23),(-15,27),(-10,31),(2,32),(11,25),(14,17),(12,8),(4,4),(-6,4)]
   inner=[(-11,8),(-14,13),(-14,19),(-16,21),(-14,22),(-13,26),(-8,29),(2,30),(9,24),(12,17),(10,9),(3,6),(-5,6)]
   light=[(-12,9),(-13,15),(-13,19),(-15,21),(-11,23),(-10,27),(-4,28),(0,25),(-2,17),(-6,10)]
   q.p(pts,skin[0],I);q.p(inner,skin[1]);q.p(light,skin[2]);q.l([(-14,16),(-12,12),(-8,12)],skin[3])
   q.p([(0,14),(5,14),(7,18),(4,23),(0,23),(-2,19)],skin[1],I);q.l([(1,16),(4,17),(3,20)],skin[2])
   q.l([(-14,15),(-9,14)],hair[0]);q.r((-13,17,-9,20),'#d7c5b6' if not blink else I);q.r((-13,17,-11,20),I);q.dot(-12,17,'#efd8bb')
   q.l([(-15,24),(-11,25)],skin[0]);q.dot(-14,22,skin[3])
   if talk:q.r((-14,24,-11,25),skin[0])
   if a['feature']=='glasses':q.p([(-15,16),(-6,16),(-6,22),(-14,22)],None,'#393842');q.l([(-6,17),(3,18)],'#393842')
  else:
   pts=[(12,7),(16,12),(16,18),(18,21),(16,23),(15,27),(10,31),(-2,32),(-11,25),(-14,17),(-12,8),(-4,4),(6,4)]
   inner=[(11,8),(14,13),(14,19),(17,21),(14,22),(13,26),(8,29),(-2,30),(-9,24),(-12,17),(-10,9),(-3,6),(5,6)]
   light=[(10,9),(12,14),(13,19),(16,21),(11,23),(10,27),(4,28),(0,25),(2,17),(5,10)]
   q.p(pts,skin[0],I);q.p(inner,skin[1]);q.p(light,skin[2]);q.l([(12,16),(11,12),(7,12)],skin[3])
   q.p([(-6,14),(-1,14),(1,18),(-2,23),(-6,23),(-8,19)],skin[1],I);q.l([(-5,16),(-2,17),(-3,20)],skin[2])
   q.l([(9,14),(14,15)],hair[0]);q.r((9,17,13,20),'#d7c5b6' if not blink else I);q.r((11,17,13,20),I);q.dot(12,17,'#efd8bb')
   q.l([(11,25),(15,24)],skin[0]);q.dot(14,22,skin[3])
   if talk:q.r((11,24,14,25),skin[0])
   if a['feature']=='glasses':q.p([(6,16),(15,16),(14,22),(6,22)],None,'#393842');q.l([(-3,18),(6,17)],'#393842')
   if h=='bob':pass
  if h=='bob' and s==-1:q.dot(3,23,ac[2])
  if h=='bald':
   q.p([(s*4,23),(s*11,25),(s*15,24),(s*11,29),(s*4,31),(-s*2,30),(-s*3,26)],hair[1])
   q.l([(s*5,28),(s*10,27)],hair[2])
 # hair / helmet overlay. All four views drawn from a common style but orientation-specific contours.
 front=direction=='south';back=direction=='north';profile=not(front or back)
 if h=='helmet':
  shape=[(-17,12),(-17,7),(-14,3),(-9,0),(8,0),(14,4),(17,8),(17,12),(20,14),(19,17),(-19,17),(-20,15)]
  if profile:shape=[(-17,11),(-15,4),(-9,0),(7,0),(14,4),(17,9),(18,12),(s*21,13),(s*21,16),(-s*17,16)]
  q.p(shape,ac[0],I);q.p([(-15,10),(-14,6),(-9,2),(7,2),(12,5),(15,10),(13,12),(-14,12)],ac[2])
  q.p([(-9,3),(-4,1),(3,1),(8,3),(6,9),(2,11),(-3,8)],ac[3])
  q.l([(-15,12),(-8,13),(12,13),(17,12)],ac[1],2);q.p([(-19,14),(19,14),(17,16),(-17,16)],ac[1])
  q.r((-5,5,3,6),ac[1]);q.dot(-10,5,ac[3]);q.dot(12,9,ac[1])
  if front:q.r((-4,13,4,15),'#cec7a1');q.r((-1,13,1,15),'#69685e')
  if back:q.r((-6,12,6,15),BLUE[0]);q.r((-3,13,3,14),SILVER[2])
  if profile:q.l([(s*13,5),(s*16,11),(s*16,13)],ac[1],1)
 elif h=='bald':
  if back:
   q.p([(-12,8),(-8,4),(8,4),(12,8),(13,16),(10,24),(4,28),(-5,28),(-11,24),(-13,17)],skin[1],I)
   q.p([(-10,9),(-6,5),(6,5),(10,9),(10,17),(6,24),(-5,25),(-9,20)],skin[2]);q.l([(-9,12),(-4,7),(4,7)],skin[3],2)
   q.p([(-12,20),(-7,23),(-3,25),(4,25),(12,20),(12,25),(7,29),(-6,29),(-12,25)],hair[1])
  else:
   q.p([(-14,12),(-10,8),(-6,5),(7,5),(11,8),(13,12),(12,15),(10,11),(6,8),(-6,8),(-10,11),(-12,16)],skin[1])
   q.l([(-9,8),(-4,6),(4,6),(8,8)],skin[3],1)
   q.r((-14,12,-13,18),hair[1]);q.r((13,12,14,18),hair[1])
 elif h=='bob':
  if front:
   q.p([(-16,27),(-18,18),(-18,10),(-15,5),(-10,1),(-2,-1),(7,0),(14,4),(17,9),(18,19),(17,28),(12,31),(10,25),(12,20),(12,12),(7,10),(3,9),(-1,12),(-6,14),(-12,13),(-12,23),(-10,29),(-14,30)],hair[0],I)
   q.p([(-16,12),(-14,6),(-8,2),(0,1),(8,3),(12,7),(9,9),(3,8),(-3,11),(-9,12),(-12,13),(-15,22)],hair[1])
   q.p([(-13,8),(-8,4),(-1,3),(5,4),(0,6),(-8,8),(-11,12)],hair[2])
   q.l([(-14,11),(-15,18),(-13,25)],hair[2]);q.l([(12,10),(15,17),(14,24)],hair[1],2);q.l([(-8,5),(-1,4),(3,5)],hair[3])
  elif back:
   q.p([(-17,10),(-14,4),(-8,0),(6,0),(13,3),(17,9),(18,21),(16,29),(9,33),(2,31),(-5,32),(-13,30),(-17,23)],hair[0],I)
   q.p([(-15,9),(-10,3),(7,3),(13,8),(15,17),(13,26),(9,29),(-9,28),(-14,23)],hair[1])
   q.p([(-13,9),(-6,4),(2,4),(0,10),(-7,14),(-10,22),(-13,21)],hair[2])
   q.l([(-7,7),(-11,15),(-11,25)],hair[3]);q.l([(5,6),(8,13),(8,25)],hair[2],2)
  elif s==-1:
   q.p([(-16,13),(-16,6),(-10,1),(-2,-1),(8,1),(15,5),(18,12),(17,25),(12,31),(7,30),(3,23),(5,14),(0,12),(-6,13),(-13,11)],hair[0],I)
   q.p([(-14,7),(-8,3),(0,2),(9,4),(14,9),(15,22),(12,27),(9,25),(7,16),(3,11),(-6,10),(-12,11)],hair[1])
   q.l([(-11,6),(-4,3),(4,4),(10,8)],hair[2],2);q.l([(10,11),(13,17),(12,25)],hair[2])
  else:
   q.p([(16,13),(16,6),(10,1),(2,-1),(-8,1),(-15,5),(-18,12),(-17,25),(-12,31),(-7,30),(-3,23),(-5,14),(0,12),(6,12),(13,10)],hair[0],I)
   q.p([(14,7),(8,3),(0,2),(-9,4),(-14,9),(-15,22),(-12,27),(-9,25),(-7,16),(-3,11),(6,9),(12,10)],hair[1])
   q.l([(-10,7),(-5,4),(3,3),(9,6)],hair[2],2);q.l([(-13,11),(-14,17),(-12,25)],hair[2])
 elif h=='curls':
  # scalloped silhouette with layered curls; deterministic texture, individual pixel clusters.
  q.p([(-17,8),(-16,4),(-13,4),(-12,0),(-8,-1),(-4,0),(-1,-2),(3,-1),(6,0),(10,-1),(15,2),(16,5),(18,6),(18,11),(16,15),(13,16),(11,12),(6,13),(3,11),(-2,13),(-6,12),(-10,15),(-13,14),(-16,19),(-18,14)],hair[0],I)
  if back:q.p([(-17,10),(-14,4),(-8,1),(8,1),(15,5),(17,13),(15,23),(10,29),(-9,29),(-15,24)],hair[0],I)
  if profile:
   q.p([(s*16,12),(s*15,6),(s*9,2),(s*2,0),(-s*8,1),(-s*15,5),(-s*17,12),(-s*15,22),(-s*10,27),(-s*4,24),(-s*6,16),(-s*1,12),(s*6,12),(s*12,10)],hair[0],I)
  rng=random.Random(1794+(s if profile else 5 if back else 0))
  for j in range(24 if back else 18):
   x=rng.randint(-12,9);y=rng.randint(3,23 if back else 9)
   q.p([(x,y),(x+2,y-1),(x+4,y),(x+4,y+2),(x+2,y+3),(x,y+2)],hair[1])
   q.l([(x+1,y),(x+2,y-1),(x+3,y)],hair[2]); 
   if j%4==0:q.dot(x+2,y,hair[3])
 elif h=='bun':
  # swept copper hair; bun visible in back and distinct profile.
  if back:q.e((-10,-5,10,10),hair[0],I);q.e((-8,-4,8,7),hair[1]);q.l([(-7,0),(-3,-3),(4,-2),(7,2)],hair[2],2)
  elif profile:q.e((-s*17-5,0,-s*17+5,13),hair[1],I);q.l([(-s*17-3,3),(-s*17+2,2)],hair[2],1)
  else:q.e((-7,-5,8,5),hair[1],I)
  if front:
   q.p([(-15,17),(-17,9),(-14,4),(-8,0),(6,0),(13,4),(17,10),(16,16),(12,12),(9,8),(5,7),(0,11),(-7,13),(-12,11),(-13,18)],hair[0],I)
   q.p([(-14,8),(-10,4),(-3,2),(6,2),(10,5),(7,6),(1,8),(-6,10),(-12,11)],hair[2]);q.l([(-10,5),(-3,3),(4,4)],hair[3],2)
  elif back:
   q.p([(-16,9),(-13,4),(-8,1),(8,1),(14,6),(16,14),(14,24),(7,30),(-7,30),(-14,24)],hair[0],I)
   q.p([(-13,8),(-6,3),(5,3),(11,7),(13,16),(10,23),(1,28),(-7,25),(-12,19)],hair[1])
   q.l([(-11,8),(-8,14),(-3,18),(2,23)],hair[2],2);q.l([(9,9),(6,17),(1,23)],hair[2],2)
  else:
   q.p([(-16,8),(-10,2),(7,1),(15,6),(16,14),(s*12,12),(s*5,9),(-s*3,14),(-s*9,25),(-s*15,24),(-s*17,16)],hair[0],I)
   q.p([(-13,8),(-8,4),(5,3),(12,7),(s*8,9),(-s*1,11),(-s*9,19),(-s*14,17)],hair[1])
   q.l([(-10,7),(-3,4),(5,4),(10,7)],hair[2],2);q.dot(-2,6,hair[3])
 elif h=='silver':
  # swept gray hair with softer hairline; thin cap, age expressed by posture and glasses
  if front:
   q.p([(-16,17),(-17,10),(-15,5),(-10,2),(-5,0),(9,2),(14,5),(17,11),(15,17),(12,11),(8,8),(2,9),(-4,10),(-10,12),(-13,11),(-13,17)],hair[0],I)
   q.p([(-14,8),(-10,4),(-4,2),(8,4),(12,7),(5,7),(-3,8),(-10,10)],hair[2]);q.l([(-10,5),(-3,3),(5,4)],hair[3],2);q.l([(-14,10),(-15,15)],hair[1])
  elif back:
   q.p([(-16,9),(-12,4),(-5,1),(8,2),(14,7),(16,16),(13,24),(7,28),(-7,28),(-13,24)],hair[0],I)
   q.p([(-13,9),(-9,5),(-3,3),(9,5),(13,11),(12,20),(5,25),(-6,25),(-11,20)],hair[2])
   for j in range(-9,10,5):q.l([(j,7),(j+3,13),(j+1,21)],hair[1]);q.l([(j+1,8),(j+3,12)],hair[3])
  else:
   q.p([(-15,6),(-8,1),(8,2),(14,6),(16,12),(s*13,12),(s*10,8),(s*2,10),(-s*7,14),(-s*12,21),(-s*15,19)],hair[0],I)
   q.p([(-13,7),(-7,3),(6,4),(12,7),(s*6,8),(-s*3,10),(-s*10,15)],hair[2]);q.l([(-8,5),(-1,4),(6,5)],hair[3],2)
 elif h=='undercut':
  # physical left longer swept crop, physical right shaved panel.
  if front:
   q.p([(-17,16),(-16,9),(-13,4),(-8,1),(0,-1),(12,1),(17,7),(16,13),(10,10),(5,9),(0,12),(-5,16),(-11,13),(-14,20)],hair[0],I)
   q.p([(-15,9),(-10,4),(-2,1),(10,3),(14,6),(7,7),(2,9),(-6,13),(-12,11)],hair[2]);q.l([(-9,5),(-2,3),(7,4)],hair[3],2)
   q.r((13,11,15,17),hair[1])
  elif back:
   q.p([(-17,10),(-14,3),(-6,0),(9,0),(14,5),(17,12),(15,24),(8,29),(-7,29),(-14,23)],hair[0],I)
   q.p([(-13,9),(-7,4),(6,3),(12,7),(12,14),(5,16),(-2,19),(-10,17)],hair[2])
   q.p([(4,17),(13,15),(12,24),(5,27),(-6,26),(-8,22)],hair[1]);q.l([(-9,6),(-3,4),(6,5)],hair[3])
  elif s==-1:
   q.p([(-17,12),(-16,6),(-11,2),(-3,-1),(10,2),(16,7),(17,14),(13,25),(6,26),(-1,17),(-5,14),(-13,13)],hair[0],I)
   q.p([(-15,7),(-10,3),(-3,1),(9,4),(13,8),(6,10),(0,13),(-7,12),(-13,14)],hair[2]);q.l([(-10,6),(-3,3),(6,5)],hair[3],2)
   q.r((9,14,14,22),hair[1]);q.l([(10,16),(13,16),(13,20)],hair[2])
  else:
   q.p([(16,13),(16,6),(10,2),(-1,-1),(-13,3),(-17,10),(-16,22),(-10,26),(-3,22),(2,15),(9,12)],hair[0],I)
   q.p([(-13,8),(-7,3),(3,2),(10,4),(13,8),(6,10),(-2,12),(-11,12)],hair[2]);q.p([(-15,13),(-7,13),(-3,17),(-4,22),(-10,24),(-15,21)],hair[1]);q.l([(-13,15),(-7,15),(-6,18)],hair[2])
 elif h=='braids':
  # broad dark crown, organized twist clusters, two braids asymmetric length
  pts=[(-17,11),(-15,5),(-10,0),(-3,-1),(6,0),(13,4),(17,10),(17,17),(12,15),(9,10),(4,9),(0,11),(-6,10),(-12,13),(-15,19)]
  q.p(pts,hair[0],I)
  if back:q.p([(-16,9),(-12,3),(-5,-1),(7,1),(14,5),(17,13),(15,25),(9,30),(-8,30),(-15,25)],hair[0],I)
  for x,top_y in [(-12,6),(-7,3),(-2,2),(3,3),(8,5),(12,8)]:
   q.l([(x-1,10),(x,top_y+2),(x+1,top_y)],hair[2],2);q.dot(x,top_y+2,hair[3])
  if back:
   for x in (-11,-6,-1,4,9):
    q.l([(x,10),(x-1,18),(x,25)],hair[1],3);q.l([(x,13),(x+1,17),(x,22)],hair[2])
  if profile:
   q.p([(-s*16,9),(-s*10,4),(s*2,6),(s*5,10),(-s*3,15),(-s*8,26),(-s*15,25)],hair[1],I)
  braids=[(-14,16,31),(14,17,34)] if not profile else [(-s*12,15,35),(-s*16,13,29)]
  for bx,by,end in braids:
   q.l([(bx,by),(bx+1,by+7),(bx-1,end)],hair[0],4)
   for yy in range(by+2,end,4):q.l([(bx-1,yy),(bx+1,yy+1)],hair[2],2)
   q.r((bx-2,end-2,bx,end-1),ac[1])
 # feature-specific tech earpiece, consciously asymmetrical by physical side (left is visible in E, from N opposite)
 if a['feature']=='tech':
  if direction in ('south','west','north'):
   ex=13 if direction=='south' else 3 if direction=='west' else -13
   q.p([(ex-2,15),(ex+3,15),(ex+4,20),(ex+1,24),(ex-2,22)],BLUE[0],I);q.r((ex,17,ex+2,20),ac[2]);q.dot(ex+1,18,SILVER[2])
 if portrait:
  # native additional micro-details integrated with the rendered geometry
  if front:
   for xx,yy in [(-10,22),(-8,24),(8,24),(10,22)]:
    q.dot(xx,yy,skin[1])
   if h in ('undercut','bun'):
    q.dot(-7,22,skin[0]);q.dot(6,23,skin[0])
  if h in ('bob','curls','braids','helmet','silver','bun','undercut'):
   q.dot(-8,4,hair[3] if h!='helmet' else ac[3])

# body draw with independently aimed limbs, fixed world-foot contact.
def sprite(a,direction,anim,frame):
 im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
 h=a['height'];bw=a['body'];hw=a['head'];cl=a['cloth'];ac=a['accent'];pan=a['pants'];sk=a['skin'];feature=a['feature']
 front=direction=='south';back=direction=='north';profile=not(front or back);s=-1 if direction=='west' else 1
 walk=anim=='walk';talk=anim=='talk';idle=anim=='idle'
 # Four poses: contact L, passing L, contact R, passing R; top of each planted boot at same anchor line.
 stride=[5,1,-5,-1][frame] if walk else 0
 bounce=[0,-1,0,-1][frame] if walk else (1 if frame==1 and idle else 0)
 gesture=0 if not talk else (3 if frame==0 else 11)
 cx=32+(1*s if profile else 0)
 # elder has modest forward bend; separate torso and head shift on profile
 head_shift=s*2 if profile and feature=='glasses' else 0
 top=10+h+bounce
 if feature=='industrial':top=9+bounce
 if feature=='glasses':top=13+bounce
 if feature=='apron':top=12+bounce
 # skull height 32 + jaw; fit reference silhouette
 neck=top+29
 shoulder=neck+5
 hip=60+bounce
 knee=66
 if profile:
  # far limb drawn first; different stride amounts and body-facing-specific visuals.
  for j in (0,1):
   far=j==0;ph=(stride if far else -stride)*s
   fx=cx+ph+(1 if far else -1)
   yy=72-(3 if walk and ((frame==0 and far) or (frame==2 and not far) or (frame in (1,3) and far==(frame==1))) else 0)
   if not walk:yy=72 if not far else 70
   sx=cx+(-1 if far else 2);co=pan
   tube(d,[(sx,hip-1),(sx+ph//2,knee),(fx,yy-5)],7+(bw>1),co)
   b=[(fx-5,yy-5),(fx+3,yy-5),(fx+s*8,yy-4),(fx+s*9,yy-1),(fx+s*7,yy),(fx-s*5,yy)]
   # use direction-aware foot polygon with front sole and heel
   if s==-1:b=[(fx+5,yy-6),(fx-3,yy-6),(fx-8,yy-4),(fx-9,yy-1),(fx-7,yy),(fx+5,yy)]
   else:b=[(fx-5,yy-6),(fx+3,yy-6),(fx+8,yy-4),(fx+9,yy-1),(fx+7,yy),(fx-5,yy)]
   poly(d,b,BOOT[0],I);rect(d,(fx-4,yy-4,fx+3,yy-2),BOOT[2] if not far else BOOT[1]);line(d,[(fx-s*4,yy-1),(fx+s*6,yy-1)],BOOT[3] if not far else BOOT[2])
 else:
  for j in (0,1):
   left=j==0;side=-1 if left else 1
   lift=0
   if walk: lift=(0 if (frame<2)==left else 3) if frame%2==0 else (0 if (frame==1)==left else 2)
   fx=cx+side*(6+bw//2)+(side*(1 if walk and abs(stride)>2 else 0))
   yy=72-lift
   tube(d,[(cx+side*(5+bw//2),hip-2),(fx,knee-lift//2),(fx,yy-5)],7+int(bw>1),pan)
   if front:
    poly(d,[(fx-4,yy-5),(fx+3,yy-5),(fx+5,yy-2),(fx+5,yy),(fx-5,yy),(fx-5,yy-2)],BOOT[0],I)
    rect(d,(fx-3,yy-4,fx+3,yy-2),BOOT[2]);line(d,[(fx-3,yy-1),(fx+3,yy-1)],BOOT[3])
   else:
    poly(d,[(fx-4,yy-6),(fx+4,yy-6),(fx+5,yy-1),(fx+3,yy),(fx-4,yy)],BOOT[0],I)
    rect(d,(fx-3,yy-5,fx+3,yy-3),BOOT[1]);line(d,[(fx-3,yy-1),(fx+3,yy-1)],BOOT[2])
 if feature=='industrial':
  # boot top bands visible in each direction (non-emissive protective wear)
  for x in ((cx-5,cx+4) if profile else (cx-7,cx+7)):
   if not walk:line(d,[(x-2,65),(x+2,65)],ac[1],1)
 # far arm
 if profile:
  sh=(cx-s*3,shoulder+2)
  fx=cx+s*(-stride//2 if walk else 2)
  end=(fx,hip-3)
  tube(d,[sh,(cx-s*6,shoulder+10),end],6,cl)
  ell(d,(end[0]-3,end[1]-2,end[0]+3,end[1]+3),sk[1] if feature!='industrial' else BOOT[1],I)
 else:
  # shoulders, arms drawn first so shoulder seam hides.
  for side in (-1,1):
   shx=cx+side*(12+bw)
   mov=(stride if side==-1 else -stride) if walk else 0
   active=talk and ((a['gest']=='right' and side==-1 and front) or (a['gest']=='right' and side==1 and back) or (a['gest']=='left' and side==1 and front) or (a['gest']=='left' and side==-1 and back))
   ex=cx+side*(15+bw)+(side*3 if active else 0)
   ey=(shoulder+10-(gesture//2) if active else hip-4+mov//2)
   bend=(shx+side*3,shoulder+8)
   if active:bend=(shx+side*4,shoulder+9)
   tube(d,[(shx,shoulder+2),bend,(ex,ey)],7+(bw>1),cl)
   hc=BOOT[1] if feature=='industrial' else sk[1]
   ell(d,(ex-3,ey-3,ex+3,ey+3),hc,I)
   line(d,[(ex-1,ey-1),(ex,ey+1)],BOOT[2] if feature=='industrial' else sk[2],1)
   if active:pix(d,ex+side*2,ey-2,sk[2])
 # torso main silhouette with shoulder seam and front plane.
 if profile:
  # breast plane on facing side; rear pack / coat falls on far side
  poly(d,[(cx-9-bw,shoulder),(cx-4,neck),(cx+6,neck),(cx+11+bw,shoulder+5),(cx+11+bw,hip-3),(cx+5,hip),(cx-9,hip-1),(cx-12-bw,shoulder+8)],cl[0],I)
  poly(d,[(cx-7,shoulder),(cx-2,neck+2),(cx+5,neck+3),(cx+8+bw,shoulder+6),(cx+8+bw,hip-4),(cx-7,hip-3),(cx-10,shoulder+7)],cl[1])
  poly(d,[(cx-s*3,shoulder+2),(cx+s*6,shoulder+4),(cx+s*7,hip-4),(cx+s*2,hip-5),(cx+s*1,shoulder+10)],cl[2])
  line(d,[(cx-s*5,shoulder+2),(cx-s*8,shoulder+8),(cx-s*6,hip-4)],cl[2])
  line(d,[(cx-7,hip-3),(cx+7,hip-3)],cl[0])
  if feature in ('coat','maia'):line(d,[(cx+s*7,shoulder+4),(cx+s*8,hip-4)],cl[3],1)
  if feature=='industrial':
   line(d,[(cx-7,shoulder+10),(cx+8,shoulder+10)],ac[2],3);line(d,[(cx-7,shoulder+10),(cx+8,shoulder+10)],ac[3])
  if feature=='apron':poly(d,[(cx+s*4,shoulder+5),(cx+s*9,shoulder+7),(cx+s*10,hip-1),(cx+s*1,hip-1),(cx+s*1,shoulder+9)],ac[1],I)
  if feature=='tech':rect(d,(cx-s*8-2,shoulder+12,cx-s*8+2,shoulder+15),ac[1]);pix(d,cx-s*8,shoulder+11,ac[3])
  if feature in ('satchel','scarf'):
   # bag on physical left, visible on west view; other side shows strap edge
   if direction=='west':
    poly(d,[(cx-10,shoulder+13),(cx-3,shoulder+11),(cx+2,shoulder+14),(cx+1,hip),(cx-10,hip-1)],ac[0],I);rect(d,(cx-8,shoulder+15,cx-1,hip-4),ac[1]);rect(d,(cx-6,shoulder+15,cx-2,shoulder+16),ac[2])
   else:line(d,[(cx+1,shoulder),(cx-7,hip-4)],ac[0],2)
 else:
  coat=feature in ('coat','maia','scarf')
  end=hip+(2 if coat else 0)
  poly(d,[(cx-5,neck),(cx+5,neck),(cx+7,neck+2),(cx+14+bw,shoulder+2),(cx+13+bw,shoulder+9),(cx+10+bw,end-2),(cx+5,end),(cx-5,end),(cx-10-bw,end-2),(cx-13-bw,shoulder+9),(cx-14-bw,shoulder+2),(cx-7,neck+2)],cl[0],I)
  poly(d,[(cx-11-bw,shoulder+2),(cx-4,neck+3),(cx+4,neck+3),(cx+11+bw,shoulder+2),(cx+10+bw,shoulder+10),(cx+8+bw,end-3),(cx-8-bw,end-3),(cx-10-bw,shoulder+10)],cl[1])
  poly(d,[(cx-10-bw,shoulder+2),(cx-4,neck+4),(cx-5,shoulder+10),(cx-9-bw,shoulder+13),(cx-10-bw,end-6)],cl[2])
  poly(d,[(cx+6,neck+4),(cx+10+bw,shoulder+3),(cx+9+bw,shoulder+10),(cx+6,shoulder+12),(cx+8,end-4),(cx+4,end-4)],cl[2])
  line(d,[(cx-9-bw,end-3),(cx-4,end-2),(cx+7+bw,end-2)],cl[0])
  if front:
   # collar/tunic/closure
   if feature in ('maia','coat','scarf','satchel','tech'):
    poly(d,[(cx-7,neck+2),(cx-3,shoulder+8),(cx,shoulder+12),(cx+3,shoulder+8),(cx+7,neck+2),(cx+4,neck+1),(cx,shoulder+4),(cx-4,neck+1)],ac[0])
    line(d,[(cx,shoulder+5),(cx,hip-3)],cl[0],2)
    line(d,[(cx-1,shoulder+6),(cx-1,hip-5)],cl[3])
    pix(d,cx+1,shoulder+8,ac[2])
   else:
    poly(d,[(cx-5,neck+2),(cx,shoulder+4),(cx+5,neck+2),(cx+4,neck+1),(cx-4,neck+1)],cl[3])
   if feature in ('coat','maia'):
    rect(d,(cx-10,shoulder+13,cx-5,shoulder+14),cl[0]);rect(d,(cx+5,shoulder+13,cx+10,shoulder+14),cl[0])
    pix(d,cx-7,shoulder+12,cl[3])
   if feature=='apron':
    poly(d,[(cx-6,neck+3),(cx-4,neck+3),(cx-4,shoulder+6),(cx+4,shoulder+6),(cx+4,neck+3),(cx+6,neck+3),(cx+7,shoulder+8),(cx+11,hip+2),(cx-11,hip+2),(cx-7,shoulder+8)],ac[0],I)
    poly(d,[(cx-5,shoulder+7),(cx+5,shoulder+7),(cx+8,hip),(cx-8,hip)],ac[1]);rect(d,(cx-5,shoulder+13,cx+5,shoulder+17),ac[2]);line(d,[(cx-4,shoulder+14),(cx+4,shoulder+14)],ac[0])
   if feature=='industrial':
    rect(d,(cx-11,shoulder+9,cx+11,shoulder+12),ac[1]);line(d,[(cx-10,shoulder+10),(cx+10,shoulder+10)],ac[3],2)
    for x in (cx-7,cx+7):line(d,[(x,neck+2),(x,shoulder+9)],ac[2],2)
    rect(d,(cx-11,hip-3,cx+11,hip-2),BOOT[0]);rect(d,(cx-1,hip-4,cx+2,hip-2),SILVER[2])
   if feature=='tech':
    rect(d,(cx-10,shoulder+8,cx-4,shoulder+13),ac[0]);rect(d,(cx-9,shoulder+9,cx-5,shoulder+11),ac[2]);pix(d,cx-8,shoulder+9,ac[3]);line(d,[(cx+7,shoulder+12),(cx+7,hip-5)],SILVER[2],1);pix(d,cx+7,shoulder+12,SILVER[3])
   if feature in ('satchel','scarf'):
    line(d,[(cx-8,neck+2),(cx-3,shoulder+7),(cx+10,hip-1)],ac[0],3);line(d,[(cx-8,neck+2),(cx-3,shoulder+7),(cx+10,hip-1)],ac[1]);poly(d,[(cx+7,shoulder+13),(cx+16,shoulder+13),(cx+16,hip+1),(cx+6,hip+1)],ac[0],I);rect(d,(cx+8,shoulder+15,cx+14,hip-2),ac[1]);rect(d,(cx+9,shoulder+15,cx+12,shoulder+16),ac[2])
   if feature=='coat':rect(d,(cx-11,hip-6,cx-5,hip-1),ac[0]);rect(d,(cx-10,hip-6,cx-6,hip-5),ac[2])
   if feature in ('scarf','glasses'):
    poly(d,[(cx-8,neck+3),(cx+8,neck+3),(cx+8,shoulder+5),(cx+2,shoulder+8),(cx-6,shoulder+6)],ac[0],I);poly(d,[(cx-6,neck+4),(cx+6,neck+4),(cx+6,shoulder+5),(cx,shoulder+6),(cx-5,shoulder+4)],ac[2]);poly(d,[(cx+2,shoulder+6),(cx+7,shoulder+6),(cx+6,shoulder+14),(cx+3,shoulder+16)],ac[1])
  else:
   # back seam and yoke, collar not front duplication
   poly(d,[(cx-9-bw,shoulder+2),(cx,neck+3),(cx+9+bw,shoulder+2),(cx+6,shoulder+7),(cx-6,shoulder+7)],cl[2])
   line(d,[(cx-8-bw,shoulder+10),(cx+8+bw,shoulder+10)],cl[0]);line(d,[(cx-1,shoulder+10),(cx-1,hip-5)],cl[2])
   if feature=='industrial':rect(d,(cx-11,shoulder+10,cx+11,shoulder+13),ac[2]);line(d,[(cx-10,shoulder+11),(cx+10,shoulder+11)],ac[3],1)
   if feature=='apron':line(d,[(cx-9,shoulder+13),(cx+9,shoulder+13)],ac[2],2);poly(d,[(cx-3,shoulder+12),(cx+3,shoulder+12),(cx+2,shoulder+15),(cx-4,shoulder+15)],ac[1])
   if feature in ('satchel','scarf'):
    line(d,[(cx+8,neck+2),(cx+2,shoulder+8),(cx-10,hip-1)],ac[0],3);line(d,[(cx+8,neck+2),(cx+2,shoulder+8),(cx-10,hip-1)],ac[1]);rect(d,(cx-16,shoulder+13,cx-7,hip+1),ac[0]);rect(d,(cx-14,shoulder+15,cx-8,hip-2),ac[1])
   if feature in ('scarf','glasses'):line(d,[(cx-7,neck+4),(cx+7,neck+4)],ac[2],3)
 # profile near arm. Profile gesture may show arm on preferred visible side or opposite sleeve.
 if profile:
  shx=cx-s*2;shy=shoulder+4
  if talk:
   ex=cx+s*(13+gesture//2);ey=shoulder+7-gesture//2
   bend=(cx+s*4,shoulder+12)
  else:
   ex=cx+s*(stride//2+2);ey=hip-4
   bend=(cx-s*2,shoulder+11)
  tube(d,[(shx,shy),bend,(ex,ey)],8+int(bw>1),cl)
  hc=BOOT[1] if feature=='industrial' else sk[1]
  ell(d,(ex-3,ey-3,ex+3,ey+3),hc,I);pix(d,ex-s,ey-1,BOOT[2] if feature=='industrial' else sk[3]);line(d,[(ex,ey),(ex+s,ey+1)],BOOT[2] if feature=='industrial' else sk[2])
  if feature=='tech':rect(d,(shx-3,shy+2,shx-1,shy+4),ac[2])
  if feature=='industrial':line(d,[(shx-3,shy+4),(shx+3,shy+4)],ac[2],2)
 # neck and head on top. head consistent within pose; 1px bob with walking.
 rect(d,(cx-4,neck-2,cx+4,neck+4),sk[1]);line(d,[(cx-3,neck+2),(cx+3,neck+2)],sk[0])
 q=Head(d,cx+head_shift,top,1+hw*.035,1)
 face(q,a,direction,blink=idle and frame==1,talk=talk and frame==1)
 # surface details: pocket seam, collar rim is above torso and under head
 return im
def portrait(a):
 # Original 96x96 portrait painted on native grid using matching face and clothing palettes.
 im=Image.new('RGBA',(96,96));d=ImageDraw.Draw(im)
 cl,ac,sk=a['cloth'],a['accent'],a['skin'];feat=a['feature'];h=a['hair']
 cx=48;ty=10 if h!='bun' else 14
 if h=='helmet':ty=8
 if h=='silver':ty=14
 width=1.82+0.045*a['head'];sy=1.78
 # narrow bust or broad functional shoulders by body type; bottom transparent margin always 3px
 b=a['body'];base=92;neck=int(ty+29*sy)
 poly(d,[(9-b,base),(10-b,80),(16-b,74),(32,68),(39,neck),(57,neck),(64,68),(80+b,74),(86+b,80),(87+b,base)],cl[0],I)
 poly(d,[(12-b,base-1),(13-b,82),(19-b,76),(34,70),(41,neck+2),(55,neck+2),(62,70),(77+b,76),(83+b,82),(84+b,base-1)],cl[1])
 poly(d,[(15,81),(21,76),(34,71),(40,neck+4),(40,77),(31,84),(22,91),(14,91)],cl[2])
 poly(d,[(61,71),(74,76),(81,82),(81,89),(67,86),(60,78)],cl[2])
 line(d,[(16,81),(22,79),(28,78)],cl[3]);line(d,[(70,78),(78,82),(80,87)],cl[0],2)
 poly(d,[(35,neck-4),(61,neck-4),(59,neck+7),(48,neck+14),(37,neck+7)],sk[0],I)
 poly(d,[(38,neck-2),(58,neck-2),(56,neck+6),(48,neck+10),(40,neck+5)],sk[1]);poly(d,[(40,neck),(47,neck+6),(53,neck+3),(52,neck-1)],sk[2])
 if feat in ('maia','coat','satchel','tech','scarf'):
  poly(d,[(34,neck+3),(42,neck+11),(48,neck+19),(54,neck+11),(62,neck+3),(65,neck+9),(55,neck+20),(48,neck+24),(41,neck+20),(31,neck+9)],ac[0],I)
  poly(d,[(35,neck+4),(42,neck+12),(43,neck+17),(38,neck+12),(31,neck+8)],cl[3])
  poly(d,[(61,neck+4),(54,neck+12),(53,neck+17),(58,neck+12),(65,neck+8)],cl[2])
  line(d,[(48,neck+18),(48,91)],cl[0],3);line(d,[(47,neck+19),(47,90)],cl[3]);rect(d,(49,neck+17,51,neck+20),ac[2])
 if feat=='apron':
  poly(d,[(31,neck+3),(38,neck+4),(39,neck+13),(57,neck+13),(58,neck+4),(65,neck+3),(66,neck+15),(72,91),(24,91),(30,neck+15)],ac[0],I)
  poly(d,[(34,neck+16),(62,neck+16),(67,91),(29,91)],ac[1]);rect(d,(39,85,57,90),ac[2]);line(d,[(41,86),(55,86)],ac[0])
 if feat in ('scarf','glasses'):
  poly(d,[(30,neck+1),(64,neck+1),(66,neck+9),(55,neck+15),(38,neck+12),(31,neck+7)],ac[0],I)
  poly(d,[(33,neck+3),(62,neck+3),(62,neck+8),(54,neck+12),(39,neck+9)],ac[2]);poly(d,[(49,neck+13),(60,neck+10),(60,neck+22),(55,91),(49,89)],ac[1]);line(d,[(54,neck+15),(54,89)],ac[2],2)
 if feat in ('satchel','scarf'):
  line(d,[(33,neck+2),(40,neck+12),(64,91)],ac[0],5);line(d,[(33,neck+2),(40,neck+12),(64,91)],ac[1],2);rect(d,(50,82,55,85),ac[2]);rect(d,(51,83,54,84),ac[0])
 if feat=='tech':
  rect(d,(20,81,35,90),cl[0]);rect(d,(22,82,33,88),ac[1]);rect(d,(23,83,31,84),ac[2]);line(d,[(71,79),(71,89)],SILVER[2],2);pix(d,71,79,SILVER[3])
 if feat=='industrial':
  rect(d,(18,83,78,87),ac[1]);rect(d,(19,84,77,85),ac[3])
  for x in (33,63):line(d,[(x,neck+2),(x,84)],ac[2],4);line(d,[(x,neck+2),(x,84)],ac[3])
 q=Head(d,cx,ty,width,sy);face(q,a,'south',portrait=True)
 # Individual portrait-only pixels: seam, subtle contours and hair facets. Native details, no interpolation.
 if a['hair'] not in ('bald','helmet'):
  hc=a['hairc'];q.l([(-8,4),(-5,3),(-1,3)],hc[2],1)
 # keep transparent region outside bounding cluster even if scarf reaches bottom
 assert im.size==(96,96)
 return im

if __name__=='__main__':
 # output 8 sheets, image crops directly from sheets, exact anchors/master metadata.
 registry=[];frames_meta=[];portrait_meta=[];depth=[];collision=[];animation=[];all_frames={};portraits={}
 for k,a in enumerate(C.values(),1):
  sheet=Image.new('RGBA',(512,320));fname=f'lumen_npc_{k:02}_{a["slug"]}.png';frame_dir=P/'frames'/a['id'];frame_dir.mkdir(exist_ok=True);cells=[]
  for row,di in enumerate(DIRECTIONS):
   for an,(start,count,times,loop) in ANIMS.items():
    refs=[]
    for f in range(count):
     col=start+f;im=sprite(a,di,an,f);sheet.paste(im,(col*W,row*H))
     refs.append({'local_index':row*8+col,'frame':f,'rect_xywh':[col*W,row*H,W,H],'duration_ms':times[f],'file':f'frames/{a["id"]}/npc-{k:02}_{di}_{an}_{f:02}.png'})
    animation.append({'id':a['id'],'direction':di,'animation':an,'repeat':'loop_while_active' if an!='talk' else 'loop_while_conversation_active','frames':refs,'duration_ms_sum':sum(times),'anchor_px':list(ANCHOR),'spritesheet':f'spritesheets/{fname}','suggested_only':True})
  save(sheet,P/'spritesheets'/fname)
  all_frames[a['id']]={}
  for row,di in enumerate(DIRECTIONS):
   for an,(start,count,times,loop) in ANIMS.items():
    frames=[]
    for f in range(count):
     col=start+f;rectxy=(col*W,row*H,(col+1)*W,(row+1)*H);im=sheet.crop(rectxy);bbox=im.getbbox();base=f'{a["id"].lower()}_{di}_{an}_{f:02}.png';path=frame_dir/base;save(im,path);frames.append(im)
     cells.append({'local_index':row*8+col,'direction':di,'animation':an,'frame':f,'file':str(path.relative_to(P)),'rect_xywh':[col*W,row*H,W,H],'visual_bbox_xyxy_exclusive':list(bbox),'visible_width_px':bbox[2]-bbox[0],'visible_height_px':bbox[3]-bbox[1],'foot_anchor_px':list(ANCHOR),'ground_contact_in_last_opaque_row':bbox[-1]-1})
    all_frames[a['id']][di,an]=frames
  portrait_im=portrait(a);portrait_path=P/'portraits'/f'{Path(fname).stem}_portrait.png';save(portrait_im,portrait_path);portraits[a['id']]=portrait_im
  box=[min(r['visual_bbox_xyxy_exclusive'][0] for r in cells),min(r['visual_bbox_xyxy_exclusive'][1] for r in cells),max(r['visual_bbox_xyxy_exclusive'][2] for r in cells),max(r['visual_bbox_xyxy_exclusive'][3] for r in cells)]
  heights=[r['visible_height_px'] for r in cells];widths=[r['visible_width_px'] for r in cells]
  fp=[32-(10+max(a['body'],0)),68,20+max(a['body'],0)*2,6]
  registry.append({'id':a['id'],'label_pt_br':a['label'],'filename':fname,'spritesheet':f'spritesheets/{fname}','portrait':str(portrait_path.relative_to(P)),'category':a['role'],'art_identity':a['desc'],'status':'proposta_nao_canonica' if k==1 else 'arquetipo_visual_sem_identidade_canonica','cell_px':[W,H],'sheet_px':[512,320],'grid_cols_rows':[8,4],'margin_px':0,'spacing_px':0,'frames_count':32,'direction_row_order':DIRECTIONS,'anchor_px':list(ANCHOR),'scale_world_px_per_source_px':1.0,'visual_union_bbox_xyxy_exclusive':box,'frames':cells})
  depth.append({'id':a['id'],'foot_anchor_px':list(ANCHOR),'anchor_normalized':[ANCHOR[0]/W,ANCHOR[1]/H],'sort_world_y':'y_of_foot_anchor','visual_union_bbox_xyxy_exclusive':box,'visible_height_range_px':[min(heights),max(heights)],'visible_width_range_px':[min(widths),max(widths)],'recommended_render_px':[W,H],'scale':1,'foot_contact_last_opaque_row_px':72,'physical_hint_xywh':fp,'note':'Âncora constante em todas as direções e estados; largura/altura visual não são colisão.'})
  collision.append({'id':a['id'],'suggested_local_rect_xywh':fp,'anchor_px':list(ANCHOR),'final_collision_defined':False,'reason':'aproximação da base dos pés; ajuste pelo motor após teste de passagem'})
  portrait_meta.append({'id':a['id'],'source_sprite':f'spritesheets/{fname}','portrait':str(portrait_path.relative_to(P)),'dimension_px':[96,96],'bbox_xyxy_exclusive':list(portrait_im.getbbox()),'identity':a['desc'],'expression':'neutra','pose':'front','background':'transparent','status':'proposal' if k==1 else 'archetype'})
 write_json(P/'metadata/NPC_REGISTRY_LUM_T16.json',{'version':'1.0','count':8,'coordinates':'top-left; XYWH vs XYXY exclusive; y down; local index 0-based','characters':registry,'canon_note':'Maia: proposta visual baseada no placeholder de game.js; demais arquétipos sem nome ou biografia.'})
 write_json(P/'metadata/ANIMATIONS_LUM_T16.json',{'version':'1.0','direction_map':{'south':'down','west':'left','east':'right','north':'up'},'row_order':DIRECTIONS,'column_ranges_inclusive':{'idle':[0,1],'walk':[2,5],'talk':[6,7]},'animation_records':animation,'loop_control':'motor ativa somente o estado necessário; tempos sugeridos sem IA, diálogo ou roteiro'})
 write_json(P/'metadata/DEPTH_ANCHORS_LUM_T16.json',{'anchor_convention':'pivot in pixel-edge coordinates; translate world foot by subtracting (32,73) from cell top-left; not bottom-of-cell; no automatic shadow','entries':depth})
 write_json(P/'metadata/PORTRAIT_REGISTRY_LUM_T16.json',{'version':'1.0','portraits':portrait_meta})
 write_json(P/'metadata/COLLISION_HINTS_LUM_T16.json',{'status':'suggested_only','entries':collision,'no_game_collisions_defined':True})
 print('Generated',len(registry),'NPCs',sum(len(v['frames']) for v in registry),'frames',len(portraits),'portraits')
