// Bonus 3D: from axes of symmetry (2D) to planes of symmetry (3D). Watch-and-rotate scenes.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SKINS } from './skins.js';
import { ALL } from './geom.js';
import { figureShapes } from './stage.js';
import { sfx } from './audio.js';
import { tr } from './i18n.js';

let B = null;
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (t, a, b) => ease((t - a) / (b - a));
const $ = (s) => document.querySelector(s);

function mats(pal) {
  return {
    solid: () => new THREE.MeshStandardMaterial({ color: pal.fill, roughness: 0.45, metalness: pal.metal || 0, emissive: pal.emissive || '#000', side: THREE.DoubleSide }),
    verso: () => new THREE.MeshStandardMaterial({ color: pal.verso, roughness: 0.5, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
    edge: () => new THREE.LineBasicMaterial({ color: pal.stroke }),
    plane: () => new THREE.MeshBasicMaterial({ color: pal.ok, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
    planeEdge: () => new THREE.LineBasicMaterial({ color: pal.ok }),
    axis: () => new THREE.MeshBasicMaterial({ color: pal.ok }),
  };
}

// a translucent plane with an outline, normal n, size w × h
function planeMesh(M, n, w, h, center = new THREE.Vector3()) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, h);
  g.add(new THREE.Mesh(geo, M.plane()));
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), M.planeEdge()));
  const nn = n.clone().normalize();
  const helper = Math.abs(nn.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(helper, nn).normalize();
  const v = new THREE.Vector3().crossVectors(nn, u).normalize();
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, nn));
  g.position.copy(center);
  g.renderOrder = 5;
  return g;
}
function setOpacity(g, k) { g.traverse((o) => { if (o.material) { o.material.transparent = true; o.material.opacity = o.isLineSegments ? k : 0.32 * k; } }); g.visible = k > 0.01; }

// split a mesh in two halves along the plane x = 0 (local), the second half can be mirrored through it
function halves(geo, M, clips) {
  const g = new THREE.Group();
  const keepA = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  const keepB = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const a = new THREE.Mesh(geo, M.solid()); const b = new THREE.Mesh(geo, M.verso());
  const flip = new THREE.Group(); flip.add(b); g.add(a, flip);
  for (const [m, p] of [[a, keepA], [b, keepB]]) { const w = new THREE.Plane(); m.material.clippingPlanes = [w]; clips.push({ obj: m, local: p, world: w }); }
  const ea = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), M.edge()); g.add(ea);
  return { g, flip, setMirror: (k) => { const s = Math.cos(Math.PI * k); flip.scale.x = Math.abs(s) < 0.002 ? 0.002 : s; } };
}

