"""Static Tiled-layer reference, not a substitute for the runtime Canvas."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

root = Path('assets/world')
m = json.loads((root / 'lumen_artistic.tmj').read_text(encoding='utf-8'))
atlas = []
for ref in m['tilesets']:
    path = root / ref['source']
    desc = json.loads(path.read_text(encoding='utf-8'))
    atlas.append((ref['firstgid'], desc, Image.open(path.parent / desc['image']).convert('RGBA')))

def tile(gid):
    first, desc, image = max((a for a in atlas if a[0] <= gid), key=lambda a: a[0])
    i, w, h = gid-first, desc['tilewidth'], desc['tileheight']
    x, y = (i % desc['columns']) * w, (i // desc['columns']) * h
    return image.crop((x, y, x+w, y+h))

canvas = Image.new('RGBA', (m['width']*32, m['height']*32))
layers = {layer['name']: layer for layer in m['layers']}
for name in ('terrain', 'structures', 'details', 'foreground'):
    for index, gid in enumerate(layers[name]['data']):
        if gid:
            canvas.alpha_composite(tile(gid), ((index % m['width'])*32, (index // m['width'])*32))
for obj in layers['Entities']['objects']:
    if obj.get('type') == 'urban':
        canvas.alpha_composite(tile(obj['gid']), (int(obj['x']), int(obj['y']-obj['height'])))
draw = ImageDraw.Draw(canvas)
for obj in layers['Entities']['objects']:
    if obj.get('type') != 'building':
        continue
    x, y = obj['x'], obj['y']
    draw.rectangle((x, y, x+obj['width']-1, y+obj['height']-1), outline='yellow', width=2)
    draw.rectangle((x, y, x+70, y+13), fill='black')
    draw.text((x+2, y+1), obj['name'], fill='yellow')
canvas.convert('RGB').save(sys.argv[1])
