/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Maqueta 3D, land: a piece of ground cut with a saw and set on a wooden base. Top colour, relief and strata are parameters. Build on top with makeTown, makeForest, makePeg.
import * as THREE from 'three';
import { paint, woodMat, canvasTex, fbm2, noise2, speckBump } from './mq_core.js';
import { part, rbox } from './mq_toys.js';

export const gentle = (x, z) => (fbm2(x * 0.05 + 3, z * 0.05 + 9, 3) - 0.5) * 2.4;
export function makeLandBlock(ctx, { W = 34, D = 30, depth = 8, relief = gentle, top = '#9cc77c', patches = null, bands = ['#7fae63', '#a97f58', '#8f6a48', '#b98d5e', '#6f5238'] } = {}) {
  const group = new THREE.Group(), h = (x, z) => relief(x, z);
  const tex = canvasTex(1024, 1024, (g, w, hh) => {
    g.fillStyle = top; g.fillRect(0, 0, w, hh);
    for (let y = 0; y < hh; y += 3) for (let x = 0; x < w; x += 3) { const v = fbm2(x * 0.012, y * 0.012, 3) - 0.5; g.fillStyle = v > 0 ? `rgba(255,250,210,${v * 0.26})` : `rgba(40,70,30,${-v * 0.24})`; g.fillRect(x, y, 3, 3); }
    if (patches) patches(g, w, hh, (x) => ((x + W / 2) / W) * w, (z) => ((z + D / 2) / D) * hh);   // paint fields, roads, plazas in model coordinates
  });
  const geo = new THREE.PlaneGeometry(W, D, 110, 96); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, bumpMap: speckBump([10, 10]), bumpScale: 0.8 })); ground.receiveShadow = true; group.add(ground);
  const strata = canvasTex(512, 256, (g, w, hh) => { for (let y = 0; y < hh; y++) for (let x = 0; x < w; x += 2) { const k = (y + 14 * Math.sin(x * 0.03) + 16 * noise2(x * 0.02, y * 0.02)) / hh; g.fillStyle = bands[Math.min(bands.length - 1, Math.max(0, Math.floor(k * bands.length)))]; g.fillRect(x, y, 2, 1); } }, { repeat: [0.05, 1 / (depth + 3)] });
  const soil = new THREE.MeshStandardMaterial({ map: strata, roughness: 0.95, side: THREE.DoubleSide });
  const bottom = -depth;
  for (const [xa, za, xb, zb] of [[-W / 2, D / 2, W / 2, D / 2], [W / 2, D / 2, W / 2, -D / 2], [-W / 2, -D / 2, -W / 2, D / 2], [W / 2, -D / 2, -W / 2, -D / 2]]) {
    const pos = [], uv = [], idx = [], n = 70, len = Math.hypot(xb - xa, zb - za);
    for (let i = 0; i <= n; i++) { const k = i / n, x = xa + (xb - xa) * k, z = za + (zb - za) * k, y = h(x, z); pos.push(x, y, z, x, bottom, z); uv.push(k * len, y, k * len, bottom); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, soil); m.castShadow = true; group.add(m);
  }
  part(group, rbox(W + 4, 3, D + 4, 0.6), woodMat([1.4, 1]), 0, bottom - 1.5, 0).receiveShadow = true;
  return { group, h, W, D, bottom: bottom - 3 };
}
