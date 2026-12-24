/* Bridge between the map manager and the existing single-loop gameplay runtime. */
(function(root){'use strict';
async function create(b,pack,options={}){
 const adapter=root.BlackoutWorldMaps,io=root.BlackoutWorld.io(),catalog=adapter.catalog(await io.json(options.catalogFile||'maps.json'));
 const saveApi=options.saveKey?root.BlackoutWorldState.scoped(options.saveKey):root.BlackoutWorldState;
 const legacyEntry=catalog.maps.get('rua9')?.kind==='artistic',rua=legacyEntry?b.context():null;
 const narrative=options.narrative?await root.BlackoutNarrative.create({game:b.game,host:document.querySelector('#screen'),clearInput:b.clearInput,toast:b.toast,save:()=>{try{save();}catch(e){b.toast(e.message);}}},io,catalog):null;
 if(rua){const links=adapter.objects(await io.json(catalog.maps.get('rua9').connections),catalog.maps.get('rua9'),catalog);rua.entities=links;rua.arrivals=adapter.arrivals(links,catalog.maps.get('rua9'),rua.map.collision);}
 let states=Object.create(null),busy=false,fade=0,stage='',elapsed=0,ready=false,error=null,work=null,cooldown=0,restoring=false;
 const defaults=new Map();let extension=null;
 function remember(c){defaults.set(c.id||'rua9',c.map.entities.map(e=>({id:e.id,open:e.open,on:e.on,collected:e.collected})));}
 if(rua){remember(rua);if(narrative){await narrative.prepare(rua,catalog.maps.get('rua9'));narrative.activate(rua);}}
 function snapshot(){const g=b.game(),c=manager.active;if(restoring||!c||!g)return;const entities=Object.create(null);if(legacyEntry&&c.id==='rua9'){
  for(const e of c.map.entities){if(e.type==='gate')entities[e.id]={open:g.gateOpen};if(e.type==='switch')entities[e.id]={on:g.gateOpen};if(e.type==='archive')entities[e.id]={collected:g.archive};if(e.type==='cell')entities[e.id]={collected:!!g.upgrades};if(['drone','dog','humanoid'].includes(e.type))entities[e.id]={dead:g.dead.includes(e.saveId)};}
 }else for(const e of c.map.entities){if(c.id==='docas_ferrugem'&&Number.isInteger(e.saveId))entities[e.id]={dead:g.dead.includes(e.saveId)};if(e.type==='door')entities[e.id]={open:e.open};if(e.type==='toggle')entities[e.id]={on:e.on};if(e.type==='collectible')entities[e.id]={collected:e.collected};}
 if(c.droid)entities[c.droid.id]=c.droid.snapshot();
 states[c.id]={entities,checkpoint:{...g.checkpoint}};
 }
 function dockFloor(c,p){
  if(c.id!=='docas_ferrugem'||adapter.free(c.map.collision,p.x,p.y))return p;
  const origin=c.arrivals.get('entrada'),queue=[[Math.floor(origin.x/32),Math.floor(origin.y/32)]],seen=new Set();
  let best=origin,distance=Infinity;
  for(let i=0;i<queue.length;i++){
   const [x,y]=queue[i],key=y*c.map.width+x;
   if(x<0||x>=c.map.width||y<0||y>=c.map.height||seen.has(key)||c.map.collision[y][x])continue;
   seen.add(key);const point={x:x*32+16,y:y*32+16},d=Math.hypot(point.x-p.x,point.y-p.y);
   if(d<distance){best=point;distance=d;}
   queue.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
  }
  return {x:best.x,y:best.y};
 }
 function validateState(c){const s=states[c.id];if(!s)return;for(const id of Object.keys(s.entities))if(!c.map.entities.some(e=>e.id===id))throw Error('Identidade persistente ausente: '+id);if(s.checkpoint && c.id==='docas_ferrugem')s.checkpoint=dockFloor(c,s.checkpoint);if(s.checkpoint&&!adapter.free(c.map.collision,s.checkpoint.x,s.checkpoint.y))throw Error('Checkpoint bloqueado');if(c.droid){const r=s.entities[c.droid.id];if(r&&!c.droid.free(r.x??c.droid.dock.x,r.y??c.droid.dock.y))throw Error('Posição salva do droide bloqueada');}}
 function legalPosition(c,p,s,legacyGate=false){const gate=c.map.entities.find(e=>e.type==='gate'),gateOpen=legacyGate||s?.entities[gate?.id]?.open;return [[p.x-10,p.y-9],[p.x+10,p.y-9],[p.x-10,p.y+9],[p.x+10,p.y+9]].every(([x,y])=>{const tx=Math.floor(x/32),ty=Math.floor(y/32),row=c.map.collision[ty];if(!row||tx<0||tx>=c.map.width)return false;if(row[tx]&&!(gate&&gateOpen&&Math.floor(gate.x/32)===tx&&Math.floor(gate.y/32)===ty))return false;return !c.map.entities.some(e=>e.type==='door'&&(s?.entities[e.id]?.open??e.open)===false&&Math.floor(e.x/32)===tx&&Math.floor(e.y/32)===ty);});}
 function restore(c,g){const s=states[c.id];for(const v of defaults.get(c.id)||[]){const e=c.map.entities.find(e=>e.id===v.id);for(const key of ['open','on','collected'])if(v[key]!==undefined)e[key]=v[key];}g.dead=[];const previousGate=g.gateOpen;g.gateOpen=legacyEntry&&c.id==='rua9'?false:previousGate;
 for(const e of c.map.entities){const v=s?.entities[e.id];if(!v)continue;if(e.type==='gate')g.gateOpen=!!v.open;if(['drone','dog','humanoid'].includes(e.type)&&v.dead){g.dead.push(e.saveId);const enemy=g.enemies.find(a=>a.id===e.saveId);if(enemy)enemy.dead=true;}if(!legacyEntry||c.id!=='rua9')Object.assign(e,v);}
 if(c.droid)c.droid.restore(s?.entities[c.droid.id]);
 if(s?.checkpoint)g.checkpoint={...s.checkpoint};
 }
 const manager=root.BlackoutWorld.create({catalog,async load(d){
  if(legacyEntry&&d.id==='rua9'){rua.map.lighting=root.BlackoutLighting.create({map:rua.map,graphics:rua.graphics,assets:b.assets(),pack});return rua;}
  const c=await adapter.residential(d,catalog,io);c.id=d.id;
  if(options.craneEncounter && d.id==='docas_ferrugem'){
   const anchor=c.entities.find(e=>e.id==='area_guindaste_reservada');
   if(!anchor)throw Error('Âncora de Guindaste-9 ausente nas Docas');
   c.map.craneSite={x:anchor.x,y:anchor.y,art:await root.BlackoutCraneNineArt.load({io})};

  }
  if(d.id==='oficina_matteo'){if(!root.BlackoutWorkshopDroid)throw Error('Módulo do droide indisponível');c.droid=root.BlackoutWorkshopDroid.create(c);c.map.workshopDroid=c.droid;}
  // Cache the presentation palette once; preserve the native T13 source atlas and alpha.
  const wall=c.graphics.catalog.find(t=>t.id==='lumen_interior_walls_13b');
  if(wall){const image=wall.image,canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);for(let n=0;n<pixels.data.length;n+=4)if(pixels.data[n+3]){pixels.data[n]=Math.min(255,pixels.data[n]*.65+118);pixels.data[n+1]=Math.min(255,pixels.data[n+1]*.65+121);pixels.data[n+2]=Math.min(255,pixels.data[n+2]*.65+125);}ctx.putImageData(pixels,0,0);for(const tile of c.graphics.catalog)if(tile.id===wall.id)tile.image=canvas;}
  const localPack={config:{...pack.config,rules:[...pack.config.rules,...c.lights.rules],dustCells:[],settings:{...pack.config.settings,...d.lighting}},images:{...pack.images,...c.masks}};
  c.map.lighting=root.BlackoutLighting.create({map:c.map,graphics:c.graphics,assets:b.assets(),pack:localPack});remember(c);if(narrative)await narrative.prepare(c,d);return c;
 },activate(c,point,previous){validateState(c);narrative?.validateContext(c);if(previous&&!restoring){snapshot();narrative?.snapshot();}const old=b.game(),settings=previous?.map.lighting?.settings;b.activate(c);const g=b.game();for(const key of ['phase','gateOpen','upgrades','archive','complete','time','playing','cityPowered'])if(old)g[key]=old[key];if(old)Object.assign(g.player,old.player);restore(c,g);narrative?.activate(c);g.player.x=point.x;g.player.y=point.y;g.player.dir=point.direction;g.player.invuln=g.time+.4;g.ion.x=point.x+point.ionX;g.ion.y=point.y+point.ionY;g.checkpoint=states[c.id]?.checkpoint||{x:point.x,y:point.y};if(settings)c.map.lighting?.configure({enabled:settings.enabled,quality:settings.quality,reducedMotion:settings.reducedMotion});c.map.lighting?.reset?.();previous?.map.lighting?.reset?.();previous?.droid?.silence();root.blackoutLighting=c.map.lighting;b.clearInput();refreshPower();}});
 if(rua)manager.seed('rua9',rua);else await manager.enter(catalog.initial,catalog.maps.get(catalog.initial).arrivals[0]);
 b.game().cityPowered=false;
 function refreshPower(){for(const e of b.context().map.entities||[])if(e.controlsPower){e.on=!!b.game().cityPowered;e.state=e.on?'on':'off';}const button=document.querySelector('#world-power');if(button){button.textContent=b.game().cityPowered?'ENERGIA LIGADA':'APAGÃO';button.setAttribute('aria-pressed',String(!!b.game().cityPowered));}}
 function setPower(value,persist=true){if(typeof value!=='boolean')throw Error('Estado de energia inválido');if(busy&&persist)return;b.game().cityPowered=value;manager.active.map.lighting?.reset?.();refreshPower();if(persist&&b.game().playing)save();}
 function stored(){snapshot();const g=b.game(),p=g.player;return {version:2,activeMap:manager.active.id,player:{x:p.x,y:p.y,hp:p.hp,maxhp:p.maxhp,dir:p.dir,mode:p.mode},ion:{x:g.ion.x,y:g.ion.y},global:{phase:g.phase,upgrades:g.upgrades,archive:g.archive,complete:g.complete,cityPowered:!!g.cityPowered},maps:states,...(extension?.snapshot()||{}),...(narrative?{narrative:narrative.snapshot()}:{}),stamp:Date.now()};}
 function save(){if(busy)throw Error('Aguarde a transição para salvar');saveApi.write(localStorage,stored(),catalog);}
 async function start(fresh){if(busy)return;const previousStates=states,previousNarrative=narrative?.snapshot();busy=true;restoring=true;b.clearInput();try{
  const record=fresh?null:saveApi.read(localStorage,catalog);narrative?.restore(record?.save?.narrative);let target=catalog.initial,c;
  if(!fresh&&!record)throw Error('Nenhum salvamento encontrado');
  if(record?.legacy&&!legalPosition(rua,record.legacy.player,null,record.legacy.gateOpen))throw Error('Posição do salvamento anterior bloqueada');
  if(record?.save){target=record.save.activeMap;c=await manager.prepare(target);states=record.save.maps;validateState(c);narrative?.validateContext(c);if(target==='docas_ferrugem'){
   const p=record.save.player,point=dockFloor(c,p);
   if(point!==p){Object.assign(p,point);Object.assign(record.save.ion,{x:p.x+20,y:p.y-16});}
  }if(!legalPosition(c,record.save.player,states[target]))throw Error('Posição salva bloqueada');}
  states=Object.create(null);await manager.enter(catalog.initial,catalog.maps.get(catalog.initial).arrivals[0]);b.startBase(fresh);states=record?.save?.maps||Object.create(null);
  if(record?.save){if(legacyEntry){const gate=rua.map.entities.find(e=>e.type==='gate');b.game().gateOpen=!!states.rua9?.entities?.[gate?.id]?.open;}await manager.enter(target,catalog.maps.get(target).arrivals[0]);for(const key of ['x','y','hp','maxhp','dir','mode'])b.game().player[key]=record.save.player[key];b.game().ion.x=record.save.ion.x;b.game().ion.y=record.save.ion.y;for(const key of ['phase','upgrades','archive','complete'])b.game()[key]=record.save.global[key];}
  else if(record?.legacy){const s=record.legacy;Object.assign(b.game().player,s.player);for(const key of ['phase','gateOpen','archive','upgrades','complete','dead'])b.game()[key]=s[key];b.game().enemies.forEach(e=>e.dead=s.dead.includes(e.id));saveAfterMigration();}
  setPower(record?.save?.global.cityPowered??false,false);
 }catch(e){states=previousStates;if(narrative)narrative.restore(previousNarrative);b.toast(e.message);throw e;}finally{busy=false;restoring=false;}}
 function saveAfterMigration(){restoring=false;snapshot();saveApi.write(localStorage,stored(),catalog);restoring=true;}
 function travel(portal){if(busy||cooldown>0||!portal.enabled)return;busy=true;stage='out';fade=0;elapsed=0;ready=false;error=null;b.clearInput();work=manager.prepare(portal.targetMap).then(()=>{ready=true;},e=>{error=e;ready=true;});work.portal=portal;}
 function tick(dt){cooldown=Math.max(0,cooldown-dt);if(!stage)return;const duration=catalog.transitionMs/1000||.001;elapsed+=dt;if(stage==='out'){fade=Math.min(1,elapsed/duration);if(fade===1&&ready){if(error){stage='in';elapsed=0;b.toast('Não foi possível carregar o destino: '+error.message);return;}stage='loading';const p=work.portal;manager.enter(p.targetMap,p.targetSpawn).catch(e=>{error=e;}).finally(()=>{if(error)b.toast('Transição cancelada: '+error.message);stage='in';elapsed=0;});}}else if(stage==='in'){fade=Math.max(0,1-elapsed/duration);if(!fade){stage='';busy=false;cooldown=.35;b.clearInput();}}}
 function interact(){if(busy)return true;const g=b.game(),c=manager.active,p=g.player;
  const portal=c.entities.filter(e=>e.type==='portal'&&e.enabled&&Math.hypot(e.x-p.x,e.y-p.y)<58).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(portal){if(portal.requiresPower&&!g.cityPowered){b.toast('Entrada industrial sem energia. Ative o painel de manutenção ou o controle ENERGIA.');return true;}travel(portal);return true;}
  if(!c.map.interior)return narrative?.interact()||false;
  if(c.droid&&Math.hypot(c.droid.entity.x-p.x,c.droid.entity.y-p.y)<72){const toggle=()=>{const on=c.droid.toggle();if(on)root.BlackoutWorkshopDroid.playActivation();b.toast(on?'Droide ligado — E para desligar. Sinal sonoro a cada 30 segundos.':'Droide desligado');save();};if(b.openDroid)b.openDroid(c.droid.entity.on,toggle);else toggle();return true;}
  const e=c.map.entities.filter(e=>['door','toggle','collectible','checkpoint','poi'].includes(e.type)&&!e.collected&&Math.hypot(e.x-p.x,e.y-p.y)<54).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  if(!e){if(narrative?.interact())return true;b.toast(c.map.exploration?'Exploração 010 — E nas entradas, painéis e pontos de interesse':'Residência demonstrativa — E nas portas e objetos');return true;}
  if(e.type==='poi'){b.toast(e.label);return true;}
  if(e.type==='checkpoint'){g.checkpoint={x:e.x,y:e.y};b.toast(e.label||'Ponto de retorno atualizado');save();return true;}
  if(e.type==='door'){if(e.open&&(Math.abs(p.x-e.x)<25&&Math.abs(p.y-e.y)<25||c.map.humans?.some(n=>n.enabled&&Math.abs(n.x-e.x)<25&&Math.abs(n.y-e.y)<25))){b.toast('Afaste-se da passagem para fechar a porta');return true;}e.open=!e.open;e.changedAt=g.time;}
  if(e.type==='toggle'){if(e.controlsPower){setPower(!g.cityPowered);e.on=g.cityPowered;}else e.on=!e.on;e.state=e.on?'on':'off';b.toast(e.controlsPower?(g.cityPowered?'Energia restabelecida para avaliação':'Apagão ativado para avaliação'):e.on?'Equipamento ligado':'Equipamento desligado');}
  if(e.type==='collectible'){e.collected=true;if(e.reward==='pulse_upgrade'){g.upgrades=1;b.toast('Célula de pulso recuperada: melhoria do PEM');}else b.toast('Caixa pessoal examinada — estado local preservado');}save();return true;
 }
 return {attachExtension(value){if(extension)throw Error('Session extension already attached');extension=value;},start,save,interact,tick,travel,setPower,animate(dt){manager.active.droid?.update(dt,b.game().player);narrative?.update(dt);},npcs:narrative,saveKey:saveApi.KEY,get powered(){return !!b.game().cityPowered;},hint(){if(busy)return 'TRANSIÇÃO DE CENÁRIO';const p=b.game().player,droid=manager.active.droid;if(droid&&Math.hypot(droid.entity.x-p.x,droid.entity.y-p.y)<72)return 'E · DROIDE: CONSULTAR / LIGAR';const e=manager.active.entities.find(e=>e.type==='portal'&&e.enabled&&Math.hypot(e.x-p.x,e.y-p.y)<58);return e?'E · '+catalog.maps.get(e.targetMap).name:narrative?.hint()||'';},get busy(){return busy;},get fade(){return fade;},manager,catalog,diagnostics(){return {...manager.diagnostics(),images:io.imageCount,busy,cityPowered:!!b.game().cityPowered,states,npcs:narrative?.diagnostics()};}};
}
root.BlackoutWorldSession={create};
})(globalThis);
