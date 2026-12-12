'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'), world=path.join(root,'assets/world');
const read=n=>JSON.parse(fs.readFileSync(path.join(world,n),'utf8'));
const official=read('lumen.tmj'), legacy=read('lumen_map.json'),visual=read('lumen.tsj'),logical=read('collision.tsj');
const ctx=vm.createContext({URL});ctx.window=ctx;
for(const file of ['collision.js','map-adapter.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const api=ctx.BlackoutMaps, base='http://localhost/', worldUrl=new URL('assets/world/',base);
const clone=x=>structuredClone(x);
const layer=(name,id,changes={})=>({id,name,type:'tilelayer',width:64,height:44,x:0,y:0,visible:true,opacity:1,data:Array(2816).fill(0),...changes});
const fixture=(names=[])=>{const map=clone(official);map.layers.splice(1,0,...names.map((n,i)=>layer(n,10+i)));return map;};
const convert=m=>api.convertTiled(m,visual,legacy,new URL('lumen.tsj',worldUrl).href,worldUrl,logical).map;
const plain=x=>JSON.parse(JSON.stringify(x));
const reject=m=>assert.throws(()=>convert(m),/Mapa BLACKOUT/);
const load=m=>api.load('tiled',{baseUrl:base,fetcher:async url=>({ok:true,json:async()=>clone(url.endsWith('lumen.tmj')?m:url.endsWith('lumen.tsj')?visual:url.endsWith('collision.tsj')?logical:legacy)})});

test('todas as combinações de camadas opcionais mantêm identidade e física',async()=>{
 const reference=convert(official);
 for(const names of [[],['details'],['structures'],['foreground'],['details','structures','foreground']]){
  const m=fixture(names), before=clone(m), out=await load(m);
  assert.deepEqual(plain(out.map.graphicLayers.map(x=>x.name)),['terrain',...names]);
  assert.strictEqual(out.map.tiles,out.map.graphicLayers[0].tiles);
  assert.ok(Object.isFrozen(out.map.graphicLayers) && Object.isFrozen(out.map.graphicLayers[0]));
  assert.deepEqual(plain(out.map.collision),plain(reference.collision));
  assert.deepEqual(m,before);
  for(const descriptor of out.map.graphicLayers.slice(1))assert.ok(descriptor.tiles.flat().every(v=>v===null));
 }
});

test('GID vazio, primeiro tile, deslocamento visual e GID lógico alternativo',()=>{
 const m=fixture(['details','structures','foreground']);
 m.tilesets[0].firstgid=17;m.tilesets[1].firstgid=72;
 m.layers[0].data=m.layers[0].data.map(v=>v+16);
 m.layers.at(-1).data=m.layers.at(-1).data.map(v=>v?72:0);
 m.layers[1].data[1]=17;m.layers[1].data[2]=18;
 m.layers[2].visible=false;m.layers[3].opacity=.35;
 const out=convert(m), d=out.graphicLayers[1];
 assert.deepEqual(plain(d.tiles[0].slice(0,3)),[null,0,1]);
 assert.deepEqual(plain(out.graphicLayers.map(({name,order,width,height,visible,opacity,tileset})=>({name,order,width,height,visible,opacity,tileset}))),[
  {name:'terrain',order:0,width:64,height:44,visible:true,opacity:1,tileset:'lumen'},
  {name:'details',order:1,width:64,height:44,visible:true,opacity:1,tileset:'lumen'},
  {name:'structures',order:2,width:64,height:44,visible:false,opacity:1,tileset:'lumen'},
  {name:'foreground',order:3,width:64,height:44,visible:true,opacity:.35,tileset:'lumen'}]);
 assert.deepEqual(plain(out.collision),plain(convert(official).collision));
});

test('edições visuais e físicas independentes e cópias de entrada',()=>{
 const original=fixture(['details','structures','foreground']), out=convert(original);
 for(const name of ['details','structures','foreground']){
  const m=clone(original), l=m.layers.find(x=>x.name===name);l.data[129]=1;l.visible=false;l.opacity=.2;
  assert.deepEqual(plain(convert(m).collision),plain(out.collision));
 }
 const m=clone(original);m.layers.at(-1).data[129]=15;
 const changed=convert(m);
 assert.deepEqual(plain(changed.graphicLayers),plain(out.graphicLayers));
 assert.notEqual(ctx.BlackoutCollision.create(changed).isSolid(1,2),ctx.BlackoutCollision.create(out).isSolid(1,2));
 original.layers[1].data[1]=1;legacy.props.npc[0]=19;
 assert.equal(out.graphicLayers[1].tiles[0][1],null);assert.equal(out.props.npc[0],18);legacy.props.npc[0]=18;
});

test('camadas inválidas, duplicadas, deslocadas e dimensões são rejeitadas',()=>{
 const mutations=[
  m=>m.layers.shift(),m=>m.layers.splice(1,0,clone(m.layers[0])),
  m=>m.layers.push(clone(m.layers.at(-1))),
  ...['details','structures','foreground'].map(n=>m=>{const l=layer(n,12);m.layers.splice(1,0,l,clone(l));}),
  m=>m.layers.splice(1,0,layer('unknown',12)),
  m=>m.layers.splice(1,0,layer('foreground',12),layer('details',13)),
  m=>m.layers.splice(1,0,layer('details',m.layers[0].id)),
  m=>m.layers.splice(1,0,layer('details',0)),
  m=>m.layers.splice(1,0,layer('details',12,{width:63})),
  m=>m.layers.splice(1,0,layer('details',12,{type:'objectgroup'})),
  m=>m.layers.splice(1,0,layer('details',12,{data:Array(2815).fill(0)})),
  m=>m.layers.splice(1,0,layer('details',12,{data:Array(2817).fill(0)})),
  m=>m.layers.splice(1,0,layer('details',12,{offsetx:1})),
  m=>m.layers.splice(1,0,layer('details',12,{encoding:'base64'})),
  m=>m.layers.splice(1,0,layer('details',12,{compression:'zlib'}))
 ];
 for(const mutate of mutations){const m=fixture();mutate(m);reject(m);}
});

test('GIDs e metadados inválidos rejeitados, extremos aceitos',()=>{
 for(const value of [-1,1.5,'1',15,99,0x80000001,0x10000000,null]){
  const m=fixture(['details']);m.layers[1].data[0]=value;reject(m);
 }
 for(const value of [-.1,1.1,'0.5',NaN,Infinity,null]){
  const m=fixture(['details']);m.layers[1].opacity=value;reject(m);
 }
 for(const value of [0,1,'false',null]){
  const m=fixture(['details']);m.layers[1].visible=value;reject(m);
 }
 for(const value of [0,1]){const m=fixture(['details']);m.layers[1].opacity=value;assert.equal(convert(m).graphicLayers[1].opacity,value);}
 const p=fixture(['details']);p.layers.at(-1).data[0]=1;reject(p);
 const absent=fixture(['details']);delete absent.layers[1].visible;delete absent.layers[1].opacity;
 assert.equal(convert(absent).graphicLayers[1].visible,true);assert.equal(convert(absent).graphicLayers[1].opacity,1);
});

test('oficial sem Collision é rejeitado e referências antigas expõem terrain',async()=>{
 const m=fixture(['details']);m.layers.pop();m.tilesets.pop();
 await assert.rejects(load(m),/Collision ausente/);
 const old=await api.load('legacy',{baseUrl:base,fetcher:async()=>({ok:true,json:async()=>clone(legacy)})});
 assert.strictEqual(old.map.tiles,old.map.graphicLayers[0].tiles);
 assert.deepEqual(plain(old.map.graphicLayers.map(x=>x.name)),['terrain']);
});
