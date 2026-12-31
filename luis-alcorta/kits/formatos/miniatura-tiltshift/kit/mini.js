/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ mini.js · format "miniatura-tiltshift" · TILT-SHIFT TIMELAPSE CITY kit (stage3d) ═══════════════════
// A whole city seen from high above that looks like a toy model: a tilt-shift lens (sharp band in the middle, strong blur above
// and below), punchy saturated colour, tiny cars and people racing in fast motion, shadows that sweep as the sun crosses the sky,
// windows and light trails at night. The city is procedural and shared by every beat (absolute coordinates, metres).
// Everything is a pure function of t. Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ──
//   import * as M from './kit/mini.js';
//   export default {
//     init(ctx, spec) { M.world(ctx); },
//     update(ctx, t, spec) {
//       if (!M.own(t, spec)) return;                                    // only the beat that owns the frame draws
//       const hour = M.clock(t, spec, 7, 9);                            // 07:00 → 09:00 across this beat
//       M.frame(ctx, t, { hour, focus: M.P.plaza, traffic: 0.8 });      // sun, shadows, lens, cars, people, captions
//       M.timer(ctx, hour);                                             // the racing clock chip
//     },
//     camera(ctx, t, spec) { return M.cam(M.P.plaza, { dist: 260, az: 30 + 6 * spec.k(t), el: 52 }); },
//   };
//   reel.json: "captions": {"off": true, "keys": [...]}   (the kit draws its own captions; keys get the yellow tape)
//
// ── THE CITY ── 9 x 9 blocks of 56 m with 14 m streets (pitch 70 m, ~630 m across, centred on 0). +Y up, metres.
//   M.P = named places (Vector3-like arrays [x, y, z]): plaza (central square), park, stadium, avenue (a point on the main avenue,
//   the north-south street at x = 35), crossing (avenue x main street), tower (tallest building top), parking, site (construction lot).
//   M.CITY = { pitch, block, road, half } for your own placements. Streets run along x = (k - 4.5) * 70 and z = (k - 4.5) * 70.
//
// ── FRAME ── M.frame(ctx, t, o)  o: {
//     hour: 0..24 (sun, shadows, sky haze, windows lit after ~18:30, light trails at night),
//     focus: [x,y,z] (shadow centre), traffic: 0..1 car density, speed: 1 (timelapse speed of cars and people),
//     jam: 0..1 (the main avenue packs into a queue of brake lights), crowd: 0..1 (people gather in the plaza),
//     people: 0..1 density, lens: { y: 0.5 focus line (0 top .. 1 bottom), band: 0.12, blur: 1 } , sat: 1.35, captions: true }
//   M.clock(t, spec, h0, h1) hour moving from h0 to h1 across the beat · M.fmt(hour) '07:42'
//   M.grow(k) the construction lot's tower grows 0..1 (crane turns) · M.ring(id, pos, {r, color, alpha}) a glowing marker on the ground
//
// ── CAMERA ── M.cam(target, {dist, az, el, fov: 24}) high three-quarter view (long lens = toy look) · M.glide(keys, t) eased keys
//   · M.drift(pose, t, amp).  Keep el 40-70 and fov 18-28: lower angles and wide lenses break the miniature illusion.
//
// ── HUD ── M.timer(ctx, hour, {alpha, label: 'TIMELAPSE'}) clock chip top left with a sun / moon · M.tag(ctx, id, pos, text, {alpha, color})
//   white tag pinned to a point · M.big(ctx, id, text, {sub, y, alpha}) big condensed number on a black tape.
// ── CAPTIONS ── automatic: Barlow Condensed caps in white with a hard shadow, the key word on yellow tape. y ≈ 300.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import * as B from './base.js';
export { capStyle } from './base.js';

const cl = B.cl, lp = B.lp, sm = B.sm, hs = B.hs;
export const own = B.own;
export const win = (t, a, b, fi = 0.25, fo = 0.25) => (t < a || t > b ? 0 : sm(Math.min(fi > 0 ? (t - a) / fi : 1, fo > 0 ? (b - t) / fo : 1)));
export const CITY = { pitch: 70, block: 56, road: 14, n: 9, half: 315 };
const PITCH = 70, BLK = 56, N = 9, HALF = 315;
const bc = (i) => (i - 4) * PITCH;                   // block centre
const rc = (k) => (k - 4.5) * PITCH;                 // street centre
export const P = {
  plaza: [0, 0, 0], park: [bc(2), 0, bc(5)], stadium: [bc(6), 0, bc(2)], avenue: [rc(5), 0, bc(3)], crossing: [rc(5), 0, rc(5)],
  parking: [bc(5), 0, bc(6)], site: [bc(3), 0, bc(3)], tower: [bc(5), 60, bc(4)],
};
export const C = { yellow: '#ffd400', red: '#ff3b3b', blue: '#2f7bff', green: '#2fd27a', ink: '#111111', white: '#ffffff' };

