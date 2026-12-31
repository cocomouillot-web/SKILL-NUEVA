/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ lowpoly.js · format "lowpoly" · LOW POLY PASTEL kit (stage3d) ═══════════════════
// Faceted 3D vignettes floating on a pastel backdrop: a round island (or a planet, or a single object) made of flat-shaded
// triangles, soft warm light with gentle shadows, pastel colours, little faceted confetti drifting behind, and a camera that
// keeps ORBITING. Things grow, pop and bob as pure functions of t. Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ──
//   import * as L from './kit/lowpoly.js';
//   let S;
//   export default {
//     init(ctx, spec) { L.world(ctx); S = L.group(ctx); S.isle = L.isle({ r: 9 }); S.add(S.isle); S.tree = L.tree(); S.isle.add(S.tree); },
//     update(ctx, t, spec) {
//       if (!L.show(S, t, spec)) return;                          // only the beat that owns the frame draws (group hidden otherwise)
//       L.frame(ctx, t, { pal: 'peach', focus: [0, 2, 0] });       // backdrop, soft lights, confetti, captions
//       L.pop(S.tree, L.k(t, spec.cue('tree', .2), 0.7));          // springy grow on its word
//     },
//     camera(ctx, t, spec) { return L.orbit([0, 2, 0], { dist: 34, az: 30 + 18 * t, el: 24 }); },
//   };
//   reel.json: "captions": {"off": true, "keys": [...]}   (the kit draws its own captions; keys get the pastel pill)
//
// ── UNITS ── metres-ish: an island r 9 is ~18 wide; a tree is ~3 tall; a person 1.8. +Y up. Camera distance ≈ 3.3 x the width
//   you want to fill at fov 30 (portrait: width is the limit). spec.o is ignored: every beat owns the whole stage (hard cuts).
//
// ── MODELS (THREE.Group, build in init; every call makes its own materials so fading one never touches another) ──
//   L.isle({r: 9, depth: 6, top, side, seed})        floating round island: faceted grass top, earth and rock cone underneath
//   L.tree({kind: 'cone'|'round'|'blossom'|'birch'|'palm', h: 3, seed})   L.rock({s, seed})   L.bush({s, color, seed})
//   L.mountain({h: 7, r: 4, snow: true, color, seed})   L.cloud({s: 1, color, seed})   L.house({w, d, h, wall, roof})
//   L.sea({r: 9, seg: 18, color}) faceted water disc whose triangles wave: call .userData.wave(t, amp)
//   L.planet({r: 4, color, land, ring, seed})   L.sun({r, color})  (glows)   L.gem({s, color})   L.heart({s, color})
//   L.person({color, skin, h})  .userData.walk(t, speed)   L.bird({color})  .userData.flap(t)   L.boat({color})
//   L.mesh(geometry, color, {facet: 0.08, seed, glow})   any three.js geometry, faceted and flat-shaded in the format's look
//   L.particles(ctx, n, {kind: 'drop'|'tri'|'ico', color, size})  instanced bits: .set(i, x, y, z, s, rotY), .hideFrom(i), .color(hex)
//
// ── MOTION (pure functions of t) ──
//   L.k(t, t0, dur) 0..1 · L.win(t, a, b, fi, fo) · L.pop(obj, k) springy scale-in (hidden at 0) · L.grow(obj, k) scale Y from 0
//   L.bob(obj, t, amp, y0) gentle float · L.fade(obj, a) opacity on every material · L.tint(obj, hex, k) mix toward a colour
//
// ── FRAME ── L.frame(ctx, t, o) o: { pal: 'peach'|'mint'|'lilac'|'sky'|'dusk'|'night', focus, shadowR: 30, confetti: true,
//   captions: true, capY, exposure, bloom }.  Palette swatches: L.PAL[pal].accent / .ink, colours L.C (grass, earth, rock...).
// ── CAMERA ── L.orbit(target, {dist, az, el, fov: 30}) · L.sweep(keys, t) eased pose keys · keep az moving every frame.
// ── HUD ── L.label(ctx, id, pos, text, {alpha, color, dy}) pill pinned over a 3D point · L.big(ctx, id, text, {sub, y, alpha, scale})
//   giant soft number · L.chip(ctx, id, text, {y, alpha, color}).
// ── CAPTIONS ── automatic: Nunito words in white with a soft coloured shadow, rising in one by one; said words dim; the key word of
//   a group sits in a pastel pill in the palette's accent. y ≈ 270. L.capStyle = { y, size, keys } overrides.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

