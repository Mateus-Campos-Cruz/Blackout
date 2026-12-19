"""Run 005-F4 browser regression in a temporary Chrome profile."""
import base64
import html
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from rehearse_promotion import ROOT, CHROME, serve

def main():
    if len(sys.argv) != 2:
        raise SystemExit('Uso: python tests/rehearse_artistic_playable.py <novo-diretorio-de-evidencias>')
    dest=Path(sys.argv[1]).resolve()
    if dest.exists() or not dest.parent.is_dir():
        raise SystemExit('Use um diretório novo com pai existente.')
    with tempfile.TemporaryDirectory(prefix='blackout-f4-profile-') as profile:
        with serve(ROOT) as server:
            for name in ('artistic.html','tests/artistic-playable.html','tests/artistic-playable-browser.js'):
                server.files['/'+name]=ROOT/name
            server.requests=set();server.overrides={};server.fail_once=set();server.delayed=set()
            url=f'http://127.0.0.1:{server.server_port}/tests/artistic-playable.html'
            run=subprocess.run(['node',str(ROOT/'tests/chrome-real.js'),str(CHROME),profile,url],
                cwd=ROOT,capture_output=True,encoding='utf-8',errors='replace',timeout=90)
            if run.returncode: raise RuntimeError(run.stderr[-5000:])
            match=re.search(r'<pre id="results"([^>]*)>(.*?)</pre>',run.stdout,re.S)
            if not match: raise RuntimeError('Resultados ausentes: '+run.stdout[:1500])
            attrs,output=match.groups();print(html.unescape(output));print('MÉTRICAS',html.unescape(attrs))
            shots=re.findall(r'<img[^>]*id="evidence-([a-z0-9-]+)"[^>]*src="data:image/png;base64,([^"]+)"',run.stdout)
            if shots:
                dest.mkdir()
                for name,data in shots:(dest/(name+'.png')).write_bytes(base64.b64decode(data,validate=True))
                print('CAPTURAS CANVAS',dest)
            if '8 passaram; 0 falharam.' not in output or output.count('PASS ')!=8:
                raise RuntimeError('Ensaio incompleto ou reprovado; capturas disponíveis foram preservadas')

if __name__=='__main__':main()
