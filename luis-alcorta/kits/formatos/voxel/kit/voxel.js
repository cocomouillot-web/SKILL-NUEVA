/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ voxel.js · format "voxel" · VOXEL WORLD kit (stage3d) ═══════════════════
// A world made of little 3D cubes: floating chunks of land with grass, dirt and stone layers, cube trees, houses, towers,
// water that bobs, cube clouds, a cube sun, chunky cube numbers and letters, and the format's own character, BLOCO: a
// stocky cube mascot with a dark visor and two glowing square eyes. Things ASSEMBLE from falling cubes on their word and
// CRUMBLE into cubes when they leave. Everything is a pure function of t. Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ──
//   import * as V from './kit/voxel.js';
//   const isle = V.island({ w: 14, d: 14, seed: 3 });           // build models ONCE (module level or init)
//   export default {
//     init(ctx, spec) { V.world(ctx); ctx.sfx(spec.cue('house', .4), 'pop', .6); },
//     update(ctx, t, spec) {
//       if (!V.own(t, spec)) return;                             // only the beat that owns the frame draws
//       V.frame(ctx, t, { sky: 'day' });                         // sky, clouds, sun, lights, captions; starts a new cube batch
//       V.draw(isle, { pos: [0, 0, 0], build: V.buildK(t, spec.t0, 0.8) });
//       V.bloco(ctx, t, { pos: [2, 1, 3], yaw: 0.4, wave: V.win(t, spec.cue('hello', .3), spec.t1) });
//     },
//     camera(ctx, t, spec) { return V.iso([0, 1, 0], { dist: 46, az: 35 + 8 * spec.k(t), el: 32 }); },
//   };
//   reel.json: "captions": {"off": true, "keys": [...]}   (the kit draws its own captions; keys = words that get the yellow block)
//
// ── UNITS ── 1 unit = 1 cube. +Y up. A chunk of land is 10-20 cubes wide; BLOCO is 4 cubes tall. Camera distance ≈ 3.4 x the
//   width you want to fill at fov 30 (portrait frame: width is the limit; a 16-cube island seen at 3/4 needs ~70).
//
// ── MODELS (build once; every model is a list of cubes {x,y,z,color}, origin at its base centre) ──
//   V.island({w, d, h: 1, depth: 5, seed, top: 'grass'|'sand'|'snow', flat: false, rough: 1})  floating land chunk, grass on top,
//     dirt then stone below, tapering to a jagged point. Its top surface is y = 0 (V.top(isle, x, z) → height at a column).
//   V.tree({kind: 'round'|'pine'|'blossom'|'palm', h: 5, seed})   V.house({w: 5, d: 4, h: 3, wall, roof, door})
//   V.tower({w: 3, d: 3, h: 9, color, glass, seed})  (windows lit with V.draw o.lit)   V.cloud({w: 7, seed})   V.sun()
//   V.road({len: 10, w: 3, axis: 'x'|'z'})   V.water({w, d})  (draw with o.wave for bobbing)   V.car({color})   V.rock({seed})
//   V.text('100 MIL', {color, depth: 1, size: 1})  5x7 cube letters (A-Z, 0-9, . , % + - ? ! : / and space), centred, standing up
//   V.rows([layer0, layer1, ...], {legend})  your own model from ASCII: each layer is an array of strings, bottom layer first;
//     each char is a legend key → colour ('.' or ' ' = empty). Example: V.rows([['ggg','gwg','ggg']], {legend: {g: '#5fbf3f', w: V.C.water}})
//   V.merge([[model, dx, dy, dz], ...])   combine models into one.   V.model([[x, y, z, '#hex', glow], ...])  raw cube list → model.
//
// ── DRAW (immediate mode, inside update after V.frame) ──
//   V.draw(model, o)  o: { pos: [x,y,z], yaw: 0 (radians, snapped look is fine), scale: 1, build: 0..1 (cubes fall in, bottom first),
//     crumble: 0..1 (cubes burst out and fall away), drop: 7 (height cubes fall from), lit: 0..1 (window/glow cubes brighten),
//     wave: t (water bob phase), tint: hex (mix every cube toward it), tintK, hide: fn(x,y,z) → true to skip a cube }
//   V.buildK(t, t0, dur)  0..1 build progress (eased) · V.crumbleK(t, t0, dur) · V.win(t, a, b, fi, fo)
//   V.bits(t, t0, pos, {n: 18, color, spread: 3, size: 0.4})  a burst of small cubes at an impact (pop + fall)
//   V.cursor(id, pos, {size: 1, color: '#ffffff', alpha, pulse})  a white outline cube (the "place here" marker)
//   V.bloco(ctx, t, o)  the mascot: { pos, yaw, walk: 0|speed (steps/s, legs swing), wave: 0..1 (right arm up), jump: 0..1 (hop arc),
//     place: 0..1 (both arms forward, carrying), look: [x,y,z] (head turns to it), shirt: '#2f6bff', blink: true, scale: 1, carry: model|null }
//     V.blocoHand(o) → world point in front of its hands (to place a cube).
//
// ── FRAME ──  V.frame(ctx, t, o)  o: { sky: 'day'|'sunset'|'night'|'space', clouds: true, sun: true, focus: [x,y,z], shadowR: 40,
//   captions: true, capY: 270, exposure, bloom }.  Clouds and the sun live far behind, they follow the camera's yaw.
//
// ── CAMERA (stage3d poses) ──  V.iso(target, {dist, az, el, fov: 30})  three-quarter view · V.hop(keys, t)  eased pose keys with a
//   small bounce on arrival · V.drift(pose, t, amp)  always keep moving.  Hard cuts ('cut' in plan.js) + a fresh build read best.
//
// ── HUD ──  V.tag(ctx, id, pos, text, {color, alpha, dy})  block chip pinned above a 3D point · V.chip(ctx, id, text, {x, y, color, alpha})
//   V.counter(ctx, id, value, {label, y, alpha})  big chunky counter on a dark block (DOM; for numbers that roll)
//
// ── CAPTIONS ── automatic: each word sits on its own dark block tile that drops in when said; the key word of a group gets the
//   yellow block. y ≈ 270 (top). V.capStyle = { y, size, keys } overrides (set in a scene's init).
// ── PALETTE ── V.C (grass, dirt, stone, sand, snow, water, wood, leaf, blossom, roof, wall, glass, gold, red, blue, ink...)
// ═══════════════════════════════════════════════════════════════════════════════════════════════

