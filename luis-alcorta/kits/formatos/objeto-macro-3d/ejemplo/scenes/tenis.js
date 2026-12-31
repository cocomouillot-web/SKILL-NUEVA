/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Beat 3 · "Quando o degrau some, o pente empurra para cima o que estiver nele. Um tênis passa por cima."
// Side view at the comb: a sneaker rides its step up to the teeth; as the step dives under the plate the teeth lift the
// sole ("empurra") and the shoe slides onto the landing. The red edge of the disappearing step flashes on "some".
import * as M from './kit/macro.js';
let E, shoe, tSome, tEmp, tTen, K;
export default {
  init(ctx, spec) {
    M.world(ctx); E = M.escalator(ctx); shoe = M.shoe(ctx);
    tSome = spec.cue('some', 0.2); tEmp = spec.cue('empurra', 0.4); tTen = spec.cue('tênis', 0.75);
    // pick the step whose shoe toe reaches the teeth right on "empurra"
    K = Math.round((E.S_END - 14 + E.L * 0.5 - 6 - 50 * tEmp) / E.L);
    ctx.sfx(tSome, 'whoosh', 0.5); ctx.sfx(tEmp, 'thud', 0.8); ctx.sfx(tTen, 'pop', 0.6);
  },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, S = E.S_END;
    M.frame(ctx, t, { bloom: 0.7 });
    E.update(t, { glow: 0.55 + 0.45 * U.pulse(t, tSome, 4) });
    const sr = E.sAt(K, t) - E.L / 2, sc = sr < S + 22 ? sr : S + 22 + (sr - S - 22) * 0.12, toe = sc + 14;
    const lift = U.smooth(U.inv(S - 7, S + 9, toe)), heelLift = U.smooth(U.inv(S - 7, S + 9, sc - 14));
    const y = E.y(Math.min(sc, S)) + 0.05 + 2.4 * (lift + heelLift) / 2;
    const pitch = (lift - heelLift) * 9;   // the toe climbs first
    shoe.set([0, y, -sc], { yaw: 0, pitch });
    M.tag(ctx, 'ten', [0, y + 9, -sc], 'tênis', { k: U.inv(tTen, tTen + 0.35, t), dy: -130, color: M.C.red });
    const ka = U.inv(tEmp - 0.1, tEmp + 0.3, t);
    if (ka > 0 && t < tEmp + 1.4) M.glowLine(ctx, 'up', [[-7, E.y(S) + 1, -(S - 4)], [-7, E.y(S) + 7, -(S - 4)]], { color: M.C.yellow, w: 0.3, k: ka, level: 1 - U.inv(tEmp + 0.8, tEmp + 1.4, t) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0 - 0.4, spec.t1 + 0.4), S = E.S_END;
    const sr = E.sAt(K, tc) - E.L / 2, sc = sr < S + 22 ? sr : S + 22 + (sr - S - 22) * 0.12, k = U.easeInOut(U.inv(spec.t0, spec.t1, tc));
    if (tc < tTen - 0.12) return M.drift(M.orbit(E.pt(sc - 6, 2, 5), 82 - 12 * k, 28 - 16 * k, 36 - 4 * k, 32), tc, 0.4);
    // reframe on "tênis": low in front of the shoe on the landing, slowly circling
    const k2 = U.easeOut(U.inv(tTen - 0.12, spec.t1, tc));
    return M.drift(M.orbit(E.pt(sc + 2, 0, 5), 82 - 8 * k2, 220 + 12 * k2, 34 + 3 * k2, 32), tc, 0.3);
  },
};
