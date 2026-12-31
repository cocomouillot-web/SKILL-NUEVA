/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Maqueta 3D, core: the miniature look. A warm table-top model shot with a tilt-shift lens.
// Nothing here knows about any topic. One call to setup(ctx) installs the lens, the colour and the shadows; frame() sets them per beat.
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// ---------- palette: painted model-maker colours, never neon ----------
export const INK = '#16324f';
export const CREAM = '#fff6e4';
export const BUTTER = '#ffd24a';
export const RASP = '#e8476a';
export const SKY = '#7fd4e8';
export const OAK = '#d8bc96';

// ---------- deterministic value noise ----------
const PERM = (() => {
  const p = new Uint8Array(512); let a = 91;
  for (let i = 0; i < 256; i++) { a = (a * 1664525 + 1013904223) >>> 0; p[i] = a >>> 24; }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  return p;
})();
const fade = (k) => k * k * (3 - 2 * k);
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = fade(x - xi), v = fade(y - yi);
  const h = (i, j) => PERM[(PERM[(xi + i) & 255] + yi + j) & 255] / 255;
  const a = h(0, 0) + (h(1, 0) - h(0, 0)) * u, b = h(0, 1) + (h(1, 1) - h(0, 1)) * u;
  return a + (b - a) * v;
}
export function fbm2(x, y, oct = 4) {
  let s = 0, amp = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += amp * noise2(x * f, y * f); n += amp; amp *= 0.5; f *= 2.03; }
  return s / n;
}

// ---------- canvas textures: the tactile part ----------
export function canvasTex(w, h, paint, { srgb = true, repeat = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat[0], repeat[1]); }
  return tex;
}
function pixels(g, W, H, fn) {
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, c = fn(x, y);
    img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = c[3] ?? 255;
  }
  g.putImageData(img, 0, 0);
}
const TEXCACHE = new Map();
const cached = (key, make) => TEXCACHE.get(key) || TEXCACHE.set(key, make()).get(key);
const repeatClone = (tex, r) => { const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(r[0], r[1]); t.needsUpdate = true; return t; };

export const woodTex = (r = [1, 1], tone = [216, 188, 150]) => repeatClone(cached('wood' + tone, () => canvasTex(1024, 1024, (g, W, H) => pixels(g, W, H, (x, y) => {
  const wobble = fbm2(x * 0.003, y * 0.006, 3) * 26;
  const ring = Math.sin((x * 0.11 + wobble) * 1.4) * 0.5 + 0.5, fine = noise2(x * 0.6, y * 0.01);
  const k = 0.88 + 0.06 * ring + 0.12 * (fine - 0.5);
  return [tone[0] * k, tone[1] * k, tone[2] * k];
}))), r);
export const speckBump = (r = [4, 4]) => repeatClone(cached('speck', () => canvasTex(512, 512, (g, W, H) => pixels(g, W, H, (x, y) => {
  const v = 128 + 90 * (noise2(x * 0.7, y * 0.7) - 0.5) + 70 * (fbm2(x * 0.08, y * 0.08, 3) - 0.5);
  return [v, v, v];
}), { srgb: false })), r);
export const brushBump = (r = [2, 2]) => repeatClone(cached('brush', () => canvasTex(512, 512, (g, W, H) => pixels(g, W, H, (x, y) => {
  const v = 128 + 110 * (noise2(x * 0.03, y * 0.8) - 0.5) + 30 * (noise2(x * 0.5, y * 0.5) - 0.5);
  return [v, v, v];
}), { srgb: false })), r);
export const sandTex = (r = [1, 1], tone = [233, 202, 150]) => repeatClone(cached('sand' + tone, () => canvasTex(1024, 1024, (g, W, H) => pixels(g, W, H, (x, y) => {
  const big = fbm2(x * 0.012, y * 0.012, 4), grit = noise2(x * 0.9, y * 0.9);
  const k = 0.82 + 0.28 * big + 0.12 * (grit - 0.5);
  return [tone[0] * k, tone[1] * k, tone[2] * k];
}))), r);
export const rippleNormal = (r = [3, 3]) => repeatClone(cached('ripple', () => canvasTex(512, 512, (g, W, H) => {
  const P = 64, hgt = (x, y) => { // tileable bumps: sum of integer-frequency waves with noise-free phase
    let s = 0; const u = x / W * Math.PI * 2, v = y / H * Math.PI * 2;
    const waves = [[3, 2, 0.3], [5, -3, 1.7], [-4, 6, 2.9], [8, 5, 4.1], [-9, 7, 5.3], [13, -6, 0.9], [11, 12, 2.2], [-15, 9, 3.6]];
    for (const [a, b, ph] of waves) s += Math.sin(a * u + b * v + ph) / Math.sqrt(a * a + b * b);
    return s * P;
  };
  pixels(g, W, H, (x, y) => {
    const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1);
    const n = new THREE.Vector3(-dx * 0.09, -dy * 0.09, 1).normalize();
    return [(n.x * 0.5 + 0.5) * 255, (n.y * 0.5 + 0.5) * 255, (n.z * 0.5 + 0.5) * 255];
  });
}, { srgb: false })), r);
export const causticTex = (r = [3, 3]) => repeatClone(cached('caustic', () => canvasTex(512, 512, (g, W, H) => {
  const wave = (x, y) => { const u = x / W * Math.PI * 2, v = y / H * Math.PI * 2;
    return Math.abs(Math.sin(3 * u + 2 * Math.sin(2 * v)) + Math.sin(4 * v + 2 * Math.sin(3 * u + 1)) + Math.sin(2 * u - 3 * v + 1.5)) / 3; };
  pixels(g, W, H, (x, y) => { const v = Math.pow(1 - wave(x, y), 7) * 255; return [v, v * 0.97, v * 0.86]; });
})), r);

