/**
 * Package stage — Three.js stage: a flat figure seen from the front, axis drawing, 3D folds and half-turns.
 *
 * Design: ./features/peluche/figures-details/figures-details.design.md
 * Requirements: R-FIGDETAILS-41, R-FIGDETAILS-42, R-FIGDETAILS-43
 * Design: ./features/peluche/famille-monstres/famille-monstres.design.md
 * Requirements: R-MONSTRES-41
 * Design: ./features/peluche/famille-peluches/famille-peluches.design.md
 * Requirements: R-VELOURS-41, R-VELOURS-43, R-VELOURS-44, R-VELOURS-46
 */
import * as THREE from 'three';
import { ELEMENT_STROKE } from './figures.js';
import { FAMILY_LOOKS } from './skins.js';
import { velvetTexture, sparkles } from './velvet.js';

export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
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
    this.R = 1.3; this.input = 'none'; this.gen = 0;
    this.pal = { fill: '#ff7ab8', verso: '#c9b6ff', stroke: '#4a2342', user: '#4a2342', sel: '#8b5cf6', ok: '#13b88e', wrong: '#ff3355', reveal: '#ffae00', calque: '#7c5cff', pin: '#ff2e88', trail: '#ff4fa3', metal: 0 };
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
  addMark(pt, kind = 'dot', color) {
    const g = new THREE.Group(); g.position.set(pt[0], pt[1], 0.03);
    const col = color || (kind === 'pin' ? this.pal.pin : this.pal.reveal);
    if (kind === 'pin') {
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 }));
      head.position.z = 0.12; g.add(head);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.035, 24), new THREE.MeshBasicMaterial({ color: '#222' })); g.add(ring);
    } else {
      g.add(new THREE.Mesh(new THREE.CircleGeometry(0.075, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })));
      g.add(new THREE.Mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true })));
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.125, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8 }));
      g.add(ring); g.userData.ring = ring;
    }
    g.renderOrder = 20; this.root.add(g); this.marks.add(g);
    g.scale.setScalar(0.01); this.tween(0.35, (t) => g.scale.setScalar(Math.max(0.01, easeOutBack(t))));
    return g;
  }
  removeMark(g) { if (!g) return; this.root.remove(g); this.marks.delete(g); g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
  clearMarks() { for (const g of [...this.marks]) this.removeMark(g); }

  // ───────────────────────── fold (axial symmetry)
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
        meshes.forEach((m) => m.material.dispose());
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
      if (this.input === 'none') return;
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
  }
  _clearPreview() { if (!this.pv) return; this.root.remove(this.pv.g); this.pv.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); this.pv.tex.dispose(); this.pv = null; }
}
