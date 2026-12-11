/**
 * Package plush — the kit of 17 pieces (eyes, noses, mouths) and the 8 velvet peluches built from it.
 *
 * Design: ./features/peluche/famille-peluches/famille-peluches.design.md
 * Requirements: R-VELOURS-01, R-VELOURS-02, R-VELOURS-03, R-VELOURS-04, R-VELOURS-05, R-VELOURS-22, R-VELOURS-23, R-VELOURS-42, R-VELOURS-81
 */
// Pure module (Node and bundle): no DOM, no three. Coordinates: y up, figure in about [-1, 1].
// Bodies are drawn in the 400 x 400 pixels of the reference SVGs (y down, axis at x = 200) and brought back by G;
// pieces are drawn in the pixels of the kit tiles around their centre (y down) and brought back by K.
// Every shape is a right half (x >= 0) and its exact mirror (x -> -x), so its axis falls on 90 degrees.

const S = 1 / 190;
const snap = (v) => (Math.abs(v) < 1e-9 ? 0 : v);
const G = ([x, y]) => [snap((x - 200) * S), (215 - y) * S];
const K = ([x, y]) => [snap(x * S), -y * S];
const mir = ([x, y]) => [x === 0 ? 0 : -x, y];
const mirPx = ([x, y]) => [400 - x, y];

const closedSym = (half) => [...half, ...half.slice(1, -1).reverse().map(mir)];
const openSym = (half) => [...half.slice(1).reverse().map(mir), ...half];
const el = (pts, color) => ({ pts, color });
const line = (pts, color, w) => ({ pts, color, closed: false, w: w * S });
const mirrorEl = (e) => ({ ...e, pts: e.pts.map(mir) });
const both = (e) => [e, mirrorEl(e)];

