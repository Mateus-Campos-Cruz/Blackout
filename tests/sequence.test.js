'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),sequence=require('../sequence-controller');
const graph=JSON.parse(fs.readFileSync('assets/world/campaign/prologue.json','utf8'));
test('012 complete graph replays deterministically from every checkpoint and ignores duplicate events',()=>{
 const c=sequence.create(graph);let i=0;
 for(const state of graph.states){assert.equal(c.stage,state.id);const resumed=sequence.create(graph);resumed.restore(JSON.parse(JSON.stringify(c.snapshot())));assert.deepEqual(resumed.snapshot(),c.snapshot());assert.equal(resumed.send('out_of_order','wrong'),false);
  if(state.after){for(let n=0;n<Math.ceil(state.after.seconds*60)+1;n++)if(c.stage===state.id){c.tick(1/60);resumed.tick(1/60);}}
  else if(state.on){const event=Object.keys(state.on)[0],id='event_'+i++;assert(c.send(event,id));assert(resumed.send(event,id));assert.equal(c.send(event,id),false);}
  assert.deepEqual(resumed.snapshot(),c.snapshot());
 }
 assert.equal(c.stage,'street');assert.equal(c.snapshot().history.length,graph.states.length-1);
});
test('012 rejects invalid graphs, timers and forged or reordered progression without mutating the checkpoint',()=>{
 for(const change of [g=>g.states[0].after.to='missing',g=>g.states[0].after.seconds=-1,g=>g.states.push(g.states[0]),g=>g.initial='missing']){const bad=structuredClone(graph);change(bad);assert.throws(()=>sequence.create(bad));}
 const c=sequence.create(graph);assert.equal(c.send('timeout'),false);assert.throws(()=>c.tick(Infinity));assert.throws(()=>c.tick(-1));assert.throws(()=>c.tick(2));for(let i=0;i<160;i++)c.tick(1/60);const good=c.snapshot();
 for(const change of [s=>s.stage='street',s=>s.history[0].elapsed=0,s=>s.history[0].from='street',s=>s.elapsed=NaN,s=>s.history.push(s.history[0])]){const bad=structuredClone(good);change(bad);assert.throws(()=>c.restore(bad));assert.deepEqual(c.snapshot(),good);}
});
test('012 campaign references are portable and the approved scenes and Robot remain separate',()=>{
 const page=fs.readFileSync('campaign.html','utf8');assert.match(page,/data-blackout-world="012"/);assert.match(page,/definitive.html/);assert.match(fs.readFileSync('game.js','utf8'),/blackout_campaign_012_v1/);
 const baseline=JSON.parse(fs.readFileSync('docs/012-preservation-baseline.json','utf8')),hash=require('node:crypto');for(const [path,expected] of Object.entries(baseline))if(path!=='assets/world/maps_010.json')assert.equal(hash.createHash('sha256').update(fs.readFileSync(path)).digest('hex'),expected,path);const catalog=JSON.parse(fs.readFileSync('assets/world/maps_010.json','utf8'));assert.deepEqual(catalog.maps.slice(0,6).map(m=>[m.id,m.file]),[['rua9','rua9_review_010.tmj'],['oficina_matteo','oficina_matteo_010.tmj'],['mercado','mercado_010.tmj'],['eletronica','eletronica_010.tmj'],['deposito','deposito_010.tmj'],['residencia_demo','residence_demo.tmj']]);assert.equal(catalog.maps.find(m=>m.id==='docas_ferrugem')?.file,'docks/docas_r01.tmj');
});
