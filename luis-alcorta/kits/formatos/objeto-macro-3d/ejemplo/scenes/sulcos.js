/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Beat 1 · "Olha de perto um degrau de escada rolante. Ele não é liso: é cheio de sulcos."
// The camera rides along one step, very close: the grooves slide under the lens, the step edges trace themselves in red
// on "degrau", a tag lands on "sulcos" and the shot pulls back to show the step, its riser and the skirt.
import * as M from './kit/macro.js';
let E, tDeg, tLiso, tSul;
const K = 7;
export default {
  init(ctx, spec) {
    M.world(ctx); E = M.escalator(ctx);
    tDeg = spec.cue('degrau', 0.25); tLiso = spec.cue('liso', 0.55); tSul = spec.cue('sulcos', 0.8);
    ctx.sfx(0.02, 'riser', 0.5); ctx.sfx(tDeg, 'shimmer', 0.7); ctx.sfx(tSul, 'pop', 0.8);
  },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U;
    M.frame(ctx, t, { bloom: 0.7 });
    E.update(t, { glow: U.smooth(U.inv(tDeg, tDeg + 0.6, t)) });
    const sf = E.sAt(K, t);
    // the "liso" beat: a flat sheet would be a lie, so a yellow line sweeps across the grooves
    const sw = U.inv(tLiso - 0.1, tLiso + 0.7, t);
    if (sw > 0 && sw < 1) M.glowLine(ctx, 'sweep', [E.pt(sf - 4 - sw * 32, -20, 0.25), E.pt(sf - 4 - sw * 32, 48, 0.25)], { color: M.C.yellow, w: 0.18, k: 1 });
    M.tag(ctx, 'sul', E.pt(sf - 22, 34, 0.3), 'sulcos', { k: U.inv(tSul, tSul + 0.35, t), dy: -170, color: M.C.yellow });
    M.ring(ctx, 'r', E.pt(sf - 22, 34, 0.35), { r: 5, k: U.inv(tSul, tSul + 0.3, t) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0 - 0.4, spec.t1 + 0.4);
    const p = E.ride(K, tc, 0.75, 38), k = U.easeInOut(U.inv(spec.t0, tSul + 0.6, tc));
    const a = M.orbit(p, 48, -22, 42, 34), b = M.orbit(E.ride(K, tc, 0.4, 30), 115, -16, 50, 34);
    const pose = M.mixPose(a, b, k); pose.roll = -6 * (1 - U.easeOut(U.inv(spec.t0, spec.t0 + 0.8, tc)));
    return M.drift(pose, tc, 0.5);
  },
};