const halfEll = (rx, ry, cx = 0, cy = 0, n = 12) => Array.from({ length: n + 1 }, (_, k) => { const t = (Math.PI * k) / n; return [cx + rx * Math.sin(t), cy - ry * Math.cos(t)]; });
const ellPts = (cx, cy, rx, ry, n = 16) => Array.from({ length: n }, (_, k) => { const t = (2 * Math.PI * k) / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
const bez2 = (a, b, c, n, from = 0, to = 1) => Array.from({ length: n + 1 }, (_, k) => { const t = from + ((to - from) * k) / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
const star4 = (cx, cy, r) => closedSym([[0, cy - r], [r * 0.2, cy - r * 0.2], [r, cy], [r * 0.2, cy + r * 0.2], [0, cy + r]]);

// ───── Kit pieces, in kit-tile pixels around the tile centre.
const circ = (r, cy, color) => el(closedSym(halfEll(r, r, 0, cy)).map(K), color);
const oval = (rx, ry, cy, color) => el(closedSym(halfEll(rx, ry, 0, cy)).map(K), color);
const stitches = (r, color) => [15, 45, 75, 105, 135, 165].flatMap((phi) =>
  both(line([-7, 0, 7].map((d) => { const a = ((phi + d) * Math.PI) / 180; return K([r * Math.sin(a), -r * Math.cos(a)]); }), color, 1.6)));
const stem = (color) => line([[0, -16], [0, -1.6]].map(K), color, 6.3);

const EYES = {
  brode: () => [circ(26, 0, 'ink'), circ(20.8, 0, 'iris'), ...stitches(20.8, 'stitch'), circ(10.92, 0, 'pupil'), oval(7.8, 5.2, -11.7, 'white')],
  perle: () => [circ(26, 0, 'pearl'), oval(10.92, 6.76, -11.7, 'white'), circ(3.12, 13, 'white'), line(bez2([-16.12, 10.92], [0, 23.4], [16.12, 10.92], 8).map(K), 'arc', 2.6)],
  etoile: () => [oval(24, 28.8, -2, 'star'), oval(12, 7.2, -14, 'white'), oval(5.76, 2.88, 10.88, 'white'), el(star4(0, 0.88, 4.32).map(K), 'white')],
  rieur: () => [line(openSym(bez2([-26, 11.8], [0, -19.4], [26, 11.8], 10, 0.5)).map(K), 'ink', 5.72)],
  chevron: () => [line([[-24, 12.4], [0, -5.6], [24, 12.4]].map(K), 'ink', 5.28)],
  panda: () => [oval(31, 38, 0, 'mask'), circ(22.4, 0, 'white'), circ(19.6, 0, 'mask'), circ(16, 0, 'pearl'), oval(6.72, 4.16, -7.2, 'white'), circ(1.92, 8, 'white')],
};
const EYE_TILT = { panda: { deg: 25, elements: 1 } };
const NOSES = {
  truffe: () => [oval(30.6, 21.6, 0, 'truffle'), oval(10.8, 5.4, -9, 'shine')],
  chat: () => [el(closedSym([[0, -10.5], [19.5, -10.5], [0, 12.6]]).map(K), 'noseEdge'), el(closedSym([[0, -9], [18, -9], [0, 10.8]]).map(K), 'nosePink')],
  ours: () => [oval(25.2, 18, 0, 'nut'), oval(9, 4.5, -7.2, 'shine')],
  point: () => [circ(7.2, 0, 'ink')],
  bec: () => [el(closedSym([...bez2([-25.2, -10.8], [0, -25.2], [25.2, -10.8], 8, 0.5), ...bez2([5.4, 21.6], [0, 27], [-5.4, 21.6], 4, 0, 0.5)]).map(K), 'beak')],
};
const MOUTHS = {
  fil: () => [line(openSym(bez2([-25.2, -8], [0, 14.68], [25.2, -8], 10, 0.5)).map(K), 'ink', 7.2)],
  ouverte: () => [
    el(closedSym([...bez2([-28.8, -16], [0, -23.2], [28.8, -16], 8, 0.5), ...bez2([21.6, 16.4], [0, 38], [-21.6, 16.4], 8, 0, 0.5)]).map(K), 'maw'),
    el(closedSym([...bez2([-18, 12.8], [0, -5.2], [18, 12.8], 6, 0.5), ...bez2([18, 12.8], [0, 30.8], [-18, 12.8], 6, 0, 0.5)]).map(K), 'tongue'),
    ...both(line(bez2([28.8, -16], [34.8, -22], [38.8, -16], 5).map(K), 'maw', 5.4)),
  ],
  w: () => [stem('ink'), line(openSym(bez2([0, -1.6], [12.6, 20], [25.2, 5.6], 8)).map(K), 'ink', 6.3)],
  ours: () => [stem('nut'), line(openSym(bez2([-23.4, -1.6], [0, 19.46], [23.4, -1.6], 10, 0.5)).map(K), 'nut', 6.3)],
  omega: () => [line(openSym(bez2([0, -8], [12.6, 10], [25.2, -8], 10)).map(K), 'ink', 6.3)],
  o: () => [oval(14.4, 18, -5.2, 'maw'), oval(9, 6.3, 3.8, 'tongue')],
};
const PIECE_COLORS = {
  ink: '#2a160c', nut: '#3a1a10', white: '#ffffff', shine: '#8a8a96', truffle: '#151520', nosePink: '#ff8fa8', noseEdge: '#e06a88', beak: '#ffad2e',
  maw: '#3a0a22', tongue: '#ff6f9e', iris: '#7a4422', pupil: '#1a0c06', stitch: '#5d3318', pearl: '#15151f', arc: '#565a8a', star: '#3a1a66', mask: '#1a1a22',
};

function piece(table, kind, what, extra = {}) {
  if (!Object.hasOwn(table, kind)) throw new Error(`unknown ${what} kind ${kind}`);
  const elements = table[kind]();
  return { elements, palette: Object.fromEntries([...new Set(elements.map((e) => e.color))].map((c) => [c, PIECE_COLORS[c]])), ...extra };
}

/** The 17 pieces of the kit, each in its own frame and exactly symmetric about x = 0. */
export const KIT = {
  /** One eye piece; throws on an unknown kind. */
  eye: (kind) => piece(EYES, kind, 'eye', EYE_TILT[kind] ? { tilt: EYE_TILT[kind] } : {}),
  /** One nose piece; throws on an unknown kind. */
  nose: (kind) => piece(NOSES, kind, 'nose'),
  /** One mouth piece; throws on an unknown kind. */
  mouth: (kind) => piece(MOUTHS, kind, 'mouth'),
};

// ───── Outline geometry, in body pixels.
function segInt(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-12) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t >= 0 && t < 1 && u >= 0 && u < 1 ? { t, u, pt: [a[0] + t * r[0], a[1] + t * r[1]] } : null;
}
function inPoly(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** Chain A up to its first crossing with chain B, then B after that crossing. */
function joinAt(A, B) {
  for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) {
    const x = segInt(A[i], A[i + 1], B[j], B[j + 1]);
    if (x) return [...A.slice(0, i + 1), x.pt, ...B.slice(j + 1)];
  }
  throw new Error('outline: the two chains do not cross');
}
function ringPath(ring, a, b) {
  const n = ring.length, ia = Math.floor(a), ib = Math.floor(b), out = [];
  if (a <= b) for (let k = ia + 1; k <= ib; k++) out.push(ring[k]);
  else { for (let k = ia + 1; k < n; k++) out.push(ring[k]); for (let k = 0; k <= ib; k++) out.push(ring[k]); }
  return out;
}
/** Chain E with the part of the closed ring outside it, between the first and the last crossing along E. */
function withEar(E, ring) {
  const xs = [];
  for (let i = 0; i < E.length - 1; i++) for (let r = 0; r < ring.length; r++) {
    const x = segInt(E[i], E[i + 1], ring[r], ring[(r + 1) % ring.length]);
    if (x) xs.push({ pos: i + x.t, i, r, u: x.u, pt: x.pt });
  }
  xs.sort((a, b) => a.pos - b.pos);
  if (xs.length < 2) throw new Error('outline: the ear does not cross the head');
  const c1 = xs[0], c2 = xs[xs.length - 1];
  const fwd = ringPath(ring, c1.r + c1.u, c2.r + c2.u);
  const probe = fwd.length ? fwd[Math.floor(fwd.length / 2)] : [(c1.pt[0] + c2.pt[0]) / 2, (c1.pt[1] + c2.pt[1]) / 2];
  const whole = [...E, ...E.slice(1, -1).reverse().map(mirPx)];
  const arc = inPoly(probe, whole) ? ringPath(ring, c2.r + c2.u, c1.r + c1.u).reverse() : fwd;
  return { chain: [...E.slice(0, c1.i + 1), c1.pt, ...arc, c2.pt, ...E.slice(c2.i + 1)], c1, c2 };
}
const ringToward = (cx, cy, r, toward, n = 36) => { const a0 = Math.atan2(toward[1] - cy, toward[0] - cx); return Array.from({ length: n }, (_, k) => { const a = a0 + (2 * Math.PI * k) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }); };
/** Convex polygon cut to the half-plane (p - o) . n >= delta. */
function clipHalf(poly, o, n, delta) {
  const s = (p) => (p[0] - o[0]) * n[0] + (p[1] - o[1]) * n[1] - delta, out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], sp = s(p), sq = s(q);
    if (sp >= 0) out.push(p);
    if ((sp >= 0) !== (sq >= 0)) { const k = sp / (sp - sq); out.push([p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])]); }
  });
  return out;
}

