(async()=>{'use strict';
const results=[],out=document.querySelector('#results'),check=(v,m)=>{if(!v)throw Error(m);},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
async function test(name,f){try{await f();results.push('PASS '+name);}catch(e){results.push('FAIL '+name+' '+e.stack);}out.textContent=results.join('\n');}
const get=async p=>{const r=await fetch('/'+p);if(!r.ok)throw Error(p);return r.text();};
const files=['collision.js','tiled-entities.js','map-adapter.js','tileset-images.js','lighting.js','world-maps.js','world-manager.js','world-state.js','world-session.js','game.js'];
const scripts=await Promise.all(files.map(get));const crosswalks=JSON.parse(await get('assets/world/definitive/crosswalks.json')),paintCells=new Set([...crosswalks.removed,...crosswalks.paint.map(p=>[p.x,p.y])].map(([x,y])=>x+','+y));const metrics={comparisons:[],loads:[],crosswalks};
async function runtime(page){
 const html=await get(page),frame=document.createElement('iframe');frame.style.cssText='width:960px;height:576px;position:absolute;left:-10000px';document.body.append(frame);
 const doc=frame.contentDocument;doc.open();doc.write(html.replace('<head>','<head><base href="'+new URL('/',location.href).href+'">').replace(/<script[\s\S]*?<\/script>/g,''));doc.close();const win=frame.contentWindow;
 const memory=new Map();if(page==='campaign.html')for(const key of ['blackout_world_v2','blackout_lumen_v1','blackout_lumen_artistic_v1','blackout_rua9_definitive_v1'])memory.set(key,'preservado-'+key);
 const codeFiles=page==='artistic.html'?await Promise.all(files.map(name=>get('tests/fixtures/approved009/'+name))):scripts;
 Object.defineProperty(win,'localStorage',{value:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}});for(let n=0;n<codeFiles.length-1;n++)win.eval(codeFiles[n]);if(['campaign.html','definitive.html'].includes(page)){win.eval(await get('workshop-droid.js'));win.eval(await get('programming-terminal.js'));for(const name of ['dialogue-system.js','npc-system.js','narrative-session.js'])win.eval(await get(name));}if(page==='campaign.html'){win.eval(await get('sequence-controller.js'));win.eval(await get('campaign-investigation.js'));win.eval(await get('campaign-art.js'));win.eval(await get('crane-nine.js'));win.eval(await get('crane-nine-art.js'));win.eval(await get('campaign-session.js'));}let loops=0;
 const hook='return {boot,start,step,render,frame,interact,nextDialogue,save,emp,laser,attack,collides,solidTile,pressed,get game(){return game},get map(){return map},get graphics(){return graphics},get assets(){return assets},get ionClips(){return ionClips},get session(){return worldSession},get terminal(){try{return programmingUI}catch{return null}}};';
 const code=codeFiles.at(-1).replace('\nboot();','\n'+hook).trim().replace(/;$/,'');const api=win.Function('requestAnimationFrame','return ('+code+');')(()=>{loops++;return 0;});await api.boot();check(api.session,'Boot '+page+': '+doc.querySelector('.sub').textContent);
 return {api,frame,doc,memory,canvas:doc.querySelector('canvas'),get loops(){return loops;}};
}
const revised=await runtime('campaign.html'),api=revised.api;let steps=0,cranePreviewSave;
function shot(r,name){r.api.render();const im=document.createElement('img');im.id='evidence-'+name;im.hidden=true;im.src=r.canvas.toDataURL();document.body.append(im);}
function terminalKey(code){const win=revised.frame.contentWindow;win.dispatchEvent(new win.KeyboardEvent('keydown',{code,bubbles:true}));win.dispatchEvent(new win.KeyboardEvent('keyup',{code,bubbles:true}));}
function typeProgram(word){for(const letter of word){for(let n=0;n<26&&api.terminal.view().letter.toUpperCase()!==letter.toUpperCase();n++)terminalKey('ArrowDown');terminalKey('KeyE');}}
async function fresh(r){await r.api.start(true);}
async function wait(){const deadline=performance.now()+12000;for(let n=0;performance.now()<deadline;n++){api.step(1/60);if(n%5===0)await new Promise(r=>setTimeout(r,8));if(!api.session.busy)return;}throw Error('Transição não concluiu em 12 segundos reais');}
function combat(){const g=api.game,p=g.player,near=r=>g.enemies.some(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<r);if(api.map.portRegion&&!['low','vulnerable'].includes(g.crane?.view().state)&&near(105)){api.emp();if(g.bullets.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<65))terminalKey('ShiftLeft');}if(near(70))api.attack();const sw=api.map.props.switch;if(near(250)&&(g.gateOpen||Math.hypot((sw[0]+.5)*32-p.x,(sw[1]+.5)*32-p.y)>290||g.gateStun>g.time))api.laser();}
function walk(tx,ty){const m=api.map,start=[Math.floor(api.game.player.x/32),Math.floor(api.game.player.y/32)],queue=[start],seen=new Map([[start.join(','),null]]);let found=false;
 for(let n=0;n<queue.length;n++){const [x,y]=queue[n];if(x===tx&&y===ty){found=true;break;}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(a<0||b<0||a>=m.width||b>=m.height||seen.has(k)||api.collides(a*32+16,b*32+16))continue;seen.set(k,[x,y]);queue.push([a,b]);}}
 check(found,'Rota '+api.session.manager.active.id+' '+tx+','+ty);const route=[];let at=[tx,ty];while(at){route.unshift(at);at=seen.get(at.join(','));}
 for(const [x,y] of route)for(const axis of ['x','y']){const target=(axis==='x'?x:y)*32+16;for(let n=0;n<150&&Math.abs(api.game.player[axis]-target)>.1;n++){const p=api.game.player,delta=target-p[axis],key=axis==='x'?(delta>0?'KeyD':'KeyA'):(delta>0?'KeyS':'KeyW');if(m.portRegion)revised.frame.contentWindow.dispatchEvent(new revised.frame.contentWindow.KeyboardEvent('keydown',{code:key}));else api.pressed.add(key);
 api.step(Math.min(1/60,Math.abs(delta)/166));steps++;
 if(m.portRegion)revised.frame.contentWindow.dispatchEvent(new revised.frame.contentWindow.KeyboardEvent('keyup',{code:key}));else api.pressed.delete(key);combat();check(!api.collides(p.x,p.y),'Corpo bloqueado');}check(Math.abs(api.game.player[axis]-target)<.15,'Movimento interrompido');}
}
async function enter(target,x,y){walk(x,y);tick(.4);api.interact();check(api.session.busy,'Entrada '+target);await wait();check(api.session.manager.active.id===target,'Destino '+target);metrics.loads.push(api.session.diagnostics());}
async function exit(x,y){walk(x,y);tick(.4);api.interact();check(api.session.busy,'Saída');await wait();check(api.session.manager.active.id==='rua9','Retorno');}
function talk(who){api.interact();check(revised.doc.querySelector('#speaker').textContent===who,'Diálogo '+who);for(let n=0;n<4;n++)api.nextDialogue();}
function axisWalk(axis,cell){const p=api.game.player,target=(cell+.5)*32,key=axis==='x'?'KeyD':'KeyS';api.pressed.add(key);try{for(let n=0;p[axis]<target-1.4&&n<600;n++){api.step(1/60);steps++;combat();check(!api.collides(p.x,p.y),'Colisão campanha');}}finally{api.pressed.delete(key);}check(Math.abs(p[axis]-target)<1.5,'Rota campanha '+axis+cell);}

