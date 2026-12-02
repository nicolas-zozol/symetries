const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const { fastSplash, splashGone } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
async function swipe(p, a, b) { await p.mouse.move(a.x, a.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await p.mouse.up(); }
async function axisPts(p, k, off = 0) {
  return p.evaluate(([k, off]) => { const st = window.__app.stage; const f = st.f; const t = (f.axes[k] + off) * Math.PI / 180; const a = [f.c[0] - 1.1 * Math.cos(t), f.c[1] - 1.1 * Math.sin(t)], b = [f.c[0] + 1.1 * Math.cos(t), f.c[1] + 1.1 * Math.sin(t)]; return { a: st.toScreen(a), b: st.toScreen(b) }; }, [k, off]);
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p); await p.goto(PAGE); await splashGone(p);
  // ── IDOL: play the whole first track perfectly
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  await p.click('.track[data-t="0"]'); await p.waitForTimeout(800);
  for (let fi = 0; fi < 6; fi++) {
    await p.waitForFunction(() => document.querySelector('#actions .btn span')?.textContent === 'Aucun axe !', null, { timeout: 15000 });
    await p.waitForTimeout(600);
    const info = await p.evaluate(() => { const f = window.__app.stage.f; return { id: f.id, n: f.axes.length, c: f.hasCenter }; });
    for (let k = 0; k < info.n; k++) { const q = await axisPts(p, k); await swipe(p, q.a, q.b); await p.waitForTimeout(1300); }
    await p.click('#actions .btn');
    try { await p.waitForFunction(() => document.querySelector('#actions .btn span')?.textContent === 'Pas de centre', null, { timeout: 15000 }); }
    catch (e) { console.log('STUCK', info, await p.evaluate(() => [document.querySelector('#prompt').textContent, document.querySelector('#actions').innerHTML.slice(0,200), document.querySelector('.score b')?.textContent])); await shot(p, 'stuck'); console.log(errs.join('\n')); process.exit(1); }
    if (info.c) { const c = await p.evaluate(() => window.__app.stage.toScreen(window.__app.stage.f.c)); await p.mouse.click(c.x, c.y); }
    else await p.click('#actions .btn');
    await p.waitForTimeout(500);
    console.log('fig', fi, info.id, info.n, info.c, await p.evaluate(() => document.querySelector('.score b')?.textContent));
  }
  await p.waitForSelector('.celebrate', { timeout: 15000 });
  await p.waitForTimeout(900);
  await shot(p, 'i-celebrate');
  console.log('celebrate?', await p.evaluate(() => !!document.querySelector('.celebrate')));
  await p.click('.cel-btn'); await p.waitForTimeout(500);
  await shot(p, 'i-setlist2');
  await p.click('[data-close]'); await p.waitForTimeout(300);
  // wrong swipe test in track 2 with rock skin
  await p.click('.skin-switch [data-skin=rock]'); await p.waitForTimeout(300);
  await p.click('[data-go=idol]'); await p.waitForTimeout(400);
  await p.click('.track[data-t="0"]'); await p.waitForTimeout(900);
  const info = await p.evaluate(() => { const f = window.__app.stage.f; return { n: f.axes.length }; });
  if (info.n) { const q = await axisPts(p, 0, 33); await swipe(p, q.a, q.b); await p.waitForTimeout(450); await shot(p, 'r-wrong'); await p.waitForTimeout(1200); }
  const q = info.n ? await axisPts(p, 0) : null; if (q) { await swipe(p, q.a, q.b); await p.waitForTimeout(300); await shot(p, 'r-ok'); }
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
