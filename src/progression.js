/**
 * Package progression — which figures are reachable: Idol Stage scenes with family quotas, Atelier locks, first sight of a family.
 *
 * Design: ./features/peluche/progression-familles/progression-familles.design.md
 * Requirements: R-PROGRESSION-01, R-PROGRESSION-02, R-PROGRESSION-03, R-PROGRESSION-04, R-PROGRESSION-05, R-PROGRESSION-21, R-PROGRESSION-22, R-PROGRESSION-41, R-PROGRESSION-43, R-PROGRESSION-62
 */
import { ALL, shuffle } from './geom.js';
import { tr } from './i18n.js';

const LEVELS = [[1], [2], [3, 2]];
const GATES = {
  fruits: { stars: 6, title: () => tr('Les fruits arrivent sur scène !') },
  peluche: { stars: 12, title: () => tr('Les peluches arrivent sur scène !') },
  monstres: { stars: 12, title: () => tr('Les monstres arrivent sur scène !') },
};
const seen = new Set();

const missing = (what) => { throw new Error(`progression: ${what} missing`); };
const ofFamily = (pool, fam) => pool.filter((f) => f.fam === fam);
const byId = (pool, id) => pool.find((f) => f.id === id) ?? missing(id);

/** Gate of a family, null when the family is not gated. */
function gate(family) {
  const g = GATES[family];
  if (!g) return null;
  return { family, stars: g.stars, title: g.title(), vignette: ALL.find((f) => f.fam === family) };
}

/** The pool without the figures of the gated families. */
const basePool = (pool) => pool.filter((f) => !GATES[f.fam]);

/** Today's draw of a scene on the base pool, in draw order, not yet cut nor shuffled. */
function baseDraw(P, scene) {
  const lv = LEVELS[scene];
  let a = shuffle(P.filter((f) => f.lvl === lv[0]));
  if (scene === 2) a = a.slice(0, 4).concat(shuffle(P.filter((f) => f.lvl === 2 && f.axes.length === 0)).slice(0, 2));
  if (a.length < 6) a = a.concat(shuffle(P.filter((f) => f.lvl === (lv[1] || lv[0] - 1) && !a.includes(f))));
  return a;
}

/** The two first fruits by level then data order. */
function firstFruits(pool) {
  const fruits = ofFamily(pool, 'fruits');
  if (fruits.length < 2) missing('fruits');
  return [...fruits].sort((a, b) => a.lvl - b.lvl || ALL.indexOf(a) - ALL.indexOf(b)).slice(0, 2);
}

/** Three peluches, at least one of the level-3 traps. */
function threePlush(pool) {
  const plush = ofFamily(pool, 'peluche');
  const traps = shuffle(plush.filter((f) => f.lvl === 3));
  if (traps.length < 1 || plush.length < 3) missing('peluche');
  const rest = shuffle(plush.filter((f) => f !== traps[0]));
  return [traps[0], ...rest.slice(0, 2)];
}

/** The 6 figures of a scene, quotas and order applied; throws when a family lacks its quota. */
function idolScene(pool, theme, scene) {
  const P = basePool(pool);
  const withBase = (n, extra) => {
    const base = baseDraw(P, scene).slice(0, n);
    if (base.length < n) missing('base figures');
    return shuffle([...base, ...extra]);
  };
  if (theme === 'kawaii' && scene === 1) return withBase(4, firstFruits(pool));
  if (theme === 'kawaii' && scene === 2) return withBase(1, [...firstFruits(pool), ...threePlush(pool)]);
  if (theme === 'rock' && scene === 1) return withBase(4, [byId(pool, 'm-bat'), byId(pool, 'm-citrouille')]);
  if (theme === 'rock' && scene === 2) {
    const monsters = ofFamily(pool, 'monstres');
    const tail = [byId(pool, 'm-valet'), byId(pool, 'm-cerveau')];
    const head = shuffle(monsters.filter((f) => !tail.includes(f)));
    if (head.length < 4) missing('monstres');
    return [...head.slice(0, 4), ...tail];
  }
  return withBase(6, []);
}

/** Stars still missing to open the family in the Atelier, 0 once open. */
function missingStars(pool, g, stars) {
  const total = pool.reduce((n, f) => n + (stars[f.id] || 0), 0);
  return Math.max(0, g.stars - total);
}

/** True the first time the family is met on this device, false afterwards. */
function firstSight(store, family) {
  if (seen.has(family)) return false;
  const mem = store.get('familySeen', {});
  seen.add(family);
  if (mem[family]) return false;
  store.set('familySeen', { ...mem, [family]: true });
  return true;
}

export const progression = { gate, basePool, idolScene, missingStars, firstSight };
