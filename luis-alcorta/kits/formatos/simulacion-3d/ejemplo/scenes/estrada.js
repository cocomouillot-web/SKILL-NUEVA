/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Shared highway for every beat of this reel: lane schedules are cued on words, so the world stays continuous across cuts.
import * as S from './kit/sim.js';
let R = null;
export function estrada(ctx) {
  if (R) return R;
  const w = (p, f) => ctx.wordAt(p) ?? f;
  const tAnda = w('começa', 3.5), tTroca = w('troca', 5.7), tPara = w('para', 7.7), tFim = w('fim', 18);
  // right carriageway: lane 0 (by the median) wakes up on "começa" and dies on "para"; the hero's lane 1 does the opposite
  const L0 = { side: 'R', lane: 0, seed: 1, gap: 7.8, wave: 0.6, w: 0.9, k: 0.4, trucks: 0.05,
    v: [[0, 0.5], [tAnda - 0.2, 0.5], [tAnda + 0.9, 7.5], [tPara - 0.4, 7.5], [tPara + 0.5, 0.15], [tFim - 0.6, 0.15], [tFim + 0.8, 5]] };
  const L1 = { side: 'R', lane: 1, seed: 2, gap: 7.6, wave: 0.85, w: 0.8, k: 0.42, trucks: 0.06,
    v: [[0, 0.35], [tPara - 0.1, 0.35], [tPara + 0.9, 7.5], [tFim - 0.6, 6], [tFim + 0.8, 5]] };
  const L2 = { side: 'R', lane: 2, seed: 3, gap: 7.7, wave: 0.9, w: 0.75, k: 0.45, trucks: 0.12, v: [[0, 2.2], [tFim, 2.4], [tFim + 1, 5]] };
  const L3 = { side: 'R', lane: 3, seed: 4, gap: 8.2, wave: 0.9, w: 0.7, k: 0.5, trucks: 0.22, v: [[0, 1.6], [tFim, 1.8], [tFim + 1, 5]] };
  // find the L0 car just behind YOU when you change lanes, and open a gap in front of it
  const tc = tTroca + 0.8, hs = S.carS(L1, 6, tc);
  let jb = 0, best = 1e9;
  for (let j = 0; j < 60; j++) { const d = hs - S.carS(L0, j, tc); if (d > 0 && d < best) { best = d; jb = j; } }
  L0.slot = { j: jb + 1, extra: 8 };
  const hero = { from: { lane: L1, j: 6 }, to: { lane: L0, j: jb + 0.5 }, t: tTroca + 0.05, dur: 1.5, color: S.C.route, marker: 1 };
  R = { lanes: [L0, L1, L2, L3, ...S.free('L', { v: 23, gap: 42 })], hero, tAnda, tTroca, tPara, tFim, L0, L1 };
  return R;
}
