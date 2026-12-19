"""Place two vetted building templates on previously blocked experimental cells."""
import copy
import json
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'assets/world/lumen_artistic.tmj'
world = json.loads(path.read_text(encoding='utf-8'))
layers = {layer['name']: layer for layer in world['layers']}
objects = layers['Entities']['objects']
for name, source, x, y in [('extension_01', 'district_03', 36, 26),
                            ('extension_02', 'district_06', 36, 36)]:
    if any(obj['name'] == name for obj in objects):
        raise ValueError('Building already exists: ' + name)
    template = next(obj for obj in objects if obj['name'] == source)
    sx, sy = template['x'] // 32, template['y'] // 32
    for dy in range(4):
        for dx in range(4):
            i = (y + dy) * 64 + x + dx
            if (layers['Collision']['data'][i] == 0 or
                    layers['terrain']['data'][i] not in (3, 4) or
                    layers['structures']['data'][i] or layers['details']['data'][i]):
                raise ValueError(f'Invalid destination {x + dx},{y + dy}')
            for layer in ('structures', 'details'):
                layers[layer]['data'][i] = layers[layer]['data'][(sy + dy) * 64 + sx + dx]
    building = copy.deepcopy(template)
    building.update(id=world['nextobjectid'], name=name, x=x * 32, y=y * 32)
    world['nextobjectid'] += 1
    objects.append(building)
path.write_text(json.dumps(world, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
