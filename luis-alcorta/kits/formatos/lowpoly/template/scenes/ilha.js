/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 1: a floating pastel island; trees, a house and a cloud pop in on the strong words of the line while the camera
// orbits. Skeleton only: invent this reel's own vignette.
import * as L from './kit/lowpoly.js';
let S, keys = [];
export default {
  init(ctx, spec) {
    L.world(ctx); S = L.group(ctx);
    S.isle = L.isle({ r: 8, seed: 2 }); S.add(S.isle, L.softShadow(8, -12));
    S.items = [L.house({}), L.tree({ kind: 'cone', h: 3.4, seed: 1 }), L.tree({ kind: 'blossom', h: 3, seed: 2 }), L.tree({ kind: 'round', h: 2.6, seed: 3 }), L.rock({ s: 1.2 })];
    [[0, 0, 0], [-4, 0, -2], [3.5, 0, -3], [4, 0, 2.5], [-3, 0, 3]].forEach((p, i) => { S.items[i].position.set(...p); S.add(S.items[i]); });
    S.cloud = L.cloud({ s: 1.4 }); S.add(S.cloud);
    keys = spec.words.filter((w) => w.b.length > 3).sort((a, b) => b.b.length - a.b.length).slice(0, 3).sort((a, b) => a.s - b.s);
    ctx.sfx(0.02, 'shimmer', 0.4); keys.forEach((k) => ctx.sfx(k.s, 'pop', 0.4));
  },
  update(ctx, t, spec) {
    if (!L.show(S, t, spec)) return;
    L.frame(ctx, t, { pal: 'peach', focus: [0, 1, 0] });
    const at = (i, f) => (keys[i] ? keys[i].s : spec.t0 + f * spec.dur);
    L.pop(S.isle, L.k(t, spec.t0 - 0.2, 0.7));
    S.items.forEach((o, i) => L.pop(o, L.k(t, at(Math.min(2, i >> 1), 0.2 + i * 0.12) + (i % 2) * 0.12, 0.6)));
    L.pop(S.cloud, L.k(t, at(2, 0.7), 0.6)); S.cloud.position.set(-2 + Math.sin(t * 0.5) * 1.5, 7, -1);
    const k = keys.filter((q) => q.s <= t).pop();
    if (k) L.chip(ctx, 'k', k.w.replace(/[.,!?;:]/g, ''), { scale: 1 + 0.1 * ctx.U.pulse(t, k.s, 7) });
  },
  camera(ctx, t) { return L.orbit([0, 1.5, 0], { dist: 46, az: 20 + t * 14, el: 24 }); },
};
