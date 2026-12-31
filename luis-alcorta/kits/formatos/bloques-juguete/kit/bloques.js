/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ bloques.js · format "bloques-juguete" · TOY BLOCKS STOP-MOTION kit (stage3d) ═══════════════════
// Macro stop-motion on a wooden table: glossy plastic toy blocks (bricks, planks, cubes, arches, wedges, cylinders, roofs, all
// generic, smooth tops, no studs) arrive one by one and snap into place; the image steps at 12 frames a second with the tiny
// jitter of hand-moved pieces; a shallow depth of field melts the warm room behind into bokeh. The format's character is PINO,
// a wooden peg doll with a painted face. Everything is a pure function of t. Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ──
//   import * as K from './kit/bloques.js';
//   let S;
//   export default {
//     init(ctx, spec) { K.world(ctx); S = K.group(ctx); S.p = K.place(S, K.house({ x: 0, z: 0 })); },
//     update(ctx, t, spec) {
//       if (!K.show(S, t, spec)) return;                  // only the beat that owns the frame draws
//       K.frame(ctx, t, { focus: [0, 1.5, 0] });          // table, room, light, bokeh, stepped time, captions
//       K.build(S.p, t, spec.cue('house', .1), 0.25);    // pieces arrive one after another, 0.25 s apart
//     },
//     camera(ctx, t, spec) { return K.shot(t, [0, 1.5, 0], { dist: 16, az: 30 + 10 * spec.k(t), el: 18 }); },
//   };
//   reel.json: "captions": {"off": true, "keys": [...]}   (the kit draws its own captions; keys get the big toy letters)
//
// ── UNITS ── 1 unit = one block width (~3 cm). A brick is 2 x 1 x 1 (w x h x d). +Y up, the table top is y = 0. Macro framing:
//   camera distance ≈ 4 x the width you want to fill at fov 30 (a 6-unit house needs ~25, a 10-unit bridge ~40).
//
// ── PIECES ── a piece = { shape, color, pos: [x, y, z] (centre of its base), rot: radians about Y, size: [w, h, d] (box shapes) }.
//   shapes: 'brick' (2x1x1) 'cube' 'plank' (4 x 0.4 x 1) 'block' (any size) 'cyl' (r 0.5, h 1) 'roof' (prism 2x1x1) 'arch' (2x1x1 with
//   a half-round opening) 'wedge' (one stone of an arch: {r1, r2, a0, a1, depth}) 'ball'.  Colours: K.C.red .blue .yellow .green
//   .orange .white .purple .wood .  K.place(group, list) → handles (meshes added, hidden until built).
//   Ready-made lists: K.house({x, z, color}) K.tower({x, z, h}) K.wall({x, z, n, h}) K.stairs({x, z, n}) K.tree({x, z})
//   K.car({x, z, color}) K.arch({x, z, r, n, depth}) (stones of a semicircular arch) K.digits('2000', {x, y, z, s}) 3x5 bricks.
//
// ── MOTION (stepped at 12 fps automatically) ──
//   K.build(handles, t, t0, gap = 0.25, {from: 'top'|'side', order}) each piece drops in over 4 frames (high, low, squash, rest)
//   K.unbuild(handles, t, t0, gap) pieces leave upward · K.st(t) the stepped time (use it for your own animation)
//   K.jit(id, t, amp) the hand-moved wobble for one object · K.hide(handles)
//   Any handle: h.mesh (THREE.Mesh), h.base {pos, rot}; after K.build you may add offsets: h.mesh.position.y += ...
//
// ── PINO ── K.pino(ctx, {shirt}) → { group, set({pos, yaw, hop: 0..1, lean, look: [x,y,z]}) } a wooden peg doll (call set every frame).
// ── FRAME ── K.frame(ctx, t, o) o: { focus: [x,y,z] (sharp point, shadows centre), blur: 1 (bokeh strength), warm: 1, captions: true,
//   exposure }.  The room behind (window light, lamp bokeh) is drawn by the kit.
// ── CAMERA ── K.shot(t, target, {dist, az, el, fov: 30}) stepped, slightly jittered like a hand-moved camera · K.keys(keys, t) eased keys
// ── HUD ── K.flag(ctx, id, pos, text, {alpha, color}) a paper flag on a toothpick pinned to a point · K.note(ctx, id, text, {y, alpha, color})
//   a taped paper note · K.arrow(id, from, to, t, {color, n}) little cubes marching along a path (the invisible force made visible).
// ── CAPTIONS ── automatic: chunky toy letters, each word in a different primary colour with a white rim, hopping in at 12 fps;
//   the key word bigger with a block under it. y ≈ 290.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import * as B from './base.js';
export { capStyle } from './base.js';

