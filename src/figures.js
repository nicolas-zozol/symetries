/**
 * Package figures — the 56 figures of the symmetry game and the trial figures, with their drawn elements.
 *
 * Design: ./features/peluche/figures-details/figures-details.design.md
 * Requirements: R-FIGDETAILS-01, R-FIGDETAILS-02, R-FIGDETAILS-03, R-FIGDETAILS-04, R-FIGDETAILS-61
 * Design: ./features/peluche/famille-fruits/famille-fruits.design.md
 * Requirements: R-FRUITS-01, R-FRUITS-02, R-FRUITS-04, R-FRUITS-05, R-FRUITS-06, R-FRUITS-07, R-FRUITS-21, R-FRUITS-41
 * Design: ./features/peluche/famille-monstres/famille-monstres.design.md
 * Requirements: R-MONSTRES-01, R-MONSTRES-02, R-MONSTRES-03, R-MONSTRES-04, R-MONSTRES-21, R-MONSTRES-22, R-MONSTRES-23, R-MONSTRES-24, R-MONSTRES-25, R-MONSTRES-61
 * Design: ./features/peluche/famille-peluches/famille-peluches.design.md
 * Requirements: R-VELOURS-01, R-VELOURS-23, R-VELOURS-61
 */
// Figures for the symmetry game. Coordinates: y up, figure fits roughly in [-1,1].
// An element: { pts, color (a name of the figure's palette), closed = true, w = ELEMENT_STROKE }; figure: { palette, elements }.
// Each figure: { id, name, fam, lvl, parts:[{outer:[[x,y]...], holes:[[...]...]}], note }
// fam: poly | lettre | kawaii | rock | rosace | fruits | monstres | peluche   ·  blood: violet | rouge | aucun (absent reads violet)  ·  fill: palette name of the body (else theme colour)  ·  tolDeg: own angular tolerance
//   lvl: 1 easy, 2 medium, 3 hard

import { PLUSH_FIGURES, plushTrials } from './plush.js';

