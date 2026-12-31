/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ macro.js · format "objeto-macro-3d" · EVERYDAY OBJECT UP CLOSE kit (stage3d) ═══════════════════
// The camera goes right down to an everyday object (an escalator step, a sneaker, a pencil, a coin) and shows how ONE
// part works: grooved metal, yellow safety strips, edges traced in glowing light, a measurement card ("4 mm") pinned to
// the gap. Cool slate studio, soft top light, warm rim. Units: CENTIMETRES, +Y up. Everything is a pure function of t.
// Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ──
//   import * as M from './kit/macro.js';
//   let E, shoe;
//   export default {
//     init(ctx, spec) { M.world(ctx); E = M.escalator(ctx); shoe = M.shoe(ctx); /* ctx.sfx(...) */ },
//     update(ctx, t, spec) {
//       if (!M.own(t, spec)) return;                       // only the beat that owns this frame drives the shared set
//       M.frame(ctx, t, { bg: 'slate' });                   // lights, backdrop, hides every prop and HUD item of the last beat
//       E.update(t, { glow: 1 });
//       shoe.set(E.ride(3, t, 0.5, -20), { yaw: 0 });
//       M.chip(ctx, 'gap', E.pt(E.sAt(3, t), E.skirtX, 4), '4', 'mm', { k: ctx.U.inv(tc, tc + 0.4, t) });
//     },
//     camera(ctx, t, spec) { return M.drift(M.orbit(E.ride(3, t, 0.5, 0), 70, 30, 55), t, 0.4); },
//   };
//   reel.json captions: {"keys": [...], "accent": "#ffc414", "accentFill": "rgba(255,196,20,0.18)", "saidColor": "#8d929b"}
//   (the engine's top captions: white words, said words grey, one key word per group in a yellow selection box).
//
// ── SET ──
//   M.world(ctx)            builds once: a dark floor far below, the prop pool, the HUD layer. Call it in every init.
//   M.own(t, spec)          true when this beat owns the frame (the half of a whip before t0 belongs to the previous beat).
//   M.frame(ctx, t, o)      o: { bg: 'slate'|'steel'|'night'|'warm' | {top, mid, bottom}, key: 1.9, rim: 1.3 (warm rim from behind),
//                                rimColor, exposure: 1, bloom: 0.6, shadow: 120 (cm half-size of the shadow box around the camera
//                                target), env: 0.35 }
//   M.C = { yellow, red (edge glow), steel, slate, rubber, white, accent (cool blue), ok, warn }
//
// ── ESCALATOR ── E = M.escalator(ctx, o) (built once, shared). o: { width: 100, depth: 40 (step), rise: 300, brush: true }
//   Steps travel up toward -Z. A point on the track is its path distance s (cm from the bottom comb; s grows going up).
//   E.update(t, o)  o: { v: 50 (cm/s) | [[t, v], ...] (speed schedule, linear), glow: 0..1 (red edges traced on every step),
//                        glowColor, push: [{ s, side: 1|-1, r: 30, k: 0..1 }] (bend the brush bristles near s), comb: true }
//   E.sAt(k, t)      path s of the FRONT edge of step k at time t (k any integer; k*depth + travelled distance, no wrap)
//   E.ride(k, t, u = 0.5, x = 0)   world Vector3 on the tread of step k: u 0 = front edge .. 1 = back edge, x across (-W/2..W/2)
//   E.pt(s, x, dy)   world Vector3 on the step line at path s · E.y(s) tread height at s · E.skirtX (inner face of the skirt)
//   E.S_END, E.L (depth), E.W (width), E.gap (0.4 cm between step and skirt) · E.group
//
// ── PROPS (pooled, built once; hidden every frame by M.frame, shown by set()) ──
//   M.shoe(ctx, o)     sneaker ~28 cm, toe toward -Z, sole on y = 0. o: { id, color: '#ffffff', accent: '#e8432e', heel: '#5b3a26' }
//   M.pencil(ctx, o)   hexagonal pencil 17.5 cm along X, 0.7 cm across. o: { id, color: '#f5b315' }
//   M.coin(ctx, o)     coin Ø 2.4 cm, flat. o: { id, color: '#d8b04a' }
//   M.ruler(ctx, o)    30 cm ruler along X with mm ticks and cm numbers. o: { id, len: 30 }
//   M.bolt(ctx, o)     hex bolt with a threaded shank along -Y (a generic "small part"). o: { id, len: 4 }
//   each returns { group, set(pos, { yaw, pitch, roll, s, alpha }) }  (degrees; pos = [x,y,z] or Vector3; alpha < 1 fades)
//   Build your own props with M.mat(color, o), M.geo(key, make) (cached geometry) and M.ribs(...) (grooved plates).
//
// ── LIGHT LINES AND MEASURES ──
//   M.glowLine(ctx, id, pts, o)   a glowing tube through world points (rebuilt only when pts change). o: { color, w: 0.25, k: 0..1
//                                 (draws itself along its length), level: 1 }
//   M.dim(ctx, id, a, b, o)       dimension line between two world points: glowing bar + end ticks, drawn by o.k 0..1.
//                                 o: { color: yellow, w: 0.12, tick: 1.2, up: [0,1,0] (tick direction) }
//   M.ring(ctx, id, pos, o)       a flat glowing ring on a surface (focus mark). o: { r: 4, k: 0..1, color, normal: [0,1,0] }
//
// ── HUD (DOM, immediate mode: call every frame you want it) ──
//   M.chip(ctx, id, worldPos, value, unit, o)  the measurement card: dark rounded card, big yellow number, small unit.
//                                 o: { k: 0..1 (pop in), dx, dy (px offset from the point), size: 92, color, alpha }
//   M.tag(ctx, id, worldPos, text, o)   white pill + thin leader line to the point. o: { k, dx: 0, dy: -120, color (dot) }
//   M.big(ctx, id, text, o)       a big white word or number on screen. o: { y: 1180, size: 150, k, sub }
//   M.fmt(n, lang)                '1.250' (pt/es) or '1,250' (en).
//
// ── CAMERA ── every helper returns a stage3d pose {pos, target, fov, near}
//   M.orbit(target, dist, az, el, fov = 30)   az 0 = looking toward -Z from +Z, el degrees above the horizon
//   M.mixPose(a, b, k) · M.drift(pose, t, amp = 0.4) (handheld breathing, cm) · M.push(pose, k) (dolly in by k × distance)
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lp = (a, b, k) => a + (b - a) * k;
const sm = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const V = (p) => (p && p.isVector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2]));

