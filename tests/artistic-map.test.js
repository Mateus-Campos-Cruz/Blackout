'use strict';
const {test,before,after}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const {readMap}=require('../tools/read-map.js'),{readMultiMap}=require('../tools/read-multi-map.js'),physics=require('../collision.js');
const root=path.resolve(__dirname,'..'),world=path.join(root,'assets/world'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'blackout-f2-test-'));
const source=path.join(world,'lumen_artistic.tmj'),official=path.join(world,'lumen.tmj'),demo=path.join(tmp,'demo');
const clone=v=>JSON.parse(JSON.stringify(v)),read=dir=>readMultiMap(path.join(dir,'lumen_artistic.tmj'));
const preparation=path.join(root,'tests/fixtures/lumen_artistic_005f2.tmj');
before(()=>{const r=spawnSync(process.execPath,[path.join(root,'scripts/create-artistic-demonstration.js'),demo],{encoding:'utf8'});assert.equal(r.status,0,r.stderr)});
after(()=>{const t=fs.realpathSync(tmp),p=fs.realpathSync(os.tmpdir());if(path.dirname(t)!==p||!path.basename(t).startsWith('blackout-f2-test-'))throw Error('Destino inesperado');fs.rmSync(t,{recursive:true})});
function copy(name){const d=path.join(tmp,name);fs.cpSync(demo,d,{recursive:true});return d}
test('preparação 005-F2 isolada preserva terreno histórico e camadas extras vazias',async()=>{
 const bytes=fs.readFileSync(preparation),hash=require('node:crypto').createHash('sha256').update(bytes).digest('hex');
 assert.equal(hash,'16bc3da3019d5f260732dfc862751d2bed505ba55827887f48ad421e9f9d3a87');
 const m=JSON.parse(bytes),a=await readMultiMap(source,m),b=await readMap(official);
 assert.deepEqual(m.layers[0].data,JSON.parse(fs.readFileSync(official)).layers[0].data);
 assert.deepEqual(clone(a.collision),clone(b.collision));
 assert.equal(a.graphicLayers.slice(1).every(l=>l.tiles.flat().every(v=>v===null)),true);
});
test('mapa permanente preserva 2816 células, cinco camadas e cinco tilesets',async()=>{
 const a=await readMultiMap(source),b=await readMap(official),m=JSON.parse(fs.readFileSync(source,'utf8'));
 assert.deepEqual(clone(a.collision),clone(b.collision));assert.equal(a.collision.flat().filter(Boolean).length,1107);
 assert.deepEqual(Array.from(a.graphicLayers,x=>x.name),['terrain','details','structures','foreground']);
 assert(a.graphicLayers[1].tiles.flat().some(v=>v!==null));
 assert.equal(a.graphicLayers[2].tiles.flat().filter(v=>v!==null).length,478);assert.equal(a.graphicLayers[3].tiles.flat().every(v=>v===null),true);assert.equal(a.collisionLayer.visible,false);
 assert.deepEqual(Array.from(m.tilesets,x=>x.firstgid),[1,15,16,32,48,56,72,88,104,112,128,144,152,168,184,200,216,248,264,280,296,312,328,392]);assert.equal(a.tilesets.length,24);
 const model=physics.create({width:64,height:44,collision:a.collision});assert(model.isSolid(34,18,{gateOpen:false}));assert(!model.isSolid(34,18,{gateOpen:true}));
});
test('PNG e TSJ reais são validados e identidades locais são distintas',async()=>{
 const a=await read(demo);assert.deepEqual(Array.from(a.tilesets,t=>t.id),['lumen','collision','lumen_terrain_01','lumen_terrain_02','lumen_terrain_02_completion']);
 const cells=a.graphicLayers[0].tiles[8];assert.deepEqual(cells[2],{tilesetId:'lumen_terrain_01',localId:0});
 assert.deepEqual(cells[6],{tilesetId:'lumen_terrain_02',localId:0});assert.deepEqual(cells[10],{tilesetId:'lumen_terrain_02_completion',localId:0});
 assert.deepEqual(a.graphicLayers[1].tiles[9][6],{tilesetId:'lumen_terrain_02_completion',localId:7});
});
test('firstgids alternativos preservam identidades e máscara',async()=>{
 const original=await read(demo),m=JSON.parse(fs.readFileSync(path.join(demo,'lumen_artistic.tmj'),'utf8'));
 const refs=[[1,14,5],[15,15,120],[16,31,20],[32,47,40],[48,55,60]];
 for(const l of m.layers)l.data=l.data.map(g=>{if(!g)return 0;const r=refs.find(([a,b])=>g>=a&&g<=b);return r[2]+g-r[0]});
 m.tilesets.forEach((t,i)=>t.firstgid=refs[i][2]);m.tilesets.reverse();
 const changed=await readMultiMap(path.join(demo,'lumen_artistic.tmj'),m);
 assert.deepEqual(clone(original.graphicLayers),clone(changed.graphicLayers));assert.deepEqual(clone(original.collision),clone(changed.collision));
});
test('recursos ausentes e descritores inválidos não são aceitos',async()=>{
 const d=copy('bad');const ts=path.join(d,'tilesets/lumen/lumen_terrain_01.tsj'),im=path.join(d,'tilesets/lumen/lumen_terrain_01.png');
 const raw=fs.readFileSync(ts),obj=JSON.parse(raw);obj.tilecount=15;fs.writeFileSync(ts,JSON.stringify(obj));await assert.rejects(read(d),/inválid/);
 fs.writeFileSync(ts,raw);fs.unlinkSync(im);await assert.rejects(read(d));fs.unlinkSync(ts);await assert.rejects(read(d));
});
test('caminhos inseguros, GIDs inválidos e substituição física são rejeitados',async()=>{
 for(const ref of ['../lumen.tsj','https://evil.invalid/x.tsj','%2e%2e/x.tsj','tilesets/lumen/outro.tsj']){
  const m=JSON.parse(fs.readFileSync(path.join(demo,'lumen_artistic.tmj'),'utf8'));m.tilesets[2].source=ref;await assert.rejects(readMultiMap(path.join(demo,'lumen_artistic.tmj'),m));
 }
 for(const gid of [56,0x80000010,15]){const m=JSON.parse(fs.readFileSync(path.join(demo,'lumen_artistic.tmj'),'utf8'));m.layers[0].data[0]=gid;await assert.rejects(readMultiMap(path.join(demo,'lumen_artistic.tmj'),m))}
 const m=JSON.parse(fs.readFileSync(path.join(demo,'lumen_artistic.tmj'),'utf8'));m.layers.at(-1).data[0]=16;await assert.rejects(readMultiMap(path.join(demo,'lumen_artistic.tmj'),m));
});
test('mapa artístico não é aceito pelo carregamento normal nem sobrescrito',async()=>{
 await assert.rejects(readMap(source),/tilesets experimentais/);
 const before=fs.readFileSync(source),r=spawnSync(process.execPath,[path.join(root,'scripts/create-artistic-map.js'),source],{encoding:'utf8'});
 assert.notEqual(r.status,0);assert.match(r.stderr,/já existe/);assert.deepEqual(fs.readFileSync(source),before);
});