// ───── Bodies: { half (right half of the outline, pixels), base, elements, palette, layout, velvet (pixels) }.
const sided = (ptsPx, color) => both(el(ptsPx.map(G), color));
const sidedLine = (ptsPx, color, w) => both(line(ptsPx.map(G), color, w));
const onAxis = (halfPx, color) => el(closedSym(halfPx.map(G)), color);
const oval2 = (cx, cy, rx, ry, color) => sided(ellPts(cx, cy, rx, ry), color);

const BODIES = {
  boba: () => {
    const lid = Array.from({ length: 10 }, (_, k) => { const t = (Math.PI * (k + 1)) / 10; return [296 + 20 * Math.sin(t), 124 - 20 * Math.cos(t)]; });
    const straw = [...halfEll(9, 9, 200, 31, 6).slice(0, 4), [209, 104], [296, 104], ...lid];
    const cup = [[200, 132], [292, 132], ...bez2([292, 132], [300, 132], [300, 150], 6).slice(1), [300, 330], ...bez2([300, 330], [300, 385], [245, 385], 12).slice(1), [200, 385]];
    const pearl = ([x, y]) => [...oval2(x, y, 17, 17, 'tapioca'), ...oval2(x, y - 8, 6, 3.5, 'white')];
    return {
      half: joinAt(straw, cup), base: '#ffadcf', palette: { tapioca: '#9a1a52', white: '#ffffff', cheek: '#f49ac0' },
      elements: [...oval2(272, 254, 14, 9, 'cheek'), ...[[250, 300], [222, 345], [278, 348]].flatMap(pearl)],
      layout: { eye: { dx: 42, y: 222, s: 0.6923 }, nose: { y: 252, s: 0.556 }, mouth: { y: 252.4, s: 0.556 } },
      velvet: { highlights: [[262, 190]], seams: [[[200, 144], [292, 144]]], sparkles: [[330, 90]], cheeks: 'brode' },
    };
  },
  ours: () => {
    const { chain } = withEar(halfEll(140, 140, 200, 220, 24), ringToward(290, 110, 46, [200, 220]));
    return {
      half: chain, base: '#f2b98a', palette: { muzzle: '#fff4e8', earIn: '#ffd0dc', cheek: '#f49ac0' },
      elements: [onAxis(halfEll(62, 48, 200, 264), 'muzzle'), ...oval2(290, 114, 22, 22, 'earIn'), ...oval2(278, 250, 14, 9, 'cheek')],
      layout: { eye: { dx: 48, y: 208, s: 0.654 }, nose: { y: 248, s: 0.556 }, mouth: { y: 266.9, s: 0.556 } },
      velvet: { highlights: [[264, 140]], seams: [], sparkles: [[350, 250]], cheeks: 'brode' },
    };
  },
  chat: () => {
    const ear = [[322, 190], [308, 62], ...bez2([308, 62], [304, 48], [290, 56], 6).slice(1), [210, 112]];
    const { chain } = withEar(halfEll(148, 128, 200, 220, 24), ear);
    const inner = [[296, 168], [294, 84], [238, 118]].map(G);
    const X = (y) => 143.6 * Math.sqrt(1 - ((y - 220) / 124.2) ** 2);
    const band = [[200, 322], ...[322, 326, 330, 334, 338, 340].map((y) => [200 + X(y), y]), [200, 340]];
    return {
      half: chain, base: '#fbf3f0',
      palette: { earL: '#ffc9d8', earR: '#ffc9d8', spotL: '#f4e4dc', spotR: '#f4e4dc', cheekSoft: '#ffb3cc', ink: '#2a160c', collar: '#e5283c', bell: '#f2c14a', slot: '#5a3a10' },
      elements: [
        el(inner, 'earR'), el(inner.map(mir), 'earL'),
        el(ellPts(262, 178, 20, 12).map(G), 'spotR'), el(ellPts(262, 178, 20, 12).map(G).map(mir), 'spotL'),
        ...oval2(276, 256, 12, 7.2, 'cheekSoft'),
        ...sidedLine([[294, 270], [328, 266]], 'ink', 2.5), ...sidedLine([[292, 282], [320, 288]], 'ink', 2.5),
        onAxis(band, 'collar'), onAxis(halfEll(8, 8, 200, 331, 8), 'bell'), line([[194, 331], [206, 331]].map(G), 'slot', 2),
      ],
      layout: { eye: { dx: 48, y: 216.6, s: 0.846 }, nose: { y: 252, s: 0.556 }, mouth: { y: 266, s: 0.5 } },
      velvet: { highlights: [[270, 150]], seams: [], sparkles: [[348, 70], [360, 300]], cheeks: 'floue' },
    };
  },
  panda: () => {
    const head = halfEll(150, 140, 200, 215, 24);
    const { chain, c1, c2 } = withEar(head, ringToward(296, 102, 44, [200, 215]));
    const d = [c2.pt[0] - c1.pt[0], c2.pt[1] - c1.pt[1]], len = Math.hypot(...d);
    let n = [-d[1] / len, d[0] / len];
    if (n[0] * (296 - 200) + n[1] * (102 - 215) < 0) n = [-n[0], -n[1]];
    const sag = Math.max(0, ...head.slice(c1.i + 1, c2.i + 1).map((p) => (p[0] - c1.pt[0]) * n[0] + (p[1] - c1.pt[1]) * n[1]));
    return {
      half: chain, base: '#f5f1f3', palette: { ear: '#2a2a33', cheek: '#f49ac0' },
      elements: [...sided(clipHalf(ellPts(296, 102, 37, 37, 24), c1.pt, n, sag + 3), 'ear'), ...oval2(282, 262, 14, 8, 'cheek')],
      layout: { eye: { dx: 50, y: 208, s: 1 }, nose: { y: 256, s: 0.556 }, mouth: { y: 270, s: 0.5 } },
      velvet: { highlights: [[270, 120]], seams: [], sparkles: [[350, 330]], cheeks: 'brode' },
    };
  },
  mochi: () => ({
    half: [[200, 120], ...bez2([200, 120], [350, 140], [340, 300], 16).slice(1), ...bez2([340, 300], [330, 350], [200, 352], 16).slice(1)],
    base: '#dccbff', palette: { cheekSoft: '#ff7aa8' }, elements: oval2(276, 272, 12, 6.6, 'cheekSoft'),
    layout: { eye: { dx: 42, y: 240, s: 0.654 }, nose: { y: 250, s: 0.556 }, mouth: { y: 270, s: 0.5 } },
    velvet: { highlights: [[270, 175]], seams: [], sparkles: [[330, 130], [352, 165]], cheeks: 'floue' },
  }),
  dumpling: () => ({
    half: joinAt(halfEll(44, 40, 200, 112, 12), halfEll(158, 112, 200, 250, 24)),
    base: '#ffc6dc', palette: { cheekSoft: '#ff7aa8' }, elements: oval2(276, 290, 12, 6.6, 'cheekSoft'),
    layout: { eye: { dx: 40, y: 250.6, s: 0.708 }, nose: { y: 270, s: 0.556 }, mouth: { y: 292, s: 0.5 } },
    velvet: { highlights: [[270, 190]], seams: [bez2([160, 112], [200, 96], [240, 112], 6, 0.5)], sparkles: [[330, 140]], cheeks: 'floue' },
  }),
};

