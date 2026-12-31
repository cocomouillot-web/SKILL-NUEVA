/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// 01 · "Você está parado no trânsito e a faixa do lado começa a andar." Low chase behind YOU in a sunset jam; the lane by
// the median wakes up on "começa" while yours stays red. Camera flies down from the sky into the chase on the first words.
import * as S from './kit/sim.js';
import { estrada } from './estrada.js';
let R;
export default {
  init(ctx, spec) { S.capStyle.keys = ['troca', 'para', 'ondas', 'multidão', 'vez', 'juntas']; S.world(ctx); R = estrada(ctx); ctx.sfx(0.02, 'riser', 0.5); ctx.sfx(R.tAnda + 0.2, 'swoosh', 0.6); },
  update(ctx, t, spec) {
    if (!S.own(t, spec)) return;
    S.frame(ctx, t, { sky: 'sunset', sun: [-14, 5] });
    S.traffic(ctx, t, { lanes: R.lanes, hero: { ...R.hero, marker: S.own(t, spec) ? 0.9 : 0 } });
    const p = S.heroPose(ctx, t, R.hero);
    S.tag(ctx, 'voce', [p.x, 3.3, p.z], 'você', { color: S.C.route, alpha: ctx.U.win(t, ctx.wordAt('você') + 0.1, spec.t1 + 1, 0.25, 0.01), dy: -40 });
    const tc = ctx.wordAt('começa') ?? 3.5;
    S.chip(ctx, 'lado', 'faixa do lado', { color: S.C.go, alpha: ctx.U.win(t, tc, spec.t1 + 1, 0.25, 0.01), scale: 1 + 0.08 * ctx.U.pulse(t, tc, 6) });
  },
  camera(ctx, t, spec) {
    const p = S.heroPose(ctx, t, estrada(ctx).hero);
    const tc = ctx.wordAt('começa') ?? 3.5;
    const high = { pos: [p.x + 6, 46, p.z + 70], target: [p.x - 2, 0, p.z - 120], fov: 40 };
    const chase = S.chase(p, { back: 21, up: 6.5, side: 2.5, ahead: 60, lift: 1, fov: 40 });
    const look = S.chase(p, { back: 17, up: 6, side: 4, ahead: 50, lift: 3, fov: 42 }); look.target[0] -= 5; look.target[1] = 1;   // glance at the lane that moves
    const k1 = ctx.U.easeInOut(ctx.U.clamp(t / 2.2)), k2 = ctx.U.smooth(ctx.U.inv(tc - 0.3, tc + 0.8, t));
    const mix = (a, b, k) => ({ pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k), target: a.target.map((v, i) => v + (b.target[i] - v) * k), fov: a.fov + (b.fov - a.fov) * k, far: 4000, near: 0.8 });
    const out = S.drift(mix(mix(high, chase, k1), look, k2), t, 0.3);
    out.near = 0.8; return out;
  },
};
