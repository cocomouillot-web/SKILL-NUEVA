/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Maqueta 3D, the door: a phone held in a toy hand whose screen is a real hole. The camera can fall through it into the model below.
import * as THREE from 'three';
import { paint, woodMat, glow, INK } from './mq_core.js';
import { part, strut, rbox, cyl } from './mq_toys.js';

const roundedRect = (Cl, w, h, r) => {
  const s = new Cl(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
};

function makeHandParts(ctx, g) {
  const skin = paint('#e8c3a2', { rough: 0.62, r: [6, 6] }), nail = paint('#f6dcc6', { rough: 0.35, bump: 0 });
  // palm under the phone, a little wider than it, and the forearm leaving the frame toward the viewer
  part(g, rbox(2.6, 2.9, 11.5, 1.2), skin, -4.5, -2.4, 3.6);
  part(g, rbox(2.0, 2.9, 10.5, 0.95), skin, 4.6, -2.4, 0.4);
  part(g, rbox(11, 3.0, 4.2, 1.4), skin, 0.1, -2.4, 9.7);
  strut(g, [0.5, -1.8, 11], [2.2, -2.6, 30], 3.5, skin);
  strut(g, [1.9, -2.5, 21], [2.6, -2.8, 36], 4.05, paint('#2f5d8c', { rough: 0.9, r: [10, 10], kind: 'brush', bump: 0.08 }));
  // four fingers wrap over the right edge, thumb over the left
  const fingers = [[-3.9, 0.58, 1.02], [-1.25, 0.62, 1.12], [1.35, 0.6, 1.06], [3.8, 0.54, 0.86]];
  for (const [z, r, L] of fingers) {
    strut(g, [4.4, -2.6, z + 0.5], [4.72, 0.2, z], r, skin);
    strut(g, [4.72, 0.2, z], [4.2, 0.92, z - 0.1], r * 0.96, skin);
    strut(g, [4.2, 0.92, z - 0.1], [4.2 - L * 1.3, 1.02, z - 0.2], r * 0.9, skin);
    const n = part(g, new THREE.SphereGeometry(r * 0.72, 14, 10), nail, 4.2 - L * 1.3 - r * 0.28, 1.02 + r * 0.56, z - 0.2); n.scale.set(1.12, 0.2, 0.85);
  }
  strut(g, [-4.2, -2.6, 5.4], [-4.9, -0.1, 3.8], 0.92, skin);
  strut(g, [-4.9, -0.1, 3.8], [-4.25, 0.95, 2.0], 0.84, skin);
  strut(g, [-4.25, 0.95, 2.0], [-2.95, 1.15, 0.6], 0.76, skin);
  const tn = part(g, new THREE.SphereGeometry(0.56, 14, 10), nail, -2.75, 1.72, 0.45, 0, 0.8, 0); tn.scale.set(1.15, 0.2, 0.85);
}

// y = height of the glass. The plate around it hides whatever lies below, except through the screen.
export function makePhoneRig(ctx, { y = 42, w = 7.4, h = 15.6, plate = true } = {}) {
  const group = new THREE.Group(); group.position.y = y;
  const bez = 0.34, drop = 4.0, W = w - bez * 2, H = h - bez * 2, r = 1.0;
  const outer = roundedRect(THREE.Shape, w, h, r + bez), hole = roundedRect(THREE.Path, W, H, r);
  outer.holes.push(hole);
  const body = new THREE.ExtrudeGeometry(outer, { depth: drop, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 18 });
  body.rotateX(Math.PI / 2);
  part(group, body, [paint('#14181f', { rough: 0.35, bump: 0 }), paint('#0f4c63', { rough: 0.6, bump: 0 })], 0, -0.02, 0);
  // the things that make it read as a phone even though the screen is a window
  const island = part(group, rbox(2.2, 0.05, 0.56, 0.02), new THREE.MeshBasicMaterial({ color: '#0a0c10' }), 0, 0.02, -H / 2 + 0.62);
  island.castShadow = false;
  const bar = part(group, rbox(2.5, 0.04, 0.13, 0.015), new THREE.MeshBasicMaterial({ color: '#fdfaf2' }), 0, 0.02, H / 2 - 0.34); bar.castShadow = false;
  for (const [x, wd] of [[-W / 2 + 0.95, 0.9]]) { const c = part(group, rbox(wd, 0.04, 0.2, 0.02), new THREE.MeshBasicMaterial({ color: '#fdfaf2' }), x, 0.02, -H / 2 + 0.62); c.castShadow = false; }
  for (let i = 0; i < 3; i++) { const c = part(group, rbox(0.12, 0.04, 0.14 + i * 0.07, 0.02), new THREE.MeshBasicMaterial({ color: '#fdfaf2' }), W / 2 - 1.3 + i * 0.2, 0.02, -H / 2 + 0.66 - i * 0.035); c.castShadow = false; }
  const handG = new THREE.Group(); group.add(handG); makeHandParts(ctx, handG);
  // glass: one soft reflection across the hole
  const glare = part(group, new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uA: { value: 1 }, uP: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uA,uP; varying vec2 vUv; void main(){ float s = vUv.x*0.55+vUv.y - uP; float b = exp(-pow(s/0.09,2.0))*0.2 + exp(-pow((s+0.2)/0.03,2.0))*0.12; gl_FragColor = vec4(vec3(1.0,0.97,0.9), b*uA); }',
  }), 0, 0.01, 0, -Math.PI / 2);
  glare.castShadow = false; glare.renderOrder = 5;
  if (plate) {   // everything around the phone: a warm tabletop, the hole lines up with the phone's well
    const size = 500, ps = roundedRect(THREE.Shape, size, size, 1); ps.holes.push(roundedRect(THREE.Path, W + 0.02, H + 0.02, r));
    const pg = new THREE.ShapeGeometry(ps, 18); pg.rotateX(-Math.PI / 2);
    const uv = pg.attributes.uv, pp = pg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 60, pp.getZ(i) / 60);
    const pm = woodMat([1, 1]); pm.map = pm.map.clone(); pm.map.repeat.set(1, 1); pm.map.needsUpdate = true; pm.bumpMap = null;
    const plateMesh = new THREE.Mesh(pg, pm); plateMesh.position.y = -drop; plateMesh.receiveShadow = true; group.add(plateMesh);
  }
  return { group, y, W, H, glare };
}

// Camera keys of the fall through the screen: [t0 hold] -> [go] -> through the glass -> [land] on the point `floor`. Use with ctx.U.poseSpline. Play it backwards to return to the phone.
export function doorKeys(t0, go, land, { y = 42, floor = [3.4, -12, 10], look = [-0.6, -19.5, -6] } = {}) {
  return [
    [t0, { pos: [0.6, y + 62, 9], target: [0, y - 2, -3.6], fov: 23, roll: -2 }],
    [go, { pos: [0.2, y + 52, 7], target: [0, y - 2, -3], fov: 23, roll: -0.6 }],
    [go + (land - go) * 0.45, { pos: [0, y + 8, 1.2], target: [0, y - 22, -1.4], fov: 34, roll: 2 }],
    [go + (land - go) * 0.7, { pos: [0.2, y - 30, 1.6], target: [0, y - 60, -4], fov: 44, roll: 4 }],
    [land, { pos: floor, target: look, fov: 40, roll: 1 }],
    [land + 3, { pos: [floor[0] + 0.6, floor[1] - 0.8, floor[2] - 4], target: [look[0] + 0.4, look[1], look[2] - 4], fov: 38, roll: 0 }],
  ];
}
