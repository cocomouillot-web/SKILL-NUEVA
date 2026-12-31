/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Coloque peso no meio, e ela dobra": the black weight drops onto the middle of the plank; on "dobra" the plank snaps into two
// halves that sag into a V and crumbs fly.
import * as K from './kit/bloques.js';
import { piers, weight } from './ponte.js';
let S, tw, td;
export default {
  init(ctx, spec) {
    K.world(ctx); S = K.group(ctx);
    S.p = K.place(S, piers());
    S.L = K.place(S, [{ shape: 'plank', color: K.C.white, pos: [0, 3, 0], size: [5.1, 0.45, 1.6] }])[0];
    S.R = K.place(S, [{ shape: 'plank', color: K.C.white, pos: [0, 3, 0], size: [5.1, 0.45, 1.6] }])[0];
    S.w = K.place(S, weight())[0];
    S.bits = K.place(S, [0, 1, 2, 3, 4, 5].map((i) => ({ shape: 'cube', color: K.C.white, pos: [0, 0, 0], scale: 0.25 })));
    tw = spec.cue('peso', 0.1); td = spec.cue('dobra', 0.05); ctx.sfx(tw + 0.2, 'impact', 0.5); ctx.sfx(td, 'stamp', 0.6);
  },
  update(ctx, t, spec) {
    if (!K.show(S, t, spec)) return;
    K.frame(ctx, t, { focus: [0, 2.5, 0] });
    K.build(S.p, t, -1, 0);
    const ts = K.st(t), sag = Math.min(1, Math.max(0, Math.floor((ts - K.st(td)) * K.FPS) / 3)) * 0.42;
    for (const [h, s] of [[S.L, -1], [S.R, 1]]) { h.mesh.visible = true; h.mesh.scale.setScalar(1); h.mesh.rotation.set(0, 0, s * -sag); const j = K.jit(s * 3, t, 0.03); h.mesh.position.set(s * 4.6 - s * Math.cos(sag) * 2.55 + j[0], 3 - Math.sin(sag) * 2.55 * 0 - (s > 0 ? 0 : 0), 0); h.mesh.position.y = 3 - Math.sin(sag) * 2.55 + 0 + Math.sin(sag) * 0; h.mesh.position.x = s * (4.6 - Math.cos(sag) * 2.55); h.mesh.position.y = 3 - Math.sin(sag) * 2.55; }
    // weight: falls in 4 frames, then rides the V down
    const f = Math.floor((ts - K.st(tw)) * K.FPS); S.w.mesh.visible = f >= 0; S.w.mesh.scale.setScalar(1);
    S.w.mesh.position.set(0, (f < 0 ? 9 : f === 0 ? 7 : f === 1 ? 4.6 : 3.45) - Math.sin(sag) * 5.1 + 0.02, 0); S.w.mesh.rotation.set(0, 0.2, 0);
    const bk = (ts - K.st(td)); S.bits.forEach((h, i) => { h.mesh.visible = bk > 0 && bk < 0.6; const a = i * 1.05; h.mesh.position.set(Math.cos(a) * bk * 6, 3.2 + bk * 5 - bk * bk * 14, 0.9 + Math.sin(a) * 0.4); h.mesh.scale.setScalar(0.25); });
    K.flag(ctx, 'p', [0.4, 5.6, 0], 'peso', { alpha: K.win(t, tw + 0.3, spec.t1 + 0.1, 0.1, 0.05), color: '#ffd9d0' });
  },
  camera(ctx, t, spec) { return K.keys([[spec.t0, { target: [0, 3.6, 0], dist: 31, az: 10, el: 9 }], [td, { target: [0, 3.4, 0], dist: 28, az: 4, el: 8 }], [spec.t1, { target: [0, 3.2, 0], dist: 26, az: -6, el: 10 }]], t); },
};
