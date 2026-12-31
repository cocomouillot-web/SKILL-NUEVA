/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Viaje 3D: el espacio y lo que lo atraviesa. Todo se dibuja con primitivas y código, sin imágenes copiadas.
// Código de color sugerido: azul = lo que viaja de ida, ámbar = lo que vuelve o el calor propio, blanco = luz del Sol.
import * as THREE from 'three';
import { hideArcs as hideMarks } from './texto.js';

export const SIGNAL = '#79c6ff';
export const AMBER = '#ffc45a';
export const LIGHT = '#fff2d6';
// Una dirección fija para "casa" hace que todos los planos coincidan en dónde queda. Abajo se lee bien en vertical.
export const HOME_DIR = new THREE.Vector3(0.2, -0.9, 0.39).normalize();

const RESET = [];
export const onFrameReset = (fn) => { RESET.push(fn); };

const seedNoise = (() => {
  const P = new Uint8Array(512);
  let a = 77;
  for (let i = 0; i < 256; i++) { a = (a * 1664525 + 1013904223) >>> 0; P[i] = a >>> 24; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  return P;
})();
const fade = (k) => k * k * (3 - 2 * k);
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
  const h = (i, j, k) => seedNoise[(seedNoise[(seedNoise[(xi + i) & 255] + yi + j) & 255] + zi + k) & 255] / 255;
  const lx = (a, b) => a + (b - a) * u;
  const ly = (a, b) => a + (b - a) * v;
  const bottom = ly(lx(h(0, 0, 0), h(1, 0, 0)), lx(h(0, 1, 0), h(1, 1, 0)));
  const top = ly(lx(h(0, 0, 1), h(1, 0, 1)), lx(h(0, 1, 1), h(1, 1, 1)));
  return bottom + (top - bottom) * w;
}
export function fbm(x, y, z, oct = 4) {
  let s = 0, amp = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += amp * noise3(x * f, y * f, z * f); n += amp; amp *= 0.5; f *= 2.03; }
  return s / n;
}

export function canvasTex(w, h, paint, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------- antialiasing: thin structures need it, and the engine's composer has none by default ----------
export function enableMSAA(ctx) {
  const comp = ctx.composer;
  if (comp.__msaa) return;
  comp.__msaa = true;
  comp.renderTarget1.samples = 4;
  comp.renderTarget2.samples = 4;
}

// ---------- sky: one sphere of faint galaxy and one cloud of stars, both pinned at infinity ----------
const skyVertex = `varying vec3 vDir; uniform mat3 uRot;
  void main(){ vDir = uRot * position; vec4 c = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(vDir, 1.0); gl_Position = c; gl_Position.z = c.w * 0.9999; }`;

function paintGalaxy(g, W, H) {
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const lat = (y / H - 0.5) * Math.PI;
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * 2 * Math.PI;
      const sx = Math.cos(lat) * Math.cos(lon), sy = Math.sin(lat), sz = Math.cos(lat) * Math.sin(lon);
      const n = fbm(sx * 3.4 + 3, sy * 3.4 + 9, sz * 3.4 + 1, 6);
      const dark = fbm(sx * 7 + 11, sy * 9, sz * 7 + 7, 5);
      const band = Math.exp(-Math.pow((sy + (n - 0.5) * 0.22) / 0.13, 2));
      const lanes = Math.max(0, 1 - Math.max(0, dark - 0.46) * 5.5 * Math.exp(-Math.pow(sy / 0.07, 2)));
      const grain = 0.6 + 0.4 * fbm(sx * 22, sy * 22, sz * 22, 2);
      const v = Math.max(0, band * Math.pow(n * 1.4, 2) * lanes * grain);
      const i = (y * W + x) * 4;
      img.data[i] = Math.min(255, v * 138);
      img.data[i + 1] = Math.min(255, v * 146);
      img.data[i + 2] = Math.min(255, v * 176);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
}

function starCloud(n, seed, inBand) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), siz = new Float32Array(n);
  let a = seed >>> 0;
  const R = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tints = [[1, 1, 1], [0.8, 0.88, 1], [1, 0.9, 0.75], [1, 0.78, 0.62]];
  for (let i = 0; i < n; i++) {
    const lon = R() * Math.PI * 2;
    const yy = inBand ? (R() + R() + R() - 1.5) * 0.3 : R() * 2 - 1;
    const r = Math.sqrt(Math.max(0, 1 - yy * yy));
    pos.set([r * Math.cos(lon), yy, r * Math.sin(lon)], i * 3);
    const tint = tints[Math.floor(R() * tints.length)];
    const b = Math.pow(R(), 5);
    const lum = 0.22 + 0.78 * b;
    col.set([tint[0] * lum, tint[1] * lum, tint[2] * lum], i * 3);
    siz[i] = 1.5 + 3.2 * b;
  }
  return { pos, col, siz };
}

