/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter posters for the constructivist format. They prove the kit runs with any script. They are a skeleton: write this reel's
// own posters, photomontage and objects. Screen space (draw in back()). Key content above y 1400 and inside x 60..1020.
// Captions: CONS.captions in top().
(() => {
  const P = CONS.pal, b0 = CUT_B, END = DUR_END();
  const S0 = SENTENCES[0] || { i0: 0, i1: Math.max(0, WORDS.findIndex(w => w.s >= b0) - 1) }, kw = keyWordIdx(S0.i0, S0.i1), T_K = wi(kw);
  cue(0.02, 'impact', -4); cue(T_K, 'stamp', -2); cue(b0, 'whoosh');
  // poster 1: red sun, black diagonal, the key word in angled block capitals, a pointing hand
  SC.cartaz = { noHeadline: () => true, back(T, K, t) {
    CONS.paper(K, t);
    CONS.disc(K, 720, 900, 340, P.red, { t, t0: 0.02 });
    CONS.band(K, 540, 1560, 1700, 150, -24, P.black, { t, t0: 0.12, from: 1 });
    CONS.lattice(K, 760, 1440, t, { secs: [[260, 150, 104], [220, 104, 74], [180, 74, 52]], rise: [0, 1, 2].map(i => (t - 0.2 - i * 0.3) / 0.4), spin: 0.05 });
    CONS.block(K, cleanWord(kw).toUpperCase(), 70, 860, { t, t0: T_K - 0.05, size: 170, rot: -12, col: P.black });
    CONS.photo(K, 'hand', 330, 1180, 0.62, -18, t, { t0: 0.3 });
    CONS.lines(K, 720, 900, -60, t, { t0: T_K, n: 5, len: 260, spread: 60 });
    CONS.slash(K, t, b0);
  }, top: (T, K, t) => CONS.captions(K, t) };
  // poster 2: each clause adds one piece on its key word (a shouting profile, a red quarter, a block word, a lattice tower)
  const CL = clauses(b0, END).slice(0, 4);
  CL.forEach((q, i) => cue(wi(q.key), i ? 'thud' : 'impact', -4));
  SC.segue = { noHeadline: () => true, back(T, K, t) {
    CONS.paper(K, t);
    CONS.band(K, 540, 1060, 1900, 420, -24, P.black, { t, t0: b0 + 0.02 });
    if (CL[0]) CONS.photo(K, 'shout', 800, 1130, 0.8, 0, t, { t0: wi(CL[0].key) - 0.05, from: [1, 0.3] });
    if (CL[1]) { CONS.disc(K, 330, 1230, 200, P.cream, { t, t0: wi(CL[1].key) - 0.05, ring: 40 }); CONS.disc(K, 330, 1230, 200, P.red, { t, t0: wi(CL[1].key) + 0.1, a0: -Math.PI / 2, a1: 0 }); }
    if (CL[2]) CONS.block(K, cleanWord(CL[2].key).toUpperCase(), 60, 860, { t, t0: wi(CL[2].key) - 0.05, size: 150, rot: -12, col: P.red });
    if (CL[3]) CONS.lattice(K, 560, 1440, t, { secs: [[200, 110, 76], [170, 76, 54], [140, 54, 38]], rise: [0, 1, 2].map(i => (t - wi(CL[3].key) - i * 0.2) / 0.4) });
    CONS.slash(K, t, b0);
  }, top: (T, K, t) => CONS.captions(K, t) };
})();
