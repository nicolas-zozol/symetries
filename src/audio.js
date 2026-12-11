/**
 * Package audio — Web Audio synth: effects, jingles, custom music.
 *
 * Design: ./features/peluche/coupe-sabre/coupe-sabre.design.md
 * Requirements: R-COUPESABRE-21
 */
// Web Audio synth: everything is generated here, so no rights issue.
let ctx = null, master = null, muted = false, noiseBuf = null, distCurve = null;
let skin = 'kawaii';
const custom = { kawaii: null, rock: null };
let currentSrc = null;

export function setSkin(s) { skin = s; }
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.85; }
export function isMuted() { return muted; }

export function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = window.__symAudioCtx || new AC(); window.__symAudioCtx = ctx; // shared with the splash music
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.85;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      master.connect(comp); comp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      distCurve = new Float32Array(2048);
      for (let i = 0; i < 2048; i++) { const x = (i / 1024) - 1; distCurve[i] = Math.tanh(x * 9) * 0.9; }
      loadCustom();
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { /* audio unavailable */ }
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const ok = () => ctx && !muted;

// ───────────── instruments
function env(g, t, a, peak, dur, rel = 0.08) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * 0.4), t + Math.max(a + 0.01, dur));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel);
}
function tone(freq, t, dur, { type = 'triangle', gain = 0.2, a = 0.005, rel = 0.12, cutoff = 0, dest = master, detune = 0, slide = 0 } = {}) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  const g = ctx.createGain(); env(g, t, a, gain, dur, rel);
  let node = o;
  if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); node = f; }
  node.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + rel + 0.05);
}
function pluck(m, t, dur, gain = 0.16) {
  const f = mtof(m);
  tone(f, t, dur, { type: 'triangle', gain, rel: 0.25 });
  tone(f * 2, t, dur * 0.5, { type: 'sine', gain: gain * 0.35, rel: 0.15 });
  tone(f * 4.01, t, 0.06, { type: 'sine', gain: gain * 0.25, rel: 0.05 });
}
function noise(t, dur, { gain = 0.2, type = 'highpass', freq = 6000, q = 0.7, dest = master, sweepTo = 0 } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  const g = ctx.createGain(); env(g, t, 0.003, gain, dur, 0.04);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.1);
}
function kick(t, gain = 0.9) {
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.35);
}
const clap = (t) => { noise(t, 0.12, { gain: 0.35, type: 'bandpass', freq: 1500, q: 0.9 }); noise(t + 0.012, 0.1, { gain: 0.25, type: 'bandpass', freq: 1800, q: 0.9 }); };
const hat = (t, g = 0.08) => noise(t, 0.04, { gain: g, freq: 8000 });
const snare = (t) => { noise(t, 0.16, { gain: 0.45, type: 'bandpass', freq: 2200, q: 0.6 }); tone(190, t, 0.08, { type: 'triangle', gain: 0.25, slide: 0.6 }); };
const crash = (t, g = 0.22) => noise(t, 1.3, { gain: g, freq: 5000, q: 0.3 });

function guitar(root, t, dur, { mute = false, gain = 0.16 } = {}) {
  const shaper = ctx.createWaveShaper(); shaper.curve = distCurve; shaper.oversample = '4x';
  const pre = ctx.createGain(); pre.gain.value = 1.8;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = mute ? 1100 : 3600; lp.Q.value = 0.8;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90;
  const out = ctx.createGain(); env(out, t, 0.004, gain, mute ? Math.min(dur, 0.11) : dur, mute ? 0.05 : 0.35);
  pre.connect(shaper); shaper.connect(lp); lp.connect(hp); hp.connect(out); out.connect(master);
  for (const [iv, det] of [[0, -7], [0, 7], [7, 0], [12, 3]]) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(root + iv); o.detune.value = det;
    const g = ctx.createGain(); g.gain.value = 0.25; o.connect(g); g.connect(pre);
    o.start(t); o.stop(t + dur + 0.5);
  }
}
function lead(m, t, dur) {
  const shaper = ctx.createWaveShaper(); shaper.curve = distCurve;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
  const out = ctx.createGain(); env(out, t, 0.01, 0.09, dur, 0.4);
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(mtof(m - 2), t); o.frequency.linearRampToValueAtTime(mtof(m), t + 0.12);
  const lfo = ctx.createOscillator(); lfo.frequency.value = 6.5; const lg = ctx.createGain(); lg.gain.value = 14; lfo.connect(lg); lg.connect(o.detune);
  o.connect(shaper); shaper.connect(lp); lp.connect(out); out.connect(master);
  o.start(t); lfo.start(t); o.stop(t + dur + 0.5); lfo.stop(t + dur + 0.5);
}

