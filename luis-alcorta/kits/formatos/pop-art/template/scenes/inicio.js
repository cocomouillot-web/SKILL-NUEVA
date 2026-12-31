/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter paintings for the pop-art format. They prove the kit runs with any script. They are a skeleton: write this reel's own
// paintings, faces and objects. Screen space (draw in back()). Key content above y 1400 and inside x 60..1020. Captions: POP.captions in top().
(() => {
  const P = POP.pal, b0 = CUT_B, END = DUR_END();
  const S0 = SENTENCES[0] || { i0: 0, i1: Math.max(0, WORDS.findIndex(w => w.s >= b0) - 1) }, kw = keyWordIdx(S0.i0, S0.i1), T_K = wi(kw);
  cue(0.02, 'pop', -4); cue(T_K, 'stamp', -2); cue(b0, 'swoosh', -2);
  // painting 1: rays, a close-up face that reacts on the key word, the key word as a giant title
  SC.quadro = { noHeadline: () => true, back(T, K, t) {
    POP.canvas(K, t, P.yellow, { rays: [P.yellow, P.white], cx: 540, cy: 1100, n: 20 });
    POP.face(K, 540, 1180, 1.0, { t, who: 'her', expr: t > T_K ? 'shock' : 'calm', look: [0.4, -0.3], tear: 0 });
    POP.title(K, cleanWord(kw).toUpperCase(), 540, 600, { t, t0: T_K - 0.05, size: Math.min(220, 1500 / Math.max(3, cleanWord(kw).length)), fill: P.yellow, shadow: P.red });
    POP.dotWipe(K, t, b0, { col: P.blue });
  }, top: (T, K, t) => POP.captions(K, t) };
  // painting 2: a silkscreen grid of one object that switches on clause by clause, POW! on the last key word
  const CL = clauses(b0, END).slice(0, 4);
  CL.forEach((q, i) => cue(wi(q.key), i ? 'pop' : 'impact', -4));
  const T_L = CL.length ? wi(CL[CL.length - 1].key) : b0 + 1;
  SC.serie = { noHeadline: () => true, back(T, K, t) {
    POP.canvas(K, t, P.blue, { dots: P.sky, size: 18, gap: 36 });
    POP.grid(K, 2, 2, t, (k, cx, cy, s, way, i, tt) => POP.bulb(k, cx, cy + 40 * s, s * 1.1, tt, { on: CL[i] ? POP.cl((tt - wi(CL[i].key)) / 0.2) : 0 }),
      { t0: b0 + 0.05, stagger: 0.12, y: 470, h: 1100 });
    POP.pow(K, 'POW!', 540, 1020, { t, t0: T_L, size: 170, hold: 1.2 });
    POP.dotWipe(K, t, b0, { col: P.blue });
  }, top: (T, K, t) => POP.captions(K, t) };
})();
