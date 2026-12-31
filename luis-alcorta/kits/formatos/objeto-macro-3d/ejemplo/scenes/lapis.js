/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Beat 4 · "Um lápis também."  A pencil rides the step right next to the skirt, on the yellow strip, beside the red edge
// and the brush: the dimension line draws across it and the card says 7 mm.
import * as M from './kit/macro.js';
let E, pen, tLap, K;
const X = 36;
export default {
  init(ctx, spec) {
    M.world(ctx); E = M.escalator(ctx); pen = M.pencil(ctx);
    tLap = spec.cue('lápis', 0.3);
    K = Math.round((430 - 50 * (spec.t0 + spec.t1) / 2) / E.L);
    ctx.sfx(tLap, 'click', 0.8);
  },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, V3 = ctx.THREE.Vector3;
    M.frame(ctx, t, { bg: 'steel', bloom: 0.7, exposure: 0.9 });
    E.update(t, { glow: 1 });
    const p = E.ride(K, t, 0.5, X);
    pen.set(p, { yaw: 90 });
    const kd = U.inv(tLap - 0.15, tLap + 0.25, t), top = p.y + 0.95;
    M.dim(ctx, 'd', new V3(p.x - 0.35, top, p.z - 2), new V3(p.x + 0.35, top, p.z - 2), { k: kd, w: 0.05, tick: 0.3 });
    M.chip(ctx, 'mm', new V3(p.x, top, p.z - 2), '7', 'mm', { k: U.inv(tLap, tLap + 0.35, t), dx: -40, dy: -150 });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0 - 0.4, spec.t1 + 0.4), k = U.easeInOut(U.inv(spec.t0, spec.t1, tc));
    return M.drift(M.orbit(E.ride(K, tc, 0.5, X + 2), 46 - 8 * k, -32 + 8 * k, 42, 32), tc, 0.15);
  },
};
