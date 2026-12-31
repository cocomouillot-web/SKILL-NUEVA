/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Plastilina: the puppets and generic props. No topic in here. Every factory returns { group, ...handles, set(...) }.
import * as THREE from 'three';
import { U, ball, pill, ring, lathe, cyl, extrude, slab, tube, rrect, at, group, clay, contact, rnd, jit, INK } from './clay.js';

// ---------- a face you can stick on anything ----------
// parent: the mesh/group; o = { y, z, r: radius of the surface, eye: size, gap, color: lid colour, cheeks, flat: for flat-ish surfaces }
export function addFace(parent, { y = 0, r = 2, z = null, eye = 0.5, gap = 0.42, color = '#ffffff', cheeks = '#ff9aa2', mouthY = -0.34, flat = false } = {}) {
  const f = group(parent, 0, y, 0), eyes = [];
  const onSurface = (ax, ay, off = 0) => {        // ax, ay in units of r on the front of the surface
    const q = Math.sqrt(Math.max(0.05, 1 - ax * ax - ay * ay));
    return flat ? [ax * r, ay * r, (z ?? r) + off] : [ax * r * (1 + off / r), ay * r * (1 + off / r), q * r * (1 + off / r) + (z ?? 0)];
  };
  for (const side of [-1, 1]) {
    const g = group(f, ...onSurface(side * gap, 0.14, -0.02));
    if (!flat) g.rotation.set(-0.14, side * gap * 0.9, 0);
    const scaler = group(g); scaler.scale.set(0.84, 1.08, 0.5);
    scaler.add(ball(eye, '#fffaf0', { prints: 0.5, wob: 0.015, rough: 0.5 }));
    const pup = at(ball(eye * 0.56, '#14100e', { prints: 0, lump: 0.2, rough: 0.28, wob: 0.01 }), 0, 0, eye * 0.66); scaler.add(pup);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(eye * 1.1, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), clay(color, { wob: 0.015 })); lid.material.side = THREE.DoubleSide; lid.castShadow = true;
    scaler.add(lid); eyes.push({ pup, lid, side });
  }
  if (cheeks) for (const side of [-1, 1]) { const c = ball(eye * 0.46, cheeks, { prints: 0.5, wob: 0.01 }); c.scale.set(1.25, 0.72, 0.28); c.position.set(...onSurface(side * (gap + 0.24), -0.16, 0.0)); if (!flat) c.rotation.y = side * 0.5; f.add(c); }
  // replacement mouths, exactly as puppet animators swap them
  const W = r * 0.26, D = '#7a1f16', M = {};
  const mp = onSurface(0, mouthY, flat ? 0.02 : r * 0.075), ms = group(f, ...mp); if (!flat) ms.rotation.x = 0.36;
  M.smile = at(ring(W, W * 0.17, D, Math.PI), 0, W * 0.5, 0); M.smile.rotation.z = Math.PI; M.smile.scale.z = 0.7;
  M.frown = at(ring(W * 0.8, W * 0.15, D, Math.PI), 0, -W * 0.35, 0);
  M.flat = at(pill(W * 0.13, W * 1.1, D), 0, 0, 0); M.flat.rotation.z = Math.PI / 2;
  M.smirk = at(ring(W * 0.8, W * 0.15, D, Math.PI * 0.75), W * 0.2, W * 0.35, 0); M.smirk.rotation.z = Math.PI * 1.2;
  { const oG = group(); const a = ball(W * 0.56, '#4d0f0a', { prints: 0, wob: 0.01 }); a.scale.set(1, 1.05, 0.3); const b = ball(W * 0.3, '#f07a7a', { prints: 0.2, wob: 0.01 }); b.scale.set(1, 0.6, 0.3); b.position.set(0, -W * 0.28, W * 0.1); oG.add(a, b); M.o = oG; }
  { const oG = group(); const a = ball(W * 0.95, '#4d0f0a', { prints: 0, wob: 0.01 }); a.scale.set(1.1, 0.8, 0.28); const b = ball(W * 0.5, '#f07a7a', { prints: 0.2, wob: 0.01 }); b.scale.set(1.05, 0.5, 0.28); b.position.set(0, -W * 0.42, W * 0.12); oG.add(a, b); oG.position.y = -W * 0.08; M.open = oG; }
  for (const k in M) ms.add(M[k]);
  return {
    group: f,
    // look: [-1..1, -1..1], lid: 0 open .. 1 shut, mouth: smile|frown|flat|smirk|o|open
    set({ look = [0, 0], lid = 0, mouth = 'smile' } = {}) {
      for (const e of eyes) {
        e.pup.position.x = look[0] * eye * 0.42; e.pup.position.y = look[1] * eye * 0.42;
        e.lid.rotation.x = U.lerp(-1.05, 1.3, lid);
      }
      for (const k in M) M[k].visible = k === mouth;
    },
  };
}

