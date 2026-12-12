// Local transport for the browser adapter. Only the project's own code runs in vm.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const window = { BlackoutCollision: require('../collision.js') };
const filename = path.join(__dirname, '..', 'map-adapter.js');
vm.runInNewContext(fs.readFileSync(filename, 'utf8'), { window, URL }, { filename });
const { inspectStructure, load } = window.BlackoutMaps;

async function readMap(input, generated) {
  const directory = fs.realpathSync(path.dirname(input));
  function local(name) {
    const file = fs.realpathSync(path.join(directory, name));
    if (path.dirname(file) !== directory || !fs.statSync(file).isFile())
      throw new Error('Recurso local inválido: ' + name);
    return fs.readFileSync(file);
  }
  const name = path.basename(input);
  const raw = generated ?? JSON.parse(local(name).toString('utf8'));
  const { format } = inspectStructure(raw);
  const legacy = format === 'legacy';
  const candidate = 'lumen_collision_candidate.tmj';
  const key = name.toLowerCase();
  const isCandidate = key === candidate || key === 'lumen_collision_candidate_export.json';
  if ((key === 'lumen_map.json' && !legacy) ||
      (legacy && (key.endsWith('.tmj') || key === 'lumen_export.json' || isCandidate)))
    throw new Error('Formato incompatível com ' + name);
  const mapName = isCandidate || format === 'tiled-collision' ? candidate : 'lumen.tmj';

  // No network or path from map data reaches the filesystem.
  const baseUrl = 'https://blackout.invalid/';
  const root = new URL('assets/world/', baseUrl);
  const resources = new Map(['lumen_map.json', 'lumen.tsj', 'collision.tsj']
    .map(file => [new URL(file, root).href, file]));
  const inputUrl = new URL(legacy ? 'lumen_map.json' : mapName, root).href;
  const loaded = new Map();
  async function fetcher(url) {
    if (url === inputUrl) return { ok: true, json: () => raw };
    const file = resources.get(url);
    if (!file) throw new Error('Recurso não autorizado: ' + url);
    const data = JSON.parse(local(file).toString('utf8'));
    loaded.set(file, data);
    return { ok: true, json: () => data };
  }
  const { map } = await load(legacy ? 'legacy' : 'tiled', { baseUrl, mapName, fetcher });
  if (!legacy) {
    for (const [index, png] of ['tileset.png', 'collision.png'].entries()) {
      const ref = raw.tilesets[index];
      if (!ref) continue;
      const ts = ref.source ? loaded.get(ref.source) : ref;
      const bytes = local(png);
      if (bytes.length < 24 || bytes.toString('hex', 0, 8) !== '89504e470d0a1a0a' ||
          bytes.toString('ascii', 12, 16) !== 'IHDR' ||
          bytes.readUInt32BE(16) !== ts.imagewidth || bytes.readUInt32BE(20) !== ts.imageheight)
        throw new Error('Cabeçalho ou dimensões inválidas: ' + png);
    }
  }
  return { format, tiles: map.tiles, collision: map.collision, logicalGid: raw.tilesets?.[1]?.firstgid };
}

module.exports = { readMap };

if (require.main === module) {
  readMap(process.argv[2]).then(result => console.log(JSON.stringify(result))).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
