// Language of the browser: put at the top of the head of the default-locale page only, before anything is drawn.
// The first language of navigator.languages that has a page wins: French stays here, English goes to en/, Spanish
// to es/; none of them, French. Only on a real site, never in the claude.ai frame (one page) nor for a crawler,
// which must index this page. tools/build.mjs replaces __PAGES__ with { code: relative href } of the other locales.
(() => {
  try {
    if (window.top !== window) return;
    if (location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    if (/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent)) return;
    const pages = __PAGES__;
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (const l of langs) {
      const code = String(l).toLowerCase().split('-')[0];
      if (code === __HERE__) return;
      if (pages[code]) { location.replace(pages[code] + location.search + location.hash); return; }
    }
  } catch (e) { /* cross-origin parent: the claude.ai frame */ }
})();
