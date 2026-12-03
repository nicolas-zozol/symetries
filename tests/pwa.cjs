// PWA: served over http://localhost (a secure context) under /math/symetries/, its path on www.robusta.build, the page
// declares its manifest, registers the service worker, passes Chrome's installability check and starts offline from the cache.
const { chromium, devices } = require('playwright');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { fastSplash, splashGone } = require('./lib.cjs');
const DIST = path.resolve(__dirname, '../dist');
const BASE = '/math/symetries/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

const fail = (m) => { console.log('FAIL', m); process.exit(1); };
const check = (ok, m) => { if (!ok) fail(m); };
(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (!u.startsWith(BASE)) { r.writeHead(404); return r.end(); }
    let f = path.join(DIST, u.slice(BASE.length));
    if (u.endsWith('/')) f = path.join(f, 'index.html');
    if (!f.startsWith(DIST) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const URL = `http://localhost:${srv.address().port}${BASE}`;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'], locale: 'fr-FR' }); // a French browser stays on the French page
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await fastSplash(p);
  await p.goto(URL); await splashGone(p);
  check(await p.evaluate(() => window.__splash.hosted), 'localhost counts as hosted');
  check(await p.evaluate(() => !!document.querySelector('link[rel=manifest]')), 'manifest link');
  const scope = await p.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  check(scope === URL, 'service worker scope ' + scope);
  const cdp = await ctx.newCDPSession(p);
  const inst = await cdp.send('Page.getInstallabilityErrors');
  check(inst.installabilityErrors.length === 0, 'installable: ' + JSON.stringify(inst.installabilityErrors));
  const man = await cdp.send('Page.getAppManifest');
  check(!man.errors.length, 'manifest errors: ' + JSON.stringify(man.errors));

  await p.reload(); await splashGone(p);
  check(await p.evaluate(() => !!navigator.serviceWorker.controller), 'page controlled by the service worker');

  await ctx.setOffline(true);
  srv.close();
  await p.reload(); await splashGone(p);
  await p.click('[data-go=cahier]');
  await p.waitForFunction(() => document.querySelector('#gTitle')?.textContent.startsWith('Exercice'), null, { timeout: 15000 });
  console.log('offline start ok');
  console.log(errs.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e)).join('\n') || 'no errors');
  await b.close();
})();
