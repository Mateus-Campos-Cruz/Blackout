// Local transport for the browser adapter. Only the project's own code runs in vm.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const window = { BlackoutCollision: require('../collision.js') };
const filename = path.join(__dirname, '..', 'map-adapter.js');
vm.runInNewContext(fs.readFileSync(filename, 'utf8'), { window, URL }, { filename });
const { inspectStructure, load } = window.BlackoutMaps;

async function readMap(input, generated, terrain = false, experimental = false) {
  if (experimental) return require('./read-multi-map.js').readMultiMap(input, generated);
  const fixture = path.resolve(__dirname, '../tests/fixtures/lumen_terrain.tmj');
  const archived = terrain && path.resolve(input) === fixture;
  const directory = fs.realpathSync(archived ? path.resolve(__dirname, '../assets/world') : path.dirname(input));
  function local(name) {
    const file = fs.realpathSync(path.join(directory, name));
    if (path.dirname(file) !== directory || !fs.statSync(file).isFile())
      throw new Error('Recurso local inválido: ' + name);
    return fs.readFileSync(file);
  }
  const name = path.basename(input);
  const raw = generated ?? JSON.parse((archived ? fs.readFileSync(fixture) : local(name)).toString('utf8'));
  if (Array.isArray(raw.layers) && raw.layers.some(layer => layer?.name === 'Entities') &&
      Array.isArray(raw.tilesets) && raw.tilesets.length > 2)
    throw Error('múltiplos tilesets experimentais não estão habilitados na produção.');
  const { format } = inspectStructure(raw);
  const legacy = format === 'legacy';
  const key = name.toLowerCase();
  if (legacy !== (key === 'lumen_map.json') || (terrain && key !== 'lumen_terrain.tmj'))
    throw new Error('Formato incompatível com ' + name);

  // No network or path from map data reaches the filesystem.
  const baseUrl = 'https://blackout.invalid/';
  const root = new URL('assets/world/', baseUrl);
  const resources = new Map(['lumen_map.json', 'lumen.tsj', 'collision.tsj']
    .map(file => [new URL(file, root).href, file]));
  const inputUrl = terrain ? new URL('tests/fixtures/lumen_terrain.tmj', baseUrl).href
    : new URL(legacy ? 'lumen_map.json' : 'lumen.tmj', root).href;
  const loaded = new Map();
  async function fetcher(url) {
    if (url === inputUrl) return { ok: true, json: () => raw };
    const file = resources.get(url);
    if (!file) throw new Error('Recurso não autorizado: ' + url);
    const data = JSON.parse(local(file).toString('utf8'));
    loaded.set(file, data);
    return { ok: true, json: () => data };
  }
  const { map } = terrain ? await window.BlackoutMaps.loadTerrain({ baseUrl, fetcher })
    : await load(legacy ? 'legacy' : 'tiled', { baseUrl, fetcher });
  if (!legacy) {
    for (const [index, png] of ['tileset.png', 'collision.png'].entries()) {
      const ref = raw.tilesets[index];
      if (!ref) continue;
      const ts = ref.source ? loaded.get(ref.source) : ref;
      const bytes = local(png);
      require('./read-multi-map.js').validatePng(bytes, ts, png);
    }
  }
  const properties = object => {
    if (object.properties === undefined) return [];
    if (!Array.isArray(object.properties)) throw new Error('Propriedades Tiled inválidas');
    return [...object.properties].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  };
  const layers = map.graphicLayers.map(layer => {
    const original = !legacy && raw.layers.find(item => item.name === layer.name);
    return { ...layer, id: original ? original.id : null,
      properties: original ? properties(original) : [] };
  });
  const physical = !legacy && raw.layers.find(layer => layer.name === 'Collision');
  const collisionLayer = physical ? {
    name: 'Collision', id: physical.id, properties: properties(physical), width: physical.width, height: physical.height,
    visible: physical.visible ?? true, opacity: physical.opacity ?? 1, tileset: 'collision'
  } : null;
  return { format, tiles: map.tiles, collision: map.collision, graphicLayers: layers,
    mapProperties: legacy ? [] : properties(raw), collisionLayer, logicalGid: raw.tilesets?.[1]?.firstgid };
}

module.exports = { readMap };

if (require.main === module) {
  readMap(process.argv[2], undefined, process.argv.includes('--terrain'), process.argv.includes('--experimental')).then(result => console.log(JSON.stringify(result))).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
