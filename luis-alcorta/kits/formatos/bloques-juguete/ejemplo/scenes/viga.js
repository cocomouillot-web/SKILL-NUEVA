/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Comece com uma viga reta": two piers of cubes grow and a long white plank lands across them, one piece per frame burst.
import * as K from './kit/bloques.js';
import { piers } from './ponte.js';
let S, tv;
export default {
  init(ctx, spec) {
    K.world(ctx); S = K.group(ctx);
    S.p = K.place(S, piers()); S.v = K.place(S, [{ shape: 'plank', color: K.C.white, pos: [0, 3, 0], size: [10.4, 0.45, 1.6] }]);
    tv = spec.cue('viga', 0.1); S.p.forEach((_, i) => ctx.sfx(spec.t0 + 0.05 + i * 0.1, 'click', 0.3)); ctx.sfx(tv, 'thud', 0.5);
  },
  update(ctx, t, spec) {
    if (!K.show(S, t, spec)) return;
    K.frame(ctx, t, { focus: [0, 2, 0] });
    K.build(S.p, t, spec.t0, 0.1, { order: [0, 3, 1, 4, 2, 5] }); K.build(S.v, t, tv - 0.1, 0);
    K.flag(ctx, 'v', [-2.5, 3.6, 0], 'viga', { alpha: K.win(t, tv + 0.2, spec.t1 + 0.1, 0.1, 0.05) });
  },
  camera(ctx, t, spec) { return K.keys([[spec.t0, { target: [0, 3.4, 0], dist: 37, az: -24, el: 10 }], [spec.t1, { target: [0, 3.6, 0], dist: 34, az: -8, el: 12 }]], t); },
};
