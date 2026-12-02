// Helpers shared by the Playwright runs.
// fastSplash: no 3 s minimum on the splash (set before the page loads).
exports.fastSplash = (page) => page.addInitScript(() => { window.__splashMinMs = 0; });
// splashGone: waits until the splash is removed and the app is on its home screen.
exports.splashGone = (page) => page.waitForFunction(() => window.__splashDone === true && !document.getElementById('splash') && !!document.querySelector('#hero')?.children.length, null, { timeout: 20000 });
