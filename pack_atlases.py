from PIL import Image
from pathlib import Path
import json,math
ROOT=Path(__file__).parent
p=ROOT/'assets'/'sprites'
out=ROOT/'assets'/'atlases';out.mkdir(parents=True,exist_ok=True)

def pack(name,files,cols,w,h):
    rows=math.ceil(len(files)/cols)
    sheet=Image.new('RGBA',(cols*w,rows*h),(0,0,0,0)); frames={}
    for idx,f in enumerate(files):
      im=Image.open(p/f).convert('RGBA'); x=(idx%cols)*w;y=(idx//cols)*h
      sheet.alpha_composite(im, (x+(w-im.width)//2,y+(h-im.height)//2))
      frames[f.rsplit('.',1)[0]]={'frame':{'x':x,'y':y,'w':w,'h':h},'pivot':{'x':0.5,'y':1}}
    sheet.save(out/f'{name}.png')
    json.dump({'frames':frames,'meta':{'image':f'{name}.png','scale':'1','size':{'w':sheet.width,'h':sheet.height}}},open(out/f'{name}.json','w'),indent=2,ensure_ascii=False)
    print(name,len(files),sheet.size)

def byprefix(prefix):return sorted(f.name for f in p.glob(prefix+'*.png'))
pack('mateus',byprefix('mateus_'),8,96,95)
pack('ion',byprefix('ion_'),8,88,80)
pack('enemies',byprefix('drone_')+byprefix('dog_')+byprefix('humanoid_'),8,80,90)
