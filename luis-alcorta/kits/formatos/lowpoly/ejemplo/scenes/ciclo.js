/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Shared pieces for the water-cycle reel: a sea island (sand ring + waving sea) and a faceted river ribbon along a curve.
import * as THREE from 'three';
import * as L from './kit/lowpoly.js';
export function seaIsle(r = 9) {
  const g = new THREE.Group();
  const isle = L.isle({ r, top: '#f6dfae', top2: '#efd29a', seed: 7 }); g.add(isle);
  const sea = L.sea({ r: r * 0.82, seg: 16 }); sea.position.y = 0.05; g.add(sea);
  g.userData.sea = sea; return g;
}
export function river(points, { width = 1.2, color = L.C.water } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), n = 40, pts = [];
  const P = [], up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), tg = curve.getTangentAt(i / n), sd = new THREE.Vector3().crossVectors(tg, up).normalize().multiplyScalar(width * (0.7 + 0.3 * Math.sin(i * 1.7)));
    P.push([p.clone().add(sd), p.clone().sub(sd)]); }
  for (let i = 0; i < n; i++) { const [a, b] = P[i], [c, d] = P[i + 1]; pts.push(...a.toArray(), ...c.toArray(), ...b.toArray(), ...b.toArray(), ...c.toArray(), ...d.toArray()); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  m.receiveShadow = true; m.userData.curve = curve; return m;
}
