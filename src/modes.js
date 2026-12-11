/**
 * Package modes — the three ways to play: Idol Stage (arcade), Atelier pliage (explore), Cahier d'exos (school).
 *
 * Design: ./features/peluche/coupe-sabre/coupe-sabre.design.md
 * Requirements: R-COUPESABRE-01, R-COUPESABRE-02, R-COUPESABRE-03, R-COUPESABRE-04, R-COUPESABRE-61, R-COUPESABRE-62
 * Design: ./features/peluche/lance-centre/lance-centre.design.md
 * Requirements: R-LANCECENTRE-21, R-LANCECENTRE-22, R-LANCECENTRE-23, R-LANCECENTRE-41, R-LANCECENTRE-42, R-LANCECENTRE-43, R-LANCECENTRE-44, R-LANCECENTRE-61
 * Design: ./features/peluche/progression-familles/progression-familles.design.md
 * Requirements: R-PROGRESSION-01, R-PROGRESSION-21, R-PROGRESSION-24, R-PROGRESSION-41, R-PROGRESSION-42, R-PROGRESSION-43, R-PROGRESSION-61
 */
import { ALL, lineFromPoints, axisLine, matchAxis, centredLine, shuffle } from './geom.js';
import { sfx } from './audio.js';
import { burst, toast, floatWord, celebrate, BANDS, familyBanner, clearFamilyBanners } from './fx.js';
import { progression } from './progression.js';
import { I } from './icons.js';
import { wait, easeInOut } from './stage.js';
import { SKINS, bloodColor } from './skins.js';
import { tr, plural, num } from './i18n.js';
import { FAMILIES, FAMILY_SKIN } from './figures.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nAxes = (n) => (n === 0 ? tr('aucun axe') : `${n} ${plural(n, tr('axe'), tr('axes'))}`);
const visible = (app, fam) => (FAMILY_SKIN[fam] ?? app.skin) === app.skin;
/** Figures of the current theme: families shown in both themes or tied to app.skin. */
export const pool = (app) => ALL.filter((f) => visible(app, f.fam));
export const CAHIER_FAMILIES = ['poly', 'lettre', 'kawaii', 'rock', 'rosace'];
/** Figures the Cahier may draw: the theme pool restricted to the Cahier families. */
export const cahierPool = (app) => pool(app).filter((f) => CAHIER_FAMILIES.includes(f.fam));

function setupStage(app, { paper = null, mode = '' } = {}) {
  document.querySelector('#game').dataset.mode = mode;
  const st = app.ensureStage();
  st.input = 'none'; st.onLine = st.onTap = st.onPointer = st.onFrame = null;
  st.onFold = () => sfx('fold'); st.onHalfTurn = () => sfx('turn'); st.onSabre = () => sfx('shing'); st.slash = 'line';
  st.setPaper(paper);
  document.body.classList.toggle('cahier', !!paper);
  return st;
}
function backTo(app, fn) {
  const b = document.querySelector('#gBack');
  b.onclick = () => { sfx('tap'); fn(); };
}

