/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 1: the whole city from high above at morning, the clock racing, traffic filling up on the strong words.
// Skeleton only: tell this reel's own story with the city.
import * as M from './kit/mini.js';
let keys = [];
export default {
  init(ctx, spec) {
    M.world(ctx);
    keys = spec.words.filter((w) => w.b.length > 4).sort((a, b) => b.b.length - a.b.length).slice(0, 2).sort((a, b) => a.s - b.s);
    ctx.sfx(0.02, 'riser', 0.4); keys.forEach((k) => ctx.sfx(k.s, 'tick', 0.5));
  },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const hour = M.clock(t, spec, 6.5, 9);
    M.frame(ctx, t, { hour, focus: [0, 0, 0], traffic: 0.3 + 0.6 * ctx.U.inv(spec.t0, spec.t1, t) });
    M.timer(ctx, hour);
  },
  camera(ctx, t, spec) { return M.drift(M.cam([0, 0, 20], { dist: 520 - 80 * spec.k(t), az: 25 + 8 * spec.k(t), el: 55 }), t, 4); },
};
