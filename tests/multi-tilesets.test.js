'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),world=path.join(root,'assets/world'),read=n=>JSON.parse(fs.readFileSync(path.join(world,n),'utf8'));
const official=read('lumen.tmj'),legacy=read('lumen_map.json'),visual=read('lumen.tsj'),logical=read('collision.tsj');
const ctx=vm.createContext({URL});ctx.window=ctx;
for(const file of ['collision.js','map-adapter.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const api=ctx.BlackoutMaps, clone=structuredClone,plain=x=>JSON.parse(JSON.stringify(x)),base='http://localhost/';
const sourceA='tilesets/experimental_a.tsj', sourceB='tilesets/experimental_b.tsj';
const atlas=(name,columns)=>({type:'tileset',name,tilewidth:32,tileheight:32,tilecount:16,columns,image:name+'.png',imagewidth:columns*32,imageheight:Math.ceil(16/columns)*32,margin:0,spacing:0});
const resources=()=>({'lumen.tsj':clone(visual),'collision.tsj':clone(logical),[sourceA]:atlas('experimental_a',4),[sourceB]:atlas('experimental_b',8)});
const layer=(name,id)=>({id,name,type:'tilelayer',width:64,height:44,opacity:.5,visible:false,data:Array(2816).fill(0)});
function fixture(){
 const map=clone(official);
 map.tilesets=[{firstgid:40,source:sourceB},{firstgid:15,source:'collision.tsj'},{firstgid:1,source:'lumen.tsj'},{firstgid:17,source:sourceA}];
 map.layers.splice(1,0,layer('details',10),layer('structures',11),layer('foreground',12));
 map.layers[0].data[129]=17;map.layers[0].data[130]=40;
 for(const l of map.layers.slice(1,4)){l.data[0]=1;l.data[1]=14;l.data[2]=17;l.data[3]=32;l.data[4]=40;l.data[5]=55;}
 return map;
}
const convert=(m=fixture(),r=resources(),l=legacy)=>api.convertExperimental(m,r,l,base);
const pair=(out,entry)=>entry===null?null:plain(out.tileCatalog[entry]);
const bad=(m,r=resources())=>assert.throws(()=>convert(m,r),/Mapa BLACKOUT/);

test('intervalos e catálogo identificam primeiro e último tile de cada atlas',()=>{
 const out=convert(),cells=out.graphicLayers[1].tiles[0];
 assert.deepEqual(Array.from(cells.slice(0,7),v=>pair(out,v)),[
  {tilesetId:'lumen',localId:0},{tilesetId:'lumen',localId:13},
  {tilesetId:'experimental_a',localId:0},{tilesetId:'experimental_a',localId:15},
  {tilesetId:'experimental_b',localId:0},{tilesetId:'experimental_b',localId:15},null]);
 assert.notEqual(cells[0],cells[2]);assert.notEqual(cells[2],cells[4]);
 assert.equal(out.tileCatalog.length,46);assert.ok(Object.isFrozen(out.tileCatalog));
 assert.deepEqual(plain(out.tilesets.map(x=>[x.id,x.firstgid,x.columns])),[['experimental_b',40,8],['collision',15,1],['lumen',1,14],['experimental_a',17,4]]);
 assert.equal(out.graphicLayers[1].visible,false);assert.equal(out.graphicLayers[1].opacity,.5);
 assert.equal(out.tiles,undefined);
});

test('uma camada mistura atlas e firstgids diferentes preservam semântica',()=>{
 const m=fixture(),a=convert(m), shifted=clone(m);
 for(const layer of shifted.layers){
  layer.data=layer.data.map(gid=>gid===0?0:gid>=40?gid+60:gid>=17?gid+33:gid===15?30:gid+1);
 }
 shifted.tilesets=[{firstgid:50,source:sourceA},{firstgid:2,source:'lumen.tsj'},{firstgid:100,source:sourceB},{firstgid:30,source:'collision.tsj'}];
 const b=convert(shifted);
 for(let i=0;i<4;i++)assert.deepEqual(Array.from(a.graphicLayers[i].tiles.flat(),v=>pair(a,v)),Array.from(b.graphicLayers[i].tiles.flat(),v=>pair(b,v)));
 assert.deepEqual(plain(a.collision),plain(b.collision));
});

test('física, cópia e metadados não dependem da arte',()=>{
 const m=fixture(),r=resources(),before=clone(m),out=convert(m,r);
 assert.deepEqual(m,before);assert.deepEqual(plain(out.collision),plain(ctx.BlackoutCollision.fromLegacy(legacy.tiles,64,44)));
 m.layers[1].data[0]=40;r[sourceA].name='changed';
 assert.deepEqual(pair(out,out.graphicLayers[1].tiles[0][0]),{tilesetId:'lumen',localId:0});
 const changed=fixture();changed.layers.at(-1).data[129]=15;
 const physical=convert(changed);
 assert.equal(ctx.BlackoutCollision.create({width:64,height:44,collision:physical.collision,props:legacy.props}).isSolid(1,2),true);
 assert.deepEqual(plain(out.graphicLayers),plain(physical.graphicLayers));
});

test('lacunas, GIDs físicos e transformações são rejeitados',()=>{
 for(const gid of [15,16,33,39,56,-1,1.5,'17',0x80000011,0x10000000]){
  const m=fixture();m.layers[1].data[0]=gid;bad(m);
 }
 const m=fixture();m.layers.at(-1).data[0]=17;bad(m);
 const zero=fixture();zero.layers[0].data[0]=0;bad(zero);
});

test('intervalos inválidos, duplicados e sobrepostos são rejeitados',()=>{
 for(const firstgid of [0,-1,1.5,'17',15,14,0x10000000,0x0ffffff8]){
  const m=fixture();m.tilesets.find(x=>x.source===sourceA).firstgid=firstgid;bad(m);
 }
 const duplicate=fixture();duplicate.tilesets.push(clone(duplicate.tilesets[1]));bad(duplicate);
 const missing=fixture();missing.layers.pop();bad(missing);
});

test('descritores inválidos, caminhos e identidades não autorizadas',()=>{
 for(const change of [{columns:0},{columns:17},{tilewidth:16},{imagewidth:127},{imageheight:96},{margin:1},{spacing:1},{tiles:[]},{image:'../bad.png'},{image:'experimental_b.png'},{name:'lumen'}]){
  const r=resources();Object.assign(r[sourceA],change);bad(fixture(),r);
 }
 const absent=resources();delete absent[sourceA];bad(fixture(),absent);
 for(const path of ['../experimental_a.tsj','https://example.org/a.tsj','%2e%2e/a.tsj','/tilesets/experimental_a.tsj','tilesets/unknown.tsj']){
  const m=fixture();m.tilesets[0].source=path;bad(m);
 }
});

test('carregamento padrão rejeita mapa misto mesmo com opções ou nome',async()=>{
 const m=fixture(),fetcher=async url=>({ok:true,json:async()=>url.endsWith('lumen.tmj')?clone(m):clone(legacy)});
 await assert.rejects(api.load('tiled',{baseUrl:base,fetcher,experimental:true}),/experimentais não estão habilitados/);
});

test('formato histórico de um atlas é aceito na interface experimental',()=>{
 const m=clone(official),r=resources(),out=convert(m,r);
 assert.equal(out.tileCatalog.length,14);
 assert.deepEqual(pair(out,out.graphicLayers[0].tiles[0][0]),{tilesetId:'lumen',localId:legacy.tiles[0][0]});
 assert.deepEqual(plain(out.collision),plain(ctx.BlackoutCollision.fromLegacy(legacy.tiles,64,44)));
});
test('limite máximo válido de GID e cópia das propriedades',()=>{
 const m=fixture(),r=resources();m.tilesets.find(t=>t.source===sourceB).firstgid=0x0ffffff0;
 for(const layer of m.layers)layer.data=layer.data.map(gid=>gid>=40&&gid<=55 ? 0x0ffffff0+gid-40 : gid);
 r[sourceB].properties=[{name:'tag',type:'string',value:'original'}];
 const out=convert(m,r);
 assert.deepEqual(pair(out,out.graphicLayers[1].tiles[0][5]),{tilesetId:'experimental_b',localId:15});
 r[sourceB].properties[0].value='alterado';
 assert.equal(out.tilesets.find(t=>t.id==='experimental_b').properties[0].value,'original');
 assert.equal(Object.isFrozen(out.tilesets),true);
 assert.equal(Object.isFrozen(out.tilesets.find(t=>t.id==='experimental_b').properties[0]),true);
});

test('formatos incompatíveis e tentativas de substituir Collision são rejeitados',()=>{
 for(const mutate of [
  m=>m.tilesets.find(t=>t.source==='collision.tsj').source=sourceA,
  m=>m.tilesets.find(t=>t.source===sourceA).source='collision.tsj',
  m=>m.layers[1].type='objectgroup',
  m=>m.layers[1].compression='zlib',
  m=>m.layers[1].data.pop(),
  m=>m.infinite=true,
  m=>m.properties[0].value='../lumen_map.json'
 ]){const m=fixture();mutate(m);bad(m);}
 const r=resources();r['collision.tsj'].unexpected=true;bad(fixture(),r);
});
test('leitor operacional rejeita explicitamente formato experimental',async()=>{
 const {readMap}=require('../tools/read-map.js');
 await assert.rejects(readMap(path.join(world,'lumen.tmj'),fixture()),/experimentais não estão habilitados/);
});