// ═════════════════════════════ lens + grade (post) ═════════════════════════════
const TILT = {
  uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2(1, 0) }, res: { value: new THREE.Vector2(1080, 1920) }, focus: { value: 0.5 }, band: { value: 0.12 }, blur: { value: 14 }, sat: { value: 1 }, con: { value: 1 }, grade: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 dir, res; uniform float focus, band, blur, sat, con, grade; varying vec2 vUv;
    void main(){
      float d = abs((1.0 - vUv.y) - focus); float r = blur * smoothstep(band, band + 0.28, d);
      vec4 acc = vec4(0.0); float wsum = 0.0;
      for (int i = -7; i <= 7; i++) { float fi = float(i); float w = exp(-fi * fi / 18.0); acc += texture2D(tDiffuse, vUv + dir * fi * r / 7.0 / res) * w; wsum += w; }
      vec4 c = acc / wsum;
      if (grade > 0.5) { float l = dot(c.rgb, vec3(0.299, 0.587, 0.114)); c.rgb = mix(vec3(l), c.rgb, sat); c.rgb = (c.rgb - 0.5) * con + 0.5; }
      gl_FragColor = c;
    }`,
};
let passH = null, passV = null;

// ═════════════════════════════ city build ═════════════════════════════
let W = null;
function groundTexture(types) {
  const S = 2048, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), k = S / (HALF * 2 + 40);
  const X = (x) => (x + HALF + 20) * k;
  g.fillStyle = '#5d6168'; g.fillRect(0, 0, S, S);                                           // asphalt
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = X(bc(i) - BLK / 2 - 3), z0 = X(bc(j) - BLK / 2 - 3), w = (BLK + 6) * k;
    g.fillStyle = '#c9c4ba'; g.fillRect(x0, z0, w, w);                                        // sidewalk
    const ty = types[i][j], x1 = X(bc(i) - BLK / 2), z1 = X(bc(j) - BLK / 2), w1 = BLK * k;
    g.fillStyle = { park: '#5fae3e', plaza: '#e6d6b8', stadium: '#4f9a3a', parking: '#4a4e55', site: '#b89a72', build: '#bdb7ab' }[ty] || '#bdb7ab'; g.fillRect(x1, z1, w1, w1);
    if (ty === 'park') { g.strokeStyle = '#e8dcc2'; g.lineWidth = 2.2 * k; g.beginPath(); g.moveTo(x1, z1 + w1 * 0.3); g.bezierCurveTo(x1 + w1 * 0.4, z1 + w1 * 0.1, x1 + w1 * 0.5, z1 + w1 * 0.9, x1 + w1, z1 + w1 * 0.6); g.stroke(); g.fillStyle = '#4aa6d6'; g.beginPath(); g.ellipse(x1 + w1 * 0.7, z1 + w1 * 0.3, w1 * 0.13, w1 * 0.09, 0.4, 0, 7); g.fill(); }
    if (ty === 'plaza') { g.fillStyle = '#d4c09a'; for (let a = 0; a < 8; a++) { g.save(); g.translate(x1 + w1 / 2, z1 + w1 / 2); g.rotate(a * Math.PI / 4); g.fillRect(-1.2 * k, 0, 2.4 * k, w1 * 0.5); g.restore(); } g.fillStyle = '#7fc8e8'; g.beginPath(); g.arc(x1 + w1 / 2, z1 + w1 / 2, 6 * k, 0, 7); g.fill(); g.strokeStyle = '#f4efe4'; g.lineWidth = 1.4 * k; g.stroke(); }
    if (ty === 'stadium') { for (let s = 0; s < 8; s++) { g.fillStyle = s % 2 ? '#58a843' : '#4a9638'; g.fillRect(x1 + w1 * 0.2 + s * w1 * 0.075, z1 + w1 * 0.28, w1 * 0.075, w1 * 0.44); } g.strokeStyle = '#ffffff'; g.lineWidth = 0.5 * k; g.strokeRect(x1 + w1 * 0.2, z1 + w1 * 0.28, w1 * 0.6, w1 * 0.44); g.beginPath(); g.moveTo(x1 + w1 / 2, z1 + w1 * 0.28); g.lineTo(x1 + w1 / 2, z1 + w1 * 0.72); g.stroke(); }
    if (ty === 'parking') { g.strokeStyle = '#e9e9e9'; g.lineWidth = 0.25 * k; for (let r = 0; r < 4; r++) for (let c = 0; c < 18; c++) g.strokeRect(x1 + 2 * k + c * 2.9 * k, z1 + 4 * k + r * 13 * k, 2.9 * k, 5.2 * k); }
  }
  g.strokeStyle = '#f2f2f2'; g.setLineDash([3 * k, 3 * k]); g.lineWidth = 0.3 * k;          // lane marks
  for (let q = 0; q <= N; q++) { const p = X(rc(q)); g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.moveTo(0, p); g.lineTo(S, p); g.stroke(); }
  g.setLineDash([]); g.fillStyle = '#f2f2f2';                                                  // zebra crossings
  for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) { const cx = X(rc(a)), cz = X(rc(b)); for (let s = -3; s <= 3; s++) { g.fillRect(cx + s * 1.6 * k - 0.4 * k, cz - 11 * k, 0.8 * k, 3.5 * k); g.fillRect(cx - 11 * k, cz + s * 1.6 * k - 0.4 * k, 3.5 * k, 0.8 * k); } }
  g.fillStyle = '#ffd34a'; g.fillRect(X(rc(5)) - 0.4 * k, 0, 0.8 * k, S);                    // the avenue's yellow centre line
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function facadeMat() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, metalness: 0 });
  m.userData.night = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.night = m.userData.night;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying float vSeed;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vec4 wpp = modelMatrix * instanceMatrix * vec4(transformed, 1.0); vWP = wpp.xyz; vWN = normalize(mat3(modelMatrix * instanceMatrix) * objectNormal); vSeed = instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.071;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night; varying vec3 vWP; varying vec3 vWN; varying float vSeed; float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float side = 1.0 - step(0.5, abs(vWN.y));
        float u = abs(vWN.x) > 0.5 ? vWP.z : vWP.x; float v = vWP.y;
        float wnd = side * step(0.32, fract(u / 3.1)) * step(0.34, fract(v / 3.6)) * step(3.2, v);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.2, 0.26), wnd * 0.75);
        float litW = wnd * step(0.62, hh(floor(vec2(u / 3.1, v / 3.6)) + vSeed));`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.72, 0.36) * litW * night * 0.75;');
  };
  return m;
}
export function world(ctx) {
  if (W) return W;
  B.setup(ctx, THEME);
  passH = new ShaderPass(TILT); passV = new ShaderPass(TILT); passV.uniforms.dir.value.set(0, 1); passV.uniforms.grade.value = 1;
  ctx.composer.insertPass(passH, ctx.composer.passes.length - 1); ctx.composer.insertPass(passV, ctx.composer.passes.length - 1); passH.enabled = passV.enabled = false;
  if (ctx.key.shadow.mapSize.x < 4096) { ctx.key.shadow.mapSize.set(4096, 4096); if (ctx.key.shadow.map) { ctx.key.shadow.map.dispose(); ctx.key.shadow.map = null; } }
  const r = B.rng(77);
  // block types
  const T = [...Array(N)].map(() => Array(N).fill('build'));
  T[4][4] = 'plaza'; T[2][5] = 'park'; T[1][5] = 'park'; T[2][6] = 'park'; T[6][2] = 'stadium'; T[5][6] = 'parking'; T[3][3] = 'site'; T[7][7] = 'park'; T[0][1] = 'park';
  W = { ctx, types: T, g: new THREE.Group() }; ctx.scene.add(W.g);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 40, HALF * 2 + 40), new THREE.MeshStandardMaterial({ map: groundTexture(T), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; W.g.add(ground);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshStandardMaterial({ color: '#8d9a7a', roughness: 1 })); far.rotation.x = -Math.PI / 2; far.position.y = -0.3; far.receiveShadow = true; W.g.add(far);
  // buildings (one instanced box: facade colour per instance, windows by shader) + roofs + rooftop boxes
  const lots = [];
  const FAC = ['#efe6d6', '#e8d9c4', '#d9d4cc', '#f2efe9', '#e9c9b0', '#cfd8de', '#f0dcc0', '#d8c3a5', '#c9d3c0', '#f3e2d3'];
  const ROOF = ['#d9dadc', '#c9c9c6', '#b8bcc2', '#d96a4a', '#e8e6e0', '#9aa3ad', '#5f9e9a', '#c7563f', '#d9dadc', '#b8bcc2'];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (T[i][j] !== 'build') continue;
    const div = 2 + Math.floor(r() * 2), cx = bc(i), cz = bc(j), d0 = Math.hypot(cx, cz) / HALF;
    for (let a = 0; a < div; a++) for (let b = 0; b < 2; b++) {
      const lw = BLK / div, ld = BLK / 2, x = cx - BLK / 2 + lw * (a + 0.5), z = cz - BLK / 2 + ld * (b + 0.5);
      const h = Math.round(lp(9, 62, Math.pow(r(), 1.6) * (1.15 - d0 * 0.8)) / 3.6) * 3.6 + 3.6;
      lots.push({ x, z, w: lw - 4 - r() * 4, d: ld - 4 - r() * 3, h, fac: FAC[Math.floor(r() * FAC.length)], roof: ROOF[Math.floor(r() * ROOF.length)], pool: r() < 0.08 });
    }
  }
  const site = { x: bc(3), z: bc(3), w: 30, d: 30, h: 72, fac: '#d6dde3', roof: '#9aa3ad' };
  W.lots = lots; W.site = site;
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  W.bld = new THREE.InstancedMesh(box, facadeMat(), lots.length + 1); W.bld.castShadow = W.bld.receiveShadow = true;
  W.roof = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.85 }), lots.length + 1); W.roof.castShadow = W.roof.receiveShadow = true;
  const nAc = lots.length * 3; W.ac = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.6 }), nAc); W.ac.castShadow = true;
  const M4 = new THREE.Matrix4(), col = new THREE.Color(), Q = new THREE.Quaternion();
  const setBox = (mesh, i, x, y, z, sx, sy, sz, c) => { M4.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(sx, sy, sz)); mesh.setMatrixAt(i, M4); mesh.setColorAt(i, col.set(c)); };
  let ai = 0;
  lots.forEach((L0, i) => {
    setBox(W.bld, i, L0.x, 0, L0.z, L0.w, L0.h, L0.d, L0.fac);
    setBox(W.roof, i, L0.x, L0.h, L0.z, L0.w + 0.6, 0.6, L0.d + 0.6, L0.pool ? '#46b8e8' : L0.roof);
    for (let q = 0; q < 3; q++) { const ox = (hs(i * 3 + q) - 0.5) * L0.w * 0.6, oz = (hs(i * 7 + q) - 0.5) * L0.d * 0.6; setBox(W.ac, ai++, L0.x + ox, L0.h + 0.6, L0.z + oz, 2 + hs(i + q) * 3, 1.4 + hs(q + i * 2) * 2, 2 + hs(i * 5 + q) * 3, q === 2 ? '#7d858f' : '#e9ecef'); }
  });
  W.siteI = lots.length; setBox(W.bld, W.siteI, site.x, 0, site.z, site.w, 0.01, site.d, site.fac); setBox(W.roof, W.siteI, site.x, 0, site.z, 0.01, 0.01, 0.01, site.roof);
  W.g.add(W.bld, W.roof, W.ac);
  // trees (parks + sidewalks)
  const trees = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const ty = T[i][j], cx = bc(i), cz = bc(j);
    if (ty === 'park') for (let q = 0; q < 34; q++) { const x = cx + (hs(i * 31 + j * 7 + q) - 0.5) * BLK * 0.92, z = cz + (hs(i * 13 + j * 17 + q * 3) - 0.5) * BLK * 0.92; if (Math.hypot(x - cx - BLK * 0.2, z - cz + BLK * 0.2) > 9) trees.push([x, z, 3 + hs(q + i) * 2.5]); }
    else if (ty === 'plaza') for (let q = 0; q < 16; q++) { const a = q / 16 * Math.PI * 2; trees.push([cx + Math.cos(a) * BLK * 0.42, cz + Math.sin(a) * BLK * 0.42, 3]); }
    else for (let q = 0; q < 8; q++) { const s = (q % 4) / 4 - 0.375, side = q < 4 ? 1 : -1; trees.push([cx + s * BLK, cz + side * (BLK / 2 + 2), 2.2]); }
  }
  W.tree = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.9, flatShading: true }), trees.length); W.tree.castShadow = true; W.tree.receiveShadow = true;
  trees.forEach(([x, z, s], i) => setBox(W.tree, i, x, s * 1.1, z, s, s * 1.15, s, ['#3f8f3a', '#4ea444', '#6bb84b', '#2f7d3a'][i % 4]));
  W.g.add(W.tree);
  // stadium stands
  const st = new THREE.Mesh(new THREE.CylinderGeometry(27, 30, 9, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#e8e8ea', roughness: 0.7, side: THREE.DoubleSide }));
  st.scale.z = 0.78; st.position.set(P.stadium[0], 4.5, P.stadium[2]); st.castShadow = true; st.receiveShadow = true; W.g.add(st);
  const roofR = new THREE.Mesh(new THREE.RingGeometry(21, 30, 40, 1), new THREE.MeshStandardMaterial({ color: '#d84a3a', roughness: 0.6, side: THREE.DoubleSide })); roofR.rotation.x = -Math.PI / 2; roofR.scale.y = 0.78; roofR.position.set(P.stadium[0], 9.1, P.stadium[2]); roofR.castShadow = true; W.g.add(roofR);
  // crane on the construction lot
  const crane = new THREE.Group(), cm = new THREE.MeshStandardMaterial({ color: '#ffb000', roughness: 0.6 });
  const mast = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 2).translate(0, 0.5, 0), cm); const jib = new THREE.Mesh(new THREE.BoxGeometry(46, 1.4, 1.4).translate(12, 0, 0), cm);
  mast.castShadow = jib.castShadow = true; crane.add(mast, jib); crane.position.set(site.x + 18, 0, site.z - 18); W.crane = { g: crane, mast, jib }; W.g.add(crane);
  // cars: lanes on every street, both directions
  W.lanes = []; for (let q = 0; q <= N; q++) for (const ax of ['x', 'z']) for (const dir of [1, -1]) W.lanes.push({ ax, c: rc(q), dir, off: dir * 3.3, avenue: ax === 'z' && q === 5 });
  W.perLane = 16; W.nCar = W.lanes.length * W.perLane;
  W.car = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.35, metalness: 0.2 }), W.nCar); W.car.castShadow = true;
  W.carCol = [...Array(W.nCar)].map((_, i) => ['#e23c3c', '#f2f2f2', '#2b2f36', '#2f6fe0', '#f5c400', '#e8e8e8', '#7d8590', '#1c8f5a', '#f07f2a', '#ffffff'][Math.floor(hs(i * 1.7) * 10)]);
  W.carCol.forEach((c, i) => W.car.setColorAt(i, col.set(c)));
  W.trail = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false, transparent: true, opacity: 0.85 }), W.nCar); W.trail.frustumCulled = false;
  for (let i = 0; i < W.nCar; i++) W.trail.setColorAt(i, col.set('#ffffff'));
  W.g.add(W.car, W.trail);
  // people
  W.nPpl = 900; W.ppl = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.35, 0.35, 1.7, 5).translate(0, 0.85, 0), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.8 }), W.nPpl); W.ppl.castShadow = true;
  for (let i = 0; i < W.nPpl; i++) W.ppl.setColorAt(i, col.set(['#e23c3c', '#2f6fe0', '#f5c400', '#ffffff', '#1c1c1c', '#ff7aa8', '#2fd27a', '#f07f2a'][i % 8]));
  W.g.add(W.ppl);
  W.rings = {};
  [W.car, W.trail, W.ppl, W.bld, W.roof, W.ac, W.tree].forEach((m) => { m.frustumCulled = false; });
  return W;
}

