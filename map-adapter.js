/* Initial Tiled bridge: one finite terrain layer, unchanged BLACKOUT gameplay. */
(() => {
  'use strict';
  const SOLID = [2, 3, 4, 10, 11];
  const fail = message => { throw new Error(`Mapa BLACKOUT: ${message}`); };
  const check = (condition, message) => { if (!condition) fail(message); };
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  function validateLegacy(map) {
    check(map && map.width === 64 && map.height === 44 && map.tileSize === 32,
      'esperado mundo 64 × 44 com tiles 32 × 32.');
    check(Array.isArray(map.tiles) && map.tiles.length === 44, 'matriz inválida.');
    for (const row of map.tiles) {
      check(Array.isArray(row) && row.length === 64, 'linha deve conter 64 células.');
      check(row.every(id => Number.isInteger(id) && id >= 0 && id < 14), 'ID legado fora de 0–13.');
    }
    check(equal(map.collisionTiles, SOLID), 'IDs de colisão incompatíveis.');
    const props = map.props;
    check(props && typeof props === 'object', 'props ausentes.');
    const point = p => Array.isArray(p) && p.length >= 2 &&
      Number.isInteger(p[0]) && p[0] >= 0 && p[0] < 64 &&
      Number.isInteger(p[1]) && p[1] >= 0 && p[1] < 44;
    for (const key of ['lamps', 'trees', 'crates', 'panels', 'signs']) {
      check(Array.isArray(props[key]) && props[key].every(point), `props.${key} inválido.`);
    }
    const fixed = { npc: [18,13], gate: [34,18], switch: [37,18], archive: [45,30],
      exit: [59,35], cell: [25,27], start: [10,12], checkpoint: [10,12] };
    for (const [key, value] of Object.entries(fixed)) {
      check(equal(props[key], value), `posição de gameplay ${key} alterada; fora do escopo 001.`);
    }
    return map;
  }

  // References must be relative, local to assets/world, and of the expected type.
  function resource(path, base, root, extension) {
    check(typeof path === 'string' && path.length > 0 &&
      !/[\\?#%:]/.test(path) && !path.startsWith('/') &&
      !path.split('/').includes('..'), 'caminho de recurso inválido.');
    const url = new URL(path, base);
    check(url.origin === root.origin && url.pathname.startsWith(root.pathname) &&
      url.pathname.endsWith(extension), `recurso deve estar em ${root.pathname} (${extension}).`);
    return url.href;
  }

  function validateTileset(ts, url, root) {
    check(ts && ts.type === 'tileset' && ts.tilewidth === 32 && ts.tileheight === 32 &&
      ts.tilecount === 14 && ts.columns === 14 && ts.imagewidth === 448 && ts.imageheight === 32,
      'tileset deve conter 14 tiles de 32px em uma faixa 448 × 32.');
    check((ts.margin ?? 0) === 0 && (ts.spacing ?? 0) === 0 &&
      !ts.tileoffset && !ts.tiles && !ts.transformations,
      'margens, espaçamento, offsets, definições por tile e transformações não suportados.');
    const imageUrl = resource(ts.image, url, root, '.png');
    check(imageUrl === new URL('tileset.png', root).href, 'use o tileset original nesta etapa.');
    return imageUrl;
  }

  function convertTiled(map, tileset, legacy, tilesetUrl, root) {
    validateLegacy(legacy);
    check(map && map.type === 'map' && map.orientation === 'orthogonal' && map.infinite === false &&
      map.width === 64 && map.height === 44 && map.tilewidth === 32 && map.tileheight === 32,
      'Tiled deve ser ortogonal, finito, 64 × 44, tiles 32 × 32.');
    check(map.renderorder === 'right-down', 'renderorder não suportado.');
    check(!map.parallaxoriginx && !map.parallaxoriginy, 'origem de parallax não suportada.');
    check(Array.isArray(map.tilesets) && map.tilesets.length === 1, 'use exatamente um tileset.');
    const first = map.tilesets[0].firstgid;
    check(Number.isInteger(first) && first >= 1 && first <= 0x0fffffff - 13, 'firstgid inválido.');
    check(Array.isArray(map.layers) && map.layers.length === 1, 'use apenas a camada terrain.');
    const layer = map.layers[0];
    check(layer.type === 'tilelayer' && layer.name === 'terrain' && layer.width === 64 && layer.height === 44,
      'camada terrain inválida.');
    check((layer.x ?? 0) === 0 && (layer.y ?? 0) === 0 &&
      (layer.offsetx ?? 0) === 0 && (layer.offsety ?? 0) === 0 &&
      (layer.opacity ?? 1) === 1 && (layer.visible ?? true) === true &&
      (layer.parallaxx ?? 1) === 1 && (layer.parallaxy ?? 1) === 1 && !layer.tintcolor &&
      (!layer.blendmode || layer.blendmode === 'normal'), 'efeitos ou deslocamentos de camada não suportados.');
    check(!layer.encoding && !layer.compression && !layer.chunks &&
      Array.isArray(layer.data) && layer.data.length === 64 * 44,
      'use 2816 GIDs em array JSON sem compressão.');
    const ids = layer.data.map(gid => {
      check(Number.isInteger(gid) && gid >= 0 && gid <= 0xffffffff, 'GID inválido.');
      check((gid >>> 28) === 0, 'flips/rotações de tiles ainda não suportados.');
      check(gid !== 0, 'GID 0 é vazio; pinte pavimento, não apague a célula.');
      const id = gid - first;
      check(id >= 0 && id < 14, 'GID fora do tileset.');
      return id;
    });
    const imageUrl = validateTileset(tileset, tilesetUrl, root);
    const tiles = Array.from({ length: 44 }, (_, y) => ids.slice(y * 64, (y + 1) * 64));
    return { map: { ...legacy, tiles }, imageUrl };
  }

  async function read(url, fetcher) {
    const response = await fetcher(url, { cache: 'no-store', redirect: 'error' });
    check(response.ok, `falha HTTP ${response.status} em ${url}.`);
    return response.json();
  }

  async function load(source = 'tiled', options = {}) {
    check(source === 'tiled' || source === 'legacy', 'fonte deve ser tiled ou legacy.');
    const root = new URL('assets/world/', options.baseUrl || document.baseURI);
    const fetcher = options.fetcher || fetch;
    if (source === 'legacy') {
      return { map: validateLegacy(await read(new URL('lumen_map.json', root).href, fetcher)),
        imageUrl: new URL('tileset.png', root).href };
    }
    const mapUrl = new URL('lumen.tmj', root).href;
    const map = await read(mapUrl, fetcher);
    check(Array.isArray(map.properties), 'referência blackoutLegacy ausente.');
    const properties = map.properties.filter(p => p.name === 'blackoutLegacy');
    check(properties.length === 1 && properties[0].type === 'file', 'blackoutLegacy deve ser uma propriedade file única.');
    const legacyUrl = resource(properties[0].value, mapUrl, root, '.json');
    check(legacyUrl === new URL('lumen_map.json', root).href, 'use metadados legados originais.');
    check(Array.isArray(map.tilesets) && map.tilesets.length === 1, 'use exatamente um tileset.');
    const ref = map.tilesets[0];
    const tsUrl = ref.source ? resource(ref.source, mapUrl, root, '.tsj') : mapUrl;
    const [legacy, ts] = await Promise.all([
      read(legacyUrl, fetcher), ref.source ? read(tsUrl, fetcher) : Promise.resolve({ ...ref, type: 'tileset' })
    ]);
    return convertTiled(map, ts, legacy, tsUrl, root);
  }
  window.BlackoutMaps = Object.freeze({ load, validateLegacy, convertTiled });
})();
