"""Create the compact runtime clip table from the original ION-A01 metadata."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
metadata = root / 'art/lumen/ION-A01/metadata'
clips = json.loads((metadata / 'ION_ANIMATION_REGISTRY.json').read_text(encoding='utf-8'))['clips']
sprites = json.loads((metadata / 'ION_SPRITE_REGISTRY.json').read_text(encoding='utf-8'))['assets']
selected = {name: {'durations': clip['durations_ms'], 'frames': [
    [Path(sprites[f]['atlas']).stem, *sprites[f]['rect_xywh'][:2]] for f in clip['frames']
]} for name, clip in clips.items() if name.startswith(('TURN_', 'C_ACCEL_', 'C_BRAKE_'))}
target = root / 'assets/sprites/ion-a01/clips.json'
target.write_text(json.dumps(selected, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