// ---------- a rounded "bean" puppet: two soft lobes, two nubs on top, stubby arms and feet ----------
const beanProfile = (() => {
  const pts = [], lobe = (y, y0, r) => { const d = (y - y0) / r; return Math.abs(d) >= 1 ? 0 : r * Math.sqrt(1 - d * d); };
  for (let i = 0; i <= 44; i++) { const y = (i / 44) * 6.2; const a = lobe(y, 2.05, 2.1), b = lobe(y, 4.25, 1.95); const blend = Math.min(0.22, Math.abs(y - 3.2) < 0.9 ? 0.22 : 0); pts.push([Math.max(0.001, Math.max(a, b) + blend * (1 - Math.abs(y - 3.2) / 0.9)), y]); }
  return pts;
})();
export function makeBean(parent, { color = '#8a63d2', lite = false, nubs = true, hat = null, moustache = false, scale = 1, arm = null } = {}) {
  const root = group(parent), pivot = group(root);              // pivot gets squash, root gets position
  const skin = lathe(beanProfile, color, { k: 1 }, 48); pivot.add(skin);
  const armColor = arm || color;
  if (nubs) for (const s of [-1, 1]) { const n = ball(0.46, color); n.position.set(s * 0.95, 6.15, 0); n.scale.set(0.9, 1.1, 0.9); pivot.add(n); }
  const face = addFace(pivot, { y: 4.25, r: 1.95, eye: lite ? 0.62 : 0.6, gap: 0.44, color, cheeks: lite ? null : '#ff9aa2', mouthY: -0.36 });
  let armL = null, armR = null;
  if (!lite) {
    const mk = (s) => { const g = group(pivot, s * 2.0, 3.0, 0.1), a = at(pill(0.42, 1.25, armColor), 0, -0.75, 0), h = at(ball(0.52, armColor), 0, -1.55, 0); g.add(a, h); return g; };
    armL = mk(-1); armR = mk(1);
    for (const s of [-1, 1]) { const f = ball(0.72, color); f.scale.set(1, 0.55, 1.35); f.position.set(s * 0.95, 0.22, 0.65); pivot.add(f); }
  }
  let tache = null;
  if (moustache) { tache = group(pivot, 0, 3.92, 1.98); const mC = '#2a160c'; for (const s of [-1, 1]) { const m = at(pill(0.17, 0.42, mC, { wob: 0.01 }), s * 0.34, 0, -0.03); m.rotation.z = s * 1.28; tache.add(m); const m2 = at(ball(0.15, mC, { wob: 0.01 }), s * 0.68, 0.1, -0.1); tache.add(m2); } tache.rotation.x = -0.25; }
  if (hat) { const h = group(pivot, 0.4, 6.0, 0.1); h.rotation.z = -0.22; const c = m3cone(0.95, 2, hat); c.position.y = 1; h.add(c); const t = at(ball(0.3, '#fff4dc'), 0, 2.05, 0); h.add(t); }
  const shadow = contact(root, 3.1, 2.7, 0.32);
  root.scale.setScalar(scale);
  return {
    group: root, pivot, face, armL, armR, scale,
    // x,y,z position; ry turn; lean; sq squash (1 rest); arms: [leftAngle, rightAngle] radians (0 down, PI up/out); plus face params
    set({ x = 0, y = 0, z = 0, ry = 0, lean = 0, sq = 1, arms = [0.25, 0.25], look, lid, mouth, s = 1, visible = true } = {}) {
      root.visible = visible && s > 0.001; root.position.set(x, y, z); root.rotation.y = ry; root.scale.setScalar(scale * s);
      pivot.rotation.z = lean; pivot.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      if (armL) { armL.rotation.z = -arms[0]; armR.rotation.z = arms[1]; }
      shadow.visible = y < 2.5; shadow.material.opacity = 0.32 * (1 - U.clamp(y / 4));
      face.set({ look, lid, mouth });
    },
  };
}
function m3cone(r, h, color) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 32), clay(color)); m.castShadow = true; return m; }

