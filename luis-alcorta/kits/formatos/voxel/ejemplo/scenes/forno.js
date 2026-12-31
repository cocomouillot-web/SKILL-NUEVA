/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Depois, o forno faz o resto": sunset, a brick dome oven; the fire inside lights up on "forno" and the dough turns into a
// crusty roll in the mouth of the oven. Camera pushes into the glow.
import * as V from './kit/voxel.js';
import { oven, bread, CR } from './pao.js';
const isle = V.island({ w: 16, d: 14, seed: 41, flat: true }), ov = oven(), roll = bread({ len: 5 }), wood = V.model([[0, 0, 0, '#8a5a33'], [1, 0, 0, '#b07a45'], [2, 0, 0, '#8a5a33'], [0, 0, 1, '#b07a45'], [1, 0, 1, '#8a5a33'], [2, 0, 1, '#b07a45'], [1, 1, 0, '#8a5a33'], [1, 1, 1, '#b07a45']]);
let tf, tr;
export default {
  init(ctx, spec) {
    V.world(ctx);
    tf = spec.cue('forno', 0.2); tr = spec.cue('resto', 0.2);
    ctx.sfx(tf, 'boom', 0.4); ctx.sfx(tr, 'ding', 0.5);
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    const U = ctx.U;
    V.frame(ctx, t, { sky: 'sunset', focus: [0, 3, 0] });
    const fire = U.smooth(U.inv(tf - 0.2, tf + 0.4, t));
    V.draw(isle, { build: V.buildK(t, spec.t0 - 0.3, 0.5) });
    V.draw(ov, { pos: [0, 2, -1], build: V.buildK(t, spec.t0 - 0.15, 0.6), lit: 0.5 + 0.5 * fire * (0.9 + 0.1 * Math.sin(t * 17)) });
    V.draw(wood, { pos: [5, 1, 3], build: V.buildK(t, spec.t0 + 0.2, 0.4) });
    const bake = U.smooth(U.inv(tf + 0.1, tr + 0.3, t));
    V.draw(roll, { pos: [0, 2, 3.2 - 1.2 * bake], scale: 0.32 + 0.1 * bake, tint: CR.dough, tintK: 1 - bake, build: V.buildK(t, spec.t0 + 0.25, 0.35) });
    V.bits(t, tr, [0, 4, 4], { n: 16, color: CR.fireL, spread: 2.5, size: 0.35 });
    ctx.bloomK = 0.35 + 0.35 * fire;
    V.chip(ctx, 'forno', 'forno', { color: CR.fire, y: 1290, alpha: V.win(t, tf, spec.t1, 0.2, 0.1), scale: 1 + 0.1 * U.pulse(t, tf, 7) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1), k = U.easeInOut(U.inv(spec.t0, spec.t1, tc));
    return V.drift(V.iso([0, 3.5, 2], { dist: 72 - 22 * k, az: 24 - 20 * k, el: 22 - 6 * k }), t, 0.25);
  },
};
