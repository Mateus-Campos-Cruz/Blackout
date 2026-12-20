/* Lúmen: terrain visual e máscara de colisões separada. */
(() => {
  'use strict';
  const physics = window.BlackoutCollision;
  const VISUAL_COUNT = 14;
  const MAX_GID = 0x0fffffff;
  const validImageDescriptors = new WeakSet();
  function imageDescriptor(data) {
    const value = Object.freeze(data);
    validImageDescriptors.add(value);
    return value;
  }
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

    check(!Array.isArray(map.tilesets) || map.tilesets.length <= 2,
      'cada camada requer o tileset correspondente; múltiplos tilesets experimentais não estão habilitados na produção.');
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
    const graphicLayers = Object.freeze(map.layers.filter(layer => layer.type === 'tilelayer' && layer.name !== 'Collision').map(layer => {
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
    return { map: { ...JSON.parse(JSON.stringify(legacy)), tiles, collision, graphicLayers }, imageUrl,
      imageTilesets: Object.freeze([imageDescriptor({id:'lumen',type:'graphic',imageUrl,
        imagewidth:tileset.imagewidth,imageheight:tileset.imageheight,tilewidth:32,tileheight:32,
        tilecount:tileset.tilecount,columns:tileset.columns,margin:0,spacing:0})]) };
  }

  function convertTiled(map, tileset, legacy, tilesetUrl, root, logicalTileset) {
    check(inspectStructure(map).format !== 'legacy', 'esperado mapa Tiled.');
    return convertLayers(map, tileset, legacy, tilesetUrl, root, logicalTileset);
  }


  // Controlled experimental catalog. No file or map can add entries to it.
  const EXPERIMENTAL_ATLASES = Object.freeze({
    'lumen.tsj': Object.freeze({ id: 'lumen', name: 'lumen', image: 'tileset.png' }),
    'tilesets/experimental_a.tsj': Object.freeze({ id: 'experimental_a', name: 'experimental_a', image: 'experimental_a.png', shared: 'shared.png' }),
    'tilesets/experimental_b.tsj': Object.freeze({ id: 'experimental_b', name: 'experimental_b', image: 'experimental_b.png', shared: 'shared.png' }),
    'tilesets/lumen/lumen_terrain_01.tsj': Object.freeze({ id: 'lumen_terrain_01', name: 'lumen_terrain_01', image: 'lumen_terrain_01.png', count: 16 }),
    'tilesets/lumen/lumen_terrain_02.tsj': Object.freeze({ id: 'lumen_terrain_02', name: 'lumen_terrain_02', image: 'lumen_terrain_02.png', count: 16 }),
    'tilesets/lumen/lumen_terrain_02_completion.tsj': Object.freeze({ id: 'lumen_terrain_02_completion', name: 'lumen_terrain_02_completion', image: 'lumen_terrain_02_completion.png', count: 8 }),
    'tilesets/lumen/lumen_facades_03.tsj': Object.freeze({ id: 'lumen_facades_03', name: 'lumen_facades_03', image: 'lumen_facades_03.png', count: 16 }),
    'tilesets/lumen/lumen_openings_04.tsj': Object.freeze({ id: 'lumen_openings_04', name: 'lumen_openings_04', image: 'lumen_openings_04.png', count: 16 }),
    'tilesets/lumen/lumen_roofs_05.tsj': Object.freeze({ id: 'lumen_roofs_05', name: 'lumen_roofs_05', image: 'lumen_roofs_05.png', count: 16 }),
    'tilesets/lumen/lumen_building_extras_06.tsj': Object.freeze({ id: 'lumen_building_extras_06', name: 'lumen_building_extras_06', image: 'lumen_building_extras_06.png', count: 8 }),
    'tilesets/lumen/lumen_urban_props_07a.tsj': Object.freeze({ id: 'lumen_urban_props_07a', name: 'lumen_urban_props_07a', image: 'lumen_urban_props_07a.png', count: 16 }),
    'tilesets/lumen/lumen_urban_equipment_07b.tsj': Object.freeze({ id: 'lumen_urban_equipment_07b', name: 'lumen_urban_equipment_07b', image: 'lumen_urban_equipment_07b.png', count: 16 }),
    'tilesets/lumen/lumen_urban_tall_07c.tsj': Object.freeze({ id: 'lumen_urban_tall_07c', name: 'lumen_urban_tall_07c', image: 'lumen_urban_tall_07c.png', count: 8, height: 64 }),
    'tilesets/lumen/lumen_signage_08b.tsj': Object.freeze({id:'lumen_signage_08b',name:'lumen_signage_08b',image:'lumen_signage_08b.png',count:16}),
    'tilesets/lumen/lumen_neon_08c.tsj': Object.freeze({id:'lumen_neon_08c',name:'lumen_neon_08c',image:'lumen_neon_08c.png',count:16}),
    'tilesets/lumen/lumen_interactive_terminals_11a.tsj': Object.freeze({id:'lumen_interactive_terminals_11a',name:'lumen_interactive_terminals_11a',image:'lumen_interactive_terminals_11a.png',count:16}),
    'tilesets/lumen/lumen_collectibles_11c.tsj': Object.freeze({id:'lumen_collectibles_11c',name:'lumen_collectibles_11c',image:'lumen_collectibles_11c.png',count:16}),
    'tilesets/lumen/lumen_signs_08a.tsj': Object.freeze({id:'lumen_signs_08a',name:'lumen_signs_08a',image:'lumen_signs_08a.png',count:32,columns:8}),
    'tilesets/lumen/lumen_industrial_pipes_09a.tsj': Object.freeze({id:'lumen_industrial_pipes_09a',name:'lumen_industrial_pipes_09a',image:'lumen_industrial_pipes_09a.png',count:16}),
    'tilesets/lumen/lumen_industrial_fences_09b.tsj': Object.freeze({id:'lumen_industrial_fences_09b',name:'lumen_industrial_fences_09b',image:'lumen_industrial_fences_09b.png',count:16}),
    'tilesets/lumen/lumen_ground_vegetation_10a.tsj': Object.freeze({id:'lumen_ground_vegetation_10a',name:'lumen_ground_vegetation_10a',image:'lumen_ground_vegetation_10a.png',count:16}),
    'tilesets/lumen/lumen_urban_plants_10b.tsj': Object.freeze({id:'lumen_urban_plants_10b',name:'lumen_urban_plants_10b',image:'lumen_urban_plants_10b.png',count:16}),
    'tilesets/lumen/lumen_invasive_vegetation_10d.tsj': Object.freeze({id:'lumen_invasive_vegetation_10d',name:'lumen_invasive_vegetation_10d',image:'lumen_invasive_vegetation_10d.png',count:16}),
    'tilesets/lumen/lumen_energy_equipment_09c.tsj': Object.freeze({id:'lumen_energy_equipment_09c',name:'lumen_energy_equipment_09c',image:'lumen_energy_equipment_09c.png',count:64,columns:8}),
    'tilesets/lumen/lumen_urban_trees_10c.tsj': Object.freeze({id:'lumen_urban_trees_10c',name:'lumen_urban_trees_10c',image:'lumen_urban_trees_10c.png',count:8,width:64,height:96})
  });

  function freezeJSON(value) {
    if (value && typeof value === 'object') {
      for (const child of Object.values(value)) freezeJSON(child);
      Object.freeze(value);
    }
    return value;
  }

  function convertExperimental(map, descriptors, legacy, baseUrl) {
    check(map && Array.isArray(map.tilesets) && descriptors && typeof descriptors === 'object',
      'tilesets experimentais inválidos.');
    const root = new URL('assets/world/', baseUrl);
    const refs = map.tilesets;
    check(refs.length >= 2 && refs.length <= 24, 'quantidade de tilesets experimentais inválida.');
    const seen = new Set(), registry = [];
    for (const ref of refs) {
      check(ref && typeof ref.source === 'string' &&
        Object.keys(ref).every(k => k === 'source' || k === 'firstgid'),
        'referência de tileset experimental inválida.');
      const source = ref.source;
      resource(source, root, root, '.tsj');
      const physical = source === 'collision.tsj';
      const known = EXPERIMENTAL_ATLASES[source];
      check(physical || Object.hasOwn(EXPERIMENTAL_ATLASES, source),
        'tileset experimental não autorizado.');
      const identity = physical ? 'collision' : known.id;
      check(!seen.has(identity), 'identidade de tileset duplicada.');
      seen.add(identity);
      check(Object.hasOwn(descriptors, source), 'descritor de tileset ausente: ' + source);
      const ts = descriptors[source];
      check(ts && typeof ts === 'object' && ts.type === 'tileset' &&
        ts.name === (physical ? 'collision' : known.name) &&
        ts.tilewidth === (known?.width || 32) && ts.tileheight === (known?.height || 32) &&
        Number.isSafeInteger(ts.tilecount) && ts.tilecount > 0 && ts.tilecount <= 4096 &&
        Number.isSafeInteger(ts.columns) && ts.columns > 0 && ts.columns <= ts.tilecount && ts.columns <= 256 &&
        Number.isSafeInteger(ts.imagewidth) && Number.isSafeInteger(ts.imageheight) &&
        ts.imagewidth === ts.columns * ts.tilewidth &&
        ts.imageheight === Math.ceil(ts.tilecount / ts.columns) * ts.tileheight &&
        (ts.margin ?? 0) === 0 && (ts.spacing ?? 0) === 0 &&
        !ts.tileoffset && !ts.tiles && !ts.transformations &&
        (ts.properties === undefined || Array.isArray(ts.properties)),
        'descritor de tileset inválido: ' + identity);
      if (physical) {
        validateTileset(ts, new URL(source, root).href, root, true);
        check(ts.tilecount === 1 && ts.columns === 1, 'tileset Collision inválido.');
      } else if (known.count !== undefined) {
        check(ts.tilecount === known.count && ts.columns === (known.columns || 4) && ts.imagewidth === (known.columns || 4)*(known.width || 32) && ts.imageheight === (known.count / (known.columns || 4)) * (known.height || 32),
          'dimensões ou contagem inválidas no atlas artístico: ' + identity);
      } else if (identity === 'lumen') {
        check(ts.tilecount === VISUAL_COUNT && ts.columns === VISUAL_COUNT, 'tileset terrain inválido.');
      }
      const tsUrl = new URL(source, root);
      const image = resource(ts.image, tsUrl, root, '.png');
      check(image === new URL(physical ? 'collision.png' : known.image, tsUrl).href ||
        (!physical && known.shared && image === new URL(known.shared, tsUrl).href),
        'imagem de tileset não autorizada.');
      check(Number.isSafeInteger(ref.firstgid) && ref.firstgid > 0 &&
        ref.firstgid <= MAX_GID && ts.tilecount - 1 <= MAX_GID - ref.firstgid,
        'intervalo GID inválido.');
      registry.push(imageDescriptor({
        id: identity, name: ts.name, type: physical ? 'logical' : 'graphic',
        source, imageUrl: image, firstgid: ref.firstgid, tilecount: ts.tilecount,
        columns: ts.columns, tilewidth: ts.tilewidth, tileheight: ts.tileheight,
        imagewidth: ts.imagewidth, imageheight: ts.imageheight, margin: 0, spacing: 0,
        properties: freezeJSON(JSON.parse(JSON.stringify(ts.properties ?? [])))
      }));
    }
    check(seen.has('lumen') && seen.has('collision'), 'terrain e Collision obrigatórios.');
    const ranges = [...registry].sort((a,b) => a.firstgid - b.firstgid);
    for (let i = 1; i < ranges.length; i++)
      check(ranges[i-1].firstgid + ranges[i-1].tilecount <= ranges[i].firstgid,
        'intervalos GID sobrepostos ou duplicados.');
    const visual = registry.find(t => t.id === 'lumen');
    const logical = registry.find(t => t.id === 'collision');
    // Reuse the full production map and layer structural checks.
    const entityLayers=map.layers.filter(layer=>layer.name==='Entities');
    check(entityLayers.length<=1, 'camada Entities duplicada.');
    let mapEntities=[];if(entityLayers.length){check(window.BlackoutTiledEntities, 'validador de entidades ausente.');mapEntities=window.BlackoutTiledEntities.parse(map);}
    const graphicsOnly=map.layers.filter(layer=>layer.name!=='Entities');
    check(!entityLayers.length || map.layers.indexOf(entityLayers[0])===map.layers.length-2, 'Entities deve anteceder Collision.');
    const structure = inspectStructure({ ...map, layers:graphicsOnly, tilesets: [
      { firstgid: visual.firstgid, source: 'lumen.tsj' },
      { firstgid: logical.firstgid, source: 'collision.tsj' }
    ] });
    check(structure.format === 'tiled-collision', 'Collision ausente no mapa físico.');
    check(Array.isArray(map.properties), 'referência blackoutLegacy ausente.');
    const props = map.properties.filter(p => p?.name === 'blackoutLegacy');
    check(props.length === 1 && props[0].type === 'file' &&
      resource(props[0].value, root, root, '.json') === new URL('lumen_map.json', root).href,
      'metadados legados inválidos.');
    validateLegacy(legacy);

    // Catalog contains every declared graphical tile, sorted by stable identity.
    const catalog = [], offsets = new Map();
    for (const tileset of registry.filter(t => t.type === 'graphic').sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) {
      offsets.set(tileset.id, catalog.length);
      for (let localId = 0; localId < tileset.tilecount; localId++)
        catalog.push(Object.freeze({ tilesetId: tileset.id, localId }));
    }
    function resolve(gid, type) {
      check(Number.isSafeInteger(gid) && gid > 0 && gid <= MAX_GID, 'GID inválido ou transformado.');
      const tile = ranges.find(t => gid >= t.firstgid && gid < t.firstgid + t.tilecount);
      check(tile && tile.type === type, 'GID fora do intervalo autorizado: ' + gid);
      const localId = gid - tile.firstgid;
      check(type !== 'graphic' || (tile.tilewidth === 32 && tile.tileheight === 32), 'sprite de dimensões especiais não pode ocupar camada de tiles.');
      return type === 'graphic' ? offsets.get(tile.id) + localId : localId;
    }
    const graphicLayers = Object.freeze(map.layers.filter(layer => layer.type === 'tilelayer' && layer.name !== 'Collision').map(layer => {
      const tiles = decodeLayer(layer, gid => {
        if (gid === 0 && layer.name !== 'terrain') return null;
        return resolve(gid, 'graphic');
      });
      return Object.freeze({ name: layer.name, order: GRAPHICS.indexOf(layer.name),
        width: layer.width, height: layer.height, visible: layer.visible ?? true,
        opacity: layer.opacity ?? 1, tiles });
    }));
    const physical = map.layers.find(layer => layer.name === 'Collision');
    const mask = decodeLayer(physical, gid => gid === 0 ? false : (resolve(gid, 'logical'), true));
    const claimed=new Set(),structures=graphicLayers.find(l=>l.name==='structures');
    for(const facade of mapEntities.filter(e=>e.type==='facade')){
      check(structures && structures.visible && structures.opacity===1, 'fachada requer structures visível e opaca.');
      const left=(facade.x-facade.width/2)/32,row=(facade.y-facade.height)/32;
      for(let col=0;col<facade.width/32;col++){const x=left+col,key=row*map.width+x,index=structures.tiles[row]?.[x];
        check(!claimed.has(key) && mask[row]?.[x] && index!==null && index!==undefined && catalog[index]?.tilesetId==='lumen_facades_03', 'fachada fora da máscara bloqueada, sobreposta ou sem tile T03.');
        const local=catalog[index].localId;check(col===0?local===6:col===facade.width/32-1?local===7:local!==6&&local!==7, 'orientação de extremidade T03 inválida.');claimed.add(key);}
    }
    const details=graphicLayers.find(l=>l.name==='details'),buildingClaims=new Set();
    for(const building of mapEntities.filter(e=>e.type==='building')){
      check(structures&&structures.visible&&structures.opacity===1&&details&&details.visible&&details.opacity===1,'construção requer camadas visíveis.');
      const left=(building.x-building.width/2)/32,top=(building.y-building.height)/32,w=building.width/32,h=building.height/32;
      for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){
        const x=left+dx,y=top+dy,key=y*map.width+x,index=structures.tiles[y]?.[x],t=catalog[index];
        check(!claimed.has(key)&&mask[y]?.[x]&&t&&(dy===h-1?t.tilesetId==='lumen_facades_03':t.tilesetId==='lumen_roofs_05'&&t.localId<12),'construção incompatível com a física ou tiles.');
        if(dy===h-1)check(dx===0?t.localId===6:dx===w-1?t.localId===7:t.localId!==6&&t.localId!==7,'extremidade de construção inválida.');
        const di=details.tiles[y][x],overlay=di===null?null:catalog[di];
        if(overlay)check(overlay.tilesetId==='lumen_building_extras_06'||(dy===h-1&&overlay.tilesetId==='lumen_openings_04')||(dy<h-1&&(['lumen_signage_08b','lumen_neon_08c','lumen_signs_08a'].includes(overlay.tilesetId)||(overlay.tilesetId==='lumen_roofs_05'&&overlay.localId>=12))),'sobreposição de construção inválida.');
        if(overlay?.tilesetId==='lumen_signs_08a'){const even=overlay.localId%2===0,otherX=x+(even?1:-1),other=catalog[details.tiles[y]?.[otherX]];check((even?dx<w-1:dx>0)&&other?.tilesetId==='lumen_signs_08a'&&other.localId===overlay.localId+(even?1:-1),'metades de letreiro incompatíveis.');}
        claimed.add(key);buildingClaims.add(key);
      }
    }
    for(const e of mapEntities.filter(e=>e.type==='urban')){
      const decorative=e.atlasId==='lumen_urban_props_07a'&&[2,3,11,12].includes(e.localId),x=Math.floor(e.x/32),y=Math.floor((e.y-1)/32);
      check(decorative||mask[y]?.[x],'objeto urbano sólido requer célula bloqueada.');
    }
    for(const layer of graphicLayers)for(let y=0;y<layer.height;y++)for(let x=0;x<layer.width;x++){const i=layer.tiles[y][x],t=i===null?null:catalog[i],key=y*map.width+x;if(!t)continue;
      if(t.tilesetId==='lumen_facades_03')check((layer.name==='structures'&&claimed.has(key))||(layer.name==='terrain'&&mask[y][x]&&!claimed.has(key)),'tile T03 fora da máscara bloqueada ou sem fachada correspondente.');
      if(t.tilesetId==='lumen_roofs_05')check((buildingClaims.has(key)&&(layer.name==='structures'||layer.name==='details'))||(layer.name==='terrain'&&mask[y][x]&&!claimed.has(key)&&t.localId<12),'tile de telhado fora da máscara bloqueada ou construção.');
      if(['lumen_openings_04','lumen_building_extras_06'].includes(t.tilesetId))check(buildingClaims.has(key)&&(layer.name==='structures'||layer.name==='details'),'tile arquitetônico fora de construção.');
      if(['lumen_signage_08b','lumen_neon_08c','lumen_signs_08a'].includes(t.tilesetId))check(buildingClaims.has(key)&&layer.name==='details','sinalização fora de construção.');
      if(['lumen_interactive_terminals_11a','lumen_collectibles_11c'].includes(t.tilesetId))check(false,'dispositivo reservado à renderização das entidades existentes.');
      if(['lumen_industrial_pipes_09a','lumen_industrial_fences_09b','lumen_urban_plants_10b','lumen_invasive_vegetation_10d'].includes(t.tilesetId))check(layer.name==='details'&&mask[y][x]&&!claimed.has(key),'objeto ambiental sólido fora da máscara bloqueada.');
      if(t.tilesetId==='lumen_energy_equipment_09c'){
        check(layer.name==='details'&&mask[y][x]&&!claimed.has(key),'equipamento fora da máscara bloqueada.');
        const dx=t.localId%2,dy=Math.floor(t.localId/8)%2,left=x-dx,top=y-dy,base=t.localId-dx-dy*8;
        for(let by=0;by<2;by++)for(let bx=0;bx<2;bx++){const other=catalog[layer.tiles[top+by]?.[left+bx]];check(other?.tilesetId===t.tilesetId&&other.localId===base+by*8+bx,'equipamento 64x64 incompleto.');}
      }
      if(t.tilesetId==='lumen_ground_vegetation_10a')check(layer.name==='details'&&!claimed.has(key),'vegetação rasteira fora de details.');
      if(['lumen_urban_props_07a','lumen_urban_equipment_07b','lumen_urban_tall_07c'].includes(t.tilesetId))check(false,'objeto urbano deve usar entidade gráfica.');
    }
    return Object.freeze({ experimental: true, tilesets: Object.freeze(registry),
      tileCatalog: Object.freeze(catalog), graphicLayers,
      collision: physics.copyMask(mask, map.width, map.height) });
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

  // Explicit fixed entries: no URL-supplied filenames or descriptor overrides.
  function loadArtistic(options = {}) { return loadArtisticWorld('lumen_artistic.tmj', options); }
  function loadReviewedArtistic(options = {}) { return loadArtisticWorld('rua9_review_010.tmj', options); }
  async function loadArtisticWorld(filename, options = {}) {
    const root = new URL('assets/world/', options.baseUrl || document.baseURI);
    const fetcher = options.fetcher || fetch;
    const map = await read(new URL(filename, root).href, fetcher);
    const sources = ['lumen.tsj', 'collision.tsj',
      'tilesets/lumen/lumen_terrain_01.tsj', 'tilesets/lumen/lumen_terrain_02.tsj',
      'tilesets/lumen/lumen_terrain_02_completion.tsj', 'tilesets/lumen/lumen_facades_03.tsj',
      'tilesets/lumen/lumen_openings_04.tsj', 'tilesets/lumen/lumen_roofs_05.tsj', 'tilesets/lumen/lumen_building_extras_06.tsj', 'tilesets/lumen/lumen_urban_props_07a.tsj', 'tilesets/lumen/lumen_urban_equipment_07b.tsj', 'tilesets/lumen/lumen_urban_tall_07c.tsj',
      'tilesets/lumen/lumen_signage_08b.tsj','tilesets/lumen/lumen_neon_08c.tsj','tilesets/lumen/lumen_interactive_terminals_11a.tsj','tilesets/lumen/lumen_collectibles_11c.tsj','tilesets/lumen/lumen_signs_08a.tsj',
      'tilesets/lumen/lumen_industrial_pipes_09a.tsj','tilesets/lumen/lumen_industrial_fences_09b.tsj','tilesets/lumen/lumen_ground_vegetation_10a.tsj','tilesets/lumen/lumen_urban_plants_10b.tsj','tilesets/lumen/lumen_invasive_vegetation_10d.tsj','tilesets/lumen/lumen_energy_equipment_09c.tsj','tilesets/lumen/lumen_urban_trees_10c.tsj'];
    // Both published catalog versions are exact allowlists; neither falls back on error.
    const activeSources = Array.isArray(map.tilesets) && [6,12,24].includes(map.tilesets.length) ? sources.slice(0,map.tilesets.length) : sources;
    check(Array.isArray(map.tilesets) && map.tilesets.length === activeSources.length &&
      map.tilesets.every(ref => ref && activeSources.includes(ref.source)) &&
      new Set(map.tilesets.map(ref => ref.source)).size === activeSources.length,
      'tilesets do cenário artístico não autorizados.');
    const [legacy, ...tilesets] = await Promise.all([
      read(new URL('lumen_map.json', root).href, fetcher),
      ...activeSources.map(source => read(new URL(source, root).href, fetcher))
    ]);
    const descriptors = Object.fromEntries(activeSources.map((source, i) => [source, tilesets[i]]));
    check(window.BlackoutTiledEntities, 'validador de entidades ausente.');
    const entities=window.BlackoutTiledEntities.parse(map);
    const converted = convertExperimental(map, descriptors, legacy, options.baseUrl || document.baseURI);
    const expected = physics.fromLegacy(legacy.tiles, legacy.width, legacy.height);
    check(converted.collision.every((row, y) => row.every((cell, x) => cell === expected[y][x])),
      'máscara artística divergente da referência física.');
    const entity = type => entities.find(e=>e.type===type);
    const gate=entity('gate'), gx=Math.floor(gate.x/32), gy=Math.floor(gate.y/32);
    check(converted.collision[gy][gx], 'portão deve estar em célula física bloqueada.');
    for(const e of entities.filter(e=>['spawn','checkpoint','npc','switch','archive','exit','cell','drone','dog','humanoid'].includes(e.type))){const x=Math.floor(e.x/32),y=Math.floor(e.y/32);check(!converted.collision[y][x], 'entidade deve estar em célula física livre: '+e.id);}
    const oldEnemyTypes=['drone','drone','drone','drone','dog','humanoid'];
    check(oldEnemyTypes.every((type,id)=>entities.some(e=>e.id==='enemy_'+id && e.saveId===id && e.type===type)), 'IDs históricos de inimigos inválidos.');
    const entityProps=JSON.parse(JSON.stringify(legacy.props));
    for(const [key,type] of [['start','spawn'],['checkpoint','checkpoint'],['npc','npc'],['gate','gate'],['switch','switch'],['archive','archive'],['exit','exit'],['cell','cell']]){const e=entity(type);entityProps[key]=[e.x/32-.5,e.y/32-.5];}
    for(const [key,type,offset] of [['trees','tree',.65],['crates','crate',.5],['lamps','lamp',.65],['panels','panel',.7]])entityProps[key]=entities.filter(e=>e.type===type).map(e=>[e.x/32-.5,e.y/32-offset]);
    const worldMap = { ...JSON.parse(JSON.stringify(legacy)), props:entityProps, entities, collision: converted.collision,
      graphicLayers: converted.graphicLayers };
    delete worldMap.tiles;
    return { ...converted, map: worldMap, imageUrl: new URL('tileset.png', root).href };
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
      const imageUrl = new URL('tileset.png', root).href;
      return { map: { ...JSON.parse(JSON.stringify(legacy)), tiles, collision, graphicLayers }, imageUrl,
        imageTilesets: Object.freeze([imageDescriptor({id:'lumen',type:'graphic',imageUrl,
          imagewidth:448,imageheight:32,tilewidth:32,tileheight:32,tilecount:14,columns:14,margin:0,spacing:0})]) };
    }

    const { mapName = 'lumen.tmj' } = options;
    check(mapName === 'lumen.tmj', 'mapa Tiled não autorizado.');
    const mapUrl = expected === 'tiled-terrain'
      ? new URL('../../tests/fixtures/lumen_terrain.tmj', root)
      : new URL(mapName, root);
    const map = await read(mapUrl.href, fetcher);
    check(!Array.isArray(map.tilesets) || map.tilesets.length <= 2,
      'múltiplos tilesets experimentais não estão habilitados na produção.');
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

  window.BlackoutMaps = Object.freeze({ load, loadTerrain, loadArtistic, loadReviewedArtistic, validateLegacy, convertTiled, convertExperimental, inspectStructure,
    isValidatedImageDescriptor: value => validImageDescriptors.has(value) });
})();
