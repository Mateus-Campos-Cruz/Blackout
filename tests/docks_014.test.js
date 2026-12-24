'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.BlackoutWorldMaps=require('../world-maps.js');
const root=path.resolve(__dirname,'..'),base=path.join(root,'assets/world'),read=p=>JSON.parse(fs.readFileSync(path.join(base,p),'utf8'));
const catalog=BlackoutWorldMaps.catalog(read('maps_010.json')),d=catalog.maps.get('docas_ferrugem');
const io={json:async p=>read(p),image:async(p,w,h)=>({src:p,naturalWidth:w,naturalHeight:h,width:w,height:h})};
function reachable(mask,start){const q=[start],seen=new Set([start.join(',')]);for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(a>=0&&b>=0&&a<mask[0].length&&b<mask.length&&!mask[b][a]&&!seen.has(k)){seen.add(k);q.push([a,b]);}}}return seen;}
(async()=>{
 const c=await BlackoutWorldMaps.residential(d,catalog,io),m=c.map,arrival=c.arrivals.get('entrada');
 assert.equal(m.interior,false);assert.deepEqual(m.graphicLayers.map(x=>x.name),['terrain','details','structures','foreground']);assert.equal(m.collision.length,44);assert.equal(m.collision[0].length,64);assert.ok(BlackoutWorldMaps.free(m.collision,arrival.x,arrival.y));
 assert.equal(m.animations.doc_water_01.frames,4);assert.ok(c.lights.rules.length>1);
 const cells=reachable(m.collision,[6,30]);
 assert.equal(cells.size,m.collision.flat().filter(v=>!v).length,'all free cells connected');
 for(const e of c.entities.filter(e=>['portal','arrival','checkpoint','poi','drone','dog','humanoid'].includes(e.type))){
   assert.ok(cells.has([Math.floor(e.x/32),Math.floor(e.y/32)].join(',')),e.id);
 }
 for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){
   const tile=c.graphics.catalog[c.graphics.terrain.tiles[y][x]];
   if(tile.id==='docks_water_edges_01b'&&tile.localId<4)assert.equal(m.collision[y][x],true,'water '+[x,y]);
   const box=m.graphicLayers.find(l=>l.name==='structures').tiles[y][x];
   if(c.graphics.catalog[box]?.id==='docks_containers_01c')assert.equal(m.collision[y][x],true,'container '+[x,y]);
 }
 for(const [x,y] of [[7,7],[44,6],[33,6],[5,25],[51,9],[55,13],[27,38],[9,38]])assert.equal(m.collision[y][x],true,'solid '+[x,y]);
 for(const [x,y] of [[7,9],[44,8],[51,12],[32,36],[50,14]])assert.equal(m.collision[y][x],false,'walkable '+[x,y]);
 assert.equal(c.entities.filter(e=>Number.isInteger(e.saveId)).length,12);
 for(const type of ['drone','dog','humanoid'])assert.equal(c.entities.filter(e=>e.type===type).length,4);
 assert.equal(new Set(c.entities.filter(e=>Number.isInteger(e.saveId)).map(e=>e.saveId)).size,12);
 const doors=c.entities.filter(e=>e.type==='portal'&&e.targetMap!=='rua9');
 assert.equal(doors.length,4);
 for(const e of doors){
  const inside=await BlackoutWorldMaps.residential(catalog.maps.get(e.targetMap),catalog,io);
  const reachableInside=reachable(inside.map.collision,[Math.floor(inside.arrivals.get('entrada').x/32),Math.floor(inside.arrivals.get('entrada').y/32)]);
  const exit=inside.entities.find(n=>n.type==='portal');
  assert.equal(exit.targetMap,d.id);assert(c.arrivals.has(exit.targetSpawn));
  for(const n of inside.entities.filter(n=>n.type==='portal'||n.clue))assert(reachableInside.has([Math.floor(n.x/32),Math.floor(n.y/32)].join(',')),n.id);
 }
 console.log('PASS physical coast, piers, hulls, buildings, fence, containers, patrol starts, approach to crane and all four interior return routes');
})().catch(e=>{console.error(e);process.exitCode=1;});
