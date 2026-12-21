'use strict';
// Load the same descriptors, Tiled entities and native PNG dimensions as the game.
const fs=require('node:fs'),path=require('node:path'),maps=require('../world-maps');
const root=path.resolve(process.argv[2]||'assets/world'),cache=new Map();
function file(p){const full=path.resolve(root,p);if(!full.startsWith(root+path.sep))throw Error('Path outside world');return full;}
const io={json:async p=>JSON.parse(fs.readFileSync(file(p),'utf8')),image:async(p,w,h)=>{
 const full=file(p);if(!cache.has(full)){const b=fs.readFileSync(full);if(b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==w||b.readUInt32BE(20)!==h)throw Error('Invalid native PNG '+p);cache.set(full,{naturalWidth:w,naturalHeight:h});}return cache.get(full);
}};
(async()=>{const catalog=maps.catalog(await io.json('maps_010.json')),npc=require('../npc-system'),dialogues=require('../dialogue-system');const hasNPC=[...catalog.maps.values()].some(d=>d.npcs),art=hasNPC?npc.validateArt(await io.json('narrative/appearances.json')):null,talk=hasNPC?dialogues.validate(await io.json('narrative/dialogues.json'),{maps:catalog.maps}):null;if(hasNPC)for(const a of Object.values(art.appearances)){await io.image(a.sheet,...a.sheetSize);await io.image(a.portrait,96,96);}for(const d of catalog.maps.values()){
 let context;
 if(d.kind==='artistic'){const c=await require('./read-multi-map').readMultiMap(file(d.file));const links=maps.objects(await io.json(d.connections),d,catalog),arrivals=maps.arrivals(links,d,c.collision);context={map:c,entities:links};console.log('RUNTIME VALID',d.id,c.width+'x'+c.height,c.entities.length+' approved entities',arrivals.size+' arrivals');}
 else{context=await maps.residential(d,catalog,io);console.log('RUNTIME VALID',d.id,context.map.width+'x'+context.map.height,context.map.entities.length+' entities',context.arrivals.size+' arrivals');}
 if(d.npcs){const actors=npc.parse(await io.json(d.npcs),d,context,art,talk);console.log('NPC VALID',d.id,actors.length,'stable actors');}
}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
