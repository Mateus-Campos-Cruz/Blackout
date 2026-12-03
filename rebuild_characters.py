"""Build game sprites from the supplied Matteo and Íon reference sheets.

Requires Pillow. Coordinates are fixed to the supplied sheets so that poses use
the same scale and baseline rather than being independently stretched.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
files = sorted((ROOT / 'reference' / 'matteo_ion').glob('*.png'))
walk, attack, _, _, ion, _ = [Image.open(p).convert('RGBA') for p in files]
out = ROOT / 'assets' / 'sprites'

def frame(source, box, size, scale, baseline, name):
    crop = source.crop(box)
    # The reference sheets contain faint, translucent background debris.
    alpha = crop.getchannel('A').point(lambda a: 0 if a < 100 else 255)
    crop.putalpha(alpha)
    crop = crop.resize((round(crop.width * scale), round(crop.height * scale)), Image.Resampling.NEAREST)
    canvas = Image.new('RGBA', size)
    canvas.alpha_composite(crop, ((size[0] - crop.width) // 2, baseline - crop.height))
    canvas.save(out / (name + '.png'))

directions = ['down', 'left', 'right', 'up']
xs = [450, 631, 813, 995]
# Identical crop dimensions and foot line for every frame in each walk row.
for row, direction in enumerate(directions):
    for col, x in enumerate(xs):
        for action, y in [('idle', 150 + row * 133), ('walk', 680 + row * 130)]:
            box = (x - 67, y - 140, x + 67, y + 3)
            name = f'mateus_{direction}_{action}' + (f'_{col}' if action == 'walk' else '')
            if action == 'idle' and col: continue
            frame(walk, box, (64, 80), .49, 78, name)
    # The clean walk poses also provide a consistent silhouette for dodge and
    # PEM while the game draws their movement and energy effects separately.
    for action in ('dodge', 'pem'):
        for col in range(4):
            source = out / f'mateus_{direction}_{"walk" if action == "dodge" else "idle"}{"_" + str(col) if action == "dodge" else ""}.png'
            Image.open(source).save(out / f'mateus_{direction}_{action}_{col}.png')

# Attack rows are front, left, right, back. Use a fixed crop and scale so the
# body does not change size when the energy arc extends beyond the character.
for row, direction in enumerate(directions):
    for col, x in enumerate([157, 470, 783, 1097]):
        y = 290 + row * 313
        frame(attack, (x-150, y-260, x+150, y), (96, 80), .30, 78,
              f'mateus_{direction}_attack_{col}')

# Front-facing hovering frames form a closed flap cycle; keep Íon's center fixed.
for action in ('hover', 'laser', 'scan'):
    for i, col in enumerate([0, 1, 2, 3, 2, 1, 0, 1]):
        x = [157, 470, 783, 1097][col]
        frame(ion, (x-150, 35, x+150, 290), (72, 58), .22, 57,
              f'ion_{action}_{i}')
