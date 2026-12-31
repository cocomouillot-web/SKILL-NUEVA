/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ sim.js · format "simulacion-3d" · LOW-POLY SYSTEM SIMULATION kit (stage3d) ═══════════════════
// A whole low-poly world in METRES that works like a system: a sunset highway with hundreds of cars that flow, brake and
// queue in waves, a roundabout where cars take turns, a stadium with thousands of tiny people (stands, waves, streams out of
// the gates), farmland, trees, lamp posts and a big sky. The explanation is shown as the system running, seen by a flying
// camera. Everything is a pure function of t. Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ──
//   import * as S from './kit/sim.js';
//   export default {
//     init(ctx, spec) { S.world(ctx); /* ctx.sfx(...) cues */ },
//     update(ctx, t, spec) {
//       if (!S.own(t, spec)) return;                      // only the beat that owns this frame drives the shared world
//       S.frame(ctx, t, { sky: 'sunset' });                // sky, sun, fog, lights, captions, hides last beat's crowd/roundabout
//       S.traffic(ctx, t, { lanes: S.jam('R') .concat(S.free('L')) });
//     },
//     camera(ctx, t, spec) { return S.chase(S.carPose(...), { back: 14, up: 5 }); },
//   };
//   reel.json: "captions": {"off": true, "keys": [...]}  (the kit draws its own captions; "keys" = words that get the box)
//
// ── WORLD (built once, shared by every beat; absolute coordinates, metres, +Y up) ──
//   Highway along Z at x = 0: right carriageway x > 0 drives toward -Z (you see tail lights), left carriageway x < 0 drives
//   toward +Z (headlights). 4 lanes a side, lane 0 next to the median. S.laneX(side, lane) → x. Lamp posts on the median.
//   S.PLACES = { highway: [0,0,0], roundabout: [x,0,z] (ring radius S.RING.r), stadium: [x,0,z] (pitch centre),
//                town: [x,0,z] }. Farmland, hedges, trees (green and blossom) everywhere else.
//
// ── PER FRAME (call inside update, after S.own) ──
//   S.frame(ctx, t, o)  o: { sky: 'sunset'|'day'|'dusk'|'night', sun: [azimuthDeg, elevDeg] (override), exposure, bloom,
//                            fog: [near, far], captions: true, capY: 330 }
//   S.traffic(ctx, t, o)  o: { lanes: [laneSpec...], z0: 320 (z where right-hand cars enter / left-hand cars leave),
//                              len: 2000 (length of the live strip), hero: heroSpec|null, lights: 1 (tail/head light level) }
//     laneSpec: { side: 'R'|'L', lane: 0..3, v: m/s | [[t, v], ...] (speed schedule, linear), gap: 8 (m between car fronts
//                 in a queue; trucks take 1.9 gaps), wave: 0..0.95 (stop-and-go depth), w: 0.9 (wave rate), k: 0.45 (phase
//                 step per car: the wave travels backwards along the queue), trucks: 0.08, seed, slot: {j, extra} (extra
//                 metres in front of car j: room for a car to merge in), hide: [j...] }
//     presets: S.jam(side, o) (4 queued lanes with a brake wave), S.free(side, o) (4 flowing lanes), S.lanes(side, o, [i...]).
//     S.carS(laneSpec, j, t) → distance along the strip of car j · S.carPose(laneSpec, j, t, o) → {x, y, z, yaw, v}
//     heroSpec: { from: {lane: laneSpec, j}, to: {lane: laneSpec, j: 6.5}, t: tChange, dur: 1.4, color: '#2f6bff', marker: 1 }
//               the hero replaces car j of `from` and, at t, slides into the gap behind car ceil(j) of `to`
//               (give `to` a slot {j: ceil(j), extra: gap}). S.heroPose(ctx, t, heroSpec) → {x, y, z, yaw, v}.
//   S.roundabout(ctx, t, o)  o: { n: 22, v: 9 | [[t, v]], wave: 0, w: 1.2, k: 1.1, hero: index|-1, lights: 1 }  cars on the ring.
//                            S.ringPose(o, i, t) → {x, y, z, yaw}.
//   S.crowd(ctx, t, o)  o.mode: 'stands' (tiers of seated fans; o.wave: {t0, speed deg/s, width deg} stands them up in a
//                       moving wave; o.from/o.to sector degrees) · 'flow' (streams of walkers leaving the stadium gates;
//                       o.v, o.wave, o.gates, o.len) · 'square' (a dense crowd milling on the plaza; o.n, o.r).
//                       o.n caps the count, o.tint: [hex...] shirt palette, o.hi: index set to highlight in o.hiColor.
//   S.light(ctx, id, worldPos, o)  a glow sprite (bloom) at a point: o { color, size, alpha }.
//
// ── CAMERA ──  every helper returns a stage3d pose {pos, target, fov}
//   S.chase(p, {back: 12, up: 4.5, side: 0, ahead: 30, lift: 1, fov: 38})   behind a car pose (from carPose/heroPose)
//   S.drone(center, {dist, az, el, fov})      orbit-style view of a point (az 0 = looking toward -Z)
//   S.top(center, {h, az, fov})               straight-down (slightly tilted) view, for the roundabout / patterns
//   S.fly(keys, t)                            Catmull-Rom flight through [[t, pose], ...] (no stops) · S.add(pose, drift)
//   Always keep moving: add S.drift(pose, t, amp).
//
// ── HUD (DOM, immediate mode: call every frame you want it) ──
//   S.chip(ctx, id, text, {x: 540, y: 1300, color: '#ff4d4d', alpha, size: 40})  white pill with a coloured dot
//   S.tag(ctx, id, worldPos, text, {color, alpha, dy: -70})                    pill pinned above a 3D point, with a stem
//   S.big(ctx, id, text, {y: 820, size: 170, alpha, color, sub})                  big number / word in the middle of the sky
//   S.meter(ctx, id, k, {label, y, color, alpha})                                 a thin progress bar (0..1) with a label
//   S.fmt(n, lang) '1.250' (pt/es) or '1,250' (en).
//
// ── CAPTIONS ── automatic: white Figtree on the sky (y ≈ 330), groups of up to 4 words a line and 2 lines; the word being
//   said is bright white, said words dim, the first key word (reel.json captions.keys) of a group gets a soft white box.
//   Groups never cross a beat cut. S.capStyle = { y, size, said, keys: [...] } overrides (set it in a scene's init). o.captions false in S.frame hides them.
//
// ── PALETTE ── S.C = { route: '#2f6bff' (you / the hero), stop: '#ff3d3d', go: '#33d17a', warn: '#ffb020', ink: '#16131f' }
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lp = (a, b, k) => a + (b - a) * k;
const sm = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
const hs = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const C = { route: '#2f6bff', stop: '#ff3d3d', go: '#33d17a', warn: '#ffb020', ink: '#16131f', white: '#ffffff' };
export const LANE_W = 3.6, MED = 1.6, NL = 4;
export const laneX = (side, lane) => (side === 'L' ? -1 : 1) * (MED + LANE_W * (lane + 0.5));
export const RING = { r: 30, w: 9 };
export const PLACES = { highway: [0, 0, 0], roundabout: [260, 0, -420], stadium: [-330, 0, -520], town: [300, 0, -900] };
export const STAND = { r0: 66, r1: 104, h: 26 };

let W = null;            // the shared world (one per page)
export const capStyle = {};