// ═════════════════════════════ per frame ═════════════════════════════
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _V = new THREE.Vector3(), _S = new THREE.Vector3(), _E = new THREE.Euler();
function put(mesh, i, x, y, z, sx, sy, sz, ry = 0) { _Q.setFromEuler(_E.set(0, ry, 0)); _M.compose(_V.set(x, y, z), _Q, _S.set(sx, sy, sz)); mesh.setMatrixAt(i, _M); }
export const clock = (t, spec, h0, h1) => lp(h0, h1, cl((t - spec.t0) / Math.max(0.01, spec.t1 - spec.t0)));
export const fmt = (h) => { h = ((h % 24) + 24) % 24; const hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };
let GROW = 0;
export function grow(k) { GROW = cl(k); }
function sunAt(hour) {
  const day = cl((hour - 5.5) / 13.5), elev = Math.sin(day * Math.PI) * 62 * (hour > 5.5 && hour < 19 ? 1 : 0) + 4, az = lp(-110, 110, day);
  const e = elev * Math.PI / 180, a = az * Math.PI / 180; return { dir: [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e) * 0.6 + 0.3], elev };
}
export function frame(ctx, t, o = {}) {
  const hour = o.hour ?? 12, sun = sunAt(hour), night = cl((hour - 18.6) / 1.2) + cl((5.8 - hour) / 1) , nt = cl(night), dusk = cl(1 - Math.abs(hour - 18.2) / 1.6) + cl(1 - Math.abs(hour - 6.6) / 1.2);
  const kI = lp(2.9, 0.0, nt) * (0.55 + 0.45 * cl(sun.elev / 25)), warm = cl(dusk);
  const keyC = new THREE.Color('#fff4e2').lerp(new THREE.Color('#ffb46a'), warm * 0.85);
  const hemiI = lp(1.0, 0.12, nt);
  B.frame(ctx, t, { ...o, bg: nt > 0.5 ? '#0d1424' : '#b9c7d6', exposure: o.exposure ?? lp(1.0, 0.95, nt), bloom: o.bloom ?? lp(0.12, 0.55, nt),
    light: { hemi: [nt > 0.5 ? '#5a6fb8' : '#dfe8f2', nt > 0.5 ? '#141824' : '#9a8f78', hemiI], key: ['#' + keyC.getHexString(), kI], rim: ['#9fb8ff', 0.25 + 0.4 * nt], dir: sun.dir, env: lp(0.15, 0.02, nt), bias: -0.0004, normalBias: 0.25 },
    focus: o.focus || [0, 0, 0], shadowR: o.shadowR ?? 190, grade: nt > 0.02 ? `radial-gradient(115% 75% at 50% 50%, rgba(6,10,30,${(0.28 * nt).toFixed(3)}) 45%, rgba(0,0,0,${(0.38 + 0.25 * nt).toFixed(3)}) 100%)` : undefined, fog: { near: 700, far: 2200, color: nt > 0.5 ? '#0d1424' : '#c3cfd9' } });
  const sp = o.speed ?? 1, dens = o.traffic ?? 0.7, jam = cl(o.jam ?? 0), crowd = cl(o.crowd ?? 0), pd = o.people ?? 0.7;
  W.bld.material.userData.night.value = nt;
  // construction tower
  const gh = Math.max(0.01, W.site.h * GROW);
  put(W.bld, W.siteI, W.site.x, 0, W.site.z, W.site.w, gh, W.site.d); put(W.roof, W.siteI, W.site.x, gh, W.site.z, W.site.w + 0.6, GROW > 0.02 ? 0.6 : 0.01, W.site.d + 0.6);
  W.bld.instanceMatrix.needsUpdate = W.roof.instanceMatrix.needsUpdate = true;
  W.crane.mast.scale.y = gh + 14; W.crane.jib.position.y = gh + 14; W.crane.jib.rotation.y = t * 0.9 * sp;
  // cars
  let ci = 0; const Lr = HALF * 2;
  W.lanes.forEach((ln, li) => {
    for (let q = 0; q < W.perLane; q++, ci++) {
      const on = hs(li * 31.7 + q * 3.3) < dens;
      if (!on) { put(W.car, ci, 0, -50, 0, 0, 0, 0); put(W.trail, ci, 0, -50, 0, 0, 0, 0); continue; }
      const v = (9 + hs(li + q * 1.9) * 6) * sp * (ln.avenue ? (1 - 0.92 * jam) : 1);
      let s = (((hs(li * 7.1 + q) * Lr + ln.dir * v * t * 2.2) % Lr) + Lr) % Lr - HALF;
      if (ln.avenue && jam > 0) { const stop = ln.dir > 0 ? rc(5) - 12 : rc(5) + 12, qs = stop - ln.dir * (q * 6.6 + 2); s = lp(s, qs, sm(jam)); }
      const x = ln.ax === 'x' ? s : ln.c + ln.off, z = ln.ax === 'x' ? ln.c - ln.off : s, ry = ln.ax === 'x' ? 0 : Math.PI / 2;
      const big = hs(li * 3 + q) < 0.08, L = big ? 10 : 4.4;
      put(W.car, ci, x, 0, z, L, big ? 3 : 1.5, 2);
      if (ry) put(W.car, ci, x, 0, z, 2, big ? 3 : 1.5, L);
      const trailL = nt * (ln.avenue && jam > 0.5 ? 6 : 14 * sp);
      if (trailL > 0.3) { const red = ln.dir > 0; W.trail.setColorAt(ci, _tc.set(ln.avenue && jam > 0.3 ? '#ff2a1a' : red ? '#ff4a3a' : '#fff1c9')); const sx = ln.ax === 'x' ? trailL : 1.1, sz = ln.ax === 'x' ? 1.1 : trailL; put(W.trail, ci, x - (ln.ax === 'x' ? ln.dir * trailL / 2 : 0), 0.6, z - (ln.ax === 'z' ? ln.dir * trailL / 2 : 0), sx, 0.5, sz); }
      else if (ln.avenue && jam > 0.3) { W.trail.setColorAt(ci, _tc.set('#ff2a1a')); put(W.trail, ci, x - (ln.ax === 'x' ? ln.dir * 2.3 : 0), 0.7, z - (ln.ax === 'z' ? ln.dir * 2.3 : 0), ln.ax === 'x' ? 0.4 : 1.8, 0.6, ln.ax === 'x' ? 1.8 : 0.4); }
      else put(W.trail, ci, 0, -50, 0, 0, 0, 0);
    }
  });
  W.car.instanceMatrix.needsUpdate = W.trail.instanceMatrix.needsUpdate = true; if (W.trail.instanceColor) W.trail.instanceColor.needsUpdate = true;
  // people: walk the sidewalks (fast), gather in the plaza with `crowd`
  for (let i = 0; i < W.nPpl; i++) {
    if (hs(i * 9.1) > pd + crowd * 0.4) { put(W.ppl, i, 0, -50, 0, 0, 0, 0); continue; }
    const bi = Math.floor(hs(i * 2.3) * N), bj = Math.floor(hs(i * 4.7) * N), side = Math.floor(hs(i * 5.9) * 4), per = (hs(i * 1.1) + t * 0.05 * sp * (hs(i) < 0.5 ? 1 : -1) * (0.6 + hs(i * 3))) % 1, u = ((per % 1) + 1) % 1;
    const e = BLK / 2 + 1.5, cx = bc(bi), cz = bc(bj);
    let x = side < 2 ? cx - e + 2 * e * u : cx + (side === 2 ? -e : e), z = side < 2 ? cz + (side === 0 ? -e : e) : cz - e + 2 * e * u;
    if (crowd > 0 && i % 3 !== 0) { const a = i * 2.39996, r = 8 + Math.sqrt(hs(i * 6.1)) * 19; const gx = Math.cos(a) * r, gz = Math.sin(a) * r, kk = sm(cl(crowd * 1.4 - hs(i * 8.3) * 0.4)); x = lp(x, gx, kk); z = lp(z, gz, kk); }
    put(W.ppl, i, x, 0, z, 1, 1, 1);
  }
  W.ppl.instanceMatrix.needsUpdate = true;
  for (const id in W.rings) W.rings[id].visible = false;
  // lens
  const ln = o.lens || {}; passH.enabled = passV.enabled = true;
  for (const p of [passH, passV]) { p.uniforms.focus.value = ln.y ?? 0.52; p.uniforms.band.value = ln.band ?? 0.08; p.uniforms.blur.value = 20 * (ln.blur ?? 1); }
  passV.uniforms.sat.value = o.sat ?? lp(1.38, 1.15, nt); passV.uniforms.con.value = o.con ?? 1.08;
  W.hour = hour;
}
const _tc = new THREE.Color();
export function ring(id, pos, { r = 12, color = C.yellow, alpha = 1, t = 0 } = {}) {
  let m = W.rings[id];
  if (!m) { m = W.rings[id] = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 64), new THREE.MeshBasicMaterial({ color, transparent: true, toneMapped: false, depthWrite: false })); m.rotation.x = -Math.PI / 2; W.ctx.scene.add(m); }
  m.visible = alpha > 0.01; m.position.set(pos[0], 0.5, pos[2]); m.scale.setScalar(r * (1 + 0.06 * Math.sin(t * 6))); m.material.opacity = alpha; m.material.color.set(color);
}

