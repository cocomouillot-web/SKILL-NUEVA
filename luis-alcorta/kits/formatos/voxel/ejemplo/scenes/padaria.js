/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Na padaria, a farinha vira massa": a bakery with a striped awning, the flour sack crumbles on the counter and a ball of
// dough builds itself and breathes. BLOCO kneads.
import * as V from './kit/voxel.js';
import { awning, dough, CR } from './pao.js';
const isle = V.island({ w: 16, d: 14, seed: 31, flat: true }), shop = V.house({ w: 9, d: 7, h: 5, wall: '#f6e3c4', roof: '#4fb3a9' }), aw = awning(9), dg = dough(3);
const counter = V.model([...Array(7)].flatMap((_, i) => [[i - 3, 0, 0, '#b07a45'], [i - 3, 1, 0, '#b07a45'], [i - 3, 2, 0, i % 2 ? '#e8e2d6' : '#f4efe4'], [i - 3, 0, 1, '#8a5a33'], [i - 3, 1, 1, '#8a5a33'], [i - 3, 2, 1, i % 2 ? '#e8e2d6' : '#f4efe4']]));
const flour = V.model([[-1, 0, 0, CR.flour], [0, 0, 0, CR.flour], [1, 0, 0, CR.flour], [0, 1, 0, CR.flour], [0, 0, 1, CR.flour]]);
let tp, tm;
export default {
  init(ctx, spec) {
    V.world(ctx);
    tp = spec.cue('padaria', 0.3); tm = spec.cue('massa', 0.2);
    ctx.sfx(tp, 'pop', 0.5); ctx.sfx(tm, 'thud', 0.6);
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    const U = ctx.U;
    V.frame(ctx, t, { sky: 'day', focus: [0, 3, 1] });
    V.draw(isle, { build: V.buildK(t, spec.t0 - 0.3, 0.5) });
    V.draw(shop, { pos: [0, 1, -3], build: V.buildK(t, spec.t0 - 0.15, 0.6) });
    V.draw(aw, { pos: [0, 5, 1], build: V.buildK(t, tp, 0.4) });
    V.draw(counter, { pos: [1, 1, 4], build: V.buildK(t, spec.t0 + 0.2, 0.4) });
    V.draw(flour, { pos: [1, 4, 4.5], crumble: V.crumbleK(t, tm - 0.25, 0.5), build: V.buildK(t, spec.t0 + 0.3, 0.3) });
    const breathe = 1 + 0.06 * Math.sin(t * 5) * U.clamp((t - tm) * 2);
    V.draw(dg, { pos: [1, 4, 4.5], scale: 0.55 * breathe * (0.6 + 0.4 * U.spring(U.inv(tm, tm + 0.7, t))), build: V.buildK(t, tm - 0.05, 0.45), drop: 4 });
    V.bloco(ctx, t, { pos: [5.5, 1, 6], yaw: -1.1, place: 0.7 + 0.3 * Math.sin(t * 9) * U.clamp((t - tm) * 3), look: [1, 4, 4.5] });
    V.tag(ctx, 'm', [1, 8, 4.5], 'massa', { color: CR.dough, alpha: V.win(t, tm + 0.15, spec.t1 + 0.1, 0.2, 0.1) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1), k = U.easeInOut(U.inv(spec.t0, spec.t1, tc));
    return V.drift(V.iso([1, 4.5 - 1 * k, 2 + k], { dist: 78 - 22 * k, az: -30 + 18 * k, el: 24 + 6 * k }), t, 0.3);
  },
};
