"""Load the actual Tiled-exported synthetic world through a local Chrome Canvas test."""
import base64
import contextlib
import os
import re
import subprocess
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CHROME = Path(os.environ["ProgramFiles"]) / "Google/Chrome/Application/chrome.exe"

def main():
    if len(sys.argv) != 2:
        raise SystemExit("Uso: python tests/rehearse_multiatlas.py <mundo-exportado>")
    world = Path(sys.argv[1]).resolve(strict=True)
    files = {"/"+p.relative_to(ROOT).as_posix(): p for p in (ROOT/"assets/sprites").glob("*.png")}
    for name in ("game.js", "collision.js", "map-adapter.js", "tileset-images.js", "index.html", "style.css",
                 "tests/multiatlas-runtime.html", "tests/multiatlas-runtime.js"):
        files["/"+name] = ROOT/name
    for name in ("lumen.tmj","lumen_map.json","lumen.tsj","collision.tsj","tileset.png","collision.png",
                 "tilesets/experimental_a.tsj","tilesets/experimental_b.tsj","tilesets/experimental_a.png","tilesets/experimental_b.png"):
        files["/assets/world/"+name] = world/name

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args): pass
        def do_GET(self):
            name=urlsplit(self.path).path
            file=files.get(name)
            if not file or not file.is_file(): self.send_error(404); return
            data=file.read_bytes()
            types={".html":"text/html",".js":"application/javascript",".css":"text/css",".png":"image/png"}
            self.send_response(200)
            self.send_header("Content-Type",types.get(file.suffix,"application/json")+"; charset=utf-8")
            self.send_header("Content-Length",str(len(data)))
            self.send_header("Cache-Control","no-store")
            self.end_headers()
            try: self.wfile.write(data)
            except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError): pass

    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server:
        thread=threading.Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            with tempfile.TemporaryDirectory(prefix="blackout-005e-profile-") as profile:
                url=f"http://127.0.0.1:{server.server_port}/tests/multiatlas-runtime.html"
                result=subprocess.run(["node",str(ROOT/"tests/chrome-real.js"),str(CHROME),profile,url],
                                      cwd=ROOT,capture_output=True,encoding="utf-8",errors="replace",timeout=90)
                if result.returncode: raise RuntimeError(result.stderr[-5000:])
                dom=result.stdout
                m=re.search(r'<pre id="results">(.*?)</pre>',dom,re.S)
                if not m: raise RuntimeError("Resultados não encontrados: "+dom[:3000])
                print(m[1])
                if "5 passaram; 0 falharam." not in m[1]: raise RuntimeError("Falha no navegador")
                folder=Path(tempfile.mkdtemp(prefix="blackout-005e-evidence-"))
                for name in ("world","mini","map"):
                    shot=re.search(r'<img id="evidence-'+name+r'"[^>]*src="data:image/png;base64,([^"]+)"',dom)
                    if not shot: raise RuntimeError("Captura ausente: "+name)
                    target=folder/(name+".png")
                    target.write_bytes(base64.b64decode(shot[1],validate=True))
                    print("CAPTURA",name,target)
        finally:
            server.shutdown();thread.join()
if __name__=="__main__":
    main()
