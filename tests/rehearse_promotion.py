"""Replay the historical migration and test the actual official game. Run with the project's Python on Windows."""

from __future__ import annotations

import contextlib
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import struct
import zlib
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
WORLD = Path("assets/world")
OFFICIAL = "lumen.tmj"
TERRAIN = "lumen_terrain.tmj"
FIXTURE = ROOT / "tests/fixtures" / TERRAIN
RUNTIME = ("game.js", "collision.js", "tiled-entities.js", "map-adapter.js", "index.html", "style.css", "tileset-images.js")
CHROME = Path(os.environ["ProgramFiles"]) / "Google/Chrome/Application/chrome.exe"


def check(ok, message):
    if not ok:
        raise RuntimeError(message)


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def protected():
    files = [ROOT / name for name in RUNTIME]
    files.append(FIXTURE)
    for folder in ("assets", "reference"):
        files.extend(f for f in (ROOT / folder).rglob("*") if f.is_file())
    return {f.relative_to(ROOT): digest(f) for f in files}


def run(root, *args, timeout=90):
    result = subprocess.run(
        args, cwd=root, env={**os.environ, "PYTHONUTF8": "1"},
        capture_output=True, encoding="utf-8", errors="replace", timeout=timeout,
    )
    output = result.stdout + result.stderr
    check(result.returncode == 0, f"Falhou {args}: {output[-5000:]}")
    return output


def replay(root):
    # Regenerate the initial migration without touching the editable map.
    for name in ("lumen.tsj", "collision.tsj", "lumen_map.json", "tileset.png", "collision.png"):
        shutil.copyfile(ROOT / WORLD / name, root / name)
    shutil.copyfile(FIXTURE, root / TERRAIN)
    print(run(ROOT, "node", "scripts/generate-collision.js", root / TERRAIN,
              root / "lumen_map.json", root / OFFICIAL).strip())
    print(run(ROOT, sys.executable, "-B", "tools/validate_map.py", "--compare", root).strip())
    print("Migração original reproduzida em", root)


def synthetic_png(width, height):
    def chunk(name, data):
        return struct.pack(">I", len(data)) + name + data + struct.pack(">I", zlib.crc32(name + data))
    raw = (b"\x00" + b"\x33\x88\xcc\xff" * width) * height
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


def patterned_png(columns, rows, red):
    width, height = columns * 32, rows * 32
    def chunk(name, data):
        return struct.pack(">I", len(data)) + name + data + struct.pack(">I", zlib.crc32(name + data))
    rows_data = []
    for y in range(height):
        line = bytearray(b"\x00")
        for x in range(width):
            index = (y // 32) * columns + x // 32
            line.extend((red, 30 + index * 10, 100 + index * 5, 255))
        rows_data.append(line)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(b"".join(rows_data))) + chunk(b"IEND", b""))


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        name = urlsplit(self.path).path
        self.server.requests.add(name)
        if name in self.server.delayed:
            time.sleep(.35)
        file = self.server.files.get(name)
        if name in self.server.fail_once:
            self.server.fail_once.remove(name)
            self.send_error(404)
            return
        if not file or self.server.overrides.get(name, True) is None:
            self.send_error(404)
            return
        data = self.server.overrides[name] if name in self.server.overrides else file.read_bytes()
        types = {".html": "text/html", ".js": "application/javascript",
                 ".css": "text/css", ".png": "image/png"}
        self.send_response(200)
        self.send_header("Content-Type", types.get(file.suffix, "application/json") + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        try:
            self.wfile.write(data)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError) as exc:
            # Chrome may dispose an iframe with a resource still in flight.
            print(f"Conexão encerrada pelo cliente em {name} ({exc})")


