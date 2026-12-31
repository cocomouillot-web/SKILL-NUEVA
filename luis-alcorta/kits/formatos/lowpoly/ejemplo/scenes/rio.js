/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Payoff: "E o rio leva tudo de volta para o mar": the whole cycle on one island: mountain, a river that winds down to the sea
// with drops flowing in it, the cloud overhead. Wide orbit, the loop closes with a label.
import * as L from './kit/lowpoly.js';
import { river } from './ciclo.js';
let S, tr, tm;
const N = 40;
export default {
  init(ctx, spec) {
    L.world(ctx); S = L.group(ctx);
    S.isle = L.isle({ r: 11, seed: 31 }); S.add(S.isle, L.softShadow(11, -13));
    S.mt = L.mountain({ h: 8, r: 4.5, seed: 8 }); S.mt.position.set(-5, 0, -5); S.add(S.mt);
    S.sea = L.sea({ r: 4.2, seg: 12 }); S.sea.position.set(6, 0.08, 5); S.add(S.sea);
    S.riv = river([[-3.5, 0.08, -2.5], [-1, 0.08, -1], [-1.5, 0.08, 2], [1.5, 0.08, 3], [4, 0.08, 4.2], [6, 0.08, 5]], { width: 1.15, color: '#3fa9e0' }); S.add(S.riv);
    [[-7, 2, 'cone'], [-5, 5, 'round'], [2, -4, 'cone'], [4, -1, 'blossom'], [-2, 7, 'cone'], [0, -7, 'round']].forEach(([x, z, kd], i) => { const t0 = L.tree({ kind: kd, h: 2.5, seed: i + 9 }); t0.position.set(x, 0, z); S.add(t0); });
    S.cloud = L.cloud({ s: 1.8, seed: 3 }); S.add(S.cloud);
    S.flow = L.particles(ctx, N, { kind: 'ico', color: '#ffffff', size: 0.45 });
    tr = spec.cue('rio', 0.1); tm = spec.cue('mar', 0.1);
    ctx.sfx(tr, 'swoosh', 0.5); ctx.sfx(tm, 'ding', 0.6);
  },
  update(ctx, t, spec) {
    if (!L.show(S, t, spec)) { S.flow.hideFrom(0); return; }
    const U = ctx.U;
    L.frame(ctx, t, { pal: 'mint', focus: [0, 1, 0], shadowR: 36 });
    S.sea.userData.wave(t, 0.2);
    L.pop(S.isle, L.k(t, spec.t0 - 0.3, 0.6));
    const rk = U.easeOut(U.inv(tr - 0.2, tr + 0.8, t)); S.riv.visible = rk > 0; S.riv.scale.set(1, 1, 1); S.riv.material.opacity = 1;
    S.riv.geometry.setDrawRange(0, Math.floor(rk * 40) * 6);
    const c = S.riv.userData.curve;
    for (let i = 0; i < N; i++) { const s = ((t * 0.25 + i / N) % 1); if (s > rk) { S.flow.set(i, 0, -999, 0, 0); continue; } const p = c.getPointAt(s); S.flow.set(i, p.x, p.y + 0.25, p.z, 0.8, i); }
    S.cloud.position.set(-5 + Math.sin(t * 0.6) * 1.5, 11, -5);
    L.label(ctx, 'm', [6, 1, 5], 'de volta ao mar', { alpha: L.win(t, tm, spec.t1 + 1, 0.25, 0.1) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1 + 0.4);
    return L.sweep([[spec.t0, L.orbit([-1, 0.5, 0], { dist: 50, az: 120, el: 55 })], [tr + 0.5, L.orbit([0, 0.5, 1], { dist: 56, az: 140, el: 42 })], [tm, L.orbit([-1.5, 0.5, 0], { dist: 70, az: 165, el: 34 })], [spec.t1 + 0.4, L.orbit([-1.5, 0.5, 0], { dist: 76, az: 178, el: 38 })]], tc);
  },
};
