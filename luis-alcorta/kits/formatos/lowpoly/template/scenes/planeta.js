/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter beat 2: a faceted planet with a ring turns in the pastel sky, the longest word (or the number) of the line shows big.
// Skeleton only: put this reel's own object here.
import * as L from './kit/lowpoly.js';
let S, word;
export default {
  init(ctx, spec) {
    L.world(ctx); S = L.group(ctx);
    S.p = L.planet({ r: 4, ring: true, seed: 3 }); S.add(S.p);
    S.moon = L.planet({ r: 0.9, color: L.C.rock, land: L.C.rockD, seed: 5 }); S.add(S.moon);
    word = spec.words.find((w) => /\d/.test(w.w)) || spec.words.slice().sort((a, b) => b.b.length - a.b.length)[0];
    if (word) ctx.sfx(word.s, 'ding', 0.5);
  },
  update(ctx, t, spec) {
    if (!L.show(S, t, spec)) return;
    L.frame(ctx, t, { pal: 'lilac', focus: [0, 0, 0] });
    L.pop(S.p, L.k(t, spec.t0, 0.8)); S.p.rotation.y = t * 0.4;
    S.moon.position.set(Math.cos(t * 0.9) * 7.5, 1.5, Math.sin(t * 0.9) * 7.5);
    if (word) L.big(ctx, 'w', word.w.replace(/[.,!?;:]$/, ''), { y: 1060, size: 120, alpha: L.win(t, word.s, spec.t1 + 0.2, 0.2, 0.1) });
  },
  camera(ctx, t) { return L.orbit([0, -1.5, 0], { dist: 46, az: t * 10, el: 12 }); },
};