const cl = B.cl, lp = B.lp, sm = B.sm, hs = B.hs;
export const own = B.own;
export const FPS = 12;
export const st = (t) => Math.floor(t * FPS + 1e-6) / FPS;
export const win = (t, a, b, fi = 0.2, fo = 0.2) => (t < a || t > b ? 0 : sm(Math.min(fi > 0 ? (t - a) / fi : 1, fo > 0 ? (b - t) / fo : 1)));
export const C = { red: '#e8352e', blue: '#1f6fe0', yellow: '#ffc61a', green: '#25a85a', orange: '#ff7a1a', white: '#dcd6ca', purple: '#8a4fd8', pink: '#ff7fb0', wood: '#d9a066', black: '#26262b' };

// ═════════════════════════════ geometry ═════════════════════════════
const GEO = new Map();
const geo = (k, make) => GEO.get(k) || GEO.set(k, make()).get(k);
function boxG(w, h, d) { return geo(`b${w}:${h}:${d}`, () => { const g = new RoundedBoxGeometry(w * 0.985, h * 0.985, d * 0.985, 3, Math.min(w, h, d) * 0.09); g.translate(0, h / 2, 0); return g; }); }
function extr(key, shape, depth) { return geo(key, () => { const g = new THREE.ExtrudeGeometry(shape, { depth: depth * 0.97, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.05, bevelThickness: 0.05, curveSegments: 18 }); g.translate(0, 0, -depth * 0.485); return g; }); }
function shapeGeo(p) {
  const s = p.size;
  switch (p.shape) {
    case 'brick': return boxG(2, 1, 1);
    case 'cube': return boxG(1, 1, 1);
    case 'plank': return boxG(...(s || [4, 0.4, 1]));
    case 'block': return boxG(...(s || [1, 1, 1]));
    case 'cyl': return geo('cyl', () => new THREE.CylinderGeometry(0.48, 0.48, 1, 28).translate(0, 0.5, 0));
    case 'ball': return geo('ball', () => new THREE.SphereGeometry(0.5, 24, 16).translate(0, 0.5, 0));
    case 'roof': return extr('roof', new THREE.Shape([new THREE.Vector2(-1, 0), new THREE.Vector2(1, 0), new THREE.Vector2(0, 1)]), 1);
    case 'arch': { const sh = new THREE.Shape(); sh.moveTo(-1, 0); sh.lineTo(-0.55, 0); sh.absarc(0, 0, 0.55, Math.PI, 0, true); sh.lineTo(1, 0); sh.lineTo(1, 1); sh.lineTo(-1, 1); sh.lineTo(-1, 0); return extr('arch', sh, 1); }
    case 'wedge': { const { r1, r2, a0, a1, depth = 1 } = p; const k = `w${r1}:${r2}:${a0.toFixed(3)}:${a1.toFixed(3)}:${depth}`; return geo(k, () => { const sh = new THREE.Shape(); const g = 0.012; sh.moveTo(Math.cos(a0 + g) * r1, Math.sin(a0 + g) * r1); sh.lineTo(Math.cos(a0 + g) * r2, Math.sin(a0 + g) * r2); sh.absarc(0, 0, r2, a0 + g, a1 - g, false); sh.lineTo(Math.cos(a1 - g) * r1, Math.sin(a1 - g) * r1); sh.absarc(0, 0, r1, a1 - g, a0 + g, true); const e = new THREE.ExtrudeGeometry(sh, { depth: depth * 0.97, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 6 }); e.translate(0, 0, -depth * 0.485); return e; }); }
    default: return boxG(1, 1, 1);
  }
}
const MATS = new Map();
function plastic(color) {
  return MATS.get(color) || MATS.set(color, color === C.wood || color === 'wood'
    ? new THREE.MeshStandardMaterial({ color: C.wood, roughness: 0.62, map: woodTex() })
    : new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.18, sheen: 0 })).get(color);
}
let WT = null;
function woodTex() {
  if (WT) return WT;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d'), r = B.rng(9);
  g.fillStyle = '#c98f55'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) { const y = r() * 512; g.strokeStyle = `rgba(${90 + r() * 40},${50 + r() * 25},${20 + r() * 15},${0.08 + r() * 0.14})`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * (4 + r() * 6)); g.stroke(); }
  WT = new THREE.CanvasTexture(cv); WT.colorSpace = THREE.SRGBColorSpace; WT.wrapS = WT.wrapT = THREE.RepeatWrapping; return WT;
}