// ───── Assembly.
/** Merges colour tables; the same name with two values throws. */
export function mergePalettes(id, ...tables) {
  const out = {};
  for (const t of tables) for (const [name, v] of Object.entries(t)) {
    if (name in out && out[name].toLowerCase() !== v.toLowerCase()) throw new Error(`plush ${id}: colour ${name}`);
    out[name] = v;
  }
  return out;
}

function place(pc, [x, y], s) {
  const a = ((pc.tilt?.deg ?? 0) * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  return pc.elements.map((e, i) => {
    const turn = i < (pc.tilt?.elements ?? 0);
    const pts = e.pts.map(([px, py]) => { const [qx, qy] = turn ? [px * cos - py * sin, px * sin + py * cos] : [px, py]; return [x + s * qx, y + s * qy]; });
    return { ...e, pts, ...(e.w ? { w: e.w * s } : {}) };
  });
}

function compose(spec) {
  const body = BODIES[spec.body];
  if (!body) throw new Error(`unknown body ${spec.body}`);
  const b = body();
  const [left, right] = Array.isArray(spec.eyes) ? spec.eyes : [spec.eyes, spec.eyes];
  const eyeR = KIT.eye(right), eyeL = KIT.eye(left);
  const nose = spec.nose ? KIT.nose(spec.nose) : null, mouth = KIT.mouth(spec.mouth);
  const L = b.layout;
  const at = (x, y) => G([x, y]);
  const eyeAt = (pc) => place(pc, at(200 + L.eye.dx, L.eye.y), L.eye.s);
  const eyeLeft = eyeAt(eyeL).map((e) => mirrorEl(e));
  const elements = [
    ...b.elements,
    ...eyeAt(eyeR), ...eyeLeft,
    ...(nose ? place(nose, at(200, L.nose.y), L.nose.s) : []),
    ...place(mouth, at(200, L.mouth.y), L.mouth.s),
  ];
  const palette = { ...mergePalettes(spec.id, { body: b.base }, b.palette, eyeR.palette, eyeL.palette, nose?.palette ?? {}, mouth.palette), ...(spec.palette ?? {}) };
  const v = b.velvet;
  const velvet = { base: 'body', highlights: v.highlights.map(G), seams: v.seams.map((s) => s.map(G)), sparkles: v.sparkles.map(G), cheeks: v.cheeks, ...(spec.velvet ?? {}) };
  if (velvet.highlights.some(([x]) => x <= 0) || velvet.sparkles.some(([x]) => x <= 0) || velvet.seams.some((s) => s.some(([x]) => x < 0))) throw new Error('a decoration point with x < 0');
  return { parts: [{ outer: closedSym(b.half.map(G)), holes: [] }], palette, elements, velvet };
}

/** A Figure of family peluche with its velvet decoration; throws "plush <id>: …" on an unknown kind or a decoration point with x < 0. */
export function plush(spec) {
  let built;
  try { built = compose(spec); } catch (e) { throw new Error(`plush ${spec.id}: ${e.message.replace(/^plush [^:]+: /, '')}`); }
  return { id: spec.id, name: spec.name, fam: 'peluche', lvl: spec.lvl, fill: 'body', ...built, note: spec.note };
}

const NOTES = {
  boba: "Gobelet, paille, perles, yeux et bouche sont en miroir : un seul axe, vertical. Pas de centre, le gobelet à l'envers n'est plus le même.",
  ours: "Oreilles, yeux, museau et joues sont en miroir : un seul axe, vertical. Pas de centre.",
  chat: "Oreilles, moustaches, collier et grelot sont en miroir : un seul axe, vertical. Pas de centre.",
  panda: "Les deux taches des yeux sont inclinées en miroir : un seul axe, vertical. Pas de centre.",
  mochi: "Un dôme : l'axe horizontal ne marche pas, les yeux et la bouche ne se recouvrent pas. Un seul axe, vertical. Pas de centre.",
  dumpling: "Chignon, yeux et joues sont en miroir : un seul axe, vertical. Pas de centre.",
  tricolore: "Piège : les oreilles ne sont pas de la même couleur, orange à gauche, grise à droite. Aucun pli ne marche : zéro axe, pas de centre.",
  clin: "Piège : un œil perle et un œil étoile ne se recouvrent pas. Aucun pli ne marche : zéro axe, pas de centre.",
};
const ORANGE = '#ff8a3d', GRIS = '#9aa0a6';
const BASES = [
  { id: 'p-boba', name: 'Bubble tea', lvl: 1, body: 'boba', eyes: 'brode', mouth: 'fil', note: NOTES.boba },
  { id: 'p-ours', name: 'Nounours', lvl: 1, body: 'ours', eyes: 'brode', nose: 'ours', mouth: 'ours', note: NOTES.ours },
  { id: 'p-chat', name: 'Chat blanc', lvl: 1, body: 'chat', eyes: 'rieur', nose: 'chat', mouth: 'w', note: NOTES.chat },
  { id: 'p-panda', name: 'Panda', lvl: 2, body: 'panda', eyes: 'panda', nose: 'truffe', mouth: 'w', note: NOTES.panda },
  { id: 'p-mochi', name: 'Mochi', lvl: 2, body: 'mochi', eyes: 'perle', mouth: 'ouverte', note: NOTES.mochi },
  { id: 'p-dumpling', name: 'Dumpling', lvl: 2, body: 'dumpling', eyes: 'etoile', mouth: 'omega', note: NOTES.dumpling },
];
const [, , CHAT, , MOCHI] = BASES;
export const PLUSH_SPECS = [
  ...BASES,
  { ...CHAT, id: 'p-chat-tricolore', name: 'Chat tricolore', lvl: 3, note: NOTES.tricolore, palette: { earL: ORANGE, spotL: ORANGE, earR: GRIS, spotR: GRIS } },
  { ...MOCHI, id: 'p-mochi-clin', name: "Mochi clin d'œil", lvl: 3, note: NOTES.clin, eyes: ['perle', 'etoile'] },
];

/** The 8 peluches of the family, in game order. */
export const PLUSH_FIGURES = PLUSH_SPECS.map(plush);

const TRIAL_KINDS = [
  ...Object.keys(EYES).map((k) => ['oeil', 'œil', { eyes: k }]),
  ...Object.keys(NOSES).map((k) => ['nez', 'nez', { nose: k }]),
  ...Object.keys(MOUTHS).map((k) => ['bouche', 'bouche', { mouth: k }]),
];
/** 17 out-of-game figures, one per kit piece, each on the mochi dome with the three pieces eyes brode, nose point, mouth fil but the tried one. */
export function plushTrials() {
  return TRIAL_KINDS.map(([slug, word, change]) => {
    const kind = Object.values(change)[0];
    const f = plush({ id: `essai-kit-${slug}-${kind}`, name: `Essai : kit, ${word} ${kind}`, lvl: 1, note: '', body: 'mochi', eyes: 'brode', nose: 'point', mouth: 'fil', ...change });
    return { id: f.id, name: f.name, parts: f.parts, palette: f.palette, elements: f.elements, expect: { axes: [90], hasCenter: false } };
  });
}
