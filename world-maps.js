/* Controlled finite-map catalog and Tiled residential adapter. No global GIDs. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutWorldMaps=api;})(globalThis,()=>{
'use strict';
const fail=s=>{throw Error(s)},id=s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(s);
function path(s){if(typeof s!=='string'||!/^[-a-zA-Z0-9_/]+\.(tmj|tsj|json|png)$/.test(s)||s.split('/').some(p=>p==='..'||p==='.'||!p))fail('Referência de arquivo inválida');return s;}
function catalog(raw){
 if(raw?.version!==1||!Array.isArray(raw.maps)||!raw.maps.length||raw.maps.length>32)fail('Catálogo inválido');
 const maps=new Map();for(const d of raw.maps){if(!id(d.id)||maps.has(d.id)||!['artistic','residential','composed','docks'].includes(d.kind)||!Number.isInteger(d.width)||!Number.isInteger(d.height)||d.width<3||d.height<3||d.width>256||d.height>256||d.tileSize!==32)fail('Descritor inválido');path(d.file);if(d.connections)path(d.connections);if(d.npcs)path(d.npcs);if(d.resources)path(d.resources);if(d.lights)path(d.lights);if(!Array.isArray(d.arrivals)||new Set(d.arrivals).size!==d.arrivals.length||d.arrivals.some(x=>!id(x)))fail('Chegadas inválidas');for(const t of d.tilesets||[]){path(t.source);path(t.image);}for(const a of d.animations||[]){if(!id(a.id)||!Number.isInteger(a.frameMs)||a.frameMs<20||!Number.isInteger(a.frames)||a.frames<1||a.frames>16)fail('Animacao invalida');path(a.image);}for(const a of d.sprites||[]){if(!id(a.atlasId)||!Number.isInteger(a.localId)||a.localId<0||!Number.isInteger(a.width)||!Number.isInteger(a.height)||a.width<=0||a.height<=0||!Array.isArray(a.anchor)||a.anchor.length!==2||a.anchor.some(n=>!Number.isFinite(n)))fail('Sprite de entidade invalido');path(a.image);}maps.set(d.id,d);}
 if(!maps.has(raw.initial)||!Number.isFinite(raw.transitionMs)||raw.transitionMs<0||raw.transitionMs>2000)fail('Entrada do catálogo inválida');return {maps,initial:raw.initial,transitionMs:raw.transitionMs};
}
function objects(tmj,d,c){
 if(tmj.width!==d.width||tmj.height!==d.height||tmj.tilewidth!==32||tmj.tileheight!==32||tmj.orientation!=='orthogonal'||tmj.infinite)fail('Dimensões do mapa incompatíveis');
 const layers=tmj.layers.filter(l=>l.type==='objectgroup');if(layers.length!==1||layers[0].name!=='Entities'||['x','y','offsetx','offsety'].some(k=>(layers[0][k]||0)!==0))fail('Entities ausente ou deslocada');
 const ids=new Set(),names=new Set();return layers[0].objects.map(o=>{
  const allowed=[...(d.kind==='docks'?['drone','dog','humanoid']:[]),'arrival','portal','prop','door','toggle','collectible',...(d.exploration?['anchor','poi','checkpoint','urban','building']:[])];
  if(!Number.isSafeInteger(o.id)||o.id<=0||ids.has(o.id)||!id(o.name)||names.has(o.name)||!allowed.includes(o.type)||!Number.isFinite(o.x)||!Number.isFinite(o.y)||o.x<0||o.y<0||o.x>d.width*32||o.y>d.height*32||o.rotation)fail('Objeto inválido');ids.add(o.id);names.add(o.name);
  const p=Object.create(null);for(const x of o.properties||[]){if(Object.hasOwn(p,x.name)||['__proto__','constructor','prototype'].includes(x.name))fail('Propriedade duplicada/insegura');p[x.name]=x.value;}
  const e={...o,...p,id:o.name,tiledId:o.id};
  if(o.type==='portal'&&(!c.maps.has(e.targetMap)||!c.maps.get(e.targetMap).arrivals.includes(e.targetSpawn)||e.interaction!=='manual'||typeof e.enabled!=='boolean'))fail('Destino de portal inválido');
  if(o.type==='arrival'&&(!d.arrivals.includes(e.id)||!['up','down','left','right'].includes(e.direction)||![e.ionX,e.ionY].every(Number.isFinite)||Math.abs(e.ionX)>96||Math.abs(e.ionY)>96))fail('Chegada inválida');
  for(const k of ['open','on','collected','requiresPower','controlsPower','environmentOnly'])if(e[k]!==undefined&&typeof e[k]!=='boolean')fail('Estado inicial inválido');
  return e;
 });
}
function free(mask,x,y,rx=10,ry=9){return [[x-rx,y-ry],[x+rx,y-ry],[x-rx,y+ry],[x+rx,y+ry]].every(([a,b])=>{const row=mask[Math.floor(b/32)];return row&&row[Math.floor(a/32)]===false;});}
function arrivals(entities,d,mask){const result=new Map(entities.filter(e=>e.type==='arrival').map(e=>[e.id,e]));for(const name of d.arrivals){const a=result.get(name);if(!a||!free(mask,a.x,a.y))fail('Chegada ausente ou bloqueada: '+name);}return result;}
async function residential(d,c,io){
 const raw=await io.json(d.file),entities=objects(raw,d,c),catalog=[],byGid=new Map(),images={};
 if(raw.tilesets.length!==d.tilesets.length+1)fail('Referências de atlas incompatíveis');
 let end=0;for(const ref of raw.tilesets){if(!Number.isSafeInteger(ref.firstgid)||ref.firstgid<=end)fail('Faixa GID inválida');const expected=d.tilesets.find(t=>t.source===ref.source);if(ref.source==='collision.tsj'){if(ref!==raw.tilesets.at(-1))fail('Collision fora de ordem');end=ref.firstgid;continue;}if(!expected)fail('Atlas não autorizado');const sourcePath=(d.tilesetBase||'')+ref.source;const ts=await io.json(path(sourcePath));for(const k of ['name','tilewidth','tileheight','tilecount','columns','image','imagewidth','imageheight','margin','spacing'])if(ts[k]!==expected[k])fail('Atlas divergente: '+k);const im=await io.image(sourcePath.slice(0,sourcePath.lastIndexOf('/')+1)+path(ts.image),ts.imagewidth,ts.imageheight);images[ts.name]=im;for(let n=0;n<ts.tilecount;n++){byGid.set(ref.firstgid+n,catalog.length);catalog.push({id:ts.name,localId:n,image:im,sx:n%ts.columns*ts.tilewidth,sy:Math.floor(n/ts.columns)*ts.tileheight,tw:ts.tilewidth,th:ts.tileheight});}end=ref.firstgid+ts.tilecount-1;}
 for(const sprite of d.sprites||[]){const im=await io.image(sprite.image,sprite.width,sprite.height);catalog.push({id:sprite.atlasId,localId:sprite.localId,image:im,sx:0,sy:0,tw:sprite.width,th:sprite.height,anchor:sprite.anchor});}
 const layers=[],names=new Set();let mask;const collisionGid=raw.tilesets.at(-1).firstgid;
 for(const l of raw.layers.filter(l=>l.type==='tilelayer')){if(names.has(l.name)||!['terrain','details','structures','foreground','Collision'].includes(l.name)||l.width!==d.width||l.height!==d.height||!Array.isArray(l.data)||l.data.length!==d.width*d.height)fail('Camada inválida');names.add(l.name);const cells=l.data.map(g=>{if(!Number.isSafeInteger(g)||g<0||g>=0x20000000)fail('GID inválido');if(l.name==='Collision'){if(g!==0&&g!==collisionGid)fail('Collision inválida');return g!==0;}if(g===0)return null;if(!byGid.has(g))fail('GID sem atlas');const index=byGid.get(g);if(catalog[index].tw!==32||catalog[index].th!==32)fail('Sprite em camada de tiles');return index;});const rows=Array.from({length:d.height},(_,y)=>cells.slice(y*d.width,(y+1)*d.width));if(l.name==='Collision')mask=rows;else layers.push({name:l.name,width:d.width,height:d.height,tiles:rows,visible:l.visible!==false,opacity:l.opacity??1});}
 if(names.size!==5||!mask)fail('Camadas obrigatórias ausentes');
 const resources=await io.json(d.resources),resourceMap=resources.resources;
 for(const e of entities.filter(e=>e.gid)){const r=resourceMap[e.resource];if(!r||!byGid.has(e.gid))fail('Recurso de objeto inexistente');const tile=catalog[byGid.get(e.gid)];if(tile.id!==r.atlas.split('/').at(-1).slice(0,-4)||tile.localId!==r.local_index||e.width!==tile.tw||e.height!==tile.th)fail('Recorte de objeto divergente');e.resourceInfo=r;e.tile=tile;e.ox=e.x;e.oy=e.y-e.height;e.x=e.ox+r.anchor_px[0];e.y=e.oy+r.anchor_px[1];e.state=e.type==='toggle'&&!e.on?'off':'on';if(e.type==='door'){e.doorStates=resources.doors.doors.find(a=>a.orientation===r.orientation)?.states;if(!e.doorStates)fail('Orientação da porta inválida');}}
 for(const e of entities){let node=e;const chain=new Set([e.id]);while(node.parent){const parent=entities.find(a=>a.id===node.parent);if(!parent||chain.has(parent.id)||!parent.gid)fail('Suporte de objeto inválido');chain.add(parent.id);node=parent;}}
 const firstArrival=entities.find(e=>e.type==='arrival'&&e.id===d.arrivals[0]);if(!firstArrival)fail('Chegada inicial ausente');
 const start=[firstArrival.x/32-.5,firstArrival.y/32-.5];
 const props={start,checkpoint:start,npc:[-100,-100],gate:[-100,-100],switch:[-100,-100],archive:[-100,-100],exit:[-100,-100],cell:[-100,-100],trees:[],lamps:[],crates:[],panels:[]};
 const map={width:d.width,height:d.height,collision:mask,graphicLayers:layers,entities,props,interior:d.environment==='interior',resourceMap,visualOccluders:[],exploration:d.exploration===true,environment:d.environment||'interior',displayName:d.name,urbanRefs:new Map(catalog.map((t,i)=>[t.id+':'+t.localId,i]))};
 for(const e of entities.filter(e=>e.type==='urban'))if(!id(e.atlasId)||!Number.isInteger(e.localId)||e.localId<0||!e.width||!e.height||!new Map(catalog.map((t,i)=>[t.id+':'+t.localId,i])).has(e.atlasId+':'+e.localId))fail('Entidade urban inv??lida');
 map.portRegion=d.id.startsWith('docas_');
 const arrivalMap=arrivals(entities,d,mask);
 if(d.occluders?.length){for(const r of d.occluders){if(![r.x,r.y,r.w,r.h].every(Number.isFinite)||r.x<0||r.y<0||r.w<=0||r.h<=0||r.x+r.w>d.width*32||r.y+r.h>d.height*32)fail('Oclusor inválido');map.visualOccluders.push({...r});}}
 else for(let y=0;y<d.height;y++)for(let x=0;x<d.width;x++)if(layers.find(l=>l.name==='structures').tiles[y][x]!==null)map.visualOccluders.push({x:x*32,y:y*32,w:32,h:32});
 for(const e of entities.filter(e=>e.resourceInfo?.offSprite))e.offImage=await io.image(path(e.resourceInfo.offSprite),e.width,e.height);
 const lights=await io.json(d.lights),maskDirectory=d.lights.slice(0,d.lights.lastIndexOf('/')+1);const masks={};for(const rule of lights.rules)masks[rule.mask]=await io.image(maskDirectory+path(rule.mask),rule.crop[2],rule.crop[3]);const animations={};for(const a of d.animations||[])animations[a.id]={image:await io.image(a.image,32*a.frames,32),frameMs:a.frameMs,frames:a.frames};map.animations=animations;
 return {map,graphics:{catalog,terrain:layers.find(l=>l.name==='terrain'),gateFloor:catalog[0]},arrivals:arrivalMap,entities,lights,masks,images};
}
return {catalog,path,objects,arrivals,free,residential};
});
