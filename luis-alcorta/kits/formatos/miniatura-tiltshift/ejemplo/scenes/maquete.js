/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Hook: "Parece uma maquete": a fast push from very high down onto the city, the lens band sharpening on the plaza; a tower grows
// on the construction lot on "respira".
import * as M from './kit/mini.js';
let tm, tr;
export default {
  init(ctx, spec) { M.world(ctx); tm = spec.cue('maquete', 0.2); tr = spec.cue('respira', 0.1); ctx.sfx(0.02, 'whoosh', 0.5); ctx.sfx(tm, 'click', 0.5); ctx.sfx(tr, 'shimmer', 0.4); },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, hour = M.clock(t, spec, 9.5, 10.5);
    M.grow(U.easeOut(U.inv(spec.t0, spec.t1, t)) * 0.7);
    M.frame(ctx, t, { hour, focus: [0, 0, 0], traffic: 0.6, speed: 1.4, lens: { blur: 1.1 }, exposure: 1 + 0.6 * U.pulse(t, 0, 10) });
    M.ring('m', M.P.site, { r: 30, alpha: 0.9 * M.win(t, tr, spec.t1, 0.2, 0.1), t, color: '#ffffff' });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1);
    return M.glide([[spec.t0, M.cam([0, 0, 0], { dist: 1150, az: 10, el: 70, fov: 22 })], [tm + 0.3, M.cam([-40, 0, -20], { dist: 560, az: 24, el: 58 })], [spec.t1, M.cam([-80, 0, -60], { dist: 470, az: 32, el: 54 })]], tc);
  },
};
