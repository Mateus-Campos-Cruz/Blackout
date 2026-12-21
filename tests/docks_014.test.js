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
 assert.equal(c.graphics.catalog.filter(t=>t.id==='docks_building_sprites').length,3);assert.equal(m.animations.doc_water_01.frames,4);assert.equal(c.lights.rules.length,1);assert.ok(c.masks['emissive_reefer.png']);
 const reachableCells=reachable(m.collision,[Math.floor(arrival.x/32),Math.floor(arrival.y/32)]);for(const target of [[8,10],[45,27],[49,12]])assert.ok(reachableCells.has(target.join(',')),'route to '+target);
 assert.ok(!reachableCells.has('57,13'),'reserved area remains closed');assert.equal(c.entities.filter(e=>['drone','dog','humanoid','guindaste9'].includes(e.type)).length,0);
 assert.equal(c.entities.find(e=>e.id==='portal_lumen').targetSpawn,'retorno_oficina');assert.ok(catalog.maps.get('rua9').arrivals.includes('retorno_oficina'));
 for(const a of d.sprites){const b=fs.readFileSync(path.join(root,'assets/world',a.image));assert.equal(b.readUInt32BE(16),a.width);assert.equal(b.readUInt32BE(20),a.height);}
 console.log('PASS DOC-T01 atlas loading, native sprites, water animation, emissive mask, 64x44 collision, accessible evidence route, secured reserved yard, return portal and no boss');
})().catch(e=>{console.error(e);process.exitCode=1;});
