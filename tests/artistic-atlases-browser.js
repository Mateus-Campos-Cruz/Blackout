(async()=>{
'use strict';
const results=[],result=document.querySelector('#results'),base=new URL('/',location.href).href;
const test=async(name,fn)=>{try{await fn();results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:e.message})}result.textContent=results.map(r=>(r.ok?'PASS ':'FAIL ')+r.name+(r.error?': '+r.error:'')).join('\n')};
const assert=(v,m)=>{if(!v)throw Error(m)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const get=async u=>{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r};
const names=['lumen_terrain_01','lumen_terrain_02','lumen_terrain_02_completion'],counts=[16,16,8],gids=[20,40,60];
const map=await (await get('/assets/world/lumen.tmj')).json(),legacy=await (await get('/assets/world/lumen_map.json')).json();
const descriptors={'lumen.tsj':await (await get('/assets/world/lumen.tsj')).json(),'collision.tsj':await (await get('/assets/world/collision.tsj')).json()};
for(let i=0;i<3;i++){const source='tilesets/lumen/'+names[i]+'.tsj';map.tilesets.push({firstgid:gids[i],source});descriptors[source]={type:'tileset',name:names[i],tilewidth:32,tileheight:32,tilecount:counts[i],columns:4,image:names[i]+'.png',imagewidth:128,imageheight:counts[i]/4*32,margin:0,spacing:0}}
const converted=BlackoutMaps.convertExperimental(map,descriptors,legacy,base),fault=new URLSearchParams(location.search).get('fault');
let decodes=0,requests=0,unhandled=0;window.addEventListener('unhandledrejection',()=>unhandled++);
function TrackedImage(){requests++;const im=new Image(),decode=im.decode.bind(im);im.decode=async()=>{await decode();decodes++};return im}
const manager=BlackoutTilesetImages.create({baseUrl:base,ImageClass:TrackedImage});
if(fault){
 await test('falha real do atlas artístico bloqueia registro '+fault,async()=>{
  let ready=null,failed=false;try{ready=await manager.load(converted.tilesets)}catch(e){failed=/Falha ao carregar|decodificação/.test(e.message)}
  assert(failed&&ready===null,'registro parcial ou falha não propagada');
 });
 await new Promise(r=>setTimeout(r,0));assert(!unhandled,'rejeição sem tratamento');
 result.textContent+='\n'+results.filter(r=>r.ok).length+' passaram; '+results.filter(r=>!r.ok).length+' falharam.';return;
}
let images;
await test('quatro atlas reais decodificados e registro completo',async()=>{
 let ready=false;const p=manager.load(converted.tilesets).then(x=>{ready=true;return x});
 await Promise.resolve();assert(!ready,'registro parcial');images=await p;
 assert(images.size===4&&requests===4&&decodes===4,'contagem '+[images.size,requests,decodes]);
 for(let i=0;i<3;i++){const im=images.get(names[i]);assert(im.naturalWidth===128&&im.naturalHeight===counts[i]/4*32,'dimensões '+names[i])}
 assert(!images.ids.includes('collision'),'Collision no registro');
});
const physicalBefore=JSON.stringify(converted.collision);
const world={...converted,map:{...legacy,graphicLayers:converted.graphicLayers,collision:converted.collision}};delete world.map.tiles;
const html=await (await get('/index.html')).text(),source=await (await get('/game.js')).text();
const frame=document.createElement('iframe');frame.style.cssText='position:absolute;left:-10000px;width:960px;height:576px';document.body.append(frame);
const doc=frame.contentDocument;doc.open();doc.write(html.replace('<head>',`<head><base href="${base}">`).replace(/<script[\s\S]*?<\/script>/g,''));doc.close();
const mem=new Map(),hook='return {boot,start,drawGraphicLayer,mapColor,solidTile,nextDialogue,get game(){return game}};';
const code=source.replace('\nboot();','\n'+hook).trim().replace(/;$/,'');
const api=frame.contentWindow.Function('localStorage','requestAnimationFrame','BlackoutMaps','BlackoutCollision','BlackoutTilesetImages','location',
 `return (${code});`)({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v))},()=>0,
 {load:async()=>world,isValidatedImageDescriptor:BlackoutMaps.isValidatedImageDescriptor},BlackoutCollision,BlackoutTilesetImages,{search:''});
