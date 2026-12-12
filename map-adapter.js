/* Lúmen: terrain visual e máscara de colisões separada. */
(() => {
  'use strict';
  const physics = window.BlackoutCollision;
  const VISUAL_COUNT = 14;
  const MAX_GID = 0x0fffffff;
  const GRAPHICS = Object.freeze(['terrain', 'details', 'structures', 'foreground']);
  const fail = message => { throw new Error(`Mapa BLACKOUT: ${message}`); };
  const check = (condition, message) => { if (!condition) fail(message); };
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  function validateLegacy(map) {
    check(map && map.layers === undefined && map.tilesets === undefined && map.width === 64 && map.height === 44 && map.tileSize === 32,
      'esperado mundo 64 × 44 com tiles 32 × 32.');
    check(Array.isArray(map.tiles) && map.tiles.length === 44, 'matriz inválida.');
    for (const row of map.tiles) {
      check(Array.isArray(row) && row.length === 64, 'linha deve conter 64 células.');
      check(Array.from(row).every(id => Number.isInteger(id) && id >= 0 && id < VISUAL_COUNT), 'ID legado fora de 0–13.');
    }
    check(equal(map.collisionTiles, physics.LEGACY_SOLID_IDS), 'IDs de colisão incompatíveis.');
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
      check(equal(props[key], value), `posição de gameplay ${key} alterada.`);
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

  function validateLayer(layer, name) {
    check(layer?.name === name && layer.type === 'tilelayer' &&
      Number.isSafeInteger(layer.id) && layer.id > 0 &&
      layer.width === 64 && layer.height === 44, 'camada ' + name + ' inválida.');
    const { x = 0, y = 0, offsetx = 0, offsety = 0, opacity = 1, visible = true,
      parallaxx = 1, parallaxy = 1, blendmode = 'normal' } = layer;
    check(x === 0 && y === 0 && offsetx === 0 && offsety === 0 &&
      typeof opacity === 'number' && Number.isFinite(opacity) && opacity >= 0 && opacity <= 1 &&
      (name !== 'terrain' && name !== 'Collision' || opacity === 1) &&
      typeof visible === 'boolean' && (name !== 'terrain' || visible) &&
      parallaxx === 1 && parallaxy === 1 && !layer.tintcolor && blendmode === 'normal',
      'efeitos, visibilidade ou deslocamentos inválidos em ' + name + '.');
    check(layer.encoding === undefined && layer.compression === undefined &&
      layer.chunks === undefined && Array.isArray(layer.data) && layer.data.length === 64 * 44,
      name + ' requer 2816 GIDs em array JSON sem compressão.');
  }

  function inspectStructure(map) {
    if (map?.type !== 'map') {
      validateLegacy(map);
      return Object.freeze({ format: 'legacy' });
    }
    check(map.orientation === 'orthogonal' && map.infinite === false &&
      map.width === 64 && map.height === 44 && map.tilewidth === 32 && map.tileheight === 32 &&
      map.renderorder === 'right-down' && !map.parallaxoriginx && !map.parallaxoriginy,
      'esperado Tiled ortogonal finito 64 × 44, grade 32 × 32, right-down, sem parallax.');
    check(Array.isArray(map.layers) && map.layers.length >= 1 && map.layers.length <= 5,
      'use terrain e uma única Collision no mapa físico.');
    check(map.layers[0]?.name === 'terrain', 'camada terrain inválida.');
    const ids = new Set();
    let previous = -1, hasCollision = false;
    for (const layer of map.layers) {
      const index = layer?.name === 'Collision' ? GRAPHICS.length : GRAPHICS.indexOf(layer?.name);
      check(index >= 0 && index > previous, 'use terrain e uma única Collision no mapa físico, com ordem e nomes válidos.');
      validateLayer(layer, layer.name);
      check(!ids.has(layer.id), 'ID de camada duplicado.');
      ids.add(layer.id);
      previous = index;
      hasCollision = layer.name === 'Collision';
    }

    check(Array.isArray(map.tilesets) && map.tilesets.length === (hasCollision ? 2 : 1),
      'cada camada requer o tileset correspondente.');
    const [visual, logical] = map.tilesets;
    check(Number.isInteger(visual?.firstgid) && visual.firstgid >= 1 &&
      visual.firstgid <= MAX_GID - VISUAL_COUNT + 1, 'firstgid visual inválido.');
    // A versão anterior também permite o tileset visual incorporado.
    check(visual.source === 'lumen.tsj' || (visual.source === undefined && visual.image === 'tileset.png'),
      'referência visual não autorizada.');
    if (hasCollision) {
      check(logical?.source === 'collision.tsj' &&
        Object.keys(logical).every(key => key === 'firstgid' || key === 'source'),
        'referência ao tileset Collision inválida.');
      const gid = logical.firstgid;
      check(Number.isInteger(gid) && gid >= 1 && gid <= MAX_GID &&
        (gid < visual.firstgid || gid >= visual.firstgid + VISUAL_COUNT),
        'firstgid de Collision inválido ou sobreposto ao terreno.');
    }
    return Object.freeze({ format: hasCollision ? 'tiled-collision' : 'tiled-terrain' });
  }

  function validateTileset(ts, url, root, logical = false) {
    const count = logical ? 1 : VISUAL_COUNT;
    const name = logical ? 'Collision' : 'terrain';
    const image = logical ? 'collision.png' : 'tileset.png';
    check(ts?.type === 'tileset' && ts.tilewidth === 32 && ts.tileheight === 32 &&
      ts.tilecount === count && ts.columns === count &&
      ts.imagewidth === count * 32 && ts.imageheight === 32,
      'dimensões ou contagem inválidas no tileset ' + name + '.');
    check((ts.margin ?? 0) === 0 && (ts.spacing ?? 0) === 0 &&
      !ts.tileoffset && !ts.tiles && !ts.transformations,
      'configuração não suportada no tileset ' + name + '.');
    if (logical) {
      const allowed = ['type', 'version', 'tiledversion', 'name', 'tilewidth', 'tileheight',
        'tilecount', 'columns', 'margin', 'spacing', 'image', 'imagewidth', 'imageheight'];
      check(ts.name === 'collision' && Object.keys(ts).every(key => allowed.includes(key)),
        'nome ou configuração inválida em collision.tsj.');
    }
    const imageUrl = resource(ts.image, url, root, '.png');
    check(imageUrl === new URL(image, root).href, 'imagem esperada para ' + name + ' é ' + image + '.');
    return imageUrl;
  }

  function decodeLayer(layer, decode) {
    return Array.from({ length: layer.height }, (_, y) =>
      Array.from({ length: layer.width }, (_, x) => {
        const gid = layer.data[y * layer.width + x];
        check(Number.isInteger(gid) && gid >= 0 && gid <= MAX_GID,
          layer.name + ' contém GID inválido ou transformado em (' + x + ', ' + y + ').');
        return decode(gid);
      }));
  }

  function graphicDescriptor(name, tiles, visible = true, opacity = 1) {
    return Object.freeze({ name, order: GRAPHICS.indexOf(name), width: 64, height: 44,
      visible, opacity, tileset: 'lumen', tiles });
  }

  function convertLayers(map, tileset, legacy, tilesetUrl, root, logicalTileset) {
    validateLegacy(legacy);
    const imageUrl = validateTileset(tileset, tilesetUrl, root);
    const terrain = map.layers[0];
    const physical = map.layers.find(layer => layer.name === 'Collision');
    const [visual, logical] = map.tilesets;
    const tiles = decodeLayer(terrain, gid => {
      const id = gid - visual.firstgid;
      check(id >= 0 && id < tileset.tilecount, 'GID vazio ou fora do tileset visual.');
      return id;
    });
    const graphicLayers = Object.freeze(map.layers.filter(layer => layer.name !== 'Collision').map(layer => {
      const matrix = layer === terrain ? tiles : decodeLayer(layer, gid => {
        if (gid === 0) return null;
        const id = gid - visual.firstgid;
        check(id >= 0 && id < tileset.tilecount, 'GID vazio ou fora do tileset visual.');
        return id;
      });
      return graphicDescriptor(layer.name, matrix, layer.visible ?? true, layer.opacity ?? 1);
    }));
    let collision;
    if (physical) {
      const logicalUrl = resource(logical.source, root, root, '.tsj');
      validateTileset(logicalTileset, logicalUrl, root, true);
      const mask = decodeLayer(physical, gid => {
        check(gid === 0 || gid === logical.firstgid, 'GID fora do tileset Collision: ' + gid);
        return gid !== 0;
      });
      collision = physics.copyMask(mask, map.width, map.height);
    } else {
      collision = physics.fromLegacy(tiles, map.width, map.height);
    }
    return { map: { ...JSON.parse(JSON.stringify(legacy)), tiles, collision, graphicLayers }, imageUrl };
  }

  function convertTiled(map, tileset, legacy, tilesetUrl, root, logicalTileset) {
    check(inspectStructure(map).format !== 'legacy', 'esperado mapa Tiled.');
    return convertLayers(map, tileset, legacy, tilesetUrl, root, logicalTileset);
  }

  async function read(url, fetcher) {
    const response = await fetcher(url, { cache: 'no-store', redirect: 'error' });
    check(response.ok, `falha HTTP ${response.status} em ${url}.`);
    return response.json();
  }

  function load(source = 'tiled', options = {}) {
    return loadWorld(source, options, 'tiled-collision');
  }

  function loadTerrain(options = {}) {
    return loadWorld('tiled', options, 'tiled-terrain');
  }

  async function loadWorld(source, options, expected) {
    check(source === 'tiled' || source === 'legacy', 'fonte deve ser tiled ou legacy.');
    const root = new URL('assets/world/', options.baseUrl || document.baseURI);
    const fetcher = options.fetcher || fetch;
    if (source === 'legacy') {
      const legacy = validateLegacy(await read(new URL('lumen_map.json', root).href, fetcher));
      const tiles = legacy.tiles.map(row => Array.from(row));
      const collision = physics.fromLegacy(tiles, legacy.width, legacy.height);
      const graphicLayers = Object.freeze([graphicDescriptor('terrain', tiles)]);
      return { map: { ...JSON.parse(JSON.stringify(legacy)), tiles, collision, graphicLayers }, imageUrl: new URL('tileset.png', root).href };
    }

    const { mapName = 'lumen.tmj' } = options;
    check(mapName === 'lumen.tmj', 'mapa Tiled não autorizado.');
    const mapUrl = expected === 'tiled-terrain'
      ? new URL('../../tests/fixtures/lumen_terrain.tmj', root)
      : new URL(mapName, root);
    const map = await read(mapUrl.href, fetcher);
    const { format } = inspectStructure(map);
    check(format !== 'legacy', 'esperado mapa Tiled.');
    check(format === expected, expected === 'tiled-collision'
      ? 'Collision ausente no mapa físico.' : 'Referência deve ter apenas terrain.');
    check(Array.isArray(map.properties), 'referência blackoutLegacy ausente.');
    const properties = map.properties.filter(p => p?.name === 'blackoutLegacy');
    check(properties.length === 1 && properties[0].type === 'file', 'blackoutLegacy deve ser uma propriedade file única.');
    const legacyUrl = resource(properties[0].value, root, root, '.json');
    check(legacyUrl === new URL('lumen_map.json', root).href, 'use metadados legados originais.');
    const [visual, logical] = map.tilesets;
    const tsUrl = visual.source ? resource(visual.source, root, root, '.tsj') : root;
    const [legacy, ts, logicalTileset] = await Promise.all([
      read(legacyUrl, fetcher),
      visual.source ? read(tsUrl, fetcher) : { ...visual, type: 'tileset' },
      logical ? read(resource(logical.source, mapUrl, root, '.tsj'), fetcher) : undefined
    ]);
    return convertLayers(map, ts, legacy, tsUrl, root, logicalTileset);
  }

  window.BlackoutMaps = Object.freeze({ load, loadTerrain, validateLegacy, convertTiled, inspectStructure });
})();
