'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
const {generate}=require('../scripts/generate-collision.js');
const C=require('../collision.js'),root=path.join(__dirname,'../assets/world');
const read=n=>JSON.parse(fs.readFileSync(path.join(root,n),'utf8'));
const original=read('../../tests/fixtures/lumen_terrain.tmj'),legacy=read('lumen_map.json'),visual=read('lumen.tsj');
const logical=read('collision.tsj'),candidate=read('lumen.tmj');
const sha=buf=>crypto.createHash('sha256').update(buf).digest('hex');
test('PNG 32x32 RGBA vermelho translúcido com contorno',()=>{
 const b=fs.readFileSync(path.join(root,'collision.png'));
 assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(b.readUInt32BE(16),32);assert.equal(b.readUInt32BE(20),32);
 assert.equal(b[24],8);assert.equal(b[25],6);
 let p=8,chunks=[];while(p<b.length){const n=b.readUInt32BE(p),type=b.toString('ascii',p+4,p+8);if(type==='IDAT')chunks.push(b.subarray(p+8,p+8+n));p+=n+12;}
 const raw=zlib.inflateSync(Buffer.concat(chunks)),pixel=(x,y)=>[...raw.subarray(y*129+1+x*4,y*129+5+x*4)];
 const edge=pixel(0,0),center=pixel(16,16);
 assert.ok(edge[0]>edge[1]&&center[0]>center[1]&&edge[3]>0&&edge[3]<255&&center[3]>0&&center[3]<255);
 assert.notDeepEqual(edge,center);
});
test('tileset lógico e firstgid sem conflito',()=>{
 assert.deepEqual([logical.tilewidth,logical.tileheight,logical.tilecount,logical.columns,logical.image],[32,32,1,1,'collision.png']);
 assert.equal(candidate.tilesets[1].firstgid,original.tilesets[0].firstgid+visual.tilecount);
 assert.equal(candidate.tilesets[1].source,'collision.tsj');
});
test('camada invisível, GIDs válidos e equivalência das 2816 células',()=>{
 const layer=candidate.layers.find(l=>l.name==='Collision'),gid=candidate.tilesets[1].firstgid;
 assert.equal(layer.visible,false);assert.equal(layer.type,'tilelayer');assert.equal(layer.data.length,2816);
 assert.equal(layer.width,64);assert.equal(layer.height,44);
 const mask=C.fromLegacy(legacy.tiles,64,44);
 layer.data.forEach((v,i)=>{assert.ok(v===0||v===gid);assert.equal(v===gid,mask[Math.floor(i/64)][i%64]);});
 assert.equal(layer.data[18*64+34],gid);
});
test('terrain, propriedades e metadados permanecem idênticos',()=>{
 const clone=JSON.parse(JSON.stringify(candidate));clone.layers.pop();clone.tilesets.pop();clone.nextlayerid=original.nextlayerid;
 assert.deepEqual(clone,original);assert.deepEqual(candidate.layers[0],original.layers[0]);
 assert.notEqual(candidate.layers[0].id,candidate.layers[1].id);
});
test('geração determinística e candidato corresponde ao gerador',()=>{
 const a=JSON.stringify(generate(original,legacy,visual).candidate,null,2)+'\n';
 const b=JSON.stringify(generate(original,legacy,visual).candidate,null,2)+'\n';
 assert.equal(sha(a),sha(b));assert.equal(sha(a),sha(fs.readFileSync(path.join(root,'lumen.tmj'),'utf8').replace(/\r\n/g,'\n')));
});
test('entradas inválidas e GIDs visuais divergentes são rejeitados',()=>{
 const m=structuredClone(original);m.layers[0].data[0]=0;
 assert.throws(()=>generate(m,legacy,visual));assert.throws(()=>generate(original,{...legacy,width:63},visual));
});
