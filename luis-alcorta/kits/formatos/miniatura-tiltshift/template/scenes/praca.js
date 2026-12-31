/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 2: noon over the central square, people gather, a ring marks the place and a tag names it.
import * as M from './kit/mini.js';
export default {
  init(ctx) { M.world(ctx); },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const hour = M.clock(t, spec, 11.5, 13);
    M.frame(ctx, t, { hour, focus: M.P.plaza, traffic: 0.7, crowd: ctx.U.inv(spec.t0, spec.t1, t) });
    M.timer(ctx, hour);
    M.ring('p', M.P.plaza, { r: 36, alpha: 0.8 * M.win(t, spec.t0 + 0.4, spec.t1), t });
    M.tag(ctx, 'p', [0, 4, 0], 'praça', { alpha: M.win(t, spec.t0 + 0.5, spec.t1 + 0.2) });
  },
  camera(ctx, t, spec) { return M.drift(M.cam(M.P.plaza, { dist: 300 - 60 * spec.k(t), az: -20 + 10 * spec.k(t), el: 58 }), t, 3); },
};
