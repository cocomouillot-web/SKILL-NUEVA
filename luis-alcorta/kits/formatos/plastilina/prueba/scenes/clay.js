/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Plastilina: the look. Matte clay material with fingerprints, stop-motion stepping, sets, stepped camera, clay wipes, captions and big text.
// Nothing here knows about a topic. All time passed to animation code should be snapped with snap(t): that is what makes it stop-motion.
import * as THREE from 'three';
import * as U from '/engine/core/util.js';
export { U };

export const STEP = 12;                                    // poses per second ("on twos", as a hand-animated puppet)
export const snap = (t) => Math.floor(t * STEP + 1e-6) / STEP;
export const stepOf = (t) => Math.floor(t * STEP + 1e-6);
export const rnd = (n, seed = 0) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };   // pure hash 0..1
export const jit = (T, seed = 0, amp = 1) => (rnd(stepOf(T), seed) - 0.5) * 2 * amp;                                            // per-pose wobble

export const INK = '#3b1a0c', CREAM = '#fff4dc', SUN = '#ffd24a';

// ---------- the material: matte clay, dents and fingerprints in the shader (needs no UVs, works on any geometry) ----------
const boil = { value: 0 };
const NOISE = `
float cHash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float cNoise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(cHash(i),cHash(i+vec3(1,0,0)),f.x),mix(cHash(i+vec3(0,1,0)),cHash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(cHash(i+vec3(0,0,1)),cHash(i+vec3(1,0,1)),f.x),mix(cHash(i+vec3(0,1,1)),cHash(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const HEIGHT = `
float clayH(vec3 p,float px){
  float h=(cNoise(p*.42+uBoil*.13)-.5)*.26*uLump+(cNoise(p*1.25)-.5)*.07*uLump;
  float vis=1.-smoothstep(.06,.15,px);
  if(vis>.001&&uPrint>.001){
    vec3 q=p*.26,i0=floor(q); float r=0.;
    for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){
      vec3 c=i0+vec3(float(x),float(y),float(z)); float on=step(.42,cHash(c+7.));
      vec3 o=c+vec3(cHash(c),cHash(c+3.),cHash(c+5.)); float d=length((q-o)*vec3(1.,.72,1.));
      float m=smoothstep(.56,.22,d)*on; if(m>0.) r+=m*sin(d*102.+cNoise(q*4.)*5.);
    }
    h+=r*.015*uPrint*vis;
    h+=(cNoise(p*vec3(5.,16.,5.))-.5)*.011*uPrint*vis;
  }
  return h;
}`;
function clayPatch(m, o) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uBoil: boil, uPrint: { value: o.prints }, uLump: { value: o.lump }, uK: { value: o.k }, uWob: { value: o.wob } });
    s.vertexShader = 'varying vec3 vClayP; uniform float uBoil,uK,uWob;\n' + NOISE + '\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vClayP=position*uK;
      transformed+=normal*(cNoise(position*uK*.55+vec3(uBoil*3.1,uBoil*1.7,uBoil*2.3))-.5)*uWob;`);
    s.fragmentShader = 'varying vec3 vClayP; uniform float uBoil,uPrint,uLump;\n' + NOISE + HEIGHT + '\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float px=length(fwidth(vClayP)); float h=clayH(vClayP,px);
        vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);
        float det=dot(sx,R1)*faceDirection; vec3 g=sign(det)*(dFdx(h)*R1+dFdy(h)*R2);
        normal=normalize(abs(det)*normal-g); }`);
  };
  m.customProgramCacheKey = () => 'clay-v1';
}
const matCache = new Map();
// clay('#hex') or clay('#hex', { rough, prints 0..1, lump 0..1, wob (surface boil in cm, 0 = rock steady), k (world cm per geometry unit), gloss })
export function clay(color, o = {}) {
  const c = { rough: 0.74, prints: 1, lump: 1, wob: 0.05, k: 1, ...o };
  const key = [color, c.rough, c.prints, c.lump, c.wob, c.k, !!c.vertexColors].join('|');
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: c.rough, metalness: 0, vertexColors: !!c.vertexColors, envMapIntensity: 0.55 });
  clayPatch(m, c); matCache.set(key, m); return m;
}

// ---------- geometry helpers: every helper returns a Mesh that casts and receives shadows ----------
const geoCache = new Map();
const cached = (k, f) => { if (!geoCache.has(k)) geoCache.set(k, f()); return geoCache.get(k); };
const m3 = (geo, color, o) => { const m = new THREE.Mesh(geo, color?.isMaterial ? color : clay(color, o)); m.castShadow = m.receiveShadow = true; return m; };
export const ball = (r, color, o) => m3(cached(`b${r}`, () => new THREE.SphereGeometry(r, 48, 36)), color, o);
export const pill = (r, len, color, o) => m3(cached(`p${r}|${len}`, () => new THREE.CapsuleGeometry(r, len, 10, 24)), color, o);
export const ring = (r, tube, color, arc = Math.PI * 2, o) => m3(cached(`t${r}|${tube}|${arc}`, () => new THREE.TorusGeometry(r, tube, 16, 56, arc)), color, o);
export const lathe = (pts, color, o, seg = 64) => m3(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg), color, o);
export const cyl = (r0, r1, h, color, o) => m3(cached(`c${r0}|${r1}|${h}`, () => new THREE.CylinderGeometry(r0, r1, h, 48)), color, o);
export function shapeGeo(shape, depth = 1, bevel = 0.2) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 20 });
  g.center(); return g;
}
export const extrude = (shape, depth, color, bevel, o) => m3(shapeGeo(shape, depth, bevel), color, o);
export function rrect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
// rounded slab, centred: w x h x d
export const slab = (w, h, d, color, r = 0.5, o) => { const b = Math.min(r * 0.6, d * 0.3); return extrude(rrect(Math.max(0.1, w - 2 * b), Math.max(0.1, h - 2 * b), r), Math.max(0.05, d - 2 * b), color, b, o); };
export function tube(points, r, color, o) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return m3(new THREE.TubeGeometry(curve, Math.max(24, points.length * 14), r, 12, false), color, o);
}
export const at = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); return m; };
export const addTo = (parent, ...kids) => { parent.add(...kids); return kids[0]; };
export function group(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; }

// soft dark patch under anything that sits on the floor (clay on a table needs it to feel heavy)
let shadowTex = null;
export function contact(parent, rx, rz = rx, a = 0.34) {
  if (!shadowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(40,15,5,1)'); gr.addColorStop(0.55, 'rgba(40,15,5,.55)'); gr.addColorStop(1, 'rgba(40,15,5,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); shadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(cached('cp', () => new THREE.PlaneGeometry(2, 2)), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: a, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.y = 0.03; m.renderOrder = 1; parent.add(m); return m;
}

// ---------- the set: a seamless paper-sweep, floor colour bending into wall colour ----------
export function makeSet(parent, { wall = '#ffb06a', floor = '#ee9f55', back = -24, bend = 16, w = 340, front = 150, h = 240 } = {}) {
  const nx = 2, nz = 60, g = new THREE.PlaneGeometry(w, 1, nx, nz), P = g.attributes.position, cols = new Float32Array(P.count * 3);
  const ca = new THREE.Color(floor), cb = new THREE.Color(wall), c = new THREE.Color();
  const lenF = front - (back + bend), lenA = bend * Math.PI / 2, lenW = h, total = lenF + lenA + lenW;
  for (let i = 0; i < P.count; i++) {
    const s = (i % (nx + 1)), r = Math.floor(i / (nx + 1)) / nz, d = r * total; let y, z, k;
    if (d < lenF) { z = front - d; y = 0; k = 0; }
    else if (d < lenF + lenA) { const a = (d - lenF) / bend; z = back + bend - Math.sin(a) * bend; y = bend - Math.cos(a) * bend; k = a / (Math.PI / 2); }
    else { z = back; y = bend + d - lenF - lenA; k = 1; }
    P.setXYZ(i, (s / nx - 0.5) * w, y, z);
    c.copy(ca).lerp(cb, k * k * (3 - 2 * k)); cols.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
  const sm = clay('#ffffff', { vertexColors: true, wob: 0, lump: 0.8, prints: 0.25 }); sm.side = THREE.DoubleSide; const m = new THREE.Mesh(g, sm); m.receiveShadow = true; parent.add(m); return m;
}

// ---------- animation helpers: all pure functions of (snapped) time ----------
export const pop = (T, t0, d = 0.42) => (T < t0 ? 0 : U.spring(U.clamp((T - t0) / d), 3.0, 5));    // 0 -> overshoot -> 1
export const gone = (T, t0, d = 0.25) => 1 - U.easeIn(U.inv(t0, t0 + d, T));                        // 1 -> 0
export const go = (T, t0, t1, ease = U.smooth) => ease(U.inv(t0, t1, T));                           // 0 -> 1
// a clay thing dropped from height h: position + squash (1 = rest). Lands at t0 + d, bounces once.
export function drop(T, t0, h, d = 0.33) {
  if (T < t0) return { y: h, sq: 1, on: false };
  const k = (T - t0) / d;
  if (k < 1) return { y: h * (1 - k * k), sq: 1.1, on: true };
  const a = (T - t0 - d) / 0.33;
  if (a < 1) return { y: Math.sin(a * Math.PI) * h * 0.09, sq: a < 0.28 ? 0.68 : 1.04, on: true };
  const b = (T - t0 - d - 0.33) / 0.17;
  return { y: 0, sq: b < 1 ? 0.92 + 0.08 * b : 1, on: true };
}
export const hop = (T, t0, h = 1, d = 0.42) => { const k = U.inv(t0, t0 + d, T); return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI) * h; };
export const hops = (T, t0, period, h = 1) => (T < t0 ? 0 : Math.abs(Math.sin((T - t0) / period * Math.PI)) * h);
export const shake = (T, t0, amp = 1, d = 0.5) => (T < t0 || T > t0 + d ? 0 : Math.sin((T - t0) * 44) * amp * (1 - (T - t0) / d));
export const beatNo = (T, t0, period) => Math.floor((T - t0) / period);
// where n round things land if they pile up: rows that get narrower going up, from a seed
export function pile(n, { w = 20, r = 1.4, seed = 3, depth = 3 } = {}) {
  const out = []; let row = 0, i = 0;
  while (i < n) {
    const cols = Math.max(2, Math.round((w - row * r * 0.9) / (r * 2)));
    for (let c = 0; c < cols && i < n; c++, i++) {
      const R = (k) => rnd(i * 13 + k, seed);
      out.push({ x: (c - (cols - 1) / 2) * r * 2 + (row % 2) * r * 0.5 + (R(1) - 0.5) * r * 0.4, y: row * r * 1.55, z: (R(2) - 0.5) * depth + (row % 2 ? -0.4 : 0.4), ry: (R(3) - 0.5) * 0.9 });
    }
    row++;
  }
  return out;
}

// ---------- beat wrapper: one call per scene file ----------
// def = { wall: colours for the bg fallback, build(S), sfx(S, add), update(S, T, t), camera(S, T) -> { pos, target, fov } in local cm }
export function beat(def) {
  let S = null;
  return {
    init(ctx, spec) {
      boot(ctx);
      const g = ctx.station(spec); g.position.set(...spec.o); g.visible = false;
      S = { g, ctx, spec, ...(def.inject ? def.inject(ctx) : {}) };
      def.build?.(S);
      def.sfx?.(S, (t, n, a = 1) => ctx.sfx(t, n, a));
    },
    update(ctx, t, spec) {
      frame(ctx, t);
      const on = t >= spec.t0 && t < spec.t1;
      S.g.visible = on;
      if (on) def.update?.(S, snap(t), t);
    },
    camera(ctx, t, spec) {
      const T = snap(U.clamp(t, spec.t0, spec.t1));
      const c = def.camera ? def.camera(S, T) : { pos: [0, 8, 76], target: [0, 5, 0] };
      const o = spec.o, w = 0.018;                                     // gate weave: the puppet stage is never perfectly still
      return { pos: [c.pos[0] + o[0] + jit(T, 1, w), c.pos[1] + o[1] + jit(T, 2, w), c.pos[2] + o[2]], target: [c.target[0] + o[0] + jit(T, 3, w * 0.6), c.target[1] + o[1] + jit(T, 4, w * 0.6), c.target[2] + o[2]], fov: c.fov ?? 32, roll: c.roll ?? 0 };
    },
  };
}
// camera path: keys [[time, [x,y,z] pos, [x,y,z] target, fov?], ...], eased between keys and held after the last
export function cam(T, keys) {
  if (T <= keys[0][0]) return { pos: keys[0][1], target: keys[0][2], fov: keys[0][3] ?? 32 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (T < b[0]) { const k = U.smooth(U.inv(a[0], b[0], T)); return { pos: a[1].map((v, j) => U.lerp(v, b[1][j], k)), target: a[2].map((v, j) => U.lerp(v, b[2][j], k)), fov: U.lerp(a[3] ?? 32, b[3] ?? 32, k) }; }
  }
  const z = keys[keys.length - 1]; return { pos: z[1], target: z[2], fov: z[3] ?? 32 };
}

// ---------- once-per-page setup and once-per-frame look ----------
let booted = false, layer = null, wipeMesh = null, capBox = null, capGroups = [], capCfg = {}, lastT = -1;
const textPool = new Map(); let used = new Set();
export function configureCaptions(o) { capCfg = o; }

function boot(ctx) {
  if (booted) return; booted = true;
  const comp = ctx.composer;
  comp.renderTarget1.samples = 4; comp.renderTarget2.samples = 4;      // the engine's composer has no antialiasing by default
  ctx.renderer.toneMapping = THREE.NeutralToneMapping;                 // keeps clay colours honest (ACES would wash them out)
  ctx.key.shadow.radius = 7; ctx.key.shadow.blurSamples = 16;
  layer = document.createElement('div'); layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
  ctx.fx.appendChild(layer);
  capBox = document.createElement('div');
  capBox.style.cssText = `position:absolute;left:70px;width:940px;bottom:${1920 - 1392}px;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-end;column-gap:16px;row-gap:0;font:900 68px/1.14 Nunito,Figtree,Fallback,sans-serif;letter-spacing:-.5px`;
  layer.appendChild(capBox);
  wipeMesh = new THREE.Mesh(new THREE.SphereGeometry(3.9, 48, 36), clay('#ffffff', { k: 7, wob: 0 })); wipeMesh.visible = false; wipeMesh.frustumCulled = false;
  ctx.scene.add(wipeMesh);
  document.fonts.load('900 80px Nunito').catch(() => {});
  capGroups = buildGroups(ctx.words);
}
function buildGroups(words) {
  const out = []; let cur = [], n = 0;
  words.forEach((w, i) => {
    const s = String(w.w).replace(/[.,;:]+$/, '');
    if (cur.length && n + s.length + 1 > 27) { out.push(cur); cur = []; n = 0; }
    cur.push({ s, t: w.s, e: w.e, i }); n += s.length + 1;
    if (/[.,;:?!]$/.test(w.w)) { out.push(cur); cur = []; n = 0; }
  });
  if (cur.length) out.push(cur);
  return out;
}
function drawCaptions(ctx, t) {
  const gi = capGroups.reduce((a, g, i) => (t >= g[0].t - 0.02 ? i : a), -1), g = capGroups[gi];
  const nx = capGroups[gi + 1];
  if (!g || capCfg.off || (nx ? t >= nx[0].t - 0.02 : t > g[g.length - 1].e + 0.8) || t > g[g.length - 1].e + 0.9) { capBox.style.display = 'none'; return; }
  capBox.style.display = 'flex';
  if (capBox.dataset.g !== String(gi)) {
    capBox.dataset.g = gi;
    capBox.innerHTML = g.map((w) => `<span data-i="${w.i}" style="display:inline-block;white-space:nowrap;-webkit-text-stroke:11px ${INK};paint-order:stroke fill">${w.s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('');
  }
  const accent = capCfg.accent || new Set(), T = snap(t);
  [...capBox.children].forEach((el, j) => {
    const w = g[j], dt = t - w.t;
    if (dt < -0.01) { el.style.visibility = 'hidden'; return; }
    const k = U.spring(U.clamp((T - w.t + 0.083) / 0.3), 3.2, 6);
    el.style.visibility = 'visible';
    el.style.color = accent.has(w.i) ? SUN : CREAM;
    el.style.transform = `translateY(${(1 - k) * 18 + jit(T, w.i, 0.8)}px) rotate(${jit(T, w.i + 50, 0.55)}deg) scale(${0.72 + 0.28 * k})`;
  });
}
// memoised per frame: called from every beat's update
function frame(ctx, t) {
  if (t === lastT) return; lastT = t;
  const T = snap(t), s = stepOf(t);
  boil.value = (s % 7) + 0.5;
  ctx.capHide = true; ctx.bloomK = 0; ctx.exposure = 1.0;
  ctx.hemi.color.set('#fff3e2'); ctx.hemi.groundColor.set('#a9755a'); ctx.hemi.intensity = 1.15;
  ctx.key.color.set('#fff0dc'); ctx.key.intensity = 2.15 + jit(T, 9, 0.035);       // tiny lamp flicker between exposures
  ctx.rim.color.set('#ffdcc0'); ctx.rim.intensity = 0.55;
  ctx.scene.environmentIntensity = 0.32;
  document.getElementById('grade').style.background = 'radial-gradient(120% 85% at 50% 48%, rgba(0,0,0,0) 62%, rgba(50,20,10,.2) 100%)';
  document.getElementById('grain').style.opacity = 0.035;
  used = new Set();
  ctx.after.push(() => {
    placeWipe(ctx, t);
    drawCaptions(ctx, t);
    ctx.after.push(() => { for (const [key, el] of textPool) if (!used.has(key)) el.style.display = 'none'; });
  });
}
function placeWipe(ctx, t) {
  const b = ctx.PLAN.find((p) => p.wipe && Math.abs(snap(t) - snap(p.t0)) < 0.26), cam3 = ctx.camera;
  if (!b) { wipeMesh.visible = false; return; }
  const dt = snap(t) - snap(b.t0), right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam3.quaternion), fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam3.quaternion);
  wipeMesh.visible = true; wipeMesh.material.color.set(b.wipe);
  wipeMesh.position.copy(cam3.position).addScaledVector(fwd, 6).addScaledVector(right, dt / 0.25 * 6.2);
  wipeMesh.updateMatrixWorld();
}

