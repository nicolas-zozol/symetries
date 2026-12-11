// Visual effects: confetti, toasts, original mascots, photocards, celebration overlay.
import { sfx, victory, stopCustom } from './audio.js';
import { tr } from './i18n.js';

// ───────────────────────── confetti
const cv = document.createElement('canvas'); cv.className = 'fx-canvas'; cv.setAttribute('aria-hidden', 'true');
const g = cv.getContext('2d');
let parts = [], running = false, skin = 'kawaii';
export function setFxSkin(s) { skin = s; }
function fit() { const d = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); }
export function mountFx() { document.body.appendChild(cv); fit(); addEventListener('resize', fit); }

const PAL = {
  kawaii: ['#ff4fa3', '#ff86c0', '#b388ff', '#7ce0c3', '#ffd166', '#ffffff', '#ff6f91'],
  rock: ['#ff2a3c', '#ffd23f', '#ff7a1a', '#b46cff', '#ffffff', '#e0e0e0'],
};
const SHAPES = { kawaii: ['heart', 'heart', 'flower', 'star', 'spark', 'dot'], rock: ['bolt', 'spark', 'pick', 'streak', 'star', 'streak'] };

function drawShape(s, size, col) {
  g.fillStyle = col; g.strokeStyle = col;
  switch (s) {
    case 'heart': g.beginPath(); g.moveTo(0, size * 0.35); g.bezierCurveTo(-size, -size * 0.25, -size * 0.45, -size, 0, -size * 0.45); g.bezierCurveTo(size * 0.45, -size, size, -size * 0.25, 0, size * 0.35); g.fill(); break;
    case 'flower': for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * size * 0.42, Math.sin(a) * size * 0.42, size * 0.34, 0, 7); g.fill(); } g.fillStyle = '#ffe066'; g.beginPath(); g.arc(0, 0, size * 0.25, 0, 7); g.fill(); break;
    case 'star': g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? size * 0.4 : size; const a = (k / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); break;
    case 'spark': g.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? size * 0.18 : size; const a = (k / 8) * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); break;
    case 'bolt': g.beginPath(); g.moveTo(-size * 0.1, -size); g.lineTo(size * 0.5, -size); g.lineTo(size * 0.1, -size * 0.1); g.lineTo(size * 0.45, -size * 0.1); g.lineTo(-size * 0.35, size); g.lineTo(-size * 0.05, size * 0.1); g.lineTo(-size * 0.4, size * 0.1); g.closePath(); g.fill(); break;
    case 'pick': g.beginPath(); g.moveTo(0, size); g.bezierCurveTo(-size * 0.4, size * 0.4, -size, -size * 0.2, -size * 0.6, -size * 0.7); g.bezierCurveTo(-size * 0.2, -size * 1.0, size * 0.2, -size * 1.0, size * 0.6, -size * 0.7); g.bezierCurveTo(size, -size * 0.2, size * 0.4, size * 0.4, 0, size); g.fill(); break;
    case 'streak': g.lineWidth = size * 0.22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-size, 0); g.lineTo(size, 0); g.stroke(); break;
    default: g.beginPath(); g.arc(0, 0, size * 0.5, 0, 7); g.fill();
  }
}
function loop() {
  if (!parts.length) { running = false; g.clearRect(0, 0, cv.width, cv.height); return; }
  requestAnimationFrame(loop);
  g.clearRect(0, 0, innerWidth, innerHeight);
  const now = performance.now();
  parts = parts.filter((p) => now - p.t0 < p.life && p.y < innerHeight + 60);
  for (const p of parts) {
    p.vy += p.gy; p.vx *= 0.99; p.vy *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    const age = (now - p.t0) / p.life;
    g.save(); g.globalAlpha = Math.max(0, 1 - Math.max(0, age - 0.7) / 0.3); g.translate(p.x, p.y); g.rotate(p.r);
    if (p.s === 'streak') g.rotate(Math.atan2(p.vy, p.vx) - p.r);
    drawShape(p.s, p.size, p.c); g.restore();
  }
}
function spawn(p) { parts.push({ t0: performance.now(), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2, ...p }); if (!running) { running = true; requestAnimationFrame(loop); } }
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function burst(x, y, n = 26, power = 7) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) n = Math.min(n, 8);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = power * (0.35 + Math.random());
    spawn({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, gy: 0.18, life: 1100 + Math.random() * 600, s: pick(SHAPES[skin]), c: pick(PAL[skin]), size: 6 + Math.random() * 8 });
  }
}
export function rain(n = 120) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) n = 20;
  for (let i = 0; i < n; i++) {
    setTimeout(() => spawn({ x: Math.random() * innerWidth, y: -20, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, gy: 0.05, life: 4200, s: pick(SHAPES[skin]), c: pick(PAL[skin]), size: 7 + Math.random() * 10 }), Math.random() * 1800);
  }
}

