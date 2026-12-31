/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Viaje 3D: una sonda espacial genérica, armada solo con primitivas.
import * as THREE from 'three';
import { canvasTex, fbm, onFrameReset, SIGNAL } from './espacio.js';

const metal = (color, rough = 0.55, m = 0.55) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: m });

function strut(a, b, r, mat, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  m.castShadow = true;
  return m;
}

function paintDish(g, W, H) {
  g.fillStyle = '#d9d6cb'; g.fillRect(0, 0, W, H);
  // angular panels, rings and old-paint mottling: uv is lathe (u = angle, v = radius)
  for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? 'rgba(90,86,74,.1)' : 'rgba(255,255,250,.08)'; g.fillRect((i / 18) * W, 0, W / 18, H); }
  g.strokeStyle = 'rgba(60,58,50,.35)'; g.lineWidth = 2;
  for (let i = 0; i < 18; i++) { const x = (i / 18) * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (const v of [0.34, 0.6, 0.82]) { g.beginPath(); g.moveTo(0, v * H); g.lineTo(W, v * H); g.stroke(); }
  for (let i = 0; i < 900; i++) {
    const n = fbm(i * 0.31, i * 0.17, 2.3, 2);
    g.fillStyle = `rgba(70,60,45,${0.03 + n * 0.06})`;
    g.fillRect(fbm(i * 0.9, 1.1, 0.4, 2) * W * 1.6 % W, fbm(0.2, i * 0.7, 3.3, 2) * H * 1.6 % H, 3 + n * 14, 2 + n * 6);
  }
}

function buildDish(group, mats) {
  const R = 5, F = 3.2, pts = [];
  for (let i = 0; i <= 28; i++) { const r = 0.02 + (i / 28) * R; pts.push(new THREE.Vector2(r, (r * r) / (4 * F))); }
  const front = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), mats.dish);
  front.rotation.x = Math.PI / 2;
  front.castShadow = true; front.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.07, 8, 96), mats.rim);
  rim.position.z = (R * R) / (4 * F);
  group.add(front, rim);
  // ribs on the back, the skeleton of an antenna that was never meant to be seen
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const prev = [0.6 * c, 0.6 * s, -0.05];
    for (let k = 1; k <= 4; k++) {
      const r = 0.6 + (k / 4) * (R - 0.6), z = (r * r) / (4 * F) - 0.07;
      group.add(strut(prev, [r * c, r * s, z], 0.035, mats.frame, 4));
      prev[0] = r * c; prev[1] = r * s; prev[2] = z;
    }
  }
  // the feed: three legs holding a small sub-reflector out in front of the dish
  const tip = 3.2;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    group.add(strut([1.9 * Math.cos(a), 1.9 * Math.sin(a), 0.3], [0.32 * Math.cos(a), 0.32 * Math.sin(a), tip], 0.05, mats.frame));
  }
  const sub = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.42, 28), mats.rim);
  sub.rotation.x = -Math.PI / 2; sub.position.z = tip + 0.08; sub.castShadow = true;
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 1.0, 18), mats.dark);
  horn.rotation.x = Math.PI / 2; horn.position.z = 0.55;
  group.add(sub, horn);
  return { tip, feed: new THREE.Vector3(0, 0, tip - 0.3) };
}

function paintBus(g, W, H) {
  g.fillStyle = '#23211d'; g.fillRect(0, 0, W, H);
  const n = 10, cw = W / n;
  for (let i = 0; i < n; i++) {
    const x = i * cw, gold = i % 5 === 0;
    const gr = g.createLinearGradient(x, 0, x + cw, H);
    gr.addColorStop(0, gold ? '#9b7c3c' : '#3a3936'); gr.addColorStop(0.5, gold ? '#c8a862' : '#55534e'); gr.addColorStop(1, gold ? '#856931' : '#2c2b28');
    g.fillStyle = gr; g.fillRect(x + 4, 6, cw - 8, H - 12);
    // creased thermal blanket
    for (let c = 0; c < 26; c++) {
      const y = 6 + fbm(c * 0.7, i * 1.3, 1.5, 2) * (H - 12), xx = x + 4 + fbm(c * 1.1, i * 0.9, 4.5, 2) * (cw - 8);
      g.strokeStyle = `rgba(${c % 2 ? '255,240,200' : '10,8,4'},.09)`;
      g.lineWidth = 1 + (c % 3);
      g.beginPath(); g.moveTo(xx - 26, y); g.lineTo(xx + 26, y + (c % 5) * 4 - 8); g.stroke();
    }
  }
}

