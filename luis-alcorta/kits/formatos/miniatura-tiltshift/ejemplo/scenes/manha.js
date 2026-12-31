/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Às sete da manhã, as ruas enchem de carros": long morning shadows, the clock racing from 6:50, traffic density climbing from
// empty to full on "enchem" / "carros".
import * as M from './kit/mini.js';
let te, tc0;
export default {
  init(ctx, spec) { M.world(ctx); te = spec.cue('enchem', 0.1); tc0 = spec.cue('carros', 0.3); ctx.sfx(te, 'riser', 0.4); },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, hour = M.clock(t, spec, 6.8, 8.2);
    M.frame(ctx, t, { hour, focus: [70, 0, 70], traffic: 0.08 + 0.85 * U.smooth(U.inv(spec.t0, tc0 + 0.3, t)), people: 0.25, speed: 1.6 });
    M.timer(ctx, hour);
    M.big(ctx, 'h', '07:00', { sub: 'manhã', y: 1180, size: 150, alpha: M.win(t, spec.t0 + 0.1, te, 0.15, 0.2) });
  },
  camera(ctx, t, spec) { const k = ctx.U.easeInOut(spec.k(t)); return M.drift(M.cam([70, 0, 60], { dist: 420 - 90 * k, az: -40 + 25 * k, el: 50 }), t, 3); },
};