// ═════════════════════════════ materials / geometry helpers ═════════════════════════════
const flat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: o.r ?? 0.85, metalness: o.m ?? 0, ...o.extra });
const glowMat = (color) => { const m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); return m; };
function box(w, h, d, x = 0, y = 0, z = 0) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; }
function tint(g, hex) { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
function merge(list) { return mergeGeometries(list.map((g) => g.index ? g.toNonIndexed() : g), false); }
function inst(geo, mat, n, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = shadow; m.receiveShadow = false; m.frustumCulled = false; m.count = 0; return m; }
const _o = new THREE.Object3D(), _c = new THREE.Color();
function put(mesh, i, x, y, z, yaw = 0, sx = 1, sy = 1, sz = 1) { _o.position.set(x, y, z); _o.rotation.set(0, yaw, 0); _o.scale.set(sx, sy, sz); _o.updateMatrix(); mesh.setMatrixAt(i, _o.matrix); }

// ═════════════════════════════ sky presets ═════════════════════════════
const SKIES = {
  sunset: { top: '#2e2a78', mid: '#7d4fa6', low: '#ee7a74', hor: '#ffb27a', sun: [0, 6], sunCol: '#fff1c8', glow: '#ffb070', key: ['#ffb27a', 2.6], hemi: ['#9c8ad0', '#5e4a36', 0.95], fog: '#e6a58c', exp: 1.0, bloom: 0.42, lamps: 1, stars: 0, ground: 0.92 },
  dusk:   { top: '#1f2552', mid: '#4b3c86', low: '#c06890', hor: '#f29a7a', sun: [0, -2], sunCol: '#ffd9b0', glow: '#ff8a6a', key: ['#ff9e80', 1.3], hemi: ['#6a68b0', '#3a2f3a', 0.85], fog: '#a56a8a', exp: 1.05, bloom: 0.5, lamps: 1, stars: 0.35, ground: 0.75 },
  day:    { top: '#2f66bf', mid: '#5f98dc', low: '#9cc3ea', hor: '#d6e5ef', sun: [-35, 38], sunCol: '#ffffff', glow: '#fff6dc', key: ['#fff1dc', 2.9], hemi: ['#cfe1f7', '#b7a98a', 1.05], fog: '#cfdde8', exp: 1.0, bloom: 0.3, lamps: 0, stars: 0, ground: 1 },
  night:  { top: '#05081a', mid: '#0d1636', low: '#1d2a55', hor: '#2c3a66', sun: [30, 30], sunCol: '#dfe7ff', glow: '#7f9cff', key: ['#8fa6ff', 0.55], hemi: ['#3a4a86', '#0e0f18', 0.6], fog: '#1a2346', exp: 1.15, bloom: 0.6, lamps: 1, stars: 1, ground: 0.6 },
};

function makeSky(scene) {
  const geo = new THREE.SphereGeometry(3200, 48, 24);
  const uni = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, hor: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0, 0.1, -1) }, sunCol: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, stars: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: true,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position + cameraPosition, 1.0); }',
    fragmentShader: `uniform vec3 top, mid, low, hor, sunCol, glow; uniform vec3 sunDir; uniform float stars; varying vec3 vD;
      float h31(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){ float y = vD.y; vec3 c;
        if (y < 0.0) c = hor; else if (y < 0.035) c = mix(hor, low, y / 0.035); else if (y < 0.13) c = mix(low, mid, (y - 0.035) / 0.095); else c = mix(mid, top, clamp((y - 0.13) / 0.3, 0.0, 1.0));
        float d = max(dot(normalize(vD), normalize(sunDir)), 0.0);
        c += glow * (pow(d, 6.0) * 0.32 + pow(d, 90.0) * 0.35) * smoothstep(-0.05, 0.05, y + 0.02);
        c = mix(c, sunCol * 1.35, smoothstep(0.99945, 0.99975, d));
        float band = smoothstep(0.0, 0.015, y) * (1.0 - smoothstep(0.12, 0.3, y));
        c += glow * 0.08 * band * (0.5 + 0.5 * sin(vD.x * 9.0 + vD.z * 4.0));
        if (stars > 0.0) { vec3 q = floor(vD * 420.0); float s = step(0.9965, h31(q)); c += vec3(s) * stars * smoothstep(0.05, 0.3, y) * 0.9; }
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = -10; scene.add(m);
  return { mesh: m, uni };
}

// a canvas texture of the dashed / solid lane markings for one carriageway, tiled along Z
function roadTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  // across: shoulder 2.6 m | 4 lanes | median edge  → mapped 0..1 over the carriageway width
  const total = 2.6 + NL * LANE_W + 0.8, px = (m) => (m / total) * 256;
  g.fillStyle = '#505259'; g.fillRect(0, 0, 256, 512);
  const R = rng(9); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + R() * 0.035})`; g.fillRect(R() * 256, R() * 512, 1 + R() * 2, 1 + R() * 3); }
  g.fillStyle = '#f2f0ea';
  g.fillRect(px(0.8 - 0.08), 0, px(0.16), 512);                       // inner edge line (median side)
  g.fillRect(px(0.8 + NL * LANE_W - 0.08), 0, px(0.18), 512);          // outer edge line
  for (let l = 1; l < NL; l++) { const x = px(0.8 + l * LANE_W - 0.07); g.fillRect(x, 0, px(0.14), 170); }   // dashes 1/3 of the tile
  // wheel tracks
  for (let l = 0; l < NL; l++) for (const o of [0.9, 2.7]) { g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(px(0.8 + l * LANE_W + o - 0.35), 0, px(0.7), 512); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8;
  return { tx, total };
}

function fieldTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 64; i += 8) { g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(0, i, 64, 3); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, i + 4, 64, 2); }
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  return tx;
}

