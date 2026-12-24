'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {readMultiMap}=require('../tools/read-multi-map'),root=path.resolve(__dirname,'..'),file=path.join(root,'assets/world/lumen_artistic.tmj');
const raw=JSON.parse(fs.readFileSync(file)),clone=()=>structuredClone(raw),layer=(m,n)=>m.layers.find(l=>l.name===n);
test('T03 registra 16 índices e três fachadas sobre física bloqueada',async()=>{
 const m=await readMultiMap(file),t=m.tilesets.find(x=>x.id==='lumen_facades_03');assert.equal(t.tilecount,16);assert.equal(t.imageSha256,'c59c926ea8c4640f2f9d0df0a17396bd609a2509bf3539a76a01877eddd778cf');
 assert.equal(m.entities.filter(e=>e.type==='facade').length,3);assert.equal(m.collision.flat().filter(Boolean).length,1107);
 const s=m.graphicLayers.find(l=>l.name==='structures').tiles;for(const col of [3,4,5,6,8,9,10,11,13,14,15,16])assert.equal(s[8][col].tilesetId,'lumen_facades_03');
});
test('fachadas inválidas, sobrepostas ou fora da física são rejeitadas',async()=>{
 for(const edit of [
 m=>layer(m,'Entities').objects.find(o=>o.type==='facade').width=130,
 m=>layer(m,'Entities').objects.find(o=>o.type==='facade').x=10,
 m=>layer(m,'Entities').objects.find(o=>o.type==='facade').y=9*32,
 m=>{const f=layer(m,'Entities').objects.filter(o=>o.type==='facade');f[1].x=f[0].x},
 m=>layer(m,'structures').data[8*64+3]=0,
 m=>layer(m,'structures').data[8*64+3]=1,
 m=>layer(m,'structures').data[9*64+3]=56,
 m=>layer(m,'terrain').data[10*64+3]=56
 ]){const m=clone();edit(m);await assert.rejects(readMultiMap(file,m));}
});
test('edição de tiles da fachada é interpretada pelo catálogo sem alterar física',async()=>{
 const baseline=await readMultiMap(file),m=clone();layer(m,'structures').data[8*64+4]=58;const edited=await readMultiMap(file,m);
 assert.equal(edited.graphicLayers.find(l=>l.name==='structures').tiles[8][4].localId,2);
 assert.deepEqual(edited.collision,baseline.collision);assert.deepEqual(edited.entities,baseline.entities);
});
test('objeto gráfico arbitrário e transformações não são aceitos',async()=>{
 for(const edit of [
 m=>layer(m,'Entities').objects.find(o=>o.type==='facade').gid=56,
 m=>layer(m,'structures').data[8*64+3]=0x80000038,
 m=>layer(m,'Entities').objects.find(o=>o.type==='facade').properties.push({name:'image',type:'string',value:'https://invalid.example/a.png'})
 ]){const m=clone();edit(m);await assert.rejects(readMultiMap(file,m));}
});

test('todos os 16 índices T03 são resolvidos em posições de composição compatíveis',async()=>{
 const base=clone(),structures=layer(base,'structures');for(let id=0;id<16;id++){const m=structuredClone(base),data=layer(m,'structures').data;let col=id===6?3:id===7?6:4;data[8*64+col]=56+id;const r=await readMultiMap(file,m);assert.equal(r.graphicLayers.find(l=>l.name==='structures').tiles[8][col].localId,id);}
});
test('extremidades transparentes têm orientação válida',async()=>{
 const m=clone();layer(m,'structures').data[8*64+3]=63;await assert.rejects(readMultiMap(file,m),/extremidade/);
});

function renderer(){
 const vm=require('node:vm'),source=fs.readFileSync(path.join(root,'game.js'),'utf8'),start=source.indexOf('const depthEntries=[],depthPool=[];'),end=source.indexOf('function uiBar',start),events=[],noop=()=>{};
 const ctx=new Proxy({drawImage(){events.push('facade')}},{get:(o,k)=>o[k]??noop,set:(o,k,v)=>(o[k]=v,true)});
 const player={x:160,y:230,dir:'down',empAt:-10,dodgeAt:-10,attackAt:-10,walkTimer:0,invuln:0};
 const game={player,time:1,enemies:[],gateOpen:false,gateStun:0,archive:true,upgrades:1,phase:0,bullets:[],fx:[],ion:{x:160,y:190,laserUntil:0,scanUntil:0}};
 const tiles=Array.from({length:44},()=>Array(64).fill(null));for(let x=3;x<7;x++)tiles[8][x]=0;
 const map={width:64,height:44,entities:[{id:'f',type:'facade',x:160,y:288,width:128,height:32,depthOffset:0}],graphicLayers:[{name:'terrain'},{name:'details'},{name:'structures',opacity:1,tiles},{name:'foreground'}],props:{trees:[],crates:[],lamps:[],panels:[],npc:[8,8],gate:[34,18],switch:[37,18],archive:[2,2],exit:[60,40],cell:[1,1]}};
 const env={...require('./ion-render-fixture')(source),campaign:null,W:960,H:576,T:32,Math,ctx,game,map,shake:0,graphics:{catalog:[{image:{},sx:0,sy:0,tw:32,th:32}]},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),xy:(x,y)=>({x:(x+.5)*32,y:(y+.5)*32}),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),px:noop,drawGraphicLayer:noop,propTree:noop,propBox:noop,propLamp:noop,propConsole:noop,drawImage:n=>events.push(n==='mateus'?'player':'ion'),spriteKey:()=> 'mateus'};
 vm.runInNewContext(source.slice(start,end)+';this.drawWorld=drawWorld',env);return {game,render(){events.length=0;env.drawWorld();return events.slice()}};
}
test('fachada inteira compartilha a ordem de profundidade do jogador',()=>{
 const r=renderer();let a=r.render();assert.equal(a.filter(e=>e==='facade').length,4);assert(a.indexOf('player')<a.indexOf('facade'));
 r.game.player.y=320;a=r.render();assert(a.lastIndexOf('facade')<a.indexOf('player'));assert.equal(a.filter(e=>e==='facade').length,4);
});
test('fachada fora da câmera não é desenhada',()=>{const r=renderer();r.game.player.x=1900;assert(!r.render().includes('facade'))});