import * as THREE from 'three';
import * as B from './base.js';
export { capStyle } from './base.js';

export const C = {
  grass: '#8fd88a', grassD: '#6fc47c', earth: '#f2a98c', earthD: '#de8b78', rock: '#b9b0de', rockD: '#9a8fc8', snow: '#fffaf4',
  water: '#6fcdf0', waterD: '#4fb5e3', trunk: '#c98f6c', leaf: '#5fc28f', leafD: '#45aa78', blossom: '#f78fa8', sun: '#ffd27f',
  roof: '#f2898d', wall: '#fff2e4', gold: '#ffcf70', coral: '#ff8f8f', lilac: '#b7a6f2', sky: '#9ccaf2', ink: '#3b3a5c', white: '#ffffff',
};
export const PAL = {
  peach: { top: '#ffdcc8', mid: '#ffc0b0', bottom: '#f39cb4', accent: '#ff7f9a', ink: '#5b3a52', conf: ['#ffffff', '#ffd27f', '#ff9fb4'] },
  mint: { top: '#dbf7ea', mid: '#b5ecd6', bottom: '#86d6bf', accent: '#2fb38c', ink: '#24524a', conf: ['#ffffff', '#ffe3a3', '#8fd5ef'] },
  lilac: { top: '#e8deff', mid: '#cfc0ff', bottom: '#a994ee', accent: '#7c62e6', ink: '#3c3070', conf: ['#ffffff', '#ffc2d4', '#a6e3ff'] },
  sky: { top: '#def0ff', mid: '#bcdfff', bottom: '#93c1f0', accent: '#3d8ee8', ink: '#22436e', conf: ['#ffffff', '#ffe0a0', '#ffb3c4'] },
  dusk: { top: '#ffd9a8', mid: '#f7a9b6', bottom: '#9d8fd8', accent: '#e85d8a', ink: '#4a2f5e', conf: ['#fff3d6', '#ffd27f', '#c9b8ff'] },
  night: { top: '#262a58', mid: '#3a3775', bottom: '#5e4f92', accent: '#ffb86b', ink: '#1b1d3d', conf: ['#ffffff', '#ffe08a', '#9fc4ff'] },
};
const LIGHT = {
  day: { hemi: ['#fff3ea', '#b9a3c4', 0.62], key: ['#fff0dc', 2.35], rim: ['#cfc4ff', 0.55] },
  night: { hemi: ['#a9b4ff', '#3a2f55', 0.8], key: ['#ffe2c4', 1.2], rim: ['#8fb0ff', 0.6] },
};

const cl = B.cl, lp = B.lp, sm = B.sm, hs = B.hs;
export const k = (t, t0, dur = 0.6) => cl((t - t0) / dur);
export const win = (t, a, b, fi = 0.3, fo = 0.3) => (t < a || t > b ? 0 : sm(Math.min(fi > 0 ? (t - a) / fi : 1, fo > 0 ? (b - t) / fo : 1)));
export const spring = (x, f = 3.2, d = 5.5) => (x <= 0 ? 0 : x >= 1.6 ? 1 : 1 - Math.exp(-d * x) * Math.cos(f * Math.PI * x));

