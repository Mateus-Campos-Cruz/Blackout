/* Contrato isolado para entidades Tiled; ainda não ligado ao carregamento. */
(function(root){
'use strict';
const kinds=new Set(['spawn','checkpoint','npc','drone','dog','humanoid','tree','lamp','crate','panel','facade','gate','switch','archive','exit','cell']);
const singles=['spawn','checkpoint','npc','gate','switch','archive','exit','cell'];
const enemies=new Set(['drone','dog','humanoid']);
function fail(message){throw new Error('Entidades Tiled: '+message)}
function properties(obj){
 const result=Object.create(null);
 if(obj.properties===undefined)return result;
 if(!Array.isArray(obj.properties))fail('propriedades inválidas');
 for(const p of obj.properties){
  if(!p||!['saveId','target','depthOffset'].includes(p.name)||Object.hasOwn(result,p.name))fail('propriedade desconhecida ou duplicada');
  if(p.name==='saveId'&&!(p.type==='int'&&Number.isSafeInteger(p.value)&&p.value>=0))fail('saveId inválido');
  if(p.name==='target'&&!(p.type==='string'&&typeof p.value==='string'&&p.value.length>0))fail('target inválido');
  if(p.name==='depthOffset'&&!(p.type==='float'||p.type==='int')||p.name==='depthOffset'&&!Number.isFinite(p.value))fail('depthOffset inválido');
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
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<0||h<0||o.x<0||o.y<0||o.x+w>map.width*map.tilewidth||o.y+h>map.height*map.tileheight)fail('dimensão inválida');
  let x,y;
  if(o.point===true){if(o.gid!==undefined||w!==0||h!==0)fail('ponto inválido');x=o.x;y=o.y}
  else if(o.gid!==undefined)fail('objetos gráficos ainda não autorizados');
  else {if(w<=0||h<=0)fail('retângulo requer dimensões');x=o.x+w/2;y=o.y+h}
  if(x<0||y<0||x>=map.width*map.tilewidth||y>=map.height*map.tileheight)fail('posição fora do mapa');
  if(type==='facade'&&(o.point===true||o.x%32!==0||o.y%32!==0||w%32!==0||w<64||w>256||h!==32))fail('fachada exige retângulo alinhado de 2 a 8 tiles');
  const p=properties(o);
  if(enemies.has(type)){
   if(!Object.hasOwn(p,'saveId')||saveIds.has(p.saveId))fail('saveId de inimigo ausente ou duplicado');
   saveIds.add(p.saveId);
  }else if(Object.hasOwn(p,'saveId'))fail('saveId reservado a inimigos');
  if(type!=='switch'&&Object.hasOwn(p,'target'))fail('target reservado ao interruptor');
  if(type==='switch'&&!Object.hasOwn(p,'target'))fail('interruptor sem target');
  result.push(Object.freeze({id:o.name,type,x,y,depthOffset:p.depthOffset??0,saveId:p.saveId,target:p.target,...(type==='facade'?{width:w,height:h}: {})}));
 }
 for(const type of singles)if(result.filter(o=>o.type===type).length!==1)fail('entidade obrigatória ausente ou duplicada: '+type);
 for(const o of result)if(o.type==='switch'&&!result.some(t=>t.id===o.target&&t.type==='gate'))fail('referência de portão inválida');
 return Object.freeze(result.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0));
}
const api=Object.freeze({parse});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.BlackoutTiledEntities=api;
})(typeof window!=='undefined'?window:globalThis);
