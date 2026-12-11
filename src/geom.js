// Small geometry helpers shared by modes
import { FIGURES } from './figures.js';
import DATA from './figdata.json';
import { tr } from './i18n.js';

const byId = Object.fromEntries(DATA.map((d) => [d.id, d]));
export const ALL = FIGURES.map((f) => ({ ...f, ...byId[f.id], name: tr(f.name), note: tr(f.note) }));
export const fig = (id) => ALL.find((f) => f.id === id);

export const D2R = Math.PI / 180;

// A line: {p:[x,y], u:[ux,uy]} with u unit
export function lineFromPoints(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  return { p: [a[0], a[1]], u: [dx / L, dy / L] };
}
export function axisLine(f, k) {
  const t = f.axes[k] * D2R;
  return { p: [f.c[0], f.c[1]], u: [Math.cos(t), Math.sin(t)], k };
}
export function lineAngleDeg(l) {
  let a = (Math.atan2(l.u[1], l.u[0]) * 180) / Math.PI;
  a = ((a % 180) + 180) % 180;
  return a;
}
export function distPointLine(c, l) {
  return Math.abs((c[0] - l.p[0]) * l.u[1] - (c[1] - l.p[1]) * l.u[0]);
}
export function angDiff(a, b) {
  const d = Math.abs(a - b) % 180;
  return Math.min(d, 180 - d);
}
/** Index of the matched axis or -1; the figure's own tolDeg, when set, replaces the caller's. */
export function matchAxis(f, l, tolDeg = 8, tolDist = 0.11) {
  tolDeg = f.tolDeg ?? tolDeg;
  const a = lineAngleDeg(l);
  const d = distPointLine(f.c, l);
  let best = -1, bestScore = Infinity;
  f.axes.forEach((ax, k) => {
    const da = angDiff(a, ax);
    if (da <= tolDeg && d <= tolDist) {
      const s = da / tolDeg + d / tolDist;
      if (s < bestScore) { bestScore = s; best = k; }
    }
  });
  return best;
}
// centre the drawn line around the figure (projection of centroid)
export function centredLine(f, l) {
  const t = (f.c[0] - l.p[0]) * l.u[0] + (f.c[1] - l.p[1]) * l.u[1];
  return { ...l, p: [l.p[0] + t * l.u[0], l.p[1] + t * l.u[1]] };
}

export function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