// ════════════════════════════════════════ 1. IDOL STAGE
export function idolMode(app) {
  const st = setupStage(app, { mode: 'idol' });
  const ui = app.ui; let tok = app.newToken();
  backTo(app, () => app.goHome());
  const TR = [
    { time: 30, sub: tr('Formes simples, 6 figures') },
    { time: 27, sub: tr('Polygones, lettres et premiers pièges') },
    { time: 25, sub: tr('Rosaces, frises et pièges de 5e') },
  ];
  const names = SKINS[app.skin].tracks;
  let S = null;

  function setlist() {
    tok = app.newToken(); st.input = 'none'; st.onFrame = null; clearFamilyBanners();
    ui.title(tr('Idol Stage')); ui.hud(''); ui.figName(''); ui.prompt(tr('Choisis ta scène.')); ui.actions([]);
    const unlocked = app.store.get('idolUnlocked:' + app.skin, 1);
    const best = app.store.get('idolBest:' + app.skin, [0, 0, 0]);
    const stars = app.store.get('idolStars:' + app.skin, [0, 0, 0]);
    const rows = TR.map((t, i) => `<button class="track ${i < unlocked ? '' : 'locked'}" data-t="${i}" ${i < unlocked ? '' : 'disabled'}>
        <span class="track-n">${String(i + 1).padStart(2, '0')}</span>
        <span class="track-t"><b>${names[i]}</b><small>${i < unlocked ? t.sub : tr('Termine la scène précédente')}</small></span>
        <span class="track-s">${i < unlocked ? `${[0, 1, 2].map((k) => (k < stars[i] ? I.star : I.starO)).join('')}<small>${best[i] ? best[i] + ' pts' : ''}</small>` : I.lock}</span>
      </button>`).join('');
    app.sheet(`<h2>Setlist</h2><p class="muted">${tr("Glisse ton doigt pour trancher la figure le long de ses axes. Quand tu penses les avoir tous, dis « C'est tout ! ». Puis trouve le centre de symétrie, s'il existe.")}</p>
      <div class="tracks">${rows}</div><button class="btn ghost" data-close>${tr("Retour à l'accueil")}</button>`, (el) => {
      el.querySelectorAll('.track:not(.locked)').forEach((b) => b.addEventListener('click', () => { sfx('tap'); app.closeSheet(); start(+b.dataset.t); }));
      el.querySelector('[data-close]').addEventListener('click', () => { sfx('tap'); app.goHome(); });
    });
  }

  const pickFigs = (t) => progression.idolScene(pool(app), app.skin, t);

  function start(t) {
    tok = app.newToken();
    S = { t, figs: pickFigs(t), i: 0, lives: 3, score: 0, combo: 0, maxTime: TR[t].time, time: 0, busy: false, lastTick: 0 };
    ui.title(names[t]);
    let last = performance.now();
    st.onFrame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!S || S.phase !== 'axes' || S.busy || !app.alive(tok)) return;
      S.time -= dt;
      const bar = document.querySelector('.timer i'); if (bar) bar.style.width = `${Math.max(0, (S.time / S.maxTime) * 100)}%`;
      const sec = Math.ceil(S.time);
      if (S.time < 5 && sec !== S.lastTick) { S.lastTick = sec; sfx('tick'); document.querySelector('.timer')?.classList.add('hurry'); }
      if (S.time <= 0) claim(true);
    };
    nextFigure();
  }

  function hud() {
    const life = app.skin === 'rock' ? [I.bolt, I.boltO] : [I.heart, I.heartO];
    ui.hud(`<div class="lives" aria-label="${tr('{n} vies', { n: S.lives })}">${[0, 1, 2].map((k) => (k < S.lives ? life[0] : `<span class="lost">${life[1]}</span>`)).join('')}</div>
      <div class="score"><b>${S.score}</b><small>pts</small></div>
      <div class="combo ${S.combo > 1 ? 'on' : ''}">×${Math.max(1, S.combo)}</div>
      <div class="prog">${S.i + 1}/${S.figs.length}</div>
      <div class="timer" role="presentation"><i style="width:${Math.max(0, (S.time / S.maxTime) * 100)}%"></i></div>`);
  }
  function axesActions() {
    const n = S.found.size;
    ui.actions([{ label: n === 0 ? tr('Aucun axe !') : tr("C'est tout !"), kind: 'primary big', icon: I.check, onClick: () => claim(false) }]);
  }
  function loseLife() { S.lives--; S.lostHere = true; S.combo = 0; app.vibrate([40, 40, 60]); hud(); }

  function nextFigure() {
    const f = S.figs[S.i];
    const g = progression.gate(f.fam);
    if (g && progression.firstSight(app.store, g.family)) familyBanner({ thumb: app.thumb(g.vignette), title: g.title });
    S.f = f; S.found = new Set(); S.phase = 'axes'; S.pendingClaim = false; S.time = S.maxTime; S.lostHere = false; S.busy = false;
    st.setFigure(f); st.input = 'draw'; st.slash = sabreWanted() ? 'sabre' : 'line'; ui.figName(f.name); hud(); axesActions();
    ui.prompt(tr('Glisse ton doigt pour trancher le long d\'un axe de symétrie.'));
    st.onLine = onLine; st.onTap = onTap;
  }

  const sabreWanted = () => app.skin === 'rock' && S.t >= 1;
  async function onLine(a, b) {
    if (!app.alive(tok) || S.phase !== 'axes' || S.busy) return;
    const f = S.f, mt = tok; const l = lineFromPoints(a, b); const k = matchAxis(f, l, 9, 0.13);
    const sabre = sabreWanted();
    if (k >= 0 && !S.found.has(k)) {
      const line = axisLine(f, k);
      const win = () => {
        S.found.add(k); S.combo++; const pts = 100 * S.combo; S.score += pts;
        if (!sabre) st.addLine(line, 'ok');
        sfx('ok', S.combo); app.vibrate(25);
        const sp = st.toScreen(line.p); burst(sp.x, sp.y, 24); floatWord(`+${pts}${S.combo > 1 ? '  ×' + S.combo : ''}`, sp.x, sp.y - 40, 'good');
        hud(); axesActions();
      };
      S.busy = true;
      if (sabre) {
        await st.sabreAnim(line, { verdict: 'ok', blood: bloodColor(f), swipe: l, onVerdict: win });
        if (app.alive(mt) && S.f === f) st.addLine(line, 'ok');
      } else { win(); await st.foldAnim(line, { dur: 0.45, hold: 0.1, tilt: 0.4 }); }
      S.busy = false;
      if (S.pendingClaim && app.alive(mt)) { S.pendingClaim = false; claim(false); }
    } else if (k >= 0) {
      toast(tr('Déjà trouvé !')); sfx('tap');
    } else {
      const lose = () => { loseLife(); sfx('wrong'); ui.prompt(tr('Raté : les deux moitiés ne se superposent pas.'), 'bad'); };
      S.busy = true;
      if (sabre) await st.sabreAnim(l, { verdict: 'wrong', blood: bloodColor(f), swipe: l, onVerdict: lose });
      else {
        lose(); const g = st.addLine(l, 'wrong');
        await st.foldAnim(l, { verdict: 'wrong', dur: 0.5, hold: 0.35, tilt: 0.35 });
        if (app.alive(mt)) st.removeLine(g);
      }
      S.busy = false;
      if (!app.alive(mt)) return;
      if (S.lives <= 0) return gameOver();
      ui.prompt(tr('Glisse ton doigt pour trancher le long d\'un axe de symétrie.'));
      if (S.pendingClaim) { S.pendingClaim = false; claim(false); }
    }
  }

  async function claim(timeout) {
    if (!app.alive(tok) || S.phase !== 'axes') return;
    if (S.busy) { S.pendingClaim = true; return; }
    const mt = tok, f = S.f; S.phase = 'reveal'; st.input = 'none'; ui.actions([]);
    document.querySelector('.timer')?.classList.remove('hurry');
    const n = f.axes.length, got = S.found.size;
    if (got === n) {
      if (n === 0) { S.score += 150; ui.prompt(tr('Bien vu : aucun axe ! +150'), 'good'); }
      else { S.score += 200; ui.prompt(n === 1 ? tr("ALL-KILL : l'axe ! +200") : tr('ALL-KILL : les {n} axes ! +200', { n }), 'good'); }
      sfx('perfect'); hud();
      const sp = st.toScreen(f.c); burst(sp.x, sp.y, 30);
      for (const k of S.found) { await st.foldAnim(axisLine(f, k), { dur: 0.55, hold: 0.08, tilt: 0.6 }); if (!app.alive(mt)) return; }
    } else {
      loseLife(); sfx('wrong');
      ui.prompt((timeout ? tr('Temps écoulé !') + ' ' : '') + (got === 0 ? tr('Il y avait {axes}…', { axes: nAxes(n - got) }) : tr('Il manquait {axes}…', { axes: nAxes(n - got) })), 'bad');
      for (let k = 0; k < n; k++) {
        if (S.found.has(k)) continue;
        st.addLine(axisLine(f, k), 'reveal');
        await st.foldAnim(axisLine(f, k), { verdict: 'ok', dur: 0.65, hold: 0.15 }); if (!app.alive(mt)) return;
      }
      if (S.lives <= 0) return gameOver();
    }
    centrePhase();
  }

  function centrePhase() {
    S.phase = 'centre'; st.input = 'draw';
    ui.prompt(tr('Et le centre de symétrie ? Touche-le… ou réponds « Pas de centre ».'));
    ui.actions([{ label: tr('Pas de centre'), kind: 'primary big', onClick: noCentre }]);
  }
  async function onTap(pt) {
    if (!app.alive(tok) || S.phase !== 'centre' || S.busy) return;
    const f = S.f, mt = tok; S.busy = true; S.phase = 'done'; ui.actions([]);
    if (app.skin === 'rock') { await st.plantPin(pt); if (!app.alive(mt)) return; }
    if (f.hasCenter && dist(pt, f.c) < 0.17) {
      S.score += 150; hud(); sfx('ok', 2); st.addMark(f.c, 'dot', st.pal.ok);
      ui.prompt(tr('Oui ! Un demi-tour autour de ce point redonne la même figure. +150'), 'good');
      const sp = st.toScreen(f.c); burst(sp.x, sp.y, 20);
      await st.halfTurnAnim(f.c, { verdict: 'ok', dur: 1.1, hold: 0.3 });
    } else {
      loseLife(); sfx('wrong'); st.addMark(pt, 'dot', st.pal.wrong);
      if (f.hasCenter) { ui.prompt(tr('Raté. Le centre est ici : regarde le demi-tour.'), 'bad'); st.addMark(f.c, 'dot', st.pal.ok); await st.halfTurnAnim(f.c, { verdict: 'ok', dur: 1.2, hold: 0.4 }); }
      else { ui.prompt(tr('Cette figure n\'a pas de centre : le demi-tour ne la superpose jamais.'), 'bad'); await st.halfTurnAnim(f.c, { verdict: 'wrong', dur: 1.2, hold: 0.4 }); }
    }
    if (!app.alive(mt)) return;
    S.busy = false; endFigure();
  }
  async function noCentre() {
    if (!app.alive(tok) || S.phase !== 'centre' || S.busy) return;
    const f = S.f, mt = tok; S.busy = true; S.phase = 'done'; ui.actions([]);
    if (!f.hasCenter) {
      S.score += 150; hud(); sfx('ok', 2); ui.prompt(tr('Exact : pas de centre ! Le demi-tour ne superpose pas la figure. +150'), 'good');
      await st.halfTurnAnim(f.c, { dur: 1.1, hold: 0.3 });
    } else {
      loseLife(); sfx('wrong'); ui.prompt(tr('Si, il y en a un : ici !'), 'bad'); st.addMark(f.c, 'dot', st.pal.ok);
      await st.halfTurnAnim(f.c, { verdict: 'ok', dur: 1.2, hold: 0.4 });
    }
    if (!app.alive(mt)) return;
    S.busy = false; endFigure();
  }

  async function endFigure() {
    const mt = tok;
    if (S.lives <= 0) return gameOver();
    if (!S.lostHere) { S.score += 100; hud(); floatWord('PERFECT +100', innerWidth / 2, innerHeight * 0.35, 'big'); sfx('perfect'); }
    await wait(0.9); if (!app.alive(mt)) return;
    S.i++;
    if (S.i >= S.figs.length) return trackDone();
    nextFigure();
  }

  async function trackDone() {
    st.input = 'none'; S.phase = 'end';
    const key = app.skin; const t = S.t;
    const best = app.store.get('idolBest:' + key, [0, 0, 0]); const stars = app.store.get('idolStars:' + key, [0, 0, 0]);
    const isBest = S.score > best[t]; best[t] = Math.max(best[t], S.score); stars[t] = Math.max(stars[t], S.lives);
    app.store.set('idolBest:' + key, best); app.store.set('idolStars:' + key, stars);
    app.store.set('idolUnlocked:' + key, Math.max(app.store.get('idolUnlocked:' + key, 1), Math.min(3, t + 2)));
    const card = app.awardCard();
    await celebrate({
      subtitle: `${tr('{track} terminée', { track: names[t] })} · ${S.score} pts${isBest ? ' · ' + tr('record !') : ''}<br><span class="stars">${[0, 1, 2].map((k) => (k < S.lives ? I.star : I.starO)).join('')}</span>`,
      extra: app.cardReveal(card), button: tr('Retour à la setlist'),
    });
    if (card != null) sfx('card');
    setlist();
  }
  function gameOver() {
    S.phase = 'end'; st.input = 'none'; sfx('gameover'); ui.actions([]);
    const t = S.t;
    app.sheet(`<h2>${app.skin === 'rock' ? tr('Plus de jus !') : tr('Plus de cœurs…')}</h2><p class="muted">${tr("Score : <b>{score}</b> pts. Chaque erreur montre le pliage raté : c'est comme ça qu'on apprend à voir les axes.", { score: S.score })}</p>
      <div class="sheet-actions"><button class="btn primary" data-r>${tr('Rejouer')}</button><button class="btn ghost" data-s>Setlist</button></div>`, (el) => {
      el.querySelector('[data-r]').addEventListener('click', () => { sfx('tap'); app.closeSheet(); start(t); });
      el.querySelector('[data-s]').addEventListener('click', () => { sfx('tap'); setlist(); });
    });
  }

  setlist();
}

