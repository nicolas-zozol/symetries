// Computes symmetry axes and centre of each figure numerically, writes src/figdata.json
import { FIGURES } from '../src/figures.js';
import { writeFileSync } from 'node:fs';

function rings(fig) {
  const r = [];
  for (const p of fig.parts) { r.push(p.outer); for (const h of p.holes) r.push(h); }
  return r;
}
function segments(fig) {
  const s = [];
  for (const ring of rings(fig)) for (let i = 0; i < ring.length; i++) s.push([ring[i], ring[(i + 1) % ring.length]]);
  return s;
}
function samplesOf(segs, ds) {
  const out = [];
  for (const [a, b] of segs) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(L / ds));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}
function centroid(segs) {
  let sx = 0, sy = 0, sl = 0;
  for (const [a, b] of segs) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); sx += ((a[0] + b[0]) / 2) * L; sy += ((a[1] + b[1]) / 2) * L; sl += L; }
  return [sx / sl, sy / sl];
}
function distSeg(p, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1]);
}
function err(samples, segs, map) {
  let m = 0;
  for (const p of samples) {
    const q = map(p);
    let d = Infinity;
    for (const [a, b] of segs) { const dd = distSeg(q, a, b); if (dd < d) d = dd; if (d < 1e-7) break; }
    if (d > m) m = d;
    if (m > 0.02) return m;
  }
  return m;
}

const out = [];
const rows = [];
for (const f of FIGURES) {
  const segs = segments(f);
  const c = centroid(segs);
  const S = samplesOf(segs, 0.02);
  const axes = [];
  for (let k = 0; k < 360; k++) {
    const th = (k * 0.5 * Math.PI) / 180;
    const ux = Math.cos(th), uy = Math.sin(th);
    const e = err(S, segs, ([x, y]) => {
      const dx = x - c[0], dy = y - c[1];
      const t = dx * ux + dy * uy;
      return [c[0] + 2 * t * ux - dx, c[1] + 2 * t * uy - dy];
    });
    if (e < 1e-6) axes.push(k * 0.5);
  }
  const eC = err(S, segs, ([x, y]) => [2 * c[0] - x, 2 * c[1] - y]);
  const hasCenter = eC < 1e-6;
  // bounding box for framing
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const ring of rings(f)) for (const [x, y] of ring) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  out.push({ id: f.id, c: c.map((v) => +v.toFixed(6)), axes, hasCenter, bb: [x0, y0, x1, y1].map((v) => +v.toFixed(4)) });
  rows.push(`${f.id.padEnd(16)} ${String(axes.length).padStart(2)} axes  [${axes.join(', ')}]  centre:${hasCenter ? 'oui' : 'non'}  c=(${c[0].toFixed(3)}, ${c[1].toFixed(3)})`);
}
console.log(rows.join('\n'));
writeFileSync(new URL('../src/figdata.json', import.meta.url), JSON.stringify(out));
