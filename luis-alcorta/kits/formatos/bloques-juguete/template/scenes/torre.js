/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 2: a tower climbs one block per word; the longest word (or the number) of the line lands on a taped note.
import * as K from './kit/bloques.js';
let S, word;
export default {
  init(ctx, spec) {
    K.world(ctx); S = K.group(ctx);
    S.tw = K.place(S, K.tower({ x: 0, z: 0, h: 7 }));
    word = spec.words.find((w) => /\d/.test(w.w)) || spec.words.slice().sort((a, b) => b.b.length - a.b.length)[0];
  },
  update(ctx, t, spec) {
    if (!K.show(S, t, spec)) return;
    K.frame(ctx, t, { focus: [0, 3.5, 0] });
    K.build(S.tw, t, spec.t0, Math.max(0.12, (spec.dur - 0.6) / S.tw.length));
    if (word) K.note(ctx, 'w', word.w.replace(/[.,!?;:]$/, ''), { alpha: K.win(t, word.s, spec.t1 + 0.3) });
  },
  camera(ctx, t, spec) { return K.shot(t, [0, 2 + 3 * spec.k(t), 0], { dist: 38, az: -20 + 30 * spec.k(t), el: 10 }); },
};