// ---------- a person: round head, pill body, tube arms. Clothes and hair are parameters ----------
export function makePerson(parent, { shirt = '#3fb6a8', pants = '#35407a', skin = '#f4bf92', hair = '#54301c', scale = 1, hairStyle = 'tuft' } = {}) {
  const root = group(parent), pivot = group(root), upper = group(pivot, 0, 5.6, 0);
  for (const s of [-1, 1]) { const leg = at(pill(0.82, 2.5, pants), s * 1.12, 2.55, 0); pivot.add(leg); const shoe = ball(1.05, '#2a2233'); shoe.scale.set(1, 0.6, 1.45); shoe.position.set(s * 1.15, 0.58, 0.42); pivot.add(shoe); }
  const torso = at(pill(2.3, 1.9, shirt), 0, 1.6, 0); upper.add(torso);
  const head = group(upper, 0, 5.75, 0); const skull = ball(2.75, skin); head.add(skull);
  const face = addFace(head, { y: 0, r: 2.75, eye: 0.64, gap: 0.36, color: skin, cheeks: '#f58f7f', mouthY: -0.36 });
  if (hairStyle === 'tuft') { const cap = new THREE.Mesh(new THREE.SphereGeometry(2.88, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), clay(hair)); cap.castShadow = true; cap.position.y = 0.05; cap.rotation.x = -0.28; head.add(cap); const t = at(ball(0.85, hair), 0.2, 2.75, 0.4); t.scale.set(1.2, 0.8, 0.9); head.add(t); }
  else { const cap = new THREE.Mesh(new THREE.SphereGeometry(2.95, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), clay(hair)); cap.castShadow = true; cap.rotation.x = -0.75; cap.position.set(0, 0.1, -0.15); head.add(cap); for (const s of [-1, 1]) { const b = at(ball(0.9, hair), s * 2.5, -0.3, -0.5); head.add(b); } }
  const earL = at(ball(0.5, skin), -2.7, -0.1, 0), earR = at(ball(0.5, skin), 2.7, -0.1, 0); head.add(earL, earR);
  const mkArm = (s) => { const g = group(upper, s * 2.45, 3.15, 0.1), a = at(pill(0.62, 2.5, shirt), 0, -1.45, 0), h = at(ball(0.8, skin), 0, -3.2, 0); g.add(a, h); const socket = group(g, 0, -3.5, 0.3); return { g, socket }; };
  const armL = mkArm(-1), armR = mkArm(1);
  const shadow = contact(root, 4.0, 3.2, 0.34);
  root.scale.setScalar(scale);
  return {
    group: root, face, head, upper, armL, armR, socket: { l: armL.socket, r: armR.socket },
    set({ x = 0, y = 0, z = 0, ry = 0, lean = 0, nod = 0, tilt = 0, sq = 1, arms = [0.18, 0.18], fwd = [0, 0], look, lid, mouth, s = 1, visible = true } = {}) {
      root.visible = visible && s > 0.001; root.position.set(x, y, z); root.rotation.y = ry; root.scale.setScalar(scale * s);
      pivot.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); upper.rotation.z = lean; head.rotation.set(nod, 0, tilt);
      armL.g.rotation.set(fwd[0], 0, -arms[0]); armR.g.rotation.set(fwd[1], 0, arms[1]);
      face.set({ look, lid, mouth });
    },
  };
}

