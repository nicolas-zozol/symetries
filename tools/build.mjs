// Builds one page per locale, each a single autonomous file (splash first, then the app bundle as text that the
// splash starts), with its PWA files beside it: dist/ in French (the deliverable), dist/<code>/ for the others.
// French is the source language: tr('…') in src/*.js and [[…]] in src/index.html are French sentences, looked up in
// src/i18n/<code>.json. The build fails when a dictionary misses a sentence.
import { build, transform } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, cpSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { FIGURES, FAMILIES } from '../src/figures.js';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const target = ['es2020', 'safari15'];
const noClose = (s) => s.replace(/<\/script/gi, '<\\/script');

// ── locales: French at the root of dist/ and of the site, the others in a folder of their code
const LOCALES = pkg.config.locales;
const dirOf = (code) => (code === LOCALES[0] ? '' : code + '/');
const urlOf = (code) => pkg.config.pwaUrl + dirOf(code);
const OG = { fr: 'fr_FR', en: 'en_US', es: 'es_ES' };

// ── the French sentences to translate
const unquote = (q) => JSON.parse(q[0] === '"' ? q : '"' + q.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"') + '"');
const trKeys = (file) => [...readFileSync(file, 'utf8').matchAll(/\btr\((['"])((?:\\.|(?!\1).)*)\1/g)].map((m) => unquote(m[1] + m[2] + m[1]));
const template = readFileSync('src/index.html', 'utf8');
const htmlKeys = [...template.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1]);
const splashKeys = trKeys('src/splash.js');
const MANIFEST_KEYS = ['Symétrie Stars', 'Axes et centre de symétrie au doigt, pour la 5e.'];
const appKeys = [
  ...readdirSync('src').filter((f) => f.endsWith('.js') && f !== 'splash.js').flatMap((f) => trKeys('src/' + f)),
  ...FIGURES.flatMap((f) => [f.name, f.note]), ...Object.values(FAMILIES),
];
const KEYS = [...new Set([...appKeys, ...splashKeys, ...htmlKeys, ...MANIFEST_KEYS])];

function dictionary(code) {
  if (code === LOCALES[0]) return {};
  const dict = JSON.parse(readFileSync(`src/i18n/${code}.json`, 'utf8'));
  const missing = KEYS.filter((k) => typeof dict[k] !== 'string');
  if (missing.length) throw new Error(`src/i18n/${code}.json misses ${missing.length} sentence(s):\n` + missing.map((k) => '  ' + JSON.stringify(k)).join('\n'));
  const unused = Object.keys(dict).filter((k) => !KEYS.includes(k));
  if (unused.length) console.warn(`src/i18n/${code}.json: ${unused.length} unused sentence(s):\n` + unused.map((k) => '  ' + JSON.stringify(k)).join('\n'));
  return dict;
}
const pick = (dict, keys) => Object.fromEntries(keys.filter((k) => k in dict).map((k) => [k, dict[k]]));
const esc = (s) => s.replace(/&(?!(?:[a-z]+|#\d+);)/g, '&amp;').replace(/"/g, '&quot;');

// the dictionary of the page, as the module i18n:dict imported by src/i18n.js
const dictPlugin = (dict) => ({
  name: 'i18n-dict',
  setup(b) {
    b.onResolve({ filter: /^i18n:dict$/ }, () => ({ path: 'dict', namespace: 'i18n' }));
    b.onLoad({ filter: /.*/, namespace: 'i18n' }, () => ({ contents: JSON.stringify(dict), loader: 'json' }));
  },
});

const css = (await transform(readFileSync('src/style.css', 'utf8') + readFileSync('src/splash.css', 'utf8'), { loader: 'css', minify: true, target })).code;
const manifest = JSON.parse(readFileSync('src/pwa/manifest.webmanifest', 'utf8'));

for (const code of LOCALES) {
  const dict = dictionary(code);
  const t = (s) => dict[s] ?? s;
  const dir = 'dist/' + dirOf(code);

  const app = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target, write: false, legalComments: 'none', define: { __LOCALE__: JSON.stringify(code), __SHARE_URL__: JSON.stringify(urlOf(code)) }, plugins: [dictPlugin(dict)] });
  const js = noClose(app.outputFiles[0].text);
  const splashJs = noClose((await transform(readFileSync('src/splash.js', 'utf8'), { minify: true, target, define: { __PWA_URL__: JSON.stringify(urlOf(code)), __DICT__: JSON.stringify(pick(dict, splashKeys)) } })).code);
  // the default-locale page sends the browsers of another locale to their page
  const redirect = code !== LOCALES[0] ? '' : '<script>' + noClose((await transform(readFileSync('src/lang-redirect.js', 'utf8'), { minify: true, format: 'iife', target, define: { __HERE__: JSON.stringify(code), __PAGES__: JSON.stringify(Object.fromEntries(LOCALES.slice(1).map((c) => [c, dirOf(c)]))) } })).code).trim() + '</script>';

  const hreflang = [...LOCALES.map((c) => `<link rel="alternate" hreflang="${c}" href="${urlOf(c)}">`), `<link rel="alternate" hreflang="x-default" href="${urlOf(LOCALES[0])}">`].join('\n');
  let html = template
    .replace(/\[\[(.+?)\]\]/g, (m, k) => esc(t(k)))
    .replaceAll('%LANG%', code).replaceAll('%OG_LOCALE%', OG[code] || code).replace('%HREFLANG%', () => hreflang).replace('%LANG_REDIRECT%', () => redirect)
    .replaceAll('%PWA_URL%', urlOf(code));
  html = html.replace('/*CSS*/', () => css).replace('/*SPLASH_JS*/', () => splashJs).replace('/*JS*/', () => js);
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + 'index.html', html);

  // PWA: the cache name changes with the page, so an installed app updates at its next launch
  const version = createHash('sha256').update(html).digest('hex').slice(0, 12);
  writeFileSync(dir + 'sw.js', readFileSync('src/pwa/sw.js', 'utf8').replaceAll('__LOCALE__', code).replace('__VERSION__', version));
  writeFileSync(dir + 'manifest.webmanifest', JSON.stringify({ ...manifest, name: t(manifest.name), description: t(manifest.description), lang: code }, null, 2) + '\n');
  cpSync('src/pwa/icons', dir + 'icons', { recursive: true });
  console.log(code.padEnd(3), (html.length / 1024).toFixed(0), 'KB', 'version', version, '→', dir);
}

// sitemap of the pages, each with its alternates in every locale (declared by the robots.txt of www.robusta.build)
const alternates = [...LOCALES.map((c) => [c, urlOf(c)]), ['x-default', urlOf(LOCALES[0])]]
  .map(([h, u]) => `    <xhtml:link rel="alternate" hreflang="${h}" href="${u}"/>`).join('\n');
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LOCALES.map((c) => `  <url>\n    <loc>${urlOf(c)}</loc>\n${alternates}\n  </url>`).join('\n')}
</urlset>
`);
