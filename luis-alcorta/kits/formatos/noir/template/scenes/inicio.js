/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter shots for the film-noir format. They prove the kit runs with any script. They are a skeleton: write this reel's own
// shots and props. Screen space (draw in back()). Key content above y 1400 and inside x 60..1020. Captions: NOIR.captions in top().
(() => {
  const P = NOIR.pal, b0 = CUT_B, END = DUR_END();
  const S0 = SENTENCES[0] || { i0: 0, i1: Math.max(0, WORDS.findIndex(w => w.s >= b0) - 1) }, kw = keyWordIdx(S0.i0, S0.i1), T_K = wi(kw);
  cue(0.02, 'boom', -8); cue(T_K, 'boom', -2); cue(b0, 'swoosh', -2);
  // shot 1: wet street at night, the detective under the lamp, the key word slams in with a lightning flash
  SC.rua = { noHeadline: () => true, back(T, K, t) {
    const [wx, wy] = NOIR.weave(t); K.save(); K.translate(wx, wy);
    NOIR.cam(K, t, [[0, 540, 1000, 1.1], [T_K, 540, 960, 1.0]], () => {
      NOIR.street(K, t, { lampX: 760 }); NOIR.fog(K, t, { y: 1050 }); NOIR.lamp(K, 760, 1560, 900, t);
      NOIR.detective(K, 520, 1560, 1.12, { t, pose: 'hands', side: 1 });
    });
    NOIR.rain(K, t, { ground: 1520 });
    NOIR.title(K, cleanWord(kw).toUpperCase(), 540, 700, { t, t0: T_K, size: 150, ls: 10 });
    K.restore();
    NOIR.lightning(K, t, [T_K]);
    NOIR.blindsWipe(K, t, b0); NOIR.film(K, t);
  }, top: (T, K, t) => NOIR.captions(K, t) };
  // shot 2: office in blinds light; each clause adds one piece of evidence on its key word
  const CL = clauses(b0, END).slice(0, 3);
  CL.forEach((q, i) => cue(wi(q.key), i ? 'swoosh' : 'click', -4));
  SC.sala = { noHeadline: () => true, back(T, K, t) {
    const [wx, wy] = NOIR.weave(t); K.save(); K.translate(wx, wy);
    NOIR.office(K, t); NOIR.desk(K, t, { y: 1180 }); NOIR.cup(K, 900, 1330, 0.8, t);
    CL.forEach((q, i) => { const u = NOIR.spr(t - wi(q.key) + 0.1, 1.6, 0.6); if (u > 0) NOIR.photo(K, NOIR.lp(1400, [300, 780, 540][i], u), [860, 880, 1060][i], 380, 440, t, { rot: [-5, 4, -2][i], label: cleanWord(q.key).toUpperCase(), seed: i + 2, content: (c, w, h) => { c.fillStyle = '#d6d5cf'; c.fillRect(0, 0, w, h); NOIR.print(c, w / 2, h / 2, 0.8, 0, { seed: i + 3 }); } }); });
    K.restore();
    NOIR.blindsWipe(K, t, b0); NOIR.film(K, t);
  }, top: (T, K, t) => NOIR.captions(K, t) };
})();
