/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 1: a little house builds itself brick by brick on the table while PINO watches. Skeleton only.
import * as K from './kit/bloques.js';
let S;
export default {
  init(ctx, spec) {
    K.world(ctx); S = K.group(ctx);
    S.h = K.place(S, K.house({ x: 0, z: 0 })); S.tr = K.place(S, K.tree({ x: 4.5, z: -1.5 }));
    S.pino = K.pino(ctx, { group: S });
    S.h.forEach((_, i) => ctx.sfx(0.2 + i * 0.22, 'click', 0.35));
  },
  update(ctx, t, spec) {
    if (!K.show(S, t, spec)) return;
    K.frame(ctx, t, { focus: [0, 1.8, 0] });
    K.build(S.h, t, spec.t0 + 0.2, 0.22); K.build(S.tr, t, spec.t0 + 0.4 + S.h.length * 0.22, 0.2);
    S.pino.set({ pos: [-3.6, 0, 1.6], yaw: 0.6, look: [0, 2, 0], t, hop: (K.st(t) % 1.5) < 0.25 ? K.st(t) % 1.5 / 0.25 : 0 });
  },
  camera(ctx, t, spec) { return K.shot(t, [0, 3, 0], { dist: 35 - 3 * spec.k(t), az: 20 + 20 * spec.k(t), el: 14 }); },
};
