'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const dialogue=require('../dialogue-system'),save=require('../world-state'),maps=require('../world-maps');
const data=JSON.parse(fs.readFileSync('assets/world/narrative/dialogues.json','utf8'));
const state=()=>({cityPowered:false,gateOpen:false,archive:false,phase:1,map:'rua9'});
function session(p,s=state(),record={completed:[],choices:{}}){const actor={id:p.id,mapId:p.map,label:p.name};return {s,record,actor,d:dialogue.create({catalog:data,state:()=>s,record:()=>record})};}
function select(d,id){let i=d.view().choices.findIndex(c=>c.id===id);assert(i>=0,id);while(d.view().selected!==i)d.key('ArrowDown');d.key('KeyE');}
test('eight unique identities bind existing actors and keep canonical Maia intact',()=>{
 dialogue.validate(data);assert.equal(Object.keys(data.identities).length,8);const seen=new Set();
 for(const m of JSON.parse(fs.readFileSync('assets/world/maps_010.json')).maps){if(!m.npcs)continue;for(const n of JSON.parse(fs.readFileSync('assets/world/'+m.npcs)).layers[0].objects){const p=data.identities[n.name],props=Object.fromEntries(n.properties.map(p=>[p.name,p.value]));assert(p);assert.equal(p.map,m.id);assert.equal(p.appearance,props.appearanceId);assert.equal(p.dialogue,n.name==='npc'?'maia_context':props.dialogueId);assert(!seen.has(p.dialogue));seen.add(p.dialogue);}}
 const before={dialogues:JSON.parse(fs.readFileSync('tests/fixtures/maia_011_canonical.json','utf8'))};
 for(const id of ['maia_initial','maia_repeat'])assert.deepEqual(data.dialogues[id],before.dialogues[id]);
 const canonical=session(data.identities.npc);canonical.d.open(canonical.actor,'maia_repeat');canonical.d.key('KeyE');canonical.d.open(canonical.actor,'maia_repeat');canonical.d.cancel();assert.deepEqual(canonical.record.seen,['maia_repeat_line_0']);
});
test('every voice has distinct first, repeat, blackout, restored and investigation text and specific answers',()=>{
 const all=Object.values(data.identities);
 for(const nodeId of ['intro','return_off','off','on','gate','archive'])assert.equal(new Set(all.map(p=>data.dialogues[p.dialogue].nodes.find(n=>n.id===nodeId).text)).size,8,nodeId);
 for(const p of all){const {s,d,actor,record}=session(p);s.map=p.map;d.open(actor,p.dialogue);if(p.id!=='npc')assert.match(d.view().text,new RegExp(p.name.split(' ').at(-1),'i'));d.key('KeyE');const responses=new Set();
  for(const id of ['energy','services','access']){select(d,id);responses.add(d.view().text);d.key('KeyE');select(d,'more');}assert.equal(responses.size,3);select(d,'leave');d.key('KeyE');assert(!d.active);assert(record.completed.includes(p.dialogue));
  for(const id of ['energy','services','access'])assert.equal(record.choices[p.dialogue+'_question_'+id],id);
  d.open(actor,p.dialogue);assert.equal(d.view().text,data.dialogues[p.dialogue].nodes.find(n=>n.id==='off').text);d.cancel();
  d.open(actor,p.dialogue);assert.match(d.view().text,new RegExp(data.dialogues[p.dialogue].nodes.find(n=>n.id==='repeat').text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));d.cancel();
  s.cityPowered=true;d.open(actor,p.dialogue);assert.equal(d.view().text,data.dialogues[p.dialogue].nodes.find(n=>n.id==='on').text);d.cancel();
  s.gateOpen=true;s.phase=2;d.open(actor,p.dialogue);assert.equal(d.view().text,data.dialogues[p.dialogue].nodes.find(n=>n.id==='gate').text);d.cancel();
  s.archive=true;s.phase=3;d.open(actor,p.dialogue);assert.equal(d.view().text,data.dialogues[p.dialogue].nodes.find(n=>n.id==='archive').text);d.cancel();
  d.open(actor,p.dialogue);d.key('KeyE');assert(!d.view().choices.some(c=>c.id==='blackout'));assert(d.view().choices.some(c=>c.id==='archive'));d.cancel();
 }
});
test('cancelled first contact is remembered; prior completed saves skip new introduction',()=>{
 const p=data.identities.resident_rua9_01,{d,actor,record}=session(p);d.open(actor,p.dialogue);d.cancel();assert.deepEqual(record.completed,[]);d.open(actor,p.dialogue);assert(!d.view().text.startsWith('Davi.'));d.cancel();
 const prior=session(p,state(),{completed:[p.dialogue],choices:{resident_initial_question:'services'}});prior.d.open(prior.actor,p.dialogue);assert(!prior.d.view().text.startsWith('Davi.'));
});
test('optional node memory rejects malformed states and dangling catalogue references',()=>{
 const cat=maps.catalog(JSON.parse(fs.readFileSync('assets/world/maps_010.json'))),payload={version:2,activeMap:'rua9',player:{x:336,y:400,hp:6,maxhp:6,dir:'down',mode:0},ion:{x:360,y:360},global:{phase:1,upgrades:0,archive:false,complete:false},maps:{},narrative:{version:1,maps:{rua9:{resident_rua9_01:{x:400,y:336,direction:'down',enabled:true,completed:[],choices:{},seen:['resident_initial_intro']}}}}};
 assert.equal(save.validate(payload,cat),payload);for(const seen of ['bad',['a','a'],['../bad'],Array(257).fill('a')]){const p=structuredClone(payload);p.narrative.maps.rua9.resident_rua9_01.seen=seen;assert.throws(()=>save.validate(p,cat));}
 for(const mutate of [d=>d.dialogues.resident_initial.start[0].when.unseen='missing_node',d=>d.identities.npc.map='missing',d=>d.identities.npc.dialogue='missing']){const p=structuredClone(data);mutate(p);assert.throws(()=>dialogue.validate(p,{maps:cat.maps}));}
});
