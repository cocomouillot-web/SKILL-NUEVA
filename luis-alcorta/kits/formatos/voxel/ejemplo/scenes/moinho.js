/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O grão vai para o moinho e vira farinha": a cube windmill whose sails turn, sacks of grain go in, a burst of white flour
// cubes comes out on "farinha". Camera cranes up the tower then drops to the flour.
import * as V from './kit/voxel.js';
import * as THREE from 'three';
import { mill, blade, sack, CR } from './pao.js';
const isle = V.island({ w: 16, d: 14, seed: 21, flat: true }), M = mill(), BL = blade(), sk = sack(), tr = V.tree({ kind: 'pine', h: 6, seed: 3 });
const flourSack = V.model([[-1, 0, 0, CR.flour], [0, 0, 0, CR.flour], [1, 0, 0, CR.flour], [-1, 1, 0, CR.flour], [0, 1, 0, '#e9e1cf'], [1, 1, 0, CR.flour], [0, 2, 0, CR.flour], [-1, 0, 1, CR.flour], [0, 0, 1, CR.flour], [1, 0, 1, CR.flour], [0, 1, 1, CR.flour]]);
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4();
let tm, tf;
export default {
  init(ctx, spec) {
    V.world(ctx);
    tm = spec.cue('moinho', 0.3); tf = spec.cue('farinha', 0.3);
    ctx.sfx(tm, 'whoosh', 0.4); ctx.sfx(tf, 'pop', 0.7);
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    const U = ctx.U;
    V.frame(ctx, t, { sky: 'day', focus: [0, 4, 0], shadowR: 46 });
    V.draw(isle, { build: V.buildK(t, spec.t0 - 0.3, 0.5) });
    V.draw(M, { pos: [-1, 1, -1], build: V.buildK(t, spec.t0 - 0.1, 0.7) });
    V.draw(tr, { pos: [5, 1, -4], build: V.buildK(t, spec.t0 + 0.2, 0.5) });
    const spin = t * 1.6 + 2.5 * U.easeOut(U.inv(tm, tm + 1.2, t)), bk = V.buildK(t, spec.t0 + 0.4, 0.5);
    for (let i = 0; i < 4; i++) { _m.makeTranslation(-1, 10, 2.6).multiply(_r.makeRotationZ(spin + i * Math.PI / 2)); V.draw(BL, { parent: _m.clone(), build: bk, drop: 2 }); }
    // grain sacks slide toward the door, flour comes out
    for (let i = 0; i < 3; i++) { const k = U.clamp(U.inv(spec.t0 + 0.3 + i * 0.35, tf - 0.1, t)); if (k >= 1) continue; V.draw(sk, { pos: [U.lerp(6 - i * 2.5, -1, U.easeIn(k)), 1, 4], scale: 0.8, crumble: k > 0.92 ? (k - 0.92) * 12 : 0 }); }
    V.bits(t, tf, [-1, 2.5, 3], { n: 40, color: CR.flour, spread: 4, size: 0.5, life: 1.3 });
    V.draw(flourSack, { pos: [2, 1, 5], build: V.buildK(t, tf + 0.1, 0.5), scale: 1.2 });
    V.tag(ctx, 'f', [2, 5, 5], 'farinha', { color: '#ffffff', alpha: V.win(t, tf + 0.2, spec.t1 + 0.1, 0.2, 0.1) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1);
    const a = V.iso([-1, 9, 0], { dist: 58, az: 20, el: 8 }), b = V.iso([0, 6, 1], { dist: 76, az: 38, el: 26 }), c = V.iso([1, 3, 2], { dist: 68, az: 48, el: 30 });
    return V.drift(V.hop([[spec.t0, a], [tm + 0.3, b], [tf + 0.2, c]], tc), t, 0.3);
  },
};
