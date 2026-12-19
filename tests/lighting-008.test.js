'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const lighting=require('../lighting');
const root=path.resolve(__dirname,'..'),config=JSON.parse(fs.readFileSync(path.join(root,'assets/lighting/config.json')));
test('008 runtime contains all five audited families and valid animation durations',()=>{
 assert.equal(config.audit.hashes,155);assert.equal(config.audit.originalEmissions,149);
 assert.equal(Object.keys(config.resources).length,104);assert.equal(Object.keys(config.images).length,5);
 for(const a of config.animations){assert.equal(a.frames.reduce((n,f)=>n+f.duration_ms,0),a.total_duration_ms);for(const f of a.frames)assert(config.resources[f.id]);}
 for(const m of config.masks)assert(fs.existsSync(path.join(root,'assets/lighting',m)));
});
test('008 timed sequences loop and one-shot sequences expire',()=>{
 const flicker=config.animations.find(a=>a.id==='LIGHT-FLICKER'),surge=config.animations.find(a=>a.id==='ENERGY-SURGE');
 assert.equal(lighting.animationFrame(flicker,.221),'LUM-T12-C-01');
 assert.equal(lighting.animationFrame(flicker,1.4),'LUM-T12-C-00');
 assert.equal(lighting.animationFrame(surge,1.061),null);
 assert.equal(lighting.animationFrame(surge,-.1),null);
});
test('008 light rays stop at architectural rectangles',()=>{
 assert.equal(lighting.rayRect(0,0,1,0,{x:30,y:-20,w:32,h:40}),30);
 assert.equal(lighting.rayRect(0,50,1,0,{x:30,y:-20,w:32,h:40}),Infinity);
 const shape=lighting.visibility(0,0,100,[{x:30,y:-50,w:32,h:100}],64);
 assert(Math.abs(shape[0][0]-30)<.01);assert(Math.abs(shape[32][0]+100)<.01);
 assert(!lighting.pointInPolygon(60,0,shape));assert(lighting.pointInPolygon(10,0,shape));
});
test('008 physics alone does not create an architectural shadow',()=>{
 const catalog=[{id:'lumen_terrain_01',localId:0},{id:'lumen_facades_03',localId:0}];
 const map={width:2,height:1,entities:[],collision:[[true,true]],graphicLayers:[{name:'terrain',tiles:[[0,1]]},{name:'details',tiles:[[null,null]]}]};
 assert.deepEqual(lighting.architecturalWalls(map,{catalog}),[{x:32,y:0,w:32,h:32}]);
});
test('008 emissive rules retain source identity, native crop, and powered parent',()=>{
 const lamp=config.rules.find(r=>r.overlay==='LUM-T12-B-05');
 assert.deepEqual(lamp.rect,[0,0,32,64]);assert.deepEqual(lamp.crop,[0,0,32,32]);
 const window=config.rules.find(r=>r.overlay==='LUM-T12-B-02');
 assert.equal(window.owner,'LUM-BLD-03');
 const split=config.rules.find(r=>r.source==='lumen_signs_08a'&&r.crop[0]===32);
 assert(split);assert.equal(split.crop[2],32);assert.equal(split.rect[2],32);
});
