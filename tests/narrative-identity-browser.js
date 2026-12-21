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
 const hook='return {boot,start,step,render,frame,interact,nextDialogue,save,emp,laser,attack,collides,solidTile,pressed,get game(){return game},get map(){return map},get graphics(){return graphics},get session(){return worldSession},get terminal(){try{return programmingUI}catch{return null}}};';
 const code=codeFiles.at(-1).replace('\nboot();','\n'+hook).trim().replace(/;$/,'');const api=win.Function('requestAnimationFrame','return ('+code+');')(()=>{loops++;return 0;});await api.boot();check(api.session,'Boot '+page+': '+doc.querySelector('.sub').textContent);
 return {api,frame,doc,memory,canvas:doc.querySelector('canvas'),get loops(){return loops;}};
}
const revised=await runtime('definitive.html'),api=revised.api;let steps=0;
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

const catalog=JSON.parse(await get('assets/world/narrative/dialogues.json')),ns=api.session.npcs,canonical=JSON.parse(await get('tests/fixtures/maia_011_canonical.json'));
const identities=Object.values(catalog.identities),errors=[];revised.frame.contentWindow.addEventListener('error',e=>errors.push(e.message));
function choose(id){const d=ns.dialogue,index=d.view().choices.findIndex(c=>c.id===id);check(index>=0,'Escolha ausente '+id);for(let tries=0;tries<12&&d.view().selected!==index;tries++)terminalKey('ArrowDown');check(d.view().selected===index,'Selecao por teclado nao avancou '+JSON.stringify(d.view()));terminalKey('KeyE');}
function near(id){const n=ns.actors.find(n=>n.id===id);check(n,'Ator ausente '+id);const g=api.game;g.player.attackAt=-100;g.player.laserAt=-100;const cells=[];for(let y=0;y<api.map.height;y++)for(let x=0;x<api.map.width;x++){const px=x*32+16,py=y*32+16;if(!api.collides(px,py)&&Math.hypot(px-n.x,py-n.y)<60)cells.push({x:px,y:py,d:Math.hypot(px-n.x,py-n.y)});}cells.sort((a,b)=>a.d-b.d);check(cells.length,'Aproximacao');Object.assign(g.player,{x:cells[0].x,y:cells[0].y});}
function open(id){near(id);api.interact();check(ns.active&&ns.dialogue.view().actor.id===id,'Conversa incorreta '+id);}
await test('Maia canonica preservada, primeira missao e droide/computador Robot',async()=>{
 await fresh(revised);near('npc');api.interact();check(revised.doc.querySelector('#dialogue-text').textContent===canonical.maia_initial.nodes[0].text,'Primeira fala canonica');for(let i=0;i<4;i++)api.nextDialogue();check(api.game.phase===1,'Missao inicial');
 open('npc');terminalKey('KeyE');choose('access');check(ns.dialogue.view().text===canonical.maia_repeat.nodes[0].text,'Orientacao canonica');terminalKey('Escape');
 await enter('oficina_matteo',4,10);walk(4,20);api.interact();check(api.terminal.view().mode==='droid','Droide');terminalKey('KeyE');check(api.terminal.view().code==='let Robot = true;','Robot preservado');terminalKey('Escape');await exit(14,20);
 walk(32,18);api.interact();typeProgram('Robot');check(api.game.gateOpen&&api.game.phase===2,'Barreira Robot');terminalKey('KeyE');metrics.robot=true;
});
await test('vozes individuais, respostas especificas, primeiro contato e retorno na Rua 9',async()=>{
 api.session.setPower(false);metrics.voices=[];const enemies=api.game.enemies.map(e=>({e,x:e.x,y:e.y}));for(const {e} of enemies){e.x=9999;e.y=9999;}api.game.bullets=[];
 for(const p of identities.filter(p=>p.map==='rua9'&&p.id!=='npc')){open(p.id);check(ns.dialogue.view().speaker===p.name,'Nome individual');const intro=ns.dialogue.view().text;terminalKey('KeyE');choose('services');const answer=ns.dialogue.view().text;terminalKey('KeyE');choose('more');choose('energy');const second=ns.dialogue.view().text;check(answer!==second,'Resposta generica');terminalKey('Escape');open(p.id);check(ns.dialogue.view().text!==intro,'Repetiu introducao');terminalKey('Escape');metrics.voices.push({id:p.id,name:p.name,intro,answer,second});}
 for(const {e,x,y} of enemies)Object.assign(e,{x,y});check(new Set(metrics.voices.map(v=>v.answer)).size===4,'Vozes repetidas');
});
await test('contextos depois do contato: apagao, energia, barreira e Registro 19-A sem antecipacao',async()=>{
 // Controlled context fixtures exercise every branch without replaying the full campaign.
 near('elder_rua9_01');api.game.gateOpen=false;api.game.phase=1;api.game.archive=false;api.session.setPower(false);open('elder_rua9_01');terminalKey('KeyE');check(!ns.dialogue.view().choices.some(c=>c.id==='archive'||c.id==='gate_progress'),'Antecipacao');terminalKey('Escape');
 api.session.setPower(true);open('elder_rua9_01');check(ns.dialogue.view().text===catalog.dialogues.elder_initial.nodes.find(n=>n.id==='on').text,'Energia ignorada apos contato');terminalKey('Escape');
 api.game.gateOpen=true;api.game.phase=2;open('elder_rua9_01');check(ns.dialogue.view().text===catalog.dialogues.elder_initial.nodes.find(n=>n.id==='gate').text,'Barreira ignorada');terminalKey('Escape');
 api.game.archive=true;api.game.phase=3;open('elder_rua9_01');check(ns.dialogue.view().text===catalog.dialogues.elder_initial.nodes.find(n=>n.id==='archive').text,'Registro ignorado');terminalKey('Escape');
 metrics.contexts={fixture:true,energy:true,gate:true,archive:true};
});
await test('salvar e continuar preservam contato, assuntos, escolhas e conclusao',async()=>{
 open('elder_rua9_01');terminalKey('KeyE');choose('services');terminalKey('KeyE');choose('more');choose('energy');terminalKey('KeyE');choose('leave');terminalKey('KeyE');api.save();
 const saved=ns.snapshot().maps.rua9.elder_rua9_01;check(saved.completed.includes('elder_initial'),'Conclusao');check(saved.choices.elder_initial_question_services==='services'&&saved.choices.elder_initial_question_energy==='energy','Assuntos perdidos');check(saved.seen.includes('elder_initial_archive'),'Contexto nao salvo');
 await api.start(false);check(equal(ns.snapshot().maps.rua9.elder_rua9_01,saved),'Save perdeu memoria');open('elder_rua9_01');check(!ns.dialogue.view().text.includes('Pode me chamar'),'Reapresentacao');terminalKey('Escape');metrics.persistence=true;
});
await test('comerciante, tecnico e trabalhador mantem conversa e identidade por mapa',async()=>{
 metrics.interiors=[];
 for(const [map,x,y,ex,ey] of [['mercado',28,10,8,12],['eletronica',33,10,8,12],['deposito',52,10,10,14]]){await enter(map,x,y);const p=identities.find(p=>p.map===map);open(p.id);check(ns.dialogue.view().speaker===p.name,'Identidade interior');terminalKey('KeyE');choose('services');const text=ns.dialogue.view().text;check(text===catalog.dialogues[p.dialogue].nodes.find(n=>n.id==='services').text,'Conversa de outro personagem');terminalKey('Escape');api.save();await api.start(false);open(p.id);check(!ns.dialogue.view().text.includes(p.name+'.'),'Intro repetida apos save');terminalKey('Escape');metrics.interiors.push({map,id:p.id,text});await exit(ex,ey);}api.save();
});
await test('saves anteriores sem memoria, bloqueio em combate e entrada real sem erros',async()=>{
 const record=JSON.parse(revised.memory.get(api.session.saveKey));for(const actors of Object.values(record.narrative.maps))for(const actor of Object.values(actors))delete actor.seen;revised.memory.set(api.session.saveKey,JSON.stringify(record));await api.start(false);open('elder_rua9_01');check(!ns.dialogue.view().text.includes('Pode me chamar'),'Migracao de contato');terminalKey('Escape');
 near('elder_rua9_01');const enemy=api.game.enemies.find(e=>!e.dead),original={x:enemy.x,y:enemy.y};enemy.x=api.game.player.x+40;enemy.y=api.game.player.y;api.interact();check(!ns.active,'Conversa em combate');Object.assign(enemy,original);check(errors.length===0,'Erros de runtime '+errors);check(revised.loops===1,'RAF adicional');const real=document.createElement('iframe');real.src='/definitive.html';real.style.cssText='position:absolute;left:-10000px;width:1000px;height:850px';document.body.append(real);
 try{let actual;for(let i=0;i<500;i++){await new Promise(r=>setTimeout(r,10));actual=real.contentWindow.blackoutWorld;if(actual)break;}check(actual,'Entrada normal nao carregou');const actualErrors=[];real.contentWindow.addEventListener('error',e=>actualErrors.push(e.message));
 const prior=structuredClone(record);prior.player.x=496;prior.player.y=368;real.contentWindow.localStorage.setItem(actual.saveKey,JSON.stringify(prior));await actual.start(false);
 const key=code=>{real.contentWindow.dispatchEvent(new real.contentWindow.KeyboardEvent('keydown',{code,bubbles:true}));real.contentWindow.dispatchEvent(new real.contentWindow.KeyboardEvent('keyup',{code,bubbles:true}));};
 key('KeyE');check(actual.npcs.active&&actual.npcs.dialogue.view().speaker==='Seu Artur','Entrada normal nao abriu conversa');key('KeyE');key('ArrowDown');key('KeyE');check(actual.npcs.dialogue.view().text===catalog.dialogues.elder_initial.nodes.find(n=>n.id==='services').text,'Resposta na entrada normal');key('Escape');actual.save();const persisted=JSON.parse(real.contentWindow.localStorage.getItem(actual.saveKey));check(persisted.narrative.maps.rua9.elder_rua9_01.choices.elder_initial_question_services==='services','Persistencia na entrada normal');check(actualErrors.length===0,'Erro na entrada normal');metrics.normalEntry={realRAF:true,keyboard:true,persisted:true,errors:actualErrors};
 }finally{real.remove();}metrics.compatibility=true;
});
window.blackoutScreenshotCases=results.some(s=>s.startsWith('FAIL'))?[]:['011-vozes-artur','011-vozes-celina'];
window.blackoutPrepareScreenshot=async name=>{ns.cancel();revised.frame.style.cssText='position:absolute;left:0;top:0;width:1000px;height:850px;border:0;z-index:20';document.body.style.margin='0';if(name.endsWith('artur')){open('elder_rua9_01');terminalKey('KeyE');}else{await enter('mercado',28,10);open('merchant_rua9_01');terminalKey('KeyE');}await new Promise(r=>setTimeout(r,2900));api.frame(performance.now());await new Promise(r=>setTimeout(r,80));};
out.dataset.metrics=JSON.stringify({...metrics,steps,errors});out.textContent=results.join('\n')+'\n'+results.filter(s=>s.startsWith('PASS')).length+' passaram; '+results.filter(s=>s.startsWith('FAIL')).length+' falharam.';
})().catch(e=>document.querySelector('#results').textContent='FATAL: '+e.stack);