// ═════════════════════════════ the world ═════════════════════════════
export function world(ctx) {
  if (W) return W;
  const { scene } = ctx;
  W = { ctx, hud: {}, hudUsed: new Set(), lightSprites: {}, owner: null };
  ctx.key.shadow.mapSize.set(4096, 4096);
  W.sky = makeSky(scene);
  const G = W.group = new THREE.Group(); G.name = 'sim-world'; scene.add(G);

  // ground
  const groundMat = flat('#8a8a52', { r: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true; G.add(ground);
  W.groundMat = groundMat;

  // fields: big patchwork of crop rectangles with row stripes (instanced, tinted)
  {
    const ftx = fieldTexture();
    const fmat = new THREE.MeshStandardMaterial({ map: ftx, roughness: 1, flatShading: true });
    const fgeo = new THREE.PlaneGeometry(1, 1); fgeo.rotateX(-Math.PI / 2);
    const cols = ['#7d8a3c', '#99923f', '#b39a4f', '#6f7f3a', '#a8813f', '#88913f', '#5f7a3a', '#c2a25a', '#8c6d3a'];
    const R = rng(21), list = [];
    for (let gx = -2400; gx < 2400; gx += 120) for (let gz = -3400; gz < 900; gz += 110) {
      const w = 90 + R() * 120, d = 70 + R() * 120, x = gx + R() * 40, z = gz + R() * 40;
      if (Math.abs(x) - w / 2 < 26) continue;                                     // keep the highway verge clear
      if (near(x, z, PLACES.roundabout, 190) || near(x, z, PLACES.stadium, 300)) continue;
      list.push([x, z, w, d, cols[(R() * cols.length) | 0], R() < 0.5 ? 0 : Math.PI / 2]);
    }
    const m = inst(fgeo, fmat, list.length, false); m.receiveShadow = true; m.count = list.length;
    list.forEach(([x, z, w, d, col, rot], i) => { _o.position.set(x, 0.02, z); _o.rotation.set(0, rot, 0); _o.scale.set(rot ? d : w, 1, rot ? w : d); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); m.setColorAt(i, _c.set(col)); });
    ftx.repeat.set(1, 1); fmat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = (instanceMatrix * vec4(position,1.0)).xz * 0.03;\n#endif'); };
    G.add(m); W.fields = m;
  }

  // highway: two carriageways, median barrier, verges, guard rails
  {
    const { tx, total } = roadTexture(), L = 4200, z0 = 600;
    for (const side of ['R', 'L']) {
      const t2 = tx.clone(); t2.needsUpdate = true; t2.repeat.set(1, L / 36);
      const mat = new THREE.MeshStandardMaterial({ map: t2, roughness: 0.9, flatShading: true });
      const g = new THREE.PlaneGeometry(total, L); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true;
      const cx = (MED - 0.8 + total / 2) * (side === 'R' ? 1 : -1);
      m.position.set(cx, 0.03, z0 - L / 2); if (side === 'L') m.rotation.y = Math.PI; G.add(m);
    }
    const conc = flat('#c9c4bc'), rail = flat('#aab0b8', { m: 0.3, r: 0.5 });
    const med = new THREE.Mesh(box(0.7, 0.9, L, 0, 0.45, z0 - L / 2), conc); med.castShadow = true; med.receiveShadow = true; G.add(med);
    const medTop = new THREE.Mesh(box(2.2, 0.06, L, 0, 0.04, z0 - L / 2), flat('#8f8a80')); medTop.receiveShadow = true; G.add(medTop);
    for (const s of [1, -1]) {
      const xr = s * (MED + NL * LANE_W + 2.4);
      const r1 = new THREE.Mesh(box(0.25, 0.32, L, xr, 0.75, z0 - L / 2), rail); r1.castShadow = true; G.add(r1);
      const verge = new THREE.Mesh(box(9, 0.05, L, s * (MED + NL * LANE_W + 7.5), 0.0, z0 - L / 2), flat('#9a8a5c', { r: 1 })); verge.receiveShadow = true; G.add(verge);
    }
    // rail posts
    const pg = box(0.16, 0.8, 0.16, 0, 0.4, 0), posts = inst(pg, rail, 2 * Math.ceil(L / 8), false);
    let k = 0; for (let z = z0; z > z0 - L; z -= 8) for (const s of [1, -1]) put(posts, k++, s * (MED + NL * LANE_W + 2.4), 0, z);
    posts.count = k; G.add(posts);
    // lamp posts on the median: pole + two arms + two heads (heads glow)
    const poleG = merge([new THREE.CylinderGeometry(0.16, 0.24, 12, 6).translate(0, 6, 0), box(5.6, 0.18, 0.18, 0, 11.9, 0), box(0.18, 0.7, 0.18, 2.75, 11.6, 0), box(0.18, 0.7, 0.18, -2.75, 11.6, 0)]);
    const headG = merge([box(1.3, 0.22, 0.55, 2.95, 11.75, 0), box(1.3, 0.22, 0.55, -2.95, 11.75, 0)]);
    const n = Math.ceil(L / 46);
    const poles = inst(poleG, flat('#7d8088', { m: 0.4, r: 0.5 }), n, true), heads = inst(headG, glowMat('#ffffff'), n, false);
    for (let i = 0; i < n; i++) { const z = z0 - 20 - i * 46; put(poles, i, 0, 0, z); put(heads, i, 0, 0, z); }
    poles.count = heads.count = n; G.add(poles, heads); W.lampHeads = heads; W.lampN = n;
    // overhead gantry (a sign bridge) every ~700 m
    const gan = flat('#6f747c', { m: 0.4, r: 0.5 });
    for (const z of [-260, -980, -1700]) {
      const gg = new THREE.Group(); gg.position.z = z;
      for (const s of [1, -1]) { const p = new THREE.Mesh(box(0.5, 8, 0.5, s * (MED + NL * LANE_W + 2.0), 4, 0), gan); p.castShadow = true; gg.add(p); }
      const beam = new THREE.Mesh(box(2 * (MED + NL * LANE_W + 2.0), 0.7, 0.7, 0, 7.8, 0), gan); beam.castShadow = true; gg.add(beam);
      for (const s of [1, -1]) { const sg = new THREE.Mesh(box(7.5, 2.6, 0.25, s * 8.5, 9.2, 0), flat('#2d6b4f')); sg.castShadow = true; gg.add(sg); const st = new THREE.Mesh(box(6.6, 0.18, 0.27, s * 8.5, 9.6, 0.01), flat('#e8e8e0')); gg.add(st); const st2 = new THREE.Mesh(box(4.4, 0.18, 0.27, s * 8.5 - 1, 8.9, 0.01), flat('#e8e8e0')); gg.add(st2); }
      G.add(gg);
    }
  }

  // trees (green rounds, blossom pinks, a few cones), hedges along fields
  {
    const trunk = box(0.35, 2.2, 0.35, 0, 1.1, 0);
    const crownR = new THREE.IcosahedronGeometry(2.4, 0).translate(0, 3.9, 0);
    const coneG = new THREE.ConeGeometry(1.9, 5.5, 6).translate(0, 4.6, 0);
    const R = rng(33), pts = [];
    const addTree = (x, z, kind) => pts.push([x, z, kind, 0.7 + R() * 0.7, R() * TAU]);
    for (let i = 0; i < 1400; i++) { const x = (R() - 0.5) * 3600, z = 700 - R() * 3800; if (Math.abs(x) < 30 || near(x, z, PLACES.roundabout, RING.r + 22) || near(x, z, PLACES.stadium, STAND.r1 + 30)) continue; if (R() < 0.55) addTree(x, z, R() < 0.25 ? 1 : R() < 0.2 ? 2 : 0); }
    for (let i = 0; i < 70; i++) { const a = (i / 70) * TAU, r = RING.r + 22 + R() * 30; addTree(PLACES.roundabout[0] + Math.cos(a) * r, PLACES.roundabout[2] + Math.sin(a) * r, R() < 0.45 ? 1 : 0); }
    for (let z = 500; z > -2400; z -= 34 + R() * 30) for (const s of [1, -1]) if (R() < 0.55) addTree(s * (30 + R() * 22), z, R() < 0.2 ? 1 : 0);
    const n = pts.length;
    const trunks = inst(trunk, flat('#6b4a33'), n), crowns = inst(crownR, new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }), n), cones = inst(coneG, flat('#3f6b3a'), n);
    let a = 0, b = 0;
    pts.forEach(([x, z, kind, s, r], i) => {
      put(trunks, i, x, 0, z, r, s, s, s);
      if (kind === 2) put(cones, b++, x, 0, z, r, s, s * 1.1, s);
      else { put(crowns, a, x, 0, z, r, s * 1.05, s * 0.9, s); crowns.setColorAt(a, _c.set(kind === 1 ? ['#f2a8c4', '#eab3d0', '#f5c0cf'][(i % 3)] : ['#4f8a3e', '#5f9a45', '#3f7a3a', '#6c9c48'][(i % 4)])); a++; }
    });
    trunks.count = n; crowns.count = a; cones.count = b; G.add(trunks, crowns, cones);
  }

  // farm houses scattered (white walls, terracotta roofs)
  {
    const R = rng(44), houses = [];
    for (let i = 0; i < 70; i++) { const x = (R() < 0.5 ? -1 : 1) * (60 + R() * 1100), z = 400 - R() * 3000; if (near(x, z, PLACES.roundabout, 90) || near(x, z, PLACES.stadium, 170)) continue; houses.push([x, z, R() * TAU, 0.8 + R() * 0.6]); }
    const wall = merge([box(9, 4.2, 7, 0, 2.1, 0)]), roof = new THREE.CylinderGeometry(0.01, 6.6, 3.2, 4, 1).rotateY(Math.PI / 4).scale(1.1, 1, 0.85).translate(0, 5.8, 0);
    const wm = inst(wall, flat('#efe8de'), houses.length), rm = inst(roof, flat('#c45a3c'), houses.length);
    houses.forEach(([x, z, r, s], i) => { put(wm, i, x, 0, z, r, s, s, s); put(rm, i, x, 0, z, r, s, s, s); });
    wm.count = rm.count = houses.length; wm.receiveShadow = true; G.add(wm, rm);
  }

  buildRoundabout(G);
  buildStadium(G);
  buildVehicles(G);
  buildPeople(G);

  // glow sprites (lamps of stadium, custom lights)
  W.glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; })();

  buildDom(ctx);
  return W;
}
const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[2]) < r;

// ═════════════════════════════ roundabout ═════════════════════════════
function buildRoundabout(G) {
  const [cx, , cz] = PLACES.roundabout, g = new THREE.Group(); g.position.set(cx, 0, cz); G.add(g);
  const asph = flat('#4b4d55', { r: 0.95 }), curb = flat('#d9d4cc'), grass = flat('#5f9440', { r: 1 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(RING.r - RING.w / 2, RING.r + RING.w / 2, 72, 1).rotateX(-Math.PI / 2), asph); ring.position.y = 0.04; ring.receiveShadow = true; g.add(ring);
  const isl = new THREE.Mesh(new THREE.CylinderGeometry(RING.r - RING.w / 2 - 0.3, RING.r - RING.w / 2, 0.45, 48), grass); isl.position.y = 0.22; isl.receiveShadow = true; g.add(isl);
  const c1 = new THREE.Mesh(new THREE.TorusGeometry(RING.r - RING.w / 2, 0.35, 4, 72).rotateX(Math.PI / 2), curb); c1.position.y = 0.3; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.TorusGeometry(RING.r + RING.w / 2 + 0.3, 0.35, 4, 72).rotateX(Math.PI / 2), curb); c2.position.y = 0.2; g.add(c2);
  // dashed lane line on the ring
  const dashes = inst(box(0.25, 0.04, 2.2, 0, 0.07, 0), flat('#efeee8'), 48, false);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; put(dashes, i, Math.cos(a) * RING.r, 0, Math.sin(a) * RING.r, -a); }
  dashes.count = 48; g.add(dashes);
  // four approach roads + a pale plaza square around
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(95, 40).rotateX(-Math.PI / 2), flat('#d8cdb8', { r: 1 })); plaza.position.y = 0.03; plaza.receiveShadow = true; g.add(plaza);
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(9, 260).rotateX(-Math.PI / 2), asph); r.position.y = 0.035; r.rotation.y = k * Math.PI / 2; r.position.x = Math.cos(k * Math.PI / 2) * (RING.r + 130) * (k % 2 ? 0 : 1); r.position.z = Math.sin(k * Math.PI / 2) * (RING.r + 130); r.receiveShadow = true; if (k % 2 === 0) { r.rotation.y = Math.PI / 2; r.position.set((k ? -1 : 1) * (RING.r + 130), 0.035, 0); } else r.position.set(0, 0.035, (k === 1 ? 1 : -1) * (RING.r + 130)); g.add(r); }
  // a small tree group and a sign on the island
  for (let i = 0; i < 5; i++) { const a = i * 1.3; const t = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6 + (i % 2), 0), flat(i % 2 ? '#f2a8c4' : '#4f8a3e')); t.position.set(Math.cos(a) * 9, 4.4, Math.sin(a) * 9); t.castShadow = true; g.add(t); const tr = new THREE.Mesh(box(0.4, 2.6, 0.4), flat('#6b4a33')); tr.position.set(Math.cos(a) * 9, 1.6, Math.sin(a) * 9); g.add(tr); }
  W.ringGroup = g;
}