import * as THREE from 'three';
import * as B from './base.js';
export { capStyle, fmt } from './base.js';

export const C = {
  grass: '#8fd46a', grassD: '#76c257', dirt: '#e3a66f', dirtD: '#cf8a57', stone: '#b693ad', stoneD: '#9c7b95', sand: '#ead58f',
  snow: '#f3f6fb', water: '#3aa3ff', waterD: '#2a86e0', wood: '#8a5a33', woodL: '#b07a45', leaf: '#3e9e3b', leafL: '#58bf45',
  blossom: '#ff9ccb', blossomL: '#ffc4df', roof: '#e0503d', roofD: '#b93d2e', wall: '#f2e6cf', wallD: '#dccaa8', door: '#7a4a2a',
  glass: '#a8dcff', lit: '#ffe07a', gold: '#ffd23f', red: '#ff4f4f', blue: '#2f6bff', green: '#33d17a', ink: '#1d2230',
  white: '#f7f7f2', road: '#3b3f48', line: '#f2f2f2', cloud: '#ffffff', visor: '#1b2030', eye: '#7ff6ff', skin: '#f2c79a',
};
export const SKY = {
  day: { top: '#5fb4ff', mid: '#9fd6ff', bottom: '#d9f1ff', hemi: ['#d8eeff', '#8a7a5a', 1.15], key: ['#fff3dc', 2.05], rim: ['#cfe6ff', 0.5], exp: 1.0, bloom: 0.25, sun: '#fff2b0' },
  sunset: { top: '#4a3f8f', mid: '#e8708a', bottom: '#ffc27a', hemi: ['#ffd2b8', '#4a3550', 1.0], key: ['#ffb070', 2.6], rim: ['#9a8cff', 0.8], exp: 1.0, bloom: 0.35, sun: '#ffd27a' },
  night: { top: '#0b1030', mid: '#18225a', bottom: '#2c3a7a', hemi: ['#6f86d6', '#141830', 0.55], key: ['#b9c8ff', 1.1], rim: ['#7aa0ff', 0.6], exp: 1.05, bloom: 0.7, sun: '#eef2ff' },
  space: { top: '#05060f', mid: '#0b0e24', bottom: '#151a3c', hemi: ['#8090c0', '#101020', 0.6], key: ['#ffffff', 2.2], rim: ['#6a8cff', 0.9], exp: 1.0, bloom: 0.6, sun: '#ffffff' },
};

const cl = B.cl, lp = B.lp, sm = B.sm, hs = B.hs;
export const win = (t, a, b, fi = 0.25, fo = 0.25) => (t < a || t > b ? 0 : sm(Math.min(fi > 0 ? (t - a) / fi : 1, fo > 0 ? (b - t) / fo : 1)));
export const buildK = (t, t0, dur = 0.8) => cl((t - t0) / dur);
export const crumbleK = (t, t0, dur = 0.6) => cl((t - t0) / dur);
export const own = B.own;

