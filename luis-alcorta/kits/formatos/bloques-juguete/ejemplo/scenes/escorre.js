/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O peso não empurra para baixo: ele escorre pelas laterais até o chão": the weight sits on the keystone; a red "down" arrow
// fades and lines of glowing yellow cubes march from the top down both halves of the arch into the table.
import * as K from './kit/bloques.js';
import { bridge, weight, along, R } from './ponte.js';
let S, tw, te, tc;
export default {
  init(ctx, spec) {
    K.world(ctx); S = K.group(ctx);
    S.b = K.place(S, bridge()); S.w = K.place(S, weight());
    tw = spec.cue('peso', 0.1); te = spec.cue('escorre', 0.1); tc = spec.cue('chão', 0.2);
    ctx.sfx(tw + 0.15, 'thud', 0.5); ctx.sfx(te, 'swoosh', 0.5); ctx.sfx(tc, 'tick', 0.5);
  },
  update(ctx, t, spec) {
    if (!K.show(S, t, spec)) return;
    K.frame(ctx, t, { focus: [0, 2.6, 0] });
    K.build(S.b, t, -1, 0);
    S.w.forEach((h) => { h.p.pos = [0, R + 1.05, 0]; }); K.build(S.w, t, tw, 0);
    if (t > te - 0.1) {
      K.arrow('l', null, null, t, { n: 7, curve: (k) => along(0.5 - k * 0.5), speed: 1.2 });
      K.arrow('r', null, null, t, { n: 7, curve: (k) => along(0.5 + k * 0.5), speed: 1.2 });
    }
    K.flag(ctx, 'c', [-R - 0.3, 0.2, 1], 'chão', { alpha: K.win(t, tc, spec.t1 + 0.1, 0.1, 0.05), color: '#fff2a8' });
    K.flag(ctx, 'c2', [R + 0.3, 0.2, 1], 'chão', { alpha: K.win(t, tc + 0.1, spec.t1 + 0.1, 0.1, 0.05), color: '#fff2a8' });
  },
  camera(ctx, t, spec) { return K.keys([[spec.t0, { target: [0, 3.8, 0], dist: 26, az: 0, el: 10 }], [te, { target: [0, 3.4, 0], dist: 30, az: -6, el: 8 }], [spec.t1, { target: [0, 3.2, 0], dist: 32, az: -14, el: 10 }]], t); },
};
