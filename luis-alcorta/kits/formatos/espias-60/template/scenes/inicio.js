/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter cards for the 60s spy-titles format. They prove the kit runs with any script. They are a skeleton: write this reel's own
// cards, props and cast moves. Screen space (draw in back()). Key content above y 1400 and inside x 60..1020. Captions: SPY.captions in top().
(() => {
  const P = SPY.pal, b0 = CUT_B, END = DUR_END();
  const S0 = SENTENCES[0] || { i0: 0, i1: Math.max(0, WORDS.findIndex(w => w.s >= b0) - 1) }, kw = keyWordIdx(S0.i0, S0.i1), T_K = wi(kw);
  cue(0.03, 'whoosh', -4); cue(T_K, 'impact', -2); cue(b0, 'whoosh');
  // card 1: orange field, rings, the agent walks in, the key word as a hand-cut title
  SC.abre = { noHeadline: () => true, back(T, K, t) {
    SPY.field(K, t, P.orange);
    SPY.bars(K, t, { t0: 0, n: 3, dir: 'h', y: 1500, h: 420, gap: 16, cols: [P.ink, P.teal, P.cream], from: 1 });
    SPY.rings(K, 680, 980, 340, t, { t0: 0.05, n: 7, cols: [P.ink, P.cream, P.ink, P.cream, P.teal], pulse: T_K });
    const x = Math.min(320, SPY.walkX(t, 0, -120, 300));
    SPY.agent(K, x, 1560, 1.3, { t, pose: x < 320 ? 'walk' : 'stand', ph: t * 1.6, item: 'case', echo: 'rgba(196,48,31,0.55)' });
    SPY.arrow(K, 1040, 1300, 800, 1070, SPY.eo(SPY.step(t - T_K, 12) / 0.22), { w: 56, col: P.cream, seed: 3 });
    SPY.title(K, cleanWord(kw).toUpperCase(), 540, 610, { t, t0: T_K - 0.1, size: 130, col: P.cream, plate: P.ink, seed: 4 });
    SPY.barWipe(K, t, b0);
  }, top: (T, K, t) => SPY.captions(K, t) };
  // card 2: teal field; each clause adds one piece (credit, dots, the lady, an arrow) on its key word
  const CL = clauses(b0, END).slice(0, 4);
  CL.forEach((q, i) => cue(wi(q.key), i ? 'pop' : 'swoosh', -4));
  SC.segue = { noHeadline: () => true, back(T, K, t) {
    SPY.field(K, t, P.teal);
    SPY.bars(K, t, { t0: b0 + 0.1, n: 4, dir: 'v', x: 60, y: 1460, w: 960, h: 520, gap: 22, cols: [P.ink, P.cream, P.orange, P.ink], from: 1 });
    if (CL[0]) SPY.credit(K, cleanWord(Math.max(0, CL[0].key - 1)), cleanWord(CL[0].key).toUpperCase(), 540, 640, { t, t0: wi(CL[0].key) - 0.05, size: 120, col: P.cream });
    SPY.rings(K, 540, 1040, 260, t, { t0: b0 + 0.05, n: 6, cols: [P.cream, P.ink, P.cream, P.orange], spin: -0.25 });
    if (CL[1]) SPY.dots(K, 380, 1040, 5, t, { t0: wi(CL[1].key), step: 0.1, r: 18, gap: 80, col: P.ink });
    if (CL[2] && t >= wi(CL[2].key) - 0.1) { const u = SPY.eo(SPY.step(t - wi(CL[2].key) + 0.1, 12) / 0.3); SPY.lady(K, SPY.lp(1240, 900, u), 1500, 1.0, { t, pose: 'point', flip: -1, band: P.mustard }); }
    if (CL[3]) SPY.arrow(K, 80, 1360, 420, 1120, SPY.eo(SPY.step(t - wi(CL[3].key), 12) / 0.22), { w: 52, col: P.mustard, seed: 5 });
    SPY.barWipe(K, t, b0);
  }, top: (T, K, t) => SPY.captions(K, t) };
})();
