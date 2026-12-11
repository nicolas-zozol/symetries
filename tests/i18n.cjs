// i18n: served under /math/symetries/ as online, each locale page (dist/<code>/) speaks its language: lang and head,
// splash, home, the three modes, no French sentence left on screen; it is its own PWA (scope, manifest). The French
// page sends an English or Spanish browser to its page, keeps the others, and a crawler; the French worker in place.
// The sitemap lists the three pages with the same alternates as their hreflang.
const { chromium, devices } = require('playwright');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { enterApp } = require('./lib.cjs');
const DIST = path.resolve(__dirname, '../dist');
const BASE = '/math/symetries/';
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.xml': 'application/xml' };
const EXPECT = {
  en: { title: 'Symmetry Stars', ask: 'Pick your family', home: 'Workbook', cahier: 'Exercise 1/10', q1: '1. How many axes of symmetry does this shape have?', atelier: 'Draw an axis by swiping.', all: 'All', setlist: 'Swipe to slice the shape' },
  es: { title: 'Simetría Stars', ask: 'Elige tu familia', home: 'Cuaderno de ejercicios', cahier: 'Ejercicio 1/10', q1: '1. ¿Cuántos ejes de simetría tiene esta figura?', atelier: 'Traza un eje deslizando el dedo.', all: 'Todas', setlist: 'Desliza el dedo para cortar la figura' },
};

const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
const fail = (m) => { console.log('FAIL', m); process.exit(1); };
const check = (ok, m) => { if (!ok) fail(m); };
// the French sentences that another locale translates differently, tags removed: none may be on screen there
const frenchOf = (code) => Object.entries(JSON.parse(fs.readFileSync(path.resolve(__dirname, `../src/i18n/${code}.json`), 'utf8')))
  .filter(([k, v]) => k !== v && k.length >= 10).map(([k]) => k.replace(/<\/?b>/g, '').replace(/\{\w+\}.*$/, '')).filter((k) => k.length >= 10);
async function noFrench(p, code, where) {
  const text = await p.evaluate(() => document.body.innerText);
  const left = frenchOf(code).filter((k) => text.includes(k));
  check(!left.length, `${code} ${where}: French left on screen: ${JSON.stringify(left.slice(0, 5))}`);
}

