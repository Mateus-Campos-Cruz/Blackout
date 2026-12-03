"""Extract the five reference poses for each enemy. Requires Pillow."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
SOURCES = {
    'dog': 'Cyber-Dog Animation Sprite Sheet-2.png',
    'humanoid': 'Cybernetic Trooper Animation Spritesheet-3.png',
}
OUT = ROOT / 'assets' / 'sprites'

for enemy, filename in SOURCES.items():
    sheet = Image.open(ROOT / 'reference' / 'Enemys' / filename).convert('RGBA')
    # Use the same scale for every pose of each enemy; center each cell and
    # align its bottom to a shared baseline to avoid size flicker.
    scale = {'drone': .18, 'dog': .19, 'humanoid': .17}[enemy]
    size = (80, 90)
    for i in range(5):
        x0 = round(i * sheet.width / 5)
        x1 = round((i + 1) * sheet.width / 5)
        crop = sheet.crop((x0, 0, x1, sheet.height))
        alpha = crop.getchannel('A').point(lambda a: 255 if a >= 100 else 0)
        crop.putalpha(alpha)
        bounds = alpha.getbbox()
        if not bounds:
            raise ValueError(f'Empty pose: {filename}, {i}')
        crop = crop.crop(bounds)
        crop = crop.resize((max(1, round(crop.width * scale)), max(1, round(crop.height * scale))), Image.Resampling.NEAREST)
        canvas = Image.new('RGBA', size)
        canvas.alpha_composite(crop, ((size[0] - crop.width) // 2, size[1] - crop.height - 3))
        canvas.save(OUT / f'{enemy}_{i}.png')