function buildBus(group, mats) {
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 1.7, 10), mats.bus);
  shell.rotation.x = Math.PI / 2; shell.position.z = -1.55; shell.castShadow = true;
  const rear = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 1.2, 0.5, 10), mats.rear);
  rear.rotation.x = Math.PI / 2; rear.position.z = -2.65; rear.castShadow = true;
  const tank = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18), mats.tank);
  tank.position.z = -3.05; tank.castShadow = true;
  group.add(shell, rear, tank);
  // the truss between bus and dish
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, b = ((i + 1) / 10) * Math.PI * 2;
    group.add(strut([2.2 * Math.cos(a), 2.2 * Math.sin(a), -0.75], [0.9 * Math.cos(b), 0.9 * Math.sin(b), 0.05], 0.04, mats.frame, 4));
  }
  // optional plain disc bolted to one face
  if (mats.useDisc) {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.48, 40), mats.record);
  const faceA = (3.5 / 10) * Math.PI * 2 + Math.PI / 10;
  disc.position.set(Math.cos(faceA) * 2.2, -Math.sin(faceA) * 2.2 + 0.02, -1.55);
  disc.lookAt(disc.position.clone().multiplyScalar(2).setZ(-1.55));
  group.add(disc);
  }
  // small thruster bells at the back
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.78;
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12, 1, true), mats.dark);
    bell.position.set(1.5 * Math.cos(a), 1.5 * Math.sin(a), -3.0);
    bell.rotation.x = Math.PI / 2;
    group.add(bell);
  }
  return { shell };
}

function truss(group, from, to, width, bays, mat, r = 0.028) {
  const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to);
  const axis = B.clone().sub(A).normalize();
  const u = new THREE.Vector3(0.31, 0.77, 0.56).cross(axis).normalize().multiplyScalar(width);
  const v = axis.clone().cross(u).normalize().multiplyScalar(width);
  const corner = [u.clone(), u.clone().multiplyScalar(-0.5).add(v.clone().multiplyScalar(0.866)), u.clone().multiplyScalar(-0.5).add(v.clone().multiplyScalar(-0.866))];
  for (let c = 0; c < 3; c++) group.add(strut(A.clone().add(corner[c]).toArray(), B.clone().add(corner[c]).toArray(), r, mat, 4));
  for (let i = 0; i < bays; i++) {
    const p = A.clone().lerp(B, i / bays), q = A.clone().lerp(B, (i + 1) / bays);
    group.add(strut(p.clone().add(corner[i % 3]).toArray(), q.clone().add(corner[(i + 1) % 3]).toArray(), r * 0.7, mat, 3));
  }
}

function makeRTG(mats) {
  const g = new THREE.Group();
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.05, 18), mats.rtg);
  can.castShadow = true;
  g.add(can);
  for (let i = 0; i < 6; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.98, 0.035), mats.rtgFin);
    const a = (i / 6) * Math.PI * 2;
    fin.position.set(Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48);
    fin.rotation.y = -a;
    fin.castShadow = true;
    g.add(fin);
  }
  return g;
}

function buildBooms(group, mats, o) {
  // power arm: three finned cans, held far from everything else
  if (o.powerArm) { truss(group, [-2.1, -0.6, -1.55], [-8.9, -2.5, -1.55], 0.16, 9, mats.frame);
  const dir = new THREE.Vector3(-6.8, -1.9, 0).normalize();
  for (let i = 0; i < 3; i++) {
    const rtg = makeRTG(mats);
    rtg.position.set(-2.1, -0.6, -1.55).addScaledVector(dir, 4.3 + i * 1.28);
    rtg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    group.add(rtg);
  } }
  // instrument arm: a boom ending in a platform with two lenses
  if (o.instrumentArm) { truss(group, [2.1, 0.5, -1.55], [8.4, 1.9, -1.55], 0.17, 8, mats.frame);
  const plat = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.7), mats.bus);
  plat.position.set(8.5, 1.9, -1.45); plat.castShadow = true;
  const camA = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.0, 14), mats.dark);
  camA.rotation.x = Math.PI / 2; camA.position.set(8.25, 2.45, -0.9);
  const camB = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.3, 14), mats.rim);
  camB.rotation.x = Math.PI / 2; camB.position.set(8.8, 2.45, -0.8);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.55), mats.bus);
  box.position.set(5.6, 1.75, -1.5); box.castShadow = true;
  group.add(plat, camA, camB, box); }
  // a long thin mast
  if (o.mast) truss(group, [0.5, 2.1, -1.6], [2.6, 21, -1.2], 0.1, 26, mats.frame, 0.018);
  // two whip antennas in a V
  if (o.whips) {
    group.add(strut([-1.2, -2, -2.1], [-7.5, -22, -3.5], 0.015, mats.frame, 3));
    group.add(strut([1.2, -2, -2.1], [7.5, -22, -3.5], 0.015, mats.frame, 3));
  }
}


