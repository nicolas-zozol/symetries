/**
 * Package tools/symmetry — axes, centre and frame of a figure, outline and drawn elements together.
 *
 * Design: ./features/peluche/figures-details/figures-details.design.md
 * Requirements: R-FIGDETAILS-21, R-FIGDETAILS-22, R-FIGDETAILS-23, R-FIGDETAILS-24
 * Design: ./features/peluche/famille-monstres/famille-monstres.design.md
 * Requirements: R-MONSTRES-82
 */
import { ELEMENT_STROKE } from '../src/figures.js';

const STEP = 0.02;
const EPS = 1e-9;

function ringsOf(fig) {
  const r = [];
  for (const p of fig.parts) { r.push(p.outer); for (const h of p.holes) r.push(h); }
  return r;
}
function ringSegments(rings) {
  const s = [];
  for (const ring of rings) for (let i = 0; i < ring.length; i++) s.push([ring[i], ring[(i + 1) % ring.length]]);
  return s;
}
function elementSegments(el) {
  const pts = el.pts, s = [];
  const n = el.closed === false ? pts.length - 1 : pts.length;
  for (let i = 0; i < n; i++) s.push([pts[i], pts[(i + 1) % pts.length]]);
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

function refuse(figureId, element, reason) {
  const e = new Error(`${figureId} élément ${element} : ${reason}`);
  e.figureId = figureId; e.element = element; e.reason = reason;
  return e;
}

function inRing(p, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function onRing(p, ring) {
  for (let i = 0; i < ring.length; i++) if (distSeg(p, ring[i], ring[(i + 1) % ring.length]) < EPS) return true;
  return false;
}
function inFill(p, fig) {
  return fig.parts.some((part) => {
    if (onRing(p, part.outer) || part.holes.some((h) => onRing(p, h))) return true;
    return inRing(p, part.outer) && !part.holes.some((h) => inRing(p, h));
  });
}
function cross(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
function properCross(a, b, c, d) {
  const d1 = cross(a, b, c), d2 = cross(a, b, d), d3 = cross(c, d, a), d4 = cross(c, d, b);
  return ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS));
}

function validate(fig, outlineSegs) {
  const palette = fig.palette || {};
  for (const v of Object.values(palette)) if (!/^#[0-9a-fA-F]{6}$/.test(v)) throw refuse(fig.id, -1, 'bad-colour');
  (fig.elements || []).forEach((el, i) => {
    const closed = el.closed !== false;
    if (el.pts.length < (closed ? 3 : 2)) throw refuse(fig.id, i, 'too-few-points');
    if (!(el.color in palette)) throw refuse(fig.id, i, 'unknown-colour');
    if (el.pts.some((p) => !inFill(p, fig))) throw refuse(fig.id, i, 'outside');
    if (closed && fig.parts.some((part) => part.holes.some((h) => h.some((q) => inRing(q, el.pts))))) throw refuse(fig.id, i, 'outside');
    for (const [a, b] of elementSegments(el)) for (const [c, d] of outlineSegs) if (properCross(a, b, c, d)) throw refuse(fig.id, i, 'outside');
  });
}

function layersOf(fig) {
  const by = new Map();
  for (const el of fig.elements || []) {
    const closed = el.closed !== false;
    const key = `${fig.palette[el.color].toLowerCase()}|${closed}|${closed ? '' : el.w ?? ELEMENT_STROKE}`;
    if (!by.has(key)) by.set(key, []);
    by.get(key).push(...elementSegments(el));
  }
  return [...by.values()];
}

/** Axes, centre and frame of the outline and the elements together. Throws a refusal naming figure, element and reason. */
export function symmetryOf(f) {
  const outline = ringSegments(ringsOf(f));
  validate(f, outline);
  const c = centroid(outline);
  const layers = [outline, ...layersOf(f)].map((segs) => ({ segs, samples: samplesOf(segs, STEP) }));
  const holds = (map) => layers.every((l) => err(l.samples, l.segs, map) < 1e-6);
  const axes = [];
  for (let k = 0; k < 360; k++) {
    const th = (k * 0.5 * Math.PI) / 180;
    const ux = Math.cos(th), uy = Math.sin(th);
    const ok = holds(([x, y]) => {
      const dx = x - c[0], dy = y - c[1];
      const t = dx * ux + dy * uy;
      return [c[0] + 2 * t * ux - dx, c[1] + 2 * t * uy - dy];
    });
    if (ok) axes.push(k * 0.5);
  }
  const hasCenter = holds(([x, y]) => [2 * c[0] - x, 2 * c[1] - y]);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const ring of ringsOf(f)) for (const [x, y] of ring) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { id: f.id, c: c.map((v) => +v.toFixed(6)), axes, hasCenter, bb: [x0, y0, x1, y1].map((v) => +v.toFixed(4)) };
}

const BLOODS = ['violet', 'rouge', 'aucun'];
/** Lines naming the figure when its blood is not violet, rouge or aucun, or its fill is not a colour of its palette. */
export function fieldErrors(f) {
  const out = [];
  if ('blood' in f && !BLOODS.includes(f.blood)) out.push(`${f.id} blood : ${JSON.stringify(f.blood)} is not violet, rouge or aucun`);
  if ('fill' in f && !(f.fill in (f.palette || {}))) out.push(`${f.id} fill : ${JSON.stringify(f.fill)} is not a colour of the palette`);
  return out;
}