// ---------- big clay words: every letter is its own little piece, re-set by hand on each pose ----------
// lines: string or array (of strings or { text, color, size })
export function bigText(ctx, key, lines, { x = 540, y = 170, size = 118, color = INK, edge = null, align = 'center', k = 1, T = 0, gap = 0.98 } = {}) {
  used.add(key);
  const arr = (Array.isArray(lines) ? lines : [lines]).map((l) => (typeof l === 'string' ? { text: l } : l));
  let el = textPool.get(key);
  const sig = JSON.stringify([arr, size, color, edge, gap]);
  if (!el || el.dataset.sig !== sig) {
    if (!el) { el = document.createElement('div'); el.style.cssText = 'position:absolute;white-space:nowrap;font-family:Nunito,Figtree,Fallback,sans-serif;font-weight:900;letter-spacing:-.01em'; layer.appendChild(el); textPool.set(key, el); }
    el.dataset.sig = sig;
    el.innerHTML = arr.map((l) => {
      const c = l.color || color, sz = l.size || size, e = l.edge || edge;
      const sh = e ? `0 ${sz * 0.035}px 0 ${e},0 ${sz * 0.07}px 0 ${e},0 ${sz * 0.11}px ${sz * 0.14}px rgba(40,15,5,.35)` : `0 ${sz * 0.09}px ${sz * 0.14}px rgba(40,15,5,.18)`;
      return `<div style="font-size:${sz}px;line-height:${gap};color:${c};text-shadow:${sh}">` + [...l.text].map((ch) => `<span style="display:inline-block;white-space:pre">${ch === ' ' ? ' ' : ch.replace('&', '&amp;').replace('<', '&lt;')}</span>`).join('') + '</div>';
    }).join('');
  }
  el.style.display = k <= 0.001 ? 'none' : 'block';
  el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.textAlign = align;
  el.style.transform = `translateX(${align === 'center' ? '-50%' : '0'}) scale(${U.clamp(k, 0, 1.4)})`;
  el.style.transformOrigin = '50% 60%';
  [...el.querySelectorAll('span')].forEach((sp, i) => { sp.style.transform = `translateY(${jit(T, i + 200, 1.3)}px) rotate(${jit(T, i + 300, 0.8)}deg)`; });
}
// the same, pinned to a 3D point (call it from update)
export function labelAt(ctx, key, world, text, o = {}) {
  const v = new THREE.Vector3(...world);
  ctx.after.push(() => { const p = v.clone().project(ctx.camera); bigText(ctx, key, text, { ...o, x: (p.x * 0.5 + 0.5) * 1080, y: (-p.y * 0.5 + 0.5) * 1920 + (o.dy || 0) }); });
}