@contextlib.contextmanager
def serve(root):
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        files = [root / f for f in (*RUNTIME, "tests/tiled.html", "tests/tiled-tests.js", "tests/tileset-images.html", "tests/tileset-images-browser.js")]
        files.append(root / 'lighting.js')
        files.append(FIXTURE)
        files.append(root / "tests/fixtures/game-004c-baseline.js")
        files.append(root / "tests/fixtures/game-005c-baseline.js")
        files.extend(f for f in (root / "assets").rglob("*") if f.is_file())
        server.files = {"/" + f.relative_to(root).as_posix(): f for f in files}
        for name in ("experimental_a.png", "experimental_b.png", "shared.png"):
            server.files["/assets/world/tilesets/" + name] = root / "assets/world/tileset.png"
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield server
        finally:
            server.shutdown()
            thread.join()


def chrome(root, server, page, overrides, fail_once=(), delayed=()):
    server.requests = set()
    server.overrides = overrides
    server.fail_once = set(fail_once)
    server.delayed = set(delayed)
    url = f"http://127.0.0.1:{server.server_port}/{page}"
    profile = tempfile.mkdtemp(prefix="browser-", dir=root)
    if page.startswith("tests/tileset-images.html") or page == "tests/tiled.html":
        return run(root, "node", ROOT / "tests/chrome-real.js", CHROME, profile, url, timeout=90)
    # Wait for boot completion in real time. A virtual-time dump may precede
    # network/decoder completion and leave Chrome holding its temporary profile.
    return run(root, "node", ROOT / "tests/chrome-real.js", CHROME, profile, url, "", "boot", timeout=90)


