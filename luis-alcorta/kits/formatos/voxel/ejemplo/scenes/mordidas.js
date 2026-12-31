/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Payoff: "E ele some em quatro mordidas": the roll on its plate loses one bite per beat of the line, crumbs burst out, and
// BLOCO jumps. Ends on the empty plate.
import * as V from './kit/voxel.js';
import { bread, table, CR } from './pao.js';
const isle = V.island({ w: 16, d: 14, seed: 3, flat: true }), tb = table(), roll = bread({ len: 8 });
let bites = [];
export default {
  init(ctx, spec) {
    V.world(ctx);
    const a = spec.cue('some', 0.4), b = spec.cue('mordidas', 0.9);
    bites = [0, 1, 2, 3].map((i) => a + (b - a) * (i / 3));
    bites.forEach((tb) => ctx.sfx(tb, 'click', 0.7));
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    const U = ctx.U;
    V.frame(ctx, t, { sky: 'day', focus: [0, 4, 0] });
    V.draw(isle);
    V.draw(tb, { pos: [0, 1, 0] });
    const done = bites.filter((x) => t >= x).length;
    const hide = (x, y, z) => x > 9 - done * 4.6 + Math.sin(z * 1.3 + y) * 0.8;   // each bite removes the next slice, from the right
    V.draw(roll, { pos: [0, 5, 0], yaw: 0, scale: 0.5, hide });
    bites.forEach((tb, i) => V.bits(t, tb, [3.2 - i * 2.1, 7, 0.5], { n: 18, color: i % 2 ? CR.crumb : CR.crust, spread: 2, size: 0.4 }));
    V.bloco(ctx, t, { pos: [6, 1, 4], yaw: -0.8, look: [0, 7, 0], jump: done >= 4 ? U.inv(bites[3] + 0.05, bites[3] + 0.6, t) : 0, wave: done >= 4 ? 1 : 0 });
    V.counter(ctx, 'c', String(done), { label: done === 1 ? 'mordida' : 'mordidas', y: 1250, alpha: V.win(t, bites[0] - 0.1, spec.t1 + 1, 0.15, 0.1), scale: 1 + 0.08 * U.pulse(t, bites[Math.max(0, done - 1)], 9), size: 120 });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1 + 0.4), k = U.easeInOut(U.inv(spec.t0, spec.t1 + 0.4, tc));
    return V.drift(V.iso([0, 6, 0], { dist: 46 + 6 * k, az: 20 + 16 * k, el: 30 }), t, 0.2);
  },
};
