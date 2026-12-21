/* Validated dialogue graphs and a controlled event interface; no executable data. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutDialogue=api;})(globalThis,()=>{
'use strict';
const safe=s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(s)&&!['constructor','prototype'].includes(s),fail=s=>{throw Error(s);};
const allowedConditions=new Set(['cityPowered','gateOpen','archive','phaseMin','phaseMax','map','completed','seen','unseen']);
function condition(c){if(c===undefined)return;if(!c||Array.isArray(c)||typeof c!=='object')fail('Condição de diálogo inválida');for(const [key,value] of Object.entries(c)){if(!allowedConditions.has(key))fail('Condição não autorizada');if(['cityPowered','gateOpen','archive'].includes(key)&&typeof value!=='boolean'||['phaseMin','phaseMax'].includes(key)&&(!Number.isInteger(value)||value<0||value>4)||['map','completed','seen','unseen'].includes(key)&&!safe(value))fail('Valor condicional inválido');}if(c.phaseMin!==undefined&&c.phaseMax!==undefined&&c.phaseMin>c.phaseMax)fail('Intervalo narrativo incompatível');}
function matches(c,state,completed,seen=[]){return !c||Object.entries(c).every(([k,v])=>k==='phaseMin'?state.phase>=v:k==='phaseMax'?state.phase<=v:k==='completed'?completed.includes(v):k==='seen'?seen.includes(v):k==='unseen'?!seen.includes(v):state[k]===v);}
function validate(raw,options={}){
 if(raw?.version!==1||!raw.dialogues||Array.isArray(raw.dialogues)||Object.keys(raw.dialogues).length>128)fail('Catálogo de diálogos inválido');
 for(const [id,d] of Object.entries(raw.dialogues)){
  if(!safe(id)||d.id!==id||typeof d.preliminary!=='boolean'||!Array.isArray(d.nodes)||!d.nodes.length||d.nodes.length>128||!Array.isArray(d.start)||!d.start.length||d.start.at(-1).when)fail('Conversa inválida');
  if(Object.keys(d).some(k=>!['id','preliminary','start','nodes'].includes(k)))fail('Campos de diálogo não autorizados');
  const nodes=new Map();for(const n of d.nodes){if(!safe(n.id)||nodes.has(n.id)||typeof n.text!=='string'||!n.text.trim()||n.text.length>1400||n.speaker!==undefined&&(typeof n.speaker!=='string'||n.speaker.length>80)||Object.keys(n).some(k=>!['id','speaker','text','next','choices'].includes(k)))fail('Nó de diálogo inválido');nodes.set(n.id,n);}
  for(const start of d.start){condition(start.when);if(!nodes.has(start.node)||Object.keys(start).some(k=>!['node','when'].includes(k)))fail('Início de conversa inexistente');}
  for(const n of nodes.values()){
   if(n.next!==undefined&&n.next!==null&&!nodes.has(n.next))fail('Próximo nó inexistente');
   if(n.choices!==undefined){if(!Array.isArray(n.choices)||!n.choices.length||n.choices.length>10)fail('Respostas inválidas');const seen=new Set();for(const c of n.choices){if(!safe(c.id)||seen.has(c.id)||typeof c.text!=='string'||!c.text.trim()||c.text.length>180||c.next!==null&&!nodes.has(c.next)||Object.keys(c).some(k=>!['id','text','next','when'].includes(k)))fail('Resposta/referência inválida');seen.add(c.id);condition(c.when);}}
  }
  // Every node must have a path to termination, even in graphs with intentional return choices.
  const exits=new Set([...nodes.values()].filter(n=>!n.choices&&(n.next===null||n.next===undefined)||n.choices?.some(c=>c.next===null)).map(n=>n.id));
  let changed=true;while(changed){changed=false;for(const n of nodes.values())if(!exits.has(n.id)&&(exits.has(n.next)||n.choices?.some(c=>exits.has(c.next)))){exits.add(n.id);changed=true;}}
  if(exits.size!==nodes.size)fail('Ciclo de diálogo sem saída');
 }
 for(const d of Object.values(raw.dialogues))for(const c of [...d.start,...d.nodes.flatMap(n=>n.choices||[])]){if(c.when?.completed&&!Object.hasOwn(raw.dialogues,c.when.completed))fail('Condição de conversa inexistente');if(c.when?.map&&options.maps&&!options.maps.has(c.when.map))fail('Mapa condicional inexistente');}
 for(const d of Object.values(raw.dialogues))for(const entry of [...d.start,...d.nodes.flatMap(n=>n.choices||[])])for(const key of ['seen','unseen'])if(entry.when?.[key]&&!Object.values(raw.dialogues).some(g=>g.nodes.some(n=>g.id+'_'+n.id===entry.when[key])))fail('Memória de nó inexistente');
 if(raw.identities!==undefined){if(!raw.identities||Array.isArray(raw.identities)||Object.keys(raw.identities).length>64)fail('Identidades inválidas');for(const [id,p] of Object.entries(raw.identities)){if(!safe(id)||p.id!==id||!safe(p.map)||!safe(p.appearance)||!Object.hasOwn(raw.dialogues,p.dialogue)||options.maps&&!options.maps.has(p.map)||['name','occupation','personality','style','concerns','knowledge'].some(k=>typeof p[k]!=='string'||!p[k].trim()||p[k].length>500))fail('Perfil individual inválido');}}
 return raw;
}
function create({catalog,state,record,event=()=>{},close=()=>{}}){
 validate(catalog);let current=null,node=null,actor=null,selected=0;
 const completed=()=>record(actor).completed;
 function visit(){const r=record(actor);r.seen??=[];const key=current.id+'_'+node.id;if(!r.seen.includes(key))r.seen.push(key);}

 const available=()=>node?.choices?.filter(c=>matches(c.when,state(),completed(),record(actor).seen||[]))||[];
 function view(){const choices=available();return {active:!!current,dialogueId:current?.id,actor,speaker:node?.speaker||actor?.label,text:node?.text||'',choices,selected,preliminary:current?.preliminary===true};}
 function finish(success){if(!current)return;const d=current,a=actor,r=record(a);if(success&&!r.completed.includes(d.id)){r.completed.push(d.id);event({type:'conversation_completed',mapId:a.mapId,npcId:a.id,dialogueId:d.id});}current=null;node=null;actor=null;selected=0;close(success);}
 function open(a,id){if(current)fail('Uma conversa já está ativa');const d=Object.hasOwn(catalog.dialogues,id)?catalog.dialogues[id]:null;if(!d)fail('Conversa desconhecida');actor=a;const r=record(a);r.seen??=[];if(d.nodes.some(n=>n.id==='intro')&&r.completed.includes(id)&&!r.seen.includes(id+'_intro'))r.seen.push(id+'_intro');const start=d.start.find(s=>matches(s.when,state(),completed(),r.seen));if(!start)fail('Conversa sem entrada válida');current=d;node=d.nodes.find(n=>n.id===start.node);selected=0;visit();return view();}
 function key(code){if(!current)return false;if(code==='Escape'){finish(false);return true;}const choices=available();if(code==='ArrowUp'||code==='ArrowDown'){if(choices.length)selected=(selected+(code==='ArrowUp'?-1:1)+choices.length)%choices.length;return true;}
  if(['KeyE','Enter','Space'].includes(code)){let next=node.next;if(choices.length){const choice=choices[selected];record(actor).choices[current.id+'_'+node.id]=choice.id;record(actor).choices[current.id+'_'+node.id+'_'+choice.id]=choice.id;event({type:'choice_selected',mapId:actor.mapId,npcId:actor.id,dialogueId:current.id,nodeId:node.id,choiceId:choice.id});next=choice.next;}
   if(next===null||next===undefined)finish(true);else{node=current.nodes.find(n=>n.id===next);selected=0;visit();}
  }return true;
 }
 return {open,key,view,cancel:()=>finish(false),get active(){return !!current;}};
}
function mount({host,dialogue,portrait,onChange=()=>{}}){const doc=host.ownerDocument,panel=doc.createElement('section');panel.id='narrative-dialogue';panel.className='hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.innerHTML='<img class="npc-portrait" alt=""><div class="npc-lines"><small></small><strong></strong><p></p><div class="npc-choices"></div><span></span></div><button class="npc-close" aria-label="Encerrar conversa">×</button>';host.append(panel);
 function refresh(){const v=dialogue.view();panel.classList.toggle('hidden',!v.active);if(!v.active){onChange(v);return;}panel.querySelector('strong').textContent=v.speaker;panel.querySelector('small').textContent=v.preliminary?'DIÁLOGO PRELIMINAR':'';panel.querySelector('p').textContent=v.text;const image=panel.querySelector('img'),source=portrait(v.actor);image.hidden=!source;if(source){image.src=source;image.alt='Retrato de '+v.actor.label;}const list=panel.querySelector('.npc-choices');list.replaceChildren();for(const [i,c] of v.choices.entries()){const b=doc.createElement('button');b.type='button';b.textContent=(i===v.selected?'▶ ':'')+c.text;b.setAttribute('aria-pressed',String(i===v.selected));b.onclick=()=>{while(dialogue.view().selected!==i)dialogue.key('ArrowDown');dialogue.key('KeyE');refresh();};list.append(b);}panel.querySelector('span').textContent=v.choices.length?'↑ ↓ ESCOLHER · E CONFIRMAR · ESC ENCERRAR':'E / ENTER CONTINUAR · ESC ENCERRAR';onChange(v);}
 panel.querySelector('.npc-close').onclick=()=>{dialogue.cancel();refresh();};panel.querySelector('p').onclick=()=>{if(!dialogue.view().choices.length){dialogue.key('KeyE');refresh();}};
 return {refresh,key(code){dialogue.key(code);refresh();},get active(){return dialogue.active;}};
}
return {validate,condition,matches,create,mount};
});
