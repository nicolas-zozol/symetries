/**
 * Package main — app shell: screens, theme, home, storage.
 *
 * Design: ./features/peluche/coupe-sabre/coupe-sabre.design.md
 * Requirements: R-COUPESABRE-63
 * Design: ./features/peluche/progression-familles/progression-familles.design.md
 * Requirements: R-PROGRESSION-24, R-PROGRESSION-64
 * Design: ./features/peluche/accueil-start/accueil-start.design.md
 * Requirements: R-ACCUEILSTART-42, R-ACCUEILSTART-43, R-ACCUEILSTART-61
 */
import { Stage } from './stage.js';
import { ALL, fig, matchAxis } from './geom.js';
import { FAMILIES, ELEMENT_STROKE } from './figures.js';
import * as A from './audio.js';
import { mountFx, setFxSkin, cardHTML, BANDS, mascot, toast, familyBanner, clearFamilyBanners } from './fx.js';
import { I } from './icons.js';
import { idolMode, atelierGallery, cahierMode, pool, cahierPool } from './modes.js';
import { progression } from './progression.js';
import { openBonus, closeBonus } from './bonus.js';
import { tr, plural, num } from './i18n.js';

// ───────────────────────── storage (per phone, optional)
const store = {
  get(k, d) { try { const v = localStorage.getItem('symstars:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('symstars:' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
};

import { SKINS } from './skins.js';
export { SKINS };

const $ = (s, r = document) => r.querySelector(s);
const app = {
  store, skin: store.get('skin', 'kawaii'), stage: null, token: 0,
  newToken() { return ++this.token; },
  alive(t) { return t === this.token; },
  vibrate(p) { try { navigator.vibrate?.(p); } catch (e) { /* no haptics */ } },
};
window.__app = app;
let loop = null, loopUsed = false; // the splash's music loop, see app.adoptMusic

// ───────────────────────── screens
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
  window.scrollTo(0, 0);
  if (id !== 'bonus') closeBonus();
}
app.show = show;
app.ensureStage = () => {
  if (!app.stage) { app.stage = new Stage($('#stageHost')); app.stage.setPalette(SKINS[app.skin].stage); }
  app.stage.resize();
  return app.stage;
};
app.goHome = () => {
  app.newToken(); closeSheet(); clearFamilyBanners(); app.stage?.abort();
  if (app.stage) { app.stage.input = 'none'; app.stage.onFrame = null; app.stage.setPaper(null); }
  document.body.classList.remove('cahier');
  renderHome(); show('home');
};

// ───────────────────────── game UI helpers
app.ui = {
  title(t) { $('#gTitle').textContent = t; },
  hud(html) { $('#hud').innerHTML = html; },
  prompt(t, kind = '') { const p = $('#prompt'); p.textContent = t; p.className = 'prompt ' + kind; },
  figName(t) { $('#figName').textContent = t; },
  actions(list) {
    const box = $('#actions'); box.innerHTML = '';
    const els = {};
    for (const a of list.filter(Boolean)) {
      if (a.html) { const d = document.createElement('div'); d.className = a.cls || 'act-row'; d.innerHTML = a.html; box.appendChild(d); a.bind?.(d); continue; }
      const b = document.createElement('button');
      b.className = `btn ${a.kind || ''}`; b.type = 'button';
      b.innerHTML = (a.icon ? a.icon : '') + `<span>${a.label}</span>`;
      if (a.aria) b.setAttribute('aria-label', a.aria);
      b.disabled = !!a.disabled;
      b.addEventListener('click', () => { A.sfx('tap'); a.onClick?.(); });
      box.appendChild(b); if (a.id) els[a.id] = b;
    }
    return els;
  },
};

// ───────────────────────── sheet (modal inside the app)
function closeSheet() { document.querySelectorAll('.sheet').forEach((s) => s.remove()); }
app.sheet = (html, bind) => {
  closeSheet();
  const el = document.createElement('div'); el.className = 'sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="sheet-card">${html}</div>`;
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  bind?.(el);
  return { el, close: () => { el.classList.remove('in'); setTimeout(() => el.remove(), 250); } };
};
app.closeSheet = closeSheet;

// ───────────────────────── photocards
app.cardsOwned = () => store.get('cards:' + app.skin, []);
app.awardCard = () => {
  const own = app.cardsOwned();
  const free = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !own.includes(i));
  if (!free.length) return null;
  const i = free[Math.floor(Math.random() * free.length)];
  store.set('cards:' + app.skin, [...own, i]);
  return i;
};
app.cardReveal = (i) => i == null ? '' : `<div class="cel-unlock"><p>${tr('Nouvelle photocard !')}</p>${cardHTML(app.skin, i, true)}</div>`;

// ───────────────────────── figure thumbnail (SVG)
/** SVG thumbnail of a figure: outline, then its elements in their palette colours. */
app.thumb = (f) => {
  const [x0, y0, x1, y1] = f.bb; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; const s = 40 / Math.max(x1 - x0, y1 - y0, 1.4);
  const P = (pts) => pts.map(([x, y]) => `${(50 + (x - cx) * s).toFixed(1)},${(50 - (y - cy) * s).toFixed(1)}`).join('L');
  let d = '';
  for (const p of f.parts) for (const r of [p.outer, ...p.holes]) d += 'M' + P(r) + 'Z';
  const els = (f.elements || []).map((el) => el.closed === false
    ? `<path d="M${P(el.pts)}" fill="none" stroke="${f.palette[el.color]}" stroke-width="${((el.w ?? ELEMENT_STROKE) * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M${P(el.pts)}Z" fill="${f.palette[el.color]}"/>`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill-rule="evenodd" class="thumb-fill"${f.fill ? ` style="fill:${f.palette[f.fill]}"` : ''}/>${els}</svg>`;
};

// ───────────────────────── theme switching
function applySkin(sk) {
  app.stage?.abort();
  app.skin = sk; store.set('skin', sk);
  document.body.dataset.skin = sk;
  A.setSkin(sk); setFxSkin(sk); loop?.setSkin(sk);
  if (app.stage) app.stage.setPalette(SKINS[sk].stage);
  document.querySelectorAll('.skin-switch button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.skin === sk)));
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = sk === 'rock' ? '#0b0b10' : '#ffd6ea';
  renderHome();
  buildDecor();
}

function buildDecor() {
  const d = $('.decor'); const rock = app.skin === 'rock';
  const shapes = rock
    ? ['<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', '<path d="M12 22c-3-2-7-6-7-11a7 7 0 0114 0c0 5-4 9-7 11z"/>']
    : ['<path d="M12 20s-7-4.4-9-8.6C1.6 8.3 3.4 5 6.6 5c2 0 3.4 1.2 4.4 2.6C12 6.2 13.4 5 15.4 5c3.2 0 5 3.3 3.6 6.4C19 15.6 12 20 12 20z"/>', '<g><circle cx="12" cy="6.5" r="3.5"/><circle cx="17.2" cy="10.3" r="3.5"/><circle cx="15.2" cy="16.5" r="3.5"/><circle cx="8.8" cy="16.5" r="3.5"/><circle cx="6.8" cy="10.3" r="3.5"/></g>', '<path d="M12 2l2 7.5L22 12l-8 2.5L12 22l-2-7.5L2 12l8-2.5z"/>'];
  let h = '';
  for (let i = 0; i < 16; i++) {
    const sz = 14 + Math.random() * 26;
    h += `<svg viewBox="0 0 24 24" style="left:${Math.random() * 100}%;width:${sz}px;height:${sz}px;animation-duration:${14 + Math.random() * 16}s;animation-delay:-${Math.random() * 20}s" class="d${i % 3}">${shapes[i % 3]}</svg>`;
  }
  d.innerHTML = h;
}

// ───────────────────────── home
function renderHome() {
  const sk = app.skin; const band = BANDS[sk];
  $('#bandName').textContent = band.name;
  const heroIdx = sk === 'rock' ? [4, 0, 2] : [1, 3, 0];
  $('#hero').innerHTML = heroIdx.map((i, k) => `<div class="hero-m h${k}">${mascot(band.members[i])}</div>`).join('');
  $('#cardCount').textContent = `${app.cardsOwned().length}/8`;
  const best = store.get('idolBest:' + sk, [0, 0, 0]);
  $('#idolMeta').textContent = best.some((x) => x) ? tr('Meilleur score : {n}', { n: Math.max(...best) }) : tr('3 scènes · vies · combos');
  const stars = store.get('atelierStars', {});
  const nb = Object.values(stars).filter((v) => v === 3).length;
  $('#atelierMeta').textContent = nb ? plural(nb, tr('{n} figure à 3 étoiles', { n: nb }), tr('{n} figures à 3 étoiles', { n: nb })) : tr('{n} figures à plier', { n: pool(app).length });
  const bn = store.get('cahierBest', null);
  $('#cahierMeta').textContent = bn != null ? tr('Meilleure note : {n}/20', { n: num(bn) }) : tr('10 exercices · note sur 20');
  $('#musicState').textContent = A.hasCustom(sk) ? tr('Ta musique est enregistrée pour ce thème.') : tr('Par défaut : un jingle composé ici, libre de droits.');
  $('#musicClear').hidden = !A.hasCustom(sk);
}

function renderCards() {
  const own = app.cardsOwned();
  $('#cardsGrid').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => cardHTML(app.skin, i, own.includes(i))).join('');
  $('#cardsBand').textContent = BANDS[app.skin].name;
}

function setSoundIcons() {
  const m = A.isMuted();
  document.querySelectorAll('.sound-btn').forEach((b) => { b.innerHTML = m ? I.mute : I.sound; b.setAttribute('aria-label', m ? tr('Activer le son') : tr('Couper le son')); b.setAttribute('aria-pressed', String(!m)); });
}

// ───────────────────────── share: the phone's own share sheet (WhatsApp, messages…), else copy the link or WhatsApp
const SHARE_URL = __SHARE_URL__; // the page of this locale on the real site, also from the claude.ai artifact
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* no clipboard API here */ }
  try {
    const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
  } catch (e) { return false; }
}
function shareSheet(d) {
  const s = app.sheet(`<h2>${tr('Partager le jeu')}</h2><p class="share-url"></p>
    <a class="btn primary" data-wa target="_blank" rel="noopener">${I.chat}<span>WhatsApp</span></a>
    <button class="btn ghost" type="button" data-copy>${I.link}<span>${tr('Copier le lien')}</span></button>
    <button class="btn ghost" type="button" data-close>${tr('Fermer')}</button>`, (el) => {
    el.querySelector('.share-url').textContent = d.url;
    el.querySelector('[data-wa]').href = 'https://wa.me/?text=' + encodeURIComponent(d.text + ' ' + d.url);
    const cp = el.querySelector('[data-copy]');
    cp.addEventListener('click', async () => { A.sfx('tap'); cp.querySelector('span').textContent = (await copyText(d.url)) ? tr('Lien copié !') : tr('Copie impossible'); });
    el.querySelector('[data-close]').addEventListener('click', () => { A.sfx('tap'); s.close(); });
  });
}
async function share() {
  A.unlock(); A.sfx('tap');
  const d = { title: tr('Symétrie Stars'), text: tr('Trace les axes au doigt, plie la figure, trouve le centre de symétrie. Un jeu de maths pour téléphone.'), url: SHARE_URL };
  if (navigator.share && (!navigator.canShare || navigator.canShare(d))) {
    try { await navigator.share(d); return; } catch (e) { if (e?.name === 'AbortError') return; /* refused here (claude.ai frame): the sheet */ }
  }
  shareSheet(d);
}

// ───────────────────────── boot
function boot() {
  mountFx();
  A.setMuted(store.get('muted', false));
  document.addEventListener('pointerdown', A.unlock, { capture: true });
  // static icons
  document.querySelectorAll('[data-icon]').forEach((el) => { el.insertAdjacentHTML('afterbegin', I[el.dataset.icon] || ''); });
  setSoundIcons();
  document.querySelectorAll('.sound-btn').forEach((b) => b.addEventListener('click', () => { app.setMuted(!A.isMuted()); A.sfx('tap'); }));
  document.querySelectorAll('.skin-switch button').forEach((b) => b.addEventListener('click', () => { A.unlock(); applySkin(b.dataset.skin); A.sfx('perfect'); }));
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
  document.querySelectorAll('[data-home]').forEach((b) => b.addEventListener('click', () => { A.sfx('tap'); app.goHome(); }));
  $('#musicFile').addEventListener('change', async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    try { const d = await A.setCustomMusic(app.skin, f); toast(tr('Musique enregistrée ({s} s, les 9 premières jouées)', { s: Math.round(d) })); A.victory(); }
    catch (err) { toast(tr('Ce fichier audio ne peut pas être lu'), 'bad'); }
    e.target.value = ''; renderHome();
  });
  $('#musicClear').addEventListener('click', async () => { await A.clearCustomMusic(app.skin); renderHome(); toast(tr('Jingle par défaut rétabli')); });
  $('#musicTest').addEventListener('click', () => { A.unlock(); A.victory(); });
  $('#shareBtn').addEventListener('click', share);
  applySkin(app.skin);
  show('home');
}

// ───────────────────────── called by the splash (src/splash.js)
app.applySkin = applySkin;
app.setMuted = (m) => { A.setMuted(m); store.set('muted', m); setSoundIcons(); if (m) loop?.stop(); else loop?.start(); };
// The splash's loop plays on the modes home until the first app.go; muted, it is kept stopped.
app.adoptMusic = (l) => { if (loopUsed) return; loopUsed = true; loop = l; };
const dropLoop = () => { if (!loop) return; loop.stop(1.4); loop = null; };
// Creates the Three.js stage and compiles its shaders while the splash is still up,
// so that the first game opens without a freeze.
app.prewarm = () => {
  const st = app.ensureStage();
  if (!st.f) st.setFigure(ALL[0], { pop: false });
  const r = st.renderer;
  return r.compileAsync ? r.compileAsync(st.scene, st.camera) : r.compile(st.scene, st.camera);
};

function go(where) {
  dropLoop();
  A.unlock(); A.sfx('tap');
  if (where === 'idol') { show('game'); app.ensureStage(); idolMode(app); }
  else if (where === 'atelier') { atelierGallery(app); }
  else if (where === 'cahier') { show('game'); app.ensureStage(); cahierMode(app); }
  else if (where === 'cards') { renderCards(); show('cards'); }
  else if (where === 'bonus') { show('bonus'); openBonus(app); }
}
app.go = go;
app.FAMILIES = FAMILIES;
app.pool = () => pool(app);
app.cahierPool = () => cahierPool(app);
app.progression = progression;
app.familyBanner = familyBanner;
app.geom = { fig, matchAxis };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
