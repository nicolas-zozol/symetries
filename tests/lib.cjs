// Helpers shared by the Playwright runs.
// enterApp: waits for "C'est parti !" active, taps it, waits for the modes home (splash removed, #hero filled).
exports.enterApp = async (page) => {
  await page.waitForFunction(() => { const b = document.querySelector('#spGo'); return !!b && !b.disabled; }, null, { timeout: 30000 });
  await page.click('#spGo');
  await page.waitForFunction(() => window.__splashDone === true && !document.getElementById('splash') && !!document.querySelector('#hero')?.children.length, null, { timeout: 20000 });
};
// unlockFamilies: 12 Atelier stars (2 each, never 3) on six polygons, enough to open every gated family in both themes.
exports.unlockFamilies = (page) => page.evaluate(() => {
  const ids = window.__app.pool().filter((f) => f.fam === 'poly').slice(0, 6).map((f) => f.id);
  window.__app.store.set('atelierStars', Object.fromEntries(ids.map((id) => [id, 2])));
});