// Painted surface: the one material most toys use. Matte, a little tooth, never glossy plastic.
export function paint(color, { rough = 0.66, bump = 0.03, r = [3, 3], map = null, metal = 0, side = THREE.FrontSide, emissive = null, emissiveIntensity = 1, kind = 'speck' } = {}) {
  return new THREE.MeshStandardMaterial({
    color, roughness: rough, metalness: metal, map, side,
    bumpMap: bump ? (kind === 'brush' ? brushBump(r) : speckBump(r)) : null, bumpScale: bump * 10,
    emissive: emissive || '#000000', emissiveIntensity, envMapIntensity: 0.7,
  });
}
export const woodMat = (r = [1, 1], o = {}) => new THREE.MeshStandardMaterial({ map: woodTex(r, o.tone), roughness: o.rough ?? 0.72, bumpMap: speckBump([r[0] * 3, r[1] * 3]), bumpScale: 0.2, envMapIntensity: 0.5 });
// Light that the bloom catches (lamps, sparks, pulses in a wire).
export const glow = (color, k = 2.2) => { const m = new THREE.MeshBasicMaterial({ color }); m.color.multiplyScalar(k); return m; };

// ---------- tilt-shift lens + colour: one screen-space pass, focus is a horizontal band ----------
const LENS = {
  uniforms: {
    tDiffuse: { value: null }, uFocus: { value: 0.5 }, uBand: { value: 0.14 }, uRange: { value: 0.3 }, uBlur: { value: 14 },
    uSat: { value: 1.18 }, uWarm: { value: 0.03 }, uRes: { value: new THREE.Vector2(1080, 1920) },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uFocus, uBand, uRange, uBlur, uSat, uWarm; uniform vec2 uRes; varying vec2 vUv;
    vec3 clean(vec3 c){ return (c.r == c.r && c.g == c.g && c.b == c.b) ? min(c, vec3(8.0)) : vec3(0.0); }
    void main(){
      float d = abs(vUv.y - uFocus);
      float coc = smoothstep(uBand, uBand + uRange, d);
      coc = coc * coc * uBlur;
      vec3 sum = clean(texture2D(tDiffuse, vUv).rgb); float w = 1.0;
      if (coc > 0.4) {
        for (int i = 1; i <= 26; i++) {
          float fi = float(i), r = sqrt(fi / 26.0), a = fi * 2.39996;
          vec3 c = clean(texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * coc / uRes).rgb);
          float wi = 1.0 + dot(c, vec3(0.33)) * 0.6;
          sum += c * wi; w += wi;
        }
      }
      vec3 col = sum / w;
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSat);
      col *= vec3(1.0 + uWarm, 1.0, 1.0 - uWarm * 1.3);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

let MQ = null;
export function setup(ctx) {
  if (MQ) return MQ;
  const { renderer, composer, key } = ctx;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  composer.renderTarget1.samples = 4; composer.renderTarget2.samples = 4;
  key.shadow.mapSize.set(4096, 4096);
  const lens = new ShaderPass(LENS);
  composer.insertPass(lens, 1);   // before bloom: bloom would spread any bad pixel over the whole frame
  MQ = { lens, sets: new Map(), need: new Set() };
  return MQ;
}

// A "set" is a group that any number of beats can share: it is visible this frame only if a beat asks for it.
export function registerSet(ctx, name, group) { const m = setup(ctx); m.sets.set(name, group); ctx.scene.add(group); group.visible = false; return group; }
export function hasSet(ctx, name) { return setup(ctx).sets.get(name); }
export function useSet(ctx, name) {
  const m = setup(ctx);
  if (!ctx.after.__mq) {
    ctx.after.__mq = true; m.need = new Set();
    ctx.after.push(() => { for (const [k, g] of m.sets) g.visible = m.need.has(k); });
  }
  m.need.add(name);
}

// Per-beat look. Call while the beat is current. focus: 0 bottom .. 1 top of the frame.
export function frame(ctx, { focus = 0.5, band = 0.14, range = 0.3, blur = 15, exposure = 1, sat = 1.08, warm = 0.015, ext = 60, target = [0, 0, 0], sun = [-0.62, 0.72, 0.42], key = 2.5, hemi = 1.25, env = 0.28, bloom = 0.16, bg = null, grain = 0.03, vignette = 0.16 } = {}) {
  const { lens } = setup(ctx), u = lens.uniforms;
  u.uFocus.value = focus; u.uBand.value = band; u.uRange.value = range; u.uBlur.value = blur; u.uSat.value = sat; u.uWarm.value = warm;
  ctx.exposure = exposure; ctx.bloomK = bloom;
  ctx.bg = bg || { top: '#efe2cd', mid: '#e3d2b8', bottom: '#d3bd9c' };
  ctx.key.color.set('#fff0dc'); ctx.key.intensity = key;
  ctx.hemi.color.set('#fbf4ea'); ctx.hemi.groundColor.set('#b7a48e'); ctx.hemi.intensity = hemi;
  ctx.rim.visible = false;
  ctx.scene.environmentIntensity = env;
  const g = document.getElementById('grade'); if (g) g.style.background = `radial-gradient(115% 80% at 50% 50%, rgba(60,30,10,0) 58%, rgba(60,30,10,${vignette}) 100%)`;
  const gr = document.getElementById('grain'); if (gr) gr.style.opacity = grain;
  ctx.after.push(() => {   // runs after the engine placed its studio light: replace it with a low sun whose shadow fits this shot
    const T = new THREE.Vector3(...target), S = new THREE.Vector3(...sun).normalize(), sc = ctx.key.shadow.camera;
    ctx.key.target.position.copy(T); ctx.key.position.copy(T).addScaledVector(S, ext * 3);
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = ext * 0.5; sc.far = ext * 6; sc.updateProjectionMatrix();
    ctx.key.shadow.bias = -0.0006; ctx.key.shadow.normalBias = ext * 0.0012; ctx.key.shadow.radius = 5;
    ctx.key.updateMatrixWorld(); ctx.key.target.updateMatrixWorld();
  });
}

// ---------- thread: the star material of this format. Any string, wire, rope or pipe. Static (draw on) or dynamic (reshape every frame). ----------
export const threadTex = (a = '#ffd24a', b = '#c98f1c') => cached('thread' + a + b, () => canvasTex(64, 64, (g, W, H) => {
  g.fillStyle = a; g.fillRect(0, 0, W, H);
  g.strokeStyle = b; g.lineWidth = 9;
  for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * 32 - 8, H + 8); g.lineTo(i * 32 + 72, -8); g.stroke(); }
}, { repeat: [1, 1] }));
export function makeThread(ctx, { radius = 0.2, color = '#ffd24a', dark = '#c98f1c', segs = 140, sides = 8, twist = 1.2, material = null, shadow = true, rough = 0.8 } = {}) {
  const rings = segs + 1, n = rings * sides;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) {
    const a = i * sides + j, b = i * sides + (j + 1) % sides, c = a + sides, d = b + sides;
    idx.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = material || new THREE.MeshStandardMaterial({ map: threadTex(color, dark).clone(), roughness: rough, envMapIntensity: 0.5 });
  if (!material) { mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping; mat.map.needsUpdate = true; }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = shadow; mesh.receiveShadow = false; mesh.frustumCulled = false;
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), R = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
  const self = {
    mesh, geo, length: 1,
    // pointAt(u, out): u 0..1 along the thread. Rebuilds the tube; cheap enough to call every frame.
    shape(pointAt, r = radius) {

      for (let i = 0; i < rings; i++) {
        const u = i / segs; pointAt(u, P);
        pointAt(Math.min(1, u + 0.002), R); pointAt(Math.max(0, u - 0.002), Q);
        T.copy(R).sub(Q); if (T.lengthSq() < 1e-10) T.set(0, 0, 1); T.normalize();
        N.set(Math.abs(T.y) > 0.9 ? 1 : 0, Math.abs(T.y) > 0.9 ? 0 : 1, 0).cross(T).normalize(); B.copy(T).cross(N);
        for (let j = 0; j < sides; j++) {
          const a = (j / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * sides + j) * 3;
          const nx = N.x * c + B.x * s, ny = N.y * c + B.y * s, nz = N.z * c + B.z * s;
          pos[k] = P.x + nx * r; pos[k + 1] = P.y + ny * r; pos[k + 2] = P.z + nz * r;
          nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
          uv[(i * sides + j) * 2] = j / sides; uv[(i * sides + j) * 2 + 1] = 0;
        }

      }
      // length-based stripe coordinate
      let acc = 0; pointAt(0, Q);
      for (let i = 0; i < rings; i++) {
        pointAt(i / segs, P); acc += P.distanceTo(Q); Q.copy(P);
        const v = (acc / (r * 8)) * twist;
        for (let j = 0; j < sides; j++) uv[(i * sides + j) * 2 + 1] = v;
      }
      self.length = acc;
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.uv.needsUpdate = true;
      return self;
    },
    // show only the part from..to (0..1)
    draw(from = 0, to = 1) {
      const a = Math.floor(THREE.MathUtils.clamp(from, 0, 1) * segs), b = Math.ceil(THREE.MathUtils.clamp(to, 0, 1) * segs);
      mesh.visible = b > a; geo.setDrawRange(a * sides * 6, (b - a) * sides * 6); return self;
    },
  };
  return self;
}
// Sample a list of points as a smooth curve: returns a pointAt(u, out) usable by shape().
export function smoothPath(points, tension = 0.5) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), false, 'centripetal', tension);
  const fn = (u, out) => curve.getPointAt(THREE.MathUtils.clamp(u, 0, 1), out);
  fn.curve = curve;
  return fn;
}
// Glowing pulses that travel inside a thread (light, water, trucks of data, whatever flows).
export function makeBeads(ctx, n, { color = '#fff4cf', size = 0.3, k = 1.5 } = {}) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), glow(color, k), n);
  mesh.frustumCulled = false; mesh.castShadow = false;
  const M = new THREE.Matrix4(), hide = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i++) mesh.setMatrixAt(i, hide);
  return { mesh, n, size,
    put(i, p, s = 1) { M.makeScale(size * s, size * s, size * s).setPosition(p); mesh.setMatrixAt(i, s > 0 ? M : hide); mesh.instanceMatrix.needsUpdate = true; },
    clear() { for (let i = 0; i < n; i++) mesh.setMatrixAt(i, hide); mesh.instanceMatrix.needsUpdate = true; } };
}
export function shadowed(obj, cast = true, receive = true) { obj.traverse((o) => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } }); return obj; }
