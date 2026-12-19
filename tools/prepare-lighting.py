"""Audit LUM-T12 and copy runtime-only lighting resources with local-index rules."""
import hashlib
import json
import shutil
from pathlib import Path

root = Path(__file__).resolve().parents[1]
package = root / 'art/lumen/LUM-T12'
out = root / 'assets/lighting'
out.mkdir(exist_ok=True)
hashes = 0
for line in (package / 'SHA256SUMS.txt').read_text('utf8').splitlines():
    digest, relative = line.split(None, 1)
    assert hashlib.sha256((package / relative.strip()).read_bytes()).hexdigest() == digest, relative
    hashes += 1
read = lambda name: json.loads((package / 'metadata' / (name + '_LUM_T12.json')).read_text('utf8'))
registry = read('TILE_REGISTRY')
resources = {r['id']: r for r in registry['resources']}
assert len(resources) == 104
animations = read('ANIMATIONS')['animations']
assert len(animations) == 12
for a in animations:
    assert sum(f['duration_ms'] for f in a['frames']) == a['total_duration_ms']
    assert all(f['id'] in resources for f in a['frames'])
images = {}
for key, family in registry['families'].items():
    src = package / 'atlas' / family['atlas']
    shutil.copyfile(src, out / src.name)
    images[key] = dict(file=src.name, width=family['columns']*family['cell_px'],
                       height=family['rows']*family['cell_px'])
rules = []
def add(source, rect, overlay, crop=None, mask=None, animation=None, owner=None, halo=True):
    emitter = next((e for e in read('LIGHT_EMITTERS')['emitters'] if e['overlay'] == overlay), None)
    rules.append(dict(source=source, rect=rect, overlay=overlay, crop=crop or [0,0,rect[2],rect[3]],
                      mask=mask, animation=animation, owner=owner, halo=halo, light=emitter))

add('lumen_openings_04', [32,32,32,32], 'LUM-T12-B-00')
add('lumen_openings_04', [96,64,32,32], 'LUM-T12-B-02', owner='LUM-BLD-03')
add('lumen_openings_04', [96,64,32,32], 'LUM-T12-B-01', owner='LUM-BLD-04')
add('lumen_urban_tall_07c', [0,0,32,64], 'LUM-T12-B-05',
    crop=[0,0,32,32], animation='LIGHT-FLICKER')
add('lumen_urban_equipment_07b', [64,0,32,32], 'LUM-T12-B-14')
for index,b in [(0,3),(1,4),(10,6),(12,10),(14,12),(15,13)]:
    add('lumen_neon_08c', [(index%4)*32,(index//4)*32,32,32], f'LUM-T12-B-{b:02}',
        animation={3:'NEON-UNSTABLE',12:'EMERGENCY-PULSE'}.get(b))
add('lumen_industrial_pipes_09a', [0,0,32,32], 'LUM-T12-B-08')
# The surface of an unpowered unit is not a light source.
add('lumen_urban_equipment_07b',[96,0,32,32],'LUM-T12-B-15',halo=False)
emissions = json.loads((root / 'assets/sprites/environment/emission.json').read_text('utf8'))
used_masks = {}
def original(source,rect,entry,crop=None,point=None,owner=None):
    mask = entry['mask']
    if mask not in used_masks:
        name = 'mask_' + str(len(used_masks)) + '.png'
        shutil.copyfile(root / mask, out / name)
        # Original masks retain native size, validated by the runtime decoder.
        used_masks[mask] = name
    rules.append(dict(source=source,rect=rect,mask=used_masks[mask],
                      crop=crop or [0,0,rect[2],rect[3]],owner=owner,
                      points=point if point is not None else entry['points'],
                      color=entry['color'],intensity=entry['intensity'],radius=entry['radius']))
for e in emissions:
    rid,state=e['resource'],e['state']
    if rid.startswith('LUM-T08-A-') and state=='powered':
        idx=int(rid[-2:])
        # Wide signs were split into adjacent cells without resampling.
        for bx in range(2):
            local=(idx//4)*8+(idx%4)*2+bx
            original('lumen_signs_08a',[(local%8)*32,(local//8)*32,32,32],e,
                     crop=[bx*32,0,32,32],
                     point=[[x-bx*32,y] for x,y in e['points'] if bx*32<=x<(bx+1)*32])
    elif rid.startswith('LUM-T08-B-') and state=='powered':
        idx=int(rid[-2:])
        original('lumen_signage_08b',[(idx%4)*32,(idx//4)*32,32,32],e)
    elif rid.startswith('T09-C-') and state=='powered':
        idx=int(rid[-2:])
        for by in range(2):
            for bx in range(2):
                local=(idx//4)*16+(idx%4)*2+by*8+bx
                original('lumen_energy_equipment_09c',[(local%8)*32,(local//8)*32,32,32],e,
                         crop=[bx*32,by*32,32,32],
                         point=[[x-bx*32,y-by*32] for x,y in e['points']
                                if bx*32<=x<(bx+1)*32 and by*32<=y<(by+1)*32])
    elif rid.startswith('LUM-T11-A-') and state=='powered':
        idx=int(rid[-2:])
        original('lumen_interactive_terminals_11a',[(idx%4)*32,(idx//4)*32,32,32],e)
    elif rid=='LUM-T11-C-02' and state=='powered':
        original('lumen_collectibles_11c',[64,0,32,32],e)
    elif rid=='LUM-T11-A-04' and state in ['powered','available','activated']:
        original('lumen_interactive_terminals_11a_04_'+state,[0,0,32,32],e)
    elif rid=='LUM-INT-03' and state in ['powered','processing','success']:
        if state=='processing':
            for i in range(4):
                original('lumen_t11_terminal_processing',[i*64,0,64,96],e)
        else:
            original('lumen_int_03_'+('available' if state=='powered' else state),[0,0,64,96],e)
    elif rid=='LUM-INT-05' and state in ['locked','active']:
        original('lumen_int_05_'+state,[0,0,96,96],e)
    elif rid=='LUM-T11-D-00' and state=='activated':
        original('lumen_t11_checkpoint_activation',[256,0,64,64],e)
config = dict(version=1, images=images, resources=resources, animations=animations,
              dustCells=[[12,11],[28,12],[13,30],[25,34],[49,12],[51,31]],
              emitters=read('LIGHT_EMITTERS')['emitters'],rules=rules,
              atmosphere=read('VFX_CONFIG'), masks=sorted(set(used_masks.values())),
              audit=dict(hashes=hashes,originalEmissions=len(emissions),resources=len(resources)),
              settings=dict(ambient='#434f76',opacity=.88,intensity=1.6,occlusion=True,
                            maxLights=48,maxAtmosphere=8,quality='high',enabled=True,reducedMotion=False))
(out / 'config.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n','utf8')
print('Audited',hashes,'hashes,',len(resources),'resources,',len(rules),'attachment rules')
