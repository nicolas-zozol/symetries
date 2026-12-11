/**
 * Package stage — Three.js stage: a flat figure seen from the front, axis drawing, 3D folds and half-turns.
 *
 * Design: ./features/peluche/figures-details/figures-details.design.md
 * Requirements: R-FIGDETAILS-41, R-FIGDETAILS-42, R-FIGDETAILS-43
 * Design: ./features/peluche/famille-monstres/famille-monstres.design.md
 * Requirements: R-MONSTRES-41
 * Design: ./features/peluche/famille-peluches/famille-peluches.design.md
 * Requirements: R-VELOURS-41, R-VELOURS-43, R-VELOURS-44, R-VELOURS-46
 * Design: ./features/peluche/coupe-sabre/coupe-sabre.design.md
 * Requirements: R-COUPESABRE-21, R-COUPESABRE-22, R-COUPESABRE-23, R-COUPESABRE-24, R-COUPESABRE-42, R-COUPESABRE-43, R-COUPESABRE-63
 * Design: ./features/peluche/lance-centre/lance-centre.design.md
 * Requirements: R-LANCECENTRE-01, R-LANCECENTRE-02, R-LANCECENTRE-03, R-LANCECENTRE-04, R-LANCECENTRE-05
 */
import * as THREE from 'three';
import { ELEMENT_STROKE } from './figures.js';
import { FAMILY_LOOKS } from './skins.js';
import { velvetTexture, sparkles } from './velvet.js';

export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const SABRE_INK = '#0b0b10';
export const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

function dashTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 8;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 38, 8);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function gridTexture(line, bg) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = line; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