// ═════════════════════════════ ready-made piece lists ═════════════════════════════
export function house({ x = 0, z = 0, color = C.red, roof = C.blue, door = C.yellow } = {}) {
  const L = [];
  for (let y = 0; y < 3; y++) for (let i = 0; i < 2; i++) L.push({ shape: 'brick', color: (y + i) % 2 ? C.white : color, pos: [x - 1 + i * 2, y, z] });
  L.push({ shape: 'arch', color: door, pos: [x, 0, z + 1] }, { shape: 'plank', color: C.white, pos: [x, 3, z], size: [4.6, 0.4, 1.6] }, { shape: 'roof', color: roof, pos: [x - 1, 3.4, z] }, { shape: 'roof', color: roof, pos: [x + 1, 3.4, z] }, { shape: 'cyl', color: C.yellow, pos: [x + 1.4, 4.4, z], size: null });
  return L;
}
export function tower({ x = 0, z = 0, h = 6, colors = [C.blue, C.yellow, C.red, C.green] } = {}) { const L = []; for (let y = 0; y < h; y++) L.push({ shape: y % 3 === 2 ? 'cube' : 'brick', color: colors[y % colors.length], pos: [x, y, z], rot: (y % 2) * Math.PI / 2 }); L.push({ shape: 'roof', color: C.red, pos: [x, h, z] }); return L; }
export function wall({ x = 0, z = 0, n = 3, h = 2, colors = [C.red, C.white] } = {}) { const L = []; for (let y = 0; y < h; y++) for (let i = 0; i < n; i++) L.push({ shape: 'brick', color: colors[(i + y) % colors.length], pos: [x + (i - (n - 1) / 2) * 2 + (y % 2 ? 1 : 0) - (y % 2 ? 0.5 : 0), y, z] }); return L; }
export function stairs({ x = 0, z = 0, n = 4, color = C.green } = {}) { const L = []; for (let i = 0; i < n; i++) for (let y = 0; y <= i; y++) L.push({ shape: 'cube', color: y === i ? color : C.white, pos: [x + i, y, z] }); return L; }
export function tree({ x = 0, z = 0 } = {}) { return [{ shape: 'cyl', color: C.wood, pos: [x, 0, z] }, { shape: 'cyl', color: C.wood, pos: [x, 1, z] }, { shape: 'ball', color: C.green, pos: [x, 2, z], scale: 1.8 }, { shape: 'ball', color: C.green, pos: [x, 3.2, z], scale: 1.2 }]; }
export function car({ x = 0, z = 0, color = C.yellow, y = 0, rot = 0 } = {}) { return [{ shape: 'block', color, pos: [x, y + 0.35, z], size: [2.2, 0.6, 1.1], rot }, { shape: 'block', color: C.white, pos: [x - 0.2 * Math.cos(rot), y + 0.95, z + 0.2 * Math.sin(rot)], size: [1.1, 0.5, 1], rot }, ...[[-0.65, 0.55], [0.65, 0.55], [-0.65, -0.55], [0.65, -0.55]].map(([a, b]) => ({ shape: 'cyl', color: C.black, pos: [x + a * Math.cos(rot) + b * Math.sin(rot), y + 0.35, z - a * Math.sin(rot) + b * Math.cos(rot)], scale: 0.7, tilt: true, rot }))]; }
export function arch({ x = 0, z = 0, r = 3, n = 9, depth = 1.2, colors = [C.red, C.yellow, C.blue] } = {}) {
  const L = []; for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI, a1 = ((i + 1) / n) * Math.PI; L.push({ shape: 'wedge', r1: r - 0.5, r2: r + 0.6, a0, a1, depth, color: i === (n - 1) / 2 ? C.yellow : colors[i % colors.length], pos: [x, 0, z], key: i === (n - 1) / 2 }); }
  return L;
}
const DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '%': '101001010100101', '+': '000010111010000', '-': '000000111000000', '.': '000000000000010' };
export function digits(str, { x = 0, y = 0, z = 0, s = 1, colors = [C.red, C.blue, C.yellow, C.green] } = {}) {
  const L = [], ch = [...String(str)], w = ch.length * 4 - 1;
  ch.forEach((c, ci) => { const g = DIG[c]; if (!g) return; for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (g[r * 3 + q] === '1') L.push({ shape: 'cube', color: colors[ci % colors.length], pos: [x + (ci * 4 + q - (w - 1) / 2) * s, y + (4 - r) * s, z], scale: s }); });
  return L;
}

