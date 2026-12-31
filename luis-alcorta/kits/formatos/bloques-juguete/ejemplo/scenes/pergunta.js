/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Hook: the finished arch bridge on the table, a toy car rolls over it in stop-motion, PINO looks at it; a paper flag asks "peso?".
import * as K from './kit/bloques.js';
import { bridge, R } from './ponte.js';
let S, tp;
export default {
  init(ctx, spec) {
    K.world(ctx); S = K.group(ctx);
    S.b = K.place(S, bridge()); S.car = K.place(S, K.car({ x: 0, y: R + 1.05, z: 0, color: K.C.yellow }));
    S.pino = K.pino(ctx, { group: S, shirt: K.C.red });
    S.tr = K.place(S, K.tree({ x: -6.5, z: -2.5 }));
    tp = spec.cue('peso', 0.2); ctx.sfx(0.05, 'pop', 0.4); ctx.sfx(tp, 'ding', 0.5);
  },
  update(ctx, t, spec) {
    if (!K.show(S, t, spec)) return;
    K.frame(ctx, t, { focus: [0, 2.5, 0] });
    K.build(S.b, t, -1, 0); K.build(S.tr, t, -1, 0);
    const ts = K.st(t), x = -4.2 + (ts - spec.t0) * 2.6;
    K.build(S.car, t, -1, 0); S.car.forEach((h) => { h.mesh.position.x += x; });
    S.pino.set({ pos: [5.8, 0, 2.2], yaw: -0.7, look: [x, 4, 0], t });
    K.flag(ctx, 'q', [0.6, R + 2.4, 0], 'peso?', { alpha: K.win(t, tp, spec.t1 + 0.1, 0.1, 0.05), color: '#fff2a8' });
  },
  camera(ctx, t, spec) { return K.keys([[spec.t0, { target: [0, 4.2, 0], dist: 34, az: 38, el: 8 }], [spec.t1, { target: [0, 4.6, 0], dist: 37, az: 18, el: 14 }]], t); },
};
