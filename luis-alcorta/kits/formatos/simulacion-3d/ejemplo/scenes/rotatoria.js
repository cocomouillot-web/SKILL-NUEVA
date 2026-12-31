/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// 05 · "Cada faixa avança e freia na sua vez." Top view of the roundabout: 30 cars circling, a brake wave runs round the
// ring. The chip flips "avança" (green) / "freia" (red) on the words; the camera turns slowly overhead.
import * as S from './kit/sim.js';
let tA = 0, tF = 0;
export default {
  init(ctx, spec) { S.world(ctx); tA = ctx.wordAt('avança') ?? spec.t0 + 0.8; tF = ctx.wordAt('freia') ?? spec.t0 + 1.5; ctx.sfx(spec.t0, 'whoosh', 0.7); ctx.sfx(tA, 'click', 0.6); ctx.sfx(tF, 'thud', 0.7); },
  update(ctx, t, spec) {
    if (!S.own(t, spec)) return;
    S.frame(ctx, t, { sky: 'sunset', sun: [-30, 26], fog: [600, 2600] });
    S.roundabout(ctx, t, { n: 30, v: 8, wave: 0.92, w: 1.5, k: 1.15, hero: 0 });
    const st = t < tF ? ['avança', S.C.go, tA] : ['freia', S.C.stop, tF];
    S.chip(ctx, 'vez', st[0], { color: st[1], y: 1380, alpha: ctx.U.win(t, tA - 0.05, spec.t1 + 1, 0.2, 0.01), scale: 1 + 0.12 * ctx.U.pulse(t, st[2], 7) });
  },
  camera(ctx, t, spec) {
    const k = ctx.U.inv(spec.t0, spec.t1, t), c = S.PLACES.roundabout;
    return S.top([c[0], 0, c[2] - 6], { h: 185 - 25 * k, az: 20 + 25 * k, tilt: 0.3, fov: 42 });
  },
};
