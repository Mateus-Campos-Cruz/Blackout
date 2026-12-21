'use strict';
// Real game logic, real map adapters; browser APIs and decoded images are mocked.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),base='http://localhost/';
const memory=new Map();
function element(){const classes=new Set(['hidden']);return {classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x),toggle:(x,v)=>v?classes.add(x):classes.delete(x)},style:{},addEventListener(){},getContext(){return {}},textContent:'',disabled:false};}
async function runtime(artistic,failure='',editMap=()=>{}){
 const elements=new Map(),doc={baseURI:base,documentElement:{dataset:artistic?{blackoutMode:'artistic'}:{}},querySelector(s){if(!elements.has(s))elements.set(s,element());return elements.get(s)},getElementById(id){return this.querySelector('#'+id)},querySelectorAll(){return []}};
 const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v))};
 class Image{set src(v){this._src=v;queueMicrotask(()=>this.onload())}get src(){return this._src}}
 const ctx=vm.createContext({URL,URLSearchParams,document:doc,location:{search:''},localStorage:storage,Image,performance,requestAnimationFrame(){},confirm:()=>true,queueMicrotask,console,Math});
 ctx.window=ctx;ctx.globalThis=ctx;ctx.addEventListener=()=>{};
 for(const f of ['collision.js','tiled-entities.js','map-adapter.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
 const maps=ctx.BlackoutMaps,fetcher=async url=>{const n=new URL(url).pathname.replace('/assets/world/','');const p=path.join(root,'assets/world',n);return fs.existsSync(p)?{ok:true,json:async()=>{const data=JSON.parse(fs.readFileSync(p,'utf8'));if(n==='lumen_artistic.tmj')editMap(data);return data}}:{ok:false,status:404}};
 ctx.BlackoutMaps={...maps,load:s=>maps.load(s,{baseUrl:base,fetcher}),loadArtistic:()=>failure==='map'?Promise.reject(Error('mapa indisponível')):maps.loadArtistic({baseUrl:base,fetcher})};
 ctx.BlackoutTilesetImages={create:()=>({load:async()=>{if(failure==='image')throw Error('imagem inválida');return {get:()=>({})}}})};
 const code=fs.readFileSync(path.join(root,'game.js'),'utf8').replace('\nboot();','\nreturn {boot,start,step,interact,nextDialogue,emp,laser,attack,save,solidTile,collides,pressed,get game(){return game},get map(){return map}};');
 const api=vm.runInContext(code,ctx);await api.boot();assert.equal(doc.querySelector('#save-state').textContent,failure?'ERRO NO CARREGAMENTO':'SISTEMA PRONTO');return {api,doc};
}
function fresh(a){a.start(true);for(let i=0;i<5;i++)a.nextDialogue();return a.game}
test('falha no mapa ou imagens mantém controles desabilitados e não usa save',async()=>{
 for(const error of ['map','image']){memory.clear();const sentinel='save oficial';memory.set('blackout_lumen_v1',sentinel);const r=await runtime(true,error);assert(r.doc.querySelector('#new-game').disabled);assert(r.doc.querySelector('#continue-game').disabled);assert.equal(memory.get('blackout_lumen_v1'),sentinel);assert.equal(memory.has('blackout_lumen_artistic_v1'),false)}
});
test('save artístico e oficial independentes em nova partida e continuação',async()=>{
 memory.clear();const a=await runtime(true),o=await runtime(false),sentinel='{"version":1,"phase":3,"gateOpen":true,"archive":true,"player":{"x":1200,"y":592}}';
 memory.set('blackout_lumen_v1',sentinel);a.doc.querySelector('#new-game').onclick();assert.equal(memory.get('blackout_lumen_v1'),sentinel);
 const artistic=memory.get('blackout_lumen_artistic_v1');assert.equal(JSON.parse(artistic).version,1);
 o.doc.querySelector('#new-game').onclick();assert.equal(memory.get('blackout_lumen_artistic_v1'),artistic);
 memory.set('blackout_lumen_v1','inválido');a.api.start(false);assert.equal(a.api.game.phase,0);
 memory.set('blackout_lumen_artistic_v1','inválido');o.api.start(false);assert.equal(o.api.game.phase,0);
});
test('campanha artística determinística com movimento, combate e save v1',async()=>{
 memory.clear();const {api:a,doc}=await runtime(true),g=fresh(a);let frames=0;
 function walk(axis,cell){const target=(cell+.5)*32,state=a.game,p=state.player,key=axis==='x'?'KeyD':'KeyS';const nearby=r=>state.enemies.some(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<r);a.pressed.add(key);
  try{for(let i=0;p[axis]<target-1.4&&i<500;i++){a.step(1/60);frames++;assert(!a.collides(p.x,p.y));if(nearby(70))a.attack();if((state.gateOpen||p.x<880)&&nearby(250))a.laser()}}finally{a.pressed.delete(key)}assert(Math.abs(p[axis]-target)<1.5)}
 function talk(s){a.interact();assert.equal(doc.querySelector('#speaker').textContent,s);for(let i=0;i<4;i++)a.nextDialogue()}
 walk('x',18);talk('MAIA');assert.equal(g.phase,1);walk('y',18);walk('x',33);assert(g.dead.length&&g.player.laserAt>=0&&a.solidTile(34,18));
 a.emp();for(let i=0;i<100&&g.time-g.player.laserAt<1.5;i++)a.step(1/60);assert(g.gateStun>g.time);a.laser();assert.equal(g.phase,2);assert(g.gateOpen);
 walk('x',42);walk('y',30);walk('x',45);talk('REGISTRO 19-A');assert.equal(g.phase,3);a.start(false);const resumed=a.game;assert(resumed.archive&&resumed.gateOpen);walk('y',35);walk('x',59);talk('ÍON');assert(resumed.complete&&resumed.phase===4);assert.equal(frames,833);
 const saved=JSON.parse(memory.get('blackout_lumen_artistic_v1'));assert(saved.complete&&saved.gateOpen&&saved.version===1);assert.equal(memory.has('blackout_lumen_v1'),false);
 const reopened=await runtime(true);reopened.doc.querySelector('#continue-game').onclick();assert(reopened.api.game.complete&&reopened.api.game.phase===4);
});
test('portão preserva movimento, laser e janela temporária do PEM',async()=>{
 memory.clear();const {api:a}=await runtime(true),g=fresh(a);g.phase=1;g.time=10;g.player.x=1072;g.player.y=592;
 assert(a.solidTile(34,18));assert(a.solidTile(34,18,true));a.emp();
 assert(g.gateStun>g.time);assert(a.solidTile(34,18));assert(!a.solidTile(34,18,true));
 g.time=g.gateStun;assert(a.solidTile(34,18,true));g.time+=1;a.emp();a.laser();
 assert(g.gateOpen);assert(!a.solidTile(34,18));assert.equal(g.phase,2);
});

test('Maia reposicionada em dados temporários é usada pelo motor',async()=>{
 memory.clear();const os=require('node:os'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'blackout-007-demo-')),file=path.join(temp,'lumen_artistic.tmj');
 try{fs.copyFileSync(path.join(root,'assets/world/lumen_artistic.tmj'),file);const m=JSON.parse(fs.readFileSync(file));const o=m.layers.find(l=>l.name==='Entities').objects.find(o=>o.name==='npc');o.x=24.5*32;o.y=13.5*32;fs.writeFileSync(file,JSON.stringify(m));
  const {api:a,doc}=await runtime(true,'',data=>Object.assign(data,JSON.parse(fs.readFileSync(file))));const g=fresh(a);assert.equal(a.map.props.npc[0],24);g.player.x=24.5*32;g.player.y=13.5*32;a.interact();assert.equal(doc.querySelector('#speaker').textContent,'MAIA');
 }finally{fs.unlinkSync(file);fs.rmdirSync(temp)}
});
test('reordenação preserva IDs e save artístico antigo',async()=>{
 memory.clear();memory.set('blackout_lumen_artistic_v1',JSON.stringify({version:1,player:{x:336,y:400},phase:2,gateOpen:true,archive:false,upgrades:0,complete:false,dead:[0,4]}));
 const {api:a}=await runtime(true,'',m=>m.layers.find(l=>l.name==='Entities').objects.reverse());a.start(false);
 assert.deepEqual(Array.from(a.game.enemies.filter(e=>e.dead),e=>e.id),[0,4]);assert.equal(a.game.phase,2);assert.equal(a.game.gateOpen,true);
});
test('portão configurado em célula física bloqueada governa colisão e laser',async()=>{
 memory.clear();const {api:a}=await runtime(true,'',m=>{const objects=m.layers.find(l=>l.name==='Entities').objects;const g=objects.find(o=>o.class==='gate'||o.type==='gate');g.x=2.5*32;g.y=2.5*32;const sw=objects.find(o=>o.name==='switch');sw.x=1.5*32;sw.y=2.5*32});
 const g=fresh(a);g.phase=1;g.time=10;g.player.x=2.5*32;g.player.y=2.5*32;g.ion.x=g.player.x;g.ion.y=g.player.y;
 assert(a.solidTile(2,2));a.emp();assert(g.gateStun>g.time);assert(!a.solidTile(2,2,true));a.laser();assert(g.gateOpen);assert(!a.solidTile(2,2));
});