export const C = { yellow: '#f6b40e', red: '#ff4433', steel: '#9aa2ae', slate: '#3b414b', rubber: '#16181c', white: '#f4f5f7',
  accent: '#3d8bff', ok: '#36d17c', warn: '#ff9d1c', ink: '#14161a' };

const BGS = {
  slate: { top: '#262a31', mid: '#3a3f48', bottom: '#1b1e23' },
  steel: { top: '#39404a', mid: '#59616d', bottom: '#2a2f36' },
  night: { top: '#0d1424', mid: '#1b2740', bottom: '#080b12' },
  warm: { top: '#2e2622', mid: '#4a3c33', bottom: '#1d1714' },
};

const GEO = new Map();
export const geo = (k, make) => GEO.get(k) || GEO.set(k, make()).get(k);
export function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.55, metalness: o.metal ?? 0.1, flatShading: !!o.flat,
    vertexColors: !!o.vc, transparent: !!o.transparent, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide,
    emissive: o.emissive || '#000000', emissiveIntensity: o.ei ?? 1 });
}
function glowMat(color, k = 2.4) { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false }); m.userData.base = color; m.userData.k = k; return m; }
function setGlow(m, color, level) { m.color.set(color).multiplyScalar(m.userData.k * level); m.visible = level > 0.01; }

// grooved plate: ribs along Z on a slab. Returns geometry with top of ribs at y = 0 (slab below).
export function ribs(w, d, { pitch = 0.9, rw = 0.45, rh = 1.1, x0 = -w / 2, z0 = 0 } = {}) {
  const parts = [], n = Math.floor(w / pitch);
  for (let i = 0; i < n; i++) { const g = new THREE.BoxGeometry(rw, rh, d); g.translate(x0 + pitch * (i + 0.5), -rh / 2, z0 + d / 2); parts.push(g); }
  return mergeGeometries(parts);
}

