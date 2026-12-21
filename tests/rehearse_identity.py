"""Targeted real Chrome check for the dialogue-only 011 refinement."""
import html,json,re,subprocess,sys,tempfile
from pathlib import Path
from rehearse_promotion import ROOT,CHROME,serve

def main():
    dest=Path(sys.argv[1]);dest.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='blackout-011-identity-',ignore_cleanup_errors=True) as profile,serve(ROOT) as server:
        names=['definitive.html','workshop-droid.js','programming-terminal.js','programming-terminal.css','narrative.css','dialogue-system.js','npc-system.js','narrative-session.js','world-maps.js','world-manager.js','world-state.js','world-session.js','game.js','tests/narrative-identity-browser.html','tests/narrative-identity-browser.js','tests/fixtures/maia_011_canonical.json']
        for name in names:server.files['/'+name]=ROOT/name
        server.requests=set();server.overrides={};server.fail_once=set();server.delayed=set()
        run=subprocess.run(['node',str(ROOT/'tests/chrome-real.js'),str(CHROME),profile,f'http://127.0.0.1:{server.server_port}/tests/narrative-identity-browser.html',str(dest.resolve())],capture_output=True,encoding='utf8',errors='replace',timeout=100)
        if run.returncode:raise RuntimeError(run.stderr[-4000:])
        match=re.search(r'<pre id="results"([^>]*)>(.*?)</pre>',run.stdout,re.S)
        if not match:raise RuntimeError(run.stdout[:1000])
        output=html.unescape(match[2]);print(output)
        (dest/'results.txt').write_text(output+'\n',encoding='utf8')
        metrics=re.search(r'data-metrics="([^"]*)"',match[1])
        if metrics:(dest/'metrics.json').write_text(json.dumps(json.loads(html.unescape(metrics[1])),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        if '6 passaram; 0 falharam.' not in output:raise RuntimeError('Refinamento 011 incompleto')
if __name__=='__main__':main()