// ---------- dial with a needle (value 0..1) ----------
export function makeMeter(parent, { icon = true, body = '#fff0d6' } = {}) {
  const g = group(parent);
  const base = at(slab(6.4, 0.9, 4.2, '#5c3a26', 0.4), 0, 0.45, 0); const post = at(pill(0.55, 2.2, '#5c3a26'), 0, 1.9, 0); g.add(base, post);
  const head = group(g, 0, 3.4, 0);
  const s = new THREE.Shape(); s.absarc(0, 0, 4.9, 0, Math.PI, false); s.lineTo(-4.9, -1.0); s.absarc(-4.3, -1.0, 0.6, Math.PI, Math.PI * 1.5, false); s.lineTo(4.3, -1.6); s.absarc(4.3, -1.0, 0.6, Math.PI * 1.5, 0, false); s.lineTo(4.9, 0);
  const plate = extrude(s, 0.9, body, 0.35); plate.position.set(0, 1.75, 0); head.add(plate);
  const dial = group(head, 0, 0.75, 0.9);
  const segs = [['#e8503f', 0.67 * Math.PI, 0.3], ['#f8c334', 0.36 * Math.PI, 0.3], ['#57bd6c', 0.05 * Math.PI, 0.3]];
  for (const [c, a0, a] of segs) { const r = ring(3.45, 0.5, c, a * Math.PI, { wob: 0.02 }); r.rotation.z = a0; r.scale.z = 0.55; dial.add(r); }
  if (icon) { const b = makeBolt(dial, { size: 0.72 }); b.position.set(0, 2.05, 0.08); }
  const needle = group(dial, 0, 0, 0.42);
  { const n = at(pill(0.17, 3.15, INK, { wob: 0, lump: 0.2 }), 0, 1.65, 0); needle.add(n); }
  dial.add(at(ball(0.6, INK, { wob: 0 }), 0, 0, 0.42));
  contact(g, 4.2, 3, 0.3);
  return { group: g, needle, set(v = 0) { needle.rotation.z = U.lerp(1.47, -1.47, U.clamp(v)); } };
}
export function makeBolt(parent, { size = 1, color = '#ffc91f' } = {}) {
  const s = new THREE.Shape(); const P = [[0.25, 1.5], [-0.9, -0.2], [-0.1, -0.2], [-0.35, -1.5], [0.95, 0.35], [0.1, 0.35]].map(([x, y]) => [x * size, y * size]);
  s.moveTo(...P[0]); P.slice(1).forEach((p) => s.lineTo(...p)); s.closePath();
  const m = extrude(s, 0.12 * size, color, 0.09 * size, { wob: 0.01 }); parent.add(m); return m;
}

// ---------- battery: n cells, value = how many are lit ----------
export function makeBattery(parent, { cells = 4, lit = 2, w = 5.6, h = 9 } = {}) {
  const g = group(parent);
  const shell = at(slab(w, h, 3.4, '#34506b', 0.9), 0, h / 2 + 0.05, 0); const nub = at(slab(w * 0.42, 0.9, 1.9, '#34506b', 0.3), 0, h + 0.4, 0); g.add(shell, nub);
  const ch = (h - 1.5) / cells, list = [];
  for (let i = 0; i < cells; i++) { const c = at(slab(w - 1.5, ch - 0.42, 0.75, i < lit ? '#ffcf33' : '#21354a', 0.3, { prints: 0.5 }), 0, 0.92 + ch * (i + 0.5) - 0.12, 1.75); g.add(c); list.push(c); }
  contact(g, w * 0.72, 2.6, 0.3);
  return { group: g, cells: list };
}

// ---------- wall clock without numerals: ticks only. minutes 0..1 per lap ----------
export function makeClock(parent, { r = 5, rim = '#e4593f', face = '#fff4dc' } = {}) {
  const g = group(parent);
  const back = cyl(r, r, 0.9, face); back.rotation.x = Math.PI / 2; g.add(back);
  const ringM = ring(r, 0.62, rim); ringM.position.z = 0.35; g.add(ringM);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, tk = at(ball(i % 3 ? 0.17 : 0.3, '#5c3a26', { wob: 0.01 }), Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.78, 0.5); tk.scale.z = 0.5; g.add(tk); }
  const hH = group(g, 0, 0, 0.6), mH = group(g, 0, 0, 0.82);
  hH.add(at(pill(0.28, r * 0.36, INK), 0, r * 0.22, 0)); mH.add(at(pill(0.2, r * 0.56, INK), 0, r * 0.33, 0));
  g.add(at(ball(0.42, rim), 0, 0, 1.0));
  return { group: g, set(hours = 0) { const tw = Math.PI * 2; hH.rotation.z = -(hours / 12) * tw; mH.rotation.z = -(hours % 1) * tw; } };
}