const campaign=revised.frame.contentWindow.blackoutCampaign;
function emitImage(name,canvas){const im=document.createElement('img');im.hidden=true;im.id='evidence-'+name;im.src=canvas.toDataURL();document.body.append(im);}
function tick(seconds){for(let n=0;n<Math.ceil(seconds*60);n++)api.step(1/60);}
function expect(stage){check(campaign.stage===stage,'Expected '+stage+', got '+campaign.stage);}
async function resume(stage){expect(stage);api.save();const before=campaign.snapshot();await api.start(false);check(equal(campaign.snapshot(),before),'Checkpoint changed '+stage);expect(stage);metrics.checkpoints??=[];metrics.checkpoints.push({stage,elapsed:before.sequence.elapsed,events:before.sequence.history.length});}
function reach(stage,seconds=12){for(let n=0;n<seconds*60&&campaign.stage!==stage;n++)api.step(1/60);expect(stage);}
await test('native building export and anchor diagnosis',async()=>{
 const c=await api.session.manager.prepare('rua9'),e=c.map.entities.find(e=>e.id==='district_03'),left=e.x-e.width/2,top=e.y-e.height;
 const native=document.createElement('canvas');native.width=e.width;native.height=e.height;const ctx=native.getContext('2d');ctx.imageSmoothingEnabled=false;
 for(const name of ['structures','details']){const l=c.map.graphicLayers.find(l=>l.name===name);for(let y=0;y<e.height/32;y++)for(let x=0;x<e.width/32;x++){const index=l.tiles[top/32+y][left/32+x];if(index===null)continue;const t=c.graphics.catalog[index];ctx.drawImage(t.image,t.sx,t.sy,t.tw,t.th,x*32,y*32,32,32);}}
 emitImage('vela-district-03-native',native);
 const staging=JSON.parse(await get('assets/world/campaign/staging.json')).candle,annotated=document.createElement('canvas');annotated.width=710;annotated.height=320;const a=annotated.getContext('2d');a.imageSmoothingEnabled=false;a.fillStyle='#0e1726';a.fillRect(0,0,710,320);a.drawImage(native,48,48);a.strokeStyle='#809eb9';a.strokeRect(47.5,47.5,129,129);a.font='14px monospace';a.fillStyle='#d7e1eb';a.fillText('district_03: 128 x 128 px (1:1)',240,42);a.fillText('World bounds: (64,640) to (192,768)',240,66);
 for(const [p,color,title] of [[staging.legacyAnchor,'#f27c87','Original: (144,752), local (80,112)'],[staging.proposedAnchor,'#77ddbe','Proposal: preserve the same window anchor']]){const x=48+p.localX,y=48+p.localY;a.strokeStyle=color;a.beginPath();a.moveTo(x-6,y);a.lineTo(x+6,y);a.moveTo(x,y-6);a.lineTo(x,y+6);a.stroke();a.fillStyle=color;a.fillText(title,240,p===staging.legacyAnchor?130:157);}
 a.fillStyle='#d7e1eb';a.fillText('Approved map and overlay remain unchanged.',240,218);a.fillText('Narrative floor: 3 (no native elevation).',240,242);emitImage('vela-district-03-anchors',annotated);
 metrics.candleAnchor={native:{width:e.width,height:e.height,left,top},legacy:staging.legacyAnchor,proposal:staging.proposedAnchor};check(staging.legacyAnchor.x>=left&&staging.legacyAnchor.x<left+e.width&&staging.legacyAnchor.y>=top&&staging.legacyAnchor.y<top+e.height,'Anchor outside actual bounds');check(staging.legacyAnchor.x-left===80&&staging.legacyAnchor.y-top===112,'Tiled top-left conversion');
});
await test('campaign starts in powered workshop with gradual abilities and separate save',async()=>{
 await api.start(true);check(api.session.manager.active.id==='oficina_matteo','Workshop start');check(api.game.cityPowered,'Power initial');check(!api.game.ion.active&&!api.session.manager.active.droid.entity.on,'Inactive robots');check(!api.collides(api.game.player.x,api.game.player.y),'Spawn collision');
 const p=api.game.player,initial=[p.empAt,p.laserAt,p.attackAt];api.emp();api.laser();api.attack();check(equal(initial,[p.empAt,p.laserAt,p.attackAt]),'Early abilities unlocked');check(api.session.saveKey==='blackout_campaign_012_v1','Namespace');
 shot(revised,'012-title');reach('explore');await resume('explore');walk(17,15);tick(.02);expect('desk');walk(5,5);api.interact();expect('blackout');tick(1);await resume('blackout');check(!api.game.cityPowered,'Blackout');shot(revised,'012-blackout');reach('terminal');
});
await test('1844 administrative map, candle, impact, drone and first automatic pulse',async()=>{
 walk(10,5);api.interact();expect('administrative');shot(revised,'012-administrative');await resume('administrative');terminalKey('Enter');expect('window');shot(revised,'012-window-visible');const window=api.map.entities.find(e=>e.id==='janela_rua9');check(window.oy-api.game.camy>=72&&window.oy-api.game.camy+window.tile.th<576,'Window hidden behind HUD');check(campaign.diagnostics().guidance===false,'Explicit destination guides remain');walk(14,3);api.interact();expect('candle');tick(1.5);shot(revised,'012-candle');await resume('candle');reach('impact');tick(.7);shot(revised,'012-impact');await resume('impact');reach('drone');tick(1);shot(revised,'012-drone');await resume('drone');reach('pulse_charge');tick(.2);shot(revised,'012-device-charging');await resume('pulse_charge');reach('pulse');tick(.03);shot(revised,'012-first-pulse');check(campaign.diagnostics().art.device==='PRO-C01-ACT-03','Activation/PEM frame mismatch');check(api.game.fx.some(f=>f.firstNarrativePulse),'Native pulse ring missing');check(api.game.enemies.some(e=>e.narrative&&e.stun>api.game.time),'Drone not interrupted');await resume('pulse');reach('patrol');shot(revised,'012-patrol');reach('clue');check(!api.game.ion.active,'Ion activated prematurely');
});
await test('device pickup, real PEM, station, attack and laser tutorials, save and exit',async()=>{
 walk(18,8);api.interact();expect('device');await resume('device');api.interact();expect('pem');api.emp();expect('station');await resume('station');walk(23,13);api.interact();expect('reactivation');shot(revised,'012-ion-reactivation');await resume('reactivation');reach('combat');api.attack();expect('laser');tick(.1);api.laser();expect('save');shot(revised,'012-laser');api.save();expect('exit');await resume('exit');walk(14,20);tick(.4);api.interact();check(api.session.busy,'Exit portal');await wait();tick(.1);expect('street');check(api.session.manager.active.id==='rua9'&&!api.game.cityPowered&&api.game.ion.active,'Street context');shot(revised,'012-street');await resume('street');
});
await test('street NPC identities, Robot, gated investigation, record and persistent journal',async()=>{
 walk(15,11);api.interact();check(api.session.npcs.active&&api.session.npcs.dialogue.view().speaker==='Seu Artur','Individual NPC');terminalKey('Escape');await enter('oficina_matteo',4,10);walk(4,20);api.interact();check(api.terminal.view().mode==='droid','Droid menu');terminalKey('KeyE');check(api.terminal.view().code==='let Robot = true;','Robot variable');terminalKey('Escape');await exit(14,20);api.save();let oldClosed=JSON.parse(revised.memory.get(api.session.saveKey));delete oldClosed.campaign.investigation;revised.memory.set(api.session.saveKey,JSON.stringify(oldClosed));await api.start(false);check(campaign.stage==='street'&&campaign.investigation.stage==='maia'&&!api.game.gateOpen,'Closed 012 street save migration');walk(18,13);api.interact();check(revised.doc.querySelector('#dialogue-text').textContent.includes('A Rua 9 continua habitada'),'Canonical Maia first line');shot(revised,'013-maia');api.nextDialogue();api.nextDialogue();api.nextDialogue();check(api.game.phase===1&&campaign.investigation.stage==='barrier','Maia advances mission');walk(32,18);api.interact();check(api.terminal.active,'Computer');typeProgram('Robot');check(api.game.gateOpen&&api.game.phase===2,'Robot solution');terminalKey('KeyE');api.save();check(campaign.stage==='street','012 scope');check(campaign.investigation.stage==='beyond_barrier','Robot advances investigation');check(campaign.investigation.clues.some(c=>c.id==='robot_barrier'),'Robot clue');check(!campaign.investigation.clues.some(c=>c.id==='record_19a'),'Record not revealed early');shot(revised,'013-barrier-open');let oldOpen=JSON.parse(revised.memory.get(api.session.saveKey));delete oldOpen.campaign.investigation;revised.memory.set(api.session.saveKey,JSON.stringify(oldOpen));await api.start(false);check(api.game.gateOpen&&campaign.investigation.stage==='beyond_barrier','Open 012 street save migration without Robot replay');
 campaign.input('KeyI','keydown');check(campaign.journalOpen&&campaign.locked,'Journal modal exclusivity');shot(revised,'013-clue-journal');campaign.input('ArrowDown','keydown');campaign.input('Escape','keydown');check(!campaign.journalOpen,'Journal closes');walk(45,30);api.interact();check(!revised.doc.querySelector('#dialogue').classList.contains('hidden'),'Record dialogue opens');api.nextDialogue();api.nextDialogue();api.nextDialogue();check(api.game.archive&&api.game.phase===3,'Record recovered');check(campaign.investigation.stage==='docks_access','Access objective follows record');check(campaign.investigation.clues.some(c=>c.id==='record_19a'),'Record clue recorded');shot(revised,'013-record-19a');api.save();await api.start(false);check(api.game.gateOpen&&api.game.archive&&campaign.investigation.stage==='docks_access','Continuation after gate and record');
 walk(45,30);api.interact();check(revised.doc.querySelector('#dialogue').classList.contains('hidden'),'No repeat or premature manifest dialogue');walk(59,35);api.interact();api.nextDialogue();api.nextDialogue();api.nextDialogue();check(api.game.complete&&campaign.investigation.stage==='complete','Lumen investigation endpoint');shot(revised,'013-lumen-complete');
 tick(.1);api.interact();check(api.session.busy,'Lumen portal to docks opens after record');await wait();check(api.session.manager.active.id==='docas_ferrugem','Docks transition');tick(.1);check(campaign.diagnostics().docks.entered,'Dock arrival persisted');check(api.map.animations?.doc_water_01?.frames===4,'DOC-T01 water animation loaded');shot(revised,'014-docks-entry');metrics.docks={entities:api.map.entities.length,collision:api.map.collision.flat().filter(Boolean).length,animation:api.map.animations.doc_water_01.frames};
 const dockPlayer=api.game.player;api.attack();check(dockPlayer.attackAt===api.game.time,'Attack available after Lumen completion');api.emp();check(dockPlayer.empAt===api.game.time,'PEM available after Lumen completion');revised.frame.contentWindow.dispatchEvent(new revised.frame.contentWindow.KeyboardEvent('keydown',{code:'ShiftLeft'}));check(dockPlayer.dodgeAt===api.game.time,'Dodge available after Lumen completion');revised.frame.contentWindow.dispatchEvent(new revised.frame.contentWindow.KeyboardEvent('keyup',{code:'ShiftLeft'}));
 check(campaign.objective.includes('Administração'),'First port objective');
 const press=code=>terminalKey(code);
 const hold=(code,seconds)=>{const win=revised.frame.contentWindow;win.dispatchEvent(new win.KeyboardEvent('keydown',{code}));tick(seconds);win.dispatchEvent(new win.KeyboardEvent('keyup',{code}));};
 tick(.24);shot(revised,'r01-entrada');
 press('KeyM');check(api.game.mapOpen,'Sector map opened');shot(revised,'r01-mapa');press('KeyM');
 async function inspectRoom(id,door,terminal,exitCell,clue){
  walk(...door);tick(.4);press('KeyE');await wait();check(api.session.manager.active.id===id,'Enter '+id);
  walk(...terminal);press('KeyE');check(campaign.snapshot().docks.clues.includes(clue),'Discover '+clue);
  shot(revised,'r01-'+id.replace('docas_',''));api.save();await api.start(false);
  check(api.session.manager.active.id===id&&campaign.snapshot().docks.clues.includes(clue),'Resume '+id);
  walk(...exitCell);tick(.4);press('KeyE');await wait();
  check(api.session.manager.active.id==='docas_ferrugem'&&Math.abs(api.game.player.x/32-door[0]-.5)<.5,'Return to same door '+id);
 }
 walk(25,19);shot(revised,'r01-patio');
 await inspectRoom('docas_admin',[44,8],[9,6],[8,11],'cargo_records');
 walk(7,9);hold('KeyW',.35);check(api.game.player.y>=9*32+9,'Warehouse wall blocked');
 shot(revised,'r01-fachadas');await inspectRoom('docas_armazem',[7,9],[17,11],[11,15],'warehouse_trace');
 await inspectRoom('docas_oficina',[33,8],[9,7],[8,12],'maintenance_note');
 await inspectRoom('docas_seguranca',[6,27],[7,5],[7,10],'security_log');
 walk(32,36);hold('KeyS',.4);const edge=api.game.player.y;
 press('ShiftLeft');hold('KeyS',.3);check(edge<37*32&&api.game.player.y<37*32-8,'Water blocks walking and dodge');
 shot(revised,'r01-cais-cargueiro');walk(9,35);shot(revised,'r01-barco-manutencao');
 check(api.game.dead.length>0,'At least one ordinary patrol defeated during exploration');
 press('KeyI');check(campaign.journalOpen,'Port journal');shot(revised,'r01-pistas');press('Escape');
 walk(50,14);press('KeyE');check(api.game.checkpoint.x===50*32+16,'Operational checkpoint');
 api.save();const savedDock=campaign.snapshot();await api.start(false);check(api.session.manager.active.id==='docas_ferrugem'&&equal(campaign.snapshot().docks,savedDock.docks),'Dock save continuation');check(api.game.gateOpen&&api.game.archive,'Previous Lumen progress retained gate='+api.game.gateOpen+' archive='+api.game.archive+' phase='+api.game.phase+' map='+api.session.manager.active.id);
 check(api.game.crane.view().state==='inactive','Crane starts at rest');
 walk(53,12);
 const ctx=revised.canvas.getContext('2d'),draw=ctx.drawImage,frames=new Set(),actors=[];
 ctx.drawImage=function(image,sx,sy,...args){
  if(image.src?.includes('/docks/crane/')&&!image.src.endsWith('_emission.png')){
   frames.add([image.src,sx,sy].join(','));
   actors.push('crane');
  }
  if(image.src?.includes('/sprites/mateus_'))actors.push('player');
  return draw.call(this,image,sx,sy,...args);
 };
 try{
  check(api.game.crane.view().state==='intro','Approach activates Guindaste-9');
  shot(revised,'015a-guindaste-9');
  const ionX=api.game.ion.x;
  walk(54,12);
  tick(.35);shot(revised,'015a-guindaste-9-ativo');
  check(frames.size>=2 && Math.abs(api.game.ion.x-ionX)>2,'Crane animates while Matteo and Ion move');
  for(const [row,expected,photo] of [[12,['player','crane'],'atras'],[15,['crane','player'],'frente']]){
   walk(54,row);actors.length=0;shot(revised,'r01-guindaste-'+photo);
   check(equal(actors,expected),'Depth order at row '+row+': '+actors);
   check(api.map.craneSite.y-220-api.game.camy>=72,'Full crane clears the HUD');
  }
 }finally{ctx.drawImage=draw;}
 walk(52,10);api.save();cranePreviewSave=revised.memory.get(api.session.saveKey);
 await enter('rua9',7,30);check(api.session.manager.active.id==='rua9','Return from docks');check(!api.game.crane,'Crane leaves active runtime outside docks');check(api.game.gateOpen&&api.game.archive,'Return keeps Robot and record progress');metrics.docks.return=true;
 revised.doc.querySelector('#campaign-journal').click();check(campaign.journalOpen,'Touch-accessible journal button');revised.doc.querySelector('#campaign-journal').click();api.save();await api.start(false);check(campaign.investigation.stage==='complete'&&campaign.investigation.clues.some(c=>c.id==='record_19a'),'Final checkpoint persists');
});
if(location.search==='?isolated')await test('015-A | campaign.html opens saved docks and animates DOC-T02 in its own frame loop',async()=>{
 const key=api.session.saveKey;
 check(cranePreviewSave && localStorage.getItem(key)===null,'Isolated profile required');
 const frame=document.createElement('iframe');
 frame.width=960;frame.height=576;
 const errors=[],poses=new Set();
 async function until(ready,label){
  const end=performance.now()+10000;
  while(!ready()){if(performance.now()>end)throw Error(label+' '+errors.join(', '));await new Promise(r=>setTimeout(r,35));}
 }
 try{
  localStorage.setItem(key,cranePreviewSave);
  frame.src='/campaign.html';document.body.prepend(frame);
  await until(()=>frame.contentDocument?.querySelector('#save-state')?.textContent==='SISTEMA PRONTO','Campaign boot');
  const win=frame.contentWindow,doc=frame.contentDocument,canvas=doc.querySelector('#game'),ctx=canvas.getContext('2d'),draw=ctx.drawImage;
  win.addEventListener('error',event=>errors.push(event.message));
  ctx.drawImage=function(image,sx,sy,...args){
   if(image.src?.includes('/crane/g9_c01_'))poses.add(sx+','+sy);
   return draw.call(this,image,sx,sy,...args);
  };
  doc.querySelector('#continue-game').click();
  await until(()=>poses.size>=2,'Animated startup in normal campaign');
  const im=document.createElement('img');im.id='evidence-015a-campanha';im.hidden=true;im.src=canvas.toDataURL();document.body.append(im);
  win.dispatchEvent(new win.KeyboardEvent('keydown',{code:'KeyD'}));
  await new Promise(r=>setTimeout(r,220));
  win.dispatchEvent(new win.KeyboardEvent('keyup',{code:'KeyD'}));
  win.dispatchEvent(new win.KeyboardEvent('keydown',{code:'KeyP'}));
  win.dispatchEvent(new win.KeyboardEvent('keyup',{code:'KeyP'}));
  const before=JSON.parse(cranePreviewSave),after=JSON.parse(localStorage.getItem(key));
  check(after.player.x>before.player.x && after.ion.x!==before.ion.x && !errors.length,'Movement and companion active');
 }finally{frame.remove();localStorage.removeItem(key);}
});
await test('duplicate progression rejected, old saves preserved and prototype still available',async()=>{
 const before=campaign.snapshot(),bad=structuredClone(before);bad.sequence.stage='impact';check(!equal(before,bad),'Fixture');let rejected=false;try{campaign.validate(bad);}catch{rejected=true;}check(rejected&&equal(campaign.snapshot(),before),'Corrupt checkpoint changed live state');
 for(const key of ['blackout_world_v2','blackout_lumen_v1','blackout_lumen_artistic_v1','blackout_rua9_definitive_v1'])check(revised.memory.get(key)==='preservado-'+key,'Old save overwritten '+key);
 check(revised.loops===1,'Duplicate RAF');const prototype=await runtime('definitive.html');await prototype.api.start(true);check(prototype.api.session.saveKey==='blackout_rua9_010_revision_v1'&&prototype.api.session.manager.active.id==='rua9','Prototype changed');prototype.frame.remove();metrics.sequence=campaign.diagnostics();
 const real=document.createElement('iframe');real.src='/campaign.html';real.style.cssText='position:absolute;left:-10000px;width:1000px;height:850px';document.body.append(real);
 try{let actual;for(let n=0;n<500;n++){await new Promise(r=>setTimeout(r,10));actual=real.contentWindow.blackoutWorld;if(actual&&real.contentWindow.blackoutCampaign&&!real.contentDocument.querySelector('#new-game').disabled)break;}check(actual&&real.contentWindow.blackoutCampaign,'Normal campaign boot');const errors=[];real.contentWindow.addEventListener('error',e=>errors.push(e.message));real.contentDocument.querySelector('#new-game').click();for(let n=0;n<500&&real.contentWindow.blackoutCampaign.stage!=='explore';n++)await new Promise(r=>setTimeout(r,10));check(real.contentWindow.blackoutCampaign.stage==='explore','Normal RAF title sequence');
 const key=(type,code)=>real.contentWindow.dispatchEvent(new real.contentWindow.KeyboardEvent(type,{code,bubbles:true}));key('keydown','KeyD');await new Promise(r=>setTimeout(r,550));key('keyup','KeyD');check(real.contentWindow.blackoutCampaign.stage==='desk','Normal RAF movement trigger');actual.save();const saved=JSON.parse(real.contentWindow.localStorage.getItem(actual.saveKey));await actual.start(false);actual.save();const resumed=JSON.parse(real.contentWindow.localStorage.getItem(actual.saveKey));check(resumed.campaign.sequence.stage==='desk'&&resumed.player.x===saved.player.x,'Normal continue');check(errors.length===0,'Normal page runtime error');metrics.normalEntry={realRAF:true,keyboard:true,continued:true,errors};
 }finally{real.remove();}
});
await test('ION-A01 directions and movement render on the real Canvas',async()=>{
 const g=api.game,p=g.player,ion=g.ion,original={x:p.x,y:p.y,dir:p.dir,enemies:g.enemies,complete:g.complete};for(const kind of ['hover','flight','laser']){check(api.assets['assets/sprites/ion-a01/ion_'+kind+'_8dir.png']?.naturalWidth===768,'Atlas '+kind);check(api.assets['assets/sprites/ion-a01/ion_'+kind+'_8dir_union.png']?.naturalWidth===768,'Mask '+kind);}check(api.ionClips.TURN_N_NE&&api.ionClips.C_ACCEL_N&&api.ionClips.C_BRAKE_N,'Transition clips loaded');g.enemies=[];g.complete=true;let showcase;for(let y=12;y<api.map.height-12&&!showcase;y++)for(let x=17;x<api.map.width-17&&!showcase;x++)if([-2,-1,0,1,2].every(dy=>[-2,-1,0,1,2].every(dx=>!api.solidTile(x+dx,y+dy))))showcase=[x*32+16,y*32+16];check(showcase,'Open central area for Ion evidence');p.x=showcase[0];p.y=showcase[1];
 const vectors=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]],names=['n','ne','e','se','s','sw','w','nw'];
 for(let d=0;d<8;d++){p.dir='right';ion.x=p.x+38-vectors[d][0]*80;ion.y=p.y-44-vectors[d][1]*80;ion.direction=undefined;ion.turnAt=undefined;api.step(1/60);check(ion.direction===d,'Direction '+names[d]+' actual '+ion.direction);shot(revised,'ion-direction-'+names[d]);}
 p.x=showcase[0];p.y=showcase[1];p.dir='right';ion.x=p.x+38;ion.y=p.y-44;ion.direction=2;ion.moving=false;ion.motionAt=-10;ion.turnAt=-10;
 for(let n=0;n<8;n++){api.step(.05);shot(revised,'ion-hover-'+String(n).padStart(2,'0'));}
 api.pressed.add('KeyD');for(let n=0;n<8;n++){api.step(.05);shot(revised,'ion-flight-'+String(n).padStart(2,'0'));}api.pressed.delete('KeyD');
 for(let n=0;n<8;n++){api.step(.05);shot(revised,'ion-brake-'+String(n).padStart(2,'0'));}
 api.pressed.add('KeyW');for(let n=0;n<8;n++){api.step(.05);shot(revised,'ion-turn-'+String(n).padStart(2,'0'));}api.pressed.delete('KeyW');
 g.complete=false;p.laserAt=-10;p.x=showcase[0];p.y=showcase[1];p.dir='right';ion.x=p.x+38;ion.y=p.y-44;g.enemies=[{id:987654,type:'drone',x:p.x+70,y:p.y-44,dead:false,narrative:true,hp:99,maxhp:99,stun:0,hitUntil:0,frame:0,phase:0}];
 for(let n=0;n<5;n++){api.step(.08);shot(revised,'ion-laser-'+String(n).padStart(2,'0'));}api.laser();check(ion.laserUntil>g.time,'Laser fires '+JSON.stringify({playing:g.playing,paused:g.paused,busy:api.session.busy,allowed:campaign.allows('laser'),dialogue:revised.doc.querySelector('#dialogue').classList.contains('hidden'),time:g.time,laserAt:p.laserAt,toast:revised.doc.querySelector('#toast').textContent}));for(let n=5;n<12;n++){api.step(.04);shot(revised,'ion-laser-'+String(n).padStart(2,'0'));}
 p.x=original.x;p.y=original.y;p.dir=original.dir;g.enemies=original.enemies;g.complete=original.complete;
});
await test('015-B/C old checkpoint, boss defeat, two phases, manifest, reward and durable ending',async()=>{
 const key=api.session.saveKey,old=JSON.parse(cranePreviewSave);
 // Begin the boss scenario at full health, independent of damage in the art tour.
 old.player.hp=old.player.maxhp;
 for(const field of ['craneDefeated','actOneComplete','mataUnlocked','rewardGranted'])delete old.campaign.docks[field];
 old.campaign.docks.objective='Setor localizado. O arquivo continua protegido.';
 revised.memory.set(key,JSON.stringify(old));await api.start(false);tick(.02);
 check(!campaign.snapshot().docks.craneDefeated,'Old checkpoint remains playable');
 function untilState(state){
  for(let n=0;n<1200&&api.game.crane.view().state!==state;n++){tick(1/60);combat();}
  check(api.game.crane.view().state===state,'Expected crane '+state+' '+JSON.stringify({boss:api.game.crane.view(),p:api.game.player}));
 }
 walk(57,23);api.interact();
 check(!campaign.snapshot().docks.actOneComplete&&revised.doc.querySelector('#dialogue').classList.contains('hidden'),'Archive cannot skip the boss');
 walk(54,14);tick(.4);
 api.laser();check(api.game.crane.view().hp===12,'Protected boss rejects laser');
 walk(50,15);
 untilState('low');untilState('telegraph');
 const coveredHealth=api.game.player.hp;
 tick(1.4);
 check(api.game.player.hp===coveredHealth,'Solid port cover blocks locked impact');
 shot(revised,'015b-cobertura');
 walk(54,14);tick(.4);
 api.game.player.hp=1;
 untilState('telegraph');tick(1.7);
 check(api.game.player.hp===api.game.player.maxhp&&api.game.crane.view().state==='inactive','Defeat resets boss and heals at checkpoint');
 check(api.game.player.x===1616&&api.game.player.y===464,'Operational recovery point');
 api.save();await api.start(false);
 walk(54,14);tick(.4);
 const baseHealth=api.game.player.maxhp,phases=new Set();
 for(let hit=0;hit<6;hit++){
  untilState('telegraph');phases.add(api.game.crane.view().phase);
  const hp=api.game.player.hp,delay=api.game.crane.view().phase===2?.84:1.2;
  tick(Math.max(0,delay-api.game.crane.view().elapsed-.1));
  terminalKey('ShiftLeft');tick(.23);
  check(api.game.player.hp===hp,'Dodge prevents crane impact');
  untilState('low');
  shot(revised,'015b-low-'+hit);
  // Cooldowns advance through the normal update loop.
  for(let n=0;n<300&&api.game.time-api.game.player.empAt<4.5;n++)tick(1/60);
  if(api.game.crane.view().state!=='low')untilState('low');
  api.emp();check(api.game.crane.view().state==='vulnerable','PEM exposes socket');
  shot(revised,'015b-vulneravel-'+hit);
  api.laser();check(api.game.crane.view().hp===12-(hit+1)*2,'Directional laser damages exposed core');
  shot(revised,'015b-laser-'+hit);
 }
 check(phases.size===2,'Both phases played');
 untilState('defeated');tick(.02);
 check(campaign.snapshot().docks.craneDefeated,'Victory persisted');
 api.save();await api.start(false);tick(.02);
 check(api.game.crane.view().state==='defeated','Boss remains defeated after continue');
 walk(57,23);api.interact();
 check(revised.doc.querySelector('#speaker').textContent==='MANIFESTO DE EMBARQUE','Protected archive opens after victory');
 shot(revised,'015c-manifesto');
 for(let n=0;n<4;n++)api.nextDialogue();
 check(campaign.snapshot().docks.mataUnlocked&&campaign.snapshot().docks.actOneComplete,'Act I and Mata unlocked');
 check(api.game.player.maxhp===baseHealth+2,'Progression reward once');
 shot(revised,'015c-ato-i');
 for(let n=0;n<3;n++)api.nextDialogue();
 api.save();await api.start(false);tick(.02);
 api.interact();for(let n=0;n<3;n++)api.nextDialogue();
 check(api.game.player.maxhp===baseHealth+2,'Repeated archive does not duplicate reward');
 await enter('rua9',7,30);api.save();await api.start(false);
 check(campaign.snapshot().docks.actOneComplete&&campaign.snapshot().docks.mataUnlocked,'Ending survives travel and reload');
 const bad=campaign.snapshot();bad.docks.craneDefeated=false;
 let rejected=false;try{campaign.validate(bad);}catch{rejected=true;}
 check(rejected,'Inconsistent victory rejected');
 metrics.ending={phases:[...phases],maxhp:api.game.player.maxhp,docks:campaign.snapshot().docks};
});
out.dataset.metrics=JSON.stringify({...metrics,steps});out.textContent=results.join('\n')+'\n'+results.filter(s=>s.startsWith('PASS')).length+' passaram; '+results.filter(s=>s.startsWith('FAIL')).length+' falharam.';
})().catch(e=>document.querySelector('#results').textContent='FATAL: '+e.stack);