function makeSky(ctx) {
  const uRot = { value: new THREE.Matrix3() };
  const galaxyTex = canvasTex(1536, 768, paintGalaxy);
  const galaxyMat = new THREE.ShaderMaterial({
    uniforms: { uRot, uA: { value: 0 }, uMap: { value: galaxyTex } },
    vertexShader: skyVertex, side: THREE.BackSide, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
    fragmentShader: `varying vec3 vDir; uniform float uA; uniform sampler2D uMap;
      void main(){ vec3 d = normalize(vDir); vec2 uv = vec2(fract(atan(d.z, d.x) / 6.28318), 0.5 - asin(clamp(d.y, -1., 1.)) / 3.14159);
        gl_FragColor = vec4(texture2D(uMap, uv).rgb * uA, 1.0); }`,
  });
  const galaxy = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), galaxyMat);
  galaxy.frustumCulled = false; galaxy.renderOrder = -100;
  const A = starCloud(2600, 11, false), B = starCloud(4200, 23, true);
  const merge = (k) => { const out = new Float32Array(A[k].length + B[k].length); out.set(A[k]); out.set(B[k], A[k].length); return out; };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(merge('pos'), 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(merge('col'), 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(merge('siz'), 1));
  const starMat = new THREE.ShaderMaterial({
    uniforms: { uRot, uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform mat3 uRot; attribute vec3 aColor; attribute float aSize; varying vec3 vC;
      void main(){ vC = aColor; vec4 c = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(uRot * position, 1.0); gl_Position = c; gl_Position.z = c.w * 0.9999; gl_PointSize = aSize; }`,
    fragmentShader: `uniform float uA; varying vec3 vC;
      void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = 1.0 - smoothstep(0.25, 1.0, r); gl_FragColor = vec4(vC * a * uA, 1.0); }`,
  });
  const stars = new THREE.Points(geo, starMat);
  stars.frustumCulled = false; stars.renderOrder = -99;
  const group = new THREE.Group();
  group.add(galaxy, stars);
  ctx.scene.add(group);
  const euler = new THREE.Euler(), m4 = new THREE.Matrix4();
  return {
    group,
    set(starA, bandA, rx = 0, ry = 0, rz = 0) {
      group.visible = starA > 0.001 || bandA > 0.001;
      starMat.uniforms.uA.value = starA;
      galaxyMat.uniforms.uA.value = bandA;
      euler.set(rx, ry, rz);
      uRot.value.setFromMatrix4(m4.makeRotationFromEuler(euler));
    },
  };
}

// ---------- beam: a line of constant pixel width between two world points, with a travelling head ----------
export function makeBeam(ctx, { color = SIGNAL, width = 3 } = {}) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  geo.setAttribute('aEnd', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 1]), 1));
  geo.setAttribute('aSide', new THREE.BufferAttribute(new Float32Array([-1, 1, -1, 1]), 1));
  geo.setIndex([0, 2, 1, 1, 2, 3]);
  const uniforms = {
    uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uW: { value: width },
    uRes: { value: new THREE.Vector2(ctx.W, ctx.H) }, uC: { value: new THREE.Color(color) }, uBase: { value: 0.1 },
    uHead: { value: -1 }, uTail: { value: 0.2 }, uGain: { value: 1 }, uReach: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute float aEnd, aSide; uniform vec3 uA, uB; uniform float uW; uniform vec2 uRes; varying float vU, vS;
      void main(){
        vec4 a = projectionMatrix * viewMatrix * vec4(uA, 1.0), b = projectionMatrix * viewMatrix * vec4(uB, 1.0);
        float ua = 0.0, ub = 1.0;
        if (a.w < 0.5) { float k = (0.5 - a.w) / (b.w - a.w); a = mix(a, b, k); ua = k; }
        if (b.w < 0.5) { float k = (0.5 - b.w) / (a.w - b.w); b = mix(b, a, k); ub = 1.0 - k; }
        vec2 d = normalize((b.xy / b.w - a.xy / a.w) * uRes), n = vec2(-d.y, d.x);
        vec4 c = mix(a, b, aEnd);
        c.xy += n * aSide * uW / uRes * 2.0 * c.w;
        gl_Position = c; vU = mix(ua, ub, aEnd); vS = aSide;
      }`,
    fragmentShader: `uniform vec3 uC; uniform float uBase, uHead, uTail, uGain, uReach; varying float vU, vS;
      void main(){
        float cross = exp(-vS * vS * 3.2);
        float base = uBase * step(vU, uReach);
        float k = clamp((vU - (uHead - uTail)) / max(uTail, 0.0001), 0.0, 1.0);
        float tail = (uHead >= 0.0 && vU <= uHead) ? k * k * k : 0.0;
        vec3 col = uC * (base + tail * 2.2) + vec3(1.0) * tail * tail * 0.8;
        gl_FragColor = vec4(col * cross * uGain, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 40;
  ctx.scene.add(mesh);
  return {
    mesh,
    set(a, b, { base = 0.1, head = -1, tail = 0.2, gain = 1, reach = 1, px } = {}) {
      mesh.visible = true;
      uniforms.uA.value.copy(a); uniforms.uB.value.copy(b);
      uniforms.uBase.value = base; uniforms.uHead.value = head; uniforms.uTail.value = tail;
      uniforms.uGain.value = gain; uniforms.uReach.value = reach;
      if (px != null) uniforms.uW.value = px;
    },
    color(c) { uniforms.uC.value.set(c); },
    hide() { mesh.visible = false; },
  };
}

// ---------- glow dot: a light of fixed pixel size, for anything too far away to be a body ----------
export function makeDot(ctx, { color = '#ffffff', size = 60, core = 0.12, fall = 2.6 } = {}) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
  const uniforms = { uS: { value: size }, uC: { value: new THREE.Color(color) }, uA: { value: 1 }, uCore: { value: core }, uPow: { value: fall } };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform float uS; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uS; }',
    fragmentShader: `uniform vec3 uC; uniform float uA, uCore, uPow;
      void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
        float halo = pow(max(1.0 - r, 0.0), uPow), core = 1.0 - smoothstep(uCore * 0.45, uCore, r);
        gl_FragColor = vec4((uC * halo * 1.15 + vec3(1.0) * core * 1.8) * uA, 1.0); }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false; pts.renderOrder = 45;
  ctx.scene.add(pts);
  return {
    obj: pts,
    set(pos, { alpha = 1, size: s, core: c } = {}) {
      pts.visible = alpha > 0.002;
      pts.position.copy(pos);
      uniforms.uA.value = alpha;
      if (s != null) uniforms.uS.value = Math.min(620, s);
      if (c != null) uniforms.uCore.value = c;
    },
    hide() { pts.visible = false; },
  };
}

// ---------- Earth: rough continents drawn by hand from longitude and latitude, roughened by noise ----------
const LAND = [
  [[-168, 65], [-156, 71], [-128, 70], [-110, 73], [-95, 72], [-82, 70], [-78, 62], [-65, 60], [-55, 52], [-65, 45], [-75, 38], [-81, 31], [-81, 25], [-85, 30], [-96, 28], [-97, 20], [-90, 17], [-83, 10], [-79, 8], [-88, 13], [-105, 20], [-115, 30], [-124, 40], [-130, 54], [-150, 60], [-165, 56]],
  [[-79, 9], [-68, 12], [-52, 5], [-35, -6], [-39, -17], [-48, -25], [-58, -38], [-66, -48], [-72, -53], [-74, -40], [-71, -20], [-81, -5]],
  [[-53, 60], [-22, 70], [-20, 80], [-60, 83], [-72, 77]],
  [[-10, 36], [-9, 44], [-2, 49], [6, 54], [8, 58], [20, 60], [24, 70], [40, 67], [70, 72], [105, 77], [140, 72], [175, 68], [165, 60], [140, 54], [135, 45], [122, 38], [120, 28], [108, 18], [105, 9], [98, 16], [90, 22], [80, 12], [72, 20], [60, 25], [52, 16], [44, 13], [35, 28], [35, 36], [27, 37], [14, 40], [4, 43], [-3, 37]],
  [[-17, 15], [-16, 28], [-6, 35], [10, 37], [20, 32], [32, 31], [38, 18], [51, 11], [40, -4], [36, -20], [28, -33], [18, -34], [12, -17], [9, 3], [-7, 5]],
  [[114, -22], [122, -18], [131, -12], [142, -11], [146, -19], [153, -28], [147, -38], [132, -33], [116, -34]],
  [[44, -16], [50, -14], [47, -25], [44, -24]],
  [[131, 34], [141, 37], [142, 44], [136, 36]],
  [[96, 4], [106, -6], [118, -8], [120, 2], [110, 2]],
  [[-180, -72], [-120, -74], [-60, -66], [0, -70], [60, -67], [120, -67], [180, -72], [180, -90], [-180, -90]],
];

function buildEarthMaps() {
  const W = 1024, H = 512;
  const mask = document.createElement('canvas'); mask.width = W; mask.height = H;
  const mg = mask.getContext('2d', { willReadFrequently: true });
  mg.fillStyle = '#000'; mg.fillRect(0, 0, W, H); mg.fillStyle = '#fff';
  for (const poly of LAND) {
    mg.beginPath();
    poly.forEach(([lon, lat], i) => { const x = ((lon + 180) / 360) * W, y = ((90 - lat) / 180) * H; if (i) mg.lineTo(x, y); else mg.moveTo(x, y); });
    mg.closePath(); mg.fill();
  }
  const landData = mg.getImageData(0, 0, W, H).data;
  const landAt = (x, y) => landData[(((Math.round(y) + H) % H) * W + ((Math.round(x) + W) % W)) * 4] / 255;
  const paint = (out, fn) => {
    const g = out.getContext('2d'), img = g.createImageData(out.width, out.height), k = W / out.width;
    for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) {
      const c = fn(x * k, y * k), i = (y * out.width + x) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  };
  const sphere = (x, y) => { const lat = ((0.5 - y / H) * Math.PI), lon = (x / W) * Math.PI * 2; return [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), lat]; };
  const dayC = document.createElement('canvas'); dayC.width = 768; dayC.height = 384;
  paint(dayC, (x, y) => {
    const [sx, sy, sz, lat] = sphere(x, y);
    const wx = (fbm(sx * 5 + 1, sy * 5, sz * 5, 3) - 0.5) * 42, wy = (fbm(sx * 5 + 9, sy * 5 + 4, sz * 5, 3) - 0.5) * 30;
    const land = landAt(x + wx, y + wy);
    const n = fbm(sx * 7 + 2, sy * 7, sz * 7 + 5, 4);
    const absLat = Math.abs(lat) / (Math.PI / 2);
    let c;
    if (land > 0.5) {
      const dry = Math.exp(-Math.pow((absLat - 0.28) / 0.13, 2));
      const greens = [46 + n * 40, 92 + n * 52, 48 + n * 18], sand = [176 + n * 40, 146 + n * 34, 92 + n * 18];
      const m = Math.min(1, dry * (0.4 + n));
      c = greens.map((v, i) => v + (sand[i] - v) * m);
      if (absLat > 0.78) c = [228, 234, 240];
    } else {
      const d = 0.72 + n * 0.5;
      c = [10 * d, 52 * d, 118 * d];
      if (absLat > 0.9) c = [214, 224, 236];
    }
    return c;
  });
  const cloudC = document.createElement('canvas'); cloudC.width = 768; cloudC.height = 384;
  paint(cloudC, (x, y) => {
    const [sx, sy, sz] = sphere(x, y);
    const n = fbm(sx * 3.2 + (sy * 2.4), sy * 6.5 + 3, sz * 3.2 + 8, 5);
    const v = Math.max(0, Math.min(1, (n - 0.5) * 5.2)) * 255;
    return [v, v, v];
  });
  const lightsC = document.createElement('canvas'); lightsC.width = 768; lightsC.height = 384;
  paint(lightsC, (x, y) => {
    const [sx, sy, sz] = sphere(x, y);
    const on = landAt(x, y) > 0.5 && fbm(sx * 26, sy * 26, sz * 26, 2) > 0.62 && fbm(sx * 4 + 3, sy * 4, sz * 4, 2) > 0.5;
    const v = on ? 255 : 0;
    return [v, v * 0.78, v * 0.42];
  });
  const toTex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  return { day: toTex(dayC), clouds: toTex(cloudC, false), lights: toTex(lightsC) };
}

