// Builds dist/index.html (single autonomous file: splash first, then the app bundle as text that the
// splash starts) and the PWA files beside it: manifest, service worker, icons.
import { build, transform } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const target = ['es2020', 'safari15'];
const noClose = (s) => s.replace(/<\/script/gi, '<\\/script');

const app = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target, write: false, legalComments: 'none' });
const js = noClose(app.outputFiles[0].text);
const splashJs = noClose((await transform(readFileSync('src/splash.js', 'utf8'), { minify: true, target, define: { __PWA_URL__: JSON.stringify(pkg.config.pwaUrl) } })).code);
const css = (await transform(readFileSync('src/style.css', 'utf8') + readFileSync('src/splash.css', 'utf8'), { loader: 'css', minify: true, target })).code;

let html = readFileSync('src/index.html', 'utf8').replaceAll('%PWA_URL%', pkg.config.pwaUrl);
html = html.replace('/*CSS*/', () => css).replace('/*SPLASH_JS*/', () => splashJs).replace('/*JS*/', () => js);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);

// PWA: the cache name changes with the page, so an installed app updates at its next launch
const version = createHash('sha256').update(html).digest('hex').slice(0, 12);
writeFileSync('dist/sw.js', readFileSync('src/pwa/sw.js', 'utf8').replace('__VERSION__', version));
cpSync('src/pwa/manifest.webmanifest', 'dist/manifest.webmanifest');
cpSync('src/pwa/icons', 'dist/icons', { recursive: true });
console.log('size', (html.length / 1024).toFixed(0), 'KB', 'version', version);
