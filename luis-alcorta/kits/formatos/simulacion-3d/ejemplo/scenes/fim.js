/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// 06 · "No fim, todas chegam quase juntas." Back on the sunset highway, everything rolling; three lane bars fill to almost
// the same mark on "juntas". The camera rises toward the sun.
import * as S from './kit/sim.js';
import { estrada } from './estrada.js';
let R, tT = 0, tJ = 0;
export default {
  init(ctx, spec) { S.world(ctx); R = estrada(ctx); tT = ctx.wordAt('todas') ?? spec.t0 + 0.6; tJ = ctx.wordAt('juntas') ?? spec.t0 + 1.8; ctx.sfx(spec.t0, 'whoosh', 0.7); ctx.sfx(tJ, 'ding', 0.8); },
  update(ctx, t, spec) {
    if (!S.own(t, spec)) return;
    S.frame(ctx, t, { sky: 'sunset', sun: [-14, 6] });
    S.traffic(ctx, t, { lanes: R.lanes, hero: { ...R.hero, marker: 0.6 } });
    const U = ctx.U, k = U.easeOut(U.inv(tT, tJ + 0.5, t));
    [['faixa 1', 0.97, S.C.route], ['faixa 2', 1, '#ffffff'], ['faixa 3', 0.95, '#ffffff']].forEach(([lab, f, col], i) =>
      S.meter(ctx, 'm' + i, k * f, { label: lab, value: Math.round(k * f * 100) + '%', y: 1020 + i * 128, color: col, alpha: U.win(t, tT - 0.2 + i * 0.08, spec.t1 + 1, 0.3, 0.01) }));
  },
  camera(ctx, t, spec) {
    const R = estrada(ctx), p = S.heroPose(ctx, t, R.hero), k = ctx.U.easeInOut(ctx.U.inv(spec.t0, spec.t1, t));
    return S.drift({ pos: [p.x + 8 - 6 * k, 9 + 22 * k, p.z + 24 + 10 * k], target: [p.x - 3, 1 + 2 * k, p.z - 120], fov: 40, far: 4000, near: 0.8 }, t, 0.4);
  },
};
