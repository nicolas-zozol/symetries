// Helpers shared by the Playwright runs.
// fastSplash: no 3 s minimum on the splash (set before the page loads).
exports.fastSplash = (page) => page.addInitScript(() => { window.__splashMinMs = 0; });
// splashGone: waits until the splash is removed and the app is on its home screen.
exports.splashGone = (page) => page.waitForFunction(() => window.__splashDone === true && !document.getElementById('splash') && !!document.querySelector('#hero')?.children.length, null, { timeout: 20000 });
// unlockFamilies: 12 Atelier stars (2 each, never 3) on six polygons, enough to open every gated family in both themes.
exports.unlockFamilies = (page) => page.evaluate(() => {
  const ids = window.__app.pool().filter((f) => f.fam === 'poly').slice(0, 6).map((f) => f.id);
  window.__app.store.set('atelierStars', Object.fromEntries(ids.map((id) => [id, 2])));
});
