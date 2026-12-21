'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),art=require('../campaign-art');
const pack=JSON.parse(fs.readFileSync('assets/world/campaign/art.json','utf8'));
test('C01 audited files and runtime copies retain all 69 package hashes',()=>{
 const audit=JSON.parse(fs.readFileSync('docs/012-LUM-PRO-C01-audit.json','utf8'));assert.equal(audit.filesVerified,69);assert.deepEqual(audit.mismatches,[]);
 for(const [relative,hash] of Object.entries(audit.sourceHashes))assert.equal(crypto.createHash('sha256').update(fs.readFileSync('art/lumen/LUM-PRO-C01/'+relative)).digest('hex'),hash,relative);
 for(const [relative,hash] of Object.entries(audit.runtimeCopies))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(relative)).digest('hex'),hash,relative);
 assert.equal(Object.keys(audit.runtimeCopies).length,12);assert.equal(Object.keys(art.validate(pack).assets).length,17);
});
test('C01 single activation uses native timing and emits at frame 03, exactly 430 ms',()=>{
 for(const [ms,id] of [[0,'00'],[169,'00'],[170,'01'],[310,'02'],[429,'02'],[430,'03'],[529,'03'],[530,'04'],[1319,'07'],[1320,'07'],[9999,'07']])assert.equal(art.frameAt(pack,ms),'PRO-C01-ACT-'+id);
 const graph=JSON.parse(fs.readFileSync('assets/world/campaign/prologue.json'));assert.equal(graph.states.find(s=>s.id==='pulse_charge').after.seconds*1000,pack.activation.pemAtMs);
 for(const change of [p=>p.activation.pemAtMs=0,p=>p.assets['PRO-C01-ACT-00'].image='../bad.png',p=>p.assets['PRO-C01-ACT-00'].anchor=[99,99]]){const bad=structuredClone(pack);change(bad);assert.throws(()=>art.validate(bad));}
});
test('C01 three-floor framing keeps the map anchor while mapping a separate cinematic window',()=>{
 const stage=JSON.parse(fs.readFileSync('assets/world/campaign/staging.json','utf8')).candle,face=pack.assets['PRO-C01-FACADE-02'];assert.deepEqual(face.size,[128,256]);assert.deepEqual(face.floors.map(f=>f.floor),[3,2,1]);assert.deepEqual(face.window_target_xywh,stage.cinematic.targetWindow);assert.equal(face.map_replacement,false);assert.equal(stage.anchorRelocated,false);assert.deepEqual(stage.proposedAnchor,{x:144,y:752,localX:80,localY:112});
 for(const a of Object.values(pack.assets))if(a.category==='world_prop')assert.deepEqual(a.anchor,[16,27]);
 assert.equal(face.masks.find(m=>m.kind==='candle_flame').pixels,24);assert.equal(pack.assets['PRO-C01-FACADE-00'].masks.filter(m=>m.kind==='windows').length,1);
});
test('012 development saves before C01 migrate the pulse without dropping rewards or duplicating transitions',()=>{
 const graph=JSON.parse(fs.readFileSync('assets/world/campaign/prologue.json')),old=structuredClone(graph),sequence=require('../sequence-controller'),{upgrade}=require('../campaign-session');old.states=old.states.filter(s=>s.id!=='pulse_charge');old.states.find(s=>s.id==='drone').after.to='pulse';old.states.find(s=>s.id==='pulse').after.seconds=2.2;
 const c=sequence.create(old);while(c.stage!=='pulse'){const state=c.state;if(state.after){while(c.stage===state.id)c.tick(.05);}else c.send(Object.keys(state.on)[0]);}
 const saved={version:1,sequence:c.snapshot(),flags:{impact:true,deviceCollected:false,clueRecovered:false,ionActive:false,chapterComplete:false},checkpoint:'pulse',objective:'Old display label'},migrated=upgrade(saved),current=sequence.create(graph);current.restore(migrated.sequence);assert.equal(current.stage,'pulse');assert.equal(saved.sequence.history.some(e=>e.to==='pulse_charge'),false);assert.equal(migrated.sequence.history.filter(e=>e.to==='pulse').length,1);assert.deepEqual(upgrade(migrated),migrated);assert.deepEqual(migrated.flags,saved.flags);
});