// ═════════════════════════════ geometry helpers ═════════════════════════════
const GEO = new Map();
const cached = (key, make) => GEO.get(key) || GEO.set(key, make()).get(key);
export function facet(geo, amp = 0.08, seed = 1) {   // non-indexed, vertices jittered consistently (shared corners stay shared)
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position;
  if (amp > 0) for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.round(x * 97 + seed * 13) * 0.31 + Math.round(y * 89) * 0.17 + Math.round(z * 83) * 0.23;
    p.setXYZ(i, x + (hs(h) - 0.5) * amp, y + (hs(h + 3.1) - 0.5) * amp, z + (hs(h + 7.3) - 0.5) * amp);
  }
  g.computeVertexNormals(); return g;
}
function mat(color, { glow = 0, opacity = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.92, metalness: 0, transparent: opacity < 1, opacity });
  if (glow) { m.emissive = new THREE.Color(color); m.emissiveIntensity = glow; }
  return m;
}
export function mesh(geo, color, { facet: a = 0.08, seed = 1, glow = 0, shadow = true, key = null } = {}) {
  const g = key ? cached(key + ':' + a + ':' + seed, () => facet(geo, a, seed)) : facet(geo, a, seed);
  const m = new THREE.Mesh(g, mat(color, { glow })); m.castShadow = shadow; m.receiveShadow = true; return m;
}
function vcolors(g, fn) {   // colour each triangle by its centroid: fn(cx, cy, cz) → hex
  const p = g.attributes.position, c = new Float32Array(p.count * 3), col = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    col.set(fn(cx, cy, cz, i / 3));
    for (let j = 0; j < 3; j++) { c[(i + j) * 3] = col.r; c[(i + j) * 3 + 1] = col.g; c[(i + j) * 3 + 2] = col.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function vmesh(g, { shadow = true } = {}) { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0 })); m.castShadow = shadow; m.receiveShadow = true; return m; }
const grp = (...o) => { const g = new THREE.Group(); o.forEach((x) => x && g.add(x)); return g; };

