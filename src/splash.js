/**
 * Package splash: the home screen, shown from the first bytes, before the app bundle runs. It stays until the
 * "C'est parti !" tap: family choice, loading gauge in the main button, install button (PWA), music loop handed to the app.
 *
 * Design: ./features/peluche/accueil-start/accueil-start.design.md
 * Requirements: R-ACCUEILSTART-01, R-ACCUEILSTART-02, R-ACCUEILSTART-04, R-ACCUEILSTART-21, R-ACCUEILSTART-22, R-ACCUEILSTART-23,
 * R-ACCUEILSTART-24, R-ACCUEILSTART-25, R-ACCUEILSTART-41, R-ACCUEILSTART-42, R-ACCUEILSTART-44, R-ACCUEILSTART-61,
 * R-ACCUEILSTART-62, R-ACCUEILSTART-63
 *
 * Design: ./features/peluche/tuto-installation/tuto-installation.design.md
 * Requirements: R-TUTOINSTALL-01, R-TUTOINSTALL-02, R-TUTOINSTALL-03, R-TUTOINSTALL-04, R-TUTOINSTALL-06, R-TUTOINSTALL-21,
 * R-TUTOINSTALL-22, R-TUTOINSTALL-23, R-TUTOINSTALL-24, R-TUTOINSTALL-41, R-TUTOINSTALL-42, R-TUTOINSTALL-43, R-TUTOINSTALL-44,
 * R-TUTOINSTALL-61, R-TUTOINSTALL-62, R-TUTOINSTALL-63, R-TUTOINSTALL-64, R-TUTOINSTALL-85
 */
