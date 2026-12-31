/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// 02 · "Então você troca de faixa. E ela para. Não é azar." Drone behind and above: YOU slide into the gap on "troca"; on
// "para" the new lane fills with brake lights while the old one rolls away. Chip flips from green to red.
import * as S from './kit/sim.js';
import { estrada } from './estrada.js';
let R;
export default {
  init(ctx, spec) { S.world(ctx); R = estrada(ctx); ctx.sfx(spec.t0, 'whoosh', 0.7); ctx.sfx(R.tTroca + 0.1, 'swoosh', 0.7); ctx.sfx(R.tPara, 'thud', 0.9); },
  update(ctx, t, spec) {
    if (!S.own(t, spec)) return;
    S.frame(ctx, t, { sky: 'sunset', sun: [-14, 5] });
    S.traffic(ctx, t, { lanes: R.lanes, hero: R.hero });
    const p = S.heroPose(ctx, t, R.hero), stopped = t >= R.tPara;
    S.tag(ctx, 'voce', [p.x, 3.3, p.z], 'você', { color: S.C.route, dy: -40 });
    S.chip(ctx, 'estado', stopped ? 'parou' : 'andando', { color: stopped ? S.C.stop : S.C.go, scale: 1 + 0.12 * ctx.U.pulse(t, R.tPara, 7) });
    if (stopped) ctx.shake = 0.5 * ctx.U.pulse(t, R.tPara + 0.05, 8);
  },
  camera(ctx, t, spec) {
    const R = estrada(ctx), p = S.heroPose(ctx, t, R.hero), U = ctx.U;
    const a = { pos: [p.x + 12, 24, p.z + 34], target: [p.x - 2, 0, p.z - 26], fov: 38 };
    const b = { pos: [p.x + 4, 17, p.z + 26], target: [p.x - 1, 0, p.z - 30], fov: 36 };
    const c = { pos: [p.x - 10, 30, p.z + 30], target: [p.x + 1, 0, p.z - 50], fov: 40 };
    return S.drift(S.fly([[spec.t0, a], [R.tTroca + 1.2, b], [R.tPara + 0.3, b], [spec.t1, c]], t), t, 0.4);
  },
};
