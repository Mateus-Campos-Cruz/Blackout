'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
global.BlackoutSequence=require('../sequence-controller');
const api=require('../campaign-investigation'),data=JSON.parse(fs.readFileSync('assets/world/campaign/investigation.json','utf8'));

test('013 starts at Maia, records the prologue clues and gates mission stages on real milestones',()=>{
 const p=api.create(data);assert.equal(p.view().missionTitle,'A investigação começa');assert.equal(p.view().objective,'Converse com Maia');
 p.syncWorld({atStreet:true});assert.deepEqual(p.clues.map(c=>c.id),['street_unrecognized','patrol_docks']);assert.equal(p.view().clueCount,2);
 p.syncWorld({atStreet:true,phase:1});assert.equal(p.stage,'barrier');assert.deepEqual(p.clues.map(c=>c.id),['street_unrecognized','patrol_docks','maia_testimony']);
 p.syncWorld({atStreet:true,phase:2,gateOpen:true});assert.equal(p.stage,'beyond_barrier');assert.ok(p.unlockedAreas.includes('rua9_beyond_barrier'));
 p.syncWorld({atStreet:true,phase:3,gateOpen:true,archive:true});assert.equal(p.stage,'docks_access');assert.ok(p.clues.some(c=>c.id==='record_19a'));
 p.syncWorld({atStreet:true,phase:4,gateOpen:true,archive:true,complete:true});assert.equal(p.view().complete,true);
});

test('old 012 street saves migrate from gate/archive globals without replaying the prologue',()=>{
 const p=api.create(data);p.syncWorld({atStreet:true,phase:2,gateOpen:true});assert.equal(p.stage,'beyond_barrier');assert.ok(p.clues.some(c=>c.id==='robot_barrier'));
 const resumed=api.create(data);resumed.restore(p.snapshot());resumed.syncWorld({atStreet:true,phase:2,gateOpen:true});assert.equal(resumed.stage,'beyond_barrier');assert.equal(resumed.diagnostics().history.length,2);
});

test('optional conversations, visited areas and clue review persist idempotently',()=>{
 const p=api.create(data);p.syncWorld({atStreet:true});const talk={mapId:'rua9',npcId:'resident_rua9_01',dialogueId:'resident_initial'};p.conversation(talk);p.conversation(talk);p.visitArea('mercado');p.discover('maia_testimony');
 const resumed=api.create(data);resumed.restore(p.snapshot());assert.equal(resumed.conversations.length,1);assert.deepEqual(resumed.visitedAreas,['mercado']);assert.equal(resumed.clues.filter(c=>c.id==='maia_testimony').length,1);
});

test('invalid stages, clue IDs, duplicate lists and unsupported areas are rejected',()=>{
 assert.throws(()=>api.validateDefinition({...data,clues:[...data.clues,{...data.clues[0]}]}));const p=api.create(data),bad=structuredClone(p.snapshot());bad.clues.push('unrecognized');assert.throws(()=>p.validate(bad));assert.equal(p.visitArea('unrecognized'),false);assert.equal(p.visitArea('rua9_beyond_barrier'),false);
 const broken=structuredClone(p.snapshot());broken.sequence.stage='record';assert.throws(()=>p.validate(broken));
});

test('campaign entry loads the separate progression and presents the clue journal without touching prototype pages',()=>{
 const html=fs.readFileSync('campaign.html','utf8'),session=fs.readFileSync('campaign-session.js','utf8');assert.match(html,/campaign-investigation\.js/);assert.match(html,/campaign-journal/);assert.match(html,/campaign-mobile\.css/);assert.match(fs.readFileSync('game.js','utf8'),/blackout_campaign_012_v1/);assert.match(session,/Registro 19-A/);assert.doesNotMatch(fs.readFileSync('definitive.html','utf8'),/campaign-investigation\.js/);
});

test('mobile campaign controls include P save and use the reduced translucent landscape layout',()=>{
 const html=fs.readFileSync('campaign.html','utf8'),css=fs.readFileSync('campaign-mobile.css','utf8'),game=fs.readFileSync('game.js','utf8');
 assert.match(html,/<button data-act="save">P<small>SALVAR<\/small><\/button>/);assert.match(game,/Android\|iPhone\|iPad\|iPod/);assert.match(game,/Math\.min\(innerWidth,innerHeight\)<900/);assert.match(game,/'#0d172b80'/);assert.match(css,/@media \(orientation:landscape\) and \(hover:none\), \(orientation:landscape\) and \(pointer:coarse\)/);assert.match(css,/footer\{display:none/);assert.match(css,/width:48px;height:48px/);assert.match(css,/width:38px;height:38px/);assert.match(css,/background:#091e3433/);assert.match(css,/background:#16345166/);assert.match(fs.readFileSync('style.css','utf8'),/@media \(pointer:coarse\),\(hover:none\).*?#touch-controls\{display:block\}/);
});
