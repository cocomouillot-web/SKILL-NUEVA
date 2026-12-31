/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Maqueta 3D, more toys: things that hang, flip and cut. Text comes from the caller; nothing is written here.
import * as THREE from 'three';
import { paint, canvasTex, woodMat, glow, INK, CREAM, RASP, BUTTER, makeThread } from './mq_core.js';
import { part, strut, rbox, cyl, ball } from './mq_toys.js';

// Desk calendar with pages that flip over the top. pages: array of strings, drawn big on paper.
export function makeFlipCalendar(ctx, { pages = ['1', '2', '3'], w = 10, h = 12, header = RASP, caption = '' } = {}) {
  const group = new THREE.Group();
  part(group, rbox(w + 1.8, 1, 5.5, 0.4), woodMat([0.4, 0.2]), 0, 0.5, 0);
  const tex = pages.map((txt) => canvasTex(512, 614, (g, W, H) => {
    g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, W, H);
    g.fillStyle = header; g.fillRect(0, 0, W, 112);
    g.font = '900 60px Nunito, Figtree, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff6e4'; g.fillText(caption, W / 2, 78);
    g.fillStyle = INK; g.font = '900 340px Nunito, Figtree, sans-serif'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, 370);
    g.fillStyle = 'rgba(60,40,10,.08)'; g.fillRect(0, H - 8, W, 8);
  }));
  const mats = tex.map((map) => new THREE.MeshStandardMaterial({ map, color: '#ece6d8', roughness: 0.9, side: THREE.DoubleSide, envMapIntensity: 0.3 }));
  const hinge = new THREE.Group(); hinge.position.set(0, h + 1.5, 0); hinge.rotation.x = -0.14; group.add(hinge);
  const planeG = new THREE.PlaneGeometry(w, h); planeG.translate(0, -h / 2, 0);
  const stack = part(hinge, new THREE.BoxGeometry(w, h, 0.5).translate(0, -h / 2, -0.28), paint('#efe5cf'));
  const under = part(hinge, planeG, mats[0], 0, 0, 0.0); const flip = part(hinge, planeG, mats[0], 0, 0, 0.02);
  const back = new THREE.Mesh(planeG, paint('#efe5cf')); back.rotation.y = Math.PI; back.position.z = -0.01; flip.add(back);   // plain back, so a turning page never shows mirrored digits
  for (const x of [-3.2, -1.1, 1.1, 3.2]) part(hinge, new THREE.TorusGeometry(0.55, 0.1, 8, 18), paint('#9c9c9c', { metal: 0.7, rough: 0.35, bump: 0 }), x, 0, -0.1, 0, Math.PI / 2, 0);
  part(group, rbox(w * 0.9, 0.4, 0.6, 0.1), woodMat([0.4, 0.2]), 0, h + 1.5, -0.3);
  strut(group, [-w * 0.42, 1, -1.2], [-w * 0.42, h + 1.5, -0.3], 0.26, paint('#9c9c9c', { metal: 0.7, rough: 0.35, bump: 0 }));
  strut(group, [w * 0.42, 1, -1.2], [w * 0.42, h + 1.5, -0.3], 0.26, paint('#9c9c9c', { metal: 0.7, rough: 0.35, bump: 0 }));
  return { group, set(p) {   // p: pages flipped so far, fractional part = flip in progress
    const i = Math.min(pages.length - 1, Math.floor(p)), j = Math.min(pages.length - 1, i + 1), k = p - Math.floor(p);
    flip.material = mats[i]; under.material = mats[j];
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    flip.rotation.x = e * 2.9; flip.visible = k < 0.98;
    if (k === 0) { under.material = mats[i]; flip.visible = false; }
  } };
}
// Giant scissors, for anything that gets cut.
export function makeScissors(ctx, { s = 1 } = {}) {
  const group = new THREE.Group(), steel = paint('#cfd6dc', { rough: 0.25, metal: 0.8, bump: 0 }), grip = paint(RASP);
  const a = new THREE.Group(), b = new THREE.Group(); group.add(a, b);
  for (const [g, sg] of [[a, 1], [b, -1]]) {
    part(g, rbox(5 * s, 0.14 * s, 0.6 * s, 0.05 * s), steel, 2.6 * s, 0.05 * sg, 0);
    part(g, rbox(2 * s, 0.2 * s, 0.34 * s, 0.05 * s), steel, -1 * s, 0, 0);
    const r = part(g, new THREE.TorusGeometry(0.72 * s, 0.2 * s, 8, 18), grip, -2.5 * s, 0, 0, Math.PI / 2, 0, 0);
  }
  return { group, open(k) { a.rotation.y = 0.5 * k; b.rotation.y = -0.5 * k; } };
}
