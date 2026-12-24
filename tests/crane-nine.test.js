'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),boss=require('../crane-nine');
test('PEM and laser apply damage only during the exposed window and phase transition is unique',()=>{
 const b=boss.create({health:4,laserDamage:2,intro:.1,telegraph:.1,attack:.1,phaseChange:.1,recovery:.1,defeat:.1}),p={x:4,y:5};assert(b.start());assert(!b.emp(true));assert(!b.laser());b.step(.3,p);assert.equal(b.view().state,'low');assert(!b.emp(false));assert(b.emp(true));assert(b.laser());assert.equal(b.view().phase,2);assert.equal(b.drain().filter(e=>e.type==='phase').length,1);b.step(.4,p);assert.equal(b.view().state,'low');assert(b.emp(true));assert(b.laser());b.step(.1,p);assert.equal(b.view().state,'defeated');assert.equal(b.drain().filter(e=>e.type==='victory').length,1);assert(!b.laser());
});
test('telegraphed attack locks its aim and hits the player at most once',()=>{
 const b=boss.create({intro:.1,telegraph:.1,attack:.2}),p={x:10,y:20};b.start();b.step(.1,p);assert.deepEqual(b.view().aim,p);b.step(.1,{x:90,y:100});assert.equal(b.view().state,'attack');assert.deepEqual(b.view().aim,p);assert(b.hitPlayer());assert(!b.hitPlayer());b.reset();assert.equal(b.view().state,'inactive');
});
test('danger geometry distinguishes impact radius and sweep; final victory cannot restart',()=>{
 const b=boss.create({intro:.1,telegraph:.1,attack:.1,lowArm:.1,recovery:.1});
 const origin={x:0,y:0},aim={x:100,y:100};
 b.start();b.step(.1,aim);
 assert(b.danger(aim,origin));
 assert(!b.danger({x:160,y:100},origin));
 b.step(.4,aim);
 assert.equal(b.view().pattern,0);
 assert(b.danger({x:50,y:50},origin));
 assert(!b.danger({x:50,y:100},origin));
 b.finish();assert(!b.start());assert(!b.emp(true));assert(!b.laser());
 b.step(30,aim);assert.equal(b.view().state,'defeated');assert.equal(b.view().hp,0);
});
