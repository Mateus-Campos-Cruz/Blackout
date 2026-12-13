"""Real Chrome test for prepared artistic atlases; no official map is changed."""
import base64
import re
import subprocess
import tempfile
from pathlib import Path
from rehearse_promotion import ROOT, CHROME, serve

def main():
    asset="/assets/world/tilesets/lumen/lumen_terrain_02.png"
    with tempfile.TemporaryDirectory(prefix="blackout-f1-profiles-") as temp:
        with serve(ROOT) as server:
            server.files["/tests/artistic-atlases.html"]=ROOT/"tests/artistic-atlases.html"
            server.files["/tests/artistic-atlases-browser.js"]=ROOT/"tests/artistic-atlases-browser.js"
            for fault,expected in (("",6),("missing",1),("corrupt",1)):
                server.requests=set();server.fail_once=set();server.delayed=set();server.overrides={}
                if fault=="missing":server.overrides[asset]=None
                if fault=="corrupt":server.overrides[asset]=(ROOT/"assets/world/tilesets/lumen/lumen_terrain_02.png").read_bytes()[:33]
                profile=Path(temp)/("browser-"+(fault or "normal"));profile.mkdir()
                url=f"http://127.0.0.1:{server.server_port}/tests/artistic-atlases.html"+("?fault="+fault if fault else "")
                run=subprocess.run(["node",str(ROOT/"tests/chrome-real.js"),str(CHROME),str(profile),url],
                                   cwd=ROOT,capture_output=True,encoding="utf-8",errors="replace",timeout=90)
                if run.returncode:raise RuntimeError(run.stderr[-5000:])
                dom=run.stdout;m=re.search(r'<pre id="results">(.*?)</pre>',dom,re.S)
                if not m:raise RuntimeError("Resultados ausentes: "+dom[:1500])
                print("CENÁRIO",fault or "normal",m[1])
                if f"{expected} passaram; 0 falharam." not in m[1] or m[1].count("PASS ")!=expected:raise RuntimeError("Falha no ensaio artístico")
                if not fault:
                    folder=Path(tempfile.mkdtemp(prefix="blackout-f1-evidence-"))
                    for name in ("sheet","composition"):
                        match=re.search(r'<img id="evidence-'+name+r'"[^>]*src="data:image/png;base64,([^"]+)"',dom)
                        if not match:raise RuntimeError("Captura ausente: "+name)
                        target=folder/(name+".png");target.write_bytes(base64.b64decode(match[1],validate=True));print("CAPTURA",name,target)
if __name__=="__main__":
    main()
