/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Beat 5 · "Nada entra no vão."  From the top landing, the whole escalator runs down below the lens, every step edge
// traced in red; the gap at the comb glows yellow and gets the last tag.
import * as M from './kit/macro.js';
let E, tNada, tVao;
export default {
  init(ctx, spec) {
    M.world(ctx); E = M.escalator(ctx);
    tNada = spec.cue('Nada', 0.1); tVao = spec.cue('vão', 0.6);
    ctx.sfx(tVao, 'ding', 0.7);
  },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, S = E.S_END;
    M.frame(ctx, t, { bg: 'night', bloom: 0.8, shadow: 400, focus: 300, exposure: 0.85 });
    const kv0 = U.inv(tVao - 0.15, tVao + 0.3, t);
    E.update(t, { glow: 1 + 0.6 * U.pulse(t, tVao, 3), glowColor: kv0 > 0.5 ? M.C.yellow : M.C.red });
    const kv = U.inv(tVao - 0.15, tVao + 0.45, t);
    M.tag(ctx, 'vao', E.pt(S - 150, -E.W / 2, 2), 'vão', { k: U.inv(tVao, tVao + 0.35, t), dx: -70, dy: -110, color: M.C.yellow });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0 - 0.4, spec.t1 + 0.4), S = E.S_END, k = U.easeInOut(U.inv(spec.t0, spec.t1 + 0.4, tc));
    const a = { pos: [10, E.y(S) + 300, -(S + 40)], target: [0, E.y(S - 300), -(S - 300)], fov: 34, near: 1, far: 6000 };
    const b = { pos: [-6, E.y(S) + 220, -(S + 10)], target: [0, E.y(S - 210), -(S - 210)], fov: 34, near: 1, far: 6000 };
    return M.drift(M.mixPose(a, b, k), tc, 0.8);
  },
};