// ════════════════════════════════════════ 2. ATELIER PLIAGE
export function atelierGallery(app, famSel) {
  app.newToken();
  app.show('gallery');
  const fams = ['tout', ...Object.keys(FAMILIES).filter((k) => visible(app, k))];
  const stars = app.store.get('atelierStars', {});
  const missingOf = (k) => { const g = progression.gate(k); return g ? progression.missingStars(pool(app), g, stars) : 0; };
  let cur = famSel || app.store.get('atelierFam', 'tout');
  if (!fams.includes(cur) || missingOf(cur) > 0) cur = 'tout';
  const list = () => pool(app).filter((f) => (cur === 'tout' ? missingOf(f.fam) === 0 : f.fam === cur));
  const render = () => {
    document.querySelector('#famChips').innerHTML = fams.map((k) => {
      const n = missingOf(k);
      if (n > 0) return `<button class="chip locked" data-f="${k}" disabled aria-pressed="false">${I.lock}<span>${tr(app.FAMILIES[k])}</span><small>${plural(n, tr('Encore {n} étoile', { n }), tr('Encore {n} étoiles', { n }))}</small></button>`;
      return `<button class="chip ${k === cur ? 'on' : ''}" data-f="${k}" aria-pressed="${k === cur}">${k === 'tout' ? tr('Toutes') : tr(app.FAMILIES[k])}</button>`;
    }).join('');
    document.querySelector('#figGrid').innerHTML = list().map((f) => `<button class="fig-tile" data-id="${f.id}" aria-label="${f.name}">
      ${app.thumb(f)}<span class="ft-name">${f.name}</span>
      <span class="ft-stars">${[0, 1, 2].map((k) => (k < (stars[f.id] || 0) ? I.star : I.starO)).join('')}</span></button>`).join('');
    document.querySelectorAll('#famChips .chip:not(.locked)').forEach((b) => b.addEventListener('click', () => { sfx('tap'); cur = b.dataset.f; app.store.set('atelierFam', cur); render(); }));
    document.querySelectorAll('#figGrid .fig-tile').forEach((b) => b.addEventListener('click', () => { sfx('tap'); atelierPlay(app, b.dataset.id, list().map((f) => f.id)); }));
  };
  render();
}