export function makeEarth(ctx) {
  const maps = buildEarthMaps();
  const sunDir = { value: new THREE.Vector3(1, 0, 0) };
  const surface = new THREE.ShaderMaterial({
    uniforms: { uDay: { value: maps.day }, uClouds: { value: maps.clouds }, uLights: { value: maps.lights }, uSun: sunDir, uCloudShift: { value: 0 } },
    vertexShader: `varying vec3 vN, vV; varying vec2 vUv;
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * position); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D uDay, uClouds, uLights; uniform vec3 uSun; uniform float uCloudShift; varying vec3 vN, vV; varying vec2 vUv;
      void main(){ vec3 n = normalize(vN); float l = dot(n, uSun);
        float day = smoothstep(-0.08, 0.28, l), lit = clamp(l * 0.9 + 0.12, 0.0, 1.0);
        vec3 base = texture2D(uDay, vUv).rgb;
        float cloud = texture2D(uClouds, vUv + vec2(uCloudShift, 0.0)).r;
        vec3 col = mix(base, vec3(0.96), cloud * 0.82) * lit * day * 1.45;
        col += texture2D(uLights, vUv).rgb * (1.0 - day) * (1.0 - cloud) * 0.9;
        float rim = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 3.0);
        col += vec3(0.32, 0.6, 1.0) * rim * (0.2 + 1.2 * day);
        gl_FragColor = vec4(col, 1.0); }`,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), surface);
  const glowMat = new THREE.ShaderMaterial({
    uniforms: { uSun: sunDir, uA: { value: 1 } }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN, vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * position); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uSun; uniform float uA; varying vec3 vN, vV;
      void main(){ float f = pow(clamp(1.0 + dot(normalize(vN), normalize(vV)) * 1.05, 0.0, 1.0), 2.2);
        float day = smoothstep(-0.4, 0.5, dot(normalize(vN), uSun));
        gl_FragColor = vec4(vec3(0.3, 0.58, 1.0) * f * (0.1 + day) * uA, 1.0); }`,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.12, 56, 36), glowMat);
  const tilt = new THREE.Group();
  tilt.rotation.z = -0.41;
  tilt.add(body);
  const group = new THREE.Group();
  group.add(tilt, halo);
  ctx.scene.add(group);
  const EARTH = {
    group, body,
    place(pos, r, spin, sun) {
      group.visible = true;
      group.position.copy(pos);
      group.scale.setScalar(r);
      body.rotation.y = spin;
      sunDir.value.copy(sun).normalize();
      surface.uniforms.uCloudShift.value = spin * 0.012;
    },
    hide() { group.visible = false; },
  };
  onFrameReset(() => EARTH.hide());
  return EARTH;
}

// ---------- the Sun: boiling surface and a soft corona ----------
export function makeSun(ctx, { hot = [255, 238, 144], cool = [255, 118, 24], glow = '#ffb14a' } = {}) {
  const tex = canvasTex(512, 256, (g, W, H) => {
    const img = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const lat = (y / H - 0.5) * Math.PI, lon = (x / W) * Math.PI * 2;
      const sx = Math.cos(lat) * Math.cos(lon), sy = Math.sin(lat), sz = Math.cos(lat) * Math.sin(lon);
      const n = fbm(sx * 7 + 3, sy * 7, sz * 7 + 1, 5), i = (y * W + x) * 4;
      const v = Math.min(1, Math.max(0, (n - 0.28) * 2.1));
      for (let c = 0; c < 3; c++) img.data[i + c] = cool[c] + (hot[c] - cool[c]) * (c === 2 ? v * v : v);
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 56, 36), new THREE.MeshBasicMaterial({ map: tex }));
  const corona = makeDot(ctx, { color: glow, size: 300, core: 0.001 });
  ctx.scene.add(mesh);
  const SUN = {
    mesh, corona,
    place(pos, r, spin, coronaPx, coronaA = 1) {
      mesh.visible = true; mesh.position.copy(pos); mesh.scale.setScalar(r); mesh.rotation.y = spin;
      corona.set(pos, { alpha: coronaA, size: coronaPx, core: 0.001 });
    },
    hide() { mesh.visible = false; corona.hide(); },
  };
  onFrameReset(() => SUN.hide());
  return SUN;
}

// ---------- any other planet: rock or gas bands, optional rings ----------
export function makePlanet(ctx, { kind = 'bandas', colors = ['#d9c08f', '#b8955f', '#ecdcb4', '#8f7147'], rings = null, tilt = 0.4 } = {}) {
  const cols = colors.map((c) => new THREE.Color(c));
  const tex = canvasTex(1024, 512, (g, W, H) => {
    const img = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const lat = (y / H - 0.5) * Math.PI, lon = (x / W) * Math.PI * 2;
      const sx = Math.cos(lat) * Math.cos(lon), sy = Math.sin(lat), sz = Math.cos(lat) * Math.sin(lon);
      const n = kind === 'bandas'
        ? fbm(sy * 9 + (fbm(sx * 3, sy * 3, sz * 3, 3) - 0.5) * 0.7, sy * 3, 0.5, 4)
        : fbm(sx * 4 + 2, sy * 4, sz * 4 + 5, 6);
      const p = Math.min(0.999, Math.max(0, (n - 0.25) * 2)) * (cols.length - 1);
      const a = cols[Math.floor(p)], b = cols[Math.floor(p) + 1], m = p - Math.floor(p), i = (y * W + x) * 4;
      img.data[i] = (a.r + (b.r - a.r) * m) * 255; img.data[i + 1] = (a.g + (b.g - a.g) * m) * 255; img.data[i + 2] = (a.b + (b.b - a.b) * m) * 255; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  const sunDir = { value: new THREE.Vector3(1, 0, 0) };
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uSun: sunDir },
    vertexShader: 'varying vec3 vN; varying vec2 vUv; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uSun; varying vec3 vN; varying vec2 vUv;
      void main(){ float l = 0.13 + 0.87 * smoothstep(-0.12, 0.8, dot(normalize(vN), uSun)); gl_FragColor = vec4(texture2D(uMap, vUv).rgb * l * 0.86, 1.0); }`,
  }));
  const axis = new THREE.Group();
  axis.rotation.z = tilt;
  axis.add(body);
  let ring = null;
  if (rings) {
    const { inner = 1.35, outer = 2.3, color = '#d8c8a4' } = rings;
    const ringTex = canvasTex(1024, 8, (g, W, H) => {
      g.clearRect(0, 0, W, H);
      for (let x = 0; x < W; x++) {
        const n = fbm(x * 0.03, 1.7, 0.2, 4), fine = fbm(x * 0.2, 3.1, 0.9, 2);
        const gap = x > W * 0.62 && x < W * 0.68 ? 0.06 : 1;
        g.fillStyle = `rgba(255,255,255,${Math.min(1, (n * 1.15 + fine * 0.25) * gap).toFixed(3)})`;
        g.fillRect(x, 0, 1, H);
      }
    });
    const geo = new THREE.RingGeometry(inner, outer, 180, 1);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - inner) / (outer - inner), 0.5);
    ring = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: ringTex, color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = Math.PI / 2;
    axis.add(ring);
  }
  const group = new THREE.Group();
  group.add(axis);
  ctx.scene.add(group);
  const planet = {
    group, body, ring,
    place(pos, r, spin, sun) { group.visible = true; group.position.copy(pos); group.scale.setScalar(r); body.rotation.y = spin; sunDir.value.copy(sun).normalize(); },
    hide() { group.visible = false; },
  };
  onFrameReset(() => planet.hide());
  return planet;
}

