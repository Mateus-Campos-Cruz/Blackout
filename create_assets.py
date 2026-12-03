"""Create normalized runtime art from BLACKOUT concept images and new modular tiles.
Note: AI concept sheets are not perfectly frame-registered; these are selected/normalized frames.
"""
from PIL import Image, ImageDraw
from pathlib import Path
import json, math, random
ROOT = Path(__file__).parent
OUT=ROOT/'assets'
SOURCE=ROOT/'reference'

def extract(image, bbox, dest, size, threshold=60):
    crop = image.crop(tuple(map(int,bbox)))
    a=crop.getchannel('A')
    # AI-generated transparency contains lots of near-zero alpha. Suppress ghost pixels.
    a=a.point(lambda v: 0 if v<threshold else min(255, int((v-threshold)/(255-threshold)*255)))
    crop.putalpha(a)
    # Crop meaningful content, center on a stable game-sized transparent cell.
    ma=crop.getchannel('A').point(lambda v: 255 if v>42 else 0)
    bb=ma.getbbox()
    if bb: crop=crop.crop((max(0,bb[0]-2),max(0,bb[1]-2),min(crop.width,bb[2]+2),min(crop.height,bb[3]+2)))
    w,h=size
    scale=min((w-6)/max(crop.width,1),(h-6)/max(crop.height,1))
    new=(max(1,round(crop.width*scale)),max(1,round(crop.height*scale)))
    crop=crop.resize(new,Image.Resampling.NEAREST)
    canvas=Image.new('RGBA',size,(0,0,0,0)); canvas.alpha_composite(crop,((w-new[0])//2,h-new[1]-3))
    dest.parent.mkdir(parents=True,exist_ok=True);canvas.save(dest)

m=Image.open(SOURCE/'mateus_concept_sprite_sheet.png').convert('RGBA')
directions=['down','right','up','left']
idle=[90,175,264,355]
for i,d in enumerate(directions):
    extract(m,(idle[i]-42,23,idle[i]+42,182),OUT/'sprites'/f'mateus_{d}_idle.png',(64,80),70)
sets={
 'walk':[(470,543,613,680,105),(777,850,923,994,105),(1113,1186,1260,1330,105),(470,543,613,680,235)],
 'attack':[(60,150,240,325,395),(470,550,635,708,395),(800,874,948,1020,395),(1110,1185,1260,1340,395)],
 'dodge':[(60,150,240,325,575),(470,550,635,708,575),(800,874,948,1020,575),(1110,1185,1260,1340,575)],
 'pem':[(60,150,240,325,795),(470,550,635,708,795),(800,874,948,1020,795),(1110,1185,1260,1340,795)],
}
for anim, groups in sets.items():
    for di,d in enumerate(directions):
        *xs,cy=groups[di]
        for fi,cx in enumerate(xs):
            if anim=='walk': y0,y1=cy-85,cy+80
            elif anim=='pem':y0,y1=cy-105,cy+92
            else: y0,y1=cy-105,cy+90
            extract(m,(cx-(39 if anim=='walk' else 51),y0,cx+(39 if anim=='walk' else 51),y1),OUT/'sprites'/f'mateus_{d}_{anim}_{fi}.png',(64,80),70)
extract(m,(205,925,331,1063),OUT/'sprites'/'mateus_hurt.png',(64,80),70)
extract(m,(400,924,579,1075),OUT/'sprites'/'mateus_downed.png',(90,62),70)

ion=Image.open(SOURCE/'ion_concept_sprite_sheet.png').convert('RGBA')
for i,x in enumerate([110,255,400,540,680,820,960,1110]):
    extract(ion,(x-88,4,x+88,126),OUT/'sprites'/f'ion_hover_{i}.png',(72,58),80)
for i,x in enumerate([100,260,425,590,760,925,1095,1290]):
    extract(ion,(x-90,615,x+94,778),OUT/'sprites'/f'ion_laser_{i}.png',(80,60),80)
for i,x in enumerate([100,260,420,590,760,925,1095,1285]):
    extract(ion,(x-85,465,x+85,619),OUT/'sprites'/f'ion_scan_{i}.png',(78,72),80)

es=Image.open(SOURCE/'enemies_concept_sprite_sheet.png').convert('RGBA')
for i,x in enumerate([65,165,269,358]):
    extract(es,(x-51,150,x+51,260),OUT/'sprites'/f'drone_{i}.png',(55,55),90)
for i,x in enumerate([65,169,269,363]):
    extract(es,(x-54,375,x+56,475),OUT/'sprites'/f'dog_{i}.png',(68,57),90)
for i,x in enumerate([60,170,270,370]):
    extract(es,(x-43,730,x+43,880),OUT/'sprites'/f'humanoid_{i}.png',(64,80),90)

# Generate genuine seamless 16px tiles on a 32x32 runtime grid; tile IDs carry collision data.
random.seed(1993)
colors={
 0:'#45415c',1:'#282c43',2:'#26283d',3:'#0a354d',4:'#903a70',5:'#716e7b',
 6:'#28524a',7:'#725348',8:'#424860',9:'#4a4955',10:'#263344',11:'#393448',12:'#54506b',13:'#30384a'
}
T=32
items=['pavement','road','building','water','barrier','bridge','garden','rust','docks','plaza','wall','roof','bright-pavement','service-floor']
tiles=Image.new('RGBA',(32*len(items),32),(0,0,0,0))
for i,name in enumerate(items):
    img=Image.new('RGBA',(32,32),colors[i]);d=ImageDraw.Draw(img)
    rng=random.Random(32+i)
    if i in (0,9,12):
        line='#777088' if i==12 else '#595570'
        for k in [0,16]:
            d.line([(k,0),(k,31)],fill=line,width=1);d.line([(0,k),(31,k)],fill=line,width=1)
        for j in range(3):
            xx=rng.randrange(3,28);yy=rng.randrange(3,28);d.point((xx,yy),fill='#818097')
    if i==1:
        d.line((0,0,31,0),fill='#34384b');d.line((0,31,31,31),fill='#34384b')
        for j in range(9):d.point((rng.randrange(32),rng.randrange(32)),fill='#353b51')
    if i in (2,10,11):
        d.rectangle((2,2,29,29),outline='#45465a',width=2)
        d.line((3,16,28,16),fill='#363b52',width=2)
        if i==2: d.rectangle((10,6,23,13),fill='#77d3e5');d.rectangle((11,18,22,25),fill='#bc539c')
        if i==10:d.rectangle((6,7,25,25),outline='#22a7c7',width=2)
        if i==11:d.ellipse((8,8,23,23),outline='#555c71',width=2)
    if i==3:
        for q in range(4):
            yy=q*8+rng.randrange(0,4);d.arc((-2,yy,20,yy+7),0,170,fill='#278da3',width=2)
            d.arc((15,yy+3,34,yy+10),10,150,fill='#1a637c')
    if i==4:
        d.rectangle((0,0,31,31),outline='#f04bb8',width=3)
        d.rectangle((8,0,23,31),fill='#bc5aa4')
        for q in range(3):d.rectangle((q*9+4,12,q*9+8,20),fill='#e5b8f3')
    if i==5:
        for j in range(4):
            d.rectangle((0,j*8,31,j*8+2),fill='#adb3bd');d.line((1,j*8+5,31,j*8+5),fill='#4c5262')
    if i==6:
        for q in range(10):
            x=rng.randrange(2,30);y=rng.randrange(2,30);d.rectangle((x,y,x+3,y+4),fill=rng.choice(['#2f755b','#368662','#62ac72']))
        d.point((8,6),fill='#f59fd1');d.point((22,18),fill='#f59fd1')
    if i==7:
        for q in range(5):
            x=rng.randrange(32);y=rng.randrange(32);d.rectangle((x,y,x+3,y+1),fill='#bd6f48')
    if i==8:
        d.rectangle((0,0,31,31),outline='#8d7b60',width=2)
        for q in range(5):d.line((q*8,0,0,q*8),fill='#bd965f',width=1)
    if i==13:
        d.rectangle((3,3,28,28),outline='#596d80',width=2);d.line((4,14,28,14),fill='#3e99aa',width=2)
    tiles.alpha_composite(img,(i*32,0))
tiles.save(OUT/'world'/'tileset.png')
json.dump({'tileWidth':32,'tileHeight':32,'tileNames':items,'collisionTileIds':[2,3,4,10,11]},open(OUT/'world'/'tileset.json','w'),ensure_ascii=False,indent=2)
print('wrote',len(list((OUT/'sprites').glob('*.png'))),'sprite frames and',len(items),'real tiles')