// ───────────── sound effects
export function sfx(name, n = 1) {
  if (!ok()) return;
  const t = ctx.currentTime + 0.01;
  const rock = skin === 'rock';
  switch (name) {
    case 'tap': tone(rock ? 220 : 880, t, 0.04, { type: rock ? 'square' : 'sine', gain: 0.06, cutoff: rock ? 1200 : 0 }); break;
    case 'draw': tone(rock ? 330 : 1320, t, 0.05, { type: 'sine', gain: 0.05, slide: 1.5 }); break;
    case 'ok':
      if (rock) { guitar(45 + Math.min(n - 1, 5), t, 0.45); crash(t, 0.08); }
      else { const base = 84 + Math.min(n - 1, 6) * 2; [0, 4, 7, 12].forEach((iv, i) => pluck(base + iv - 12, t + i * 0.06, 0.18, 0.14)); noise(t + 0.2, 0.25, { gain: 0.05, freq: 9000 }); }
      break;
    case 'wrong':
      if (rock) { guitar(39, t, 0.5, { gain: 0.12 }); tone(110, t, 0.5, { type: 'sawtooth', gain: 0.1, slide: 0.5, cutoff: 900 }); }
      else { tone(520, t, 0.14, { type: 'sine', gain: 0.18, slide: 0.7 }); tone(390, t + 0.16, 0.22, { type: 'sine', gain: 0.18, slide: 0.6 }); }
      break;
    case 'fold': noise(t, 0.55, { gain: 0.09, type: 'bandpass', freq: 400, q: 1.2, sweepTo: 3200 }); break;
    case 'shing': noise(t, 0.18, { gain: 0.1, type: 'highpass', freq: 5200, q: 0.7, sweepTo: 9000 }); tone(rock ? 1760 : 1320, t, 0.22, { type: 'triangle', gain: 0.05, slide: 1.6, cutoff: 6000 }); break;
    case 'turn': noise(t, 0.9, { gain: 0.07, type: 'bandpass', freq: 2400, q: 2, sweepTo: 500 }); break;
    case 'tick': tone(rock ? 600 : 1500, t, 0.03, { type: 'square', gain: 0.04, cutoff: 3000 }); break;
    case 'card':
      if (rock) { guitar(52, t, 0.25); guitar(57, t + 0.25, 0.6); crash(t + 0.25, 0.12); }
      else { [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => pluck(m, t + i * 0.05, 0.25, 0.1)); }
      break;
    case 'perfect':
      if (rock) { guitar(40, t, 0.2, { mute: true }); guitar(40, t + 0.15, 0.2, { mute: true }); guitar(47, t + 0.3, 0.7); kick(t); kick(t + 0.3); crash(t + 0.3, 0.15); }
      else { [76, 79, 84, 88].forEach((m, i) => pluck(m, t + i * 0.08, 0.3, 0.13)); clap(t + 0.32); kick(t + 0.32, 0.5); }
      break;
    case 'gameover':
      if (rock) { guitar(40, t, 1.2, { gain: 0.14 }); tone(82, t, 1.2, { type: 'sawtooth', gain: 0.12, slide: 0.3, cutoff: 600 }); }
      else { [72, 67, 64, 60].forEach((m, i) => pluck(m, t + i * 0.18, 0.3, 0.12)); }
      break;
  }
}