// ═════════════════════════════ stadium ═════════════════════════════
function buildStadium(G) {
  const [cx, , cz] = PLACES.stadium, g = new THREE.Group(); g.position.set(cx, 0, cz); G.add(g);
  // stepped bowl (lathe of a stair profile), low poly
  const pr = [], steps = 16;
  pr.push(new THREE.Vector2(STAND.r0 - 1, 0));
  for (let i = 0; i <= steps; i++) { const r = lp(STAND.r0, STAND.r1, i / steps), y = lp(1.2, STAND.h, i / steps); pr.push(new THREE.Vector2(r, y)); pr.push(new THREE.Vector2(r + (STAND.r1 - STAND.r0) / steps, y)); }
  pr.push(new THREE.Vector2(STAND.r1 + 2.5, STAND.h + 4)); pr.push(new THREE.Vector2(STAND.r1 + 4, STAND.h + 4)); pr.push(new THREE.Vector2(STAND.r1 + 4, 0));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(pr, 64), new THREE.MeshStandardMaterial({ color: '#b9b4ad', flatShading: true, roughness: 0.9, side: THREE.DoubleSide }));
  bowl.castShadow = true; bowl.receiveShadow = true; g.add(bowl);
  // coloured outer facade bands
  const fac = new THREE.Mesh(new THREE.CylinderGeometry(STAND.r1 + 4.05, STAND.r1 + 4.05, 6, 64, 1, true), flat('#c84a3c')); fac.position.y = STAND.h - 1; g.add(fac);
  const fac2 = new THREE.Mesh(new THREE.CylinderGeometry(STAND.r1 + 4.1, STAND.r1 + 4.1, 2, 64, 1, true), flat('#f1ece4')); fac2.position.y = STAND.h + 3; g.add(fac2);
  // gates: dark arches around the outside
  const ribs = inst(box(2.2, STAND.h + 4, 1.6, 0, (STAND.h + 4) / 2, 0), flat('#ece6dc'), 48, true);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU + TAU / 96; put(ribs, i, Math.cos(a) * (STAND.r1 + 4.3), 0, Math.sin(a) * (STAND.r1 + 4.3), -a + Math.PI / 2); }
  ribs.count = 48; g.add(ribs);
  const wins = inst(box(3.4, 1.6, 0.4, 0, 0, 0), glowMat('#ffffff'), 96, false);
  for (let i = 0; i < 96; i++) { const a = (Math.floor(i / 2) / 48) * TAU, y = i % 2 ? 9 : 14.5; put(wins, i, Math.cos(a) * (STAND.r1 + 4.2), y, Math.sin(a) * (STAND.r1 + 4.2), -a + Math.PI / 2); wins.setColorAt(i, _c.set('#ffd9a0').multiplyScalar(i % 3 ? 0.55 : 1.4)); }
  wins.count = 96; g.add(wins);
  const gates = inst(box(7, 6, 1.2, 0, 3, 0), flat('#2a2630'), 12, false);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; put(gates, i, Math.cos(a) * (STAND.r1 + 4.2), 0, Math.sin(a) * (STAND.r1 + 4.2), -a + Math.PI / 2); }
  gates.count = 12; g.add(gates);
  // pitch with lines (canvas)
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const p = c.getContext('2d');
  for (let i = 0; i < 10; i++) { p.fillStyle = i % 2 ? '#3f9a4a' : '#47a653'; p.fillRect(i * 51.2, 0, 51.2, 320); }
  p.strokeStyle = 'rgba(255,255,255,.9)'; p.lineWidth = 3; p.strokeRect(16, 16, 480, 288); p.beginPath(); p.moveTo(256, 16); p.lineTo(256, 304); p.stroke(); p.beginPath(); p.arc(256, 160, 40, 0, TAU); p.stroke(); p.strokeRect(16, 90, 62, 140); p.strokeRect(434, 90, 62, 140);
  const ptx = new THREE.CanvasTexture(c); ptx.colorSpace = THREE.SRGBColorSpace; ptx.anisotropy = 8;
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(105, 66).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: ptx, roughness: 1 })); pitch.position.y = 0.2; pitch.receiveShadow = true; g.add(pitch);
  const surr = new THREE.Mesh(new THREE.CircleGeometry(STAND.r0, 48).rotateX(-Math.PI / 2), flat('#3b8a45')); surr.position.y = 0.1; surr.receiveShadow = true; g.add(surr);
  // floodlight towers
  const tw = flat('#7d8088', { m: 0.4, r: 0.5 }); W.flood = [];
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4, r = STAND.r1 + 8; const t = new THREE.Mesh(box(1.2, 52, 1.2, 0, 26, 0), tw); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); t.castShadow = true; g.add(t); const hd = new THREE.Mesh(box(8, 4, 1, 0, 53, 0), glowMat('#ffffff')); hd.position.copy(t.position); hd.rotation.y = -a + Math.PI / 2; g.add(hd); W.flood.push(hd); }
  // plaza outside with paths
  const plaza = new THREE.Mesh(new THREE.RingGeometry(STAND.r1 + 3, STAND.r1 + 80, 48).rotateX(-Math.PI / 2), flat('#d6c9b0', { r: 1 })); plaza.position.y = 0.05; plaza.receiveShadow = true; g.add(plaza);
  W.stadiumGroup = g;
}

// ═════════════════════════════ vehicles ═════════════════════════════
const CAR_COLS = ['#f4f4f2', '#d9dde3', '#2b2f38', '#9aa2ad', '#c83a3a', '#f0c53a', '#5a6f8f', '#e9e4da', '#3e7a5a', '#b6553a', '#f4f4f2', '#7b8494', '#26303f', '#e2d3b6'];
const MAXV = 2600, MAXR = 64;
function carGeos() {
  // low-poly sedan: body slab + cabin with sloped glass (all boxes) · lights as separate meshes
  const body = merge([box(1.86, 0.62, 4.4, 0, 0.62, 0), box(1.7, 0.18, 4.2, 0, 0.24, 0)]);
  const cabin = new THREE.BoxGeometry(1.6, 0.62, 2.2); { const p = cabin.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * 0.78 + (p.getZ(i) > 0 ? -0.05 : 0.1)); p.setX(i, p.getX(i) * 0.9); } } cabin.translate(0, 1.24, 0.15); }
  const tail = merge([box(0.5, 0.18, 0.06, 0.62, 0.76, 2.21), box(0.5, 0.18, 0.06, -0.62, 0.76, 2.21)]);
  const head = merge([box(0.42, 0.16, 0.06, 0.6, 0.72, -2.21), box(0.42, 0.16, 0.06, -0.6, 0.72, -2.21)]);
  const truck = merge([box(2.4, 2.9, 9.2, 0, 2.15, 1.8), box(2.3, 2.1, 2.4, 0, 1.55, -4.3), box(2.2, 0.5, 11, 0, 0.45, 0.6)]);
  const tTail = merge([box(0.4, 0.2, 0.06, 0.95, 0.85, 6.42), box(0.4, 0.2, 0.06, -0.95, 0.85, 6.42)]);
  return { body, cabin, tail, head, truck, tTail };
}
function buildVehicles(G) {
  const g = carGeos();
  const paint = new THREE.MeshLambertMaterial({ flatShading: true });
  const glass = new THREE.MeshLambertMaterial({ color: '#3a4357', flatShading: true });
  const V = W.V = {
    body: inst(g.body, paint, MAXV), cabin: inst(g.cabin, glass, MAXV), tail: inst(g.tail, glowMat('#ffffff'), MAXV, false), head: inst(g.head, glowMat('#ffffff'), MAXV, false),
    truck: inst(g.truck, new THREE.MeshLambertMaterial({ flatShading: true }), 400), tTail: inst(g.tTail, glowMat('#ffffff'), 400, false),
  };
  for (const k in V) G.add(V[k]);
  // ring cars (separate pool so the roundabout and highway can share a frame)
  const RG = W.RG = { body: inst(g.body, paint.clone(), MAXR), cabin: inst(g.cabin, glass, MAXR), tail: inst(g.tail, glowMat('#ffffff'), MAXR, false), head: inst(g.head, glowMat('#ffffff'), MAXR, false) };
  for (const k in RG) G.add(RG[k]);
  // the hero: same shape, own material, a soft disc marker and a floating chevron
  const hero = new THREE.Group();
  const hb = new THREE.Mesh(g.body, new THREE.MeshLambertMaterial({ color: C.route, flatShading: true })); hb.castShadow = true;
  const hc = new THREE.Mesh(g.cabin, glass); hc.castShadow = true;
  const ht = new THREE.Mesh(g.tail, glowMat('#ff2a2a'));
  const disc = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.8, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8fb4ff', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false }));
  disc.position.y = 0.1;
  const chev = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.95, 3).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#9fbfff' })); chev.position.y = 3.6;
  hero.add(hb, hc, ht, disc, chev); hero.visible = false; G.add(hero);
  W.hero = { group: hero, body: hb, tail: ht, disc, chev };
}