// ═════════════════════════════ world ═════════════════════════════
let W = null;
export function world(ctx) {
  if (W && W.ctx === ctx) return W;
  W = { ctx, props: [], dyn: {}, hud: {}, hudUsed: new Set(), esc: null };
  const g = W.group = new THREE.Group(); g.name = 'macro-world'; ctx.scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), mat('#15181d', { rough: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -400; floor.receiveShadow = true; g.add(floor);
  const root = document.createElement('div');
  root.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;font-family:Figtree, Inter, Fallback, sans-serif';
  (document.getElementById('hud') || document.body).appendChild(root); W.dom = root;
  return W;
}
export function own(t, spec) { const last = spec.n === (W?.ctx.PLAN.length ?? 1) - 1; return t >= spec.t0 && (t < spec.t1 || last); }

export function frame(ctx, t, o = {}) {
  const bg = typeof o.bg === 'object' ? o.bg : BGS[o.bg || 'slate'];
  ctx.bg = bg;
  ctx.hemi.color.set('#dfe6f0'); ctx.hemi.groundColor.set('#2a2f38'); ctx.hemi.intensity = o.hemi ?? 0.9;
  ctx.key.color.set('#ffffff'); ctx.key.intensity = o.key ?? 1.35;
  ctx.rim.color.set(o.rimColor || '#ffd2b8'); ctx.rim.intensity = o.rim ?? 1.3; ctx.rim.visible = (o.rim ?? 1.3) > 0;
  ctx.scene.environmentIntensity = o.env ?? 0.25;
  ctx.exposure = o.exposure ?? 0.95; ctx.bloomK = o.bloom ?? 0.6;
  for (const p of W.props) p.group.visible = false;
  for (const k in W.dyn) W.dyn[k].used = false;
  if (W.esc) W.esc.group.visible = false;
  W.hudUsed = new Set();
  const ext = o.shadow ?? 120;
  ctx.after.push(() => {
    const cam = ctx.camera, dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    const focus = cam.position.clone().addScaledVector(dir, o.focus ?? Math.min(ext, 200));
    const key = ctx.key, sc = key.shadow.camera;
    key.target.position.copy(focus); key.position.copy(focus).add(new THREE.Vector3(-0.45, 1, 0.35).normalize().multiplyScalar(ext * 3));
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = ext * 6; sc.updateProjectionMatrix();
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02 + ext * 0.0008;
    const rim = ctx.rim; rim.target.position.copy(focus); rim.position.copy(focus).add(new THREE.Vector3(0.5, 0.55, -1).normalize().multiplyScalar(300));
    for (const k in W.dyn) { const d = W.dyn[k]; if (!d.used) d.obj.visible = false; }
    for (const id in W.hud) if (!W.hudUsed.has(id)) W.hud[id].style.opacity = 0;
  });
}

// ═════════════════════════════ escalator ═════════════════════════════
export function escalator(ctx, o = {}) {
  world(ctx);
  if (W.esc) return W.esc;
  const Wd = o.width ?? 100, L = o.depth ?? 40, RISE = o.rise ?? 300, TAN = Math.tan(30 * DEG), A = 80, R = RISE / TAN, B = 90;
  const S_END = A + R + B, GAP = 0.4, SK = Wd / 2 + GAP, RAD = 55;
  const ramp = (x) => (x >= RAD ? x : x <= -RAD ? 0 : (x + RAD) * (x + RAD) / (4 * RAD));
  const Y = (s) => TAN * (ramp(s - A) - ramp(s - A - R));
  const N = Math.ceil((S_END + 2 * L) / L) + 1;
  const g = new THREE.Group(); g.name = 'escalator'; W.group.add(g);

  // step parts (shared geometry)
  const yW = 6, band = 4.5;
  const gTreadGrey = geo('esc-tg', () => ribs(Wd - 2 * yW, L - band, { x0: -Wd / 2 + yW }));
  const gTreadYel = geo('esc-ty', () => mergeGeometries([ribs(yW, L, { x0: -Wd / 2 }), ribs(yW, L, { x0: Wd / 2 - yW }), ribs(Wd - 2 * yW, band, { x0: -Wd / 2 + yW, z0: L - band })]));
  const gSlab = geo('esc-slab', () => { const b = new THREE.BoxGeometry(Wd, 3, L); b.translate(0, -2.6, L / 2); return b; });
  const gRiser = geo('esc-riser', () => { const parts = []; const n = Math.floor(Wd / 0.9); for (let i = 0; i < n; i++) { const b = new THREE.BoxGeometry(0.45, 1, 1.0); b.translate(-Wd / 2 + 0.9 * (i + 0.5), 0.5, 0.5); parts.push(b); } return mergeGeometries(parts); });
  const gRiserBack = geo('esc-riserb', () => { const b = new THREE.BoxGeometry(Wd, 1, 0.6); b.translate(0, 0.5, -0.4); return b; });
  const gEdgeH = geo('esc-eh', () => { const b = new THREE.BoxGeometry(0.6, 0.6, L); b.translate(0, 0, L / 2); return b; });
  const gEdgeV = geo('esc-ev', () => { const b = new THREE.BoxGeometry(0.6, 1, 0.6); b.translate(0, 0.5, 0); return b; });
  const mGrey = mat('#8a929e', { rough: 0.55, metal: 0.25 }), mDark = mat('#262a31', { rough: 0.7, metal: 0.3 });
  const mYel = mat(C.yellow, { rough: 0.5, metal: 0.05 }), mRiser = mat('#7a828e', { rough: 0.55, metal: 0.25 });
  const mGlow = glowMat(C.red, 3.2), mHalo = new THREE.MeshBasicMaterial({ color: new THREE.Color(C.red), transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const steps = [];
  for (let i = 0; i < N; i++) {
    const sg = new THREE.Group();
    const tg = new THREE.Group(); sg.add(tg);
    const a = new THREE.Mesh(gTreadGrey, mGrey), b = new THREE.Mesh(gTreadYel, mYel), c = new THREE.Mesh(gSlab, mDark);
    a.castShadow = b.castShadow = true; a.receiveShadow = b.receiveShadow = c.receiveShadow = true;
    tg.add(a, b, c);
    const eL = new THREE.Mesh(gEdgeH, mGlow), eR = new THREE.Mesh(gEdgeH, mGlow); eL.position.set(-Wd / 2 + 0.3, 0.3, 0); eR.position.set(Wd / 2 - 0.3, 0.3, 0); tg.add(eL, eR);
    const hL = new THREE.Mesh(gEdgeH, mHalo), hR = new THREE.Mesh(gEdgeH, mHalo); hL.scale.set(3.2, 3.2, 1); hR.scale.set(3.2, 3.2, 1); hL.position.copy(eL.position); hR.position.copy(eR.position); tg.add(hL, hR);
    const rg = new THREE.Group(); sg.add(rg);
    const r1 = new THREE.Mesh(gRiser, mRiser), r2 = new THREE.Mesh(gRiserBack, mDark); r1.receiveShadow = true; rg.add(r1, r2);
    const vL = new THREE.Mesh(gEdgeV, mGlow), vR = new THREE.Mesh(gEdgeV, mGlow); vL.position.set(-Wd / 2 + 0.3, 0, 0.3); vR.position.set(Wd / 2 - 0.3, 0, 0.3); rg.add(vL, vR);
    const wL = new THREE.Mesh(gEdgeV, mHalo), wR = new THREE.Mesh(gEdgeV, mHalo); wL.scale.set(3.2, 1, 3.2); wR.scale.set(3.2, 1, 3.2); wL.position.copy(vL.position); wR.position.copy(vR.position); rg.add(wL, wR);
    g.add(sg); steps.push({ sg, tg, rg });
  }

  // skirts, decking, balustrade glass, handrail
  const sMin = -140, sMax = S_END + 160, NS = 160;
  const ribbonGeo = (fn) => {   // fn(s) -> [[x, y], [x, y]] two points of the cross-section at s; builds a strip
    const pos = [], idx = [];
    for (let i = 0; i <= NS; i++) { const s = lp(sMin, sMax, i / NS), [p, q] = fn(s); pos.push(p[0], p[1], -s, q[0], q[1], -s); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); return bg;
  };
  const mSkirt = mat('#4a515c', { rough: 0.45, metal: 0.12, side: THREE.DoubleSide }), mDeck = mat('#353b44', { rough: 0.5, metal: 0.12, side: THREE.DoubleSide });
  const mGlass = new THREE.MeshPhysicalMaterial({ color: '#9fb6c9', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false });
  for (const sd of [-1, 1]) {
    const sk = new THREE.Mesh(ribbonGeo((s) => [[sd * SK, Y(s) - 8], [sd * SK, Y(s) + 34]]), mSkirt); sk.receiveShadow = true; g.add(sk);
    const dk = new THREE.Mesh(ribbonGeo((s) => [[sd * SK, Y(s) + 34], [sd * (SK + 16), Y(s) + 44]]), mDeck); g.add(dk);
    const out = new THREE.Mesh(ribbonGeo((s) => [[sd * (SK + 16), Y(s) + 44], [sd * (SK + 16), Y(s) - 60]]), mDeck); g.add(out);
    const gl = new THREE.Mesh(ribbonGeo((s) => [[sd * (SK + 9), Y(s) + 44], [sd * (SK + 9), Y(s) + 96]]), mGlass); g.add(gl);
    const pts = []; for (let i = 0; i <= 80; i++) { const s = lp(sMin + 30, sMax - 30, i / 80); pts.push(new THREE.Vector3(sd * (SK + 9), Y(s) + 99, -s)); }
    const hr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 3.4, 10), mat(C.rubber, { rough: 0.35 })); hr.castShadow = true; g.add(hr);
  }
  // landings with comb plates (fixed plates the steps slide under)
  const mPlate = mat('#6c737e', { rough: 0.5, metal: 0.4 }), mComb = mat(C.yellow, { rough: 0.45 });
  const plate = (sEdge, dirSign) => {   // dirSign +1: plate extends toward larger s (top); -1: toward smaller s (bottom)
    const h = Y(sEdge) + 1.4, len = 150, pg = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(Wd + 2 * GAP, 3, len), mDark); slab.position.set(0, h - 1.6, -(sEdge + dirSign * (len / 2 + 9))); slab.receiveShadow = true; pg.add(slab);
    const gr = new THREE.Mesh(geo('esc-plate-ribs', () => ribs(Wd - 2, len, { pitch: 1.6, rw: 0.8, rh: 0.6 })), mPlate);
    gr.position.set(0, h + 0.6, dirSign > 0 ? -(sEdge + 9) - len : -(sEdge - 9)); gr.receiveShadow = true; pg.add(gr);
    // comb: a yellow bar along the edge with teeth reaching over the steps, between the cleats
    const bar = new THREE.Mesh(new THREE.BoxGeometry(Wd, 1.6, 6), mComb); bar.position.set(0, h + 0.2, -(sEdge + dirSign * 3)); bar.castShadow = true; pg.add(bar);
    const tooth = geo('esc-tooth', () => { const b = new THREE.BoxGeometry(0.4, 1.3, 9, 1, 1, 3); const p = b.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0) p.setY(i, p.getY(i) * 0.4 - 0.35); } b.computeVertexNormals(); b.translate(0, 0, 4.5); return b; });
    const n = Math.floor(Wd / 0.9), tm = new THREE.InstancedMesh(tooth, mComb, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dirSign > 0 ? 0 : Math.PI);
    const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.16); q.multiply(tilt);
    for (let i = 0; i < n; i++) { m4.compose(new THREE.Vector3(-Wd / 2 + 0.9 * (i + 0.5) + 0.45, h - 0.2, -(sEdge)), q, new THREE.Vector3(1, 1, 1)); tm.setMatrixAt(i, m4); }
    pg.add(tm); g.add(pg);
  };
  plate(S_END, 1); plate(L * 0.25, -1);

  // brush deflectors along both skirts
  let brush = null;
  if (o.brush !== false) {
    const bg = geo('esc-bristle', () => { const c = new THREE.CylinderGeometry(0.025, 0.11, 11, 4, 1); c.translate(0, 5.5, 0); return c; });
    const step = 0.7, per = 4, list = [], Rb = rng(77);
    for (const sd of [-1, 1]) for (let s = -60; s < S_END + 100; s += step) for (let j = 0; j < per; j++) list.push({ s: s + Rb() * step, sd, yaw: (Rb() - 0.5) * 0.7, pitch: (Rb() - 0.5) * 0.35, len: 0.75 + Rb() * 0.4, h: (Rb() - 0.5) * 1.2 });
    const im = new THREE.InstancedMesh(bg, mat('#2a2e35', { rough: 0.32, metal: 0.3 }), list.length); im.castShadow = true; g.add(im);
    for (const sd of [-1, 1]) { const holder = new THREE.Mesh(ribbonGeo((s) => [[sd * (SK - 0.1), Y(s) + 12.5], [sd * (SK - 0.1), Y(s) + 16.5]]), mat('#101215', { rough: 0.5, side: THREE.DoubleSide })); g.add(holder); }
    brush = { im, list, key: '' };
  }
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), eu = new THREE.Euler(), vv = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  function setBrush(push) {
    const key = JSON.stringify(push || []); if (brush.key === key) return; brush.key = key;
    brush.list.forEach((b, i) => {
      let bend = 0; for (const p of push || []) if ((p.side ?? b.sd) === b.sd) bend = Math.max(bend, (p.k ?? 1) * Math.exp(-Math.pow((b.s - p.s) / (p.r ?? 30), 2)));
      // a bristle points inward and a little down (rotation about Z), bends up and back when pushed
      eu.set(b.pitch - bend * 0.5, b.yaw, b.sd * (Math.PI / 2 + 0.22 - bend * 0.9), 'YXZ'); qq.setFromEuler(eu);
      vv.set(b.sd * (SK - 0.4), Y(b.s) + 14.5 + b.h, -b.s); m4.compose(vv, qq, new THREE.Vector3(1, b.len * (1 - 0.15 * bend), 1)); brush.im.setMatrixAt(i, m4);
    });
    brush.im.instanceMatrix.needsUpdate = true;
  }

  const sched = (v) => (typeof v === 'number' ? [[0, v]] : v);
  const dist = (v, t) => { const ks = sched(v); let X = 0, pt = 0, pv = ks[0][1]; for (const [kt, kv] of ks) { if (kt <= pt) { pv = kv; continue; } if (t <= kt) { const vt = lp(pv, kv, (t - pt) / (kt - pt)); return X + (t - pt) * (pv + vt) / 2; } X += (kt - pt) * (pv + kv) / 2; pt = kt; pv = kv; } return X + (t - pt) * pv; };
  let curV = 50;
  const E = W.esc = {
    group: g, S_END, L, W: Wd, gap: GAP, skirtX: SK, rise: RISE, y: (s) => Y(s),
    sAt: (k, t) => k * L + dist(curV, t),
    pt: (s, x = 0, dy = 0) => new THREE.Vector3(x, Y(s) + dy, -s),
    ride(k, t, u = 0.5, x = 0) { const sf = E.sAt(k, t); return new THREE.Vector3(x, Y(sf - L / 2) + 0.05, -(sf - u * L)); },
    update(t, uo = {}) {
      g.visible = true; curV = uo.v ?? 50;
      const d = dist(curV, t), loop = N * L;
      for (let i = 0; i < N; i++) {
        let sf = ((i * L + d) % loop + loop) % loop - L;   // front edge s
        const st = steps[i], yT = Y(sf - L / 2), yB = Y(sf - 1.5 * L), hr = Math.max(0.01, yT - yB);
        st.sg.visible = sf > -L && sf < S_END + L * 1.2;
        st.tg.position.set(0, yT, -sf);
        st.rg.position.set(0, yB - 1.2, -(sf - L)); st.rg.scale.set(1, hr, 1);
      }
      setGlow(mGlow, uo.glowColor || C.red, uo.glow ?? 0); mHalo.color.set(uo.glowColor || C.red); mHalo.opacity = 0.32 * (uo.glow ?? 0); mHalo.visible = (uo.glow ?? 0) > 0.01;
      if (brush) { brush.im.visible = uo.brush !== false; setBrush(uo.push); }
    },
  };
  return E;
}