const SCENES = [
  {
    title: tr('Du triangle au prisme'),
    text: tr("En 2D, l'axe coupe la figure en deux moitiés qui se superposent par pliage. Épaissis le triangle : l'axe devient un plan, un vrai miroir qui coupe le solide en deux moitiés images l'une de l'autre."),
    build(M, clips) {
      const f = ALL.find((x) => x.id === 'tri-iso');
      const shape = figureShapes(f)[0];
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: false }); geo.translate(0, -f.c[1], -0.45);
      const H = halves(geo, M, clips); const root = new THREE.Group(); root.add(H.g);
      const pl = planeMesh(M, new THREE.Vector3(1, 0, 0), 1.3, 2.3); root.add(pl);
      return {
        root, len: 9,
        update(t) {
          const ex = seg(t, 1.2, 3); H.g.scale.z = Math.max(0.02, ex);
          pl.scale.set(Math.max(0.02, ex), 1, 1); setOpacity(pl, 0.4 + 0.6 * ex);
          const m = t > 3.6 ? (Math.sin(((t - 3.6) / 2.6) * Math.PI - Math.PI / 2) + 1) / 2 : 0; H.setMirror(m);
          return t < 1.2 ? tr('En 2D : un axe.') : t < 3.2 ? tr('On épaissit…') : tr('En 3D : un plan de symétrie.');
        },
      };
    },
  },
  {
    title: tr('Le cube et ses 9 plans'),
    text: tr('Le carré a 4 axes. Le cube, lui, a 9 plans de symétrie : 3 parallèles à ses faces, et 6 qui passent par deux arêtes opposées.'),
    build(M) {
      const root = new THREE.Group();
      const geo = new THREE.BoxGeometry(1.4, 1.4, 1.4);
      const cube = new THREE.Mesh(geo, M.solid()); cube.material.transparent = true; cube.material.opacity = 0.55;
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), M.edge());
      const box = new THREE.Group(); box.add(cube, edges); root.add(box);
      const s = 1.4, d = s * Math.SQRT2;
      const specs = [[[1, 0, 0], s, s], [[0, 1, 0], s, s], [[0, 0, 1], s, s], [[1, 1, 0], d, s], [[1, -1, 0], d, s], [[1, 0, 1], d, s], [[1, 0, -1], d, s], [[0, 1, 1], d, s], [[0, 1, -1], d, s]];
      const planes = specs.map(([n, w, h]) => {
        const nn = new THREE.Vector3(...n).normalize();
        // width along the diagonal direction, height along the axis the normal ignores
        const zeroAxis = n.findIndex((c) => c === 0);
        const vAxis = new THREE.Vector3(); if (n.filter((c) => c === 0).length === 2) vAxis.setComponent((n.findIndex((c) => c !== 0) + 1) % 3, 1); else vAxis.setComponent(zeroAxis, 1);
        const u = new THREE.Vector3().crossVectors(vAxis, nn).normalize();
        const g = new THREE.Group(); const pg = new THREE.PlaneGeometry(w * 1.04, h * 1.04);
        g.add(new THREE.Mesh(pg, M.plane())); g.add(new THREE.LineSegments(new THREE.EdgesGeometry(pg), M.planeEdge()));
        g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, vAxis, nn)); setOpacity(g, 0); root.add(g); return g;
      });
      return {
        root, len: 17,
        update(t) {
          box.scale.z = Math.max(0.02, seg(t, 1, 2.4));
          const k = Math.floor((t - 3) / 1.3);
          planes.forEach((p, i) => {
            if (t > 14.8) setOpacity(p, seg(t, 14.8, 15.6));
            else setOpacity(p, i === k ? Math.min(1, ((t - 3) - k * 1.3) * 4) : 0);
          });
          if (t < 2.6) return tr('Un carré (4 axes) qu\'on épaissit…');
          if (t < 3) return '';
          return t > 14.8 ? tr('Les 9 plans ensemble.') : tr('Plan {k} / 9', { k: Math.min(9, k + 1) });
        },
      };
    },
  },
  {
    title: tr('La pyramide à base carrée'),
    text: tr('Sa base carrée a 4 axes ; chacun, relié au sommet, donne un plan. La pyramide a donc 4 plans de symétrie, tous verticaux.'),
    build(M) {
      const root = new THREE.Group();
      const geo = new THREE.ConeGeometry(1.05, 1.6, 4, 1); geo.rotateY(Math.PI / 4);
      const mesh = new THREE.Mesh(geo, M.solid()); const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), M.edge());
      root.add(mesh, edges);
      const planes = [[1, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, -1]].map((n) => { const p = planeMesh(M, new THREE.Vector3(...n), 1.9, 1.9); setOpacity(p, 0); root.add(p); return p; });
      return {
        root, len: 9,
        update(t) {
          const k = Math.floor((t - 0.8) / 1.5);
          planes.forEach((p, i) => setOpacity(p, t > 6.8 ? seg(t, 6.8, 7.4) : i === k ? Math.min(1, ((t - 0.8) - k * 1.5) * 3) : 0));
          return t > 6.8 ? tr('4 plans de symétrie.') : t > 0.8 ? tr('Plan {k} / 4', { k: Math.min(4, k + 1) }) : '';
        },
      };
    },
  },
  {
    title: tr('Le cylindre : une infinité'),
    text: tr("Le cercle a une infinité d'axes. Le cylindre a une infinité de plans de symétrie (tous ceux qui contiennent son axe), plus un : celui qui le coupe à mi-hauteur."),
    build(M) {
      const root = new THREE.Group();
      const geo = new THREE.CylinderGeometry(0.85, 0.85, 1.6, 64, 1);
      root.add(new THREE.Mesh(geo, M.solid()), new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), M.edge()));
      const turn = planeMesh(M, new THREE.Vector3(1, 0, 0), 2.1, 2.1); root.add(turn);
      const mid = planeMesh(M, new THREE.Vector3(0, 1, 0), 2.3, 2.3); setOpacity(mid, 0); root.add(mid);
      return {
        root, len: 10,
        update(t) {
          turn.rotation.set(0, 0, 0); turn.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t * 0.9).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2));
          setOpacity(mid, seg(t, 5.5, 6.5));
          return t < 5.5 ? tr('Il tourne, et c\'est toujours un plan de symétrie…') : tr('… plus le plan du milieu.');
        },
      };
    },
  },
  {
    title: (sk) => (sk === 'rock' ? tr("L'éclair en 3D") : tr('Le cœur gonflé')),
    text: (sk) => (sk === 'rock'
      ? tr("En 2D, l'éclair n'a aucun axe mais un centre. Épaissi, il gagne un plan : celui qui le coupe en deux dans l'épaisseur. Et son centre reste un centre de symétrie.")
      : tr("Le cœur a 1 axe. Gonflé en 3D, il a 2 plans : le plan vertical qui prolonge l'axe, et celui qui le coupe en deux dans l'épaisseur. Toute figure plane épaissie gagne ce plan-là.")),
    build(M, clips, sk) {
      const root = new THREE.Group();
      const f = ALL.find((x) => x.id === (sk === 'rock' ? 'eclair' : 'coeur'));
      const geo = new THREE.ExtrudeGeometry(figureShapes(f)[0], { depth: 0.35, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.12, bevelSegments: 8, curveSegments: 24 });
      geo.translate(-f.c[0], -f.c[1], -0.175);
      const mesh = new THREE.Mesh(geo, M.solid()); root.add(mesh);
      const pz = planeMesh(M, new THREE.Vector3(0, 0, 1), 2.6, 2.6); setOpacity(pz, 0); root.add(pz);
      const px = sk === 'rock' ? null : planeMesh(M, new THREE.Vector3(1, 0, 0), 1.4, 2.6);
      if (px) { setOpacity(px, 0); root.add(px); }
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), M.axis()); dot.visible = sk === 'rock'; root.add(dot);
      return {
        root, len: 9,
        update(t) {
          mesh.scale.z = Math.max(0.03, seg(t, 1, 2.6));
          if (px) setOpacity(px, seg(t, 3, 3.8));
          setOpacity(pz, seg(t, 4.8, 5.6));
          return t < 1 ? (sk === 'rock' ? tr('2D : aucun axe, un centre.') : tr('2D : un axe.')) : t < 4.8 ? (px ? tr('Le plan vertical…') : tr('On épaissit…')) : tr('… et le plan de l\'épaisseur.');
        },
      };
    },
  },
];

