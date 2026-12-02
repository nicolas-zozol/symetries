// Splash: shown from the first bytes, before the app bundle runs. Theme choice, loading music,
// install button (PWA), loading bar; then it starts the bundle kept in <script type="text/plain" id="app-js">.
// Plain script, no import: tools/build.mjs minifies it and replaces __PWA_URL__, __DICT__ (its strings in the
// locale of the page, empty in French) and __LANGS__ (the pages of each locale, relative to this one).
(() => {
  const W = window, D = document, B = D.body;
  const el = D.getElementById('splash'); if (!el) return;
  const $ = (s) => el.querySelector(s);
  const get = (k, d) => { try { const v = localStorage.getItem('symstars:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem('symstars:' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const now = () => performance.now();
  const t0 = now();
  const MIN = typeof W.__splashMinMs === 'number' ? W.__splashMinMs : 3000; // tests set 0
  const HOLD = 1500; // after a tap on the splash, time left to see its effect
  const FONT_CAP = 1500; // longest wait for the fonts after MIN
  const PWA_URL = __PWA_URL__;
  const DICT = __DICT__;
  const tr = (s) => DICT[s] ?? s;
  const LANGS = __LANGS__; // [[code, href, current]]
  let skin = get('skin', 'kawaii') === 'rock' ? 'rock' : 'kawaii';
  let lastTap = -Infinity, ready = false, finished = false, sheetOpen = false, fontsDone = false;

  // ── fonts: loaded without blocking the first paint
  const fontsReady = new Promise((res) => {
    const l = D.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Metal+Mania&family=Oswald:wght@400;500;600&family=Patrick+Hand&display=swap';
    l.onload = () => {
      const faces = skin === 'rock' ? ['40px "Metal Mania"', '500 16px Oswald'] : ['700 40px Fredoka', '500 16px Fredoka'];
      try { Promise.all(faces.map((f) => D.fonts.load(f))).then(res, res); } catch (e) { res(); }
    };
    l.onerror = res;
    D.head.appendChild(l);
  }).then(() => { fontsDone = true; });

  // ── music: synthesized loop (no file), starts on the first tap
  const music = (() => {
    let ac = null, out = null, timer = 0, next = 0, step = 0, noiseBuf = null, curve = null, on = false;
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const env = (g, t, peak, dur, a = 0.005) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    function tone(type, m, t, dur, peak) {
      const o = ac.createOscillator(); o.type = type; o.frequency.value = mtof(m);
      const g = ac.createGain(); env(g, t, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
    }
    function hit(t, dur, peak, freq, type = 'highpass') {
      const s = ac.createBufferSource(); s.buffer = noiseBuf;
      const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
      const g = ac.createGain(); env(g, t, peak, dur, 0.002); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05);
    }
    function kick(t, peak) {
      const o = ac.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      const g = ac.createGain(); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.3);
    }
    function guitar(m, t, dur, mute) {
      const sh = ac.createWaveShaper(); sh.curve = curve;
      const lp = ac.createBiquadFilter(); lp.frequency.value = mute ? 1200 : 3200;
      const g = ac.createGain(); env(g, t, 0.1, dur + (mute ? 0.03 : 0.18));
      sh.connect(lp); lp.connect(g); g.connect(out);
      for (const iv of [0, 7, 12]) {
        const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m + iv); o.detune.value = iv ? 5 : -5;
        const og = ac.createGain(); og.gain.value = 0.3; o.connect(og); og.connect(sh); o.start(t); o.stop(t + dur + 0.3);
      }
    }
    // kawaii: music box over C - Am - F - G, 116 bpm
    const KS = 60 / 116 / 2, CH = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], ARP = [0, 1, 2, 3, 2, 1, 2, 1];
    function kawaii(i, t) {
      const k = i % 8, bar = Math.floor(i / 8) % 4, ch = CH[bar];
      const notes = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24];
      tone('triangle', notes[ARP[k]], t, KS * 1.7, 0.09); tone('sine', notes[ARP[k]] + 12, t, KS * 0.6, 0.025);
      if (i % 32 === 0) [84, 88, 91, 96].forEach((m, j) => tone('sine', m, t + j * 0.04, 0.16, 0.035));
      if (k === 0 || k === 4) { tone('sine', ch[0] - 12, t, KS * 3.6, 0.16); kick(t, 0.32); }
      if (k === 2 || k === 6) hit(t, 0.09, 0.11, 1700, 'bandpass');
      if (k % 2) hit(t, 0.03, 0.03, 8000);
    }
    // rock: palm-muted E riff, 132 bpm
    const RS = 60 / 132 / 2, RIFF = [40, 40, 40, 40, 40, 40, 43, 45, 40, 40, 40, 40, 47, 45, 43, 42];
    function rock(i, t) {
      const k = i % 16, m = RIFF[k], open = m !== 40;
      guitar(m, t, open ? RS * 0.95 : RS * 0.45, !open);
      if (k % 4 === 0 || k === 7 || k === 10) kick(t, 0.6);
      if (k % 4 === 2) hit(t, 0.14, 0.2, 2000, 'bandpass');
      hit(t, 0.03, 0.035, 8000);
    }
    function pump() {
      if (!on) return;
      // 1 s scheduled ahead: the loop keeps playing while the bundle blocks the main thread
      while (next < ac.currentTime + 1) { const r = skin === 'rock'; (r ? rock : kawaii)(step++, next); next += r ? RS : KS; }
      timer = setTimeout(pump, 150);
    }
    function start() {
      if (on || finished || get('muted', false)) return;
      try {
        if (!ac) { const AC = W.AudioContext || W.webkitAudioContext; if (!AC) return; ac = W.__symAudioCtx || new AC(); W.__symAudioCtx = ac; }
        if (ac.state === 'suspended') ac.resume();
        if (!noiseBuf) {
          noiseBuf = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 512 - 1) * 8) * 0.8;
        }
        out = ac.createGain(); out.gain.setValueAtTime(0.0001, ac.currentTime); out.gain.exponentialRampToValueAtTime(0.5, ac.currentTime + 0.15); out.connect(ac.destination);
      } catch (e) { return; }
      on = true; next = ac.currentTime + 0.06; step = 0; pump();
    }
    function stop(fade = 0.08) {
      if (!on) return; on = false; clearTimeout(timer);
      const g = out;
      try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0.0001, ac.currentTime, fade / 3); } catch (e) { /* closed */ }
      setTimeout(() => { try { g.disconnect(); } catch (e) { /* gone */ } }, fade * 1000 + 1500);
    }
    return { start, stop, restart() { if (on) { stop(); start(); } }, get on() { return on; } };
  })();

  // ── theme
  const meta = D.querySelector('meta[name=theme-color]');
  const skinBtns = el.querySelectorAll('[data-sp-skin]');
  function paintSkin() {
    B.dataset.skin = skin;
    if (meta) meta.content = skin === 'rock' ? '#0b0b10' : '#ffd6ea';
    skinBtns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.spSkin === skin)));
  }
  paintSkin();
  skinBtns.forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.spSkin === skin) return;
    skin = b.dataset.spSkin; set('skin', skin); paintSkin(); say(); music.restart();
    try { W.__app && W.__app.applySkin && W.__app.applySkin(skin); } catch (e) { /* app not booted */ }
  }));

  // ── sound toggle
  const snd = $('#spSound');
  const paintSnd = () => { const m = get('muted', false); snd.setAttribute('aria-pressed', String(!m)); snd.setAttribute('aria-label', m ? tr('Activer le son') : tr('Couper le son')); };
  paintSnd();
  snd.addEventListener('click', () => {
    const m = !get('muted', false); set('muted', m); paintSnd();
    if (m) music.stop(); else music.start();
    try { W.__app && W.__app.setMuted && W.__app.setMuted(m); } catch (e) { /* app not booted */ }
  });
  el.addEventListener('pointerdown', () => { lastTap = now(); }, true);
  el.addEventListener('click', (e) => { lastTap = now(); if (!e.target.closest('#spSound')) music.start(); }, true);

  // ── install (PWA): only from a real https origin, never inside the claude.ai frame
  const mq = (q) => { try { return W.matchMedia(q).matches; } catch (e) { return false; } };
  const standalone = mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || mq('(display-mode: minimal-ui)') || W.navigator.standalone === true;
  let topLevel = false; try { topLevel = W.top === W; } catch (e) { /* cross-origin parent */ }
  const hosted = topLevel && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (hosted) {
    for (const [rel, href] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icons/apple-touch-icon.png']]) { const l = D.createElement('link'); l.rel = rel; l.href = href; D.head.appendChild(l); }
    if ('serviceWorker' in navigator) W.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* no offline mode */ }); });
  }
  const loads = get('loads', 0) + 1; set('loads', loads);

  // ── language: links to the page of each locale, on a real site only (the claude.ai artifact is one page)
  const langLinks = () => LANGS.map(([code, href, cur]) => `<a href="${href}" hreflang="${code}" lang="${code}"${cur ? ' aria-current="page"' : ''}>${code.toUpperCase()}</a>`).join('');
  function fillLangs(box, shown) { if (box && shown && hosted && LANGS.length > 1) { box.innerHTML = langLinks(); shown.hidden = false; } }
  fillLangs($('#spLangs'), $('#spLangs'));
  const homeLangs = () => fillLangs(D.getElementById('homeLangs'), D.getElementById('homeLangRow'));
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', homeLangs); else homeLangs();
  const inst = $('#spInstall');
  let bip = null;
  const onBip = (e) => { e.preventDefault(); bip = e; };
  if (standalone) inst.remove();
  else {
    if (loads >= 5) inst.classList.add('sparkle');
    W.addEventListener('beforeinstallprompt', onBip);
    W.addEventListener('appinstalled', () => inst.remove());
    inst.addEventListener('click', async () => {
      if (!bip) return help();
      const e = bip; bip = null;
      try { await e.prompt(); const c = await e.userChoice; if (c && c.outcome === 'accepted') inst.remove(); } catch (er) { help(); }
    });
  }

  const sheet = $('#spSheet');
  const steps = ios
    ? `<li>${tr('Touche le bouton <b>Partager</b> de Safari (le carré avec une flèche).')}</li><li>${tr("Choisis <b>Sur l'écran d'accueil</b>.")}</li>`
    : `<li>${tr('Ouvre le menu <b>⋮</b> du navigateur.')}</li><li>${tr("Choisis <b>Installer l'appli</b> ou <b>Ajouter à l'écran d'accueil</b>.")}</li>`;
  function help() {
    const body = $('#spSheetBody');
    if (hosted) body.innerHTML = `<ol>${steps}</ol><p class="sp-small">${tr("L'appli s'ouvre ensuite depuis l'écran d'accueil, plus vite, même sans internet.")}</p>`;
    else {
      body.innerHTML = `<p>${tr("Ici, l'appli ne peut pas s'installer. Ouvre-la dans {browser} avec ce lien :").replace('{browser}', ios ? 'Safari' : 'Chrome')}</p>`
        + `<a class="sp-go" target="_blank" rel="noopener">${tr('Ouvrir la version à installer')}</a>`
        + `<p class="sp-url"><span></span><button type="button" class="sp-copy">${tr('Copier')}</button></p>`
        + `<p class="sp-small">${tr('Puis, là-bas :')}</p><ol class="sp-small">${steps}</ol>`;
      body.querySelector('.sp-go').href = PWA_URL;
      body.querySelector('.sp-url span').textContent = PWA_URL;
      const cp = body.querySelector('.sp-copy');
      cp.addEventListener('click', () => {
        try { navigator.clipboard.writeText(PWA_URL).then(() => { cp.textContent = tr('Copié !'); }, () => { cp.textContent = tr('Copie impossible'); }); } catch (e) { cp.textContent = tr('Copie impossible'); }
      });
    }
    sheetOpen = true; sheet.hidden = false; $('#spSheetOk').focus({ preventScroll: true });
  }
  function closeHelp() { sheetOpen = false; sheet.hidden = true; lastTap = now(); if (inst.isConnected) inst.focus({ preventScroll: true }); maybeFinish(); }
  $('#spSheetOk').addEventListener('click', closeHelp);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeHelp(); });

  // ── loading bar and messages
  const MSG = {
    kawaii: [tr('On colle les paillettes…'), tr('On plie les cœurs en deux…'), tr('Échauffement des voix…'), tr('On cherche les axes…')],
    rock: [tr('Accordage des guitares…'), tr('Branchement des amplis…'), tr('Balance son…'), tr('On cherche les axes…')],
  };
  const msg = $('#spMsg'); let mi = 0;
  function say() { msg.textContent = MSG[skin][mi++ % 4]; }
  say(); const msgTimer = setInterval(say, 900);
  const bar = $('.sp-bar i');
  let anim = null;
  try { anim = bar.animate([{ transform: 'scaleX(.04)' }, { transform: 'scaleX(.9)' }], { duration: Math.max(MIN, 1500), easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }); } catch (e) { bar.style.transform = 'scaleX(.6)'; }

  // ── start the app bundle once the splash has painted
  let started = false;
  function boot() {
    if (started) return; started = true;
    const code = D.getElementById('app-js');
    if (code) { const s = D.createElement('script'); s.text = code.textContent; code.remove(); D.body.appendChild(s); }
    let warm = null;
    try { warm = W.__app && W.__app.prewarm ? W.__app.prewarm() : null; } catch (e) { /* no warm-up */ }
    Promise.race([Promise.resolve(warm), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(() => { ready = true; maybeFinish(); });
  }
  const afterPaint = () => { requestAnimationFrame(() => setTimeout(boot, 0)); setTimeout(boot, 400); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', afterPaint); else afterPaint();
  setTimeout(() => { ready = true; maybeFinish(); }, 15000); // the splash never stays forever

  function maybeFinish() {
    if (finished || !ready || sheetOpen) return;
    const t = now(), wait = Math.max(t0 + MIN, lastTap + HOLD) - t;
    if (wait > 0) { setTimeout(maybeFinish, wait + 20); return; }
    if (!fontsDone && t < t0 + MIN + FONT_CAP) { fontsReady.then(maybeFinish); setTimeout(maybeFinish, t0 + MIN + FONT_CAP - t + 20); return; }
    finished = true; clearInterval(msgTimer);
    try { const cur = getComputedStyle(bar).transform; if (anim) anim.cancel(); bar.animate([{ transform: cur === 'none' ? 'scaleX(.9)' : cur }, { transform: 'scaleX(1)' }], { duration: 250, fill: 'forwards' }); } catch (e) { bar.style.transform = 'none'; }
    $('.sp-bar').setAttribute('aria-valuenow', '100');
    msg.textContent = tr("C'est parti !");
    music.stop(1.4);
    W.removeEventListener('beforeinstallprompt', onBip);
    setTimeout(() => { el.classList.add('out'); D.documentElement.classList.remove('sp-on'); }, 320);
    setTimeout(() => { el.remove(); W.__splashDoneAt = now(); W.__splashDone = true; W.dispatchEvent(new Event('splashdone')); }, 800);
  }

  W.__splash = { music: () => music.on, loads, hosted, standalone };
})();