// ═════════════════════════════ props ═════════════════════════════
function prop(id, group) {
  const found = W.props.find((p) => p.id === id); if (found) return found;
  W.group.add(group); group.visible = false;
  const mats = []; group.traverse((m) => { if (m.material) { (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => { x.userData.op = x.opacity; mats.push(x); }); } });
  const p = { id, group, set(pos, o = {}) {
    group.visible = (o.alpha ?? 1) > 0.01; group.position.copy(V(pos));
    group.rotation.set((o.pitch ?? 0) * DEG, (o.yaw ?? 0) * DEG, (o.roll ?? 0) * DEG, 'YXZ'); group.scale.setScalar(o.s ?? 1);
    const a = o.alpha ?? 1; mats.forEach((m) => { m.transparent = a < 1 || m.userData.op < 1; m.opacity = m.userData.op * a; m.depthWrite = a > 0.6; });
    return p; } };
  W.props.push(p); return p;
}

export function shoe(ctx, o = {}) {
  world(ctx);
  const id = o.id || 'shoe'; const ex = W.props.find((p) => p.id === id); if (ex) return ex;
  const col = new THREE.Color(o.color || '#cfd3d8'), acc = new THREE.Color(o.accent || '#e8432e'), heel = new THREE.Color(o.heel || '#5b3a26');
  const LEN = 28;
  const halfW = (u) => { let w = 3.3 + 1.7 * Math.sin(Math.PI * 0.5 * cl(u / 0.7)) - 0.5 * sm((u - 0.72) / 0.28); if (u > 0.8) w *= Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.8) / 0.2, 2))); if (u < 0.12) w *= Math.sqrt(Math.max(0, 1 - Math.pow((0.12 - u) / 0.12, 2))); return Math.max(0.05, w); };
  const CP = [[0, -14], [2.5, -13.4], [3.35, -11.2], [3.55, -7.5], [4.2, -2.5], [4.95, 2.5], [4.95, 6.8], [4.25, 10.3], [2.7, 12.8], [0.9, 13.9]];
  const outline = (inset) => {
    const sx = 1 - inset / 5, sz = 1 - inset / 14, half = CP.map(([x, z]) => new THREE.Vector2(x * sx, z * sz));
    const ring = [...half, ...half.slice(1).reverse().map((v) => new THREE.Vector2(-v.x, v.y))];
    const curve = new THREE.SplineCurve([...ring, ring[0]]), pts = curve.getSpacedPoints(96); pts.pop();
    return new THREE.Shape(pts);
  };
  const H = (u) => 2.4 + 5.6 * Math.exp(-Math.pow((u - 0.38) / 0.32, 2)) + 1.6 * sm((0.3 - u) / 0.3);   // height of the upper above the sole
  const gp = new THREE.Group();
  // sole
  const sole = new THREE.ExtrudeGeometry(outline(0), { depth: 2.6, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 2, curveSegments: 4 });
  sole.rotateX(-Math.PI / 2); sole.translate(0, 0.35, 0);
  const sm1 = new THREE.Mesh(sole, mat('#e2e2df', { rough: 0.75 })); sm1.castShadow = sm1.receiveShadow = true; gp.add(sm1);
  const tread = new THREE.Mesh(new THREE.ExtrudeGeometry(outline(0.25), { depth: 0.5, bevelEnabled: false }).rotateX(-Math.PI / 2), mat('#3a3d42', { rough: 0.8 })); tread.position.y = -0.05; gp.add(tread);
  // upper: extruded footprint, then each vertex lifted by the height profile and rounded toward the crown
  let up = new THREE.ExtrudeGeometry(outline(0.35), { depth: 1, steps: 7, bevelEnabled: false, curveSegments: 4 });
  up.rotateX(-Math.PI / 2);
  const P = up.attributes.position, aux = [];
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), a = P.getY(i), z = P.getZ(i), uu = 1 - cl((z + LEN / 2) / LEN), hh = H(uu);   // uu: 0 heel .. 1 toe
    const k = 1 - 0.42 * Math.pow(Math.max(0, a), 2.2);
    P.setXYZ(i, x * k, 2.9 + a * hh, z);
    aux.push(uu, a, Math.abs(x) / Math.max(0.1, halfW(uu)));
  }
  up.setAttribute('aux', new THREE.Float32BufferAttribute(aux, 3));
  const upN = up.toNonIndexed(), AX = upN.attributes.aux, cols = [];
  const classify = (uu, a, ax) => (uu < 0.25 && a < 0.9 ? heel : uu > 0.42 && uu < 0.7 && a > 0.12 && a < 0.5 && ax > 0.55 ? acc : col);
  const sideStart = (up.groups.find((g) => g.materialIndex === 1) || { start: AX.count }).start;
  for (let f = 0; f < AX.count;) {   // one colour per face (caps) or per quad (side walls): crisp, blocky panels
    const n = f >= sideStart ? 6 : 3; let uu = 0, a = 0, ax = 0;
    for (let j = 0; j < n; j++) { uu += AX.getX(f + j) / n; a += AX.getY(f + j) / n; ax += AX.getZ(f + j) / n; }
    const c = classify(uu, a, ax);
    for (let j = 0; j < n; j++) cols.push(c.r, c.g, c.b);
    f += n;
  }
  upN.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); upN.deleteAttribute('aux'); upN.computeVertexNormals();
  up = upN;
  const upM = new THREE.Mesh(up, mat('#ffffff', { rough: 0.8, vc: true, flat: true })); upM.castShadow = true; upM.receiveShadow = true; gp.add(upM);
  const zAt = (uu) => -(uu * LEN - LEN / 2);
  // collar opening, tongue, laces
  const collar = new THREE.Mesh(geo('shoe-collar', () => new THREE.CylinderGeometry(1, 1, 0.6, 24)), mat('#1c1d21', { rough: 0.8 }));
  collar.scale.set(2.6, 1, 4.2); collar.position.set(0, 2.9 + H(0.17) - 0.05, zAt(0.17)); gp.add(collar);
  const tongue = new THREE.Mesh(geo('shoe-tongue', () => new RoundedBoxGeometry(4.4, 0.7, 10, 2, 0.3)), mat('#2b2d31', { rough: 0.75 }));
  tongue.position.set(0, 2.9 + H(0.47) + 0.05, zAt(0.47)); tongue.rotation.x = -0.12; gp.add(tongue);
  const laceM = mat('#d6d8dc', { rough: 0.7 });
  for (let i = 0; i < 6; i++) { const uu = 0.36 + i * 0.065, lc = new THREE.Mesh(geo('shoe-lace', () => new RoundedBoxGeometry(5.4, 0.45, 0.85, 2, 0.2)), laceM); lc.position.set(0, 2.9 + H(uu) + 0.55, zAt(uu)); lc.rotation.set(-0.2 - 0.25 * (1 - i / 5), 0, (i % 2 ? 1 : -1) * 0.18); lc.castShadow = true; gp.add(lc); }
  const pull = new THREE.Mesh(geo('shoe-pull', () => new RoundedBoxGeometry(1.6, 3, 0.5, 2, 0.2)), mat(o.accent || '#e8432e', { rough: 0.6 })); pull.position.set(0, 2.9 + H(0.02) + 0.6, zAt(0.02) - 0.2); pull.rotation.x = 0.25; gp.add(pull);
  return prop(id, gp);
}

