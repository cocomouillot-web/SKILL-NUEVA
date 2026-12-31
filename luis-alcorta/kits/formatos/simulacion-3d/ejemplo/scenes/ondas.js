/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// 03 · "O trânsito anda em ondas," Very high and wide: the whole jam to the horizon, and a band of brake lights rolling
// backwards through every lane. The camera keeps sliding forward over it.
import * as S from './kit/sim.js';
import { estrada } from './estrada.js';
let R;
export default {
  init(ctx, spec) { S.world(ctx); R = estrada(ctx); ctx.sfx(spec.t0, 'whoosh', 0.7); ctx.sfx(ctx.wordAt('ondas') ?? spec.t0 + 1, 'shimmer', 0.6); },
  update(ctx, t, spec) {
    if (!S.own(t, spec)) return;
    S.frame(ctx, t, { sky: 'sunset', sun: [12, 4], fog: [400, 2400] });
    const wave = R.lanes.map((L) => L.side === 'R' ? { ...L, v: 4, wave: 0.95, w: 1.1, k: 0.34 } : L);
    S.traffic(ctx, t, { lanes: wave, hero: R.hero });
  },
  camera(ctx, t, spec) {
    const k = ctx.U.inv(spec.t0, spec.t1, t);
    return S.drift({ pos: [40 - 18 * k, 70 - 8 * k, 150 - 60 * k], target: [0, 0, -260 - 60 * k], fov: 42, far: 4000, near: 0.8 }, t, 0.6);
  },
};
