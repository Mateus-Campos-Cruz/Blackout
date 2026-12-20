/* Exercise both actual entry documents and the unmodified game runtime in isolated memory. */
(async()=>{
 'use strict';
 const result=document.querySelector('#results'),results=[],base=new URL('/',location.href).href;
 const check=(v,m)=>{if(!v)throw Error(m)},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const get=async p=>{const r=await fetch(p,{cache:'no-store'});check(r.ok,'HTTP '+r.status+' '+p);return r.text()};
 async function test(name,fn){try{await fn();results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:e.stack||String(e)})}result.textContent=results.map(t=>`${t.ok?'PASS':'FAIL'} ${t.name}${t.error?' '+t.error:''}`).join('\n')}
 const [officialHtml,artHtml,code]=await Promise.all(['/index.html','/artistic.html','/game.js'].map(get));
 const memory=new Map(),officialKey='blackout_lumen_v1',artKey='blackout_lumen_artistic_v1';
 async function runtime(html,fail){
  const frame=document.createElement('iframe');frame.style.cssText='position:absolute;left:-10000px;width:960px;height:576px';document.body.append(frame);
  const doc=frame.contentDocument;doc.open();doc.write(html.replace('<head>',`<head><base href="${base}">`).replace(/<script[\s\S]*?<\/script>/g,''));doc.close();
  frame.contentWindow.confirm=()=>true;
  // Preserve the pre-009 campaign regression host; world traversal has its own real-browser suite.
  delete doc.documentElement.dataset.blackoutWorld;
  const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v))};
  const hook='return {boot,start,step,render,interact,nextDialogue,emp,laser,attack,dodge,save,restore,solidTile,collides,pressed,get game(){return game},get map(){return map}};';
  check(code.includes('\nboot();'),'ponto de instrumentação mudou');
  const instrumented=code.replace('\nboot();','\n'+hook).trim().replace(/;$/,'');
  const adapter={load:(source)=>BlackoutMaps.load(source,{baseUrl:base}),loadArtistic:()=>fail?Promise.reject(Error('falha controlada')):BlackoutMaps.loadArtistic({baseUrl:base}),isValidatedImageDescriptor:BlackoutMaps.isValidatedImageDescriptor};
  const api=frame.contentWindow.Function('localStorage','requestAnimationFrame','BlackoutMaps','BlackoutCollision','BlackoutTilesetImages','location',`return (${instrumented});`)(storage,()=>0,adapter,BlackoutCollision,BlackoutTilesetImages,{search:''});
  frame.contentWindow.BlackoutLighting=window.BlackoutLighting;
  await api.boot();return {frame,doc,api,canvas:doc.querySelector('canvas')};
 }
 const shot=(r,name)=>{r.api.render();const img=document.createElement('img');img.hidden=true;img.id='evidence-'+name;img.src=r.canvas.toDataURL('image/png');document.body.append(img)};
 function fresh(r){r.api.start(true);for(let i=0;i<5;i++)r.api.nextDialogue();return r.api.game}
 const a=await runtime(artHtml),o=await runtime(officialHtml);
 await test('duas páginas carregam mapas distintos e mantêm física idêntica',()=>{
  check(a.doc.querySelector('#save-state').textContent==='SISTEMA PRONTO','artístico: '+a.doc.querySelector('#title-overlay .sub').textContent);check(o.doc.querySelector('#save-state').textContent==='SISTEMA PRONTO','oficial');
  check(a.doc.querySelector('#continue-game').disabled&&o.doc.querySelector('#continue-game').disabled,'save ausente');
  check(a.api.map.graphicLayers[0].tiles[12][10]!==o.api.map.graphicLayers[0].tiles[12][10],'terrain igual');
  check(equal(a.api.map.collision,o.api.map.collision),'máscara');
  check(a.doc.querySelector('.tag').textContent.includes('EXPERIMENTAL'),'identificação ausente');
  check(!o.doc.querySelector('.tag').textContent.includes('EXPERIMENTAL'),'identificação oficial');
 });
 await test('falha artística mantém controles desabilitados sem fallback',async()=>{
  const r=await runtime(artHtml,true);try{check(r.doc.querySelector('#save-state').textContent==='ERRO NO CARREGAMENTO','erro ausente');check(r.doc.querySelector('#new-game').disabled&&r.doc.querySelector('#continue-game').disabled,'controle habilitado')}finally{r.frame.remove()}
 });
 await test('saves isolados, nova partida e dados inválidos',()=>{
  const marker='{"version":1,"phase":3,"archive":true,"gateOpen":true,"player":{"x":1200,"y":592},"dead":[]}';
  memory.set(officialKey,marker);memory.set(artKey,'{inválido');
  a.doc.querySelector('#new-game').click();check(memory.get(officialKey)===marker,'alterou oficial');
  check(JSON.parse(memory.get(artKey)).version===1,'save artístico ausente');const artistic=memory.get(artKey);
  o.doc.querySelector('#new-game').click();check(memory.get(artKey)===artistic,'alterou artístico');
  memory.set(officialKey,'inválido');a.api.start(false);check(a.api.game.phase===0,'usou save oficial');
  memory.set(artKey,'inválido');o.api.start(false);check(o.api.game.phase===0,'usou save artístico');
  memory.clear();
 });
 await test('campanha artística a pé, combate, PEM, laser, save e continuação',()=>{
  const g=fresh(a),api=a.api;let frames=0;
  const context=a.canvas.getContext('2d'),draw=context.drawImage,seen=new Map();
  context.drawImage=function(image,...args){
    if(image.src?.includes('/environment/'))seen.set(image.src.split('/').pop(),args[0]);
    return draw.call(this,image,...args);
  };
  function verify(name,expected,offset){
    seen.clear();shot(a,name);
    check(seen.has(expected+'.png')&&(offset===undefined||seen.get(expected+'.png')===offset),name+' '+expected);
  }
  verify('nova-partida','lumen_t11_checkpoint_activation',0);
  function walk(axis,cell){const target=(cell+.5)*32,state=api.game,p=state.player,key=axis==='x'?'KeyD':'KeyS';
   const near=r=>state.enemies.some(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<r);
   api.pressed.add(key);try{for(let i=0;p[axis]<target-1.4&&i<500;i++){api.step(1/60);frames++;check(!api.collides(p.x,p.y),'colisão');if(near(70))api.attack();if((state.gateOpen||p.x<880)&&near(250))api.laser()}}finally{api.pressed.delete(key)}
   check(Math.abs(p[axis]-target)<1.5,'rota '+axis+cell);
  }
  function talk(speaker){api.interact();check(a.doc.querySelector('#speaker').textContent===speaker,'diálogo '+speaker);for(let i=0;i<4;i++)api.nextDialogue()}
  walk('x',18);verify('exploracao','lumen_t11_checkpoint_activation',256);api.interact();check(a.doc.querySelector('#speaker').textContent==='MAIA','Maia');shot(a,'maia');for(let i=0;i<4;i++)api.nextDialogue();check(g.phase===1,'fase 1');
  walk('y',18);walk('x',33);check(g.dead.length&&g.player.laserAt>=0&&api.solidTile(34,18),'combate ou barreira');verify('combate','lumen_int_03_available');
  api.emp();verify('pem','lumen_t11_terminal_processing',0);for(let i=0;i<100&&g.time-g.player.laserAt<1.5;i++)api.step(1/60);check(g.gateStun>g.time&&!g.gateOpen,'PEM');api.laser();check(g.phase===2&&g.gateOpen,'interruptor');verify('portao-aberto','lumen_int_03_success');
  shot(a,'acesso-liberado');walk('x',42);walk('y',30);walk('x',45);talk('REGISTRO 19-A');check(g.phase===3,'registro');
  api.start(false);const resumed=api.game;check(resumed.phase===3&&resumed.archive&&resumed.gateOpen,'restauração');shot(a,'continuacao');
  walk('y',35);walk('x',59);talk('ÍON');check(resumed.phase===4&&resumed.complete,'conclusão');verify('conclusao','lumen_int_05_active');context.drawImage=draw;
  api.start(false);check(api.game.complete&&api.game.phase===4,'save final');
  check(frames===833,'quadros observados: '+frames);result.dataset.frames=frames;
 });
 await test('reabrir entrada restaura o save experimental isolado',async()=>{
  const before=memory.get(artKey),r=await runtime(artHtml);try{
   check(!r.doc.querySelector('#continue-game').disabled,'continuação indisponível');r.doc.querySelector('#continue-game').click();
   check(r.api.game.phase===4&&r.api.game.complete&&r.api.game.gateOpen,'restauração após reinicialização');
   check(memory.get(artKey)===before,'save modificado na leitura');
  }finally{r.frame.remove()}
 });
 // Inspect device poses in a separate session, keeping the walked campaign intact.
 await test('estados T11 no Canvas e passagem lateral',()=>{
  const g=fresh(a),api=a.api,ctx=a.canvas.getContext('2d'),draw=ctx.drawImage;
  const images=new Map();
  ctx.drawImage=function(im,...args){if(im.src)images.set(im.src.split('/').pop(),args[0]);return draw.call(this,im,...args)};
  function pose(x,y,name){
    Object.assign(g.player,{x:x*32+16,y:y*32+16});g.ion.x=g.player.x+38;g.ion.y=g.player.y-44;
    images.clear();shot(a,name);
  }
  try{
    pose(57,36,'docas-bloqueadas');check(images.has('lumen_int_05_locked.png'),'sa?da bloqueada');
    pose(24,28,'melhoria');check(images.has('lumen_t11_collectible_indicator.png'),'indicador');
    api.interact();pose(24,28,'coleta');check(g.upgrades&&!images.has('lumen_t11_collectible_indicator.png'),'coleta');
    g.phase=1;pose(32,19,'fechado');api.emp();
    for(let n=0;n<9;n++)api.step(1/60);
    pose(32,19,'processando');check(images.get('lumen_t11_terminal_processing.png')===64,'segundo quadro');
    check(!api.solidTile(33,18)&&!api.solidTile(35,18)&&api.solidTile(34,18),'passagem fechada');
    api.laser();pose(32,19,'liberado');check(!api.solidTile(34,18)&&api.solidTile(34,17)&&api.solidTile(34,19),'passagem aberta');
    pose(44,31,'registro');pose(38,35,'sul');
    const retry=fresh(a);
    retry.phase=1;
    Object.assign(retry.player,{x:32.5*32,y:18.5*32});
    api.emp();
    check(retry.gateStun>retry.time,'janela de PEM ausente');
    for(let i=0;i<305;i++)api.step(1/60);
    images.clear();api.render();
    check(images.has('lumen_int_03_available.png')&&!images.has('lumen_t11_terminal_processing.png')&&api.solidTile(34,18),'fim do PEM');
  }finally{ctx.drawImage=draw}
 });
 await test('mapa ampliado e marcador continuam dinâmicos',()=>{fresh(a);a.api.render();shot(a,'minimapa');a.api.game.mapOpen=true;shot(a,'mapa-ampliado');a.api.game.mapOpen=false;check(a.api.map.graphicLayers[0].tiles.flat().length===2816,'dimensões')});
 await test('medição preliminar comparativa do renderizador',()=>{
  function measure(r){fresh(r);const c=r.canvas.getContext('2d'),draw=c.drawImage;let calls=0;c.drawImage=function(...args){calls++;return draw.apply(this,args)};const start=performance.now();try{for(let i=0;i<60;i++)r.api.render()}finally{c.drawImage=draw}return {ms:(performance.now()-start)/60,draws:calls/60}}
  result.dataset.performance=JSON.stringify({official:measure(o),artistic:measure(a)});
 });
 await test('iluminacao 008, HUD, qualidade e composicao nas regioes',async()=>{
  const g=fresh(a),api=a.api,engine=api.map.lighting,ctx=a.canvas.getContext('2d');
  check(engine&&!o.api.map.lighting,'isolamento da entrada');
  const timings={};
  function pixels(){return ctx.getImageData(0,0,960,576).data.slice()}
  function pose(x,y){Object.assign(g.player,{x:(x+.5)*32,y:(y+.5)*32});g.ion.x=g.player.x+38;g.ion.y=g.player.y-44;g.time=8;g.player.empAt=-10;g.player.laserAt=-10;g.ion.laserUntil=0;g.fx=[];g.bullets=[];check(!api.collides(g.player.x,g.player.y),'posicao de captura bloqueada '+x+','+y);}
  for(const [name,x,y] of [['residencial',10,12],['comercial',30,10],['industrial',53,10],['apagada',38,25]]){
    pose(x,y);engine.configure({enabled:false});shot(a,'008-'+name+'-antes');const before=pixels();
    engine.configure({enabled:true});for(let n=0;n<4;n++)api.render();shot(a,'008-'+name+'-depois');const after=pixels();
    {let sum=0;for(let i=0;i<960*72*4;i++)sum+=Math.abs(before[i]-after[i]);
    check(sum/(960*72*4)<.5,'HUD alterado '+name);
    for(const [x,y] of [[2,2],[220,34],[380,34],[510,34]])for(let c=0;c<3;c++)check(Math.abs(before[(y*960+x)*4+c]-after[(y*960+x)*4+c])<=2,'painel HUD '+name);}
    let changed=0,low=1,high=0;for(let i=960*72*4;i<after.length;i+=64){if(before[i]!==after[i])changed++;if(before[i]>20){const ratio=after[i]/before[i];low=Math.min(low,ratio);high=Math.max(high,ratio);}}
    check(changed>100&&high-low>.2,'luz localizada ausente '+name);
    const debug=engine.diagnostics();check(debug.lights>0&&debug.lights<=48,'limite de fontes');
    check(debug.visible.some(s=>s.key==='ion'&&s.x===g.ion.x),'luz de ?on');
    timings[name]={stats:debug};
  }
  pose(32,19);g.phase=1;engine.configure({enabled:true});api.emp();for(let n=0;n<8;n++)api.step(1/60);shot(a,'008-pem');
  check(engine.diagnostics().visible.some(s=>s.key==='emp'),'luz PEM');
  api.laser();api.step(1/60);shot(a,'008-laser');check(engine.diagnostics().visible.some(s=>s.key==='laser'),'luz laser');
  g.time+=2;shot(a,'008-terminal-sucesso');
  pose(49,19);g.phase=2;g.gateOpen=true;engine.configure({enabled:false});engine.configure({enabled:true});
  shot(a,'008-vapor-industrial');check(engine.diagnostics().particles>0&&engine.diagnostics().emissions>0,'atmosfera industrial');
  pose(13,30);engine.configure({enabled:false});engine.configure({enabled:true});api.render();shot(a,'008-reflexos');check(engine.diagnostics().reflections>0,'reflexos em materiais');
  pose(53,10);g.phase=3;
  for(const [mode,enabled,quality] of [['off',false,'high'],['high',true,'high'],['low',true,'low']]){
    engine.configure({enabled,quality});for(let i=0;i<10;i++)api.render();
    const values=[];for(let batch=0;batch<5;batch++){const t=performance.now();for(let n=0;n<20;n++)api.render();values.push((performance.now()-t)/20);}
    values.sort((a,b)=>a-b);timings[mode]={median:values[2],samples:values,stats:engine.diagnostics()};
  }
  check(timings.low.stats.lights<=24,'qualidade baixa');
  const saved=JSON.stringify(g);engine.configure({reducedMotion:true});api.render();check(engine.diagnostics().particles===0,'redu??o de movimento');check(JSON.stringify(g)===saved,'estado alterado pela luz');
  engine.configure({enabled:true,quality:'high',reducedMotion:false});
  pose(30,10);engine.configure({enabled:true,quality:'high',intensity:0,emissive:false,atmosphere:false,reflections:false});
  for(let i=0;i<3;i++)api.render();const noEmission=pixels();
  engine.configure({emissive:true});api.render();const withEmission=pixels();
  check(withEmission.some((v,i)=>i>960*72*4&&v>noEmission[i]+6),'emissividade independente ausente');
  engine.configure({intensity:1.6,atmosphere:true,reflections:true});
  const probe=document.createElement('canvas');probe.width=256;probe.height=128;
  const pc=probe.getContext('2d'),pack=await BlackoutLighting.load({baseUrl:base});
  const isolated={width:8,height:4,entities:[{type:'building',x:112,y:128,width:32,height:128}],
    graphicLayers:[{name:'terrain',tiles:Array.from({length:4},()=>Array(8).fill(0))},{name:'details',tiles:Array.from({length:4},()=>Array(8).fill(null))}],props:{gate:[99,99]}};
  const sim=BlackoutLighting.create({map:isolated,graphics:{catalog:[{id:'lumen_terrain_01',localId:0,image:{}}]},assets:{},pack,width:256,height:128});
  const state={camx:0,camy:0,time:1,gateOpen:true,checkpoint:{x:-999,y:-999},player:{x:64,y:64,empAt:-10,laserAt:-10},ion:{x:64,y:69,laserUntil:0}};
  function sample(){pc.fillStyle='#aaaaaa';pc.fillRect(0,0,256,128);sim.begin(pc,state);sim.finish();return pc.getImageData(0,0,256,128).data;}
  const shadow=sample();sim.configure({occlusion:false});const unblocked=sample();
  check(unblocked[(64*256+150)*4+1]>shadow[(64*256+150)*4+1]+5,'luz atravessou arquitetura');
  const litPixel=unblocked[(64*256+64)*4+1];sim.setSource('ion',{enabled:false});
  for(let i=0;i<45;i++){state.time+=1/60;sample();}
  const dark=sample();check(dark[(64*256+64)*4+1]<litPixel-15,'fonte n?o desativou');
  timings.shadowProbe={blocked:shadow[(64*256+150)*4+1],unblocked:unblocked[(64*256+150)*4+1]};
  result.dataset.lighting=JSON.stringify(timings);
 });
 a.frame.remove();o.frame.remove();
 result.textContent=results.map(t=>`${t.ok?'PASS':'FAIL'} ${t.name}${t.error?' '+t.error:''}`).join('\n');result.textContent+=`\n${results.filter(t=>t.ok).length} passaram; ${results.filter(t=>!t.ok).length} falharam.`;
})().catch(e=>{document.querySelector('#results').textContent='FATAL: '+e.stack});