export function pencil(ctx, o = {}) {
  world(ctx);
  const id = o.id || 'pencil'; const ex = W.props.find((p) => p.id === id); if (ex) return ex;
  const gp = new THREE.Group(), r = 0.7 / 2 / Math.cos(30 * DEG), body = 13.6;
  const b = new THREE.Mesh(geo('pc-body', () => { const c = new THREE.CylinderGeometry(r, r, body, 6, 1); c.rotateZ(Math.PI / 2); return c; }), mat(o.color || '#f5b315', { rough: 0.45, flat: true }));
  b.castShadow = b.receiveShadow = true; gp.add(b);
  const wood = new THREE.Mesh(geo('pc-wood', () => { const c = new THREE.CylinderGeometry(0.13, r, 2.1, 6, 1); c.rotateZ(Math.PI / 2); c.translate(-body / 2 - 1.05, 0, 0); return c; }), mat('#e4bf8c', { rough: 0.8, flat: true }));
  const lead = new THREE.Mesh(geo('pc-lead', () => { const c = new THREE.CylinderGeometry(0.0, 0.13, 0.5, 12, 1); c.rotateZ(Math.PI / 2); c.translate(-body / 2 - 2.1 - 0.25, 0, 0); return c; }), mat('#2c2e33', { rough: 0.35, metal: 0.4 }));
  const fer = new THREE.Mesh(geo('pc-fer', () => { const c = new THREE.CylinderGeometry(r * 1.02, r * 1.02, 1.1, 24, 1); c.rotateZ(Math.PI / 2); c.translate(body / 2 + 0.55, 0, 0); return c; }), mat('#c9ced6', { rough: 0.25, metal: 0.9 }));
  const er = new THREE.Mesh(geo('pc-er', () => { const c = new RoundedBoxGeometry(0.9, r * 1.9, r * 1.9, 3, 0.25); c.translate(body / 2 + 1.5, 0, 0); return c; }), mat('#ef7d8f', { rough: 0.8 }));
  [wood, lead, fer, er].forEach((m) => { m.castShadow = true; gp.add(m); });
  gp.children.forEach((m) => { m.position.y = r * Math.cos(30 * DEG); });
  return prop(id, gp);
}

