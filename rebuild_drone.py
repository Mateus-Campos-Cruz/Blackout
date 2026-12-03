"""Create registered drone poses from the five individual references.

Requires Pillow. The red sensor is used as the registration point so the
body stays in place as the rotors tilt and the exhaust changes length.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
sources = sorted((ROOT / 'reference' / 'Enemys' / 'Drone').glob('*.png'))
if len(sources) != 5:
    raise ValueError('Expected exactly five drone reference images')

for index, path in enumerate(sources):
    image = Image.open(path).convert('RGBA')
    alpha = image.getchannel('A').point(lambda a: 255 if a >= 100 else 0)
    image.putalpha(alpha)
    bounds = alpha.getbbox()
    if bounds is None:
        raise ValueError(f'Empty image: {path}')
    red = [(x, y) for y in range(bounds[1], bounds[3])
           for x in range(bounds[0], bounds[2])
           if (lambda p: p[0] > 220 and p[1] < 80 and p[2] < 80 and p[3] > 0)(image.getpixel((x, y)))]
    if not red:
        raise ValueError(f'Red sensor not found: {path}')
    cx = sum(p[0] for p in red) / len(red)
    cy = sum(p[1] for p in red) / len(red)
    crop = image.crop(bounds)
    scale = 64 / (bounds[2] - bounds[0])
    crop = crop.resize((round(crop.width * scale), round(crop.height * scale)), Image.Resampling.NEAREST)
    canvas = Image.new('RGBA', (80, 90))
    canvas.alpha_composite(crop, (round(40 - (cx - bounds[0]) * scale), round(53 - (cy - bounds[1]) * scale)))
    canvas.save(ROOT / 'assets' / 'sprites' / f'drone_{index}.png')