/** True when the Atelier dresses a validation in the sabre cut: rock theme, monsters family open. */
const atelierSabre = (app) => app.skin === 'rock' && progression.missingStars(pool(app), progression.gate('monstres'), app.store.get('atelierStars', {})) === 0;

function atelierPlay(app, id, order) {
  app.show('game');
  const st = setupStage(app, { mode: 'atelier' }); const ui = app.ui; const tok = app.newToken();
  backTo(app, () => atelierGallery(app));
  const f = ALL.find((x) => x.id === id);
  const S = { lines: [], sel: null, attempt: 0, revealed: false, wrongC: 0, phase: 'axes', F: null, tests: 0 };
  ui.title(tr('Atelier pliage')); ui.figName(f.name);
  st.setFigure(f); st.input = 'draw';
  const hud = () => ui.hud(`<div class="chipline"><span>${S.phase === 'centre' ? tr('Étape 2 · le centre') : tr('Étape 1 · les axes')}</span><span>${S.lines.filter((l) => l.locked).length} ${plural(S.lines.filter((l) => l.locked).length, tr('axe validé'), tr('axes validés'))}</span><span>${S.tests} ${plural(S.tests, tr('pliage'), tr('pliages'))}</span></div>`);
  const axesPrompt = () => ui.prompt(tr('Trace un axe en glissant ton doigt. Touche un axe pour le choisir, puis plie avec le curseur pour vérifier.'));
  axesPrompt(); hud();

  function select(L) {
    if (S.sel && !S.sel.locked) st.styleLine(S.sel.g, 'user');
    S.sel = L; if (L && !L.locked) st.styleLine(L.g, 'sel');
    actions();
  }
  st.onLine = (a, b) => {
    if (!app.alive(tok) || S.phase !== 'axes' || S.F) return;
    if (S.lines.length >= 10) return toast(tr('10 axes maximum : efface-en un.'));
    const l = centredLine(f, lineFromPoints(a, b));
    const L = { line: l, k: matchAxis(f, l, 7, 0.1), g: st.addLine(l, 'user'), locked: false };
    S.lines.push(L); sfx('draw'); app.vibrate(15); select(L); hud();
  };
  st.onTap = (pt) => {
    if (!app.alive(tok) || S.phase !== 'axes' || S.F) return;
    const g = st.nearestLine(pt); select(S.lines.find((L) => L.g === g) || null);
  };

  function foldLineOf(L) { return L.k >= 0 ? axisLine(f, L.k) : L.line; }
  function actions() {
    if (S.phase !== 'axes') return;
    const hasSel = !!S.sel;
    const n = S.lines.length;
    ui.actions([
      { cls: 'act-row fold-row', html: `<label class="fold-label" for="foldR">${I.fold}<span>${hasSel ? tr("Plie le long de l'axe choisi") : tr('Choisis un axe pour plier')}</span></label><input id="foldR" class="fold-range" type="range" min="0" max="100" value="0" ${hasSel ? '' : 'disabled'} aria-label="${tr("Plier la figure le long de l'axe choisi")}">`, bind: bindFold },
      { label: tr('Effacer'), kind: 'ghost', icon: I.trash, disabled: !hasSel || S.sel?.locked, onClick: erase },
      { label: n === 0 ? tr('Aucun axe') : `${tr('Valider')} ${n} ${plural(n, tr('axe'), tr('axes'))}`, kind: 'primary', icon: I.check, onClick: validate },
      S.attempt >= 2 && !S.revealed ? { label: tr('Montre-moi'), kind: 'ghost', icon: I.bulb, onClick: reveal } : null,
    ]);
  }
  function bindFold(row) {
    const r = row.querySelector('input'); if (!r) return;
    let releasing = false;
    r.addEventListener('input', () => {
      if (!S.sel || releasing) return;
      if (!S.F) { S.F = st.makeFold(foldLineOf(S.sel)); sfx('fold'); }
      const t = r.value / 100; S.F.set(easeInOut(t) * 0.15 + t * 0.85);
      st.world.rotation.x = -0.4 * Math.sin(Math.PI * t); st.world.rotation.y = 0.22 * Math.sin(Math.PI * t);
    });
    const release = async () => {
      if (!S.F || releasing) return; releasing = true;
      const v = r.value / 100; const F = S.F; const mt = tok;
      if (v > 0.94) {
        F.set(1); st.world.rotation.set(0, 0, 0); S.tests++; hud();
        const good = S.sel.k >= 0;
        sfx(good ? 'ok' : 'wrong');
        ui.prompt(good ? tr("Les deux moitiés se superposent : c'est un axe de symétrie !") : tr("Ça dépasse : ce n'est pas un axe de symétrie."), good ? 'good' : 'bad');
        await st.verdictFold(F, good ? 'ok' : 'wrong'); await wait(0.6);
      }
      if (!app.alive(mt)) return;
      const from = F.t; const rx = st.world.rotation.x, ry = st.world.rotation.y;
      await st.tween(0.35, (t) => { F.set(from * (1 - t)); st.world.rotation.x = rx * (1 - t); st.world.rotation.y = ry * (1 - t); });
      F.dispose(); S.F = null; r.value = 0; releasing = false;
    };
    r.addEventListener('change', release); r.addEventListener('pointerup', release); r.addEventListener('touchend', release);
  }
  function erase() {
    if (!S.sel || S.sel.locked) return;
    st.removeLine(S.sel.g); S.lines = S.lines.filter((L) => L !== S.sel); S.sel = null; actions(); hud();
  }
  async function validate() {
    if (S.phase !== 'axes' || S.F) return;
    const mt = tok; S.phase = 'checking'; st.input = 'none'; ui.actions([]); select(null);
    const n = f.axes.length; const used = new Set(); let wrong = 0;
    if (S.lines.length === 0) {
      if (n === 0) { sfx('ok'); ui.prompt(tr('Exact : aucun pliage ne marche, cette figure n\'a aucun axe.'), 'good'); await wait(1); return centrePhase(); }
      S.attempt++; sfx('wrong'); ui.prompt(tr('Si, il y en a ! Cherche encore.'), 'bad');
      S.phase = 'axes'; st.input = 'draw'; actions(); return;
    }
    ui.prompt(tr('Je plie la figure le long de chacun de tes axes…'));
    for (const L of [...S.lines]) {
      if (L.locked) { used.add(L.k); continue; }
      const good = L.k >= 0 && !used.has(L.k);
      st.styleLine(L.g, 'sel');
      const sabre = atelierSabre(app); let heard = false;
      if (sabre) {
        L.g.visible = false;
        await st.sabreAnim(good ? axisLine(f, L.k) : L.line, { verdict: good ? 'ok' : 'wrong', blood: bloodColor(f), swipe: L.line, onVerdict: () => { heard = true; sfx(good ? 'ok' : 'wrong', used.size + 1); } });
      } else await st.foldAnim(good ? axisLine(f, L.k) : L.line, { verdict: good ? 'ok' : 'wrong', dur: 0.75, hold: 0.25 });
      if (!app.alive(mt)) return;
      if (good) { used.add(L.k); L.locked = true; st.removeLine(L.g); L.g = st.addLine(axisLine(f, L.k), 'ok'); if (!heard) sfx('ok', used.size); }
      else { wrong++; st.removeLine(L.g); S.lines = S.lines.filter((x) => x !== L); if (!heard) sfx('wrong'); }
      hud();
    }
    const missing = n - used.size;
    if (missing === 0) {
      if (wrong) S.attempt++;
      ui.prompt(`${wrong ? `${wrong} ${plural(wrong, tr('trait faux effacé'), tr('traits faux effacés'))}. ` : ''}${tr('Tous les axes sont là : {axes} !', { axes: nAxes(n) })}`, 'good');
      await wait(1.1); if (!app.alive(mt)) return;
      return centrePhase();
    }
    S.attempt++;
    const msg = [];
    if (wrong) msg.push(plural(wrong, tr("{n} trait ne marchait pas, je l'ai effacé.", { n: wrong }), tr('{n} traits ne marchaient pas, je les ai effacés.', { n: wrong })));
    msg.push(tr('Il manque encore {axes}.', { axes: nAxes(missing) }));
    ui.prompt(msg.join(' '), 'bad'); sfx('wrong');
    S.phase = 'axes'; st.input = 'draw'; actions();
  }
  async function reveal() {
    const mt = tok; S.revealed = true; S.phase = 'checking'; st.input = 'none'; ui.actions([]);
    const used = new Set(S.lines.filter((L) => L.locked).map((L) => L.k));
    for (const L of S.lines.filter((x) => !x.locked)) st.removeLine(L.g);
    S.lines = S.lines.filter((L) => L.locked);
    ui.prompt(tr('Voici les axes qui manquaient.'));
    for (let k = 0; k < f.axes.length; k++) {
      if (used.has(k)) continue;
      const g = st.addLine(axisLine(f, k), 'reveal'); S.lines.push({ k, g, locked: true, line: axisLine(f, k) });
      await st.foldAnim(axisLine(f, k), { verdict: 'ok', dur: 0.8, hold: 0.25 }); if (!app.alive(mt)) return;
    }
    centrePhase();
  }

  // ── step 2: tracing paper
  const rock = () => app.skin === 'rock';
  function centrePhase() {
    S.phase = 'centre'; st.input = 'custom'; hud();
    ui.prompt(rock() ? tr("Plante la lance au centre, puis fais tourner la figure d'un demi-tour.") : tr('Papier calque : touche pour planter la punaise sur le centre, puis tourne ton doigt autour pour faire un demi-tour.'));
    cActions();
    let drag = null;
    st.onPointer = (ph, pt) => {
      if (!app.alive(tok) || S.phase !== 'centre' || S.cBusy) return;
      if (ph === 'down') {
        if (!S.pin) {
          S.pin = pt; S.pinMark = st.addMark(pt, 'pin'); S.C = st.makeCalque(pt); sfx('tap'); app.vibrate(15);
          ui.prompt(rock() ? tr('Lance plantée. Maintenant, fais tourner le calque avec ton doigt (pose-le loin de la lance).') : tr('Punaise plantée. Maintenant, fais tourner le calque avec ton doigt (pose-le loin de la punaise).')); cActions(); drag = null; return;
        }
        if (dist(pt, S.pin) < 0.16) { drag = { kind: 'pin' }; return; }
        const a = Math.atan2(pt[1] - S.pin[1], pt[0] - S.pin[0]);
        drag = { kind: 'rot', prev: a, acc: S.C.a };
      } else if (ph === 'move' && drag) {
        if (drag.kind === 'pin') { S.pin = pt; S.pinMark.position.set(pt[0], pt[1], 0.03); S.C.dispose(); S.C = st.makeCalque(pt); return; }
        const a = Math.atan2(pt[1] - S.pin[1], pt[0] - S.pin[0]);
        let d = a - drag.prev; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        drag.prev = a; drag.acc += d; S.C.set(drag.acc);
        const deg = Math.round(Math.abs(drag.acc) * 180 / Math.PI);
        ui.hud(`<div class="chipline"><span>${tr('Étape 2 · le centre')}</span><span class="deg">${rock() ? tr('Tourne : {deg}°', { deg }) : deg + '°'}</span></div>`);
      } else if ((ph === 'up' || ph === 'cancel') && drag) {
        const k = drag.kind; drag = null;
        if (k === 'rot') checkTurn();
      }
    };
  }
  function cActions() {
    ui.actions([
      { label: tr('Pas de centre'), kind: 'primary', onClick: noCentre },
      S.pin ? { label: rock() ? tr('Enlever la lance') : tr('Enlever la punaise'), kind: 'ghost', icon: I.pin, onClick: unpin } : null,
    ]);
  }
  function unpin() { if (S.C) S.C.dispose(); st.removeMark(S.pinMark); S.pin = null; S.C = null; S.pinMark = null; cActions(); ui.prompt(rock() ? tr('Touche pour planter la lance sur le centre de symétrie.') : tr('Touche pour planter la punaise sur le centre de symétrie.')); }
  async function checkTurn() {
    const a = Math.abs(S.C.a) % (2 * Math.PI); const off = Math.abs(a - Math.PI);
    if (off > 0.3) { if (a > 0.2) ui.prompt(tr('Demi-tour = 180°. Tu en es à {deg}°.', { deg: Math.round((a * 180) / Math.PI) })); return; }
    const mt = tok; S.cBusy = true;
    if (f.hasCenter && dist(S.pin, f.c) < 0.13) {
      ui.actions([]); st.input = 'none';
      S.C.dispose(); S.pin = f.c; S.pinMark.position.set(f.c[0], f.c[1], 0.03);
      S.C = st.makeCalque(f.c); S.C.set(Math.PI); S.C.color(st.pal.ok); sfx('ok', 3); app.vibrate(30);
      ui.prompt(tr('Après un demi-tour, le calque retombe pile sur la figure : c\'est le centre de symétrie !'), 'good');
      const sp = st.toScreen(f.c); burst(sp.x, sp.y, 26); await st.pulse(0.06); await wait(0.8);
      if (!app.alive(mt)) return; return done();
    }
    S.wrongC++; S.C.set(Math.PI); S.C.color(st.pal.wrong); sfx('wrong'); await st.shake();
    ui.prompt(f.hasCenter ? (rock() ? tr("Ça ne se superpose pas : la lance n'est pas au centre. Déplace-la (glisse-la) et réessaie.") : tr("Ça ne se superpose pas : la punaise n'est pas au centre. Déplace-la (glisse-la) et réessaie.")) : tr("Ça ne se superpose pas… Et si cette figure n'avait aucun centre ?"), 'bad');
    await wait(0.9); if (!app.alive(mt)) return;
    const C = S.C; await st.tween(0.4, (t) => C.set(Math.PI * (1 - t))); C.color(st.pal.calque); S.cBusy = false;
  }
  async function noCentre() {
    if (S.cBusy) return;
    const mt = tok;
    if (!f.hasCenter) {
      S.cBusy = true; st.input = 'none'; ui.actions([]); sfx('ok', 2);
      if (S.C) S.C.dispose(); if (S.pinMark) st.removeMark(S.pinMark);
      ui.prompt(tr('Exact : aucun point ne marche. Regarde, même autour de son milieu, le demi-tour ne la superpose pas.'), 'good');
      await st.halfTurnAnim(f.c, { dur: 1.3, hold: 0.5 }); if (!app.alive(mt)) return;
      return done();
    }
    S.wrongC++; sfx('wrong'); toast(tr('Si, il y en a un ! Cherche encore.'), 'bad');
  }
  async function done() {
    S.phase = 'done'; st.input = 'none'; ui.actions([]);
    const stars = Math.max(1, 3 - (S.attempt > 0 ? 1 : 0) - (S.revealed ? 1 : 0) - (S.wrongC > 0 ? 1 : 0));
    const all = app.store.get('atelierStars', {}); const before = all[f.id] || 0;
    all[f.id] = Math.max(before, stars); app.store.set('atelierStars', all);
    const nb3 = Object.values(all).filter((v) => v === 3).length;
    let card = null;
    if (stars === 3 && before < 3 && nb3 % 3 === 1) card = app.awardCard();
    await celebrate({
      subtitle: `<span class="stars">${[0, 1, 2].map((k) => (k < stars ? I.star : I.starO)).join('')}</span><br>${f.name} : ${nAxes(f.axes.length)}, ${f.hasCenter ? tr('un centre') : tr('pas de centre')}.`,
      extra: `<p class="cel-note">${f.note}</p>${app.cardReveal(card)}`, button: tr('Figure suivante'),
    });
    if (card != null) sfx('card');
    const i = order.indexOf(f.id); const next = order[(i + 1) % order.length];
    atelierPlay(app, next, order);
  }
  actions();
}

