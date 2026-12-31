/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Kit test, another topic: where your bread comes from. Only the kit: a land block, a wheat field, a mill, a little truck, a baker, a road with moving sacks.
import * as THREE from 'three';
import { setup, registerSet, useSet, makeBeads, makeThread, paint, CREAM, BUTTER, RASP } from './mq_core.js';
import { part, rbox, cyl, makePeg, makeForest, makeTown, makeTable, makePencil, makeSpool, strut } from './mq_toys.js';
import { makeLandBlock } from './mq_land.js';
import { beat } from './beat.js';
import { sticker, stamp, stampRot } from './mq_type.js';

let S = null;
const road = (u, o) => o.set(-15 + 30 * u, 0.25 + Math.sin(u * 3.1) * 0.2, 9 - 12 * u + 3 * Math.sin(u * 6));
export default {
  async init(ctx) {
    await document.fonts.load('900 120px Nunito').catch(() => null);
    setup(ctx);
    const g = new THREE.Group();
    const R = ctx.U.rng(4);
    const land = makeLandBlock(ctx, { patches(c, w, h, X, Z) { c.fillStyle = '#e7c75f'; c.fillRect(X(-16), Z(-14), X(-1) - X(-16), Z(1) - Z(-14)); c.strokeStyle = '#cfa94a'; c.lineWidth = 5; for (let z = -14; z < 1; z += 1) { c.beginPath(); c.moveTo(X(-16), Z(z)); c.lineTo(X(-1), Z(z)); c.stroke(); } } });
    g.add(land.group);
    const table = makeTable(ctx, { y: -11, size: 900 }); g.add(table.group);
    const pencil = makePencil(ctx, { len: 30 }); pencil.group.position.set(-14, -10.4, 25); pencil.group.rotation.y = 0.4; g.add(pencil.group);
    const spool = makeSpool(ctx, { r: 2.2, h: 5 }); spool.group.position.set(23, -11, 15); g.add(spool.group);
    const wheat = []; for (let i = 0; i < 260; i++) { const x = -15.5 + R() * 14, z = -13.5 + R() * 14; wheat.push({ x, y: land.h(x, z) - 0.3, z, s: 0.75 + R() * 0.4 }); }
    g.add(makeForest(ctx, wheat, { color: '#e3bb48', dark: '#c99a2e' }).group);
    const trees = []; for (const [x, z] of [[13, 10], [15, 6], [-14, 11], [14, -12], [-3, 12], [10, 12.5]]) trees.push({ x, y: land.h(x, z), z, s: 2.4 });
    g.add(makeForest(ctx, trees).group);
    const towns = []; for (const [x, z] of [[9, 4.6], [11.4, 6.6], [6.6, 7.4], [12, 2], [8.8, 9.6]]) towns.push({ x, y: land.h(x, z), z, s: 3 }); const town = makeTown(ctx, towns); g.add(town.group);
    // the mill: built from the kit's primitives
    const mill = new THREE.Group(); mill.position.set(5, land.h(5, -7), -7); g.add(mill);
    part(mill, cyl(2.0, 2.9, 7.4, 20), paint(CREAM), 0, 3.7, 0); part(mill, new THREE.ConeGeometry(2.4, 2.2, 20), paint(RASP), 0, 8.5, 0);
    const blades = new THREE.Group(); blades.position.set(0, 6.8, 2.4); mill.add(blades);
    for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.rotation.z = (i * Math.PI) / 2; blades.add(a); part(a, rbox(0.28, 5.6, 0.2, 0.08), paint('#7a5a3a'), 0, 2.8, 0); part(a, rbox(1.3, 4, 0.08, 0.03), paint(CREAM), 0.7, 3.4, 0); }
    // road + sacks of flour that travel along it
    const roadTh = makeThread(ctx, { radius: 0.55, color: '#d9c7a4', dark: '#c6b28c', segs: 90, sides: 8 }); roadTh.shape(road); g.add(roadTh.mesh);
    const truck = new THREE.Group(); g.add(truck);
    part(truck, rbox(3.6, 1.5, 1.9, 0.3), paint('#3f7fbf'), -0.6, 1.1, 0); part(truck, rbox(1.5, 1.3, 1.8, 0.3), paint(BUTTER), 1.9, 1, 0);
    const wheels = []; for (const [x, z] of [[-1.5, 1], [-1.5, -1], [1.7, 1], [1.7, -1]]) wheels.push(part(truck, cyl(0.46, 0.46, 0.34, 14), paint('#26262e'), x, 0.46, z, Math.PI / 2));
    const baker = makePeg(ctx, { body: CREAM, hat: 'top', hatColor: '#fbf6ea', h: 4.4 }); baker.group.position.set(8, land.h(8, 0.6), 0.6); baker.group.rotation.y = -0.4; g.add(baker.group);
    const beads = makeBeads(ctx, 6, { color: '#fff1c4', size: 0.34, k: 1.1 }); g.add(beads.mesh);
    registerSet(ctx, 'pan', g);
    S = { blades, truck, wheels, baker, beads };
  },
  update(ctx, t, spec) {
    useSet(ctx, 'pan');
    const { U } = ctx, V = new THREE.Vector3(), W2 = new THREE.Vector3();
    S.blades.rotation.z = t * 1.8;
    const u = U.smoother(U.clamp(t / 4));
    road(u, V); road(Math.min(1, u + 0.01), W2); S.truck.position.copy(V); S.truck.rotation.y = Math.atan2(-(W2.z - V.z), W2.x - V.x);
    S.wheels.forEach((w) => { w.rotation.y = u * 40; });
    S.baker.wave(t, U.smooth(U.inv(2.4, 2.8, t)));
    for (let i = 0; i < 6; i++) { road(((i / 6 + t * 0.12) % 1), V); V.y += 0.45; S.beads.put(i, V, 0.7); }
    beat(ctx, t, spec, { focus: 0.46, band: 0.2, range: 0.3, blur: 16, ext: 40, target: [0, 0, 0], key: 2.5, hemi: 1.1, bloom: 0.05 }, { accent: [4, 8, 10] });
    sticker(ctx, 'a', 'De dónde viene', { y: 196, size: 104, scale: stamp(U, t + 0.5, 0), rot: -1.5 });
    sticker(ctx, 'b', 'tu pan', { y: 322, size: 150, fill: BUTTER, scale: stamp(U, t, 0.5), rot: 1.5 + stampRot(U, t, 0.5) });
  },
  camera(ctx, t) { const k = ctx.U.clamp(t / 4.5); return { pos: [24 - k * 22, 52 - k * 6, 84 - k * 8], target: [0, -2.4, 0], fov: 24, roll: -1 + k * 1.6 }; },
};
