/* Optional environmental workshop robot: native artwork, bounded roaming, no combat. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutWorkshopDroid=api;})(globalThis,root=>{
'use strict';
const ID='droide_desativado',MAP='oficina_matteo',INTERVAL=30;
const voices=new Set();
let audioGeneration=0;
function silence(){audioGeneration++;for(const oscillator of voices){try{oscillator.stop();}catch{}}voices.clear();}
function unlockAudio(){try{let a=root.actx;if(!a||a.state==='closed'){const Audio=root.AudioContext||root.webkitAudioContext;if(!Audio)return Promise.resolve(false);a=root.actx=new Audio();}return Promise.resolve(a.state==='running'?undefined:a.resume()).then(()=>a.state==='running').catch(()=>false);}catch{return Promise.resolve(false);}}
function playActivation(){const token=++audioGeneration;return unlockAudio().then(ready=>ready&&token===audioGeneration?chirp():false);}
function chirp(a=root.actx){if(!a||a.state!=='running'&&typeof a.startRendering!=='function')return false;const start=a.currentTime;
 for(const [offset,frequency,end,length] of [[0,760,1240,.14],[.18,540,380,.18],[.42,1080,1580,.12],[.6,680,960,.22],[.88,1400,710,.2]]){
  const oscillator=a.createOscillator(),gain=a.createGain();voices.add(oscillator);oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,start+offset);oscillator.frequency.exponentialRampToValueAtTime(end,start+offset+length);gain.gain.setValueAtTime(0,start+offset);gain.gain.linearRampToValueAtTime(.12,start+offset+.012);gain.gain.setValueAtTime(.12,start+offset+length*.65);gain.gain.exponentialRampToValueAtTime(.0001,start+offset+length);oscillator.connect(gain);gain.connect(a.destination);oscillator.onended=()=>{voices.delete(oscillator);oscillator.disconnect();gain.disconnect();};oscillator.start(start+offset);oscillator.stop(start+offset+length+.01);
 }
 return true;
}
function create(context,{random=Math.random,sound=chirp}={}){
 const map=context.map,e=map.entities.find(e=>e.id===ID);if(!e||e.resource!=='LUM-T14-H-07')throw Error('Droide da oficina ausente');
 const dock={x:e.x,y:e.y},anchor=e.resourceInfo.anchor_px,rx=21,ry=8,speed=40;
 const dockCells=[];for(let y=Math.floor((dock.y-6-ry)/32);y<=Math.floor((dock.y-6+ry)/32);y++)for(let x=Math.floor((dock.x-rx)/32);x<=Math.floor((dock.x+rx)/32);x++)if(map.collision[y]?.[x])dockCells.push({x,y});
 const ownDock=new Set(dockCells.map(p=>p.x+','+p.y));let route=[],elapsed=0,blocked=0,visited=[];
 e.workshopDroid=true;e.on=false;
 function free(x,y){for(const xx of [x-rx,x,x+rx])for(const yy of [y-6-ry,y-6+ry]){const a=Math.floor(xx/32),b=Math.floor(yy/32);if(a<0||a>=map.width||b<0||b>=map.height||map.collision[b][a]&&!ownDock.has(a+','+b))return false;if(map.entities.some(d=>d.type==='door'&&!d.open&&Math.floor(d.x/32)===a&&Math.floor(d.y/32)===b))return false;}return true;}
 function position(x,y){e.x=x;e.y=y;e.ox=x-anchor[0];e.oy=y-anchor[1];}
 function away(x,y,player){return !player||Math.abs(player.x-x)>rx+12||Math.abs(player.y-(y-6))>ry+12;}
 function choose(player){
  const points=[];for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++)if(free(x*32+16,y*32+16)&&away(x*32+16,y*32+16,player))points.push({x,y,px:x*32+16,py:y*32+16});
  if(!points.length)return;const nodes=new Map(points.map(p=>[p.x+','+p.y,p]));
  const start=points.reduce((a,b)=>Math.hypot(a.px-e.x,a.py-e.y)<Math.hypot(b.px-e.x,b.py-e.y)?a:b),queue=[start],parents=new Map([[start,null]]);
  for(let n=0;n<queue.length;n++){const p=queue[n];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=nodes.get((p.x+dx)+','+(p.y+dy));if(q&&!parents.has(q)){parents.set(q,p);queue.push(q);}}}
  let goals=queue.filter(p=>Math.hypot(p.px-e.x,p.py-e.y)>128&&!visited.includes(p.x+','+p.y)&&!map.entities.some(o=>o.type==='portal'&&Math.hypot(o.x-p.px,o.y-p.py)<64));if(!goals.length)goals=queue;
  const goal=goals[Math.min(goals.length-1,Math.floor(random()*goals.length))];visited.push(goal.x+','+goal.y);if(visited.length>8)visited.shift();route=[];for(let p=goal;p;p=parents.get(p))route.unshift({x:p.px,y:p.py});
 }
 function restore(state){const x=state?.x??dock.x,y=state?.y??dock.y;if(!Number.isFinite(x)||!Number.isFinite(y)||!free(x,y))throw Error('Posição salva do droide bloqueada');position(x,y);e.on=state?.on===true;elapsed=state?.soundElapsed??0;route=[];blocked=0;visited=[];}
 function snapshot(){return {on:e.on,x:e.x,y:e.y,soundElapsed:elapsed};}
 function toggle(){e.on=!e.on;elapsed=0;route=[];blocked=0;if(!e.on)silence();return e.on;}
 function update(dt,player){if(!e.on||!Number.isFinite(dt)||dt<=0)return;elapsed+=dt;if(elapsed>=INTERVAL){elapsed%=INTERVAL;sound();}
  if(!route.length)choose(player);const target=route[0];if(!target)return;
  const distance=Math.hypot(target.x-e.x,target.y-e.y);if(distance<.01){route.shift();return;}
  const travel=Math.min(distance,speed*Math.min(dt,.1)),x=e.x+(target.x-e.x)/distance*travel,y=e.y+(target.y-e.y)/distance*travel;
  if(free(x,y)&&away(x,y,player)){position(x,y);blocked=0;if(travel===distance)route.shift();}
  else{blocked+=dt;if(blocked>.7){route=[];blocked=0;}}
 }
 return {id:ID,entity:e,dock,dockCells,free,restore,snapshot,toggle,update,silence,get dockVisible(){return e.on||Math.hypot(e.x-dock.x,e.y-dock.y)>1;}};
}
return {create,unlockAudio,playActivation,chirp,silence,ID,MAP,INTERVAL};
});
