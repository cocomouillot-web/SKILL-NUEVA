/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Maqueta 3D, water: the sea as a block of tinted resin on a wooden base, or the same sea with no edges for shots inside it.
import * as THREE from 'three';
import { speckBump, paint, woodMat, sandTex, causticTex, rippleNormal, canvasTex, fbm2, noise2, SKY } from './mq_core.js';
import { part, rbox, ball, makeRock, makeWeed, makeFish } from './mq_toys.js';

export const DEPTH = 20;
export function bedY(x, z) {
  const big = (fbm2(x * 0.03 + 7, z * 0.03 + 3, 4) - 0.5) * 7;
  const dune = Math.sin(x * 0.42 + 2.2 * Math.sin(z * 0.13)) * 0.22;
  return -DEPTH + big + dune;
}

function terrain(w, d, sx, sz, mat) {
  const g = new THREE.PlaneGeometry(w, d, sx, sz); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, bedY(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}
// a vertical panel whose top or bottom edge follows the sea bed, for the cut faces of the block
function bedPanel(xa, za, xb, zb, yFrom, follow, mat, n = 80) {
  const pos = [], uv = [], idx = [], len = Math.hypot(xb - xa, zb - za);
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = xa + (xb - xa) * k, z = za + (zb - za) * k, y = bedY(x, z);
    const yA = follow === 'top' ? y : yFrom, yB = follow === 'top' ? yFrom : y;
    pos.push(x, yA, z, x, yB, z); uv.push(k * len, yA, k * len, yB);
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

export function makeSea(ctx, { W = 34, D = 28, base = 7 } = {}) {
  const group = new THREE.Group(), open = new THREE.Group(), block = new THREE.Group(); group.add(open, block);
  const caustic = causticTex([0.09, 0.09]);
  const sand = (r) => new THREE.MeshStandardMaterial({ map: sandTex(r), bumpMap: speckBump([r[0] * 8, r[1] * 8]), bumpScale: 1.2, roughness: 0.95, emissive: '#fff3d0', emissiveMap: caustic, emissiveIntensity: 0.34, envMapIntensity: 0.2 });
  // UVs of a plane cover 0..1: keep the caustic pattern the same size in both terrains
  const sandOpen = sand([26, 26]), sandBlock = sand([4, 3]); sandBlock.color.set('#c4f0e4');
  const ripple = rippleNormal([1, 1]);
  const water = (repeat, opacity) => { const n = ripple.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(...repeat); n.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ color: '#1787a8', transparent: true, opacity, roughness: 0.16, metalness: 0, normalMap: n, normalScale: new THREE.Vector2(0.55, 0.55), side: THREE.DoubleSide, envMapIntensity: 1.5, depthWrite: false }); };

  // ---- open sea: no edges, for falling into it ----
  open.add(terrain(420, 420, 170, 170, sandOpen));
  const topOpen = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), water([40, 40], 0.72)); topOpen.rotation.x = -Math.PI / 2; topOpen.renderOrder = 2; topOpen.receiveShadow = true; open.add(topOpen);
  const rays = [];
  const rayMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 0.3 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uA; varying vec2 vUv; void main(){ float e = smoothstep(0.0,0.3,vUv.x)*smoothstep(1.0,0.7,vUv.x); float v = vUv.y*vUv.y; gl_FragColor = vec4(vec3(1.0,0.96,0.78)*e*v*uA, 1.0); }' });
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4 + (i % 3) * 2.5, 26), rayMat());
    m.position.set(-22 + i * 7.5, -11, -8 - (i % 4) * 9); m.rotation.z = 0.2; m.castShadow = false; open.add(m); rays.push(m);
  }
  const bubbles = new THREE.InstancedMesh(ball(1, 10, 8), new THREE.MeshStandardMaterial({ color: '#e8fbff', roughness: 0.15, transparent: true, opacity: 0.75 }), 44);
  bubbles.frustumCulled = false; open.add(bubbles);
  const R = ctx.U.rng(19), bub = Array.from({ length: 44 }, () => [R() * 40 - 20, R() * 44 - 30, R(), 0.08 + R() * 0.2]);
  const rocks = [[-7, -4, 2.2], [6.5, -11, 2.8], [-10.5, -16, 1.7], [9, 2, 1.5], [-5, 8, 1.2], [13, -22, 3], [-15, -28, 3.2], [4.2, -18, 1.3], [-3.6, -12, 1], [3.8, -4, 0.8]];
  for (const [x, z, r] of rocks) { const k = makeRock(ctx, { r }); k.group.position.set(x, bedY(x, z) + r * 0.2, z); open.add(k.group); }
  const weeds = [[-4.2, -2], [4.6, -7], [-8, -10], [8.8, -16], [-6.4, 4], [5.4, 3.5], [-12, -20], [3, -13], [-3.2, -15], [4.6, -22], [-2.6, -24], [-3.4, -7]].map(([x, z], i) => {
    const w = makeWeed(ctx, { h: 3.6 + (i % 3) * 1.1, color: i % 2 ? '#3f9d7c' : '#6bb36a' }); w.group.position.set(x, bedY(x, z), z); open.add(w.group); return w;
  });
  const fish = [['#f28fa5', 2.6, -5, -12, 1], ['#ffd24a', 2.0, 7, -8, -1], ['#ff9e7a', 1.8, -2, -17, 1], ['#9fd8ff', 2.2, 11, -20, -1]].map(([color, len, x, z, dir], i) => {
    const y = -DEPTH + 7 + (i % 3) * 2.2, f = makeFish(ctx, { color, len, wire: -y }); f.group.position.set(x, y, z); f.group.rotation.y = dir > 0 ? 0 : Math.PI; open.add(f.group); return { f, x, y, z, dir, seed: i * 2.3 };
  });

  // ---- block: the same sea cut with a saw and set on a wooden base ----
  block.add(terrain(W, D, 130, 86, sandBlock));
  const strata = canvasTex(512, 256, (g, w, h) => {
    const bands = ['#d9b47c', '#b98d5e', '#c9a06f', '#8f6a48', '#a97f58', '#6f5238'];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x += 2) {
      const k = (y + 16 * Math.sin(x * 0.03) + 18 * noise2(x * 0.02, y * 0.02)) / h, c = bands[Math.min(5, Math.max(0, Math.floor(k * 6)))];
      g.fillStyle = c; g.fillRect(x, y, 2, 1);
    }
  }, { repeat: [0.05, 0.14] });
  const soil = new THREE.MeshStandardMaterial({ map: strata, roughness: 0.95, side: THREE.DoubleSide });
  const bottom = -DEPTH - base;
  const faces = [[-W / 2, D / 2, W / 2, D / 2], [W / 2, D / 2, W / 2, -D / 2], [-W / 2, -D / 2, -W / 2, D / 2], [W / 2, -D / 2, -W / 2, -D / 2]];
  for (const f of faces) { const m = bedPanel(f[0], f[1], f[2], f[3], bottom, 'top', soil); m.castShadow = true; block.add(m); }
  const grad = canvasTex(8, 256, (g, w, h) => { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, 'rgba(70,200,214,0.30)'); c.addColorStop(0.6, 'rgba(32,150,180,0.46)'); c.addColorStop(1, 'rgba(18,108,146,0.62)'); g.fillStyle = c; g.fillRect(0, 0, w, h); });
  const wall = new THREE.MeshBasicMaterial({ map: grad, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  for (const f of faces) {
    const m = bedPanel(f[0], f[1], f[2], f[3], 0, 'bottom', wall);
    const uv = m.geometry.attributes.uv, pos = m.geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 + pos.getY(i) / (DEPTH + 4));
    m.renderOrder = 1; block.add(m);
  }
  const topBlock = new THREE.Mesh(new THREE.PlaneGeometry(W, D), water([4, 3], 0.5)); topBlock.rotation.x = -Math.PI / 2; topBlock.renderOrder = 2; topBlock.receiveShadow = true; block.add(topBlock);
  const plinth = part(block, rbox(W + 4, 3.4, D + 4, 0.6), woodMat([1.4, 1]), 0, bottom - 1.7, 0);
  plinth.receiveShadow = true;
  for (const [x, z, r] of [[-11, -7, 2.6], [11, 6, 2], [12, -10, 2.8], [-13, 8, 1.6]]) { const k = makeRock(ctx, { r }); k.group.position.set(x, bedY(x, z) + r * 0.2, z); block.add(k.group); }
  const blockWeeds = [[-9, 3], [7.5, -5], [-14, -4], [14, 11], [5.5, 11]].map(([x, z], i) => {
    const w = makeWeed(ctx, { h: 4 + (i % 3) * 1.2, color: i % 2 ? '#3f9d7c' : '#6bb36a' }); w.group.position.set(x, bedY(x, z), z); block.add(w.group); return w;
  });

  const M = new THREE.Matrix4();
  return { group, open, block, W, D, bottom, topOpen, topBlock, rays,
    // call once a frame while the set is on screen. mode: 'open' | 'block'
    update(t, mode, { underwater = false } = {}) {
      open.visible = mode === 'open'; block.visible = mode === 'block';
      caustic.offset.set(t * 0.012, t * 0.008);
      const top = mode === 'open' ? topOpen : topBlock; if (mode === 'block') top.material.color.set('#0d9fbc');
      top.material.normalMap.offset.set(t * 0.016, -t * 0.012);
      if (mode === 'open') {
        top.material.opacity = underwater ? 0.85 : 0.74; top.material.color.set(underwater ? '#a9e9e6' : '#1787a8');
        rays.forEach((m, i) => { m.visible = underwater; m.material.uniforms.uA.value = 0.24 + 0.1 * Math.sin(t * 0.7 + i * 1.8); m.rotation.z = 0.2 + 0.03 * Math.sin(t * 0.4 + i); });
        for (let i = 0; i < 44; i++) { const b = bub[i], y = -30 + ((b[1] + 30 + t * (2 + b[2] * 2)) % 44); const s = y > -0.4 ? 0 : b[3]; M.makeScale(s, s, s).setPosition(b[0] + Math.sin(t * 2 + i) * 0.3, y, b[2] * 30 - 16); bubbles.setMatrixAt(i, M); }
        bubbles.instanceMatrix.needsUpdate = true;
        weeds.forEach((w, i) => w.sway(t, i));
        for (const o of fish) { const sw = ((o.dir * (t * 0.9 + o.seed * 5) + 60) % 60 + 60) % 60 - 30; o.f.group.position.x = o.x + sw; o.f.swim(t, o.seed); }
      } else blockWeeds.forEach((w, i) => w.sway(t, i));
    },
    // fog + backdrop while the camera is under the surface
    underwaterLook(ctx2, k = 1) {
      ctx2.fog = { near: 5 + 60 * (1 - k), far: 52 + 900 * (1 - k), color: '#2c97ad' };
      return { top: '#7ddbdd', mid: '#34a7b9', bottom: '#1b7f99' };
    },
    SKY,
  };
}