// ═════════════════════════════ camera ═════════════════════════════
export function cam(target, { dist = 300, az = 30, el = 55, fov = 24 } = {}) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180;
  return { pos: [target[0] + dist * Math.cos(e) * Math.sin(a), target[1] + dist * Math.sin(e), target[2] + dist * Math.cos(e) * Math.cos(a)], target: target.slice(), fov, near: 2, far: 5000 };
}
export function glide(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [ta, a] = keys[i], [tb, b] = keys[i + 1]; if (t <= tb) { const k = sm((t - ta) / (tb - ta)); const m = (u, v) => u.map((x, j) => x + (v[j] - x) * k); return { ...a, pos: m(a.pos, b.pos), target: m(a.target, b.target), fov: a.fov + (b.fov - a.fov) * k }; } }
  return keys[keys.length - 1][1];
}
export function drift(p, t, amp = 3) { return { ...p, pos: [p.pos[0] + Math.sin(t * 0.5) * amp, p.pos[1], p.pos[2] + Math.cos(t * 0.4) * amp] }; }

// ═════════════════════════════ captions + HUD ═════════════════════════════
const THEME = {
  font: '"Barlow Condensed", Inter, Fallback, sans-serif',
  bg: '#b9c7d6', light: { hemi: ['#dfe8f2', '#9a8f78', 1], key: ['#fff4e2', 2.9], rim: ['#9fb8ff', 0.25], env: 0.15 },
  grade: 'radial-gradient(115% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)', grain: 0.035,
  cap: {
    y: 300, size: 92, maxChars: 18, maxWords: 4,
    group(el) { el.style.columnGap = '18px'; el.style.rowGap = '4px'; el.style.lineHeight = '1.02'; },
    word(e, w, s) {
      const p = s.k, key = s.key && s.age > -0.05;
      e.style.opacity = p <= 0 ? 0 : 1; e.style.fontWeight = 700; e.style.textTransform = 'uppercase'; e.style.letterSpacing = '0.5px';
      e.style.transform = `translateY(${((1 - B.eo(p)) * 30).toFixed(1)}px)`;
      e.style.color = key ? '#111' : '#fff'; e.style.padding = key ? '0 14px 2px' : '0 2px';
      e.style.background = key ? C.yellow : 'transparent'; e.style.transform += key ? ' rotate(-1.5deg)' : '';
      e.style.textShadow = key ? 'none' : '0 4px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.45)';
      e.style.boxShadow = key ? '0 6px 0 rgba(0,0,0,0.35)' : 'none';
      e.style.filter = s.said && !key ? 'brightness(0.88)' : 'none';
    },
  },
};
export function timer(ctx, hour, o = {}) {
  const e = B.el('timer', () => B.div('position:absolute;left:70px;top:150px;display:flex;align-items:center;gap:18px;padding:12px 26px 12px 18px;background:rgba(10,10,12,0.78);border-radius:8px;color:#fff;font-family:"Barlow Condensed",Inter,Fallback,sans-serif;font-weight:700;font-size:52px;letter-spacing:1px', '<i style="width:34px;height:34px;border-radius:50%;display:inline-block"></i><span></span><b style="font-size:26px;letter-spacing:3px;opacity:.8;display:flex;align-items:center;gap:8px"><em style="width:14px;height:14px;border-radius:50%;background:#ff3b3b;display:inline-block"></em><u style="text-decoration:none"></u></b>'));
  e.style.opacity = o.alpha ?? 1; const n = hour > 18.7 || hour < 5.8;
  e.children[0].style.background = n ? '#dfe6ff' : '#ffc93a'; e.children[0].style.boxShadow = n ? 'inset -10px -4px 0 #9aa6d6' : '0 0 18px #ffb000';
  e.children[1].textContent = fmt(hour); e.children[2].lastChild.textContent = o.label ?? 'TIMELAPSE';
  e.children[2].firstChild.style.opacity = Math.floor(ctx.t * 2) % 2 ? 0.25 : 1;
}
export function tag(ctx, id, pos, text, o = {}) {
  const e = B.el('tag:' + id, () => B.div('position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center', '<div style="padding:8px 22px 10px;background:#fff;color:#111;font-family:\'Barlow Condensed\',Inter,Fallback,sans-serif;font-weight:700;font-size:46px;text-transform:uppercase;white-space:nowrap;box-shadow:0 8px 0 rgba(0,0,0,.3)"></div><div style="width:4px;height:60px;background:#fff"></div><div style="width:14px;height:14px;border-radius:50%;background:#fff"></div>'));
  e.firstChild.textContent = text; e.firstChild.style.background = o.color || '#fff'; const a = o.alpha ?? 1; e.style.opacity = a;
  B.project(ctx, pos, (x, y, vis) => { e.style.left = x.toFixed(1) + 'px'; e.style.top = (y + (1 - a) * 20).toFixed(1) + 'px'; if (!vis) e.style.opacity = 0; });
}
export function big(ctx, id, text, o = {}) {
  const e = B.el('big:' + id, () => B.div('position:absolute;left:50%;transform:translateX(-50%);text-align:center;font-family:"Barlow Condensed",Inter,Fallback,sans-serif;font-weight:700;color:#fff;text-transform:uppercase', '<div style="background:#111;padding:6px 34px 10px;line-height:1;letter-spacing:-1px;white-space:nowrap"></div><div style="display:inline-block;background:#ffd400;color:#111;font-size:46px;padding:4px 18px;margin-top:10px;letter-spacing:2px"></div>'));
  e.style.top = (o.y ?? 1080) + 'px'; e.style.opacity = o.alpha ?? 1; e.firstChild.style.fontSize = (o.size ?? 190) + 'px'; e.firstChild.textContent = text;
  e.lastChild.textContent = o.sub || ''; e.lastChild.style.display = o.sub ? 'inline-block' : 'none'; e.style.transform = `translateX(-50%) scale(${o.scale ?? 1})`;
}
