/* Contrato isolado para entidades Tiled; ainda não ligado ao carregamento. */
(function(root){
'use strict';
const kinds=new Set(['spawn','checkpoint','npc','drone','dog','humanoid','tree','lamp','crate','panel','facade','building','urban','gate','switch','archive','exit','cell']);
const singles=['spawn','checkpoint','npc','gate','switch','archive','exit','cell'];
const enemies=new Set(['drone','dog','humanoid']);
function fail(message){throw new Error('Entidades Tiled: '+message)}
function properties(obj){
 const result=Object.create(null);
 if(obj.properties===undefined)return result;
 if(!Array.isArray(obj.properties))fail('propriedades inválidas');
 for(const p of obj.properties){
  if(!p||!['saveId','target','depthOffset','preset','state'].includes(p.name)||Object.hasOwn(result,p.name))fail('propriedade desconhecida ou duplicada');
  if(p.name==='saveId'&&!(p.type==='int'&&Number.isSafeInteger(p.value)&&p.value>=0))fail('saveId inválido');
  if(p.name==='target'&&!(p.type==='string'&&typeof p.value==='string'&&p.value.length>0))fail('target inválido');
  if(p.name==='depthOffset'&&!(p.type==='float'||p.type==='int')||p.name==='depthOffset'&&!Number.isFinite(p.value))fail('depthOffset inválido');
  if(p.name==='preset'&&!(p.type==='string'&&/^LUM-BLD-0[1-6]$/.test(p.value)))fail('preset inválido');
  if(p.name==='state'&&!(p.type==='string'&&['on','off'].includes(p.value)))fail('estado inválido');
  result[p.name]=p.value;
 }
 return result;
}
function parse(map){
 if(!map||!Number.isSafeInteger(map.width)||!Number.isSafeInteger(map.height)||!Number.isSafeInteger(map.tilewidth)||!Number.isSafeInteger(map.tileheight)||!Array.isArray(map.layers))fail('mapa inválido');
 const layers=map.layers.filter(l=>l?.name==='Entities');
 if(layers.length!==1||layers[0].type!=='objectgroup'||!Array.isArray(layers[0].objects))fail('camada Entities obrigatória e única');
 const layer=layers[0];
 if((layer.offsetx??0)!==0||(layer.offsety??0)!==0||(layer.x??0)!==0||(layer.y??0)!==0)fail('deslocamento de camada não autorizado');
 if(layer.id!==undefined&&(!Number.isSafeInteger(layer.id)||layer.id<=0||map.layers.filter(l=>l?.id===layer.id).length!==1))fail('ID de camada inválido ou duplicado');
 const seen=new Set(),objectIds=new Set(),saveIds=new Set(),result=[];
 for(const o of layer.objects){
  if(o?.id!==undefined){if(!Number.isSafeInteger(o.id)||o.id<=0||objectIds.has(o.id))fail('ID de objeto inválido ou duplicado');objectIds.add(o.id);}
  if(!o||typeof o.name!=='string'||!/^[-a-zA-Z0-9_]+$/.test(o.name)||seen.has(o.name))fail('identificador ausente ou duplicado');
  seen.add(o.name);
  const type=o.class||o.type;
  if(!kinds.has(type))fail('tipo desconhecido: '+type);
  if(!Number.isFinite(o.x)||!Number.isFinite(o.y)||o.rotation&&o.rotation!==0||o.polygon||o.polyline||o.ellipse||o.text)fail('forma ou posição inválida');
  const w=o.width??0,h=o.height??0;
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<0||h<0||o.x<0||o.y<0||o.x+w>map.width*map.tilewidth||(o.gid===undefined&&o.y+h>map.height*map.tileheight))fail('dimensão inválida');
  let x,y;
  if(o.point===true){if(o.gid!==undefined||w!==0||h!==0)fail('ponto inválido');x=o.x;y=o.y}
  else if(o.gid!==undefined){if(type!=='urban'||!Number.isSafeInteger(o.gid)||o.gid<=0||o.gid>0x0fffffff||!Array.isArray(map.tilesets))fail('objetos gráficos não autorizados');
   const sources={'tilesets/lumen/lumen_urban_props_07a.tsj':['lumen_urban_props_07a',16,32,32], 'tilesets/lumen/lumen_urban_equipment_07b.tsj':['lumen_urban_equipment_07b',16,32,32], 'tilesets/lumen/lumen_urban_tall_07c.tsj':['lumen_urban_tall_07c',8,64,32], 'tilesets/lumen/lumen_urban_trees_10c.tsj':['lumen_urban_trees_10c',8,96,64]};
   const ref=map.tilesets.find(t=>sources[t.source]&&o.gid>=t.firstgid&&o.gid<t.firstgid+sources[t.source][1]);if(!ref)fail('GID urbano não autorizado');const d=sources[ref.source];if(w!==d[3]||h!==d[2]||o.y-h<0)fail('dimensão de objeto urbano inválida');x=o.x+w/2;y=o.y;
  }
  else {if(w<=0||h<=0)fail('retângulo requer dimensões');x=o.x+w/2;y=o.y+h}
  if(x<0||y<0||x>=map.width*map.tilewidth||y>=map.height*map.tileheight)fail('posição fora do mapa');
  if(type==='urban'&&o.gid===undefined)fail('objeto urbano requer GID autorizado');
  if(type==='building'&&(o.point===true||o.gid!==undefined||o.x%32!==0||o.y%32!==0||w%32!==0||h%32!==0||w<128||w>192||h<128||h>160))fail('construção inválida');
  if(type==='facade'&&(o.point===true||o.x%32!==0||o.y%32!==0||w%32!==0||w<64||w>256||h!==32))fail('fachada exige retângulo alinhado de 2 a 8 tiles');
  const p=properties(o);
  if(enemies.has(type)){
   if(!Object.hasOwn(p,'saveId')||saveIds.has(p.saveId))fail('saveId de inimigo ausente ou duplicado');
   saveIds.add(p.saveId);
  }else if(Object.hasOwn(p,'saveId'))fail('saveId reservado a inimigos');
  if(type!=='building'&&Object.hasOwn(p,'preset'))fail('preset reservado a construções');
  if(type==='building'&&!p.preset)fail('construção sem preset');
  if(type==='building'){const sizes={'LUM-BLD-01':[192,160],'LUM-BLD-02':[128,128],'LUM-BLD-03':[160,128],'LUM-BLD-04':[128,128],'LUM-BLD-05':[160,128],'LUM-BLD-06':[192,160]};const size=sizes[p.preset];if(w!==size[0]||h!==size[1])fail('dimensões incompatíveis com preset');}
  if(!['building','urban'].includes(type)&&Object.hasOwn(p,'state'))fail('estado não autorizado');
  if(type!=='switch'&&Object.hasOwn(p,'target'))fail('target reservado ao interruptor');
  if(type==='switch'&&!Object.hasOwn(p,'target'))fail('interruptor sem target');
  const spec=type==='urban'?map.tilesets.find(t=>['tilesets/lumen/lumen_urban_props_07a.tsj','tilesets/lumen/lumen_urban_equipment_07b.tsj','tilesets/lumen/lumen_urban_tall_07c.tsj','tilesets/lumen/lumen_urban_trees_10c.tsj'].includes(t.source)&&o.gid>=t.firstgid&&o.gid<t.firstgid+(/(tall_07c|trees_10c)/.test(t.source)?8:16)):null;
  if(type==='urban'&&Object.hasOwn(p,'state')){const id=o.gid-spec.firstgid;const allowed=spec.source.includes('equipment_07b')?[2,3,4,5]:spec.source.includes('tall_07c')?[0,1,4,5]:[];if(!allowed.includes(id))fail('estado não autorizado para objeto');}
  result.push(Object.freeze({id:o.name,type,x,y,depthOffset:p.depthOffset??0,saveId:p.saveId,target:p.target,...(['facade','building','urban'].includes(type)?{width:w,height:h}: {}),...(type==='building'?{preset:p.preset,state:p.state??'off'}:{}),...(type==='urban'?{atlasId:spec.source.split('/').pop().replace('.tsj',''),localId:o.gid-spec.firstgid,groundOffset:spec.source.includes('trees_10c')?6:h-(spec.source.includes('props_07a')?[28,28,28,29,28,28,28,28,28,28,28,28,29,28,28,30]:spec.source.includes('equipment_07b')?[28,28,28,28,28,28,28,27,29,28,27,29,29,28,28,28]:[61,61,61,61,60,60,61,61])[o.gid-spec.firstgid],state:p.state??((spec.source.includes('equipment_07b')&&[2,4].includes(o.gid-spec.firstgid))||(spec.source.includes('tall_07c')&&[0,4].includes(o.gid-spec.firstgid))?'on':'off')}:{})}));
 }
 for(const type of singles)if(result.filter(o=>o.type===type).length!==1)fail('entidade obrigatória ausente ou duplicada: '+type);
 for(const o of result)if(o.type==='switch'&&!result.some(t=>t.id===o.target&&t.type==='gate'))fail('referência de portão inválida');
 return Object.freeze(result.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0));
}
const api=Object.freeze({parse});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.BlackoutTiledEntities=api;
})(typeof window!=='undefined'?window:globalThis);