// ---------- a front of light or sound: a thin arc that sweeps the frame ----------
export function makeFront(ctx, { color = LIGHT, width = 0.42, size = 1200 } = {}) {
  const uniforms = { uR: { value: 0 }, uW: { value: width }, uA: { value: 1 }, uC: { value: new THREE.Color(color) } };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uR, uW, uA; uniform vec3 uC; varying vec2 vP;
      void main(){ float d = length(vP) - uR; float line = exp(-d * d / (uW * uW));
        float wake = d < 0.0 ? exp(d / (uW * 40.0)) * 0.05 : 0.0;
        gl_FragColor = vec4(uC * (line * 0.9 + wake) * uA, 1.0); }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  mesh.frustumCulled = false; mesh.renderOrder = 30;
  ctx.scene.add(mesh);
  const front = {
    mesh,
    set(ctx2, centre, radius, alpha = 1) {
      mesh.visible = true; mesh.position.copy(centre);
      uniforms.uR.value = Math.max(0.01, radius); uniforms.uA.value = alpha;
      ctx2.after.push(() => { mesh.quaternion.copy(ctx2.camera.quaternion); });
    },
    hide() { mesh.visible = false; },
  };
  onFrameReset(() => front.hide());
  return front;
}

// ---------- a dotted trail along any path, revealed from the start ----------
export function makeTrail(ctx, points, { color = AMBER, px = 5 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))));
  const n = 170, pos = new Float32Array(n * 3), u = new Float32Array(n);
  for (let i = 0; i < n; i++) { const k = i / (n - 1); pos.set(curve.getPoint(k).toArray(), i * 3); u[i] = k; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aU', new THREE.BufferAttribute(u, 1));
  const uniforms = { uReach: { value: 0 }, uA: { value: 1 }, uPx: { value: px }, uC: { value: new THREE.Color(color) } };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aU; uniform float uReach, uPx; varying float vK;
      void main(){ vK = 1.0 - smoothstep(uReach - 0.05, uReach, aU); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uPx; }`,
    fragmentShader: `uniform vec3 uC; uniform float uA; varying float vK;
      void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(uC * (1.0 - smoothstep(0.3, 1.0, r)) * vK * uA * 0.9, 1.0); }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false; pts.renderOrder = 30;
  ctx.scene.add(pts);
  const trail = { pts, set(reach, alpha = 1) { pts.visible = reach > 0.001; uniforms.uReach.value = reach * 1.06; uniforms.uA.value = alpha; }, hide() { pts.visible = false; } };
  onFrameReset(() => trail.hide());
  return trail;
}

