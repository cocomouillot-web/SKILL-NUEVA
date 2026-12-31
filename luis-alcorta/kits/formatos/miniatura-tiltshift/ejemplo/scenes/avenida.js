/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Às seis da tarde, a avenida trava": golden low sun, very long shadows; the main avenue packs into a queue of brake lights on
// "trava" while the side streets keep moving.
import * as M from './kit/mini.js';
let ta, tt;
export default {
  init(ctx, spec) { M.world(ctx); ta = spec.cue('avenida', 0.1); tt = spec.cue('trava', 0.1); ctx.sfx(tt, 'thud', 0.6); },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, hour = M.clock(t, spec, 17.7, 18.4);
    M.frame(ctx, t, { hour, focus: M.P.crossing, traffic: 0.95, jam: U.smooth(U.inv(ta, tt + 0.4, t)), people: 0.6, lens: { y: 0.55 } });
    M.timer(ctx, hour);
    M.tag(ctx, 'a', [M.P.crossing[0], 2, M.P.crossing[2] - 70], 'avenida', { alpha: M.win(t, ta, spec.t1 + 0.2, 0.2, 0.1), color: '#ff3b3b' });
  },
  camera(ctx, t, spec) { const k = ctx.U.easeInOut(spec.k(t)); return M.drift(M.cam([M.P.crossing[0], 0, M.P.crossing[2] - 40], { dist: 380 - 60 * k, az: 12 - 10 * k, el: 48 }), t, 2); },
};