// ════════════════════════════════════════ 3. CAHIER D'EXOS
export function cahierMode(app) {
  const st = setupStage(app, { paper: 'grid', mode: 'cahier' });
  const ui = app.ui; let tok = app.newToken();
  backTo(app, () => app.goHome());
  const P = cahierPool(app);
  const take = (lv, n) => shuffle(P.filter((f) => f.lvl === lv)).slice(0, n);
  const list = [...take(1, 3), ...take(2, 4), ...take(3, 3)];
  const res = [];
  let i = 0, E = null;

  const hud = () => ui.hud(`<div class="dots">${list.map((_, k) => `<i class="${k < res.length ? (res[k].pts === 2 ? 'g' : res[k].pts > 0 ? 'm' : 'b') : k === i ? 'c' : ''}"></i>`).join('')}</div>
    <div class="note-run">${fmt(res.reduce((s, r) => s + r.pts, 0))}<small>/${res.length * 2 || 0}</small></div>`);
  const fmt = (x) => num(Math.round(x * 10) / 10);

  function exercise() {
    tok = app.newToken();
    const f = list[i];
    E = { f, n: null, lines: [], sel: null, centre: null, cMark: null };
    ui.title(tr('Exercice {i}/10', { i: i + 1 })); ui.figName(f.name);
    st.setFigure(f); hud(); step1();
  }
  function step1() {
    st.input = 'none'; st.onLine = st.onTap = null;
    ui.prompt(tr('1. Combien d\'axes de symétrie a cette figure ?'));
    ui.actions([{ cls: 'act-row num-row', html: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<button class="num" data-n="${n}">${n}</button>`).join(''), bind: (d) => d.querySelectorAll('.num').forEach((b) => b.addEventListener('click', () => { sfx('tap'); E.n = +b.dataset.n; E.n ? step2() : step3(); })) }]);
  }
  function step2() {
    st.input = 'draw';
    const n = E.n;
    ui.prompt(n === 1 ? tr("2. Trace l'axe : glisse ton doigt comme une règle.") : tr('2. Trace les {n} axes : glisse ton doigt comme une règle.', { n }));
    const acts = () => ui.actions([
      { label: tr('Changer'), kind: 'ghost', icon: I.prev, onClick: () => { E.lines.forEach((L) => st.removeLine(L.g)); E.lines = []; E.sel = null; step1(); } },
      { label: tr('Effacer'), kind: 'ghost', icon: I.trash, disabled: !E.sel, onClick: () => { st.removeLine(E.sel.g); E.lines = E.lines.filter((L) => L !== E.sel); E.sel = null; acts(); } },
      { label: tr('Suivant ({k}/{n})', { k: E.lines.length, n }), kind: 'primary', icon: I.next, disabled: E.lines.length !== n, onClick: step3 },
    ]);
    st.onLine = (a, b) => {
      if (E.lines.length >= n) { toast(tr('Tu as déjà tracé {axes}. Touche un trait puis « Effacer » pour corriger.', { axes: nAxes(n) })); return; }
      const l = centredLine(E.f, lineFromPoints(a, b));
      const L = { line: l, k: matchAxis(E.f, l, 7, 0.1), g: st.addLine(l, 'user') }; E.lines.push(L); sfx('draw'); sel(L); acts();
    };
    const sel = (L) => { if (E.sel) st.styleLine(E.sel.g, 'user'); E.sel = L; if (L) st.styleLine(L.g, 'sel'); };
    st.onTap = (pt) => { const g = st.nearestLine(pt); sel(E.lines.find((L) => L.g === g) || null); acts(); };
    acts();
  }
  function step3() {
    st.input = 'none'; st.onLine = null;
    if (E.sel) { st.styleLine(E.sel.g, 'user'); E.sel = null; }
    ui.prompt(tr('3. Cette figure a-t-elle un centre de symétrie ?'));
    ui.actions([
      { label: tr('Oui'), kind: 'primary', onClick: () => { E.centre = null; step3b(); } },
      { label: tr('Non'), kind: 'primary', onClick: () => { E.centre = 'non'; correct(); } },
    ]);
  }
  function step3b() {
    st.input = 'draw'; st.onLine = null;
    ui.prompt(tr('Touche le centre de symétrie (tu peux le déplacer en touchant ailleurs).'));
    const acts = () => ui.actions([
      { label: tr('Retour'), kind: 'ghost', icon: I.prev, onClick: () => { if (E.cMark) st.removeMark(E.cMark); E.cMark = null; step3(); } },
      { label: tr('Corriger'), kind: 'primary', icon: I.check, disabled: !E.centre, onClick: correct },
    ]);
    st.onTap = (pt) => { if (E.cMark) st.removeMark(E.cMark); E.centre = pt; E.cMark = st.addMark(pt, 'dot', st.pal.user); sfx('tap'); acts(); };
    acts();
  }
  async function correct() {
    const mt = tok; st.input = 'none'; st.onTap = st.onLine = null; ui.actions([]);
    const f = E.f, n = f.axes.length;
    // grading
    const used = new Set(); let wrongLines = 0;
    for (const L of E.lines) { if (L.k >= 0 && !used.has(L.k)) { used.add(L.k); L.ok = true; } else { wrongLines++; L.ok = false; } }
    const ax = E.n === n ? (used.size === n && wrongLines === 0 ? 1 : 0.5) : 0;
    let ce;
    if (f.hasCenter) ce = E.centre === 'non' ? 0 : dist(E.centre, f.c) < 0.15 ? 1 : 0.5;
    else ce = E.centre === 'non' ? 1 : 0;
    const pts = ax + ce;
    ui.prompt(tr('Correction…'));
    for (const L of E.lines) st.styleLine(L.g, L.ok ? 'ok' : 'wrong');
    for (let k = 0; k < n; k++) if (!used.has(k)) st.addLine(axisLine(f, k), 'reveal');
    for (let k = 0; k < n; k++) { await st.foldAnim(axisLine(f, k), { verdict: 'ok', dur: 0.7, hold: 0.15 }); if (!app.alive(mt)) return; }
    if (E.cMark && E.centre !== 'non') { st.removeMark(E.cMark); E.cMark = st.addMark(E.centre, 'dot', ce === 1 ? st.pal.ok : st.pal.wrong); }
    if (f.hasCenter) st.addMark(f.c, 'dot', st.pal.ok);
    await st.halfTurnAnim(f.c, { verdict: f.hasCenter ? 'ok' : 'wrong', dur: 1.1, hold: 0.3 });
    if (!app.alive(mt)) return;
    res.push({ f, pts, ax, ce }); hud();
    sfx(pts === 2 ? 'perfect' : pts > 0 ? 'ok' : 'wrong');
    if (pts === 2) { const sp = st.toScreen(f.c); burst(sp.x, sp.y, 26); }
    const verdictAx = ax === 1 ? tr('axes : 1/1') : ax === 0.5 ? tr('axes : 0,5/1 (bon nombre, tracé imprécis)') : tr('axes : 0/1 (il y en a {n})', { n });
    const verdictCe = tr('centre : {pts}/1', { pts: fmt(ce) });
    ui.prompt(`${fmt(pts)}/2 · ${verdictAx} · ${verdictCe}. ${f.note}`, pts === 2 ? 'good' : pts > 0 ? '' : 'bad');
    ui.actions([{ label: i < 9 ? tr('Exercice suivant') : tr('Voir ma note'), kind: 'primary big', icon: I.next, onClick: () => { i++; if (i < 10) exercise(); else bilan(); } }]);
  }
  async function bilan() {
    st.input = 'none';
    const note = res.reduce((s, r) => s + r.pts, 0);
    const best = app.store.get('cahierBest', null); if (best == null || note > best) app.store.set('cahierBest', note);
    const app_ = note >= 18 ? tr("Excellent ! La symétrie n'a plus de secret pour toi.") : note >= 14 ? tr('Très bien ! Quelques détails à peaufiner.') : note >= 10 ? tr("Bien. Encore un peu d'entraînement à l'Atelier pliage ?") : tr("On reprend tranquillement à l'Atelier pliage : plier, c'est comprendre.");
    const rows = res.map((r, k) => `<li><span>${k + 1}. ${r.f.name}</span><b class="${r.pts === 2 ? 'g' : r.pts > 0 ? 'm' : 'b'}">${fmt(r.pts)}/2</b></li>`).join('');
    let card = null;
    if (note >= 14) {
      card = app.awardCard();
      await celebrate({ title: `${fmt(note)}/20`, subtitle: app_, extra: app.cardReveal(card), button: tr('Voir le détail') });
      if (card != null) sfx('card');
    }
    app.sheet(`<h2 class="big-note">${fmt(note)}<small>/20</small></h2><p class="muted">${app_}</p><ol class="bilan">${rows}</ol>
      <div class="sheet-actions"><button class="btn primary" data-n>${tr('Nouvelle fiche')}</button><button class="btn ghost" data-h>${tr('Accueil')}</button></div>`, (el) => {
      el.querySelector('[data-n]').addEventListener('click', () => { sfx('tap'); app.closeSheet(); cahierMode(app); });
      el.querySelector('[data-h]').addEventListener('click', () => { sfx('tap'); app.goHome(); });
    });
  }
  exercise();
}
