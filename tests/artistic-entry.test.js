'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),world=path.join(root,'assets/world');
const ctx=vm.createContext({URL});ctx.window=ctx;
for(const f of ['collision.js','tiled-entities.js','map-adapter.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const maps=ctx.BlackoutMaps,base='http://localhost/';
const read=n=>JSON.parse(fs.readFileSync(path.join(world,n),'utf8'));
const names=['lumen_artistic.tmj','lumen_map.json','lumen.tsj','collision.tsj','tilesets/lumen/lumen_terrain_01.tsj','tilesets/lumen/lumen_terrain_02.tsj','tilesets/lumen/lumen_terrain_02_completion.tsj','tilesets/lumen/lumen_facades_03.tsj','tilesets/lumen/lumen_openings_04.tsj','tilesets/lumen/lumen_roofs_05.tsj','tilesets/lumen/lumen_building_extras_06.tsj','tilesets/lumen/lumen_urban_props_07a.tsj','tilesets/lumen/lumen_urban_equipment_07b.tsj','tilesets/lumen/lumen_urban_tall_07c.tsj'];
names.push(...['lumen_signage_08b','lumen_neon_08c','lumen_interactive_terminals_11a','lumen_collectibles_11c'].map(n=>'tilesets/lumen/'+n+'.tsj'));
names.push('tilesets/lumen/lumen_signs_08a.tsj');
names.push(...['lumen_industrial_pipes_09a','lumen_industrial_fences_09b','lumen_ground_vegetation_10a','lumen_urban_plants_10b','lumen_invasive_vegetation_10d'].map(n=>'tilesets/lumen/'+n+'.tsj'));
names.push('tilesets/lumen/lumen_energy_equipment_09c.tsj');
names.push('tilesets/lumen/lumen_urban_trees_10c.tsj');
function setup(edit=()=>{}){
 const files=Object.fromEntries(names.map(n=>[n,read(n)])),requests=[];edit(files);
 const fetcher=async url=>{const p=new URL(url).pathname, prefix='/assets/world/';assert(p.startsWith(prefix),'URL inesperada');const n=p.slice(prefix.length);requests.push(n);return files[n]===undefined?{ok:false,status:404}:{ok:true,json:async()=>files[n]}};
 return {files,requests,fetcher};
}
test('entrada artística usa somente mapa e cinco descritores fixos com física histórica',async()=>{
 const f=setup(),w=await maps.loadArtistic({baseUrl:base,fetcher:f.fetcher});
 assert.equal(w.experimental,true);assert.equal(w.map.collision.flat().length,2816);assert.equal(w.map.collision.flat().filter(Boolean).length,1107);
 assert.equal(w.tilesets.length,24);assert.equal(w.tilesets.filter(t=>t.type==='graphic').length,23);
 assert.deepEqual(f.requests.sort(),names.slice().sort());assert(w.tilesets.every(maps.isValidatedImageDescriptor));
 assert.equal(w.map.props.npc.join(','),'18,13');assert.equal(w.map.props.exit.join(','),'59,35');
});
test('arquivo ausente não provoca fallback',async()=>{
 for(const name of names){const f=setup(files=>delete files[name]);await assert.rejects(maps.loadArtistic({baseUrl:base,fetcher:f.fetcher}),/HTTP 404/);assert(!f.requests.includes('lumen.tmj'));}
});
test('referências, descritores, GIDs e física inválidos são rejeitados',async()=>{
 const cases=[
  f=>f['lumen_artistic.tmj'].tilesets[2].source='../x.tsj',
  f=>f['lumen_artistic.tmj'].tilesets[2].source='tilesets/experimental_a.tsj',
  f=>f['lumen_artistic.tmj'].tilesets[2].source=f['lumen_artistic.tmj'].tilesets[3].source,
  f=>f['tilesets/lumen/lumen_terrain_01.tsj'].image='../x.png',
  f=>f['tilesets/lumen/lumen_terrain_01.tsj'].imagewidth=96,
  f=>f['lumen_artistic.tmj'].layers[0].data[0]=0x80000010,
  f=>f['lumen_artistic.tmj'].layers[0].data[12*64+10]=56,
  f=>f['lumen_artistic.tmj'].tilesets[3].firstgid=20,
  f=>f['lumen_artistic.tmj'].layers.at(-1).data[0]=16,
  f=>f['lumen_artistic.tmj'].layers.at(-1).data[0]=0
 ];
 for(const change of cases){const f=setup(change);await assert.rejects(maps.loadArtistic({baseUrl:base,fetcher:f.fetcher}));}
});
test('carregamento oficial continua recusando o mapa artístico',async()=>{
 const f=setup(files=>{files['lumen.tmj']=files['lumen_artistic.tmj']});
 await assert.rejects(maps.load('tiled',{baseUrl:base,fetcher:f.fetcher}),/tilesets experimentais/);
});

test('Entities ausente, inválida ou portão em piso livre são rejeitados',async()=>{
 for(const change of [
  m=>m.layers=m.layers.filter(l=>l.name!=='Entities'),
  m=>m.layers.find(l=>l.name==='Entities').objects.find(o=>o.name==='npc').type='invalido',
  m=>{const g=m.layers.find(l=>l.name==='Entities').objects.find(o=>o.name==='gate');g.x=10.5*32;g.y=12.5*32}
 ]){const f=setup(files=>change(files['lumen_artistic.tmj']));await assert.rejects(maps.loadArtistic({baseUrl:base,fetcher:f.fetcher}));}
});

test('migração mantém todos os pontos e posições procedurais do legado',async()=>{
 const f=setup(),w=await maps.loadArtistic({baseUrl:base,fetcher:f.fetcher}),legacy=f.files['lumen_map.json'].props;
 for(const key of ['npc','gate','switch','archive','exit','cell','start','checkpoint'])for(let i=0;i<2;i++)assert(Math.abs(w.map.props[key][i]-legacy[key][i])<1e-9,key);
 for(const key of ['trees','crates','lamps','panels']){const a=w.map.props[key],b=legacy[key];assert.equal(a.length,b.length,key);for(const point of b)assert(a.some(p=>Math.abs(p[0]-point[0])<1e-9&&Math.abs(p[1]-point[1])<1e-9),key);}
 assert.equal(w.map.entities.length,101);
 for(const id of ['extension_01','extension_02'])assert(w.map.entities.some(e=>e.id===id&&e.type==='building'));
});