// ═════════════════════════════ models ═════════════════════════════
export function isle({ r = 9, depth = 6, top = C.grass, top2 = C.grassD, side = C.earth, side2 = C.earthD, rock = C.rock, seed = 1 } = {}) {
  const topG = vcolors(facet(new THREE.CylinderGeometry(r, r * 0.97, 1.2, 14, 2), 0.35, seed), (x, y, z, i) => (y > 0.5 ? (hs(i + seed) < 0.35 ? top2 : top) : (hs(i * 1.7) < 0.5 ? side : side2)));
  const under = vcolors(facet(new THREE.ConeGeometry(r * 0.97, depth, 14, 4), 0.55, seed + 4), (x, y, z, i) => (y > depth * 0.15 ? (hs(i) < 0.5 ? side : side2) : (hs(i * 2.3) < 0.5 ? rock : C.rockD)));
  const a = vmesh(topG), b = vmesh(under); a.position.y = -0.6; b.rotation.x = Math.PI; b.position.y = -1.2 - depth / 2;
  const g = grp(a, b); g.userData.top = 0; return g;
}
export function tree({ kind = 'round', h = 3, seed = 1 } = {}) {
  const trunk = mesh(new THREE.CylinderGeometry(0.16, 0.24, h * 0.45, 5), kind === 'birch' ? '#f4efe8' : C.trunk, { facet: 0.03, seed }); trunk.position.y = h * 0.22;
  const g = grp(trunk);
  if (kind === 'cone') { for (let i = 0; i < 3; i++) { const c = mesh(new THREE.ConeGeometry(h * (0.42 - i * 0.09), h * 0.45, 7), i % 2 ? C.leafD : C.leaf, { facet: 0.12, seed: seed + i }); c.position.y = h * (0.45 + i * 0.22); g.add(c); } }
  else if (kind === 'palm') { trunk.scale.y = 1.8; trunk.position.y = h * 0.4; for (let i = 0; i < 5; i++) { const f = mesh(new THREE.ConeGeometry(0.35, h * 0.55, 4), C.leaf, { facet: 0.05, seed: i }); f.position.set(0, h * 0.8, 0); f.rotation.set(Math.PI / 2 + 0.5, (i / 5) * Math.PI * 2, 0); f.translateY(h * 0.25); g.add(f); } }
  else { const col = kind === 'blossom' ? C.blossom : kind === 'birch' ? C.gold : C.leaf; const c = mesh(new THREE.IcosahedronGeometry(h * 0.38, 0), col, { facet: 0.15 * h / 3, seed }); c.position.y = h * 0.68; c.scale.y = kind === 'birch' ? 1.4 : 1; g.add(c); }
  return g;
}
export function rock({ s = 1, seed = 1, color = C.rock } = {}) { const m = mesh(new THREE.DodecahedronGeometry(0.7 * s, 0), color, { facet: 0.25 * s, seed }); m.scale.y = 0.65; m.position.y = 0.25 * s; return grp(m); }
export function bush({ s = 1, color = C.leafD, seed = 1 } = {}) { const g = grp(); for (let i = 0; i < 3; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.45 * s * (1 - i * 0.15), 0), color, { facet: 0.1, seed: seed + i }); m.position.set((i - 1) * 0.45 * s, 0.35 * s, (hs(seed + i) - 0.5) * 0.4 * s); g.add(m); } return g; }
export function mountain({ h = 7, r = 4, snow = true, color = C.rockD, seed = 1 } = {}) {
  const g0 = vcolors(facet(new THREE.ConeGeometry(r, h, 8, 3), 0.5, seed), (x, y, z, i) => (snow && y > h * 0.18 ? C.snow : (hs(i + seed) < 0.5 ? color : C.rock)));
  const m = vmesh(g0); m.position.y = h / 2; return grp(m);
}
export function cloud({ s = 1, color = '#ffffff', seed = 1 } = {}) { const g = grp(); [[0, 0, 0, 1], [0.9, -0.15, 0.1, 0.75], [-0.9, -0.2, 0, 0.7], [0.3, 0.4, -0.2, 0.7]].forEach(([x, y, z, r], i) => { const m = mesh(new THREE.IcosahedronGeometry(r * s, 0), color, { facet: 0.12 * s, seed: seed + i, shadow: false }); m.position.set(x * s, y * s, z * s); g.add(m); }); return g; }
export function house({ w = 2.2, d = 2, h = 1.6, wall = C.wall, roof = C.roof } = {}) {
  const b = mesh(new THREE.BoxGeometry(w, h, d), wall, { facet: 0.04 }); b.position.y = h / 2;
  const rf = mesh(new THREE.CylinderGeometry(0.01, w * 0.78, d * 0.55, 4, 1), roof, { facet: 0.03 }); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, d / w); rf.position.y = h + d * 0.27;
  const door = mesh(new THREE.BoxGeometry(w * 0.22, h * 0.5, 0.05), C.trunk, { facet: 0 }); door.position.set(0, h * 0.25, d / 2 + 0.03);
  return grp(b, rf, door);
}
export function sea({ r = 9, seg = 18, color = C.water, color2 = C.waterD } = {}) {
  const g0 = facet(new THREE.CircleGeometry(r, seg, 0, Math.PI * 2), 0, 1); g0.rotateX(-Math.PI / 2);
  const ring = new THREE.RingGeometry(r * 0.35, r, seg, 3); ring.rotateX(-Math.PI / 2);
  const g = facet(new THREE.CylinderGeometry(r, r, 0.4, seg, 1).toNonIndexed(), 0, 1);
  // a flat triangulated disc with interior points so waves read: polar grid
  const pts = [], rings = 4;
  for (let a = 0; a < seg; a++) for (let q = 0; q < rings; q++) {
    const a0 = (a / seg) * Math.PI * 2, a1 = ((a + 1) / seg) * Math.PI * 2, r0 = (q / rings) * r, r1 = ((q + 1) / rings) * r;
    const P = (rr, aa) => [Math.cos(aa) * rr, 0, Math.sin(aa) * rr];
    if (q === 0) pts.push(...P(0, 0), ...P(r1, a1), ...P(r1, a0));
    else pts.push(...P(r0, a0), ...P(r1, a1), ...P(r1, a0), ...P(r0, a0), ...P(r0, a1), ...P(r1, a1));
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.computeVertexNormals();
  vcolors(geo, (x, y, z, i) => (hs(i * 3.3) < 0.5 ? color : color2));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.4, metalness: 0, transparent: true, opacity: 0.94 })); m.receiveShadow = true;
  const base = Float32Array.from(pts), out = grp(m);
  out.userData.wave = (t, amp = 0.25) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2], rr = Math.hypot(x, z); p.setY(i, (Math.sin(x * 0.9 + t * 2.1) + Math.cos(z * 0.8 - t * 1.7)) * amp * 0.5 * cl(1.15 - rr / r, 0, 1)); } p.needsUpdate = true; geo.computeVertexNormals(); };
  return out;
}
export function planet({ r = 4, color = C.water, land = C.grass, ring = false, seed = 1 } = {}) {
  const g0 = vcolors(facet(new THREE.IcosahedronGeometry(r, 2), 0.18 * r / 4, seed), (x, y, z, i) => { const n = Math.sin(x * 1.3 / r * 4 + seed) + Math.cos(z * 1.1 / r * 4) + Math.sin(y * 1.7 / r * 4); return Math.abs(y) > r * 0.82 ? C.snow : n > 0.6 ? land : n > 0.2 ? C.grassD : color; });
  const g = grp(vmesh(g0));
  if (ring) { const rg = new THREE.Mesh(new THREE.RingGeometry(r * 1.3, r * 1.9, 24, 1), new THREE.MeshStandardMaterial({ color: C.gold, flatShading: true, side: THREE.DoubleSide, roughness: 0.9 })); rg.rotation.x = Math.PI / 2.4; g.add(rg); }
  return g;
}
export function sun({ r = 1.6, color = C.sun } = {}) { const m = mesh(new THREE.IcosahedronGeometry(r, 1), color, { facet: 0.1, glow: 0.9, shadow: false }); m.material.toneMapped = false; return grp(m); }
export function gem({ s = 1, color = C.lilac } = {}) { const m = mesh(new THREE.OctahedronGeometry(s, 0), color, { facet: 0 }); m.scale.y = 1.4; m.material.roughness = 0.35; return grp(m); }
export function heart({ s = 1, color = C.coral } = {}) {
  const sh = new THREE.Shape(); sh.moveTo(0, -1); sh.lineTo(-1, 0.1); sh.lineTo(-0.95, 0.6); sh.lineTo(-0.55, 0.95); sh.lineTo(0, 0.6); sh.lineTo(0.55, 0.95); sh.lineTo(0.95, 0.6); sh.lineTo(1, 0.1); sh.lineTo(0, -1);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSegments: 1, bevelSize: 0.18, bevelThickness: 0.2, curveSegments: 1 }); g.translate(0, 0, -0.25);
  const m = mesh(g, color, { facet: 0.05 }); m.scale.setScalar(s); return grp(m);
}
export function person({ color = C.coral, skin = '#f6c9a8', h = 1.8 } = {}) {
  const body = mesh(new THREE.CylinderGeometry(0.18 * h, 0.3 * h, 0.55 * h, 6), color, { facet: 0.02 }); body.position.y = 0.55 * h;
  const head = mesh(new THREE.IcosahedronGeometry(0.17 * h, 0), skin, { facet: 0.02 }); head.position.y = 1.0 * h;
  const lg = [-1, 1].map((s) => { const l = mesh(new THREE.BoxGeometry(0.12 * h, 0.3 * h, 0.12 * h), C.ink, { facet: 0 }); l.geometry.translate(0, -0.15 * h, 0); l.position.set(s * 0.1 * h, 0.3 * h, 0); return l; });
  const g = grp(body, head, ...lg); g.userData.walk = (t, sp = 2) => { const a = Math.sin(t * sp * Math.PI) * 0.6 * (sp ? 1 : 0); lg[0].rotation.x = a; lg[1].rotation.x = -a; body.position.y = 0.55 * h + Math.abs(Math.sin(t * sp * Math.PI)) * 0.04 * h; };
  return g;
}
export function bird({ color = '#ffffff' } = {}) {
  const b = mesh(new THREE.ConeGeometry(0.18, 0.7, 4), color, { facet: 0, shadow: false }); b.rotation.x = Math.PI / 2;
  const w = [-1, 1].map((s) => { const m = mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -0.2), new THREE.Vector3(s * 0.8, 0, 0), new THREE.Vector3(0, 0, 0.2)]), color, { facet: 0, shadow: false }); m.material.side = THREE.DoubleSide; return m; });
  const g = grp(b, ...w); g.userData.flap = (t) => { const a = Math.sin(t * 9) * 0.7; w[0].rotation.z = -a; w[1].rotation.z = a; }; return g;
}
export function boat({ color = C.coral } = {}) {
  const hull = mesh(new THREE.CylinderGeometry(0.9, 0.55, 0.5, 6, 1), color, { facet: 0.02 }); hull.scale.z = 0.45;
  const mast = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 4), C.trunk, { facet: 0 }); mast.position.y = 1;
  const sail = mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.05, 0.4, 0), new THREE.Vector3(0.05, 1.7, 0), new THREE.Vector3(0.8, 0.45, 0)]), '#fffaf2', { facet: 0 }); sail.material.side = THREE.DoubleSide;
  return grp(hull, mast, sail);
}
const PGEO = { drop: () => facet(new THREE.OctahedronGeometry(0.5, 0), 0).scale(0.7, 1.2, 0.7), tri: () => facet(new THREE.TetrahedronGeometry(0.5, 0), 0), ico: () => facet(new THREE.IcosahedronGeometry(0.5, 0), 0) };
export function particles(ctx, n, { kind = 'drop', color = C.water, size = 0.3, glow = 0 } = {}) {
  const m = new THREE.InstancedMesh(cached('p:' + kind, PGEO[kind]), mat(color, { glow }), n); m.frustumCulled = false; m.castShadow = false; ctx.scene.add(m);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const api = { mesh: m,
    set(i, x, y, z, s = 1, ry = 0) { E.set(ry * 0.6, ry, 0); Q.setFromEuler(E); P.set(x, y, z); S.setScalar(size * s); M.compose(P, Q, S); m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; },
    hideFrom(i) { S.setScalar(0); M.compose(P.set(0, -999, 0), Q.identity(), S); for (let j = i; j < n; j++) m.setMatrixAt(j, M); m.instanceMatrix.needsUpdate = true; },
    color(c) { m.material.color.set(c); return api; } };
  api.hideFrom(0); return api;
}

