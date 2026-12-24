/* Campaign 012/013 adapter: shared world, separate prologue and investigation state. */
(function(root){'use strict';
function upgrade(value){
 if(!value||value.version!==1)return value;const result=structuredClone(value);
 if(result.graphVersion!==undefined&&result.graphVersion!==2)throw Error('Versão narrativa não suportada');
 if(!Array.isArray(result.sequence?.history))return result;
 // Development checkpoints predate the explicit 430 ms charge stage. Preserve
 // their completed pulse and rewards; no event is played again during restore.
 const history=result.sequence.history,index=history.findIndex(e=>e.from==='drone'&&e.to==='pulse'&&e.event==='timeout');
 if(index>=0){history[index].to='pulse_charge';history.splice(index+1,0,{id:'pulse_charge_timeout',event:'timeout',from:'pulse_charge',to:'pulse',elapsed:.43});if(result.sequence.stage==='pulse')result.sequence.elapsed=Math.min(result.sequence.elapsed,1.769999);}
 result.graphVersion=2;return result;
}
async function create(world,b){
 const response=await fetch('assets/world/campaign/prologue.json');if(!response.ok)throw Error('Roteiro 012 indisponível');const script=await response.json(),sequence=root.BlackoutSequence.create(script),order=script.states.map(s=>s.id);
 const investigationResponse=await fetch('assets/world/campaign/investigation.json');if(!investigationResponse.ok)throw Error('Roteiro 013 indisponível');const investigationData=await investigationResponse.json(),investigation=root.BlackoutInvestigation.create(investigationData);
 const stagingResponse=await fetch('assets/world/campaign/staging.json');if(!stagingResponse.ok)throw Error('Enquadramento 012 indisponível');const staging=await stagingResponse.json();
 const portResponse=await fetch('assets/world/docks/investigation.json');
 if(!portResponse.ok)throw Error('Registros portuários indisponíveis');
 const portClues=await portResponse.json();
 const inPort=()=>context()?.id.startsWith('docas_');
 function portObjective(){
  if(docks.actOneComplete)return 'Embarque para a Mata de Vidro';
  if(docks.craneDefeated)return 'Recupere o manifesto no arquivo, a sudeste do guindaste.';
  if(docks.visited.includes('area_guindaste_reservada'))return 'Guindaste-9 · Esquive, use PEM no braço baixo e L no núcleo.';

  for(const [key,entry] of Object.entries(portClues))if(entry.objective&&!docks.clues.includes(key))return entry.objective;
  return docks.visited.includes('area_guindaste_reservada')?'Setor localizado. O arquivo continua protegido.':'Examine o acesso operacional, a nordeste.';
 }
 function portTarget(){
  const p=b.game().player;
  return context().entities.filter(e=>(e.type==='poi'||e.type==='checkpoint'||e.type==='portal'&&e.enabled)&&near(e,e.type==='portal'?58:46))
    .sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0];
 }
 const art=await root.BlackoutCampaignArt.load();
 const images={};const paths={intact:'assets/world/definitive/tilesets/LUM-T14-X-00_telhado_intacto.png',damaged:'assets/world/definitive/tilesets/LUM-T14-X-01_telhado_danificado.png',opening:'assets/world/definitive/tilesets/LUM-T14-X-02_abertura_impacto.png',debris:'assets/world/definitive/tilesets/LUM-T14-X-03_detritos_impacto.png'};
 await Promise.all(Object.entries(paths).map(async([id,path])=>{images[id]=await new Promise((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>fail(Error('Recurso 012 ausente: '+path));im.src=path;});}));
 const roof={x:656,y:176},object={x:656,y:272},station={x:752,y:400};let drone=null,exterior=null,view=null,docks={boatArrival:0,craneDefeated:false,actOneComplete:false,mataUnlocked:false,rewardGranted:false,entered:false,clues:[],visited:[],objective:'Explore os patios e terminais das Docas.'},loading=false,ambience=null,starting={x:496,y:496},ready=false,lastStage='',audio=null,muted=false,journalOpen=false;
 const context=()=>world.manager.active,at=s=>order.indexOf(sequence.stage)>=order.indexOf(s),near=(p,r=80)=>Math.hypot(b.game().player.x-p.x,b.game().player.y-p.y)<r;
 const office=()=>context().id==='oficina_matteo';
 const locked=()=>ready&&(!!sequence.state.locked||!!sequence.state.modal||loading||journalOpen);
 function unlockAudio(){try{audio??=new (root.AudioContext||root.webkitAudioContext)();audio.resume()?.catch(()=>{});}catch{}}
 function tone(kind){if(muted||!audio||audio.state!=='running')return;const notes={blackout:[190,85],impact:[72,43],pulse:[340,110],patrol:[310,470],reactivation:[330,495,660],confirm:[420,540]};for(const [i,hz] of (notes[kind]||notes.confirm).entries()){const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+i*.1;osc.type=kind==='impact'?'triangle':'sine';osc.frequency.setValueAtTime(hz,start);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.045,start+.018);gain.gain.exponentialRampToValueAtTime(.0001,start+.3);osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+.31);}}
 function ambient(){const port=inPort()&&ready;if(!audio||muted||(!port&&(sequence.stage==='street'||!office()))||b.game().paused||!b.game().playing){if(ambience){ambience.osc.stop();ambience=null;}return;}if(!ambience){const osc=audio.createOscillator(),gain=audio.createGain();osc.frequency.value=port?42:55;gain.gain.value=.005;osc.connect(gain);gain.connect(audio.destination);osc.start();ambience={osc,gain};}ambience.osc.frequency.setTargetAtTime(port?42:55,audio.currentTime,.4);ambience.gain.gain.setTargetAtTime(at('blackout')?.0015:.005,audio.currentTime,.15);}
 function flags(stage=sequence.stage){const reached=s=>order.indexOf(stage)>=order.indexOf(s);return {impact:reached('impact'),deviceCollected:reached('pem'),clueRecovered:reached('device'),ionActive:reached('reactivation'),chapterComplete:stage==='street'};}
 function syncInvestigation(){if(!ready||sequence.stage!=='street')return;const g=b.game(),c=context();investigation.syncWorld({atStreet:true,phase:g.phase,gateOpen:g.gateOpen,archive:g.archive,complete:g.complete});if(c?.id)investigation.visitArea(c.id);if(c?.id==='rua9'&&g.gateOpen){const gate=c.map.props.gate;if(Array.isArray(gate)&&g.player.x>(gate[0]+1.5)*32)investigation.visitArea('rua9_beyond_barrier');}}
 function snapshot(){syncInvestigation();return {version:1,graphVersion:2,sequence:sequence.snapshot(),flags:flags(),objective:sequence.state.objective,checkpoint:sequence.stage,investigation:investigation.snapshot(),docks:structuredClone(docks)};}
 function validate(value){value=upgrade(value);if(value?.version!==1)throw Error('Save não pertence à campanha 012/013');const trial=root.BlackoutSequence.create(script);trial.restore(value.sequence);const expected=flags(trial.stage);if(!value.flags||Object.keys(expected).some(k=>value.flags[k]!==expected[k])||value.checkpoint!==trial.stage||typeof value.objective!=='string')throw Error('Estado narrativo incoerente com o checkpoint');value.objective=trial.state.objective;if(value.investigation!==undefined)investigation.validate(value.investigation);if(value.docks!==undefined&&(!value.docks||typeof value.docks.entered!=='boolean'||!Array.isArray(value.docks.clues)||value.docks.clues.some(x=>!Object.hasOwn(portClues,x))||new Set(value.docks.clues).size!==value.docks.clues.length||!Array.isArray(value.docks.visited)||value.docks.visited.some(x=>typeof x!=='string'||!/^[a-z][a-z0-9_]{0,63}$/.test(x))||typeof value.docks.objective!=='string'))throw Error('Estado das Docas invalido');value.docks??={entered:false,clues:[],visited:[],objective:'Explore os patios e terminais das Docas.'};for(const key of ['craneDefeated','actOneComplete','mataUnlocked','rewardGranted']){
 if(value.docks[key]!==undefined&&typeof value.docks[key]!=='boolean')throw Error('Progressão das Docas inválida');
 value.docks[key]??=false;
}
if(value.docks.actOneComplete!==value.docks.mataUnlocked||value.docks.actOneComplete!==value.docks.rewardGranted||value.docks.actOneComplete&&!value.docks.craneDefeated)throw Error('Desfecho das Docas incoerente');
if(value.docks.boatArrival===undefined)value.docks.boatArrival=0;
if(!Number.isFinite(value.docks.boatArrival)||value.docks.boatArrival<0||value.docks.boatArrival>1||!value.docks.craneDefeated&&value.docks.boatArrival!==0)throw Error('Chegada da embarcação inválida');
if(value.docks.actOneComplete)value.docks.objective='Embarque para a Mata de Vidro';
return value;}
 function persist(){if(!ready||loading||world.busy)return;try{world.save();}catch(e){b.toast(e.message);}}
 function derived(){const g=b.game();if(!ready)return;const active=at('reactivation');g.ion.active=active;if(!active){g.ion.x=station.x;g.ion.y=station.y-24;g.ion.laserUntil=0;}if(!at('street')){g.cityPowered=!at('blackout');g.player.mode=0;}
  if(office()&&at('drone')){if(!drone||!g.enemies.includes(drone)){drone={id:1200,type:'drone',narrative:true,x:656,y:144,x0:656,y0:144,depthOffset:0,hp:12,maxhp:12,phase:0,stun:0,hitUntil:0,attackAt:1e9,frame:0,dead:false};g.enemies.push(drone);}const s=sequence.stage,t=sequence.elapsed;
   if(s==='drone'){drone.x=656;drone.y=144+Math.min(1,t/2)*96;drone.pose=4;}else{drone.x=at('station')?656:656;drone.y=at('station')?432:240;drone.pose=0;}
   // This actor is reconstructed from sequence state, never participates in patrol AI.
   if(s==='pulse'||s==='laser')drone.stun=g.time+1;else if(!['pem','station'].includes(s))drone.stun=0;
  }
  g.fx=g.fx.filter(f=>!f.firstNarrativePulse);if(sequence.stage==='pulse'&&sequence.elapsed<.48)g.fx.push({kind:'ring',type:'emp',x:object.x,y:object.y,t:.48-sequence.elapsed,max:.48,radius:108,firstNarrativePulse:true});
 }
 function enter(restoring=false){lastStage=sequence.stage;b.clearInput();derived();if(!ready)return;if(sequence.stage==='street')syncInvestigation();updateJournalButton();if(!restoring){if(sequence.stage==='blackout'){world.setPower(false,false);tone('blackout');}if(sequence.stage==='impact')tone('impact');if(sequence.stage==='pulse')tone('pulse');if(sequence.stage==='patrol')tone('patrol');if(sequence.stage==='reactivation')tone('reactivation');if(sequence.stage==='device')b.toast(script.lines.pickup);if(sequence.stage==='street')b.toast(script.lines.street);persist();}}
 function send(event){if(!ready||loading)return false;const changed=sequence.send(event);if(changed)enter();return changed;}
 world.attachExtension({snapshot:()=>({campaign:snapshot()})});
 const baseStart=world.start;
 const wrapper=Object.create(world);
 world.npcs.subscribe(event=>{if(sequence.stage==='street'&&event.type==='conversation_completed')investigation.conversation(event);});
 function installDocksLink(){if(!exterior||exterior.entities.some(e=>e.id==='portal_docas_ferrugem'))return;const gate=exterior.map.props.exit,point=Array.isArray(gate)?{x:(gate[0]+.5)*32,y:(gate[1]+.5)*32}:{x:exterior.map.width*32-80,y:exterior.map.height*32-80};exterior.entities.push({id:'portal_docas_ferrugem',name:'portal_docas_ferrugem',type:'portal',x:point.x,y:point.y,width:32,height:32,enabled:false,interaction:'manual',targetMap:'docas_ferrugem',targetSpawn:'entrada',narrative:true});}
 function syncDocksLink(){const portal=exterior?.entities.find(e=>e.id==='portal_docas_ferrugem');if(portal)portal.enabled=!!b.game().complete;}
 wrapper.start=async fresh=>{unlockAudio();if(loading)return;let saved=null;if(!fresh){const raw=localStorage.getItem(world.saveKey);if(!raw)throw Error('Nenhuma campanha salva');const record=JSON.parse(raw);saved=validate(record.campaign);if(saved.sequence.stage!=='street'&&record.activeMap!=='oficina_matteo')throw Error('Checkpoint do prólogo fora da oficina');}loading=true;ready=false;view=null;drone=null;journalOpen=false;document.getElementById('campaign-journal')?.setAttribute('aria-expanded','false');
  try{await baseStart(fresh);if(fresh){sequence.reset();investigation.reset();docks={boatArrival:0,craneDefeated:false,actOneComplete:false,mataUnlocked:false,rewardGranted:false,entered:false,clues:[],visited:[],objective:'Explore os patios e terminais das Docas.'};await world.manager.enter('oficina_matteo','entrada');Object.assign(b.game().player,starting);b.game().checkpoint={...starting};}else{sequence.restore(saved.sequence);if(saved.investigation)investigation.restore(saved.investigation);else investigation.reset();docks=saved.docks||{boatArrival:0,craneDefeated:false,actOneComplete:false,mataUnlocked:false,rewardGranted:false,entered:false,clues:[],visited:[],objective:'Explore os patios e terminais das Docas.'};const id=world.manager.active.id;if(sequence.stage!=='street'&&id!=='oficina_matteo')throw Error('Checkpoint do prólogo fora da oficina');}
   exterior=await world.manager.prepare('rua9');installDocksLink();syncDocksLink();ready=true;enter(true);world.setPower(!at('blackout'),false);
  }finally{loading=false;}persist();
 };
 wrapper.tick=dt=>{world.tick(dt);const g=b.game();if(!ready||loading||world.busy||!g.playing||g.paused){ambient();return;}ambient();syncInvestigation();syncDocksLink();updateJournalButton();if(inPort()){
  const id=context().id;
  if(id==='docas_ferrugem'&&docks.craneDefeated&&(docks.boatArrival||0)<1){
   docks.boatArrival=Math.min(1,(docks.boatArrival||0)+dt/8);
   if(docks.boatArrival===1){b.toast('Embarcação atracada no cais.');persist();}
  }
  if(docks.craneDefeated&&g.crane&&g.crane.view().state!=='defeated')g.crane.finish();
  if(!docks.visited.includes(id)){docks.entered=true;docks.visited.push(id);docks.objective=portObjective();b.toast(docks.objective);persist();}
  if(g.crane && g.crane.view().state!=='inactive' && !docks.visited.includes('area_guindaste_reservada')){docks.visited.push('area_guindaste_reservada');docks.objective=portObjective();persist();}
  docks.objective=portObjective();
 }if(b.modal()||world.npcs.active||journalOpen)return;
  if(sequence.stage==='explore'&&Math.hypot(g.player.x-starting.x,g.player.y-starting.y)>48)send('moved');
  if(sequence.stage==='exit'&&context().id==='rua9')send('leave_workshop');
  if(sequence.tick(dt))enter();derived();
 };
 wrapper.save=()=>{if(sequence.stage==='save')send('save_checkpoint');world.save();};
 wrapper.interact=()=>{
  if(!ready||loading||world.busy)return true;unlockAudio();const s=sequence.stage;
  if(s==='administrative'){send('confirm');view=null;return true;}
  if(locked())return true;
  if(office()){
   if(s==='desk'&&near({x:192,y:176},115)){b.toast(script.lines.workbench);send('inspect_workbench');return true;}
   if(s==='terminal'&&near({x:320,y:176},105)){tone('confirm');send('inspect_terminal');return true;}
   if(s==='window'&&near({x:464,y:48},100)){send('observe_window');return true;}
   if(s==='clue'&&near(drone||object,100)){tone('patrol');send('inspect_drone');return true;}
   if(s==='device'&&near(object,84)){tone('confirm');send('take_device');return true;}
   if(s==='station'&&near(station,100)){send('activate_ion');return true;}
   if(near({x:464,y:688},64)&&s!=='exit'&&s!=='street'){b.toast('Antes de sair, conclua o objetivo da oficina.');return true;}
   const poi=context().map.entities.filter(e=>['poi','checkpoint'].includes(e.type)&&near(e,54)).sort((a,c)=>Math.hypot(a.x-b.game().player.x,a.y-b.game().player.y)-Math.hypot(c.x-b.game().player.x,c.y-b.game().player.y))[0];
   if(poi?.id==='vista_predio'){b.toast('Janela da oficina voltada para as residências da Rua 9.');return true;}
   if(near(station,85)&&!at('reactivation')){b.toast('Íon aguarda na plataforma de manutenção.');return true;}
   return world.interact();
  }
  if(inPort()){
   if(atBoat()){
    if((docks.boatArrival||0)<1)b.toast('Aguarde a embarcação atracar.');
    else if(!docks.mataUnlocked)b.toast('Recupere o manifesto antes de embarcar.');
    else {
     const destination=world.catalog.maps.get('mata_vidro');
     if(!destination?.arrivals.includes('entrada'))b.toast('Embarque preparado. Mata de Vidro ainda não está disponível.');
     else {persist();world.travel({enabled:true,targetMap:destination.id,targetSpawn:'entrada'});}
    }
    return true;
   }
   const archive=context().entities.find(e=>e.id==='ponto_manifesto_protegido');
   if(archive&&near(archive,64)){
    if(!docks.craneDefeated){b.toast('Arquivo protegido por Guindaste-9. Use PEM quando o braço baixar.');return true;}
    if(docks.actOneComplete){showFinale();return true;}
    b.speak([
     ['MANIFESTO DE EMBARQUE','As ordens dos Tecnocratas registram a retirada de geradores e reservas antes da declaração de inviabilidade dos bairros.'],
     ['MATTEO','Eles retiraram os recursos antes de apagar as comunidades. A Rua 9 faz parte de algo maior.'],
     ['ÍON','Última remessa registrada: Mata de Vidro. Rota recuperada.'],
     ['MATTEO','Vamos seguir o destino desses recursos.']
    ],()=>{
      docks.actOneComplete=true;docks.mataUnlocked=true;docks.rewardGranted=true;
      const p=b.game().player;p.maxhp+=2;p.hp=p.maxhp;
      docks.objective=portObjective();persist();showFinale();
    });return true;
   }
   const e=portTarget();
   if(!e){b.toast(portObjective());return true;}
   if(e.type==='portal')return world.interact();
   if(e.type==='checkpoint')b.game().checkpoint={x:e.x,y:e.y};
   const clue=e.clue||({poi_warehouse:'warehouse_trace',terminal_logistics:'cargo_records'})[e.id];
   if(clue&&!docks.clues.includes(clue))docks.clues.push(clue);
   if(!docks.visited.includes(e.id))docks.visited.push(e.id);
   docks.objective=portObjective();
   b.toast(clue?portClues[clue].text:e.label);tone('confirm');persist();return true;
  }
  const result=world.interact();if(result)return result;
  if(world.npcs.candidate()?.legacy)return false;
  if(context().id==='rua9'){
   const g=b.game(),props=context().map.props,point=key=>Array.isArray(props[key])?{x:(props[key][0]+.5)*32,y:(props[key][1]+.5)*32}:null,archivePoint=point('archive'),exitPoint=point('exit');
   if(archivePoint&&near(archivePoint,100)){if(g.archive){b.toast('Registro 19-A já recuperado.');return true;}return false;}
   if(exitPoint&&near(exitPoint,112)){if(g.complete){b.toast('Investigação de Lúmen concluída. Você pode continuar explorando.');return true;}return false;}
  }
  b.toast(investigation.view().objective);return true;
 };
 wrapper.hint=()=>{if(world.busy)return world.hint();if(ready&&inPort()){if(atBoat())return (docks.boatArrival||0)<1?'EMBARCAÇÃO A CAMINHO':docks.mataUnlocked?'E · Embarque para a Mata de Vidro':'Recupere o manifesto para embarcar';const archive=context().entities.find(e=>e.id==='ponto_manifesto_protegido');if(archive&&near(archive,64))return docks.craneDefeated?'E · Manifesto de embarque':'Arquivo protegido · Neutralize Guindaste-9';const e=portTarget();return e?'E · '+(e.label||world.catalog.maps.get(e.targetMap)?.name||'Examinar'):'I · Pistas   M · Mapa do porto';}if(ready&&sequence.stage==='street')return 'OBJETIVO · '+investigation.view().objective;if(ready)return 'OBJETIVO · '+sequence.state.objective;return world.hint();};
 function atBoat(){const quay=context()?.entities.find(e=>e.id==='poi_quay');return context()?.id==='docas_ferrugem'&&docks.craneDefeated&&quay&&near(quay,58);}
 // Move only the existing cargo sprite; the Tiled scene and collision stay intact.
 function boatPose(e){
  if(context()?.id!=='docas_ferrugem'||e.resource!=='DOC-T01-G-04')return e;
  if(!ready||!docks.craneDefeated)return null;
  const t=docks.boatArrival||0,remaining=(1-t)*(1-t),dx=1400*remaining,dy=32*Math.sin(Math.PI*t);
  return {...e,x:e.x+dx,y:e.y+dy,ox:e.ox+dx,oy:e.oy+dy};
 }
 function craneStarted(){persist();}
 function craneVictory(){
  if(docks.craneDefeated)return;
  docks.craneDefeated=true;docks.objective=portObjective();
  b.toast('Guindaste-9 neutralizado. Arquivo liberado a sudeste.');persist();
 }
 function showFinale(){
  b.speak([
   ['ATO I CONCLUÍDO','Manifesto recuperado. A retirada antecipada de recursos foi comprovada.'],
   ['RECOMPENSA','Reserva de vitalidade ampliada em 2 pontos.'],
   ['MATA DE VIDRO','Rota desbloqueada. Vá ao cais e pressione E junto à embarcação.']
  ]);
 }
 function updateJournalButton(){const button=document.getElementById('campaign-journal');if(button){button.disabled=!ready||!(sequence.stage==='street'||context()?.id==='docas_ferrugem');button.setAttribute('aria-expanded',String(journalOpen));button.textContent=journalOpen?'FECHAR PISTAS':'PISTAS · I';}}
 function closeJournal(){journalOpen=false;updateJournalButton();b.clearInput();}
 function input(code,type){if(journalOpen){if(type==='keydown'&&(code==='Escape'||code==='KeyI'))closeJournal();else if(type==='keydown'&&(code==='ArrowDown'||code==='ArrowUp'))journalIndex=Math.max(0,Math.min(journalItems().length-1,journalIndex+(code==='ArrowDown'?1:-1)));return true;}if(type==='keydown'&&code==='KeyI'&&ready&&(sequence.stage==='street'||context()?.id==='docas_ferrugem')&&b.game().playing&&!b.game().paused&&!world.busy&&!world.npcs.active&&!b.modal()){journalOpen=true;journalIndex=0;updateJournalButton();b.clearInput();return true;}return false;}
 let journalIndex=0;document.getElementById('campaign-journal')?.addEventListener('click',()=>{if(journalOpen)closeJournal();else input('KeyI','keydown');});
 function action(kind){const event={attack:'use_attack',emp:'use_pem',laser:'use_laser'}[kind];if(event)send(event);}
 function allows(kind){if(!ready||locked())return false;if(kind==='emp')return at('pem');if(kind==='laser')return at('laser');if(kind==='attack'||kind==='dodge')return at('combat');if(kind==='focus')return false;return true;}
 function camera(){if(!office())return null;if(['impact','drone','pulse_charge','pulse','patrol'].includes(sequence.stage)){const reduced=b.reducedMotion();const jitter=!reduced&&sequence.stage==='impact'?Math.sin(sequence.elapsed*43)*Math.max(0,1-sequence.elapsed)*2:0;return {x:roof.x-480+jitter,y:roof.y-240};}if(sequence.stage==='reactivation')return {x:station.x-480,y:station.y-280};if(sequence.stage==='window')return {x:0,y:-96};return {x:0,y:Math.max(-96,Math.min(128,b.game().player.y-324))};}
 function glow(ctx,x,y,r,color){const grad=ctx.createRadialGradient(x,y,1,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);}
 function worldDraw(ctx){if(ready&&inPort()){
  const c=context(),p=b.game().player;drawCrane(ctx);ctx.save();ctx.font='bold 11px monospace';ctx.textAlign='center';
  for(const e of c.entities.filter(e=>e.type==='portal'||e.clue||e.type==='checkpoint'||e.id==='terminal_logistics')){
   const distance=Math.hypot(e.x-p.x,e.y-p.y);
   if(distance>350)continue;
   const label=(distance<47?'E · ':'')+(e.label||world.catalog.maps.get(e.targetMap)?.name||'Examinar');
   const width=ctx.measureText(label).width+10;
   ctx.fillStyle='#101b24eb';ctx.fillRect(e.x-width/2,e.y-34,width,17);ctx.fillStyle=e.type==='portal'?'#e8c17f':'#83dbd8';ctx.fillText(label,e.x,e.y-22);
  }
  ctx.restore();return;
 }if(!ready||!office())return;const s=sequence.stage;
  if(at('impact')){ctx.drawImage(images.opening,roof.x-32,roof.y-63,64,64);ctx.drawImage(images.debris,roof.x-32,roof.y-31,64,64);if(!at('pem')){
   const id=deviceAsset(),asset=art.get(id),emitter=asset.emitters[0],x=object.x-asset.anchor[0],y=object.y-asset.anchor[1];
   if(emitter?.radius_px>0)glow(ctx,x+emitter.anchor_relative_xy[0],y+emitter.anchor_relative_xy[1],emitter.radius_px,emitter.color+'44');art.draw(ctx,id,x,y,1,emitter?.intensity||0);
  }}
  if(!at('reactivation')){ctx.save();ctx.globalAlpha=.42;b.ion(ctx,station.x,station.y-18,0);ctx.restore();}
  if(s==='reactivation')glow(ctx,station.x,station.y-22,78,'#54c5d077');
  if(s==='impact'){for(let i=0;i<12;i++){const t=Math.min(sequence.elapsed,1),a=i*2.399;ctx.fillStyle=i%2?'#8a8a96':'#4d5265';ctx.fillRect(roof.x+Math.cos(a)*t*43,roof.y+Math.sin(a)*t*25+t*t*25,3,3);}}
 }
 function drawCrane(ctx){
  const g=b.game(),site=context().map.craneSite;
  if(!site||!g.crane)return;
  const state=g.crane.view(),origin={x:site.x-32,y:site.y+48};
  ctx.save();
  if(state.aim&&['telegraph','attack'].includes(state.state)){
   ctx.strokeStyle=state.state==='attack'?'#fff1a1':'#ff546b';ctx.fillStyle='#ff354a44';ctx.lineWidth=3;
   ctx.beginPath();
   if(state.pattern===0){
    ctx.lineWidth=60;ctx.strokeStyle='#ff354a55';ctx.moveTo(origin.x,origin.y);ctx.lineTo(state.aim.x,state.aim.y);ctx.stroke();
    ctx.lineWidth=3;ctx.strokeStyle='#ff546b';ctx.beginPath();ctx.moveTo(origin.x,origin.y);ctx.lineTo(state.aim.x,state.aim.y);
   }else ctx.arc(state.aim.x,state.aim.y,state.pattern===2?76:48,0,Math.PI*2);
   ctx.fill();ctx.stroke();
  }
  if(['low','vulnerable'].includes(state.state)){
   ctx.strokeStyle=state.state==='low'?'#ffd36a':'#68f3fa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(origin.x,origin.y,24,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle=ctx.strokeStyle;ctx.font='bold 12px monospace';ctx.textAlign='center';
   ctx.fillText(state.state==='low'?'K · PEM':'L · ÍON',origin.x,origin.y+40);
  }
  const archive=context().entities.find(e=>e.id==='ponto_manifesto_protegido');
  if(archive){
   ctx.fillStyle=docks.craneDefeated?'#71e9d5':'#e55b87';
   ctx.fillRect(archive.x-16,archive.y-24,32,24);ctx.strokeStyle='#dff7ff';ctx.strokeRect(archive.x-12,archive.y-20,24,14);
   ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(docks.actOneComplete?'MANIFESTO RECUPERADO':docks.craneDefeated?'E · MANIFESTO':'ARQUIVO PROTEGIDO',archive.x,archive.y-34);
  }
  ctx.restore();
 }
 function deviceAsset(){const s=sequence.stage;if(s==='pulse_charge')return art.frameAt(sequence.elapsed*1000);if(s==='pulse')return art.frameAt(sequence.elapsed*1000+art.pack.activation.pemAtMs);if(s==='impact'&&sequence.elapsed<.45)return 'PRO-C01-DEVICE-00';if(s==='impact'||s==='drone')return 'PRO-C01-DEVICE-01';if(s==='device')return 'PRO-C01-DEVICE-05';return 'PRO-C01-DEVICE-04';}
 function panel(ctx,title,lines){ctx.fillStyle='#081321f5';ctx.fillRect(160,144,640,340);ctx.strokeStyle='#4c8f9d';ctx.strokeRect(160.5,144.5,639,339);ctx.fillStyle='#f4d5a0';ctx.font='bold 17px monospace';ctx.fillText(title,188,176);ctx.font='14px monospace';ctx.fillStyle='#dce5ec';let y=210;for(const line of lines){for(const part of line.match(/.{1,67}(?:\s|$)|.{1,67}/g)||[]){ctx.fillText(part.trim(),188,y);y+=22;}}}
 function journalItems(){return [...investigation.clues,...docks.clues.map(id=>portClues[id]),...(docks.actOneComplete?[{
 title:'Manifesto de embarque',source:'Arquivo protegido das Docas',text:'Os Tecnocratas retiraram geradores e reservas antes de declarar os bairros inviáveis. A Última remessa seguiu para a Mata de Vidro.'
}]:[])];}
 function drawJournal(ctx){const clues=journalItems();ctx.fillStyle='#050a11b8';ctx.fillRect(0,0,960,576);ctx.fillStyle='#081321f7';ctx.fillRect(132,92,696,408);ctx.strokeStyle='#4c8f9d';ctx.strokeRect(132.5,92.5,695,407);ctx.fillStyle='#f4d5a0';ctx.font='bold 18px monospace';ctx.fillText('CADERNO DE CAMPO',160,127);ctx.fillStyle='#86aabd';ctx.font='11px monospace';ctx.fillText(clues.length+' PISTA(S) | SETAS PARA CONSULTAR | I/ESC PARA FECHAR',160,151);if(!clues.length){ctx.fillStyle='#dce5ec';ctx.font='14px monospace';ctx.fillText('Nenhuma pista foi registrada ainda.',160,201);}else{journalIndex=Math.min(journalIndex,clues.length-1);ctx.font='13px monospace';let y=190;for(const [i,c] of clues.entries()){ctx.fillStyle=i===journalIndex?'#f4d5a0':'#98b0c5';ctx.fillText((i===journalIndex?'> ':'  ')+c.title,160,y);y+=31;}const c=clues[journalIndex];ctx.fillStyle='#a9d3df';ctx.font='12px monospace';ctx.fillText('ORIGEM | '+c.source,430,192);ctx.fillStyle='#e4ebf3';ctx.font='14px monospace';let yy=224;for(const part of c.text.match(/.{1,46}(?:\s|$)|.{1,46}/g)||[]){ctx.fillText(part.trim(),430,yy);yy+=21;}}ctx.fillStyle='#81cad7';ctx.font='11px monospace';ctx.fillText('I / ESC | FECHAR',160,474);}
 function screenDraw(ctx){if(!ready||!b.game().playing)return;
  if(inPort()){
   const crane=b.game().crane,state=crane?.view();
   if(state&&!['inactive','defeated'].includes(state.state)){
    ctx.fillStyle='#101827ee';ctx.fillRect(280,455,400,42);ctx.fillStyle='#f2bc74';ctx.font='bold 12px monospace';
    ctx.fillText('GUINDASTE-9 · FASE '+state.phase,292,472);
    ctx.fillStyle='#633549';ctx.fillRect(292,480,376,7);ctx.fillStyle='#fb777a';ctx.fillRect(292,480,376*state.hp/crane.config.health,7);
   }
   if(journalOpen)drawJournal(ctx);return;
  }const s=sequence.stage;
  // Cover inherited ability labels and all-at-once hints only in the separate campaign.
  ctx.fillStyle='#0a1124';ctx.fillRect(355,2,425,62);ctx.font='bold 12px monospace';ctx.fillStyle='#b4d5df';ctx.fillText(at('terminal')?'18h44 · RUA 9':at('blackout')?'18h43 · RUA 9':'18h42 · OFICINA',370,25);ctx.fillText('PEM '+(at('pem')?'DISPONÍVEL':'NÃO DESCOBERTO')+' · ÍON '+(at('reactivation')?'ATIVO':'INATIVO'),370,48);
  ctx.fillStyle='#0d172b';ctx.fillRect(14,535,780,31);ctx.fillStyle='#c2d6e3';ctx.font='11px monospace';ctx.fillText('WASD · MOVER   E · INTERAGIR   P · SALVAR',24,554);
  if(s==='title'){ctx.fillStyle='#080e19dd';ctx.fillRect(0,72,960,464);ctx.fillStyle='#f2d9ad';ctx.font='bold 27px monospace';ctx.fillText('PRÓLOGO',386,256);ctx.font='bold 22px monospace';ctx.fillText('A RUA QUE DESAPARECEU',340,300);}
  if(s==='administrative'){
   panel(ctx,'18h44 · MAPA ADMINISTRATIVO / LÚMEN',['RUA 9 — LOCAL NÃO RECONHECIDO','',...script.lines.recognition,'','E / ENTER · Observar a rua pela janela']);
   ctx.strokeStyle='#75a0a8';for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(690+i*16,205);ctx.lineTo(690+i*16,300);ctx.stroke();}ctx.fillStyle='#cf8f85';ctx.fillRect(688,248,80,16);ctx.fillStyle='#081321';ctx.fillRect(715,248,28,16);
  }
  if(s==='candle'){
   const pose=staging.candle.cinematic,lit=sequence.elapsed>=.8,id=lit?pose.states.candle:pose.states.blackout;
   ctx.fillStyle='#080e19';ctx.fillRect(0,72,960,504);ctx.save();ctx.beginPath();ctx.rect(180,92,600,444);ctx.clip();
   // An independent elevation; never inserted into, or substituted for, district_03.
   art.draw(ctx,id,352,24,2,lit?Math.min(1,(sequence.elapsed-.8)/.6):0);
   if(lit)glow(ctx,352+pose.flamePoint[0]*2,24+pose.flamePoint[1]*2,26,'#e5ad4028');ctx.restore();
   ctx.fillStyle='#e7d6ae';ctx.font='13px monospace';ctx.fillText('DA JANELA DA OFICINA',182,116);ctx.fillText('PRÉDIO RESIDENCIAL',182,138);
   for(const floor of art.get(id).floors){const yy=24+(floor.region_xywh[1]+floor.region_xywh[3]/2)*2;ctx.fillText(floor.floor+'º ANDAR',635,yy);}
   ctx.font='14px monospace';ctx.fillText(script.lines.candle,182,558);
  }
  if(s==='impact'){
   const image=sequence.elapsed<.45?images.intact:images.damaged;ctx.drawImage(image,826,420,64,64);ctx.fillStyle='#d9d2c0';ctx.font='11px monospace';ctx.fillText('TELHADO DA OFICINA',760,504);
  }
  if(s==='clue'||s==='device'){ctx.fillStyle='#0a1426dd';ctx.fillRect(190,452,580,40);ctx.font='14px monospace';ctx.fillStyle='#a4dbe1';ctx.fillText(script.lines.patrol,212,477);}
  if(s==='reactivation'){ctx.fillStyle='#a9d8df';ctx.font='17px monospace';ctx.fillText(script.lines.ion,285,450);}
  if(s==='street'){const v=investigation.view();ctx.fillStyle='#0a1124';ctx.fillRect(355,2,425,83);ctx.fillStyle='#b4d5df';ctx.font='bold 11px monospace';ctx.fillText('ATO I · VOZES FORA DA REDE',370,22);ctx.fillStyle='#f0d5a6';ctx.font='bold 12px monospace';ctx.fillText(v.missionTitle,370,43);ctx.fillStyle='#c4d7e3';ctx.font='11px monospace';ctx.fillText(v.objective.slice(0,56),370,64);ctx.fillStyle='#84a7ba';ctx.font='10px monospace';ctx.fillText('PISTAS '+v.clueCount+' · I',370,80);if(journalOpen)drawJournal(ctx);}

 }
 const audioButton=document.createElement('button');audioButton.textContent='SOM LIGADO';audioButton.setAttribute('aria-pressed','true');audioButton.onclick=()=>{unlockAudio();muted=!muted;audioButton.textContent=muted?'SOM DESLIGADO':'SOM LIGADO';audioButton.setAttribute('aria-pressed',String(!muted));ambient();};document.querySelector('.header-right').append(audioButton);
 root.addEventListener('pagehide',()=>{if(ambience)ambience.osc.stop();audio?.close();});
 return {world:wrapper,boatPose,craneStarted,craneVictory,allows,action,camera,worldDraw,screenDraw,unlockAudio,input,get locked(){return locked();},get active(){return ready;},get journalOpen(){return journalOpen;},get objective(){return inPort()?portObjective():sequence.stage==='street'?investigation.view().objective:sequence.state.objective;},get ionActive(){return at('reactivation');},get stage(){return sequence.stage;},snapshot,validate,investigation,diagnostics:()=>({stage:sequence.stage,elapsed:sequence.elapsed,history:sequence.snapshot().history,guidance:false,camera:camera(),artGaps:[],investigation:investigation.diagnostics(),docks:structuredClone(docks),art:{package:'LUM-PRO-C01',images:art.imageCount,device:deviceAsset(),activationMs:art.pack.activation.durationMs,pemAtMs:art.pack.activation.pemAtMs,candle:staging.candle.cinematic},sound:{enabled:!muted,state:audio?.state||'not_started'}})};
}
if(typeof module==='object'&&module.exports)module.exports={create,upgrade};else root.BlackoutCampaign={create,upgrade};
})(globalThis);
