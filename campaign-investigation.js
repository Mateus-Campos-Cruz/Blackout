/* Persistent, data-driven Ato I progression, separate from per-map state. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutInvestigation=api;})(globalThis,root=>{
'use strict';
const safe=s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(s),fail=m=>{throw Error(m);};
function validateDefinition(def){
 if(def?.version!==1||!Array.isArray(def.states)||!def.states.length||!Array.isArray(def.areas)||!Array.isArray(def.clues))fail('Catálogo da investigação inválido');
 root.BlackoutSequence.validate({version:1,initial:def.initial,states:def.states});
 const states=new Set(def.states.map(s=>s.id)),areas=new Set(),clues=new Set();
 for(const a of def.areas){if(!safe(a.id)||areas.has(a.id)||typeof a.name!=='string'||!states.has(a.availableAt))fail('Área da investigação inválida');areas.add(a.id);}
 for(const c of def.clues){if(!safe(c.id)||clues.has(c.id)||typeof c.title!=='string'||typeof c.text!=='string'||typeof c.source!=='string'||!safe(c.when))fail('Pista da investigação inválida');clues.add(c.id);}
 return def;
}
function create(def){
 validateDefinition(def);const stateOrder=def.states.map(s=>s.id),areas=new Map(def.areas.map(a=>[a.id,a])),clueDefs=new Map(def.clues.map(c=>[c.id,c]));
 const graph={version:1,initial:def.initial,states:def.states.map(s=>({id:s.id,objective:s.objective,mission:s.mission,missionTitle:s.missionTitle,on:s.on}))};
 const sequence=root.BlackoutSequence.create(graph);let clues=[],conversations=[],visited=[];
 function discover(id){if(!clueDefs.has(id))fail('Pista desconhecida: '+id);if(!clues.includes(id))clues.push(id);}
 function send(event){const stage=sequence.stage;if(!sequence.state.on?.[event])return false;return sequence.send(event,stage+'_'+event);}
 function syncWorld({atStreet=false,phase=0,gateOpen=false,archive=false,complete=false}={}){
  if(!Number.isInteger(phase)||phase<0||phase>4||[gateOpen,archive,complete,atStreet].some(v=>typeof v!=='boolean'))fail('Estado global da investigação inválido');
  if(atStreet){discover('street_unrecognized');discover('patrol_docks');}
  if(phase>=1){send('maia_contact');discover('maia_testimony');}
  if(gateOpen||phase>=2){send('robot_solved');discover('robot_barrier');}
  if(archive||phase>=3){send('record_recovered');discover('record_19a');}
  if(complete||phase>=4)send('lumen_investigated');
 }
 function conversation(event){
  if(!event||!safe(event.mapId)||!safe(event.npcId)||!safe(event.dialogueId))fail('Conversa da investigação inválida');
  const key=event.mapId+'_'+event.npcId+'_'+event.dialogueId;if(!conversations.includes(key))conversations.push(key);
 }
 function visitArea(id){const area=areas.get(id);if(!area||stateOrder.indexOf(area.availableAt)>stateOrder.indexOf(sequence.stage))return false;if(!visited.includes(id))visited.push(id);return true;}
 function availableAreas(){const current=stateOrder.indexOf(sequence.stage);return def.areas.filter(a=>stateOrder.indexOf(a.availableAt)<=current).map(a=>a.id);}
 function snapshot(){return {version:1,sequence:sequence.snapshot(),clues:[...clues],conversations:[...conversations],visitedAreas:[...visited]};}
 function restore(value){
  if(value?.version!==1||!Array.isArray(value.clues)||!Array.isArray(value.conversations)||!Array.isArray(value.visitedAreas)||value.clues.length>clueDefs.size||value.conversations.length>128||value.visitedAreas.length>areas.size)fail('Save da investigação inválido');
  const trial=root.BlackoutSequence.create(graph);trial.restore(value.sequence);
  if(new Set(value.clues).size!==value.clues.length||value.clues.some(id=>!clueDefs.has(id))||new Set(value.conversations).size!==value.conversations.length||value.conversations.some(id=>typeof id!=='string'||!/^[a-z][a-z0-9_]{0,191}$/.test(id))||new Set(value.visitedAreas).size!==value.visitedAreas.length||value.visitedAreas.some(id=>!areas.has(id)))fail('Coleção do save da investigação inválida');
  sequence.restore(value.sequence);clues=[...value.clues];conversations=[...value.conversations];visited=[...value.visitedAreas];
 }
 function validate(value){const trial=create(def);trial.restore(structuredClone(value));return value;}
 return {syncWorld,conversation,visitArea,discover,reset(){sequence.reset();clues=[];conversations=[];visited=[];},snapshot,restore,validate,get state(){return sequence.state;},get stage(){return sequence.stage;},get clues(){return clues.map(id=>clueDefs.get(id));},get conversations(){return [...conversations];},get visitedAreas(){return [...visited];},get unlockedAreas(){return availableAreas();},view(){const s=sequence.state;return {stage:s.id,mission:s.mission,missionTitle:s.missionTitle,objective:s.objective,clueCount:clues.length,complete:s.id==='complete'};},diagnostics(){return {stage:sequence.stage,history:sequence.snapshot().history,clues:[...clues],conversations:[...conversations],unlockedAreas:availableAreas(),visitedAreas:[...visited]};}};
}
return {validateDefinition,create};
});
