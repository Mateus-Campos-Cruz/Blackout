/* Browser-only regression harness. Exposes internals in an in-memory copy,
   never in the production script. localStorage and RAF are isolated. */
(async () => {
  'use strict';
  const results = [];
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const baseUrl = new URL('../', location.href).href;
  const root = new URL('assets/world/', baseUrl);
  const get = async name => {
    const r = await fetch(new URL(name, baseUrl), { cache: 'no-store' });
    assert(r.ok, `HTTP ${r.status}: ${name}`); return r;
  };
  const test = async (name, run) => {
    try { await run(); results.push({ name, pass: true }); }
    catch (e) { results.push({ name, pass: false, error: e.message }); }
    document.querySelector('#results').textContent = results.map(r => `${r.pass ? 'PASS' : 'FAIL'} ${r.name}${r.error ? ': '+r.error : ''}`).join('\n');
  };
  let legacy, tiled;
  await test('Carregamento legado', async () => { legacy = await BlackoutMaps.load('legacy', { baseUrl }); });
  await test('Carregamento Tiled externo', async () => { tiled = await BlackoutMaps.load('tiled', { baseUrl }); });
  await test('2816 IDs, dimensões, props e colisões exatamente iguais', () => {
    assert(equal(legacy.map, tiled.map), 'contratos diferentes');
    assert(legacy.imageUrl === tiled.imageUrl, 'imagem diferente');
    assert(tiled.map.tiles.flat().length === 2816, 'quantidade');
  });
  const raw = await (await get('tests/fixtures/lumen_terrain.tmj')).json();
  const ts = await (await get('assets/world/lumen.tsj')).json();
  const clone = v => JSON.parse(JSON.stringify(v));
  const convert = (m, t = ts) => BlackoutMaps.convertTiled(m, t, legacy.map, new URL('lumen.tsj', root).href, root);
  await test('firstgid diferente de 1 resolve IDs locais', () => {
    const m = clone(raw); m.tilesets[0].firstgid = 17; m.layers[0].data = m.layers[0].data.map(n => n + 16);
    assert(equal(convert(m).map.tiles, legacy.map.tiles), 'offset firstgid incorreto');
  });
  const invalid = {
    'GID vazio': m => m.layers[0].data[0] = 0,
    'GID fora do tileset': m => m.layers[0].data[0] = 15,
    'GID fracionário': m => m.layers[0].data[0] = 1.5,
    'flip horizontal': m => m.layers[0].data[0] = 0x80000001,
    'flip vertical': m => m.layers[0].data[0] = 0x40000001,
    'flip diagonal': m => m.layers[0].data[0] = 0x20000001,
    'rotação hexagonal': m => m.layers[0].data[0] = 0x10000001,
    'dimensões': m => m.width = 63,
    'tile 16px': m => m.tilewidth = 16,
    'células faltando': m => m.layers[0].data.pop(),
    'compressão': m => m.layers[0].compression = 'zlib',
    'base64': m => m.layers[0].data = 'AAAA',
    'mapa infinito': m => m.infinite = true,
    'segunda camada': m => m.layers.push(clone(m.layers[0])),
    'segundo tileset': m => m.tilesets.push(clone(m.tilesets[0])),
    'offset': m => m.layers[0].offsetx = 1,
    'opacidade': m => m.layers[0].opacity = .5,
    'camada oculta': m => m.layers[0].visible = false,
    'firstgid zero': m => m.tilesets[0].firstgid = 0
  };
  for (const [name, mutate] of Object.entries(invalid)) await test(`Rejeita ${name}`, () => {
    const m = clone(raw); mutate(m); let rejected = false;
    try { convert(m); } catch { rejected = true; }
    assert(rejected, 'aceitou recurso incompatível');
  });
  async function fakeLoad(m, t = ts) {
    return BlackoutMaps.loadTerrain({ baseUrl, fetcher: async url => ({ ok: true,
      json: async () => url.endsWith('.tmj') ? m : url.endsWith('.tsj') ? t : legacy.map }) });
  }
  await test('Tileset incorporado', async () => {
    const m = clone(raw); m.tilesets = [{ ...ts, firstgid: 1 }];
    assert(equal((await fakeLoad(m)).map, legacy.map), 'tileset incorporado divergente');
  });
  for (const path of ['../lumen.tsj', 'https://example.com/a.tsj', '/lumen.tsj', 'lumen.tsx', '%2e%2e/a.tsj']) {
    await test(`Rejeita caminho ${path}`, async () => {
      const m = clone(raw); m.tilesets[0].source = path; let rejected = false;
      try { await fakeLoad(m); } catch { rejected = true; } assert(rejected, 'caminho aceito');
    });
  }
  await test('Rejeita imagem substituída', async () => {
    const t = clone(ts); t.image = 'other.png'; let rejected = false;
    try { await fakeLoad(raw, t); } catch { rejected = true; } assert(rejected, 'imagem aceita');
  });
  await test('Falha HTTP explícita, sem fallback silencioso', async () => {
    let rejected = false;
    try { await BlackoutMaps.load('tiled', { baseUrl, fetcher: async () => ({ ok: false, status: 404 }) }); }
    catch { rejected = true; } assert(rejected, 'HTTP ignorado');
  });
  const html = await (await get('index.html')).text();
  const source = await (await get('game.js')).text();
  // Keep historical fixtures frozen; apply only the authorized narrative text
  // changes to in-memory baselines before comparing renderer behavior.
  const canon = text => text.replaceAll('Rua 19','Rua 9').replaceAll('RUA 19','RUA 9')
    .replaceAll('MATEUS','MATTEO').replaceAll('OFICINA 19','OFICINA 9');
  async function runtime(mode, { load = source => BlackoutMaps.load(source, { baseUrl }), physics = BlackoutCollision, sourceCode = source } = {}) {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:absolute;left:-10000px;width:960px;height:576px';
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open(); doc.write(html.replace('<head>', `<head><base href="${baseUrl}">`).replace(/<script[\s\S]*?<\/script>/g, '')); doc.close();
    const memory = new Map(), errors = [];
    frame.contentWindow.console.error = (...args) => errors.push(args.map(String).join(' '));
    const storage = { getItem: k => memory.get(k) ?? null, setItem: (k,v) => memory.set(k,String(v)) };
    const graphicsHook = sourceCode.includes('function drawGraphicLayer(') ? (sourceCode.includes('function prepareGraphics(') ? 'drawGraphicLayer,prepareGraphics,setTileImage(image){tilesImage=image;for(const t of graphics.catalog)if(t.id===\'lumen\')t.image=image},' : 'drawGraphicLayer,setTileImage(image){tilesImage=image},') : '';
    const hook = 'return {boot,start,step,render,drawWorld,'+graphicsHook+'interact,nextDialogue,emp,laser,attack,dodge,save,restore,solidTile,isLineBlocked,collides,moveObj,pressed,get game(){return game},get map(){return map},get assets(){return assets}};';
    assert(sourceCode.includes('\nboot();'), 'ponto de instrumentação mudou');
    const instrumented = sourceCode.replace('\nboot();', '\n'+hook).trim().replace(/;$/, '');
    const api = frame.contentWindow.Function('localStorage', 'requestAnimationFrame', 'BlackoutMaps', 'BlackoutCollision', 'BlackoutTilesetImages', 'location',
      `return (${instrumented});`)(storage, () => 0, { load, isValidatedImageDescriptor:BlackoutMaps.isValidatedImageDescriptor }, physics, BlackoutTilesetImages, { search: `?map=${mode}` });
    const css = doc.querySelector('link[rel=stylesheet]');
    if (!css.sheet) await new Promise((resolve, reject) => {
      css.addEventListener('load', resolve, {once:true});
      css.addEventListener('error', () => reject(Error('style.css indisponível')), {once:true});
    });
    await api.boot();
    return { api, memory, errors, doc, dispose: () => { frame.contentWindow.actx?.close(); frame.remove(); } };
  }
  const fingerprints = [];
  for (const mode of ['legacy', 'tiled']) {
    const r = await runtime(mode), a = r.api;
    const reset = () => { a.start(true); for (let i=0;i<5;i++) a.nextDialogue(); };
    const at = (x,y) => Object.assign(a.game.player, { x:(x+.5)*32, y:(y+.5)*32 });
    await test(`${mode}: boot, 108 imagens, render e resolução`, () => {
      assert(r.doc.querySelector('#save-state').textContent === 'SISTEMA PRONTO', 'boot incompleto');
      assert(Object.values(a.assets).length === 108 && Object.values(a.assets).every(Boolean), 'asset ausente');
      assert(r.doc.querySelector('canvas').width === 960 && r.doc.querySelector('canvas').height === 576, 'resolução');
      a.render(); fingerprints.push(r.doc.querySelector('canvas').toDataURL());
    });
    await test(`${mode}: colisão em todas as células e portão dinâmico`, () => {
      for (const gateOpen of [false,true]) {
        a.game.gateOpen = gateOpen;
        for (let y=0;y<44;y++) for (let x=0;x<64;x++) {
          const expected = x===34 && y===18 && gateOpen ? false : [2,3,4,10,11].includes(legacy.map.tiles[y][x]);
          assert(a.solidTile(x,y) === expected, `colisão ${x},${y}`);
        }
      }
      assert(a.solidTile(-1,0) && a.solidTile(64,0), 'bordas');
    });
    await test(`${mode}: movimento, câmera, Íon e esquiva`, () => {
      reset(); const p=a.game.player, x=p.x, ix=a.game.ion.x;
      a.pressed.add('KeyD'); a.step(.033); a.pressed.clear();
      assert(Math.abs(p.x-x-166*.033)<.001, 'velocidade');
      assert(a.game.ion.x !== ix, 'Íon não segue');
      a.dodge(); const before=p.x; a.pressed.add('KeyD'); a.step(.033); a.pressed.clear();
      assert(Math.abs(p.x-before-440*.033)<.001, 'esquiva');
      at(30,18); a.drawWorld(); assert(a.game.camx===496 && a.game.camy===304, 'câmera central');
      at(63,43); a.drawWorld(); assert(a.game.camx===1088 && a.game.camy===832, 'limites câmera');
      at(33,18); a.game.gateOpen=false; a.moveObj(p,1,0,.1,166); assert(p.x===1072, 'atravessou barreira');
      a.game.gateOpen=true; a.moveObj(p,1,0,.1,166); assert(p.x>1072, 'portão não abre');
    });
    await test(`${mode}: ataque, PEM, laser e IDs inimigos`, () => {
      reset(); assert(equal(a.game.enemies.map(e=>[e.id,e.type]),[[0,'drone'],[1,'drone'],[2,'drone'],[3,'drone'],[4,'dog'],[5,'humanoid']]), 'IDs');
      const p=a.game.player, e=a.game.enemies[0]; e.x=p.x;e.y=p.y+40;
      a.attack(); assert(e.hp===1, 'ataque'); a.emp(); assert(e.stun>a.game.time, 'PEM');
      a.laser(); assert(e.dead && a.game.dead.includes(0), 'laser/derrota');
    });
    await test(`${mode}: perseguição, projétil e ataque de contato`, () => {
      reset(); const p=a.game.player,e=a.game.enemies[0]; e.x=p.x+150;e.y=p.y; const x=e.x;
      a.step(.033); assert(e.x<x && a.game.bullets.length>0, 'IA drone');
      const dog=a.game.enemies[4];dog.x=p.x+30;dog.y=p.y;const hp=p.hp;
      a.step(.033); assert(p.hp===hp-1, 'IA cão');
    });
    await test(`${mode}: Maia → barreira → interruptor → registro → saída`, () => {
      reset(); at(18,13);a.interact();assert(r.doc.querySelector('#speaker').textContent==='MAIA', 'Maia');
      for(let i=0;i<4;i++)a.nextDialogue();assert(a.game.phase===1,'fase 1');
      at(33,18);Object.assign(a.game.ion,{x:1110,y:548});a.emp();a.laser();
      assert(a.game.gateOpen && a.game.phase===2,'puzzle');
      at(45,30);a.interact();for(let i=0;i<4;i++)a.nextDialogue();assert(a.game.archive && a.game.phase===3,'registro');
      at(59,35);a.interact();assert(a.game.complete && a.game.phase===4,'saída');
    });
    await test(`${mode}: save v1 anterior e round trip`, () => {
      const fixture={version:1,player:{x:1072,y:592,hp:4,maxhp:6,dir:'right',mode:1},phase:2,gateOpen:true,archive:false,upgrades:1,complete:false,dead:[0,4],stamp:1};
      r.memory.set('blackout_lumen_v1',JSON.stringify(fixture));a.start(false);
      assert(a.game.player.x===1072 && a.game.player.hp===4 && a.game.gateOpen && a.game.upgrades===1,'restauração');
      assert(a.game.enemies[0].dead && a.game.enemies[4].dead && !a.game.enemies[1].dead,'mortes');
      a.save(true);const saved=JSON.parse(r.memory.get('blackout_lumen_v1'));delete fixture.stamp;delete saved.stamp;
      assert(equal(saved,fixture),'formato ou conteúdo save alterado');
    });
    await test(`${mode}: sem erros críticos`, () => assert(r.errors.length===0,r.errors.join('\n')));
    r.dispose();
  }
  await test('Imagem inicial idêntica pixel a pixel entre fontes', () => assert(fingerprints.length===2 && fingerprints[0]===fingerprints[1], 'render divergente'));
  // D1: run the real gameplay against isolated worlds.
  const mapName = 'lumen.tmj';
  const snapshot = r => {
    r.api.render();
    return r.doc.querySelector('canvas').toDataURL();
  };
  function fresh(a) {
    a.start(true);
    for (let i=0; i<5; i++) a.nextDialogue();
    return a.game;
  }

  for (const mode of ['legacy', 'tiled', 'alternate', 'terrain']) {
    await test(mode + ': um modelo no boot e consultas reais em isSolid', async () => {
      const created = [], calls = [];
      const physics = { create(map) {
        created.push(map.collision);
        const model = BlackoutCollision.create(map);
        return { ...model, isSolid(x, y, options) {
          calls.push({ x, y, options });
          return model.isSolid(x, y, options);
        }};
      }};
      const load = source => {
        if (mode === 'terrain') return BlackoutMaps.loadTerrain({baseUrl});
        if (mode !== 'alternate') return BlackoutMaps.load(source, {baseUrl});
        return BlackoutMaps.load(source, {baseUrl, fetcher: async (url, options) => {
          const response = await fetch(url, options);
          if (!response.ok || url !== new URL(mapName, root).href) return response;
          const input = await response.json();
          input.tilesets[1].firstgid = 72;
          input.layers[1].data = input.layers[1].data.map(gid => gid ? 72 : 0);
          return Response.json(input);
        }});
      };
      const r = await runtime(mode === 'legacy' ? mode : 'tiled', { load, physics });
      try {
        const a = r.api;
        assert(!r.errors.length && a.game && !r.doc.querySelector('#new-game').disabled, 'boot incompleto');
        assert(created.length === 1 && created[0] === a.map.collision, 'máscara do adaptador não utilizada');
        assert(snapshot(r) === fingerprints[1], 'imagem inicial divergente');
        fresh(a);
        // Any attempt to classify a visual tile during a physical query must fail.
        Object.defineProperty(a.map, 'tiles', { get() { throw Error('leitura física de tiles'); } });
        calls.length = 0;
        assert(a.solidTile(34,18) && calls.length === 1 && calls[0].x === 34 && calls[0].y === 18,
          'solidTile não consultou o modelo');
        for (const [x,y] of [[-1,0],[0,-1],[64,0],[0,44]]) assert(a.solidTile(x,y), 'limite livre');
        assert(!a.collides(336,400), 'posição inicial bloqueada');
        a.game.gateStun = a.game.time + 5;
        assert(!a.isLineBlocked(1072,592,1136,592), 'PEM não liberou o raio');
        assert(calls.some(c => c.x===34 && c.y===18 && c.options.forLaser && c.options.gateStunned),
          'linha do laser não usou o estado físico do portão');
        assert(created.length === 1, 'modelo recriado durante a partida');
      } finally { r.dispose(); }
    });
  }

  for (const missing of [true, false]) {
    await test('boot recusa máscara ' + (missing ? 'ausente' : 'inválida') + ' sem usar tiles', async () => {
      const world = clone(tiled);
      if (missing) delete world.map.collision;
      else world.map.collision[12][11] = '1';
      const r = await runtime('tiled', { load: async () => world });
      try {
        assert(r.errors.length === 1 && /colisões|collision/i.test(r.errors[0]), 'erro físico não registrado');
        assert(!r.api.game && r.doc.querySelector('#save-state').textContent === 'ERRO NO CARREGAMENTO',
          'iniciou com máscara incorreta');
        assert(r.doc.querySelector('#new-game').disabled && r.doc.querySelector('#continue-game').disabled,
          'menu liberado após erro');
      } finally { r.dispose(); }
    });
  }

  // (11,12) is empty immediately to the right of the starting position.
  for (const physical of [false, true]) {
    const name = physical ? 'somente Collision muda o movimento sem mudar pixels'
                          : 'somente terrain muda pixels sem bloquear o movimento';
    await test('oficial: ' + name, async () => {
      const input = await (await get('assets/world/' + mapName)).json();
      const index = 12 * input.width + 11;
      const layer = physical ? 1 : 0;
      input.layers[layer].data[index] = input.tilesets[layer].firstgid + (physical ? 0 : 2);
      const load = source => BlackoutMaps.load(source, { baseUrl,
        fetcher: (url, options) => url === new URL(mapName, root).href
          ? Response.json(input) : fetch(url, options)
      });
      const r = await runtime('tiled', { load });
      try {
        const a = r.api;
        assert(a.map.tiles[12][11] === (physical ? 0 : 2), 'ID visual inesperado');
        assert(equal(a.map[physical ? 'tiles' : 'collision'], tiled.map[physical ? 'tiles' : 'collision']),
          'mudança na matriz não editada');
        assert((snapshot(r) === fingerprints[1]) === physical, 'imagem inicial incompatível com a edição');
        assert(a.solidTile(11,12) === physical, 'classificação por arte');
        assert(a.isLineBlocked(336,400,400,400) === physical, 'visada por arte');
        const g = fresh(a);
        g.player.x = 341; // Right edge is one pixel before the edited cell.
        a.pressed.add('KeyD');
        a.step(.033);
        assert(Math.abs(g.player.x - (physical ? 341 : 341 + 166*.033)) < .001, 'movimento por arte');
        assert(!r.errors.length, r.errors.join(' '));
      } finally { r.dispose(); }
    });
  }

  const gateRuntime = await runtime('tiled');
  try {
    const a = gateRuntime.api;
    function atGate() {
      const g = fresh(a);
      g.phase = 1;
      g.time = 10;
      Object.assign(g.player, {x:1072,y:592});
      return g;
    }
    for (const state of ['fechado', 'PEM ativo', 'PEM expirado', 'aberto']) {
      await test('portão ' + state + ': esquiva, inimigo, projétil e laser comum', () => {
        const g = atGate();
        const open = state === 'aberto';
        if (state.startsWith('PEM')) {
          a.emp();
          assert(g.gateStun === 15 && !g.gateOpen, 'janela do PEM incorreta');
          if (state === 'PEM expirado') g.time = g.gateStun;
        }
        g.gateOpen = open;
        assert(a.solidTile(34,18) === !open, 'passagem incorreta');
        assert(a.isLineBlocked(1072,592,1136,592) === !(open || state === 'PEM ativo'), 'visada incorreta');
        // Move the dog into pursuit after the pulse so stun cannot mask a blocked step.
        const dog = g.enemies.find(e => e.type === 'dog');
        g.enemies = [dog];
        Object.assign(dog, {x:1132,y:592});
        assert(!a.collides(dog.x,dog.y) && dog.stun < g.time, 'inimigo já bloqueado ou atordoado');
        g.bullets.push({x:1125,y:592,vx:-195,vy:0,t:1});
        a.dodge();
        a.pressed.add('KeyD');
        try { a.step(.033); } finally { a.pressed.clear(); }
        assert((g.player.x > 1072) === open, 'passagem da esquiva incorreta');
        assert((dog.x < 1132) === open, 'passagem do inimigo incorreta');
        assert(g.bullets.length === Number(open), 'passagem do projétil incorreta');
      });
    }
    await test('save v1 e nova partida atualizam o portão sem perpetuar o PEM', () => {
      const g = atGate();
      a.emp();
      a.save(true);
      g.gateOpen = true;
      a.start(false);
      assert(a.solidTile(34,18) && a.isLineBlocked(1072,592,1136,592), 'PEM ou abertura residual');
      a.game.gateOpen = true;
      a.save(true);
      fresh(a);
      assert(a.solidTile(34,18), 'novo jogo manteve o portão aberto');
      a.start(false);
      assert(a.game.gateOpen && !a.solidTile(34,18), 'estado aberto não restaurado');
    });
    await test('somente o interruptor pode ignorar outro obstáculo durante o PEM', () => {
      const g = atGate();
      Object.assign(g.ion, {x:1072,y:528});
      a.laser();
      assert(!g.gateOpen && g.phase === 1, 'abriu sem PEM');
      a.emp();
      assert(a.isLineBlocked(g.ion.x,g.ion.y,1200,592), 'a linha comum ignorou outra parede');
      a.laser();
      assert(g.gateOpen && g.phase === 2, 'exceção do interruptor perdida');
      assert(JSON.parse(gateRuntime.memory.get('blackout_lumen_v1')).gateOpen, 'abertura não salva');
      assert(!gateRuntime.errors.length, gateRuntime.errors.join(' '));
    });
  } finally { gateRuntime.dispose(); }

  // D2: http-backed official map per scenario. Optional edits affect one response only.
  const evidence = [];
  const saved = r => JSON.parse(r.memory.get('blackout_lumen_v1'));
  const rates = [1/120, 1/60, .033];
  const place = (entity,x,y) => Object.assign(entity, {x,y});
  const near = (a,b) => Math.abs(a-b) < 1e-6;
  function advance(a, keys, frames, dt, check) {
    keys.forEach(key => a.pressed.add(key));
    try {
      for (let i=0; i<frames; i++) {
        a.step(dt);
        if (check) check();
      }
    } finally { a.pressed.clear(); }
  }
  async function scenario(name, edit, run) {
    await test(name, async () => {
      let models = 0;
      const physics = { create(map) { models++; return BlackoutCollision.create(map); } };
      const load = source => BlackoutMaps.load(source, { baseUrl,
        fetcher: async (url, options) => {
          const response = await fetch(url, options);
          if (!edit || !response.ok || url !== new URL(mapName, root).href) return response;
          const input = await response.json();
          edit(input);
          return Response.json(input);
        }
      });
      const r = await runtime('tiled', { load, physics });
      try {
        assert(r.api.game && !r.errors.length, 'boot do oficial: ' + r.errors.join(' '));
        run(r.api, r);
        assert(models === 1, 'modelo reconstruído durante a partida');
        assert(!r.errors.length, r.errors.join(' '));
      } finally { r.dispose(); }
    });
  }

  // A one-tile corridor, an invisible end wall, a painted obstacle and open map edges.
  function arena(input) {
    const [visual, physical] = input.layers.map(layer => layer.data);
    const [floor, wall] = input.tilesets.map(ts => ts.firstgid);
    const at = (x,y) => y * input.width + x;
    visual.fill(floor);
    physical.fill(0);
    for (let y=3; y<=14; y++) physical[at(10,y)] = wall;
    for (let x=2; x<10; x++) physical[at(x,7)] = physical[at(x,9)] = wall;
    visual[at(6,8)] = floor + 2;
    physical[at(10,20)] = wall;
  }
  await scenario('Mateus: quatro cantos e volume 10 × 9 junto a uma peça isolada', arena, a => {
    for (const sx of [-1,1]) for (const sy of [-1,1]) {
      // Exactly one corner touches the tile at (10,20). One pixel back must clear it.
      const x = sx > 0 ? 310 : 361, y = sy > 0 ? 631 : 680;
      assert(a.collides(x,y), 'canto livre indevido ' + sx + ',' + sy);
      assert(!a.collides(x-sx,y) && !a.collides(x,y-sy), 'volume de colisão aumentado');
    }
  });

  await scenario('Mateus: diagonal normalizada, deslizamento e parada na quina', arena, a => {
    for (const dodge of [false,true]) {
      const g = fresh(a), p = place(g.player,270,140);
      g.enemies = [];
      if (dodge) a.dodge();
      const delta = (dodge ? 440 : 166) * .033 / Math.SQRT2;
      const diagonal = ['KeyD','KeyS'];
      advance(a, diagonal, 1, .033);
      assert(near(p.x,270+delta) && near(p.y,140+delta), 'diagonal fora de velocidade');
      let slid = false, x = p.x, y = p.y;
      advance(a, diagonal, 30, .033, () => {
        assert(p.x < 310 && p.y < 215 && !a.collides(p.x,p.y), 'atravessou a quina');
        if (x === p.x && p.y > y) slid = true;
        x = p.x; y = p.y;
      });
      assert(slid && x > 306 && y > 211, 'não deslizou até o canto');
      advance(a, ['KeyW'], 1, .033);
      assert(near(p.y,y-166*.033) && p.x === x, 'saída vertical da quina');
    }
  });

  await scenario('Mateus: corredor de 32 px, esquiva rápida e quatro limites', arena, a => {
    for (const dt of rates) {
      const g = fresh(a), p = place(g.player,170,272);
      g.enemies = [];
      a.dodge();
      advance(a, ['KeyD'], Math.ceil(.65/dt), dt, () => {
        assert(p.x < 310 && p.y === 272 && !a.collides(p.x,p.y), 'atravessou parede no corredor');
      });
      assert(p.x > 304, 'parou na arte ou não alcançou a parede');
      for (const [x,y,key] of [[11,50,'KeyA'],[2037,50,'KeyD'],[50,10,'KeyW'],[50,1398,'KeyS']]) {
        const state = fresh(a);
        state.enemies = [];
        place(state.player,x,y);
        a.dodge();
        advance(a, [key], 4, dt);
        assert(state.player.x === x && state.player.y === y, 'esquiva saiu do mapa ' + key);
      }
    }
  });

  const types = ['drone','dog','humanoid'];
  function alone(a, type) {
    const g = fresh(a), e = g.enemies.find(enemy => enemy.type === type);
    g.enemies = [e];
    return {g,e};
  }
  await scenario('Inimigos: patrulha, borda e perseguição no corredor por espécie', arena, a => {
    for (const type of types) {
      const {g,e} = alone(a,type);
      place(g.player,700,272);
      place(e,80,272);
      e.phase = 0;
      advance(a, [], 1, .033);
      assert(e.x > 80 && e.y > 272, type + ': patrulha parada');
      place(e,10.1,272);
      e.phase = Math.PI;
      advance(a, [], 4, .033);
      assert(e.x === 10.1 && e.y < 272, type + ': patrulha ultrapassou a borda');
      place(e,220,272);
      place(g.player,448,272);
      advance(a, [], 70, .033, () => {
        assert(e.x < 310 && e.y === 272 && !a.collides(e.x,e.y), type + ': saiu do corredor');
      });
      assert(e.x > 307, type + ': perseguição não alcançou a parede');
    }
  });

  await scenario('Inimigos: perseguição contínua até o portão e travessia após abertura', null, a => {
    for (const type of types) {
      const {g,e} = alone(a,type);
      place(e,1040,592);
      place(g.player,1260,592);
      advance(a, [], 45, .033);
      assert(e.x > 1075 && e.x < 1078, type + ': portão fechado');
      g.gateOpen = true;
      advance(a, [], 40, .033, () => assert(!a.collides(e.x,e.y), type + ': preso no portão'));
      assert(e.x >= 1130, type + ': não atravessou o portão aberto');
    }
  });

  await scenario('Drones: separação junto à parede, na borda e em sobreposição total', arena, a => {
    for (const [x1,x2] of [[279,309],[11,41],[160,160]]) {
      const g = fresh(a), [left,right] = g.enemies;
      g.enemies = [left,right];
      // Suppress propulsion so only the pair separation can move either body.
      place(left,x1,272).stun = 2;
      place(right,x2,272).stun = 2;
      advance(a, [], 20, .033, () => {
        for (const e of g.enemies) assert(e.x >= 10 && e.x < 310 && !a.collides(e.x,e.y), 'drone dentro do obstáculo');
      });
      assert(right.x-left.x > 57, 'drones não se separaram');
    }
  });

  await scenario('Projéteis: arte livre, parede invisível, limites e impacto antes do dano', arena, a => {
    for (const dt of rates) {
      const g = fresh(a);
      g.enemies = [];
      place(g.player,363,272);
      const shot = {x:160,y:272,vx:195,vy:0,t:2.1};
      g.bullets = [shot];
      advance(a, [], Math.ceil(1/dt), dt);
      assert(!g.bullets.length && shot.x >= 316 && shot.x < 323, 'impacto fora da parede física');
      assert(g.player.hp === 6, 'dano através da parede');
      // During this step both contact checks can trigger. The wall must win.
      place(g.player,309,272);
      g.bullets = [{x:315,y:272,vx:195,vy:0,t:1}];
      a.step(dt);
      assert(!g.bullets.length && g.player.hp === 6, 'dano após impacto na parede');
      for (const [x,y,vx,vy] of [[5,50,-195,0],[2043,50,195,0],[50,5,0,-195],[50,1403,0,195]]) {
        g.bullets = [{x,y,vx,vy,t:2.1}];
        a.step(dt);
        assert(!g.bullets.length, 'projétil saiu do mundo');
      }
    }
  });

  await scenario('Íon: alvo comum durante o PEM respeita Collision e ignora a peça visual', arena, a => {
    const {g,e} = alone(a,'drone');
    g.phase = 1;
    place(g.player,1072,592);
    a.emp();
    assert(g.gateStun > g.time, 'PEM inativo');
    // Keep the pulse active but put the switch outside targeting range.
    place(g.player,144,272);
    place(g.ion,160,272);
    place(e,368,272);
    const hp = e.hp, last = g.player.laserAt;
    a.laser();
    assert(e.hp === hp && g.player.laserAt === last, 'alvo atrás da parede atingido');
    place(e,280,272);
    a.laser();
    assert(e.hp === hp-1 && g.ion.laserTo.x === e.x, 'arte impediu disparo livre');
  });

  await scenario('Portão: expiração em tempo de jogo, reativação, morte e retorno ao checkpoint', null, a => {
    const g = fresh(a);
    g.enemies = [];
    g.phase = 1;
    place(g.player,1072,592);
    const blocked = () => a.isLineBlocked(1072,592,1136,592);
    a.emp();
    advance(a, [], 151, .033);
    assert(!blocked() && a.solidTile(34,18), 'janela terminou cedo');
    a.step(.033);
    assert(blocked() && a.solidTile(34,18), 'PEM não expirou no relógio de jogo');
    a.emp();
    a.laser();
    assert(g.phase === 2 && !a.solidTile(34,18), 'falha ao reativar a barreira');
    g.player.hp = 1;
    g.bullets = [{x:1054,y:592,vx:195,vy:0,t:1}];
    a.step(.033);
    assert(g.player.hp === g.player.maxhp && g.player.x === 336 && g.player.y === 400, 'retorno ao checkpoint');
    a.start(false);
    assert(a.game.player.x === 336 && a.game.player.y === 400 && a.game.phase === 2 &&
      !a.solidTile(34,18) && !blocked(), 'checkpoint ou portão não restaurado');
  });

  await scenario('Oficial: Collision visível no editor não altera nenhum pixel', input => {
    input.layers[1].visible = true;
  }, (a,r) => {
    const image = snapshot(r);
    assert(equal(a.map.tiles,tiled.map.tiles) && equal(a.map.collision,tiled.map.collision), 'matrizes divergentes');
    assert(fingerprints.length === 2 && fingerprints.every(reference => reference === image), 'camada física desenhada');
    evidence.push('Canvas 960x576: PNG idêntico ao legado e ao oficial com Collision visível.');
  });

  await scenario('Oficial: campanha a pé, combate, portão, registro, save v1 e saída', null, (a,r) => {
    // No writes to game state in this run. Traverse the actual map at 60 Hz.
    const initial = snapshot(r);
    assert(fingerprints.length === 2 && fingerprints.every(image => image === initial), 'oficial inicial divergente');
    const g = fresh(a);
    let frames = 0;
    function walk(axis,cell) {
      const target = (cell+.5)*32, state = a.game, p = state.player;
      const key = axis === 'x' ? 'KeyD' : 'KeyS';
      const nearby = radius => state.enemies.some(e => !e.dead && Math.hypot(e.x-p.x,e.y-p.y) < radius);
      a.pressed.add(key);
      try {
        for (let i=0; p[axis] < target-1.4 && i<500; i++) {
          a.step(1/60);
          frames++;
          assert(!a.collides(p.x,p.y), 'Mateus dentro de um obstáculo');
          if (nearby(70)) a.attack();
          if ((state.gateOpen || p.x < 880) && nearby(250)) a.laser();
        }
      } finally { a.pressed.clear(); }
      assert(Math.abs(p[axis]-target) < 1.5, 'rota interrompida em ' + axis + cell);
    }
    function talk(speaker) {
      a.interact();
      assert(r.doc.querySelector('#speaker').textContent === speaker, 'diálogo esperado: ' + speaker);
      for (let i=0; i<4; i++) a.nextDialogue();
    }
    walk('x',18);
    talk('MAIA');
    assert(g.phase === 1 && saved(r).phase === 1, 'missão de Maia');
    walk('y',18);
    walk('x',33);
    assert(g.dead.length && g.player.laserAt >= 0 && a.solidTile(34,18), 'combate ou portão inicial');
    a.emp();
    for (let i=0; i<100 && g.time-g.player.laserAt<1.5; i++) a.step(1/60);
    assert(g.gateStun > g.time && !g.gateOpen, 'PEM da missão');
    a.laser();
    assert(g.phase === 2 && g.gateOpen && saved(r).gateOpen && g.ion.laserTo.x === 1200, 'interruptor');
    walk('x',42);
    walk('y',30);
    walk('x',45);
    talk('REGISTRO 19-A');
    const checkpoint = saved(r);
    assert(checkpoint.version === 1 && checkpoint.phase === 3 && checkpoint.archive, 'registro não salvo');
    a.start(false);
    const resumed = a.game;
    assert(resumed !== g && resumed.phase === 3 && resumed.archive && resumed.gateOpen &&
      resumed.player.x === g.player.x && resumed.player.y === g.player.y &&
      equal(resumed.dead,g.dead) && resumed.dead.every(id => resumed.enemies[id].dead), 'continuação do registro');
    walk('y',35);
    walk('x',59);
    talk('ÍON');
    const end = saved(r);
    assert(resumed.complete && end.version === 1 && end.phase === 4 && end.complete, 'missão incompleta');
    a.start(false);
    assert(a.game.complete && a.game.phase === 4 && a.game.archive && !a.solidTile(34,18), 'save final não restaurado');
    evidence.push('Oficial: ' + frames + ' quadros de caminhada, fases 0-1-2-3-4, inimigos derrotados ' +
      end.dead.join(',') + ', HP ' + end.player.hp + ', save v1 restaurado nas fases 3 e 4.');
  });



  // The atlas exists only in this isolated browser test.
  const compositionBase=await BlackoutMaps.load('tiled',{baseUrl});
  const graphics=['details','structures','foreground'];
  const matrix=()=>Array.from({length:44},()=>Array(64).fill(null));
  const testLayers=graphics.map((name,i)=>({name,order:i+1,width:64,height:44,visible:true,opacity:1,tileset:'lumen',tiles:matrix()}));
  const syntheticTerrain={...compositionBase.map.graphicLayers[0],tiles:Array.from({length:44},()=>Array(64).fill(3))};
  const syntheticMap={...compositionBase.map,graphicLayers:[syntheticTerrain,...testLayers]};
  const comp=await runtime('tiled',{load:async()=>({...compositionBase,map:syntheticMap})});
  const compCanvas=comp.doc.querySelector('canvas'),cctx=compCanvas.getContext('2d');
  const atlas=comp.doc.createElement('canvas');atlas.width=448;atlas.height=32;
  const ac=atlas.getContext('2d');
  for(let i=0;i<14;i++){ac.fillStyle=['#ff0000','#00ff00','#0000ff','#ffff00'][i%4];ac.fillRect(i*32,0,32,32);}
  comp.api.setTileImage(atlas);
  comp.api.start(true);for(let i=0;i<5;i++)comp.api.nextDialogue();
  const cgame=comp.api.game, player=cgame.player;
  const clearLayers=()=>{for(const l of testLayers){l.visible=true;l.opacity=1;for(const row of l.tiles)row.fill(null);}};
  const pixel=(x,y)=>Array.from(cctx.getImageData(x,y,1,1).data);
  const pixelNear=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<=1);
  const setCell=(layer,x,y,value)=>{layer.tiles[y][x]=value;};
  try {
    await test('Canvas: null e tile zero, ordem details e structures',()=>{
      clearLayers();comp.api.render();const empty=pixel(100,200);
      setCell(testLayers[0],3,9,0);comp.api.render();assert(pixelNear(pixel(100,200),[255,0,0,255]),'tile zero não desenhado');
      assert(!pixelNear(empty,[255,0,0,255]),'célula vazia desenhada');
      setCell(testLayers[1],3,9,1);comp.api.render();assert(pixelNear(pixel(100,200),[0,255,0,255]),'structures não cobre details');
    });
    await test('Canvas: personagem cobre base e foreground cobre personagem',()=>{
      clearLayers();player.x=336;player.y=400;setCell(testLayers[1],10,12,0);comp.api.render();
      const under=pixel(336,290);
      setCell(testLayers[2],10,12,2);comp.api.render();const over=pixel(336,290);
      assert(!pixelNear(under,[0,0,255,255]),'personagem não apareceu sobre structures');
      assert(pixelNear(over,[0,0,255,255]),'foreground não cobriu personagem');
    });
    await test('Canvas: camada oculta, opacidade zero, alfa parcial e restauração',()=>{
      clearLayers();comp.api.render();const original=pixel(100,200);
      const l=testLayers[0];setCell(l,3,9,0);l.visible=false;comp.api.render();assert(pixelNear(pixel(100,200),original),'oculta alterou imagem');
      l.visible=true;l.opacity=0;comp.api.render();assert(pixelNear(pixel(100,200),original),'opacidade zero alterou imagem');
      l.opacity=.5;comp.api.render();const mixed=pixel(100,200);
      assert(pixelNear(mixed,[Math.round((original[0]+255)/2),Math.round(original[1]/2),Math.round(original[2]/2),255]),'composição alfa incorreta '+mixed);
      assert(cctx.globalAlpha===1 && cctx.globalCompositeOperation==='source-over','estado Canvas vazou');
      setCell(testLayers[1],3,9,1);comp.api.render();assert(pixelNear(pixel(100,200),[0,255,0,255]),'alfa afetou camada posterior');
      comp.api.render();assert(pixelNear(pixel(100,200),[0,255,0,255]),'estado vazou para quadro posterior');
      cctx.save();
      const realDraw=cctx.drawImage;
      try {
        cctx.globalAlpha=.7;cctx.globalCompositeOperation='multiply';cctx.translate(2,3);
        const prior=cctx.getTransform();
        cctx.drawImage=()=>{throw Error('falha simulada');};
        let threw=false;try{comp.api.drawGraphicLayer(l,3,4,9,10);}catch{threw=true;}
        const after=cctx.getTransform();
        assert(threw && Math.abs(cctx.globalAlpha-.7)<.0001 && cctx.globalCompositeOperation==='multiply' &&
          ['a','b','c','d','e','f'].every(k=>prior[k]===after[k]),'estado não restaurado após erro');
      } finally {cctx.drawImage=realDraw;cctx.restore();}

    });
    await test('Canvas: foreground não cobre HUD e Collision não é desenhada',()=>{
      clearLayers();setCell(testLayers[2],3,4,2);comp.api.render();const hud=pixel(100,30);
      assert(hud[0]>0 && hud[2]<100,'foreground encobriu o HUD: '+hud);
      assert(!syntheticMap.graphicLayers.some(l=>l.name==='Collision'),'Collision presente na composição');
    });
    await test('Canvas: camadas e recorte acompanham câmera e bordas',()=>{
      clearLayers();
      const originalDraw=cctx.drawImage.bind(cctx);let calls=[];
      cctx.drawImage=function(...args){if(args[0]===atlas)calls.push(args.slice(1));return originalDraw(...args)};
      try{
        for(const [x,y] of [[336,400],[800,400],[336,700],[800.4,700.6],[0,0],[2048,1408],[2048,0],[0,1408]]){
          player.x=x;player.y=y;clearLayers();
          const expectedX=Math.round(Math.max(0,Math.min(x-480,1088)));
          const expectedY=Math.round(Math.max(0,Math.min(y-288,832)));
          const cx=Math.floor((expectedX+200)/32),cy=Math.floor((expectedY+200)/32);
          for(const [i,l] of testLayers.entries())setCell(l,cx,cy,i);
          calls=[];comp.api.render();
          const vx=Math.round(cgame.camx),vy=Math.round(cgame.camy);
          assert(calls.length>0,'nenhum tile');
          assert(calls.every(a=>a[4]+32>vx&&a[4]<vx+960&&a[5]+32>vy&&a[5]<vy+576),'tile fora do recorte');
          const stack=calls.filter(a=>a[4]===cx*32&&a[5]===cy*32).map(a=>a[0]);
          assert(equal(stack,[96,0,32,64]),'camadas desalinhadas com a câmera: '+stack);
        }
      }finally{cctx.drawImage=originalDraw;player.x=336;player.y=400;}
    });
    await test('Canvas: camadas visuais preservam movimento e máscara física',()=>{
      clearLayers();player.x=341;player.y=400;
      const before=comp.api.solidTile(11,12), mask=JSON.stringify(syntheticMap.collision);
      for(const [i,layer] of testLayers.entries()){
        setCell(layer,11,12,i);layer.visible=i!==1;layer.opacity=i===2?.4:1;
        comp.api.render();
        assert(comp.api.solidTile(11,12)===before,'classificação alterada');
      }
      comp.api.pressed.add('KeyD');const x=player.x;comp.api.step(.033);comp.api.pressed.delete('KeyD');
      assert(player.x>x && JSON.stringify(syntheticMap.collision)===mask,'camadas alteraram movimento ou máscara');
    });
    await test('Mapas de interface: leituras do terreno e marcador independem das outras camadas',()=>{
      clearLayers();player.x=336;player.y=400;cgame.gateOpen=false;cgame.mapOpen=false;
      const originalRows=syntheticTerrain.tiles.slice();let terrainReads=0;
      for(let y=0;y<44;y++)syntheticTerrain.tiles[y]=new Proxy(originalRows[y],{get(target,key,receiver){
        if(typeof key==='string' && /^[0-9]+$/.test(key))terrainReads++;
        return Reflect.get(target,key,receiver);
      }});
      const mini=()=>{
        cgame.mapOpen=false;terrainReads=0;comp.api.render();const count=terrainReads,out=[];
        for(let y=0;y<44;y+=2)for(let x=0;x<64;x+=2){
          const px=Math.round(804+x*2.18)+2,py=Math.round(95+y*2.18*.84)+2;
          out.push(...pixel(px,py));
        }
        return {out,count};
      };
      const expanded=()=>{
        cgame.mapOpen=true;terrainReads=0;comp.api.render();
        const marker=pixel(Math.round(255+player.x/32*7),Math.round(170+player.y/32*7));
        const data=cctx.getImageData(255,170,448,308).data,grid=[];
        for(let y=0;y<44;y++)for(let x=0;x<64;x++){
          const i=((y*7+3)*448+x*7+3)*4;grid.push(data[i],data[i+1],data[i+2],data[i+3]);
        }
        return {count:terrainReads,marker,grid};
      };
      try{
        const baseMini=mini(),baseExpanded=expanded();
        assert(baseMini.count===570+704 && baseExpanded.count===570+704+2816,'contagem de terreno incorreta');
        assert(pixelNear(baseExpanded.marker,[255,225,131,255]),'marcador ampliado ausente');
        for(const layer of testLayers)for(const row of layer.tiles)row.fill(2);
        assert(equal(mini(),baseMini),'camada opcional alterou células do minimapa');
        assert(equal(expanded(),baseExpanded),'camada opcional alterou marcador ou leitura do mapa');
        cgame.gateOpen=true;
        assert(equal(mini(),baseMini),'portão alterou células do minimapa');
        assert(equal(expanded(),baseExpanded),'portão alterou marcador ou leitura do mapa');
        evidence.push('MAPAS_004D 704 leituras minimapa, 2816 ampliado, grade e marcador preservados');
      }finally{
        cgame.mapOpen=false;cgame.gateOpen=false;
        for(let y=0;y<44;y++)syntheticTerrain.tiles[y]=originalRows[y];
      }
    });
    await test('Canvas: métricas de uma e quatro camadas, vazias e ocultas',()=>{
      clearLayers();player.x=800.4;player.y=700.6;
      let cellReads=0;
      for(const l of [syntheticTerrain,...testLayers]){
        l.tiles=l.tiles.map(row=>new Proxy(row,{get(target,key,receiver){
          if(typeof key==='string' && /^[0-9]+$/.test(key))cellReads++;
          return Reflect.get(target,key,receiver);
        }}));
      }
      const originalDraw=cctx.drawImage.bind(cctx);let calls=0;
      cctx.drawImage=function(...args){if(args[0]===atlas)calls++;return originalDraw(...args)};
      const measure=()=>{calls=0;cellReads=0;const t=performance.now();for(let i=0;i<30;i++)comp.api.render();return {calls:calls/30,cells:cellReads/30,ms:(performance.now()-t)/30};};
      try {
        for(const l of testLayers)l.visible=false;
        const one=measure();
        for(const l of testLayers){l.visible=true;for(const row of l.tiles)row.fill(0);}
        const four=measure();
        for(const l of testLayers)l.visible=false;
        const hidden=measure();
        for(const l of testLayers){l.visible=true;for(const row of l.tiles)row.fill(null);}
        const empty=measure();
        assert(one.cells>0 && four.calls===one.calls*4 && hidden.calls===one.calls && empty.calls===one.calls && four.cells===(one.cells-704)*4+704 && hidden.cells===one.cells && empty.cells===four.cells,'chamadas inesperadas '+JSON.stringify({one,four,hidden,empty}));
        evidence.push('METRICAS_004C '+JSON.stringify({one,four,hidden,empty,viewport:[960,576],frames:30}));
      } finally {cctx.drawImage=originalDraw;}
    });
  } finally {comp.dispose();}


  await test('DEF-004: mapa ampliado desenha grade, cores e preserva interface', async()=>{
    const baseline=await (await get('tests/fixtures/game-004c-baseline.js')).text();
    const old=await runtime('tiled',{sourceCode:baseline}), current=await runtime('tiled');
    function inspect(r){
      const a=r.api;a.start(true);for(let i=0;i<5;i++)a.nextDialogue();
      const g=a.game,m=a.map, canvas=r.doc.querySelector('canvas'),ctx=canvas.getContext('2d');
      for(const [x,id] of [0,2,3,4,6].entries())m.tiles[0][x]=id;
      const press=(type)=>r.doc.defaultView.dispatchEvent(new r.doc.defaultView.KeyboardEvent(type,{code:'KeyM'}));
      press('keydown');
      const opened=g.mapOpen;
      const fill=ctx.fillRect, text=ctx.fillText, cells=[], labels=[];
      ctx.fillRect=function(x,y,w,h){if(w===7&&h===7&&x>=255&&x<703&&y>=170&&y<478&&(x-255)%7===0&&(y-170)%7===0)cells.push([x,y,w,h,ctx.fillStyle]);return fill.call(ctx,x,y,w,h);};
      ctx.fillText=function(value,...args){labels.push(value);return text.call(ctx,value,...args);};
      try{
        a.render();
        const count=cells.length, samples=[0,1,2,3,4].map(x=>Array.from(ctx.getImageData(258+x*7,173,1,1).data));
        const marker=Array.from(ctx.getImageData(Math.round(255+g.player.x/32*7),Math.round(170+g.player.y/32*7),1,1).data);
        const coords=cells.slice(0,5).map(c=>c.slice(0,4));
        const savedLabels=labels.slice();
        press('keyup');press('keydown');press('keyup');const closedState=!g.mapOpen;
        cells.length=0;a.render();
        return {count,samples,marker,coords,labels:savedLabels,opened,closedState,closed:cells.length,phase:g.phase};
      }finally{ctx.fillRect=fill;ctx.fillText=text;}
    }
    try{
      const before=inspect(old),after=inspect(current);
      assert(before.count===0,'defeito não reproduzido');
      assert(after.count===2816,'grade esperada de 2816 células: '+after.count);
      assert(equal(after.coords,[[255,170,7,7],[262,170,7,7],[269,170,7,7],[276,170,7,7],[283,170,7,7]]),'coordenadas da grade');
      assert(equal(after.samples,[[47,58,84,255],[75,80,101,255],[18,99,124,255],[157,65,131,255],[49,99,77,255]]),'cores '+JSON.stringify(after.samples));
      assert(equal(after.marker,[255,225,131,255]),'marcador');
      assert(after.labels.includes('MAPA DE LÚMEN')&&after.labels.includes('M PARA FECHAR')&&after.labels.some(x=>x.includes('FALE COM MAIA')),'títulos ou objetivo ausentes');
      assert(after.opened&&after.closedState&&after.closed===0&&after.phase===0,'abertura, fechamento ou progresso alterado');
      evidence.push('DEF-004 grade anterior='+before.count+' corrigida='+after.count+' cores, marcador e fechamento verificados');
    }finally{old.dispose();current.dispose();}
  });

  await test('Referência visual controlada', async () => {
    const baseline = canon(await (await get('tests/fixtures/game-004c-baseline.js')).text());
    const correctedBaseline = canon(await (await get('tests/fixtures/game-005c-baseline.js')).text());
    const oldRuntime = await runtime('tiled', {sourceCode:baseline});
    const newRuntime = await runtime('tiled');
    const correctedRuntime = await runtime('tiled', {sourceCode:correctedBaseline});
    try {
      const outputs=[], expandedFrames=[];
      for (const r of [oldRuntime,newRuntime,correctedRuntime]) {
        const a=r.api;
        a.start(true);for(let i=0;i<5;i++)a.nextDialogue();
        const g=a.game,p=g.player,canvas=r.doc.querySelector('canvas');
        const cases=[
          ['inicial',()=>{}],
          ['movimento',()=>{p.x=430.5;p.y=410.25;p.walkTimer=1.25;g.time=1.25;}],
          ['combate',()=>{p.attackAt=g.time;p.dir='right';g.ion.laserUntil=g.time+.15;g.ion.laserFrom={x:400,y:400};g.ion.laserTo={x:470,y:420};}],
          ['portao_fechado',()=>{p.x=1072;p.y=592;g.gateOpen=false;g.gateStun=0;g.ion.laserUntil=0;}],
          ['pem_ativo',()=>{g.gateStun=g.time+5;}],
          ['portao_aberto',()=>{g.gateOpen=true;g.gateStun=0;}],
          ['hud',()=>{p.hp=3;g.phase=2;}],
          ['mapa_ampliado',()=>{g.mapOpen=true;}]
        ];
        const hashes=[];
        for(const [name,setup] of cases){
          setup();a.render();
          if(name==='inicial'&&r===newRuntime)window.evidenceOfficial=canvas.toDataURL('image/png');
          const pixels=canvas.getContext('2d').getImageData(0,0,960,576).data;
          if(name==='mapa_ampliado')expandedFrames.push(pixels.slice());
          const digest=await crypto.subtle.digest('SHA-256',pixels);
          hashes.push(name+'='+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join(''));
        }
        outputs.push(hashes);
      }
      assert(equal(outputs[0].slice(0,7),outputs[1].slice(0,7)),'quadros fora do mapa divergentes: '+JSON.stringify(outputs));
      assert(equal(outputs[1],outputs[2]),'quadros divergentes do commit 300f9b2: '+JSON.stringify(outputs));
      evidence.push('QUADROS_005C oito quadros idênticos à referência 300f9b2 com textos canônicos adaptados em memória');
      let inside=0,outside=0;
      for(let i=0;i<expandedFrames[0].length;i+=4){
        const differs=[0,1,2,3].some(k=>expandedFrames[0][i+k]!==expandedFrames[1][i+k]);
        if(!differs)continue;
        const n=i/4,x=n%960,y=Math.floor(n/960);
        if(x>=255&&x<703&&y>=170&&y<478)inside++;else outside++;
      }
      assert(inside>0&&outside===0,'diferenças fora da grade: '+inside+'/'+outside);
      evidence.push('DEF-004 pixels alterados dentro='+inside+' fora='+outside);
      evidence.push('QUADROS_004C '+outputs[1].join(' '));
    } finally {oldRuntime.dispose();newRuntime.dispose();correctedRuntime.dispose();}
  });


  // 005-D: real adapter, validated image manager and production Canvas renderer.
  const mixedRaw=await (await get('assets/world/lumen.tmj')).json();
  const logicalTs=await (await get('assets/world/collision.tsj')).json();
  const A='tilesets/experimental_a.tsj', B='tilesets/experimental_b.tsj';
  const mixedAtlas=(name,columns)=>({type:'tileset',name,tilewidth:32,tileheight:32,tilecount:name==='experimental_b'?15:16,columns,image:name+'.png',imagewidth:columns*32,imageheight:Math.ceil(16/columns)*32,margin:0,spacing:0});
  const mixedLayer=(name,id)=>({id,name,type:'tilelayer',width:64,height:44,opacity:1,visible:true,data:Array(2816).fill(0)});
  mixedRaw.tilesets.push({firstgid:17,source:A},{firstgid:40,source:B});
  mixedRaw.layers.splice(1,0,mixedLayer('details',10),mixedLayer('structures',11),mixedLayer('foreground',12));
  const mixed=BlackoutMaps.convertExperimental(mixedRaw,{'lumen.tsj':ts,'collision.tsj':logicalTs,[A]:mixedAtlas('experimental_a',16),[B]:mixedAtlas('experimental_b',4)},legacy.map,baseUrl);
  const mixedLayers=mixed.graphicLayers.map(l=>({...l,tiles:l.tiles.map(row=>row.slice())}));
  const mixedMap={...legacy.map,collision:mixed.collision,graphicLayers:mixedLayers};delete mixedMap.tiles;
  const mixedWorld={...mixed,map:mixedMap};
  const mr=await runtime('tiled',{load:async()=>mixedWorld}), ma=mr.api, mc=mr.doc.querySelector('canvas'), mxctx=mc.getContext('2d');
  const [mt,md,ms,mf]=mixedLayers;
  const mid=(id,local)=>mixed.tileCatalog.findIndex(t=>t.tilesetId===id&&t.localId===local);
  const rgbaAt=(x,y)=>Array.from(mxctx.getImageData(x,y,1,1).data);
  const drawCell=(layer,x,y)=>ma.drawGraphicLayer(layer,x,x+1,y,y+1);
  const sample=(x,y)=>rgbaAt(x*32+16,y*32+16);
  try {
    ma.start(true);for(let i=0;i<5;i++)ma.nextDialogue();
    await test('005D: atlas mistos na mesma camada, linhas, colunas e zero',()=>{
      const ids=[mid('experimental_a',0),mid('experimental_b',0),mid('experimental_b',3),mid('experimental_b',4),mid('experimental_b',14),mid('lumen',0)];
      assert(ids[0]===0,'índice central zero não exercitado');
      ids.forEach((v,i)=>{mt.tiles[8][i+2]=v});
      mxctx.fillStyle='#000';mxctx.fillRect(0,0,960,576);ma.drawGraphicLayer(mt,2,8,8,9);
      const expected=[[200,30,100,255],[50,30,100,255],[50,60,115,255],[50,70,120,255],[50,170,170,255]];
      for(let i=0;i<expected.length;i++)assert(equal(sample(i+2,8),expected[i]),'pixel atlas '+i+' '+sample(i+2,8));
      assert(!equal(sample(7,8),expected[0]),'atlas histórico não selecionado');
      evidence.push('PIXELS_005D '+JSON.stringify(expected));
    });
    await test('005D: details, structures, foreground, null, opacidade e estado Canvas',()=>{
      const x=8,y=8;mt.tiles[y][x]=mid('experimental_a',0);md.tiles[y][x]=null;ms.tiles[y][x]=null;mf.tiles[y][x]=null;
      mxctx.fillStyle='#000';mxctx.fillRect(0,0,960,576);drawCell(mt,x,y);drawCell(md,x,y);
      assert(equal(sample(x,y),[200,30,100,255]),'null desenhado');
      md.tiles[y][x]=mid('experimental_b',0);drawCell(md,x,y);assert(equal(sample(x,y),[50,30,100,255]),'details');
      ms.tiles[y][x]=mid('experimental_b',4);drawCell(ms,x,y);assert(equal(sample(x,y),[50,70,120,255]),'structures');
      mf.tiles[y][x]=mid('experimental_a',0);mf.opacity=.5;drawCell(mf,x,y);
      assert(sample(x,y).every((v,i)=>Math.abs(v-[125,50,110,255][i])<=1),'alpha foreground '+sample(x,y));
      assert(mxctx.globalAlpha===1,'estado Canvas vazou');
      mf.visible=false;drawCell(ms,x,y);drawCell(mf,x,y);assert(equal(sample(x,y),[50,70,120,255]),'camada oculta');
      mf.visible=true;mf.opacity=1;
    });
    await test('005D: minimapa e mapa ampliado classificam atlas pela identidade',()=>{
      for(const [x,id] of [[4,mid('lumen',2)],[6,mid('experimental_a',2)],[8,mid('experimental_b',2)]])mt.tiles[10][x]=id;
      ma.game.mapOpen=false;ma.render();
      const mini=x=>rgbaAt(Math.round(804+x*2.18)+2,Math.round(95+10*2.18*.84)+2);
      assert(equal(mini(4),[81,81,114,255])&&equal(mini(6),[37,45,71,255])&&equal(mini(8),[37,45,71,255]),'cores minimapa '+JSON.stringify([mini(4),mini(6),mini(8)]));
      ma.game.mapOpen=true;ma.render();const large=x=>rgbaAt(255+x*7+3,170+10*7+3);
      assert(equal(large(4),[75,80,101,255])&&equal(large(6),[47,58,84,255])&&equal(large(8),[47,58,84,255]),'cores ampliado');
      ma.game.mapOpen=false;
    });
    await test('005D: portão aberto só substitui identidade histórica',()=>{
      const x=34,y=18;mxctx.save();mxctx.translate(-1024,-320);try{
      const gatePixel=()=>rgbaAt(x*32+16-1024,y*32+16-320);
      mt.tiles[y][x]=mid('experimental_b',4);ma.game.gateOpen=false;drawCell(mt,x,y);const before=gatePixel();
      ma.game.gateOpen=true;drawCell(mt,x,y);assert(equal(gatePixel(),before),'substituiu atlas experimental');
      mt.tiles[y][x]=mid('lumen',4);drawCell(mt,x,y);const open=gatePixel();mt.tiles[y][x]=mid('lumen',0);drawCell(mt,x,y);
      assert(equal(open,gatePixel()),'não substituiu tile histórico');ma.game.gateOpen=false;}finally{mxctx.restore()}
    });
    await test('005D: máscara física independente dos atlas e da apresentação',()=>{
      const physics=BlackoutCollision.create(mixedMap),before=JSON.stringify(mixedMap.collision),solid=physics.isSolid(4,10);
      mt.tiles[10][4]=mid('experimental_b',14);md.opacity=.25;md.visible=false;ma.render();
      assert(physics.isSolid(4,10)===solid&&JSON.stringify(mixedMap.collision)===before,'física alterada');
      md.opacity=1;md.visible=true;
    });
    await test('005D: preparação rejeita referências, matrizes e registros inválidos',async()=>{
      const images=await BlackoutTilesetImages.create({baseUrl}).load(mixed.tilesets);
      const reject=(world,registry,part)=>{let e;try{ma.prepareGraphics(world,registry)}catch(err){e=err}assert(e&&(!part||e.message.includes(part)),'aceitou '+part)};
      reject({...mixedWorld,tileCatalog:[{tilesetId:'experimental_b',localId:15}]},images,'Referência gráfica');
      reject({...mixedWorld,tileCatalog:[{tilesetId:'ausente',localId:0}]},images,'Referência gráfica');
      reject({...mixedWorld,tilesets:[{...mixed.tilesets[0]}]},images,'não autenticado');
      reject(mixedWorld,{get(){throw Error('imagem não registrada')}},'imagem não registrada');
      const layers=mixedLayers.map(l=>({...l,tiles:l.tiles.map(r=>r.slice())}));layers[0].tiles[0][0]=9999;
      reject({...mixedWorld,map:{...mixedMap,graphicLayers:layers}},images,'Referência central');
      layers[0].tiles.pop();reject({...mixedWorld,map:{...mixedMap,graphicLayers:layers}},images,'Matriz gráfica');
    });
    await test('005D: câmera e recorte misto não desenham fora da área',()=>{
      let calls=[];const original=mxctx.drawImage;
      mxctx.drawImage=function(...args){calls.push(args);return original.apply(this,args)};
      try {ma.drawGraphicLayer(mt,2,8,8,9);assert(calls.length===6&&calls.every(a=>a[5]>=64&&a[5]<256&&a[6]===256),'recorte incorreto');}
      finally{mxctx.drawImage=original}
    });

    await test('005D: medição comparativa controlada de composição',async()=>{
      const w=await BlackoutMaps.load('tiled',{baseUrl}),oldSource=await (await get('tests/fixtures/game-005c-baseline.js')).text();
      const layers=['terrain','details','structures','foreground'].map((name,i)=>({name,width:64,height:44,visible:i===0,opacity:1,tiles:Array.from({length:44},()=>Array(64).fill(0))}));
      const perfWorld={...w,map:{...w.map,graphicLayers:layers}};
      const old=await runtime('tiled',{load:async()=>perfWorld,sourceCode:oldSource}),cur=await runtime('tiled',{load:async()=>perfWorld});
      try {
        old.api.start(true);cur.api.start(true);
        const measure=(r,selected)=>{
          const ctx=r.doc.querySelector('canvas').getContext('2d'),fn=ctx.drawImage;let calls=0;
          ctx.drawImage=function(...args){calls++;return fn.apply(this,args)};
          const one=()=>{for(const l of selected)r.api.drawGraphicLayer(l,0,30,0,19)};
          try{for(let i=0;i<10;i++)one();calls=0;const t=performance.now();for(let i=0;i<50;i++)one();
            return {msPerFrame:(performance.now()-t)/50,draws:calls/50};}
          finally{ctx.drawImage=fn}
        };
        const out={};
        for(const mode of ['one','four','hidden','empty']){
          for(let i=1;i<4;i++){layers[i].visible=mode==='four'||mode==='empty';for(const row of layers[i].tiles)row.fill(mode==='empty'?null:0)}
          out[mode]={old:measure(old,layers),current:measure(cur,layers),cells:mode==='four'||mode==='empty'?2280:570};
        }
        const mixedPerf={...mt,visible:true,opacity:1,tiles:Array.from({length:44},(_,y)=>Array.from({length:64},(_,x)=>[mid('lumen',0),mid('experimental_a',0),mid('experimental_b',4)][(x+y)%3]))};
        out.mixed={current:measure(mr,[mixedPerf]),cells:570,images:3};
        assert(out.one.old.draws===570&&out.one.current.draws===570&&out.four.current.draws===2280&&out.hidden.current.draws===570&&out.empty.current.draws===570&&out.mixed.current.draws===570,'chamadas divergentes');
        evidence.push('METRICAS_005D '+JSON.stringify({warmup:10,frames:50,viewport:[960,576],results:out}));
      } finally {old.dispose();cur.dispose()}
    });

    mt.tiles[8][2]=mid('experimental_a',0);mt.tiles[8][3]=mid('experimental_b',0);
    mt.tiles[8][4]=mid('experimental_b',4);mt.tiles[8][5]=mid('experimental_b',14);
    md.tiles[8][8]=mid('experimental_b',0);ms.tiles[8][8]=null;mf.tiles[8][8]=mid('experimental_a',0);mf.opacity=.5;
    ma.game.player.x=336;ma.game.player.y=400;ma.game.gateOpen=false;ma.render();
    window.evidenceMixed=mc.toDataURL('image/png');
  } finally {mr.dispose();}
  for(const [name,src] of [['official',window.evidenceOfficial],['mixed',window.evidenceMixed]]){
    if(src){const img=document.createElement('img');img.id='evidence-'+name;img.hidden=true;img.src=src;document.body.append(img)}
  }

  window.testResults = { passed: results.filter(r=>r.pass).length, failed: results.filter(r=>!r.pass).length, results };
  document.querySelector('#results').textContent += '\n' + evidence.join('\n');
  document.querySelector('#results').textContent += `\n\n${window.testResults.passed} passaram; ${window.testResults.failed} falharam.`;
})().catch(error => { document.querySelector('#results').textContent += '\nFATAL: '+error.stack; window.testResults={fatal:error.message}; });