def browser_tests(root, profiles):
    world = root / WORLD
    tmj = "/assets/world/lumen.tmj"
    tsj = "/assets/world/collision.tsj"
    raw = json.loads((world / OFFICIAL).read_bytes())
    terrain_only = FIXTURE.read_bytes()
    logical = json.loads((world / "collision.tsj").read_bytes())

    def data(edit):
        return json.dumps(edit).encode()

    def layer(**changes):
        return data({**raw, "layers": [raw["layers"][0], {**raw["layers"][1], **changes}]})

    # Each page loads the unchanged index, game and collision scripts in a fresh profile.
    cases = [
        ("oficial", {}, None),
        ("sem Collision", {tmj: terrain_only}, "Collision ausente"),
        ("duplicada", {tmj: data({**raw, "layers": raw["layers"] + [raw["layers"][1]]})}, "use terrain"),
        ("TSJ inválido", {tsj: data({**logical, "tilecount": 2})}, "tileset Collision"),
        ("GID visual na física", {tmj: layer(data=[1] + raw["layers"][1]["data"][1:])}, "GID fora do tileset Collision"),
        ("dimensões", {tmj: layer(width=63)}, "camada Collision"),
        ("referência insegura", {tmj: data({**raw, "tilesets": [raw["tilesets"][0],
            {**raw["tilesets"][1], "source": "../collision.tsj"}]})}, "referência ao tileset Collision"),
        ("TSJ indisponível", {tsj: None}, "HTTP 404"),
        ("mapa misto bloqueado", {tmj: data({**raw, "tilesets": raw["tilesets"] +
            [{"firstgid": 40, "source": "tilesets/experimental_a.tsj"}]})},
            "tilesets experimentais não estão habilitados"),
        ("atlas ausente", {"/assets/world/tileset.png": None}, "Falha ao carregar imagem"),
        ("atlas corrompido", {"/assets/world/tileset.png": synthetic_png(448, 32)[:33]}, "Falha ao carregar imagem"),
        ("atlas dimensões", {"/assets/world/tileset.png": synthetic_png(32, 32)}, "Dimensões incompatíveis"),
    ]
    with serve(root) as server:
        for name, changes, expected in cases:
            dom = chrome(profiles, server, "index.html", changes)
            requests = server.requests
            check(tmj in requests and "/tests/fixtures/lumen_terrain.tmj" not in requests,
                  f"Rota de produção inesperada: {name}")
            if expected is None:
                check("SISTEMA PRONTO" in dom and tsj in requests and 'id="new-game" class="primary">' in dom,
                      f"Produção não iniciou: {dom[:1800]}")
                print("BOOT OK:", sorted(n for n in requests if n.startswith("/assets/world/")))
            else:
                check("ERRO NO CARREGAMENTO" in dom and "SISTEMA PRONTO" not in dom and expected in dom
                      and (("/assets/world/tileset.png" in requests) == name.startswith("atlas "))
                      and all(re.search(f'id="{btn}"[^>]*disabled', dom) for btn in ("new-game", "continue-game")),
                      f"Falha não tratada: {name}: {dom[:1800]}")
                print("REJEITADO:", name, re.search(r'Erro ao carregar o mapa: (.*?) Use um servidor', dom)[1])
        dom = chrome(profiles, server, "tests/tiled.html", {
            "/assets/world/tilesets/experimental_a.png": patterned_png(16, 1, 200),
            "/assets/world/tilesets/experimental_b.png": patterned_png(4, 4, 50),
        })
        results = re.search(r'<pre id="results">([\s\S]*?)</pre>', dom)
        check(results is not None, "Chrome sem resultados")
        print(results[1])
        check("91 passaram; 0 falharam" in results[1] and results[1].count("PASS ") == 91,
              "Suíte Chrome incompleta")
        evidence_dir = Path(tempfile.mkdtemp(prefix="blackout-005d-evidence-"))
        for name in ("official", "mixed"):
            shot = re.search(r'<img id="evidence-' + name + r'"[^>]*src="data:image/png;base64,([^"]+)"', dom)
            check(shot is not None, "Captura ausente: " + name)
            target = evidence_dir / (name + ".png")
            target.write_bytes(base64.b64decode(shot[1], validate=True))
            print("CAPTURA", name, target)
        prefix = "/assets/world/tilesets/"
        paths = {prefix+"experimental_a.png": synthetic_png(512,32),
                 prefix+"experimental_b.png": synthetic_png(128,128),
                 prefix+"shared.png": synthetic_png(512,32)}
        for mode, expected in (("normal",6),("missing",1),("corrupt",1),("dimensions",1),("retry",1)):
            changes = dict(paths)
            if mode == "missing": changes[prefix+"experimental_b.png"] = None
            if mode == "corrupt": changes[prefix+"experimental_b.png"] = synthetic_png(128,128)[:33]
            if mode == "dimensions": changes[prefix+"experimental_b.png"] = synthetic_png(32,32)
            fail_once = (prefix+"experimental_b.png",) if mode == "retry" else ()
            dom = chrome(profiles, server, "tests/tileset-images.html?scenario="+mode, changes, fail_once,
                         (prefix+"experimental_b.png",) if mode != "normal" else ())
            output = re.search(r'<pre id="results"[^>]*>([\s\S]*?)</pre>', dom)
            check(output is not None, "Chrome sem resultados de imagens")
            print("IMAGENS", mode, output[1])
            metrics = re.search(r'data-metrics="([^"]*)"', dom)
            if metrics: print("MÉTRICAS", metrics[1])
            check(f"{expected} passaram; 0 falharam." in output[1] and output[1].count("PASS ") == expected,
                  "Suíte Chrome de imagens incompleta: "+mode)


def main():
    before = protected()
    check(CHROME.is_file(), "Chrome não localizado")
    temp = Path(tempfile.gettempdir()).resolve()
    check(not temp.is_relative_to(ROOT), "Use uma pasta temporária externa ao projeto")
    try:
        with tempfile.TemporaryDirectory(prefix="blackout-d4-", dir=temp) as folder:
            root = Path(folder).resolve()
            check(root.parent == temp and root.name.startswith("blackout-d4-"), "Raiz temporária inesperada")
            print("Ambiente:", root, flush=True)
            replay(root)
            browser_tests(ROOT, root)
            check(root == Path(folder).resolve() and root.parent == temp, "Diretório temporário alterado")
        check(not root.exists(), "Temporários remanescentes")
    finally:
        check(before == protected(), "Hashes de origem divergentes")
        print("SHA-256 preservado:", len(before), "arquivos de produção e referência")
    print("Ensaio 003-D4 concluído. Ambiente temporário removido.")


if __name__ == "__main__":
    main()
