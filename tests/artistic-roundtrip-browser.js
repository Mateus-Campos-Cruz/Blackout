(async()=>{
'use strict';
const output=document.querySelector('#results'),results=[],base=new URL('/',location.href).href;
const assert=(ok,msg)=>{if(!ok)throw Error(msg)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const test=async(name,fn)=>{try{await fn();results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:e.message})}output.textContent=results.map(x=>(x.ok?'PASS ':'FAIL ')+x.name+(x.error?': '+x.error:'')).join('\n')};
const get=async url=>{const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status+' '+url);return r};
const raw=await (await get('/assets/world/lumen.tmj')).json(),legacy=await (await get('/assets/world/lumen_map.json')).json();
const desc=Object.fromEntries(await Promise.all(raw.tilesets.map(async r=>[r.source,await (await get('/assets/world/'+r.source)).json()])));
const converted=BlackoutMaps.convertExperimental(raw,desc,legacy,base);
const world={...converted,map:{...legacy,collision:converted.collision,graphicLayers:converted.graphicLayers}};delete world.map.tiles;
let decodes=0,requests=0;function TrackedImage(){requests++;const im=new Image(),decode=im.decode.bind(im);im.decode=async()=>{await decode();decodes++};return im}
let images;
await test('TMJ e cinco TSJ exportados alimentam quatro PNGs decodificados',async()=>{
 images=await BlackoutTilesetImages.create({baseUrl:base,ImageClass:TrackedImage}).load(converted.tilesets);
 assert(images.size===4&&requests===4&&decodes===4,'contagem de imagens');assert(converted.tilesets.length===5,'descritores');
 assert(!images.ids.includes('collision'),'Collision gráfica');
});
const html=await (await get('/index.html')).text(),source=await (await get('/game.js')).text();
async function makeRuntime(load){
 const frame=document.createElement('iframe');frame.style.cssText='position:absolute;left:-10000px;width:960px;height:576px';document.body.append(frame);
 const doc=frame.contentDocument;doc.open();doc.write(html.replace('<head>',`<head><base href="${base}">`).replace(/<script[\s\S]*?<\/script>/g,''));doc.close();
 const mem=new Map(),hook='return {boot,start,render,drawGraphicLayer,solidTile,nextDialogue,get game(){return game}};';
 const code=source.replace('\nboot();','\n'+hook).trim().replace(/;$/,'');
 const api=frame.contentWindow.Function('localStorage','requestAnimationFrame','BlackoutMaps','BlackoutCollision','BlackoutTilesetImages','location',
 `return (${code});`)({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v))},()=>0,
 {load,isValidatedImageDescriptor:BlackoutMaps.isValidatedImageDescriptor},BlackoutCollision,BlackoutTilesetImages,{search:''});
 await api.boot();return {frame,doc,api};
}
const r=await makeRuntime(async()=>world),api=r.api;api.start(true);for(let i=0;i<5;i++)api.nextDialogue();
const canvas=r.doc.querySelector('canvas'),ctx=canvas.getContext('2d'),reference=r.doc.createElement('canvas');reference.width=reference.height=32;const rc=reference.getContext('2d',{alpha:false});rc.imageSmoothingEnabled=false;
await test('Canvas real desenha tiles artísticos exportados com índices e linhas corretos',()=>{
 ctx.fillStyle='#172135';ctx.fillRect(0,0,960,576);api.drawGraphicLayer(world.map.graphicLayers[0],2,11,8,9);
 for(let x=2;x<11;x++){
  const entry=converted.tileCatalog[world.map.graphicLayers[0].tiles[8][x]],d=converted.tilesets.find(t=>t.id===entry.tilesetId);
  rc.fillStyle='#172135';rc.fillRect(0,0,32,32);rc.drawImage(images.get(entry.tilesetId),(entry.localId%d.columns)*32,Math.floor(entry.localId/d.columns)*32,32,32,0,0,32,32);
  const a=ctx.getImageData(x*32,8*32,32,32).data,b=rc.getImageData(0,0,32,32).data;
  assert(a.every((v,i)=>v===b[i]),'pixel divergente em '+x);
 }
});
await test('overlays exportados preservam transparência entre atlas',()=>{
 const terrain=world.map.graphicLayers[0],details=world.map.graphicLayers[1];
 ctx.fillStyle='#172135';ctx.fillRect(0,0,960,576);api.drawGraphicLayer(terrain,2,7,9,10);api.drawGraphicLayer(details,2,7,9,10);
 for(let x=2;x<7;x++){
  rc.fillStyle='#172135';rc.fillRect(0,0,32,32);
  for(const layer of [terrain,details]){const v=layer.tiles[9][x];if(v===null)continue;const e=converted.tileCatalog[v],d=converted.tilesets.find(t=>t.id===e.tilesetId);rc.drawImage(images.get(e.tilesetId),(e.localId%d.columns)*32,Math.floor(e.localId/d.columns)*32,32,32,0,0,32,32)}
  const a=ctx.getImageData(x*32,9*32,32,32).data,b=rc.getImageData(0,0,32,32).data;assert(a.every((v,i)=>v===b[i]),'overlay '+x);
 }
});
await test('máscara exportada equivale às 2816 células históricas e portão',()=>{
 assert(eq(converted.collision,BlackoutCollision.fromLegacy(legacy.tiles,64,44)),'máscara divergente');
 assert(converted.collision.flat().filter(Boolean).length===1107,'contagem física');
 api.game.gateOpen=false;assert(api.solidTile(34,18),'portão fechado');api.game.gateOpen=true;assert(!api.solidTile(34,18),'portão aberto');api.game.gateOpen=false;
});
await test('produção rejeita mapa artístico e mantém controles desabilitados',async()=>{
 const q=await makeRuntime(source=>BlackoutMaps.load(source,{baseUrl:base}));
 try{assert(q.doc.querySelector('#save-state').textContent==='ERRO NO CARREGAMENTO','boot aceitou mapa misto');
  assert(q.doc.querySelector('#new-game').disabled&&q.doc.querySelector('#continue-game').disabled,'controles ativos');
 }finally{q.frame.remove()}
});
api.render();const shot=canvas.toDataURL('image/png');const img=document.createElement('img');img.id='evidence-world';img.hidden=true;img.src=shot;document.body.append(img);r.frame.remove();
output.textContent=results.map(x=>(x.ok?'PASS ':'FAIL ')+x.name+(x.error?': '+x.error:'')).join('\n');
output.textContent+='\n'+results.filter(x=>x.ok).length+' passaram; '+results.filter(x=>!x.ok).length+' falharam.';
})().catch(e=>{document.querySelector('#results').textContent='FATAL: '+e.stack});