// ---------- bell: set(ring 0..1) swings it ----------
export function makeBell(parent, { size = 1, color = '#ffc62e' } = {}) {
  const g = group(parent), swing = group(g, 0, 0, 0);
  const pts = [[0.001, 3.2], [0.8, 3.15], [1.45, 2.65], [1.85, 1.6], [2.2, 0.55], [3.05, -0.35], [3.05, -0.72], [0.001, -0.72]].reverse();
  const smooth = new THREE.SplineCurve(pts.slice(1, -1).map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40).map((v) => [Math.max(0.001, v.x), v.y]);
  const prof = [pts[0], ...smooth, pts[pts.length - 1]].map(([x, y]) => [x * size, (y - 3.4) * size]);
  swing.add(lathe(prof, color, { rough: 0.56 }));
  swing.add(at(ball(0.45 * size, '#b8791d'), 0, 0, 0));
  const clapper = group(swing, 0, -3.3 * size, 0); clapper.add(at(ball(0.72 * size, '#b8791d'), 0, -0.95 * size, 0));
  const waves = [0, 1, 2].map(() => { const w = ring(3.4 * size, 0.2 * size, '#fff4dc', Math.PI * 0.6, { wob: 0 }); w.visible = false; g.add(w); return w; });
  return {
    group: g, swing, clapper,
    set(a = 0, clap = 0, wave = -1) {
      swing.rotation.z = a; clapper.rotation.z = clap;
      waves.forEach((w, i) => { const k = wave < 0 ? -1 : ((wave + i / 3) % 1); w.visible = k >= 0; if (k < 0) return; const s = 1 + k * 1.1; w.scale.setScalar(s); w.position.set(0, -2 * size, 0.5); w.rotation.z = i % 2 ? Math.PI * 0.2 : -Math.PI * 0.8; });
    },
  };
}

// ---------- chair (seat at y = 4.6 x scale) ----------
export function makeChair(parent, { color = '#f25f5c', legs = '#7a3b22', scale = 1 } = {}) {
  const g = group(parent);
  const seat = at(slab(6.2, 0.95, 5.6, color, 0.42), 0, 4.1, 0); g.add(seat);
  for (const [x, z] of [[-2.4, -2.1], [2.4, -2.1], [-2.4, 2.1], [2.4, 2.1]]) g.add(at(cyl(0.34, 0.27, 3.9, legs), x, 1.92, z));
  const backR = at(slab(6.2, 3.1, 0.75, color, 0.5), 0, 8.2, -2.6); g.add(backR);
  for (const x of [-2.4, 2.4]) g.add(at(cyl(0.3, 0.3, 3.4, legs), x, 6.0, -2.6));
  contact(g, 4.6, 4.3, 0.28);
  g.scale.setScalar(scale);
  return { group: g, seatY: 4.6 * scale, seat };
}

