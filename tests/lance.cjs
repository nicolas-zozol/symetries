// Spear in rock: the centre mark of the Atelier tracing paper and the plant before the Idol Stage centre verdict; pin kept in kawaii.
// Design: ./features/peluche/lance-centre/lance-centre.design.md
// Captures in tests/out/lance-*.png (rock, kawaii), lance-se-es.png (Spanish, iPhone SE).
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const assert = require('node:assert');
const { fastSplash, splashGone, unlockFamilies } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const PAGE_ES = 'file://' + path.resolve(__dirname, '../dist/es/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
const near = (v, target, tol, what) => assert.ok(Math.abs(v - target) <= tol, `${what}: ${v} not within ${tol} of ${target}`);
const prompt = (p) => p.evaluate(() => document.querySelector('#prompt').textContent);
const markInfo = (p) => p.evaluate(() => [...window.__app.stage.marks].map((g) => ({ kind: g.userData.kind, spear: !!g.userData.spear, x: g.position.x, y: g.position.y, scale: g.scale.x })));

async function swipe(p, a, b) { await p.mouse.move(a.x, a.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await p.mouse.up(); }
async function axisPts(p, k, shift = 0) {
  return p.evaluate(([k, shift]) => { const st = window.__app.stage; const f = st.f; const t = f.axes[k] * Math.PI / 180; const c = [f.c[0] - shift * Math.sin(t), f.c[1] + shift * Math.cos(t)]; const a = [c[0] - 1.0 * Math.cos(t), c[1] - 1.0 * Math.sin(t)], b = [c[0] + 1.0 * Math.cos(t), c[1] + 1.0 * Math.sin(t)]; return { a: st.toScreen(a), b: st.toScreen(b) }; }, [k, shift]);
}
async function rotate(p, center, R, turns = 1) {
  await p.mouse.move(center.x + R, center.y); await p.mouse.down();
  for (let i = 1; i <= 24; i++) { const a = turns * Math.PI * i / 24; await p.mouse.move(center.x + R * Math.cos(a), center.y - R * Math.sin(a)); }
  await p.mouse.up();
}
const screenOf = (p, pt) => p.evaluate((pt) => window.__app.stage.toScreen(pt), pt);

// Atelier on the rectangle, both axes validated: ends on the tracing paper step.
async function toStep2(p) {
  if (await p.locator('[data-go=atelier]').isVisible()) { await p.click('[data-go=atelier]'); await p.waitForTimeout(400); }
  await p.click('.fig-tile[data-id=rectangle]'); await p.waitForTimeout(800);
  let q = await axisPts(p, 0, 0.02); await swipe(p, q.a, q.b); await p.waitForTimeout(300);
  q = await axisPts(p, 1); await swipe(p, q.a, q.b); await p.waitForTimeout(300);
  await p.click('#actions .btn.primary');
  await p.waitForFunction(() => window.__app.stage.input === 'custom', null, { timeout: 20000 });
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p); await p.goto(PAGE); await splashGone(p); await unlockFamilies(p);

  const { SKINS } = await import('../src/skins.js');
  assert.strictEqual(SKINS.rock.stage.pinStyle, 'spear'); assert.strictEqual(SKINS.kawaii.stage.pinStyle, 'pin');
  assert.ok(SKINS.rock.stage.shaft && SKINS.kawaii.stage.shaft);
  assert.strictEqual(await p.evaluate(() => window.__app.stage?.pal.pinStyle ?? 'pin'), 'pin');

  // ── Stage level, rock: a spear, planted in 300 ms, nothing left behind
  await p.click('.skin-switch [data-skin=rock]'); await p.waitForTimeout(300);
  await p.click('[data-go=atelier]'); await p.waitForTimeout(400);
  await p.click('.fig-tile[data-id=rectangle]'); await p.waitForTimeout(800);
  const plant = await p.evaluate(async () => {
    const st = window.__app.stage; st.setFigure(window.__app.geom.fig('rectangle'), { pop: false });
    st.removeMark(await st.plantPin([0, 0]));
    const t0 = performance.now(); const pr0 = st.plantPin([0.2, 0.1]); const tweenMs = st.tweens.at(-1).dur; const g = await pr0; const dur = performance.now() - t0;
    const sp = g.userData.spear;
    const info = { dur, tweenMs, spear: !!sp, n: st.marks.size, tipOnOrigin: sp.position.length() < 1e-6, shaft: '#' + sp.children.find((c) => c.geometry?.type === 'CylinderGeometry' && c.geometry.parameters.height > 0.5)?.material.color.getHexString(), shaftPal: String(st.pal.shaft).toLowerCase(), scale: g.scale.x, shadow: g.userData.shadow?.material.opacity, dot: '#' + g.children.find((c) => c.geometry?.type === 'CircleGeometry' && c.geometry.parameters.radius === 0.035)?.material.color.getHexString(), ok: String(st.pal.ok).toLowerCase() };
    st.removeMark(g); info.left = st.marks.size;
    // setFigure during the plant: resolves at once, nothing left
    const t1 = performance.now(); const pr = st.plantPin([0.1, 0.1]); st.setFigure(window.__app.geom.fig('carre'), { pop: false }); await pr;
    info.flushDur = performance.now() - t1; info.afterFlush = st.marks.size;
    return info;
  });
  assert.strictEqual(plant.tweenMs, 300, 'plant tween lasts 300 ms'); assert.ok(plant.dur >= 290, 'plantPin resolves at the end of the animation (frames hitch under SwiftShader, no upper bound)'); assert.ok(plant.spear); assert.strictEqual(plant.n, 1);
  assert.ok(plant.tipOnOrigin, 'spear at rest: tip on the mark origin'); assert.strictEqual(plant.shaft, plant.shaftPal, 'wooden shaft (pal.shaft)'); assert.ok(plant.shadow > 0.39, 'shadow at the impact point: ' + plant.shadow); assert.strictEqual(plant.dot, plant.ok, 'yellow dot (pal.ok) on the rotation centre'); assert.strictEqual(plant.scale, 1, 'planted at rest scale'); assert.strictEqual(plant.left, 0);
  assert.ok(plant.flushDur < 100, 'setFigure resolves the plant at once'); assert.strictEqual(plant.afterFlush, 0);

  // ── Stage level: re-skin keeps the Mark, same point; pin style unchanged
  const reskin = await p.evaluate(async () => {
    const st = window.__app.stage; const SK = window.__app;
    st.setFigure(SK.geom.fig('rectangle'), { pop: false });
    const g = await st.plantPin([0.3, -0.2]);
    const before = { x: g.position.x, y: g.position.y };
    SK.applySkin('kawaii');
    const k = { same: [...st.marks][0] === g, spear: !!g.userData.spear, x: g.position.x, y: g.position.y, n: st.marks.size, head: g.children.some((c) => c.geometry?.type === 'SphereGeometry'), scale: g.scale.x };
    SK.applySkin('rock');
    const r = { same: [...st.marks][0] === g, spear: !!g.userData.spear, x: g.position.x, y: g.position.y, n: st.marks.size };
    st.clearMarks();
    return { before, k, r };
  });
  assert.deepStrictEqual(reskin.k.same, true); assert.strictEqual(reskin.k.spear, false); assert.ok(reskin.k.head, 'pin head in kawaii');
  near(reskin.k.x, reskin.before.x, 1e-9, 'x kept'); near(reskin.k.y, reskin.before.y, 1e-9, 'y kept'); assert.strictEqual(reskin.k.n, 1); assert.strictEqual(reskin.k.scale, 1);
  assert.strictEqual(reskin.r.same, true); assert.strictEqual(reskin.r.spear, true); assert.strictEqual(reskin.r.n, 1);
  await p.click('#gBack'); await p.waitForTimeout(300);

  // ── Atelier step 2 in rock
  await toStep2(p);
  assert.ok(/lance/.test(await prompt(p)) && !/punaise/.test(await prompt(p)), 'rock instruction speaks of the spear: ' + await prompt(p));
  const far = await screenOf(p, [0.3, 0.1]);
  await p.mouse.click(far.x, far.y); await p.waitForTimeout(500);
  let marks = await markInfo(p); assert.strictEqual(marks.length, 1); assert.ok(marks[0].spear, 'spear planted at the tap');
  assert.ok(/Lance plantée/.test(await prompt(p)), await prompt(p));
  assert.strictEqual(await p.evaluate(() => document.querySelector('#actions .btn.ghost span').textContent), 'Enlever la lance');
  await shot(p, 'lance-rock-planted');
  let c = await screenOf(p, [0.3, 0.1]);
  await rotate(p, c, 90, 0.5); await p.waitForTimeout(150);
  const degTxt = await p.evaluate(() => document.querySelector('.deg')?.textContent);
  assert.ok(/^Tourne : \d+°$/.test(degTxt), 'badge: ' + degTxt);
  await shot(p, 'lance-rock-turn');
  await p.waitForTimeout(300);
  // wrong centre: refused, spear stays
  const sp0 = (await markInfo(p))[0];
  await rotate(p, c, 90, 0.5); await p.waitForTimeout(500);
  assert.ok(/la lance n'est pas au centre/.test(await prompt(p)), await prompt(p));
  await shot(p, 'lance-rock-wrong');
  await p.waitForTimeout(1800);
  marks = await markInfo(p); assert.strictEqual(marks.length, 1); near(marks[0].x, sp0.x, 1e-9, 'spear stays'); near(marks[0].y, sp0.y, 1e-9, 'spear stays');
  // drag the spear to another point: it follows
  const to = await screenOf(p, [0.1, -0.1]);
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(to.x, to.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
  marks = await markInfo(p); near(marks[0].x, 0.1, 0.06, 'dragged x'); near(marks[0].y, -0.1, 0.06, 'dragged y');
  // remove then replant
  await p.click('#actions .btn.ghost'); await p.waitForTimeout(200);
  assert.strictEqual((await markInfo(p)).length, 0, 'no spear after removal'); assert.ok(/Touche pour planter la lance/.test(await prompt(p)), await prompt(p));
  const cc = await p.evaluate(() => window.__app.stage.toScreen(window.__app.stage.f.c));
  await p.mouse.click(cc.x + 3, cc.y - 2); await p.waitForTimeout(500);
  assert.strictEqual((await markInfo(p)).length, 1);
  // theme switch through the app: pin at the same point
  const before = (await markInfo(p))[0];
  await p.evaluate(() => window.__app.applySkin('kawaii')); await p.waitForTimeout(200);
  let after = await markInfo(p); assert.strictEqual(after.length, 1); assert.strictEqual(after[0].spear, false); near(after[0].x, before.x, 1e-9, 'pin x'); near(after[0].y, before.y, 1e-9, 'pin y');
  await p.evaluate(() => window.__app.applySkin('rock')); await p.waitForTimeout(200);
  // half-turn on the true centre
  const cc2 = await p.evaluate(() => window.__app.stage.toScreen(window.__app.stage.f.c));
  await rotate(p, cc2, 100, 1); await p.waitForTimeout(500); await shot(p, 'lance-rock-ok');
  const fc = await p.evaluate(() => window.__app.stage.f.c);
  marks = await markInfo(p); near(marks[0].x, fc[0], 1e-9, 'spear on f.c'); near(marks[0].y, fc[1], 1e-9, 'spear on f.c'); assert.ok(marks[0].spear);
  await p.waitForSelector('.celebrate', { timeout: 15000 });
  await p.click('.cel-btn'); await p.waitForTimeout(600);

  // leave step 2 and come back: no phantom spear
  await p.click('#gBack'); await p.waitForTimeout(300);
  await toStep2(p);
  const cx = await screenOf(p, [0.3, 0.1]); await p.mouse.click(cx.x, cx.y); await p.waitForTimeout(400);
  await p.click('#gBack'); await p.waitForTimeout(300);
  await p.click('.fig-tile[data-id=rectangle]'); await p.waitForTimeout(800);
  assert.strictEqual((await markInfo(p)).length, 0, 'no phantom spear after coming back');
  // « Pas de centre » on a figure without centre, a spear planted: accepted, spear removed
  await p.click('#gBack'); await p.waitForTimeout(300);
  await p.click('.fig-tile[data-id=tri-qcq]'); await p.waitForTimeout(800);
  await p.click('#actions .btn.primary');
  await p.waitForFunction(() => window.__app.stage.input === 'custom', null, { timeout: 20000 });
  const nc = await screenOf(p, [0.2, 0.1]); await p.mouse.click(nc.x, nc.y); await p.waitForTimeout(500);
  assert.strictEqual((await markInfo(p)).length, 1, 'spear planted on the figure without centre');
  await p.click('#actions .btn.primary');
  await p.waitForFunction(() => /Exact/.test(document.querySelector('#prompt').textContent), null, { timeout: 15000 });
  assert.strictEqual((await markInfo(p)).length, 0, 'spear removed once « Pas de centre » is accepted');
  await p.waitForSelector('.celebrate', { timeout: 20000 }); await p.click('.cel-btn'); await p.waitForTimeout(600);
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);

  // ── Idol Stage in rock
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  let sawNoCentre = false, sawCentre = false;
  for (let attempt = 0; attempt < 24 && !(sawNoCentre && sawCentre); attempt++) {
    await p.click('.track[data-t="0"]'); await p.waitForTimeout(900);
    const info = await p.evaluate(() => { const f = window.__app.stage.f; return { n: f.axes.length, c: f.hasCenter }; });
    const wantCentre = !sawCentre;
    if (info.c !== wantCentre) { await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300); await p.click('[data-go=idol]'); await p.waitForTimeout(400); continue; }
    for (let k = 0; k < info.n; k++) { const q = await axisPts(p, k); await swipe(p, q.a, q.b); await p.waitForTimeout(1300); }
    await p.click('#actions .btn');
    await p.waitForFunction(() => document.querySelector('#actions .btn span')?.textContent === 'Pas de centre', null, { timeout: 15000 });
    const before = await prompt(p);
    const tap = info.c ? await p.evaluate(() => window.__app.stage.toScreen(window.__app.stage.f.c)) : await p.evaluate(() => window.__app.stage.toScreen([0.2, 0.2]));
    await p.mouse.click(tap.x, tap.y);
    await p.waitForTimeout(80);
    assert.strictEqual(await prompt(p), before, 'no verdict before the plant ends'); assert.strictEqual(await p.evaluate(() => document.querySelectorAll('#actions .btn').length), 0, 'no button during the plant');
    await p.mouse.click(tap.x + 20, tap.y + 20);
    await p.waitForTimeout(900);
    marks = await markInfo(p); assert.strictEqual(marks.filter((m) => m.kind === 'pin').length, 1, 'exactly one spear: the second tap is ignored'); assert.ok(marks.some((m) => m.spear), 'spear planted at the tap');
    assert.notStrictEqual(await prompt(p), before, 'verdict shown after the plant');
    if (info.c) { sawCentre = true; assert.ok(/Oui/.test(await prompt(p)), await prompt(p)); await shot(p, 'lance-idol-rock'); }
    else { assert.ok(/pas de centre/.test(await prompt(p)), await prompt(p)); sawNoCentre = true; await shot(p, 'lance-idol-rock-nocentre'); }
    await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300); await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  }
  assert.ok(sawNoCentre && sawCentre, 'played a figure with and one without centre');

  // back press during the plant: no verdict, no spear on the next screen
  {
    await p.click('.track[data-t="0"]'); await p.waitForTimeout(900);
    const info = await p.evaluate(() => { const f = window.__app.stage.f; return { n: f.axes.length }; });
    for (let k = 0; k < info.n; k++) { const q = await axisPts(p, k); await swipe(p, q.a, q.b); await p.waitForTimeout(1300); }
    await p.click('#actions .btn');
    await p.waitForFunction(() => document.querySelector('#actions .btn span')?.textContent === 'Pas de centre', null, { timeout: 15000 });
    const lost0 = await p.evaluate(() => document.querySelectorAll('.lives .lost').length);
    await p.evaluate(() => { window.__app.stage.onTap([0.2, 0.2]); document.querySelector('#gBack').click(); }); await p.waitForTimeout(1500);
    const stale = await p.evaluate(() => ({ lost: document.querySelectorAll('.lives .lost').length, prompt: document.querySelector('#prompt')?.textContent || '' }));
    assert.strictEqual(stale.lost, lost0, 'no life lost by a verdict after the back press'); assert.ok(!/Raté|Oui|Exact/.test(stale.prompt), 'no stale verdict right after the back press: ' + stale.prompt);
    await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);
    await p.click('[data-go=idol]'); await p.waitForTimeout(400); await p.click('.track[data-t="0"]'); await p.waitForTimeout(900);
    assert.strictEqual(await p.evaluate(() => window.__app.stage.marks.size), 0, 'no spear on the next figure after a back press');
    assert.ok(!/Raté|Oui|Exact/.test(await prompt(p)), 'no verdict: ' + await prompt(p));
  }
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);

  // ── Idol Stage in kawaii: no mark added, no delay
  await p.click('.skin-switch [data-skin=kawaii]'); await p.waitForTimeout(300);
  await p.click('[data-go=idol]'); await p.waitForTimeout(400); await p.click('.track[data-t="0"]'); await p.waitForTimeout(900);
  {
    const info = await p.evaluate(() => { const f = window.__app.stage.f; return { n: f.axes.length, c: f.hasCenter }; });
    for (let k = 0; k < info.n; k++) { const q = await axisPts(p, k); await swipe(p, q.a, q.b); await p.waitForTimeout(1300); }
    await p.click('#actions .btn');
    await p.waitForFunction(() => document.querySelector('#actions .btn span')?.textContent === 'Pas de centre', null, { timeout: 15000 });
    const before = await prompt(p);
    const tap = info.c ? await p.evaluate(() => window.__app.stage.toScreen(window.__app.stage.f.c)) : await p.evaluate(() => window.__app.stage.toScreen([0.2, 0.2]));
    await p.mouse.click(tap.x, tap.y); await p.waitForTimeout(60);
    assert.notStrictEqual(await prompt(p), before, 'kawaii: verdict at once');
    const m = await markInfo(p); assert.ok(m.every((x) => x.kind !== 'pin'), 'kawaii: no pin added');
    await shot(p, 'lance-idol-kawaii');
  }
  await p.evaluate(() => window.__app.goHome()); await p.waitForTimeout(300);

  // ── Atelier kawaii: the pin, the old texts, a bare degree
  await toStep2(p);
  assert.ok(/punaise/.test(await prompt(p)), await prompt(p));
  const kc = await screenOf(p, [0.3, 0.1]); await p.mouse.click(kc.x, kc.y); await p.waitForTimeout(500);
  marks = await markInfo(p); assert.strictEqual(marks.length, 1); assert.strictEqual(marks[0].spear, false);
  assert.strictEqual(await p.evaluate(() => document.querySelector('#actions .btn.ghost span').textContent), 'Enlever la punaise');
  await rotate(p, kc, 90, 0.5); await p.waitForTimeout(150);
  assert.ok(/^\d+°$/.test(await p.evaluate(() => document.querySelector('.deg')?.textContent)), 'kawaii: bare degrees');
  await shot(p, 'lance-kawaii-pin');

  // ── Spanish, iPhone SE, rock: « Quitar la lanza » fits
  await ctx.close();
  const se = await b.newContext({ ...devices['iPhone SE'] });
  const q2 = await se.newPage();
  q2.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(q2); await q2.goto(PAGE_ES); await splashGone(q2);
  await q2.click('.skin-switch [data-skin=rock]'); await q2.waitForTimeout(300);
  await toStep2(q2);
  const spTxt = await q2.evaluate(() => document.querySelector('#prompt').textContent);
  assert.ok(/lanza/.test(spTxt) && !/[Pp]unaise|lance/.test(spTxt), 'es instruction: ' + spTxt);
  const tp = await screenOf(q2, [0.3, 0.1]); await q2.mouse.click(tp.x, tp.y); await q2.waitForTimeout(500);
  const btns = await q2.evaluate(() => [...document.querySelectorAll('#actions .btn')].map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), l: r.left, r: r.right, h: r.height, sw: e.scrollWidth, cw: e.clientWidth }; }));
  assert.ok(btns.some((x) => x.t === 'Quitar la lanza'), 'es button: ' + JSON.stringify(btns));
  for (const x of btns) { assert.ok(x.l >= 0 && x.r <= 375, 'button inside the screen ' + JSON.stringify(x)); assert.ok(x.sw <= x.cw + 1, 'no overflow ' + JSON.stringify(x)); assert.ok(x.h < 70, 'one line ' + JSON.stringify(x)); }
  await rotate(q2, tp, 80, 0.1); await q2.waitForTimeout(150);
  const h1 = await q2.evaluate(() => document.querySelector('.stage-wrap').getBoundingClientRect().height);
  await rotate(q2, tp, 80, 0.8); await q2.waitForTimeout(150);
  const h2 = await q2.evaluate(() => document.querySelector('.stage-wrap').getBoundingClientRect().height);
  near(h2, h1, 1, 'stage does not resize while the badge counts');
  assert.ok(/^Gira: \d+°$/.test(await q2.evaluate(() => document.querySelector('.deg')?.textContent)));
  const chipH = await q2.evaluate(() => document.querySelector('.chipline').getBoundingClientRect().height); assert.ok(chipH < 50, 'chip line on one row: ' + chipH);
  await shot(q2, 'lance-se-es');

  // ── French, iPhone SE, rock: « Tourne : 180° » on one row, stage steady
  const q3 = await se.newPage();
  q3.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(q3); await q3.goto(PAGE); await splashGone(q3);
  await q3.click('.skin-switch [data-skin=rock]'); await q3.waitForTimeout(300);
  await toStep2(q3);
  const tf = await screenOf(q3, [0.3, 0.1]); await q3.mouse.click(tf.x, tf.y); await q3.waitForTimeout(500);
  await rotate(q3, tf, 80, 0.1); await q3.waitForTimeout(150);
  const f1 = await q3.evaluate(() => document.querySelector('.stage-wrap').getBoundingClientRect().height);
  await rotate(q3, tf, 80, 0.8); await q3.waitForTimeout(150);
  const f2 = await q3.evaluate(() => document.querySelector('.stage-wrap').getBoundingClientRect().height);
  near(f2, f1, 1, 'fr: stage does not resize while the badge counts');
  assert.ok(/^Tourne : \d+°$/.test(await q3.evaluate(() => document.querySelector('.deg')?.textContent)));
  const chipF = await q3.evaluate(() => document.querySelector('.chipline').getBoundingClientRect().height); assert.ok(chipF < 50, 'fr chip line on one row: ' + chipF);

  console.log(errs.join('\n') || 'no errors');
  assert.strictEqual(errs.length, 0, 'console errors: ' + errs.join(' | '));
  await b.close();
  console.log('lance: OK');
})().catch((e) => { console.error(e); process.exit(1); });
