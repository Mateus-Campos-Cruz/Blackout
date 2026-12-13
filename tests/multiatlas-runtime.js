(async()=>{
'use strict';
const results=[],result=document.querySelector('#results'),base=new URL('/',location.href).href;
const test=async(name,fn)=>{try{await fn();results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:e.message})}result.textContent=results.map(r=>(r.ok?'PASS ':'FAIL ')+r.name+(r.error?': '+r.error:'')).join('\n')};
const assert=(v,m)=>{if(!v)throw Error(m)},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const get=async url=>{const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status+' '+url);return r};
const started=performance.now();
const raw=await (await get('/assets/world/lumen.tmj')).json(),legacy=await (await get('/assets/world/lumen_map.json')).json();
const sources=Object.fromEntries(await Promise.all(raw.tilesets.map(async ref=>[ref.source,await (await get('/assets/world/'+ref.source)).json()])));
const parsed=performance.now();
const converted=BlackoutMaps.convertExperimental(raw,sources,legacy,base);
const convertedAt=performance.now();
const map={...legacy,collision:converted.collision,graphicLayers:converted.graphicLayers};delete map.tiles;
const world={...converted,map};
const html=await (await get('/index.html')).text(),source=await (await get('/game.js')).text();
const iframe=document.createElement('iframe');iframe.style.cssText='position:absolute;left:-10000px;width:960px;height:576px';document.body.append(iframe);
const doc=iframe.contentDocument;doc.open();doc.write(html.replace('<head>',`<head><base href="${base}">`).replace(/<script[\s\S]*?<\/script>/g,''));doc.close();
const storage=new Map(),hook='return {boot,start,step,render,drawGraphicLayer,solidTile,nextDialogue,pressed,get game(){return game},get assets(){return assets}};';
const instrumented=source.replace('\nboot();','\n'+hook).trim().replace(/;$/,'');
const api=iframe.contentWindow.Function('localStorage','requestAnimationFrame','BlackoutMaps','BlackoutCollision','BlackoutTilesetImages','location',
 `return (${instrumented});`)({getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},()=>0,
 {load:async()=>world,isValidatedImageDescriptor:BlackoutMaps.isValidatedImageDescriptor},BlackoutCollision,BlackoutTilesetImages,{search:''});
const bootStarted=performance.now();await api.boot();const bootFinished=performance.now();
const canvas=doc.querySelector('canvas'),ctx=canvas.getContext('2d'),pixel=(x,y)=>Array.from(ctx.getImageData(x,y,1,1).data);
await test('TMJ e quatro TSJ exportados carregados; boot atômico',()=>{
 assert(doc.querySelector('#save-state').textContent==='SISTEMA PRONTO','boot falhou');
 assert(converted.tilesets.length===4&&converted.tileCatalog.length===45,'descritores');
 assert(doc.querySelector('#new-game').disabled===false,'início desabilitado');
});
api.start(true);for(let i=0;i<5;i++)api.nextDialogue();
await test('Canvas real seleciona atlas e linhas exportadas por RGBA',()=>{
 ctx.fillStyle='#000';ctx.fillRect(0,0,960,576);api.drawGraphicLayer(map.graphicLayers[0],2,7,8,9);
 const expected=[[200,30,100,255],[50,30,100,255],[50,70,120,255],[50,170,170,255]];
 for(let i=0;i<4;i++){const p=pixel((i+3)*32+16,8*32+16);assert(equal(p,expected[i]),'tile '+i+': '+p)}
});
await test('movimento e máscara física preservados',()=>{
 const g=api.game,p=g.player,x=p.x;api.pressed.add('KeyD');api.step(.033);api.pressed.clear();
 assert(p.x>x,'movimento bloqueado');g.gateOpen=false;assert(api.solidTile(34,18),'portão fechado');g.gateOpen=true;assert(!api.solidTile(34,18),'portão aberto');g.gateOpen=false;
});
await test('minimapa e mapa ampliado resolvem terreno misto',()=>{
 api.game.mapOpen=false;api.render();const mini=pixel(Math.round(804+4*2.18)+2,Math.round(95+8*2.18*.84)+2);
 assert(equal(mini,[37,45,71,255]),'minimapa '+mini);window.shotMini=canvas.toDataURL();
 api.game.mapOpen=true;api.render();const large=pixel(255+4*7+3,170+8*7+3);
 assert(equal(large,[47,58,84,255]),'mapa '+large);window.shotMap=canvas.toDataURL();
 api.game.mapOpen=false;api.render();window.shotWorld=canvas.toDataURL();
});
await test('física não participa do desenho e quatro camadas são preservadas',()=>{
 assert(map.graphicLayers.map(l=>l.name).join(',')==='terrain,details,structures,foreground','camadas');
 assert(map.graphicLayers[2].visible===false&&map.graphicLayers[1].opacity===.5,'metadados');
 assert(!map.graphicLayers.some(l=>l.name==='Collision'),'Collision desenhada');
});
for(const [name,src] of [['world',window.shotWorld],['mini',window.shotMini],['map',window.shotMap]])if(src){const img=document.createElement('img');img.id='evidence-'+name;img.hidden=true;img.src=src;document.body.append(img)}
iframe.remove();result.textContent=results.map(r=>(r.ok?'PASS ':'FAIL ')+r.name+(r.error?': '+r.error:'')).join('\n');
result.textContent+='\nTEMPOS_005E '+JSON.stringify({readMs:parsed-started,convertMs:convertedAt-parsed,bootWithImagesAndSpritesMs:bootFinished-bootStarted});
result.textContent+='\n'+results.filter(r=>r.ok).length+' passaram; '+results.filter(r=>!r.ok).length+' falharam.';
})().catch(e=>{document.querySelector('#results').textContent='FATAL: '+e.stack});
