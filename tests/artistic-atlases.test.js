'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=n=>JSON.parse(fs.readFileSync(path.join(root,'assets/world',n),'utf8'));
const ctx=vm.createContext({URL});ctx.window=ctx;
for(const f of ['collision.js','map-adapter.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const maps=ctx.BlackoutMaps,base='http://localhost/';
const names=['lumen_terrain_01','lumen_terrain_02','lumen_terrain_02_completion'],counts=[16,16,8],gids=[20,40,60];
const ref=i=>'tilesets/lumen/'+names[i]+'.tsj';
const ts=i=>({type:'tileset',name:names[i],tilewidth:32,tileheight:32,tilecount:counts[i],columns:4,image:names[i]+'.png',imagewidth:128,imageheight:counts[i]/4*32,margin:0,spacing:0});
function fixture(){
 const m=read('lumen.tmj'),legacy=read('lumen_map.json'),d={'lumen.tsj':read('lumen.tsj'),'collision.tsj':read('collision.tsj')};
 for(let i=0;i<3;i++){m.tilesets.push({firstgid:gids[i],source:ref(i)});d[ref(i)]=ts(i)}
 return {m,d,legacy};
}
function convert(f){return maps.convertExperimental(f.m,f.d,f.legacy,base)}
test('catálogo autentica quatro atlas gráficos e 40 índices artísticos',()=>{
 const w=convert(fixture()),ids=Array.from(w.tilesets,x=>x.id);
 assert.deepEqual(ids,['lumen','collision',...names]);assert.equal(w.tileCatalog.length,54);
 for(let i=0;i<3;i++){const d=w.tilesets.find(x=>x.id===names[i]);assert(maps.isValidatedImageDescriptor(d));assert.equal(d.tilecount,counts[i]);assert.equal(d.columns,4)}
});
test('identidades com índice local zero permanecem distintas e física independente',()=>{
 const f=fixture(),old=JSON.stringify(f.legacy.tiles);f.m.layers[0].data[0]=20;f.m.layers[0].data[1]=40;f.m.layers[0].data[2]=60;
 const w=convert(f),pairs=Array.from(w.graphicLayers[0].tiles[0].slice(0,3),i=>w.tileCatalog[i].tilesetId);
 assert.deepEqual(pairs,names);assert.equal(JSON.stringify(f.legacy.tiles),old);assert.deepEqual(JSON.parse(JSON.stringify(w.collision)),JSON.parse(JSON.stringify(ctx.BlackoutCollision.fromLegacy(f.legacy.tiles,64,44))));
});
test('catálogo rejeita nome, caminho e dimensões não autorizados',()=>{
 for(let i=0;i<3;i++)for(const [key,value] of [['name','fabricado'],['image','../x.png'],['tilecount',counts[i]-1],['columns',2],['imagewidth',96],['imageheight',32]]){
  const f=fixture();f.d[ref(i)][key]=value;assert.throws(()=>convert(f),/Mapa BLACKOUT/);
 }
});
test('GID de arte inválido, físico, transformado e intervalos sobrepostos são rejeitados',()=>{
 for(const id of [36,56,68,15,0x80000014]){const f=fixture();f.m.layers[0].data[0]=id;assert.throws(()=>convert(f),/Mapa BLACKOUT/)}
 const f=fixture();f.m.tilesets[3].firstgid=21;assert.throws(()=>convert(f),/sobrepostos/);
});
test('descritores copiados não são autenticados',()=>{
 const w=convert(fixture()),d=w.tilesets.find(t=>t.id===names[0]);assert(!maps.isValidatedImageDescriptor({...d}));assert(!maps.isValidatedImageDescriptor({id:'outro'}));
});
test('carregamento normal recusa mapa com atlas artísticos',async()=>{
 const f=fixture();await assert.rejects(maps.load('tiled',{baseUrl:base,fetcher:async()=>({ok:true,json:async()=>f.m})}),/tilesets experimentais/);
});
