# Safe 010 preparation: preserve approved maps and refresh connection metadata only.
# The approved interior TMJs are editing sources in Tiled. This command never
# regenerates their art/physics or reconstructs the exterior.
from pathlib import Path
import runpy
ROOT=Path(__file__).resolve().parents[1]
if __name__=='__main__':
    runpy.run_path(str(ROOT/'tools/review-definitive.py'),run_name='__main__')