// ═════════════════════════════ place / build ═════════════════════════════
export function place(group, list) {
  return list.map((p, i) => {
    const m = new THREE.Mesh(shapeGeo(p), plastic(p.color)); m.castShadow = true; m.receiveShadow = true; m.visible = false;
    group.add(m);
    return { mesh: m, p, i, base: { pos: p.pos.slice(), rot: p.rot || 0 } };
  });
}
function pose(h, dy = 0, sq = 1, dx = 0, t = 0) {
  const m = h.mesh, p = h.p, s = p.scale || 1, j = jitV(h.i * 7.7 + (p.pos[0] + p.pos[2]) * 3.1, t);
  m.position.set(p.pos[0] + dx + j[0] * 0.025, p.pos[1] + dy, p.pos[2] + j[2] * 0.025);
  m.rotation.set(p.tilt ? Math.PI / 2 : 0, h.base.rot + j[1] * 0.02, 0);
  m.scale.set(s * (1 + (1 - sq) * 0.5), s * sq, s * (1 + (1 - sq) * 0.5));
}
const jitV = (seed, t) => { const k = Math.floor(st(t) * FPS); return [hs(seed + k * 1.37) - 0.5, hs(seed * 2 + k * 2.11) - 0.5, hs(seed * 3 + k * 0.73) - 0.5]; };
export function jit(seed, t, amp = 1) { return jitV(seed, t).map((v) => v * amp); }
// the 4-frame arrival: frame 0 high, 1 lower, 2 lands squashed, 3 rest (stepped at 12 fps)
const DROP = [[3.2, 1, 0.94], [1.3, 1, 0.98], [0, 0.86, 1], [0, 1.04, 1], [0, 1, 1]];
export function build(handles, t, t0, gap = 0.25, o = {}) {
  const ts = st(t);
  handles.forEach((h, n) => {
    const i = o.order ? o.order[n] : n, a = t0 + i * gap, f = Math.floor((ts - st(a)) * FPS + 1e-6);
    if (ts < st(a)) { h.mesh.visible = false; return; }
    h.mesh.visible = true; const d = DROP[Math.min(f, DROP.length - 1)];
    if (o.from === 'side') pose(h, 0, d[1], (d[0] > 0 ? 1 : 0) * d[0] * 1.2, t); else pose(h, d[0], d[1], 0, t);
  });
}
export function unbuild(handles, t, t0, gap = 0.12) { const ts = st(t); handles.forEach((h, i) => { const a = st(t0 + i * gap); if (ts < a) return; const f = Math.floor((ts - a) * FPS); if (f > 3) { h.mesh.visible = false; return; } pose(h, f * 1.4, 1, 0, t); }); }
export function hide(handles) { handles.forEach((h) => { h.mesh.visible = false; }); }

