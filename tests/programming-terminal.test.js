'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),terminal=require('../programming-terminal');
function type(t,word){for(const char of word){while(t.view().letter.toUpperCase()!==char.toUpperCase())t.key('ArrowDown');t.key('KeyE');}}
test('droid consultation reveals the variable while preserving its power control',()=>{
 let toggles=0;const t=terminal.create();t.openDroid(false,()=>toggles++);t.key('KeyE');assert.equal(t.view().mode,'clue');assert.equal(t.view().code,'let Robot = true;');assert.equal(toggles,0);t.key('KeyE');t.key('ArrowDown');t.key('KeyE');assert.equal(toggles,1);assert(!t.active);
});
test('alphabet wraps, E accepts one letter, L erases, and only Robot opens the barrier',()=>{
 let opens=0;const t=terminal.create({onSolve:()=>opens++});t.openComputer();assert(!t.view().code.includes('Robot'));t.key('ArrowUp');assert.equal(t.view().letter,'Z');t.key('ArrowDown');assert.equal(t.view().letter,'A');
 type(t,'AAAAA');assert.equal(opens,0);assert.match(t.view().message,/não reconhecida/);for(let i=0;i<5;i++)t.key('KeyL');assert.equal(t.view().value,'');type(t,'Robot');assert.equal(t.view().value,'Robot');assert.equal(opens,1);assert(t.view().solved);t.key('KeyL');assert.equal(opens,1);t.key('KeyE');assert(!t.active);
});
test('cancel and reopening clear partial input without opening or closing the physical gate',()=>{
 let opens=0,closes=0;const t=terminal.create({onSolve:()=>opens++,onClose:()=>closes++});t.openComputer();type(t,'Ro');t.key('Escape');assert.equal(closes,1);assert.equal(opens,0);t.openComputer();assert.equal(t.view().value,'');t.openComputer(true);assert(t.view().solved);assert.equal(opens,0);
});
