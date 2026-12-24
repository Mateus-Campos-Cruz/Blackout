/* BLACKOUT 015 — deterministic combat state. Rendering and persistence stay external. */
(function(root){'use strict';
const DEFAULTS=Object.freeze({health:12,laserDamage:2,phaseThreshold:.5,intro:1.275,telegraph:1.2,attack:.45,recovery:.9,lowArm:3.8,vulnerable:3.5,phaseChange:1.415,defeat:1.755,damage:1});
function create(options={}){
 const config=Object.freeze({...DEFAULTS,...options}),events=[];
 let s;
 function reset(){s={state:'inactive',elapsed:0,hp:config.health,phase:1,pattern:0,phaseTransitioned:false,attackId:0,damaged:false,aim:null};events.length=0;}
 function change(state){s.state=state;s.elapsed=0;events.push({type:'state',state});}
 function start(){if(s.state!=='inactive')return false;change('intro');return true;}
 function step(dt,player){if(!Number.isFinite(dt)||dt<0)throw Error('Invalid elapsed time');if(!player||!Number.isFinite(player.x)||!Number.isFinite(player.y))throw Error('Invalid player position');
  let remaining=dt,guard=0;while(remaining>0&&guard++<64){const durations={intro:config.intro,telegraph:config.telegraph*(s.phase===2?.7:1),attack:config.attack,recovery:config.recovery,low:config.lowArm,vulnerable:config.vulnerable,phase:config.phaseChange,defeat:config.defeat};const duration=durations[s.state];if(duration===undefined)break;const slice=Math.min(remaining,Math.max(0,duration-s.elapsed));s.elapsed+=slice;remaining-=slice;if(s.elapsed+1e-9<duration)break;
   switch(s.state){case 'intro':case 'recovery':s.pattern=(s.pattern+1)%(s.phase===1?2:3);s.aim={x:player.x,y:player.y};s.attackId++;s.damaged=false;change('telegraph');break;case 'telegraph':change('attack');events.push({type:'attack',id:s.attackId,pattern:s.pattern,aim:{...s.aim}});break;case 'attack':change('low');break;case 'low':case 'vulnerable':change('recovery');break;case 'phase':change('recovery');break;case 'defeat':change('defeated');events.push({type:'victory'});break;}
  }return view();
 }
 function emp(inRange){if(s.state!=='low'||!inRange)return false;change('vulnerable');events.push({type:'exposed'});return true;}
 function laser(){if(s.state!=='vulnerable')return false;s.hp=Math.max(0,s.hp-config.laserDamage);events.push({type:'damage',hp:s.hp});if(s.hp===0)change('defeat');else if(!s.phaseTransitioned&&s.hp<=config.health*config.phaseThreshold){s.phaseTransitioned=true;s.phase=2;change('phase');events.push({type:'phase',phase:2});}else change('recovery');return true;}
 function hitPlayer(){if(s.state!=='attack'||s.damaged)return false;s.damaged=true;events.push({type:'player_hit',damage:config.damage,id:s.attackId});return true;}
 function finish(){s.hp=0;s.state='defeated';s.elapsed=0;events.length=0;}
 function danger(point,origin){
  if(!s.aim)return false;
  const radius=s.pattern===2?76:48;
  if(s.pattern!==0)return Math.hypot(point.x-s.aim.x,point.y-s.aim.y)<radius;
  const dx=s.aim.x-origin.x,dy=s.aim.y-origin.y,length=dx*dx+dy*dy;
  const t=Math.max(0,Math.min(1,((point.x-origin.x)*dx+(point.y-origin.y)*dy)/Math.max(1,length)));
  return Math.hypot(point.x-origin.x-t*dx,point.y-origin.y-t*dy)<30;
 }
 function view(){return {...s,aim:s.aim&&{...s.aim}};}
 function drain(){return events.splice(0);}
 reset();return Object.freeze({start,step,emp,laser,hitPlayer,view,drain,reset,finish,danger,config});
}
const api=Object.freeze({create,DEFAULTS});if(typeof module!=='undefined'&&module.exports)module.exports=api;root.BlackoutCraneNine=api;
})(globalThis);
