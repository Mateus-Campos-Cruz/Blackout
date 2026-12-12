'use strict';
const fs = require('node:fs');
const path = require('node:path');
const collision = require('../collision.js');

// Only the initial migration from the official terrain uses this generator.
function generate(map, legacy, visualTileset) {
  if (!map || map.type !== 'map' || map.orientation !== 'orthogonal' ||
      map.infinite !== false || !Number.isSafeInteger(map.width) || map.width < 1 ||
      !Number.isSafeInteger(map.height) || map.height < 1 ||
      map.tilewidth !== 32 || map.tileheight !== 32 ||
      !legacy || legacy.width !== map.width || legacy.height !== map.height || legacy.tileSize !== 32)
    throw Error('Mapa ou metadados legados inválidos');
  if (!Array.isArray(map.layers) || map.layers.length !== 1 ||
      map.layers[0].name !== 'terrain' || map.layers[0].type !== 'tilelayer' ||
      map.layers[0].width !== map.width || map.layers[0].height !== map.height ||
      !Array.isArray(map.layers[0].data) || map.layers[0].data.length !== map.width * map.height ||
      map.layers[0].encoding || map.layers[0].compression || map.layers[0].chunks)
    throw Error('Camada visual inválida');
  if (!Array.isArray(map.tilesets) || map.tilesets.length !== 1 ||
      !Number.isSafeInteger(map.tilesets[0].firstgid) || map.tilesets[0].firstgid < 1 ||
      map.tilesets[0].source !== 'lumen.tsj' ||
      !visualTileset || visualTileset.type !== 'tileset' ||
      visualTileset.tilewidth !== 32 || visualTileset.tileheight !== 32 ||
      !Number.isSafeInteger(visualTileset.tilecount) || visualTileset.tilecount < 1)
    throw Error('Tileset visual inválido');
  const first = map.tilesets[0].firstgid;
  const gid = first + visualTileset.tilecount;
  if (gid > 0x0fffffff) throw Error('Intervalo de GIDs excedido');
  const mask = collision.fromLegacy(legacy.tiles, map.width, map.height);
  const terrain = map.layers[0].data;
  terrain.forEach((value, i) => {
    if (!Number.isSafeInteger(value) || value < first || value >= gid ||
        value - first !== legacy.tiles[Math.floor(i / map.width)][i % map.width])
      throw Error('Terreno e mapa legado divergentes ou GID inválido');
  });
  if (!Number.isSafeInteger(map.layers[0].id) || map.layers[0].id < 1)
    throw Error('Identificador de camada inválido');
  const id = Math.max(map.nextlayerid || 1, map.layers[0].id + 1);
  if (!Number.isSafeInteger(id)) throw Error('nextlayerid inválido');
  const data = mask.flat().map(blocked => blocked ? gid : 0);
  const blocked = data.filter(value => value !== 0).length;
  const candidate = JSON.parse(JSON.stringify(map));
  candidate.tilesets.push({firstgid:gid,source:'collision.tsj'});
  candidate.layers.push({id,name:'Collision',type:'tilelayer',x:0,y:0,
    width:map.width,height:map.height,opacity:1,visible:false,data});
  candidate.nextlayerid = id + 1;
  return {candidate,blocked,free:data.length-blocked,gid};
}
function json(file) { return JSON.parse(fs.readFileSync(file,'utf8')); }
async function main(args) {
  if (args.length !== 3) throw Error('Uso: node scripts/generate-collision.js <mapa.tmj> <legado.json> <candidato.tmj>');
  const [source, legacyPath, output] = args.map(p => path.resolve(p));
  const map = json(source), legacy = json(legacyPath);
  if (path.dirname(output) !== path.dirname(source))
    throw Error('O candidato deve ficar na pasta do mapa para preservar caminhos relativos');
  const visual = json(path.join(path.dirname(source), 'lumen.tsj'));
  const result = generate(map, legacy, visual);
  // Verify the generated map and its actual resources before exclusive creation.
  const { readMap } = require('../tools/read-map.js');
  await readMap(output, result.candidate);
  fs.writeFileSync(output, JSON.stringify(result.candidate,null,2)+'\n', {flag:'wx'});
  console.log('GID '+result.gid+'; livres '+result.free+'; bloqueadas '+result.blocked);
}
if (require.main === module) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
module.exports = {generate};
