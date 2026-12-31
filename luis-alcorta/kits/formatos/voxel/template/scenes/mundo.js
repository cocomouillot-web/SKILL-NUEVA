/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 1: a floating island assembles from falling cubes, a house and trees pop up on the strong words of the line
// and BLOCO waves at the camera. Skeleton only: invent this reel's own world.
import * as V from './kit/voxel.js';
const isle = V.island({ w: 16, d: 14, seed: 4 });
const house = V.house({ w: 5, d: 5, h: 3 }), t1 = V.tree({ kind: 'round', seed: 2 }), t2 = V.tree({ kind: 'pine', h: 6, seed: 5 }), t3 = V.tree({ kind: 'blossom', seed: 8 });
let keys = [];
export default {
  init(ctx, spec) {
    V.world(ctx);
    keys = spec.words.filter((w) => w.b.length > 3).sort((a, b) => b.b.length - a.b.length).slice(0, 3).sort((a, b) => a.s - b.s);
    ctx.sfx(0.02, 'riser', 0.4); keys.forEach((k) => ctx.sfx(k.s, 'pop', 0.5));
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    V.frame(ctx, t, { sky: 'day', focus: [0, 0, 0] });
    V.draw(isle, { pos: [0, 0, 0], build: V.buildK(t, spec.t0, 1.0) });
    const at = (i, f) => (keys[i] ? keys[i].s : spec.t0 + f * spec.dur);
    V.draw(house, { pos: [-2, V.top(isle, -2, -1), -1], build: V.buildK(t, at(0, 0.25), 0.7) });
    V.draw(t1, { pos: [4, V.top(isle, 4, 2), 2], build: V.buildK(t, at(1, 0.45), 0.6) });
    V.draw(t2, { pos: [-6, V.top(isle, -6, 3), 3], build: V.buildK(t, at(1, 0.5), 0.6) });
    V.draw(t3, { pos: [5, V.top(isle, 5, -4), -4], build: V.buildK(t, at(2, 0.7), 0.6) });
    V.bloco(ctx, t, { pos: [2, V.top(isle, 2, 4), 4], yaw: 0.5, wave: V.win(t, spec.t0 + 0.6, spec.t1, 0.3, 0.3) });
    const k = keys.filter((q) => q.s <= t).pop();
    if (k) V.chip(ctx, 'k', k.w.replace(/[.,!?;:]/g, ''), { color: V.C.gold, y: 1280, scale: 1 + 0.12 * ctx.U.pulse(t, k.s, 7) });
  },
  camera(ctx, t, spec) {
    const k = spec.k(t);
    return V.drift(V.iso([0, 1.5, 0], { dist: 62 - 10 * ctx.U.easeOut(k), az: 30 + 22 * k, el: 30 }), t, 0.4);
  },
};