// ═════════════════════════════ models ═════════════════════════════
const _col = new THREE.Color();
function mk(list) {   // list of [x,y,z,hex] → model with build order (bottom first, then a stable shuffle)
  const n = list.length, x = new Int16Array(n), y = new Int16Array(n), z = new Int16Array(n), col = new Float32Array(n * 3), glow = new Uint8Array(n);
  let ymin = 1e9, ymax = -1e9;
  list.forEach((v, i) => { x[i] = v[0]; y[i] = v[1]; z[i] = v[2]; ymin = Math.min(ymin, v[1]); ymax = Math.max(ymax, v[1]);
    _col.set(v[3]); const j = 1 + (hs(v[0] * 13.1 + v[1] * 7.7 + v[2] * 3.3) - 0.5) * 0.09; col[i * 3] = _col.r * j; col[i * 3 + 1] = _col.g * j; col[i * 3 + 2] = _col.b * j; glow[i] = v[4] ? 1 : 0; });
  const span = Math.max(1, ymax - ymin);
  const ord = new Float32Array(n);
  for (let i = 0; i < n; i++) ord[i] = cl(((y[i] - ymin) / span) * 0.78 + hs(i * 1.37 + x[i] * 0.3) * 0.22);
  return { n, x, y, z, col, glow, ord, ymin, ymax };
}
export const model = (list) => mk(list);   // your own model: [[x, y, z, '#hex', glow?], ...]
export function merge(parts) { const L = []; for (const [m, dx = 0, dy = 0, dz = 0] of parts) for (let i = 0; i < m.n; i++) L.push([m.x[i] + dx, m.y[i] + dy, m.z[i] + dz, '#' + _col.setRGB(m.col[i * 3], m.col[i * 3 + 1], m.col[i * 3 + 2]).getHexString(), m.glow[i]]); return mk(L); }
export function rows(layers, { legend = {}, center = true } = {}) {
  const L = []; const h = layers.length, d = layers[0].length, w = Math.max(...layers[0].map((r) => r.length));
  const ox = center ? Math.floor(w / 2) : 0, oz = center ? Math.floor(d / 2) : 0;
  layers.forEach((lay, yy) => lay.forEach((row, zz) => [...row].forEach((ch, xx) => { const c = legend[ch]; if (c) L.push([xx - ox, yy, zz - oz, typeof c === 'object' ? c.c : c, typeof c === 'object' && c.glow ? 1 : 0]); })));
  return mk(L);
}
const heights = new Map();
export function island({ w = 14, d = 14, depth = 5, seed = 1, top = 'grass', flat = false, rough = 1 } = {}) {
  const r = B.rng(seed * 97 + 5), L = [], hx = (w - 1) / 2, hz = (d - 1) / 2, H = {};
  const topC = { grass: [C.grass, C.grassD], sand: [C.sand, '#d9c27a'], snow: [C.snow, '#dfe6f0'] }[top] || [C.grass, C.grassD];
  for (let i = 0; i < w; i++) for (let k = 0; k < d; k++) {
    const x = Math.round(i - hx), z = Math.round(k - hz);
    const edge = Math.min(i, w - 1 - i, k, d - 1 - k);
    const corner = (i === 0 || i === w - 1) && (k === 0 || k === d - 1);
    if (corner && r() < 0.7) continue;
    const bump = flat ? 0 : Math.round((Math.sin(i * 0.7 + seed) + Math.cos(k * 0.6 + seed * 2)) * 0.35 * rough + (r() < 0.08 ? 1 : 0));
    const hTop = Math.max(0, bump);
    H[x + ',' + z] = hTop;
    for (let yy = 0; yy <= hTop; yy++) L.push([x, yy, z, yy === hTop ? (r() < 0.3 ? topC[1] : topC[0]) : C.dirt]);
    const dd = Math.max(1, Math.round(depth - (2.6 - Math.min(edge, 2.6)) * (depth / 3.2) + r() * 1.6));
    for (let yy = -1; yy >= -dd; yy--) L.push([x, yy, z, yy >= -2 ? (r() < 0.25 ? C.dirtD : C.dirt) : (r() < 0.3 ? C.stoneD : C.stone)]);
  }
  const m = mk(L); m.H = H; return m;
}
export const top = (isle, x, z) => (isle.H ? (isle.H[Math.round(x) + ',' + Math.round(z)] ?? 0) : 0) + 1;
export function tree({ kind = 'round', h = 5, seed = 1 } = {}) {
  const r = B.rng(seed * 31 + 7), L = [];
  const trunk = kind === 'palm' ? h + 1 : kind === 'pine' ? 2 : Math.max(2, h - 3);
  for (let y = 0; y < trunk; y++) L.push([kind === 'palm' && y > 2 ? 1 : 0, y, 0, y % 2 ? C.wood : C.woodL]);
  if (kind === 'pine') {
    for (let y = 0; y < h; y++) { const rr = Math.max(0, Math.round((h - y) / 2.2)); for (let x = -rr; x <= rr; x++) for (let z = -rr; z <= rr; z++) if (Math.abs(x) + Math.abs(z) <= rr + 0.5) L.push([x, trunk + y, z, (x + z + y) % 3 ? '#2f8a4a' : '#3fa35a']); }
  } else if (kind === 'palm') {
    const tx = 1, ty = trunk; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let s = 1; s <= 3; s++) L.push([tx + dx * s, ty - (s === 3 ? 1 : 0), dz * s, C.leafL]);
    L.push([tx, ty, 0, C.leaf]);
  } else {
    const c1 = kind === 'blossom' ? C.blossom : C.leaf, c2 = kind === 'blossom' ? C.blossomL : C.leafL, R0 = 2;
    for (let x = -R0; x <= R0; x++) for (let y = 0; y <= 3; y++) for (let z = -R0; z <= R0; z++) {
      const dd = x * x + (y - 1.5) * (y - 1.5) * 1.3 + z * z; if (dd > 6.2 || (dd > 4.6 && r() < 0.5)) continue;
      L.push([x, trunk + y, z, r() < 0.45 ? c2 : c1]);
    }
  }
  return mk(L);
}
export function house({ w = 5, d = 4, h = 3, wall = C.wall, roof = C.roof, door = C.door } = {}) {
  const roofD = '#' + _col.set(roof).multiplyScalar(0.82).getHexString(), L = [], hx = Math.floor(w / 2), hz = Math.floor(d / 2);
  for (let y = 0; y < h; y++) for (let x = -hx; x <= hx; x++) for (let z = -hz; z <= hz; z++) {
    if (Math.abs(x) < hx && Math.abs(z) < hz) continue;
    const corner = Math.abs(x) === hx && Math.abs(z) === hz;
    let c = y === 0 ? C.wallD : wall, g = 0;
    if (z === hz && x === 0 && y < 2) c = door;
    else if (y === 1 && !corner && ((Math.abs(z) === hz && Math.abs(x) % 2 === 1) || (Math.abs(x) === hx && Math.abs(z) % 2 === 1))) { c = C.glass; g = 1; }
    L.push([x, y, z, c, g]);
  }
  for (let s = 0; s <= hx; s++) for (let z = -hz - 1; z <= hz + 1; z++) { const y = h + s; const xs = s === hx ? [0] : [-(hx + 1) + s, hx + 1 - s]; for (const x of xs) L.push([x, y, z, (s + z) % 2 ? roof : roofD]); if (Math.abs(z) === hz + 1) continue; if (s < hx) for (let x = -(hx - s); x <= hx - s; x++) if (Math.abs(z) === hz) L.push([x, y, z, wall]); }
  L.push([hx - 1, h + 1, 0, '#8a8f98'], [hx - 1, h + 2, 0, '#8a8f98']);
  return mk(L);
}
export function tower({ w = 3, d = 3, h = 9, color = '#e9edf2', glass = C.glass, seed = 1 } = {}) {
  const L = [], r = B.rng(seed * 13 + 1), hx = Math.floor(w / 2), hz = Math.floor(d / 2);
  for (let y = 0; y < h; y++) for (let x = -hx; x <= hx; x++) for (let z = -hz; z <= hz; z++) {
    if (Math.abs(x) < hx && Math.abs(z) < hz && y < h - 1) continue;
    const win = y > 0 && y < h - 1 && y % 2 === 1 && !(Math.abs(x) === hx && Math.abs(z) === hz);
    L.push([x, y, z, win ? (r() < 0.35 ? C.lit : glass) : color, win ? 1 : 0]);
  }
  for (let x = -hx; x <= hx; x++) for (let z = -hz; z <= hz; z++) if ((x + z) % 2 === 0) L.push([x, h, z, '#c9ced6']);
  return mk(L);
}
export function cloud({ w = 7, seed = 1 } = {}) {
  const r = B.rng(seed * 7 + 3), L = [];
  for (let x = -Math.floor(w / 2); x <= Math.floor(w / 2); x++) for (let z = -2; z <= 2; z++) { const e = Math.abs(x) / (w / 2); const hh = e > 0.8 ? 1 : (r() < 0.6 ? 2 : 1); if (Math.abs(z) === 2 && r() < 0.5) continue; for (let y = 0; y < hh; y++) L.push([x, y, z, y ? '#ffffff' : '#eef3fa']); }
  return mk(L);
}
export function sun() { const L = []; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if (Math.abs(x) + Math.abs(y) < 4) L.push([x, y, 0, '#ffffff', 1]); return mk(L); }
export function road({ len = 10, w = 3, axis = 'x' } = {}) {
  const L = [], hw = Math.floor(w / 2);
  for (let s = -Math.floor(len / 2); s < Math.ceil(len / 2); s++) for (let q = -hw; q <= hw; q++) { const c = q === 0 && ((s + 100) % 3 === 0) ? C.line : (Math.abs(q) === hw ? '#5a5f69' : C.road); L.push(axis === 'x' ? [s, 0, q, c] : [q, 0, s, c]); }
  return mk(L);
}
export function water({ w = 5, d = 4 } = {}) { const L = []; for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) L.push([x - Math.floor(w / 2), 0, z - Math.floor(d / 2), (x + z) % 3 ? C.water : C.waterD]); return mk(L); }
export function rock({ seed = 1 } = {}) { const r = B.rng(seed), L = []; for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) for (let y = 0; y < 2; y++) if (r() < (y ? 0.45 : 0.85)) L.push([x, y, z, r() < 0.5 ? C.stone : C.stoneD]); return mk(L); }
export function car({ color = C.red } = {}) {
  return rows([['b.b', '...', 'b.b'].map((s) => s), ['ccc', 'ccc', 'ccc'], ['.g.', 'ccc', '.g.']].map((l) => l), { legend: { b: C.ink, c: color, g: C.glass } });
}

