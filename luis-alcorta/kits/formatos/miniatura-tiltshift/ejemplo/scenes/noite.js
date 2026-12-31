/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "E à noite, a cidade acende sozinha": dusk to night in two seconds, windows switch on, cars leave light trails.
import * as M from './kit/mini.js';
let ta;
export default {
  init(ctx, spec) { M.world(ctx); ta = spec.cue('acende', 0.1); ctx.sfx(ta, 'shimmer', 0.6); },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, hour = U.lerp(18.4, 21.5, U.smooth(U.inv(spec.t0, ta + 0.5, t))) + 0.4 * U.inv(ta + 0.5, spec.t1, t);
    M.frame(ctx, t, { hour, focus: [0, 0, 0], traffic: 0.8, people: 0.4, speed: 1.3 });
    M.timer(ctx, hour);
  },
  camera(ctx, t, spec) { const k = ctx.U.easeInOut(spec.k(t)); return M.drift(M.cam([30, 0, 30], { dist: 600 - 120 * k, az: 200 + 20 * k, el: 56 }), t, 3); },
};