export function coin(ctx, o = {}) {
  world(ctx);
  const id = o.id || 'coin'; const ex = W.props.find((p) => p.id === id); if (ex) return ex;
  const gp = new THREE.Group();
  const c = new THREE.Mesh(geo('coin', () => new THREE.CylinderGeometry(1.2, 1.2, 0.18, 64)), mat(o.color || '#d8b04a', { rough: 0.3, metal: 0.85 }));
  c.position.y = 0.09; c.castShadow = c.receiveShadow = true; gp.add(c);
  const rim = new THREE.Mesh(geo('coin-rim', () => new THREE.TorusGeometry(1.05, 0.05, 6, 64).rotateX(Math.PI / 2)), mat(o.color || '#d8b04a', { rough: 0.25, metal: 0.9 })); rim.position.y = 0.19; gp.add(rim);
  return prop(id, gp);
}

export function ruler(ctx, o = {}) {
  world(ctx);
  const id = o.id || 'ruler'; const ex = W.props.find((p) => p.id === id); if (ex) return ex;
  const len = o.len ?? 30, cv = document.createElement('canvas'); cv.width = 2048; cv.height = 256;
  const g = cv.getContext('2d'); g.fillStyle = '#e9edf1'; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#1a1c20'; g.font = '700 54px Inter, Figtree, Fallback, sans-serif'; g.textAlign = 'center';
  const px = 2048 / (len + 1);
  for (let mm = 0; mm <= len * 10; mm++) { const x = px * 0.5 + mm * px / 10, h = mm % 10 === 0 ? 110 : mm % 5 === 0 ? 74 : 44; g.fillRect(x - 2, 0, 4, h); if (mm % 10 === 0 && mm > 0 && mm < len * 10) g.fillText(String(mm / 10), x, 180); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const gp = new THREE.Group();
  const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.1 }), side = mat('#c9ced4', { rough: 0.4 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(len + 1, 0.25, 3.2), [side, side, top, side, side, side]); m.position.y = 0.125; m.castShadow = m.receiveShadow = true; gp.add(m);
  return prop(id, gp);
}

