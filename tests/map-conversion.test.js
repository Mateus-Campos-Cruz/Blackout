'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { once } = require('node:events');
const vm = require('node:vm');

const project = path.resolve(__dirname, '..');
const world = path.join(project, 'assets', 'world');
const read = file => JSON.parse(fs.readFileSync(path.join(world, file), 'utf8'));
const mapName = 'lumen_collision_candidate.tmj';
const candidate = read(mapName);
const official = read('lumen.tmj');
const legacy = read('lumen_map.json');
const visual = read('lumen.tsj');
const logical = read('collision.tsj');
const baseUrl = 'http://localhost/';
const root = new URL('assets/world/', baseUrl);

// Execute the same browser scripts in a fresh global without the game or storage.
const context = vm.createContext({ URL, fetch });
context.window = context;
for (const file of ['collision.js', 'map-adapter.js']) {
  vm.runInContext(fs.readFileSync(path.join(project, file), 'utf8'), context, { filename: file });
}
const { BlackoutMaps: api, BlackoutCollision: physics } = context;
const convert = (m = candidate, ts = logical) =>
  api.convertTiled(m, visual, legacy, new URL('lumen.tsj', root).href, root, ts).map;
const files = new Map([[mapName, candidate], ['lumen.tmj', official],
  ['lumen_map.json', legacy], ['lumen.tsj', visual], ['collision.tsj', logical]]);
function loadCandidate(map = candidate, ts = logical) {
  return api.load('tiled', { baseUrl, mapName, fetcher: async (url, options) => {
    assert.equal(options.redirect, 'error');
    const name = new URL(url).pathname.split('/').pop();
    assert.ok(files.has(name));
    const data = name === mapName ? map : name === 'collision.tsj' ? ts : files.get(name);
    return { ok: true, json: async () => structuredClone(data) };
  } });
}

