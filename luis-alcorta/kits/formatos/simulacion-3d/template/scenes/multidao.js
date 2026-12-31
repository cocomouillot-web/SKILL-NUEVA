/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 2: the stadium, its stands full, a wave of fans standing up on the first strong word and people leaving
// through three gates in stop-and-go pulses. Slow drone orbit. Skeleton only.
import * as S from './kit/sim.js';
let tw = 0;
export default {
  init(ctx, spec) { S.world(ctx); const w = spec.words.find((q) => q.b.length > 4); tw = w ? w.s : spec.t0 + 0.5; ctx.sfx(spec.t0, 'whoosh', 0.7); ctx.sfx(tw, 'shimmer', 0.6); },
  update(ctx, t, spec) {
    if (!S.own(t, spec)) return;
    S.frame(ctx, t, { sky: 'sunset', sun: [40, 28] });
    S.crowd(ctx, t, [{ mode: 'stands', from: 120, to: 300, fill: 0.7, n: 2600, wave: { t0: tw, speed: 70, width: 16 } }, { mode: 'flow', gates: [0, 1, 2], lanes: 3, v: 1.5, wave: 0.85, len: 130, n: 1900 }]);
  },
  camera(ctx, t, spec) {
    const [x, , z] = S.PLACES.stadium, a = Math.PI / 6, k = ctx.U.inv(spec.t0, spec.t1, t);
    return S.drift(S.drone([x + Math.cos(a) * 60, 10, z + Math.sin(a) * 60], { dist: 330 - 40 * k, az: -66 + 16 * k, el: 31 + 3 * k }), t, 0.8);
  },
};
