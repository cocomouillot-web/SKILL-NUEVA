/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 1: the camera skims low over a running escalator, the step edges light up red, a sneaker rides in and the
// strongest word of the line pins a tag on the part. Skeleton only: invent this reel's own object and part.
import * as M from './kit/macro.js';
let E, shoe, key, tGlow;
export default {
  init(ctx, spec) {
    M.world(ctx); E = M.escalator(ctx); shoe = M.shoe(ctx);
    key = spec.words.find((w) => w.s > spec.t0 + 0.6 && w.b.length > 5) || spec.words[0];
    tGlow = spec.t0 + Math.min(1.2, spec.dur * 0.35);
    ctx.sfx(0.02, 'riser', 0.5); ctx.sfx(tGlow, 'shimmer', 0.6); if (key) ctx.sfx(key.s, 'pop', 0.6);
  },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U;
    M.frame(ctx, t);
    E.update(t, { glow: U.smooth(U.inv(tGlow, tGlow + 0.5, t)) });
    shoe.set(E.ride(6, t, 0.55, 4), { yaw: 8 });
    if (key) M.tag(ctx, 'k', E.pt(E.sAt(6, t) - 22, 22, 1), key.w.replace(/[.,!?;:]/g, ''), { k: U.inv(key.s, key.s + 0.35, t), dy: -110, color: M.C.red });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0 - 0.4, spec.t1 + 0.4), k = U.easeInOut(U.inv(spec.t0, spec.t1, tc)), p = E.ride(6, tc, 0.5, 12);
    return M.drift(M.orbit(p, 125 - 25 * k, -20 + 12 * k, 50 - 8 * k, 34), tc, 0.6);
  },
};
