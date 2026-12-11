// Control sheet: the figures (from src/figdata.json) then the trials (computed), elements in their colours.
import { FIGURES, TRIAL_FIGURES, ELEMENT_STROKE } from '../src/figures.js';
import { symmetryOf } from './symmetry.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../src/figdata.json', import.meta.url)));
const by = Object.fromEntries(data.map(d=>[d.id,d]));
const X = (x) => x*60+75, Y = (y) => -y*60+70;
function elementsSvg(f) {
  return (f.elements || []).map((el) => {
    const col = f.palette[el.color];
    const pts = el.pts.map(([x,y])=>`${X(x)},${Y(y)}`).join('L');
    if (el.closed === false) return `<path d="M${pts}" fill="none" stroke="${col}" stroke-width="${(el.w ?? ELEMENT_STROKE)*60}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<path d="M${pts}Z" fill="${col}"/>`;
  }).join('');
}
let html = '<html><body style="margin:0;display:grid;grid-template-columns:repeat(9,150px);gap:4px;font:11px sans-serif;background:#fff">';
const entries = [...FIGURES.map((f) => [f, by[f.id]]), ...TRIAL_FIGURES.map((f) => [f, symmetryOf(f)])];
for (const [f, d] of entries) {
  let path = '';
  for (const p of f.parts) for (const r of [p.outer, ...p.holes]) path += 'M' + r.map(([x,y])=>`${X(x)},${Y(y)}`).join('L') + 'Z';
  let ax = d.axes.map(a=>{const t=a*Math.PI/180;const cx=d.c[0]*60+75, cy=-d.c[1]*60+70;return `<line x1="${cx-70*Math.cos(t)}" y1="${cy+70*Math.sin(t)}" x2="${cx+70*Math.cos(t)}" y2="${cy-70*Math.sin(t)}" stroke="red" stroke-width="1" stroke-dasharray="3 2"/>`}).join('');
  html += `<div><svg width="150" height="140"><path d="${path}" fill="${f.fill ? f.palette[f.fill] : '#f6a'}" fill-rule="evenodd" stroke="#333"/>${elementsSvg(f)}${ax}${d.hasCenter?`<circle cx="${d.c[0]*60+75}" cy="${-d.c[1]*60+70}" r="3" fill="blue"/>`:''}</svg><div>${f.name} · ${d.axes.length}</div></div>`;
}
mkdirSync(new URL('./out/', import.meta.url), { recursive: true }); writeFileSync(new URL('./out/sheet.html', import.meta.url), html + '</body></html>');