// ---------- party dressing ----------
export function makeBunting(parent, { from = [-22, 22, -6], to = [22, 22, -6], sag = 3.5, n = 13, colors = ['#ff6f91', '#ffc75f', '#4fc7a7', '#5aa9f0'] } = {}) {
  const g = group(parent), pts = [];
  for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push([U.lerp(from[0], to[0], k), U.lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * sag, U.lerp(from[2], to[2], k)]); }
  g.add(tube(pts, 0.1, '#7a3b22', { wob: 0.01 }));
  const flags = [];
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, s = new THREE.Shape(); s.moveTo(-1.05, 0); s.lineTo(1.05, 0); s.lineTo(0, -2.3); s.closePath();
    const f = extrude(s, 0.08, colors[i % colors.length], 0.08, { wob: 0.01 }); const h = group(g, U.lerp(from[0], to[0], k), U.lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * sag, U.lerp(from[2], to[2], k)); f.position.y = -1.0; h.add(f); flags.push(h);
  }
  return { group: g, update(T) { flags.forEach((h, i) => { h.rotation.x = 0.12 + jit(T - T % 0.25, i, 0.12); h.rotation.z = jit(T - T % 0.25, i + 30, 0.05); }); } };
}
export function makeBalloon(parent, { color = '#ff6f91', r = 2.6, x = 0, y = 15, z = -5, string = 7 } = {}) {
  const g = group(parent, x, y, z), b = ball(r, color, { rough: 0.5 }); b.scale.set(1, 1.17, 1); g.add(b);
  const knot = at(m3cone(0.35, 0.6, color), 0, -r * 1.2, 0); knot.rotation.x = 0; g.add(knot);
  const pts = []; for (let i = 0; i <= 7; i++) pts.push([Math.sin(i * 1.1) * 0.22, -r * 1.2 - (i / 7) * string, 0]); g.add(tube(pts, 0.06, '#fff4dc', { wob: 0.005 }));
  return { group: g, update(T, seed = 0) { g.position.y = y + Math.sin(T * 1.4 + seed) * 0.28; g.rotation.z = Math.sin(T * 1.1 + seed * 2) * 0.05; } };
}
export function makeConfetti(parent, { n = 70, w = 34, h = 30, z0 = -6, z1 = 8, seed = 4, colors = ['#ff6f91', '#ffc75f', '#4fc7a7', '#5aa9f0', '#fff4dc'] } = {}) {
  const pieces = [], g = group(parent);
  const buckets = colors.map((c) => { const I = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 10), clay(c, { wob: 0, prints: 0 }), n); I.castShadow = true; g.add(I); I.frustumCulled = false; return I; });
  for (let i = 0; i < n; i++) pieces.push({ b: i % colors.length, x: (rnd(i, seed) - 0.5) * w, ph: rnd(i, seed + 1), z: U.lerp(z0, z1, rnd(i, seed + 2)), sp: 0.13 + rnd(i, seed + 3) * 0.12, sway: rnd(i, seed + 4) * 6 });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), idx = colors.map(() => 0);
  return {
    group: g,
    update(T) {
      idx.fill(0);
      pieces.forEach((p) => {
        const k = (p.ph + T * p.sp) % 1; P.set(p.x + Math.sin(T * 1.3 + p.sway) * 0.8, h * (1 - k), p.z);
        E.set(T * 3 + p.sway, T * 2 + p.ph * 9, 0); Q.setFromEuler(E); M.compose(P, Q, S); buckets[p.b].setMatrixAt(idx[p.b]++, M);
      });
      buckets.forEach((b, i) => { b.count = idx[i]; b.instanceMatrix.needsUpdate = true; });
    },
  };
}
export function makeDoor(parent, { color = '#c8553d', frame = '#6e3a24', glow = null, w = 8.5, h = 15, window: win = true, inside = '#ffe9a8' } = {}) {
  const g = group(parent);
  const fr = at(slab(w + 2, h + 1.2, 1.3, frame, 0.5), 0, (h + 1.2) / 2, 0); g.add(fr);
  g.add(at(slab(w, h, 0.3, inside, 0.4, { prints: 0.2 }), 0, h / 2 + 0.1, 0.62));
  const pivot = group(g, w / 2, 0, 0.95); const leaf = at(slab(w, h, 0.8, color, 0.5), -w / 2, h / 2 + 0.1, 0); pivot.add(leaf);
  pivot.add(at(ball(0.5, '#ffc62e'), -w + 1, h * 0.46, 0.55));
  let pane = null;
  if (win) { const mat = new THREE.MeshStandardMaterial({ color: glow || '#ffe08a', emissive: glow || '#ffd46a', emissiveIntensity: 0.9, roughness: 0.6 }); pane = new THREE.Mesh(new THREE.CircleGeometry(1.9, 32), mat); pane.position.set(-w / 2, h * 0.72, 0.46); pivot.add(pane); const rm = at(ring(1.9, 0.26, frame), -w / 2, h * 0.72, 0.42); pivot.add(rm); }
  return { group: g, leaf: pivot, pane, set(open = 0) { pivot.rotation.y = open * 1.9; } };
}
export function makeQuestion(parent, { color = '#ffd24a', size = 1 } = {}) {
  const g = group(parent);
  const c = ring(1.25 * size, 0.46 * size, color, Math.PI * 1.35); c.rotation.z = -Math.PI * 0.32; c.position.y = 1.5 * size; g.add(c);
  g.add(at(pill(0.46 * size, 0.5 * size, color), 0, -0.1 * size, 0)); g.add(at(ball(0.56 * size, color), 0, -1.6 * size, 0));
  return { group: g };
}
export function makeZ(parent, { color = '#fff4dc', size = 1 } = {}) {
  const s = new THREE.Shape(), a = size; s.moveTo(-a, a); s.lineTo(a, a); s.lineTo(a, a * 0.55); s.lineTo(-a * 0.25, -a * 0.55); s.lineTo(a, -a * 0.55); s.lineTo(a, -a); s.lineTo(-a, -a); s.lineTo(-a, -a * 0.55); s.lineTo(a * 0.25, a * 0.55); s.lineTo(-a, a * 0.55); s.closePath();
  const m = extrude(s, 0.22 * size, color, 0.12 * size, { wob: 0.01 }); parent.add(m); return m;
}
export function makeNightcap(parent, { color = '#5aa9f0', r = 2.6 } = {}) {
  const g = group(parent), pts = [];
  for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push([r * (1 - k) ** 0.8 + 0.02, k * r * 1.7]); }
  const cone = lathe(pts, color); cone.rotation.z = -0.3; g.add(cone);
  g.add(at(ring(r, r * 0.2, '#fff4dc'), 0, 0.12, 0)); g.children[1].rotation.x = Math.PI / 2;
  g.add(at(ball(r * 0.25, '#fff4dc'), r * 0.52, r * 1.55, 0));
  return { group: g };
}
// paper stack and a rubber stamp
export function makePapers(parent, { n = 6, w = 9, d = 11, color = '#fff4dc' } = {}) {
  const g = group(parent);
  for (let i = 0; i < n; i++) { const p = at(slab(w, 0.32, d, i % 2 ? color : '#f2e3c4', 0.14), (rnd(i, 5) - 0.5) * 0.6, 0.2 + i * 0.36, (rnd(i, 6) - 0.5) * 0.6); p.rotation.y = (rnd(i, 7) - 0.5) * 0.16; g.add(p); }
  contact(g, w * 0.72, d * 0.68, 0.3);
  return { group: g, top: 0.2 + n * 0.36 };
}
export function makeStamp(parent, { color = '#c8553d', handle = '#7a3b22', size = 1 } = {}) {
  const g = group(parent);
  g.add(at(slab(6 * size, 1.1 * size, 4.6 * size, color, 0.35), 0, 0.55 * size, 0));
  g.add(at(cyl(1.0 * size, 1.5 * size, 2.3 * size, handle), 0, 2.15 * size, 0)); g.add(at(ball(1.55 * size, handle), 0, 4.2 * size, 0));
  return { group: g };
}
export { rrect };

