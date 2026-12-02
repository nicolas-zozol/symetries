// Splash: theme choice, music on tap, 3 s minimum, install button (sparkle from the 5th load,
// help sheet that holds the splash, hidden when launched as an installed app).
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const { splashGone } = require('./lib.cjs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const PWA_URL = require('../package.json').config.pwaUrl;
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
const fail = (m) => { console.log('FAIL', m); process.exit(1); };
const check = (ok, m) => { if (!ok) fail(m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
  const errs = [];
  const watch = (p) => { p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message)); };

  // ── first load, kawaii, then switch to rock on the splash
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage(); watch(p);
  await p.goto(PAGE);
  await p.waitForSelector('#splash .sp-bar', { timeout: 5000 });
  await p.waitForTimeout(700); await shot(p, 'sp-kawaii');
  check(await p.evaluate(() => document.body.dataset.skin) === 'kawaii', 'default skin');
  check(await p.evaluate(() => !document.querySelector('#spInstall').classList.contains('sparkle')), 'no sparkle on 1st load');
  check(await p.evaluate(() => window.__splash.music() === false), 'no music before a tap');
  await p.click('[data-sp-skin=rock]');
  check(await p.evaluate(() => document.body.dataset.skin === 'rock' && localStorage.getItem('symstars:skin') === '"rock"'), 'rock chosen on splash');
  check(await p.evaluate(() => window.__splash.music() === true), 'music starts on tap');
  await p.waitForTimeout(300); await shot(p, 'sp-rock');
  await splashGone(p);
  const at = await p.evaluate(() => window.__splashDoneAt);
  check(at >= 3000, 'splash shown at least 3 s, got ' + at);
  check(await p.evaluate(() => document.querySelector('.skin-switch [data-skin=rock]').getAttribute('aria-checked') === 'true'), 'home in rock');
  await shot(p, 'sp-home-rock');
  console.log('splash closed at', Math.round(at), 'ms');

  // ── 5th load: the install button sparkles; its help sheet holds the splash and links to the PWA
  await p.evaluate(() => localStorage.setItem('symstars:loads', '4'));
  await p.reload();
  await p.waitForSelector('#spInstall.sparkle', { timeout: 5000 });
  await p.waitForTimeout(500); await shot(p, 'sp-sparkle');
  await p.click('#spInstall', { force: true }); // it pulses, so never "stable"
  await p.waitForSelector('#spSheet:not([hidden])');
  check(await p.evaluate(() => document.querySelector('#spSheet .sp-go').href) === PWA_URL, 'help sheet links to the PWA');
  await shot(p, 'sp-help');
  await p.waitForTimeout(3500);
  check(await p.evaluate(() => !!document.getElementById('splash')), 'splash held while the sheet is open');
  await p.click('#spSheetOk');
  await splashGone(p);
  await ctx.close();

  // ── kawaii on a small phone
  const c3 = await b.newContext({ ...devices['iPhone SE'] });
  const p3 = await c3.newPage(); watch(p3);
  await p3.goto(PAGE); await p3.waitForTimeout(900); await shot(p3, 'sp-se-kawaii');
  await c3.close();

  // ── launched as an installed app: no install button
  const c2 = await b.newContext({ ...devices['iPhone 13'] });
  await c2.addInitScript(() => { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (q === '(display-mode: standalone)' ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q)); });
  const p2 = await c2.newPage(); watch(p2);
  await p2.goto(PAGE);
  await p2.waitForSelector('#splash .sp-bar');
  check(await p2.evaluate(() => !document.getElementById('spInstall')), 'no install button in standalone');
  await splashGone(p2);
  await c2.close();

  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