await api.boot();api.start(true);for(let i=0;i<5;i++)api.nextDialogue();
const canvas=doc.querySelector('canvas'),ctx=canvas.getContext('2d'),catalog=converted.tileCatalog;
const index=(id,local)=>catalog.findIndex(t=>t.tilesetId===id&&t.localId===local);
const layer=()=>({name:'details',width:64,height:44,visible:true,opacity:1,tiles:Array.from({length:44},()=>Array(64).fill(null))});
const visual=layer();for(let group=0;group<3;group++)for(let i=0;i<counts[group];i++)visual.tiles[1+group*3][1+i]=index(names[group],i);
ctx.fillStyle='#172135';ctx.fillRect(0,0,960,576);api.drawGraphicLayer(visual,0,18,0,9);
const ref=doc.createElement('canvas');ref.width=ref.height=32;const rc=ref.getContext('2d',{alpha:false});rc.imageSmoothingEnabled=false;
await test('40 tiles desenhados pelo renderizador real correspondem aos pixels RGBA',()=>{
 for(let group=0;group<3;group++)for(let i=0;i<counts[group];i++){
  rc.fillStyle='#172135';rc.fillRect(0,0,32,32);rc.drawImage(images.get(names[group]),(i%4)*32,Math.floor(i/4)*32,32,32,0,0,32,32);
  const actual=ctx.getImageData((1+i)*32,(1+group*3)*32,32,32).data,expected=rc.getImageData(0,0,32,32).data;
  assert(actual.length===expected.length&&actual.every((v,k)=>v===expected[k]),names[group]+' local '+i);
 }
});
ctx.font='bold 13px monospace';ctx.fillStyle='#edf4ff';
ctx.fillText('LUM-T01  00-15',32,20);ctx.fillText('LUM-T02  00-15',32,116);ctx.fillText('LUM-T02-C01  00-07',32,212);
const sheet=canvas.toDataURL('image/png');
const ground=layer(),over=layer(),sequence=[['lumen_terrain_01',0],['lumen_terrain_01',4],['lumen_terrain_01',6],['lumen_terrain_02',8],['lumen_terrain_01',0],['lumen_terrain_01',0]];
for(let i=0;i<sequence.length;i++)ground.tiles[11][1+i]=index(...sequence[i]);
over.tiles[11][5]=index('lumen_terrain_01',12);over.tiles[11][6]=index('lumen_terrain_02_completion',6);
api.drawGraphicLayer(ground,1,7,11,12);api.drawGraphicLayer(over,1,7,11,12);
await test('detalhes transparentes compõem sobre terreno de outro atlas',()=>{
 const offset=5*32,y=11*32;rc.fillStyle='#172135';rc.fillRect(0,0,32,32);
 rc.drawImage(images.get(names[0]),0,0,32,32,0,0,32,32);rc.drawImage(images.get(names[0]),0,96,32,32,0,0,32,32);
 const actual=ctx.getImageData(offset,y,32,32).data,expected=rc.getImageData(0,0,32,32).data;
 assert(actual.every((v,i)=>v===expected[i]),'composição alfa incorreta');
 rc.fillStyle='#172135';rc.fillRect(0,0,32,32);rc.drawImage(images.get(names[0]),0,0,32,32,0,0,32,32);
 rc.drawImage(images.get(names[2]),64,32,32,32,0,0,32,32);
 const actualCross=ctx.getImageData(6*32,y,32,32).data,expectedCross=rc.getImageData(0,0,32,32).data;
 assert(actualCross.every((v,i)=>v===expectedCross[i]),'sobreposição entre atlas incorreta');
});
ctx.fillStyle='#edf4ff';ctx.fillText('ASFALTO / CALCADA / MEIO-FIO / METAL / BUEIRO / FAIXA',32,340);
const composition=canvas.toDataURL('image/png');
await test('classificação semântica por identidade preserva cores históricas',()=>{
 assert(api.mapColor(index('lumen',2),false)==='#515172','histórico');
 assert(api.mapColor(index(names[0],2),false)==='#30364e','asfalto artístico');
 assert(api.mapColor(index(names[0],4),false)==='#6c596f','calçada');
 assert(api.mapColor(index(names[1],12),false)==='#9c8b89','rampa');
 assert(api.mapColor(index(names[2],0),false)==='#5f596d','industrial');
 assert(api.mapColor(index(names[2],6),false)==='#252d47','detalhe');
});
await test('física e portão permanecem independentes da arte',()=>{
 converted.graphicLayers[0].tiles[0][0]=index(names[1],12);
 assert(JSON.stringify(converted.collision)===physicalBefore,'máscara alterada');
 const gateLayer=layer();gateLayer.name='terrain';gateLayer.tiles[18][34]=index(names[2],0);
 ctx.save();ctx.translate(-1024,-320);try{
  api.game.gateOpen=false;assert(api.solidTile(34,18),'fechado');api.drawGraphicLayer(gateLayer,34,35,18,19);
  const closed=ctx.getImageData(64,256,32,32).data;
  api.game.gateOpen=true;assert(!api.solidTile(34,18),'aberto');api.drawGraphicLayer(gateLayer,34,35,18,19);
  const opened=ctx.getImageData(64,256,32,32).data;assert(closed.every((v,i)=>v===opened[i]),'arte acionou substituição histórica');
 }finally{ctx.restore()}
 assert(!converted.graphicLayers.some(l=>l.name==='Collision'),'Collision gráfica');
});
await test('descritor forjado rejeitado pelo gerenciador',async()=>{
 let rejected=false;try{await manager.load([{...converted.tilesets[0]}])}catch(e){rejected=/não validado/.test(e.message)}assert(rejected,'forjado aceito');
});
await new Promise(r=>setTimeout(r,0));assert(!unhandled,'promessa rejeitada sem tratamento');
for(const [name,src] of [['sheet',sheet],['composition',composition]]){const img=document.createElement('img');img.id='evidence-'+name;img.hidden=true;img.src=src;document.body.append(img)}
frame.remove();result.textContent=results.map(r=>(r.ok?'PASS ':'FAIL ')+r.name+(r.error?': '+r.error:'')).join('\n');
result.textContent+='\n'+results.filter(r=>r.ok).length+' passaram; '+results.filter(r=>!r.ok).length+' falharam.';
})().catch(e=>{document.querySelector('#results').textContent='FATAL: '+e.stack});
