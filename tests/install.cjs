// Install panel of the home screen: three tabs opened on the detected device, direct install where the browser offers
// it, the one-line versions (claude.ai frame, in-app browsers), session tab, languages, small phone, both themes.
// Served under /math/symetries/ as online; the beforeinstallprompt event is synthetic (it never fires in a test).
const { chromium, devices } = require('playwright');
const http = require('http');
const path = require('path');
const fs = require('fs');
const DIST = path.resolve(__dirname, '../dist');
const BASE = '/math/symetries/';
const PAGE_FILE = 'file://' + path.join(DIST, 'index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.xml': 'application/xml' };
const UA = {
  safari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  chromeIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1',
  ipadMac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
  android: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  instagram: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0',
  whatsapp: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 WhatsApp/2.23',
};
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
const fail = (m) => { console.log('FAIL', m); process.exit(1); };
const check = (ok, m) => { if (!ok) fail(m); };
const frenchOf = (code) => Object.entries(JSON.parse(fs.readFileSync(path.resolve(__dirname, `../src/i18n/${code}.json`), 'utf8')))
  .filter(([k, v]) => k !== v && k.length >= 10).map(([k]) => k.replace(/<\/?b>/g, '').replace(/\{\w+\}.*$/, '')).filter((k) => k.length >= 10);

// A synthetic beforeinstallprompt carrying prompt() and userChoice, dispatched after the page script is running.
const sendPrompt = (p, outcome) => p.evaluate((o) => {
  window.__prompted = 0;
  const e = new Event('beforeinstallprompt', { cancelable: true });
  e.prompt = () => { window.__prompted++; return Promise.resolve(); };
  e.userChoice = Promise.resolve({ outcome: o });
  window.dispatchEvent(e);
}, outcome);
const tab = (p) => p.evaluate(() => window.__splash.installTab());
const open = async (p) => { await p.click('#spInstall', { force: true }); await p.waitForSelector('#spSheet:not([hidden])'); };
const visible = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }), sel);
const cardH = (p) => p.evaluate(() => document.querySelector('.sp-card').getBoundingClientRect().height);
const noOverflow = (p) => p.evaluate(() => {
  const c = document.querySelector('.sp-card');
  return c.scrollWidth <= c.clientWidth && [...c.querySelectorAll('button, .sp-tabs button')].every((b) => b.scrollWidth <= b.clientWidth + 1);
});

