/* Deterministic, data-driven sequence graph. No DOM, timers, maps or gameplay. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutSequence=api;})(globalThis,()=>{
'use strict';
const safe=s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(s),fail=m=>{throw Error(m);};
function validate(graph){
 if(graph?.version!==1||!safe(graph.initial)||!Array.isArray(graph.states)||!graph.states.length||graph.states.length>128)fail('Sequência inválida');
 const ids=new Set();for(const s of graph.states){if(!safe(s.id)||ids.has(s.id)||typeof s.objective!=='string'||s.objective.length>180||s.on&&Object.entries(s.on).some(([a,b])=>!safe(a)||!safe(b))||s.after&&(!Number.isFinite(s.after.seconds)||s.after.seconds<=0||s.after.seconds>60||!safe(s.after.to)))fail('Estado narrativo inválido');ids.add(s.id);}
 if(!ids.has(graph.initial))fail('Início ausente');for(const s of graph.states)for(const target of [...Object.values(s.on||{}),...(s.after?[s.after.to]:[])])if(!ids.has(target))fail('Destino narrativo ausente');return graph;
}
function create(graph){validate(graph);const states=new Map(graph.states.map(s=>[s.id,s]));let stage=graph.initial,elapsed=0,history=[];
 function send(event,id=stage+'_'+event){if(!safe(event)||!safe(id))fail('Evento inválido');if(history.some(e=>e.id===id))return false;const s=states.get(stage),target=event==='timeout'?s.after?.to:s.on?.[event];if(!target||event==='timeout'&&elapsed<s.after.seconds)return false;if(history.length>=256)fail('Limite de eventos');history.push({id,event,from:stage,to:target,elapsed});stage=target;elapsed=0;return true;}
 function snapshot(){return {version:1,stage,elapsed,history:structuredClone(history)};}
 function restore(value){if(value?.version!==1||!states.has(value.stage)||!Number.isFinite(value.elapsed)||value.elapsed<0||value.elapsed>86400||!Array.isArray(value.history)||value.history.length>256)fail('Checkpoint narrativo inválido');
  let at=graph.initial;const ids=new Set();for(const e of value.history){const s=states.get(at);if(!e||!safe(e.id)||ids.has(e.id)||e.from!==at||!Number.isFinite(e.elapsed)||e.elapsed<0||e.elapsed>86400||e.to!==(e.event==='timeout'?s.after?.to:s.on?.[e.event])||!e.to||e.event==='timeout'&&e.elapsed<s.after.seconds)fail('Histórico narrativo incoerente');ids.add(e.id);at=e.to;}
  if(at!==value.stage)fail('Etapa não corresponde ao histórico');stage=at;elapsed=value.elapsed;history=structuredClone(value.history);
 }
 return {send,snapshot,restore,reset(){stage=graph.initial;elapsed=0;history=[];},tick(dt){if(!Number.isFinite(dt)||dt<0||dt>.25)fail('Tempo inválido');elapsed=Math.min(86400,elapsed+dt);const s=states.get(stage);return !!s.after&&elapsed>=s.after.seconds&&send('timeout');},get state(){return states.get(stage);},get elapsed(){return elapsed;},get stage(){return stage;}};
}
return {validate,create};
});
