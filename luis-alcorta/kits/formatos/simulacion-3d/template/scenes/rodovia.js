/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 1: a sunset highway in a jam, a brake wave rolling back through the queue, the camera flying down into a
// chase behind one marked car. Each strong word of the line flashes a chip. Skeleton only: invent this reel's own system.
import * as S from './kit/sim.js';
let L, hero, keys = [];
export default {
  init(ctx, spec) {
    S.world(ctx);
    L = [...S.jam('R'), ...S.free('L')];
    hero = { from: { lane: L[1], j: 6 }, color: S.C.route, marker: 1 };
    keys = spec.words.filter((w) => w.b.length > 4).sort((a, b) => b.b.length - a.b.length).slice(0, 3).sort((a, b) => a.s - b.s);
    ctx.sfx(0.02, 'riser', 0.5); keys.forEach((k) => ctx.sfx(k.s, 'pop', 0.5));
  },
  update(ctx, t, spec) {
    if (!S.own(t, spec)) return;
    S.frame(ctx, t, { sky: 'sunset', sun: [-12, 5] });
    S.traffic(ctx, t, { lanes: L, hero });
    const k = keys.filter((q) => q.s <= t).pop();
    if (k) S.chip(ctx, 'k', k.w.replace(/[.,!?;:]/g, ''), { color: S.C.warn, scale: 1 + 0.1 * ctx.U.pulse(t, k.s, 7) });
  },
  camera(ctx, t, spec) {
    const p = S.heroPose(ctx, t, hero), U = ctx.U, k = U.easeInOut(U.clamp((t - spec.t0) / 2.2));
    const high = { pos: [p.x + 6, 50, p.z + 80], target: [p.x, 0, p.z - 140], fov: 40 }, chase = S.chase(p, { back: 21, up: 6.5, side: 2.5, ahead: 60, fov: 40 });
    const m = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
    return S.drift({ pos: m(high.pos, chase.pos), target: m(high.target, chase.target), fov: 40, far: 4000, near: 0.8 }, t, 0.3);
  },
};