// ───────────── victory jingles (≈7 s, original compositions)
export function victory() {
  if (!ok()) return;
  if (custom[skin]) return playCustom(custom[skin]);
  return skin === 'rock' ? rockJingle() : kpopJingle();
}
function kpopJingle() {
  const t0 = ctx.currentTime + 0.05, s = 60 / 128 / 2; // 8th note
  // intro sparkle
  [84, 88, 91, 96, 100].forEach((m, i) => pluck(m, t0 + i * 0.035, 0.12, 0.06));
  const t = t0 + 0.25;
  const mel = [[0, 76, 1], [1, 79, 1], [2, 81, 1], [3, 79, 1], [4, 76, 2], [6, 72, 1], [7, 74, 1],
    [8, 74, 1], [9, 79, 1], [10, 83, 1], [11, 81, 1], [12, 79, 3], [15, 74, 1],
    [16, 76, 1], [17, 81, 1], [18, 84, 1], [19, 83, 1], [20, 81, 2], [22, 79, 1], [23, 76, 1],
    [24, 77, 1], [25, 81, 1], [26, 79, 1], [27, 77, 1], [28, 76, 1], [29, 79, 1], [30, 84, 4]];
  mel.forEach(([st, m, l]) => pluck(m, t + st * s, l * s * 0.95, 0.15));
  const roots = [48, 43, 45, 41];
  const chords = [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65]];
  for (let bar = 0; bar < 4; bar++) {
    const tb = t + bar * 8 * s;
    chords[bar].forEach((m) => tone(mtof(m), tb, 8 * s * 0.95, { type: 'sawtooth', gain: 0.035, a: 0.03, cutoff: 1800, rel: 0.2 }));
    for (let k = 0; k < 8; k++) {
      const tk = tb + k * s;
      tone(mtof(roots[bar] + (k % 2 ? 12 : 0)), tk, s * 0.8, { type: 'sawtooth', gain: 0.09, cutoff: 700, rel: 0.05 });
      if (k % 2 === 0) kick(tk, 0.7);
      if (k === 2 || k === 6) clap(tk);
      if (k % 2 === 1) hat(tk);
    }
  }
  noise(t + 30 * s, 1.2, { gain: 0.06, freq: 9000 });
}
function rockJingle() {
  const t = ctx.currentTime + 0.05, s = 60 / 140 / 2;
  const riff = [[0, 40, 1, 1], [1, 40, 1, 1], [2, 40, 1, 1], [3, 40, 1, 1], [4, 43, 2, 0], [6, 45, 2, 0],
    [8, 40, 1, 1], [9, 40, 1, 1], [10, 40, 1, 1], [11, 40, 1, 1], [12, 46, 1, 0], [13, 45, 1, 0], [14, 43, 2, 0],
    [16, 40, 1, 1], [17, 40, 1, 1], [18, 40, 1, 1], [19, 40, 1, 1], [20, 43, 2, 0], [22, 45, 2, 0],
    [24, 40, 1, 1], [25, 40, 1, 1], [26, 43, 1, 0], [27, 45, 1, 0], [28, 40, 6, 0]];
  riff.forEach(([st, m, l, mute]) => guitar(m, t + st * s, l * s * 0.95, { mute: !!mute }));
  for (let k = 0; k < 32; k++) {
    const tk = t + k * s;
    if (k < 28) { if (k % 2 === 0 || k % 8 === 3) kick(tk, 0.85); if (k % 4 === 2) snare(tk); hat(tk, 0.06); }
  }
  crash(t); crash(t + 16 * s, 0.15); crash(t + 28 * s, 0.3); kick(t + 28 * s);
  lead(88, t + 28 * s, 1.4);
}

// ───────────── custom victory music (file chosen on the phone, kept in IndexedDB)
function idb() {
  return new Promise((res, rej) => {
    try { const r = indexedDB.open('symetrie-stars', 1); r.onupgradeneeded = () => r.result.createObjectStore('audio'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
  });
}
async function loadCustom() {
  try {
    const db = await idb();
    for (const k of ['kawaii', 'rock']) {
      const buf = await new Promise((res) => { const q = db.transaction('audio').objectStore('audio').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); });
      if (buf) custom[k] = await ctx.decodeAudioData(buf.slice(0));
    }
  } catch (e) { /* storage unavailable */ }
}
export async function setCustomMusic(which, file) {
  unlock(); if (!ctx) throw new Error('audio');
  const ab = await file.arrayBuffer();
  const decoded = await ctx.decodeAudioData(ab.slice(0));
  custom[which] = decoded;
  try { const db = await idb(); db.transaction('audio', 'readwrite').objectStore('audio').put(ab, which); } catch (e) { /* session only */ }
  return decoded.duration;
}
export async function clearCustomMusic(which) {
  custom[which] = null;
  try { const db = await idb(); db.transaction('audio', 'readwrite').objectStore('audio').delete(which); } catch (e) { /* ignore */ }
}
export const hasCustom = (which) => !!custom[which];
function playCustom(buf) {
  stopCustom();
  const s = ctx.createBufferSource(); s.buffer = buf;
  const g = ctx.createGain(); const t = ctx.currentTime; const L = Math.min(9, buf.duration);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.15);
  g.gain.setValueAtTime(0.9, t + L - 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + L);
  s.connect(g); g.connect(master); s.start(t); s.stop(t + L + 0.05); currentSrc = s;
}
export function stopCustom() { try { currentSrc?.stop(); } catch (e) { /* already stopped */ } currentSrc = null; }
