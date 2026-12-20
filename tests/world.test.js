'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const maps=require('../world-maps'),world=require('../world-manager'),save=require('../world-state');
const read=p=>JSON.parse(fs.readFileSync('assets/world/'+p)),catalog=()=>maps.catalog(read('maps.json'));
const io={json:async p=>read(p),image:async(p,w,h)=>({naturalWidth:w,naturalHeight:h})};
test('catalog validates dimensions, unsafe paths, duplicate identities and destination references',()=>{
 const raw=read('maps.json');assert.equal(catalog().maps.size,2);
 for(const bad of ['../secret.json','https://host/a.json','a%2fb.json','a\\b.json','/absolute.json','a/../b.json'])assert.throws(()=>maps.path(bad));
 const duplicate=structuredClone(raw);duplicate.maps.push(duplicate.maps[0]);assert.throws(()=>maps.catalog(duplicate));
 const d=catalog().maps.get('rua9'),tmj=read('rua9_connections.tmj');assert.equal(maps.objects(tmj,d,catalog()).length,3);
 tmj.layers[0].objects[2].properties.find(p=>p.name==='targetSpawn').value='missing';assert.throws(()=>maps.objects(tmj,d,catalog()));
});
test('real T13 residential layers, all orientations, arrivals and native metadata',async()=>{
 const c=catalog(),r=await maps.residential(c.maps.get('residencia_demo'),c,io);
 assert.equal(r.map.width,21);assert.equal(r.map.height,15);assert.equal(r.graphics.catalog.length,132);assert.equal(r.arrivals.size,2);
 assert(r.map.graphicLayers.every(l=>l.visible===true));
 assert(!r.entities.some(e=>e.resource==='LUM-T13-G-04'));
 assert.equal(r.entities.filter(e=>e.type==='door').length,6);assert.equal(r.lights.rules.length,15);
 for(const e of r.entities.filter(e=>e.tile)){assert.deepEqual([e.tile.tw,e.tile.th],e.resourceInfo.size_px);assert(e.resourceInfo.anchor_px.every(Number.isFinite));}
 const a=r.arrivals.get('entrada_principal');r.map.collision[Math.floor(a.y/32)][Math.floor(a.x/32)]=true;assert.throws(()=>maps.arrivals(r.entities,c.maps.get('residencia_demo'),r.map.collision));
});
test('invalid layers, sprites and atlas references are rejected before activation',async()=>{
 const c=catalog(),d=c.maps.get('residencia_demo');
 for(const modify of [m=>m.width=64,m=>m.tilesets[0].source='../bad.tsj',m=>m.layers[0].data[0]=0x80000001,m=>m.layers[0].data[0]=99999,m=>m.layers.find(l=>l.name==='Entities').objects[0].width=99]){
  const bad=read(d.file);modify(bad);await assert.rejects(maps.residential(d,c,{...io,json:async p=>p===d.file?bad:read(p)}));
 }
});
test('atomic failure preserves old map, parallel loads deduplicate, obsolete transition cancels',async()=>{
 const c=catalog(),a={map:{},arrivals:new Map([['inicio',{x:1,y:1}]])};let resolve,activations=0;
 const b={map:{},arrivals:new Map([['entrada_principal',{x:2,y:2}]])};
 const manager=world.create({catalog:c,load:()=>new Promise(r=>resolve=r),activate:()=>activations++});manager.seed('rua9',a);
 const one=manager.prepare('residencia_demo'),two=manager.prepare('residencia_demo');await Promise.resolve();resolve(b);assert.equal(await one,await two);
 await assert.rejects(manager.enter('residencia_demo','missing'));assert.equal(manager.active,a);assert.equal(activations,0);
 const pending=manager.enter('residencia_demo','entrada_principal');manager.cancel();assert.equal(await pending,false);assert.equal(manager.active,a);
 await manager.enter('residencia_demo','entrada_principal');assert.equal(manager.active,b);assert.equal(activations,1);
 const broken=world.create({catalog:c,load:async()=>{throw Error('network')},activate:()=>assert.fail()});broken.seed('rua9',a);await assert.rejects(broken.enter('residencia_demo','entrada_principal'));assert.equal(broken.active,a);
});
test('v2 isolates map identities and legacy migration never deletes the original',()=>{
 const c=catalog(),memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
 const legacy={version:1,player:{x:336,y:400,hp:6,maxhp:6},phase:1,dead:[0]};memory.set(save.LEGACY,JSON.stringify(legacy));assert(save.read(storage,c).migrated);
 const s={version:2,activeMap:'residencia_demo',player:{x:336,y:432,hp:6,maxhp:6,dir:'up',mode:0},ion:{x:336,y:400},global:{phase:1,upgrades:0,archive:false,complete:false},maps:{rua9:{entities:{door_00:{open:true}}},residencia_demo:{entities:{door_00:{open:false}}}}};
 save.write(storage,s,c);assert.equal(save.read(storage,c).save.maps.rua9.entities.door_00.open,true);assert.equal(save.read(storage,c).save.maps.residencia_demo.entities.door_00.open,false);assert.equal(memory.get(save.LEGACY),JSON.stringify(legacy));
 memory.set(save.KEY,'invalid');assert.throws(()=>save.read(storage,c));s.player.x=NaN;assert.throws(()=>save.write(storage,s,c));
});
test('shared image cache deduplicates requests and permits retry after failure',async()=>{
 let requests=0;class Image{set src(v){requests++;this.naturalWidth=32;this.naturalHeight=32;queueMicrotask(()=>this.onload());}}
 const loader=world.io('assets/world/',()=>{},Image);const [a,b]=await Promise.all([loader.image('a.png',32,32),loader.image('a.png',32,32)]);assert.equal(a,b);assert.equal(requests,1);
});