// ═════════════════════════════ motion ═════════════════════════════
export function pop(obj, kk, base = 1) { const s = spring(cl(kk) * 1.6) * base; obj.visible = kk > 0.001; obj.scale.setScalar(Math.max(0.0001, s)); return obj; }
export function grow(obj, kk, base = 1) { obj.visible = kk > 0.001; obj.scale.set(base, Math.max(0.0001, B.eo(kk) * base), base); return obj; }
export function bob(obj, t, amp = 0.25, y0 = 0, f = 1) { obj.position.y = y0 + Math.sin(t * 1.6 * f + obj.id) * amp; return obj; }
export function fade(obj, a) { obj.traverse((o) => { if (o.material) { o.material.transparent = a < 1; o.material.opacity = a; o.material.depthWrite = a > 0.5; } }); obj.visible = a > 0.01; return obj; }
const _tc = new THREE.Color();
export function tint(obj, hex, kk) { obj.traverse((o) => { if (o.material && o.material.color) { if (!o.userData.c0) o.userData.c0 = o.material.color.clone(); o.material.color.copy(o.userData.c0).lerp(_tc.set(hex), kk); } }); return obj; }

// ═════════════════════════════ world / frame ═════════════════════════════
let W = null;
export function group(ctx) { const g = new THREE.Group(); g.visible = false; ctx.scene.add(g); return g; }
export function show(g, t, spec) { const on = B.own(t, spec); g.visible = on; return on; }
export const own = B.own;
const THEME = {
  font: 'Nunito, Figtree, Fallback, sans-serif',
  bg: { top: PAL.peach.top, mid: PAL.peach.mid, bottom: PAL.peach.bottom },
  light: { ...LIGHT.day, env: 0.2, dir: [0.6, 1, 0.5], rimDir: [-0.6, 0.5, -0.8], bias: -0.0005 },
  grade: 'radial-gradient(130% 85% at 50% 45%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 55%, rgba(80,40,90,0.14) 100%)', grain: 0.02, bloom: 0.15,
  cap: {
    y: 270, size: 66, maxChars: 22, maxWords: 5,
    group(el) { el.style.columnGap = '16px'; el.style.rowGap = '10px'; },
    word(e, w, s) {
      const P = PAL[W?.pal || 'peach'], p = s.k, key = s.key && s.age > -0.05;
      e.style.opacity = p <= 0 ? 0 : (s.said && !key ? 0.5 : 1);
      e.style.transform = `translateY(${((1 - B.eo(p)) * 26).toFixed(1)}px) scale(${(0.9 + 0.1 * B.bo(p, 2)).toFixed(3)})`;
      e.style.fontWeight = 900; e.style.letterSpacing = '-0.5px';
      e.style.padding = key ? '2px 26px 8px' : '2px 2px 8px'; e.style.borderRadius = '999px';
      e.style.background = key ? P.accent : 'transparent';
      e.style.color = key ? '#ffffff' : P.ink;
      e.style.textShadow = key ? 'none' : '0 3px 0 rgba(255,255,255,0.55), 0 8px 24px rgba(255,255,255,0.35)';
      e.style.boxShadow = key ? `0 8px 0 ${P.ink}33, 0 16px 30px ${P.ink}30` : 'none';
    },
  },
};
export function world(ctx) {
  if (W) return W;
  B.setup(ctx, THEME);
  W = { ctx, pal: 'peach' };
  W.conf = particles(ctx, 60, { kind: 'tri', color: '#ffffff', size: 1 });
  W.confMats = PAL.peach.conf;
  const sh = document.createElement('canvas'); sh.width = sh.height = 128; const g = sh.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(70,40,80,0.30)'); gr.addColorStop(1, 'rgba(70,40,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  W.shadowTex = new THREE.CanvasTexture(sh);
  return W;
}
// a soft blurred shadow on an invisible floor below a floating island (call once per island in init)
export function softShadow(r = 9, y = -14) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.6, r * 2.6), new THREE.MeshBasicMaterial({ map: W.shadowTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }
export function frame(ctx, t, o = {}) {
  const P = PAL[o.pal || 'peach'], night = o.pal === 'night'; W.pal = o.pal || 'peach';
  B.frame(ctx, t, { ...o, bg: { top: P.top, mid: P.mid, bottom: P.bottom }, light: night ? LIGHT.night : LIGHT.day, exposure: o.exposure ?? 1, bloom: o.bloom ?? (night ? 0.45 : 0.15), focus: o.focus || [0, 0, 0], shadowR: o.shadowR ?? 30 });
  // confetti: little faceted triangles drifting in a slab behind the focus, in the camera's own frame
  if (o.confetti === false) { W.conf.hideFrom(0); return; }
  ctx.after.push(() => {
    const cam = ctx.camera, f = new THREE.Vector3(), up = new THREE.Vector3(), rg = new THREE.Vector3();
    cam.getWorldDirection(f); up.copy(cam.up).applyQuaternion(cam.quaternion); rg.crossVectors(f, up).normalize();
    const D = cam.position.distanceTo(new THREE.Vector3(...(o.focus || [0, 0, 0]))) * 1.6, hh = D * Math.tan(cam.fov * Math.PI / 360), hw = hh * cam.aspect;
    W.conf.mesh.material.color.set(P.conf[0]);
    for (let i = 0; i < 60; i++) {
      const sp = 0.03 + hs(i * 5.1) * 0.04, x = ((hs(i * 1.3) + t * sp * 0.4) % 1) * 2 - 1, y = ((hs(i * 2.7) + t * sp) % 1) * 2 - 1, z = (hs(i * 3.9) - 0.5) * D * 0.5;
      const p = cam.position.clone().addScaledVector(f, D + z).addScaledVector(rg, x * hw * 1.1).addScaledVector(up, y * hh * 1.1);
      W.conf.set(i, p.x, p.y, p.z, (0.25 + hs(i * 7.7) * 0.5) * D / 60, t * (0.5 + hs(i)) + i);
    }
  });
}

// ═════════════════════════════ camera ═════════════════════════════
export function orbit(target, { dist = 34, az = 30, el = 24, fov = 30, roll = 0 } = {}) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180;
  return { pos: [target[0] + dist * Math.cos(e) * Math.sin(a), target[1] + dist * Math.sin(e), target[2] + dist * Math.cos(e) * Math.cos(a)], target: target.slice(), fov, roll, near: 0.3, far: 1500 };
}
export function sweep(keys, t) {   // keys [[t, pose]] eased (smooth) between keys
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [ta, a] = keys[i], [tb, b] = keys[i + 1]; if (t <= tb) { const kk = B.sm((t - ta) / (tb - ta)); const m = (u, v) => u.map((x, j) => x + (v[j] - x) * kk); return { ...a, pos: m(a.pos, b.pos), target: m(a.target, b.target), fov: a.fov + (b.fov - a.fov) * kk }; } }
  return keys[keys.length - 1][1];
}

