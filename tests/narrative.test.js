'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),maps=require('../world-maps'),npc=require('../npc-system'),dialogue=require('../dialogue-system'),save=require('../world-state');
const read=p=>JSON.parse(fs.readFileSync('assets/world/'+p)),art=npc.validateArt(read('narrative/appearances.json')),dialogues=dialogue.validate(read('narrative/dialogues.json'));
async function contexts(){const catalog=maps.catalog(read('maps_010.json')),out=[];for(const d of catalog.maps.values()){if(!d.npcs)continue;let c;if(d.kind==='artistic'){const m=await require('../tools/read-multi-map').readMultiMap(require('node:path').resolve('assets/world/'+d.file));c={map:m,entities:maps.objects(read(d.connections),d,catalog)};}else c=await maps.residential(d,catalog,{json:async p=>read(p),image:async(p,w,h)=>({naturalWidth:w,naturalHeight:h})});c.id=d.id;c.actors=npc.parse(read(d.npcs),d,c,art,dialogues);out.push([d,c]);}return out;}
test('011 overlays initialize 8 stable actors without editing scenery, preserving legacy Maia',async()=>{
 const all=await contexts();assert.equal(all.reduce((n,[d,c])=>n+c.actors.length,0),8);for(const [d,c] of all)for(const n of c.actors){assert(npc.free(c.map,n.x,n.y));assert.equal(n.mapId,d.id);assert(npc.safe(n.id));}const maia=all[0][1].actors.find(n=>n.legacy);assert.equal(maia.id,'npc');assert.equal(maia.appearanceId,'legacy_maia');assert(!art.appearances.legacy_maia);assert.equal(Object.keys(art.appearances).length,7);
});
test('NPC metadata rejects duplicate identities, blocked spawns and unknown behavior, appearance or conversation',async()=>{
 const [d,c]=(await contexts())[0],raw=read(d.npcs);for(const change of [r=>r.layers[0].objects.push(structuredClone(r.layers[0].objects[0])),r=>r.layers[0].objects[1].x=0,r=>r.layers[0].objects[1].properties.find(p=>p.name==='behaviorId').value='run_js',r=>r.layers[0].objects[1].properties.find(p=>p.name==='appearanceId').value='unapproved',r=>r.layers[0].objects[1].properties.find(p=>p.name==='dialogueId').value='missing',r=>r.layers[0].objects[1].properties.find(p=>p.name==='appearanceId').value='constructor',r=>r.layers[0].objects[1].properties.find(p=>p.name==='dialogueId').value='constructor']){const value=structuredClone(raw);change(value);assert.throws(()=>npc.parse(value,d,c,art,dialogues));}
});
test('bounded human navigation respects physics, authorized areas and other actors over repeated updates',async()=>{
 for(const [d,c] of await contexts()){const before=JSON.stringify(c.map.collision),system=npc.createMap(c.actors,c,{random:()=>.7});for(let i=0;i<3000;i++){system.update(.033,{x:10000,y:10000});for(const n of c.actors){assert(npc.free(c.map,n.x,n.y));assert(n.x>=n.area.x&&n.x<n.area.x+n.area.w&&n.y>=n.area.y&&n.y<n.area.y+n.area.h);}}assert.equal(JSON.stringify(c.map.collision),before);assert(system.diagnostics().plans<=6000);}
});
test('dialogue validation rejects unknown references, unauthorized conditions and cycles without exits',()=>{
 for(const mutate of [d=>d.dialogues.resident_initial.nodes[0].next='missing',d=>d.dialogues.resident_initial.start[0].when.eval='evil',d=>d.dialogues.resident_initial.nodes.push({id:'loop',text:'x',next:'loop'}),d=>d.dialogues.resident_initial.nodes[0].action='open_gate']){const raw=structuredClone(dialogues);mutate(raw);assert.throws(()=>dialogue.validate(raw));}
});
test('individual responses, revisit, cancellation and completion emit controlled events',()=>{
 const records=new Map(),events=[],state={cityPowered:false,gateOpen:false,archive:false,phase:1,map:'rua9'},actor={id:'resident_rua9_01',mapId:'rua9',label:'Davi'};
 const d=dialogue.create({catalog:dialogues,state:()=>state,record:a=>{if(!records.has(a.id))records.set(a.id,{completed:[],choices:{}});return records.get(a.id);},event:e=>events.push(e)});
 d.open(actor,'resident_initial');assert.match(d.view().text,/Davi/);d.key('KeyE');d.key('ArrowDown');d.key('KeyE');assert.match(d.view().text,/produzida/);
 d.key('KeyE');d.key('ArrowDown');d.key('KeyE');d.key('KeyE');assert(!d.active);assert.deepEqual(records.get(actor.id).completed,['resident_initial']);
 assert.equal(records.get(actor.id).choices.resident_initial_question_services,'services');assert(events.every(e=>['choice_selected','conversation_completed'].includes(e.type)));
 state.cityPowered=true;d.open(actor,'resident_initial');assert.match(d.view().text,/postes responderam/);d.key('Escape');assert.equal(records.get(actor.id).seen.filter(k=>k==='resident_initial_intro').length,1);
});

