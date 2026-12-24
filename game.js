/* BLACKOUT — Lúmen playable vertical slice. Dependency-free canvas runtime.
   Real PNG frames are separated from the supplied AI concept sheets.
   The map adapter provides separate visual tiles and a physical mask.
   Architecture intentionally isolates map, rendering, systems and persistence for Phaser migration. */
(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=false;
const W=960,H=576,T=32,ARTISTIC=document.documentElement.dataset.blackoutMode==='artistic',SAVE=ARTISTIC?'blackout_lumen_artistic_v1':'blackout_lumen_v1';const $=s=>document.querySelector(s);
const CAMPAIGN=document.documentElement.dataset.blackoutWorld==='012',DEFINITIVE=CAMPAIGN||document.documentElement.dataset.blackoutWorld==='010';
let map=null,collision=null,tilesImage=null,graphics=null,assets={},game=null,last=0,dialogue=[],dialogueAfter=null,toaster=0,shake=0,mouse={x:0,y:0,active:false},worldSession=null,lightingPack=null,programmingUI=null,campaign=null;
const pressed=new Set(),joy={x:0,y:0};
const ui={title:$('#title-overlay'),pause:$('#pause-overlay'),dlg:$('#dialogue'),speaker:$('#speaker'),text:$('#dialogue-text')};
const spriteKey=(ch,d,a,f)=>`assets/sprites/${ch}_${d}_${a}${typeof f==='number'?'_'+f:''}.png`;
const dirs=['down','right','up','left'];
const allSpritePaths=[];
for(let d of dirs){allSpritePaths.push(spriteKey('mateus',d,'idle'));for(let a of ['walk','attack','dodge','pem'])for(let i=0;i<4;i++)allSpritePaths.push(spriteKey('mateus',d,a,i));}
for(let i=0;i<8;i++)for(let a of ['hover','laser','scan'])allSpritePaths.push(`assets/sprites/ion_${a}_${i}.png`);
const ionDirections=['N','NE','E','SE','S','SW','W','NW'];
const ionAtlas=a=>`assets/sprites/ion-a01/ion_${a}_8dir.png`;
for(const a of ['hover','flight','laser'])allSpritePaths.push(ionAtlas(a),`assets/sprites/ion-a01/ion_${a}_8dir_union.png`);
for(const group of ['turning_00','turning_01','maneuvers_00','maneuvers_01','maneuvers_02','maneuvers_03'])for(const suffix of ['', '_union'])allSpritePaths.push(`assets/sprites/ion-a01/ion_${group}${suffix}.png`);
let ionClips={};
const ionLaserAnchors=[[48,18],[60,25],[64,38],[61,39],[48,38],[35,39],[32,38],[35,27]];
function ionDirection(dx,dy){return (Math.round(Math.atan2(dy,dx)/(Math.PI/4))+2+8)%8;}
function ionFrame(ms,durations){let t=((ms%durations.reduce((a,b)=>a+b,0))+durations.reduce((a,b)=>a+b,0))%durations.reduce((a,b)=>a+b,0);for(let i=0;i<durations.length;i++){if(t<durations[i])return i;t-=durations[i];}return 0;}
for(let ch of ['drone','dog','humanoid'])for(let i=0;i<5;i++)allSpritePaths.push(`assets/sprites/${ch}_${i}.png`);
const collectibleIndicator='assets/sprites/environment/lumen_t11_collectible_indicator.png';
const switchImages=Object.freeze(Object.fromEntries(['powered','available','activated'].map(state=>[state,`assets/sprites/environment/lumen_interactive_terminals_11a_04_${state}.png`])));
// Native T11 frames, anchors and timing from ANIMATIONS / INTERACTION_STATES.
const devices={
  checkpoint:['lumen_t11_checkpoint_activation',64,64,32,61,5,120],
  processing:['lumen_t11_terminal_processing',64,96,32,92,4,120],
  ready:['lumen_int_03_available',64,96,32,92],
  success:['lumen_int_03_success',64,96,32,92],
  locked:['lumen_int_05_locked',96,96,48,91],
  active:['lumen_int_05_active',96,96,48,91]
};
const devicePath=name=>'assets/sprites/environment/'+name+'.png';
if(ARTISTIC)allSpritePaths.push(collectibleIndicator,...Object.values(switchImages),
  ...Object.values(devices).map(([name])=>devicePath(name)));
function drawDevice(key,x,base,elapsed=0){
  const [name,w,h,ax,ay,count=1,ms=1]=devices[key];
  const step=Math.max(0,Math.floor(elapsed*1000/ms));
  const frame=key==='processing'?step%count:Math.min(step,count-1);
  // A player behind a tall station must remain visible on walkable cells.
  const player=game.player,feet=player.y+22;
  const obscured=feet<base && feet>base-ay && Math.abs(player.x-x)<w/2+10;
  ctx.save();
  if(obscured)ctx.globalAlpha*=.45;
  ctx.drawImage(assets[devicePath(name)],frame*w,0,w,h,Math.round(x-ax),Math.round(base-ay),w,h);
  ctx.restore();
}
const loadImg=src=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve([src,im]);im.onerror=()=>resolve([src,null]);im.src=src.startsWith('assets/sprites/drone_')?`${src}?v=direction-2`:src;});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),xy=(tx,ty)=>({x:(tx+.5)*T,y:(ty+.5)*T}),now=()=>performance.now()/1000;
// The five source images are frontal poses: neutral, left, right, up, down.
// They suggest movement; the references do not contain actual back/side views.
function dronePose(dx,dy){if(Math.hypot(dx,dy)<.05)return 0;return Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:4);}
const rgba=(c,a)=>{ctx.globalAlpha=a;ctx.fillStyle=c};
function generateEnemies(){if(map?.entities){return map.entities.filter(e=>['drone','dog','humanoid'].includes(e.type)).sort((a,b)=>a.saveId-b.saveId).map(e=>({id:e.saveId,type:e.type,x:e.x,y:e.y,x0:e.x,y0:e.y,depthOffset:e.depthOffset,hp:e.type==='humanoid'?5:e.type==='dog'?3:2,maxhp:e.type==='humanoid'?5:e.type==='dog'?3:2,phase:e.saveId*1.44,stun:0,hitUntil:0,attackAt:0,frame:0,dead:false}));}let list=[['drone',26,15],['drone',29,22],['drone',40,18],['drone',47,30],['dog',49,32],['humanoid',53,33]];return list.map(([type,x,y],i)=>({id:i,type,...xy(x,y),x0:(x+.5)*T,y0:(y+.5)*T,hp:type==='humanoid'?5:type==='dog'?3:2,maxhp:type==='humanoid'?5:type==='dog'?3:2,phase:i*1.44,stun:0,hitUntil:0,attackAt:0,frame:0,dead:false}));}
function newState(){return{crane:map?.craneSite?BlackoutCraneNine.create():null,player:{...xy(...(map?.props?.start||[10,12])),hp:6,maxhp:6,dir:'down',attackAt:-10,empAt:-10,laserAt:-10,dodgeAt:-10,dodgeUntil:0,invuln:0,walkTimer:0,mode:0},phase:0,gateOpen:false,gateStun:0,upgrades:0,archive:false,complete:false,dead:[],enemies:generateEnemies(),time:0,playing:false,paused:false,mapOpen:false,flash:0,ion:{x:xy(...(map?.props?.start||[10,12])).x+24,y:xy(...(map?.props?.start||[10,12])).y-40,t:0,laserUntil:0,scanUntil:0},bullets:[],fx:[],checkpoint:xy(...(map?.props?.checkpoint||[10,12])),message:'',messageAt:0,saveText:'',saveTextUntil:0};}
function restore(){try{let raw=localStorage.getItem(SAVE);if(!raw)return null;let s=JSON.parse(raw);if(s.version!==1)return null;let g=newState();Object.assign(g.player,s.player||{});g.phase=clamp(s.phase|0,0,4);g.gateOpen=!!s.gateOpen;g.archive=!!s.archive;g.upgrades=s.upgrades|0;g.complete=!!s.complete;g.dead=Array.isArray(s.dead)?s.dead:[];g.enemies.forEach(e=>{if(g.dead.includes(e.id))e.dead=true});g.ion.x=g.player.x+36;g.ion.y=g.player.y-35;return g;}catch(e){console.warn('Save inválido',e);return null;}}
function save(silent=false){if(!game)return;if(worldSession){try{worldSession.save();$('#save-state').textContent='● PROGRESSO SALVO';if(!silent)toast('Progresso salvo neste navegador');}catch(e){toast(e.message);}return;}try{const {player,phase,gateOpen,archive,upgrades,complete,dead}=game;const storedPlayer={x:player.x,y:player.y,hp:player.hp,maxhp:player.maxhp,dir:player.dir,mode:player.mode};localStorage.setItem(SAVE,JSON.stringify({version:1,player:storedPlayer,phase,gateOpen,archive,upgrades,complete,dead,stamp:Date.now()}));$('#save-state').textContent='● PROGRESSO SALVO';if(!silent)toast('Progresso salvo neste navegador');}catch(e){toast('Não foi possível salvar neste navegador');console.warn(e)}}
function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('shown');toaster=now()+2.8;}
function speak(lines,after){if(DEFINITIVE&&worldSession?.npcs&&lines[0]?.[0]==='MAIA')after=worldSession.npcs.legacy(after);dialogue=lines.slice();dialogueAfter=after||null;nextDialogue();}
function nextDialogue(){if(dialogue.length){let [who,msg]=dialogue.shift();ui.speaker.textContent=who;ui.text.textContent=msg;ui.dlg.classList.remove('hidden');}else{ui.dlg.classList.add('hidden');const cb=dialogueAfter;dialogueAfter=null;if(cb)cb();}}
function isSpeaking(){return !!worldSession?.npcs?.active||!!programmingUI?.active||!ui.dlg.classList.contains('hidden')}
function objectives(){if(campaign?.active)return campaign.objective;return map?.exploration&&!DEFINITIVE?'EXPLORE A RUA 9, A OFICINA E OS INTERIORES':['FALE COM MAIA NA RUA 9',DEFINITIVE?'CONSULTE O DROIDE E PROGRAME O COMPUTADOR DA BARREIRA':'USE PEM NA BARREIRA E LASER DE ÍON NO INTERRUPTOR','RECUPERE O REGISTRO DE DESLIGAMENTO','ALCANCE O ACESSO ÀS DOCAS','SETOR LÚMEN LIBERTADO'][game.phase]}
function start(fresh=false){if(DEFINITIVE)window.BlackoutWorkshopDroid?.unlockAudio();if(worldSession)return worldSession.start(fresh);return startBase(fresh);}
function startBase(fresh=false){worldSession?.npcs?.cancel();programmingUI?.close();game=fresh||DEFINITIVE?newState():(restore()||newState());game.playing=true;ui.title.classList.add('hidden');ui.pause.classList.add('hidden');last=performance.now();if(DEFINITIVE){dialogue=[];dialogueAfter=null;ui.dlg.classList.add('hidden');toast('Rua 9 — E para conversar e interagir.');return;}if(fresh){speak([['NARRADOR','18h43. Os postes da Rua 9 se apagam. Às 18h44, a rua desaparece do mapa oficial.'],['MATTEO','Fui eu quem escreveu o primeiro protocolo de emergência. Isso não foi feito para apagar pessoas.'],['ÍON','Sistemas locais reativados. Um sinal de patrulha aponta para as Docas de Ferrugem.'],['MATTEO','Antes precisamos descobrir quem ficou para trás.']]);}else toast('Campanha retomada. '+objectives());}
const solidTile=(tx,ty,forLaser=false)=>{if(map.interior&&map.entities.some(e=>e.type==='door'&&!e.open&&Math.floor(e.x/T)===tx&&Math.floor(e.y/T)===ty))return true;return collision.isSolid(tx,ty,{
  gateOpen:!map.portRegion&&!map.interior&&game.gateOpen, gateStunned:!map.portRegion&&!map.interior&&game.gateStun>game.time, forLaser
});};
function collides(x,y,rx=10,ry=9){return [[x-rx,y-ry],[x+rx,y-ry],[x-rx,y+ry],[x+rx,y+ry]].some(([xx,yy])=>solidTile(Math.floor(xx/T),Math.floor(yy/T)));}
function moveObj(o,vx,vy,dt,speed,rx=10,ry=9){let dx=vx*speed*dt,dy=vy*speed*dt;if(!collides(o.x+dx,o.y,rx,ry))o.x+=dx;if(!collides(o.x,o.y+dy,rx,ry))o.y+=dy;}
function particle(x,y,color,count=12,power=90){for(let i=0;i<count;i++){let a=Math.random()*Math.PI*2,v=(Math.random()*.7+.3)*power;game.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:Math.random()*.3+.3,max:.6,color,kind:'spark'});}}
function effect(x,y,type,radius=15){game.fx.push({x,y,t:.48,max:.48,type,radius,kind:'ring'})}
function beep(f=330,l=.09,type='triangle'){try{window.actx=window.actx||new(window.AudioContext||window.webkitAudioContext)();let a=window.actx,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.035,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+l);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+l)}catch(e){}}
function craneTarget(){return {x:map.craneSite.x-32,y:map.craneSite.y+48};}
function combatFinished(){return !!game?.complete&&!(CAMPAIGN&&worldSession?.manager.active?.id==='docas_ferrugem');}
function attack(){if(campaign&&!campaign.allows('attack'))return;if(!game||worldSession?.busy||!game.playing||game.paused||isSpeaking()||combatFinished())return;const p=game.player,n=game.time;if(n-p.attackAt<.35)return;p.attackAt=n;let da={down:[0,1],up:[0,-1],right:[1,0],left:[-1,0]}[p.dir];let killed=0;for(const e of game.enemies){if(e.dead||e.narrative||dist(e,p)>71)continue;let dir=(e.x-p.x)*da[0]+(e.y-p.y)*da[1];if(dir < -10)continue;e.hp-=1;e.hitUntil=n+.18;particle(e.x,e.y,'#f6a665',7,45);if(e.hp<=0){defeat(e);killed++}}effect(p.x+da[0]*24,p.y+da[1]*24,'melee',43);beep(160,.065);campaign?.action('attack');}
function defeat(e){e.dead=true;game.dead.push(e.id);particle(e.x,e.y,'#fc9b50',20,130);beep(75,.19);toast('Unidade hostil neutralizada');save(true);}
function emp(){if(campaign&&!campaign.allows('emp'))return;if(!game||worldSession?.busy||!game.playing||game.paused||isSpeaking()||combatFinished())return;let p=game.player,n=game.time,cd=game.upgrades?3.25:4.5;if(n-p.empAt<cd)return;p.empAt=n;const wide=!p.mode,r=wide?108:216,dir={down:[0,1],up:[0,-1],right:[1,0],left:[-1,0]}[p.dir];let hits=0;for(let e of game.enemies){if(e.dead)continue;let d=dist(e,p),dot=((e.x-p.x)*dir[0]+(e.y-p.y)*dir[1])/Math.max(1,d);if(d<=r&&(wide||dot>.78)){e.stun=n+2.7;e.hitUntil=n+.5;effect(e.x,e.y,'stun',33);hits++}}
let barrier=xy(...map.props.gate);let d=dist(p,barrier),dot=((barrier.x-p.x)*dir[0]+(barrier.y-p.y)*dir[1])/Math.max(1,d);
if(!game.gateOpen&&game.phase>=1&&d<=r&&(wide||dot>.65)){game.gateStun=n+5;toast(DEFINITIVE?'Barreira interrompida. Complete a variável no computador ao lado.':'Barreira interrompida! Laser de Íon no núcleo à direita.');}
if(game.crane){
 const core=craneTarget(),distance=dist(p,core);
 const facing=((core.x-p.x)*dir[0]+(core.y-p.y)*dir[1])/Math.max(1,distance);
 if(game.crane.emp(distance<=r&&(wide||facing>.78)&&!isLineBlocked(p.x,p.y,core.x,core.y))){
  toast('Núcleo exposto! L · Laser de Íon');effect(core.x,core.y,'stun',40);
 }
}
effect(p.x,p.y,'emp',r);particle(p.x,p.y,'#56edfb',22,140);beep(115,.24,'sawtooth');if(hits&&game.gateStun<n)toast(`PEM: ${hits} unidade(s) interrompida(s)`);campaign?.action('emp');}
function isLineBlocked(ax,ay,bx,by){let steps=Math.max(2,Math.ceil(Math.hypot(bx-ax,by-ay)/13));for(let i=1;i<steps;i++){let x=ax+(bx-ax)*i/steps,y=ay+(by-ay)*i/steps;let tx=Math.floor(x/T),ty=Math.floor(y/T);if(solidTile(tx,ty,true))return true;}return false;}
function laser(){if(campaign&&!campaign.allows('laser'))return;if(!game||worldSession?.busy||!game.playing||game.paused||isSpeaking()||combatFinished())return;const n=game.time,p=game.player,ion=game.ion;if(n-p.laserAt<1.5)return;let target=null,type='enemy',sw=xy(...map.props.switch);const nearSwitch=!DEFINITIVE&&dist(p,sw)<290&&(!game.gateOpen);if(nearSwitch){target=sw;type='switch';}
if(game.crane?.view().state==='vulnerable'&&dist(p,craneTarget())<275){target=craneTarget();type='crane';}
if(!target){let possibilities=game.enemies.filter(e=>!e.dead&&dist(p,e)<275&&!isLineBlocked(ion.x,ion.y,e.x,e.y)).sort((a,b)=>dist(a,p)-dist(b,p));if(possibilities.length)target=possibilities[0];}
if(!target){toast('Íon: nenhum alvo ao alcance');return;}if(isLineBlocked(ion.x,ion.y,target.x,target.y)&&!(type==='switch'&&game.gateStun>n)){toast('Íon: linha de tiro bloqueada');return;}p.laserAt=n;ion.laserUntil=n+.2;ion.laserFrom={x:ion.x,y:ion.y};ion.laserTo={x:target.x,y:target.y};particle(target.x,target.y,'#65edff',13,90);beep(750,.14);
if(type==='crane'){ion.laserTo={x:map.craneSite.x-4,y:map.craneSite.y-69};game.crane.laser();}
else if(type==='switch'){if(game.gateStun>n){game.gateOpen=true;game.phase=Math.max(2,game.phase);effect(sw.x,sw.y,'emp',65);toast('ACESSO LIBERADO! Registro de desligamento localizado a leste.');save(true);}else{toast('Núcleo protegido. Desative primeiro com o PEM.');}}
else{if(!target.narrative)target.hp-=target.stun>n?2:1;target.hitUntil=n+.3;if(target.hp<=0)defeat(target);}campaign?.action('laser');}
function dodge(){if(campaign&&!campaign.allows('dodge'))return;if(!game||worldSession?.busy||game.paused||isSpeaking()||combatFinished())return;let p=game.player,n=game.time;if(n-p.dodgeAt<1.35)return;p.dodgeAt=n;p.dodgeUntil=n+.21;p.invuln=n+.28;particle(p.x,p.y,'#49cef0',5,50);beep(210,.08);}
function interact(){if(worldSession?.npcs?.active){worldSession.npcs.key('KeyE');return;}if(!game||worldSession?.busy||!game.playing||game.paused)return;if(isSpeaking()){nextDialogue();return;}if(DEFINITIVE&&programmingUI&&!map.interior){const terminal=map.entities.find(e=>e.id==='panel_1');if(terminal&&dist(game.player,terminal)<74){pressed.clear();programmingUI.openComputer(game.gateOpen);return;}}if(worldSession?.interact())return;let p=game.player,pr=map.props,npc=xy(...pr.npc),archive=xy(...pr.archive),exit=xy(...pr.exit),cell=xy(...pr.cell);if(dist(p,npc)<80){if(game.phase===0){speak((DEFINITIVE?worldSession?.npcs?.maiaLines():null)||[['MAIA','A Rua 9 continua habitada. Mas o mapa da cidade diz que aqui não mora ninguém.'],['MATTEO','O protocolo foi alterado depois que a Mesa entregou o controle ao REGENTE.'],['MAIA',DEFINITIVE?'O computador ao lado da barreira pede uma variável. Consulte o pequeno droide na oficina.':'Acesso leste está protegido. Desative a barreira e mande seu falcão atingir o interruptor.']],()=>{game.phase=1;save(true);toast(DEFINITIVE?'Consulte o droide na oficina e complete o código no computador.':'Objetivo atualizado: PEM + laser de Íon.');});}else speak((DEFINITIVE?worldSession?.npcs?.maiaLines():null)||[['MAIA',DEFINITIVE?'O droide da oficina conhece a variável. Use o computador ao lado da barreira.':'Não esqueça: primeiro interrompa a máquina com PEM, depois envie Íon com o laser.']]);return;}
if(dist(p,cell)<72&&!game.upgrades){game.upgrades=1;effect(cell.x,cell.y,'emp',60);particle(cell.x,cell.y,'#fff3a0',24,130);toast('CÉLULA DE PULSO: recarga do PEM reduzida!');save(true);return;}
if(dist(p,archive)<82){if(game.phase<2){toast('Primeiro atravesse a barreira de segurança');return;}if(!game.archive){speak([['REGISTRO 19-A','A interrupção de energia foi autorizada após a retirada preventiva de geradores e reservas.'],['MATTEO','Eles removeram os recursos primeiro. Só depois declararam os bairros inviáveis.'],['ÍON','Origem logística: Docas de Ferrugem. Rota adicionada ao mapa.']],()=>{game.archive=true;game.phase=3;save(true);toast('Arquivo recuperado. Siga para o acesso das Docas.');});}else speak([['REGISTRO 19-A','Manifesto do REGENTE: desvio de infraestrutura para Docas de Ferrugem.']]);return;}
if(dist(p,exit)<96){if(game.phase===3){game.phase=4;game.complete=true;save(true);speak([['ÍON','Próxima ordem de patrulha detectada: Docas de Ferrugem.'],['MATTEO','A Rua 9 era só o começo. Vamos descobrir quantos outros bairros foram apagados.'],['NARRADOR','FIM DA DEMONSTRAÇÃO: LÚMEN. O Ato I continua nas Docas de Ferrugem.']]);}else toast('Acesso às Docas bloqueado. Recupere primeiro o registro da Rua 9.');return;}toast('Nenhum objeto próximo para interação');}
function pause(){if(!game||!game.playing||isSpeaking())return;game.paused=!game.paused;ui.pause.classList.toggle('hidden',!game.paused);}
function step(dt){worldSession?.tick(dt);if(worldSession?.busy||campaign?.locked)return;if(!game||!game.playing||game.paused||isSpeaking())return;let g=game,p=g.player;g.time+=dt;g.flash=Math.max(0,g.flash-dt);if(g.complete&&!DEFINITIVE)return;worldSession?.animate(dt);
let dx=0,dy=0;if(pressed.has('KeyA')||pressed.has('ArrowLeft'))dx--;if(pressed.has('KeyD')||pressed.has('ArrowRight'))dx++;if(pressed.has('KeyW')||pressed.has('ArrowUp'))dy--;if(pressed.has('KeyS')||pressed.has('ArrowDown'))dy++;dx+=joy.x;dy+=joy.y;
let norm=Math.hypot(dx,dy);if(norm>0){dx/=norm;dy/=norm;p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');p.walkTimer+=dt*8;moveObj(p,dx,dy,dt,g.time<p.dodgeUntil?440:166);if(Math.random()<.025)particle(p.x,p.y+9,'#6e7186',1,20);}else p.walkTimer=0;
// Íon orbits Matteo's shoulder according to his facing, with the same eased hover follow.
const ionOffset={right:[38,-44],down:[44,38],left:[-38,44],up:[-44,-38]}[p.dir]||[38,-44];
let desired={x:p.x+ionOffset[0],y:p.y+ionOffset[1]+Math.sin(g.time*3)*5},z=1-Math.exp(-dt*5);if(!campaign||campaign.ionActive){const ion=g.ion,dx=(desired.x-ion.x)*z,dy=(desired.y-ion.y)*z;ion.x+=dx;ion.y+=dy;ion.speed=Math.hypot(dx,dy)/Math.max(dt,.0001);const moving=ion.moving?ion.speed>10:ion.speed>20;if(moving!==!!ion.moving){ion.moving=moving;ion.motionAt=g.time;ion.motionClip=`C_${moving?'ACCEL':'BRAKE'}_${ionDirections[ion.direction??4]}`;}if(ion.speed>18){const next=ionDirection(dx,dy);if(ion.direction===undefined){ion.direction=next;ion.turnAt=g.time;}else if(next!==ion.direction&&g.time-(ion.turnAt??0)>.37){const delta=(next-ion.direction+8)%8;ion.previousDirection=ion.direction;ion.direction=(ion.direction+(delta<=4?1:7))%8;ion.turnAt=g.time;}}}
if(g.crane){
  if(dist(p,map.craneSite)<146 && g.crane.start()){
    g.checkpoint={x:1616,y:464};campaign?.craneStarted();toast('GUINDASTE-9 · Evite as marcas vermelhas. PEM no braço baixo.');
  }
  if(dist(p,map.craneSite)>400 && !['inactive','defeated'].includes(g.crane.view().state))g.crane.reset();
  g.crane.step(dt,p);
  const origin=craneTarget();
  if(g.crane.view().state==='attack'&&g.crane.view().elapsed<=.12&&p.invuln<g.time&&g.crane.danger(p,origin)&&!isLineBlocked(origin.x,origin.y,p.x,p.y)&&g.crane.hitPlayer()){
    p.hp-=g.crane.config.damage;p.invuln=g.time+.85;shake=.15;effect(p.x,p.y,'hit',32);
  }
  for(const event of g.crane.drain()){
    if(event.type==='victory')campaign?.craneVictory();
    if(event.type==='phase')toast('FASE 2 · Impacto ampliado e preparação mais rápida');
  }
}
// The 010 evaluation remains explorable after the demonstration; its campaign stays complete.
if(combatFinished())return;
for(let e of g.enemies){if(e.dead||e.narrative)continue;let distance=dist(e,p),vx=0,vy=0;if(e.stun>g.time){}else if(distance<250){let angle=Math.atan2(p.y-e.y,p.x-e.x);if(distance>(e.type==='drone'?120:45)){vx=Math.cos(angle);vy=Math.sin(angle)}if(g.time>e.attackAt&&(e.type==='drone'?distance<210:distance<54)){e.attackAt=g.time+(e.type==='drone'?2.4:1.1);e.actionUntil=g.time+.2;if(e.type==='drone'){let len=Math.max(1,distance);g.bullets.push({x:e.x,y:e.y,vx:(p.x-e.x)/len*195,vy:(p.y-e.y)/len*195,t:2.1});particle(e.x,e.y,'#fc568e',4,40);}else if(p.invuln<g.time){p.hp--;p.invuln=g.time+.85;shake=.14;particle(p.x,p.y,'#f96d93',10,75);beep(95,.13)}}}else{let a=g.time*.9+e.phase;vx=Math.cos(a)*.55;vy=Math.sin(a)*.55;}let oldX=e.x,oldY=e.y;if(e.stun<g.time)moveObj(e,vx,vy,dt,e.type==='dog'?80:52,10,9);if(e.type==='drone')e.pose=dronePose(e.x-oldX,e.y-oldY);if(Math.abs(vx)>.05)e.facing=vx<0?-1:1;e.moving=Math.hypot(vx,vy)>.05;e.frame=(e.frame+dt*5)%4;}
// Keep pursuing drones from occupying the same position and looking doubled.
const drones=g.enemies.filter(e=>e.type==='drone'&&!e.dead);
for(let i=0;i<drones.length;i++)for(let j=i+1;j<drones.length;j++){let a=drones[i],b=drones[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=58)continue;if(d<.001){dx=1;dy=0;d=1;}let push=(58-d)/2,nx=dx/d,ny=dy/d;if(!collides(a.x-nx*push,a.y-ny*push)) {a.x-=nx*push;a.y-=ny*push;}if(!collides(b.x+nx*push,b.y+ny*push)) {b.x+=nx*push;b.y+=ny*push;}}
for(let b of g.bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;if(collides(b.x,b.y,4,4))b.t=0;if(b.t>0&&dist(b,p)<19&&p.invuln<g.time){p.hp--;p.invuln=g.time+1;shake=.15;particle(p.x,p.y,'#fd638d',12,90);beep(80,.15);b.t=0;}}
g.bullets=g.bullets.filter(b=>b.t>0);
for(let fx of g.fx){fx.t-=dt;if(fx.kind==='spark'){fx.x+=fx.vx*dt;fx.y+=fx.vy*dt;fx.vx*=.95;fx.vy*=.95;}}g.fx=g.fx.filter(x=>x.t>0);
if(p.hp<=0){if(g.crane&&g.crane.view().state!=='defeated')g.crane.reset();g.bullets=[];p.empAt=-10;p.laserAt=-10;g.ion.x=g.checkpoint.x+24;g.ion.y=g.checkpoint.y-40;p.hp=p.maxhp;p.x=g.checkpoint.x;p.y=g.checkpoint.y;p.invuln=g.time+2;toast(map.portRegion?'Sinal perdido. Retornando ao checkpoint das Docas.':map.interior?'Sinal perdido. Retornando à entrada da residência.':'Sinal perdido. Retornando à oficina da Rua 9.');save(true);}
}
function drawImage(name,x,y,w,h){let im=assets[name];if(!im)return false;ctx.drawImage(im,Math.round(x-w/2),Math.round(y-h),w,h);return true;}
function px(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function propLamp(x,y){px(x-2,y-27,4,29,'#171d2d');px(x-5,y-29,10,6,'#f7b55d');px(x-7,y-35,14,6,'#ffe3a0');ctx.globalAlpha=.15;ctx.fillStyle='#f2bc65';ctx.beginPath();ctx.ellipse(x,y,40,18,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
function propTree(x,y){px(x-8,y-9,16,24,'#4c344c');for(const [dx,dy,r,c] of [[-9,-24,17,'#632e72'],[8,-29,18,'#c1539c'],[-10,-38,14,'#de69a6'],[11,-43,14,'#f176bc']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+dx,y+dy,r,0,Math.PI*2);ctx.fill();}px(x-24,y+4,48,8,'#60727a');}
function propBox(x,y){px(x-14,y-18,28,24,'#9e4c45');px(x-12,y-17,24,5,'#da7052');px(x-10,y-12,3,14,'#693956');px(x+7,y-12,3,14,'#693956');}
function propConsole(x,y){px(x-15,y-26,30,33,'#11182b');px(x-12,y-23,24,18,'#32a7b8');px(x-9,y-20,18,10,'#0a3048');px(x-6,y-18,13,3,'#8feff6');px(x-4,y+1,8,4,'#e1a35d');px(x-18,y+6,36,3,'#8591b2');}
// Normalize historical local IDs and experimental catalog indices at startup.
function prepareGraphics(world,images){
  const m=world.map, experimental=world.experimental===true;
  const descriptors=experimental?world.tilesets:world.imageTilesets;
  if(!m||!Array.isArray(m.graphicLayers)||!Array.isArray(descriptors)||!images||typeof images.get!=='function')
    throw Error('Contrato gráfico incompleto.');
  const byId=new Map();
  for(const d of descriptors){
    if(!BlackoutMaps.isValidatedImageDescriptor(d))throw Error('Descritor gráfico não autenticado.');
    if(d.type==='logical')continue;
    if(d.type!=='graphic'||byId.has(d.id))throw Error('Identidade gráfica inválida.');
    byId.set(d.id,{descriptor:d,image:images.get(d.id)});
  }
  const historical=byId.get('lumen');
  if(!historical)throw Error('Atlas histórico ausente.');
  const refs=experimental?world.tileCatalog:Array.from({length:historical.descriptor.tilecount},(_,localId)=>({tilesetId:'lumen',localId}));
  if(!Array.isArray(refs)||!refs.length)throw Error('Tabela gráfica ausente.');
  const catalog=refs.map(ref=>{
    const item=byId.get(ref?.tilesetId), id=ref?.localId;
    if(!item||!Number.isSafeInteger(id)||id<0||id>=item.descriptor.tilecount)throw Error('Referência gráfica inválida.');
    const d=item.descriptor,sx=(id%d.columns)*d.tilewidth,sy=Math.floor(id/d.columns)*d.tileheight;
    if(sx+d.tilewidth>d.imagewidth||sy+d.tileheight>d.imageheight)throw Error('Região gráfica fora do atlas.');
    return {id:d.id,localId:id,image:item.image,sx,sy,tw:d.tilewidth,th:d.tileheight};
  });
  const terrain=m.graphicLayers.find(l=>l.name==='terrain');
  if(!terrain||m.graphicLayers.filter(l=>l.name==='terrain').length!==1)throw Error('Terrain gráfico inválido.');
  for(const layer of m.graphicLayers){
    if(layer.width!==m.width||layer.height!==m.height||!Array.isArray(layer.tiles)||layer.tiles.length!==m.height)
      throw Error('Matriz gráfica incompatível.');
    for(const row of layer.tiles){
      if(!Array.isArray(row)||row.length!==m.width)throw Error('Matriz gráfica incompatível.');
      for(const index of row)if(index!==null&&(!Number.isSafeInteger(index)||index<0||index>=catalog.length))
        throw Error('Referência central inexistente.');
    }
  }
  const gateFloor=catalog.find(t=>t.id==='lumen'&&t.localId===0);
  if(!gateFloor)throw Error('Tile histórico do portão ausente.');
  return {catalog,terrain,gateFloor};
}
// Artistic semantics are keyed by identity and local index, never by GID.
const ART_SEMANTICS=Object.freeze({
  lumen_terrain_01:Object.freeze(['asfalto','asfalto','asfalto','asfalto','calcada','calcada','transicao_urbana','transicao_urbana','transicao_urbana','transicao_urbana','metal','grade','detalhe','detalhe','detalhe','detalhe']),
  lumen_terrain_02:Object.freeze(['transicao_urbana','transicao_urbana','transicao_urbana','transicao_urbana','transicao_urbana','transicao_urbana','transicao_urbana','transicao_urbana','transicao_industrial','transicao_industrial','transicao_industrial','transicao_industrial','rampa','rampa','rampa','rampa']),
  lumen_terrain_02_completion:Object.freeze(['transicao_industrial','transicao_industrial','transicao_industrial','transicao_industrial','transicao_urbana','transicao_urbana','detalhe','detalhe'])
});
const ART_MAP_COLORS=Object.freeze({
  asfalto:['#30364e','#343b52'],calcada:['#6c596f','#75627a'],
  transicao_urbana:['#817486','#8a7d8c'],metal:['#4a435c','#514a65'],
  grade:['#383546','#413d51'],transicao_industrial:['#5f596d','#686174'],
  rampa:['#9c8b89','#aa9995'],detalhe:['#252d47','#2f3a54']
});
function mapColor(index,expanded){
  const tile=index===null?null:graphics.catalog[index];
  if(tile?.id==='docks_terrain_01a'){const colors=[['#77747a','#88858b'],['#625f67','#77747c'],['#6b6670','#807b85'],['#554a4a','#685c5b'],['#494e5b','#5b606d'],['#454953','#575b65'],['#626873','#747b86'],['#515760','#666c75'],['#73716d','#898780'],['#66666c','#7b7b81'],['#554f4e','#6c6260'],['#5d5a58','#716d6b'],['#928047','#a79659'],['#8a594a','#a36a58'],['#5b6267','#727a80'],['#5b5557','#71696c']];return colors[tile.localId]?.[expanded?1:0]||'#62666c';}
  if(tile?.id==='docks_water_edges_01b')return tile.localId<=3?(expanded?'#14526d':'#0b3a54'):(expanded?'#526978':'#425662');
  if(tile?.id==='lumen_interior_floors_13a')return ['#87726a','#776c7b','#90868c','#6c7b85'][tile.localId%4];
  const id=tile&&tile.id==='lumen'?tile.localId:-1;
  const category=tile&&Object.hasOwn(ART_SEMANTICS,tile.id)?ART_SEMANTICS[tile.id][tile.localId]:null;
  if(category)return ART_MAP_COLORS[category][expanded?1:0];
  if(tile&&['lumen_facades_03','lumen_roofs_05'].includes(tile.id))return expanded?'#514b60':'#443e55';
  return expanded?(id===2?'#4b5065':id===3?'#12637c':id===4?'#9d4183':id===6?'#31634d':'#2f3a54'):
    (id===2?'#515172':id===3?'#27748a':id===4?'#b15396':'#252d47');
}
function drawGraphicLayer(layer,x0,x1,y0,y1){
  if(!layer.visible || layer.opacity===0)return;
  ctx.save();
  try{
    ctx.globalAlpha*=layer.opacity;
    for(let y=y0;y<Math.min(y1,layer.height);y++)for(let x=x0;x<Math.min(x1,layer.width);x++){
      const id=layer.tiles[y][x];
      if(id===null || (layer.name==='structures' && map.facadeCells?.has(y*map.width+x)) || (layer.name==='details' && map.buildingCells?.has(y*map.width+x)))continue;
      let tile=graphics.catalog[id];
      if(map.exploration&&tile.id==='lumen_openings_04'&&[4,5].includes(tile.localId))tile=graphics.catalog[map.urbanRefs.get(tile.id+':'+(game.cityPowered?5:4))];
      if(layer.name==='terrain'&&game.gateOpen&&x===Math.floor(map.props.gate[0]+.5)&&y===Math.floor(map.props.gate[1]+.5)&&tile.id==='lumen')tile=graphics.gateFloor;
      // Fixed barrier segments use the industrial fence. Keep the gate cell dynamic.
      if(map.drawDevice && layer.name==='terrain' && tile.id==='lumen' && tile.localId===4 &&
          !(x===Math.floor(map.props.gate[0]+.5)&&y===Math.floor(map.props.gate[1]+.5))){
        const bed=graphics.catalog[map.urbanRefs.get('lumen_terrain_01:10')];
        ctx.drawImage(bed.image,bed.sx,bed.sy,T,T,x*T,y*T,T,T);
        tile=graphics.catalog[map.urbanRefs.get('lumen_industrial_fences_09b:1')];
      }
      const water=map.animations?.doc_water_01;if(water&&tile.id==='docks_water_edges_01b'&&tile.localId===0&&!map.lighting?.settings.reducedMotion){const frame=Math.floor(game.time*1000/water.frameMs)%water.frames;ctx.drawImage(water.image,frame*32,0,32,32,x*T,y*T,T,T);continue;}
      ctx.drawImage(tile.image,tile.sx,tile.sy,tile.tw,tile.th,x*T,y*T,T,T);
    }
  }finally{ctx.restore();}
}
// Reused queue entries avoid per-frame allocations. World-space anchors do not depend on camera or animation.
const depthEntries=[],depthPool=[];
function addDepth(type,x,y,anchor,rank,ref,camx,camy){
  if(type==='crane'){
    if(x+174<camx||x-82>camx+W||y+36<camy||y-220>camy+H)return;
  }else if(ref&&['facade','building','urban'].includes(type)){if(x+ref.width/2<camx||x-ref.width/2>camx+W||y<camy||y-ref.height>camy+H)return;}
  else if(x<camx-128||x>camx+W+128||y<camy-128||y>camy+H+128)return;
  const i=depthEntries.length,item=depthPool[i]||(depthPool[i]={});
  item.type=type;item.x=x;item.y=y;item.anchor=anchor;item.rank=rank;item.order=i;item.ref=ref;
  depthEntries.push(item);
}
function compareDepth(a,b){return a.anchor-b.anchor||a.rank-b.rank||a.order-b.order;}
function drawInterior(e){
  if(e.type==='toggle')e.state=e.on?'on':'off';
  let resource=e.resource;
  if(e.type==='door'){
    const age=e.changedAt===undefined?1:game.time-e.changedAt;
    resource=age<.12?e.doorStates.parcialmente_aberta:e.open?e.doorStates.aberta:e.doorStates.fechada;
  }
  if(e.type==='toggle'&&!e.on&&e.resource.startsWith('LUM-T13-'))resource='LUM-T13-G-11';
  const r=map.resourceMap[resource];let tile=graphics.catalog.find(t=>t.id===r.atlas.split('/').pop().slice(0,-4)&&t.localId===r.local_index);
  if(map.exploration&&tile.id==='lumen_urban_tall_07c'&&tile.localId===0&&!game.cityPowered)tile=graphics.catalog[map.urbanRefs.get(tile.id+':1')];
  const p=game.player,obscured=r.depth_category!=='ground'&&p.y+22<e.y&&p.y+22>e.oy&&Math.abs(p.x-e.x)<e.width/2;
  ctx.save();if(obscured)ctx.globalAlpha*=.48;
  map.lighting?.setOwner(e);
  const unpowered=e.offImage&&e.resource!=='LUM-T14-F-14'&&(game.cityPowered===false||(e.type==='toggle'&&!e.on));
  if(unpowered)ctx.drawImage(e.offImage,0,0,tile.tw,tile.th,e.ox,e.oy,tile.tw,tile.th);
  else ctx.drawImage(tile.image,tile.sx,tile.sy,tile.tw,tile.th,e.ox,e.oy,tile.tw,tile.th);
  for(const child of map.entities.filter(a=>a.parent===e.id&&!a.collected))drawInterior(child);
  ctx.restore();
}
function drawWorld(){const camera=arguments[0]||null,hideActors=arguments[1]===true;let p=game.player,camx=map.width*T<W?(map.width*T-W)/2:clamp(p.x-W/2,0,map.width*T-W),camy=map.height*T<H?(map.height*T-H)/2:clamp(p.y-H/2,0,map.height*T-H);const cinematic=camera||campaign?.camera();
if(cinematic){camx=cinematic.x;camy=cinematic.y;}
else if(map.craneSite){
  const site=map.craneSite;
  // Keep the top of the 256 px sprite below the HUD as Matteo circles the pedestal.
  const weight=clamp((250-dist(p,site))/104,0,1);
  camy-=weight*Math.max(0,camy-Math.max(0,site.y-220-84));
}
if(shake>0){camx+=Math.sin(game.time*80)*3;camy+=Math.cos(game.time*70)*2;shake=Math.max(0,shake-.01);}game.camx=camx;game.camy=camy;map.lighting?.begin(ctx,game);ctx.save();ctx.translate(-Math.round(camx),-Math.round(camy));
let viewX=Math.round(camx),viewY=Math.round(camy);
let x0=Math.max(0,Math.floor(viewX/T)),x1=Math.min(map.width,Math.ceil((viewX+W)/T)),y0=Math.max(0,Math.floor(viewY/T)),y1=Math.min(map.height,Math.ceil((viewY+H)/T));
for(const layer of map.graphicLayers)if(layer.name==='terrain'||layer.name==='details'||layer.name==='structures')drawGraphicLayer(layer,x0,x1,y0,y1);
map.lighting?.ground();if(map.workshopDroid?.dockVisible)for(const cell of map.workshopDroid.dockCells){const x=cell.x*T,y=cell.y*T;px(x,y,T,T,'#242d3c');px(x+2,y+2,T-4,T-4,'#465064');px(x+4,y+5,T-8,3,'#67738a');px(x+4,y+T-7,T-8,3,'#181e2a');}
// Large building signage / rooftop textures.
if(!map.interior&&!map.portRegion){ctx.font='bold 18px monospace';ctx.fillStyle='#63d7e9';ctx.fillText('OFICINA 9',6*T,3*T+24);ctx.fillStyle='#d75ca5';ctx.fillText('REGENTE // ZONA LÚMEN',24*T,3*T+22);ctx.fillStyle='#70b9da';ctx.fillText('ACESSO CONTROLADO',45*T,3*T+22);}
// Sort grounded entities at their fixed ground contact point; fixed Tiled layers stay outside the queue.
const npc=xy(...map.props.npc),bar=xy(...map.props.gate),sw=xy(...map.props.switch),ar=xy(...map.props.archive),ex=xy(...map.props.exit),cell=xy(...map.props.cell),pl=game.player;
depthEntries.length=0;
function add(type,x,y,anchor,rank,ref){const extra=(type==='player'?map.entities?.find(e=>e.type==='spawn')?.depthOffset:undefined)??ref?.depthOffset??map.depthOffsets?.[type+'|'+x.toFixed(5)+'|'+y.toFixed(5)]??0;addDepth(type,x,y,anchor+extra,rank,ref,viewX,viewY);}
for(const [x,y] of map.props.trees){const xx=(x+.5)*T,yy=(y+.65)*T;add('tree',xx,yy,yy+12,0,null);}
for(const [x,y] of map.props.crates){const xx=(x+.5)*T,yy=(y+.5)*T;add('crate',xx,yy,yy+6,0,null);}
for(const [x,y] of map.props.lamps){const xx=(x+.5)*T,yy=(y+.65)*T;add('lamp',xx,yy,yy+2,0,null);}
for(const [i,[x,y]] of map.props.panels.entries()){
  const xx=(x+.5)*T,yy=(y+.7)*T;
  add('panel',xx,yy,yy+9,0,map.panelIds?.[i]);
}
if(!map.interior){if(map.drawDevice)add('checkpoint',game.checkpoint.x,game.checkpoint.y,game.checkpoint.y+10,0,null);
add('npc',npc.x,npc.y,npc.y-3,1,null);
if(!game.gateOpen)add('gate',bar.x,bar.y,bar.y+22,0,null);
add('switch',sw.x,sw.y,sw.y+16,0,null);
if(!game.archive)add('archive',ar.x,ar.y,ar.y+8,0,null);
add('exit',ex.x,ex.y,ex.y+17,0,null);
if(!game.upgrades)add('cell',cell.x,cell.y,cell.y+6,0,null);}
for(const original of map.entities||[]){const e=campaign?campaign.boatPose(original):original;if(e?.tile&&!e.parent&&!e.collected)add('interior',e.x,e.y,e.y,0,e);}
for(const e of (map.entities||[]))if(['facade','building','urban'].includes(e.type))add(e.type,e.x,e.y,e.y-(e.type==='urban'?e.groundOffset:0),0,e);
for(const n of map.humans||[])if(worldSession?.npcs?.enabled&&n.enabled&&!n.legacy)add('human',n.x,n.y,n.y,1,n);
for(const e of game.enemies)if(!e.dead)add('enemy',e.x,e.y,e.y+18,2,e);
add('player',pl.x,pl.y,pl.y+22,3,pl);
if(game.crane){const site=map.craneSite;add('crane',site.x,site.y,site.y,1,site);}
depthEntries.sort(compareDepth);
function deviceTile(id,local,x,y,ay=28){const index=map.urbanRefs?.get(id+':'+local),tile=index===undefined?null:graphics.catalog[index];if(!tile)return false;ctx.drawImage(tile.image,tile.sx,tile.sy,tile.tw,tile.th,Math.round(x-16),Math.round(y-ay),tile.tw,tile.th);return true;}
for(const item of depthEntries){
  map.lighting?.setOwner(item.ref);
  const x=item.x,y=item.y;
  switch(item.type){
    case 'crane':item.ref.art.drawEncounter(ctx,game.crane,game.time,x,y,map.lighting);break;
    case 'interior':drawInterior(item.ref);break;
    case 'building':{const e=item.ref,left=(e.x-e.width/2)/T,top=(e.y-e.height)/T;for(const name of ['structures','details']){const layer=map.graphicLayers.find(l=>l.name===name);ctx.save();ctx.globalAlpha*=layer.opacity;for(let dy=0;dy<e.height/T;dy++)for(let dx=0;dx<e.width/T;dx++){const index=layer.tiles[top+dy][left+dx];if(index===null)continue;let tile=graphics.catalog[index];if(e.state==='on'&&tile.id==='lumen_openings_04'){const pair={4:5,9:11,14:3}[tile.localId];if(pair!==undefined&&!(e.preset==='LUM-BLD-02'&&dx===0&&dy===3))tile=graphics.catalog[map.urbanRefs.get(tile.id+':'+pair)];}ctx.drawImage(tile.image,tile.sx,tile.sy,tile.tw,tile.th,(left+dx)*T,(top+dy)*T,T,T);}ctx.restore();}const details=map.graphicLayers.find(l=>l.name==='details');const fix=(px,py,expectedId,expectedLocal,sourceId,sourceLocal,sx,sy)=>{const index=details.tiles[top+Math.floor(py/T)][left+Math.floor(px/T)];const original=graphics.catalog[index];if(!original||original.id!==expectedId||original.localId!==expectedLocal)return;const source=graphics.catalog[map.urbanRefs.get(sourceId+':'+sourceLocal)];ctx.save();ctx.globalAlpha*=details.opacity;ctx.drawImage(source.image,source.sx+sx,source.sy+sy,1,1,left*T+px,top*T+py,1,1);ctx.restore();};if(e.state==='off'){const patch={'LUM-BLD-01':[36,'lumen_building_extras_06',0],'LUM-BLD-05':[45,'lumen_roofs_05',15],'LUM-BLD-06':[77,'lumen_roofs_05',15]}[e.preset];if(patch)fix(111,patch[0],patch[1],patch[2],'lumen_facades_03',0,0,4);}if(e.state==='on'){const patches={'LUM-BLD-01':[[152,151,1]],'LUM-BLD-05':[[74,51,2],[84,51,2]]}[e.preset];if(patches)for(const [px,py,id] of patches)fix(px,py,'lumen_building_extras_06',id,'lumen_building_extras_06',4,22,11);}if(e.preset==='LUM-BLD-01'){ctx.fillStyle='#63d7e9';ctx.font='bold 12px monospace';ctx.fillText('OFICINA 9',left*T+20,top*T+e.height-40);}break;}
    case 'urban':{const e=item.ref;let id=e.localId;if(e.atlasId==='lumen_urban_equipment_07b'&&[2,3,4,5].includes(id))id=(id<4?2:4)+(e.state==='on'?0:1);if(e.atlasId==='lumen_urban_tall_07c'&&[0,1,4,5].includes(id))id=(id<2?0:4)+(e.state==='on'?0:1);const tile=graphics.catalog[map.urbanRefs.get(e.atlasId+':'+id)];ctx.drawImage(tile.image,tile.sx,tile.sy,tile.tw,tile.th,e.x-e.width/2,e.y-e.height,e.width,e.height);break;}
    case 'facade':{const e=item.ref,layer=map.graphicLayers.find(l=>l.name==='structures'),left=(e.x-e.width/2)/T,row=(e.y-e.height)/T;ctx.save();ctx.globalAlpha*=layer.opacity;for(let n=0;n<e.width/T;n++){const tile=graphics.catalog[layer.tiles[row][left+n]];ctx.drawImage(tile.image,tile.sx,tile.sy,tile.tw,tile.th,(left+n)*T,row*T,T,T);}ctx.restore();break;}
    case 'tree':{
      // Historical tree entities retain their position and depth anchor; only
      // the experimental entry replaces their procedural artwork.
      const variant=((Math.floor(x/T)*3+Math.floor(y/T)*5)%8+8)%8;
      const blocked=map.collision?.[Math.floor((y+12)/T)]?.[Math.floor(x/T)]===true;
      const atlas=blocked?'lumen_urban_trees_10c':'lumen_ground_vegetation_10a';
      const index=ARTISTIC?map.urbanRefs?.get(atlas+':'+variant):undefined;
      const tile=index===undefined?null:graphics.catalog[index];
      if(tile){if(blocked)ctx.drawImage(tile.image,tile.sx,tile.sy,tile.tw,tile.th,x-32,y+12-90,64,96);
        else ctx.drawImage(tile.image,tile.sx,tile.sy,tile.tw,tile.th,x-16,y-16,32,32);}
      else propTree(x,y);
      break;}
    case 'crate':if(!deviceTile('lumen_urban_props_07a',x<34*T?8:9,x,y+6))propBox(x,y);break;
    case 'lamp':if(!deviceTile('lumen_urban_tall_07c',0,x,y+2,61))propLamp(x,y);break;
    case 'checkpoint':
      map.drawDevice('checkpoint',x,y+10,game.time);
      break;
    case 'panel':{
      if(!map.drawDevice){propConsole(x,y);break;}
      if(item.ref==='panel_1'){
        const mode=game.gateOpen?'success':programmingUI?.active&&programmingUI.view().mode==='computer'||game.gateStun>game.time?'processing':'ready';
        map.drawDevice(mode,x,y+9,game.time-game.player.empAt);
      }else deviceTile('lumen_interactive_terminals_11a',({panel_0:2,panel_2:1,panel_3:7})[item.ref]??0,x,y+9);
      break;}
    case 'human':map.lighting?.setOwner(item.ref);worldSession?.npcs?.draw(item.ref,ctx,game.time);break;
    case 'npc':{px(npc.x-14,npc.y-38,28,30,'#673d6c');px(npc.x-11,npc.y-37,22,10,'#df9c79');px(npc.x-15,npc.y-42,30,9,'#2b1c3d');px(npc.x-6,npc.y-22,12,19,'#8e64b8');ctx.fillStyle='#fff';ctx.font='10px monospace';ctx.fillText('MAIA',npc.x-13,npc.y-52);
break;}
    case 'gate':{if(!game.gateOpen){ctx.globalAlpha=.45+.25*Math.sin(game.time*8);px(bar.x-13,bar.y-22,26,44,game.gateStun>game.time?'#81ecff':'#e54cbb');ctx.globalAlpha=1;px(bar.x-14,bar.y-23,28,6,'#3a183b');}
break;}
    case 'switch':{const state=game.gateOpen?'activated':game.gateStun>game.time?'available':'powered';const im=typeof ARTISTIC!=='undefined'&&ARTISTIC?assets[switchImages[state]]:null;if(im&&im.naturalWidth===32&&im.naturalHeight===32)ctx.drawImage(im,sw.x-16,sw.y+16-28,32,32);else if(!deviceTile('lumen_interactive_terminals_11a',4,sw.x,sw.y+16))propConsole(sw.x,sw.y+7);if(game.gateStun>game.time&&!game.gateOpen){ctx.strokeStyle='#7aeefc';ctx.lineWidth=3;ctx.strokeRect(sw.x-17,sw.y-(typeof ARTISTIC!=='undefined'&&ARTISTIC?15:28),34,38);}
break;}
    case 'archive':{if(!game.archive&&!deviceTile('lumen_collectibles_11c',2,ar.x,ar.y+8,23)){px(ar.x-14,ar.y-12,28,20,'#173750');px(ar.x-11,ar.y-10,22,14,'#88dbec');px(ar.x-5,ar.y-7,15,3,'#223f53');}
break;}
    case 'exit':{
      if(map.drawDevice){
        map.drawDevice(game.phase>=3?'active':'locked',x,y+17);
        ctx.fillStyle='#c8eef2';ctx.font='bold 14px monospace';ctx.fillText('DOCAS',x-22,y-78);
        break;
      }
      px(ex.x-26,ex.y-35,52,52,game.phase>=3?'#1b6c7c':'#64324e');px(ex.x-21,ex.y-31,42,44,'#12263a');px(ex.x-17,ex.y-30,34,5,game.phase>=3?'#69e8f4':'#e26cb5');ctx.fillStyle='#c8eef2';ctx.font='bold 14px monospace';ctx.fillText('DOCAS',ex.x-24,ex.y-44);
break;}
    case 'cell':{const indicator=!game.upgrades&&ARTISTIC&&assets[collectibleIndicator];if(indicator&&indicator.naturalWidth===128&&indicator.naturalHeight===32){const frame=Math.floor(game.time*1000/140)%4;ctx.drawImage(indicator,frame*32,0,32,32,cell.x-16,cell.y+6-27,32,32);}else if(!game.upgrades&&!deviceTile('lumen_collectibles_11c',14,cell.x,cell.y+6,27)){px(cell.x-10,cell.y-17,20,23,'#2a5478');px(cell.x-7,cell.y-15,14,17,'#76e6fb');ctx.fillStyle='#fff2aa';ctx.font='bold 14px monospace';ctx.fillText('⚡',cell.x-7,cell.y-1);}
break;}
    case 'enemy':{let e=item.ref;if(e.stun>game.time){ctx.fillStyle='#67ebf5';ctx.beginPath();ctx.arc(e.x,e.y-15,28,0,Math.PI*2);ctx.strokeStyle='#42d8ec';ctx.lineWidth=2;ctx.stroke();}ctx.globalAlpha=e.hitUntil>game.time?.75:1;let pose=e.type==='drone'?(e.pose??0):e.hitUntil>game.time?4:e.type==='dog'&&e.actionUntil>game.time?3:e.moving?[1,2,1,0][Math.floor(e.frame)%4]:0;let name=`assets/sprites/${e.type}_${pose}.png`;ctx.save();if(e.type!=='drone'&&e.facing<0){ctx.translate(e.x,0);ctx.scale(-1,1);drawImage(name,0,e.y+18,80,90);}else drawImage(name,e.x,e.y+18+(e.type==='drone'?Math.sin(game.time*3+e.phase)*2:0),80,90);ctx.restore();ctx.globalAlpha=1;if(e.hp<e.maxhp){px(e.x-15,e.y-35,30,4,'#1e1630');px(e.x-14,e.y-34,28*e.hp/e.maxhp,2,'#fa5b82');}break;}
    case 'player':{if(hideActors)break;const anim=(game.time-pl.empAt<.45?'pem':game.time-pl.dodgeAt<.25?'dodge':game.time-pl.attackAt<.28?'attack':pl.walkTimer>0?'walk':'idle'),duration={pem:.45,dodge:.25,attack:.28},fi=anim==='idle'?undefined:anim==='walk'?Math.floor(pl.walkTimer)%4:Math.min(3,Math.floor(Math.max(0,game.time-({pem:pl.empAt,dodge:pl.dodgeAt,attack:pl.attackAt}[anim]))/duration[anim]*4));
let n=spriteKey('mateus',pl.dir,anim,fi);ctx.globalAlpha=game.time<pl.invuln&&Math.floor(game.time*13)%2===0?.55:1;drawImage(n,pl.x,pl.y+22,anim==='attack'?96:64,80);ctx.globalAlpha=1;
break;}
  }
}
for(let b of game.bullets){ctx.fillStyle='#ff6a93';ctx.beginPath();ctx.arc(b.x,b.y,5,0,Math.PI*2);ctx.fill();}
const ion=game.ion;let a=ion.laserUntil>game.time?'laser':game.time<ion.scanUntil?'scan':'hover';let bird=`assets/sprites/ion_${a}_${Math.floor(game.time*(a==='hover'?10:17))%8}.png`;
const firing=ion.laserUntil>game.time, recovering=ion.laserUntil>0&&game.time<ion.laserUntil+.245;
const ready=!firing&&!recovering&&game.time-pl.laserAt>=1.5&&(!campaign||campaign.allows('laser'))&&!combatFinished();
const aim=ready?game.enemies.filter(e=>!e.dead&&dist(pl,e)<275&&!isLineBlocked(ion.x,ion.y,e.x,e.y)).sort((x,y)=>dist(pl,x)-dist(pl,y))[0]:null;
if(aim?.id!==ion.preparingTarget){ion.preparingTarget=aim?.id;ion.prepareAt=game.time;}
const preparing=!!aim&&game.time-ion.prepareAt<.46;
const pose=firing||recovering||preparing?'laser':ion.speed>12?'flight':'hover',target=firing||recovering?ion.laserTo:aim,direction=target?ionDirection(target.x-ion.x,target.y-ion.y):(ion.direction??4),atlas=assets[ionAtlas(pose)];
const frame=pose==='laser'?(preparing?ionFrame((game.time-ion.prepareAt)*1000,[110,100,120,130]):firing?(game.time>ion.laserUntil-.12?5:4):(game.time<ion.laserUntil+.115?6:7)):ionFrame(game.time*1000,pose==='flight'?[85,75,75,80,85,80,75,85]:[100,95,90,100,105,105,100,105]);
let clipName=ion.motionClip,clipAge=(game.time-(ion.motionAt??-10))*1000;if(ion.previousDirection!==undefined&&game.time-ion.turnAt<.37){clipName=`TURN_${ionDirections[ion.previousDirection]}_${ionDirections[ion.direction]}`;clipAge=(game.time-ion.turnAt)*1000;}const clip=pose!=='laser'?ionClips[clipName]:null,clipTotal=clip?.durations.reduce((x,y)=>x+y,0)||0;let source=atlas,sx=frame*96,sy=direction*80,maskPath=`assets/sprites/ion-a01/ion_${pose}_8dir_union.png`;if(clip&&clipAge>=0&&clipAge<clipTotal){const i=ionFrame(clipAge,clip.durations),[id,cx,cy]=clip.frames[i];source=assets[`assets/sprites/ion-a01/${id}.png`]||atlas;sx=cx;sy=cy;maskPath=`assets/sprites/ion-a01/${id}_union.png`;}
if(!hideActors&&(!campaign||campaign.ionActive)){if(source){const x=Math.round(ion.x-48),y=Math.round(ion.y-58);ctx.drawImage(source,sx,sy,96,80,x,y,96,80);map.lighting?.spriteEmission?.(assets[maskPath],sx,sy,96,80,x,y,96,80);}else drawImage(bird,ion.x,ion.y+11,a==='laser'?72:65,58);}
if(ion.laserUntil>game.time){let k=(ion.laserUntil-game.time)/.2;ctx.strokeStyle='#47e8ff';ctx.lineWidth=2+4*k;ctx.beginPath();const anchor=ionLaserAnchors[direction];ctx.moveTo(ion.x-48+anchor[0],ion.y-58+anchor[1]);ctx.lineTo(ion.laserTo.x,ion.laserTo.y-8);ctx.stroke();}
for(let fx of game.fx){ctx.globalAlpha=Math.max(0,fx.t/fx.max);if(fx.kind==='ring'){ctx.strokeStyle=fx.type==='emp'?'#73f4fd':fx.type==='stun'?'#b1faff':'#f7c770';ctx.lineWidth=fx.type==='emp'?4:3;ctx.beginPath();ctx.arc(fx.x,fx.y,fx.radius*(1-fx.t/fx.max)+8,0,Math.PI*2);ctx.stroke();}else px(fx.x,fx.y,3,3,fx.color);ctx.globalAlpha=1;}
// Interaction marker and guidance.
for(let [pos,condition] of [[npc,true],[ar,game.phase>=2],[ex,game.phase>=3],[cell,!game.upgrades]])if(condition&&dist(pl,pos)<80){px(pos.x-10,pos.y-67,20,19,'#12243e');ctx.font='bold 13px monospace';ctx.fillStyle='#79e6f7';ctx.fillText('E',pos.x-4,pos.y-52);}
for(const layer of map.graphicLayers)if(layer.name==='foreground')drawGraphicLayer(layer,x0,x1,y0,y1);
if(map.exploration&&map.environment==='outdoor'){
  ctx.font='bold 10px monospace';ctx.fillStyle='#e5d5ad';
  const names={oficina_fachada:'OFICINA MATTEO',mercado_fachada:'MERCADO',eletronicos_fachada:'ELETRÔNICOS',residencial_visitavel:'RESIDÊNCIAS',armazem:'DEPÓSITO',comercio_manutencao:'MANUTENÇÃO'};
  for(const e of map.entities)if(e.role==='architecture'&&names[e.id]&&e.x>=camx-100&&e.x<camx+W+100&&e.y>=camy&&e.y<camy+H+24)ctx.fillText(names[e.id],e.x-names[e.id].length*3,e.y-8);
  for(let floor=1;floor<=3;floor++)ctx.fillText(floor+'º',5*T+4,(16-floor*2)*T+26);
}
ctx.restore();map.lighting?.finish();if(!hideActors&&campaign){ctx.save();ctx.translate(-Math.round(camx),-Math.round(camy));campaign.worldDraw(ctx);ctx.restore();}}
function uiBar(x,y,w,h,frac,color){px(x,y,w,h,'#0d182b');px(x+2,y+2,(w-4)*clamp(frac,0,1),h-4,color);ctx.strokeStyle='#4f829e';ctx.lineWidth=2;ctx.strokeRect(x+.5,y+.5,w-1,h-1);}
function drawHUD(){px(0,0,W,72,ARTISTIC?'#0a1124':'#0a1124e9');px(0,69,W,3,'#6d5694');const p=game.player,g=game,t=g.time;ctx.fillStyle='#ffffff';ctx.font='bold 20px monospace';ctx.fillText('BLACK',17,26);ctx.fillStyle='#fb4f8a';ctx.fillText('OUT',77,26);ctx.fillStyle='#67daea';ctx.font='12px monospace';ctx.fillText(map.exploration?map.displayName.toUpperCase():map.interior?'RESIDÊNCIA / DEMONSTRAÇÃO':'LÚMEN / RUA 9',19,51);
ctx.fillStyle='#d3e7fd';ctx.font='bold 13px monospace';ctx.fillText('VIDA',209,18);uiBar(209,26,140,17,p.hp/p.maxhp,'#f05280');ctx.fillText('PEM',370,18);uiBar(370,26,113,17,(t-p.empAt)/(g.upgrades?3.25:4.5),'#57e1ed');ctx.fillText('ÍON',498,18);uiBar(498,26,113,17,(t-p.laserAt)/1.5,'#99baf3');ctx.fillStyle='#d3e7fd';ctx.fillText('MODO '+(p.mode?'FOCO':'AMPLO'),635,31);
ctx.fillStyle='#fed28e';ctx.font='bold 12px monospace';ctx.fillText('OBJETIVO',20,96);ctx.fillStyle='#f0f6ff';ctx.font='bold 14px monospace';let objective=objectives();ctx.fillText(objective.length>58?objective.slice(0,56)+'…':objective,20,119);
const mobileDevice=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<900);if(!mobileDevice){px(14,535,645,31,ARTISTIC?'#0d172b':'#0d172b80');ctx.font='11px monospace';ctx.fillStyle='#c2d6e3';ctx.fillText('WASD MOVER   J ATACAR   K PEM   L ÍON   E INTERAGIR   Q MODO   P SALVAR',24,554);}
if(worldSession?.hint()){ctx.fillStyle='#ffdb96';ctx.font='bold 12px monospace';ctx.fillText(worldSession.hint(),24,520);}
// Mini-map shows geometry and player marker.
const site=map.craneSite;
const craneUnderMap=site && site.x+174-g.camx>795 && site.x-82-g.camx<945
  && site.y+36-g.camy>78 && site.y-220-g.camy<197;
const mx=804,my=craneUnderMap?H-142:95,s=Math.min(139.52/map.width,95.92/map.height);px(mx-9,my-17,150,119,ARTISTIC?'#081423':'#081423d9');ctx.fillStyle='#a7d2ef';ctx.font='10px monospace';ctx.fillText(map.portRegion?'MAPA / DOCAS':'MAPA / LÚMEN',mx,my-4);for(let yy=0;yy<map.height;yy+=2)for(let xx=0;xx<map.width;xx+=2){let id=graphics.terrain.tiles[yy][xx];let c=map.interior&&map.collision[yy][xx]?'#202133':mapColor(id,false);px(mx+xx*s,my+yy*s*.84,s*1.9725,s*1.6514,c)}px(mx+(p.x/T)*s-3,my+(p.y/T)*s*.84-3,7,7,'#f1db63');
if(game.gateStun>t&&!game.gateOpen){ctx.fillStyle='#aef7ff';ctx.font='bold 13px monospace';ctx.fillText('BARREIRA INSTÁVEL',355,96);}}
function render(){ctx.fillStyle='#141a2d';ctx.fillRect(0,0,W,H);if(!game||!map||!tilesImage){ctx.fillStyle='#83eafa';ctx.font='20px monospace';ctx.fillText('CARREGANDO LÚMEN…',370,280);return;}drawWorld();drawHUD();campaign?.screenDraw(ctx);if(game.mapOpen){px(230,111,500,350,ARTISTIC?'#0a1529':'#0a1529ec');ctx.fillStyle='#84e8f1';ctx.font='bold 24px monospace';ctx.fillText(map.portRegion?map.displayName.toUpperCase():'MAPA DE LÚMEN',255,151);const z=Math.min(448/map.width,308/map.height),offx=255,offy=170;for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){let id=graphics.terrain.tiles[y][x];px(offx+x*z,offy+y*z,z,z,map.interior&&map.collision[y][x]?'#202133':mapColor(id,true));}px(offx+(game.player.x/T)*z-5,offy+(game.player.y/T)*z-5,10,10,'#ffe183');ctx.fillStyle='#fff';ctx.font='12px monospace';ctx.fillText('M PARA FECHAR',560,448);}if(worldSession?.fade){ctx.save();ctx.globalAlpha=worldSession.fade;px(0,0,W,H,'#080e19');ctx.restore();}}
function frame(ts){let dt=Math.max(0,Math.min(.033,(ts-last)/1000||.016));last=ts;if(game)step(dt);render();if(toaster&&now()>toaster){$('#toast').classList.remove('shown');toaster=0}requestAnimationFrame(frame);}
function onKey(e){let k=e.code;if(campaign?.stage==='administrative'&&['Enter','Space'].includes(k)){e.preventDefault();if(e.type==='keydown'&&!e.repeat)interact();return;}if(worldSession?.npcs?.active){pressed.clear();if(['ArrowUp','ArrowDown','KeyE','Enter','Escape','Space'].includes(k))e.preventDefault();if(e.type==='keydown'&&!(e.repeat&&['KeyE','Enter','Escape','Space'].includes(k)))worldSession.npcs.key(k);return;}if(programmingUI?.active){pressed.clear();if(['ArrowUp','ArrowDown','KeyE','KeyL','Enter','Escape'].includes(k))e.preventDefault();if(e.type==='keydown'&&!(e.repeat&&['KeyE','Enter','Escape'].includes(k)))programmingUI.key(k);return;}if(campaign?.input(k,e.type)){e.preventDefault();return;}if(worldSession?.busy){pressed.clear();return;}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(k))e.preventDefault();if(['KeyJ','KeyK','KeyL','KeyE','KeyQ','KeyP','KeyM','Escape','Enter','ShiftLeft','ShiftRight'].includes(k)&&e.repeat)return;if(e.type==='keydown'){pressed.add(k);if(isSpeaking()){if(['Enter','KeyE','Space'].includes(k))nextDialogue();return;}if(k==='KeyJ')attack();if(k==='KeyK')emp();if(k==='KeyL')laser();if(k==='KeyE')interact();if(k==='ShiftLeft'||k==='ShiftRight')dodge();if(k==='KeyQ'&&game&&(!campaign||campaign.allows('focus'))){game.player.mode=1-game.player.mode;toast(game.player.mode?'PEM concentrado':'PEM amplo');}if(k==='KeyP')save();if(k==='KeyM'&&game)game.mapOpen=!game.mapOpen;if(k==='Escape')pause();}else pressed.delete(k);}
window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKey);window.addEventListener('blur',()=>pressed.clear());ui.dlg.addEventListener('pointerdown',nextDialogue);
$('#new-game').onclick=()=>{let existing=false;try{existing=worldSession?!!localStorage.getItem(worldSession.saveKey):!!localStorage.getItem(SAVE)}catch(e){}if(existing&&!confirm('Reiniciar e substituir o progresso salvo?'))return;const started=start(true);if(worldSession)return started.then(()=>save(true)).catch(()=>{});save(true)};$('#continue-game').onclick=()=>{const started=start(false);started?.catch(()=>{});};$('#resume-game').onclick=pause;$('#save-game').onclick=()=>save();$('#main-menu').onclick=()=>{save(true);game.paused=false;ui.pause.classList.add('hidden');ui.title.classList.remove('hidden');game.playing=false;};$('#fullscreen').onclick=()=>document.querySelector('#screen').requestFullscreen?.();
let stickEl=$('#stick'),knob=$('#knob'),stickPid=null;
function moveStick(ev){let r=stickEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=ev.clientX-cx,dy=ev.clientY-cy,k=Math.max(1,Math.hypot(dx,dy)),lim=r.width*.32;joy.x=clamp(dx/lim,-1,1);joy.y=clamp(dy/lim,-1,1);knob.style.transform=`translate(${dx/k*Math.min(k,lim)}px,${dy/k*Math.min(k,lim)}px)`;}
stickEl.addEventListener('pointerdown',e=>{stickPid=e.pointerId;stickEl.setPointerCapture(e.pointerId);moveStick(e)});stickEl.addEventListener('pointermove',e=>{if(e.pointerId===stickPid)moveStick(e)});for(let ev of ['pointerup','pointercancel','lostpointercapture'])stickEl.addEventListener(ev,e=>{if(stickPid===null||e.pointerId===stickPid){stickPid=null;joy.x=0;joy.y=0;knob.style.transform='translate(0,0)'}});
for(let b of document.querySelectorAll('[data-act]'))b.addEventListener('pointerdown',e=>{e.preventDefault();let a=b.dataset.act;if(a==='attack')attack();if(a==='emp')emp();if(a==='laser')laser();if(a==='dodge')dodge();if(a==='interact')interact();if(a==='save')save();if(a==='mode'&&game&&(!campaign||campaign.allows('focus'))){game.player.mode=1-game.player.mode;toast(game.player.mode?'PEM concentrado':'PEM amplo')}});
async function boot(){
  if(typeof fetch==='function')try{const response=await fetch('assets/sprites/ion-a01/clips.json');if(response.ok)ionClips=await response.json();}catch(error){console.warn('Animações de transição de Íon indisponíveis',error);}
  $('#new-game').disabled=$('#continue-game').disabled=true;
  try{
    const source=new URLSearchParams(location.search).get('map')||'tiled';
    const world=ARTISTIC?await (DEFINITIVE?BlackoutMaps.loadReviewedArtistic():BlackoutMaps.loadArtistic()):await BlackoutMaps.load(source);
    // Even legacy maps must arrive with a mask prepared by the adapter.
    if(!Array.isArray(world.map.collision))throw Error('Matriz de colisões ausente ou inválida');
    const preparedCollision=BlackoutCollision.create(world.map);
    const manager=BlackoutTilesetImages.create({baseUrl:document.baseURI});
    const [imageRegistry,...loaded]=await Promise.all([manager.load(world.experimental===true?world.tilesets:world.imageTilesets),...allSpritePaths.map(loadImg)]);
    const preparedGraphics=prepareGraphics(world,imageRegistry);
    collision=preparedCollision;map=world.map;graphics=preparedGraphics;
    if(map.entities){map.facadeCells=new Set();map.buildingCells=new Set();for(const e of map.entities.filter(e=>e.type==='facade'||e.type==='building')){const row=(e.y-e.height)/T,left=(e.x-e.width/2)/T;for(let dy=0;dy<e.height/T;dy++)for(let n=0;n<e.width/T;n++){const key=(row+dy)*map.width+left+n;map.facadeCells.add(key);if(e.type==='building')map.buildingCells.add(key);}}map.urbanRefs=new Map(graphics.catalog.map((t,i)=>[t.id+':'+t.localId,i]));map.depthOffsets=Object.create(null);for(const e of map.entities){const kind=e.type==='spawn'?'player':e.type;map.depthOffsets[kind+'|'+e.x.toFixed(5)+'|'+e.y.toFixed(5)]=e.depthOffset;}}
    for(const [src,im] of loaded)assets[src]=im;
    if(ARTISTIC){
      for(const [name,w,h,,,count=1] of Object.values(devices)){
        const im=assets[devicePath(name)];
        if(!im || (im.naturalWidth!==undefined && (im.naturalWidth!==w*count || im.naturalHeight!==h)))
          throw Error('Sprite T11 inválido: '+name);
      }
      map.panelIds=map.entities.filter(e=>e.type==='panel').map(e=>e.id);
      map.drawDevice=drawDevice;
    }
    tilesImage=imageRegistry.get('lumen');
    assets[world.imageUrl]=tilesImage;
    if(ARTISTIC&&document.documentElement.dataset.blackoutLighting==='t12'&&!window.BlackoutLighting)throw Error('Módulo de iluminação indisponível');
    if(ARTISTIC&&window.BlackoutLighting){
      const pack=await window.BlackoutLighting.load({baseUrl:document.baseURI});lightingPack=pack;
      map.lighting=window.BlackoutLighting.create({map,graphics,assets,pack});
      const query=new URLSearchParams(location.search);
      map.lighting.configure({enabled:query.get('lighting')!=='off',quality:query.get('quality')==='low'?'low':'high',
        reducedMotion:query.get('motion')==='off'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true});
      window.blackoutLighting=map.lighting;
      const controls=document.createElement('span');controls.id='lighting-controls';
      const toggle=document.createElement('button');toggle.textContent='LUZ';toggle.title='Ativar ou desativar a iluminação do mundo';
      toggle.setAttribute('aria-pressed',String(map.lighting.settings.enabled));
      toggle.onclick=()=>{map.lighting.configure({enabled:!map.lighting.settings.enabled});toggle.setAttribute('aria-pressed',String(map.lighting.settings.enabled))};
      const quality=document.createElement('select');quality.setAttribute('aria-label','Qualidade da iluminação');
      for(const [value,label] of [['high','Luz alta'],['low','Luz baixa']]){const o=document.createElement('option');o.value=value;o.textContent=label;quality.append(o);}
      quality.value=map.lighting.settings.quality;quality.onchange=()=>map.lighting.configure({quality:quality.value});
      controls.append(toggle,quality);document.querySelector('#lighting-controls')?.remove();
      document.querySelector('.header-right').append(controls);
    }
    game=newState();
    if(ARTISTIC&&['009','010','012'].includes(document.documentElement.dataset.blackoutWorld)){
      if(!window.BlackoutWorldSession)throw Error('Gerenciador de mapas indisponível');
      worldSession=await BlackoutWorldSession.create({context:()=>({map,graphics,collision,tilesImage}),game:()=>game,assets:()=>assets,toast,startBase,openDroid:DEFINITIVE?(on,toggle)=>{pressed.clear();programmingUI.openDroid(on,toggle);}:undefined,clearInput:()=>{pressed.clear();joy.x=joy.y=0;},activate:c=>{map=c.map;graphics=c.graphics;collision=c.collision||BlackoutCollision.create(map);tilesImage=c.tilesImage||graphics.catalog[0].image;game=newState();}},lightingPack,DEFINITIVE?{craneEncounter:CAMPAIGN,catalogFile:'maps_010.json',saveKey:CAMPAIGN?'blackout_campaign_012_v1':'blackout_rua9_010_revision_v1',narrative:true}:{});
      window.blackoutWorld=worldSession;if(DEFINITIVE){if(!window.BlackoutProgrammingTerminal)throw Error('Terminal de programação indisponível');programmingUI=window.BlackoutProgrammingTerminal.mount({host:$('#screen'),onClose:()=>{pressed.clear();joy.x=joy.y=0;},onSolve:()=>{game.gateOpen=true;game.phase=Math.max(2,game.phase);const sw=xy(...map.props.switch);effect(sw.x,sw.y,'emp',65);toast('Variável correta! Barreira liberada.');save(true);}});}
      const power=document.createElement('button');power.id='world-power';power.textContent='APAGÃO';power.title='Energia compartilhada entre a cidade e a residência';power.setAttribute('aria-pressed','false');power.onclick=()=>worldSession.setPower(!worldSession.powered);document.querySelector('#lighting-controls').append(power);
      if(CAMPAIGN){
        power.hidden=true;
        campaign=await BlackoutCampaign.create(worldSession,{game:()=>game,toast,speak,modal:()=>isSpeaking(),clearInput:()=>pressed.clear(),reducedMotion:()=>map.lighting?.settings.reducedMotion===true,
          ion:(target,x,y)=>target.drawImage(assets['assets/sprites/ion_hover_0.png'],x-32.5,y-58,65,58),
          preview:(context,camera)=>{const previous={map,graphics,collision,tilesImage,camx:game.camx,camy:game.camy},previousFrame=document.createElement('canvas');previousFrame.width=W;previousFrame.height=H;previousFrame.getContext('2d').drawImage(canvas,0,0);try{map=context.map;graphics=context.graphics;collision=context.collision||BlackoutCollision.create(map);tilesImage=context.tilesImage||graphics.catalog[0].image;drawWorld(camera,true);const result=document.createElement('canvas');result.width=W;result.height=H;result.getContext('2d').drawImage(canvas,0,0);return result;}finally{map=previous.map;graphics=previous.graphics;collision=previous.collision;tilesImage=previous.tilesImage;game.camx=previous.camx;game.camy=previous.camy;ctx.drawImage(previousFrame,0,0);}}
        });worldSession=campaign.world;window.blackoutWorld=worldSession;window.blackoutCampaign=campaign;
      }

    }
    let hasSave=false;
    try{hasSave=worldSession?!!localStorage.getItem(worldSession.saveKey):!!localStorage.getItem(SAVE)}catch(e){}
    $('#new-game').disabled=false;
    $('#continue-game').disabled=!hasSave;
    $('#save-state').textContent='SISTEMA PRONTO';
    requestAnimationFrame(frame);
  }catch(err){
    console.error(err);
    $('#save-state').textContent='ERRO NO CARREGAMENTO';
    $('#title-overlay .sub').textContent='Erro ao carregar o mapa: '+err.message+' Use um servidor HTTP local e confira a exportação Tiled.';
  }
}
boot();
})();
