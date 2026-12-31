/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 2: the number of the line (or the longest word) assembles as giant cube letters on a small island, BLOCO
// jumps next to it. Skeleton only: put this reel's real figure here (sourced).
import * as V from './kit/voxel.js';
const isle = V.island({ w: 22, d: 10, seed: 9, flat: true });
let label = null, word = null;
export default {
  init(ctx, spec) {
    V.world(ctx);
    word = spec.words.find((w) => /\d/.test(w.w)) || spec.words.slice().sort((a, b) => b.b.length - a.b.length)[0];
    label = V.text(String(word ? word.w : 'OK').replace(/[.,!?;:]$/, '').slice(0, 7), { color: V.C.gold, depth: 2, side: '#c99a12' });
    ctx.sfx(word ? word.s : spec.t0 + 0.4, 'impact', 0.6);
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    V.frame(ctx, t, { sky: 'sunset', focus: [0, 3, 0] });
    const tw = word ? word.s : spec.t0 + 0.4;
    V.draw(isle, { pos: [0, 0, 0], build: V.buildK(t, spec.t0 - 0.2, 0.6) });
    V.draw(label, { pos: [0, 1, 0], build: V.buildK(t, tw - 0.3, 0.8), lit: 1 });
    V.bits(t, tw + 0.4, [0, 4, 2], { n: 24 });
    V.bloco(ctx, t, { pos: [9, 1, 3], yaw: -0.5, jump: ctx.U.inv(tw + 0.3, tw + 0.9, t) });
    ctx.shake = 0.4 * ctx.U.pulse(t, tw + 0.5, 9);
  },
  camera(ctx, t, spec) {
    const k = spec.k(t);
    return V.drift(V.iso([0, 4, 0], { dist: 70 - 8 * k, az: -14 + 18 * k, el: 18 }), t, 0.5);
  },
};
