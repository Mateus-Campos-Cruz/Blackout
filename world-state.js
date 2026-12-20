/* Experimental v2 storage. Legacy v1 is read, never removed or overwritten. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutWorldState=api;})(globalThis,()=>{
'use strict';
const KEY='blackout_world_v2',LEGACY='blackout_lumen_artistic_v1',safe=s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(s),finite=Number.isFinite;
function validate(s,catalog){
 if(s?.global?.cityPowered!==undefined&&typeof s.global.cityPowered!=='boolean')throw Error('Estado de energia inválido');
 if(!s||s.version!==2||!catalog.maps.has(s.activeMap)||!s.player||!finite(s.player.x)||!finite(s.player.y)||!finite(s.player.hp)||s.player.hp<1||s.player.hp>32||!finite(s.player.maxhp)||s.player.maxhp<s.player.hp||!['up','down','left','right'].includes(s.player.dir)||![0,1].includes(s.player.mode)||!s.ion||![s.ion.x,s.ion.y].every(finite))throw Error('Salvamento v2 incompatível');
 if(!s.global||!Number.isInteger(s.global.phase)||s.global.phase<0||s.global.phase>4||![0,1].includes(s.global.upgrades)||typeof s.global.archive!=='boolean'||typeof s.global.complete!=='boolean'||!s.maps||Array.isArray(s.maps)||Object.keys(s.maps).length>32)throw Error('Progresso inválido');
 for(const [key,state] of Object.entries(s.maps)){if(!catalog.maps.has(key)||!state||!state.entities||Array.isArray(state.entities)||Object.keys(state.entities).length>1024)throw Error('Estado de cenário inválido');for(const [id,e] of Object.entries(state.entities)){
  const robot=key==='oficina_matteo'&&id==='droide_desativado',numeric=robot?['x','y','soundElapsed']:[];
  if(!safe(id)||!e||Object.keys(e).some(k=>!['open','on','collected','dead',...numeric].includes(k))||Object.entries(e).some(([k,v])=>numeric.includes(k)?!finite(v):typeof v!=='boolean'))throw Error('Estado de entidade inválido');
  if(robot&&((e.x!==undefined||e.y!==undefined)&&(!finite(e.x)||!finite(e.y)||e.x<0||e.y<0||e.x>=catalog.maps.get(key).width*32||e.y>=catalog.maps.get(key).height*32)||e.soundElapsed!==undefined&&(e.soundElapsed<0||e.soundElapsed>=30)))throw Error('Estado do droide inválido');
 }if(state.checkpoint&&(!finite(state.checkpoint.x)||!finite(state.checkpoint.y)))throw Error('Checkpoint inválido');}
 return s;
}
function read(storage,catalog){const raw=storage.getItem(KEY);if(raw!==null)return {save:validate(JSON.parse(raw),catalog),migrated:false};const legacy=storage.getItem(LEGACY);if(legacy===null)return null;const s=JSON.parse(legacy),p=s.player;if(s.version!==1||!p||![p.x,p.y,p.hp,p.maxhp].every(finite)||p.hp<1||p.hp>32||p.maxhp<p.hp||p.maxhp>32||!Number.isInteger(s.phase)||s.phase<0||s.phase>4||!Array.isArray(s.dead)||s.dead.some(id=>!Number.isInteger(id)||id<0||id>5)||['gateOpen','archive','complete'].some(k=>s[k]!==undefined&&typeof s[k]!=='boolean')||![0,1].includes(s.upgrades??0)||!['up','down','left','right'].includes(p.dir??'down')||![0,1].includes(p.mode??0))throw Error('Salvamento anterior inválido');return {legacy:{player:{x:p.x,y:p.y,hp:p.hp,maxhp:p.maxhp,dir:p.dir??'down',mode:p.mode??0},phase:s.phase,dead:s.dead,gateOpen:!!s.gateOpen,archive:!!s.archive,complete:!!s.complete,upgrades:s.upgrades??0},migrated:true};}
function write(storage,s,catalog){validate(s,catalog);const encoded=JSON.stringify(s);storage.setItem(KEY,encoded);if(storage.getItem(KEY)!==encoded)throw Error('Salvamento não confirmado');}
function scoped(key){if(typeof key!=='string'||!/^blackout_[a-z0-9_]+$/.test(key)||[KEY,LEGACY,'blackout_lumen_v1'].includes(key))throw Error('Namespace inválido');return {KEY:key,read(storage,catalog){const raw=storage.getItem(key);return raw===null?null:{save:validate(JSON.parse(raw),catalog),migrated:false};},write(storage,s,catalog){validate(s,catalog);const encoded=JSON.stringify(s);storage.setItem(key,encoded);if(storage.getItem(key)!==encoded)throw Error('Salvamento não confirmado');}};}
return {KEY,LEGACY,validate,read,write,scoped};
});
