'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {readMultiMap}=require('../tools/read-multi-map.js');
const root=path.resolve(__dirname,'..'),world=path.join(root,'assets/world');
const source=path.join(world,'lumen_artistic.tmj');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const raw=read(source),original=read(path.join(root,'tests/fixtures/lumen_artistic_005f2.tmj')),previous=read(path.join(root,'tests/fixtures/lumen_artistic_007a.tmj'));
const layer=(m,n)=>m.layers.find(l=>l.name===n);
const counts=a=>Object.fromEntries([...a.reduce((m,g)=>m.set(g,(m.get(g)||0)+1),new Map())].sort((a,b)=>a[0]-b[0]));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const assertStructureMetadata=(a,b)=>{const {data:ignoredA,...ma}=a,{data:ignoredB,...mb}=b;assert.deepEqual(ma,mb);};

test('referência congelada 005-F2 preserva camadas vazias e terreno oficial',async()=>{
 const fixture=path.join(root,'tests/fixtures/lumen_artistic_005f2.tmj');
 assert.equal(hash(fixture),'16bc3da3019d5f260732dfc862751d2bed505ba55827887f48ad421e9f9d3a87');
 const m=await readMultiMap(source,original),official=read(path.join(world,'lumen.tmj'));
 assert.deepEqual(layer(original,'terrain').data,layer(official,'terrain').data);
 assert.deepEqual(layer(original,'Collision').data,layer(official,'Collision').data);
 assert(m.graphicLayers.slice(1).every(l=>l.tiles.flat().every(v=>v===null)));
 assert.equal(m.collisionLayer.visible,false);
});

test('inventário permanente por identidade e índice local',async()=>{
 const m=await readMultiMap(source),inventory={};
 for(const l of m.graphicLayers)for(const tile of l.tiles.flat())if(tile){
  const k=l.name+'/'+tile.tilesetId+'/'+tile.localId;inventory[k]=(inventory[k]||0)+1;
 }
 const expected={
  terrain:{lumen_terrain_01:{0:300,1:15,2:46,3:20,4:805,5:98,6:93,7:40,8:3,10:6,11:2},lumen_terrain_02:{0:92,1:43,2:4,3:4,4:3,8:4,9:4,10:2,11:2,12:4,13:4},lumen_terrain_02_completion:{0:1,1:1,2:1,3:1}},
  details:{lumen_terrain_01:{12:5,13:8,14:2,15:4},lumen_terrain_02_completion:{6:8,7:6}}
 };
 const art=Object.fromEntries(Object.entries(inventory).filter(([k])=>/^(terrain|details)\/lumen_terrain_/.test(k)));
 const flat={};for(const [l,tilesets] of Object.entries(expected))for(const [id,entries] of Object.entries(tilesets))for(const [i,n] of Object.entries(entries))flat[`${l}/${id}/${i}`]=n;
 assert.deepEqual(art,flat);assert.equal(Object.values(flat).reduce((a,b)=>a+b,0),1631);
 assert.equal(layer(raw,'terrain').data.filter((g,i)=>g!==layer(original,'terrain').data[i]).length,1919);
 assert.equal(layer(previous,'details').data.filter(Boolean).length,33);
 const groups=layer(raw,'Entities').objects.filter(o=>o.type==='building');for(let i=0;i<2816;i++){const x=i%64,y=Math.floor(i/64),now=layer(raw,'details').data[i],old=layer(previous,'details').data[i];if(!groups.some(o=>x>=o.x/32&&x<(o.x+o.width)/32&&y>=o.y/32&&y<(o.y+o.height)/32)){if(old===0&&now>=248&&now<392)continue;assert.equal(now,old);}}
});

test('atlas PNG e TSJ permanecem idênticos à referência auditada',()=>{
 const expected={
  'lumen_terrain_01.png':'7967396b2e6ba1aced5d44e1c1286f8c1a63049273a322af6a241a96dc166cf2',
  'lumen_terrain_02.png':'e7d2f243177333355d661bd4c14420f56efa044f279c0a9b845e25a53c846dad',
  'lumen_terrain_02_completion.png':'7f1e126e87a5e0dda4d0ef6d8c95fbe77afe61d6d93b31cf0261db318b212d1a',
  'lumen_terrain_01.tsj':'663e9155de0ef9469d158f348550e94e03f1613dadd018ff98d0257ad5ca1a03',
  'lumen_terrain_02.tsj':'afb667198c7601c31a8f9f7645713429729df4bc70ec655274bd1e9556ad89dc',
  'lumen_terrain_02_completion.tsj':'5d40148d1f16054a25e3b4b449e1f08645d74594d4273b267d2f7236b902286d'
 };for(const [name,digest] of Object.entries(expected))assert.equal(hash(path.join(world,'tilesets/lumen',name)),digest,name);
});

test('física e elementos históricos fora de rua e pavimento permanecem intactos',()=>{
 const a=layer(raw,'terrain').data,b=layer(original,'terrain').data;
 assert.equal(hash(path.join(world,'lumen_map.json')),'72e1e9960050d6533f90d1ed5e720b257bc0a67aaef416ba93e8844bb86e8984');
 assert.deepEqual(layer(raw,'Collision'),layer(original,'Collision'));
 assert.deepEqual(counts(layer(raw,'Collision').data),{'0':1709,'15':1107});
 let surfaces=0;
 for(let i=0;i<b.length;i++)if(![1,2,13].includes(b[i])){
  if(a[i]!==b[i]&&[3,4].includes(b[i])){assert(layer(raw,'Collision').data[i]);assert.equal(layer(raw,'structures').data[i],0);assert((a[i]>=56&&a[i]<72)||(a[i]>=88&&a[i]<100));surfaces++;}
  else assert.equal(a[i],b[i],`célula ${i%64},${Math.floor(i/64)}`);
 }
 assert.equal(surfaces,321);
 assert.deepEqual(layer(raw,'foreground'),layer(original,'foreground'));
 assertStructureMetadata(layer(raw,'structures'),layer(original,'structures'));
 const structures=layer(raw,'structures').data, originalStructures=layer(previous,'structures').data,groups=layer(raw,'Entities').objects.filter(o=>o.type==='building');
 for(let i=0;i<structures.length;i++){const x=i%64,y=Math.floor(i/64);if(!groups.some(o=>x>=o.x/32&&x<(o.x+o.width)/32&&y>=o.y/32&&y<(o.y+o.height)/32))assert.equal(structures[i],originalStructures[i]);}
 for(const [x,y] of [[34,18],[37,18],[45,30],[59,35],[25,27]]){
  const i=y*64+x;assert.equal(layer(raw,'Collision').data[i],layer(original,'Collision').data[i]);
 }
 assert.deepEqual(raw.properties,original.properties);assert.deepEqual(raw.tilesets.slice(0,5),original.tilesets);assert.equal(raw.tilesets[5].source,'tilesets/lumen/lumen_facades_03.tsj');assert.deepEqual(raw.tilesets.slice(0,6),previous.tilesets);
});

test('alterações indevidas nos metadados de structures são detectadas',()=>{
 const expected=layer(original,'structures');
 for(const [key,value] of [['id',999],['opacity',0.5],['visible',false],['x',1]]){const changed={...layer(raw,'structures'),[key]:value};assert.throws(()=>assertStructureMetadata(changed,expected),{name:'AssertionError'},key);}
});
