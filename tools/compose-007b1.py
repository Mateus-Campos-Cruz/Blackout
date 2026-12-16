"""Apply the 007-B.1 urban composition once to the existing 007-B map."""
import copy
import json
from pathlib import Path

path = Path('assets/world/lumen_artistic.tmj')
map_data = json.loads(path.read_text(encoding='utf-8'))
layers = {layer['name']: layer for layer in map_data['layers']}
objects = layers['Entities']['objects']
assert not any(o['name'].startswith('district_') for o in objects)
templates = {o['name']: o for o in objects if o.get('type') == 'building'}
mask = layers['Collision']['data']
used = set()
for obj in objects:
    if obj.get('type') in ('building', 'facade'):
        for y in range(int(obj['y'] / 32), int((obj['y'] + obj['height']) / 32)):
            for x in range(int(obj['x'] / 32), int((obj['x'] + obj['width']) / 32)):
                used.add((x, y))

# Reuse the existing validated building assemblies. The historic collision
# blocks remain unchanged; no gameplay object is moved or removed.
placements = [
    ('02', 9, 3), ('04', 13, 3),
    ('02', 2, 20), ('02', 6, 20), ('04', 10, 20),
    ('02', 2, 26), ('03', 6, 26),
    ('05', 43, 23), ('05', 48, 23), ('06', 53, 22),
    ('06', 2, 37), ('03', 8, 38), ('02', 14, 38),
    ('06', 23, 37), ('03', 29, 38),
]
for number, (kind, x, y) in enumerate(placements, 1):
    src = templates['building_' + kind]
    sx, sy = int(src['x'] / 32), int(src['y'] / 32)
    w, h = int(src['width'] / 32), int(src['height'] / 32)
    cells = {(x + dx, y + dy) for dy in range(h) for dx in range(w)}
    assert not cells & used, (number, cells & used)
    assert all(mask[cy * 64 + cx] for cx, cy in cells), number
    assert all(not layers['details']['data'][cy * 64 + cx] for cx, cy in cells), number
    for layer in ('structures', 'details'):
        before = layers[layer]['data'][:]
        for dy in range(h):
            for dx in range(w):
                layers[layer]['data'][(y + dy) * 64 + x + dx] = before[(sy + dy) * 64 + sx + dx]
    obj = copy.deepcopy(src)
    obj.update(id=map_data['nextobjectid'], name=f'district_{number:02}', x=x * 32, y=y * 32)
    map_data['nextobjectid'] += 1
    objects.append(obj)
    used |= cells

path.write_text(json.dumps(map_data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Adicionadas {len(placements)} construções modulares; Collision preservada.')
