/* Isolated test of the real game renderer; production boot and saves are untouched. */
(async()=>{
 'use strict';
 const result=document.querySelector('#results'), tests=[];
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 async function test(name,fn){try{await fn();tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:e.stack||String(e)})}result.textContent=tests.map(t=>`${t.ok?'PASS':'FAIL'} ${t.name}${t.error?' '+t.error:''}`).join('\n')}
 const get=async p=>{const r=await fetch(p,{cache:'no-store'});assert(r.ok,'HTTP '+r.status+' '+p);return r};
 const base=new URL('/',location.href).href;
 const raw=await (await get('/assets/world/lumen_artistic.tmj')).json();
 const legacy=await (await get('/assets/world/lumen_map.json')).json();
 const desc=Object.fromEntries(await Promise.all(raw.tilesets.map(async r=>[r.source,await (await get('/assets/world/'+r.source)).json()])));
 const c=BlackoutMaps.convertExperimental(raw,desc,legacy,base);
 const artistic={...c,map:{...legacy,collision:c.collision,graphicLayers:c.graphicLayers}};delete artistic.map.tiles;
 const historical=await BlackoutMaps.load('tiled',{baseUrl:base});
 const html=await (await get('/index.html')).text(),source=await (await get('/game.js')).text();
 const registry=await BlackoutTilesetImages.create({baseUrl:base}).load(c.tilesets);
 async function runtime(world){
  const frame=document.createElement('iframe');frame.style.cssText='position:absolute;left:-10000px;width:960px;height:576px';document.body.append(frame);
  const doc=frame.contentDocument;doc.open();doc.write(html.replace('<head>',`<head><base href="${base}">`).replace(/<script[\s\S]*?<\/script>/g,''));doc.close();
  const storage=new Map();let reads=0;
  const store={getItem:k=>{reads++;return storage.get(k)??null},setItem:(k,v)=>storage.set(k,String(v))};
  const hook='return {boot,start,step,render,drawGraphicLayer,mapColor,solidTile,nextDialogue,pressed,get game(){return game},get assets(){return assets},get graphics(){return graphics}};';
  assert(source.includes('\nboot();'),'ponto de instrumentação mudou');
  const code=source.replace('\nboot();','\n'+hook).trim().replace(/;$/,'');
  const api=frame.contentWindow.Function('localStorage','requestAnimationFrame','BlackoutMaps','BlackoutCollision','BlackoutTilesetImages','location',`return (${code});`)(store,()=>0,{load:async()=>world,isValidatedImageDescriptor:BlackoutMaps.isValidatedImageDescriptor},BlackoutCollision,BlackoutTilesetImages,{search:''});
  await api.boot();assert(doc.querySelector('#save-state').textContent==='SISTEMA PRONTO','boot de teste falhou');
  api.start(true);for(let i=0;i<5;i++)api.nextDialogue();
  return {frame,doc,api,canvas:doc.querySelector('canvas'),storage,reads:()=>reads};
 }
 const old=await runtime(historical),art=await runtime(artistic),api=art.api,ctx=art.canvas.getContext('2d');
 await test('mapa composto e histórico compartilham física completa',()=>assert(equal(artistic.collision,BlackoutCollision.fromLegacy(legacy.tiles,64,44)),'máscara divergente'));
 await test('personagens carregados e armazenamento isolado',()=>{
  assert(api.assets['assets/sprites/mateus_down_idle.png']&&api.assets['assets/sprites/ion_hover_0.png'],'sprites ausentes');
  assert(art.storage.size===0&&old.storage.size===0,'save de teste inesperado');
 });
 await test('renderizador real desenha cada identidade e índice artístico presente',()=>{
  const layer=artistic.map.graphicLayers[0],seen=new Set(),ref=art.doc.createElement('canvas');ref.width=ref.height=32;const r=ref.getContext('2d',{alpha:false});r.imageSmoothingEnabled=false;
  for(let y=0;y<44;y++)for(let x=0;x<64;x++){
   const index=layer.tiles[y][x],tile=c.tileCatalog[index];if(!tile||tile.tilesetId==='lumen')continue;
   const key=tile.tilesetId+'/'+tile.localId;if(seen.has(key))continue;seen.add(key);
   const d=c.tilesets.find(t=>t.id===tile.tilesetId);ctx.save();ctx.setTransform(1,0,0,1,-x*32,-y*32);api.drawGraphicLayer(layer,x,x+1,y,y+1);ctx.restore();
   r.drawImage(registry.get(tile.tilesetId),(tile.localId%d.columns)*32,Math.floor(tile.localId/d.columns)*32,32,32,0,0,32,32);
   const pixels=r.getImageData(0,0,32,32).data;
   assert(ctx.getImageData(0,0,32,32).data.every((v,i)=>v===pixels[i]),'tile '+key);
  }assert(seen.size===26,'índices terrain: '+seen.size);
 });
 await test('33 detalhes transparentes compõem sobre o terreno correto',()=>{
  const [terrain,details]=artistic.map.graphicLayers,ref=art.doc.createElement('canvas');ref.width=ref.height=32;const r=ref.getContext('2d',{alpha:false});r.imageSmoothingEnabled=false;let count=0;
  const alphaCanvas=art.doc.createElement('canvas');alphaCanvas.width=alphaCanvas.height=32;const alpha=alphaCanvas.getContext('2d');alpha.imageSmoothingEnabled=false;const checked=new Set();
  for(let y=0;y<44;y++)for(let x=0;x<64;x++){if(details.tiles[y][x]===null)continue;count++;
   ctx.save();ctx.setTransform(1,0,0,1,-x*32,-y*32);api.drawGraphicLayer(terrain,x,x+1,y,y+1);api.drawGraphicLayer(details,x,x+1,y,y+1);ctx.restore();
   for(const layer of [terrain,details]){const t=c.tileCatalog[layer.tiles[y][x]],d=c.tilesets.find(v=>v.id===t.tilesetId);r.drawImage(registry.get(t.tilesetId),(t.localId%d.columns)*32,Math.floor(t.localId/d.columns)*32,32,32,0,0,32,32)}
   const detail=c.tileCatalog[details.tiles[y][x]],key=detail.tilesetId+'/'+detail.localId;
   if(!checked.has(key)){checked.add(key);const d=c.tilesets.find(v=>v.id===detail.tilesetId);alpha.clearRect(0,0,32,32);alpha.drawImage(registry.get(detail.tilesetId),(detail.localId%d.columns)*32,Math.floor(detail.localId/d.columns)*32,32,32,0,0,32,32);const values=alpha.getImageData(0,0,32,32).data;let transparent=false,opaque=false;for(let i=3;i<values.length;i+=4){transparent||=values[i]===0;opaque||=values[i]===255}assert(transparent&&opaque,'alfa '+key)}
   const pixels=r.getImageData(0,0,32,32).data;assert(ctx.getImageData(0,0,32,32).data.every((v,i)=>v===pixels[i]),`detalhe ${x},${y}`);
  }assert(count===33,'quantidade: '+count);
 });
 await test('portão alterna física e aparência no renderizador real',()=>{
  const terrain=artistic.map.graphicLayers[0],x=34,y=18;
  function sample(open){api.game.gateOpen=open;ctx.save();ctx.setTransform(1,0,0,1,-x*32,-y*32);api.drawGraphicLayer(terrain,x,x+1,y,y+1);ctx.restore();return Array.from(ctx.getImageData(0,0,32,32).data)}
  api.game.gateOpen=false;assert(api.solidTile(x,y),'fechado');const closed=sample(false);
  api.game.gateOpen=true;assert(!api.solidTile(x,y),'aberto');const opened=sample(true);
  assert(!equal(closed,opened),'piso visual do portão não mudou');api.game.gateOpen=false;
 });
 await test('minimapa e mapa ampliado usam cores da composição',()=>{
  api.game.player.x=20.5*32;api.game.player.y=20.5*32;
  const i=artistic.map.graphicLayers[0].tiles[12][10];
  assert(api.mapColor(i,false)==='#6c596f'&&api.mapColor(i,true)==='#75627a','semântica da calçada');
  api.render();const a=ctx.getImageData(Math.round(804+10*2.18),Math.round(95+12*2.18*.84),1,1).data;
  assert(a[0]===108&&a[1]===89&&a[2]===111,'pixel minimapa');
  api.game.mapOpen=true;api.render();const b=ctx.getImageData(255+10*7+2,170+12*7+2,1,1).data;
  assert(b[0]===117&&b[1]===98&&b[2]===122,'pixel mapa ampliado');api.game.mapOpen=false;
 });
 await test('movimento experimental usa step e colisão reais',()=>{
  const p=api.game.player;p.x=10.5*32;p.y=12.5*32;const before=p.x;api.pressed.add('KeyD');api.step(.05);api.pressed.delete('KeyD');assert(p.x>before,'não caminhou');
 });
 // Identical player positions give identical camera offsets in both runtimes.
 const views=[['inicio',10,12],['rua',27,16],['cruzamento',20,16],['quarteirao',25,23],['industrial',48,32],['portao-fechado',33,18],['portao-aberto',33,18],['minimapa',20,16],['mapa-ampliado',20,16]];
 for(const [name,x,y] of views){let camera;
  for(const [label,r] of [['historico',old],['artistico',art]]){
   const g=r.api.game;g.player.x=(x+.5)*32;g.player.y=(y+.5)*32;g.ion.x=g.player.x+36;g.ion.y=g.player.y-35;g.gateOpen=name==='portao-aberto';g.mapOpen=name==='mapa-ampliado';g.time=0;g.fx=[];g.bullets=[];
   r.api.render();const cam=[g.camx,g.camy];if(camera)assert(equal(cam,camera),'câmeras divergentes '+name);else camera=cam;
   const image=document.createElement('img');image.id=`evidence-${label}-${name}`;image.hidden=true;image.src=r.canvas.toDataURL('image/png');document.body.append(image);
  }
 }
 old.frame.remove();art.frame.remove();
 result.textContent=tests.map(t=>`${t.ok?'PASS':'FAIL'} ${t.name}${t.error?' '+t.error:''}`).join('\n');
 result.textContent+=`\n${tests.filter(t=>t.ok).length} passaram; ${tests.filter(t=>!t.ok).length} falharam.`;
})().catch(e=>{document.querySelector('#results').textContent='FATAL: '+e.stack});
