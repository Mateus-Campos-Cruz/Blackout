'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const art=require('../crane-nine-art');
test('DOC-T02 clips follow recorded timing, native pivot and matching emissive cells',async()=>{
 const data=JSON.parse(fs.readFileSync('assets/world/docks/crane/animations.json','utf8'));
 class ImageMock{set src(value){this.path=value;this.naturalWidth=1024;this.naturalHeight=1024;queueMicrotask(()=>fs.existsSync(value)?this.onload():this.onerror());}}
 const pack=await art.load({fetcher:async()=>({ok:true,json:async()=>data}),ImageClass:ImageMock});
 for(const [id,clip] of Object.entries(data.clips).filter(([name])=>/^C\d\d$/.test(name))){const first=pack.frame(id,0),last=pack.frame(id,clip.duration_ms/1000-.001);assert.deepEqual(first.anchor,[82,220]);assert.equal(first.index,0);assert.equal(last.index,clip.frames.length-1);assert(first.mask.path.endsWith('_emission.png'));}
 const calls=[],lighting={spriteEmission:(...args)=>calls.push(args)};pack.draw({drawImage:(...args)=>calls.push(args)},'C01',0,200,300,lighting);assert.equal(calls.length,2);assert.deepEqual(calls[0].slice(5),[118,80,256,256]);
});
