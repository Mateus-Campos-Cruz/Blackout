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
  const raw = await (await get('assets/world/lumen.tmj')).json();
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
    return BlackoutMaps.load('tiled', { baseUrl, fetcher: async url => ({ ok: true,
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
  async function runtime(mode) {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:absolute;left:-10000px;width:960px;height:576px';
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open(); doc.write(html.replace('<head>', `<head><base href="${baseUrl}">`).replace(/<script[\s\S]*?<\/script>/g, '')); doc.close();
    const memory = new Map(), errors = [];
    frame.contentWindow.console.error = (...args) => errors.push(args.map(String).join(' '));
    const storage = { getItem: k => memory.get(k) ?? null, setItem: (k,v) => memory.set(k,String(v)) };
    const hook = 'return {boot,start,step,render,drawWorld,interact,nextDialogue,emp,laser,attack,dodge,save,restore,solidTile,collides,moveObj,pressed,get game(){return game},get map(){return map},get assets(){return assets}};';
    assert(source.includes('\nboot();'), 'ponto de instrumentação mudou');
    const instrumented = source.replace('\nboot();', '\n'+hook).trim().replace(/;$/, '');
    const api = frame.contentWindow.Function('localStorage', 'requestAnimationFrame', 'BlackoutMaps', 'location',
      `return (${instrumented});`)(storage, () => 0, { load: () => BlackoutMaps.load(mode, { baseUrl }) }, { search: `?map=${mode}` });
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
  window.testResults = { passed: results.filter(r=>r.pass).length, failed: results.filter(r=>!r.pass).length, results };
  document.querySelector('#results').textContent += `\n\n${window.testResults.passed} passaram; ${window.testResults.failed} falharam.`;
})().catch(error => { document.querySelector('#results').textContent += '\nFATAL: '+error.stack; window.testResults={fatal:error.message}; });
