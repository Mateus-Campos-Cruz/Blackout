"""Capture the real renderer with isolated storage, never the production boot."""
import base64
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from rehearse_promotion import ROOT, CHROME, serve

VIEWS = ('inicio', 'rua', 'cruzamento', 'quarteirao', 'industrial',
         'portao-fechado', 'portao-aberto', 'minimapa', 'mapa-ampliado')

def main():
    if len(sys.argv) != 2:
        raise SystemExit('Uso: python tests/rehearse_artistic_composition.py <novo-diretorio-de-capturas>')
    destination = Path(sys.argv[1]).resolve()
    if destination.exists():
        raise SystemExit('O diretório de capturas já existe; escolha outro.')
    if not destination.parent.is_dir():
        raise SystemExit('O diretório pai das capturas deve existir.')
    with tempfile.TemporaryDirectory(prefix='blackout-f3-profile-') as profile:
        with serve(ROOT) as server:
            for name in ('tests/artistic-composition.html', 'tests/artistic-composition-browser.js'):
                server.files['/' + name] = ROOT / name
            server.requests=set(); server.overrides={}; server.fail_once=set(); server.delayed=set()
            url=f'http://127.0.0.1:{server.server_port}/tests/artistic-composition.html'
            run=subprocess.run(['node',str(ROOT/'tests/chrome-real.js'),str(CHROME),profile,url],
                               cwd=ROOT,capture_output=True,encoding='utf-8',errors='replace',timeout=90)
            if run.returncode:
                raise RuntimeError(run.stderr[-5000:])
            dom=run.stdout
            match=re.search(r'<pre id="results">(.*?)</pre>',dom,re.S)
            if not match:
                raise RuntimeError('Resultados ausentes: '+dom[:1500])
            print(match[1])
            shots={}
            for name in VIEWS:
                for label in ('historico','artistico'):
                    key=f'{label}-{name}'
                    match=re.search(r'<img id="evidence-'+re.escape(key)+r'"[^>]*src="data:image/png;base64,([^"]+)"',dom)
                    if not match:
                        raise RuntimeError('Captura ausente: '+key)
                    shots[key]=base64.b64decode(match[1],validate=True)
            destination.mkdir()
            for key,data in shots.items():
                (destination/(key+'.png')).write_bytes(data)
            print('CAPTURAS',destination)
            if '7 passaram; 0 falharam.' not in dom or dom.count('PASS ') != 7:
                raise RuntimeError('Ensaio incompleto ou com falhas; capturas preservadas para diagnóstico')

if __name__=='__main__':
    main()
