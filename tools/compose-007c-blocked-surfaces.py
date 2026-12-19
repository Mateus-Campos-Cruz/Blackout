"""Replace exposed historical block artwork with existing architectural tiles.

Only terrain artwork changes. Collision, details, objects and existing structures
are left intact. The input must match the audited 007-C composition.
"""
import json
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'assets/world/lumen_artistic.tmj'
world = json.loads(path.read_text(encoding='utf-8'))
layers = {layer['name']: layer for layer in world['layers']}
terrain = layers['terrain']['data']
structures = layers['structures']['data']
physical = layers['Collision']['data']
targets = {i for i, gid in enumerate(terrain) if gid in (3, 4) and not structures[i]}
if len(targets) != 321 or any(not physical[i] for i in targets):
    raise ValueError('Unexpected source map or unblocked target')
original = terrain[:]
for i in sorted(targets):
    x, y = i % world['width'], i // world['width']
    below = i + world['width']
    # Roofs join the existing mass of a building. The exposed lower edge is
    # a facade; narrow vertical strips remain wall rather than walkable floor.
    has_below = y + 1 < world['height'] and (below in targets or bool(structures[below]))
    left = x > 0 and i - 1 in targets
    right = x + 1 < world['width'] and i + 1 in targets
    if has_below and (left or right):
        local = (0 if not left else 2 if not right else 1) + 4 * ((x // 5 + y // 7) % 3)
        terrain[i] = 88 + local
    else:
        local = 6 if not left and right else 7 if left and not right else (x + y) % 4
        terrain[i] = 56 + local
assert all(terrain[i] == original[i] for i in range(len(terrain)) if i not in targets)
path.write_text(json.dumps(world, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'Replaced {len(targets)} blocked-cell terrain tiles')
