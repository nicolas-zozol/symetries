/**
 * Package velvet — paints the embroidered velvet of a peluche: the body texture and the sparkles around it.
 *
 * Design: ./features/peluche/famille-peluches/famille-peluches.design.md
 * Requirements: R-VELOURS-41, R-VELOURS-42, R-VELOURS-43, R-VELOURS-45
 */
import * as THREE from 'three';

const MAX_SIDE = 512;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
const toHex = (c) => '#' + c.match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('');

/** Canvas texture framed on f.bb, painted on the right half and mirrored, so it is symmetric pixel for pixel. */
export function velvetTexture(f) {
  const [x0, y0, x1, y1] = f.bb, w = x1 - x0, h = y1 - y0;
  const k = MAX_SIDE / Math.max(w, h);
  const W = Math.round((w * k) / 2) * 2, H = Math.round(h * k);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const px = (x) => ((x - x0) / w) * W, py = (y) => ((y1 - y) / h) * H, unit = W / 400;
  const base = f.palette[f.velvet.base];

  const grad = g.createRadialGradient(W / 2, 0.32 * H, 0, W / 2, 0.32 * H, 0.78 * Math.max(W, H));
  grad.addColorStop(0, mix(base, '#ffffff', 0.55)); grad.addColorStop(0.6, base); grad.addColorStop(1, mix(base, '#7a1a4a', 0.22));
  g.fillStyle = grad; g.fillRect(0, 0, W, H);

  g.save(); g.beginPath();
  for (const part of f.parts) for (const ring of [part.outer, ...part.holes]) { ring.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)))); g.closePath(); }
  g.clip('evenodd'); g.lineJoin = 'round';
  const shade = toHex(mix(base, '#5a1a3a', 0.6));
  for (const [lw, a] of [[34, 0.07], [20, 0.09], [9, 0.12]]) { g.lineWidth = lw * unit; g.strokeStyle = rgba(shade, a); g.stroke(); }
  g.restore();

  let seed = 7;
  const noise = document.createElement('canvas'); noise.width = W / 2; noise.height = H;
  const nctx = noise.getContext('2d'), img = nctx.createImageData(W / 2, H);
  for (let i = 0; i < img.data.length; i += 4) { seed = (seed * 1664525 + 1013904223) >>> 0; const v = seed >>> 24; img.data[i] = img.data[i + 1] = img.data[i + 2] = v > 127 ? 255 : 0; img.data[i + 3] = Math.abs(v - 128) >> 3; }
  nctx.putImageData(img, 0, 0); g.drawImage(noise, W / 2, 0);

  for (const [x, y] of f.velvet.highlights) {
    g.save(); g.translate(px(x), py(y)); g.scale(0.13 * W, 0.075 * H);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
  }
  g.strokeStyle = mix(base, '#c43a7a', 0.55); g.lineWidth = 1.8 * unit; g.setLineDash([4 * unit, 4 * unit]); g.lineCap = 'round';
  for (const seam of f.velvet.seams) { g.beginPath(); seam.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)))); g.stroke(); }
  g.setLineDash([]);

  for (const el of f.elements) {
    if (!/^cheek/.test(el.color)) continue;
    const xs = el.pts.map((p) => p[0]), ys = el.pts.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, rx = (Math.max(...xs) - Math.min(...xs)) / 2, ry = (Math.max(...ys) - Math.min(...ys)) / 2;
    if (cx <= 0) continue;
    g.save(); g.translate(px(cx), py(cy));
    if (f.velvet.cheeks === 'floue') {
      g.scale((rx / w) * W * 1.9, (ry / h) * H * 1.9);
      const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, rgba(f.palette[el.color], 0.75)); r.addColorStop(1, rgba(f.palette[el.color], 0));
      g.fillStyle = r; g.fillRect(-1, -1, 2, 2);
    } else {
      g.strokeStyle = '#d76a9a'; g.lineWidth = 1.5 * unit; g.setLineDash([2 * unit, 2 * unit]);
      g.beginPath(); g.ellipse(0, 0, (rx / w) * W * 1.15, (ry / h) * H * 1.15, 0, 0, 2 * Math.PI); g.stroke();
    }
    g.restore();
  }

  const half = document.createElement('canvas'); half.width = W / 2; half.height = H;
  half.getContext('2d').drawImage(c, W / 2, 0, W / 2, H, 0, 0, W / 2, H);
  g.clearRect(0, 0, W / 2, H);
  g.save(); g.translate(W / 2, 0); g.scale(-1, 1); g.drawImage(half, 0, 0); g.restore();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / w, 1 / h); t.offset.set(-x0 / w, -y0 / h);
  return t;
}

const SPARK = 0.075;
const sparkShape = () => {
  const s = new THREE.Shape(), pts = [[0, 1], [0.2, 0.2], [1, 0], [0.2, -0.2], [0, -1], [-0.2, -0.2], [-1, 0], [-0.2, 0.2]];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x * SPARK, y * SPARK) : s.moveTo(x * SPARK, y * SPARK)));
  return s;
};

/** Four-branch stars in mirrored pairs, white or #ffd23f, around the outline. */
export function sparkles(f) {
  const group = new THREE.Group(); group.userData.sparkles = true;
  f.velvet.sparkles.forEach(([x, y], i) => {
    const geo = new THREE.ShapeGeometry(sparkShape());
    const mat = new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : '#ffd23f', side: THREE.DoubleSide });
    for (const sx of [1, -1]) { const m = new THREE.Mesh(geo, mat); m.position.set(sx * x, y, 0.012); group.add(m); }
  });
  return group;
}
