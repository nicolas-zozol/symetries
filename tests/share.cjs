// Share button of the home: the phone's share sheet (navigator.share) with the page of its locale on the real site;
// cancelled, nothing more; refused or absent, a sheet to copy the link or send it on WhatsApp.
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const { fastSplash, splashGone } = require('./lib.cjs');
const PAGE = (dir) => 'file://' + path.resolve(__dirname, '../dist', dir, 'index.html');
const URL = require('../package.json').config.pwaUrl;
const TEXT = 'Trace les axes au doigt, plie la figure, trouve le centre de symétrie. Un jeu de maths pour téléphone.';
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
const fail = (m) => { console.log('FAIL', m); process.exit(1); };
const check = (ok, m) => { if (!ok) fail(m); };
// navigator.share as the phone answers: 'ok' (shared), 'AbortError' (cancelled), 'NotAllowedError' (refused), null (absent)
const stubShare = (answer) => { window.__shared = []; if (answer === null) { delete Navigator.prototype.share; delete Navigator.prototype.canShare; return; } Navigator.prototype.canShare = () => true; Navigator.prototype.share = function (d) { window.__shared.push(d); return answer === 'ok' ? Promise.resolve() : Promise.reject(new DOMException('stub', answer)); }; };

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const errs = [];
  async function home(answer, dir = '', dev = 'iPhone 13') {
    const ctx = await b.newContext({ ...devices[dev], locale: 'fr-FR' });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    const p = await ctx.newPage();
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
    await p.addInitScript(stubShare, answer);
    await fastSplash(p);
    await p.goto(PAGE(dir)); await splashGone(p);
    return { ctx, p };
  }
  const sheetShown = (p) => p.evaluate(() => !!document.querySelector('.sheet .share-url'));

  // the phone's share sheet
  let { ctx, p } = await home('ok');
  check(await p.textContent('#shareBtn') === 'Partager le jeu', 'button label');
  const box = await p.locator('#shareBtn').boundingBox(), set = await p.locator('details.settings').boundingBox();
  check(box.height >= 44 && box.y < set.y, 'button ≥ 44 px, above the settings');
  await p.locator('#shareBtn').scrollIntoViewIfNeeded(); await shot(p, 'share-home-kawaii');
  await p.click('#shareBtn');
  await p.waitForFunction(() => window.__shared.length === 1);
  const d = (await p.evaluate(() => window.__shared))[0];
  check(d.url === URL && d.title === 'Symétrie Stars' && d.text === TEXT, `shared data ${JSON.stringify(d)}`);
  await p.waitForTimeout(400);
  check(!(await sheetShown(p)), 'no sheet after a native share');
  await ctx.close();

  // cancelled by the user: nothing more
  ({ ctx, p } = await home('AbortError'));
  await p.click('#shareBtn');
  await p.waitForFunction(() => window.__shared.length === 1); await p.waitForTimeout(400);
  check(!(await sheetShown(p)), 'no sheet after a cancel');
  await ctx.close();

  // refused (as in the claude.ai frame): the sheet
  ({ ctx, p } = await home('NotAllowedError'));
  await p.click('#shareBtn');
  await p.waitForSelector('.sheet .share-url');
  await ctx.close();

  // absent: the sheet, copy and WhatsApp
  ({ ctx, p } = await home(null));
  await p.click('.skin-switch [data-skin=rock]');
  await p.locator('#shareBtn').scrollIntoViewIfNeeded(); await shot(p, 'share-home-rock');
  await p.click('#shareBtn');
  await p.waitForSelector('.sheet.in .share-url'); await p.waitForTimeout(300);
  check(await p.textContent('.sheet .share-url') === URL, 'link shown');
  const wa = await p.getAttribute('.sheet [data-wa]', 'href');
  check(wa.startsWith('https://wa.me/?text=') && decodeURIComponent(wa.split('=')[1]) === TEXT + ' ' + URL, `WhatsApp link ${wa}`);
  await shot(p, 'share-sheet-rock');
  await p.click('.sheet [data-copy]');
  await p.waitForFunction(() => document.querySelector('.sheet [data-copy] span').textContent === 'Lien copié !');
  check(await p.evaluate(() => navigator.clipboard.readText()) === URL, 'link in the clipboard');
  await p.click('.sheet [data-close]');
  await p.waitForFunction(() => !document.querySelector('.sheet'));
  await ctx.close();

  // English and Spanish pages, small phone: their own address, labels on one line
  for (const [code, label] of [['en', 'Share the game'], ['es', 'Compartir el juego'], ['', 'Partager le jeu']]) {
    ({ ctx, p } = await home(null, code, 'iPhone SE'));
    if (!code) await p.click('.skin-switch [data-skin=rock]'); // rock: capitals, the widest
    check(await p.textContent('#shareBtn') === label, `${code} label`);
    await p.click('#shareBtn');
    await p.waitForSelector('.sheet.in .share-url'); await p.waitForTimeout(300);
    check(await p.textContent('.sheet .share-url') === URL + (code && code + '/'), `${code} page link`);
    const bad = await p.$$eval('.sheet .btn', (bs) => bs.filter((x) => x.getBoundingClientRect().height > 60 || x.scrollWidth > x.clientWidth).map((x) => x.textContent));
    check(!bad.length, `${code}: a label wraps or overflows ${bad}`);
    await shot(p, `share-sheet-${code || 'fr-rock'}-se`);
    await ctx.close();
  }

  await b.close();
  console.log('share ok');
  console.log(errs.join('\n') || 'no errors');
})();
