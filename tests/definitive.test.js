'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const maps=require('../world-maps'),state=require('../world-state');
const read=p=>JSON.parse(fs.readFileSync('assets/world/'+p));
const io={json:async p=>read(p),image:async(p,w,h)=>({naturalWidth:w,naturalHeight:h})};
test('continuing between animation timestamps never advances gameplay with negative time',()=>{
 const source=fs.readFileSync('game.js','utf8'),frame=source.slice(source.indexOf('function frame(ts)'),source.indexOf('function onKey(e)'));
 const steps=[],context={last:1000,game:{},step:dt=>steps.push(dt),render:()=>{},toaster:0,requestAnimationFrame:()=>{}};
 require('node:vm').runInNewContext(frame+';frame(999);frame(1015);frame(1200);',context);
 assert.deepEqual(steps,[0,.016,.033]);
});
test('crosswalk correction changes only documented paint on free asphalt, preserving every other map field',()=>{
 const approved=read('lumen_artistic.tmj'),revised=read('rua9_review_010.tmj'),plan=read('definitive/crosswalks.json');
 const allowed=new Set([...plan.removed,...plan.paint.map(p=>[p.x,p.y])].map(([x,y])=>y*64+x));
 const base=approved.layers.find(l=>l.name==='details'),details=revised.layers.find(l=>l.name==='details'),terrain=revised.layers.find(l=>l.name==='terrain'),collision=revised.layers.find(l=>l.name==='Collision');
 assert.equal(plan.paint.length,22);assert.equal(plan.removed.length,22);
 for(const p of plan.paint){const i=p.y*64+p.x;assert.equal(collision.data[i],0);assert(terrain.data[i]>=16&&terrain.data[i]<=19);assert.equal(details.data[i],p.gid);assert.equal(p.gid,p.orientation==='east_west'?29:p.y%16===0?54:55);}
 for(const y of [29,35])for(const x of [18,21])assert.equal(collision.data[y*64+x],0,'Southern crossing must reach free curb cells');
 for(let i=0;i<base.data.length;i++)if(!allowed.has(i))assert.equal(details.data[i],base.data[i]);
 details.data=base.data;assert.deepEqual(revised,approved);
});
test('010 combines the approved artistic exterior and five unchanged interior maps',async()=>{
 const catalog=maps.catalog(read('maps_010.json'));assert.equal(catalog.initial,'rua9');assert.equal(catalog.maps.size,11);
 for(const d of catalog.maps.values()){
  if(d.kind==='artistic'){assert.equal(d.file,'rua9_review_010.tmj');const c=await require('../tools/read-multi-map').readMultiMap(require('node:path').resolve('assets/world/'+d.file));assert.equal(c.width,64);assert.equal(c.entities.filter(e=>['drone','dog','humanoid'].includes(e.type)).length,6);const links=maps.objects(read(d.connections),d,catalog);assert.equal(maps.arrivals(links,d,c.collision).size,d.arrivals.length);}
  else{const c=await maps.residential(d,catalog,io);assert(c.map.exploration);assert.equal(c.map.width,d.width);assert.equal(c.arrivals.size,d.arrivals.length);for(const a of c.arrivals.values())assert(maps.free(c.map.collision,a.x,a.y));}
 }
});
test('workshop contains the eight H props, real off variants, Ion pad and future-only anchors',async()=>{
 const catalog=maps.catalog(read('maps_010.json')),c=await maps.residential(catalog.maps.get('oficina_matteo'),catalog,io);
 for(let n=0;n<8;n++){const e=c.entities.find(e=>e.resource==='LUM-T14-H-0'+n);assert(e);assert.equal(e.type,'prop');assert.equal(e.environmentOnly,true);assert.deepEqual([e.width,e.height],[64,96]);}
 assert(!c.entities.some(e=>['humanoid','drone','npc'].includes(e.type)));
 assert(c.entities.find(e=>e.resource==='LUM-T14-C-07'));
 for(const name of ['janela_observacao','impacto_telhado','entrada_drone','tutorial_inicial'])assert.equal(c.entities.find(e=>e.id===name).type,'anchor');
 assert(c.entities.find(e=>e.id==='programacao').offImage);assert(c.lights.rules.some(r=>r.source==='lumen_matteo_workshop_14c'&&r.power==='grid'));
});
test('010 save namespace does not read or overwrite official, 009 or v1 coordinates',()=>{
 const catalog=maps.catalog(read('maps_010.json')),memory=new Map([['blackout_world_v2','invalid legacy sentinel'],['blackout_lumen_v1','official'],['blackout_lumen_artistic_v1','old'],['blackout_rua9_definitive_v1','rejected-exterior-save']]);
 const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},scoped=state.scoped('blackout_rua9_010_revision_v1');
 assert.equal(scoped.read(storage,catalog),null);
 const save={version:2,activeMap:'oficina_matteo',player:{x:464,y:656,hp:6,maxhp:6,dir:'up',mode:0},ion:{x:488,y:624},global:{phase:0,upgrades:0,archive:false,complete:false,cityPowered:false},maps:{}};
 scoped.write(storage,save,catalog);assert.equal(scoped.read(storage,catalog).save.activeMap,'oficina_matteo');assert.equal(memory.get('blackout_world_v2'),'invalid legacy sentinel');assert.equal(memory.get('blackout_lumen_v1'),'official');assert.equal(memory.get('blackout_rua9_definitive_v1'),'rejected-exterior-save');
 assert.throws(()=>state.scoped('blackout_world_v2'));assert.throws(()=>state.scoped('../bad'));
});
test('previous map files retain their approved Git content including normal line-ending conversion',()=>{
 const cp=require('node:child_process');for(const file of ['assets/world/lumen.tmj','assets/world/lumen_artistic.tmj','assets/world/residence_demo.tmj','assets/world/lumen_map.json','assets/world/maps.json'])assert.equal(cp.execFileSync('git',['hash-object','--path='+file,file],{encoding:'utf8'}).trim(),cp.execFileSync('git',['rev-parse','6aa3ff5:'+file],{encoding:'utf8'}).trim());
});
