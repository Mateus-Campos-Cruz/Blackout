(async()=>{'use strict';
const results=[],out=document.querySelector('#results'),check=(v,m)=>{if(!v)throw Error(m);},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
async function test(name,f){try{await f();results.push('PASS '+name);}catch(e){results.push('FAIL '+name+' '+e.stack);}out.textContent=results.join('\n');}
const get=async p=>{const r=await fetch('/'+p);if(!r.ok)throw Error(p);return r.text();};
const files=['collision.js','tiled-entities.js','map-adapter.js','tileset-images.js','lighting.js','world-maps.js','world-manager.js','world-state.js','world-session.js','game.js'];
const scripts=await Promise.all(files.map(get));const crosswalks=JSON.parse(await get('assets/world/definitive/crosswalks.json')),paintCells=new Set([...crosswalks.removed,...crosswalks.paint.map(p=>[p.x,p.y])].map(([x,y])=>x+','+y));const metrics={comparisons:[],loads:[],crosswalks};
async function runtime(page){
 const html=await get(page),frame=document.createElement('iframe');frame.style.cssText='width:960px;height:576px;position:absolute;left:-10000px';document.body.append(frame);
 const doc=frame.contentDocument;doc.open();doc.write(html.replace('<head>','<head><base href="'+new URL('/',location.href).href+'">').replace(/<script[\s\S]*?<\/script>/g,''));doc.close();const win=frame.contentWindow;
 const memory=new Map();if(page==='definitive.html')for(const key of ['blackout_world_v2','blackout_lumen_v1','blackout_lumen_artistic_v1','blackout_rua9_definitive_v1'])memory.set(key,'preservado-'+key);
 const codeFiles=page==='artistic.html'?await Promise.all(files.map(name=>get('tests/fixtures/approved009/'+name))):scripts;
 Object.defineProperty(win,'localStorage',{value:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}});for(let n=0;n<codeFiles.length-1;n++)win.eval(codeFiles[n]);if(page==='definitive.html'){win.eval(await get('workshop-droid.js'));win.eval(await get('programming-terminal.js'));for(const name of ['dialogue-system.js','npc-system.js','narrative-session.js'])win.eval(await get(name));}let loops=0;
 const hook='return {boot,start,step,render,interact,nextDialogue,save,emp,laser,attack,collides,solidTile,pressed,get game(){return game},get map(){return map},get graphics(){return graphics},get session(){return worldSession},get terminal(){try{return programmingUI}catch{return null}}};';
 const code=codeFiles.at(-1).replace('\nboot();','\n'+hook).trim().replace(/;$/,'');const api=win.Function('requestAnimationFrame','return ('+code+');')(()=>{loops++;return 0;});await api.boot();check(api.session,'Boot '+page+': '+doc.querySelector('.sub').textContent);
 return {api,frame,doc,memory,canvas:doc.querySelector('canvas'),get loops(){return loops;}};
}
const reference=await runtime('artistic.html'),revised=await runtime('definitive.html'),api=revised.api;let steps=0;
function shot(r,name){r.api.render();const im=document.createElement('img');im.id='evidence-'+name;im.hidden=true;im.src=r.canvas.toDataURL();document.body.append(im);}
function terminalKey(code){const win=revised.frame.contentWindow;win.dispatchEvent(new win.KeyboardEvent('keydown',{code,bubbles:true}));win.dispatchEvent(new win.KeyboardEvent('keyup',{code,bubbles:true}));}
function typeProgram(word){for(const letter of word){for(let n=0;n<26&&api.terminal.view().letter.toUpperCase()!==letter.toUpperCase();n++)terminalKey('ArrowDown');terminalKey('KeyE');}}
async function fresh(r){await r.api.start(true);for(let n=0;n<5;n++)r.api.nextDialogue();}
async function wait(){const deadline=performance.now()+12000;for(let n=0;performance.now()<deadline;n++){api.step(1/60);if(n%5===0)await new Promise(r=>setTimeout(r,8));if(!api.session.busy)return;}throw Error('Transição não concluiu em 12 segundos reais');}
function combat(){const g=api.game,p=g.player,near=r=>g.enemies.some(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<r);if(near(70))api.attack();const sw=api.map.props.switch;if(near(250)&&(g.gateOpen||Math.hypot((sw[0]+.5)*32-p.x,(sw[1]+.5)*32-p.y)>290||g.gateStun>g.time))api.laser();}
function walk(tx,ty){const m=api.map,start=[Math.floor(api.game.player.x/32),Math.floor(api.game.player.y/32)],queue=[start],seen=new Map([[start.join(','),null]]);let found=false;
 for(let n=0;n<queue.length;n++){const [x,y]=queue[n];if(x===tx&&y===ty){found=true;break;}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(a<0||b<0||a>=m.width||b>=m.height||seen.has(k)||api.collides(a*32+16,b*32+16))continue;seen.set(k,[x,y]);queue.push([a,b]);}}
 check(found,'Rota '+api.session.manager.active.id+' '+tx+','+ty);const route=[];let at=[tx,ty];while(at){route.unshift(at);at=seen.get(at.join(','));}
 for(const [x,y] of route)for(const axis of ['x','y']){const target=(axis==='x'?x:y)*32+16;for(let n=0;n<150&&Math.abs(api.game.player[axis]-target)>.1;n++){const p=api.game.player,delta=target-p[axis],key=axis==='x'?(delta>0?'KeyD':'KeyA'):(delta>0?'KeyS':'KeyW');api.pressed.add(key);api.step(Math.min(1/60,Math.abs(delta)/166));steps++;api.pressed.delete(key);combat();check(!api.collides(p.x,p.y),'Corpo bloqueado');}check(Math.abs(api.game.player[axis]-target)<.15,'Movimento interrompido');}
}
async function enter(target,x,y){walk(x,y);api.step(.4);api.interact();check(api.session.busy,'Entrada '+target);await wait();check(api.session.manager.active.id===target,'Destino '+target);metrics.loads.push(api.session.diagnostics());}
async function exit(x,y){walk(x,y);api.step(.4);api.interact();check(api.session.busy,'Saída');await wait();check(api.session.manager.active.id==='rua9','Retorno');}
function talk(who){api.interact();check(revised.doc.querySelector('#speaker').textContent===who,'Diálogo '+who);for(let n=0;n<4;n++)api.nextDialogue();}
function axisWalk(axis,cell){const p=api.game.player,target=(cell+.5)*32,key=axis==='x'?'KeyD':'KeyS';api.pressed.add(key);try{for(let n=0;p[axis]<target-1.4&&n<600;n++){api.step(1/60);steps++;combat();check(!api.collides(p.x,p.y),'Colisão campanha');}}finally{api.pressed.delete(key);}check(Math.abs(p[axis]-target)<1.5,'Rota campanha '+axis+cell);}
await test('exterior aprovado e 20 capturas equivalentes nos dois estados de energia',async()=>{
 await fresh(reference);await fresh(revised);if(api.session.npcs)api.session.npcs.enabled=false;check(equal(api.map.collision,reference.api.map.collision),'Collision alterada');check(equal(api.map.entities,reference.api.map.entities),'Entidades alteradas');const layers=structuredClone(api.map.graphicLayers),referenceLayers=structuredClone(reference.api.map.graphicLayers);for(const ls of [layers,referenceLayers])for(const cell of paintCells){const [x,y]=cell.split(',').map(Number);ls.find(l=>l.name==='details').tiles[y][x]=null;}check(equal(layers,referenceLayers),'Camadas alteradas fora das faixas');
 check(api.game.enemies.length===6&&equal(api.game.enemies.map(e=>e.id),reference.api.game.enemies.map(e=>e.id)),'Inimigos/IDs');
 for(const [region,x,y] of [['residencial',10,12],['comercial',30,10],['central',32,19],['industrial',53,10],['cruzamento-sul',20,33]])for(const powered of [false,true]){
  const state=powered?'energizada':'apagao',pixels=[];
  for(const [r,prefix] of [[reference,'009'],[revised,'010']]){const g=r.api.game;Object.assign(g.player,{x:(x+.5)*32,y:(y+.5)*32,dir:'down',walkTimer:0,attackAt:-10,empAt:-10,laserAt:-10,invuln:0});g.time=8;g.phase=1;g.gateOpen=false;g.gateStun=0;g.bullets=[];g.fx=[];g.ion.x=g.player.x+38;g.ion.y=g.player.y-44;g.ion.laserUntil=0;r.api.session.setPower(powered);r.api.map.lighting.configure({enabled:true,quality:'high',reducedMotion:true});shot(r,prefix+'-'+region+'-'+state);pixels.push(r.canvas.getContext('2d').getImageData(0,0,960,576).data);}
  check(api.game.camx===reference.api.game.camx&&api.game.camy===reference.api.game.camy,'Câmera');let changed=0,unexpected=0,max=0;for(let yy=128;yy<500;yy++)for(let xx=0;xx<960;xx++)for(let c=0;c<3;c++){const i=(yy*960+xx)*4+c,delta=Math.abs(pixels[0][i]-pixels[1][i]);if(delta){changed++;if(!paintCells.has(Math.floor((xx+api.game.camx)/32)+','+Math.floor((yy+api.game.camy)/32)))unexpected++;}max=Math.max(max,delta);}metrics.comparisons.push({region,state,x,y,camx:api.game.camx,camy:api.game.camy,changedChannels:changed,unexpectedChangedChannels:unexpected,maxDelta:max});check(unexpected===0,'Diferença visual fora das faixas '+region+' '+state+': '+unexpected+' canais');
 }
});
if(api.session.npcs)api.session.npcs.enabled=true;
await test('campanha com variável: droide, input, L para apagar e barreira persistida',async()=>{
 await fresh(revised);axisWalk('x',18);talk('MAIA');check(api.game.phase===1,'Objetivo');
 await enter('oficina_matteo',4,10);walk(4,20);api.interact();check(api.terminal.view().mode==='droid','Menu do droide');terminalKey('KeyE');check(api.terminal.view().code==='let Robot = true;','Variável Robot');terminalKey('Escape');await exit(14,20);
 walk(18,18);axisWalk('x',33);check(api.game.dead.length>0,'Combate');api.emp();check(api.game.gateStun>api.game.time&&!api.game.gateOpen,'PEM');api.laser();check(!api.game.gateOpen,'Laser não deve ignorar o enigma');
 walk(32,18);api.interact();check(api.terminal.view().mode==='computer','Computador ao lado da barreira');const x=api.game.player.x,time=api.game.time,laserAt=api.game.player.laserAt;
 api.pressed.add('KeyD');api.step(.2);api.pressed.clear();check(api.game.player.x===x&&api.game.time===time,'Enigma deve pausar o mundo');typeProgram('AAAAA');check(!api.game.gateOpen,'Resposta errada');for(let n=0;n<5;n++)terminalKey('KeyL');check(api.terminal.view().value===''&&api.game.player.laserAt===laserAt,'L apaga sem laser');
 typeProgram('Robot');check(api.game.gateOpen&&api.game.phase===2,'Variável correta abre a barreira');terminalKey('KeyE');check(!api.terminal.active,'Fechar terminal');shot(revised,'campanha-portao-recuperado');
 walk(42,18);axisWalk('y',30);axisWalk('x',45);talk('REGISTRO 19-A');check(api.game.archive&&api.game.phase===3,'Registro');api.save();await api.start(false);check(api.game.gateOpen&&api.game.phase===3,'Continuação campanha');shot(revised,'campanha-registro-recuperado');metrics.programming={variable:'Robot',wrongAnswerRejected:true,eraseKey:'L',laserBypassBlocked:true,saved:true};
});
await test('oficina aprovada conectada à construção original e save interno preserva campanha',async()=>{
 const dead=[...api.game.dead];await enter('oficina_matteo',4,10);check(api.game.phase===3&&api.game.enemies.length===0,'Estado interior');walk(10,14);shot(revised,'oficina-robotica-preservada');check(api.map.entities.filter(e=>e.resource?.startsWith('LUM-T14-H-')).length===8,'H00–H07');walk(5,5);shot(revised,'oficina-programacao-preservada');walk(24,12);shot(revised,'oficina-ion-preservado');api.save();await api.start(false);check(api.session.manager.active.id==='oficina_matteo'&&api.game.phase===3,'Save interior');await exit(14,20);check(dead.every(id=>api.game.dead.includes(id))&&api.game.gateOpen&&api.game.archive,'Estado exterior perdido');
});
await test('residência, mercado, eletrônicos e depósito usam fachadas existentes',async()=>{
 await enter('residencia_demo',24,10);walk(3,5);shot(revised,'residencia-preservada');walk(10,13);await exit(10,13);
 await enter('mercado',28,10);walk(8,9);shot(revised,'mercado-preservado');await exit(8,12);
 await enter('eletronica',33,10);walk(8,7);shot(revised,'eletronicos-preservado');await exit(8,12);
 await enter('deposito',52,10);walk(13,10);shot(revised,'deposito-preservado');api.save();await api.start(false);check(api.session.manager.active.id==='deposito'&&api.game.phase===3,'Save depósito');await exit(10,14);
});
await test('melhoria, checkpoint, energia e conclusão experimental mantidos',async()=>{
 walk(24,27);api.interact();check(api.game.upgrades===1,'Melhoria original');api.session.setPower(true);await enter('oficina_matteo',4,10);check(api.session.powered&&api.game.upgrades===1,'Globais');walk(14,18);api.interact();check(api.game.checkpoint.x===14.5*32,'Checkpoint oficina');await exit(14,20);check(api.game.checkpoint.x===336&&api.game.checkpoint.y===400,'Checkpoint Rua 9');walk(45,35);axisWalk('x',59);talk('ÍON');check(api.game.complete&&api.game.phase===4,'Conclusão');api.save();await api.start(false);check(api.game.complete&&api.game.phase===4,'Save final');shot(revised,'campanha-conclusao-recuperada');
});
await test('droide: ligar, circular, som de 30 segundos e persistência entre mapas e saves',async()=>{
 await enter('oficina_matteo',4,10);walk(4,20);const d=api.session.manager.active.droid;check(d&&!d.entity.on,'Droide inicial');api.interact();terminalKey('ArrowDown');terminalKey('KeyE');check(d.entity.on,'Ligar com E');
 const start={x:d.entity.x,y:d.entity.y};let seconds=0;
 for(let n=0;n<1900;n++){api.step(1/60);seconds+=1/60;check(d.free(d.entity.x,d.entity.y),'Droide atravessou obstáculo');}
 check(Math.hypot(start.x-d.entity.x,start.y-d.entity.y)>32,'Droide não circula');check(d.snapshot().soundElapsed<2,'Cadência de 30 segundos');
 shot(revised,'droide-ligado-oficina');api.save();const state=d.snapshot();await api.start(false);const restored=api.session.manager.active.droid;check(equal(restored.snapshot(),state),'Save do droide');
 await exit(14,20);await enter('oficina_matteo',4,10);const returned=api.session.manager.active.droid;check(returned.entity.on,'Droide desligou ao sair');
 const before={x:returned.entity.x,y:returned.entity.y};for(let n=0;n<120;n++)api.step(1/60);check(Math.hypot(before.x-returned.entity.x,before.y-returned.entity.y)>5,'Droide não retomou');
 // Approach the moving robot along a free route and switch it off with the normal interaction.
 for(let attempt=0;attempt<12&&Math.hypot(api.game.player.x-returned.entity.x,api.game.player.y-returned.entity.y)>=65;attempt++){
  const candidates=[];for(let y=1;y<api.map.height-1;y++)for(let x=1;x<api.map.width-1;x++)if(!api.collides(x*32+16,y*32+16))candidates.push({x,y,d:Math.hypot(x*32+16-returned.entity.x,y*32+16-returned.entity.y)});
  candidates.sort((a,b)=>a.d-b.d);walk(candidates[0].x,candidates[0].y);
 }
 check(Math.hypot(api.game.player.x-returned.entity.x,api.game.player.y-returned.entity.y)<72,'Aproximação');api.interact();terminalKey('ArrowDown');terminalKey('KeyE');check(!returned.entity.on,'Desligar com E');const off=returned.snapshot();for(let n=0;n<1900;n++)api.step(1/60);check(equal(returned.snapshot(),off),'Droide desligado moveu');
 shot(revised,'droide-desligado-oficina');api.save();await api.start(false);check(!api.session.manager.active.droid.entity.on,'Save desligado');await exit(14,20);api.save();metrics.workshopDroid={secondsTested:seconds,onOff:true,persisted:true,saved:true};
});
await test('saves anteriores intactos e entrada real revisada carrega o exterior aprovado',async()=>{
 for(const key of ['blackout_world_v2','blackout_lumen_v1','blackout_lumen_artistic_v1','blackout_rua9_definitive_v1'])check(revised.memory.get(key)==='preservado-'+key,'Save antigo sobrescrito '+key);check(api.session.saveKey==='blackout_rua9_010_revision_v1','Namespace');check(revised.loops===1,'RAF duplicado');
 const real=document.createElement('iframe');real.src='/definitive.html';real.style.cssText='position:absolute;left:-10000px;width:960px;height:576px';document.body.append(real);try{let s;for(let n=0;n<500;n++){await new Promise(r=>setTimeout(r,10));s=real.contentWindow.blackoutWorld;if(s)break;}check(s,'Entrada real');await s.start(true);check(s.manager.active.id==='rua9'&&s.manager.active.map.width===64,'Exterior real');check(s.manager.active.map.entities.filter(e=>['drone','dog','humanoid'].includes(e.type)).length===6,'Inimigos reais');const errors=[];real.contentWindow.addEventListener('error',e=>errors.push(e.error?.stack||e.message));
 const storage=real.contentWindow.localStorage,completed=JSON.parse(revised.memory.get(api.session.saveKey));
 metrics.continueMovement=[];
 for(const complete of [false,true,true]){
  const record=structuredClone(completed);if(!complete)delete record.narrative;record.global.complete=complete;record.global.phase=complete?4:3;
  storage.setItem(s.saveKey,JSON.stringify(record));const continueButton=real.contentDocument.querySelector('#continue-game');continueButton.disabled=false;continueButton.click();
  for(let n=0;n<100&&s.busy;n++)await new Promise(r=>setTimeout(r,10));
  check(!s.busy,'Continuar não finalizou');s.save();const before=JSON.parse(storage.getItem(s.saveKey)).player;
  real.contentWindow.dispatchEvent(new real.contentWindow.KeyboardEvent('keydown',{code:'KeyA',key:'a',bubbles:true}));
  await new Promise(r=>setTimeout(r,650));
  real.contentWindow.dispatchEvent(new real.contentWindow.KeyboardEvent('keyup',{code:'KeyA',key:'a',bubbles:true}));
  s.save();const afterSave=JSON.parse(storage.getItem(s.saveKey)),after=afterSave.player;
  metrics.continueMovement.push({complete,before:before.x,after:after.x,errors:errors.slice()});
  check(after.x<before.x-10,'Movimento real após continuar bloqueado: '+JSON.stringify({before,after,errors,busy:s.busy}));
  check(afterSave.global.complete===complete&&afterSave.global.phase===record.global.phase,'Conclusão/progresso alterados');check(afterSave.narrative?.version===1,'Save antigo deve aceitar extensão narrativa opcional');
  check(errors.length===0,'Erro no ciclo real: '+errors.join(';'));
 }
 }finally{real.remove();}
});
await test('011: moradores móveis, escolhas, energia, saves e comerciante em outro mapa',async()=>{
 await fresh(revised);walk(15,11);api.interact();const ns=api.session.npcs;check(ns.active,'Conversa do morador');check(ns.dialogue.view().actor.id==='elder_rua9_01','NPC correto');const offText=ns.dialogue.view().text,hp=api.game.player.hp,time=api.game.time;api.step(.5);check(api.game.time===time&&api.game.player.hp===hp,'Pausa narrativa');const laserAt=api.game.player.laserAt;terminalKey('KeyL');check(api.game.player.laserAt===laserAt&&!api.terminal.active,'L não cruza interfaces');
 terminalKey('KeyE');check(ns.dialogue.view().choices.length>=3,'Escolhas');terminalKey('ArrowDown');terminalKey('KeyE');terminalKey('KeyE');terminalKey('ArrowDown');terminalKey('KeyE');terminalKey('KeyE');check(!ns.active,'Fim da conversa');api.save();let saved=JSON.parse(revised.memory.get(api.session.saveKey));check(saved.narrative.maps.rua9.elder_rua9_01.completed.includes('elder_initial'),'Conclusão persistente');check(saved.narrative.maps.rua9.elder_rua9_01.choices.elder_initial_question==='services','Escolha persistente');
 api.session.setPower(true);api.interact();check(ns.active&&ns.dialogue.view().text!==offText,'Diálogo energético alternativo');terminalKey('Escape');api.save();await api.start(false);check(api.game.cityPowered&&JSON.parse(revised.memory.get(api.session.saveKey)).narrative.maps.rua9.elder_rua9_01.completed.includes('elder_initial'),'Continuação narrativa');
 const exterior=JSON.stringify(api.session.npcs.snapshot().maps.rua9);await enter('mercado',28,10);const outsideSaved=JSON.stringify(ns.snapshot().maps.rua9);api.step(1.1);walk(6,6);api.interact();check(ns.active&&ns.dialogue.view().speaker==='Celina','Atendimento no mercado');await new Promise(r=>setTimeout(r,60));check(revised.doc.querySelector('#narrative-dialogue img').naturalWidth===96,'Retrato nativo');terminalKey('Escape');for(let n=0;n<180;n++)api.step(1/60);check(JSON.stringify(ns.snapshot().maps.rua9)===outsideSaved&&ns.diagnostics().activeMap==='mercado','NPCs inativos não devem executar rotinas');await exit(8,12);
 walk(12,11);const mobile=ns.actors.find(n=>n.behaviorId==='patrol'),start={x:mobile.x,y:mobile.y};for(let n=0;n<180;n++)api.step(1/60);check(Math.hypot(start.x-mobile.x,start.y-mobile.y)>10,'NPC caminhando');
 for(let attempt=0;attempt<10&&Math.hypot(api.game.player.x-mobile.x,api.game.player.y-mobile.y)>38;attempt++){const candidates=[];for(let y=9;y<14;y++)for(let x=10;x<16;x++)if(!api.collides(x*32+16,y*32+16))candidates.push({x,y,d:Math.hypot(x*32+16-mobile.x,y*32+16-mobile.y)});candidates.sort((a,b)=>a.d-b.d);walk(candidates[0].x,candidates[0].y);}
 api.interact();check(ns.active&&ns.dialogue.view().actor.id===mobile.id,'Interação com NPC móvel');terminalKey('Escape');shot(revised,'011-moradores-rua9');metrics.narrative={choices:true,energy:true,save:true,merchant:true,mobile:true,diagnostics:ns.diagnostics()};
});
await test('011: diálogo bloqueado em combate e prioridade exclusiva do computador Robot',async()=>{
 const ns=api.session.npcs;walk(15,11);const enemy=api.game.enemies.find(e=>!e.dead);check(enemy,'Inimigo preservado');const original={x:enemy.x,y:enemy.y};enemy.x=api.game.player.x+40;enemy.y=api.game.player.y;const invuln=api.game.player.invuln;api.interact();check(!ns.active&&api.game.player.invuln===invuln,'Diálogo não concede invulnerabilidade');Object.assign(enemy,original);
 walk(32,18);api.interact();check(api.terminal.active&&!ns.active,'Computador tem prioridade');typeProgram('Ro');terminalKey('KeyL');check(api.terminal.view().value==='R'&&!ns.active,'L preservado');terminalKey('Escape');metrics.narrative.safeCombat=true;
});
const performanceSamples=[];walk(15,11);api.render();for(const enabled of [false,true]){api.session.npcs.enabled=enabled;const samples=[];for(let repeat=0;repeat<5;repeat++){const start=performance.now();for(let n=0;n<20;n++)api.render();samples.push((performance.now()-start)/20);}samples.sort((a,b)=>a-b);performanceSamples.push({enabled,medianMs:samples[2],samples});}api.session.npcs.enabled=true;metrics.npcPerformance={render:performanceSamples,simulation:api.session.npcs.diagnostics(),camera:[api.game.camx,api.game.camy],lighting:api.map.lighting.settings};
window.blackoutScreenshotCases=['droide-consulta','computador-input','011-morador-dialogo','011-comerciante-dialogo','011-comerciante-energizado','011-tecnico-dialogo','011-trabalhador-dialogo'];
window.blackoutPrepareScreenshot=async name=>{
 revised.frame.style.cssText='position:absolute;left:0;top:0;width:1000px;height:850px;border:0;z-index:20';document.body.style.margin='0';
 if(name==='droide-consulta'){await fresh(revised);await enter('oficina_matteo',4,10);walk(4,20);api.interact();terminalKey('KeyE');}
 else if(name==='computador-input'){terminalKey('Escape');await exit(14,20);walk(18,11);talk('MAIA');walk(32,18);api.interact();typeProgram('Ro');}
 else if(name==='011-morador-dialogo'){terminalKey('Escape');walk(15,11);api.interact();terminalKey('KeyE');}
 else if(name==='011-comerciante-dialogo'){terminalKey('Escape');await enter('mercado',28,10);api.step(1.1);walk(6,6);api.interact();}
 else if(name==='011-comerciante-energizado'){terminalKey('Escape');api.session.setPower(true);api.interact();}
 else if(name==='011-tecnico-dialogo'){terminalKey('Escape');await exit(8,12);await enter('eletronica',33,10);api.step(1.1);walk(10,6);api.interact();}
 else{terminalKey('Escape');await exit(8,12);walk(32,18);api.interact();typeProgram('Robot');terminalKey('KeyE');await enter('deposito',52,10);api.step(1.1);const actor=api.session.npcs.actors[0];for(let attempt=0;attempt<12&&Math.hypot(api.game.player.x-actor.x,api.game.player.y-actor.y)>45;attempt++){const candidates=[];for(let y=1;y<api.map.height-1;y++)for(let x=1;x<api.map.width-1;x++)if(!api.collides(x*32+16,y*32+16))candidates.push({x,y,d:Math.hypot(x*32+16-actor.x,y*32+16-actor.y)});candidates.sort((a,b)=>a.d-b.d);walk(candidates[0].x,candidates[0].y);}api.interact();}
 api.render();await new Promise(r=>setTimeout(r,80));
};
out.dataset.metrics=JSON.stringify({...metrics,steps,loops:revised.loops,diagnostics:api.session.diagnostics()});out.textContent=results.join('\n')+'\n'+results.filter(s=>s.startsWith('PASS')).length+' passaram; '+results.filter(s=>s.startsWith('FAIL')).length+' falharam.';
})().catch(e=>document.querySelector('#results').textContent='FATAL: '+e.stack);