(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/framed') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(`<iframe src="${BASE}${(q.url.split('?')[1] || '')}" style="width:390px;height:700px;border:0"></iframe>`); }
    if (!u.startsWith(BASE)) { r.writeHead(404); return r.end(); }
    let f = path.join(DIST, u.slice(BASE.length));
    if (u.endsWith('/')) f = path.join(f, 'index.html');
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const ROOT = `http://localhost:${srv.address().port}`;
  const URL = ROOT + BASE;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
  const errs = [];
  const watch = (p) => { p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message)); };
  const page = async (ctxOpts, url = URL, init) => {
    const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'fr-FR', ...ctxOpts });
    if (init) await ctx.addInitScript(init);
    const p = await ctx.newPage(); watch(p);
    await p.goto(url); await p.waitForSelector('#splash #spInstall');
    return { ctx, p };
  };

  // ── iPhone Safari: opens on iPhone, steps and arrow, tabs switch, the card keeps its height, Later closes
  {
    const { ctx, p } = await page({ userAgent: UA.safari });
    check(await p.evaluate(() => window.__splash.installPlace()) === 'browser', 'top-level page is place browser');
    check(await tab(p) === null, 'no tab while the panel is closed');
    const skin = await p.evaluate(() => document.body.dataset.skin);
    await open(p);
    const music = await p.evaluate(() => window.__splash.music());
    check(await tab(p) === 'iphone', 'iPhone opens on the iPhone tab');
    check(await p.evaluate(() => document.querySelectorAll('[role=tab]').length) === 3, 'three tabs');
    check(await p.evaluate(() => document.querySelector('[data-sp-tab=iphone]').getAttribute('aria-selected')) === 'true', 'iPhone tab selected');
    check(await visible(p, '[data-sp-pane=iphone] .sp-step') && await visible(p, '[data-sp-pane=iphone] .sp-down'), 'iPhone steps and the arrow are visible');
    check(await p.evaluate(() => document.querySelectorAll('[data-sp-pane=iphone] .sp-step').length) === 3, 'three iPhone steps');
    check(await p.evaluate(() => document.querySelector('[data-sp-pane=iphone]').textContent.includes('Chrome sur iPhone')), 'Chrome-on-iPhone note');
    check(await p.evaluate(() => document.querySelector('[data-sp-pane=iphone] .sp-ic svg') !== null), 'a step has its inline icon');
    check(!(await visible(p, '[data-sp-now]')), 'no direct install on Safari');
    check(await p.evaluate(() => document.querySelector('.sp-sheet').getAttribute('aria-modal') === 'true' && document.querySelector('.sp-card h2').textContent.includes('Installer Symétrie Stars')), 'title and modal');
    const h = await cardH(p);
    await shot(p, 'install-iphone');
    await p.click('[data-sp-tab=android]');
    check(await tab(p) === 'android' && await visible(p, '[data-sp-pane=android] .sp-step') && !(await visible(p, '[data-sp-pane=iphone] .sp-step')), 'switch to Android');
    check(Math.abs(await cardH(p) - h) < 1, 'the card keeps its height when switching tabs');
    await p.click('[data-sp-tab=desktop]'); await p.waitForTimeout(50);
    check(Math.abs(await cardH(p) - h) < 1, 'same height on the Ordinateur tab');
    await p.click('[data-sp-tab=android]');
    // rotation keeps the open panel on its tab
    await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(100);
    check(await tab(p) === 'android', 'rotation keeps the tab');
    check(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && getComputedStyle(document.querySelector('.sp-card')).maxHeight !== 'none'), 'landscape: no horizontal overflow, card scrolls inside');
    await shot(p, 'install-landscape');
    await p.setViewportSize({ width: 390, height: 664 });
    await p.click('#spLater');
    check(await p.evaluate(() => document.getElementById('spSheet').hidden && !!document.getElementById('splash') && window.__splashDone !== true), 'Later: panel closed, accueil still there');
    check(await p.evaluate(([s, m]) => document.body.dataset.skin === s && window.__splash.music() === m, [skin, music]), 'theme and music unchanged');
    check(await p.evaluate(() => document.activeElement && document.activeElement.id === 'spInstall'), 'focus returns to the install button');
    check(await tab(p) === null, 'closed: no tab');
    await open(p);
    check(await tab(p) === 'android', 'reopening starts on the session tab');
    await p.mouse.click(195, 8);
    check(await p.evaluate(() => document.getElementById('spSheet').hidden), 'backdrop closes');
    await ctx.close();
  }

  // ── session tab shared by the pages of the other languages in the same browser tab
  {
    const { ctx, p } = await page({ userAgent: UA.safari });
    await open(p); await p.click('[data-sp-tab=desktop]'); await p.click('#spLater');
    await p.goto(URL + 'en/'); await p.waitForSelector('#splash #spInstall');
    await open(p);
    check(await tab(p) === 'desktop', 'the tab chosen on the French page is read on the English one');
    check((await p.textContent('#spLater')) === 'Later', 'English panel');
    await ctx.close();
  }

  // ── storage refused: detected tab, no error
  {
    const { ctx, p } = await page({ userAgent: UA.android }, URL, () => { Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('refused'); } }); });
    await open(p); check(await tab(p) === 'android', 'storage refused: detected tab');
    await p.click('[data-sp-tab=iphone]'); check(await tab(p) === 'iphone', 'tab still switches without storage');
    await ctx.close();
  }

  // ── iPad reporting a Mac, Chrome on iPhone
  {
    const { ctx, p } = await page({ userAgent: UA.ipadMac, hasTouch: true }, URL, () => { Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' }); Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 }); });
    await open(p); check(await tab(p) === 'iphone', 'iPad on a Mac user agent opens on the iPhone tab');
    await ctx.close();
    const c2 = await page({ userAgent: UA.chromeIos });
    await open(c2.p); check(await tab(c2.p) === 'iphone' && await visible(c2.p, '[data-sp-pane=iphone] .sp-small'), 'Chrome on iPhone: iPhone tab with its note');
    await c2.ctx.close();
  }

  // ── Android: direct install, dismissed then steps stay; accepted closes and removes the button
  {
    const { ctx, p } = await page({ userAgent: UA.android });
    await open(p);
    check(await tab(p) === 'android' && !(await visible(p, '[data-sp-pane=android] [data-sp-now]')), 'Android: no direct install without the event');
    check(!(await visible(p, '[data-sp-pane=android] .sp-sub')), 'no « Le bouton ne marche pas ? » without the event');
    check(await visible(p, '[data-sp-pane=android] .sp-step'), 'manual steps always there');
    check(await p.evaluate(() => document.querySelector('[data-sp-pane=android]').textContent.includes('Samsung Internet')), 'Samsung note');
    await p.click('#spLater');
    await sendPrompt(p, 'dismissed'); await open(p);
    check(await visible(p, '#spInstallNow') && await visible(p, '[data-sp-pane=android] .sp-sub'), 'event held: Installer maintenant and the help label');
    await shot(p, 'install-android');
    await p.click('#spInstallNow');
    await p.waitForFunction(() => !document.querySelector('#spInstallNow').offsetParent);
    check(await p.evaluate(() => window.__prompted) === 1, 'the system dialog was asked once');
    check(!(await p.evaluate(() => document.getElementById('spSheet').hidden)), 'dismissed: the panel stays open');
    check(!(await visible(p, '#spInstallNow')) && await visible(p, '[data-sp-pane=android] .sp-sub') && await visible(p, '[data-sp-pane=android] .sp-step'), 'dismissed: button hidden, steps readable');
    await p.click('#spLater'); await open(p);
    check(!(await visible(p, '#spInstallNow')), 'the event is consumed: no button at the next opening');
    await p.click('#spLater');
    await sendPrompt(p, 'accepted'); await open(p);
    await p.click('#spInstallNow');
    await p.waitForFunction(() => document.getElementById('spSheet').hidden);
    check(await p.evaluate(() => !document.getElementById('spInstall') && !!document.getElementById('splash')), 'accepted: panel closed, install button gone, accueil still there');
    await ctx.close();
  }

  // ── appinstalled while the panel is open, and a prompt that throws
  {
    const { ctx, p } = await page({ userAgent: UA.android });
    await open(p); await p.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
    check(await p.evaluate(() => document.getElementById('spSheet').hidden && !document.getElementById('spInstall')), 'appinstalled closes the panel and removes the button');
    await ctx.close();
    const c2 = await page({ userAgent: UA.android });
    await c2.p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { throw new Error('boom'); }; window.dispatchEvent(e); });
    await open(c2.p); await c2.p.click('#spInstallNow');
    await c2.p.waitForFunction(() => !document.querySelector('#spInstallNow').offsetParent);
    check(!(await c2.p.evaluate(() => document.getElementById('spSheet').hidden)), 'prompt() throws: panel open, steps stay');
    await c2.ctx.close();
  }

  // ── computer: Chrome with the event, Firefox
  {
    const { ctx, p } = await page({ ...devices['Desktop Chrome'], userAgent: UA.chrome });
    await sendPrompt(p, 'dismissed'); await open(p);
    check(await tab(p) === 'desktop', 'computer opens on Ordinateur');
    check(await visible(p, '#spInstallNowDesktop') && await visible(p, '[data-sp-nofox]') && !(await visible(p, '[data-sp-fox]')), 'Chrome: direct install and the two lines');
    check(await p.evaluate(() => document.querySelector('[data-sp-pane=desktop]').textContent.includes('Ajouter au Dock')), 'Safari on Mac line');
    await shot(p, 'install-desktop');
    await ctx.close();
    const f = await page({ ...devices['Desktop Chrome'], userAgent: UA.firefox });
    await open(f.p);
    check(await visible(f.p, '[data-sp-fox]') && !(await visible(f.p, '[data-sp-nofox]')), 'Firefox: only the Firefox line');
    await f.ctx.close();
  }

  // ── not https: the file page is a browser page with tabs and steps, no direct install
  {
    const { ctx, p } = await page({ userAgent: UA.android }, PAGE_FILE);
    await open(p);
    check(await p.evaluate(() => window.__splash.hosted === false && window.__splash.installPlace() === 'browser'), 'file page is place browser');
    check(await visible(p, '[data-sp-pane=android] .sp-step') && !(await visible(p, '[data-sp-now]')), 'file page: steps, no direct install');
    await ctx.close();
  }

  // ── in-app browsers: one line, no tab, no step
  for (const ua of ['instagram', 'whatsapp']) {
    const { ctx, p } = await page({ userAgent: UA[ua] });
    await open(p);
    check(await p.evaluate(() => window.__splash.installPlace()) === 'inapp' && await tab(p) === null, `${ua}: place inapp, no tab`);
    check(await visible(p, '.sp-lead') && await p.evaluate(() => document.querySelector('.sp-card').innerText.includes('Safari ou Chrome pour l')), `${ua}: open in Safari or Chrome`);
    check(!(await visible(p, '[role=tab]')) && !(await visible(p, '.sp-step')) && !(await visible(p, '[data-sp-now]')), `${ua}: no tab, no step, no direct install`);
    check(await p.evaluate(() => document.activeElement && document.activeElement.id === 'spLater'), `${ua}: focus is in the panel`);
    await p.click('#spLater');
    check(await p.evaluate(() => document.getElementById('spSheet').hidden), `${ua}: Later closes`);
    await ctx.close();
  }

  // ── claude.ai frame: one line and « Copier le lien »; clipboard granted, then refused (address selectable)
  for (const [code, path_] of [['fr', ''], ['en', 'en/']]) {
    const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'fr-FR' });
    const p = await ctx.newPage(); watch(p);
    await p.goto(ROOT + '/framed?' + path_);
    const fr = p.frames().find((f) => f !== p.mainFrame());
    await fr.waitForSelector('#splash #spInstall');
    const here = require('../package.json').config.pwaUrl.replace(/\/?$/, '/') + path_;
    check(await fr.evaluate(() => window.__splash.installPlace()) === 'artifact', `${code}: framed page is place artifact`);
    await fr.click('#spInstall', { force: true }); await fr.waitForSelector('#spSheet:not([hidden])');
    check(await fr.evaluate(() => window.__splash.installTab()) === null, `${code}: artifact has no tabs`);
    const shown = await fr.evaluate(() => [...document.querySelectorAll('.sp-card > *')].filter((e) => e.offsetParent).map((e) => e.id || e.className));
    check(shown.length === 2 && shown.includes('spCopy'), `${code}: only the line and the copy button: ${shown}`);
    const label = await fr.textContent('#spCopy');
    await fr.evaluate(() => { window.__copied = null; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { window.__copied = t; return Promise.resolve(); } } }); });
    await fr.click('#spCopy');
    await fr.waitForFunction(() => document.getElementById('spCopy').textContent.includes((document.documentElement.lang === 'en' ? 'Link copied' : 'Lien copié')));
    check(await fr.evaluate(() => window.__copied) === here, `${code}: copies the address of the current language`);
    check(!(await fr.evaluate(() => !document.getElementById('spAddr').hidden)), `${code}: address hidden when the copy works`);
    await fr.evaluate(() => { document.getElementById('spCopy').textContent = 'x'; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('refused')) } }); document.execCommand = () => false; });
    await fr.click('#spCopy');
    await fr.waitForFunction(() => !document.getElementById('spAddr').hidden);
    check(await fr.textContent('#spCopy') === label, `${code}: the copy button goes back to its label after a refused copy`);
    check(await fr.evaluate(() => document.getElementById('spAddr').textContent) === here, `${code}: refused copy leaves the address`);
    check(await fr.evaluate(() => getComputedStyle(document.getElementById('spAddr')).userSelect) === 'all', `${code}: address selectable`);
    if (code === 'fr') await shot(p, 'install-artifact');
    await p.mouse.click(195, 8);
    check(await fr.evaluate(() => document.getElementById('spSheet').hidden), `${code}: backdrop closes`);
    await ctx.close();
  }

  // ── Spanish and English on a small phone, every tab, both themes: no overflow, no French
  for (const code of ['es', 'en']) {
    const fr = frenchOf(code);
    const ctx = await b.newContext({ ...devices['iPhone SE'], userAgent: UA.android });
    const p = await ctx.newPage(); watch(p);
    await p.goto(URL + code + '/'); await p.waitForSelector('#splash #spInstall');
    await sendPrompt(p, 'dismissed');
    for (const skin of ['kawaii', 'rock']) {
      await p.click(`[data-sp-skin=${skin}]`);
      await open(p);
      for (const t of ['iphone', 'android', 'desktop']) {
        await p.click(`[data-sp-tab=${t}]`);
        check(await noOverflow(p), `${code} ${skin} ${t}: no overflow`);
        const text = await p.evaluate(() => document.querySelector('.sp-card').innerText.replace('Symétrie Stars', ''));
        const left = fr.filter((k) => text.includes(k));
        check(!left.length, `${code} ${skin} ${t}: French on screen ${JSON.stringify(left.slice(0, 3))}`);
        if (skin === 'rock') await shot(p, `install-${code}-${t}`);
      }
      await p.click('#spLater');
    }
    await ctx.close();
  }

  console.log(errs.join('\n') || 'no errors');
  srv.close(); await b.close();
})();
