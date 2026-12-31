/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Maqueta 3D, the world: a wooden puzzle map on a painted sea board. Places are given in longitude/latitude. Coastlines are drawn by hand and simplified on purpose.
import * as THREE from 'three';
import { paint, woodMat, canvasTex, rippleNormal, makeThread } from './mq_core.js';
import { part, rbox } from './mq_toys.js';

export const LAND_H = 1.0;
export const lx = (lon) => lon * 0.3, lz = (lat) => -lat * 0.36;
export const at = (lon, lat, y = 0) => new THREE.Vector3(lx(lon), y, lz(lat));

export const COASTS = {
  northAmerica: { c: '#8fbf7f', pts: [[-168, 65], [-162, 70], [-156, 71], [-140, 70], [-125, 70], [-110, 73], [-95, 72], [-82, 69], [-92, 62], [-94, 58], [-85, 55], [-80, 52], [-78, 57], [-77, 62], [-68, 60], [-60, 54], [-56, 51], [-66, 49], [-61, 46], [-67, 44], [-70, 42], [-74, 40], [-76, 36], [-81, 31], [-80, 26], [-81.5, 25], [-83, 29], [-89, 30], [-95, 29], [-97.5, 25], [-96, 19], [-91, 18.5], [-90, 21], [-87, 21], [-88, 16], [-84, 15], [-83, 10], [-79, 9], [-77.5, 8], [-80, 7.5], [-85, 10], [-92, 14.5], [-97, 16], [-105, 20], [-109, 25], [-112.5, 30], [-114, 28], [-110, 23], [-112, 25], [-115, 29], [-118, 34], [-122, 37], [-124.5, 42], [-124, 48], [-130, 54], [-138, 59], [-148, 60.5], [-153, 58], [-160, 55], [-165, 54.5], [-158, 58], [-165, 61]] },
  southAmerica: { c: '#a4c67c', pts: [[-77.5, 8], [-75, 11], [-72, 12], [-68, 11], [-62, 10.5], [-60, 8], [-54, 6], [-50, 1], [-44, -2.5], [-37, -5], [-35, -8], [-39, -14], [-40, -21], [-45, -23.5], [-48.5, -26], [-52, -32], [-57, -35], [-58, -38], [-62, -39], [-65, -42], [-66, -46], [-69, -51], [-68, -54], [-73, -52], [-75, -47], [-73, -40], [-71.5, -30], [-70.5, -19], [-76, -14], [-81, -6], [-80, -2], [-78, 2], [-77.5, 5]] },
  africa: { c: '#dcc78c', pts: [[32.2, 31.2], [28, 31], [20, 32.2], [19, 30.5], [12, 33], [10.5, 37], [3, 36.8], [-2, 35.2], [-6, 35.6], [-9.5, 31], [-13, 27.5], [-17, 21], [-17.2, 14.7], [-13, 9], [-8, 4.6], [-3, 5], [5, 6], [9, 4], [9.5, 0], [13, -6], [12, -16], [15, -27], [18.4, -34], [25, -34.2], [31, -30], [35, -24], [40, -16], [39.5, -8], [40.5, -2], [47, 4], [51, 11.5], [44, 11], [42, 12.5], [38.8, 15], [37.6, 18], [36.2, 21], [34.6, 24], [33.3, 28], [32.6, 29.8]] },
  eurasia: { c: '#b4c47a', pts: [[-9.3, 37], [-9, 43.3], [-2, 43.5], [-1, 46], [-4.5, 48.4], [1.5, 50.5], [6, 53], [8.5, 56.8], [11, 54], [20, 54.5], [24, 58], [29, 60], [22, 60], [22, 65], [17.5, 61], [18.5, 58], [13, 55.5], [10.5, 59], [5.2, 59.5], [8, 63], [15, 68.5], [26, 71], [40, 67], [44, 68], [68, 69], [70, 73], [88, 75.5], [105, 77.5], [113, 74], [140, 73], [160, 70], [179, 68.5], [179, 65], [170, 60], [163, 58], [160, 51.5], [155, 58], [142, 59], [137, 54], [141, 50], [135, 43.5], [129, 40.5], [127, 34.8], [125.5, 37.8], [121.5, 39.5], [118, 38.5], [122, 36.5], [120.5, 33], [122, 30], [119.5, 25], [114, 22.2], [108.5, 21.5], [106, 18], [109.2, 12.5], [105, 9], [100.5, 13.2], [99.5, 9], [103.3, 2], [100.5, 4], [98, 8.5], [97.5, 16], [94.5, 16.5], [91.5, 22.5], [87, 21], [80.5, 15.5], [79.8, 10], [77.5, 8], [73.5, 16], [72.5, 21], [68.5, 23.5], [62, 25.2], [57, 26.5], [54, 26.5], [50, 30], [48.5, 29.5], [51, 26], [51.5, 24.2], [56, 25.5], [59.5, 22.5], [55, 17], [45.5, 13], [44, 12.9], [43.2, 15], [41.8, 18], [39.8, 21.5], [37.8, 25], [35.6, 28], [34.8, 29.5], [34.4, 31.5], [36, 36], [30, 36.3], [27, 37], [26.5, 40], [29, 41], [36, 41.5], [41, 41.5], [37, 45], [31, 46.5], [28, 42], [26, 40.8], [23.5, 40], [23, 37], [19.5, 41.5], [13.5, 45.5], [12.5, 44], [18.5, 40], [16, 38], [11, 42.5], [8.5, 44.2], [3.5, 43.2], [0, 39.5], [-2, 36.8], [-5.5, 36]] },
  australia: { c: '#d8a878', pts: [[114, -22], [122, -18], [130, -12], [136, -12], [136, -16], [141, -17], [142.5, -11], [146, -19], [153, -26], [150, -37], [144, -38.5], [138, -35], [131, -31.5], [124, -33.5], [115, -34.5], [113.5, -26]] },
  greenland: { c: '#e7e1d0', pts: [[-52, 60], [-44, 60], [-22, 70], [-18, 78], [-35, 83], [-60, 82], [-72, 77], [-55, 70]] },
  britain: { c: '#a6c47a', pts: [[-5.5, 50], [1.3, 51.2], [1, 53], [-1.5, 55], [-2, 57.6], [-5, 58.5], [-5.5, 55], [-3.2, 53.5], [-5, 52]] },
  ireland: { c: '#a6c47a', pts: [[-10, 52], [-6, 52.2], [-6, 55], [-9, 54.5]] },
  madagascar: { c: '#dcc78c', pts: [[49.5, -12], [50, -16], [47, -25], [44, -24.5], [44.5, -17]] },
  japan: { c: '#b4c47a', pts: [[131, 32], [136, 34], [140.5, 35.5], [141.5, 40], [141, 44], [145, 44], [141.5, 45.5], [139.5, 41], [136.5, 37], [132, 34.8]] },
  sumatra: { c: '#b4c47a', pts: [[95.5, 5.3], [100, 2.5], [104.5, -2], [105.5, -5.6], [102, -4], [97, 2]] },
  borneo: { c: '#b4c47a', pts: [[109.5, 1], [114, 4.5], [118.5, 6.5], [118, 1], [115.5, -3.8], [110.5, -3]] },
  java: { c: '#b4c47a', pts: [[105.5, -6.3], [111, -6.5], [114.5, -7.7], [110, -8.2], [106, -7.5]] },
  sulawesi: { c: '#b4c47a', pts: [[119.5, 0], [124.5, 1], [121, -1], [122.5, -4.5], [120, -5]] },
  newGuinea: { c: '#b4c47a', pts: [[131, -1], [141, -3], [150, -10], [143, -9], [138, -8], [133, -4]] },
  newZealand: { c: '#a4c67c', pts: [[173, -35], [178, -38], [175, -41.5], [170, -46], [167, -46], [172, -41], [174.5, -38]] },
  iceland: { c: '#e7e1d0', pts: [[-24, 65], [-18, 66.3], [-14, 65], [-18, 63.5], [-22.5, 64]] },
  sriLanka: { c: '#b4c47a', pts: [[80, 9.6], [81.8, 7.5], [80.5, 6], [79.8, 7.5]] },
  cuba: { c: '#8fbf7f', pts: [[-84.5, 22], [-79, 23], [-74.5, 20.2], [-78, 20], [-82, 22]] },
};
function chaikin(pts, n = 2) {
  let P = pts;
  for (let k = 0; k < n; k++) {
    const out = [];
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
    P = out;
  }
  return P;
}
export const SMOOTH = Object.fromEntries(Object.entries(COASTS).map(([k, v]) => [k, chaikin(v.pts)]));
export function onLand(lon, lat) {
  for (const k in SMOOTH) {
    const P = SMOOTH[k]; let inside = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > lat) !== (b[1] > lat) && lon < ((b[0] - a[0]) * (lat - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside; }
    if (inside) return k;
  }
  return null;
}
const px = (lon) => ((lx(lon) + 58) / 116) * 4096, py = (lat) => ((lz(lat) + 33) / 58) * 2048;
function paintSea(g, W, H) {
  g.fillStyle = '#1f7fa3'; g.fillRect(0, 0, W, H);
  const trace = () => { g.beginPath(); for (const k in SMOOTH) { const P = SMOOTH[k]; P.forEach((p, i) => (i ? g.lineTo(px(p[0]), py(p[1])) : g.moveTo(px(p[0]), py(p[1])))); g.closePath(); } };
  g.lineJoin = 'round';
  for (const [w, c] of [[170, '#2689ab'], [110, '#2f97b4'], [64, '#3ba9bc'], [30, '#5cc0c4'], [12, '#8ad5cd']]) { trace(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); trace(); g.fillStyle = c; g.fill(); }
  g.globalAlpha = 0.1; const n = document.createElement('canvas'); n.width = n.height = 256; const ng = n.getContext('2d'), R = (() => { let a = 7; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 2600; i++) { ng.fillStyle = R() > 0.5 ? '#ffffff' : '#0a3a55'; ng.fillRect(R() * 256, R() * 256, 8 + R() * 34, 1 + R() * 1.6); }
  g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
}
export function makeWorldMap(ctx) {
  const group = new THREE.Group();
  const seaTex = canvasTex(4096, 2048, paintSea); seaTex.anisotropy = 16;
  const ripple = rippleNormal([9, 4.5]);
  const seaMat = new THREE.MeshStandardMaterial({ map: seaTex, roughness: 0.42, normalMap: ripple, normalScale: new THREE.Vector2(0.14, 0.14), envMapIntensity: 0.8 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(116, 58), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, 0); sea.receiveShadow = true; group.add(sea);
  const frame = woodMat([2, 0.2]);
  for (const [x, z, w, d] of [[0, -30.4, 122, 2.8], [0, 30.4, 122, 2.8], [-59.4, 0, 2.8, 58], [59.4, 0, 2.8, 58]]) part(group, rbox(w, 2.8, d, 0.5), frame, x, 0.1, z).receiveShadow = true;
  part(group, rbox(122, 1.4, 64, 0.3), woodMat([2, 1]), 0, -0.9, 0);
  const side = paint('#ecd3a6', { rough: 0.75, r: [20, 4], kind: 'brush' });
  const pieces = {};
  for (const k in SMOOTH) {
    const s = new THREE.Shape(); SMOOTH[k].forEach((p, i) => (i ? s.lineTo(lx(p[0]), p[1] * 0.36) : s.moveTo(lx(p[0]), p[1] * 0.36))); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: LAND_H - 0.1, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.1, bevelSegments: 2, curveSegments: 2 }); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, [paint(COASTS[k].c, { rough: 0.78, r: [0.12, 0.12], bump: 0.05 }), side]); m.castShadow = m.receiveShadow = true; group.add(m); pieces[k] = m;
  }
  // bump a piece up: "this one", tap of a finger from below
  return { group, pieces, seaMat, update(t) { ripple.offset.set(t * 0.005, t * 0.004); } };
}