test('optional narrative save preserves prior v2 payloads and rejects unbounded or corrupt NPC data',()=>{
 const catalog=maps.catalog(read('maps_010.json')),s={version:2,activeMap:'rua9',player:{x:336,y:400,hp:6,maxhp:6,dir:'down',mode:0},ion:{x:360,y:360},global:{phase:1,upgrades:0,archive:false,complete:false},maps:{}};assert.equal(save.validate(s,catalog),s);s.narrative={version:1,maps:{rua9:{resident_rua9_01:{x:400,y:336,direction:'down',enabled:true,completed:['resident_initial'],choices:{resident_initial_question:'energy'}}}}};assert.equal(save.validate(s,catalog),s);for(const bad of [{x:Infinity},{x:-1},{direction:'evil'},{completed:['x','x']},{enabled:'true'},{choices:{'../bad':'energy'}}]){const v=structuredClone(s);Object.assign(v.narrative.maps.rua9.resident_rua9_01,bad);assert.throws(()=>save.validate(v,catalog));}
});
test('T16 runtime uses exactly documented crops, anchors and durations, at native scale',()=>{
 for(const a of Object.values(art.appearances)){assert.deepEqual(a.anchor,[32,73]);for(const [key,frames] of Object.entries(a.sequences)){assert.equal(frames.length,key.endsWith('walk')?4:2);assert.deepEqual(frames.map(f=>f.ms),key.endsWith('walk')?[135,135,135,135]:key.endsWith('idle')?[650,650]:[360,440]);}}
});
test('one appearance can represent distinct people but overlapping starts and immobile patrols are rejected',async()=>{
 const [d,c]=(await contexts())[0],raw=read(d.npcs),copy=structuredClone(raw.layers[0].objects[1]);copy.id=99;copy.name='resident_rua9_02';copy.x+=32;copy.y+=32;copy.properties.find(p=>p.name==='direction').value='south';raw.layers[0].objects.push(copy);const actors=npc.parse(raw,d,c,art,dialogues);assert.equal(actors.filter(n=>n.appearanceId==='resident_a').length,2);assert.equal(actors.at(-1).direction,'down');copy.x-=32;copy.y-=32;assert.throws(()=>npc.parse(raw,d,c,art,dialogues));raw.layers[0].objects.pop();raw.layers[0].objects[1].properties.find(p=>p.name==='speed').value=0;assert.throws(()=>npc.parse(raw,d,c,art,dialogues));
});
test('narrative predicates cover map, mission phase, gate, archive and previous interactions',()=>{
 const s={cityPowered:false,gateOpen:true,archive:true,phase:3,map:'deposito'};assert(dialogue.matches({map:'deposito',phaseMin:2,phaseMax:3,gateOpen:true,archive:true,completed:'worker_initial'},s,['worker_initial']));assert(!dialogue.matches({map:'rua9'},s,[]));assert(!dialogue.matches({completed:'worker_initial'},s,[]));assert.throws(()=>dialogue.condition({phaseMin:-1}));
});
module.exports={contexts};
