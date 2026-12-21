/* Data-driven human actors. Navigation is independent of the workshop robot. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutNPCs=api;})(globalThis,root=>{
'use strict';
const safe=s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(s)&&!['constructor','prototype'].includes(s),directions=['up','down','left','right'],behaviors=['stationary','patrol','wander','merchant','community_resident'];
const fail=s=>{throw Error(s);},finite=Number.isFinite;
function inside(p,r){return p.x>=r.x&&p.y>=r.y&&p.x<r.x+r.w&&p.y<r.y+r.h;}
function free(map,x,y){return [x-10,x,x+10].every(a=>[y-9,y+9].every(b=>{const tx=Math.floor(a/32),ty=Math.floor(b/32);return tx>=0&&ty>=0&&tx<map.width&&ty<map.height&&!map.collision[ty][tx]&&!map.entities.some(e=>e.type==='door'&&!e.open&&Math.floor(e.x/32)===tx&&Math.floor(e.y/32)===ty);}));}
function validateArt(raw){if(raw?.version!==1||!raw.appearances||Array.isArray(raw.appearances))fail('Aparências inválidas');for(const [id,a] of Object.entries(raw.appearances)){
 if(!safe(id)||a.id!==id||!/^narrative\/spritesheets\/[a-z0-9_]+\.png$/.test(a.sheet)||!/^narrative\/portraits\/[a-z0-9_]+\.png$/.test(a.portrait)||JSON.stringify(a.size)!=='[64,80]'||JSON.stringify(a.sheetSize)!=='[512,320]'||!Array.isArray(a.anchor)||a.anchor.length!==2||!a.anchor.every((v,i)=>finite(v)&&v>=0&&v<=a.size[i]))fail('Aparência não autorizada');
 for(const direction of directions)for(const kind of ['idle','walk','talk']){const frames=a.sequences?.[direction+'_'+kind];if(!Array.isArray(frames)||frames.length!==(kind==='walk'?4:2))fail('Sequência ausente');for(const f of frames)if(!Array.isArray(f.rect)||f.rect.length!==4||f.rect.some(v=>!Number.isInteger(v)||v<0)||f.rect[2]!==64||f.rect[3]!==80||f.rect[0]+64>512||f.rect[1]+80>320||!finite(f.ms)||f.ms<=0||f.ms>5000)fail('Frame de NPC inválido');}
 }return raw;}
function parse(tmj,descriptor,context,art,dialogues){
 if(tmj.width!==descriptor.width||tmj.height!==descriptor.height||tmj.tilewidth!==32||tmj.tileheight!==32||tmj.orientation!=='orthogonal'||tmj.infinite||tmj.tilesets?.length||tmj.layers?.length!==1)fail('Overlay de NPC incompatível');
 const layer=tmj.layers[0];if(layer.type!=='objectgroup'||layer.name!=='Entities'||!Array.isArray(layer.objects)||layer.objects.length>16||['x','y','offsetx','offsety'].some(k=>(layer[k]||0)!==0))fail('Camada NPC inválida');const ids=new Set(),numbers=new Set();
 const actors=layer.objects.map(o=>{
  if(!safe(o.name)||ids.has(o.name)||!Number.isSafeInteger(o.id)||o.id<1||numbers.has(o.id)||o.type!=='npc'||o.point!==true||o.gid!==undefined||o.rotation||![o.x,o.y].every(finite))fail('Identidade/objeto NPC inválido');ids.add(o.name);numbers.add(o.id);
  const p={};for(const prop of o.properties||[]){if(Object.hasOwn(p,prop.name)||!['label','appearanceId','behaviorId','dialogueId','direction','enabled','area','route','speed'].includes(prop.name))fail('Propriedade de NPC inválida');p[prop.name]=prop.value;}
  p.direction=({south:'down',north:'up',west:'left',east:'right'})[p.direction]||p.direction;
  if(typeof p.label!=='string'||!p.label||p.label.length>80||!behaviors.includes(p.behaviorId)||!directions.includes(p.direction)||typeof p.enabled!=='boolean'||(!safe(p.dialogueId)||!Object.hasOwn(dialogues.dialogues,p.dialogueId))||p.appearanceId!=='legacy_maia'&&(!safe(p.appearanceId)||!Object.hasOwn(art.appearances,p.appearanceId))||!finite(p.speed)||p.speed<0||p.speed>64||['patrol','wander','community_resident'].includes(p.behaviorId)&&p.speed===0)fail('Configuração de NPC inválida');
  let area,route;try{area=JSON.parse(p.area);route=JSON.parse(p.route);}catch{fail('Área/rota de NPC inválida');}
  if(!area||Object.keys(area).sort().join(',')!=='h,w,x,y'||![area.x,area.y,area.w,area.h].every(finite)||area.x<0||area.y<0||area.w<32||area.h<32||area.x+area.w>descriptor.width*32||area.y+area.h>descriptor.height*32||!inside(o,area)||!free(context.map,o.x,o.y)||!Array.isArray(route)||route.length>32||route.some(q=>!q||!finite(q.x)||!finite(q.y)||!inside(q,area)||!free(context.map,q.x,q.y))||p.behaviorId==='patrol'&&route.length<2)fail('Posição/rota bloqueada ou fora da área');
  if(p.appearanceId==='legacy_maia'&&(descriptor.id!=='rua9'||o.name!=='npc'||p.behaviorId!=='stationary'||!context.map.entities.some(e=>e.id==='npc'&&e.x===o.x&&e.y===o.y)))fail('Referência de Maia incompatível');
  return {id:o.name,mapId:descriptor.id,tiledId:o.id,...p,initialDirection:p.direction,initialEnabled:p.enabled,x:o.x,y:o.y,home:{x:o.x,y:o.y},area,route,legacy:p.appearanceId==='legacy_maia',path:[],moving:false,talking:false,clock:0,cooldown:0,wait:0,routeIndex:0};
 });
 for(const [i,a] of actors.entries())if(a.enabled){if(!a.legacy&&context.entities?.some(e=>['portal','arrival'].includes(e.type)&&Math.hypot(a.x-e.x,a.y-e.y)<64))fail('NPC ocupa acesso reservado');for(const b of actors.slice(i+1))if(b.enabled&&Math.hypot(a.x-b.x,a.y-b.y)<27)fail('NPCs sobrepostos na origem');}
 return actors;
}
function createMap(actors,context,{random=Math.random}={}){
 const map=context.map,portals=context.entities?.filter(e=>e.type==='portal'||e.type==='arrival')||[];let samples=0,totalMs=0,plans=0,lastMs=0;
 const blocked=(x,y)=>portals.some(p=>Math.hypot(p.x-x,p.y-y)<64);
 function clear(n,x,y,player){return free(map,x,y)&&inside({x,y},n.area)&&!blocked(x,y)&&(!player||Math.hypot(player.x-x,player.y-y)>27)&&!actors.some(a=>a!==n&&a.enabled&&Math.hypot(a.x-x,a.y-y)<27);}
 function plan(n,target,player){const w=map.width,h=map.height,sx=Math.floor(n.x/32),sy=Math.floor(n.y/32),gx=Math.floor(target.x/32),gy=Math.floor(target.y/32),queue=[[sx,sy]],parent=new Map([[sy*w+sx,null]]);let end=null;
  for(let i=0;i<queue.length&&i<w*h;i++){const [x,y]=queue[i];if(x===gx&&y===gy){end=y*w+x;break;}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,key=b*w+a;if(a<0||b<0||a>=w||b>=h||parent.has(key)||!clear(n,a*32+16,b*32+16,player))continue;parent.set(key,y*w+x);queue.push([a,b]);}}
  n.path=[];if(end!==null){for(let key=end;key!==null;key=parent.get(key))n.path.unshift({x:key%w*32+16,y:Math.floor(key/w)*32+16});if(n.path.length&&Math.hypot(n.path[0].x-n.x,n.path[0].y-n.y)<1)n.path.shift();}n.cooldown=.8;plans++;
 }
 function target(n,player){if(n.behaviorId==='patrol'){n.routeIndex=(n.routeIndex+1)%n.route.length;return n.route[n.routeIndex];}
  if(n.behaviorId==='stationary'||n.behaviorId==='merchant'){if(!player||Math.hypot(n.x-player.x,n.y-player.y)>29)return n.home;}
  const candidates=[];for(let y=Math.floor(n.area.y/32);y<Math.ceil((n.area.y+n.area.h)/32);y++)for(let x=Math.floor(n.area.x/32);x<Math.ceil((n.area.x+n.area.w)/32);x++){const p={x:x*32+16,y:y*32+16};if(Math.hypot(p.x-n.x,p.y-n.y)>20&&clear(n,p.x,p.y,player))candidates.push(p);}return candidates.length?candidates[Math.min(candidates.length-1,Math.floor(random()*candidates.length))]:n.home;
 }
 function update(dt,player){const start=performance.now();let budget=2;
  for(const n of actors){if(!n.enabled||n.legacy)continue;n.clock+=dt;n.cooldown=Math.max(0,n.cooldown-dt);n.wait=Math.max(0,n.wait-dt);n.moving=false;if(n.talking||n.wait>0)continue;
   if(!n.path.length&&n.cooldown===0&&budget>0){const goal=target(n,player);if(Math.hypot(goal.x-n.x,goal.y-n.y)>1){plan(n,goal,player);budget--;}else n.wait=1;}
   const p=n.path[0];if(!p)continue;const d=Math.hypot(p.x-n.x,p.y-n.y),move=Math.min(d,n.speed*Math.min(dt,.05)),x=n.x+(p.x-n.x)/Math.max(d,.001)*move,y=n.y+(p.y-n.y)/Math.max(d,.001)*move;
   if(clear(n,x,y,player)){const dx=x-n.x,dy=y-n.y;n.x=x;n.y=y;n.moving=move>.001;if(n.moving)n.direction=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';if(d<=move+.001){n.path.shift();if(!n.path.length)n.wait=n.behaviorId==='patrol'?.5:n.behaviorId==='community_resident'?3:1.5;}}
   else{n.path=[];n.cooldown=Math.max(n.cooldown,.8);}
  }lastMs=performance.now()-start;totalMs+=lastMs;samples++;
 }
 return {actors,update,free:(x,y)=>free(map,x,y),diagnostics:()=>({actors:actors.length,plans,samples,lastMs,meanMs:samples?totalMs/samples:0})};
}
async function load(io,catalog){const art=validateArt(await io.json('narrative/appearances.json')),dialogues=root.BlackoutDialogue.validate(await io.json('narrative/dialogues.json'),{maps:catalog?.maps}),images=new Map();await Promise.all(Object.values(art.appearances).map(async a=>{images.set(a.id,{sheet:await io.image(a.sheet,...a.sheetSize),portrait:await io.image(a.portrait,96,96)});}));return {art,dialogues,images};}
return {safe,free,validateArt,parse,createMap,load};
});
