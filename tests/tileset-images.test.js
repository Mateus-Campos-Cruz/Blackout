'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=n=>JSON.parse(fs.readFileSync(path.join(root,'assets/world',n),'utf8'));
const ctx=vm.createContext({URL});ctx.window=ctx;
for(const f of ['collision.js','map-adapter.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
globalThis.BlackoutMaps=ctx.BlackoutMaps;
const manager=require('../tileset-images.js'),api=ctx.BlackoutMaps,base='http://localhost/';
const A='tilesets/experimental_a.tsj',B='tilesets/experimental_b.tsj';
const atlas=(name,columns,image=name+'.png')=>({type:'tileset',name,tilewidth:32,tileheight:32,tilecount:16,columns,image,imagewidth:columns*32,imageheight:Math.ceil(16/columns)*32,margin:0,spacing:0});
function descriptors(shared=false){
 const map=read('lumen.tmj'),legacy=read('lumen_map.json');
 map.tilesets.push({firstgid:17,source:A},{firstgid:40,source:B});
 const a=atlas('experimental_a',16,shared?'shared.png':'experimental_a.png'),b=atlas('experimental_b',shared?16:4,shared?'shared.png':'experimental_b.png');
 return api.convertExperimental(map,{'lumen.tsj':read('lumen.tsj'),'collision.tsj':read('collision.tsj'),[A]:a,[B]:b},legacy,base).tilesets;
}
function fake(){
 let calls=0,decodes=0,fail=false,decodeFail=false;
 function ImageClass(){
  calls++;
  const image={naturalWidth:0,naturalHeight:0,decode:async()=>{decodes++;if(decodeFail)throw Error('inválida')}};
  Object.defineProperty(image,'src',{set(url){queueMicrotask(()=>{
   if(fail){image.onerror();return;}
   if(url.endsWith('tileset.png')){image.naturalWidth=448;image.naturalHeight=32;}
   else if(url.endsWith('experimental_b.png')){image.naturalWidth=128;image.naturalHeight=128;}
   else {image.naturalWidth=512;image.naturalHeight=32;}
   image.onload();
  });}});
  return image;
 }
 return {ImageClass,get calls(){return calls},get decodes(){return decodes},set fail(x){fail=x},set decodeFail(x){decodeFail=x}};
}
test('registro atômico carrega atlas validados e exclui Collision',async()=>{
 const io=fake(),loader=manager.create({baseUrl:base,adapter:api,ImageClass:io.ImageClass}),ds=descriptors();
 const r=await loader.load(ds);assert.deepEqual(r.ids,['lumen','experimental_a','experimental_b']);assert.equal(r.size,3);assert.equal(io.calls,3);assert.equal(io.decodes,3);
 assert.equal(r.get('experimental_b').naturalHeight,128);assert.throws(()=>r.get('collision'),/não registrado/);assert.throws(()=>r.get('ausente'),/não registrado/);
});
test('solicitações concorrentes e identidades compartilham a mesma imagem',async()=>{
 const io=fake(),loader=manager.create({baseUrl:base,adapter:api,ImageClass:io.ImageClass}),ds=descriptors(true);
 const [a,b]=await Promise.all([loader.load(ds),loader.load(ds)]);
 assert.strictEqual(a.get('experimental_a'),a.get('experimental_b'));assert.strictEqual(a.get('lumen'),b.get('lumen'));
 assert.equal(io.calls,2);assert.equal(io.decodes,2);
});
test('falha não publica registro e permite nova tentativa',async()=>{
 const io=fake(),loader=manager.create({baseUrl:base,adapter:api,ImageClass:io.ImageClass}),ds=descriptors();
 io.fail=true;await assert.rejects(loader.load(ds),/Falha ao carregar/);
 io.fail=false;const r=await loader.load(ds);assert.equal(r.size,3);assert.equal(io.calls,6);
});
test('erro de decodificação é propagado e nova carga pode recuperar',async()=>{
 const io=fake(),loader=manager.create({baseUrl:base,adapter:api,ImageClass:io.ImageClass}),ds=descriptors();
 io.decodeFail=true;await assert.rejects(loader.load(ds),/decodificação/);
 io.decodeFail=false;assert.equal((await loader.load(ds)).size,3);
});
test('descritores falsificados e duplicados são rejeitados antes de carregar',async()=>{
 const io=fake(),loader=manager.create({baseUrl:base,adapter:api,ImageClass:io.ImageClass}),ds=descriptors();
 await assert.rejects(loader.load([{...ds[0],imageUrl:'https://evil.example/x.png'}]),/não validado/);
 await assert.rejects(loader.load([ds[0],ds[0]]),/duplicada/);
 await assert.rejects(loader.load([ds[1]]),/Nenhum/);assert.equal(io.calls,0);
});
test('dimensão natural incompatível não produz registro',async()=>{
 const ds=descriptors();const io=fake();
 function wrong(){const im=io.ImageClass();const decode=im.decode;im.decode=async()=>{await decode();im.naturalWidth=1};return im;}
 const loader=manager.create({baseUrl:base,adapter:api,ImageClass:wrong});
 await assert.rejects(loader.load(ds),/Dimensões incompatíveis/);
});