test('HTTP local carrega os três formatos e propaga erro do TSJ lógico', async t => {
  const requests = [];
  let missing = false;
  const server = http.createServer((req, res) => {
    const name = req.url.slice('/assets/world/'.length);
    requests.push(name);
    if (!files.has(name) || (missing && name === 'collision.tsj')) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader('Content-Type', 'application/json');
    res.end(fs.readFileSync(path.join(world, name)));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const baseUrl = 'http://127.0.0.1:' + server.address().port + '/';
  const old = await api.load('legacy', { baseUrl });
  const current = await api.load(undefined, { baseUrl });
  assert.deepEqual(structuredClone(current.map), structuredClone(old.map));
  assert.ok(!requests.includes('collision.tsj') && !requests.includes(mapName));
  requests.length = 0;
  const result = await api.load('tiled', { baseUrl, mapName });
  assert.deepEqual(requests.slice().sort(), [mapName, 'lumen_map.json', 'lumen.tsj', 'collision.tsj'].sort());
  assert.equal(result.imageUrl, current.imageUrl);
  assert.deepEqual(result.map, current.map);
  const cells = result.map.collision.flat();
  const blocked = cells.filter(Boolean).length;
  assert.equal(blocked, 1107);
  assert.equal(cells.length - blocked, 1709);
  t.diagnostic(requests.join(', ') + ' | ' + blocked + ' bloqueadas, ' + (cells.length - blocked) + ' livres');
  missing = true;
  await assert.rejects(api.load('tiled', { baseUrl, mapName }), /HTTP 404 .*collision\.tsj/);
});

test('terrain sem Collision gera a máscara a partir dos IDs locais convertidos', () => {
  const map = structuredClone(official);
  map.tilesets[0].firstgid = 17;
  map.layers[0].data = map.layers[0].data.map(gid => gid + 16);
  map.layers[0].data[2 * 64 + 1] = 19;
  const out = convert(map);
  assert.equal(legacy.tiles[2][1], 0);
  assert.equal(out.tiles[2][1], 2);
  assert.equal(out.collision[2][1], true);
});

test('GIDs 0 e 15, equivalência das 2816 células e matriz visual intacta', () => {
  const out = convert();
  const model = physics.create(out);
  assert.equal(candidate.tilesets[1].firstgid, 15);
  assert.deepEqual(structuredClone(out.tiles), legacy.tiles);
  assert.equal(out.collision.length, 44);
  for (let y = 0; y < 44; y++) {
    assert.equal(out.collision[y].length, 64);
    for (let x = 0; x < 64; x++) {
      const blocked = legacy.collisionTiles.includes(legacy.tiles[y][x]);
      assert.equal(out.collision[y][x], blocked);
      assert.equal(model.isSolid(x, y), blocked);
    }
  }
  assert.equal(model.isSolid(34, 18, { gateOpen: true }), false);
});

test('firstgid lógico alternativo e camada visível produzem a mesma máscara', async () => {
  const map = structuredClone(candidate);
  map.tilesets[1].firstgid = 72;
  map.layers[1].data = map.layers[1].data.map(gid => gid ? 72 : 0);
  const hidden = (await loadCandidate(map)).map;
  assert.deepEqual(hidden.collision, convert().collision);
  map.layers[1].visible = true;
  assert.deepEqual((await loadCandidate(map)).map, hidden);
});

test('trocar apenas o terreno mantém a célula livre e a máscara é independente', () => {
  const map = structuredClone(candidate);
  map.layers[0].data[129] = 3;
  const out = convert(map);
  assert.equal(out.tiles[2][1], 2);
  assert.equal(physics.create(out).isSolid(1, 2), false);
  assert.deepEqual(out.collision, convert().collision);
  map.layers[1].data[129] = map.tilesets[1].firstgid;
  out.tiles[2][1] = 10;
  assert.equal(out.collision[2][1], false);
  assert.ok(Object.isFrozen(out.collision) && Object.isFrozen(out.collision[2]));
});

test('editar só Collision altera a consulta física sem mudar o terreno', async () => {
  const map = structuredClone(candidate);
  map.layers[1].data[129] = map.tilesets[1].firstgid;
  const out = (await loadCandidate(map)).map;
  assert.deepEqual(out.tiles, convert().tiles);
  assert.equal(physics.create(convert()).isSolid(1, 2), false);
  assert.equal(physics.create(out).isSolid(1, 2), true);
});

for (const gid of [1, 14, -1, 1.5, 16, 0x8000000f, 0x4000000f, 0x2000000f, 0x1000000f, null, '15']) {
  test('Collision rejeita GID ' + JSON.stringify(gid) + ' sem recorrer ao legado', async () => {
    const map = structuredClone(candidate);
    map.layers[1].data[129] = gid;
    assert.throws(() => convert(map), /Collision/);
    await assert.rejects(loadCandidate(map), /Collision/);
  });
}

test('tileset lógico deve ser o oficial de uma peça sem efeitos ou caminhos externos', async () => {
  for (const change of [
    { name: 'lumen' }, { type: 'map' }, { tilecount: 2 }, { columns: 2 },
    { tilewidth: 16 }, { tileheight: 64 }, { imagewidth: 64 }, { imageheight: 0 },
    { image: 'tileset.png' }, { image: '../collision.png' }, { image: 'https://other.test/image.png' },
    { spacing: 1 }, { margin: 2 }, { transformations: {} }, { tileoffset: {} },
    { tiles: [] }, { firstgid: 9 }, { transparentcolor: '#ff0000' }
  ]) {
    await assert.rejects(loadCandidate(candidate, { ...logical, ...change }), /Mapa BLACKOUT/, JSON.stringify(change));
  }
});

test('referências inseguras ou não autorizadas são rejeitadas antes da busca', async () => {
  for (const source of ['../collision.tsj', '/collision.tsj', 'https://other.test/a.tsj',
    '%2e%2e/a.tsj', 'other.tsj', 'collision.tsj?bad', 'lumen.tsj']) {
    const map = structuredClone(candidate);
    map.tilesets[1].source = source;
    await assert.rejects(loadCandidate(map), /referência ao tileset Collision/);
  }
  await assert.rejects(api.load('tiled', { baseUrl, mapName: '../lumen.tmj' }), /não autorizado/);
});

test('camadas com ID ausente, fracionário, nulo ou negativo são rejeitadas', () => {
  for (const source of [official, candidate]) {
    for (const [i] of source.layers.entries()) {
      for (const id of [undefined, 0, -1, 1.2, null]) {
        const map = structuredClone(source);
        map.layers[i].id = id;
        assert.throws(() => convert(map), /camada/);
      }
    }
  }
});

test('firstgid lógico inválido ou sobreposto é rejeitado no carregamento', async () => {
  for (const gid of [0, 1, 14, 1.5, -5, 0x10000000]) {
    const map = structuredClone(candidate);
    map.tilesets[1].firstgid = gid;
    await assert.rejects(loadCandidate(map), /firstgid/);
  }
});

test('nenhum fallback quando faltam Collision ou sua referência no candidato', async () => {
  await assert.rejects(loadCandidate(official), /Collision ausente/);
  const map = structuredClone(candidate);
  map.tilesets.pop();
  await assert.rejects(loadCandidate(map), /tileset/);
});

test('transformações, opacidade, offsets e compressão continuam proibidos', () => {
  for (const index of [0, 1]) {
    for (const change of [{ opacity: 0.6 }, { offsetx: 1 }, { y: 1 }, { encoding: 'base64' },
      { compression: 'gzip' }, { chunks: [] }, { parallaxx: 2 }, { visible: 'false' }]) {
      const map = structuredClone(candidate);
      Object.assign(map.layers[index], change);
      assert.throws(() => convert(map), /Mapa BLACKOUT/);
    }
  }
  const map = structuredClone(candidate);
  map.layers[0].data[0] = 0x80000001;
  assert.throws(() => convert(map), /transformado/);
});

test('tileset visual incorporado continua compatível', async () => {
  const map = structuredClone(candidate);
  map.tilesets[0] = { ...visual, firstgid: 1 };
  assert.deepEqual((await loadCandidate(map)).map, (await loadCandidate()).map);
});
