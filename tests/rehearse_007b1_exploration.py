"""Capture named locations through game movement in an isolated Chrome run."""
import base64
import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from rehearse_promotion import ROOT, CHROME, serve

ROUTE = r'''
  function visit(tx,ty,label){
   const p=api.game.player, start=[Math.floor(p.x/32),Math.floor(p.y/32)], queue=[start], parent=new Map([[start.join(','),null]]);
   for(let n=0;n<queue.length;n++){
    const [x,y]=queue[n];if(x===tx&&y===ty)break;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const a=x+dx,b=y+dy,k=a+','+b;
     if(a<0||b<0||a>=64||b>=44||parent.has(k)||api.solidTile(a,b))continue;
     parent.set(k,[x,y]);queue.push([a,b]);
    }
   }
   let cell=[tx,ty],path=[];check(parent.has(cell.join(',')),'sem rota '+label);
   while(cell[0]!==start[0]||cell[1]!==start[1]){path.push(cell);cell=parent.get(cell.join(','))}path.reverse();
   for(const [x,y] of path){
    const axis=Math.floor(p.x/32)!==x?'x':'y',target=((axis==='x'?x:y)+.5)*32;
    const key=axis==='x'?(target>p.x?'KeyD':'KeyA'):(target>p.y?'KeyS':'KeyW');
    api.pressed.add(key);try{for(let n=0;Math.abs(p[axis]-target)>1.5&&n<40;n++){
     api.step(1/60);check(!api.collides(p.x,p.y),'colisão '+label);
     if(api.game.enemies.some(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<70))api.attack();
     if(api.game.enemies.some(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<250))api.laser();
    }}finally{api.pressed.delete(key)}
    check(Math.abs(p[axis]-target)<1.6,'movimento '+label+' '+x+','+y);
   }
   shot(a,label);
  }
  visit(5,10,'oficina');visit(24,10,'residencia');visit(30,10,'mercado');
  visit(33,10,'eletronica');visit(46,10,'subestacao');visit(53,10,'armazem');
  visit(13,30,'espaco-publico');visit(38,25,'mobiliario');
  visit(45,30,'retorno');api.save();
'''

def main():
    dest = Path(sys.argv[1]).resolve()
    if dest.exists() or not dest.parent.is_dir():
        raise SystemExit('Use um diretório novo com pai existente.')
    source = (ROOT / 'tests/artistic-playable-browser.js').read_text(encoding='utf-8')
    marker = "walk('x',42);walk('y',30);walk('x',45);talk('REGISTRO 19-A');check(g.phase===3,'registro');"
    assert source.count(marker) == 1
    source = source.replace(marker, marker + ROUTE)
    with tempfile.TemporaryDirectory(prefix='blackout-007b1-profile-') as profile, serve(ROOT) as server:
        for name in ('artistic.html', 'tests/artistic-playable.html', 'tests/artistic-playable-browser.js'):
            server.files['/' + name] = ROOT / name
        server.requests=set();server.overrides={'/tests/artistic-playable-browser.js':source.encode('utf-8')};server.fail_once=set();server.delayed=set()
        url=f'http://127.0.0.1:{server.server_port}/tests/artistic-playable.html'
        run=subprocess.run(['node',str(ROOT/'tests/chrome-real.js'),str(CHROME),profile,url],cwd=ROOT,capture_output=True,encoding='utf-8',errors='replace',timeout=120)
        if run.returncode: raise RuntimeError(run.stderr[-5000:])
        match=re.search(r'<pre id="results"([^>]*)>(.*?)</pre>',run.stdout,re.S)
        if not match: raise RuntimeError('Resultados ausentes')
        output=html.unescape(match.group(2));print(output);print('METRICS',html.unescape(match.group(1)))
        shots=re.findall(r'<img[^>]*id="evidence-([a-z0-9-]+)"[^>]*src="data:image/png;base64,([^"]+)"',run.stdout)
        if shots:
            dest.mkdir()
            for key in ('lighting','performance'):
                attr=re.search(r'data-'+key+r'="([^"]*)"',match.group(1))
                if attr:
                    value=json.loads(html.unescape(attr.group(1)))
                    (dest/(key+'.json')).write_text(json.dumps(value,indent=2),encoding='utf8')
            for name,data in shots:(dest/(name+'.png')).write_bytes(base64.b64decode(data,validate=True))
            print('CAPTURAS',dest)
        if '9 passaram; 0 falharam.' not in output: raise RuntimeError('Ensaio incompleto')

if __name__=='__main__':main()
