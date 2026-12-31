/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Hook: a breakfast table on a floating island, the roll builds itself on the plate and a trail of gold cubes runs off the
// edge ("viaja muito"). BLOCO points at it.
import * as V from './kit/voxel.js';
import { bread, table } from './pao.js';
const isle = V.island({ w: 16, d: 14, seed: 3, flat: true }), tb = table(), roll = bread({ len: 8 }), tree = V.tree({ kind: 'blossom', seed: 4 }), tree2 = V.tree({ kind: 'round', seed: 6 });
const cube = V.model([[0, 0, 0, V.C.gold, 1]]);
let tp, tv, tm;
export default {
  init(ctx, spec) {
    V.world(ctx);
    tp = spec.cue('pãozinho', 0.15); tv = spec.cue('viaja', 0.4); tm = spec.cue('mesa', 0.8);
    ctx.sfx(0.02, 'riser', 0.4); ctx.sfx(tp, 'pop', 0.6); ctx.sfx(tv, 'swoosh', 0.4); ctx.sfx(tm, 'ding', 0.4);
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    const U = ctx.U;
    V.frame(ctx, t, { sky: 'day', focus: [0, 2, 0] });
    V.draw(isle, { build: V.buildK(t, -0.3, 0.7) });
    V.draw(tb, { pos: [0, 1, 0], build: V.buildK(t, 0.1, 0.5) });
    V.draw(roll, { pos: [0, 5, 0], yaw: 0.3, scale: 0.5, build: V.buildK(t, tp - 0.15, 0.55), drop: 9 });
    V.draw(tree, { pos: [-5, 1, -4], build: V.buildK(t, 0.25, 0.5) });
    V.draw(tree2, { pos: [5, 1, -5], build: V.buildK(t, 0.35, 0.5) });
    // the trail: gold cubes hop one by one from the plate to the island's edge and beyond
    const n = 14, k = U.inv(tv - 0.1, tv + 1.2, t);
    for (let i = 0; i < n; i++) { const a = U.clamp(k * n - i); if (a <= 0) continue; const x = 4 + i * 1.6, z = 2 + i * 0.9; V.draw(cube, { pos: [x, (i < 3 ? 1 : 1 - (i - 3) * 0.55) + Math.sin(Math.PI * U.clamp(a * 1.4)) * 1.2, z], scale: 0.7, lit: 1 }); }
    V.bloco(ctx, t, { pos: [-4, 1, 4], yaw: 0.7, look: [0, 6, 0], wave: V.win(t, tp + 0.2, spec.t1, 0.25, 0.2), jump: U.inv(0.2, 0.75, t) });
    V.tag(ctx, 'mesa', [0, 9.5, 0], 'sua mesa', { color: V.C.gold, alpha: V.win(t, tm - 0.1, spec.t1 + 0.1, 0.2, 0.1), dy: -10 });
    ctx.exposure = 1 + 0.5 * U.pulse(t, 0, 12);
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0 - 0.2, spec.t1 + 0.2);
    const a = V.iso([1, 3.5, 1], { dist: 74, az: 72, el: 34 }), b = V.iso([0, 5.5, 0], { dist: 40, az: 52, el: 30 }), c = V.iso([5, 2.5, 4], { dist: 66, az: 22, el: 24 }), d = V.iso([1, 4, 1], { dist: 58, az: 36, el: 30 });
    const p = V.hop([[0, a], [tp + 0.35, b], [tv + 0.9, c], [tm + 0.2, d]], tc);
    return { ...V.drift(p, t, 0.3), roll: -7 * (1 - U.easeOut(U.inv(0, 0.75, t))) * Math.PI / 180 };
  },
};