// ═════════════════════════════ PINO ═════════════════════════════
let FACE = null;
function faceTex() {
  if (FACE) return FACE;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
  g.fillStyle = '#f1cfa6'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#26262b'; g.beginPath(); g.arc(112, 56, 7, 0, 7); g.arc(144, 56, 7, 0, 7); g.fill();
  g.strokeStyle = '#26262b'; g.lineWidth = 5; g.beginPath(); g.arc(128, 70, 14, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = 'rgba(240,110,110,0.55)'; g.beginPath(); g.arc(98, 76, 8, 0, 7); g.arc(158, 76, 8, 0, 7); g.fill();
  FACE = new THREE.CanvasTexture(cv); FACE.colorSpace = THREE.SRGBColorSpace; return FACE;
}
export function pino(ctx, { shirt = C.blue, group = null } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.5, 32).translate(0, 0.75, 0), new THREE.MeshPhysicalMaterial({ color: shirt, roughness: 0.4, clearcoat: 0.6 }));
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.2, 24).translate(0, 1.6, 0), new THREE.MeshStandardMaterial({ color: '#e7b98a', roughness: 0.6 }));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24), new THREE.MeshStandardMaterial({ color: '#ffffff', map: faceTex(), roughness: 0.55 })); head.position.y = 2.15; head.rotation.y = -Math.PI / 2;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.57, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.7 })); hair.position.y = 2.17;
  [body, neck, head, hair].forEach((m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
  (group || ctx.scene).add(g);
  return { group: g, set({ pos = [0, 0, 0], yaw = 0, hop = 0, lean = 0, look = null, t = 0 } = {}) {
    const ts = st(t), j = jitV(77, t), hy = Math.sin(Math.PI * cl(hop)) * 1.2;
    g.position.set(pos[0] + j[0] * 0.02, pos[1] + hy, pos[2]); g.rotation.set(0, yaw, lean + j[1] * 0.02);
    head.rotation.y = -Math.PI / 2 + (look ? cl(Math.atan2(look[0] - pos[0], look[2] - pos[2]) - yaw, -0.8, 0.8) : 0);
    body.scale.set(1, hop > 0 && hop < 0.15 ? 0.9 : 1, 1); return g; } };
}

// ═════════════════════════════ world / frame ═════════════════════════════
let W = null;
export function group(ctx) { const g = new THREE.Group(); g.visible = false; ctx.scene.add(g); return g; }
export function show(g, t, spec) { const on = B.own(t, spec); g.visible = on; return on; }
const THEME = {
  font: 'Nunito, Figtree, Fallback, sans-serif',
  bg: { top: '#3a2a22', mid: '#6a4a33', bottom: '#2a1d16' },
  light: { hemi: ['#ffe9d2', '#5a3a26', 0.55], key: ['#fff1de', 2.6], rim: ['#ffd6a8', 0.9], env: 0.45, dir: [-0.65, 1, 0.55], rimDir: [0.7, 0.5, -0.8], bias: -0.0003, normalBias: 0.02 },
  grade: 'radial-gradient(120% 80% at 50% 48%, rgba(0,0,0,0) 50%, rgba(30,15,5,0.45) 100%)', grain: 0.06, bloom: 0.08,
  cap: {
    y: 280, size: 96, maxChars: 18, maxWords: 4,
    group(el) { el.style.columnGap = '20px'; el.style.rowGap = '6px'; },
    word(e, w, s) {
      const cols = [C.red, C.blue, C.yellow, C.green, C.orange, C.purple], c = cols[(s.i + s.g.words[0].s * 10 | 0) % cols.length], key = s.key && s.age > -0.05;
      const f = Math.floor((st(s.t) - st(w.s - 0.08)) * FPS), hop = f < 0 ? -1 : f === 0 ? 26 : f === 1 ? 10 : f === 2 ? -6 : 0;
      e.style.opacity = f < 0 ? 0 : 1; e.style.fontWeight = 900; e.style.letterSpacing = '0px';
      e.style.fontSize = key ? '1.25em' : '1em'; e.style.color = c;
      e.style.transform = `translateY(${hop}px) rotate(${((hs(s.i * 3.3 + w.s) - 0.5) * 6).toFixed(1)}deg)`;
      e.style.textShadow = [[5,0],[-5,0],[0,5],[0,-5],[4,4],[-4,4],[4,-4],[-4,-4]].map(([a, b]) => `${a}px ${b}px 0 #fffaf0`).join(',') + ', 0 10px 0 rgba(0,0,0,0.3), 0 14px 22px rgba(0,0,0,0.35)';
      e.style.borderBottom = key ? `12px solid ${c}` : 'none'; e.style.paddingBottom = key ? '4px' : '0';
      e.style.filter = s.said && !s.cur && !key ? 'saturate(0.8) brightness(0.92)' : 'none';
    },
  },
};
export function world(ctx) {
  if (W) return W;
  W = { ctx };
  W.bokeh = new BokehPass(ctx.scene, ctx.camera, { focus: 20, aperture: 0.004, maxblur: 0.012 });
  THEME.passes = [W.bokeh];
  B.setup(ctx, THEME);
  // the table: a long wooden plank top with a soft edge, and the room behind
  const tt = woodTex().clone(); tt.needsUpdate = true; tt.repeat.set(7, 5);
  const table = new THREE.Mesh(new THREE.BoxGeometry(160, 2, 90).translate(0, -1, -10), new THREE.MeshStandardMaterial({ color: '#f0d2ae', map: tt, roughness: 0.5 }));
  table.receiveShadow = true; ctx.scene.add(table); W.table = table;
  const wallM = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), new THREE.MeshStandardMaterial({ color: '#8a6448', roughness: 1 })); wallM.position.set(0, 40, -90); ctx.scene.add(wallM);
  const win0 = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), new THREE.MeshBasicMaterial({ color: '#fff3dc', toneMapped: false })); win0.position.set(-50, 45, -89); ctx.scene.add(win0);
  W.lamps = [];
  const lr = B.rng(4);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.9 + lr() * 1.4, 12, 8), new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#ffb067', '#fff0c8', '#ff9a5a'][i % 4], toneMapped: false })); m.position.set(-90 + lr() * 180, 8 + lr() * 40, -70 - lr() * 15); ctx.scene.add(m); W.lamps.push(m); }
  // a few out-of-focus toys on the table edges for depth
  W.props = new THREE.Group(); ctx.scene.add(W.props);
  [[-16, -14, C.blue, 'cube'], [18, -18, C.red, 'brick'], [-22, 6, C.yellow, 'cyl'], [24, 4, C.green, 'roof'], [10, -30, C.orange, 'ball'], [-12, -34, C.purple, 'brick']].forEach(([x, z, c, sh], i) => { const m = new THREE.Mesh(shapeGeo({ shape: sh }), plastic(c)); m.position.set(x, 0, z); m.rotation.y = i * 0.8; m.scale.setScalar(1.3); m.castShadow = true; W.props.add(m); });
  W.arrows = {}; W.flags = {};
  return W;
}
export function frame(ctx, t, o = {}) {
  const ts = st(t), flick = 1 + (hs(Math.floor(ts * FPS) * 1.913) - 0.5) * 0.035;
  B.frame(ctx, t, { ...o, exposure: (o.exposure ?? 1.0) * flick, focus: o.focus || [0, 1, 0], shadowR: o.shadowR ?? 14 });
  const f = o.focus || [0, 1, 0];
  ctx.after.push(() => { const d = ctx.camera.position.distanceTo(new THREE.Vector3(...f)); const u = W.bokeh.uniforms; u.focus.value = d; u.aperture.value = 0.0032 * (o.blur ?? 1); u.maxblur.value = 0.026 * (o.blur ?? 1); u.nearClip.value = ctx.camera.near; u.farClip.value = ctx.camera.far; });
  for (const id in W.arrows) W.arrows[id].visible = false;
}