test('spawn e checkpoint configuráveis preservam Íon como companheiro',async()=>{
 memory.clear();const {api:a}=await runtime(true,'',m=>{const objects=m.layers.find(l=>l.name==='Entities').objects;const spawn=objects.find(o=>o.name==='spawn');spawn.x=12.5*32;spawn.y=12.5*32;const checkpoint=objects.find(o=>o.name==='checkpoint');checkpoint.x=13.5*32;checkpoint.y=12.5*32});
 const g=fresh(a);assert.equal(g.player.x,12.5*32);assert.equal(g.ion.x,g.player.x+24);assert.equal(g.ion.y,g.player.y-40);assert.equal(g.checkpoint.x,13.5*32);
});
test('Íon acompanha Matteo orbitando para o lado correspondente à direção',async()=>{
 memory.clear();const {api:a}=await runtime(true),g=fresh(a),p=g.player;
 const anchors={right:[38,-44],down:[44,38],left:[-38,44],up:[-44,-38]};
 for(const [dir,[ox,oy]] of Object.entries(anchors)){p.dir=dir;for(let i=0;i<32;i++)a.step(1/30);assert(Math.abs(g.ion.x-(p.x+ox))<1,dir+' x');assert(Math.abs(g.ion.y-(p.y+oy))<6,dir+' y, including hover bob');}
});
