/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Ao meio-dia, todo mundo vai para a praça": short noon shadows; hundreds of tiny people stream from the sidewalks into the
// central square on "todo mundo"; a ring and a tag name it.
import * as M from './kit/mini.js';
let tt, tp;
export default {
  init(ctx, spec) { M.world(ctx); tt = spec.cue('todo', 0.1); tp = spec.cue('praça', 0.1); ctx.sfx(tp, 'pop', 0.6); },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, hour = M.clock(t, spec, 11.8, 12.6);
    M.frame(ctx, t, { hour, focus: M.P.plaza, traffic: 0.6, people: 0.9, crowd: U.smooth(U.inv(tt - 0.2, tp + 0.5, t)), lens: { y: 0.55 } });
    M.timer(ctx, hour);
    M.ring('p', M.P.plaza, { r: 31, alpha: 0.85 * M.win(t, tp - 0.1, spec.t1, 0.2, 0.1), t });
    M.tag(ctx, 'p', [0, 3, 0], 'praça', { alpha: M.win(t, tp, spec.t1 + 0.2, 0.2, 0.1), color: '#ffd400' });
  },
  camera(ctx, t, spec) { const k = ctx.U.easeInOut(spec.k(t)); return M.drift(M.cam([0, 0, 8], { dist: 330 - 70 * k, az: 160 + 20 * k, el: 66 }), t, 2); },
};
