(async()=>{
 'use strict';
 const result=document.querySelector('#results'), results=[];
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const test=async(name,fn)=>{try{await fn();results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:e.message})}result.textContent=results.map(r=>(r.ok?'PASS ':'FAIL ')+r.name+(r.error?': '+r.error:'')).join('\\n')};
 const scenario=new URLSearchParams(location.search).get('scenario')||'normal';
 const base=new URL('../',location.href).href;
 const get=async name=>{const r=await fetch(new URL(name,base));if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
 const raw=await get('assets/world/lumen.tmj'),legacy=await get('assets/world/lumen_map.json');
 const visual=await get('assets/world/lumen.tsj'),logical=await get('assets/world/collision.tsj');
 const A='tilesets/experimental_a.tsj',B='tilesets/experimental_b.tsj';
 const atlas=(name,columns,image)=>({type:'tileset',name,tilewidth:32,tileheight:32,tilecount:16,columns,image,imagewidth:columns*32,imageheight:Math.ceil(16/columns)*32,margin:0,spacing:0});
 function world(shared=false,mismatch=false){
  const m=structuredClone(raw);m.tilesets.push({firstgid:17,source:A},{firstgid:40,source:B});
  m.layers[0].data[129]=17;m.layers[0].data[130]=40;
  const a=atlas('experimental_a',16,shared?'shared.png':'experimental_a.png');
  const b=atlas('experimental_b',shared&&!mismatch?16:4,shared?'shared.png':'experimental_b.png');
  return BlackoutMaps.convertExperimental(m,{'lumen.tsj':visual,'collision.tsj':logical,[A]:a,[B]:b},legacy,base);
 }
 let requests=0,decodes=0,completed=0,decodeMs=0;
 function TrackedImage(){
  requests++;const image=new Image(),native=image.decode.bind(image);
  image.decode=async()=>{decodes++;const start=performance.now();await native();decodeMs+=performance.now()-start;completed++};
  return image;
 }
 const create=()=>BlackoutTilesetImages.create({baseUrl:base,ImageClass:TrackedImage});
 let unhandled=0;window.addEventListener('unhandledrejection',()=>{unhandled++});
 if(scenario==='normal'){
  await test('atlas reais decodificados, dimensões e registro atômico',async()=>{
   const w=world(),load=create(),t=performance.now();let published=false;
   const pending=load.load(w.tilesets).then(r=>{published=true;return r});
   await Promise.resolve();assert(!published,'registro parcial publicado');
   const r=await pending,elapsed=performance.now()-t;
   assert(r.size===3&&r.get('lumen').naturalWidth===448,'lumen');
   assert(r.get('experimental_a').naturalWidth===512&&r.get('experimental_a').naturalHeight===32,'atlas uma linha');
   assert(r.get('experimental_b').naturalWidth===128&&r.get('experimental_b').naturalHeight===128,'atlas múltiplas linhas');
   assert(decodes===3&&requests===3,'requisições ou decodificações '+requests+'/'+decodes);
   assert(!r.ids.includes('collision'),'imagem física carregada');
   result.dataset.metrics=JSON.stringify({images:requests,decodes,completed,decodeMsSum:decodeMs,elapsedMs:elapsed,estimatedRgbaBytes:448*32*4+512*32*4+128*128*4,scope:'carregamento e decode somados'});
  });
  await test('deduplicação concorrente preserva identidades e instância',async()=>{
   requests=decodes=0;const w=world(true),loader=create();
   const [a,b]=await Promise.all([loader.load(w.tilesets),loader.load(w.tilesets)]);
   assert(requests===2&&decodes===2,'requisições duplicadas '+requests+'/'+decodes);
   assert(a.get('experimental_a')===a.get('experimental_b')&&a.get('lumen')===b.get('lumen'),'instâncias divergentes');
   assert(a.ids.includes('experimental_a')&&a.ids.includes('experimental_b'),'identidades perdidas');
  });
  await test('imagem compartilhada com dimensões conflitantes rejeitada',async()=>{
   let ready=null;try{ready=await create().load(world(true,true).tilesets)}catch(e){assert(/Dimensões incompatíveis/.test(e.message),e.message)}
   assert(ready===null,'registro parcial publicado');
  });
  await test('descritor não validado e identidade desconhecida rejeitados',async()=>{
   const w=world(),loader=create();let denied=false;
   try{await loader.load([{...w.tilesets[0],imageUrl:'https://evil.invalid/a.png'}])}catch(e){denied=/não validado/.test(e.message)}
   assert(denied,'descritor forjado aceito');
   const r=await loader.load(w.tilesets);try{r.get('desconhecido');throw Error('aceitou identidade desconhecida')}catch(e){assert(/não registrado/.test(e.message),e.message)}
  });
  await test('falha de decode propagada sem registro parcial',async()=>{
   const w=world();function FailingDecode(){const image=new Image(),native=image.decode.bind(image);image.decode=async()=>{await native();throw Error('erro simulado de decode')};return image;}
   let ready=null;try{ready=await BlackoutTilesetImages.create({baseUrl:base,ImageClass:FailingDecode}).load(w.tilesets)}catch(e){assert(/decodificação/.test(e.message),e.message)}
   assert(ready===null,'publicou registro parcial');
  });
  await test('máscara física independente do carregamento',async()=>{
   const w=world(),before=JSON.stringify(w.collision);await create().load(w.tilesets);
   assert(JSON.stringify(w.collision)===before,'máscara alterada');
  });
 } else {
  await test('erro real '+scenario+' rejeita conjunto sem registro parcial',async()=>{
   const w=world(),loader=create();let ready=null,failed=false,successfulBeforeFailure=0;
   try{ready=await loader.load(w.tilesets)}catch(e){successfulBeforeFailure=completed;failed=scenario==='dimensions'?/Dimensões incompatíveis/.test(e.message):/Falha ao carregar|decodificação/.test(e.message)}
   assert(failed&&ready===null,'falha ou atomicidade não confirmada');
   assert(successfulBeforeFailure>=2,'falha ocorreu antes de dois atlas serem decodificados: '+successfulBeforeFailure);
   if(scenario==='retry'){
    const r=await loader.load(w.tilesets);assert(r.size===3&&r.get('experimental_b').naturalWidth===128,'retry falhou');
   }
  });
 }
 await new Promise(resolve=>setTimeout(resolve,0));
 assert(unhandled===0,'promessa rejeitada sem tratamento');
 result.textContent=results.map(r=>(r.ok?'PASS ':'FAIL ')+r.name+(r.error?': '+r.error:'')).join('\n');
 result.textContent+='\n'+results.filter(r=>r.ok).length+' passaram; '+results.filter(r=>!r.ok).length+' falharam.';
})().catch(error=>{document.querySelector('#results').textContent='FATAL: '+error.stack});