export function openBonus(app) {
  const host = $('#bonusHost');
  if (!B) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.localClippingEnabled = true; renderer.setClearColor(0, 0);
    renderer.domElement.className = 'stage-canvas'; host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8888aa, 2.3));
    const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 3, 4); scene.add(dl);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false; controls.enableDamping = true; controls.minDistance = 2.6; controls.maxDistance = 8;
    B = { renderer, scene, camera, controls, clips: [], idx: 0, cur: null, t0: 0, user: false, running: false };
    controls.addEventListener('start', () => { B.user = true; controls.autoRotate = false; });
    new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }).observe(host);
    $('#bPrev').addEventListener('click', () => { sfx('tap'); load((B.idx + SCENES.length - 1) % SCENES.length); });
    $('#bNext').addEventListener('click', () => { sfx('tap'); load((B.idx + 1) % SCENES.length); });
    $('#bReplay').addEventListener('click', () => { sfx('tap'); load(B.idx); });
  }
  B.app = app; B.running = true;
  load(B.idx);
  requestAnimationFrame(loop);
}
export function closeBonus() { if (B) B.running = false; }

function load(i) {
  B.idx = i; const sk = B.app.skin; const M = mats(SKINS[sk].stage);
  if (B.cur) { B.scene.remove(B.cur.root); B.cur.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
  B.clips = [];
  const S = SCENES[i];
  B.cur = S.build(M, B.clips, sk); B.scene.add(B.cur.root);
  B.t0 = performance.now(); B.user = false; B.controls.autoRotate = false;
  B.camera.position.set(0, 0.15, 4.6); B.controls.target.set(0, 0, 0); B.controls.update();
  $('#bTitle').textContent = typeof S.title === 'function' ? S.title(sk) : S.title;
  $('#bText').textContent = typeof S.text === 'function' ? S.text(sk) : S.text;
  $('#bCount').textContent = `${i + 1} / ${SCENES.length}`;
}
function loop(now) {
  if (!B || !B.running) return;
  requestAnimationFrame(loop);
  const t = (now - B.t0) / 1000;
  const label = B.cur.update(t);
  const cap = $('#bCap'); if (cap && cap.textContent !== label) cap.textContent = label || '';
  if (!B.user) {
    const k = seg(t, 1.4, 3.6);
    const a = k * 0.85, el = 0.15 + k * 0.45, r = 4.6;
    if (t < 3.7) { B.camera.position.set(r * Math.sin(a) * Math.cos(el), r * Math.sin(el), r * Math.cos(a) * Math.cos(el)); B.camera.lookAt(0, 0, 0); }
    else if (!B.controls.autoRotate) { B.controls.autoRotate = true; B.controls.autoRotateSpeed = 1.6; }
  }
  B.controls.update();
  B.scene.updateMatrixWorld();
  for (const c of B.clips) c.world.copy(c.local).applyMatrix4(c.obj.matrixWorld);
  if (document.querySelector('#bonusHost').clientWidth) B.renderer.render(B.scene, B.camera);
}