(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (!u.startsWith(BASE)) { r.writeHead(404); return r.end(); }
    let f = path.join(DIST, u.slice(BASE.length));
    if (u.endsWith('/')) f = path.join(f, 'index.html');
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const ROOT = `http://localhost:${srv.address().port}${BASE}`;
  // sitemap: one entry per locale page, each with the same alternates as the hreflang of the pages
  const PWA = require('../package.json').config.pwaUrl;
  const xml = await (await fetch(ROOT + 'sitemap.xml')).text();
  const locs = [...xml.matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1]);
  check(JSON.stringify(locs) === JSON.stringify([PWA, PWA + 'en/', PWA + 'es/']), `sitemap entries ${locs}`);
  const alts = (txt) => [...txt.matchAll(/hreflang="([\w-]+)" href="([^"]+)"/g)].map((m) => m[1] + ' ' + m[2]).sort().join('|');
  const entry = xml.split('<url>')[1];
  for (const dir of ['', 'en/', 'es/']) {
    const head = fs.readFileSync(path.join(DIST, dir, 'index.html'), 'utf8').split('</head>')[0];
    check(alts(head) === alts(entry), `${dir || 'fr'}: hreflang of the page = alternates of the sitemap`);
  }
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const errs = [];
  const watch = (p) => { p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message)); };

  for (const code of ['en', 'es']) {
    const E = EXPECT[code], URL = ROOT + code + '/';
    const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'fr-FR' }); // no redirect from a locale page

    // splash at its normal pace, for its picture
    const s = await ctx.newPage(); watch(s);
    await s.goto(URL);
    await s.waitForSelector('#splash #spGo');
    check(await s.evaluate(() => document.documentElement.lang) === code, `${code}: html lang`);
    check((await s.title()).startsWith(E.title), `${code}: title ${await s.title()}`);
    check(await s.textContent('.sp-ask') === E.ask, `${code}: splash question`);
    check(await s.locator('#splash a[hreflang]').count() === 0, `${code}: no language links`);
    const alt = await s.$$eval('link[rel=alternate]', (ls) => ls.map((l) => l.hreflang));
    check(['fr', 'en', 'es', 'x-default'].every((h) => alt.includes(h)), `${code}: hreflang ${alt}`);
    await s.waitForTimeout(700); await shot(s, `i18n-${code}-splash`);
    await enterApp(s); await s.close();

    // the home fits an iPhone SE in both themes, labels on one line, no French left
    const se = await b.newContext({ ...devices['iPhone SE'], locale: 'fr-FR' });
    const q = await se.newPage(); watch(q);
    await q.goto(URL); await q.waitForSelector('#splash #spGo');
    for (const sk of ['kawaii', 'rock']) {
      await q.click(`[data-sp-skin=${sk}]`); await q.waitForTimeout(300);
      const bad = await q.evaluate(() => {
        const vw = innerWidth, vh = innerHeight;
        return [...document.querySelectorAll('#splash .sp-skins button, #spGo, #spInstall, #spSound, .sp-ask')].filter((e) => {
          const r = e.getBoundingClientRect();
          return e.scrollWidth > e.clientWidth + 1 || r.left < 0 || r.right > vw || r.bottom > vh || (e.matches('button') && r.height < 44);
        }).map((e) => e.id || e.className || e.textContent);
      });
      check(bad.length === 0, `${code} ${sk}: splash overflow on iPhone SE: ${bad}`);
      await shot(q, `i18n-${code}-splash-se-${sk}`);
    }
    check(!/Choisis|Chargement|Installer l/.test(await q.textContent('#splash')), `${code}: no French on the splash`);
    await se.close();

    const p = await ctx.newPage(); watch(p);
    await p.goto(URL); await enterApp(p);
    check((await p.textContent('#home')).includes(E.home), `${code}: home`);
    await noFrench(p, code, 'home');
    await shot(p, `i18n-${code}-home`);
    await p.click('.skin-switch [data-skin=rock]');
    await p.waitForTimeout(300); await shot(p, `i18n-${code}-home-rock`);

    // Cahier: first question
    await p.click('[data-go=cahier]');
    await p.waitForFunction((t) => document.querySelector('#gTitle')?.textContent === t, E.cahier, { timeout: 15000 });
    check(await p.textContent('#prompt') === E.q1, `${code}: cahier question`);
    await noFrench(p, code, 'cahier');
    await shot(p, `i18n-${code}-cahier`);
    await p.click('#gBack');

    // Atelier: gallery, then a figure
    await p.click('[data-go=atelier]');
    await p.waitForSelector('#figGrid .fig-tile');
    check(await p.textContent('#famChips .chip') === E.all, `${code}: family chips`);
    await noFrench(p, code, 'gallery');
    await p.click('#figGrid .fig-tile');
    await p.waitForFunction((t) => document.querySelector('#prompt')?.textContent.startsWith(t), E.atelier, { timeout: 15000 });
    await noFrench(p, code, 'atelier');
    await shot(p, `i18n-${code}-atelier`);
    await p.click('#gBack'); // back to the gallery
    await p.click('#gallery [data-home]');

    // Idol Stage: the setlist
    await p.click('[data-go=idol]');
    await p.waitForSelector('.sheet .tracks');
    check((await p.textContent('.sheet')).includes(E.setlist), `${code}: setlist`);
    await noFrench(p, code, 'setlist');
    await shot(p, `i18n-${code}-setlist`);

    // its own PWA
    const scope = await p.evaluate(async () => (await navigator.serviceWorker.ready).scope);
    check(scope === URL, `${code}: worker scope ${scope}`);
    const cdp = await ctx.newCDPSession(p);
    const inst = await cdp.send('Page.getInstallabilityErrors');
    check(inst.installabilityErrors.length === 0, `${code}: installable ${JSON.stringify(inst.installabilityErrors)}`);
    const man = await cdp.send('Page.getAppManifest');
    check(JSON.parse(man.data).name === E.title && JSON.parse(man.data).lang === code, `${code}: manifest ${man.data.slice(0, 80)}`);
    console.log(code, 'ok');
    await ctx.close();
  }

  // the language of the browser, from the French page: [navigator.languages, page reached]
  const CASES = [[['en-US', 'en'], 'en/'], [['es-ES', 'es'], 'es/'], [['fr-FR', 'en'], ''], [['de-DE'], ''], [['de-DE', 'en-GB'], 'en/'], [['pt-BR', 'es-MX', 'fr'], 'es/']];
  for (const [langs, page] of CASES) {
    const c = await b.newContext({ ...devices['iPhone SE'], locale: langs[0] });
    await c.addInitScript((ls) => Object.defineProperty(Navigator.prototype, 'languages', { get: () => ls }), langs);
    const p = await c.newPage(); watch(p);
    await p.goto(ROOT + '?from=test#x'); await enterApp(p);
    check(p.url() === ROOT + page + '?from=test#x', `${langs}: ${p.url()}, expected ${ROOT + page}`);
    check(await p.evaluate(() => document.documentElement.lang) === (page ? page.slice(0, 2) : 'fr'), `${langs}: page language`);
    if (langs[0] === 'es-ES') await shot(p, 'i18n-es-home-se');
    await c.close();
  }
  // a crawler indexes the French page whatever its language
  const bot = await b.newContext({ ...devices['iPhone SE'], locale: 'en-US', userAgent: devices['iPhone SE'].userAgent + ' (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' });
  const g = await bot.newPage(); watch(g);
  await g.goto(ROOT); await enterApp(g);
  check(g.url() === ROOT, `crawler stays on the French page: ${g.url()}`);
  await bot.close();
  // the French worker in place: an English browser still reaches the English page
  const ctx = await b.newContext({ ...devices['iPhone SE'], locale: 'fr-FR' });
  const p = await ctx.newPage(); watch(p);
  await p.goto(ROOT); await enterApp(p);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload(); await enterApp(p);
  check(await p.evaluate(() => !!navigator.serviceWorker.controller), 'fr: controlled by its worker');
  await p.addInitScript(() => Object.defineProperty(Navigator.prototype, 'languages', { get: () => ['en-US'] }));
  await p.reload(); await p.waitForURL(ROOT + 'en/'); await enterApp(p);
  check(await p.evaluate(() => document.documentElement.lang) === 'en', 'fr worker → en: the English page, not the cached French one');
  console.log('browser language ok');

  await b.close(); srv.close();
  console.log(errs.join('\n') || 'no errors');
})();
