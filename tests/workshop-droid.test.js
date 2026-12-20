'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const robot=require('../workshop-droid'),maps=require('../world-maps'),state=require('../world-state');
const read=p=>JSON.parse(fs.readFileSync('assets/world/'+p));
test('Continue unlocks robot audio synchronously before asynchronous save loading',()=>{
 const source=fs.readFileSync('game.js','utf8'),start=source.slice(source.indexOf('function start(fresh='),source.indexOf('function startBase(')),calls=[];
 const context={DEFINITIVE:true,window:{BlackoutWorkshopDroid:{unlockAudio:()=>calls.push('audio')}},worldSession:{start:fresh=>{calls.push('load');return Promise.resolve(fresh);}}};
 require('node:vm').runInNewContext(start+';start(false);',context);assert.deepEqual(calls,['audio','load']);
});
async function context(){const c=maps.catalog(read('maps_010.json'));return maps.residential(c.maps.get('oficina_matteo'),c,{json:async p=>read(p),image:async(p,w,h)=>({naturalWidth:w,naturalHeight:h})});}
test('workshop robot starts off, roams safely at native anchors, and stops immediately',async()=>{
 const c=await context(),before=JSON.stringify(c.map.collision);let seed=42;const d=robot.create(c,{random:()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}}),origin=d.snapshot();
 d.update(30);assert.deepEqual(d.snapshot(),origin);assert.equal(d.toggle(),true);let minX=d.entity.x,maxX=minX,minY=d.entity.y,maxY=minY;
 for(let n=0;n<12000;n++){d.update(.05);assert(d.free(d.entity.x,d.entity.y));assert.equal(d.entity.ox,d.entity.x-32);assert.equal(d.entity.oy,d.entity.y-88);minX=Math.min(minX,d.entity.x);maxX=Math.max(maxX,d.entity.x);minY=Math.min(minY,d.entity.y);maxY=Math.max(maxY,d.entity.y);}
 assert(maxX-minX>300);assert(maxY-minY>200);assert.equal(JSON.stringify(c.map.collision),before);assert.equal(d.toggle(),false);const stopped=d.snapshot();d.update(60);assert.deepEqual(d.snapshot(),stopped);
});
test('electronic chirp repeats at 30 seconds, stops off, and restores remaining interval',async()=>{
 let sounds=0;const d=robot.create(await context(),{sound:()=>sounds++});d.toggle();for(let n=0;n<29;n++)d.update(1);assert.equal(sounds,0);d.update(1);assert.equal(sounds,1);
 for(let n=0;n<30;n++)d.update(1);assert.equal(sounds,2);for(let n=0;n<17;n++)d.update(1);const saved=d.snapshot();
 const next=robot.create(await context(),{sound:()=>sounds++});next.restore(saved);assert.deepEqual(next.snapshot(),saved);for(let n=0;n<12;n++)next.update(1);assert.equal(sounds,2);next.update(1);assert.equal(sounds,3);next.toggle();next.update(300);assert.equal(sounds,3);
});
test('closed doors and walls remain impassable, malformed positions fail before roaming',async()=>{
 const c=await context(),d=robot.create(c),door=c.map.entities.find(e=>e.type==='door');door.open=false;assert.equal(d.free(door.x,door.y),false);assert.equal(d.free(0,0),false);assert.throws(()=>d.restore({on:true,x:0,y:0}));assert.equal(d.dockCells.length,2);
});
test('optional robot save state is bounded and older v2 saves remain valid',()=>{
 const catalog=maps.catalog(read('maps_010.json')),save={version:2,activeMap:'oficina_matteo',player:{x:464,y:656,hp:6,maxhp:6,dir:'up',mode:0},ion:{x:490,y:620},global:{phase:1,upgrades:0,archive:false,complete:false},maps:{oficina_matteo:{entities:{droide_desativado:{on:true,x:112,y:624,soundElapsed:12}}}}};
 assert.equal(state.validate(save,catalog),save);for(const bad of [{x:Infinity},{x:-1},{y:9999},{soundElapsed:30},{soundElapsed:-1},{on:1}]){const s=structuredClone(save);Object.assign(s.maps.oficina_matteo.entities.droide_desativado,bad);assert.throws(()=>state.validate(s,catalog));}
 delete save.maps.oficina_matteo.entities.droide_desativado;assert.equal(state.validate(save,catalog),save);
});
test('original electronic voice uses scheduled Web Audio envelopes and can be silenced immediately',()=>{
 const prior=globalThis.actx,oscillators=[];
 const parameter=()=>({setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 try{globalThis.actx={state:'running',currentTime:4,destination:{},createGain:()=>({gain:parameter(),connect(){},disconnect(){}}),createOscillator(){const o={frequency:parameter(),starts:[],stops:[],connect(){},disconnect(){},start(t){this.starts.push(t);},stop(t){this.stops.push(t);}};oscillators.push(o);return o;}};
  robot.chirp();assert.equal(oscillators.length,5);assert(oscillators.every(o=>o.type==='sine'&&o.starts[0]>=4&&o.stops[0]>o.starts[0]));robot.silence();assert(oscillators.every(o=>o.stops.length===2&&o.stops[1]===undefined));
 }finally{robot.silence();if(prior===undefined)delete globalThis.actx;else globalThis.actx=prior;}
});
test('activation waits for audio resume and switching off cancels a pending chirp',async()=>{
 const prior=globalThis.actx;let resume;try{
  globalThis.actx={state:'suspended',resume:()=>new Promise(resolve=>{resume=resolve;})};
  const pending=robot.playActivation();robot.silence();globalThis.actx.state='running';resume();assert.equal(await pending,false);
 }finally{robot.silence();if(prior===undefined)delete globalThis.actx;else globalThis.actx=prior;}
});