/** Triangles of a stroke of width w along each polyline; closed=false leaves the last point open, with round caps. */
export function strokeGeometry(rings, w, closed = true) {
  const pos = []; const h = w / 2; const seg = 10;
  const cap = (a) => {
    for (let k = 0; k < seg; k++) {
      const t1 = (k / seg) * 2 * Math.PI, t2 = ((k + 1) / seg) * 2 * Math.PI;
      pos.push(a[0], a[1], 0, a[0] + h * Math.cos(t1), a[1] + h * Math.sin(t1), 0, a[0] + h * Math.cos(t2), a[1] + h * Math.sin(t2), 0);
    }
  };
  for (const r of rings) {
    const n = r.length;
    const count = closed ? n : n - 1;
    for (let i = 0; i < count; i++) {
      const a = r[i], b = r[(i + 1) % n];
      const dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1;
      const nx = (-dy / L) * h, ny = (dx / L) * h;
      pos.push(a[0] + nx, a[1] + ny, 0, a[0] - nx, a[1] - ny, 0, b[0] + nx, b[1] + ny, 0, b[0] + nx, b[1] + ny, 0, a[0] - nx, a[1] - ny, 0, b[0] - nx, b[1] - ny, 0);
      cap(a);
    }
    if (!closed) cap(r[n - 1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const nor = new Float32Array(pos.length); for (let i = 2; i < nor.length; i += 3) nor[i] = 1;
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}

/** One geometry and material per element of f, in list order, with its palette colour and its height above the outline. */
export function elementGeometries(f) {
  return (f.elements || []).map((el, i) => {
    const closed = el.closed !== false;
    const geo = closed
      ? new THREE.ShapeGeometry(new THREE.Shape(el.pts.map(([x, y]) => new THREE.Vector2(x, y))))
      : strokeGeometry([el.pts], el.w ?? ELEMENT_STROKE, false);
    const color = f.palette[el.color];
    return { geo, color, mat: new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), z: 0.004 + i * 0.0005 };
  });
}

export function figureShapes(f) {
  return f.parts.map((p) => {
    const s = new THREE.Shape(p.outer.map(([x, y]) => new THREE.Vector2(x, y)));
    s.holes = p.holes.map((h) => new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    return s;
  });
}

export class Stage {
  constructor(host) {
    this.host = host;
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.localClippingEnabled = true;
    r.setClearColor(0x000000, 0);
    r.domElement.className = 'stage-canvas';
    host.appendChild(r.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.root = new THREE.Group(); this.world.add(this.root);
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.65));
    const dl = new THREE.DirectionalLight(0xffffff, 1.95); dl.position.set(0.7, 1.4, 2.4); this.scene.add(dl);
    const dl2 = new THREE.DirectionalLight(0xffffff, 0.9); dl2.position.set(-1, -0.6, -2); this.scene.add(dl2);
    this.tweens = []; this.clips = []; this.lines = new Set(); this.marks = new Set(); this.temps = new Set();
    this.dashTex = dashTexture();
    this.R = 1.3; this.input = 'none'; this.gen = 0; this.slash = 'line'; this.onSabre = null; this._sabre = null;
    this.pal = { fill: '#ff7ab8', verso: '#c9b6ff', stroke: '#4a2342', user: '#4a2342', sel: '#8b5cf6', ok: '#13b88e', wrong: '#ff3355', reveal: '#ffae00', calque: '#7c5cff', pin: '#ff2e88', pinStyle: 'pin', shaft: '#8a5a2b', tip: '#d9dde6', shade: '#000000', trail: '#ff4fa3', metal: 0 };
    this.ray = new THREE.Raycaster(); this.zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this._bindInput();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    this.resize();
    this._loop = this._loop.bind(this); this.running = true; requestAnimationFrame(this._loop);
  }

  // ───────────────────────── basics
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this._frame();
  }
  _frame() {
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const halfH = this.camera.aspect >= 1 ? this.R : this.R / this.camera.aspect;
    this.camera.position.set(0, 0, halfH / tan); this.camera.lookAt(0, 0, 0); this.camera.updateProjectionMatrix();
  }
  tween(dur, fn) {
    return new Promise((res) => { this.tweens.push({ t0: performance.now(), dur: dur * 1000, fn, res }); });
  }
  _loop(now) {
    if (!this.running) return;
    requestAnimationFrame(this._loop);
    const live = this.tweens; this.tweens = [];
    for (const tw of live) {
      const t = Math.min(1, (now - tw.t0) / tw.dur);
      try { tw.fn(t); } catch (e) { console.error(e); }
      if (t >= 1) tw.res(); else this.tweens.push(tw);
    }
    if (this.onFrame) this.onFrame(now);
    this.scene.updateMatrixWorld();
    for (const c of this.clips) c.world.copy(c.local).applyMatrix4(c.obj.matrixWorld);
    if (this.host.clientWidth) this.renderer.render(this.scene, this.camera);
  }
  flushTweens() { const t = this.tweens; this.tweens = []; t.forEach((tw) => { try { tw.fn(1); } catch (e) {} tw.res(); }); }

  bodyColor() { return this.f?.fill ? this.f.palette[this.f.fill] : this.pal.fill; }
  /** The own look of the current figure's family, undefined when it keeps the theme look. */
  look() { return this.f ? FAMILY_LOOKS[this.f.fam] : undefined; }
  /** Outline colour of the current figure: its family look, else the theme stroke. */
  strokeColor() { return this.look()?.outline ?? this.pal.stroke; }

  /** Unlit material carrying the velvet texture; texture and sparkles are temporaries disposed at the next setFigure. */
  _velvetMaterial(f) {
    const tex = velvetTexture(f), group = sparkles(f);
    this.velvetSparkles = group;
    const T = {
      gone: false,
      dispose: () => {
        if (T.gone) return; T.gone = true; this.temps.delete(T); tex.dispose();
        group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      },
    };
    this.temps.add(T);
    return new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
  }

  /** Soft halo of the family look: three wide strokes along the outline, behind the fill, in the figure group only; the stencil draws each pixel of a layer once. */
  _glow(g) {
    const look = this.look(); this.glows = [];
    if (!look?.glow) return;
    const rings = this.f.parts.flatMap((p) => [p.outer, ...p.holes]);
    [[0.34, 0.18], [0.22, 0.3], [0.12, 0.5]].forEach(([w, opacity], i) => {
      const geo = strokeGeometry(rings, w);
      const mat = new THREE.MeshBasicMaterial({ color: look.glow, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
        stencilWrite: true, stencilRef: i + 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
      const m = new THREE.Mesh(geo, mat); m.position.z = -0.01; m.renderOrder = i - 3; g.add(m);
      this.glows.push({ geo, mat });
    });
  }

  setPalette(p) {
    Object.assign(this.pal, p);
    if (this.fillMat && !this.f?.velvet) { this.fillMat.color.set(this.bodyColor()); this.fillMat.metalness = this.pal.metal || 0; this.fillMat.emissive.set(this.pal.emissive || '#000'); }
    if (this.strokeMat) this.strokeMat.color.set(this.strokeColor());
    for (const l of this.lines) this.styleLine(l, l.userData.style);
    if (this.paperMesh) this.setPaper(this.paperKind);
    for (const g of this.marks) if (g.userData.kind === 'pin') this._buildPin(g);
  }

  setPaper(kind) {
    this.paperKind = kind;
    if (this.paperMesh) { this.scene.remove(this.paperMesh); this.paperMesh.material.map.dispose(); this.paperMesh.material.dispose(); this.paperMesh = null; }
    if (!kind) return;
    const tex = gridTexture(this.pal.gridLine || '#9ec5ff', this.pal.gridBg || '#ffffff');
    tex.repeat.set(60, 60);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: tex }));
    m.position.z = -0.03; this.paperMesh = m; this.world.add(m);
    // align the grid so that the figure frame centre sits on a node
    tex.offset.set(0, 0);
  }

  // ───────────────────────── figure
  setFigure(f, { pop = true } = {}) {
    this.gen++;
    this.flushTweens();
    for (const t of [...this.temps]) t.dispose();
    this._clearPreview();
    this.world.rotation.set(0, 0, 0);
    this.clearLines(); this.clearMarks();
    if (this.figGroup) { this.root.remove(this.figGroup); }
    this.fillGeo?.dispose(); this.strokeGeo?.dispose(); this.elems?.forEach((e) => { e.geo.dispose(); e.mat.dispose(); }); this.glows?.forEach((e) => { e.geo.dispose(); e.mat.dispose(); });
    this.f = f;
    this.fillGeo = new THREE.ShapeGeometry(figureShapes(f), 18);
    this.strokeGeo = strokeGeometry(f.parts.flatMap((p) => [p.outer, ...p.holes]), 0.045);
    this.fillMat = f.velvet ? this._velvetMaterial(f)
      : new THREE.MeshStandardMaterial({ color: this.bodyColor(), roughness: 0.5, metalness: this.pal.metal || 0, emissive: this.pal.emissive || '#000', side: THREE.DoubleSide });
    this.strokeMat = new THREE.MeshBasicMaterial({ color: this.strokeColor(), side: THREE.DoubleSide });
    const g = new THREE.Group();
    const fill = new THREE.Mesh(this.fillGeo, this.fillMat);
    const st = new THREE.Mesh(this.strokeGeo, this.strokeMat); st.position.z = 0.002;
    g.add(fill, st);
    this._glow(g);
    if (f.velvet) g.add(this.velvetSparkles);
    this.elems = elementGeometries(f);
    for (const e of this.elems) {
      const m = new THREE.Mesh(e.geo, e.mat); m.position.z = e.z; g.add(m);
    }
    this.root.add(g); this.figGroup = g;
    const [x0, y0, x1, y1] = f.bb;
    this.root.position.set(-(x0 + x1) / 2, -(y0 + y1) / 2, 0);
    this.R = Math.max(1.05, Math.max(x1 - x0, y1 - y0) / 2) + 0.32; this._frame();
    this.world.rotation.set(0, 0, 0); this.world.position.set(0, 0, 0);
    if (pop) { this.world.scale.setScalar(0.01); this.tween(0.55, (t) => this.world.scale.setScalar(Math.max(0.01, easeOutBack(t)))); }
    else this.world.scale.setScalar(1);
  }
  pulse(k = 0.08) { return this.tween(0.45, (t) => this.world.scale.setScalar(1 + k * Math.sin(Math.PI * t))); }
  shake() { return this.tween(0.45, (t) => { this.world.position.x = 0.07 * Math.sin(t * 28) * (1 - t); }); }

  // ───────────────────────── lines (axes)
  addLine(line, style = 'user') {
    const g = new THREE.Group();
    const len = this.R * 2.35;
    const tex = this.dashTex.clone(); tex.needsUpdate = true; tex.repeat.set(len / 0.15, 1);
    const core = new THREE.Mesh(new THREE.PlaneGeometry(len, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(len, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.NormalBlending }));
    g.add(glow, core);
    g.userData = { line, style, core, glow, tex };
    const c = this.f.c; const t = (c[0] - line.p[0]) * line.u[0] + (c[1] - line.p[1]) * line.u[1];
    g.position.set(line.p[0] + t * line.u[0], line.p[1] + t * line.u[1], 0.02);
    g.rotation.z = Math.atan2(line.u[1], line.u[0]);
    g.renderOrder = 10; core.renderOrder = 11; glow.renderOrder = 10;
    this.root.add(g); this.lines.add(g);
    this.styleLine(g, style);
    g.scale.set(0.01, 1, 1); this.tween(0.25, (k) => g.scale.set(Math.max(0.01, k), 1, 1));
    return g;
  }
  styleLine(g, style) {
    const { core, glow, tex } = g.userData; g.userData.style = style;
    const col = { user: this.pal.user, sel: this.pal.sel, ok: this.pal.ok, wrong: this.pal.wrong, reveal: this.pal.reveal, ghost: this.pal.user }[style] || this.pal.user;
    const dashed = style === 'user' || style === 'sel' || style === 'wrong' || style === 'ghost';
    core.material.map = dashed ? tex : null; core.material.needsUpdate = true;
    core.material.color.set(col); glow.material.color.set(col);
    core.material.opacity = style === 'ghost' ? 0.35 : 1;
    const w = style === 'user' || style === 'ghost' ? 0.032 : 0.05;
    core.scale.y = w; glow.scale.y = style === 'user' || style === 'ghost' ? 0.0001 : w * 3;
  }
  removeLine(g) { if (!g) return; this.root.remove(g); this.lines.delete(g); g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); g.userData.tex?.dispose(); }
  clearLines() { for (const g of [...this.lines]) this.removeLine(g); }
  nearestLine(pt, maxD = 0.14) {
    let best = null, bd = maxD;
    for (const g of this.lines) {
      const l = g.userData.line; const d = Math.abs((pt[0] - l.p[0]) * l.u[1] - (pt[1] - l.p[1]) * l.u[0]);
      if (d < bd) { bd = d; best = g; }
    }
    return best;
  }

  // ───────────────────────── marks
  /** A mark at a point; kind 'pin' is a pin or a spear per the palette (colour from the palette, ignoring color), a spear plants in 300 ms, a pin pops in 350 ms. */
  addMark(pt, kind = 'dot', color) {
    const g = new THREE.Group(); g.position.set(pt[0], pt[1], 0.03);
    const col = color || this.pal.reveal;
    if (kind === 'pin') {
      g.userData.kind = 'pin'; this._buildPin(g);
    } else {
      g.add(new THREE.Mesh(new THREE.CircleGeometry(0.075, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })));
      g.add(new THREE.Mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true })));
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.125, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8 }));
      g.add(ring); g.userData.ring = ring;
    }
    g.renderOrder = 20; this.root.add(g); this.marks.add(g);
    if (kind === 'pin' && this.pal.pinStyle === 'spear') {
      this._plantSpear(g, 0);
      g.userData.anim = this.tween(0.3, (t) => this._plantSpear(g, t));
    } else {
      g.scale.setScalar(0.01); g.userData.anim = this.tween(0.35, (t) => g.scale.setScalar(Math.max(0.01, easeOutBack(t))));
    }
    return g;
  }
  /** A pin mark at a point, resolved when its plant or pop animation ends. */
  async plantPin(pt) { const g = this.addMark(pt, 'pin'); await g.userData.anim; return g; }
  /** Draws the pin or the spear of a pin mark in the current palette, replacing its children. */
  _buildPin(g) {
    for (const c of [...g.children]) { g.remove(c); c.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
    g.userData.spear = null; g.scale.setScalar(1);
    if (this.pal.pinStyle !== 'spear') {
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), new THREE.MeshStandardMaterial({ color: this.pal.pin, roughness: 0.3 }));
      head.position.z = 0.12; g.add(head);
      g.add(new THREE.Mesh(new THREE.RingGeometry(0.02, 0.035, 24), new THREE.MeshBasicMaterial({ color: '#222' })));
      return;
    }
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: this.pal.shade, transparent: true, opacity: 0.4, depthWrite: false }));
    shadow.scale.set(1, 0.55, 1); shadow.position.z = -0.005; g.add(shadow);
    const spear = new THREE.Group(); spear.userData.dir = new THREE.Vector3(0.45, 0.8, 0.4).normalize();
    spear.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), spear.userData.dir);
    const metal = new THREE.MeshStandardMaterial({ color: this.pal.tip, metalness: 0.8, roughness: 0.25 });
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 20), metal); tip.rotation.z = Math.PI; tip.position.y = 0.1;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.62, 14), new THREE.MeshStandardMaterial({ color: this.pal.shaft, roughness: 0.7 })); shaft.position.y = 0.2 + 0.31;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 14), new THREE.MeshStandardMaterial({ color: this.pal.pin, roughness: 0.4 })); collar.position.y = 0.21;
    spear.add(tip, shaft, collar); g.add(spear); g.userData.spear = spear;
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), new THREE.MeshBasicMaterial({ color: this.pal.ok })); dot.position.z = 0.002; g.add(dot);
    g.userData.shadow = shadow; this._plantSpear(g, 1);
  }
  /** The spear of a mark at progress t of its plant: it comes down its own axis onto the impact point. */
  _plantSpear(g, t) {
    const sp = g.userData.spear; if (!sp) return;
    const k = 1 - easeOut(t); sp.position.copy(sp.userData.dir).multiplyScalar(0.6 * k);
    if (g.userData.shadow) g.userData.shadow.material.opacity = 0.4 * easeOut(t);
  }
  removeMark(g) { if (!g) return; this.root.remove(g); this.marks.delete(g); g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
  clearMarks() { for (const g of [...this.marks]) this.removeMark(g); }

  // ───────────────────────── fold (axial symmetry)
  /** Keeps the last materials undisposed: disposing the last user of a clipped shader variant drops its program, and the next fold or cut recompiles it (hundreds of ms). */
  _retire(mats) {
    this._retired = this._retired || [];
    this._retired.push(...mats);
    while (this._retired.length > 64) this._retired.shift().dispose();
  }
  _clip(mesh, local) { const w = new THREE.Plane(); mesh.material.clippingPlanes = [w]; this.clips.push({ obj: mesh, local, world: w }); }
  makeFold(line) {
    const n = [-line.u[1], line.u[0]], p = line.p, nc = n[0] * p[0] + n[1] * p[1];
    const planeA = new THREE.Plane(new THREE.Vector3(n[0], n[1], 0), -nc);
    const planeB = new THREE.Plane(new THREE.Vector3(-n[0], -n[1], 0), nc);
    this.figGroup.visible = false;
    const rig = new THREE.Group(); this.root.add(rig);
    const mk = (geo, mat, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.z = z; return m; };
    const aFill = mk(this.fillGeo, this.fillMat.clone());
    const aSt = mk(this.strokeGeo, this.strokeMat.clone(), 0.002);
    rig.add(aFill, aSt); this._clip(aFill, planeA); this._clip(aSt, planeA);
    const pivot = new THREE.Group(); pivot.position.set(p[0], p[1], 0); rig.add(pivot);
    const holder = new THREE.Group(); holder.position.set(-p[0], -p[1], 0); pivot.add(holder);
    const fm = this.fillMat.clone(); fm.side = THREE.FrontSide;
    const bFront = mk(this.fillGeo, fm);
    const bBack = mk(this.fillGeo, new THREE.MeshStandardMaterial({ color: this.pal.verso, roughness: 0.6, side: THREE.BackSide, transparent: true, opacity: 0.92 }));
    const bSt = mk(this.strokeGeo, this.strokeMat.clone(), 0.002);
    const bSt2 = mk(this.strokeGeo, this.strokeMat.clone(), -0.002);
    holder.add(bFront, bBack, bSt, bSt2);
    [bFront, bBack, bSt, bSt2].forEach((m) => this._clip(m, planeB));
    const u = new THREE.Vector3(line.u[0], line.u[1], 0);
    const crossZ = line.u[0] * -n[1] - line.u[1] * -n[0];
    const sign = crossZ > 0 ? 1 : -1;
    if (this.elems.length) bBack.material.depthWrite = false;
    const meshes = [aFill, aSt, bFront, bBack, bSt, bSt2];
    for (const e of this.elems) {
      const basic = (side, transparent) => new THREE.MeshBasicMaterial({ color: e.color, side, transparent });
      const a = mk(e.geo, basic(THREE.DoubleSide, true), e.z); a.renderOrder = 5;
      const bf = mk(e.geo, basic(THREE.FrontSide, false), e.z);
      const bb = mk(e.geo, basic(THREE.BackSide, false), -e.z);
      rig.add(a); holder.add(bf, bb);
      this._clip(a, planeA); this._clip(bf, planeB); this._clip(bb, planeB);
      meshes.push(a, bf, bb);
    }
    const F = {
      rig, bBack, bFront, t: 0,
      set: (t) => { F.t = t; pivot.quaternion.setFromAxisAngle(u, sign * Math.PI * t); pivot.position.z = 0.014 * Math.min(1, t * 1.3); },
      dispose: () => {
        if (F.gone) return; F.gone = true; this.temps.delete(F);
        this.root.remove(rig);
        this.clips = this.clips.filter((c) => !meshes.includes(c.obj));
        this._retire(meshes.map((m) => m.material));
        if (this.figGroup) this.figGroup.visible = true;
      },
    };
    this.temps.add(F);
    return F;
  }
  async foldAnim(line, { verdict = null, dur = 1.1, hold = 0.7, tilt = 0.55, unfold = true } = {}) {
    const gen = this.gen;
    const F = this.makeFold(line);
    this.onFold?.();
    await this.tween(dur, (t) => {
      const e = easeInOut(t); F.set(e);
      this.world.rotation.x = -tilt * 0.75 * Math.sin(Math.PI * e);
      this.world.rotation.y = tilt * 0.4 * Math.sin(Math.PI * e);
    });
    this.world.rotation.set(0, 0, 0);
    if (gen !== this.gen) { F.dispose(); return; }
    if (verdict) await this.verdictFold(F, verdict);
    await wait(hold);
    if (gen !== this.gen) { F.dispose(); return; }
    if (unfold) await this.tween(dur * 0.6, (t) => F.set(1 - easeInOut(t)));
    F.dispose();
  }
  async verdictFold(F, verdict) {
    const m = F.bBack.material;
    if (verdict === 'ok') {
      const base = new THREE.Color(this.pal.verso), hi = new THREE.Color(this.pal.ok);
      await this.tween(0.5, (t) => { m.color.copy(base).lerp(hi, Math.sin(Math.PI * t) * 0.85); this.world.scale.setScalar(1 + 0.05 * Math.sin(Math.PI * t)); });
    } else {
      m.color.set(this.pal.wrong); m.opacity = 0.72;
      await this.shake();
    }
  }

  // ───────────────────────── tracing paper (half-turn)
  makeCalque(center) {
    const pivot = new THREE.Group(); pivot.position.set(center[0], center[1], 0.03);
    const holder = new THREE.Group(); holder.position.set(-center[0], -center[1], 0); pivot.add(holder);
    const fm = new THREE.MeshBasicMaterial({ color: this.pal.calque, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
    const sm = new THREE.MeshBasicMaterial({ color: this.pal.calque, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide });
    holder.add(new THREE.Mesh(this.fillGeo, fm)); const s = new THREE.Mesh(this.strokeGeo, sm); s.position.z = 0.002; holder.add(s);
    const ems = (this.elems || []).map((e) => {
      const m = new THREE.Mesh(e.geo, new THREE.MeshBasicMaterial({ color: e.color, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
      m.position.z = 0.004 + e.z; holder.add(m); return m.material;
    });
    pivot.renderOrder = 15; this.root.add(pivot);
    const C = {
      gone: false,
      a: 0, pivot,
      set: (a) => { C.a = a; pivot.rotation.z = a; const k = Math.sin(Math.min(Math.PI, Math.abs(a))); pivot.position.z = 0.03 + 0.22 * k; },
      color: (c) => { fm.color.set(c); sm.color.set(c); },
      dispose: () => { if (C.gone) return; C.gone = true; this.temps.delete(C); this.root.remove(pivot); fm.dispose(); sm.dispose(); ems.forEach((m) => m.dispose()); },
      fade: async () => { if (C.gone) return; await this.tween(0.35, (t) => { fm.opacity = 0.32 * (1 - t); sm.opacity = 0.95 * (1 - t); ems.forEach((m) => { m.opacity = 0.9 * (1 - t); }); }); C.dispose(); },
    };
    this.temps.add(C);
    return C;
  }
  async halfTurnAnim(center, { verdict = null, dur = 1.5, hold = 0.9 } = {}) {
    const gen = this.gen;
    const C = this.makeCalque(center);
    this.onHalfTurn?.();
    await this.tween(dur, (t) => { const e = easeInOut(t); C.set(Math.PI * e); this.world.rotation.x = -0.25 * Math.sin(Math.PI * e); });
    this.world.rotation.set(0, 0, 0);
    if (gen !== this.gen) { C.dispose(); return; }
    if (verdict === 'ok') { C.color(this.pal.ok); await this.pulse(0.05); }
    else if (verdict === 'wrong') { C.color(this.pal.wrong); await this.shake(); }
    await wait(hold);
    await C.fade();
  }

  // ───────────────────────── sabre cut (rock)
  /** The sabre drawn flat: blade pointing along +x with its tip at the origin, guard and grip behind it. */
  _makeBlade() {
    const g = new THREE.Group(); const mats = [];
    const part = (pts, color, z) => {
      const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, depthWrite: false }); mats.push(mat);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))), mat); m.position.z = z; g.add(m);
      const om = new THREE.MeshBasicMaterial({ color: SABRE_INK, side: THREE.DoubleSide, transparent: true, depthWrite: false }); mats.push(om);
      const o = new THREE.Mesh(strokeGeometry([pts], 0.014), om); o.position.z = z + 0.0005; g.add(o);
    };
    part([[0, 0], [-0.14, 0.05], [-0.85, 0.045], [-0.85, -0.045], [-0.14, -0.05]], '#e4e8f2', 0);
    part([[-0.85, 0.11], [-0.92, 0.11], [-0.92, -0.11], [-0.85, -0.11]], '#ffd23f', 0.001);
    part([[-0.92, 0.03], [-1.12, 0.03], [-1.12, -0.03], [-0.92, -0.03]], '#5a0f1a', 0.001);
    g.userData.setOpacity = (o) => mats.forEach((m) => { m.opacity = o; });
    return g;
  }
  /** Parameter ranges along the line (m, u) that lie inside the figure: even-odd on each part's rings. */
  _cutSpans(m, u) {
    const spans = [];
    for (const part of this.f.parts) {
      const ts = [];
      for (const ring of [part.outer, ...part.holes]) {
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i], b = ring[(i + 1) % ring.length];
          const da = (a[0] - m[0]) * -u[1] + (a[1] - m[1]) * u[0], db = (b[0] - m[0]) * -u[1] + (b[1] - m[1]) * u[0];
          if ((da < 0) === (db < 0)) continue;
          const k = da / (da - db);
          ts.push((a[0] + (b[0] - a[0]) * k - m[0]) * u[0] + (a[1] + (b[1] - a[1]) * k - m[1]) * u[1]);
        }
      }
      ts.sort((x, y) => x - y);
      for (let i = 0; i + 1 < ts.length; i += 2) spans.push([ts[i], ts[i + 1]]);
    }
    return spans;
  }
  /** Screen pixels per figure unit, to size the gaps of the sabre sequence the same on every phone. */
  _pxPerUnit() {
    const a = this.toScreen([0, 0]), b = this.toScreen([1, 0]); const d = Math.hypot(a.x - b.x, a.y - b.y);
    return d > 1 ? d : 130;
  }
  _lineAround(l) {
    const c = this.f.c; const t = (c[0] - l.p[0]) * l.u[0] + (c[1] - l.p[1]) * l.u[1];
    return { m: [l.p[0] + t * l.u[0], l.p[1] + t * l.u[1]], u: [l.u[0], l.u[1]] };
  }
  /** Cancels any running sequence (fold, half-turn, sabre) and disposes every temp. The figure stays. */
  abort() {
    this.gen++; this.flushTweens();
    for (const t of [...this.temps]) t.dispose();
    this._clearPreview(); this.world.rotation.set(0, 0, 0);
    if (this.figGroup) this.figGroup.visible = true;
  }
  /** The running sabre sequence as { phase, verdict, startedAt, drops }, null outside one. */
  sabreState() { return this._sabre ? { ...this._sabre.state, drops: this._sabre.drops() } : null; }
  /** Plays the whole sabre sequence on `cut`; resolves at 1500 ms (good cut) or 1100 ms (missed cut), or early when cancelled. */
  async sabreAnim(cut, opts) {
    const gen = this.gen; const good = opts.verdict === 'ok'; const total = good ? 1500 : 1100;
    const Q = this._buildSabre(cut, opts, good);
    this.onSabre?.();
    await this.tween(total / 1000, (t) => { if (gen === this.gen) Q.step(t * total); });
    Q.dispose();
  }
  _buildSabre(cut, opts, good) {
    const f = this.f, pal = this.pal;
    const { m, u } = this._lineAround(cut); const n = [-u[1], u[0]]; const nc = n[0] * m[0] + n[1] * m[1];
    const sw = this._lineAround(opts.swipe ?? cut);
    const ppu = this._pxPerUnit(), gapU = 26 / ppu, slideU = 14 / ppu, tilt = (6 * Math.PI) / 180;
    const spans = this._cutSpans(m, u);
    const at = (s) => [m[0] + u[0] * s, m[1] + u[1] * s];
    const clipped = []; const meshes = [];
    const group = new THREE.Group(); this.root.add(group);
    const Q = { gone: false, state: { phase: 'blow', verdict: opts.verdict, startedAt: performance.now() }, drops: () => dropList.filter((d) => d.live && d.d.visible).length };
    const dropList = [];
    this.figGroup.visible = false;

    const half = (sign) => {
      const plane = new THREE.Plane(new THREE.Vector3(n[0] * sign, n[1] * sign, 0), -nc * sign);
      const pivot = new THREE.Group(); pivot.position.set(m[0], m[1], 0); this.root.add(pivot);
      const holder = new THREE.Group(); holder.position.set(-m[0], -m[1], 0); pivot.add(holder);
      const add = (geo, mat, z, clip = true) => { const o = new THREE.Mesh(geo, mat); o.position.z = z; holder.add(o); if (clip) { this._clip(o, plane); clipped.push(o); } meshes.push(o); return o; };
      add(this.fillGeo, this.fillMat.clone(), 0);
      const strokeMat = this.strokeMat.clone(); add(this.strokeGeo, strokeMat, 0.002);
      for (const e of this.elems) add(e.geo, new THREE.MeshBasicMaterial({ color: e.color, side: THREE.DoubleSide }), e.z);
      const edgeMat = new THREE.MeshBasicMaterial({ color: this.strokeColor(), side: THREE.DoubleSide });
      const edge = spans.length ? strokeGeometry(spans.map(([a, b]) => [at(a), at(b)]), 0.04, false) : new THREE.BufferGeometry();
      add(edge, edgeMat, 0.003, false);
      return { pivot, holder, strokeMat, edgeMat, sign };
    };
    const H = [half(1), half(-1)];
    const place = (e, mode) => {
      for (const h of H) {
        if (mode === 'split') { h.pivot.position.set(m[0] + n[0] * gapU * e * h.sign, m[1] + n[1] * gapU * e * h.sign, 0); h.pivot.rotation.z = tilt * e * h.sign; }
        else { h.pivot.position.set(m[0] + u[0] * slideU * e * h.sign, m[1] + u[1] * slideU * e * h.sign, 0); h.pivot.rotation.z = 0; }
      }
    };

    const blade = this._makeBlade(); blade.position.z = 0.06; blade.renderOrder = 40; group.add(blade);
    const trailMat = new THREE.MeshBasicMaterial({ color: pal.trail, transparent: true, depthWrite: false });
    const haloMat = new THREE.MeshBasicMaterial({ color: pal.trail, transparent: true, depthWrite: false });
    const trail = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), trailMat), halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloMat);
    trail.position.z = 0.05; halo.position.z = 0.049; trail.renderOrder = halo.renderOrder = 39; group.add(halo, trail);
    const reach = this.R * 1.2;
    const dark = new THREE.Color(SABRE_INK);

    let cross = null;
    const makeCross = () => {
      const c = new THREE.Group(); const mid = spans.length ? at((Math.min(...spans.map((s) => s[0])) + Math.max(...spans.map((s) => s[1]))) / 2) : m;
      c.position.set(mid[0], mid[1], 0.07); c.renderOrder = 41;
      const arms = [[[-0.17, -0.17], [0.17, 0.17]], [[-0.17, 0.17], [0.17, -0.17]]];
      const under = new THREE.MeshBasicMaterial({ color: dark, transparent: true, depthWrite: false }), over = new THREE.MeshBasicMaterial({ color: pal.wrong, transparent: true, depthWrite: false });
      const a = new THREE.Mesh(strokeGeometry(arms, 0.13, false), under), b = new THREE.Mesh(strokeGeometry(arms, 0.075, false), over); b.position.z = 0.001;
      c.add(a, b); c.userData.mats = [under, over]; group.add(c); return c;
    };

    const disc = (r, color, parent, x, y, z = 0.065) => {
      const d = new THREE.Mesh(new THREE.CircleGeometry(r, 18), new THREE.MeshBasicMaterial({ color, depthWrite: false })); d.name = 'blood-drop';
      const o = new THREE.Mesh(new THREE.CircleGeometry(r * 1.32, 18), new THREE.MeshBasicMaterial({ color: dark, depthWrite: false })); o.position.z = -0.0005; d.add(o);
      d.position.set(x, y, z); d.renderOrder = 42; parent.add(d); return d;
    };
    const makeBlood = () => {
      const col = opts.blood; if (!col) return;
      const per = (arr, k) => arr[Math.min(arr.length - 1, Math.floor(k * arr.length))];
      for (const [a, b] of spans) {
        const cnt = Math.max(2, Math.round((b - a) / 0.17));
        for (let i = 0; i < cnt; i++) for (const h of H) {
          const s = a + ((i + 0.3 + Math.random() * 0.4) / cnt) * (b - a), p = at(s);
          const d = disc(0.022 + Math.random() * 0.026, col, h.holder, p[0], p[1], 0.0035); d.scale.setScalar(0.01);
          dropList.push({ d, live: true, kind: 'bead', born: 180 });
        }
      }
      const pts = spans.length ? spans : [[0, 0]];
      const count = good ? 3 : 6;
      for (let i = 0; i < count; i++) {
        const sp = per(pts, (i + 0.5) / count), s = sp[0] + (sp[1] - sp[0]) * (0.2 + 0.6 * ((i + 0.5) / count)), p = at(s);
        const out = good ? [0, 0] : [n[0] * (i % 2 ? 1 : -1), n[1] * (i % 2 ? 1 : -1)];
        const d = disc(0.05 + Math.random() * 0.04, col, group, p[0], p[1]);
        dropList.push({ d, live: true, kind: 'fly', born: 180 + i * 40, p, vx: out[0] * (0.7 + Math.random() * 0.6), vy: good ? -0.05 : out[1] * (0.7 + Math.random() * 0.6) + 0.3, g: good ? 3 : 2.2 });
        d.visible = false;
      }
    };

    const shared = new Set([this.fillGeo, this.strokeGeo, ...this.elems.map((e) => e.geo)]);
    const freeTree = (o) => o.traverse((x) => { x.geometry?.dispose(); x.material?.dispose(); });
    let verdictDone = false, outlined = false, fold = null, bloodMade = false;
    const clear = (d) => { d.live = false; d.d.visible = false; d.d.parent?.remove(d.d); freeTree(d.d); };
    Q.step = (ms) => {
      const ph = ms < 180 ? 'blow' : good ? (ms < 700 ? 'split' : ms < 1000 ? 'rejoin' : 'fold') : (ms < 700 ? 'slide' : 'mend');
      Q.state.phase = ph;
      const b = Math.min(1, ms / 180);
      const sweep = easeOut(b), s0 = -reach, s1 = reach, tip = s0 + (s1 - s0) * sweep;
      const A = [sw.m[0] + sw.u[0] * s0, sw.m[1] + sw.u[1] * s0], ang = Math.atan2(sw.u[1], sw.u[0]);
      blade.visible = ms < 180 + 60; blade.position.set(sw.m[0] + sw.u[0] * tip, sw.m[1] + sw.u[1] * tip, 0.06); blade.rotation.z = ang;
      blade.userData.setOpacity(ms < 180 ? 1 : Math.max(0, 1 - (ms - 180) / 60));
      const len = tip - s0, mid = [A[0] + sw.u[0] * len / 2, A[1] + sw.u[1] * len / 2];
      trail.position.set(mid[0], mid[1], 0.05); halo.position.set(mid[0], mid[1], 0.049); trail.rotation.z = halo.rotation.z = ang;
      trail.scale.set(Math.max(0.001, len), 0.045, 1); halo.scale.set(Math.max(0.001, len) + 0.06, 0.14, 1);
      const fade = ms < 180 ? 1 : Math.max(0, 1 - (ms - 180) / 300);
      trailMat.opacity = 0.95 * fade * Math.max(0.2, b); haloMat.opacity = 0.25 * fade;

      if (ms >= 180 && !verdictDone) {
        verdictDone = true; opts.onVerdict?.();
        if (good) { outlined = true; const ok = new THREE.Color(pal.ok); for (const h of H) { h.strokeMat.color.copy(ok); h.edgeMat.color.copy(ok); } this.strokeMat.color.copy(ok); }
        else cross = makeCross();
      }
      if (ms >= 180 && !bloodMade) { bloodMade = true; makeBlood(); }
      if (ph === 'split' || ph === 'slide') place(easeOut(Math.min(1, (ms - 180) / 520)), good ? 'split' : 'slide');
      else if (ph === 'rejoin' || ph === 'mend') {
        const k = easeInOut(Math.min(1, ms < 1000 && good ? (ms - 700) / 300 : (ms - 700) / 400)); place(1 - k, good ? 'split' : 'slide');
      }
      if (ph === 'fold') {
        if (!fold) { for (const h of H) h.pivot.visible = false; fold = this.makeFold({ p: m, u }); }
        const p = Math.min(1, (ms - 1000) / 500), e = easeInOut(p < 0.55 ? p / 0.55 : 1 - (p - 0.55) / 0.45);
        fold.set(e); this.world.rotation.x = -0.3 * Math.sin(Math.PI * e); this.world.rotation.y = 0.16 * Math.sin(Math.PI * e);
      }
      if (cross) {
        const k = Math.min(1, (ms - 180) / 160), o = ms < 700 ? 1 : Math.max(0, 1 - (ms - 700) / 300);
        cross.scale.setScalar(Math.max(0.01, easeOutBack(k))); cross.userData.mats.forEach((mt) => { mt.opacity = o; }); cross.visible = o > 0;
      }
      for (const d of dropList) {
        if (!d.live) continue;
        const end = 1080, age = ms - d.born;
        if (ms >= end) { clear(d); continue; }
        if (d.kind === 'bead') { d.d.scale.setScalar(Math.max(0.01, easeOutBack(Math.min(1, age / 120))) * (ms > end - 150 ? Math.max(0.01, (end - ms) / 150) : 1)); continue; }
        if (age < 0) continue;
        d.d.visible = true; const s = age / 1000, life = (end - d.born) / 1000;
        d.d.position.set(d.p[0] + (d.vx ?? 0) * s, d.p[1] + (d.vy ?? 0) * s - 0.5 * d.g * s * s, 0.065);
        d.d.scale.setScalar(Math.max(0.01, s / life > 0.7 ? 1 - (s / life - 0.7) / 0.3 : 1));
      }
      this._sabre = Q;
    };
    Q.dispose = () => {
      if (Q.gone) return; Q.gone = true; this.temps.delete(Q);
      if (this._sabre === Q) this._sabre = null;
      for (const h of H) this.root.remove(h.pivot);
      this.root.remove(group);
      const trash = (o, keep) => o.traverse((x) => { if (x.geometry && !shared.has(x.geometry)) x.geometry.dispose(); if (x.material && keep) this._retire([x.material]); else x.material?.dispose(); });
      H.forEach((h) => trash(h.pivot, true)); trash(group, false);
      this.clips = this.clips.filter((c) => !clipped.includes(c.obj));
      fold?.dispose();
      if (outlined && this.strokeMat) this.strokeMat.color.set(this.strokeColor());
      this.world.rotation.set(0, 0, 0);
      if (this.figGroup) this.figGroup.visible = true;
    };
    this.temps.add(Q); this._sabre = Q;
    Q.step(0);
    return Q;
  }

  // ───────────────────────── input
  toFig(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    const hit = new THREE.Vector3();
    if (!this.ray.ray.intersectPlane(this.zPlane, hit)) return [0, 0];
    this.root.updateMatrixWorld(); this.root.worldToLocal(hit);
    return [hit.x, hit.y];
  }
  toScreen(pt) {
    const v = new THREE.Vector3(pt[0], pt[1], 0); this.root.localToWorld(v); v.project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
  }
  _bindInput() {
    const el = this.renderer.domElement;
    let down = null;
    el.addEventListener('pointerdown', (e) => {
      if (this.input === 'none' || this._sabre) return;
      e.preventDefault(); el.setPointerCapture?.(e.pointerId);
      const pt = this.toFig(e); down = { pt, id: e.pointerId, t: performance.now() };
      if (this.input === 'custom') this.onPointer?.('down', pt, e);
    });
    el.addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== down.id) return;
      const pt = this.toFig(e);
      if (this.input === 'custom') return this.onPointer?.('move', pt, e);
      if (this.input === 'draw' && Math.hypot(pt[0] - down.pt[0], pt[1] - down.pt[1]) > 0.08) this._preview(down.pt, pt);
    });
    const up = (e, cancel) => {
      if (!down || e.pointerId !== down.id) return;
      const pt = this.toFig(e); const a = down.pt; down = null;
      if (this.input === 'custom') return this.onPointer?.(cancel ? 'cancel' : 'up', pt, e);
      this._clearPreview();
      if (cancel || this.input !== 'draw') return;
      const L = Math.hypot(pt[0] - a[0], pt[1] - a[1]);
      if (L > 0.32) this.onLine?.(a, pt); else this.onTap?.(pt);
    };
    el.addEventListener('pointerup', (e) => up(e, false));
    el.addEventListener('pointercancel', (e) => up(e, true));
  }
  _preview(a, b) {
    if (!this.pv) {
      const g = new THREE.Group();
      const trail = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: this.pal.trail, transparent: true, opacity: 0.95, depthWrite: false }));
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: this.pal.trail, transparent: true, opacity: 0.25, depthWrite: false }));
      const tex = this.dashTex.clone(); tex.needsUpdate = true;
      const ghost = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: this.pal.user, transparent: true, opacity: 0.45, map: tex, depthWrite: false }));
      g.add(ghost, halo, trail); g.renderOrder = 30; this.root.add(g);
      this.pv = { g, trail, halo, ghost, tex };
    }
    const { g, trail, halo, ghost, tex } = this.pv;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.04); g.rotation.z = Math.atan2(dy, dx);
    trail.scale.set(L, 0.04, 1); halo.scale.set(L + 0.06, 0.13, 1);
    const GL = this.R * 2.6; ghost.scale.set(GL, 0.025, 1); tex.repeat.set(GL / 0.15, 1);
    ghost.visible = this.slash !== 'sabre';
    if (this.slash === 'sabre') {
      if (!this.pv.blade) { this.pv.blade = this._makeBlade(); this.pv.blade.position.z = 0.02; g.add(this.pv.blade); }
      this.pv.blade.position.x = L / 2;
    }
  }
  _clearPreview() { if (!this.pv) return; this.root.remove(this.pv.g); this.pv.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); this.pv.tex.dispose(); this.pv = null; }
}