// ═════════════════════════════ HUD ═════════════════════════════
export function label(ctx, id, pos, text, o = {}) {
  const P = PAL[W.pal];
  const e = B.el('lab:' + id, () => B.div('position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center', '<div style="padding:10px 26px 13px;border-radius:999px;font-weight:800;font-size:40px;white-space:nowrap;display:flex;gap:12px;align-items:center;background:#ffffff"><i style="width:16px;height:16px;border-radius:50%;display:inline-block"></i><span></span></div><div style="width:3px;height:46px;background:#ffffff;opacity:.9"></div><div style="width:12px;height:12px;border-radius:50%;background:#ffffff"></div>'));
  const box = e.firstChild; box.style.color = P.ink; box.style.boxShadow = `0 10px 26px ${P.ink}33`; box.firstChild.style.background = o.color || P.accent; box.lastChild.textContent = text;
  const a = o.alpha ?? 1; e.style.opacity = a;
  B.project(ctx, pos, (x, y, vis) => { e.style.left = x.toFixed(1) + 'px'; e.style.top = (y + (o.dy ?? 0) + (1 - a) * 18).toFixed(1) + 'px'; if (!vis) e.style.opacity = 0; });
}
export function big(ctx, id, text, o = {}) {
  const P = PAL[W.pal];
  const e = B.el('big:' + id, () => B.div('position:absolute;left:0;width:1080px;text-align:center;line-height:0.95', '<div style="font-weight:900;letter-spacing:-6px;color:#fff"></div><div style="font-weight:800;font-size:46px;margin-top:10px;color:#fff"></div>'));
  e.style.top = (o.y ?? 700) + 'px'; e.style.opacity = o.alpha ?? 1; e.style.transform = `scale(${o.scale ?? 1})`;
  e.firstChild.style.fontSize = (o.size ?? 220) + 'px'; e.firstChild.textContent = text; e.firstChild.style.textShadow = `0 10px 0 ${o.color || P.accent}, 0 26px 50px ${P.ink}44`;
  e.lastChild.textContent = o.sub || ''; e.lastChild.style.textShadow = `0 4px 18px ${P.ink}55`;
}
export function chip(ctx, id, text, o = {}) {
  const P = PAL[W.pal];
  const e = B.el('chip:' + id, () => B.div('position:absolute;left:540px;transform:translate(-50%,-50%);padding:14px 34px 17px;border-radius:999px;font-weight:900;font-size:44px;white-space:nowrap;color:#fff'));
  e.style.top = (o.y ?? 1290) + 'px'; e.style.opacity = o.alpha ?? 1; e.style.background = o.color || P.accent; e.style.boxShadow = `0 8px 0 ${P.ink}33, 0 18px 30px ${P.ink}33`;
  e.style.transform = `translate(-50%,-50%) scale(${o.scale ?? 1})`; e.textContent = text;
}
