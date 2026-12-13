'use strict';
// Creates a separate, unpainted experimental map. Never overwrites a file.
const fs=require('node:fs'),path=require('node:path');
const {readMultiMap}=require('../tools/read-multi-map');
async function main(){
 if(process.argv.length!==3)throw Error('Uso: node scripts/create-artistic-map.js <lumen_artistic.tmj>');
 const dest=path.resolve(process.argv[2]);
 if(path.basename(dest)!=='lumen_artistic.tmj')throw Error('Destino deve chamar-se lumen_artistic.tmj');
 if(fs.existsSync(dest))throw Error('Destino já existe: '+dest);
 const root=path.resolve(__dirname,'..'),official=path.join(root,'assets/world/lumen.tmj');
 const map=JSON.parse(fs.readFileSync(official,'utf8'));
 const terrain=map.layers[0],collision=map.layers[1];
 const make=(name,id)=>({id,name,type:'tilelayer',x:0,y:0,width:map.width,height:map.height,opacity:1,visible:true,data:Array(map.width*map.height).fill(0)});
 map.layers=[terrain,make('details',3),make('structures',4),make('foreground',5),collision];
 map.nextlayerid=Math.max(map.nextlayerid,6);
 map.tilesets.push({firstgid:16,source:'tilesets/lumen/lumen_terrain_01.tsj'},
  {firstgid:32,source:'tilesets/lumen/lumen_terrain_02.tsj'},
  {firstgid:48,source:'tilesets/lumen/lumen_terrain_02_completion.tsj'});
 const result=await readMultiMap(dest,map);
 if(result.collision.flat().filter(Boolean).length!==1107)throw Error('Máscara física divergente');
 fs.writeFileSync(dest,JSON.stringify(map,null,2)+'\n',{flag:'wx'});
 console.log('Mapa experimental criado: '+dest);
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