const D = Math.PI / 180;
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const regular = (n, r, a0 = 90) => Array.from({ length: n }, (_, k) => [r * Math.cos((a0 + (360 * k) / n) * D), r * Math.sin((a0 + (360 * k) / n) * D)]);
const star = (n, R, r, a0 = 90) => Array.from({ length: 2 * n }, (_, k) => { const rr = k % 2 ? r : R; const a = (a0 + (180 * k) / n) * D; return [rr * Math.cos(a), rr * Math.sin(a)]; });
const circle = (cx, cy, r, n = 48, a0 = 90) => Array.from({ length: n }, (_, k) => { const a = (a0 + (360 * k) / n) * D; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const ellipse = (a, b, n = 64) => Array.from({ length: n }, (_, k) => { const t = (2 * Math.PI * k) / n; return [a * Math.cos(t), b * Math.sin(t)]; });
const polar = (f, n = 144, a0 = 0) => Array.from({ length: n }, (_, k) => { const t = a0 + (2 * Math.PI * k) / n; const r = f(t); return [r * Math.cos(t), r * Math.sin(t)]; });
const arc = (cx, cy, r, a1, a2, n) => Array.from({ length: n + 1 }, (_, k) => { const a = (a1 + ((a2 - a1) * k) / n) * D; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
const P = (outer, holes = []) => ({ outer, holes });

function pinwheel(n, r0, r1, r2, twist) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const f = (2 * Math.PI * k) / n;
    const step = (2 * Math.PI) / n;
    pts.push([r0 * Math.cos(f), r0 * Math.sin(f)]);
    pts.push([r1 * Math.cos(f + twist * 0.15), r1 * Math.sin(f + twist * 0.15)]);
    pts.push([r2 * Math.cos(f + step * twist), r2 * Math.sin(f + step * twist)]);
  }
  return pts;
}

function hull(points) {
  const pts = points.map(([x, y]) => [+x.toFixed(9), +y.toFixed(9)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 1e-12) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 1e-12) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

function heart(s = 1, n = 96) {
  return Array.from({ length: n }, (_, k) => {
    const t = (2 * Math.PI * k) / n;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return [(x / 17) * s, ((y + 2.5) / 17) * s];
  });
}

function eight() {
  const R = 0.5, d = 0.45;
  const a = (Math.asin(d / R) * 180) / Math.PI; // 64.16
  const up = arc(0, d, R, -a, 180 + a, 40);
  const lo = arc(0, -d, R, 180 - a, 360 + a, 40);
  return [...up.slice(0, -1), ...lo.slice(0, -1)];
}

function crescent() {
  const R = 0.9, cx = 0.38, r = 0.75;
  const x = (R * R - r * r + cx * cx) / (2 * cx);
  const y = Math.sqrt(R * R - x * x);
  const aO = (Math.atan2(y, x) * 180) / Math.PI;
  const aI = (Math.atan2(y, x - cx) * 180) / Math.PI;
  const outer = arc(0, 0, R, aO, 360 - aO, 48);
  const inner = arc(cx, 0, r, 360 - aI, aI, 40);
  return shift([...outer.slice(0, -1), ...inner.slice(0, -1)], -0.15, 0);
}

function skull() {
  const top = arc(0, 0.15, 0.78, -38, 218, 52);
  const jaw = [[-0.5, -0.4], [-0.4, -0.55], [-0.4, -0.88], [0.4, -0.88], [0.4, -0.55], [0.5, -0.4]];
  const outer = [...top, ...jaw];
  const holes = [circle(-0.3, 0.12, 0.19, 32), circle(0.3, 0.12, 0.19, 32), [[0, -0.1], [-0.09, -0.3], [0.09, -0.3]]];
  return [P(outer, holes)];
}

// ───── Fruits: built in the coordinates of the reference SVGs (400 x 400, y down), brought back to [-1, 1] by px.
const px = (x, y) => [(x - 200) / 190, (215 - y) / 190];
const mx = ([x, y]) => [400 - x, y];
const bez2 = (a, b, c, n) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
const bez3 = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n, u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]; });
const ell = (cx, cy, rx, ry, n = 12, rotDeg = 0) => Array.from({ length: n }, (_, k) => {
  const t = (2 * Math.PI * k) / n, a = rotDeg * D;
  const x = rx * Math.cos(t), y = ry * Math.sin(t);
  return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
});
/** Polygon moved inward by d along its edges (mitred corners), whatever its winding. */
function inset(pts, d) {
  const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  const sgn = area > 0 ? 1 : -1;
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  return pts.map((p, i) => {
    const e1 = unit(pts[(i + pts.length - 1) % pts.length], p), e2 = unit(p, pts[(i + 1) % pts.length]);
    const n1 = [-e1[1] * sgn, e1[0] * sgn], n2 = [-e2[1] * sgn, e2[0] * sgn];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

function fraise() {
  const right = [...bez3([200, 385], [280, 350], [342, 250], [330, 175], 16), ...bez3([330, 175], [320, 120], [260, 115], [200, 128], 16).slice(1).filter((p) => p[0] >= 284)];
  const tips = [[280, 118], [240, 80], [210, 92], [200, 45]];
  const outline = [...right, ...tips, ...tips.slice(0, 3).reverse().map(mx), ...right.slice(1).reverse().map(mx)].map(([x, y]) => px(x, y));
  const star = [[200, 140], [150, 128], [120, 118], [160, 80], [190, 92], [200, 45], [210, 92], [240, 80], [280, 118], [250, 128]].map(([x, y]) => px(x, y));
  const seed = ([x, y]) => { const [a, b] = px(x, y); return { pts: ell(a, b, 6 / 190, 9 / 190), color: 'seed' }; };
  const seeds = [[200, 150], [160, 175], [240, 175], [130, 210], [200, 205], [270, 210], [165, 245], [235, 245], [140, 280], [200, 280], [260, 280], [175, 320], [225, 320], [200, 355]].map(seed);
  const [sx, sy] = px(200, 175);
  return { parts: [P(outline)], elements: [{ pts: inset(star, 0.03), color: 'leaf' }, ...seeds, { pts: ell(sx, sy, 31.9 / 190, 10 / 190, 24), color: 'shine' }] };
}

function cerises() {
  const w = 22, J = [200, 70], P1 = [230, 160], P2 = [272, 262], D_ = [272, 292];
  const stem = bez2(J, P1, P2, 40);
  const at = (t) => [2 * (1 - t) * (P1[0] - J[0]) + 2 * t * (P2[0] - P1[0]), 2 * (1 - t) * (P1[1] - J[1]) + 2 * t * (P2[1] - P1[1])];
  const side = (k, s) => { const [tx, ty] = at(k / 40); const L = Math.hypot(tx, ty); return [stem[k][0] + (-ty / L) * s, stem[k][1] + (tx / L) * s]; };
  const end = stem.findIndex((p) => Math.hypot(p[0] - D_[0], p[1] - D_[1]) <= 72) - 1;
  const inner = Array.from({ length: end + 1 }, (_, k) => side(k, w / 2));
  const outer = Array.from({ length: end + 1 }, (_, k) => side(k, -w / 2));
  const i = inner.findIndex((p) => p[0] >= 200);
  const f = (200 - inner[i - 1][0]) / (inner[i][0] - inner[i - 1][0]);
  const I = [200, inner[i - 1][1] + f * (inner[i][1] - inner[i - 1][1])];
  const chain = [I, ...inner.slice(i), ...outer.slice(6).reverse(), ...bez2(outer[6], [236, 92], [270, 70], 10).slice(1), ...bez2([270, 70], [240, 40], J, 10).slice(1)];
  const crown = [...chain, ...chain.slice(1, -1).reverse().map(mx)].map(([x, y]) => px(x, y));
  const last = stem.map((p, k) => k).filter((k) => Math.hypot(stem[k][0] - D_[0], stem[k][1] - D_[1]) >= 78).pop();
  const stemLine = stem.slice(3, last + 1).map(([x, y]) => px(x, y));
  const mirror = stemLine.map(([x, y]) => [-x, y]);
  const [rx, ry] = px(272, 292), [lx] = px(128, 292);
  return {
    parts: [P(crown), P(circle(rx, ry, 72 / 190, 48)), P(circle(lx, ry, 72 / 190, 48))],
    elements: [{ pts: inset(crown, 0.03), color: 'leaf' }, { pts: stemLine, color: 'stem', closed: false, w: 0.05 }, { pts: mirror, color: 'stem', closed: false, w: 0.05 }],
  };
}

function pasteque() {
  const R = 180 / 190, y0 = -0.03;
  const seeds = [[200, 175], [150, 160], [250, 160], [105, 145], [295, 145], [175, 210], [225, 210], [130, 195], [270, 195]].map(([x, y]) => ({ pts: ell((x - 200) / 190, (120 - y) / 190, 7 / 190, 12 / 190), color: 'seed' }));
  return {
    parts: [P(arc(0, 0, R, 180, 360, 60))],
    elements: [{ pts: arc(0, y0, 166 / 190, 180, 360, 60), color: 'band' }, { pts: arc(0, y0, 152 / 190, 180, 360, 60), color: 'flesh' }, ...seeds, { pts: ell(0, (120 - 148) / 190, 49.5 / 190, 6 / 190, 24), color: 'shine' }],
  };
}

function kiwi() {
  const A = 70 / 180, B = 52 / 180;
  const seeds = Array.from({ length: 20 }, (_, k) => {
    const t = (2 * Math.PI * k) / 20, x = A * Math.cos(t), y = B * Math.sin(t);
    return { pts: ell(x, y, 8 / 180, 4 / 180, 12, (Math.atan2(y, x) * 180) / Math.PI), color: 'seed' };
  });
  return {
    parts: [P(ellipse(172 / 180, 132 / 180, 64))],
    elements: [{ pts: ellipse(160 / 180, 120 / 180, 64), color: 'flesh' }, { pts: ellipse(48 / 180, 34 / 180, 48), color: 'core' }, ...seeds, { pts: ell(0, 0, 0.13, 0.035, 24), color: 'shine' }],
  };
}

function orange() {
  const seg = (k) => {
    const b = 90 + 36 * k;
    const arcPts = Array.from({ length: 9 }, (_, j) => { const a = (b - 15 + (30 * j) / 8) * D; return [(128 / 190) * Math.cos(a), (128 / 190) * Math.sin(a)]; });
    return { pts: [[0.084 * Math.cos(b * D), 0.084 * Math.sin(b * D)], ...arcPts], color: 'segment' };
  };
  return {
    parts: [P(circle(0, 0, 168 / 190, 120))],
    elements: [{ pts: circle(0, 0, 154 / 190, 120), color: 'pith' }, { pts: circle(0, 0, 138 / 190, 120), color: 'pith2' }, ...Array.from({ length: 10 }, (_, k) => seg(k)), { pts: circle(0, 0, 0.05, 20), color: 'shine' }],
  };
}

function banane() {
  const OUTER = [[70, 120], [60, 250], [180, 350], [330, 300]], INNER = [[336, 276], [220, 290], [120, 230], [104, 110]];
  const A = bez3(...OUTER, 32);
  const tip = bez3([330, 300], [350, 292], [352, 276], [336, 276], 8).slice(1);
  const B = bez3(...INNER, 32);
  const outline = [...A, ...tip, ...B.slice(1), [100, 66], [72, 60], [66, 100]].map(([x, y]) => px(x, y));
  const fineA = bez3(...OUTER, 1000), fineB = bez3(...INNER, 1000);
  const shine = Array.from({ length: 11 }, (_, k) => { const s = 0.12 + (0.5 * k) / 10; const a = fineA[Math.round(s * 1000)], b = fineB[Math.round((1 - s) * 1000)]; return px(a[0] * 0.35 + b[0] * 0.65, a[1] * 0.35 + b[1] * 0.65); });
  return {
    parts: [P(outline)],
    elements: [{ pts: [[80, 72], [94, 76], [94, 104], [80, 104]].map(([x, y]) => px(x, y)), color: 'stalk' }, { pts: circle(px(335, 288)[0], px(335, 288)[1], 0.03, 16), color: 'stalk' }, { pts: shine, color: 'shine', closed: false, w: 0.04 }],
  };
}

const FRUIT_NOTES = {
  fraise: "Les graines sont en miroir de part et d'autre de l'axe vertical.",
  cerises: "Deux cerises, deux queues qui se rejoignent : l'axe passe par le point d'attache.",
  pasteque: "Une demi-tranche : l'axe vertical seulement. Pas de centre, la tranche à l'envers n'est plus la même.",
  kiwi: "Comme un ovale : un axe horizontal, un vertical, et le centre au cœur du fruit.",
  orange: "10 quartiers : 10 axes, et un centre car 10 est pair.",
  banane: "Piège : elle a l'air régulière, mais aucun pliage ne marche.",
};
const white = '#ffffff';
const FRUITS = [
  { id: 'f-fraise', name: 'Fraise', lvl: 1, fill: 'body', palette: { body: '#f2223f', leaf: '#3fbf5f', seed: '#ffe27a', shine: white }, ...fraise(), note: FRUIT_NOTES.fraise },
  { id: 'f-cerises', name: 'Cerises', lvl: 1, fill: 'body', palette: { body: '#d3002c', leaf: '#4fc45f', stem: '#5c8f2a' }, ...cerises(), note: FRUIT_NOTES.cerises },
  { id: 'f-pasteque', name: 'Pastèque (demi-tranche)', lvl: 1, fill: 'rind', palette: { rind: '#2f9e44', band: '#c8f2b0', flesh: '#ff3b5c', seed: '#2b1a12', shine: white }, ...pasteque(), note: FRUIT_NOTES.pasteque },
  { id: 'f-kiwi', name: 'Kiwi (tranche)', lvl: 2, fill: 'skin', palette: { skin: '#7a5a2b', flesh: '#8ccf2a', core: '#f4f7d2', seed: '#1d1408', shine: white }, ...kiwi(), note: FRUIT_NOTES.kiwi },
  { id: 'f-banane', name: 'Banane', lvl: 2, fill: 'body', palette: { body: '#ffd21f', stalk: '#5a3b12', shine: white }, ...banane(), note: FRUIT_NOTES.banane },
  { id: 'f-orange', name: "Tranche d'orange", lvl: 3, fill: 'peel', tolDeg: 4, palette: { peel: '#ff8a00', pith: '#ffe9c2', pith2: '#fff6e3', segment: '#ffa21f', shine: white }, ...orange(), note: FRUIT_NOTES.orange },
].map((f) => ({ fam: 'fruits', ...f }));

// Monsters are drawn in the 400 x 400 coordinates of the fruits (y down), mirrored by mx or turned by turn.
const px2 = (pts) => pts.map(([x, y]) => px(x, y));
const turn = ([x, y]) => [400 - x, 400 - y];
const pcircle = (cx, cy, r, n = 24) => px2(circle(cx, cy, r, n));
const pell = (cx, cy, rx, ry, n = 12) => px2(ell(cx, cy, rx, ry, n));
const line = (pts, color, w) => ({ pts: px2(pts), color, closed: false, w: w / 190 });
const shape = (pts, color) => ({ pts: px2(pts), color });
/** Right half of an outline (from the axis, top, to the axis or beside it, bottom) closed with its exact mirror. */
function mirrorClose(chain) {
  const m = chain.slice().reverse().map(mx);
  if (chain[chain.length - 1][0] === 200) m.shift();
  if (chain[0][0] === 200) m.pop();
  return [...chain, ...m];
}
/** Rounded rectangle, corners sampled alike so the four quarters mirror each other. */
const roundRect = (x0, y0, x1, y1, r, n) => [[x1 - r, y0 + r, 270, 360], [x1 - r, y1 - r, 0, 90], [x0 + r, y1 - r, 90, 180], [x0 + r, y0 + r, 180, 270]]
  .flatMap(([cx, cy, a1, a2]) => Array.from({ length: n + 1 }, (_, k) => { const a = (a1 + ((a2 - a1) * k) / n) * D; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }));

function chauveSouris() {
  const chain = [[200, 146], [212, 130], [236, 102], [238, 140],
    ...bez2([238, 140], [300, 100], [380, 130], 10).slice(1), ...bez2([380, 130], [340, 160], [350, 210], 8).slice(1),
    ...bez2([350, 210], [310, 190], [290, 230], 8).slice(1), ...bez2([290, 230], [260, 200], [230, 250], 8).slice(1),
    ...bez2([230, 250], [215, 230], [200, 262], 8).slice(1)];
  const fang = [[188, 192], [193, 204], [198, 192]];
  return {
    parts: [P(px2(mirrorClose(chain)))],
    elements: [{ pts: pell(184, 168, 9, 7), color: 'eye' }, { pts: pell(216, 168, 9, 7), color: 'eye' }, shape(fang, 'fang'), shape(fang.map(mx), 'fang')],
  };
}

function citrouille() {
  const N = 60;
  const body = Array.from({ length: N }, (_, k) => {
    if (k === N - 1) return [200, 347];
    const th = 0.12 + ((Math.PI - 0.12) * k) / (N - 1), r = 1 - 0.06 * (1 - Math.cos(8 * th)) / 2;
    return [200 + Math.sin(th) * 165 * r, 222 - Math.cos(th) * 125 * r];
  });
  const eye = [[120, 180], [170, 160], [160, 206]];
  const smile = [...bez2([110, 262], [150, 250], [190, 262], 8), [205, 248], [220, 268], ...bez2([220, 268], [262, 250], [300, 232], 8).slice(1),
    ...bez2([300, 232], [296, 300], [200, 316], 10).slice(1), ...bez2([200, 316], [120, 312], [110, 262], 10).slice(1, -1)];
  return {
    parts: [P(px2(mirrorClose([[200, 48], [210, 50], [214, 92], ...body])))],
    elements: [shape([[192, 56], [208, 56], [211, 92], [189, 92]], 'stem'), shape(eye, 'yellow'), shape(eye.map(mx), 'yellow'), shape(smile, 'yellow')],
  };
}

function rapiece() {
  const A = bez3([200, 78], [300, 78], [334, 150], [326, 230], 20);
  const B = bez3([326, 230], [320, 310], [270, 356], [200, 356], 20).slice(1);
  const ball = Array.from({ length: 15 }, (_, k) => { const a = (130 + (280 * k) / 14) * D; return [262 + 12 * Math.cos(a), 36 + 12 * Math.sin(a)]; });
  const brow = [...bez2([124, 190], [155, 172], [186, 190], 8), [186, 196], ...bez2([186, 196], [155, 184], [124, 196], 8).slice(1)];
  const stalk = [[257, 50], [267, 50], [268, 76], [256, 76]];
  const fang = [[170, 304.3], [176, 318], [182, 306.7]];
  const ticks = [[112, 146], [134, 140], [156, 134], [178, 128], [200, 122], [222, 128], [244, 134], [266, 140], [288, 146]].map(([x, y]) => line([[x, y], [x, y + 14]], 'ink', 4));
  return {
    parts: [P(px2(mirrorClose([...A.slice(0, 5), ...ball, ...A.slice(6), ...B])))],
    elements: [
      { pts: pcircle(262, 36, 9.5, 16), color: 'spark' }, { pts: pcircle(138, 36, 9.5, 16), color: 'spark' },
      shape(stalk, 'metal'), shape(stalk.map(mx), 'metal'),
      line(bez2([96, 150], [200, 120], [304, 150], 16), 'ink', 4), ...ticks,
      { pts: pcircle(155, 208, 30, 32), color: 'sclera' }, { pts: pcircle(245, 208, 30, 32), color: 'sclera' },
      { pts: pcircle(155, 214, 13, 24), color: 'iris' }, { pts: pcircle(245, 214, 13, 24), color: 'iris' },
      { pts: pcircle(155, 214, 6, 16), color: 'ink' }, { pts: pcircle(245, 214, 6, 16), color: 'ink' },
      { pts: pcircle(150, 208, 3.5, 12), color: 'white' }, { pts: pcircle(250, 208, 3.5, 12), color: 'white' },
      shape(brow, 'brow'), shape(brow.map(mx), 'brow'), { pts: pell(200, 258, 9, 6), color: 'brow' },
      line(bez2([146, 296], [200, 320], [254, 296], 16), 'ink', 6), shape(fang, 'white'), shape(fang.map(mx), 'white'),
    ],
  };
}
const SCAR = () => [line([[232, 236], [298, 292]], 'scar', 6), ...[[238, 254], [251, 265], [264, 276], [277, 287]].map(([x, y]) => line([[x, y], [x + 14, y - 14]], 'ink', 4))];

function valet() {
  const face = [[142, 108], [258, 108], [262, 170], ...bez2([262, 170], [200, 206], [138, 170], 16).slice(1)];
  const collar = [[118, 200], [130, 176], ...bez2([130, 176], [200, 212], [270, 176], 16).slice(1), [282, 200]];
  const head = [
    { pts: [[150, 62], [170, 92], [200, 58], [230, 92], [250, 62], [252, 108], [148, 108]], color: 'crown' },
    { pts: face, color: 'face' },
    { pts: [[142, 108], [172, 108], ...bez2([172, 108], [160, 150], [142, 160], 8).slice(1)], color: 'hair' },
    { pts: ell(178, 138, 11, 8), color: 'ink' }, { pts: ell(222, 138, 11, 8), color: 'ink' },
    { pts: circle(181, 136, 3, 12), color: 'glint' }, { pts: circle(225, 136, 3, 12), color: 'glint' },
    { pts: bez2([186, 166], [200, 174], [214, 166], 8), color: 'ink', closed: false, w: 4 / 190 },
    { pts: [[190, 168], [194, 177], [198, 169]], color: 'white' },
    { pts: collar, color: 'red' },
    { pts: [[262, 124], [298, 96]], color: 'blade', closed: false, w: 7 / 190 }, { pts: [[298, 96], [312, 78], [308, 100]], color: 'blade' },
    { pts: [[96, 60], [106, 72], [96, 84], [86, 72]], color: 'red' },
  ];
  const turned = head.map((e) => ({ ...e, pts: e.pts.map(turn) }));
  const frame = roundRect(84, 34, 316, 366, 12, 6);
  const px_ = (e) => ({ ...e, pts: px2(e.pts) });
  return {
    parts: [P(px2(roundRect(70, 20, 330, 380, 22, 8)))],
    elements: [{ pts: px2([...frame, frame[0]]), color: 'red', closed: false, w: 2 / 190 }, ...head.map(px_), ...turned.map(px_),
      line([[84, 236], [316, 164]], 'ink', 3)],
  };
}

function cerveau() {
  const H = bez2([280, 312], [240, 336], [204, 312], 10);
  const chain = [[200, 84], [204, 70], ...bez2([204, 70], [280, 50], [316, 110], 12).slice(1), ...bez2([316, 110], [356, 150], [338, 220], 10).slice(1),
    ...bez2([338, 220], [340, 290], [280, 312], 10).slice(1), ...H.slice(1, 8), ...bez2(H[7], [214, 350], [214, 372], 8).slice(1)];
  const sulci = [
    [...bez2([190, 90], [150, 100], [160, 130], 8), ...bez2([160, 130], [120, 128], [118, 160], 8).slice(1)],
    [...bez2([188, 150], [150, 150], [150, 180], 8), ...bez2([150, 180], [118, 186], [112, 220], 8).slice(1)],
    [...bez2([190, 210], [160, 215], [166, 245], 8), ...bez2([166, 245], [130, 250], [128, 280], 8).slice(1)],
    bez2([150, 110], [130, 90], [100, 120], 8),
    bez2([120, 250], [100, 250], [96, 220], 8),
  ];
  return {
    parts: [P(px2(mirrorClose(chain)))],
    elements: [...sulci.flatMap((s) => [line(s, 'sulcus', 7), line(s.map(mx), 'sulcus', 7)]), line([[200, 84], [200, 300]], 'ink', 4), shape([[190, 336], [210, 336], [210, 366], [190, 366]], 'stem')],
  };
}

const MONSTRE_NOTES = {
  bat: "Ailes, yeux et crocs sont en miroir : un seul axe, vertical. Pas de centre, la tête en bas n'est plus la même.",
  citrouille: "Piège : la tige et les yeux sont en miroir, mais le sourire est de travers. Zéro axe, pas de centre.",
  rapiece: "Tête, coutures, antennes et yeux sont en miroir : un seul axe vertical. Pas de centre.",
  balafre: "Même silhouette que le rapiécé, mais la balafre n'est que sur une joue : plus aucun axe. Pas de centre.",
  valet: "Comme une carte : une tête en haut, la même à l'envers en bas. Aucun axe, mais le demi-tour la laisse identique : un centre.",
  cerveau: "Les deux hémisphères sont en miroir : un axe vertical. Le haut et le bas diffèrent : pas d'axe horizontal, pas de centre.",
};
const ink = '#0b0b10';
const RAPIECE = rapiece();
const RAPIECE_PALETTE = { body: '#7cc2b4', spark: '#ffd23f', metal: '#8a8f99', ink, sclera: '#fff8d0', iris: '#6b1d8a', white, brow: '#3c5a66' };
const MONSTRES = [
  { id: 'm-bat', name: 'Chauve-souris', lvl: 1, fill: 'body', blood: 'violet', palette: { body: '#2a1a3a', eye: '#ffd23f', fang: white }, ...chauveSouris(), note: MONSTRE_NOTES.bat },
  { id: 'm-citrouille', name: 'Citrouille tordue', lvl: 2, fill: 'body', blood: 'aucun', palette: { body: '#ff7a1a', stem: '#3d5a1f', yellow: '#ffd23f' }, ...citrouille(), note: MONSTRE_NOTES.citrouille },
  { id: 'm-rapiece', name: 'Le rapiécé', lvl: 2, fill: 'body', blood: 'violet', palette: RAPIECE_PALETTE, ...RAPIECE, note: MONSTRE_NOTES.rapiece },
  { id: 'm-balafre', name: 'Le rapiécé balafré', lvl: 3, fill: 'body', blood: 'violet', palette: { ...RAPIECE_PALETTE, scar: '#5a1a6e' }, parts: RAPIECE.parts, elements: [...RAPIECE.elements, ...SCAR()], note: MONSTRE_NOTES.balafre },
  { id: 'm-valet', name: 'Valet de crocs', lvl: 3, fill: 'card', blood: 'rouge', palette: { card: '#f4efe4', red: '#b8101e', crown: '#ffd23f', face: '#d8d0e8', hair: '#15151c', ink, glint: '#ff2a3c', white, blade: '#c9c9d6' }, ...valet(), note: MONSTRE_NOTES.valet },
  { id: 'm-cerveau', name: 'Le cerveau', lvl: 3, fill: 'body', blood: 'violet', palette: { body: '#e889b6', sulcus: '#7a2a5c', ink, stem: '#c76a9a' }, ...cerveau(), note: MONSTRE_NOTES.cerveau },
].map((f) => ({ fam: 'monstres', ...f }));

export const FIGURES = [
  // ───── Polygones
  { id: 'tri-iso', name: 'Triangle isocèle', fam: 'poly', lvl: 1, parts: [P([[-0.65, -0.75], [0.65, -0.75], [0, 0.95]])],
    note: "Un triangle isocèle a un seul axe : la médiatrice de sa base, qui passe par le sommet principal." },
  { id: 'tri-equi', name: 'Triangle équilatéral', fam: 'poly', lvl: 1, parts: [P(regular(3, 1.0))],
    note: "Ses 3 axes passent chacun par un sommet et le milieu du côté opposé. Pas de centre : un demi-tour le retourne pointe en bas." },
  { id: 'tri-qcq', name: 'Triangle rectangle', fam: 'poly', lvl: 2, parts: [P([[-0.75, -0.65], [0.85, -0.65], [-0.75, 0.75]])],
    note: "Ses côtés sont tous différents : aucun pliage ne superpose les deux moitiés. Zéro axe, zéro centre." },
  { id: 'carre', name: 'Carré', fam: 'poly', lvl: 1, parts: [P([[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]])],
    note: "4 axes : les 2 médiatrices des côtés et les 2 diagonales. Son centre de symétrie est le point où se croisent les diagonales." },
  { id: 'rectangle', name: 'Rectangle', fam: 'poly', lvl: 1, parts: [P([[-0.95, -0.55], [0.95, -0.55], [0.95, 0.55], [-0.95, 0.55]])],
    note: "2 axes : les médiatrices de ses côtés. Piège classique : les diagonales ne sont PAS des axes. Centre : l'intersection des diagonales." },
  { id: 'losange', name: 'Losange', fam: 'poly', lvl: 2, parts: [P([[0, -0.98], [0.62, 0], [0, 0.98], [-0.62, 0]])],
    note: "2 axes : ses diagonales. Centre : leur point d'intersection." },
  { id: 'parallelo', name: 'Parallélogramme', fam: 'poly', lvl: 2, parts: [P([[-0.95, -0.5], [0.45, -0.5], [0.95, 0.5], [-0.45, 0.5]])],
    note: "Le grand piège : aucun axe ! Mais un centre de symétrie, l'intersection de ses diagonales. C'est la propriété clé du parallélogramme en 5e." },
  { id: 'trapeze', name: 'Trapèze isocèle', fam: 'poly', lvl: 2, parts: [P([[-0.95, -0.5], [0.95, -0.5], [0.5, 0.5], [-0.5, 0.5]])],
    note: "1 axe : la médiatrice commune de ses deux bases parallèles. Pas de centre." },
  { id: 'cerf-volant', name: 'Cerf-volant', fam: 'poly', lvl: 2, parts: [P([[0, 0.98], [0.62, 0.25], [0, -0.98], [-0.62, 0.25]])],
    note: "1 axe : la grande diagonale. La petite n'est pas un axe car le haut et le bas n'ont pas la même longueur." },
  { id: 'pentagone', name: 'Pentagone régulier', fam: 'poly', lvl: 2, parts: [P(regular(5, 0.98))],
    note: "Un polygone régulier à n côtés a n axes : ici 5. Avec un nombre impair de côtés, chaque axe va d'un sommet au milieu du côté opposé. Pas de centre." },
  { id: 'hexagone', name: 'Hexagone régulier', fam: 'poly', lvl: 2, parts: [P(regular(6, 0.98, 0))],
    note: "6 axes : 3 passent par des sommets opposés, 3 par des milieux de côtés opposés. Nombre pair de côtés, donc un centre." },
  { id: 'octogone', name: 'Octogone régulier', fam: 'poly', lvl: 3, parts: [P(regular(8, 0.98, 22.5))],
    note: "8 côtés, 8 axes, et un centre. La règle des polygones réguliers marche à tous les coups." },

  // ───── Lettres et chiffres
  { id: 'A', name: 'Lettre A', fam: 'lettre', lvl: 1,
    parts: [P([[-0.8, -0.9], [-0.46, -0.9], [-0.322, -0.5], [0.322, -0.5], [0.46, -0.9], [0.8, -0.9], [0.18, 0.9], [-0.18, 0.9]], [[[-0.219, -0.2], [0.219, -0.2], [0, 0.437]]])],
    note: "1 axe vertical. Pas de centre : à l'envers, le A ne ressemble plus à un A." },
  { id: 'H', name: 'Lettre H', fam: 'lettre', lvl: 1,
    parts: [P([[-0.7, -0.9], [-0.38, -0.9], [-0.38, -0.16], [0.38, -0.16], [0.38, -0.9], [0.7, -0.9], [0.7, 0.9], [0.38, 0.9], [0.38, 0.16], [-0.38, 0.16], [-0.38, 0.9], [-0.7, 0.9]])],
    note: "2 axes, vertical et horizontal. Quand une figure a deux axes perpendiculaires, leur point de croisement est un centre de symétrie." },
  { id: 'T', name: 'Lettre T', fam: 'lettre', lvl: 1,
    parts: [P([[-0.75, 0.9], [-0.75, 0.58], [-0.16, 0.58], [-0.16, -0.9], [0.16, -0.9], [0.16, 0.58], [0.75, 0.58], [0.75, 0.9]])],
    note: "1 axe vertical, pas de centre." },
  { id: 'E', name: 'Lettre E', fam: 'lettre', lvl: 1,
    parts: [P([[-0.6, -0.9], [0.6, -0.9], [0.6, -0.58], [-0.28, -0.58], [-0.28, -0.16], [0.4, -0.16], [0.4, 0.16], [-0.28, 0.16], [-0.28, 0.58], [0.6, 0.58], [0.6, 0.9], [-0.6, 0.9]])],
    note: "1 axe… horizontal ! On cherche souvent à la verticale par réflexe." },
  { id: 'M', name: 'Lettre M', fam: 'lettre', lvl: 1,
    parts: [P([[-0.8, -0.9], [-0.48, -0.9], [-0.48, 0.3], [0, -0.3], [0.48, 0.3], [0.48, -0.9], [0.8, -0.9], [0.8, 0.9], [0.5, 0.9], [0, 0.25], [-0.5, 0.9], [-0.8, 0.9]])],
    note: "1 axe vertical. Retournée par un demi-tour, elle devient un W : pas de centre." },
  { id: 'X', name: 'Lettre X', fam: 'lettre', lvl: 2,
    parts: [P([[-0.75, 0.9], [-0.4, 0.9], [0, 0.274], [0.4, 0.9], [0.75, 0.9], [0.175, 0], [0.75, -0.9], [0.4, -0.9], [0, -0.274], [-0.4, -0.9], [-0.75, -0.9], [-0.175, 0]])],
    note: "2 axes (vertical et horizontal) et un centre. Les branches ne sont pas des axes : le X est plus haut que large." },
  { id: 'N', name: 'Lettre N', fam: 'lettre', lvl: 2,
    parts: [P([[-0.7, -0.9], [-0.38, -0.9], [-0.38, 0.35], [0.38, -0.9], [0.7, -0.9], [0.7, 0.9], [0.38, 0.9], [0.38, -0.35], [-0.38, 0.9], [-0.7, 0.9]])],
    note: "Aucun axe, mais un centre : fais-lui faire un demi-tour, il reste un N." },
  { id: 'Z', name: 'Lettre Z', fam: 'lettre', lvl: 2,
    parts: [P([[-0.7, 0.9], [0.7, 0.9], [0.7, 0.6], [-0.25, -0.6], [0.7, -0.6], [0.7, -0.9], [-0.7, -0.9], [-0.7, -0.6], [0.25, 0.6], [-0.7, 0.6]])],
    note: "Comme le N : zéro axe, un centre. Le demi-tour, c'est la symétrie centrale du programme de 5e." },
  { id: '8', name: 'Chiffre 8', fam: 'lettre', lvl: 2, parts: [P(eight(), [circle(0, 0.45, 0.22, 48, 0), circle(0, -0.45, 0.22, 48, 0)])],
    note: "2 axes et un centre, comme le H." },
  { id: '0', name: 'Chiffre 0', fam: 'lettre', lvl: 1, parts: [P(ellipse(0.62, 0.92, 72), [ellipse(0.32, 0.6, 72)])],
    note: "Un ovale a 2 axes (pas une infinité comme le cercle) et un centre." },

  // ───── Formes kawaii
  { id: 'coeur', name: 'Cœur', fam: 'kawaii', lvl: 1, parts: [P(heart(1.05))], note: "1 axe vertical. Pas de centre : un cœur à l'envers, ce n'est plus un cœur." },
  { id: 'etoile5', name: 'Étoile', fam: 'kawaii', lvl: 2, parts: [P(star(5, 1.0, 0.42))], note: "5 branches, 5 axes. Chaque axe passe par une pointe et par le creux opposé. Pas de centre." },
  { id: 'fleur', name: 'Fleur à 6 pétales', fam: 'kawaii', lvl: 2, parts: [P(polar((t) => 0.62 + 0.34 * Math.cos(6 * t), 144), [circle(0, 0, 0.2, 48, 0)])],
    note: "6 axes : 3 passent par des pétales, 3 entre les pétales. Et un centre." },
  { id: 'papillon', name: 'Papillon', fam: 'kawaii', lvl: 1,
    parts: [P(polar((t) => 0.16 + 0.82 * Math.abs(Math.sin(2 * t)) ** 0.55 * (0.78 + 0.22 * Math.sin(t)), 144, Math.PI / 2), [circle(-0.42, 0.42, 0.1, 32, 0), circle(0.42, 0.42, 0.1, 32, 0)])],
    note: "1 axe vertical : le corps du papillon. Ses ailes du haut sont plus grandes que celles du bas, donc pas d'axe horizontal." },
  { id: 'lune', name: 'Croissant de lune', fam: 'kawaii', lvl: 2, parts: [P(crescent())], note: "1 axe… horizontal ! Pas de centre." },
  { id: 'couronne', name: 'Couronne', fam: 'kawaii', lvl: 1, parts: [P([[-0.85, -0.6], [0.85, -0.6], [0.85, 0.55], [0.45, 0.05], [0, 0.78], [-0.45, 0.05], [-0.85, 0.55]])], note: "1 axe vertical." },
  { id: 'noeud', name: 'Nœud', fam: 'kawaii', lvl: 2, parts: [P([[-0.95, 0.6], [-0.18, 0.2], [0.18, 0.2], [0.95, 0.6], [0.95, -0.6], [0.18, -0.2], [-0.18, -0.2], [-0.95, -0.6]])],
    note: "2 axes (vertical et horizontal) et un centre." },

  // ───── Formes rock
  { id: 'eclair', name: 'Éclair', fam: 'rock', lvl: 3, parts: [P([[-0.1, 0.95], [0.55, 0.95], [0.15, 0.18], [0.5, 0.18], [0.1, -0.95], [-0.55, -0.95], [-0.15, -0.18], [-0.5, -0.18]])],
    note: "Aucun axe… mais un centre ! Un demi-tour autour de son milieu redonne exactement le même éclair." },
  { id: 'mediator', name: 'Médiator', fam: 'rock', lvl: 1, parts: [P(hull([...circle(0, -0.66, 0.24, 72), ...circle(-0.46, 0.32, 0.46, 72), ...circle(0.46, 0.32, 0.46, 72)]))],
    note: "1 axe vertical. Il est arrondi comme un triangle, mais allongé vers la pointe : un seul axe." },
  { id: 'guitare', name: 'Guitare Flying V', fam: 'rock', lvl: 1,
    parts: [P([[-0.16, 0.95], [0.16, 0.95], [0.16, 0.7], [0.06, 0.65], [0.06, 0.1], [0.8, -0.7], [0.58, -0.93], [0, -0.38], [-0.58, -0.93], [-0.8, -0.7], [-0.06, 0.1], [-0.06, 0.65], [-0.16, 0.7]])],
    note: "1 axe vertical : le manche." },
  { id: 'crane', name: 'Crâne', fam: 'rock', lvl: 1, parts: skull(), note: "1 axe vertical. Les yeux sont symétriques l'un de l'autre." },
  { id: 'etoile4', name: 'Étoile à 4 branches', fam: 'rock', lvl: 2, parts: [P(star(4, 1.0, 0.3))], note: "4 axes : 2 par les pointes, 2 entre les pointes. Et un centre." },
  { id: 'ampli', name: 'Ampli', fam: 'rock', lvl: 2,
    parts: [P([[-0.7, -0.9], [0.7, -0.9], [0.7, 0.9], [-0.7, 0.9]], [circle(0, -0.25, 0.45, 48), circle(-0.4, 0.62, 0.09, 24), circle(0, 0.62, 0.09, 24), circle(0.4, 0.62, 0.09, 24)])],
    note: "Le rectangle seul aurait 2 axes, mais les boutons en haut cassent l'axe horizontal : il en reste 1." },

  // ───── Rosaces et frises
  { id: 'rosace3', name: 'Rosace trilobée', fam: 'rosace', lvl: 2, parts: [P(polar((t) => 0.64 + 0.32 * Math.cos(3 * (t - Math.PI / 2)), 144), [circle(0, 0, 0.18, 48)])],
    note: "3 lobes, 3 axes. Pas de centre : un nombre impair de lobes ne survit pas au demi-tour." },
  { id: 'rosace4', name: 'Rosace à 4 pétales', fam: 'rosace', lvl: 2, parts: [P(polar((t) => 0.58 + 0.38 * Math.cos(4 * t), 144))], note: "4 axes et un centre." },
  { id: 'rosace8', name: 'Rosace à 8 pétales', fam: 'rosace', lvl: 3, parts: [P(polar((t) => 0.7 + 0.25 * Math.cos(8 * t), 192), [circle(0, 0, 0.25, 64, 0)])], note: "8 pétales, 8 axes, un centre." },
  { id: 'rosace6', name: 'Rosace à 6 trous', fam: 'rosace', lvl: 3, parts: [P(circle(0, 0, 0.95, 96, 0), [...Array.from({ length: 6 }, (_, k) => circle(0.55 * Math.cos((k * 60) * D), 0.55 * Math.sin((k * 60) * D), 0.2, 24, k * 60)), circle(0, 0, 0.2, 24, 0)])],
    note: "Le disque seul aurait une infinité d'axes, mais les 6 trous n'en laissent que 6. Et un centre." },
  { id: 'moulin', name: 'Moulin à vent', fam: 'rosace', lvl: 3, parts: [P(pinwheel(4, 0.2, 0.98, 0.55, 0.62))],
    note: "Piège ! Il tourne, mais aucun pliage ne marche : zéro axe. Par contre un demi-tour le laisse identique : un centre." },
  { id: 'triskel', name: 'Hélice à 3 pales', fam: 'rosace', lvl: 3, parts: [P(pinwheel(3, 0.2, 0.98, 0.42, 0.42))],
    note: "Zéro axe, et pas de centre non plus : il faut un tiers de tour pour la retrouver, pas un demi-tour." },
  { id: 'frise-chevrons', name: 'Frise de chevrons', fam: 'rosace', lvl: 2,
    parts: [-0.62, 0, 0.62].map((dx) => P(shift([[-0.3, 0.5], [0.0, 0.5], [0.3, 0], [0.0, -0.5], [-0.3, -0.5], [0.0, 0]], dx, 0))),
    note: "1 axe horizontal. Les chevrons pointent tous à droite : pas d'axe vertical, pas de centre." },
  { id: 'frise-triangles', name: 'Frise ▲▼▲', fam: 'rosace', lvl: 3,
    parts: [P([[-0.95, -0.4], [-0.35, -0.4], [-0.65, 0.4]]), P([[-0.3, 0.4], [0.3, 0.4], [0, -0.4]]), P([[0.35, -0.4], [0.95, -0.4], [0.65, 0.4]])],
    note: "1 axe vertical. Un demi-tour donnerait ▼▲▼ : pas de centre." },
  { id: 'frise-losanges', name: 'Frise de losanges', fam: 'rosace', lvl: 2,
    parts: [-0.64, 0, 0.64].map((dx) => P(shift([[0, -0.45], [0.3, 0], [0, 0.45], [-0.3, 0]], dx, 0))),
    note: "2 axes et un centre : le losange du milieu sert de pivot." },

  ...FRUITS,
  ...MONSTRES,
  ...PLUSH_FIGURES,
];

export const FAMILIES = {
  poly: 'Polygones',
  lettre: 'Lettres et chiffres',
  kawaii: 'Formes kawaii',
  rock: 'Formes rock',
  rosace: 'Rosaces et frises',
  fruits: 'Fruits',
  monstres: 'Monstres',
  peluche: 'Peluches',
};

/** Family tied to one theme; a family absent here shows in both themes. */
export const FAMILY_SKIN = { kawaii: 'kawaii', fruits: 'kawaii', rock: 'rock', monstres: 'rock', peluche: 'kawaii' };

/** Default stroke width of an open element. */
export const ELEMENT_STROKE = 0.03;

// ───── Figures d'essai : hors jeu, lues par tools/ et tests/ seulement (jamais par geom.js ni les modes).
const egg = (a, b, n = 64) => Array.from({ length: n }, (_, k) => { const t = (2 * Math.PI * k) / n; return [a * Math.cos(t) * (1 + 0.2 * Math.sin(t)), b * Math.sin(t)]; });
const EPAL = { eye: '#2b1b2e', tear: '#4da3ff', seed: '#6b3f1d', orange: '#ff8a3d', grey: '#9aa0a6', pink: '#ff4f9a' };
const eyes = (r1, r2, color = 'eye') => [{ pts: circle(-0.35, 0.1, r1, 24), color }, { pts: circle(0.35, 0.1, r2, 24), color }];
const smile = { pts: arc(0, -0.1, 0.3, 200, 340, 12), color: 'eye', closed: false };
const bean = [[-0.2, 0], [-0.05, 0.12], [0.15, 0.1], [0.22, -0.03], [0.05, -0.08], [-0.1, -0.02]];
const diamond = (cx, cy, r) => [[cx, cy + r], [cx + r, cy], [cx, cy - r], [cx - r, cy]];
const drop = (cx, cy) => [[cx, cy + 0.12], [cx + 0.06, cy], [cx, cy - 0.06], [cx - 0.06, cy]];
const whisker = (sx, w) => ({ pts: [[sx * 0.5, -0.05], [sx * 0.8, -0.12]], color: 'eye', closed: false, w });

/** Out-of-game figures with their expected axes and centre, read by tools/ and tests/ only. */
export const TRIAL_FIGURES = [
  { id: 'essai-mochi-yeux', name: 'Essai : mochi, yeux et bouche', parts: [P(ellipse(0.9, 0.6))], palette: EPAL,
    elements: [...eyes(0.1, 0.1), smile], expect: { axes: [90], hasCenter: false } },
  { id: 'essai-yeux-types', name: 'Essai : deux types d\'yeux', parts: [P(ellipse(0.9, 0.6))], palette: EPAL,
    elements: [{ pts: circle(-0.35, 0.1, 0.1, 24), color: 'eye' }, { pts: diamond(0.35, 0.1, 0.1), color: 'eye' }], expect: { axes: [], hasCenter: false } },
  { id: 'essai-yeux-inegaux', name: 'Essai : un œil un peu plus grand', parts: [P(ellipse(0.9, 0.6))], palette: EPAL,
    elements: eyes(0.1, 0.105), expect: { axes: [], hasCenter: false } },
  { id: 'essai-larme', name: 'Essai : une seule larme', parts: [P(ellipse(0.9, 0.6))], palette: EPAL,
    elements: [...eyes(0.1, 0.1), { pts: drop(-0.35, -0.12), color: 'tear' }], expect: { axes: [], hasCenter: false } },
  { id: 'essai-graine', name: 'Essai : graine haricot centrée', parts: [P(egg(0.8, 0.6))], palette: EPAL,
    elements: [{ pts: bean, color: 'seed' }], expect: { axes: [], hasCenter: false } },
  { id: 'essai-taches-couleurs', name: 'Essai : taches orange et grise', parts: [P(egg(0.8, 0.6))], palette: EPAL,
    elements: [{ pts: circle(-0.35, 0.2, 0.12, 24), color: 'orange' }, { pts: circle(0.35, 0.2, 0.12, 24), color: 'grey' }], expect: { axes: [], hasCenter: false } },
  { id: 'essai-taches-memes', name: 'Essai : deux taches orange', parts: [P(egg(0.8, 0.6))], palette: EPAL,
    elements: [{ pts: circle(-0.35, 0.2, 0.12, 24), color: 'orange' }, { pts: circle(0.35, 0.2, 0.12, 24), color: 'orange' }], expect: { axes: [90], hasCenter: false } },
  { id: 'essai-teintes-egales', name: 'Essai : deux noms, même couleur', parts: [P(egg(0.8, 0.6))], palette: { a: '#FF8A3D', b: '#ff8a3d' },
    elements: [{ pts: circle(-0.35, 0.2, 0.12, 24), color: 'a' }, { pts: circle(0.35, 0.2, 0.12, 24), color: 'b' }], expect: { axes: [90], hasCenter: false } },
  { id: 'essai-centre-garde', name: 'Essai : taches opposées', parts: [P(ellipse(0.9, 0.6))], palette: EPAL,
    elements: [{ pts: circle(0.4, 0.2, 0.1, 24), color: 'pink' }, { pts: circle(-0.4, -0.2, 0.1, 24), color: 'pink' }], expect: { axes: [], hasCenter: true } },
  { id: 'essai-etoile-seule', name: 'Essai : une étoile sur l\'axe', parts: [P(ellipse(0.9, 0.6))], palette: EPAL,
    elements: [{ pts: shift(star(5, 0.15, 0.07), 0, 0.3), color: 'tear' }], expect: { axes: [90], hasCenter: false } },
  { id: 'essai-moustaches', name: 'Essai : moustaches en miroir', parts: [P(ellipse(0.9, 0.6))], palette: EPAL,
    elements: [whisker(-1), whisker(1)], expect: { axes: [90], hasCenter: false } },
  { id: 'essai-moustaches-epaisseurs', name: 'Essai : moustaches d\'épaisseurs différentes', parts: [P(ellipse(0.9, 0.6))], palette: EPAL,
    elements: [whisker(-1, 0.03), whisker(1, 0.05)], expect: { axes: [], hasCenter: false } },
  ...plushTrials(),
];