// ═════════════════════════════ people ═════════════════════════════
const MAXP = 4600; let SHIRTS_I = [];
const SHIRTS = ['#d94a4a', '#f2f2f0', '#3b6fd8', '#f0c43a', '#3fa35f', '#8e5ad0', '#f07f3a', '#e05a8a', '#2e3446', '#5fc4d8'];
function buildPeople(G) {
  const torso = new THREE.CylinderGeometry(0.22, 0.28, 0.72, 6).translate(0, 1.12, 0);
  const legs = merge([box(0.15, 0.78, 0.18, 0.11, 0.39, 0), box(0.15, 0.78, 0.18, -0.11, 0.39, 0)]);
  const head = new THREE.IcosahedronGeometry(0.17, 0).translate(0, 1.64, 0);
  const arms = merge([box(0.1, 0.6, 0.12, 0.33, 1.15, 0), box(0.1, 0.6, 0.12, -0.33, 1.15, 0)]);
  const armsUp = merge([box(0.1, 0.62, 0.12, 0.3, 1.75, 0).rotateZ(0), box(0.1, 0.62, 0.12, -0.3, 1.75, 0)]);
  const P = W.P = {
    torso: inst(torso, flat('#ffffff', { r: 0.8 }), MAXP), legs: inst(legs, flat('#2d3140'), MAXP), head: inst(head, flat('#f0c8a0'), MAXP),
    arms: inst(arms, flat('#ffffff'), MAXP), up: inst(armsUp, flat('#ffffff'), MAXP),
  };
  const skins = ['#f1c9a5', '#d9a77f', '#a8744f', '#7a5236', '#f5d6b8'];
  const R = rng(55);
  for (let i = 0; i < MAXP; i++) { const s = SHIRTS[(R() * SHIRTS.length) | 0]; SHIRTS_I[i] = s; P.torso.setColorAt(i, _c.set(s)); P.arms.setColorAt(i, _c.set(s)); P.up.setColorAt(i, _c.set(s)); P.head.setColorAt(i, _c.set(skins[(R() * skins.length) | 0])); P.legs.setColorAt(i, _c.set(R() < 0.6 ? '#2d3140' : R() < 0.5 ? '#4a5a7a' : '#6b5a48')); }
  for (const k in P) { P[k].castShadow = true; G.add(P[k]); }
  W.pTint = null;
}

// ═════════════════════════════ DOM: captions + HUD ═════════════════════════════
function buildDom(ctx) {
  const stage = document.getElementById('stage') || document.body;
  const root = document.createElement('div');
  root.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;font-family:Figtree, Inter, Fallback, sans-serif';
  stage.appendChild(root); W.dom = root;
  const cap = document.createElement('div');
  cap.style.cssText = 'position:absolute;left:110px;width:860px;display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;column-gap:0;row-gap:2px;color:#fff;letter-spacing:-0.4px;line-height:1.1;text-align:center';
  cap.dir = 'auto'; root.appendChild(cap); W.cap = cap;
  W.capGroups = null;
}

function capGroups(ctx) {
  const words = ctx.words || [], cuts = (ctx.PLAN || []).map((b) => b.t0).filter((x) => x > 0);
  const keys = new Set([...((ctx.reel.captions || {}).keys || []), ...(capStyle.keys || [])].map((k) => String(k).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '')));
  const groups = []; let cur = [], chars = 0;
  const flush = () => { if (cur.length) groups.push(cur); cur = []; chars = 0; };
  words.forEach((w, i) => {
    const cutBefore = cur.length && cuts.some((c) => c > cur[cur.length - 1].s + 0.01 && c <= w.s + 0.02);
    const pause = cur.length && w.s - cur[cur.length - 1].e > 0.35;
    if (cutBefore || pause || cur.length >= 7 || chars + w.w.length > 30) flush();
    cur.push({ w: String(w.w).replace(/[—–]/g, '-'), s: w.s, e: w.e, key: keys.has(String(w.w).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '')) });
    chars += w.w.length + 1;
    if (/[.!?;:]["”']?$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 3)) flush();
  });
  flush();
  // one key box per group; the group shows from its first word - 0.12 to the next group's first word - 0.06
  return groups.map((g, i) => { let boxed = false; g.forEach((w) => { if (w.key && !boxed) boxed = true; else w.key = false; }); const nx = groups[i + 1]; return { words: g, t0: g[0].s - 0.12, t1: nx ? nx[0].s - 0.06 : g[g.length - 1].e + 1.5 }; });
}

function drawCaptions(ctx, t, o) {
  if (!W.capGroups) W.capGroups = capGroups(ctx);
  const cap = W.cap, st = { y: 330, size: 60, said: 'rgba(255,255,255,0.74)', ...capStyle, ...(o.capY ? { y: o.capY } : {}) };
  const g = o.captions === false ? null : W.capGroups.find((x) => t >= x.t0 && t < x.t1);
  if (!g) { cap.style.opacity = 0; W.capKey = ''; return; }
  cap.style.opacity = 1; cap.style.top = st.y + 'px'; cap.style.fontSize = st.size + 'px';
  const key = g.t0.toFixed(3);
  if (W.capKey !== key) {
    W.capKey = key; cap.innerHTML = '';
    g.words.forEach((w) => { const s = document.createElement('span'); s.textContent = w.w; s.style.cssText = 'display:inline-block;margin:0 0.13em;padding:0 0.12em;border-radius:12px;position:relative;white-space:nowrap'; cap.appendChild(s); w.el = s; });
  }
  g.words.forEach((w) => {
    const el = w.el; if (!el) return;
    const k = cl((t - (w.s - 0.08)) / 0.16), cur = t >= w.s - 0.08 && t < w.e + 0.05;
    el.style.opacity = k <= 0 ? 0 : 1;
    el.style.transform = `translateY(${(1 - sm(k)) * 14}px) scale(${1 + (cur ? 0.04 * (1 - cl((t - w.s) / 0.25)) : 0)})`;
    el.style.color = cur || t < w.s ? '#ffffff' : st.said;
    el.style.fontWeight = cur ? 800 : 600;
    el.style.textShadow = '0 2px 4px rgba(30,10,50,0.35), 0 4px 22px rgba(30,10,50,0.55)';
    if (w.key && t >= w.s - 0.05) { el.style.background = 'rgba(255,255,255,0.16)'; el.style.boxShadow = 'inset 0 0 0 3px rgba(255,255,255,0.92)'; el.style.color = '#ffffff'; el.style.fontWeight = 800; }
    else { el.style.background = 'none'; el.style.boxShadow = 'none'; }
  });
}

