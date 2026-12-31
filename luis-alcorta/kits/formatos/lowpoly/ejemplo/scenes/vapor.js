/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O sol aquece o oceano, e a água sobe como vapor": the faceted sun pops above the sea on "sol", the sea warms on "aquece" and
// hundreds of little drops rise in spirals on "vapor".
import * as L from './kit/lowpoly.js';
import { seaIsle } from './ciclo.js';
let S, ts, ta, tv;
const N = 110;
export default {
  init(ctx, spec) {
    L.world(ctx); S = L.group(ctx);
    S.isle = seaIsle(9); S.add(S.isle, L.softShadow(9, -12));
    S.sun = L.sun({ r: 2 }); S.add(S.sun);
    S.vap = L.particles(ctx, N, { kind: 'drop', color: '#bfe9ff', size: 0.75, glow: 0.25 });
    S.boat = L.boat({}); S.add(S.boat);
    ts = spec.cue('sol', 0.2); ta = spec.cue('aquece', 0.2); tv = spec.cue('vapor', 0.1);
    ctx.sfx(ts, 'ding', 0.5); ctx.sfx(tv - 0.3, 'riser', 0.5);
  },
  update(ctx, t, spec) {
    if (!L.show(S, t, spec)) { S.vap.hideFrom(0); return; }
    const U = ctx.U;
    L.frame(ctx, t, { pal: 'peach', focus: [0, 3, 0] });
    L.pop(S.isle, L.k(t, spec.t0 - 0.3, 0.6));
    S.isle.userData.sea.userData.wave(t, 0.3);
    L.tint(S.isle.userData.sea, '#ffc59a', 0.35 * U.smooth(U.inv(ta - 0.2, ta + 0.5, t)));
    L.pop(S.sun, L.k(t, ts - 0.15, 0.7), 1 + 0.06 * Math.sin(t * 5)); S.sun.position.set(-4, 11, -3);
    S.boat.position.set(Math.cos(t * 0.4) * 4.5, 0.25 + Math.sin(t * 2) * 0.12, Math.sin(t * 0.4) * 4.5); S.boat.rotation.y = -t * 0.4;
    const r0 = U.inv(ta - 0.1, tv + 0.4, t);
    for (let i = 0; i < N; i++) { const ph = ((t - ta) * 0.35 + i / N) % 1, on = r0 * 1.2 - i / N; if (on <= 0 || t < ta - 0.1) { S.vap.set(i, 0, -999, 0, 0); continue; }
      const a = i * 2.4 + ph * 3, rr = 1 + (i % 7) * 0.9; S.vap.set(i, Math.cos(a) * rr, 0.5 + ph * 12, Math.sin(a) * rr, (1 - ph) * U.clamp(on * 3), a * 2); }
    L.label(ctx, 'v', [5, 7, 2], 'vapor', { alpha: L.win(t, tv + 0.1, spec.t1 + 0.1, 0.25, 0.1) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1);
    return L.sweep([[spec.t0, L.orbit([0, 2, 0], { dist: 60, az: -40, el: 26 })], [ts + 0.3, L.orbit([-2, 6, 0], { dist: 46, az: -20, el: 14 })], [ta + 0.4, L.orbit([0, 1, 0], { dist: 36, az: -2, el: 30 })], [tv + 0.3, L.orbit([0, 7, 0], { dist: 48, az: 22, el: 6 })], [spec.t1, L.orbit([0, 8, 0], { dist: 52, az: 34, el: 2 })]], tc);
  },
};