// ---------- a whole made of equal tiles: one piece against the total, for comparing sizes ----------
export function makeMosaic(ctx, { cols = 6, rows = 13, paint, canvas = [600, 1300] }) {
  const tex = canvasTex(canvas[0], canvas[1], paint);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  const group = new THREE.Group(), tiles = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const geo = new THREE.PlaneGeometry(0.93, 0.93), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (c + uv.getX(i)) / cols, 1 - (r + 1 - uv.getY(i)) / rows);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(c - (cols - 1) / 2, (rows - 1) / 2 - r, 0);
    m.userData = { c, r };
    group.add(m); tiles.push(m);
  }
  ctx.scene.add(group);
  const mosaic = {
    group, tiles,
    // the whole assembles outward from one tile; wave counts tiles of distance already reached
    build(from, wave) {
      for (const m of tiles) {
        const k = Math.min(1, Math.max(0, (wave - Math.hypot(m.userData.c - from[0], m.userData.r - from[1])) / 1.6));
        m.visible = k > 0.001; m.scale.setScalar(Math.max(0.0001, k * k * (3 - 2 * k)));
      }
    },
    hide() { group.visible = false; },
  };
  onFrameReset(() => mosaic.hide());
  return mosaic;
}

// ---------- specks that pass the camera: the only thing that shows speed out here ----------
export function makeSpecks(ctx, { n = 120, along = HOME_DIR, from = -40, to = 3400, spread = 700 } = {}) {
  const a = along.clone().normalize();
  const up = new THREE.Vector3(0, 1, 0).addScaledVector(a, -a.y).normalize(), side = a.clone().cross(up).normalize();
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const ang = i * 2.39996 + 9 * fbm(i * 0.9, 1.3, 4.1, 2), r = 30 + spread * Math.pow(fbm(i * 1.37, 2.2, 7.1, 2), 2.2);
    const p = a.clone().multiplyScalar(from + (i / n) * (to - from)).addScaledVector(up, Math.cos(ang) * r).addScaledVector(side, Math.sin(ang) * r);
    pos.set(p.toArray(), i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: '#c9d7ee', size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  ctx.scene.add(pts);
  const specks = { pts, set(alpha) { pts.visible = alpha > 0.001; mat.opacity = alpha; }, hide() { pts.visible = false; } };
  onFrameReset(() => specks.hide());
  return specks;
}

// ---------- lo que corre en cada cuadro ----------
let SKY = null;

// Llamalo en el init de cada escena. Deja listo el antialias y el cielo.
export function setup(ctx) {
  enableMSAA(ctx);
  if (!SKY) { SKY = makeSky(ctx); SKY.set(0, 0); }
  return { sky: SKY };
}

// Is this beat the one on screen? (Beats are plain cuts, so exactly one is live per frame.)
export const live = (t, spec) => t >= spec.t0 && t < spec.t1;

// Llamalo primero en update cuando la escena esté viva: negro total, luz dura de un solo lado,
// y fundido corto a negro al entrar y salir. Esa es la única transición del formato.
export function frame(ctx, t, spec, { dipIn = 0.4, dipOut = 0.28, bloom = 0.55, exposure = 1, hemi = 0.03, env = 0.12, key = 2.6, rim = 0.5 } = {}) {
  ctx.capHide = true;
  ctx.bg = { top: '#000000', mid: '#000000', bottom: '#000000' };
  ctx.bloomK = bloom;
  ctx.hemi.intensity = hemi;
  ctx.scene.environmentIntensity = env;
  ctx.key.intensity = key;
  ctx.rim.intensity = rim;
  const k = Math.min(dipIn > 0 ? ctx.U.inv(spec.t0, spec.t0 + dipIn, t) : 1, dipOut > 0 ? ctx.U.inv(spec.t1, spec.t1 - dipOut, t) : 1);
  ctx.exposure = exposure * ctx.U.smooth(k);
  SKY.set(0, 0);
  RESET.forEach((f) => f());
  hideMarks();
}

// The engine's key light always sits at target + (30, 60, 50). This re-aims it after the camera is placed.
const sunV = new THREE.Vector3();
export function aimSun(ctx, dir) {
  ctx.after.push(() => {
    sunV.copy(dir).normalize();
    ctx.key.position.copy(ctx.key.target.position).addScaledVector(sunV, 85);
  });
}

// ---------- cámara y escala ----------
// Alto en unidades de lo que ve la cámara a la distancia d. Con esto se piensa en píxeles: unidades por píxel = frameH(d, fov) / 1920.
export const frameH = (d, fov) => 2 * d * Math.tan(THREE.MathUtils.degToRad(fov / 2));
export const logLerp = (a, b, k) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);
// Salto de escala: distancia en curva logarítmica y objetivo que sigue a la distancia, así el sujeto no se escapa del cuadro.
export function scaleJump(ctx, t, { t0, t1, d0, d1, target0, target1 }) {
  const d = logLerp(d0, d1, ctx.U.smoother(ctx.U.inv(t0, t1, t)));
  const share = ctx.U.clamp((d - d0) / (d1 - d0));
  return { d, target: new THREE.Vector3(...target0).lerp(new THREE.Vector3(...target1), share) };
}