function hudEl(id, make) { let e = W.hud[id]; if (!e) { e = W.hud[id] = make(); W.dom.appendChild(e); } W.hudUsed.add(id); return e; }
export function chip(ctx, id, text, o = {}) {
  const e = hudEl('chip:' + id, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;transform:translate(-50%,-50%);padding:14px 30px 14px 22px;border-radius:999px;background:rgba(255,255,255,0.94);color:#16131f;font-weight:800;white-space:nowrap;display:flex;align-items:center;gap:14px;box-shadow:0 10px 30px rgba(30,10,50,0.28)'; d.innerHTML = '<i style="width:18px;height:18px;border-radius:50%;display:inline-block"></i><span></span>'; return d; });
  e.style.left = (o.x ?? 540) + 'px'; e.style.top = (o.y ?? 590) + 'px'; e.style.fontSize = (o.size ?? 40) + 'px';
  e.style.opacity = o.alpha ?? 1; e.firstChild.style.background = o.color ?? C.stop; e.lastChild.textContent = text;
  e.style.transform = `translate(-50%,-50%) scale(${o.scale ?? 1})`;
}
export function big(ctx, id, text, o = {}) {
  const e = hudEl('big:' + id, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;width:1080px;text-align:center;color:#fff;font-weight:900;letter-spacing:-2px;line-height:1;text-shadow:0 8px 30px rgba(20,10,40,0.35)'; d.innerHTML = '<div></div><div style="font-weight:700;letter-spacing:0;margin-top:10px"></div>'; return d; });
  e.style.top = (o.y ?? 820) + 'px'; e.style.fontSize = (o.size ?? 170) + 'px'; e.style.opacity = o.alpha ?? 1; e.style.color = o.color ?? '#fff';
  e.style.transform = `scale(${o.scale ?? 1})`;
  e.firstChild.textContent = text; e.lastChild.textContent = o.sub || ''; e.lastChild.style.fontSize = Math.round((o.size ?? 170) * 0.26) + 'px';
}
export function meter(ctx, id, k, o = {}) {
  const e = hudEl('meter:' + id, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:130px;width:820px;box-sizing:border-box;padding:16px 26px 20px;border-radius:26px;background:rgba(28,16,52,0.42);color:#fff;font-weight:800;font-size:40px;text-shadow:0 2px 10px rgba(0,0,0,0.3)'; d.innerHTML = '<div style="display:flex;justify-content:space-between"><span></span><span></span></div><div style="height:20px;border-radius:11px;background:rgba(255,255,255,0.22);margin-top:10px;overflow:hidden"><div style="height:100%;border-radius:11px"></div></div>'; return d; });
  e.style.top = (o.y ?? 1180) + 'px'; e.style.opacity = o.alpha ?? 1;
  e.firstChild.firstChild.textContent = o.label || ''; e.firstChild.lastChild.textContent = o.value ?? '';
  const bar = e.lastChild.firstChild; bar.style.width = (cl(k) * 100).toFixed(1) + '%'; bar.style.background = o.color ?? C.go;
}
const _v = new THREE.Vector3();
export function tag(ctx, id, pos, text, o = {}) {
  const e = hudEl('tag:' + id, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center'; d.innerHTML = '<div style="padding:10px 24px;border-radius:999px;background:rgba(255,255,255,0.95);color:#16131f;font-weight:800;font-size:36px;white-space:nowrap;display:flex;gap:12px;align-items:center;box-shadow:0 8px 24px rgba(30,10,50,0.3)"><i style="width:14px;height:14px;border-radius:50%;display:inline-block"></i><span></span></div><div style="width:3px;height:44px;background:rgba(255,255,255,0.9)"></div>'; return d; });
  e.firstChild.lastChild.textContent = text; e.firstChild.firstChild.style.background = o.color ?? C.route; e.style.opacity = o.alpha ?? 1;
  e.lastChild.style.height = Math.max(0, -(o.dy ?? -70) - 26) + 'px';
  ctx.after.push(() => { _v.set(pos[0], pos[1], pos[2]).project(ctx.camera); const vis = _v.z < 1; e.style.left = ((_v.x + 1) / 2 * 1080).toFixed(1) + 'px'; e.style.top = ((1 - _v.y) / 2 * 1920).toFixed(1) + 'px'; if (!vis) e.style.opacity = 0; });
}
export const fmt = (n, lang = 'pt') => Math.round(n).toLocaleString(lang === 'en' ? 'en-US' : 'de-DE');

export function light(ctx, id, pos, o = {}) {
  let s = W.lightSprites[id];
  if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: W.glowTex, color: o.color || '#ffffff', transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); W.group.add(s); W.lightSprites[id] = s; }
  s.material.color.set(o.color || '#ffffff'); s.material.opacity = o.alpha ?? 1; s.position.set(...pos); s.scale.setScalar(o.size ?? 6); s.visible = (o.alpha ?? 1) > 0.01; s.userData.used = true;
}

// ═════════════════════════════ per-frame driver ═════════════════════════════
export function own(t, spec) {   // true when this beat owns the frame (the half of a whip before t0 belongs to the previous beat)
  const last = spec.n === (W?.ctx.PLAN.length ?? 1) - 1;
  return t >= spec.t0 && (t < spec.t1 || last);
}
const _sunDir = new THREE.Vector3();
export function frame(ctx, t, o = {}) {
  const S = { ...SKIES[o.sky || 'sunset'] };
  if (o.sun) S.sun = o.sun;
  const az = S.sun[0] * DEG, el = S.sun[1] * DEG;
  _sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
  const u = W.sky.uni; u.top.value.set(S.top); u.mid.value.set(S.mid); u.low.value.set(S.low); u.hor.value.set(S.hor); u.sunCol.value.set(S.sunCol); u.glow.value.set(S.glow); u.stars.value = S.stars; u.sunDir.value.copy(_sunDir);
  // lights (applyLook already ran this frame; we override for the owner beat)
  ctx.hemi.color.set(S.hemi[0]); ctx.hemi.groundColor.set(S.hemi[1]); ctx.hemi.intensity = S.hemi[2];
  ctx.key.color.set(S.key[0]); ctx.key.intensity = S.key[1]; ctx.rim.intensity = 0; ctx.rim.visible = false;
  ctx.scene.environmentIntensity = 0.12;
  ctx.exposure = o.exposure ?? S.exp; ctx.bloomK = o.bloom ?? S.bloom;
  const fog = o.fog || [700, 3100]; ctx.fog = { near: fog[0], far: fog[1], color: S.fog };
  ctx.scene.background = null;
  W.groundMat.color.set('#8a8a52').multiplyScalar(S.ground);
  // lamps glow at dusk / night
  const lampOn = S.lamps;
  for (let i = 0; i < W.lampN; i++) W.lampHeads.setColorAt(i, _c.set(lampOn ? '#ffd9a0' : '#e6e6e0').multiplyScalar(lampOn ? 2.2 : 0.9));
  W.lampHeads.instanceColor.needsUpdate = true;
  for (const f of W.flood) f.material.color.set('#fff4dc').multiplyScalar(S.stars > 0.5 ? 3 : 0.75);
  W.sunDir = _sunDir.clone();
  // reset per-frame pools (each call below fills what this beat shows)
  for (const k in W.V) W.V[k].count = 0;
  for (const k in W.RG) W.RG[k].count = 0;
  for (const k in W.P) W.P[k].count = 0;
  W.hero.group.visible = false;
  for (const id in W.lightSprites) W.lightSprites[id].userData.used = false;
  W.hudUsed = new Set();
  ctx.capHide = true;
  drawCaptions(ctx, t, o);
  ctx.after.push(() => {
    // sun shadow box follows the camera target
    const cam = ctx.camera, tg = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    const d = cam.position.y / Math.max(0.12, -tg.y);
    const focus = cam.position.clone().addScaledVector(tg, cl(d, 10, 260));
    focus.y = 0;
    const ext = cl(d * 0.75 + 30, 50, 300), key = ctx.key, sc = key.shadow.camera;
    key.target.position.copy(focus); key.position.copy(focus).addScaledVector(_sunDir.clone().setY(Math.max(0.12, _sunDir.y)), 900);
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 100; sc.far = 2000; sc.updateProjectionMatrix();
    key.shadow.bias = -0.0012; key.shadow.normalBias = 0.25 + ext * 0.004;
    for (const id in W.lightSprites) if (!W.lightSprites[id].userData.used) W.lightSprites[id].visible = false;
    for (const id in W.hud) if (!W.hudUsed.has(id)) W.hud[id].style.opacity = 0;
    for (const k in W.V) { W.V[k].instanceMatrix.needsUpdate = true; if (W.V[k].instanceColor) W.V[k].instanceColor.needsUpdate = true; }
    for (const k in W.RG) { W.RG[k].instanceMatrix.needsUpdate = true; if (W.RG[k].instanceColor) W.RG[k].instanceColor.needsUpdate = true; }
    for (const k in W.P) { W.P[k].instanceMatrix.needsUpdate = true; if (W.P[k].instanceColor) W.P[k].instanceColor.needsUpdate = true; }
  });
}

// ═════════════════════════════ traffic model ═════════════════════════════
// speed schedule v(t) piecewise linear; position X(t) = ∫v and the wave term Cj(t) = ∫ v(τ) cos(wτ + φ) dτ, both analytic
function sched(v) { return typeof v === 'number' ? [[0, v]] : v; }
function integ(keys, t, w, phi) {
  let X = 0, Cw = 0; const ks = keys;
  const seg = (a, b, va, vb) => {   // v linear from va at a to vb at b, integrate over [a, b]
    if (b <= a) return; const q = (vb - va) / (b - a), p = va - q * a;
    X += p * (b - a) + q * (b * b - a * a) / 2;
    if (w > 0) { const F = (x) => (p + q * x) * Math.sin(w * x + phi) / w + q * Math.cos(w * x + phi) / (w * w); Cw += F(b) - F(a); }
  };
  let prevT = 0, prevV = ks[0][1];
  for (let i = 0; i < ks.length; i++) {
    const [kt, kv] = ks[i];
    if (kt <= prevT) { prevV = kv; continue; }
    if (t <= kt) { const vt = i === 0 ? kv : lp(prevV, kv, (t - prevT) / (kt - prevT)); seg(prevT, t, i === 0 ? kv : prevV, vt); return [X, Cw]; }
    seg(prevT, kt, i === 0 ? kv : prevV, kv); prevT = kt; prevV = kv;
  }
  if (t > prevT) seg(prevT, t, prevV, prevV);
  return [X, Cw];
}
function vAt(keys, t) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lp(keys[i - 1][1], keys[i][1], (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])); return keys[keys.length - 1][1]; }