// ═════════════════════════════ camera ═════════════════════════════
export function shot(t, target, { dist = 32, az = 30, el = 18, fov = 30 } = {}) {
  const ts = st(t), j = jitV(5.5, t), a = (az + j[0] * 0.25) * Math.PI / 180, e = (el + j[1] * 0.2) * Math.PI / 180;
  return { pos: [target[0] + dist * Math.cos(e) * Math.sin(a), target[1] + dist * Math.sin(e), target[2] + dist * Math.cos(e) * Math.cos(a)], target: target.slice(), fov, near: 0.5, far: 600 };
}
export function keys(ks, t) {   // [[t, {target, dist, az, el, fov}]] eased between keys, stepped
  const ts = st(t); let a = ks[0], b = ks[ks.length - 1], k = 0;
  if (ts <= ks[0][0]) { b = a; } else for (let i = 0; i < ks.length - 1; i++) if (ts <= ks[i + 1][0]) { a = ks[i]; b = ks[i + 1]; k = sm((ts - a[0]) / (b[0] - a[0])); break; }
  const A = a[1], Bk = b[1], m = (x, y) => x + (y - x) * k;
  return shot(t, A.target.map((v, i) => m(v, Bk.target[i])), { dist: m(A.dist, Bk.dist), az: m(A.az, Bk.az), el: m(A.el, Bk.el), fov: m(A.fov ?? 30, Bk.fov ?? 30) });
}

