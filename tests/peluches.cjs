// Peluches family: spec, kit, symmetry, trials, velvet rendering, theme visibility, Idol Stage scenes, thumbnails.
// Design: ./features/peluche/famille-peluches/famille-peluches.design.md
// Captures in tests/out/peluches-*.png (kawaii).
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const assert = require('node:assert');
const { execSync } = require('node:child_process');
const { fastSplash, splashGone, unlockFamilies } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });

const MIRROR_MAX_RATIO = 0.005, MIRROR_CHANNEL_DELTA = 32;
const IDS = ['p-boba', 'p-ours', 'p-chat', 'p-panda', 'p-mochi', 'p-dumpling', 'p-chat-tricolore', 'p-mochi-clin'];
const LVL = [1, 1, 1, 2, 2, 2, 3, 3];
const TRAPS = ['p-chat-tricolore', 'p-mochi-clin'];
const SYM = IDS.filter((id) => !TRAPS.includes(id));
const EYES = ['brode', 'perle', 'etoile', 'rieur', 'chevron', 'panda'];
const NOSES = ['truffe', 'chat', 'ours', 'point', 'bec'];
const MOUTHS = ['fil', 'ouverte', 'w', 'ours', 'omega', 'o'];
const key = ([x, y]) => `${x},${y}`;

