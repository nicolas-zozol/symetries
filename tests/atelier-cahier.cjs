const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const { fastSplash, splashGone } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
async function swipe(p, a, b) { await p.mouse.move(a.x, a.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await p.mouse.up(); }
async function axisPts(p, k, off = 0, shift = 0) {
  return p.evaluate(([k, off, shift]) => { const st = window.__app.stage; const f = st.f; const t = (f.axes[k] + off) * Math.PI / 180; const c = [f.c[0] - shift * Math.sin(t), f.c[1] + shift * Math.cos(t)]; const a = [c[0] - 1.0 * Math.cos(t), c[1] - 1.0 * Math.sin(t)], b = [c[0] + 1.0 * Math.cos(t), c[1] + 1.0 * Math.sin(t)]; return { a: st.toScreen(a), b: st.toScreen(b) }; }, [k, off, shift]);
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p); await p.goto(PAGE); await splashGone(p);
  // ── ATELIER on the rectangle
  await p.click('[data-go=atelier]'); await p.waitForTimeout(400);
  await shot(p, 'a-gallery');
  await p.click('.fig-tile[data-id=rectangle]'); await p.waitForTimeout(800);
  // draw 1 correct (horizontal) + 1 wrong (diagonal)
  let q = await axisPts(p, 0, 0, 0.02); await swipe(p, q.a, q.b); await p.waitForTimeout(300);
  q = await axisPts(p, 0, 30); await swipe(p, q.a, q.b); await p.waitForTimeout(300);
  await shot(p, 'a-lines');
  // fold the selected (wrong) line with the slider halfway
  await p.evaluate(() => { const r = document.querySelector('#foldR'); r.value = 55; r.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(200); await shot(p, 'a-fold-half');
  await p.evaluate(() => { const r = document.querySelector('#foldR'); r.value = 100; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(700); await shot(p, 'a-fold-full');
  await p.waitForTimeout(1800);
  // validate
  await p.click('#actions .btn.primary');
  await p.waitForFunction(() => /manque/.test(document.querySelector('#prompt').textContent), null, { timeout: 15000 });
  await shot(p, 'a-validated');
  console.log('prompt:', await p.evaluate(() => document.querySelector('#prompt').textContent));
  // add the vertical axis and validate again
  q = await axisPts(p, 1); await swipe(p, q.a, q.b); await p.waitForTimeout(300);
  await p.click('#actions .btn.primary');
  await p.waitForFunction(() => /Papier calque/.test(document.querySelector('#prompt').textContent), null, { timeout: 15000 });
  console.log('prompt:', await p.evaluate(() => document.querySelector('#prompt').textContent));
  await shot(p, 'a-centre');
  // pin away from the centre, rotate 180 → wrong
  const sc = await p.evaluate(() => { const st = window.__app.stage; return { c: st.toScreen([0.3, 0.1]), far: st.toScreen([0.9, 0.1]) }; });
  await p.mouse.click(sc.c.x, sc.c.y); await p.waitForTimeout(300);
  sc.c = await p.evaluate(() => window.__app.stage.toScreen([0.3, 0.1]));
  async function rotate(center, R) {
    await p.mouse.move(center.x + R, center.y); await p.mouse.down();
    for (let i = 1; i <= 24; i++) { const a = Math.PI * i / 24; await p.mouse.move(center.x + R * Math.cos(a), center.y - R * Math.sin(a)); }
    await p.mouse.up();
  }
  await rotate(sc.c, 90); await p.waitForTimeout(400); await shot(p, 'a-calque-wrong');
  await p.waitForTimeout(1600);
  // remove pin, pin at true centre
  await p.click('#actions .btn.ghost'); await p.waitForTimeout(200);
  const cc = await p.evaluate(() => window.__app.stage.toScreen(window.__app.stage.f.c));
  await p.mouse.click(cc.x + 3, cc.y - 2); await p.waitForTimeout(300);
  const cc2 = await p.evaluate(() => window.__app.stage.toScreen(window.__app.stage.f.c));
  await rotate(cc2, 100); await p.waitForTimeout(500); await shot(p, 'a-calque-ok');
  await p.waitForTimeout(2200); await shot(p, 'a-done');
  console.log('celebrate', await p.evaluate(() => !!document.querySelector('.celebrate')));
  await p.click('.cel-btn'); await p.waitForTimeout(800);
  console.log('next fig', await p.evaluate(() => window.__app.stage.f.id));
  // ── CAHIER, rock skin
  await p.click('#gBack'); await p.waitForTimeout(300); await p.click('[data-home]'); await p.waitForTimeout(300);
  await p.click('.skin-switch [data-skin=rock]'); await p.waitForTimeout(300);
  await p.click('[data-go=cahier]'); await p.waitForTimeout(900);
  await shot(p, 'c-step1');
  for (let ex = 0; ex < 10; ex++) {
    const info = await p.evaluate(() => { const f = window.__app.stage.f; return { id: f.id, n: f.axes.length, c: f.hasCenter }; });
    await p.click(`.num[data-n="${info.n}"]`); await p.waitForTimeout(200);
    for (let k = 0; k < info.n; k++) { const q = await axisPts(p, k, 2); await swipe(p, q.a, q.b); await p.waitForTimeout(250); }
    if (ex === 0) await shot(p, 'c-step2');
    if (info.n) { await p.click('#actions .btn.primary'); await p.waitForTimeout(200); }
    if (info.c) { await p.click('#actions .btn.primary >> nth=0'); await p.waitForTimeout(200); const c = await p.evaluate(() => window.__app.stage.toScreen(window.__app.stage.f.c)); await p.mouse.click(c.x, c.y); await p.waitForTimeout(200); await p.click('#actions .btn.primary'); }
    else await p.click('#actions .btn.primary >> nth=1');
    await p.waitForFunction(() => /Exercice suivant|Voir ma note/.test(document.querySelector('#actions')?.textContent || ''), null, { timeout: 20000 });
    if (ex === 0) await shot(p, 'c-correct');
    console.log('ex', ex, info.id, await p.evaluate(() => document.querySelector('.note-run').textContent));
    await p.click('#actions .btn');
    await p.waitForTimeout(700);
  }
  await p.waitForTimeout(800); await shot(p, 'c-cel');
  if (await p.$('.cel-btn')) { await p.click('.cel-btn'); await p.waitForTimeout(500); }
  await shot(p, 'c-bilan');
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