export function bolt(ctx, o = {}) {
  world(ctx);
  const id = o.id || 'bolt'; const ex = W.props.find((p) => p.id === id); if (ex) return ex;
  const len = o.len ?? 4, gp = new THREE.Group(), m = mat('#aeb5bf', { rough: 0.28, metal: 0.9 });
  const head = new THREE.Mesh(geo('bolt-head', () => new THREE.CylinderGeometry(0.75, 0.75, 0.55, 6)), m); head.position.y = len + 0.27; head.castShadow = true; gp.add(head);
  const sh = new THREE.Mesh(geo('bolt-sh-' + len, () => { const pts = []; const n = Math.round(len / 0.12); for (let i = 0; i <= n; i++) pts.push(new THREE.Vector2(0.36 + (i % 2 ? 0.05 : 0), i * len / n)); return new THREE.LatheGeometry(pts, 24); }), m); sh.castShadow = true; gp.add(sh);
  return prop(id, gp);
}

// ═════════════════════════════ light lines and measures ═════════════════════════════
function dyn(id, make) { let d = W.dyn[id]; if (!d) { d = W.dyn[id] = { obj: make(), used: false }; W.group.add(d.obj); } d.used = true; d.obj.visible = true; return d; }
export function glowLine(ctx, id, pts, o = {}) {
  const key = pts.map((p) => (p.isVector3 ? [p.x, p.y, p.z] : p).map((v) => v.toFixed(2)).join(',')).join(';') + '|' + (o.w ?? 0.25);
  const d = dyn('gl:' + id, () => new THREE.Mesh(new THREE.BufferGeometry(), glowMat(o.color || C.red, 2.6)));
  if (d.key !== key) { d.key = key; d.obj.geometry.dispose(); const curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'catmullrom', 0.05); d.obj.geometry = new THREE.TubeGeometry(curve, Math.max(8, pts.length * 12), o.w ?? 0.25, 8); }
  const k = cl(o.k ?? 1), idx = d.obj.geometry.index; if (idx) d.obj.geometry.setDrawRange(0, Math.floor(idx.count * k / 6) * 6);
  setGlow(d.obj.material, o.color || C.red, (o.level ?? 1) * (k > 0 ? 1 : 0));
}
export function dim(ctx, id, a, b, o = {}) {
  const A = V(a), B = V(b), k = cl(o.k ?? 1), col = o.color || C.yellow;
  const d = dyn('dim:' + id, () => { const g = new THREE.Group(); const m = glowMat(col, 1.6); const bar = new THREE.Mesh(geo('dim-bar', () => new THREE.CylinderGeometry(1, 1, 1, 10)), m); const t1 = bar.clone(), t2 = bar.clone(); g.add(bar, t1, t2); g.userData = { bar, t1, t2, m }; return g; });
  const { bar, t1, t2, m } = d.obj.userData; setGlow(m, col, k > 0 ? 1 : 0);
  const w = o.w ?? 0.12, tick = (o.tick ?? 1.2) * sm(k * 2), up = V(o.up || [0, 1, 0]).normalize();
  const mid = A.clone().lerp(B, 0.5), dir = B.clone().sub(A), len = dir.length() * sm(k); dir.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  bar.position.copy(mid); bar.quaternion.copy(q); bar.scale.set(w, Math.max(0.001, len), w);
  const qt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
  const e1 = mid.clone().addScaledVector(dir, -len / 2), e2 = mid.clone().addScaledVector(dir, len / 2);
  [[t1, e1], [t2, e2]].forEach(([t, p]) => { t.position.copy(p); t.quaternion.copy(qt); t.scale.set(w, Math.max(0.001, tick * 2), w); });
}
export function ring(ctx, id, pos, o = {}) {
  const d = dyn('ring:' + id, () => new THREE.Mesh(geo('ring', () => new THREE.RingGeometry(0.92, 1, 64)), glowMat(o.color || C.yellow, 2)));
  const k = cl(o.k ?? 1), r = (o.r ?? 4) * (0.6 + 0.4 * sm(k));
  d.obj.position.copy(V(pos)); d.obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(o.normal || [0, 1, 0]).normalize()); d.obj.scale.setScalar(r);
  d.obj.material.side = THREE.DoubleSide; setGlow(d.obj.material, o.color || C.yellow, k);
}

