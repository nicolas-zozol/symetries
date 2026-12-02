// Service worker of the installed app: page and icons from the cache (instant start, offline),
// Google Fonts cached on first use. tools/build.mjs replaces __LOCALE__ and __VERSION__ (the page hash).
// Each locale has its page, worker and cache under its own folder: a worker only touches the caches of its locale
// and only serves its own page, the pages of the other locales come from the network or their own worker.
const CORE = 'core-__LOCALE__-__VERSION__';
const PAGE = new URL('./', self.location).pathname;
const FONTS = 'fonts-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => (k.startsWith('core-__LOCALE__-') && k !== CORE) || /^core-[0-9a-f]{12}$/.test(k)).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (r.mode === 'navigate') {
    if (u.pathname === PAGE || u.pathname === PAGE + 'index.html') e.respondWith(caches.match('./index.html', { cacheName: CORE }).then((m) => m || fetch(r)));
  } else if (u.origin === self.location.origin) {
    e.respondWith(caches.match(r, { ignoreSearch: true }).then((m) => m || fetch(r)));
  } else if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async (c) => {
      const hit = await c.match(r); if (hit) return hit;
      const res = await fetch(r);
      if (res.ok || res.type === 'opaque') c.put(r, res.clone());
      return res;
    }));
  }
});
