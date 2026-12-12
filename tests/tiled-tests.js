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
  async function runtime(mode, { load = source => BlackoutMaps.load(source, { baseUrl }), physics = BlackoutCollision } = {}) {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:absolute;left:-10000px;width:960px;height:576px';
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open(); doc.write(html.replace('<head>', `<head><base href="${baseUrl}">`).replace(/<script[\s\S]*?<\/script>/g, '')); doc.close();
    const memory = new Map(), errors = [];
    frame.contentWindow.console.error = (...args) => errors.push(args.map(String).join(' '));
    const storage = { getItem: k => memory.get(k) ?? null, setItem: (k,v) => memory.set(k,String(v)) };
    const hook = 'return {boot,start,step,render,drawWorld,interact,nextDialogue,emp,laser,attack,dodge,save,restore,solidTile,isLineBlocked,collides,moveObj,pressed,get game(){return game},get map(){return map},get assets(){return assets}};';
    assert(source.includes('\nboot();'), 'ponto de instrumentação mudou');
    const instrumented = source.replace('\nboot();', '\n'+hook).trim().replace(/;$/, '');
    const api = frame.contentWindow.Function('localStorage', 'requestAnimationFrame', 'BlackoutMaps', 'BlackoutCollision', 'location',
      `return (${instrumented});`)(storage, () => 0, { load }, physics, { search: `?map=${mode}` });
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

  window.testResults = { passed: results.filter(r=>r.pass).length, failed: results.filter(r=>!r.pass).length, results };
  document.querySelector('#results').textContent += '\n' + evidence.join('\n');
  document.querySelector('#results').textContent += `\n\n${window.testResults.passed} passaram; ${window.testResults.failed} falharam.`;
})().catch(error => { document.querySelector('#results').textContent += '\nFATAL: '+error.stack; window.testResults={fatal:error.message}; });
