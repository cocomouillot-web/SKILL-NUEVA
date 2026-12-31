/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Payoff: "Um dia inteiro em vinte segundos": the camera rises over the whole city while the clock spins through a full day
// (shadows swinging round, night flashing by) and "24 h → 20 s" lands.
import * as M from './kit/mini.js';
let tv;
export default {
  init(ctx, spec) { M.world(ctx); tv = spec.cue('vinte', 0.1); ctx.sfx(tv, 'impact', 0.5); },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, hour = 6 + 13 * U.smooth(U.inv(spec.t0, spec.t1 + 0.4, t));
    M.grow(0.7 + 0.3 * U.inv(spec.t0, spec.t1, t));
    M.frame(ctx, t, { hour, focus: [0, 0, 0], traffic: 0.8, speed: 2.4, people: 0.6, lens: { blur: 1.2 } });
    M.timer(ctx, hour);
    M.big(ctx, 'd', '24 h = 20 s', { y: 1120, size: 130, alpha: M.win(t, tv, spec.t1 + 1, 0.15, 0.1), scale: 1 + 0.08 * U.pulse(t, tv, 9) });
  },
  camera(ctx, t, spec) { const k = ctx.U.easeInOut(ctx.U.inv(spec.t0, spec.t1 + 0.4, t)); return M.cam([0, 0, 0], { dist: 520 + 420 * k, az: 40 + 30 * k, el: 58 + 10 * k }); },
};
