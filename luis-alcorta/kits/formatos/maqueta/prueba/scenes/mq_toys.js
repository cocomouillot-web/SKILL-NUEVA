/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Maqueta 3D, toys: every prop is a hand-made miniature. Chunky, rounded, painted. No prop here knows about a topic.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { paint, woodMat, glow, canvasTex, shadowed, INK, CREAM, BUTTER, RASP, woodTex, makeThread } from './mq_core.js';

const GEO = new Map();
const cache = (k, make) => GEO.get(k) || GEO.set(k, make()).get(k);
export const rbox = (w, h, d, r = 0.2) => cache(`rb${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)));
export const cyl = (a, b, h, s = 24) => cache(`cy${a}|${b}|${h}|${s}`, () => new THREE.CylinderGeometry(a, b, h, s));
export const ball = (r, a = 24, b = 18) => cache(`ba${r}|${a}`, () => new THREE.SphereGeometry(r, a, b));
export const capsule = (r, l) => cache(`ca${r}|${l}`, () => new THREE.CapsuleGeometry(r, l, 6, 14));
export function part(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
// Stretch a capsule between two points (fingers, struts, booms).
export function strut(parent, a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = part(parent, capsule(r, Math.max(0.001, L)), mat);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

// ---------- peg doll: the only character of the format. Scale it, dress it, it has a face and can wave. ----------
export function makePeg(ctx, { body = '#2b6cb0', skin = '#f2c9a0', hat = null, hatColor = INK, mustache = false, cape = null, h = 3 } = {}) {
  const group = new THREE.Group(), bodyM = paint(body), skinM = paint(skin, { rough: 0.55 }), ink = paint('#1c1a1a', { rough: 0.4, bump: 0 });
  const s = h / 3;
  const inner = new THREE.Group(); inner.scale.setScalar(s); group.add(inner);
  part(inner, cyl(0.62, 0.86, 1.8), bodyM, 0, 0.9, 0);
  part(inner, ball(0.68), skinM, 0, 2.3, 0);
  for (const sx of [-0.24, 0.24]) part(inner, ball(0.085, 10, 8), ink, sx, 2.38, 0.62);
  part(inner, cache('smile', () => new THREE.TorusGeometry(0.2, 0.035, 6, 14, Math.PI)), ink, 0, 2.2, 0.62, Math.PI, 0, 0);
  const armR = new THREE.Group(); armR.position.set(0.68, 1.45, 0); inner.add(armR);
  part(armR, capsule(0.17, 0.75), bodyM, 0, -0.42, 0); part(armR, ball(0.2), skinM, 0, -0.95, 0);
  const armL = new THREE.Group(); armL.position.set(-0.68, 1.45, 0); inner.add(armL);
  part(armL, capsule(0.17, 0.75), bodyM, 0, -0.42, 0); part(armL, ball(0.2), skinM, 0, -0.95, 0);
  if (hat === 'cap') { const m = paint(hatColor); part(inner, ball(0.7), m, 0, 2.46, 0).scale.set(1, 0.72, 1); part(inner, rbox(0.8, 0.09, 0.5, 0.04), m, 0, 2.5, 0.65); }
  if (hat === 'top') { const m = paint(hatColor); part(inner, cyl(0.84, 0.84, 0.09), m, 0, 2.86, 0); part(inner, cyl(0.52, 0.56, 1.0), m, 0, 3.36, 0); part(inner, cyl(0.57, 0.57, 0.16), paint(RASP), 0, 3.02, 0); }
  if (hat === 'helmet') { const m = paint(hatColor, { rough: 0.4 }); part(inner, ball(0.73), m, 0, 2.42, -0.02).scale.set(1, 0.8, 1); part(inner, cyl(0.86, 0.86, 0.07), m, 0, 2.5, 0); }
  if (mustache) for (const sx of [-1, 1]) part(inner, capsule(0.075, 0.42), ink, sx * 0.26, 2.2, 0.63, 0, 0, sx * 1.15);
  if (cape) { const c = paint(cape, { side: THREE.DoubleSide }); part(inner, cache('cape', () => { const g = new THREE.CylinderGeometry(0.72, 1.3, 2.0, 22, 1, true, Math.PI * 0.38, Math.PI * 1.24); return g; }), c, 0, 0.95, 0); }
  return { group, inner, armR, armL,
    wave(t, k = 1) { armR.rotation.z = (2.4 + 0.45 * Math.sin(t * 11)) * k; },
    rest() { armR.rotation.set(0, 0, 0); armL.rotation.set(0, 0, 0); },
  };
}

// ---------- ship: hull + deck + cabin, optional crane and drum. Bow points +X. ----------
export function makeShip(ctx, { len = 14, beam = 0.32, hull = '#2a9d8f', stripe = CREAM, deck = '#e9d4ad', cabin = CREAM, roof = RASP, crane = false, drum = false, mast = true, boom = false, height = 1 } = {}) {
  const group = new THREE.Group(), L = len, W = len * beam, H = len * 0.17 * height;
  const shape = new THREE.Shape();
  shape.moveTo(-L * 0.46, -W * 0.42);
  shape.bezierCurveTo(-L * 0.5, -W * 0.2, -L * 0.5, W * 0.2, -L * 0.46, W * 0.42);
  shape.lineTo(L * 0.14, W * 0.5);
  shape.bezierCurveTo(L * 0.34, W * 0.46, L * 0.46, W * 0.18, L * 0.5, 0);
  shape.bezierCurveTo(L * 0.46, -W * 0.18, L * 0.34, -W * 0.46, L * 0.14, -W * 0.5);
  shape.closePath();
  const ex = (d, bev) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 22 });
  const hullG = ex(H, L * 0.018); hullG.rotateX(-Math.PI / 2);
  part(group, hullG, [paint(deck), paint(hull)], 0, 0, 0);
  const stripeG = new THREE.ExtrudeGeometry(shape, { depth: H * 0.16, bevelEnabled: true, bevelSize: L * 0.024, bevelThickness: L * 0.004, bevelSegments: 1, curveSegments: 22 }); stripeG.rotateX(-Math.PI / 2);
  part(group, stripeG, paint(stripe), 0, H * 0.68, 0);
  const top = H + L * 0.018;
  const cab = paint(cabin), rf = paint(roof);
  part(group, rbox(L * 0.24, L * 0.14, W * 0.72, L * 0.02), cab, -L * 0.16, top + L * 0.07, 0);
  part(group, rbox(L * 0.28, L * 0.03, W * 0.84, L * 0.012), rf, -L * 0.16, top + L * 0.155, 0);
  part(group, rbox(L * 0.13, L * 0.09, W * 0.5, L * 0.02), cab, -L * 0.17, top + L * 0.21, 0);
  part(group, rbox(L * 0.16, L * 0.022, W * 0.6, L * 0.01), rf, -L * 0.17, top + L * 0.26, 0);
  const pane = paint('#1f4e6b', { rough: 0.25, bump: 0 });
  for (const sx of [-0.08, 0, 0.08]) part(group, rbox(L * 0.05, L * 0.05, W * 0.74, L * 0.008), pane, -L * 0.16 + sx * L, top + L * 0.09, 0);
  part(group, cyl(L * 0.022, L * 0.03, L * 0.1), paint(INK), -L * 0.34, top + L * 0.05, 0);
  const handles = { group, top, len: L, beam: W };
  if (mast) { part(group, cyl(L * 0.008, L * 0.011, L * 0.34, 10), paint('#7a5a3a'), L * 0.05, top + L * 0.17, 0); }
  if (boom) {
    handles.boom = new THREE.Group(); handles.boom.position.set(L * 0.05, top + L * 0.28, 0); group.add(handles.boom);
    part(handles.boom, cyl(L * 0.007, L * 0.007, L * 0.28, 8), paint('#7a5a3a'), L * 0.13, 0, 0, 0, 0, Math.PI / 2);
  }
  if (crane) {
    const yel = paint(BUTTER);
    const base = new THREE.Group(); base.position.set(L * 0.27, top, 0); group.add(base);
    part(base, cyl(L * 0.045, L * 0.055, L * 0.05), paint(INK), 0, L * 0.025, 0);
    handles.crane = new THREE.Group(); handles.crane.position.set(0, L * 0.05, 0); base.add(handles.crane);
    part(handles.crane, rbox(L * 0.34, L * 0.028, L * 0.028, L * 0.008), yel, L * 0.13, L * 0.09, 0, 0, 0, 0.55);
    handles.craneTip = new THREE.Object3D(); handles.craneTip.position.set(L * 0.275, L * 0.185, 0); handles.crane.add(handles.craneTip);
  }
  if (drum) {
    handles.drum = new THREE.Group(); handles.drum.position.set(L * 0.08, top + L * 0.06, 0); group.add(handles.drum);
    part(handles.drum, cyl(L * 0.05, L * 0.05, W * 0.55), paint(BUTTER), 0, 0, 0, Math.PI / 2);
    for (const sz of [-1, 1]) part(handles.drum, cyl(L * 0.075, L * 0.075, L * 0.012), paint(INK), 0, 0, sz * W * 0.29, Math.PI / 2);
  }
  // pure pose: bob on the water
  handles.float = (t, seed = 0) => { group.rotation.z = 0.035 * Math.sin(t * 1.5 + seed); group.rotation.x = 0.045 * Math.sin(t * 1.15 + seed * 2); return 0.1 * Math.sin(t * 1.7 + seed * 3); };
  return handles;
}

// ---------- pins: hundreds of small push pins that pop in one by one ----------
export function makePins(ctx, points, { color = RASP, size = 1 } = {}) {
  const n = points.length, group = new THREE.Group();
  const stemG = cyl(0.055, 0.02, 1.0, 8), headG = new THREE.CylinderGeometry(0.2, 0.26, 0.42, 16); headG.translate(0, 0.72, 0);
  const capG = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 18); capG.translate(0, 0.98, 0);
  const stem = new THREE.InstancedMesh(stemG.clone().translate(0, 0.5, 0), paint('#c7c7c7', { rough: 0.3, metal: 0.8, bump: 0 }), n);
  const head = new THREE.InstancedMesh(headG, paint(color, { rough: 0.35, bump: 0 }), n);
  const cap = new THREE.InstancedMesh(capG, paint(color, { rough: 0.35, bump: 0 }), n);
  for (const m of [stem, head, cap]) { m.castShadow = true; m.frustumCulled = false; group.add(m); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler();
  const set = (i, k) => {
    const p = points[i], kk = Math.max(0, k);
    if (kk <= 0.001) { M.makeScale(0, 0, 0); } else {
      const drop = (1 - Math.min(1, kk)) * 3.2;
      E.set((p.tx || 0) * 0.14, 0, (p.tz || 0) * 0.14); Q.setFromEuler(E);
      S.setScalar(size * Math.min(1.25, kk)); P.set(p.x, (p.y || 0) + drop, p.z); M.compose(P, Q, S);
    }
    stem.setMatrixAt(i, M); head.setMatrixAt(i, M); cap.setMatrixAt(i, M);
  };
  return { group, n, set, flush() { stem.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = cap.instanceMatrix.needsUpdate = true; } };
}

// ---------- scatter: forests and little lit towns, instanced ----------
export function makeForest(ctx, points, { color = '#5f9e5a', dark = '#3f7f4a', scale = 1 } = {}) {
  const n = points.length, group = new THREE.Group();
  const coneG = new THREE.ConeGeometry(0.34, 0.86, 8); coneG.translate(0, 0.62, 0);
  const trunkG = new THREE.CylinderGeometry(0.07, 0.09, 0.3, 6); trunkG.translate(0, 0.14, 0);
  const cone = new THREE.InstancedMesh(coneG, paint(color, { rough: 0.8 }), n), trunk = new THREE.InstancedMesh(trunkG, paint('#7a5a3a'), n);
  const M = new THREE.Matrix4(), col = new THREE.Color(), c1 = new THREE.Color(color), c2 = new THREE.Color(dark);
  points.forEach((p, i) => {
    const s = (p.s ?? 1) * scale; M.makeScale(s, s, s).setPosition(p.x, p.y, p.z);
    cone.setMatrixAt(i, M); trunk.setMatrixAt(i, M); col.copy(c1).lerp(c2, ((i * 37) % 11) / 10); cone.setColorAt(i, col);
  });
  cone.castShadow = trunk.castShadow = true; group.add(cone, trunk);
  return { group };
}
const ROOFS = ['#d9586b', '#3f7fbf', '#e6b84a', '#5aa58f', '#8e6bbf'];
export function makeTown(ctx, points, { scale = 1 } = {}) {
  const n = points.length, group = new THREE.Group();
  const wallG = new RoundedBoxGeometry(0.62, 0.5, 0.62, 2, 0.05); wallG.translate(0, 0.25, 0);
  const roofG = new THREE.ConeGeometry(0.56, 0.42, 4); roofG.rotateY(Math.PI / 4); roofG.translate(0, 0.7, 0);
  const winG = new THREE.BoxGeometry(0.2, 0.2, 0.02); winG.translate(0, 0.28, 0.32);
  const wall = new THREE.InstancedMesh(wallG, paint('#f4e6cc'), n), roof = new THREE.InstancedMesh(roofG, paint('#ffffff'), n);
  const winMat = new THREE.MeshBasicMaterial({ color: '#ffe08a' }), win = new THREE.InstancedMesh(winG, winMat, n);
  const M = new THREE.Matrix4(), col = new THREE.Color();
  points.forEach((p, i) => {
    const s = (p.s ?? 1) * scale; M.makeScale(s, s * (p.tall ?? 1), s).setPosition(p.x, p.y, p.z);
    wall.setMatrixAt(i, M); roof.setMatrixAt(i, M); win.setMatrixAt(i, M); roof.setColorAt(i, col.set(ROOFS[i % ROOFS.length]));
  });
  wall.castShadow = roof.castShadow = true; wall.receiveShadow = true; group.add(wall, roof, win);
  // windows: per-house brightness 0..1
  const on = new THREE.Color('#ffd978').multiplyScalar(2.4), off = new THREE.Color('#3a3a44');
  return { group, n, lamp(i, k) { col.copy(off).lerp(on, THREE.MathUtils.clamp(k, 0, 1)); win.setColorAt(i, col); }, flush() { if (win.instanceColor) win.instanceColor.needsUpdate = true; } };
}

// ---------- model-maker's bench props: they say "somebody built this on a table" ----------
export function makePencil(ctx, { len = 26, color = '#3f7fbf' } = {}) {
  const group = new THREE.Group(), r = 0.55;
  part(group, cyl(r, r, len * 0.86, 6), paint(color, { rough: 0.45, bump: 0 }), 0, 0, 0, 0, 0, Math.PI / 2);
  part(group, new THREE.ConeGeometry(r, len * 0.09, 6), paint('#e7c79b'), len * 0.475, 0, 0, 0, 0, -Math.PI / 2);
  part(group, new THREE.ConeGeometry(r * 0.3, len * 0.028, 6), paint('#2b2b2b'), len * 0.507, 0, 0, 0, 0, -Math.PI / 2);
  part(group, cyl(r * 0.98, r * 0.98, len * 0.025, 12), paint('#b9b9b9', { metal: 0.7, rough: 0.35, bump: 0 }), -len * 0.44, 0, 0, 0, 0, Math.PI / 2);
  part(group, cyl(r, r, len * 0.04, 12), paint('#e88ca0', { rough: 0.8 }), -len * 0.47, 0, 0, 0, 0, Math.PI / 2);
  return { group };
}
export function makeRuler(ctx, { len = 50, width = 4 } = {}) {
  const group = new THREE.Group();
  const tex = canvasTex(2048, 164, (g, W, H) => {
    g.drawImage(woodTex([1, 1], [226, 190, 137]).image, 0, 0, W, H);
    g.fillStyle = '#3b2a1a';
    for (let i = 0; i <= 100; i++) { const x = (i / 100) * (W - 24) + 12, big = i % 10 === 0, mid = i % 5 === 0; g.fillRect(x - 1.5, 0, big ? 4 : 3, big ? 70 : mid ? 48 : 30); }
  });
  part(group, rbox(len, 0.5, width, 0.12), [paint('#d9b583'), paint('#d9b583'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), paint('#d9b583'), paint('#d9b583'), paint('#d9b583')]);
  return { group };
}
export function makeSpool(ctx, { color = BUTTER, dark = '#c98f1c', r = 3, h = 6 } = {}) {
  const group = new THREE.Group(), rot = new THREE.Group(); group.add(rot);
  const wood = woodMat([0.4, 0.4], { tone: [214, 172, 120] });
  for (const y of [0.3, h - 0.3]) part(rot, cyl(r * 1.25, r * 1.25, 0.6, 32), wood, 0, y, 0);
  const wrap = paint(color, { rough: 0.85, r: [8, 2], kind: 'brush', bump: 0.06 });
  part(rot, cyl(r, r, h - 0.6, 32), wrap, 0, h / 2, 0);
  part(rot, cyl(0.5, 0.5, 0.05, 14), paint('#5a4028'), 0, h + 0.01, 0);
  return { group, rot };
}
// Table: endless warm oak with a printed cutting-mat feel left to the scene.
export function makeTable(ctx, { size = 900, y = -2, r = [5, 5] } = {}) {
  const m = part(new THREE.Group(), cache('tbl' + size, () => new THREE.PlaneGeometry(size, size)), woodMat(r), 0, 0, 0, -Math.PI / 2);
  const group = new THREE.Group(); group.position.y = y; group.add(m); m.castShadow = false;
  return { group };
}

// ---------- reef life. Fish hang from thin wires, like a stage model ----------
export function makeFish(ctx, { color = '#f28fa5', belly = CREAM, len = 2.4, wire = 18 } = {}) {
  const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
  const m = paint(color, { rough: 0.5 }), bm = paint(belly);
  part(body, ball(1), m).scale.set(len * 0.5, len * 0.28, len * 0.2);
  part(body, ball(1), bm, 0, -len * 0.08, 0).scale.set(len * 0.42, len * 0.2, len * 0.17);
  const tail = new THREE.Group(); tail.position.set(-len * 0.45, 0, 0); body.add(tail);
  part(tail, new THREE.ConeGeometry(len * 0.2, len * 0.3, 4), m, -len * 0.1, 0, 0, 0, 0, -Math.PI / 2).scale.z = 0.25;
  const ink = paint('#1c1a1a', { bump: 0, rough: 0.3 });
  for (const s of [-1, 1]) part(body, ball(len * 0.045, 10, 8), ink, len * 0.3, len * 0.08, s * len * 0.15);
  part(group, cyl(0.03, 0.03, wire, 5), paint('#ecebe6', { rough: 0.4, bump: 0 }), 0, wire / 2, 0).castShadow = false;
  return { group, body, tail, swim(t, seed = 0) { tail.rotation.y = 0.5 * Math.sin(t * 7 + seed); group.rotation.z = 0.05 * Math.sin(t * 1.2 + seed); } };
}
export function makeWeed(ctx, { h = 5, color = '#3f9d7c', blades = 4 } = {}) {
  const group = new THREE.Group(), mats = paint(color, { rough: 0.7 }), bl = [];
  for (let i = 0; i < blades; i++) {
    const th = makeThread(ctx, { radius: 0.17, material: mats, segs: 14, sides: 6 });
    const a = (i / blades) * Math.PI * 2, x = Math.cos(a) * 0.32, z = Math.sin(a) * 0.32, hh = h * (0.7 + 0.3 * ((i * 7) % 5) / 4);
    group.add(th.mesh); bl.push({ th, x, z, hh, seed: i * 1.7 });
  }
  return { group, sway(t, o = 0) {
    for (const b of bl) b.th.shape((u, out) => out.set(b.x + Math.sin(t * 1.3 + b.seed + o + u * 3) * 0.55 * u * u, u * b.hh, b.z + Math.cos(t * 1.1 + b.seed + o) * 0.3 * u));
  } };
}
export function makeRock(ctx, { r = 2, color = '#a79a88' } = {}) {
  const geo = new THREE.IcosahedronGeometry(r, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.3 * Math.abs(Math.sin(p.getX(i) * 7.1 + p.getZ(i) * 3.3)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * 0.62 * k, p.getZ(i) * k); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, paint(color, { rough: 0.9 })); m.castShadow = m.receiveShadow = true; return { group: m };
}
// Splash of sand or dust: small balls that burst from a point and fall. Pure function of age.
export function makePuff(ctx, n = 14, { color = '#ecd6aa', size = 0.26, seed = 3 } = {}) {
  const mesh = new THREE.InstancedMesh(ball(1, 10, 8), paint(color, { rough: 1, bump: 0 }), n), R = ctx.U.rng(seed);
  mesh.frustumCulled = false; mesh.castShadow = true;
  const dirs = Array.from({ length: n }, () => [R() * 2 - 1, 0.5 + R(), R() * 2 - 1, 0.5 + R() * 0.8]);
  const M = new THREE.Matrix4();
  return { mesh, burst(age, at, spread = 3) {
    for (let i = 0; i < n; i++) {
      const d = dirs[i], k = age < 0 || age > 1.1 ? 0 : 1, a = Math.max(0, age);
      const e = 1 - Math.exp(-a * 4);
      const s = k * size * d[3] * (1 - Math.min(1, a / 1.1));
      M.makeScale(s, s, s).setPosition(at.x + d[0] * spread * e, at.y + d[1] * spread * 0.6 * e - a * a * 1.2, at.z + d[2] * spread * e);
      mesh.setMatrixAt(i, M);
    }
    mesh.instanceMatrix.needsUpdate = true;
  } };
}
// A flat ring that expands on the floor where something hits.
export function makeRing(ctx, { color = RASP } = {}) {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(cache('ring', () => new THREE.RingGeometry(0.82, 1, 48)), mat); mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 3;
  return { mesh, set(k, at, r = 3) { mesh.visible = k > 0 && k < 1; if (!mesh.visible) return; mesh.position.copy(at); mesh.scale.setScalar(0.1 + r * (1 - Math.pow(1 - k, 3))); mat.opacity = (1 - k) * 0.95; } };
}
export { shadowed, glow };
