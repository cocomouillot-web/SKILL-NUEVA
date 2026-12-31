/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Optional puppet: a clay brain with a face and rolled worms of clay for folds.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, ball, group, clay, rnd, contact } from './clay.js';
import { addFace } from './cast.js';
let folds = null;
function foldGeo() {
  if (folds) return folds;
  const parts = [];
  for (let n = 0; n < 34; n++) {
    let az = rnd(n, 1) * Math.PI * 2, el = (rnd(n, 2) - 0.2) * 1.4; const da = (rnd(n, 3) - 0.5) * 0.5, de = (rnd(n, 4) - 0.5) * 0.3, pts = [];
    const front = Math.cos(az) > 0.25 && el < 0.72 && el > -0.72 && Math.abs(Math.sin(az)) < 0.62;
    if (front) continue;
    for (let i = 0; i < 7; i++) { az = az + da + Math.sin(i * 1.7 + n) * 0.18; el = el + de + Math.cos(i * 1.3 + n) * 0.08; pts.push(new THREE.Vector3(Math.sin(az + Math.PI / 2 - Math.PI / 2) * Math.cos(el) * 7.1, Math.sin(el) * 5.75, Math.cos(az) * Math.cos(el) * 6.7)); }
    parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.62, 10, false));
  }
  folds = mergeGeometries(parts); return folds;
}
export function makeBrain(parent, { color = '#f59aa7', fold = '#ec8294', scale = 1 } = {}) {
  const root = group(parent), pivot = group(root, 0, 5.8, 0), body = ball(6.8, color); body.scale.set(1.06, 0.86, 1); pivot.add(body);
  const f = new THREE.Mesh(foldGeo(), clay(fold)); f.castShadow = true; pivot.add(f);
  const stem = ball(1.6, fold); stem.scale.set(1, 1.5, 1); stem.position.set(0, -5, -0.4); pivot.add(stem);
  const face = addFace(pivot, { y: 0.1, r: 6.7, eye: 1.28, gap: 0.3, color, cheeks: '#ff7f8e', mouthY: -0.33 });
  contact(root, 7.5, 6.2, 0.3);
  root.scale.setScalar(scale);
  return { group: root, pivot, face, set({ x = 0, y = 0, z = 0, sq = 1, lean = 0, look, lid, mouth } = {}) { root.position.set(x, y, z); pivot.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); pivot.rotation.z = lean; face.set({ look, lid, mouth }); } };
}
