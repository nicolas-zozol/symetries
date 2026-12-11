// Prints the symmetry of each figure and writes src/figdata.json (FIGURES only); trials are printed, never written. Exit 1 on a refused element, blood or fill.
// Design: ./features/peluche/famille-monstres/famille-monstres.design.md (R-MONSTRES-82)
import { FIGURES, TRIAL_FIGURES } from '../src/figures.js';
import { symmetryOf, fieldErrors } from './symmetry.mjs';
import { writeFileSync } from 'node:fs';

const failures = [];
function compute(list) {
  const done = [];
  for (const f of list) {
    failures.push(...fieldErrors(f));
    try { done.push(symmetryOf(f)); } catch (e) { if (!e.reason) throw e; failures.push(e.message); }
  }
  return done;
}
const row = (d) => `${d.id.padEnd(16)} ${String(d.axes.length).padStart(2)} axes  [${d.axes.join(', ')}]  centre:${d.hasCenter ? 'oui' : 'non'}  c=(${d.c[0].toFixed(3)}, ${d.c[1].toFixed(3)})`;

const data = compute(FIGURES);
const trials = compute(TRIAL_FIGURES);
if (failures.length) { console.log(failures.join('\n')); process.exit(1); }
console.log(data.map(row).join('\n'));
console.log('— essais');
console.log(trials.map(row).join('\n'));
writeFileSync(new URL('../src/figdata.json', import.meta.url), JSON.stringify(data));