// 5x7 cube font
const FONT = {
  '0': '01110100011001110101110011000101110', '1': '00100011000010000100001000010001110', '2': '01110100010000100010001000100011111',
  '3': '11110000010000101110000010000111110', '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110',
  '6': '00110010001000011110100011000101110', '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110',
  '9': '01110100011000101111000010001001100', 'A': '01110100011000111111100011000110001', 'B': '11110100011000111110100011000111110',
  'C': '01110100011000010000100001000101110', 'D': '11100100101000110001100011001011100', 'E': '11111100001000011110100001000011111',
  'F': '11111100001000011110100001000010000', 'G': '01110100011000010111100011000101111', 'H': '10001100011000111111100011000110001',
  'I': '01110001000010000100001000010001110', 'J': '00111000100001000010000101001001100', 'K': '10001100101010011000101001001010001',
  'L': '10000100001000010000100001000011111', 'M': '10001110111010110101100011000110001', 'N': '10001100011100110101100111000110001',
  'O': '01110100011000110001100011000101110', 'P': '11110100011000111110100001000010000', 'Q': '01110100011000110001101011001001101',
  'R': '11110100011000111110101001001010001', 'S': '01111100001000001110000010000111110', 'T': '11111001000010000100001000010000100',
  'U': '10001100011000110001100011000101110', 'V': '10001100011000110001100010101000100', 'W': '10001100011000110101101011010101010',
  'X': '10001100010101000100010101000110001', 'Y': '10001100010101000100001000010000100', 'Z': '11111000010001000100010001000011111',
  '.': '00000000000000000000000000110001100', ',': '00000000000000000000001100010001000', '%': '11001110010001000100010001001110011',
  '+': '00000001000010011111001000010000000', '-': '00000000000000011111000000000000000', '?': '01110100010000100010001000000000100',
  '!': '00100001000010000100001000000000100', ':': '00000011000110000000011000110000000', '/': '00001000010001000100010001000010000',
  'Á': '00010001000111010001111111000110001', 'Ã': '01101101100111010001111111000110001', 'É': '00010001001111110000111101000011111',
  'Ç': '01110100011000010000100010111000100', 'Õ': '01101101100111010001100011000101110', 'Ó': '00010001000111010001100011000101110', 'Ú': '00010001001000110001100011000101110',
};
export function text(str, { color = C.white, depth = 1, side = null } = {}) {
  const chars = [...String(str).toUpperCase()], L = [], adv = 6, wTot = chars.length * adv - 1;
  chars.forEach((ch, ci) => { const g = FONT[ch]; if (!g) return; for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r * 5 + c] === '1') for (let zz = 0; zz < depth; zz++) L.push([ci * adv + c - Math.floor(wTot / 2), 6 - r, zz - Math.floor(depth / 2), zz === depth - 1 || !side ? color : side]); });
  return mk(L);
}

