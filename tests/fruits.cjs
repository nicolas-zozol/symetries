// Fruits family: axes and centre of the six figures, white shine, theme visibility, Cahier exclusion,
// angular tolerance of the orange, body colour on the stage and the thumbnail. Captures in tests/out/fruits-*.png.
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const assert = require('node:assert');
const { fastSplash, splashGone, unlockFamilies } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });

const IDS = ['f-fraise', 'f-cerises', 'f-pasteque', 'f-kiwi', 'f-banane', 'f-orange'];
const EXPECT = {
  'f-fraise': { axes: [90], hasCenter: false, lvl: 1 },
  'f-cerises': { axes: [90], hasCenter: false, lvl: 1 },
  'f-pasteque': { axes: [90], hasCenter: false, lvl: 1 },
  'f-kiwi': { axes: [0, 90], hasCenter: true, lvl: 2 },
  'f-banane': { axes: [], hasCenter: false, lvl: 2 },
  'f-orange': { axes: Array.from({ length: 10 }, (_, k) => k * 18), hasCenter: true, lvl: 3 },
};

(async () => {
  const { FIGURES, FAMILIES, FAMILY_SKIN } = await import('../src/figures.js');
  const { symmetryOf } = await import('../tools/symmetry.mjs');

  assert.strictEqual(FAMILIES.fruits, 'Fruits');
  assert.deepStrictEqual(FAMILY_SKIN, { kawaii: 'kawaii', fruits: 'kawaii', rock: 'rock', monstres: 'rock', peluche: 'kawaii' });
  for (const id of IDS) {
    const f = FIGURES.find((x) => x.id === id);
    assert.ok(f, `${id} exists`); assert.strictEqual(f.fam, 'fruits'); assert.strictEqual(f.lvl, EXPECT[id].lvl);
    assert.ok(f.fill in f.palette, `${id} body colour is a palette name`);
    const d = symmetryOf(f);
    assert.deepStrictEqual(d.axes, EXPECT[id].axes, `${id} axes`);
    assert.strictEqual(d.hasCenter, EXPECT[id].hasCenter, `${id} centre`);
    const shine = f.elements.filter((e) => f.palette[e.color] === '#ffffff');
    assert.strictEqual(shine.length, id === 'f-cerises' ? 0 : 1, `${id} shine`);
    assert.strictEqual(f.tolDeg, id === 'f-orange' ? 4 : undefined, `${id} tolDeg`);
  }
  assert.strictEqual(FIGURES.filter((f) => f.fam === 'fruits').length, 6);
  const kiwiSeeds = FIGURES.find((f) => f.id === 'f-kiwi').elements.filter((e) => e.color === 'seed');
  assert.strictEqual(kiwiSeeds.length % 4, 0, 'kiwi seed count is a multiple of 4');

  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p); await p.goto(PAGE); await splashGone(p); await unlockFamilies(p);
  const skin = async (s) => { await p.evaluate((s) => document.querySelector(`.skin-switch [data-skin=${s}]`)?.click(), s); await p.waitForTimeout(300); };

  await skin('kawaii');
  const famIds = (fam) => p.evaluate((fam) => window.__app.pool().filter((f) => f.fam === fam).map((f) => f.id), fam);
  assert.deepStrictEqual((await famIds('fruits')).sort(), [...IDS].sort(), 'kawaii pool holds the six fruits');
  assert.deepStrictEqual(await p.evaluate(() => window.__app.cahierPool().filter((f) => f.fam === 'fruits').length), 0, 'Cahier (kawaii) draws no fruit');

  await p.evaluate(() => window.__app.store.set('atelierFam', 'tout'));
  await p.click('[data-go=atelier]'); await p.waitForTimeout(400);
  const chips = await p.evaluate(() => [...document.querySelectorAll('#famChips .chip')].map((c) => c.dataset.f));
  assert.deepStrictEqual(chips, ['tout', 'poly', 'lettre', 'kawaii', 'rosace', 'fruits', 'peluche'], 'kawaii chips');
  await p.click('#famChips .chip[data-f=fruits]'); await p.waitForTimeout(300);
  const tiles = await p.evaluate(() => [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id));
  assert.deepStrictEqual(tiles.sort(), [...IDS].sort(), 'fruits chip shows the six fruits');
  await shot(p, 'fruits-kawaii-gallery');

  for (const id of IDS) {
    await p.click(`.fig-tile[data-id=${id}]`); await p.waitForTimeout(900);
    const info = await p.evaluate(() => { const st = window.__app.stage; return { body: '#' + st.fillMat.color.getHexString(), id: st.f.id, fill: st.f.palette[st.f.fill], thumb: window.__app.thumb(st.f) }; });
    assert.strictEqual(info.id, id); assert.strictEqual(info.body, info.fill.toLowerCase(), `${id} body colour on the stage`);
    assert.ok(info.thumb.includes(`fill:${info.fill}`), `${id} body colour in the thumbnail`);
    await shot(p, `fruits-kawaii-${id}`);
    await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);
    await p.click('[data-go=atelier]'); await p.waitForTimeout(300);
    await p.click('#famChips .chip[data-f=fruits]'); await p.waitForTimeout(200);
  }
  const body = await p.evaluate(() => { const st = window.__app.stage; st.setFigure(window.__app.geom.fig('rectangle'), { pop: false }); return '#' + st.fillMat.color.getHexString() === st.pal.fill.toLowerCase(); });
  assert.ok(body, 'a figure without fill keeps the theme colour');
  await p.evaluate(() => { const st = window.__app.stage; st.setFigure(window.__app.geom.fig('f-fraise'), { pop: false }); st.setPalette({ fill: '#123456' }); });
  assert.strictEqual(await p.evaluate(() => '#' + window.__app.stage.fillMat.color.getHexString()), '#f2223f', 'setPalette keeps the fruit body colour');

  const tol = await p.evaluate(() => {
    const { fig, matchAxis } = window.__app.geom; const o = fig('f-orange'), r = fig('rectangle');
    const at = (f, k, off) => { const t = (f.axes[k] + off) * Math.PI / 180; return { p: f.c, u: [Math.cos(t), Math.sin(t)] }; };
    return { exact: matchAxis(o, at(o, 3, 0), 9, 0.13), at3: matchAxis(o, at(o, 3, 3), 9, 0.13), at6: matchAxis(o, at(o, 3, 6), 9, 0.13), at9: matchAxis(o, at(o, 3, 9), 9, 0.13), rect6: matchAxis(r, at(r, 0, 6), 9, 0.13), atelier6: matchAxis(o, at(o, 3, 6), 7, 0.1), atelier3: matchAxis(o, at(o, 3, 3), 7, 0.1) };
  });
  assert.strictEqual(tol.exact, 3); assert.strictEqual(tol.at3, 3);
  assert.strictEqual(tol.at6, -1, 'orange: 6 degrees refused in Idol Stage'); assert.strictEqual(tol.at9, -1);
  assert.strictEqual(tol.atelier6, -1, 'orange: 6 degrees refused in the Atelier'); assert.strictEqual(tol.atelier3, 3);
  assert.strictEqual(tol.rect6, 0, 'other figures keep 9 degrees');

  await p.evaluate(() => window.__app.store.set('atelierFam', 'fruits'));
  await skin('rock');
  assert.strictEqual((await famIds('fruits')).length, 0, 'rock pool holds no fruit');
  assert.strictEqual(await p.evaluate(() => window.__app.cahierPool().filter((f) => f.fam === 'fruits').length), 0);
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);
  await p.click('[data-go=atelier]'); await p.waitForTimeout(400);
  const rock = await p.evaluate(() => ({ chips: [...document.querySelectorAll('#famChips .chip')].map((c) => c.dataset.f), on: document.querySelector('#famChips .chip.on')?.dataset.f, tiles: [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id) }));
  assert.ok(!rock.chips.includes('fruits'), 'rock chips hold no fruit chip');
  assert.strictEqual(rock.on, 'tout', 'stored fruits chip falls back to Toutes');
  assert.ok(rock.tiles.every((id) => !id.startsWith('f-')), 'rock gallery holds no fruit');
  await shot(p, 'fruits-rock-gallery');
  await skin('kawaii');

  assert.deepStrictEqual(errs, [], 'no console error');
  await b.close();
  console.log('fruits: ok');
})().catch((e) => { console.error(e); process.exit(1); });
