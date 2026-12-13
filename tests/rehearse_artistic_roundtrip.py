"""Test the actual Tiled-exported artistic demonstration in isolated Chrome."""
import base64
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from rehearse_promotion import ROOT, CHROME, serve

def main():
    if len(sys.argv)!=2: raise SystemExit("Uso: python tests/rehearse_artistic_roundtrip.py <mundo-exportado>")
    world=Path(sys.argv[1]).resolve(strict=True)
    names=("lumen.tmj","lumen_map.json","lumen.tsj","collision.tsj","tileset.png","collision.png",
           "tilesets/lumen/lumen_terrain_01.tsj","tilesets/lumen/lumen_terrain_02.tsj","tilesets/lumen/lumen_terrain_02_completion.tsj",
           "tilesets/lumen/lumen_terrain_01.png","tilesets/lumen/lumen_terrain_02.png","tilesets/lumen/lumen_terrain_02_completion.png")
    for name in names:
        if not (world/name).is_file():raise RuntimeError("Arquivo exportado ausente: "+name)
    with tempfile.TemporaryDirectory(prefix="blackout-f2-profile-") as profile:
        with serve(ROOT) as server:
            for name in names:server.files["/assets/world/"+name]=world/name
            for name in ("tests/artistic-roundtrip.html","tests/artistic-roundtrip-browser.js"):server.files["/"+name]=ROOT/name
            server.requests=set();server.overrides={};server.fail_once=set();server.delayed=set()
            url=f"http://127.0.0.1:{server.server_port}/tests/artistic-roundtrip.html"
            run=subprocess.run(["node",str(ROOT/"tests/chrome-real.js"),str(CHROME),profile,url],cwd=ROOT,
                               capture_output=True,encoding="utf-8",errors="replace",timeout=90)
            if run.returncode:raise RuntimeError(run.stderr[-5000:])
            dom=run.stdout;m=re.search(r'<pre id="results">(.*?)</pre>',dom,re.S)
            if not m:raise RuntimeError("Resultados ausentes: "+dom[:1500])
            print(m[1])
            if "5 passaram; 0 falharam." not in m[1] or m[1].count("PASS ")!=5:raise RuntimeError("Falha no navegador")
            for name in names:
                if name.endswith((".tmj",".tsj",".png")) and not name.endswith("collision.png"):
                    if "/assets/world/"+name not in server.requests:raise RuntimeError("Recurso exportado não solicitado: "+name)
            shot=re.search(r'<img id="evidence-world"[^>]*src="data:image/png;base64,([^"]+)"',dom)
            if not shot:raise RuntimeError("Captura ausente")
            folder=Path(tempfile.mkdtemp(prefix="blackout-f2-evidence-"))
            target=folder/"artistic-export.png";target.write_bytes(base64.b64decode(shot[1],validate=True));print("CAPTURA",target)
if __name__=="__main__":main()