// ═════════════════════════════ HUD / helpers ═════════════════════════════
export function arrow(id, from, to, t, { color = C.yellow, n = 6, lift = 0, speed = 1, curve = null } = {}) {
  let g = W.arrows[id];
  if (!g) { g = W.arrows[id] = new THREE.Group(); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(boxG(0.45, 0.45, 0.45), new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: 0.8, roughness: 0.4 })); g.add(m); } W.ctx.scene.add(g); }
  g.visible = true; const ts = st(t);
  g.children.forEach((m, i) => { const k = ((ts * 0.6 * speed + i / n) % 1); const p = curve ? curve(k) : [lp(from[0], to[0], k), lp(from[1], to[1], k) + Math.sin(k * Math.PI) * lift, lp(from[2], to[2], k)]; m.position.set(...p); m.scale.setScalar(0.6 + 0.4 * Math.sin(k * Math.PI)); });
}
export function flag(ctx, id, pos, text, o = {}) {
  const e = B.el('flag:' + id, () => B.div('position:absolute;transform:translate(-4px,-100%);display:flex;align-items:flex-start', '<div style="width:6px;height:150px;background:#c8955c;border-radius:3px"></div><div style="padding:10px 24px 12px;font-weight:900;font-size:44px;white-space:nowrap;color:#26262b;background:#fffaf0;box-shadow:0 8px 16px rgba(0,0,0,.3);clip-path:polygon(0 0,100% 0,92% 50%,100% 100%,0 100%)"></div>'));
  e.lastChild.textContent = text; e.lastChild.style.background = o.color || '#fffaf0'; e.style.opacity = o.alpha ?? 1;
  B.project(ctx, pos, (x, y, vis) => { e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; if (!vis) e.style.opacity = 0; });
}
export function note(ctx, id, text, o = {}) {
  const e = B.el('note:' + id, () => B.div('position:absolute;left:540px;transform:translate(-50%,-50%) rotate(-2deg);padding:20px 40px 24px;background:#fffaf0;color:#26262b;font-weight:900;white-space:nowrap;box-shadow:0 12px 26px rgba(0,0,0,.35)', '<i style="position:absolute;left:50%;top:-16px;width:120px;height:34px;margin-left:-60px;background:rgba(255,230,150,.75);transform:rotate(3deg)"></i><span></span>'));
  e.style.top = (o.y ?? 1240) + 'px'; e.style.fontSize = (o.size ?? 56) + 'px'; e.style.opacity = o.alpha ?? 1; e.lastChild.textContent = text; e.lastChild.style.color = o.color || '#26262b';
}
