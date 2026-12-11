// Drawn elements on the real stage: fold on an outline axis that is not a figure axis, fold on a figure axis,
// tracing paper; kawaii and rock; plain figures unchanged. Trial figures are loaded on window.__app.stage only.
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const assert = require('node:assert');
const { fastSplash, splashGone } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });

(async () => {
  const { TRIAL_FIGURES } = await import('../src/figures.js');
  const { symmetryOf } = await import('../tools/symmetry.mjs');
  const t = TRIAL_FIGURES.find((f) => f.id === 'essai-mochi-yeux');
  const f = { ...t, ...symmetryOf(t) };

  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p); await p.goto(PAGE); await splashGone(p);
  await p.click('[data-go=atelier]'); await p.waitForTimeout(400);
  const tiles = await p.evaluate(() => [...document.querySelectorAll('.fig-tile')].map((e) => e.dataset.id));
  assert.ok(tiles.length > 0 && tiles.every((id) => !id.startsWith('essai-')), 'no trial figure in the gallery');
  await p.click('.fig-tile[data-id=rectangle]'); await p.waitForTimeout(800);

  const plain = await p.evaluate(() => { const st = window.__app.stage; return { meshes: st.figGroup.children.length, thumb: (window.__app.thumb(st.f).match(/<path/g) || []).length }; });
  assert.deepStrictEqual(plain, { meshes: 2, thumb: 1 }, 'a figure without elements gets no extra mesh nor thumbnail path');

  for (const skin of ['kawaii', 'rock']) {
    await p.evaluate((s) => document.querySelector(`.skin-switch [data-skin=${s}]`)?.click(), skin);
    await p.waitForTimeout(300);
    const info = await p.evaluate((f) => {
      const st = window.__app.stage; st.setFigure(f, { pop: false });
      return { meshes: st.figGroup.children.length, thumb: window.__app.thumb(f), elems: st.elems.length };
    }, f);
    assert.strictEqual(info.meshes, 2 + f.elements.length);
    assert.ok(info.thumb.includes(f.palette.eye) && /stroke-linecap/.test(info.thumb), 'thumbnail draws closed and open elements');
    await p.waitForTimeout(400); await shot(p, `details-${skin}-figure`);

    for (const [name, u] of [['fold-outline-axis', [1, 0]], ['fold-figure-axis', [0, 1]]]) {
      const n = await p.evaluate(([f, u]) => {
        const st = window.__app.stage; const F = st.makeFold({ p: f.c, u }); F.set(1); window.__fold = F;
        return st.clips.length;
      }, [f, u]);
      assert.strictEqual(n, 6 + 3 * f.elements.length, 'every element mesh of the rig is clipped');
      await p.waitForTimeout(500); await shot(p, `details-${skin}-${name}`);
      await p.evaluate(() => window.__fold.dispose());
    }
    await p.evaluate((f) => { const C = window.__app.stage.makeCalque(f.c); C.set(Math.PI); window.__calque = C; }, f);
    await p.waitForTimeout(500); await shot(p, `details-${skin}-calque`);
    await p.evaluate(() => window.__calque.dispose());
  }
  assert.deepStrictEqual(errs, [], 'no console error');
  await b.close();
  console.log('details: ok');
})().catch((e) => { console.error(e); process.exit(1); });