// ═════════════════════════════ HUD ═════════════════════════════
function hudEl(id, make) { let e = W.hud[id]; if (!e) { e = W.hud[id] = make(); W.dom.appendChild(e); } W.hudUsed.add(id); return e; }
const _v = new THREE.Vector3();
function project(ctx, pos, cb) { ctx.after.push(() => { _v.copy(V(pos)).project(ctx.camera); cb((_v.x + 1) / 2 * 1080, (1 - _v.y) / 2 * 1920, _v.z < 1); }); }
const pop = (k) => { k = cl(k); return k <= 0 ? 0 : 1 + 0.18 * Math.sin(k * Math.PI) * (1 - k) * 2 - (1 - k) * (1 - k) * 0.6; };
export function chip(ctx, id, pos, value, unit, o = {}) {
  const e = hudEl('chip:' + id, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;transform-origin:50% 50%;display:flex;align-items:baseline;gap:8px;padding:14px 30px 18px 28px;border-radius:26px;background:rgba(22,24,29,0.9);box-shadow:inset 0 0 0 2px rgba(255,255,255,0.10),0 14px 36px rgba(0,0,0,0.45);white-space:nowrap'; d.innerHTML = '<span style="font-weight:900;letter-spacing:-2px;line-height:1"></span><span style="font-weight:800;line-height:1"></span>'; return d; });
  const k = cl(o.k ?? 1), size = o.size ?? 92, col = o.color || '#ffc414';
  e.firstChild.textContent = value; e.lastChild.textContent = unit || ''; e.firstChild.style.fontSize = size + 'px'; e.lastChild.style.fontSize = Math.round(size * 0.4) + 'px';
  e.firstChild.style.color = col; e.lastChild.style.color = col;
  project(ctx, pos, (x, y, vis) => { e.style.left = (x + (o.dx ?? 0)) + 'px'; e.style.top = (y + (o.dy ?? -90)) + 'px'; e.style.transform = `translate(-50%,-50%) scale(${pop(k).toFixed(3)})`; e.style.opacity = vis && k > 0 ? (o.alpha ?? 1) : 0; });
}
export function tag(ctx, id, pos, text, o = {}) {
  const e = hudEl('tag:' + id, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center'; d.innerHTML = '<div style="padding:12px 28px;border-radius:999px;background:rgba(255,255,255,0.96);color:#14161a;font-weight:800;font-size:40px;white-space:nowrap;display:flex;gap:14px;align-items:center;box-shadow:0 10px 28px rgba(0,0,0,0.35)"><i style="width:16px;height:16px;border-radius:50%;display:inline-block"></i><span></span></div><div style="width:3px;background:rgba(255,255,255,0.9)"></div>'; return d; });
  const k = cl(o.k ?? 1);
  e.firstChild.lastChild.textContent = text; e.firstChild.firstChild.style.background = o.color || C.yellow;
  e.lastChild.style.height = Math.max(0, -(o.dy ?? -120) - 30) * sm(k) + 'px';
  project(ctx, pos, (x, y, vis) => { e.style.left = (x + (o.dx ?? 0)) + 'px'; e.style.top = y + 'px'; e.firstChild.style.transform = `scale(${pop(k).toFixed(3)})`; e.style.opacity = vis && k > 0 ? (o.alpha ?? 1) : 0; });
}
export function big(ctx, id, text, o = {}) {
  const e = hudEl('big:' + id, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;width:1080px;text-align:center;color:#fff;font-weight:900;letter-spacing:-3px;line-height:1;text-shadow:0 10px 40px rgba(0,0,0,0.55)'; d.innerHTML = '<div></div><div style="font-weight:700;letter-spacing:0;margin-top:12px;color:#ffc414"></div>'; return d; });
  const k = cl(o.k ?? 1);
  e.style.top = (o.y ?? 1180) + 'px'; e.style.fontSize = (o.size ?? 150) + 'px'; e.style.opacity = k > 0 ? (o.alpha ?? 1) : 0; e.style.transform = `scale(${pop(k).toFixed(3)})`;
  e.firstChild.textContent = text; e.lastChild.textContent = o.sub || ''; e.lastChild.style.fontSize = Math.round((o.size ?? 150) * 0.3) + 'px';
}
export const fmt = (n, lang = 'pt') => Math.round(n).toLocaleString(lang === 'en' ? 'en-US' : 'de-DE');

// ═════════════════════════════ camera ═════════════════════════════
export function orbit(target, dist, az, el, fov = 30) {
  const T = V(target), a = az * DEG, e = el * DEG;
  return { pos: [T.x + Math.sin(a) * Math.cos(e) * dist, T.y + Math.sin(e) * dist, T.z + Math.cos(a) * Math.cos(e) * dist], target: [T.x, T.y, T.z], fov, near: Math.max(0.05, dist * 0.02), far: 6000 };
}
export function mixPose(a, b, k) { const m = (x, y) => x.map((v, i) => lp(v, y[i], k)); return { ...b, pos: m(a.pos, b.pos), target: m(a.target, b.target), fov: lp(a.fov ?? 30, b.fov ?? 30, k), near: Math.min(a.near ?? 0.05, b.near ?? 0.05) }; }
const nz = (x, s) => Math.sin(x * 1.13 + s) * 0.6 + Math.sin(x * 2.71 + s * 3.1) * 0.3 + Math.sin(x * 4.9 + s * 7.7) * 0.1;
export function drift(p, t, amp = 0.4) { return { ...p, pos: [p.pos[0] + nz(t * 0.9, 1) * amp, p.pos[1] + nz(t * 0.8, 2) * amp * 0.7, p.pos[2] + nz(t * 0.85, 3) * amp] }; }
export function push(p, k) { return { ...p, pos: p.pos.map((v, i) => lp(v, p.target[i], k)) }; }
