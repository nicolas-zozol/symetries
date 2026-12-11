// Sabre cut in rock: blood colours, timing of the sequence on the Stage, Idol Stage scenes 2 and 3, Atelier validation, cancels.
// Design: ./features/peluche/coupe-sabre/coupe-sabre.design.md
// Captures in tests/out/sabre-*.png (rock, kawaii).
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const assert = require('node:assert');
const { fastSplash, splashGone, unlockFamilies } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });

async function swipe(p, a, b) { await p.mouse.move(a.x, a.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await p.mouse.up(); }
async function axisPts(p, k, off = 0, shift = 0) {
  return p.evaluate(([k, off, shift]) => { const st = window.__app.stage; const f = st.f; const t = (f.axes[k] + off) * Math.PI / 180; const c = [f.c[0] - shift * Math.sin(t), f.c[1] + shift * Math.cos(t)]; const a = [c[0] - 1.1 * Math.cos(t), c[1] - 1.1 * Math.sin(t)], b = [c[0] + 1.1 * Math.cos(t), c[1] + 1.1 * Math.sin(t)]; return { a: st.toScreen(a), b: st.toScreen(b) }; }, [k, off, shift]);
}
const sabreOn = (p) => p.evaluate(() => window.__app.stage.sabreState() !== null);
const dropCount = (p) => p.evaluate(() => { let n = 0; window.__app.stage.scene.traverse((o) => { if (o.name === 'blood-drop' && o.visible) n++; }); return n; });
const timerWidth = (p) => p.evaluate(() => document.querySelector('.timer i')?.style.width);

// Durations: SwiftShader frames hitch under load, so wall-clock checks have a lower bound only; the scheduled tween duration is asserted exactly.
// Plays one sabre sequence on the Stage and samples it every frame.
const playSequence = (p, id, verdict, blood) => p.evaluate(async ([id, verdict, blood]) => {
  const st = window.__app.stage, f = window.__app.geom.fig(id);
  st.setFigure(f, { pop: false });
  const t = (f.axes.length ? f.axes[0] : 40) * Math.PI / 180;
  const cut = { p: [f.c[0], f.c[1]], u: [Math.cos(t), Math.sin(t)] };
  const log = []; let verdictAt = null, verdictPhase = null, verdictCalls = 0, running = true;
  const t0 = performance.now();
  const sample = () => {
    if (!running) return;
    const s = st.sabreState(); const now = performance.now() - t0;
    let drops = 0, colour = null; st.scene.traverse((o) => { if (o.name === 'blood-drop' && o.visible) { drops++; colour = '#' + o.material.color.getHexString(); } });
    log.push({ at: now, phase: s?.phase ?? null, drops, colour });
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
  const run = st.sabreAnim(cut, { verdict, blood, onVerdict: () => { verdictCalls++; verdictAt = performance.now() - t0; verdictPhase = st.sabreState()?.phase; } });
  const tweenMs = st.tweens.at(-1).dur;
  await run;
  const dur = performance.now() - t0; running = false;
  let dropsAfter = 0; st.scene.traverse((o) => { if (o.name === 'blood-drop') dropsAfter++; });
  return { dropsAfter, dur, tweenMs, log, verdictAt, verdictPhase, verdictCalls, after: st.sabreState(), figVisible: st.figGroup.visible };
}, [id, verdict, blood]);

(async () => {
  const { bloodColor, SKINS } = await import('../src/skins.js');
  assert.strictEqual(bloodColor({}), '#9b30ff'); assert.strictEqual(bloodColor({ blood: 'violet' }), '#9b30ff');
  assert.strictEqual(bloodColor({ blood: 'rouge' }), '#e0102a'); assert.strictEqual(bloodColor({ blood: 'aucun' }), null);
  assert.strictEqual(SKINS.rock.blood.violet, '#9b30ff'); assert.strictEqual(SKINS.rock.blood.rouge, '#e0102a');

  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p); await p.goto(PAGE); await splashGone(p); await unlockFamilies(p);
  await p.click('.skin-switch [data-skin=rock]'); await p.waitForTimeout(300);
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  await p.click('.track[data-t="0"]'); await p.waitForTimeout(900);

  // Stage level: timing, phases, blood, outcomes look alike before the verdict (a first run compiles the shaders)
  await playSequence(p, 'm-bat', 'ok', '#9b30ff'); await playSequence(p, 'm-bat', 'wrong', '#9b30ff');
  // a frame hitch can push the verdict step late; a verdict late by design would fail every attempt
  let ok; for (let k = 0; k < 3; k++) { ok = await playSequence(p, 'm-bat', 'ok', '#9b30ff'); if (['blow', 'split'].includes(ok.verdictPhase)) break; }
  assert.strictEqual(ok.tweenMs, 1500, 'good cut scheduled for 1500 ms'); assert.ok(ok.dur >= 1490, 'good cut lasts at least 1500 ms: ' + ok.dur); assert.ok(ok.verdictAt >= 170, 'verdict at 180 ms or later: ' + ok.verdictAt); assert.ok(['blow', 'split'].includes(ok.verdictPhase), 'verdict fires in the first 700 ms of the sequence (sequence time, not wall-clock): ' + ok.verdictPhase); assert.strictEqual(ok.verdictCalls, 1);
  assert.deepStrictEqual([...new Set(ok.log.map((l) => l.phase).filter(Boolean))], ['blow', 'split', 'rejoin', 'fold']);
  assert.ok(ok.log.some((l) => l.drops > 0 && l.colour === '#9b30ff'), 'violet drops seen');
  assert.ok(ok.log.filter((l) => l.at < 150).every((l) => l.drops === 0), 'no drop before the verdict');
  assert.ok(ok.log.filter((l) => l.at > 1180).every((l) => l.drops === 0), 'no drop 1000 ms after the verdict');
  assert.strictEqual(ok.after, null); assert.ok(ok.figVisible, 'figure back after the sequence');
  assert.strictEqual(await dropCount(p), 0);

  const ko = await playSequence(p, 'm-bat', 'wrong', '#9b30ff');
  assert.strictEqual(ko.tweenMs, 1100, 'missed cut scheduled for 1100 ms'); assert.ok(ko.dur >= 1090, 'missed cut lasts at least 1100 ms: ' + ko.dur); assert.strictEqual(ko.verdictCalls, 1);
  assert.deepStrictEqual([...new Set(ko.log.map((l) => l.phase).filter(Boolean))], ['blow', 'slide', 'mend']);
  assert.ok(ko.log.some((l) => l.drops > 0), 'spatter seen');
  assert.strictEqual(ko.dropsAfter, 0, 'no drop left at the end');
  assert.ok(ko.figVisible);

  const none = await playSequence(p, 'm-citrouille', 'wrong', null);
  assert.ok(none.log.every((l) => l.drops === 0), 'citrouille does not bleed');
  const red = await playSequence(p, 'm-valet', 'wrong', '#e0102a');
  assert.ok(red.log.some((l) => l.colour === '#e0102a'), 'valet bleeds red');
  const poly = await playSequence(p, 'carre', 'ok', '#9b30ff');
  assert.ok(poly.log.some((l) => l.colour === '#9b30ff'), 'a polygon bleeds violet');

  // Cancel mid-sequence: resolves early, nothing left on screen
  const cancel = await p.evaluate(async () => {
    const st = window.__app.stage, f = window.__app.geom.fig('m-bat'); st.setFigure(f, { pop: false });
    const t0 = performance.now();
    const pr = st.sabreAnim({ p: f.c, u: [0, 1] }, { verdict: 'ok', blood: '#9b30ff' });
    await new Promise((r) => setTimeout(r, 400)); const mid = st.sabreState()?.phase; st.abort(); await pr;
    let drops = 0; st.scene.traverse((o) => { if (o.name === 'blood-drop') drops++; });
    return { mid, dur: performance.now() - t0, state: st.sabreState(), drops, vis: st.figGroup.visible };
  });
  assert.ok(cancel.mid, 'sequence was running'); assert.ok(cancel.dur < 900, 'resolved early'); assert.strictEqual(cancel.state, null);
  assert.strictEqual(cancel.drops, 0); assert.ok(cancel.vis);

  // A drag while a sequence runs opens nothing
  const dragCalls = await p.evaluate(async () => {
    const st = window.__app.stage, f = window.__app.geom.fig('m-bat'); st.setFigure(f, { pop: false }); st.input = 'draw';
    let n = 0; st.onLine = () => n++; st.onTap = () => n++; st.slash = 'sabre';
    const pr = st.sabreAnim({ p: f.c, u: [0, 1] }, { verdict: 'ok', blood: null });
    const el = st.renderer.domElement, r = el.getBoundingClientRect();
    const ev = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 7, bubbles: true }));
    ev('pointerdown', r.left + 60, r.top + 60); ev('pointermove', r.left + 200, r.top + 120); const pvDuring = !!st.pv; ev('pointerup', r.left + 260, r.top + 160);
    await pr; st.slash = 'line'; st.input = 'none';
    return { n, pvDuring };
  });
  assert.strictEqual(dragCalls.n, 0, 'no onLine nor onTap during a sequence'); assert.strictEqual(dragCalls.pvDuring, false, 'no blade drawn');

  // Idol Stage: scene 1 keeps the plain slice, scene 2 slashes
  assert.strictEqual(await p.evaluate(() => window.__app.stage.slash), 'line', 'scene 1 in rock: line');
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  await p.click('.track[data-t="0"]'); await p.waitForTimeout(900);
  {
    const q = await axisPts(p, 0, 0, 0.45).catch(() => null);
    if (q) { await swipe(p, q.a, q.b); await p.waitForTimeout(300); assert.strictEqual(await sabreOn(p), false, 'scene 1: no sabre'); assert.strictEqual(await dropCount(p), 0); }
    await p.waitForTimeout(1300);
  }
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);
  await p.evaluate(() => { localStorage.setItem('symstars:idolUnlocked:rock', '3'); });
  await p.reload(); await splashGone(p);
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  await playSequence(p, 'm-bat', 'ok', '#9b30ff'); await playSequence(p, 'm-bat', 'wrong', '#9b30ff');

  let started = false;
  for (let attempt = 0; attempt < 12 && !started; attempt++) {
    await p.click('.track[data-t="1"]'); await p.waitForTimeout(900);
    if (await p.evaluate(() => window.__app.stage.f.axes.length > 0)) started = true;
    else { await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300); await p.click('[data-go=idol]'); await p.waitForTimeout(400); }
  }
  assert.ok(started, 'found a figure with an axis in scene 2');
  assert.strictEqual(await p.evaluate(() => window.__app.stage.slash), 'sabre', 'scene 2 in rock: sabre');
  const info = await p.evaluate(() => { const f = window.__app.stage.f; return { id: f.id, n: f.axes.length, blood: f.blood }; });

  // missed cut: chrono paused, a life lost at the verdict, 1100 ms
  await p.evaluate(() => { const st = window.__app.stage; st.__durs = []; const o = st.sabreAnim.bind(st); st.sabreAnim = async (c, op) => { const t0 = performance.now(); await o(c, op); st.__durs.push([op.verdict, performance.now() - t0]); }; });
  let q = await axisPts(p, 0, 0, 0.45);
  await swipe(p, q.a, q.b);
  await p.waitForTimeout(100); assert.ok(await sabreOn(p), 'sequence running');
  await p.evaluate(() => { window.__w = new Promise((res) => {
    const out = []; const tick = () => { const s = window.__app.stage.sabreState(); if (!s) return res(out); if (s.phase !== 'blow') out.push(parseFloat(document.querySelector('.timer i').style.width)); requestAnimationFrame(tick); }; tick();
  }); });
  await p.waitForFunction(() => window.__app.stage.sabreState()?.phase !== 'blow', null, { timeout: 5000 }); await shot(p, 'sabre-rock-miss');
  const widths = await p.evaluate(() => window.__w);
  assert.ok(widths.length >= 2, 'sampled the chrono during the cut'); assert.ok(Math.max(...widths) - Math.min(...widths) < 0.35, 'chrono paused during the cut: ' + widths.join(' '));
  await p.waitForFunction(() => window.__app.stage.sabreState() === null, null, { timeout: 4000 });
  const d1 = await p.evaluate(() => window.__app.stage.__durs.at(-1)); assert.strictEqual(d1[0], 'wrong'); assert.ok(d1[1] >= 1090, 'Idol missed cut lasts at least 1100 ms: ' + d1[1]);
  assert.strictEqual(await dropCount(p), 0);
  assert.ok(await p.evaluate(() => document.querySelectorAll('.lives .lost').length) >= 1, 'a life is lost');

  // good cut + « C'est tout ! » pressed during it: queued, one claim
  q = await axisPts(p, 0); await swipe(p, q.a, q.b);
  await p.waitForFunction(() => { let n = 0; window.__app.stage.scene.traverse((o) => { if (o.name === 'blood-drop' && o.visible) n++; }); return n > 0; }, null, { timeout: 5000 });
  await shot(p, 'sabre-rock-split');
  await p.click('#actions .btn');
  await p.waitForFunction(() => window.__app.stage.__durs.length >= 2, null, { timeout: 4000 });
  const d2 = await p.evaluate(() => window.__app.stage.__durs.at(-1)); assert.strictEqual(d2[0], 'ok'); assert.ok(d2[1] >= 1490, 'Idol good cut lasts at least 1500 ms: ' + d2[1]);
  await p.waitForFunction(() => document.querySelector('#actions .btn span')?.textContent === 'Pas de centre', null, { timeout: 20000 });
  assert.strictEqual(await dropCount(p), 0);

  // kawaii keeps the plain slice
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);
  await p.click('.skin-switch [data-skin=kawaii]'); await p.waitForTimeout(300);
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  await p.click('.track[data-t="0"]'); await p.waitForTimeout(900);
  assert.strictEqual(await p.evaluate(() => window.__app.stage.slash), 'line', 'kawaii: line');
  q = await axisPts(p, 0, 0, 0.45).catch(() => null);
  if (q) { await swipe(p, q.a, q.b); await p.waitForTimeout(300); assert.strictEqual(await sabreOn(p), false, 'kawaii: no sabre'); await shot(p, 'sabre-kawaii-line'); }
  await p.waitForTimeout(1300);

  // goHome during a cut cancels it
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);
  await p.click('.skin-switch [data-skin=rock]'); await p.waitForTimeout(300);
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  await p.click('.track[data-t="1"]'); await p.waitForTimeout(900);
  await p.evaluate(() => { const st = window.__app.stage, f = st.f; st.sabreAnim({ p: f.c, u: [1, 0] }, { verdict: 'wrong', blood: '#9b30ff' }); });
  await p.waitForTimeout(400);
  assert.ok(await sabreOn(p));
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(100);
  assert.strictEqual(await sabreOn(p), false, 'goHome cancels the sequence'); assert.strictEqual(await dropCount(p), 0);

  // Atelier in rock: two good lines and one wrong, three sequences
  await p.click('[data-go=atelier]'); await p.waitForTimeout(400);
  await p.click('.fig-tile[data-id=rectangle]').catch(async () => { await p.click('.fig-tile'); });
  await p.waitForTimeout(800);
  const atel = await p.evaluate(() => { const f = window.__app.stage.f; return { id: f.id, n: f.axes.length }; });
  assert.strictEqual(await p.evaluate(() => window.__app.stage.slash), 'line', 'Atelier: slash stays line');
  await p.evaluate(() => { const st = window.__app.stage; st.__plays = []; const o = st.sabreAnim.bind(st); st.sabreAnim = (c, op) => { st.__plays.push(op.verdict); return o(c, op); }; });
  if (atel.n >= 2) {
    q = await axisPts(p, 0); await swipe(p, q.a, q.b); await p.waitForTimeout(250);
    q = await axisPts(p, 1); await swipe(p, q.a, q.b); await p.waitForTimeout(250);
    q = await axisPts(p, 0, 30); await swipe(p, q.a, q.b); await p.waitForTimeout(250);
    await p.click('#actions .btn.primary');
    await p.waitForFunction(() => window.__app.stage.__plays.length > 0, null, { timeout: 5000 }); assert.ok((await p.evaluate(() => window.__app.stage.__plays)).length > 0, 'Atelier validation plays the sabre');
    await shot(p, 'sabre-atelier-rock');
    await p.waitForFunction(() => /manque|Tous les axes/.test(document.querySelector('#prompt').textContent), null, { timeout: 15000 });
    const plays = await p.evaluate(() => window.__app.stage.__plays);
    assert.deepStrictEqual(plays.slice().sort(), ['ok', 'ok', 'wrong']);
  }

  // Bilan replay keeps the plain fold: no sabre during the claim
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  for (let attempt = 0; attempt < 12; attempt++) {
    await p.click('.track[data-t="1"]'); await p.waitForTimeout(900);
    if (await p.evaluate(() => window.__app.stage.f.axes.length > 0)) break;
    await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300); await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  }
  q = await axisPts(p, 0); await swipe(p, q.a, q.b);
  await p.waitForFunction(() => window.__app.stage.sabreState() === null, null, { timeout: 4000 }); await p.waitForTimeout(200);
  await p.evaluate(() => { window.__sabreSeen = false; const st = window.__app.stage; const o = st.sabreAnim.bind(st); st.sabreAnim = (...a) => { window.__sabreSeen = true; return o(...a); }; });
  await p.click('#actions .btn');
  await p.waitForFunction(() => document.querySelector('#actions .btn span')?.textContent === 'Pas de centre', null, { timeout: 20000 });
  assert.strictEqual(await p.evaluate(() => window.__sabreSeen), false, 'bilan replay: no sabre');

  console.log(errs.join('\n') || 'no errors');
  assert.deepStrictEqual(errs, []);
  await b.close();
  console.log('sabre OK');
})().catch((e) => { console.error(e); process.exit(1); });