const LANE_CACHE = new Map();
function laneBase(L, len) {   // cumulative positions of the cars of a lane (trucks take 1.9 gaps), fitted to the strip length
  const gap = L.gap ?? 8, tr = L.trucks ?? 0.08, seed = (L.seed ?? 0) + (L.side === 'L' ? 100 : 0) + (L.lane ?? 0) * 7;
  const key = [gap, tr, seed, len, L.slot ? L.slot.j + ':' + L.slot.extra : ''].join('|');
  let b = LANE_CACHE.get(key); if (b) return b;
  const R = rng(1000 + seed * 13), pos = [], type = [], col = [];
  let s = 0, j = 0;
  while (s < len - gap) {
    const isT = R() < tr; pos.push(s); type.push(isT ? 1 : 0); col.push((R() * CAR_COLS.length) | 0);
    s += gap * (isT ? 1.9 : 1) * (0.92 + R() * 0.16);
    if (L.slot && j === L.slot.j - 1) s += L.slot.extra;   // room in front of car slot.j - 1 (between it and car slot.j)
    j++;
  }
  b = { pos, type, col, total: len }; LANE_CACHE.set(key, b); return b;
}
// position along the strip of car j (j may be fractional for "a slot between cars")
export function carS(L, j, t, len = 2000) {
  const b = laneBase(L, len), n = b.pos.length, ks = sched(L.v ?? 0), w = L.w ?? 0.9, a = L.wave ?? 0;
  const j0 = Math.floor(j), f = j - j0, base = lp(b.pos[((j0 % n) + n) % n], j0 + 1 < n ? b.pos[j0 + 1] : b.total, f);
  const [X, Cw] = integ(ks, t, w, (L.k ?? 0.45) * j);
  const s = base + X + a * Cw;
  return ((s % len) + len) % len;
}
function speedOf(L, j, t) { const ks = sched(L.v ?? 0), v = vAt(ks, t); return v * (1 + (L.wave ?? 0) * Math.cos((L.w ?? 0.9) * t + (L.k ?? 0.45) * j)); }
function worldOf(L, s, z0, len) { return L.side === 'L' ? { x: laneX('L', L.lane ?? 0), z: z0 - len + s, yaw: Math.PI } : { x: laneX('R', L.lane ?? 0), z: z0 - s, yaw: 0 }; }
export function carPose(L, j, t, o = {}) {
  const z0 = o.z0 ?? 320, len = o.len ?? 2000, s = carS(L, j, t, len), p = worldOf(L, s, z0, len);
  return { x: p.x, y: 0, z: p.z, yaw: p.yaw, v: speedOf(L, j, t), s };
}
export const lanes = (side, o = {}, idx = [0, 1, 2, 3]) => idx.map((i) => ({ side, lane: i, ...o, seed: (o.seed ?? 0) + i }));
export const jam = (side, o = {}) => lanes(side, { v: 3.2, gap: 7.6, wave: 0.9, w: 0.85, k: 0.42, trucks: 0.1, ...o });
export const free = (side, o = {}) => lanes(side, { v: 24, gap: 46, wave: 0, trucks: 0.06, ...o });

export function heroPose(ctx, t, H, o = {}) {
  const z0 = o.z0 ?? 320, len = o.len ?? 2000;
  const a = carPose(H.from.lane, H.from.j, t, { z0, len });
  if (!H.to) return a;
  const k = sm((t - H.t) / (H.dur ?? 1.4));
  if (k <= 0) return a;
  const b = carPose(H.to.lane, H.to.j, t, { z0, len });
  const x = lp(a.x, b.x, k), z = lp(a.z, b.z, k);
  const lean = Math.sin(Math.PI * k) * 0.22 * Math.sign(b.x - a.x) * (H.from.lane.side === 'L' ? -1 : 1);
  return { x, y: 0, z, yaw: a.yaw + lean, v: lp(a.v, b.v, k) };
}

export function traffic(ctx, t, o = {}) {
  const V = W.V, z0 = o.z0 ?? 320, len = o.len ?? 2000, lights = o.lights ?? 1;
  const H = o.hero || null;
  let n = V.body.count, nt = V.truck.count;
  for (const L of o.lanes || []) {
    const b = laneBase(L, len), cnt = b.pos.length, ks = sched(L.v ?? 0), vNow = Math.max(0.01, vAt(ks, t)), vRef = Math.max(vAt(ks, 0), ...ks.map((q) => q[1]), 0.01);
    const w = L.w ?? 0.9, a = L.wave ?? 0, kk = L.k ?? 0.45;
    const [X] = integ(ks, t, 0, 0);
    for (let j = 0; j < cnt; j++) {
      if (H && H.from.lane === L && j === H.from.j) continue;
      if (L.hide && L.hide.includes(j)) continue;
      const [, Cw] = a > 0 ? integ(ks, t, w, kk * j) : [0, 0];
      let s = b.pos[j] + X + a * Cw; s = ((s % len) + len) % len;
      const p = worldOf(L, s, z0, len);
      const v = vNow * (1 + a * Math.cos(w * t + kk * j)), f = v / vRef;
      const brake = cl(1 - f / 0.45) * (vRef > 6 ? 1 : 0.85) + (vAt(ks, t) < 0.4 ? 1 : 0);
      const wob = Math.sin(j * 3.1 + t * 0.7) * 0.06;
      if (b.type[j]) {
        if (nt >= 400) continue;
        put(V.truck, nt, p.x, 0, p.z, p.yaw + wob * 0.2); V.truck.setColorAt(nt, _c.set(['#f2f2ee', '#e6e2d8', '#d8dde4', '#c94a3a', '#3b5a8a'][b.col[j] % 5]));
        put(V.tTail, nt, p.x, 0, p.z, p.yaw); V.tTail.setColorAt(nt, _c.set('#ff2020').multiplyScalar((0.55 + 2.6 * cl(brake)) * lights)); nt++;
      } else {
        if (n >= MAXV) continue;
        put(V.body, n, p.x, 0, p.z, p.yaw + wob * 0.1); put(V.cabin, n, p.x, 0, p.z, p.yaw + wob * 0.1);
        put(V.tail, n, p.x, 0, p.z, p.yaw + wob * 0.1); put(V.head, n, p.x, 0, p.z, p.yaw + wob * 0.1);
        V.body.setColorAt(n, _c.set(CAR_COLS[b.col[j]]));
        V.tail.setColorAt(n, _c.set('#ff1e1e').multiplyScalar((0.5 + 2.8 * cl(brake)) * lights));
        V.head.setColorAt(n, _c.set('#fff2c8').multiplyScalar((L.side === 'L' ? 1.25 : 0.6) * lights));
        n++;
      }
    }
  }
  for (const k of ['body', 'cabin', 'tail', 'head']) V[k].count = n;
  V.truck.count = V.tTail.count = nt;
  if (H) {
    const p = heroPose(ctx, t, H, { z0, len }), hg = W.hero;
    hg.group.visible = true; hg.group.position.set(p.x, 0, p.z); hg.group.rotation.set(0, p.yaw, 0);
    hg.body.material.color.set(H.color || C.route);
    const brake = cl(1 - p.v / 1.5);
    hg.tail.material.color.set('#ff2020').multiplyScalar(0.7 + 2.6 * brake);
    const mk = H.marker ?? 1;
    hg.disc.material.opacity = 0.75 * mk * (0.75 + 0.25 * Math.sin(t * 5)); hg.disc.visible = mk > 0.01;
    hg.disc.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
    hg.chev.visible = mk > 0.01; hg.chev.position.y = 2.75 + 0.18 * Math.sin(t * 4); hg.chev.rotation.y = t * 2;
    W.heroNow = p;
  }
}

// ═════════════════════════════ roundabout cars ═════════════════════════════
export function ringPose(o, i, t) {
  const n = o.n ?? 22, ks = sched(o.v ?? 9), w = o.w ?? 1.2, a = o.wave ?? 0, k = o.k ?? 1.1;
  const [X, Cw] = integ(ks, t, a > 0 ? w : 0, k * i);
  const s = (i / n) * TAU * RING.r + X + a * Cw, ang = s / RING.r;
  const [cx, , cz] = PLACES.roundabout, rr = RING.r + 1.6 * ((i % 2) ? 1 : -1) * (o.twoLanes ? 1 : 0);
  return { x: cx + Math.cos(-ang) * rr, y: 0, z: cz + Math.sin(-ang) * rr, yaw: ang + Math.PI, ang, v: vAt(ks, t) * (1 + a * Math.cos(w * t + k * i)) };
}
export function roundabout(ctx, t, o = {}) {
  const R = W.RG, n = Math.min(MAXR, o.n ?? 22), lights = o.lights ?? 1, vRef = Math.max(...sched(o.v ?? 9).map((q) => q[1]), 0.01);
  const Rc = rng(77);
  for (let i = 0; i < n; i++) {
    const p = ringPose(o, i, t), col = i === o.hero ? C.route : CAR_COLS[(Rc() * CAR_COLS.length) | 0];
    for (const k of ['body', 'cabin', 'tail', 'head']) put(R[k], i, p.x, 0, p.z, p.yaw);
    R.body.setColorAt(i, _c.set(col));
    const brake = cl(1 - p.v / vRef / 0.45);
    R.tail.setColorAt(i, _c.set('#ff1e1e').multiplyScalar((0.5 + 2.8 * brake) * lights));
    R.head.setColorAt(i, _c.set('#fff2c8').multiplyScalar(0.9 * lights));
  }
  for (const k in R) R[k].count = n;
}

