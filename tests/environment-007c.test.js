'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {readMultiMap}=require('../tools/read-multi-map');
const file=path.resolve(__dirname,'../assets/world/lumen_artistic.tmj');
const raw=JSON.parse(fs.readFileSync(file,'utf8'));
const layer=(map,name)=>map.layers.find(l=>l.name===name);

test('007-C registra quatro atlas validados e sinalização em construções',async()=>{
 const map=await readMultiMap(file);
 for(const id of ['lumen_signage_08b','lumen_neon_08c','lumen_interactive_terminals_11a','lumen_collectibles_11c']){
  const ts=map.tilesets.find(t=>t.id===id);assert(ts,id);assert.equal(ts.tilewidth,32);assert.equal(ts.tileheight,32);assert.equal(ts.tilecount,16);
 }
 const signs=layer(raw,'details').data.filter(g=>g>=152&&g<168);assert.equal(signs.length,12);
 const wide=map.tilesets.find(t=>t.id==='lumen_signs_08a');assert.equal(wide.tilecount,32);assert.equal(wide.columns,8);
 assert.equal(layer(raw,'details').data.filter(g=>g>=216&&g<248).length,12);
 for(const [base,count] of [[248,10],[264,6],[280,26],[296,5],[312,8]])assert.equal(layer(raw,'details').data.filter(g=>g>=base&&g<base+16).length,count);
 assert.equal(layer(raw,'details').data.filter(g=>g>=328&&g<392).length,16);
 const trees=map.entities.filter(e=>e.atlasId==='lumen_urban_trees_10c');assert.equal(trees.length,4);for(const tree of trees){assert.equal(tree.width,64);assert.equal(tree.height,96);assert.equal(tree.groundOffset,6);assert(map.collision[Math.floor((tree.y-1)/32)][Math.floor(tree.x/32)]);}
 assert.equal(map.collision.flat().filter(Boolean).length,1107);
});

test('sinalização fora de construção e dispositivos em camada são rejeitados',async()=>{
 for(const gid of [152,168,184,200,248,264,296,312]){
  const m=structuredClone(raw);layer(m,'details').data[12*64+10]=gid;
  await assert.rejects(readMultiMap(file,m));
 }
 const m=structuredClone(raw),details=layer(m,'details').data;const index=details.findIndex(g=>g>=216&&g<248);details[index+1]=0;await assert.rejects(readMultiMap(file,m),/metades de letreiro/);
 const n=structuredClone(raw),nd=layer(n,'details').data,ni=nd.findIndex(g=>g>=328&&g<392);nd[ni+1]=0;await assert.rejects(readMultiMap(file,n),/equipamento 64x64 incompleto/);
 const t=structuredClone(raw);layer(t,'Entities').objects.find(o=>o.name==='urban_tree_10c_0').width=32;await assert.rejects(readMultiMap(file,t),/dimensão de objeto urbano inválida/);
});

test('descritores expandidos rejeitam dimensões e referências inválidas',async()=>{
 for(const edit of [m=>{m.tilesets[12].source='../inseguro.tsj'},m=>{m.tilesets[12].firstgid=1}]){
  const m=structuredClone(raw);edit(m);await assert.rejects(readMultiMap(file,m));
 }
});

test('superfícies arquitetônicas em terrain só ocupam células bloqueadas',async()=>{
 const terrain=layer(raw,'terrain').data,collision=layer(raw,'Collision').data;
 const cells=terrain.flatMap((gid,i)=>((gid>=56&&gid<72)||(gid>=88&&gid<100))?[i]:[]);
 assert.equal(cells.length,321);for(const i of cells)assert(collision[i],`célula ${i}`);
 for(const gid of [56,88]){const m=structuredClone(raw);layer(m,'terrain').data[12*64+10]=gid;await assert.rejects(readMultiMap(file,m));}
});