(async () => {
  const { FIGURES, FAMILIES, FAMILY_SKIN, TRIAL_FIGURES } = await import('../src/figures.js');
  const { PLUSH_FIGURES, plushTrials, plush, KIT, mergePalettes } = await import('../src/plush.js');
  const { symmetryOf, fieldErrors } = await import('../tools/symmetry.mjs');

  // R-VELOURS-01, 61
  assert.deepStrictEqual(PLUSH_FIGURES.map((f) => f.id), IDS);
  assert.deepStrictEqual(PLUSH_FIGURES.map((f) => f.lvl), LVL);
  assert.ok(PLUSH_FIGURES.every((f) => f.fam === 'peluche' && f.name && f.note && f.velvet), 'family, name, note, velvet');
  assert.deepStrictEqual(FIGURES.slice(-8).map((f) => f.id), IDS, 'peluches are appended to FIGURES');
  assert.strictEqual(FAMILIES.peluche, 'Peluches'); assert.strictEqual(FAMILY_SKIN.peluche, 'kawaii');

  // R-VELOURS-21, 22, 47
  for (const f of PLUSH_FIGURES) {
    assert.deepStrictEqual(fieldErrors(f), [], `${f.id} fields`);
    assert.strictEqual(f.fill, f.velvet.base, `${f.id} fill is the velvet base`);
    const d = symmetryOf(f);
    assert.deepStrictEqual(d.axes, TRAPS.includes(f.id) ? [] : [90], `${f.id} axes`);
    assert.strictEqual(d.hasCenter, false, `${f.id} centre`);
    assert.ok(f.elements.length > 8, `${f.id} carries its pieces as elements`);
    assert.ok(f.velvet.highlights.length >= 1 && f.velvet.highlights.every(([x]) => x > 0), `${f.id} highlights on x > 0`);
    assert.ok(f.velvet.sparkles.every(([x]) => x > 0) && f.velvet.seams.every((s) => s.every(([x]) => x >= 0)), `${f.id} sparkles and seams on x >= 0`);
    assert.ok(['brode', 'floue'].includes(f.velvet.cheeks));
  }
  // R-VELOURS-24
  const figdata = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/figdata.json'), 'utf8'));
  const before = JSON.parse(execSync('git show HEAD:src/figdata.json', { cwd: path.resolve(__dirname, '..'), maxBuffer: 1 << 26 }).toString());
  assert.strictEqual(JSON.stringify(figdata.slice(0, before.length)), JSON.stringify(before), 'existing figdata entries unchanged');
  assert.deepStrictEqual(figdata.slice(-8).map((d) => d.id), IDS, 'peluches appended after');

  // R-VELOURS-02: the kit
  const pieces = [...EYES.map((k) => KIT.eye(k)), ...NOSES.map((k) => KIT.nose(k)), ...MOUTHS.map((k) => KIT.mouth(k))];
  assert.strictEqual(pieces.length, 17);
  for (const [i, pc] of pieces.entries()) {
    assert.ok(pc.elements.length > 0 && pc.elements.every((e) => e.color in pc.palette), `piece ${i} elements in its palette`);
    const sig = (pts) => pts.map(key).sort().join(';');
    const sigs = new Set(pc.elements.map((e) => sig(e.pts)));
    for (const e of pc.elements) assert.ok(sigs.has(sig(e.pts.map(([x, y]) => [x === 0 ? 0 : -x, y]))), `piece ${i} symmetric about x = 0`);
  }
  for (const [kind, fn] of [['eye', 'eye'], ['nose', 'nose'], ['mouth', 'mouth']]) assert.throws(() => KIT[fn]('inconnu'), /inconnu/, `${kind} unknown kind`);

  // R-VELOURS-03, 04: a spec declares a peluche, a trap is its base plus one difference
  const spec = { id: 'essai', name: 'Essai', note: 'n', lvl: 1, body: 'mochi', eyes: 'perle', mouth: 'ouverte' };
  const base = plush(spec);
  const eye = plush({ ...spec, eyes: 'chevron' });
  assert.deepStrictEqual(eye.parts, base.parts, 'changing the eyes keeps the outline');
  assert.deepStrictEqual(eye.velvet, base.velvet);
  const only = (a, b) => a.elements.map((e, i) => JSON.stringify(e) === JSON.stringify(b.elements[i]) ? 0 : 1).reduce((s, v) => s + v, 0);
  const nBody = 1; // the mochi dome carries one cheek pair, then its eyes, then the mouth
  assert.deepStrictEqual(eye.elements.slice(0, 2 * nBody), base.elements.slice(0, 2 * nBody), 'body elements unchanged');
  assert.deepStrictEqual(eye.elements.slice(-4), base.elements.slice(-4), 'mouth unchanged');
  assert.notDeepStrictEqual(eye.elements, base.elements, 'the eyes changed');
  const nose = plush({ ...spec, nose: 'point' });
  assert.ok(nose.elements.length > base.elements.length, 'a nose adds its elements');
  assert.deepStrictEqual(nose.elements.slice(0, 3), base.elements.slice(0, 3));
  const byId = Object.fromEntries(PLUSH_FIGURES.map((f) => [f.id, f]));
  const chat = byId['p-chat'], tri = byId['p-chat-tricolore'], mo = byId['p-mochi'], clin = byId['p-mochi-clin'];
  assert.deepStrictEqual(tri.parts, chat.parts); assert.deepStrictEqual(tri.elements, chat.elements); assert.deepStrictEqual(tri.velvet, chat.velvet);
  const diff = Object.keys(tri.palette).filter((k) => tri.palette[k] !== chat.palette[k]).sort();
  assert.ok(diff.length >= 2 && diff.every((k) => /^(ear|spot)[LR]$/.test(k)), 'tricolore differs by ear and spot colours only');
  assert.deepStrictEqual(clin.parts, mo.parts); assert.deepStrictEqual(clin.velvet, mo.velvet);
  assert.ok(only(mo, clin) > 0, 'clin differs from mochi by its eyes');
  const masks = byId['p-panda'].elements.filter((e) => byId['p-panda'].palette[e.color] === '#1a1a22');
  assert.strictEqual(masks.length, 4); const pandaMask = [masks[0], masks[2]]; { const a = new Set(pandaMask[0].pts.map(key)); assert.ok(pandaMask[1].pts.every(([x, y]) => a.has(key([x === 0 ? 0 : -x, y]))), 'panda masks are exact mirrors'); }

  // R-VELOURS-42, throws
  assert.throws(() => plush({ ...spec, id: 'p-neg', velvet: { highlights: [[-0.2, 0.1]] } }), /^Error: plush p-neg/);
  assert.throws(() => plush({ ...spec, id: 'p-unk', eyes: 'zzz' }), /plush p-unk/);
  assert.throws(() => mergePalettes('p-pal', { iris: '#7a4422' }, { iris: '#000000' }), /plush p-pal: colour iris/);
  assert.deepStrictEqual(mergePalettes('p-pal', { a: '#000000' }, { a: '#000000', b: '#ffffff' }), { a: '#000000', b: '#ffffff' });

  // R-VELOURS-23: the 17 trials
  const trials = plushTrials();
  assert.strictEqual(trials.length, 17);
  assert.deepStrictEqual(trials.map((t) => t.id), [...EYES.map((k) => `essai-kit-oeil-${k}`), ...NOSES.map((k) => `essai-kit-nez-${k}`), ...MOUTHS.map((k) => `essai-kit-bouche-${k}`)]);
  for (const t of trials) {
    assert.deepStrictEqual(t.expect, { axes: [90], hasCenter: false }, `${t.id} expect`);
    const d = symmetryOf(t); assert.deepStrictEqual(d.axes, [90], `${t.id} axes`); assert.strictEqual(d.hasCenter, false, `${t.id} centre`);
    assert.ok(TRIAL_FIGURES.some((x) => x.id === t.id), `${t.id} appended to TRIAL_FIGURES`);
  }

  // browser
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

  // R-VELOURS-62, 64, 65
  await skin('kawaii');
  assert.deepStrictEqual((await famIds('peluche')).sort(), [...IDS].sort(), 'kawaii pool holds the 8 peluches');
  assert.strictEqual(await p.evaluate(() => window.__app.cahierPool().filter((f) => f.fam === 'peluche').length), 0, 'Cahier holds no peluche');
  const meta = () => p.evaluate(() => document.querySelector('#atelierMeta').textContent);
  await p.evaluate(() => window.__app.goHome());
  const nKawaii = await p.evaluate(() => window.__app.pool().length);
  assert.ok((await meta()).includes(String(nKawaii)), 'home counter shows the kawaii pool size');
  await goAtelier('tout');
  const chips = await p.evaluate(() => [...document.querySelectorAll('#famChips .chip')].map((c) => c.dataset.f));
  assert.deepStrictEqual(chips, ['tout', 'poly', 'lettre', 'kawaii', 'rosace', 'fruits', 'peluche'], 'Peluches chip comes last');
  assert.strictEqual((await p.evaluate(() => document.querySelectorAll('.fig-tile').length)), nKawaii, 'Toutes shows the pool');
  await p.click('#famChips .chip[data-f=peluche]'); await p.waitForSelector('.fig-tile[data-id=p-boba]');
  assert.deepStrictEqual((await p.evaluate(() => [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id))).sort(), [...IDS].sort());
  await shot(p, 'peluches-kawaii-gallery');
  const thumbs = await p.evaluate(() => [...document.querySelectorAll('.fig-tile')].map((t) => t.querySelector('.thumb-fill').getAttribute('style') + '|' + t.querySelectorAll('path').length));
  assert.ok(thumbs.every((t) => t.startsWith('fill:#') && +t.split('|')[1] > 10), 'thumbnails carry the body colour and the elements');

  // R-VELOURS-41, 43, 44, 46: stage rendering, mirror, palette
  const mirrorDiff = () => p.evaluate(async ({ delta }) => {
    const st = window.__app.stage; st.world.scale.setScalar(1); st.world.rotation.set(0, 0, 0);
    st.renderer.render(st.scene, st.camera);
    const img = new Image(); img.src = st.renderer.domElement.toDataURL('image/png'); await img.decode();
    const w = img.width, h = img.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const A = g.getImageData(0, 0, w, h).data;
    g.save(); g.clearRect(0, 0, w, h); g.translate(w, 0); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore(); const B = g.getImageData(0, 0, w, h).data;
    let bad = 0;
    for (let i = 0; i < A.length; i += 4) {
      if (Math.abs(A[i] - B[i]) > delta || Math.abs(A[i + 1] - B[i + 1]) > delta || Math.abs(A[i + 2] - B[i + 2]) > delta || Math.abs(A[i + 3] - B[i + 3]) > delta) bad++;
    }
    return { bad, total: A.length / 4 };
  }, { delta: MIRROR_CHANNEL_DELTA });
  for (const id of IDS) {
    await p.evaluate((id) => window.__app.goHome()); await goAtelier('peluche');
    await p.click(`.fig-tile[data-id=${id}]`); await p.waitForFunction((id) => window.__app.stage?.f?.id === id, id); await p.waitForTimeout(900);
    const info = await p.evaluate(() => {
      const st = window.__app.stage;
      return { mat: st.fillMat.type, map: !!st.fillMat.map, size: st.fillMat.map ? [st.fillMat.map.image.width, st.fillMat.map.image.height] : null, sparkles: st.figGroup.children.some((c) => c.userData.sparkles) };
    });
    assert.strictEqual(info.mat, 'MeshBasicMaterial', `${id} body is unlit`); assert.ok(info.map, `${id} body carries the velvet texture`);
    assert.ok(info.size[0] % 2 === 0 && Math.max(...info.size) <= 512, `${id} even canvas, 512 max`); assert.ok(info.sparkles, `${id} sparkles in figGroup`);
    if (!TRAPS.includes(id)) {
      const m = await mirrorDiff();
      assert.ok(m.bad / m.total <= MIRROR_MAX_RATIO, `${id} mirror: ${m.bad}/${m.total} pixels differ`);
    }
    await shot(p, `peluches-kawaii-${id}`);
  }
  const keep = await p.evaluate(() => {
    const st = window.__app.stage, { fig } = window.__app.geom, out = {};
    st.setFigure(fig('p-ours'), { pop: false });
    const tex = st.fillMat.map; out.map = !!tex;
    st.setPalette({ fill: '#123456', stroke: '#00ff00' });
    out.colour = '#' + st.fillMat.color.getHexString(); out.same = st.fillMat.map === tex;
    const F = st.makeFold({ p: fig('p-ours').c, u: [0, 1] });
    let maps = 0; F.rig.traverse((o) => { if (o.material && o.material.map === tex) maps++; });
    out.foldMaps = maps; out.figHidden = st.figGroup.visible === false; F.dispose(); out.back = st.figGroup.visible;
    let disposed = 0; const orig = tex.dispose.bind(tex); tex.dispose = () => { disposed++; orig(); };
    st.setFigure(fig('rectangle'), { pop: false }); out.disposed = disposed;
    return out;
  });
  assert.ok(keep.map && keep.same, 'setPalette keeps the velvet texture'); assert.strictEqual(keep.colour, '#ffffff', 'velvet body is not tinted by the theme');
  assert.ok(keep.foldMaps >= 2, 'fold halves share the velvet texture'); assert.ok(keep.figHidden && keep.back);
  assert.strictEqual(keep.disposed, 1, 'the texture is disposed at the next setFigure');

  // AC-5, AC-7: traps and wrong lines
  const lines = await p.evaluate(() => {
    const { fig, matchAxis } = window.__app.geom, out = {};
    const at = (f, deg) => { const t = deg * Math.PI / 180; return { p: f.c, u: [Math.cos(t), Math.sin(t)] }; };
    for (const id of ['p-chat-tricolore', 'p-mochi-clin']) { const f = fig(id); out[id] = f.axes.length + ':' + [90, 0, 45].map((a) => matchAxis(f, at(f, a), 9, 0.13)).join(','); }
    for (const id of ['p-mochi', 'p-boba', 'p-panda']) { const f = fig(id); out[id] = [90, 0, 45].map((a) => matchAxis(f, at(f, a), 9, 0.13)).join(','); }
    return out;
  });
  assert.strictEqual(lines['p-chat-tricolore'], '0:-1,-1,-1'); assert.strictEqual(lines['p-mochi-clin'], '0:-1,-1,-1');
  for (const id of ['p-mochi', 'p-boba', 'p-panda']) assert.strictEqual(lines[id], '0,-1,-1', `${id} accepts the vertical only`);

  const folds = await p.evaluate(async () => {
    const { fig, matchAxis } = window.__app.geom, st = window.__app.stage, out = {};
    for (const [id, u] of [['p-chat-tricolore', [0, 1]], ['p-mochi-clin', [0, 1]], ['p-mochi', [1, 0]], ['p-panda', [Math.SQRT1_2, Math.SQRT1_2]]]) {
      const f = fig(id); st.setFigure(f, { pop: false });
      await st.foldAnim({ p: f.c, u }, { verdict: 'wrong', dur: 0.2, hold: 0.05 });
      out[id] = { visible: st.figGroup.visible, matched: matchAxis(f, { p: f.c, u }, 9, 0.13) };
    }
    return out;
  });
  for (const [id, r] of Object.entries(folds)) { assert.ok(r.visible, `${id} fold ends`); assert.strictEqual(r.matched, -1, `${id}: this fold is wrong`); }

  // R-VELOURS-63: Idol Stage scenes
  const idol = await p.evaluate(() => [0, 1, 2].map((t) => window.__app.progression.idolScene(window.__app.pool(), window.__app.skin, t).filter((f) => f.fam === 'peluche').map((f) => f.id)));
  assert.deepStrictEqual(idol[0], []); assert.deepStrictEqual(idol[1], []); assert.strictEqual(idol[2].length, 3, 'scene 3 holds 3 peluches'); assert.ok(idol[2].every((id) => IDS.includes(id)));

  // R-VELOURS-62, 64: rock
  await goAtelier('peluche');
  await skin('rock');
  assert.strictEqual((await famIds('peluche')).length, 0, 'rock pool holds no peluche');
  await p.evaluate(() => window.__app.goHome());
  const nRock = await p.evaluate(() => window.__app.pool().length);
  assert.ok((await meta()).includes(String(nRock)), 'home counter shows the rock pool size');
  await p.click('[data-go=atelier]'); await p.waitForSelector('#famChips .chip');
  const rock = await p.evaluate(() => ({ chips: [...document.querySelectorAll('#famChips .chip')].map((c) => c.dataset.f), on: document.querySelector('#famChips .chip.on')?.dataset.f, tiles: [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id) }));
  assert.ok(!rock.chips.includes('peluche')); assert.strictEqual(rock.on, 'tout'); assert.ok(rock.tiles.every((id) => !id.startsWith('p-')) && rock.tiles.length === nRock);
  for (let i = 0; i < 8; i++) {
    await p.evaluate(() => window.__app.goHome());
    await p.click('[data-go=cahier]'); await p.waitForFunction(() => window.__app.stage?.f);
    assert.notStrictEqual(await p.evaluate(() => window.__app.stage.f.fam), 'peluche');
  }
  await skin('kawaii');
  for (let i = 0; i < 8; i++) {
    await p.evaluate(() => window.__app.goHome());
    await p.click('[data-go=cahier]'); await p.waitForFunction(() => window.__app.stage?.f);
    assert.notStrictEqual(await p.evaluate(() => window.__app.stage.f.fam), 'peluche', 'kawaii Cahier holds no peluche');
  }

  assert.deepStrictEqual(errs, [], 'no console error');
  await b.close();
  console.log('peluches: ok');
})().catch((e) => { console.error(e); process.exit(1); });
