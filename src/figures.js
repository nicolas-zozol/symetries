/**
 * Package figures — the 44 figures of the symmetry game and the trial figures, with their drawn elements.
 *
 * Design: ./features/peluche/figures-details/figures-details.design.md
 * Requirements: R-FIGDETAILS-01, R-FIGDETAILS-02, R-FIGDETAILS-03, R-FIGDETAILS-04, R-FIGDETAILS-61
 */
// Figures for the symmetry game. Coordinates: y up, figure fits roughly in [-1,1].
// An element: { pts, color (a name of the figure's palette), closed = true, w = ELEMENT_STROKE }; figure: { palette, elements }.
// Each figure: { id, name, fam, lvl, parts:[{outer:[[x,y]...], holes:[[...]...]}], note }
// fam: poly | lettre | kawaii | rock | rosace   ·   lvl: 1 easy, 2 medium, 3 hard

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
];

export const FAMILIES = {
  poly: 'Polygones',
  lettre: 'Lettres et chiffres',
  kawaii: 'Formes kawaii',
  rock: 'Formes rock',
  rosace: 'Rosaces et frises',
};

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
];
