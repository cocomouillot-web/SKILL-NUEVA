/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// 04 · "como uma multidão saindo de um estádio." The stadium at sunset, thousands of tiny people pouring out of three gates
// in stop-and-go pulses. Drone orbit; tag on "multidão".
import * as S from './kit/sim.js';
let tM = 0;
export default {
  init(ctx, spec) { S.world(ctx); tM = ctx.wordAt('multidão') ?? spec.t0 + 0.6; ctx.sfx(spec.t0, 'whoosh', 0.7); ctx.sfx(tM, 'pop', 0.6); },
  update(ctx, t, spec) {
    if (!S.own(t, spec)) return;
    S.frame(ctx, t, { sky: 'sunset', sun: [40, 30], fog: [700, 3200] });
    S.crowd(ctx, t, [{ mode: 'stands', from: 120, to: 300, fill: 0.62, n: 2200 }, { mode: 'flow', gates: [0, 1, 2], lanes: 3, v: 1.5, wave: 0.85, w: 1.7, k: 0.45, len: 130, n: 2300 }]);
    const [x, , z] = S.PLACES.stadium, a = (1 / 12) * Math.PI * 2;
    S.tag(ctx, 'mult', [x + Math.cos(a) * 150, 4, z + Math.sin(a) * 150], 'saída', { color: S.C.warn, alpha: ctx.U.win(t, tM, spec.t1 + 1, 0.25, 0.01), dy: -50 });
  },
  camera(ctx, t, spec) {
    const [x, , z] = S.PLACES.stadium, k = ctx.U.inv(spec.t0, spec.t1, t), a = (1 / 12) * Math.PI * 2;
    const c = [x + Math.cos(a) * 120, 0, z + Math.sin(a) * 120];
    const c2 = [x + Math.cos(a) * 60, 10, z + Math.sin(a) * 60];
    return S.drift(S.drone(c2, { dist: 330 - 30 * k, az: -66 + 14 * k, el: 31 + 3 * k, fov: 40 }), t, 0.8);
  },
};
