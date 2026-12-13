'use strict';
// Temporary technical samples only; never changes the prepared artistic map.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'..'),dest=path.resolve(process.argv[2]||'');
if(process.argv.length!==3)throw Error('Uso: node scripts/create-artistic-demonstration.js <novo-diretorio-temporario>');
const temp=fs.realpathSync(os.tmpdir()),parent=fs.realpathSync(path.dirname(dest)),rel=path.relative(temp,parent);
if(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))throw Error('Destino fora do temporário');
fs.mkdirSync(dest);fs.mkdirSync(path.join(dest,'tilesets'));fs.mkdirSync(path.join(dest,'tilesets/lumen'));
const world=path.join(root,'assets/world');
const files=['lumen_map.json','lumen.tsj','collision.tsj','tileset.png','collision.png',
 'tilesets/lumen/lumen_terrain_01.tsj','tilesets/lumen/lumen_terrain_02.tsj','tilesets/lumen/lumen_terrain_02_completion.tsj',
 'tilesets/lumen/lumen_terrain_01.png','tilesets/lumen/lumen_terrain_02.png','tilesets/lumen/lumen_terrain_02_completion.png'];
for(const name of files)fs.copyFileSync(path.join(world,name),path.join(dest,name),fs.constants.COPYFILE_EXCL);
// Freeze the 005-F2 demonstration independently of later permanent paintings.
const m=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/lumen_artistic_005f2.tmj'),'utf8'));
const terrain=m.layers[0].data,details=m.layers[1].data;
// Asfalto, calçada, meios-fios, cantos, transição, rampa e locais zero dos três atlas.
[16,20,22,24,32,40,44,47,48].forEach((gid,i)=>terrain[8*64+2+i]=gid);
details[9*64+2]=28;details[9*64+3]=29;details[9*64+4]=31;details[9*64+5]=54;details[9*64+6]=55;
fs.writeFileSync(path.join(dest,'lumen_artistic.tmj'),JSON.stringify(m,null,2)+'\n',{flag:'wx'});
console.log('Demonstração temporária criada: '+dest);
