/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 2: a pencil lies on a step as a size reference; a yellow dimension line draws itself across it and the
// measurement card pops on the strongest word. Skeleton only.
import * as M from './kit/macro.js';
let E, pen, key;
export default {
  init(ctx, spec) {
    M.world(ctx); E = M.escalator(ctx); pen = M.pencil(ctx);
    key = spec.words.find((w) => /\d/.test(w.b)) || spec.words.find((w) => w.s > spec.t0 + 0.4 && w.b.length > 5) || spec.words[0];
    if (key) ctx.sfx(key.s, 'click', 0.7);
  },
  update(ctx, t, spec) {
    if (!M.own(t, spec)) return;
    const U = ctx.U, tk = key ? key.s : spec.t0 + 0.6;
    M.frame(ctx, t, { bg: 'steel', exposure: 0.88 });
    E.update(t, { v: 0, glow: 0.6 });
    const c = E.ride(4, 0, 0.5, 8);
    pen.set(c);
    const V3 = ctx.THREE.Vector3, top = c.y + 0.95, a = new V3(c.x + 2, top, c.z);
    M.dim(ctx, 'd', new V3(c.x + 2, top, c.z - 0.35), new V3(c.x + 2, top, c.z + 0.35), { k: U.inv(tk - 0.3, tk + 0.2, t), w: 0.05, tick: 0.3 });
    M.chip(ctx, 'mm', a, '7', 'mm', { k: U.inv(tk, tk + 0.35, t), dy: -170 });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0 - 0.4, spec.t1 + 0.4), k = U.easeInOut(U.inv(spec.t0, spec.t1, tc)), c = E.ride(4, 0, 0.5, 9);
    return M.drift(M.orbit(c, 40 - 8 * k, 330 + 14 * k, 40, 32), tc, 0.12);
  },
};
