/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Payoff: "Por isso existem pontes de pedra com quase dois mil anos": the bridge with a tree and PINO, and a "2000" made of cubes
// builds itself behind it, cube by cube.
import * as K from './kit/bloques.js';
import { bridge } from './ponte.js';
let S, tm;
export default {
  init(ctx, spec) {
    K.world(ctx); S = K.group(ctx);
    S.b = K.place(S, bridge()); S.tr = K.place(S, [...K.tree({ x: -7, z: -1.5 }), ...K.tree({ x: 7.2, z: -2 })]);
    S.n = K.place(S, K.digits('2000', { x: 0, y: 6, z: -4, s: 0.68 }));
    S.pino = K.pino(ctx, { group: S, shirt: K.C.blue });
    tm = spec.cue('dois', 0.0); ctx.sfx(tm, 'riser', 0.4); ctx.sfx(spec.cue('anos', 0.5), 'ding', 0.6);
  },
  update(ctx, t, spec) {
    if (!K.show(S, t, spec)) return;
    K.frame(ctx, t, { focus: [0, 4, -1] });
    K.build(S.b, t, -1, 0); K.build(S.tr, t, -1, 0);
    K.build(S.n, t, tm - 0.4, Math.max(0.02, 1.0 / S.n.length));
    S.pino.set({ pos: [0, 4.1, 0.2], yaw: 0.3, t, hop: ((K.st(t) - spec.t0) % 0.75) / 0.75 });
  },
  camera(ctx, t, spec) { return K.keys([[spec.t0, { target: [0, 4.6, -1], dist: 39, az: -20, el: 10 }], [spec.t1 + 0.4, { target: [0, 5.4, -1], dist: 46, az: 8, el: 12 }]], t); },
};
