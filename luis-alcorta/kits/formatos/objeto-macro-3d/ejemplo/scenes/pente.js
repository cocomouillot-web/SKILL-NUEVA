/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Beat 2 · "Lá em cima, um pente amarelo encaixa nesses sulcos, dente por dente."
// Low at the top landing: steps glide up and slip under the yellow comb. "pente" tags it, "encaixa" lights the teeth's
// line, "dente por dente" pushes the camera in until single teeth sit inside single grooves.
import * as M from './kit/macro.js';
let E, tPen, tEnc, tDen;
export default {
  init(ctx, spec) {
    M.world(ctx); E = M.escalator(ctx);
    tPen = spec.cue('pente', 0.3); tEnc = spec.cue('encaixa', 0.5); tDen = spec.cue('dente', 0.8);
    ctx.sfx(tPen, 'pop', 0.7); ctx.sfx(tEnc, 'click', 0.8); ctx.sfx(tDen, 'tick', 0.6);
  },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U;
    M.frame(ctx, t, { bloom: 0.75 });
    E.update(t, { glow: 0.85 });
    const S = E.S_END, h = E.y(S);
    M.tag(ctx, 'pen', E.pt(S - 4, 12, 1.2), 'pente', { k: U.inv(tPen, tPen + 0.35, t) * (1 - U.inv(tDen - 0.3, tDen, t)), dy: -110, color: M.C.yellow });
    M.ring(ctx, 'enc', E.pt(S - 5, 20, 0.6), { r: 5, k: U.inv(tEnc, tEnc + 0.3, t) * (1 - U.inv(tEnc + 1.1, tEnc + 1.5, t)) });
    if (t >= spec.t0 && t < spec.t1) ctx.flash = 0.08 * U.pulse(t, tEnc, 14);
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0 - 0.4, spec.t1 + 0.4), S = E.S_END;
    const k = U.easeInOut(U.inv(spec.t0, tDen + 0.4, tc));
    const a = M.orbit(E.pt(S - 2, 14, 1), 110, 12, 34, 32), b = M.orbit(E.pt(S - 3, 16, 0.5), 30, 18, 24, 32);
    return M.drift(M.mixPose(a, b, k), tc, 0.25);
  },
};
