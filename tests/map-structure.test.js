'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=n=>JSON.parse(fs.readFileSync(path.join(root,'assets/world',n),'utf8'));
const legacy=read('lumen_map.json'),historical=read('../../tests/fixtures/lumen_terrain.tmj'),official=read('lumen.tmj'),ts=read('lumen.tsj');
const ctx={window:{BlackoutCollision:require('../collision.js')},URL};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'map-adapter.js'),'utf8'),ctx);
const api=ctx.window.BlackoutMaps,clone=v=>JSON.parse(JSON.stringify(v));
const baseUrl='http://localhost/'; const fileRoot=new URL('assets/world/',baseUrl);
const convert=m=>api.convertTiled(m,ts,legacy,new URL('lumen.tsj',fileRoot).href,fileRoot);
const rejectMutation=(source,fn)=>{const m=clone(source);fn(m);assert.throws(()=>api.inspectStructure(m),/Mapa BLACKOUT/);};
const fetcher=async url=>({ok:true,json:async()=>url.endsWith('lumen_terrain.tmj')?historical:url.endsWith('lumen.tsj')?ts:legacy});

test('estrutura legada reconhecida',()=>assert.equal(api.inspectStructure(legacy).format,'legacy'));
test('Tiled anterior reconhecido',()=>assert.equal(api.inspectStructure(historical).format,'tiled-terrain'));
test('oficial Collision reconhecido',()=>assert.equal(api.inspectStructure(official).format,'tiled-collision'));
test('terrain ausente rejeitada',()=>rejectMutation(official,m=>m.layers.shift()));
test('Collision duplicada rejeitada',()=>rejectMutation(official,m=>m.layers.push(clone(m.layers[1]))));
test('camada desconhecida rejeitada',()=>rejectMutation(official,m=>m.layers[1].name='decoracao'));
test('tipo incorreto rejeitado',()=>rejectMutation(official,m=>m.layers[1].type='objectgroup'));
test('dimensoes incompatíveis rejeitadas',()=>rejectMutation(official,m=>m.layers[1].width=63));
test('quantidade de células incorreta rejeitada',()=>rejectMutation(official,m=>m.layers[1].data.pop()));
test('tileset adicional não autorizado rejeitado',()=>rejectMutation(official,m=>m.tilesets.push({firstgid:16,source:'evil.tsj'})));
test('referência Collision não autorizada rejeitada',()=>rejectMutation(official,m=>m.tilesets[1].source='../collision.tsj'));
test('intervalos de tilesets sobrepostos rejeitados',()=>rejectMutation(official,m=>m.tilesets[1].firstgid=14));
test('ID duplicado de camada rejeitado',()=>rejectMutation(official,m=>m.layers[1].id=m.layers[0].id));
test('dados comprimidos rejeitados',()=>rejectMutation(official,m=>m.layers[1].compression='zlib'));
test('conversão sem conteúdo de collision.tsj é rejeitada',()=>assert.throws(()=>convert(official),/tileset Collision/));
test('carregamento rejeita tileset visual no lugar do lógico',async()=>{
 let requestedLogical=false;
 const fetchCandidate=async url=>({ok:true,json:async()=>{
  if(url.endsWith('collision.tsj')){requestedLogical=true;return ts;}
  if(url.endsWith('lumen.tmj'))return official;
  return url.endsWith('lumen.tsj')?ts:legacy;
 }});
 await assert.rejects(api.load('tiled',{baseUrl,fetcher:fetchCandidate}),/tileset Collision/);
 assert.equal(requestedLogical,true);
});
test('carregamento histórico preserva mapa completo',async()=>{
 const actual=await api.loadTerrain({baseUrl,fetcher});
 const {collision, graphicLayers, ...original} = actual.map;
 assert.equal(JSON.stringify(original),JSON.stringify(legacy));
 assert.deepEqual(collision,ctx.window.BlackoutCollision.fromLegacy(legacy.tiles,64,44));
 assert.equal(actual.imageUrl,'http://localhost/assets/world/tileset.png');
});
test('carregamento legado preservado',async()=>{
 const actual=await api.load('legacy',{baseUrl,fetcher});
 const {collision, graphicLayers, ...original} = actual.map;
 assert.equal(JSON.stringify(original),JSON.stringify(legacy));
 assert.deepEqual(collision,ctx.window.BlackoutCollision.fromLegacy(legacy.tiles,64,44));
});
