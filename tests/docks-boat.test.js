'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.BlackoutSequence=require('../sequence-controller');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),noop=()=>{};
async function fixture({defeated=false,manifest=false,arrival, destination=false}={}){
 const sequence=require('../sequence-controller'),graph=read('assets/world/campaign/prologue.json'),seq=sequence.create(graph);
 while(seq.stage!=='street'){const state=seq.state;if(state.after)seq.tick(1/60);else seq.send(Object.keys(state.on)[0]);}
 const docks={craneDefeated:defeated,actOneComplete:manifest,mataUnlocked:manifest,rewardGranted:manifest,entered:true,clues:[],visited:['docas_ferrugem'],objective:'old'};
 if(arrival!==undefined)docks.boatArrival=arrival;
 let record={activeMap:'docas_ferrugem',campaign:{version:1,graphVersion:2,sequence:seq.snapshot(),flags:{impact:true,deviceCollected:true,clueRecovered:true,ionActive:true,chapterComplete:true},checkpoint:'street',objective:'old',docks}};
 const raw=read('assets/world/docks/docas_r01.tmj'),entities=raw.layers.find(l=>l.type==='objectgroup').objects.map(o=>({...o,id:o.name,...Object.fromEntries((o.properties||[]).map(p=>[p.name,p.value]))}));
 const port={id:'docas_ferrugem',entities,map:{props:{},entities}},street={id:'rua9',entities:[],map:{props:{exit:[60,30]}}};
 const game={playing:true,paused:false,player:{x:1008,y:1136,hp:6,maxhp:6},ion:{},enemies:[],fx:[],complete:true,phase:3,gateOpen:true,archive:true};
 const messages=[],trips=[];let extension,dialogue;
 const world={manager:{active:port,prepare:async()=>street},catalog:{maps:new Map(destination?[['mata_vidro',{id:'mata_vidro',arrivals:['entrada']}]]:[])},saveKey:'test',busy:false,npcs:{subscribe:noop,active:false},attachExtension:e=>extension=e,start:async()=>{},setPower:noop,tick:noop,hint:()=> 'TRANSIÇÃO',save(){record={activeMap:this.manager.active.id,...extension.snapshot()};},travel:p=>trips.push(p)};
 const node={append:noop,setAttribute:noop,addEventListener:noop};
 const sandbox={console,structuredClone,fetch:async p=>({ok:true,json:async()=>read(p)}),Image:class{set src(p){this.onload();}},document:{getElementById:()=>null,querySelector:()=>node,createElement:()=>({...node})},localStorage:{getItem:()=>JSON.stringify(record)},addEventListener:noop,BlackoutSequence:sequence,BlackoutInvestigation:require('../campaign-investigation'),BlackoutCampaignArt:{load:async()=>({})}};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync('campaign-session.js','utf8'),sandbox);
 const campaign=await sandbox.BlackoutCampaign.create(world,{game:()=>game,toast:s=>messages.push(s),clearInput:noop,modal:()=>false,speak:(lines,done)=>{dialogue=done;}});
 await campaign.world.start(false);
 return {campaign,world,port,street,game,messages,trips,record:()=>record,finishDialogue:()=>dialogue?.(),step(seconds){for(let t=0;t<seconds;t+=.125)campaign.world.tick(.125);}};
}
test('arrival follows victory, moves the existing sprite and persists docking once',async()=>{
 const f=await fixture(),boat=f.port.entities.find(e=>e.resource==='DOC-T01-G-04');boat.ox=boat.x;boat.oy=boat.y-boat.height;
 assert.equal(f.campaign.boatPose(boat),null);
 f.campaign.craneVictory();assert.equal(f.record().campaign.docks.craneDefeated,true);
 const first=f.campaign.boatPose(boat);f.step(4);const middle=f.campaign.boatPose(boat);
 assert(first.x>middle.x&&middle.x>boat.x);assert(middle.y>boat.y);
 f.campaign.world.save();await f.campaign.world.start(false);assert.equal(f.campaign.snapshot().docks.boatArrival,.5);
 f.game.paused=true;f.step(1);assert.equal(f.campaign.snapshot().docks.boatArrival,.5);f.game.paused=false;
 f.world.manager.active=f.street;f.step(1);f.world.manager.active=f.port;assert.equal(f.campaign.snapshot().docks.boatArrival,.5);
 f.step(4);assert.equal(f.campaign.boatPose(boat).x,boat.x);assert.equal(f.record().campaign.docks.boatArrival,1);
 await f.campaign.world.start(false);f.step(1);f.campaign.craneVictory();assert.equal(f.campaign.snapshot().docks.boatArrival,1);
 assert.equal(f.messages.filter(s=>s==='Embarcação atracada no cais.').length,1);
});
test('legacy defeated saves start arrival; manifest saves preserve the unlocked trip',async()=>{
 for(const manifest of [false,true]){const f=await fixture({defeated:true,manifest});assert.equal(f.campaign.snapshot().docks.boatArrival,0);f.step(8);assert.equal(f.campaign.snapshot().docks.boatArrival,1);assert.equal(f.campaign.snapshot().docks.mataUnlocked,manifest);if(manifest)assert.equal(f.campaign.objective,'Embarque para a Mata de Vidro');}
});
test('boarding requires docking, manifesto and proximity; missing destination keeps the player at the docks',async()=>{
 const f=await fixture({defeated:true});f.campaign.world.interact();assert.match(f.messages.at(-1),/Aguarde/);
 f.step(8);f.campaign.world.interact();assert.match(f.messages.at(-1),/manifesto/);
 const archive=f.port.entities.find(e=>e.id==='ponto_manifesto_protegido');Object.assign(f.game.player,{x:archive.x,y:archive.y});
 f.campaign.world.interact();f.finishDialogue();assert.equal(f.campaign.objective,'Embarque para a Mata de Vidro');assert.equal(f.game.player.maxhp,8);
 Object.assign(f.game.player,{x:1008,y:1136});assert.match(f.campaign.world.hint(),/^E · Embarque/);f.campaign.world.interact();
 assert.match(f.messages.at(-1),/ainda não está disponível/);assert.equal(f.trips.length,0);assert.equal(f.world.manager.active.id,'docas_ferrugem');
 await f.campaign.world.start(false);assert.equal(f.campaign.snapshot().docks.mataUnlocked,true);assert.equal(f.campaign.snapshot().docks.boatArrival,1);
 f.world.catalog.maps.set('mata_vidro',{id:'mata_vidro',arrivals:['entrada']});
 f.game.player.x=1300;f.campaign.world.interact();assert.equal(f.trips.length,0);
 f.game.player.x=1008;f.campaign.world.interact();assert.equal(f.trips.length,1);assert.equal(f.trips[0].targetMap,'mata_vidro');assert.equal(f.trips[0].targetSpawn,'entrada');
 f.world.busy=true;f.campaign.world.interact();assert.equal(f.trips.length,1);
});
test('arrival validation rejects malformed progression and preserves input saves',async()=>{
 const f=await fixture({defeated:true});for(const n of [-1,1.1,NaN,Infinity,'1',null]){const s=f.campaign.snapshot();s.docks.boatArrival=n;assert.throws(()=>f.campaign.validate(s));}
 const s=f.campaign.snapshot();s.docks.craneDefeated=false;s.docks.boatArrival=.5;assert.throws(()=>f.campaign.validate(s));
 const legacy=f.campaign.snapshot();delete legacy.docks.boatArrival;const migrated=f.campaign.validate(legacy);assert.equal(migrated.docks.boatArrival,0);assert(!Object.hasOwn(legacy.docks,'boatArrival'));
});
test('boarding point is reachable from the real dock entrance without changing collision',()=>{
 const m=read('assets/world/docks/docas_r01.tmj'),objects=m.layers.find(l=>l.type==='objectgroup').objects,mask=m.layers.find(l=>l.name==='Collision').data;
 const start=objects.find(e=>e.name==='entrada'),quay=objects.find(e=>e.name==='poi_quay'),queue=[[start.x>>5,start.y>>5]],seen=new Set();
 for(let i=0;i<queue.length;i++){const [x,y]=queue[i],key=y*m.width+x;if(x<0||y<0||x>=m.width||y>=m.height||seen.has(key)||mask[key])continue;seen.add(key);queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
 assert(seen.has((quay.y>>5)*m.width+(quay.x>>5)));
});

test('boat uses the existing fade/manager transition and world storage retains its campaign state',async()=>{
 const f=await fixture({defeated:true,manifest:true,arrival:1,destination:true});
 // In-memory destination fixture only: no provisional map or catalog entry is shipped.
 const catalog={initial:'docas_ferrugem',transitionMs:100,maps:new Map(['docas_ferrugem','mata_vidro'].map(id=>[id,{id,kind:'docks',width:64,height:44,arrivals:['entrada'],lighting:{}}]))};
 const point={x:48,y:48,direction:'down',ionX:20,ionY:8},contexts=new Map([...catalog.maps.keys()].map(id=>[id,{id,map:{entities:[],collision:Array.from({length:44},()=>Array(64).fill(false))},entities:[],arrivals:new Map([['entrada',point]]),graphics:{catalog:[]},lights:{rules:[]},masks:{}}]));
 let active=contexts.get(catalog.initial),game;const storage=new Map(),messages=[];
 const state=require('../world-state'),sandbox={console,document:{querySelector:()=>null},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},BlackoutWorldState:state,BlackoutWorld:{...require('../world-manager'),io:()=>({json:async()=>catalog})},BlackoutWorldMaps:{catalog:c=>c,residential:async d=>contexts.get(d.id),free:()=>true},BlackoutLighting:{create:()=>({reset:noop})}};
 const fresh=()=>({player:{hp:8,maxhp:8,dir:'down',mode:0},ion:{},phase:3,upgrades:0,archive:true,complete:true,playing:true,time:0,enemies:[],dead:[]});game=fresh();
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync('world-session.js','utf8'),sandbox);
 const world=await sandbox.BlackoutWorldSession.create({context:()=>active,game:()=>game,assets:()=>({}),toast:s=>messages.push(s),clearInput:noop,activate:c=>{active=c;game=fresh();}}, {config:{rules:[],settings:{}},images:{}},{saveKey:'blackout_boat_test'});
 world.attachExtension({snapshot:()=>({campaign:f.campaign.snapshot()})});
 f.world.travel=p=>world.travel(p);f.campaign.world.interact();assert(world.busy);world.tick(.1);assert.equal(world.fade,1);
 for(let n=0;n<12;n++){await new Promise(setImmediate);world.tick(.1);}
 assert.equal(world.manager.active.id,'mata_vidro');assert.equal(world.busy,false);assert.equal(game.player.x,48);assert.equal(messages.length,0);
 world.save();const restored=state.scoped('blackout_boat_test').read(sandbox.localStorage,catalog).save;
 assert.equal(restored.activeMap,'mata_vidro');assert.equal(restored.campaign.docks.boatArrival,1);assert.equal(restored.campaign.docks.mataUnlocked,true);
 // A failed destination load keeps the original scene usable.
 world.travel({enabled:true,targetMap:'missing',targetSpawn:'entrada'});
 for(let n=0;n<12;n++){await new Promise(setImmediate);world.tick(.1);}
 assert.equal(world.manager.active.id,'mata_vidro');assert.equal(world.busy,false);assert.match(messages.at(-1),/carregar o destino/);
});

