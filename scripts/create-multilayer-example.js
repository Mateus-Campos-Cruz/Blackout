'use strict';
// Experimental fixture only. Resources must already be present beside the destination.
const fs=require('node:fs'),path=require('node:path');
const {readMap}=require('../tools/read-map.js');
async function main(){
 if(process.argv.length!==3)throw Error('Uso: node scripts/create-multilayer-example.js <destino.tmj>');
 const dest=path.resolve(process.argv[2]);
 if(path.extname(dest).toLowerCase()!=='.tmj')throw Error('Destino deve terminar em .tmj');
 const root=path.resolve(__dirname,'..');
 const map=JSON.parse(fs.readFileSync(path.join(root,'assets/world/lumen.tmj'),'utf8'));
 const terrain=map.layers[0], physical=map.layers[1];
 const oldVisual=map.tilesets[0].firstgid,oldLogical=map.tilesets[1].firstgid;
 map.tilesets[0].firstgid=17;map.tilesets[1].firstgid=72;
 terrain.data=terrain.data.map(gid=>gid-oldVisual+17);
 physical.data=physical.data.map(gid=>gid===oldLogical?72:gid);
 const make=(name,id,visible,opacity)=>({id,name,type:'tilelayer',width:64,height:44,x:0,y:0,visible,opacity,data:Array(2816).fill(0)});
 const details=make('details',11,true,0),structures=make('structures',12,false,.5),foreground=make('foreground',13,true,.5);
 map.properties.push({name:'auditoria004d',type:'string',value:'exemplo'});
 details.properties=[{name:'teste',type:'string',value:'camada'}];
 details.data[12*64+11]=17;details.data[12*64+12]=18;
 structures.data[12*64+11]=19;foreground.data[12*64+11]=20;
 map.layers=[terrain,details,structures,foreground,physical];map.nextlayerid=14;
 await readMap(dest,map);
 fs.writeFileSync(dest,JSON.stringify(map,null,2)+'\n',{flag:'wx'});
 process.stdout.write('Criado mapa experimental '+dest+'\n');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
