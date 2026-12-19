"""Copy native device art and index source masks for offline use."""
import json
import shutil
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root / 'assets/sprites/environment'
out.mkdir(exist_ok=True)
sources = []
for code in ('08', '09', '11'):
    package = root / 'art/lumen' / ('LUM-T' + code)
    data = json.loads((package / f'LIGHT_SOURCES_LUM_T{code}.json').read_text('utf8'))
    for entry in data:
        if code == '08':
            key, points, color, power, radius, mask, state = (
                entry['id'], entry['emission_points_px'], entry['suggested_light_rgb'],
                entry['suggested_intensity_relative'], entry['suggested_radius_px'],
                entry['files']['emissive'], 'powered')
        elif code == '09':
            key, points, color, power, radius, mask, state = (
                entry['id'], [entry['xy']], entry['cor'], entry['intensidade_sugerida'],
                entry['raio_px_sugerido'], entry['mascara'], entry['estado'])
        else:
            key, points, color, power, radius, mask, state = (
                entry['resourceId'], [entry['point']], entry['color'],
                entry['relativeIntensitySuggested'], entry['radiusPxSuggested'],
                entry['mask'], entry['state'])
        source = package / mask
        if not source.is_file():
            raise FileNotFoundError(source)
        sources.append(dict(resource=key, state=state, points=points, color=color,
                            intensity=power, radius=radius, mask=source.relative_to(root).as_posix()))

(out / 'emission.json').write_text(json.dumps(sources, ensure_ascii=False, indent=2) + '\n', 'utf8')
t11 = root / 'art/lumen/LUM-T11'
for name in ('checkpoint_activation', 'terminal_processing', 'collectible_indicator'):
    shutil.copyfile(t11 / 'animations' / name / 'spritesheet.png', out / f'lumen_t11_{name}.png')
states = json.loads((t11 / 'INTERACTION_STATES_LUM_T11.json').read_text('utf8'))
for key, wanted in {'LUM-INT-03': ['available', 'success'], 'LUM-INT-05': ['locked', 'active'],
                    'LUM-T11-A-04': ['activated', 'available', 'powered']}.items():
    for state in wanted:
        asset = next(row['asset'] for row in states[key] if row['state'] == state)
        shutil.copy(t11 / asset, out)
print(len(sources), 'validated emission records')
