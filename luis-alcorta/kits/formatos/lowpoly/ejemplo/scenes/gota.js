/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Hook: "Toda gota de chuva já foi mar": one big faceted drop hangs over a little sea, spins, then falls and splashes on "mar".
import * as L from './kit/lowpoly.js';
import { seaIsle } from './ciclo.js';
let S, tm, tg;
export default {
  init(ctx, spec) {
    L.world(ctx); S = L.group(ctx);
    S.isle = seaIsle(8); S.add(S.isle, L.softShadow(8, -12));
    S.drop = L.gem({ s: 1.6, color: L.C.water }); S.add(S.drop);
    S.splash = L.particles(ctx, 16, { kind: 'drop', color: L.C.water, size: 0.5 });
    S.ring = L.mesh(new (ctx.THREE.RingGeometry)(1, 1.4, 12, 1).rotateX(-Math.PI / 2), '#ffffff', { facet: 0, shadow: false }); S.add(S.ring);
    for (let i = 0; i < 3; i++) { const r = L.rock({ s: 0.9, seed: i }); r.position.set(Math.cos(i * 2.2) * 6, 0, Math.sin(i * 2.2) * 6); S.add(r); }
    const pt = L.tree({ kind: 'palm', h: 3, seed: 2 }); pt.position.set(-6.2, 0, 1.5); S.add(pt);
    tg = spec.cue('gota', 0.2); tm = spec.cue('mar', 0.1);
    ctx.sfx(0.02, 'shimmer', 0.4); ctx.sfx(tm + 0.3, 'pop', 0.7);
  },
  update(ctx, t, spec) {
    if (!L.show(S, t, spec)) { S.splash.hideFrom(0); return; }
    const U = ctx.U;
    L.frame(ctx, t, { pal: 'sky', focus: [0, 2, 0] });
    S.isle.userData.sea.userData.wave(t, 0.3);
    L.pop(S.isle, L.k(t, -0.3, 0.8));
    const fall = U.easeIn(U.inv(tm - 0.1, tm + 0.35, t));
    L.pop(S.drop, L.k(t, tg - 0.2, 0.6)); S.drop.visible = S.drop.visible && fall < 1;
    S.drop.position.set(0, U.lerp(7 + Math.sin(t * 2) * 0.3, 0.3, fall), 0); S.drop.rotation.y = t * 1.2;
    const sk = U.inv(tm + 0.3, tm + 1.3, t);
    S.ring.visible = sk > 0 && sk < 1; S.ring.scale.setScalar(1 + sk * 5); S.ring.position.y = 0.4;
    if (sk > 0 && sk < 1) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; S.splash.set(i, Math.cos(a) * sk * 3.5, 0.3 + 5 * sk - 7 * sk * sk, Math.sin(a) * sk * 3.5, 1 - sk * 0.6, a); } else S.splash.hideFrom(0);
  },
  camera(ctx, t, spec) { const k = ctx.U.easeOut(ctx.U.inv(spec.t0, spec.t1, t)); return L.orbit([0, 3 - k, 0], { dist: 34 + 8 * k, az: 40 + t * 16, el: 16 + 10 * k, roll: -0.12 * (1 - ctx.U.easeOut(ctx.U.inv(0, 0.75, t))) }); },
};
