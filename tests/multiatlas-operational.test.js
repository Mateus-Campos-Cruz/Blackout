'use strict';
const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const {readMap}=require('../tools/read-map.js'),root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'blackout-005e-test-'));
const a=path.join(tmp,'a'),b=path.join(tmp,'b'),generator=path.join(root,'scripts/create-multiatlas-example.js');
const read=dir=>readMap(path.join(dir,'lumen.tmj'),undefined,false,true);
const raw=dir=>JSON.parse(fs.readFileSync(path.join(dir,'lumen.tmj'),'utf8'));
before(()=>{execFileSync(process.execPath,[generator,a]);execFileSync(process.execPath,[generator,b,'--alternate'])});
after(()=>{const t=fs.realpathSync(tmp),parent=fs.realpathSync(os.tmpdir());if(path.dirname(t)!==parent||!path.basename(t).startsWith('blackout-005e-test-'))throw Error('Destino inesperado');fs.rmSync(t,{recursive:true})});
test('três atlas, quatro camadas e máscara independente são lidos',async()=>{
 const x=await read(a);assert.equal(x.format,'tiled-multi');assert.deepEqual(Array.from(x.tilesets,t=>t.id),['lumen','collision','experimental_a','experimental_b']);
 assert.equal(x.tilesets[3].tilecount,15);assert.equal(x.tilesets[3].columns,4);
 assert.deepEqual(Array.from(x.graphicLayers[0].tiles[8].slice(2,7)),[{tilesetId:'lumen',localId:0},{tilesetId:'experimental_a',localId:0},{tilesetId:'experimental_b',localId:0},{tilesetId:'experimental_b',localId:4},{tilesetId:'experimental_b',localId:14}]);
 assert.equal(x.graphicLayers[1].tiles[0][0],null);assert.equal(x.graphicLayers[2].visible,false);assert.equal(x.graphicLayers[1].opacity,.5);
});
test('firstgids e ordem diferentes preservam semântica e física',async()=>{
 const x=await read(a),y=await read(b);assert.notEqual(x.logicalGid,y.logicalGid);
 assert.deepEqual(x.graphicLayers,y.graphicLayers);assert.deepEqual(x.collision,y.collision);
});
test('trocar atlas preservando local zero muda identidade da célula',async()=>{
 const x=await read(a),m=raw(a);m.layers[0].data[8*64+3]=50;
 const y=await readMap(path.join(a,'lumen.tmj'),m,false,true);
 assert.deepEqual(x.graphicLayers[0].tiles[8][3],{tilesetId:'experimental_a',localId:0});
 assert.deepEqual(y.graphicLayers[0].tiles[8][3],{tilesetId:'experimental_b',localId:0});
 assert.deepEqual(x.collision,y.collision);
});
test('referências inseguras e intervalos físicos inválidos são rejeitados',async()=>{
 for(const source of ['../lumen.tsj','https://evil.invalid/a.tsj','%2e%2e/x.tsj','C:/x.tsj','tilesets/missing.tsj']){
  const m=raw(a);m.tilesets[2].source=source;await assert.rejects(readMap(path.join(a,'lumen.tmj'),m,false,true));
 }
 for(const id of [16,36,0x80000001,15]){const m=raw(a);m.layers[0].data[0]=id;await assert.rejects(readMap(path.join(a,'lumen.tmj'),m,false,true))}
 const m=raw(a);m.tilesets[3].firstgid=21;await assert.rejects(readMap(path.join(a,'lumen.tmj'),m,false,true));
 const p=raw(a);p.layers.at(-1).data[0]=20;await assert.rejects(readMap(path.join(a,'lumen.tmj'),p,false,true));
});
test('arquivos ausentes e PNG corrompido são rejeitados',async()=>{
 const c=path.join(tmp,'bad');fs.cpSync(a,c,{recursive:true});const img=path.join(c,'tilesets/experimental_a.png');
 const bytes=fs.readFileSync(img);bytes[bytes.length-20]^=1;fs.writeFileSync(img,bytes);
 await assert.rejects(read(c),/PNG|CRC/);fs.unlinkSync(img);await assert.rejects(read(c));
 fs.unlinkSync(path.join(c,'tilesets/experimental_a.tsj'));await assert.rejects(read(c));
 const historical=JSON.parse(fs.readFileSync(path.join(root,'assets/world/lumen.tmj'),'utf8'));
 const old=path.join(c,'tileset.png'), original=fs.readFileSync(old);fs.writeFileSync(old,original.subarray(0,33));
 await assert.rejects(readMap(path.join(c,'lumen.tmj'),historical),/PNG/);
});
test('mudanças gráficas, visibilidade e opacidade não alteram colisões',async()=>{
 const x=await read(a),m=raw(a);m.layers[0].data[0]=50;m.layers[1].visible=false;m.layers[1].opacity=.2;
 const y=await readMap(path.join(a,'lumen.tmj'),m,false,true);assert.deepEqual(x.collision,y.collision);
 m.layers.at(-1).data[0]=m.layers.at(-1).data[0]===0?15:0;
 const z=await readMap(path.join(a,'lumen.tmj'),m,false,true);assert.notDeepEqual(y.collision,z.collision);assert.deepEqual(y.graphicLayers,z.graphicLayers);
});
test('imagem diferente com mesmas dimensões altera o hash comparado',async()=>{
 const c=path.join(tmp,'different');fs.cpSync(a,c,{recursive:true});
 const file=path.join(c,'tilesets/experimental_a.png'),bytes=fs.readFileSync(file);
 let pos=8,parts=[bytes.subarray(0,8)],changed=false;
 const crc=data=>{let v=0xffffffff;for(const byte of data){v^=byte;for(let k=0;k<8;k++)v=v&1?0xedb88320^(v>>>1):v>>>1}return (v^0xffffffff)>>>0};
 while(pos<bytes.length){const n=bytes.readUInt32BE(pos),type=bytes.toString('ascii',pos+4,pos+8),end=pos+n+12;
  if(type==='IDAT'){const raw=zlib.inflateSync(bytes.subarray(pos+8,pos+8+n));raw[1]^=1;const data=zlib.deflateSync(raw),chunk=Buffer.alloc(data.length+12);chunk.writeUInt32BE(data.length);chunk.write('IDAT',4);data.copy(chunk,8);chunk.writeUInt32BE(crc(chunk.subarray(4,8+data.length)),8+data.length);parts.push(chunk);changed=true}
  else parts.push(bytes.subarray(pos,end));pos=end;
 }
 assert(changed);fs.writeFileSync(file,Buffer.concat(parts));
 const x=await read(a),y=await read(c),original=x.tilesets.find(t=>t.id==='experimental_a'),altered=y.tilesets.find(t=>t.id==='experimental_a');
 assert.equal(original.imagewidth,altered.imagewidth);assert.equal(original.imageheight,altered.imageheight);assert.notEqual(original.imageSha256,altered.imageSha256);
});
test('modo padrão continua bloqueando mapa misto',async()=>{await assert.rejects(readMap(path.join(a,'lumen.tmj')),/tilesets experimentais/)});