// ---------- turn ANY round object into a character: give it a profile (from the bottom up), and it gets a face and optional arms ----------
// profile: [[radius, height], ...] climbing. faceY: face height. faceR: approx. radius at that height. Examples in LEEME.md.
export function makeThing(parent, { profile, color = '#efe2c8', faceY = 5, faceR = 5, eye = 1.2, gap = 0.33, cheeks = '#f6a39a', arms = false, armY = null, armLen = 2.8, shadow = null, scale = 1 } = {}) {
  const root = group(parent), pivot = group(root);
  pivot.add(lathe(profile, color));
  const face = addFace(pivot, { y: faceY, r: faceR * 1.15, z: faceR * 0.98, flat: true, eye, gap, color, cheeks, mouthY: -0.26 });
  let armL = null, armR = null;
  if (arms) {
    const mk = (s) => { const g = group(pivot, s * (faceR - 0.15), armY ?? faceY, 0.5); g.add(at(pill(0.62, armLen, color), 0, -armLen / 2 - 0.15, 0), at(ball(0.84, color), 0, -armLen - 0.45, 0)); return g; };
    armL = mk(-1); armR = mk(1);
  }
  contact(root, shadow ?? faceR * 1.3, (shadow ?? faceR * 1.3) * 0.85, 0.34);
  root.scale.setScalar(scale);
  return {
    group: root, pivot, face, armL, armR,
    set({ x = 0, y = 0, z = 0, ry = 0, lean = 0, sq = 1, arms: A = [0.3, 0.3], look, lid, mouth, s = 1 } = {}) {
      root.position.set(x, y, z); root.rotation.y = ry; root.scale.setScalar(scale * s); root.visible = s > 0.001;
      pivot.rotation.z = lean; pivot.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      if (armL) { armL.rotation.z = -A[0]; armR.rotation.z = A[1]; }
      face.set({ look, lid, mouth });
    },
  };
}
