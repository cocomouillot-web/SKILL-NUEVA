/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "A montanha empurra a nuvem para o alto": a snowy faceted mountain on its island; the cloud slides in, hits the slope on
// "empurra" and climbs over the peak on "alto".
import * as L from './kit/lowpoly.js';
let S, tm, te, ta;
export default {
  init(ctx, spec) {
    L.world(ctx); S = L.group(ctx);
    S.isle = L.isle({ r: 9, seed: 12 }); S.add(S.isle, L.softShadow(9, -12));
    S.mt = L.mountain({ h: 9, r: 5, seed: 3 }); S.mt.position.set(1, 0, -1); S.add(S.mt);
    S.mt2 = L.mountain({ h: 5, r: 3, seed: 5 }); S.mt2.position.set(-4, 0, -3); S.add(S.mt2);
    [[5, 3, 'cone'], [-5, 3, 'cone'], [-2, 5, 'round'], [6, -2, 'cone'], [3, 6, 'blossom']].forEach(([x, z, kd], i) => { const tr = L.tree({ kind: kd, h: 2.4, seed: i }); tr.position.set(x, 0, z); S.add(tr); });
    S.cloud = L.cloud({ s: 1.8, seed: 4 }); S.add(S.cloud);
    tm = spec.cue('montanha', 0.1); te = spec.cue('empurra', 0.2); ta = spec.cue('alto', 0.1);
    ctx.sfx(tm, 'thud', 0.5); ctx.sfx(te, 'swoosh', 0.5);
  },
  update(ctx, t, spec) {
    if (!L.show(S, t, spec)) return;
    const U = ctx.U;
    L.frame(ctx, t, { pal: 'mint', focus: [0, 3, 0] });
    L.pop(S.isle, L.k(t, spec.t0 - 0.3, 0.6));
    L.grow(S.mt, L.k(t, tm - 0.1, 0.6)); L.grow(S.mt2, L.k(t, tm + 0.1, 0.5));
    const k1 = U.easeInOut(U.inv(spec.t0, te, t)), k2 = U.easeInOut(U.inv(te, ta + 0.6, t));
    S.cloud.position.set(U.lerp(12, 5.5, k1) - 5 * k2, U.lerp(4, 5, k1) + 7 * k2, U.lerp(4, 2, k1) - 2 * k2);
    L.pop(S.cloud, L.k(t, spec.t0, 0.5));
    L.label(ctx, 'a', [S.cloud.position.x + 3, S.cloud.position.y - 2, S.cloud.position.z], 'para o alto', { alpha: L.win(t, ta, spec.t1 + 0.1, 0.2, 0.1) });
  },
  camera(ctx, t, spec) { const k = ctx.U.easeInOut(ctx.U.inv(spec.t0, spec.t1, t)); return L.orbit([1, 4 + 3 * k, 0], { dist: 52, az: 70 + t * 10, el: 14 + 6 * k }); },
};
