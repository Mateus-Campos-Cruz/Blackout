// Restricted local transport for BlackoutMaps.convertExperimental.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
const window={BlackoutCollision:require('../collision.js'),BlackoutTiledEntities:require('../tiled-entities.js')};
const adapter=path.join(__dirname,'../map-adapter.js');
vm.runInNewContext(fs.readFileSync(adapter,'utf8'),{window,URL},{filename:adapter});
const allowed=new Set(['lumen.tsj','collision.tsj','tilesets/experimental_a.tsj','tilesets/experimental_b.tsj',
 'tilesets/lumen/lumen_terrain_01.tsj','tilesets/lumen/lumen_terrain_02.tsj','tilesets/lumen/lumen_terrain_02_completion.tsj','tilesets/lumen/lumen_facades_03.tsj','tilesets/lumen/lumen_openings_04.tsj','tilesets/lumen/lumen_roofs_05.tsj','tilesets/lumen/lumen_building_extras_06.tsj','tilesets/lumen/lumen_urban_props_07a.tsj','tilesets/lumen/lumen_urban_equipment_07b.tsj','tilesets/lumen/lumen_urban_tall_07c.tsj','tilesets/lumen/lumen_signage_08b.tsj','tilesets/lumen/lumen_neon_08c.tsj','tilesets/lumen/lumen_interactive_terminals_11a.tsj','tilesets/lumen/lumen_collectibles_11c.tsj','tilesets/lumen/lumen_signs_08a.tsj']);
for(const id of ['lumen_industrial_pipes_09a','lumen_industrial_fences_09b','lumen_ground_vegetation_10a','lumen_urban_plants_10b','lumen_invasive_vegetation_10d','lumen_energy_equipment_09c','lumen_urban_trees_10c'])allowed.add('tilesets/lumen/'+id+'.tsj');
const crcTable=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function validatePng(bytes,d,name){
 if(bytes.length<57||!bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))throw Error('PNG inválido: '+name);
 let pos=8,parts=[],seenHeader=false,ended=false,width=0,height=0;
 while(pos<bytes.length){
  if(pos+12>bytes.length)throw Error('PNG truncado: '+name);
  const length=bytes.readUInt32BE(pos),end=pos+12+length;
  if(end>bytes.length)throw Error('PNG truncado: '+name);
  const type=bytes.toString('ascii',pos+4,pos+8),data=bytes.subarray(pos+8,pos+8+length);
  if(crc32(bytes.subarray(pos+4,pos+8+length))!==bytes.readUInt32BE(pos+8+length))throw Error('CRC PNG inválido: '+name);
  if(!seenHeader){
   if(type!=='IHDR'||length!==13)throw Error('IHDR PNG inválido: '+name);
   width=data.readUInt32BE(0);height=data.readUInt32BE(4);
   if(width!==d.imagewidth||height!==d.imageheight||data[8]!==8||data[9]!==6||data[10]||data[11]||data[12])
    throw Error('Dimensões ou formato PNG incompatíveis: '+name);
   seenHeader=true;
  }else if(type==='IHDR')throw Error('IHDR duplicado: '+name);
  if(type==='IDAT')parts.push(data);
  if(type==='IEND'){if(length||end!==bytes.length)throw Error('IEND inválido: '+name);ended=true;break}
  pos=end;
 }
 if(!ended||!parts.length)throw Error('PNG incompleto: '+name);
 const row=width*4+1, expected=row*height;
 let raw;try{raw=zlib.inflateSync(Buffer.concat(parts),{maxOutputLength:expected})}catch(e){throw Error('Dados PNG inválidos: '+name)}
 if(raw.length!==expected)throw Error('Dados PNG incompletos: '+name);
 for(let y=0;y<height;y++)if(raw[y*row]>4)throw Error('Filtro PNG inválido: '+name);
 return crypto.createHash('sha256').update(bytes).digest('hex');
}
function properties(obj){
 if(obj.properties===undefined)return [];
 if(!Array.isArray(obj.properties))throw Error('Propriedades Tiled inválidas');
 return [...obj.properties].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
}
async function readMultiMap(input,generated){
 const started=performance.now();
 const dir=fs.realpathSync(path.dirname(input));
 function local(relative){
  if(typeof relative!=='string'||relative.includes(String.fromCharCode(92))||path.isAbsolute(relative)||relative.split('/').some(p=>p==='..'||p==='.'))throw Error('Caminho local inválido: '+relative);
  const file=fs.realpathSync(path.join(dir,relative)),part=path.relative(dir,file);
  if(part.startsWith('..'+path.sep)||part==='..'||path.isAbsolute(part)||!fs.statSync(file).isFile())throw Error('Recurso local inválido: '+relative);
  return fs.readFileSync(file);
 }
 const raw=generated??JSON.parse(local(path.basename(input)).toString('utf8'));
 if(!Array.isArray(raw.tilesets))throw Error('Tilesets ausentes');
 const descriptors={};
 for(const ref of raw.tilesets){
  if(!ref||!allowed.has(ref.source))throw Error('Referência de tileset não autorizada: '+ref?.source);
  if(Object.hasOwn(descriptors,ref.source))throw Error('Referência duplicada: '+ref.source);
  descriptors[ref.source]=JSON.parse(local(ref.source).toString('utf8'));
 }
 const legacy=JSON.parse(local('lumen_map.json').toString('utf8'));
 const base='https://blackout.invalid/',root=new URL('assets/world/',base);
 const parsed=performance.now();
 const result=window.BlackoutMaps.convertExperimental(raw,descriptors,legacy,base);
 const converted=performance.now();
 const resources=result.tilesets.map(d=>{
  const u=new URL(d.imageUrl),prefix=root.pathname;
  if(u.origin!==root.origin||!u.pathname.startsWith(prefix))throw Error('Imagem não autorizada');
  const name=u.pathname.slice(prefix.length);
  const sha256=validatePng(local(name),d,name);
  return {id:d.id,type:d.type,source:d.source,image:name,imageSha256:sha256,firstgid:d.firstgid,
   tilecount:d.tilecount,columns:d.columns,tilewidth:d.tilewidth,tileheight:d.tileheight,
   imagewidth:d.imagewidth,imageheight:d.imageheight,margin:d.margin,spacing:d.spacing,properties:d.properties};
 });
 const validated=performance.now();
 const layers=result.graphicLayers.map(layer=>{
  const orig=raw.layers.find(v=>v.name===layer.name);
  return {...layer,id:orig.id,properties:properties(orig),tileset:null,tiles:layer.tiles.map(row=>row.map(index=>
   index===null?null:{tilesetId:result.tileCatalog[index].tilesetId,localId:result.tileCatalog[index].localId}))};
 });
 const physical=raw.layers.find(v=>v.name==='Collision');
 return {timings:{readMs:parsed-started,convertMs:converted-parsed,imageValidationMs:validated-converted},format:'tiled-multi',width:raw.width,height:raw.height,tilewidth:raw.tilewidth,tileheight:raw.tileheight,
  orientation:raw.orientation,tilesets:resources,collision:result.collision,graphicLayers:layers,
  entities:raw.layers.some(l=>l.name==='Entities')?window.BlackoutTiledEntities.parse(raw):null,
  mapProperties:properties(raw),collisionLayer:{name:'Collision',id:physical.id,properties:properties(physical),
   width:physical.width,height:physical.height,visible:physical.visible??true,opacity:physical.opacity??1,tileset:'collision'},
  logicalGid:resources.find(d=>d.type==='logical').firstgid};
}
module.exports={readMultiMap,validatePng};
