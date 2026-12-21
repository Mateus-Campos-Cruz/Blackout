"""Run the 012 interactive sequence in isolated, real Chrome; export Canvas artifacts."""
import base64,html,json,re,subprocess,sys,tempfile
from pathlib import Path
from rehearse_promotion import ROOT,CHROME,serve

def main():
    dest=Path(sys.argv[1]);dest.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='blackout-012-',ignore_cleanup_errors=True) as profile,serve(ROOT) as server:
        for folder in [ROOT,ROOT/'tests']:
            for p in folder.iterdir():
                if p.is_file() and p.suffix in ['.js','.html','.css']:server.files['/'+p.relative_to(ROOT).as_posix()]=p
        server.requests=set();server.overrides={};server.fail_once=set();server.delayed=set()
        run=subprocess.run(['node',str(ROOT/'tests/chrome-real.js'),str(CHROME),profile,f'http://127.0.0.1:{server.server_port}/tests/prologue-browser.html',str(dest.resolve())],capture_output=True,encoding='utf8',errors='replace',timeout=100)
        if run.returncode:raise RuntimeError(run.stderr[-4000:])
        match=re.search(r'<pre id="results"([^>]*)>(.*?)</pre>',run.stdout,re.S)
        if not match:raise RuntimeError(run.stdout[:1000])
        output=html.unescape(match[2]);print(output);(dest/'results.txt').write_text(output+'\n',encoding='utf8')
        metrics=re.search(r'data-metrics="([^"]*)"',match[1])
        if metrics:(dest/'metrics.json').write_text(json.dumps(json.loads(html.unescape(metrics[1])),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        for name,data in re.findall(r'<img[^>]*id="evidence-([a-z0-9-]+)"[^>]*src="data:image/png;base64,([^"]+)"',run.stdout):(dest/(name+'.png')).write_bytes(base64.b64decode(data,validate=True))
        if '6 passaram; 0 falharam.' not in output:raise RuntimeError('Prólogo incompleto')
if __name__=='__main__':main()