// ═════════════════════════════ crowds ═════════════════════════════
export function crowd(ctx, t, o = {}) {
  const P = W.P, list = Array.isArray(o) ? o : [o];
  let n = 0, nu = 0;
  const [cx, , cz] = PLACES.stadium;
  for (const q of list) {
    const mode = q.mode || 'stands', max = Math.min(MAXP, n + (q.n ?? MAXP));
    const person = (x, y, z, yaw, up, bob, hi) => {
      if (n >= max) return false;
      put(P.torso, n, x, y + bob, z, yaw); put(P.legs, n, x, y, z, yaw, 1, 1 + bob * 0.5, 1); put(P.head, n, x, y + bob, z, yaw);
      if (up > 0.5) { put(P.up, nu, x, y + bob, z, yaw); nu++; put(P.arms, n, 0, -999, 0); } else put(P.arms, n, x, y + bob, z, yaw);
      P.torso.setColorAt(n, _c.set(hi ? (q.hiColor || C.route) : SHIRTS_I[n]));
      n++; return true;
    };
    if (mode === 'stands') {
      const a0 = (q.from ?? 200) * DEG, a1 = (q.to ?? 290) * DEG, rows = q.rows ?? 18, wv = q.wave, fill = q.fill ?? 0.96;
      for (let r = 0; r < rows && n < max; r++) {
        const rr = lp(STAND.r0 + 1.6, STAND.r1 - 1.2, (r + 0.5) / rows), y = lp(1.2, STAND.h, (r + 0.5) / rows) + 0.02;
        const step = 0.95 / rr, Rr = rng(300 + r);
        for (let a = a0; a < a1 && n < max; a += step) {
          if (Rr() > fill) continue;
          const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr, yaw = -a - Math.PI / 2;
          let up = 0;
          if (wv) { const head = (wv.t0 != null ? (t - wv.t0) * (wv.speed ?? 55) : -1e9) * DEG + a0; const d = (head - a) / DEG; up = d > 0 && d < (wv.width ?? 14) ? Math.sin(Math.PI * d / (wv.width ?? 14)) : 0; }
          const jig = 0.03 * Math.sin(t * 6 + a * 40 + r);
          person(x, y - 0.45 + up * 0.5, z, yaw, up, jig + up * 0.1, false);
        }
      }
    } else if (mode === 'flow') {
      // streams of walkers leaving gates of the stadium, with stop-and-go waves (same model as traffic); they fan out
      const gates = q.gates ?? [9, 10, 11], len = q.len ?? 150, ks = sched(q.v ?? 1.4), wv = q.wave ?? 0.7, w = q.w ?? 1.6, k = q.k ?? 0.5, nl = q.lanes ?? 3, sp = q.spread ?? 1.3;
      const [X] = integ(ks, t, 0, 0);
      for (const gi of gates) {
        const ga = (gi / 12) * TAU, gx = cx + Math.cos(ga) * (STAND.r1 + 6), gz = cz + Math.sin(ga) * (STAND.r1 + 6);
        const dx = Math.cos(ga), dz = Math.sin(ga), px = -dz, pz = dx;
        for (let lane = -nl; lane <= nl; lane++) {
          const Rl = rng(900 + gi * 31 + lane * 7), gap = 1.15;
          for (let j = 0; j * gap < len && n < max; j++) {
            const [, Cw] = integ(ks, t, w, k * j + lane);
            let s = j * gap + Rl() * 0.4 + X + wv * Cw; s = ((s % len) + len) % len;
            const spread = lane * sp * (1 + s / 45), x = gx + dx * s + px * spread + (Rl() - 0.5) * 0.8, z = gz + dz * s + pz * spread + (Rl() - 0.5) * 0.8;
            const v = vAt(ks, t) * (1 + wv * Math.cos(w * t + k * j + lane));
            const bob = Math.abs(Math.sin(t * 9 * Math.min(1, v) + j * 1.7)) * 0.07 * cl(v);
            person(x, 0, z, Math.atan2(dx, dz) + Math.PI, 0, bob, q.hi && q.hi.has && q.hi.has(n));
          }
        }
      }
    } else if (mode === 'square') {
      const r = q.r ?? 40, c = q.center || [PLACES.stadium[0] + 150, 0, PLACES.stadium[2] + 60], Rr = rng(1234), cnt = q.n ?? 1800;
      for (let i = 0; i < cnt && n < max; i++) {
        const a = Rr() * TAU, d = Math.sqrt(Rr()) * r, ph = Rr() * TAU;
        const x = c[0] + Math.cos(a) * d + Math.sin(t * 0.6 + ph) * 0.4, z = c[2] + Math.sin(a) * d + Math.cos(t * 0.5 + ph) * 0.4;
        person(x, 0, z, ph + Math.sin(t + ph) * 0.4, q.cheer ? (Math.sin(t * 5 + ph) > 0.4 ? 1 : 0) : 0, Math.abs(Math.sin(t * 3 + ph)) * 0.05, q.hi && q.hi.has && q.hi.has(i));
      }
    }
  }
  P.torso.count = P.legs.count = P.head.count = P.arms.count = n; P.up.count = nu;
}

// ═════════════════════════════ camera helpers ═════════════════════════════
export function chase(p, o = {}) {
  const back = o.back ?? 12, up = o.up ?? 4.5, side = o.side ?? 0, ahead = o.ahead ?? 30, fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);   // forward
  const rx = Math.cos(p.yaw), rz = Math.sin(p.yaw);
  return { pos: [p.x - fx * back + rx * side, up, p.z - fz * back + rz * side], target: [p.x + fx * ahead, o.lift ?? 1, p.z + fz * ahead], fov: o.fov ?? 38, far: 4000, near: 0.8 };
}
export function drone(c, o = {}) {
  const d = o.dist ?? 120, az = (o.az ?? 0) * DEG, el = (o.el ?? 35) * DEG;
  return { pos: [c[0] - Math.sin(az) * Math.cos(el) * d, c[1] + Math.sin(el) * d, c[2] + Math.cos(az) * Math.cos(el) * d], target: [c[0], c[1], c[2]], fov: o.fov ?? 36, far: 4000, near: 0.8 };
}
export function top(c, o = {}) { const h = o.h ?? 120, az = (o.az ?? 0) * DEG, tilt = o.tilt ?? 0.18; return { pos: [c[0] - Math.sin(az) * h * tilt, h, c[2] + Math.cos(az) * h * tilt], target: [c[0], 0, c[2]], fov: o.fov ?? 40, far: 4000, near: 0.8 }; }
function cr(p0, p1, p2, p3, k) { const k2 = k * k, k3 = k2 * k; return 0.5 * (2 * p1 + (-p0 + p2) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k2 + (-p0 + 3 * p1 - 3 * p2 + p3) * k3); }
export function fly(keys, t) {
  if (t <= keys[0][0]) return keys[0][1]; const L = keys.length; if (t >= keys[L - 1][0]) return keys[L - 1][1];
  let i = 0; while (i < L - 2 && t > keys[i + 1][0]) i++;
  const k = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), g = (j) => keys[Math.max(0, Math.min(L - 1, j))][1];
  const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), m = (f) => [0, 1, 2].map((q) => cr(f(a)[q], f(b)[q], f(c)[q], f(d)[q], k));
  return { pos: m((p) => p.pos), target: m((p) => p.target), fov: cr(a.fov ?? 38, b.fov ?? 38, c.fov ?? 38, d.fov ?? 38, k), far: 4000, near: 0.8, roll: lp(b.roll ?? 0, c.roll ?? 0, k) };
}
export function drift(p, t, amp = 1) {
  const n = (s) => Math.sin(t * 0.7 + s) * 0.6 + Math.sin(t * 1.3 + s * 2.1) * 0.4;
  return { ...p, pos: [p.pos[0] + n(1) * amp, p.pos[1] + n(2) * amp * 0.5, p.pos[2] + n(3) * amp] };
}
