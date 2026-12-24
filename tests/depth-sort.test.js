'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','game.js'),'utf8');
const start=source.indexOf('const depthEntries=[],depthPool=[];'),end=source.indexOf('function drawWorld()',start);
assert(start>=0&&end>start);
const api=vm.runInNewContext('(function(){const W=960,H=576;'+source.slice(start,end)+';return {addDepth,compareDepth,depthEntries,depthPool}})()');
function ordered(entries,camx=0,camy=0){api.depthEntries.length=0;for(const e of entries)api.addDepth(e[0],e[1],e[2],e[3],e[4],null,camx,camy);api.depthEntries.sort(api.compareDepth);return Array.from(api.depthEntries,e=>e.type);}
test('personagem passa de trás para frente do objeto ao cruzar seu apoio',()=>{assert.deepEqual(ordered([['tree',100,100,112,0],['player',100,90,90,3]]),['player','tree']);assert.deepEqual(ordered([['tree',100,100,112,0],['player',100,120,120,3]]),['tree','player']);});
test('personagens e inimigos são ordenados pela coordenada de apoio',()=>{assert.deepEqual(ordered([['npc',100,100,100,1],['enemy',110,80,80,2],['player',120,90,90,3]]),['enemy','player','npc']);});
test('empates preservam prioridade e ordem de entrada',()=>{assert.deepEqual(ordered([['p',100,100,100,3],['a',100,100,100,0],['b',100,100,100,0]]),['a','b','p']);});
test('recorte exclui objetos fora da margem conservadora da câmera',()=>{assert.deepEqual(ordered([['fora',-129,100,100,0],['borda',-128,100,100,0],['dentro',100,100,100,0]]),['borda','dentro']);});
test('deslocamento de câmera não altera ordenação no mundo',()=>{const e=[['a',300,200,200,0],['b',310,210,210,1]];assert.deepEqual(ordered(e,0,0),ordered(e,100,50));});
test('fila reutiliza registros ao longo dos quadros',()=>{ordered([['a',10,10,10,0],['b',20,20,20,0]]);const first=api.depthPool[0],second=api.depthPool[1];ordered([['c',30,30,30,0],['d',40,40,40,0]]);assert.equal(api.depthPool[0],first);assert.equal(api.depthPool[1],second);});

function renderer(artistic=false){
 const events=[],frames=[],noop=()=>{},ctx=new Proxy({}, {get:(o,k)=>o[k]??noop,set:(o,k,v)=>(o[k]=v,true)});
 const player={x:320,y:300,dir:'down',empAt:-10,dodgeAt:-10,attackAt:-10,walkTimer:0,invuln:0};
 const game={player,time:1,enemies:[],gateOpen:false,gateStun:0,archive:true,upgrades:1,phase:0,bullets:[],fx:[],ion:{x:330,y:270,laserUntil:0,scanUntil:0}};
 const map={width:64,height:44,graphicLayers:[{name:'terrain'},{name:'details'},{name:'structures'},{name:'foreground'}],props:{trees:[[10,10]],crates:[],lamps:[],panels:[],npc:[8,8],gate:[34,18],switch:[37,18],archive:[2,2],exit:[60,40],cell:[1,1]}};
 if(artistic){map.urbanRefs=new Map(Array.from({length:8},(_,i)=>['lumen_urban_trees_10c:'+i,i]).concat(Array.from({length:8},(_,i)=>['lumen_ground_vegetation_10a:'+i,i+8])));ctx.drawImage=(...args)=>{events.push(args[0].kind);if(args[0].kind==='indicator')frames.push(args[1]);};map.collision=Array.from({length:44},()=>Array(64).fill(false));}
 const switchImages={powered:'powered',available:'available',activated:'activated'},assets={indicator:{kind:'indicator',naturalWidth:128,naturalHeight:32}};for(const state of Object.keys(switchImages))assets[state]={kind:state,naturalWidth:32,naturalHeight:32};
 const env={...require('./ion-render-fixture')(source),campaign:null,ARTISTIC:artistic,collectibleIndicator:'indicator',switchImages,assets,graphics:{catalog:Array.from({length:16},(_,i)=>({image:{kind:i<8?'tree':'grass'},sx:0,sy:0,tw:i<8?64:32,th:i<8?96:32}))},W:960,H:576,T:32,Math,ctx,game,map,shake:0,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),xy:(x,y)=>({x:(x+.5)*32,y:(y+.5)*32}),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),px:noop,drawGraphicLayer:l=>events.push(l.name),propTree:()=>events.push('tree'),propBox:noop,propLamp:noop,propConsole:noop,drawImage:n=>events.push(n.includes('mateus')?'player':n.includes('ion')?'ion':'enemy'),spriteKey:()=> 'mateus'};
 const code=source.slice(start,source.indexOf('function uiBar',end));vm.runInNewContext(code+';this.drawWorld=drawWorld',env);
 return {draw(){events.length=0;frames.length=0;env.drawWorld();return events.slice()},game,map,frames};
}
test('renderizador real troca a ordem da árvore e do jogador',()=>{const r=renderer();r.game.player.y=300;let a=r.draw();assert(a.indexOf('player')<a.indexOf('tree'));r.game.player.y=360;a=r.draw();assert(a.indexOf('tree')<a.indexOf('player'));});
test('ataque e direção não alteram ancoragem do jogador',()=>{const r=renderer();r.game.player.y=320;const a=r.draw();r.game.player.attackAt=1;r.game.player.dir='left';const b=r.draw();assert.equal(a.indexOf('player')<a.indexOf('tree'),b.indexOf('player')<b.indexOf('tree'));});
test('camadas fixas e Íon permanecem nas passagens esperadas',()=>{const a=renderer().draw();assert(a.indexOf('structures')<a.indexOf('player'));assert(a.indexOf('player')<a.indexOf('ion'));assert(a.indexOf('ion')<a.indexOf('foreground'));});
test('árvore artística conserva a ordem de profundidade em relação ao jogador',()=>{const r=renderer(true);r.map.collision[11][10]=true;r.game.player.y=300;let a=r.draw();assert(a.indexOf('player')<a.indexOf('tree'));r.game.player.y=360;a=r.draw();assert(a.indexOf('tree')<a.indexOf('player'));});
test('ponto de árvore em célula livre usa vegetação baixa',()=>{const r=renderer(true),a=r.draw();assert(a.includes('grass'));assert(!a.includes('tree'));});
test('indicador da melhoria segue os quadros documentados e desaparece após coleta',()=>{const r=renderer(true);r.game.upgrades=0;r.game.time=.15;r.draw();assert.deepEqual(r.frames,[32]);r.game.time=.56;r.draw();assert.deepEqual(r.frames,[0]);r.game.upgrades=1;r.draw();assert.deepEqual(r.frames,[]);});
test('interruptor reflete bloqueio, janela de PEM e portão aberto',()=>{const r=renderer(true);r.map.props.switch=[5,5];assert(r.draw().includes('powered'));r.game.gateStun=10;assert(r.draw().includes('available'));r.game.gateOpen=true;assert(r.draw().includes('activated'));});