// Una sonda armada con piezas. Cada opción saca o pone una pieza: con otras opciones es otra nave.
export function makeProbe(ctx, { powerArm = true, instrumentArm = true, mast = true, whips = true, disc = false, inner = 0, innerColor = SIGNAL } = {}) {
  const mats = {
    useDisc: disc,
    dish: new THREE.MeshStandardMaterial({ map: canvasTex(1024, 512, paintDish), roughness: 0.82, metalness: 0.02, side: THREE.DoubleSide, emissive: new THREE.Color(SIGNAL), emissiveIntensity: 0 }),
    rim: metal('#cfcbbf', 0.5, 0.4),
    frame: metal('#8f8c84', 0.48, 0.7),
    dark: metal('#26241f', 0.6, 0.5),
    rear: Object.assign(metal('#26241f', 0.6, 0.5), { transparent: true }),
    tank: Object.assign(metal('#bcb8ac', 0.42, 0.5), { transparent: true }),
    bus: new THREE.MeshStandardMaterial({ map: canvasTex(1024, 256, paintBus), roughness: 0.46, metalness: 0.62, transparent: true }),
    record: new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => {
      g.fillStyle = '#c79a3a'; g.fillRect(0, 0, 128, 128);
      for (let r = 8; r < 64; r += 3) { g.strokeStyle = r % 2 ? 'rgba(90,60,10,.5)' : 'rgba(255,230,160,.45)'; g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke(); }
    }), roughness: 0.3, metalness: 0.9 }),
    rtg: metal('#4b4a48', 0.75, 0.3),
    rtgFin: metal('#5b5a57', 0.8, 0.25),
  };
  const group = new THREE.Group();
  const dishInfo = buildDish(group, mats);
  buildBus(group, mats);
  buildBooms(group, mats, { powerArm, instrumentArm, mast, whips });
  // piezas internas, ocultas hasta que xray() vuelve transparente el cuerpo
  const cores = [];
  for (let i = 0; i < inner; i++) {
    const a = (i / inner) * Math.PI * 2 + 0.3;
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.36), new THREE.MeshBasicMaterial({ color: innerColor }));
    core.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, -1.55);
    core.lookAt(0, 0, -1.55);
    core.add(new THREE.LineSegments(new THREE.EdgesGeometry(core.geometry), new THREE.LineBasicMaterial({ color: '#dff1ff' })));
    core.visible = false;
    group.add(core); cores.push(core);
  }
  const outline = new THREE.Group();
  for (const z of [-0.7, -2.4]) {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2; pts.push(new THREE.Vector3(2.3 * Math.cos(a), 2.3 * Math.sin(a), z)); }
    outline.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#c9d6e6' })));
  }
  outline.visible = false;
  group.add(outline);
  ctx.scene.add(group);
  const feedLocal = dishInfo.feed.clone(), tmp = new THREE.Vector3(), glass = [mats.bus, mats.rear, mats.tank];
  const probe = {
    group, cores, mats,
    // facing = hacia dónde mira la antena. Largo total sin mástil: unas 25 unidades.
    place(pos, facing, roll = 0, scale = 1) {
      group.visible = true; group.position.copy(pos); group.scale.setScalar(scale);
      group.up.set(0, 1, 0); group.lookAt(tmp.copy(pos).add(facing)); group.rotateZ(roll);
      group.updateMatrixWorld();
    },
    feedWorld() { return feedLocal.clone().applyMatrix4(group.matrixWorld); },
    dishLight(k) { mats.dish.emissiveIntensity = k; },
    xray(k) {
      for (const m of glass) { m.opacity = 1 - (m === mats.bus ? 0.82 : 0.93) * k; m.depthWrite = k < 0.5; }
      cores.forEach((c) => { c.visible = k > 0.02; });
      outline.visible = k > 0.02;
    },
    coreLevel(i, k) { cores[i].material.color.set(innerColor).multiplyScalar(0.18 + 1.05 * k); },
    reset() { group.visible = false; probe.dishLight(0); probe.xray(0); },
  };
  onFrameReset(() => probe.reset());
  return probe;
}