// ───────────────────────── toasts & floating words
export function toast(text, kind = '') {
  const el = document.createElement('div'); el.className = `toast ${kind}`; el.textContent = text; el.setAttribute('role', 'status');
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), 1500); setTimeout(() => el.remove(), 1900);
}
export function floatWord(text, x, y, kind = '') {
  const el = document.createElement('div'); el.className = `float-word ${kind}`; el.textContent = text;
  el.style.left = x + 'px'; el.style.top = y + 'px'; document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

// ───────────────────────── family banner
const BANNER_MS = 2500, BANNER_EDGE = 250;
let bannerQueue = [], bannerEl = null, bannerTimers = [];
function showNextBanner() {
  const host = document.querySelector('#game .stage-wrap'); const b = bannerQueue.shift();
  if (!b || !host) { bannerQueue = []; return; }
  const el = document.createElement('div'); el.className = 'family-banner'; el.setAttribute('role', 'status');
  el.innerHTML = `<span class="fb-thumb">${b.thumb}</span><span class="fb-text"><small>${tr('Nouvelle famille')}</small><b></b></span>`;
  el.querySelector('b').textContent = b.title;
  host.appendChild(el); bannerEl = el;
  requestAnimationFrame(() => el.classList.add('in'));
  bannerTimers = [setTimeout(() => el.classList.remove('in'), BANNER_MS - BANNER_EDGE), setTimeout(() => { el.remove(); bannerEl = null; showNextBanner(); }, BANNER_MS)];
}
/** Shows the new-family card at the top of the stage, queued behind a card still shown. */
export function familyBanner(b) { bannerQueue.push(b); if (!bannerEl) showNextBanner(); }
/** Removes the card shown and drops the queue. */
export function clearFamilyBanners() {
  bannerQueue = []; bannerTimers.forEach(clearTimeout); bannerTimers = [];
  bannerEl?.remove(); bannerEl = null;
}

// ───────────────────────── mascots (original characters, drawn here)
let uid = 0;
function star(cx, cy, R, r, n = 5, rot = -90) {
  const pts = []; for (let k = 0; k < 2 * n; k++) { const rr = k % 2 ? r : R; const a = ((rot + (180 * k) / n) * Math.PI) / 180; pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`); }
  return pts.join(' ');
}
export function mascot(m) {
  const id = 'm' + uid++;
  const ink = m.ink || '#4a2342';
  const sw = 'stroke="' + ink + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const b = m.body, e = m.ear || '#ffc2dc';
  let back = '', body = '', front = '';
  switch (m.kind) {
    case 'bunny':
      back = `<ellipse cx="72" cy="52" rx="17" ry="44" transform="rotate(-12 72 52)" fill="${b}" ${sw}/><ellipse cx="72" cy="56" rx="7" ry="30" transform="rotate(-12 72 56)" fill="${e}"/>
      <ellipse cx="128" cy="52" rx="17" ry="44" transform="rotate(12 128 52)" fill="${b}" ${sw}/><ellipse cx="128" cy="56" rx="7" ry="30" transform="rotate(12 128 56)" fill="${e}"/>`;
      body = `<ellipse cx="100" cy="132" rx="74" ry="66" fill="${b}" ${sw}/>`; break;
    case 'cat':
      back = `<path d="M44 104 L56 40 L98 76 Z" fill="${b}" ${sw}/><path d="M156 104 L144 40 L102 76 Z" fill="${b}" ${sw}/><path d="M57 86 L62 56 L82 74Z" fill="${e}"/><path d="M143 86 L138 56 L118 74Z" fill="${e}"/>`;
      body = `<ellipse cx="100" cy="132" rx="76" ry="64" fill="${b}" ${sw}/>`;
      front = `<path d="M30 142 h-22 M30 152 l-20 6 M170 142 h22 M170 152 l20 6" ${sw} fill="none"/>`; break;
    case 'bear':
      back = `<circle cx="50" cy="80" r="24" fill="${b}" ${sw}/><circle cx="150" cy="80" r="24" fill="${b}" ${sw}/><circle cx="50" cy="80" r="11" fill="${e}"/><circle cx="150" cy="80" r="11" fill="${e}"/>`;
      body = `<ellipse cx="100" cy="132" rx="76" ry="66" fill="${b}" ${sw}/><ellipse cx="100" cy="156" rx="26" ry="18" fill="${e}" opacity=".7"/>`; break;
    case 'chick':
      back = `<path d="M92 66 q-6 -24 8 -30 q-2 16 6 26 q4 -18 18 -18 q-10 12 -8 26" fill="${b}" ${sw}/>`;
      body = `<ellipse cx="100" cy="132" rx="72" ry="68" fill="${b}" ${sw}/>`;
      front = `<path d="M90 152 l10 10 l10 -10 z" fill="#ff9f1c" ${sw}/>`; break;
    case 'star':
      body = `<polygon points="${star(100, 128, 96, 54)}" fill="${b}" ${sw}/>`; break;
    case 'cloud':
      body = `<path d="M40 176 a34 34 0 0 1 0 -68 a40 40 0 0 1 56 -36 a42 42 0 0 1 64 22 a36 36 0 0 1 4 82 z" fill="${b}" ${sw}/>`; break;
    case 'heart':
      body = `<path d="M100 196 C30 150 14 110 30 82 C46 54 86 56 100 84 C114 56 154 54 170 82 C186 110 170 150 100 196 Z" fill="${b}" ${sw}/>`; break;
    case 'skull':
      body = `<path d="M100 52 C150 52 178 84 176 124 C175 146 164 160 150 166 L150 194 L50 194 L50 166 C36 160 25 146 24 124 C22 84 50 52 100 52 Z" fill="${b}" ${sw}/>
      <path d="M72 194 v-16 M90 194 v-16 M110 194 v-16 M128 194 v-16" ${sw} fill="none"/><path d="M100 150 l-9 14 h18 z" fill="${ink}"/>`; break;
    case 'bat':
      back = `<path d="M40 120 C10 100 2 70 6 56 C20 70 30 66 40 80 C44 66 54 62 62 70 Z" fill="${b}" ${sw}/><path d="M160 120 C190 100 198 70 194 56 C180 70 170 66 160 80 C156 66 146 62 138 70 Z" fill="${b}" ${sw}/>
      <path d="M66 82 L60 46 L88 72 Z" fill="${b}" ${sw}/><path d="M134 82 L140 46 L112 72 Z" fill="${b}" ${sw}/>`;
      body = `<ellipse cx="100" cy="134" rx="66" ry="62" fill="${b}" ${sw}/>`;
      front = `<path d="M88 160 l4 9 l4 -9 M104 160 l4 9 l4 -9" fill="#fff" ${sw}/>`; break;
    case 'flame':
      body = `<path d="M100 22 C112 58 150 62 160 104 C172 150 142 196 100 196 C58 196 28 150 40 106 C46 82 64 76 70 56 C80 74 86 82 92 74 C98 62 94 42 100 22 Z" fill="${b}" ${sw}/>
      <path d="M100 96 C110 120 132 126 132 154 C132 176 118 188 100 188 C82 188 68 176 68 154 C68 136 84 128 100 96 Z" fill="${e}" opacity=".85"/>`; break;
    case 'ghost':
      body = `<path d="M30 196 L30 122 C30 76 62 50 100 50 C138 50 170 76 170 122 L170 196 L146 180 L124 196 L100 180 L76 196 L54 180 Z" fill="${b}" ${sw}/>`; break;
    default:
      body = `<ellipse cx="100" cy="132" rx="74" ry="66" fill="${b}" ${sw}/>`;
  }
  // face
  const ey = m.kind === 'skull' ? 118 : 128;
  const eye = (x, style) => {
    switch (style) {
      case 'happy': return `<path d="M${x - 11} ${ey + 4} q11 -16 22 0" ${sw} fill="none"/>`;
      case 'star': return `<polygon points="${star(x, ey, 13, 6)}" fill="${m.eyeCol || '#ff4fa3'}" ${sw.replace('4', '2.5')}/>`;
      case 'socket': return `<ellipse cx="${x}" cy="${ey}" rx="17" ry="19" fill="${ink}"/><circle cx="${x}" cy="${ey + 2}" r="5" fill="${m.eyeCol || '#ff2a3c'}"/>`;
      case 'glow': return `<ellipse cx="${x}" cy="${ey}" rx="11" ry="13" fill="${m.eyeCol || '#ffd23f'}" ${sw.replace('4', '3')}/><ellipse cx="${x}" cy="${ey}" rx="3" ry="10" fill="${ink}"/>`;
      default: return `<ellipse cx="${x}" cy="${ey}" rx="11" ry="14" fill="${ink}"/><circle cx="${x + 4}" cy="${ey - 5}" r="4.5" fill="#fff"/><circle cx="${x - 4}" cy="${ey + 5}" r="2.2" fill="#fff"/>`;
    }
  };
  const ex = m.kind === 'skull' ? 30 : 24;
  let face = '';
  if (m.acc === 'shades') face += `<path d="M58 ${ey - 12} h84 v10 c0 14 -10 20 -20 20 c-12 0 -18 -8 -20 -16 h-4 c-2 8 -8 16 -20 16 c-10 0 -20 -6 -20 -20 z" fill="${ink}"/><path d="M64 ${ey - 8} l12 0" stroke="#fff" stroke-width="3" opacity=".6"/>`;
  else if (m.eyes === 'wink') face += eye(100 - ex, 'sparkle') + eye(100 + ex, 'happy');
  else face += eye(100 - ex, m.eyes) + eye(100 + ex, m.eyes);
  if (m.kind !== 'skull') {
    face += `<ellipse cx="${100 - 46}" cy="${ey + 20}" rx="12" ry="7" fill="${m.cheek || '#ff7aa8'}" opacity=".55"/><ellipse cx="${100 + 46}" cy="${ey + 20}" rx="12" ry="7" fill="${m.cheek || '#ff7aa8'}" opacity=".55"/>`;
    face += m.mouth === 'open' ? `<path d="M90 ${ey + 18} q10 16 20 0 z" fill="#ff5c8a" ${sw.replace('4', '3')}/>` : m.mouth === 'grin' ? `<path d="M84 ${ey + 18} q16 14 32 0" ${sw} fill="none"/><path d="M92 ${ey + 22} v6 M108 ${ey + 22} v6" ${sw.replace('4', '2.5')}/>` : `<path d="M90 ${ey + 18} q5 7 10 0 q5 7 10 0" ${sw} fill="none"/>`;
  }
  // accessory
  let acc = '';
  const ac = m.accCol || '#ff4fa3';
  switch (m.acc) {
    case 'bow': acc = `<path d="M132 70 l-22 -14 v28 z M132 70 l22 -14 v28 z" fill="${ac}" ${sw}/><circle cx="132" cy="70" r="7" fill="${ac}" ${sw}/>`; break;
    case 'mic': acc = `<path d="M168 196 L176 140" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><circle cx="178" cy="132" r="13" fill="#c9c9d6" ${sw}/><path d="M168 128 h20 M170 136 h16" stroke="${ink}" stroke-width="2" opacity=".5"/>`; break;
    case 'lightstick': acc = `<path d="M30 200 L38 150" stroke="${ink}" stroke-width="8" stroke-linecap="round"/><circle cx="40" cy="132" r="26" fill="${ac}" opacity=".25"/><path d="M40 150 C14 130 22 112 40 122 C58 112 66 130 40 150 Z" fill="${ac}" ${sw}/>`; break;
    case 'headphones': acc = `<path d="M30 124 C30 50 170 50 170 124" fill="none" stroke="${ink}" stroke-width="9"/><path d="M30 124 C30 50 170 50 170 124" fill="none" stroke="${ac}" stroke-width="4"/><rect x="14" y="110" width="26" height="40" rx="10" fill="${ac}" ${sw}/><rect x="160" y="110" width="26" height="40" rx="10" fill="${ac}" ${sw}/>`; break;
    case 'crown': acc = `<path d="M70 70 L74 36 L88 54 L100 30 L112 54 L126 36 L130 70 Z" fill="#ffd166" ${sw}/><circle cx="100" cy="58" r="5" fill="${ac}"/>`; break;
    case 'guitar': acc = `<g transform="rotate(38 150 198)"><rect x="146" y="104" width="10" height="84" fill="#8a5a3c" ${sw}/><path d="M151 178 L124 226 L140 232 L151 208 L162 232 L178 226 Z" fill="${ac}" ${sw}/><rect x="143" y="94" width="16" height="14" rx="3" fill="${ink}"/></g>`; break;
    case 'horns': acc = `<path d="M62 74 C50 60 50 40 58 30 C62 46 70 56 80 62 Z" fill="${ac}" ${sw}/><path d="M138 74 C150 60 150 40 142 30 C138 46 130 56 120 62 Z" fill="${ac}" ${sw}/>`; break;
    case 'bolt': acc = `<path d="M150 40 L176 40 L162 66 L178 66 L146 110 L156 76 L140 76 Z" fill="${ac}" ${sw}/>`; break;
  }
  return `<svg viewBox="0 0 200 222" class="mascot" role="img" aria-label="${m.name}" id="${id}">${back}${body}${face}${front}${acc}</svg>`;
}

// ───────────────────────── photocards
export const BANDS = {
  kawaii: { name: 'MIRRORZ', members: [
    { name: 'Momo', role: tr('Main vocal'), kind: 'bunny', body: '#ffc4dd', acc: 'mic', eyes: 'sparkle', mouth: 'open' },
    { name: 'Mochi', role: tr('Leader'), kind: 'cat', body: '#fff6fa', ear: '#ffb8d4', acc: 'bow', eyes: 'happy' },
    { name: 'Bora', role: tr('Main dancer'), kind: 'bear', body: '#dccbff', ear: '#f6d2ff', acc: 'headphones', accCol: '#7ce0c3', eyes: 'sparkle' },
    { name: 'Lumi', role: tr('Center'), kind: 'star', body: '#ffe680', acc: 'lightstick', accCol: '#ff4fa3', eyes: 'star', eyeCol: '#ff4fa3', mouth: 'open' },
    { name: 'Yuna', role: tr('Visual'), kind: 'cloud', body: '#d7f0ff', acc: 'crown', accCol: '#ff86c0', eyes: 'happy' },
    { name: 'Hana', role: tr('Maknae'), kind: 'heart', body: '#ff8fb8', acc: 'bow', accCol: '#fff', eyes: 'wink', cheek: '#ff4f8a' },
    { name: 'Sora', role: tr('Rappeuse'), kind: 'chick', body: '#fff0a6', acc: 'headphones', accCol: '#b388ff', eyes: 'sparkle', mouth: 'grin' },
    { name: 'Kiki', role: tr('Lead vocal'), kind: 'cat', body: '#c6f5e3', ear: '#ffc2dc', acc: 'lightstick', accCol: '#b388ff', eyes: 'sparkle', mouth: 'open' },
  ] },
  rock: { name: 'THUNDERFOLD', members: [
    { name: 'Skully', role: tr('Guitare lead'), kind: 'skull', body: '#efece0', ink: '#111', acc: 'guitar', accCol: '#ff2a3c', eyes: 'socket' },
    { name: 'Batty', role: tr('Basse'), kind: 'bat', body: '#5b3f7a', ink: '#111', acc: 'shades', eyes: 'sparkle', cheek: '#ff2a3c' },
    { name: 'Blaze', role: tr('Chant'), kind: 'flame', body: '#ff5a1f', ear: '#ffd23f', ink: '#111', acc: 'mic', eyes: 'sparkle', mouth: 'open', cheek: '#ffd23f' },
    { name: 'Boo', role: tr('Claviers'), kind: 'ghost', body: '#e9e6ff', ink: '#111', acc: 'headphones', accCol: '#ff2a3c', eyes: 'happy', cheek: '#b46cff' },
    { name: 'Riff', role: tr('Guitare rythmique'), kind: 'cat', body: '#2f2f3a', ear: '#ff2a3c', ink: '#0b0b0f', acc: 'guitar', accCol: '#ffd23f', eyes: 'glow', mouth: 'grin', cheek: '#ff2a3c' },
    { name: 'Thunder', role: tr('Batterie'), kind: 'bunny', body: '#8a8a9c', ear: '#ff2a3c', ink: '#111', acc: 'bolt', accCol: '#ffd23f', eyes: 'sparkle', mouth: 'grin' },
    { name: 'Grizz', role: tr('Roadie'), kind: 'bear', body: '#7a5240', ear: '#c78a68', ink: '#111', acc: 'shades', mouth: 'grin', cheek: '#ff2a3c' },
    { name: 'Nova', role: tr('Manager'), kind: 'star', body: '#ffd23f', ink: '#111', acc: 'horns', accCol: '#ff2a3c', eyes: 'socket', eyeCol: '#fff' },
  ] },
};
export function cardHTML(sk, i, owned) {
  const band = BANDS[sk], m = band.members[i];
  return `<figure class="pcard ${owned ? '' : 'locked'}" data-i="${i}">
    <div class="pcard-art">${mascot(m)}</div>
    <figcaption><b>${owned ? m.name : '???'}</b><span>${owned ? m.role : tr('à débloquer')}</span><i>${band.name} · ${String(i + 1).padStart(2, '0')}/08</i></figcaption>
  </figure>`;
}

// ───────────────────────── celebration overlay
const TITLES = { kawaii: ['대박! DAEBAK!', tr('ALL-KILL !'), tr('PERFECT !'), tr('Fighting !')], rock: [tr('ROCK ON !'), tr('LÉGENDAIRE !'), tr('HEADBANG !'), tr('FULL POWER !')] };
export function celebrate({ title, subtitle = '', extra = '', member = null, button = tr('Continuer'), music = true }) {
  return new Promise((resolve) => {
    const band = BANDS[skin];
    const m = member != null ? band.members[member] : pick(band.members);
    const el = document.createElement('div'); el.className = 'celebrate'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="rays" aria-hidden="true"></div>
      <div class="cel-card">
        <div class="cel-mascot">${mascot(m)}</div>
        <h2 class="cel-title">${title || pick(TITLES[skin])}</h2>
        ${subtitle ? `<p class="cel-sub">${subtitle}</p>` : ''}
        ${extra}
        <button class="btn primary cel-btn">${button}</button>
      </div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    if (skin === 'rock') document.body.classList.add('flash');
    setTimeout(() => document.body.classList.remove('flash'), 700);
    if (music) victory();
    rain(skin === 'rock' ? 90 : 130);
    const btn = el.querySelector('.cel-btn'); setTimeout(() => btn.focus(), 400);
    btn.addEventListener('click', () => { stopCustom(); sfx('tap'); el.classList.remove('in'); setTimeout(() => el.remove(), 300); resolve(); });
  });
}
