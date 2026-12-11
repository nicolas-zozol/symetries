// Home screen (splash): family choice, gauge in the main button, "C'est parti !" as the only way in, music handed to the app,
// install button (sparkle from the 5th load, help sheet over the home, hidden when launched as an installed app).
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const { enterApp } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const PWA_URL = require('../package.json').config.pwaUrl;
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
const fail = (m) => { console.log('FAIL', m); process.exit(1); };
const check = (ok, m) => { if (!ok) fail(m); };
const goLabel = (p) => p.textContent('#spGo .sp-label');
const goReady = (p) => p.waitForFunction(() => { const b = document.querySelector('#spGo'); return !!b && !b.disabled; }, null, { timeout: 30000 });
const homeIn = (p) => p.waitForFunction(() => window.__splashDone === true && !document.getElementById('splash') && !!document.querySelector('#hero')?.children.length, null, { timeout: 20000 });
const noScene = (p) => p.evaluate(() => !document.querySelector('#game.active, #cards.active, #bonus.active'));

// Records every state of the gauge button, and counts the splashdone events.
const recordGauge = () => {
  window.__gauge = []; window.__done = 0;
  window.addEventListener('splashdone', () => { window.__done++; });
  const read = () => { const b = document.querySelector('#spGo'); if (b) { const s = b.disabled + '|' + b.getAttribute('aria-valuenow') + '|' + b.textContent; if (window.__gauge[window.__gauge.length - 1] !== s) window.__gauge.push(s); } };
  new MutationObserver(read).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
};
// Prewarm that never ends: the gauge stops at 70 until the 15 s cap.
const neverWarm = () => {
  let app; Object.defineProperty(window, '__app', { configurable: true, get: () => app, set: (v) => { app = v; Object.defineProperty(v, 'prewarm', { configurable: true, get: () => () => new Promise(() => {}), set() {} }); } });
};

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
  const errs = [];
  const watch = (p) => { p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message)); };

  // ── first load: kawaii by default, gauge never goes back, family chosen on the splash, then the tap enters
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage(); watch(p);
  await p.addInitScript(recordGauge);
  await p.goto(PAGE);
  await p.waitForSelector('#splash #spGo', { timeout: 5000 });
  check(await p.evaluate(() => !document.querySelector('.sp-bar') && !document.getElementById('spMsg')), 'no bar nor loading messages');
  check(await p.evaluate(() => document.body.dataset.skin) === 'kawaii', 'default skin');
  check(await p.evaluate(() => !document.querySelector('#spInstall').classList.contains('sparkle')), 'no sparkle on 1st load');
  check(await p.evaluate(() => window.__splash.music() === false), 'no music before a tap');
  check(await p.evaluate(() => document.querySelector('[data-sp-skin=kawaii]').getAttribute('aria-checked')) === 'true', 'kawaii pre-selected');
  await p.waitForTimeout(500); await shot(p, 'sp-kawaii');
  await p.click('[data-sp-skin=rock]');
  check(await p.evaluate(() => document.body.dataset.skin === 'rock' && localStorage.getItem('symstars:skin') === '"rock"'), 'rock chosen on splash');
  check(await p.evaluate(() => window.__splash.music() === true), 'music starts on tap');
  await p.waitForTimeout(300); await shot(p, 'sp-rock');
  await goReady(p);
  check(await goLabel(p) === "C'est parti !", 'button reads "C\'est parti !" once loaded');
  const gauge = await p.evaluate(() => window.__gauge);
  const ns = gauge.map((g) => g.split('|')).filter((g) => g[0] === 'true').map((g) => Number(g[1]));
  check(ns.every((n, i) => i === 0 || n >= ns[i - 1]), 'gauge never goes back: ' + ns);
  check(gauge.filter((g) => g.startsWith('true|') && !g.includes('{n}')).every((g) => /^true\|\d+\|Chargement · \d+ %$/.test(g)), 'gauge label: ' + gauge.join(' ; '));
  check(ns.every((n) => [0, 10, 70, 100].includes(n)), 'gauge steps are the real ones: ' + ns);
  await shot(p, 'sp-ready-rock');
  await p.click('#spGo', { clickCount: 2 });
  await homeIn(p);
  check(await p.evaluate(() => window.__done) === 1, 'splashdone once');
  check(await noScene(p), 'a double tap opens no scene');
  check(await p.evaluate(() => document.querySelector('.skin-switch [data-skin=rock]').getAttribute('aria-checked') === 'true'), 'home in rock');
  check(await p.evaluate(() => window.__splash.music() === true), 'the loop plays on the modes home');
  await shot(p, 'sp-home-rock');
  // the loop follows the theme switch and the sound button, and the first mode stops it
  await p.click('.skin-switch [data-skin=kawaii]');
  check(await p.evaluate(() => window.__splash.music() === true), 'loop still on after a theme switch');
  await p.click('.sound-btn >> visible=true');
  check(await p.evaluate(() => window.__splash.music() === false), 'sound button stops the loop');
  await p.click('.sound-btn >> visible=true');
  check(await p.evaluate(() => window.__splash.music() === true), 'sound button restarts the loop');
  await p.click('[data-go=idol]');
  check(await p.evaluate(() => window.__splash.music() === false), 'first mode stops the loop');
  await p.evaluate(() => window.__app.goHome());
  await p.click('.sound-btn >> visible=true'); await p.click('.sound-btn >> visible=true');
  check(await p.evaluate(() => window.__splash.music() === false), 'no loop again in the session');
  await p.evaluate(() => window.__app.goHome());
  await p.click('.skin-switch [data-skin=rock]');
  await p.reload();
  check(await p.evaluate(() => document.querySelector('[data-sp-skin=rock]').getAttribute('aria-checked')) === 'true', 'chosen family pre-selected on relaunch');

  // ── 5th load: the install button sparkles; its help sheet opens over the home, which stays
  await p.evaluate(() => localStorage.setItem('symstars:loads', '4'));
  await p.reload();
  await p.waitForSelector('#spInstall.sparkle', { timeout: 5000 });
  await p.waitForTimeout(500); await shot(p, 'sp-sparkle');
  await goReady(p);
  await p.click('#spInstall', { force: true }); // it pulses, so never "stable"
  await p.waitForSelector('#spSheet:not([hidden])');
  check(await p.evaluate(() => document.querySelector('#spSheet .sp-go').href) === PWA_URL, 'help sheet links to the PWA');
  await shot(p, 'sp-help');
  await p.click('#spSheetOk');
  check(await p.evaluate(() => !!document.getElementById('splash') && window.__splashDone !== true), 'sheet closed: the home is still there');
  await enterApp(p);
  await ctx.close();

  // ── 60 s on the home with a simulated clock: nothing opens, even when the warm-up never ends
  const c4 = await b.newContext({ ...devices['iPhone 13'] });
  const p4 = await c4.newPage(); watch(p4);
  await p4.addInitScript(recordGauge); await p4.addInitScript(neverWarm);
  await p4.clock.install();
  await p4.goto(PAGE);
  await p4.waitForFunction(() => document.querySelector('#spGo .sp-label')?.textContent === 'Chargement · 70 %', null, { timeout: 15000 });
  await p4.clock.runFor(8000);
  check(await goLabel(p4) === 'Chargement · 70 %', 'gauge waits at 70 before the cap');
  check(await p4.evaluate(() => document.querySelector('#spGo').disabled), 'button inactive during the gauge');
  await p4.click('[data-sp-skin=rock]');
  check(await goLabel(p4) === 'Chargement · 70 %', 'theme change keeps N');
  await p4.click('#spInstall', { force: true }); await p4.waitForSelector('#spSheet:not([hidden])'); await p4.click('#spSheetOk');
  check(await p4.evaluate(() => !!document.getElementById('splash') && window.__splashDone !== true), 'sheet opened and closed: no entry');
  await p4.clock.runFor(8000);
  check(await goLabel(p4) === "C'est parti !" && await p4.evaluate(() => !document.querySelector('#spGo').disabled), 'cap at 15 s: "C\'est parti !"');
  await p4.clock.runFor(60000);
  check(await p4.evaluate(() => !!document.getElementById('splash') && window.__splashDone !== true), 'home still there after 60 s');
  check(await noScene(p4), 'no scene after 60 s');
  await p4.click('#spGo');
  await homeIn(p4);
  check(await p4.evaluate(() => document.body.dataset.skin) === 'rock', 'theme chosen during the gauge is kept');
  await c4.close();

  // ── muted before the tap: no music on the modes home, still muted next launch
  const c5 = await b.newContext({ ...devices['iPhone 13'] });
  const p5 = await c5.newPage(); watch(p5);
  await p5.goto(PAGE);
  await p5.click('#spSound');
  await goReady(p5); await p5.click('#spGo'); await homeIn(p5);
  check(await p5.evaluate(() => window.__splash.music() === false), 'muted: no music on the modes home');
  await p5.reload();
  check(await p5.evaluate(() => document.querySelector('#spSound').getAttribute('aria-pressed')) === 'false', 'sound still muted at the next launch');
  await goReady(p5); await p5.click('#spGo'); await homeIn(p5);
  check(await p5.evaluate(() => window.__splash.music() === false), 'muted kept: still no music');
  await c5.close();

  // ── kawaii on a small phone
  const c3 = await b.newContext({ ...devices['iPhone SE'] });
  const p3 = await c3.newPage(); watch(p3);
  await p3.goto(PAGE); await p3.waitForTimeout(900); await shot(p3, 'sp-se-kawaii');
  await p3.click('[data-sp-skin=rock]'); await p3.waitForTimeout(300); await shot(p3, 'sp-se-rock');
  await c3.close();

  // ── launched as an installed app: no install button, the home is still shown
  const c2 = await b.newContext({ ...devices['iPhone 13'] });
  await c2.addInitScript(() => { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (q === '(display-mode: standalone)' ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q)); });
  const p2 = await c2.newPage(); watch(p2);
  await p2.goto(PAGE);
  await p2.waitForSelector('#splash #spGo');
  check(await p2.evaluate(() => !document.getElementById('spInstall')), 'no install button in standalone');
  await enterApp(p2);
  await c2.close();

  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
