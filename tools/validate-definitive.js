'use strict';
// Load the same descriptors, Tiled entities and native PNG dimensions as the game.
const fs=require('node:fs'),path=require('node:path'),maps=require('../world-maps');
const root=path.resolve(process.argv[2]||'assets/world'),cache=new Map();
function file(p){const full=path.resolve(root,p);if(!full.startsWith(root+path.sep))throw Error('Path outside world');return full;}
const io={json:async p=>JSON.parse(fs.readFileSync(file(p),'utf8')),image:async(p,w,h)=>{
 const full=file(p);if(!cache.has(full)){const b=fs.readFileSync(full);if(b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==w||b.readUInt32BE(20)!==h)throw Error('Invalid native PNG '+p);cache.set(full,{naturalWidth:w,naturalHeight:h});}return cache.get(full);
}};
(async()=>{const catalog=maps.catalog(await io.json('maps_010.json'));for(const d of catalog.maps.values()){
 if(d.kind==='artistic'){const c=await require('./read-multi-map').readMultiMap(file(d.file));const links=maps.objects(await io.json(d.connections),d,catalog),arrivals=maps.arrivals(links,d,c.collision);console.log('RUNTIME VALID',d.id,c.width+'x'+c.height,c.entities.length+' approved entities',arrivals.size+' arrivals');}
 else{const c=await maps.residential(d,catalog,io);console.log('RUNTIME VALID',d.id,c.map.width+'x'+c.map.height,c.entities.length+' entities',c.arrivals.size+' arrivals');}
}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
