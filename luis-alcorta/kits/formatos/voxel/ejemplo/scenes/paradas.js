/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "São quatro paradas": the four islands of the reel in a row seen from above, numbered as they are counted, and a giant
// gold cube 4 slams down behind them.
import * as V from './kit/voxel.js';
import { mill, oven, bread, CR } from './pao.js';
const isl = [1, 2, 3, 4].map((s) => V.island({ w: 8, d: 8, seed: 50 + s, flat: true, depth: 3 }));
const props = [V.model([...Array(24)].map((_, i) => [(i % 4) * 2 - 3, i >= 12 ? 1 : 0, Math.floor((i % 12) / 4) * 2 - 2, i >= 12 ? CR.wheat : '#9cc45a'])), mill(), V.house({ w: 5, d: 5, h: 3, wall: '#fff1dc', roof: '#4fb3a9' }), oven()];
const four = V.text('4', { color: V.C.gold, depth: 2, side: '#c99a12' });
let tq, tp;
export default {
  init(ctx, spec) {
    V.world(ctx);
    tq = spec.cue('quatro', 0.1); tp = spec.cue('paradas', 0.2);
    [0, 1, 2, 3].forEach((i) => ctx.sfx(spec.t0 + 0.05 + i * 0.22, 'tick', 0.5)); ctx.sfx(tq + 0.25, 'impact', 0.6);
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    const U = ctx.U;
    V.frame(ctx, t, { sky: 'day', focus: [0, 0, 0], shadowR: 50 });
    for (let i = 0; i < 4; i++) {
      const x = (i % 2 ? 5.5 : -5.5), z = (i < 2 ? 12 : 1), b = V.buildK(t, spec.t0 - 0.2 + i * 0.22, 0.4);
      V.draw(isl[i], { pos: [x, 0, z], build: b, drop: 5 });
      V.draw(props[i], { pos: [x, 1, z], build: b, scale: i === 1 ? 0.45 : i === 3 ? 0.5 : 0.7, drop: 5 });
      V.tag(ctx, 'n' + i, [x, 6, z], String(i + 1), { color: [CR.wheat, '#ffffff', '#4fb3a9', CR.fire][i], alpha: V.win(t, spec.t0 + 0.1 + i * 0.22, spec.t1 + 0.1, 0.15, 0.1) });
    }
    V.draw(four, { pos: [0, 3, -10], scale: 2, build: V.buildK(t, tq, 0.5), drop: 12, lit: 1 });
    V.bits(t, tq + 0.45, [0, 4, -8], { n: 30, spread: 6 });
    ctx.shake = 0.5 * U.pulse(t, tq + 0.45, 9); ctx.flash = 0.1 * U.pulse(t, tq + 0.45, 20);
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1), k = U.easeOut(U.inv(spec.t0, spec.t1, tc));
    return V.drift(V.iso([0, 7, 2], { dist: 92 - 8 * k, az: 12 + 8 * k, el: 34 - 4 * k }), t, 0.4);
  },
};
