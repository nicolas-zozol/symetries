// Monstres family: six figures, axes and centre, the traps (scar, smile, hemispheres), blood data, rock-only visibility,
// Cahier exclusion, family look on the stage (outline, glow, fold). Captures in tests/out/monstres-*.png.
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const assert = require('node:assert');
const { fastSplash, splashGone, unlockFamilies } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });

const EXPECT = {
  'm-bat': { name: 'Chauve-souris', lvl: 1, blood: 'violet', axes: [90], hasCenter: false },
  'm-citrouille': { name: 'Citrouille tordue', lvl: 2, blood: 'aucun', axes: [], hasCenter: false },
  'm-rapiece': { name: 'Le rapiécé', lvl: 2, blood: 'violet', axes: [90], hasCenter: false },
  'm-balafre': { name: 'Le rapiécé balafré', lvl: 3, blood: 'violet', axes: [], hasCenter: false },
  'm-valet': { name: 'Valet de crocs', lvl: 3, blood: 'rouge', axes: [], hasCenter: true },
  'm-cerveau': { name: 'Le cerveau', lvl: 3, blood: 'violet', axes: [90], hasCenter: false },
};
const IDS = Object.keys(EXPECT);

(async () => {
  const { FIGURES, FAMILIES, FAMILY_SKIN, TRIAL_FIGURES } = await import('../src/figures.js');
  const { FAMILY_LOOKS } = await import('../src/skins.js');
  const { symmetryOf, fieldErrors } = await import('../tools/symmetry.mjs');

  // R-MONSTRES-01..04, 21..25, 61, 82 (node only)
  const mons = FIGURES.filter((f) => f.fam === 'monstres');
  assert.deepStrictEqual(mons.map((f) => f.id), IDS, 'six monsters in order');
  assert.deepStrictEqual(Object.keys(FAMILIES).slice(-2), ['monstres', 'peluche']); assert.strictEqual(FAMILIES.monstres, 'Monstres');
  assert.deepStrictEqual(FAMILY_SKIN, { kawaii: 'kawaii', fruits: 'kawaii', rock: 'rock', monstres: 'rock', peluche: 'kawaii' });
  assert.deepStrictEqual(FAMILY_LOOKS, { monstres: { outline: '#0b0b10', glow: '#ff2a3c' } });
  assert.ok(FIGURES.indexOf(mons[0]) > FIGURES.findIndex((f) => f.fam === 'rock'), 'monsters come after the rock forms');
  const sym = {};
  for (const f of mons) {
    const e = EXPECT[f.id];
    assert.strictEqual(f.name, e.name); assert.strictEqual(f.lvl, e.lvl); assert.strictEqual(f.blood, e.blood, `${f.id} blood`);
    assert.ok(f.fill in f.palette, `${f.id} fill is a palette name`);
    assert.ok(f.note && f.note.length < 150, `${f.id} note short`);
    assert.deepStrictEqual(fieldErrors(f), []);
    const values = Object.values(f.palette).map((v) => v.toLowerCase());
    assert.strictEqual(new Set(values).size, values.length, `${f.id} no two names share a colour value`);
    assert.ok(f.elements.length > 0 && f.elements.every((el) => el.color in f.palette), `${f.id} elements in its palette`);
    assert.ok(!Object.keys(f.palette).some((k) => /blood|sang/.test(k)), `${f.id} no blood in its palette`);
    const d = sym[f.id] = symmetryOf(f);
    assert.deepStrictEqual(d.axes, e.axes, `${f.id} axes`); assert.strictEqual(d.hasCenter, e.hasCenter, `${f.id} centre`);
  }
  assert.strictEqual(FIGURES.find((f) => f.id === 'm-citrouille').blood, 'aucun');
  assert.ok(FIGURES.filter((f) => f.fam !== 'monstres').every((f) => !('blood' in f)), 'no default blood written');
  assert.ok(TRIAL_FIGURES.every((f) => !('blood' in f)));
  const figdata = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/figdata.json'), 'utf8'));
  assert.ok(figdata.every((d) => !('blood' in d)), 'figdata.json carries no blood');
  assert.ok(fieldErrors({ id: 'x', blood: 'bleu' })[0].startsWith('x blood'));
  assert.ok(fieldErrors({ id: 'y', fill: 'nope', palette: { a: '#000000' } })[0].startsWith('y fill'));
  assert.deepStrictEqual(fieldErrors({ id: 'z', blood: 'aucun' }), []);

  const rap = FIGURES.find((f) => f.id === 'm-rapiece'), bal = FIGURES.find((f) => f.id === 'm-balafre');
  assert.deepStrictEqual(bal.parts, rap.parts, 'balafré has the parts of the rapiécé');
  assert.deepStrictEqual(bal.elements.slice(0, rap.elements.length), rap.elements);
  assert.strictEqual(bal.elements.length - rap.elements.length, 5, 'one scar: its line and four stitches');
  assert.deepStrictEqual(sym['m-balafre'].c, sym['m-rapiece'].c, 'same centroid');
  assert.deepStrictEqual(symmetryOf({ ...bal, elements: rap.elements }).axes, [90], 'without the scar the balafré has the axis');
  const cit = FIGURES.find((f) => f.id === 'm-citrouille');
  assert.deepStrictEqual(symmetryOf({ ...cit, elements: cit.elements.slice(0, -1) }).axes, [90], 'without the smile the citrouille has the axis');
  const val = FIGURES.find((f) => f.id === 'm-valet');
  const card = symmetryOf({ ...val, elements: [] });
  assert.deepStrictEqual(card.axes, [0, 90], 'card outline: two axes'); assert.strictEqual(card.hasCenter, true);
  const cer = FIGURES.find((f) => f.id === 'm-cerveau');
  assert.deepStrictEqual(symmetryOf({ ...cer, elements: [] }).axes, [90], 'cerveau outline: no horizontal axis');

  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p); await p.goto(PAGE); await splashGone(p); await unlockFamilies(p);
  const skin = async (s) => { await p.evaluate((s) => document.querySelector(`.skin-switch [data-skin=${s}]`)?.click(), s); await p.waitForFunction((s) => window.__app.skin === s, s); };
  const famIds = (fam) => p.evaluate((fam) => window.__app.pool().filter((f) => f.fam === fam).map((f) => f.id), fam);
  const goAtelier = async (fam) => {
    await p.evaluate((fam) => window.__app.store.set('atelierFam', fam), fam);
    await p.evaluate(() => window.__app.goHome());
    await p.click('[data-go=atelier]'); await p.waitForSelector('#famChips .chip');
  };

  // R-MONSTRES-61..64: rock only, never in the Cahier
  await skin('kawaii');
  assert.strictEqual((await famIds('monstres')).length, 0, 'kawaii pool holds no monster');
  await goAtelier('tout');
  assert.ok(!(await p.evaluate(() => [...document.querySelectorAll('#famChips .chip')].map((c) => c.dataset.f))).includes('monstres'), 'kawaii has no Monstres chip');
  assert.ok((await p.evaluate(() => [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id))).every((id) => !id.startsWith('m-')), 'kawaii Toutes holds no monster');
  await skin('rock');
  assert.deepStrictEqual((await famIds('monstres')).sort(), [...IDS].sort(), 'rock pool holds the six monsters');
  assert.strictEqual(await p.evaluate(() => window.__app.cahierPool().filter((f) => f.fam === 'monstres').length), 0, 'Cahier pool holds no monster');
  for (let i = 0; i < 12; i++) {
    await p.evaluate(() => window.__app.goHome());
    await p.click('[data-go=cahier]'); await p.waitForFunction(() => window.__app.stage?.f);
    const fam = await p.evaluate(() => window.__app.stage.f.fam);
    assert.notStrictEqual(fam, 'monstres', `Cahier draft ${i} opens on no monster`);
  }
  await goAtelier('tout');
  const chips = await p.evaluate(() => [...document.querySelectorAll('#famChips .chip')].map((c) => c.dataset.f));
  assert.deepStrictEqual(chips, ['tout', 'poly', 'lettre', 'rock', 'rosace', 'monstres'], 'rock chips: Monstres last');
  await p.click('#famChips .chip[data-f=monstres]'); await p.waitForSelector('.fig-tile[data-id=m-bat]');
  const tiles = await p.evaluate(() => [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id));
  assert.deepStrictEqual(tiles.sort(), [...IDS].sort(), 'Monstres chip shows the six monsters');
  await shot(p, 'monstres-rock-gallery');

  // R-MONSTRES-41: family look on the stage
  for (const id of IDS) {
    await p.click(`.fig-tile[data-id=${id}]`); await p.waitForFunction((id) => window.__app.stage?.f?.id === id && window.__app.stage.glows?.length === 3, id);
    const info = await p.evaluate(() => {
      const st = window.__app.stage;
      return { id: st.f.id, body: '#' + st.fillMat.color.getHexString(), fill: st.f.palette[st.f.fill], stroke: '#' + st.strokeMat.color.getHexString(), glows: (st.glows || []).map((g) => '#' + g.mat.color.getHexString()), thumb: window.__app.thumb(st.f) };
    });
    assert.strictEqual(info.id, id); assert.strictEqual(info.body, info.fill.toLowerCase(), `${id} body`);
    assert.strictEqual(info.stroke, '#0b0b10', `${id} black outline`);
    assert.deepStrictEqual(info.glows, ['#ff2a3c', '#ff2a3c', '#ff2a3c'], `${id} red glow`);
    assert.ok(info.thumb.includes(`fill:${info.fill}`), `${id} tile in its fill colour`);
    await shot(p, `monstres-rock-${id}`);
    await p.evaluate(() => window.__app.goHome());
    await p.click('[data-go=atelier]'); await p.waitForSelector('#famChips .chip[data-f=monstres]');
    await p.click('#famChips .chip[data-f=monstres]'); await p.waitForSelector('.fig-tile[data-id=m-bat]');
  }
  const look = await p.evaluate(() => {
    const st = window.__app.stage, { fig } = window.__app.geom, out = {};
    st.setFigure(fig('m-bat'), { pop: false });
    st.setPalette({ stroke: '#00ff00', fill: '#123456' });
    out.keep = { stroke: '#' + st.strokeMat.color.getHexString(), body: '#' + st.fillMat.color.getHexString() };
    const F = st.makeFold({ p: fig('m-bat').c, u: [0, 1] });
    let glowInFold = 0; F.rig.traverse((o) => { if (o.material && '#' + o.material.color.getHexString() === '#ff2a3c') glowInFold++; });
    out.fold = { glowInFold, figVisible: st.figGroup.visible, stroke: '#' + st.strokeMat.color.getHexString() };
    F.dispose(); out.back = st.figGroup.visible;
    const C = st.makeCalque(fig('m-bat').c); let glowInCalque = 0; C.pivot.traverse((o) => { if (o.material && '#' + o.material.color.getHexString() === '#ff2a3c') glowInCalque++; }); C.dispose(); out.glowInCalque = glowInCalque;
    st.setFigure(fig('rectangle'), { pop: false });
    out.plain = { glows: st.glows.length, stroke: '#' + st.strokeMat.color.getHexString(), theme: st.pal.stroke };
    return out;
  });
  assert.deepStrictEqual(look.keep, { stroke: '#0b0b10', body: '#2a1a3a' }, 'setPalette keeps the family look and the body');
  assert.strictEqual(look.fold.glowInFold, 0, 'no glow copied on a fold half'); assert.strictEqual(look.fold.figVisible, false, 'glow hidden with the figure during a fold');
  assert.strictEqual(look.fold.stroke, '#0b0b10'); assert.strictEqual(look.back, true); assert.strictEqual(look.glowInCalque, 0, 'no glow on the calque');
  assert.strictEqual(look.plain.glows, 0, 'a family without look has no glow'); assert.strictEqual(look.plain.stroke, look.plain.theme.toLowerCase(), 'theme outline kept');

  // AC-3, 4, 7: lines and folds
  const res = await p.evaluate(async () => {
    const { fig, matchAxis } = window.__app.geom, st = window.__app.stage, out = {};
    const axisLine = (f, k) => { const t = f.axes[k] * Math.PI / 180; return { p: [f.c[0], f.c[1]], u: [Math.cos(t), Math.sin(t)], k }; };
    const at = (f, deg, off = 0) => { const t = (deg + off) * Math.PI / 180; return { p: f.c, u: [Math.cos(t), Math.sin(t)] }; };
    const rap = fig('m-rapiece'), bal = fig('m-balafre'), cit = fig('m-citrouille'), cer = fig('m-cerveau'), bat = fig('m-bat'), val = fig('m-valet');
    out.rapOk = matchAxis(rap, axisLine(rap, 0), 9, 0.13); out.balOnRapAxis = matchAxis(bal, axisLine(rap, 0), 9, 0.13);
    out.citV = matchAxis(cit, at(cit, 90), 9, 0.13); out.cerH = matchAxis(cer, at(cer, 0), 9, 0.13); out.cerV = matchAxis(cer, at(cer, 90), 9, 0.13);
    out.bat8 = matchAxis(bat, at(bat, 90, 8), 9, 0.13); out.bat12 = matchAxis(bat, at(bat, 90, 12), 9, 0.13);
    const wing = { p: [0.95, 0.2], u: [-0.6, -0.8] }; out.batWing = matchAxis(bat, wing, 9, 0.13);
    out.valet = Array.from({ length: 180 }, (_, a) => matchAxis(val, at(val, a), 9, 0.13)).every((k) => k === -1);
    out.valCentre = val.hasCenter;
    st.setFigure(val, { pop: false });
    const C = st.makeCalque(val.c); C.set(Math.PI);
    out.calque = { turn: Math.abs(C.pivot.rotation.z - Math.PI) < 1e-9, at: [C.pivot.position.x, C.pivot.position.y], c: val.c, drawn: C.pivot.children[0].children.length, expected: 2 + val.elements.length };
    C.dispose();
    return out;
  });
  assert.strictEqual(res.rapOk, 0); assert.strictEqual(res.balOnRapAxis, -1, 'balafré refuses the rapiécé vertical');
  assert.strictEqual(res.citV, -1, 'citrouille refuses the vertical'); assert.strictEqual(res.cerH, -1, 'cerveau refuses the horizontal'); assert.strictEqual(res.cerV, 0);
  assert.strictEqual(res.bat8, 0, 'bat validates 8 degrees off'); assert.strictEqual(res.bat12, -1); assert.strictEqual(res.batWing, -1, 'a line along a wing is refused');
  assert.ok(res.valet, 'valet validates no axis'); assert.strictEqual(res.valCentre, true);
  assert.ok(res.calque.turn && res.calque.drawn === res.calque.expected, 'valet calque half-turn carries its fill, outline and every element');
  assert.ok(Math.hypot(res.calque.at[0] - res.calque.c[0], res.calque.at[1] - res.calque.c[1]) < 1e-9, 'calque pivots on the valet centre');
  assert.deepStrictEqual(await p.evaluate(() => window.__app.pool().filter((f) => f.fam === 'monstres').map((f) => f.blood)).then((x) => x.sort()), ['aucun', 'rouge', 'violet', 'violet', 'violet', 'violet']);

  await skin('kawaii');
  assert.deepStrictEqual(errs, [], 'no console error');
  await b.close();
  console.log('monstres: ok');
})().catch((e) => { console.error(e); process.exit(1); });
