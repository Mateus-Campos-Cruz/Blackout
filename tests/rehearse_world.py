"""Real Chrome traversal and T13 Canvas evidence in an isolated browser profile."""
import base64,html,json,re,subprocess,sys,tempfile
from pathlib import Path
from rehearse_promotion import ROOT,CHROME,serve

def main():
    dest=Path(sys.argv[1]);dest.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='blackout-009-chrome-') as profile,serve(ROOT) as server:
        for name in ('artistic.html','world-maps.js','world-manager.js','world-state.js','world-session.js','tests/world-browser.html','tests/world-browser.js'):
            server.files['/'+name]=ROOT/name
        server.requests=set();server.overrides={};server.fail_once=set();server.delayed=set()
        run=subprocess.run(['node',str(ROOT/'tests/chrome-real.js'),str(CHROME),profile,f'http://127.0.0.1:{server.server_port}/tests/world-browser.html'],capture_output=True,encoding='utf8',errors='replace',timeout=90)
        if run.returncode:raise RuntimeError(run.stderr[-4000:])
        match=re.search(r'<pre id="results"([^>]*)>(.*?)</pre>',run.stdout,re.S)
        if not match:raise RuntimeError(run.stdout[:1000])
        output=html.unescape(match[2]);print(output)
        metrics=re.search(r'data-metrics="([^"]*)"',match[1])
        if metrics:(dest/'metrics.json').write_text(json.dumps(json.loads(html.unescape(metrics[1])),indent=2),encoding='utf8')
        for name,data in re.findall(r'<img[^>]*id="evidence-([a-z0-9-]+)"[^>]*src="data:image/png;base64,([^"]+)"',run.stdout):
            (dest/(name+'.png')).write_bytes(base64.b64decode(data,validate=True))
        if '8 passaram; 0 falharam.' not in output:raise RuntimeError('Regressão 009 incompleta')
if __name__=='__main__':main()
