/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Lá em cima, ela esfria e vira nuvem": high in a cool lilac sky, the rising drops gather and a faceted cloud grows from them.
import * as L from './kit/lowpoly.js';
let S, te, tn;
const N = 70;
export default {
  init(ctx, spec) {
    L.world(ctx); S = L.group(ctx);
    S.cloud = L.cloud({ s: 2.6, seed: 4 }); S.add(S.cloud);
    S.c2 = L.cloud({ s: 1.6, seed: 9 }); S.add(S.c2);
    S.c3 = L.cloud({ s: 1.2, seed: 2 }); S.add(S.c3);
    S.d = L.particles(ctx, N, { kind: 'drop', color: '#d6f0ff', size: 0.8, glow: 0.2 });
    S.birds = [0, 1, 2].map(() => { const b = L.bird({}); S.add(b); return b; });
    te = spec.cue('esfria', 0.2); tn = spec.cue('nuvem', 0.1);
    ctx.sfx(te, 'shimmer', 0.4); ctx.sfx(tn, 'pop', 0.6);
  },
  update(ctx, t, spec) {
    if (!L.show(S, t, spec)) { S.d.hideFrom(0); return; }
    const U = ctx.U;
    L.frame(ctx, t, { pal: 'lilac', focus: [0, 0, 0] });
    const g = U.smooth(U.inv(spec.t0 + 0.2, tn + 0.1, t));
    for (let i = 0; i < N; i++) { const a = i * 2.4, r = (3 + (i % 5) * 1.3) * (1 - g * 0.85), y = (-7 + (i % 9) * 1.1) * (1 - g); S.d.set(i, Math.cos(a + t * 0.8) * r, y, Math.sin(a + t * 0.8) * r, 1 - g * 0.7, a + t); }
    L.pop(S.cloud, L.k(t, te, 0.9), 0.45 + 0.55 * U.smooth(U.inv(tn - 0.2, tn + 0.4, t))); S.cloud.position.set(0, Math.sin(t) * 0.3, 0); S.cloud.rotation.y = t * 0.15;
    L.pop(S.c2, L.k(t, tn + 0.3, 0.6)); S.c2.position.set(-7, -3, -4);
    L.pop(S.c3, L.k(t, tn + 0.45, 0.6)); S.c3.position.set(6.5, 3, -3);
    S.birds.forEach((b, i) => { b.position.set(-12 + ((t * 3 + i * 4) % 24), 5 + i * 0.8, 4 - i * 2); b.rotation.y = Math.PI / 2; b.userData.flap(t + i); });
    L.chip(ctx, 'frio', 'esfria', { color: '#7c9cf0', alpha: L.win(t, te, tn + 0.1, 0.2, 0.2) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1);
    return L.sweep([[spec.t0, L.orbit([0, -4, 0], { dist: 50, az: 0, el: -14 })], [te + 0.2, L.orbit([0, -1, 0], { dist: 34, az: 40, el: 0 })], [tn + 0.3, L.orbit([0, 0, 0], { dist: 40, az: 90, el: 12 })], [spec.t1, L.orbit([0, 0.5, 0], { dist: 44, az: 110, el: 16 })]], tc);
  },
};