// It starts the bundle kept in <script type="text/plain" id="app-js">.
// Plain script, no import: tools/build.mjs minifies it and replaces __PWA_URL__ and __DICT__ (its strings in the
// locale of the page, empty in French).
(() => {
  const W = window, D = document, B = D.body;
  const el = D.getElementById('splash'); if (!el) return;
  const $ = (s) => el.querySelector(s);
  const get = (k, d) => { try { const v = localStorage.getItem('symstars:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem('symstars:' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const CAP = 15000; // the home never keeps the button locked longer
  const PWA_URL = __PWA_URL__;
  const DICT = __DICT__;
  const tr = (s) => DICT[s] ?? s;
  let skin = get('skin', 'kawaii') === 'rock' ? 'rock' : 'kawaii';
  let entered = false;

  // ── fonts: loaded without blocking the first paint, nothing waits for them
  const fonts = D.createElement('link'); fonts.rel = 'stylesheet';
  fonts.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Metal+Mania&family=Oswald:wght@400;500;600&family=Patrick+Hand&display=swap';
  D.head.appendChild(fonts);

  // ── music: synthesized loop (no file), starts on the first tap; handed to the app at "C'est parti !" (ThemeLoop)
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
      if (on || get('muted', false)) return;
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
    return {
      start, stop,
      setSkin(sk) { skin = sk === 'rock' ? 'rock' : 'kawaii'; if (on) { stop(); start(); } },
      isOn: () => on,
    };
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
    skin = b.dataset.spSkin; set('skin', skin); paintSkin(); music.setSkin(skin);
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
  el.addEventListener('click', (e) => { if (!entered && !e.target.closest('#spSound')) music.start(); }, true);

  // ── install (PWA): the panel by platform; direct install only where the browser holds a beforeinstallprompt event
  const mq = (q) => { try { return W.matchMedia(q).matches; } catch (e) { return false; } };
  const standalone = mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || mq('(display-mode: minimal-ui)') || W.navigator.standalone === true;
  let topLevel = false; try { topLevel = W.top === W; } catch (e) { /* cross-origin parent */ }
  const hosted = topLevel && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
  if (hosted) {
    for (const [rel, href] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icons/apple-touch-icon.png']]) { const l = D.createElement('link'); l.rel = rel; l.href = href; D.head.appendChild(l); }
    if ('serviceWorker' in navigator) W.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* no offline mode */ }); });
  }
  const loads = get('loads', 0) + 1; set('loads', loads);

  const TAB_KEY = 'symstars:installTab', TABS = ['iphone', 'android', 'desktop'];

  function detectInstall() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const place = !topLevel ? 'artifact' : /WhatsApp|Instagram/.test(ua) ? 'inapp' : 'browser';
    const tab = ios ? 'iphone' : /Android/.test(ua) ? 'android' : 'desktop';
    return { place, tab, firefoxDesktop: /Firefox\//.test(ua) && !/Android|Mobile/.test(ua) };
  }

  function installSource() {
    let held = null, fired = false; const cbs = [];
    const fire = () => { if (fired) return; fired = true; cbs.forEach((cb) => cb()); };
    const onBip = (e) => { e.preventDefault(); held = e; };
    const onInstalled = () => { held = null; fire(); };
    W.addEventListener('beforeinstallprompt', onBip);
    W.addEventListener('appinstalled', onInstalled);
    return {
      canPromptNow: () => held !== null,
      async promptNow() {
        if (!held) return 'unavailable';
        const e = held; held = null;
        try {
          await e.prompt();
          const c = await e.userChoice;
          if (c && c.outcome === 'accepted') { fire(); return 'accepted'; }
          return 'dismissed';
        } catch (er) { return 'unavailable'; }
      },
      onInstalled: (cb) => { cbs.push(cb); },
      stop: () => { W.removeEventListener('beforeinstallprompt', onBip); W.removeEventListener('appinstalled', onInstalled); },
    };
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* no clipboard API here */ }
    try {
      const t = D.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
      B.appendChild(t); t.select(); const ok = D.execCommand('copy'); t.remove(); return ok;
    } catch (e) { return false; }
  }

  function installPanel(root, ctx, source) {
    const q = (s) => root.querySelector(s), qa = (s) => [...root.querySelectorAll(s)];
    const tabBtns = qa('[data-sp-tab]'), panes = qa('[data-sp-pane]');
    const cp = q('#spCopy'), addr = q('#spAddr'), cpLabel = cp.textContent;
    let shown = null, opened = false;
    const stored = () => { try { const t = sessionStorage.getItem(TAB_KEY); return TABS.includes(t) ? t : null; } catch (e) { return null; } };
    function select(t) {
      shown = t;
      tabBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.spTab === t)));
      panes.forEach((p) => p.classList.toggle('on', p.dataset.spPane === t));
    }
    tabBtns.forEach((b) => b.addEventListener('click', () => {
      select(b.dataset.spTab);
      try { sessionStorage.setItem(TAB_KEY, b.dataset.spTab); } catch (e) { /* private mode or frame */ }
    }));
    const sync = () => {
      qa('[data-for]').forEach((e) => { e.hidden = !e.dataset.for.split(' ').includes(ctx.place); });
      qa('[data-sp-fox]').forEach((e) => { e.hidden = !ctx.firefoxDesktop; });
      qa('[data-sp-nofox]').forEach((e) => { e.hidden = ctx.firefoxDesktop; });
    };
    function open() {
      if (opened) return;
      opened = true; sync();
      if (ctx.place === 'browser') {
        select(stored() || ctx.tab);
        const now = source.canPromptNow();
        qa('[data-sp-direct]').forEach((e) => { e.hidden = !now; });
      } else { cp.textContent = cpLabel; addr.hidden = true; }
      root.hidden = false;
      const f = [q('[role=tab][aria-selected=true]'), cp, q('#spLater')].find((e) => e && e.offsetParent);
      if (f) f.focus({ preventScroll: true });
    }
    function close() {
      if (!opened) return;
      opened = false; shown = null; root.hidden = true;
      const b = D.getElementById('spInstall'); if (b) b.focus({ preventScroll: true });
    }
    q('#spLater').addEventListener('click', close);
    root.addEventListener('click', (e) => { if (e.target === root) close(); });
    qa('[data-sp-now]').forEach((btn) => btn.addEventListener('click', async () => {
      const out = await source.promptNow();
      if (out === 'accepted') close();
      else qa('.sp-direct').forEach((e) => { e.hidden = true; });
    }));
    cp.addEventListener('click', async () => {
      if (await copyText(PWA_URL)) { cp.textContent = tr('Lien copié !'); addr.hidden = true; return; }
      cp.textContent = cpLabel; addr.textContent = PWA_URL; addr.hidden = false;
    });
    source.onInstalled(close);
    return { open, close, isOpen: () => opened, tab: () => shown };
  }

  const context = detectInstall();
  const inst = $('#spInstall');
  let panel = null;
  const source = standalone ? null : installSource();
  if (standalone) inst.remove();
  else {
    if (loads >= 5) inst.classList.add('sparkle');
    panel = installPanel($('#spSheet'), context, source);
    source.onInstalled(() => inst.remove());
    inst.addEventListener('click', () => panel.open());
  }

  // ── main button: gauge fed by real steps (page painted 10, bundle run 70, warm-up over 100), then "C'est parti !"
  const go = $('#spGo'), fill = $('.sp-fill'), label = $('.sp-label');
  let n = 0;
  function setN(v) {
    if (v <= n || entered || !go.disabled) return;
    n = v;
    fill.style.transform = `scaleX(${n / 100})`;
    label.textContent = tr('Chargement · {n} %').replace('{n}', n);
    go.setAttribute('aria-valuenow', String(n));
  }
  label.textContent = tr('Chargement · {n} %').replace('{n}', 0);
  function unlockGo() {
    if (!go.disabled) return;
    n = 100; fill.style.transform = 'scaleX(1)';
    go.disabled = false;
    ['role', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow'].forEach((a) => go.removeAttribute(a));
    label.textContent = tr("C'est parti !");
  }
  setTimeout(unlockGo, CAP);

  // ── start the app bundle once the splash has painted
  let started = false;
  function boot() {
    if (started) return; started = true;
    const code = D.getElementById('app-js');
    if (code) { const s = D.createElement('script'); s.text = code.textContent; code.remove(); D.body.appendChild(s); }
    if (!W.__app) return;
    setN(70);
    let warm = null;
    try { warm = W.__app.prewarm ? W.__app.prewarm() : null; } catch (e) { /* no warm-up */ }
    Promise.resolve(warm).catch(() => {}).then(unlockGo);
  }
  const afterPaint = () => { requestAnimationFrame(() => { setN(10); setTimeout(boot, 0); }); setTimeout(boot, 400); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', afterPaint); else afterPaint();

  // ── "C'est parti !": the first audio gesture; the music goes to the app, the splash fades and leaves
  go.addEventListener('click', () => {
    if (entered || go.disabled) return; entered = true;
    try { W.__app?.adoptMusic?.(music); } catch (e) { /* app not booted */ }
    W.__splashDone = true; W.dispatchEvent(new Event('splashdone'));
    if (source) source.stop();
    el.classList.add('out'); D.documentElement.classList.remove('sp-on');
    setTimeout(() => el.remove(), 500);
  });

  W.__splash = { music: () => music.isOn(), loads, hosted, standalone, installPlace: () => context.place, installTab: () => (panel ? panel.tab() : null) };
})();