// The object on the sea bed that a story is about: one thick line lying on the floor along Z, that can be hooked, lifted, cut and hauled up.
export function pathOnBed(z, r) { const x = 2.2 * Math.sin(z * 0.045); return [x, bedY(x, z) + r * 0.75, z]; }

// A thick line lying on the bed along Z. Two threads meet at z0: until it snaps they read as one. Hook it, snap it, haul an end up.
export function makeBedLine(ctx, { r = 0.42, color = '#ffd24a', dark = '#c98f1c', zMin = -160, zMax = 60, beads = 26 } = {}) {
  const group = new THREE.Group();
  const near = makeThreadLazy(ctx, { radius: r, color, dark, segs: 150 }), far = makeThreadLazy(ctx, { radius: r, color, dark, segs: 190 });
  group.add(near.mesh, far.mesh);
  for (const th of [near, far]) { th.mesh.material.transparent = true; th.mesh.renderOrder = 3; }
  const pulses = makeBeadsLazy(ctx, beads, { size: r * 1.08 }); group.add(pulses.mesh);
  const capMat = paint('#c77b36', { rough: 0.35, metal: 0.5, bump: 0 }), ringMat = paint('#8f6a1c', { rough: 0.7 });
  const end = () => { const g = new THREE.Group(); part(g, new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.08, 16), ringMat, 0, 0, 0, Math.PI / 2); part(g, new THREE.CylinderGeometry(r * 0.46, r * 0.46, r * 0.9, 12), capMat, 0, 0, r * 0.42, Math.PI / 2); group.add(g); return g; };
  const endNear = end(), endFar = end();
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  const self = { group, near, far, pulses, r, tipNear: new THREE.Vector3(), tipFar: new THREE.Vector3(),
    // state: all pure inputs. z0 where it can break, lift/bx bulge at z0, gap between the ends (0 = whole), flail decaying wobble,
    // haul {to: Vector3, k} drags the near end up to a point, range [zA,zB] of what is drawn, flow speed of the pulses (0 stops them).
    set({ t, z0 = 0, lift = 0, bx = 0, gap = 0, flail = 0, haul = null, zA = zMin, zB = zMax, width = 7, flow = 0.09, alive = 1, every = 1 }) {
      const P = (z, out, side) => {
        const [x, y] = pathOnBed(z, r), d = z - z0, gg = Math.exp(-(d * d) / (width * width));
        const fl = gap > 0 ? flail * gg * Math.sin(t * 19 + side) : 0;
        out.set(x + bx * gg + fl, y + lift * gg + Math.abs(fl) * 0.5, z);
        if (haul && side > 0) { const h = Math.exp(-Math.pow((z - z0 - gap) / 11, 2)) * haul.k; out.lerp(haul.to, h); }
        return out;
      };
      self.P = P;
      near.shape((u, out) => P(zB + (z0 + gap - zB) * u, out, 1));
      far.shape((u, out) => P(z0 - gap + (zA - z0 + gap) * u, out, -1));
      P(z0 + gap, A, 1); P(z0 + gap + 0.5, B, 1); endNear.position.copy(A); endNear.lookAt(A.clone().add(A.clone().sub(B))); self.tipNear.copy(A);
      P(z0 - gap, A, -1); P(z0 - gap - 0.5, B, -1); endFar.position.copy(A); endFar.lookAt(A.clone().add(A.clone().sub(B))); self.tipFar.copy(A);
      endNear.visible = endFar.visible = gap > 0;
      // pulses come from the near side and die at a break
      for (let i = 0; i < beads; i++) {
        const span = zB - zA, ph = ((i / beads - t * flow) % 1 + 1) % 1, z = zA + ph * span;
        const cut = gap > 0 && z < z0 + gap;
        P(z, A, z >= z0 ? 1 : -1);
        pulses.put(i, A, cut || i % every ? 0 : alive * (1 + 0.12 * Math.sin(t * 9 + i)));
      }
    },
  };
  return self;
}
import { makeThread as makeThreadLazy, makeBeads as makeBeadsLazy } from './mq_core.js';
