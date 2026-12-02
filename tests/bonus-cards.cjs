const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const PAGE = 'file://' + path.resolve(__dirname, '../dist/index.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.goto(PAGE);
  await p.evaluate(() => localStorage.setItem('symstars:cards:kawaii', '[0,3,5]'));
  await p.reload(); await p.waitForTimeout(400);
  await p.click('[data-go=bonus]'); await p.waitForTimeout(5000); await shot(p, 'b-1');
  await p.click('#bNext'); await p.waitForTimeout(6000); await shot(p, 'b-2');
  await p.click('#bNext'); await p.waitForTimeout(8000); await shot(p, 'b-3');
  await p.click('#bNext'); await p.waitForTimeout(7000); await shot(p, 'b-4');
  await p.click('#bNext'); await p.waitForTimeout(6500); await shot(p, 'b-5');
  await p.click('#bonus [data-home]'); await p.waitForTimeout(300);
  await p.click('[data-go=cards]'); await p.waitForTimeout(400); await shot(p, 'cards');
  await p.click('#cards [data-home]'); await p.waitForTimeout(300);
  await p.click('.skin-switch [data-skin=rock]'); await p.click('[data-go=bonus]'); await p.waitForTimeout(500); await p.click('#bPrev'); await p.waitForTimeout(7000); await shot(p, 'b-5r');
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
