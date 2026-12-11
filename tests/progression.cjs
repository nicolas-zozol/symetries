// Progression of the families: Idol Stage quotas per scene, new-family banner, Atelier locks, Cahier untouched,
// unavailable storage, en/es texts. Captures in tests/out/progression-*.png.
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const assert = require('node:assert');
const { fastSplash, splashGone } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const PAGE_EN = 'file://' + path.resolve(__dirname, '../dist/en/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
const GATED = ['fruits', 'peluche', 'monstres'];

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p); await p.goto(PAGE); await splashGone(p);
  const skin = async (s) => { await p.evaluate((s) => document.querySelector(`.skin-switch [data-skin=${s}]`)?.click(), s); await p.waitForTimeout(300); };
  const scenes = (n) => p.evaluate((n) => { const a = window.__app; return Array.from({ length: n }, () => [0, 1, 2].map((t) => a.progression.idolScene(a.pool(), a.skin, t).map((f) => ({ id: f.id, fam: f.fam, lvl: f.lvl })))); }, n);

  const fruitFirst = () => p.evaluate(() => {
    const a = window.__app; if (a.progression.idolScene.fruitFirst) return;
    const real = a.progression.idolScene.bind(a.progression);
    const wrapped = (...args) => { const sc = real(...args); const fr = sc.find((f) => f.fam === 'fruits'); return fr ? [fr, ...sc.filter((f) => f !== fr)] : sc; };
    wrapped.fruitFirst = true; a.progression.idolScene = wrapped;
  });
  // R-PROGRESSION-02, 03: kawaii
  for (const run of await scenes(30)) {
    assert.strictEqual(run[0].length, 6); assert.ok(run[0].every((f) => !GATED.includes(f.fam)), 'scene 1 holds no gated family');
    const s2 = run[1]; assert.strictEqual(s2.length, 6);
    assert.deepStrictEqual(s2.filter((f) => f.fam === 'fruits').map((f) => f.id).sort(), ['f-cerises', 'f-fraise']);
    assert.ok(s2.every((f) => f.fam !== 'peluche' && f.fam !== 'monstres'));
    const s3 = run[2]; assert.strictEqual(s3.length, 6);
    assert.deepStrictEqual(s3.filter((f) => f.fam === 'fruits').map((f) => f.id).sort(), ['f-cerises', 'f-fraise']);
    const pl = s3.filter((f) => f.fam === 'peluche'); assert.strictEqual(pl.length, 3); assert.ok(pl.some((f) => f.lvl === 3), 'a plush trap');
    assert.strictEqual(new Set(s3.map((f) => f.id)).size, 6, 'no duplicate');
  }
  // R-PROGRESSION-04: rock
  await skin('rock');
  for (const run of await scenes(30)) {
    assert.ok(run[0].every((f) => !GATED.includes(f.fam)));
    const s2 = run[1]; assert.deepStrictEqual(s2.filter((f) => f.fam === 'monstres').map((f) => f.id).sort(), ['m-bat', 'm-citrouille']); assert.strictEqual(s2.length, 6);
    const s3 = run[2]; assert.strictEqual(s3.length, 6); assert.ok(s3.every((f) => f.fam === 'monstres'));
    assert.strictEqual(s3[4].id, 'm-valet'); assert.strictEqual(s3[5].id, 'm-cerveau'); assert.strictEqual(new Set(s3.map((f) => f.id)).size, 6);
  }
  // R-PROGRESSION-05: a quota the data cannot fill throws
  const thrown = await p.evaluate(() => { const a = window.__app; try { a.progression.idolScene(a.pool().filter((f) => f.id !== 'm-bat'), 'rock', 1); return null; } catch (e) { return e.message; } });
  assert.strictEqual(thrown, 'progression: m-bat missing');

  // R-PROGRESSION-41, 42, 43: Atelier locks
  const goAtelier = async () => { await p.evaluate(() => window.__app.goHome()); await p.click('[data-go=atelier]'); await p.waitForSelector('#famChips .chip'); };
  await p.evaluate(() => { localStorage.clear(); window.__app.store.set('atelierFam', 'monstres'); });
  await goAtelier();
  let g = await p.evaluate(() => ({ locked: [...document.querySelectorAll('#famChips .chip.locked')].map((c) => ({ f: c.dataset.f, disabled: c.disabled, text: c.textContent.trim(), svg: !!c.querySelector('svg') })), on: document.querySelector('#famChips .chip.on')?.dataset.f, tiles: [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id) }));
  assert.deepStrictEqual(g.locked.map((c) => c.f), ['monstres']); assert.ok(g.locked[0].disabled && g.locked[0].svg); assert.match(g.locked[0].text, /12 étoiles/);
  assert.strictEqual(g.on, 'tout', 'remembered locked filter falls back'); assert.ok(!g.tiles.some((id) => /^m-/.test(id)), 'no monster in Toutes');
  await shot(p, 'progression-atelier-rock');
  const polys = await p.evaluate(() => window.__app.pool().filter((f) => f.fam === 'poly').slice(0, 4).map((f) => f.id));
  await p.evaluate((ids) => window.__app.store.set('atelierStars', { [ids[0]]: 3, [ids[1]]: 3, [ids[2]]: 3, [ids[3]]: 2 }), polys);
  await goAtelier();
  assert.match(await p.textContent('#famChips .chip.locked'), /1 étoile/); assert.ok(!/étoiles/.test(await p.textContent('#famChips .chip.locked')));
  await p.evaluate((ids) => window.__app.store.set('atelierStars', { [ids[0]]: 3, [ids[1]]: 3, [ids[2]]: 3, [ids[3]]: 3 }), polys);
  await goAtelier();
  assert.strictEqual(await p.locator('#famChips .chip.locked').count(), 0, 'open at the threshold');
  await p.click('#famChips .chip[data-f=monstres]'); await p.waitForSelector('.fig-tile[data-id=m-bat]');
  await p.evaluate(() => window.__app.store.set('atelierStars', {}));
  await p.evaluate(() => window.__app.goHome());
  await skin('kawaii');
  await p.evaluate((ids) => window.__app.store.set('atelierStars', { [ids[0]]: 3, [ids[1]]: 1 }), polys);
  await p.evaluate(() => window.__app.store.set('atelierFam', 'fruits'));
  await goAtelier();
  g = await p.evaluate(() => ({ locked: [...document.querySelectorAll('#famChips .chip.locked')].map((c) => c.dataset.f), on: document.querySelector('#famChips .chip.on')?.dataset.f, tiles: [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id) }));
  assert.deepStrictEqual(g.locked, ['fruits', 'peluche']); assert.strictEqual(g.on, 'tout'); assert.ok(!g.tiles.some((id) => /^(f|p)-/.test(id)));
  await p.evaluate((ids) => window.__app.store.set('atelierStars', { [ids[0]]: 3, [ids[1]]: 3 }), polys);
  await p.evaluate(() => window.__app.store.set('atelierFam', 'fruits'));
  await goAtelier();
  assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('#famChips .chip.locked')].map((c) => c.dataset.f)), ['peluche']);
  assert.strictEqual(await p.evaluate(() => document.querySelector('#famChips .chip.on')?.dataset.f), 'fruits', 'fruits open at exactly 6');
  await shot(p, 'progression-atelier-kawaii');

  // R-PROGRESSION-61: Cahier keeps its figures
  const cahier = await p.evaluate(() => [...new Set(window.__app.cahierPool().map((f) => f.fam))].sort());
  assert.ok(cahier.every((f) => !GATED.includes(f)));

  // R-PROGRESSION-21..24: banner
  await p.evaluate(() => { localStorage.removeItem('symstars:familySeen'); });
  await p.evaluate(() => window.__app.goHome());
  await p.evaluate(() => { localStorage.setItem('symstars:idolUnlocked:kawaii', '3'); });
  await p.reload(); await splashGone(p);
  await p.click('[data-go=idol]'); await p.waitForTimeout(300);
  await fruitFirst();
  await p.click('.track[data-t="2"]');
  await p.waitForSelector('.family-banner');
  const t0 = Date.now();
  await p.waitForTimeout(450); await shot(p, 'progression-banner-kawaii');
  const title = await p.textContent('.family-banner b');
  assert.strictEqual(title, 'Les fruits arrivent sur scène !'); assert.match(await p.textContent('.family-banner small'), /Nouvelle famille/);
  assert.ok(await p.evaluate(() => !!document.querySelector('.family-banner svg')), 'vignette');
  assert.strictEqual(await p.evaluate(() => window.__app.stage.input), 'draw', 'game stays playable under the card');
  await p.waitForSelector('.family-banner', { state: 'detached', timeout: 4000 });
  const dt = Date.now() - t0; assert.ok(dt > 1800 && dt < 3200, `card lasts about 2500 ms, got ${dt}`);
  const mem = await p.evaluate(() => JSON.parse(localStorage.getItem('symstars:familySeen')));
  assert.deepStrictEqual(mem, { fruits: true });
  await p.evaluate(() => { window.__app.familyBanner({ thumb: '<svg/>', title: 'A' }); window.__app.familyBanner({ thumb: '<svg/>', title: 'B' }); });
  assert.strictEqual(await p.locator('.family-banner').count(), 1, 'second card queued');
  assert.strictEqual(await p.textContent('.family-banner b'), 'A');
  await p.waitForFunction(() => document.querySelector('.family-banner b')?.textContent === 'B', null, { timeout: 4000 });
  // leaving the scene removes the card
  await p.evaluate(() => window.__app.goHome());
  assert.strictEqual(await p.locator('.family-banner').count(), 0, 'no card on home');
  // seen: never again, in the same session, after a theme change, after a relaunch
  const replayNoBanner = async (label) => {
    await p.click('[data-go=idol]'); await p.waitForTimeout(300); await p.click('.track[data-t="2"]'); await p.waitForTimeout(900);
    assert.strictEqual(await p.locator('.family-banner').count(), 0, `${label}: no card`);
    assert.ok(await p.evaluate(() => document.querySelector('#figName')?.textContent.length > 0), `${label}: the scene is running`);
    await p.evaluate(() => window.__app.goHome());
  };
  await replayNoBanner('replay');
  await skin('rock'); await skin('kawaii'); await fruitFirst();
  await replayNoBanner('theme change');
  await p.reload(); await splashGone(p); await fruitFirst();
  assert.deepStrictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('symstars:familySeen'))), mem);
  await replayNoBanner('relaunch');

  // R-PROGRESSION-62: storage unavailable
  await p.evaluate(() => window.__app.goHome());
  const noStore = await p.evaluate(() => {
    const orig = Storage.prototype.getItem; const origSet = Storage.prototype.setItem;
    Storage.prototype.getItem = () => { throw new Error('off'); }; Storage.prototype.setItem = () => { throw new Error('off'); };
    try {
      const a = window.__app; const st = a.store;
      const f = a.progression.firstSight(st, 'peluche'); const f2 = a.progression.firstSight(st, 'peluche');
      const g = a.progression.gate('fruits');
      return { f, f2, miss: a.progression.missingStars(a.pool(), g, st.get('atelierStars', {})), scene: a.progression.idolScene(a.pool(), a.skin, 2).length };
    } finally { Storage.prototype.getItem = orig; Storage.prototype.setItem = origSet; }
  });
  assert.strictEqual(noStore.f, true); assert.strictEqual(noStore.f2, false); assert.strictEqual(noStore.miss, 6); assert.strictEqual(noStore.scene, 6);

  // R-PROGRESSION-63: en
  const pe = await ctx.newPage();
  await fastSplash(pe); await pe.goto(PAGE_EN); await splashGone(pe);
  await pe.evaluate(() => { localStorage.clear(); });
  await pe.click('[data-go=atelier]'); await pe.waitForSelector('#famChips .chip.locked');
  const en = await pe.evaluate(() => [...document.querySelectorAll('#famChips .chip.locked')].map((c) => c.textContent.trim()));
  assert.ok(en.every((t) => /\d+ more stars?/.test(t)), en.join('|'));
  await shot(pe, 'progression-atelier-en');

  assert.deepStrictEqual(errs, [], errs.join('\n'));
  await b.close();
  console.log('progression: OK');
})().catch((e) => { console.error(e); process.exit(1); });
