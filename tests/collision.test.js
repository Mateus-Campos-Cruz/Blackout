'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const collision = require('../collision.js');
const legacy = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/world/lumen_map.json'), 'utf8'));
const small = () => collision.create({width:2,height:2,collision:[[0,1],[true,false]]});
const gateMask = Array.from({length:44}, () => Array(64).fill(0));
gateMask[18][34] = 1;
const gate = collision.create({width:64,height:44,collision:gateMask});

test('célula transitável', () => assert.equal(small().isSolid(0,0), false));
test('célula bloqueada', () => assert.equal(small().isSolid(1,0), true));
test('limites são sólidos em todos os lados', () => {
  for (const [x,y] of [[-1,0],[0,-1],[2,0],[0,2]]) assert.equal(small().isSolid(x,y), true);
});
test('2816 células legadas equivalentes', () => {
  const c = collision.create(legacy);
  let count = 0;
  for (let y=0;y<44;y++) for (let x=0;x<64;x++) {
    assert.equal(c.isSolid(x,y), [2,3,4,10,11].includes(legacy.tiles[y][x]));
    count++;
  }
  assert.equal(count, 2816);
});
test('visual e máscara física são independentes e copiados', () => {
  const visual = [[0,2]], mask = [[1,0]];
  const c = collision.create({width:2,height:1,tiles:visual,collision:mask});
  visual[0][0]=2; mask[0][0]=0;
  assert.equal(c.isSolid(0,0), true);
  assert.equal(c.isSolid(1,0), false);
  const other = collision.create({width:2,height:1,tiles:visual,collision:[[0,1]]});
  assert.equal(other.isSolid(0,0), false);
  assert.equal(other.isSolid(1,0), true);
});
test('mudanças visuais não alteram máscara legada já preparada', () => {
  const map={width:1,height:1,tiles:[[0]]}, c=collision.create(map);
  map.tiles[0][0]=2;
  assert.equal(c.isSolid(0,0), false);
});
test('dados inválidos são rejeitados', () => {
  for (const map of [null,{}, {width:0,height:1,collision:[]},
    {width:1,height:1,collision:[]}, {width:1,height:1,collision:[[]]},
    {width:1,height:1,collision:[Array(1)]}, {width:1,height:1,collision:Array(1)}, {width:1,height:1,collision:[[2]]}, {width:1,height:1,collision:null},
    {width:1,height:1,tiles:[[1.5]]}, {width:1,height:1,tiles:[[null]]}])
    assert.throws(() => collision.create(map), TypeError);
  assert.throws(() => small().isSolid(NaN,0), TypeError);
  assert.throws(() => small().isSolid(0,0,{gateOpen:'yes'}), TypeError);
});
test('portão fechado bloqueia', () => assert.equal(gate.isSolid(34,18,{gateOpen:false}), true));
test('portão aberto permite passagem', () => assert.equal(gate.isSolid(34,18,{gateOpen:true}), false));
test('PEM libera linha do laser, mas não movimento ou projéteis', () => {
  assert.equal(gate.isSolid(34,18,{gateStunned:true}), true);
  assert.equal(gate.isSolid(34,18,{gateStunned:true,forLaser:true}), false);
  assert.equal(gate.isSolid(34,18,{gateStunned:false,forLaser:true}), true);
});
test('máscara legada usa somente os cinco IDs originais', () => {
  const mask = collision.fromLegacy([[0,2,3,4,10,11,13]],7,1);
  assert.deepEqual(mask, [[false,true,true,true,true,true,false]]);
});
test('máscara fornecida tem prioridade sobre tiles legados', () => {
  const c=collision.create({width:1,height:1,tiles:[[2]],collision:[[0]]});
  assert.equal(c.isSolid(0,0), false);
});