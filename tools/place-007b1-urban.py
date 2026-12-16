"""Distribute the 007-B urban objects along existing solid boundaries."""
import json
from pathlib import Path

path = Path('assets/world/lumen_artistic.tmj')
m = json.loads(path.read_text(encoding='utf-8'))
layers = {layer['name']: layer for layer in m['layers']}
objects = layers['Entities']['objects']
mask = layers['Collision']['data']
positions = {
    'urban_bin': (8, 8), 'urban_recycle_bin': (17, 8),
    'urban_bench_h': (13, 25), 'urban_bench_v': (13, 27),
    'urban_hydrant': (13, 29), 'urban_bollard': (12, 41),
    'urban_wood_crate': (18, 37), 'urban_metal_crate': (18, 39),
    'urban_stacked_crates': (18, 41), 'urban_barrier': (25, 36),
    'urban_planter': (8, 36), 'urban_handcart': (30, 36),
    'urban_trash_bag': (10, 14), 'urban_trash_group': (27, 14),
    'urban_pallet': (33, 36), 'urban_cone': (11, 36),
    'urban_distribution_box': (44, 20), 'urban_energy_module': (48, 20),
    'urban_public_terminal': (52, 20), 'urban_communications': (56, 20),
    'urban_generator': (58, 21), 'urban_battery': (58, 20),
    'urban_toolbox': (12, 8), 'urban_cable_reel': (43, 21),
    'urban_payment': (13, 24), 'urban_cooler': (13, 28),
    'urban_streetlight': (15, 36), 'urban_surveillance': (46, 20),
    'urban_comms_pole': (54, 20), 'urban_vending': (14, 36),
    'urban_totem': (16, 36), 'urban_technical_cabinet': (18, 36),
}
assert len(set(positions.values())) == len(positions) == 32
found = set()
for obj in objects:
    name = obj['name']
    if name not in positions:
        continue
    assert obj['type'] == 'urban'
    x, y = positions[name]
    if name not in ('urban_trash_bag', 'urban_trash_group'):
        assert mask[y * 64 + x], name
    obj['x'], obj['y'] = x * 32, (y + 1) * 32
    found.add(name)
assert found == set(positions)
path.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Redistribuídos 32 objetos urbanos.')
