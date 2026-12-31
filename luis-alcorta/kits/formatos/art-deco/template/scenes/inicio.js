/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter posters for the Art Deco format. They prove the kit runs with any script. They are a skeleton: write this reel's own
// posters and objects. Screen space (draw in back()). Key content above y 1400 and inside x 60..1020. Captions: DECO.captions in top().
(() => {
  const P = DECO.pal, b0 = CUT_B, END = DUR_END();
  const S0 = SENTENCES[0] || { i0: 0, i1: Math.max(0, WORDS.findIndex(w => w.s >= b0) - 1) }, kw = keyWordIdx(S0.i0, S0.i1), T_K = wi(kw);
  cue(0.03, 'shimmer', -6); cue(T_K, 'impact', -4); cue(b0 - 0.25, 'whoosh', -2);
  // poster 1: a tower rises on a half sunburst, the key word lights up in gold, bulbs trace the frame
  SC.cartaz = { noHeadline: () => true, back(T, K, t) {
    DECO.bg(K, t, { pattern: 'rays', cy: 1500 });
    DECO.sunburst(K, 540, 1500, 760, t, { n: 44, p: DECO.eio((t - T_K) / 0.8), half: true, alpha: 0.75 });
    DECO.tower(K, 540, 1500, 300, 860, t, { p: DECO.eio((t - 0.1) / 1.6), crown: 'arch', seed: 3, lit: DECO.cl(t / 2) });
    DECO.title(K, cleanWord(kw).toUpperCase(), 540, 640, { t, t0: T_K - 0.1, size: 120, col: 'ivory' });
    DECO.rule(K, 540, 690, 560, DECO.eio((t - T_K) / 0.5), t);
    DECO.frame(K, 50, 430, 980, 1150, t, { t0: 0, dur: 1.0, step: 46, bulbs: 58, bulbT0: 0.4 });
    DECO.doors(K, t, b0);
  }, top: (T, K, t) => DECO.captions(K, t) };
  // poster 2: each clause adds one ornament on its key word (medallion, clock, plaque, glint)
  const CL = clauses(b0, END).slice(0, 4);
  CL.forEach((q, i) => cue(wi(q.key), i ? 'ding' : 'shimmer', -6));
  SC.segue = { noHeadline: () => true, back(T, K, t) {
    DECO.bg(K, t, { pattern: 'fan', tint: 'jade', cy: 900 });
    DECO.sunburst(K, 540, 960, 700, t, { n: 40, p: DECO.eio((t - b0) / 0.9), alpha: 0.5 });
    if (CL[0]) DECO.medallion(K, 540, 760, 170, cleanWord(CL[0].key).toUpperCase().slice(0, 6), t, { t0: wi(CL[0].key) - 0.05, size: 70 });
    if (CL[1] && t > wi(CL[1].key) - 0.1) DECO.clock(K, 280, 1120, 120, t, { min: 60 * DECO.eio((t - wi(CL[1].key)) / 1.5) });
    if (CL[2]) DECO.plaque(K, 700, 1120, 420, 110, cleanWord(CL[2].key).toUpperCase(), t, { t0: wi(CL[2].key) - 0.05, size: 60 });
    if (CL[3]) DECO.title(K, cleanWord(CL[3].key).toUpperCase(), 540, 1340, { t, t0: wi(CL[3].key) - 0.05, size: 90 });
    DECO.frame(K, 50, 430, 980, 1150, t, { step: 46, bulbs: 58, bulbT0: b0 + 0.3, bulbStep: 0.02 });
    DECO.doors(K, t, b0);
  }, top: (T, K, t) => DECO.captions(K, t) };
})();