// A string pinned along a route of [lon, lat, optional height] points; climbs over land by itself.
export function mapRoute(ctx, pts, { radius = 0.135, color = '#ffd24a', dark = '#c98f1c', segs = 260, sides = 7 } = {}) {
  const raw = pts.map(([lo, la]) => new THREE.Vector3(lo, 0, la));
  const curve = new THREE.CatmullRomCurve3(raw, false, 'centripetal');
  const N = 400, P = []; const v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { curve.getPointAt(i / N, v); P.push({ lon: v.x, lat: v.z, land: onLand(v.x, v.z) ? 1 : 0 }); }
  const H = P.map((_, i) => { let s = 0, n = 0; for (let j = -5; j <= 5; j++) { const q = P[i + j]; if (q) { s += q.land; n++; } } return s / n; });
  const pointAt = (u, out) => { const f = THREE.MathUtils.clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), k = f - i, a = P[i], b = P[i + 1];
    const lo = a.lon + (b.lon - a.lon) * k, la = a.lat + (b.lat - a.lat) * k, h = H[i] + (H[i + 1] - H[i]) * k;
    return out.set(lx(lo), 0.12 + h * (LAND_H + 0.02), lz(la)); };
  const th = makeThread(ctx, { radius, color, dark, segs, sides }); th.shape(pointAt);
  th.mesh.castShadow = true;
  return { ...th, pointAt, mesh: th.mesh, draw: th.draw, length: th.length, at(lon) { return lon; } };
}