// ═════════════════════════════ renderer ═════════════════════════════
let W = null;
const MAX = 24000;
function cubeMat(emissive = false) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82, metalness: 0, flatShading: true });
  m.onBeforeCompile = (sh) => {   // crisp darker edges on every cube (reads as voxels even with flat colours)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 a = abs(vLoc) * 2.0; float m1 = max(a.x, max(a.y, a.z)); float m2 = a.x + a.y + a.z - m1 - min(a.x, min(a.y, a.z));
          float e = smoothstep(0.80, 0.97, m2); diffuseColor.rgb *= 1.0 - 0.22 * e; diffuseColor.rgb *= 1.0 + 0.06 * smoothstep(0.5, 0.0, m2); }`);
  };
  if (emissive) { m.emissive = new THREE.Color('#000'); }
  return m;
}
export function world(ctx) {
  if (W) return W;
  B.setup(ctx, THEME);
  W = { ctx, n: 0, ng: 0, cursors: {} };
  const geo = new THREE.BoxGeometry(1, 1, 1);
  W.mesh = new THREE.InstancedMesh(geo, cubeMat(), MAX); W.mesh.castShadow = true; W.mesh.receiveShadow = true; W.mesh.frustumCulled = false;
  W.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); W.mesh.count = 0;
  const gm = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  W.glow = new THREE.InstancedMesh(geo, gm, 6000); W.glow.frustumCulled = false; W.glow.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(6000 * 3), 3); W.glow.count = 0;
  W.bg = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#fff', fog: false }), 3000); W.bg.frustumCulled = false; W.bg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3000 * 3), 3); W.bg.count = 0;
  ctx.scene.add(W.mesh, W.glow, W.bg);
  W.clouds = [1, 2, 3, 4, 5, 6].map((s) => cloud({ w: 7 + (s % 3) * 2, seed: s }));
  W.sun = sun();
  // outline cubes
  W.edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.06, 1.06, 1.06));
  return W;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c2 = new THREE.Color();
const _pp = new THREE.Vector3(), _pq = new THREE.Quaternion(), _ps = new THREE.Vector3(), _q2 = new THREE.Quaternion();
function put(mesh, i, x, y, z, s, r, g, b, rx = 0, ry = 0, rz = 0, pq = null) {
  _e.set(rx, ry, rz); _q.setFromEuler(_e); if (pq) _q.premultiply(pq); _p.set(x, y, z); _s.set(s, s, s); _m.compose(_p, _q, _s); mesh.setMatrixAt(i, _m);
  mesh.instanceColor.array[i * 3] = r; mesh.instanceColor.array[i * 3 + 1] = g; mesh.instanceColor.array[i * 3 + 2] = b;
}
// o: see header
export function draw(model, o = {}) {
  if (!W || !model) return;
  const pos = o.pos || [0, 0, 0], yaw = o.yaw || 0, sc = o.scale ?? 1, build = o.build ?? 1, crumble = o.crumble ?? 0, drop = o.drop ?? 7;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), lit = o.lit ?? 0.4, tk = o.tintK ?? 0;
  if (tk > 0) _c2.set(o.tint || '#ffffff');
  const parent = o.parent || null; let psc = 1, pq = null;
  if (parent) { parent.decompose(_pp, _pq, _ps); psc = _ps.x; pq = _pq; }
  for (let i = 0; i < model.n; i++) {
    let x = model.x[i], y = model.y[i], z = model.z[i];
    if (o.hide && o.hide(x, y, z)) continue;
    const th = model.ord[i];
    const p = cl((build * 1.25 - th) / 0.25); if (p <= 0) continue;
    let dy = (1 - B.eo(p)) * drop, s = 1 - (1 - p) * 0.25, rx = 0, rz = 0;
    if (p < 1) dy += 0;
    if (crumble > 0) { const c = cl((crumble * 1.3 - hs(i * 2.1) * 0.3)); if (c >= 1) continue;
      const a = hs(i * 3.7) * Math.PI * 2, sp = 2 + hs(i * 5.3) * 5; x += Math.cos(a) * sp * c; z += Math.sin(a) * sp * c; dy += (2.5 * c - 14 * c * c) * (0.6 + hs(i) * 0.8); s *= 1 - c * 0.6; rx = c * 6 * hs(i * 1.9); rz = c * 5 * hs(i * 2.9); }
    if (o.wave != null && model.glow[i] === 0) dy += Math.sin(o.wave * 2.4 + x * 0.9 + z * 0.7) * 0.18;
    // local → world (yaw about Y, then scale, then pos)
    const lx = x * cy + z * sy, lz = -x * sy + z * cy;
    let wx = pos[0] + lx * sc, wy = pos[1] + (y + 0.5 + dy) * sc, wz = pos[2] + lz * sc;
    if (parent) { _p.set(lx * sc, (y + 0.5 + dy) * sc, lz * sc).applyMatrix4(parent); wx = _p.x; wy = _p.y; wz = _p.z; }
    const cs = sc * s * psc;
    let r = model.col[i * 3], g = model.col[i * 3 + 1], b = model.col[i * 3 + 2];
    if (tk > 0) { r = lp(r, _c2.r, tk); g = lp(g, _c2.g, tk); b = lp(b, _c2.b, tk); }
    if (model.glow[i] && o.glowOff) { r = 0.1; g = 0.12; b = 0.18; }
    else if (model.glow[i] && lit > 0.5 && W.glow.count < 6000) { const k = o.glowKeep ? 0 : (lit - 0.5) * 2; put(W.glow, W.glow.count++, wx, wy, wz, cs * 1.002, lp(r, 1.0, k) * 1.15, lp(g, 0.88, k) * 1.15, lp(b, 0.48, k) * 1.15, rx, yaw, rz, pq); continue; }
    if (W.mesh.count >= MAX) return;
    put(W.mesh, W.mesh.count++, wx, wy, wz, cs, r, g, b, rx, yaw, rz, pq);
  }
}
export function bits(t, t0, pos, { n = 18, color = C.gold, spread = 3, size = 0.4, life = 1.1 } = {}) {
  const k = (t - t0) / life; if (k < 0 || k > 1) return; _c2.set(color);
  for (let i = 0; i < n; i++) { if (W.mesh.count >= MAX) return; const a = hs(i * 4.1 + t0) * Math.PI * 2, v = 0.5 + hs(i * 7.3 + t0), up = 4 + hs(i * 2.2) * 5;
    put(W.mesh, W.mesh.count++, pos[0] + Math.cos(a) * spread * v * k * 1.6, pos[1] + up * k - 11 * k * k, pos[2] + Math.sin(a) * spread * v * k * 1.6, size * (1 - k * 0.7), _c2.r, _c2.g, _c2.b, k * 7, k * 5, 0); }
}
export function cursor(id, pos, { size = 1, color = '#ffffff', alpha = 1, pulse = 0 } = {}) {
  let c = W.cursors[id];
  if (!c) { c = W.cursors[id] = new THREE.LineSegments(W.edges, new THREE.LineBasicMaterial({ color, transparent: true, toneMapped: false, linewidth: 2 })); W.ctx.scene.add(c);
    c.userData.inner = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.02, 1.02), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, depthWrite: false, toneMapped: false })); c.add(c.userData.inner); }
  c.visible = alpha > 0.01; c.position.set(pos[0], pos[1], pos[2]); c.scale.setScalar(size * (1 + 0.08 * Math.sin(pulse * 9)));
  c.material.opacity = alpha; c.material.color.set(color); c.userData.inner.material.opacity = 0.14 * alpha; c.userData.used = true;
}

// BLOCO, the mascot (parts in cube units, origin at its feet)
const BL = {};
function blocoParts(shirt) {
  const k = shirt;
  if (BL[k]) return BL[k];
  const s = { s: shirt, d: '#1f3f8f', k: C.ink, h: '#f6f1e6', v: C.visor, e: { c: C.eye, glow: 1 }, o: '#ffb347', a: '#d7d2c6' };
  BL[k] = {
    head: rows([
      ['hhhh', 'hhhh', 'hhhh', 'hhhh'], ['hhhh', 'hhhh', 'hhhh', 'vvvv'], ['hhhh', 'hhhh', 'hhhh', 'veev'], ['hhhh', 'hhhh', 'hhhh', 'hhhh'],
      ['oooo', 'oooo', 'oooo', 'oooo', 'oooo'],
    ], { legend: s }),
    body: rows([['sss', 'sss'], ['sss', 'sss'], ['sss', 'sss']], { legend: s }),
    arm: rows([['h'], ['s'], ['s']], { legend: s }),
    leg: rows([['k'], ['d']], { legend: s }),
    antenna: rows([['a'], ['o']], { legend: { a: '#d7d2c6', o: { c: '#ffb347', glow: 1 } } }),
  };
  return BL[k];
}
const _M = new THREE.Matrix4(), _M2 = new THREE.Matrix4(), _T = new THREE.Matrix4(), _R = new THREE.Matrix4();
function partAt(base, tx, ty, tz, rx, ry, rz) { _T.makeTranslation(tx, ty, tz); _R.makeRotationFromEuler(_e.set(rx, ry, rz)); return _M2.copy(base).multiply(_T).multiply(_R); }
export function bloco(ctx, t, o = {}) {
  const P = blocoParts(o.shirt || C.blue), sc = (o.scale ?? 1) * 0.5;   // parts are drawn at half-cube size: BLOCO is ~4 cubes tall
  const pos = o.pos || [0, 0, 0];
  const walk = o.walk || 0, ph = t * walk * Math.PI, sw = walk ? Math.sin(ph) * 0.6 : 0;
  const jump = o.jump || 0, jy = Math.sin(Math.PI * cl(jump)) * 2.2;
  const bob = walk ? Math.abs(Math.sin(ph)) * 0.25 : Math.sin(t * 2.2) * 0.06;
  _M.makeTranslation(pos[0], pos[1] + (jy + bob), pos[2]).multiply(_R.makeRotationY(o.yaw || 0)).multiply(_T.makeScale(sc, sc, sc));
  const base = _M.clone();
  let hy = 0; if (o.look) { const dx = o.look[0] - pos[0], dz = o.look[2] - pos[2]; hy = cl(Math.atan2(dx, dz) - (o.yaw || 0), -0.9, 0.9); }
  const blink = o.blink !== false && (t % 3.1) < 0.12;
  const d = (m, mtx, extra = {}) => draw(m, { parent: mtx.clone(), lit: 1, glowKeep: true, ...extra });
  d(P.leg, partAt(base, -0.5, 2, 0, sw, 0, 0).multiply(_T.makeTranslation(0, -2, 0)));
  d(P.leg, partAt(base, 0.5, 2, 0, -sw, 0, 0).multiply(_T.makeTranslation(0, -2, 0)));
  d(P.body, partAt(base, 0, 2, 0, 0, 0, 0));
  const wave = cl(o.wave || 0), place = cl(o.place || 0);
  const armR = -sw * 0.8 - place * 1.4 - wave * 2.6, armL = sw * 0.8 - place * 1.4;
  d(P.arm, partAt(base, 2, 4.5, 0, armR, 0, -wave * 0.3 + Math.sin(t * 10) * 0.28 * wave).multiply(_T.makeTranslation(0, -3, 0)));
  d(P.arm, partAt(base, -2, 4.5, 0, armL, 0, 0).multiply(_T.makeTranslation(0, -3, 0)));
  const head = partAt(base, 0.5, 5, 0.5, 0, hy, 0).multiply(_T.makeTranslation(0, 0, 0));
  d(P.head, head, { glowOff: blink });
  d(P.antenna, partAt(base, 0.5, 10, 0, Math.sin(t * 3) * 0.15, 0, 0));
  if (o.carry) draw(o.carry, { parent: partAt(base, 0, 3.5, 3.6, 0, 0, 0).multiply(_T.makeScale(2, 2, 2)).clone(), lit: 1 });
}
export function blocoHand(o = {}) { const sc = (o.scale ?? 1), y = o.yaw || 0, p = o.pos || [0, 0, 0]; return [p[0] + Math.sin(y) * 2.2 * sc, p[1] + 1.8 * sc, p[2] + Math.cos(y) * 2.2 * sc]; }

// ═════════════════════════════ frame / sky ═════════════════════════════
const THEME = {
  font: '"Space Grotesk", Inter, Fallback, sans-serif',
  bg: { top: SKY.day.top, mid: SKY.day.mid, bottom: SKY.day.bottom },
  light: { hemi: SKY.day.hemi, key: SKY.day.key, rim: SKY.day.rim, env: 0.25, dir: [0.55, 1, 0.45], rimDir: [-0.6, 0.4, -0.8], bias: -0.0006 },
  grade: 'radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 60%, rgba(10,20,40,0.22) 100%)', grain: 0.025,
  cap: {
    y: 270, size: 62, maxChars: 22, maxWords: 5,
    group(el) { el.style.columnGap = '14px'; el.style.rowGap = '16px'; },
    make(span, w) { span.textContent = w.w; },
    word(e, w, s) {
      const p = s.k, y = p <= 0 ? -60 : (1 - B.bo(p, 2.4)) * -60;
      const key = s.key && s.age > -0.05;
      e.style.opacity = p <= 0 ? 0 : 1;
      e.style.transform = `translateY(${(y - (s.cur ? 6 : 0)).toFixed(1)}px)`;
      e.style.padding = '6px 18px 8px'; e.style.borderRadius = '6px'; e.style.fontWeight = 700; e.style.letterSpacing = '-0.5px';
      e.style.background = key ? C.gold : (s.cur ? '#3a4152' : '#262b37');
      e.style.color = key ? '#2a2108' : (s.said ? 'rgba(255,255,255,0.82)' : '#ffffff');
      e.style.boxShadow = key ? '0 10px 0 #b8860f, 0 16px 22px rgba(0,0,0,0.35), inset 0 3px 0 rgba(255,255,255,0.45)' : '0 10px 0 #141821, 0 16px 22px rgba(0,0,0,0.35), inset 0 3px 0 rgba(255,255,255,0.12)';
    },
  },
};
export function frame(ctx, t, o = {}) {
  const S = SKY[o.sky || 'day'];
  B.frame(ctx, t, { ...o, bg: { top: S.top, mid: S.mid, bottom: S.bottom }, light: { hemi: S.hemi, key: S.key, rim: S.rim }, exposure: o.exposure ?? S.exp, bloom: o.bloom ?? S.bloom, focus: o.focus || [0, 0, 0], shadowR: o.shadowR ?? 40 });
  W.mesh.count = 0; W.glow.count = 0; W.bg.count = 0;
  for (const id in W.cursors) W.cursors[id].visible = false;
  // backdrop cubes (sun, clouds, stars) sit in the camera's own view plane far behind the action, so they are always in shot
  ctx.after.push(() => {
    const cam = ctx.camera, f = new THREE.Vector3(), up = new THREE.Vector3(), rgt = new THREE.Vector3();
    cam.getWorldDirection(f); up.copy(cam.up).applyQuaternion(cam.quaternion); rgt.crossVectors(f, up).normalize(); up.crossVectors(rgt, f).normalize();
    const D = 260, hh = D * Math.tan((cam.fov / 2) * Math.PI / 180), hw = hh * cam.aspect, base = cam.position.clone().addScaledVector(f, D);
    const at = (a, b) => base.clone().addScaledVector(rgt, a * hw).addScaledVector(up, b * hh);
    const S2 = SKY[o.sky || 'day'];
    if (o.sun !== false) { _c2.set(S2.sun); const sp = at(0.66, 0.5); for (let i = 0; i < W.sun.n; i++) put(W.bg, W.bg.count++, sp.x + W.sun.x[i] * rgt.x * 3 + W.sun.y[i] * up.x * 3, sp.y + W.sun.x[i] * rgt.y * 3 + W.sun.y[i] * up.y * 3, sp.z + W.sun.x[i] * rgt.z * 3 + W.sun.y[i] * up.z * 3, 3, _c2.r, _c2.g, _c2.b); }
    if (o.clouds !== false && o.sky !== 'space') {
      const shade = o.sky === 'night' ? 0.32 : o.sky === 'sunset' ? 0.95 : 1, rows = [0.86, 0.5, -0.62, -0.9];
      W.clouds.forEach((m, ci) => {
        const a = ((((ci * 0.83 + t * 0.035 * (1 + (ci % 3) * 0.4)) % 2.8) + 2.8) % 2.8) - 1.4, cp = at(a, rows[ci % 4] + (ci > 3 ? 0.12 : 0));
        for (let i = 0; i < m.n; i++) { if (W.bg.count >= 3000) break; const q = cp.clone().addScaledVector(rgt, m.x[i] * 2.4).addScaledVector(up, m.y[i] * 2.4).addScaledVector(f, m.z[i] * 2.4); put(W.bg, W.bg.count++, q.x, q.y, q.z, 2.4, m.col[i * 3] * shade, m.col[i * 3 + 1] * shade, m.col[i * 3 + 2] * (o.sky === 'sunset' ? 0.85 : shade)); }
      });
    }
    if (o.sky === 'night' || o.sky === 'space') for (let i = 0; i < 160; i++) { const sp = at((hs(i * 3.1) - 0.5) * 2.2, (hs(i * 7.7) - 0.3) * 1.5); const tw = 0.6 + 0.4 * Math.sin(t * 3 + i); put(W.bg, W.bg.count++, sp.x, sp.y, sp.z, 0.9, tw, tw, tw * 1.05); }
    W.bg.instanceMatrix.needsUpdate = true; W.bg.instanceColor.needsUpdate = true;
    W.mesh.instanceMatrix.needsUpdate = true; W.mesh.instanceColor.needsUpdate = true; W.glow.instanceMatrix.needsUpdate = true; W.glow.instanceColor.needsUpdate = true;
  });
}

// ═════════════════════════════ camera ═════════════════════════════
export function iso(target, { dist = 46, az = 35, el = 32, fov = 30 } = {}) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180;
  return { pos: [target[0] + dist * Math.cos(e) * Math.sin(a), target[1] + dist * Math.sin(e), target[2] + dist * Math.cos(e) * Math.cos(a)], target: target.slice(), fov, near: 0.5, far: 2000 };
}
export function hop(keys, t) {   // keys [[t, pose]]: eased between keys with a small overshoot on arrival
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [ta, a] = keys[i], [tb, b] = keys[i + 1]; if (t <= tb) { const k = B.bo((t - ta) / (tb - ta), 1.2); const m = (u, v) => u.map((x, j) => x + (v[j] - x) * k); return { pos: m(a.pos, b.pos), target: m(a.target, b.target), fov: a.fov + (b.fov - a.fov) * k, near: 0.5, far: 2000 }; } }
  return keys[keys.length - 1][1];
}
export function drift(p, t, amp = 0.4) { return { ...p, pos: [p.pos[0] + Math.sin(t * 0.7) * amp, p.pos[1] + Math.sin(t * 0.9 + 1) * amp * 0.6, p.pos[2] + Math.cos(t * 0.6) * amp] }; }

// ═════════════════════════════ HUD ═════════════════════════════
export function tag(ctx, id, pos, text, o = {}) {
  const e = B.el('tag:' + id, () => B.div('position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center', '<div style="padding:10px 22px 12px;border-radius:6px;font-weight:700;font-size:38px;white-space:nowrap;display:flex;gap:12px;align-items:center"><i style="width:18px;height:18px;display:inline-block"></i><span></span></div><div style="display:flex;flex-direction:column;gap:6px;margin-top:14px"><i style="width:8px;height:8px;background:#fff"></i><i style="width:8px;height:8px;background:#fff"></i><i style="width:8px;height:8px;background:#fff"></i></div>'));
  const box = e.firstChild; box.style.background = '#262b37'; box.style.color = '#fff'; box.style.boxShadow = '0 8px 0 #141821, 0 14px 20px rgba(0,0,0,0.3)';
  box.firstChild.style.background = o.color || C.gold; box.lastChild.textContent = text;
  const a = o.alpha ?? 1; e.style.opacity = a; e.style.marginTop = ((1 - a) * 20) + 'px';
  B.project(ctx, pos, (x, y, vis) => { e.style.left = x.toFixed(1) + 'px'; e.style.top = (y + (o.dy ?? 0)).toFixed(1) + 'px'; if (!vis) e.style.opacity = 0; });
}
export function chip(ctx, id, text, o = {}) {
  const e = B.el('chip:' + id, () => B.div('position:absolute;transform:translate(-50%,-50%);padding:12px 26px 14px;border-radius:6px;font-weight:700;white-space:nowrap;display:flex;gap:14px;align-items:center', '<i style="width:20px;height:20px;display:inline-block"></i><span></span>'));
  e.style.left = (o.x ?? 540) + 'px'; e.style.top = (o.y ?? 1260) + 'px'; e.style.fontSize = (o.size ?? 42) + 'px'; e.style.opacity = o.alpha ?? 1;
  e.style.background = '#262b37'; e.style.color = '#fff'; e.style.boxShadow = '0 10px 0 #141821, 0 16px 22px rgba(0,0,0,0.3)';
  e.firstChild.style.background = o.color || C.green; e.lastChild.textContent = text; e.style.transform = `translate(-50%,-50%) scale(${o.scale ?? 1})`;
}
export function counter(ctx, id, value, o = {}) {
  const e = B.el('cnt:' + id, () => B.div('position:absolute;left:50%;transform:translateX(-50%);padding:18px 44px 22px;border-radius:10px;text-align:center;white-space:nowrap', '<div style="font-weight:700;letter-spacing:-3px;line-height:1"></div><div style="font-weight:700;font-size:38px;letter-spacing:1px;margin-top:6px;opacity:.85"></div>'));
  e.style.top = (o.y ?? 1120) + 'px'; e.style.opacity = o.alpha ?? 1; e.style.background = '#262b37'; e.style.color = '#fff';
  e.style.boxShadow = '0 14px 0 #141821, 0 22px 30px rgba(0,0,0,0.35)';
  e.firstChild.style.fontSize = (o.size ?? 140) + 'px'; e.firstChild.style.color = o.color || C.gold; e.firstChild.textContent = value; e.lastChild.textContent = o.label || '';
  e.style.transform = `translateX(-50%) scale(${o.scale ?? 1})`;
}
