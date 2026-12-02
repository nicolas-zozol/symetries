// Draws the PWA icons (src/pwa/icons/*.png) from an SVG with Playwright. Run once: npm run icons.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

// 5-point star, symmetric about the vertical axis: centre (cx, cy), outer radius R
function star(cx, cy, R) {
  const pts = [];
  for (let k = 0; k < 10; k++) { const a = (-90 + k * 36) * Math.PI / 180, r = k % 2 ? R * 0.42 : R; pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`); }
  return 'M' + pts.join('L') + 'Z';
}
// scale < 1 keeps the drawing inside the safe zone of a maskable icon
function svg(scale) {
  const R = 190 * scale, cy = 256 + 14 * scale, d = star(256, cy, R), sw = 14 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8cc6"/><stop offset="1" stop-color="#a77bff"/></linearGradient>
    <clipPath id="r"><rect x="256" y="0" width="256" height="512"/></clipPath>
  </defs>
  <rect width="512" height="512" fill="url(#g)"/>
  <path d="${d}" fill="#fff" stroke="#4a1d43" stroke-width="${sw}" stroke-linejoin="round"/>
  <path d="${d}" fill="#ffd6ea" clip-path="url(#r)"/>
  <path d="${d}" fill="none" stroke="#4a1d43" stroke-width="${sw}" stroke-linejoin="round"/>
  <line x1="256" y1="${256 - 236 * scale}" x2="256" y2="${256 + 236 * scale}" stroke="#4a1d43" stroke-width="${10 * scale}" stroke-dasharray="${26 * scale} ${18 * scale}" stroke-linecap="round"/>
</svg>`;
}

const out = 'src/pwa/icons';
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage();
for (const [name, size, scale] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['icon-maskable-512', 512, 0.72], ['apple-touch-icon', 180, 0.9]]) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg(scale)}`);
  await p.screenshot({ path: `${out}/${name}.png`, omitBackground: false });
  console.log(name, size);
}
await b.close();
