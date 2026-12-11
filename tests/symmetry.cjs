// Node only, no build: trial expectations, refused figures, figdata.json unchanged for the 44 figures.
const { readFileSync } = require('node:fs');
const assert = require('node:assert');

const sq = (cx, cy, r) => [[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]];
const palette = { eye: '#2b1b2e' };
const base = (extra) => ({ id: 'refus', parts: [{ outer: sq(0, 0, 1), holes: [sq(0.5, 0, 0.2)] }], palette, ...extra });
const REFUSED = [
  ['outside: lying outside', base({ elements: [{ pts: sq(3, 0, 0.1), color: 'eye' }] }), 'outside'],
  ['outside: crossing the outline', base({ elements: [{ pts: sq(0.95, 0, 0.2), color: 'eye' }] }), 'outside'],
  ['outside: inside a hole', base({ elements: [{ pts: sq(0.5, 0, 0.05), color: 'eye' }] }), 'outside'],
  ['outside: covering a hole', base({ elements: [{ pts: sq(0.5, 0, 0.4), color: 'eye' }] }), 'outside'],
  ['unknown colour', base({ elements: [{ pts: sq(-0.5, 0, 0.1), color: 'rouge' }] }), 'unknown-colour'],
  ['bad colour', base({ palette: { eye: 'red' }, elements: [{ pts: sq(-0.5, 0, 0.1), color: 'eye' }] }), 'bad-colour'],
  ['too few points (closed)', base({ elements: [{ pts: [[-0.5, 0], [-0.4, 0]], color: 'eye' }] }), 'too-few-points'],
  ['too few points (open)', base({ elements: [{ pts: [[-0.5, 0]], color: 'eye', closed: false }] }), 'too-few-points'],
];

(async () => {
  const { FIGURES, TRIAL_FIGURES } = await import('../src/figures.js');
  const { symmetryOf } = await import('../tools/symmetry.mjs');
  let n = 0;
  const check = (name, fn) => { try { fn(); n++; } catch (e) { console.error(`FAIL ${name}: ${e.message}`); process.exit(1); } };

  for (const t of TRIAL_FIGURES) {
    check(`trial ${t.id}`, () => {
      const d = symmetryOf(t);
      assert.deepStrictEqual(d.axes, t.expect.axes);
      assert.strictEqual(d.hasCenter, t.expect.hasCenter);
    });
  }
  for (const [name, fig, reason] of REFUSED) {
    check(`refused ${name}`, () => {
      assert.throws(() => symmetryOf(fig), (e) => e.reason === reason && e.figureId === 'refus' && /^refus élément -?\d+ : /.test(e.message));
    });
  }
  check('figdata.json byte-identical', () => {
    assert.strictEqual(JSON.stringify(FIGURES.map(symmetryOf)), readFileSync(new URL('../src/figdata.json', `file://${__dirname}/`), 'utf8'));
  });
  console.log(`symmetry: ${n} checks ok`);
})();
