/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Agora monte um arco, pedra por pedra": the arch stones arrive one per beat of the line, from both feet up, the yellow keystone last.
import * as K from './kit/bloques.js';
import { archStones, ARCH_ORDER, R } from './ponte.js';
let S, tp;
export default {
  init(ctx, spec) {
    K.world(ctx); S = K.group(ctx);
    S.a = K.place(S, archStones()); S.pino = K.pino(ctx, { group: S, shirt: K.C.green });
    tp = spec.cue('arco', 0.0);
    const gap = Math.max(0.12, (spec.t1 - tp - 0.5) / 9); S.gap = gap;
    ARCH_ORDER.forEach((n, i) => ctx.sfx(tp + i * gap, i === 8 ? 'ding' : 'click', i === 8 ? 0.6 : 0.35));
  },
  update(ctx, t, spec) {
    if (!K.show(S, t, spec)) return;
    K.frame(ctx, t, { focus: [0, 2, 0] });
    const order = []; ARCH_ORDER.forEach((n, i) => { order[n] = i; });
    K.build(S.a, t, tp, S.gap, { order });
    const done = K.st(t) >= K.st(tp + 8 * S.gap) + 0.25;
    S.pino.set({ pos: [5.6, 0, 2.6], yaw: -0.6, look: [0, 3, 0], t, hop: done ? Math.min(1, (K.st(t) - K.st(tp + 8 * S.gap) - 0.25) * 2.5) : 0 });
  },
  camera(ctx, t, spec) { return K.keys([[spec.t0, { target: [0, 3.2, 0], dist: 28, az: 26, el: 12 }], [spec.t1, { target: [0, 3.4, 0], dist: 32, az: 40, el: 16 }]], t); },
};
