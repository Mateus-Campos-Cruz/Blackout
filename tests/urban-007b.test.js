'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),file=path.join(root,'assets/world/lumen_artistic.tmj'),{readMultiMap}=require('../tools/read-multi-map');
const raw=JSON.parse(fs.readFileSync(file)),copy=()=>structuredClone(raw),layer=(m,n)=>m.layers.find(l=>l.name===n);
test('catálogo urbano registra os seis atlas e dimensões originais',async()=>{
 const m=await readMultiMap(file);for(const [id,count,height] of [['lumen_openings_04',16,32],['lumen_roofs_05',16,32],['lumen_building_extras_06',8,32],['lumen_urban_props_07a',16,32],['lumen_urban_equipment_07b',16,32],['lumen_urban_tall_07c',8,64]]){const t=m.tilesets.find(x=>x.id===id);assert(t,id);assert.equal(t.tilecount,count);assert.equal(t.tileheight,height)}
});
test('seis construções especiais, 15 modulares e 32 objetos preservam entidades e máscara anteriores',async()=>{
 const m=await readMultiMap(file),before=await readMultiMap(file,JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/lumen_artistic_007a.tmj'))));
 assert.equal(m.entities.filter(e=>e.type==='building'&&/^building_0[1-6]$/.test(e.id)).length,6);assert.equal(m.entities.filter(e=>e.type==='building'&&/^district_/.test(e.id)).length,15);assert.equal(m.entities.filter(e=>e.type==='urban'&&!e.id.startsWith('urban_tree_10c_')).length,32);
 assert.deepEqual(m.entities.filter(e=>!['building','urban'].includes(e.type)),before.entities);assert.deepEqual(m.collision,before.collision);assert.equal(m.collision.flat().filter(Boolean).length,1107);
 assert.equal(m.entities.filter(e=>e.type==='urban'&&e.height===64).length,6);
});
test('configurações urbanas inválidas são recusadas sem fallback',async()=>{
 const edits=[
 m=>{layer(m,'Entities').objects.find(x=>x.type==='building').properties.find(p=>p.name==='preset').value='LUM-BLD-99'},
 m=>{layer(m,'Entities').objects.find(x=>x.type==='building').width=128},
 m=>{layer(m,'Entities').objects.find(x=>x.type==='building').y=9*32},
 m=>{const b=layer(m,'Entities').objects.filter(x=>x.type==='building');b[1].x=b[0].x;b[1].y=b[0].y},
 m=>{const u=layer(m,'Entities').objects.find(x=>x.type==='urban');u.gid=0x80000070},
 m=>{const u=layer(m,'Entities').objects.find(x=>x.type==='urban');u.gid=56},
 m=>{const u=layer(m,'Entities').objects.find(x=>x.type==='urban'&&x.height===64);u.height=32},
 m=>{const u=layer(m,'Entities').objects.find(x=>x.name==='urban_bin');u.x=18*32;u.y=13*32},
 m=>{const u=layer(m,'Entities').objects.find(x=>x.name==='urban_bin');u.properties.push({name:'state',type:'string',value:'on'})},
 m=>{m.tilesets[6].source='https://invalid.example/a.tsj'},
 m=>{layer(m,'terrain').data[64+1]=144}
 ];
 for(const edit of edits){const m=copy();edit(m);await assert.rejects(readMultiMap(file,m));}
});
test('estados energéticos e âncoras usam metadados locais',async()=>{
 const m=await readMultiMap(file),find=n=>m.entities.find(e=>e.id===n);
 assert.equal(find('urban_energy_module').state,'on');assert.equal(find('urban_streetlight').state,'off');
 assert.equal(find('urban_streetlight').height,64);assert.equal(find('urban_streetlight').groundOffset,3);
 assert.equal(find('urban_vending').groundOffset,4);assert.equal(find('urban_bench_h').groundOffset,4);
});
function renderer(){
 const source=fs.readFileSync(path.join(root,'game.js'),'utf8'),start=source.indexOf('const depthEntries=[],depthPool=[];'),end=source.indexOf('function uiBar',start),events=[],noop=()=>{};
 const ctx=new Proxy({drawImage(...a){events.push(a)}},{get:(o,k)=>o[k]??noop,set:(o,k,v)=>(o[k]=v,true)});
 const player={x:160,y:230,dir:'down',empAt:-10,dodgeAt:-10,attackAt:-10,walkTimer:0,invuln:0},game={player,time:1,enemies:[],gateOpen:false,gateStun:0,archive:true,upgrades:1,phase:0,bullets:[],fx:[],ion:{x:160,y:190,laserUntil:0,scanUntil:0}};
 const tiles=()=>Array.from({length:44},()=>Array(64).fill(null)),base=tiles(),details=tiles();for(let y=5;y<9;y++)for(let x=3;x<7;x++)base[y][x]=0;details[8][4]=1;
 const building={id:'b',type:'building',x:160,y:288,width:128,height:128,depthOffset:0,state:'off'},urban={id:'u',type:'urban',x:320,y:288,width:32,height:64,groundOffset:3,atlasId:'lumen_urban_tall_07c',localId:0,state:'off',depthOffset:0};
 const graphics={catalog:[{id:'lumen_roofs_05',localId:0,image:'roof',sx:0,sy:0,tw:32,th:32},{id:'lumen_openings_04',localId:4,image:'off',sx:0,sy:0,tw:32,th:32},{id:'lumen_openings_04',localId:5,image:'on',sx:0,sy:0,tw:32,th:32},{id:'lumen_urban_tall_07c',localId:0,image:'lamp_on',sx:0,sy:0,tw:32,th:64},{id:'lumen_urban_tall_07c',localId:1,image:'lamp_off',sx:32,sy:0,tw:32,th:64}]};
 const map={width:64,height:44,entities:[building,urban],urbanRefs:new Map(graphics.catalog.map((x,i)=>[x.id+':'+x.localId,i])),graphicLayers:[{name:'terrain'},{name:'details',opacity:1,tiles:details},{name:'structures',opacity:1,tiles:base},{name:'foreground'}],props:{trees:[],crates:[],lamps:[],panels:[],npc:[8,8],gate:[34,18],switch:[37,18],archive:[2,2],exit:[60,40],cell:[1,1]}};
 const env={...require('./ion-render-fixture')(source),campaign:null,W:960,H:576,T:32,Math,ctx,game,map,graphics,shake:0,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),xy:(x,y)=>({x:(x+.5)*32,y:(y+.5)*32}),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),px:noop,drawGraphicLayer:noop,propTree:noop,propBox:noop,propLamp:noop,propConsole:noop,drawImage:n=>events.push([n==='mateus'?'player':'ion']),spriteKey:()=> 'mateus'};
 vm.runInNewContext(source.slice(start,end)+';this.drawWorld=drawWorld',env);return {building,urban,game,render(){events.length=0;env.drawWorld();return events.slice()}};
}
test('construção compartilha âncora e troca somente o overlay energético',()=>{
 const r=renderer();let e=r.render();assert(e.find(a=>a[0]==='off'));assert(!e.find(a=>a[0]==='on'));assert(e.findIndex(a=>a[0]==='player')<e.findIndex(a=>a[0]==='roof'));r.building.state='on';r.game.player.y=320;e=r.render();assert(e.find(a=>a[0]==='on'));assert(e.findIndex(a=>a[0]==='player')>e.findIndex(a=>a[0]==='roof'));
});
test('sprite vertical é desenhado inteiro, muda estado e respeita câmera',()=>{
 const r=renderer();let e=r.render(),lamp=e.find(a=>a[0]==='lamp_off');assert(lamp);assert.equal(lamp[4],64);assert.equal(lamp[8],64);r.urban.state='on';assert(r.render().some(a=>a[0]==='lamp_on'));r.game.player.x=1900;e=r.render();assert(!e.some(a=>a[0]==='lamp_on'||a[0]==='roof'));
});

test('recorte mantém sprites e construções parcialmente visíveis pelas bordas',()=>{
 const source=fs.readFileSync(path.join(root,'game.js'),'utf8'),start=source.indexOf('const depthEntries=[],depthPool=[];'),end=source.indexOf('function drawWorld()',start);
 const q=vm.runInNewContext('(function(){const W=960,H=576;'+source.slice(start,end)+';return {addDepth,depthEntries}})()');
 q.addDepth('urban',100,620,617,0,{width:32,height:64},0,0);assert.equal(q.depthEntries.length,1);
 q.addDepth('urban',100,641,638,0,{width:32,height:64},0,0);assert.equal(q.depthEntries.length,1);
 q.addDepth('building',-90,300,300,0,{width:192,height:160},0,0);assert.equal(q.depthEntries.length,2);
 q.addDepth('building',-97,300,300,0,{width:192,height:160},0,0);assert.equal(q.depthEntries.length,2);
});
