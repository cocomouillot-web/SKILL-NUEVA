/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Ela fica pesada, e chove": the cloud darkens and sags on "pesada", then rain pours on "chove" over the green island.
import * as L from './kit/lowpoly.js';
let S, tp, tc;
const N = 140;
export default {
  init(ctx, spec) {
    L.world(ctx); S = L.group(ctx);
    S.isle = L.isle({ r: 8, seed: 21 }); S.add(S.isle, L.softShadow(8, -12));
    [[-3, 2, 'round'], [3, -2, 'cone'], [1, 3, 'blossom'], [-4, -3, 'cone']].forEach(([x, z, kd], i) => { const tr = L.tree({ kind: kd, h: 2.6, seed: i + 3 }); tr.position.set(x, 0, z); S.add(tr); });
    const h = L.house({ roof: '#8fb7f2' }); h.position.set(4, 0, 2); S.add(h);
    S.cloud = L.cloud({ s: 2.6, seed: 7 }); S.add(S.cloud);
    S.rain = L.particles(ctx, N, { kind: 'drop', color: L.C.waterD, size: 0.28 });
    tp = spec.cue('pesada', 0.1); tc = spec.cue('chove', 0.1);
    ctx.sfx(tp, 'thud', 0.5); ctx.sfx(tc, 'shimmer', 0.6);
  },
  update(ctx, t, spec) {
    if (!L.show(S, t, spec)) { S.rain.hideFrom(0); return; }
    const U = ctx.U, heavy = U.smooth(U.inv(tp - 0.1, tp + 0.5, t));
    L.frame(ctx, t, { pal: 'sky', focus: [0, 3, 0], exposure: 1 - 0.12 * heavy });
    L.pop(S.isle, L.k(t, spec.t0 - 0.3, 0.6));
    S.cloud.position.set(0, 10 - 1.5 * heavy + Math.sin(t * 1.5) * 0.2, 0); L.pop(S.cloud, 1, 1 + 0.15 * heavy);
    L.tint(S.cloud, '#7d84a8', 0.8 * heavy);
    const on = U.clamp((t - tc) * 3);
    for (let i = 0; i < N; i++) { const ph = (t * 1.6 + i * 0.137) % 1, a = i * 2.39, r = Math.sqrt((i * 0.618) % 1) * 5; if (on <= 0) { S.rain.set(i, 0, -999, 0, 0); continue; } S.rain.set(i, Math.cos(a) * r, 8.5 - ph * 9, Math.sin(a) * r, on, 0); }
    L.chip(ctx, 'p', 'pesada', { color: '#6f78a8', alpha: L.win(t, tp, tc, 0.2, 0.15) });
  },
  camera(ctx, t, spec) { const k = ctx.U.easeOut(ctx.U.inv(spec.t0, spec.t1, t)); return L.orbit([0, 5 - k, 0], { dist: 46 - 4 * k, az: -40 + t * 14, el: 10 + 10 * k }); },
};
