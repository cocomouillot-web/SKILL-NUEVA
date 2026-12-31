/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the felt format. They prove the kit runs with any script. They are a skeleton: cut and sew this reel's own story.
// Scene space (the engine scales it by 0.88 around the bottom centre). Key content between y 480 and 1450. Captions: FT.captions in top().
(() => {
  const b0 = CUT_B, kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  cue(tA, 'pop', -4);
  SC.quadro_a = {
    noHeadline: () => true,
    back: (T, K, t) => FT.board(K, t),
    draw(T, K, t) {
      FT.at(K, 0, 0, FT.stick(t - 0.05), () => FT.hill(K, 1300, FT.pal.green, { seed: 2, key: 'h1' }));
      FT.at(K, 820, 660, FT.stick(t - 0.2), () => FT.sun(K, 0, 0, 80, t));
      FT.at(K, 280, 700, FT.stick(t - 0.35), () => FT.cloud(K, 0, 0, 0.9));
      FT.at(K, 0, 0, FT.stick(t - tA + 0.2), () => FT.critter(K, 540, 1330, 1.25, { t, kind: 'bear', arms: t > tA ? 'wave' : 'down' }));
    },
    top: (T, K, t) => { FT.captions(K, t); FT.disc(K, t, b0, { col: FT.pal.yellow }); },
  };
  SC.quadro_b = {
    noHeadline: () => true,
    back: (T, K, t) => FT.board(K, t, { col: '#f2b8a6' }),
    draw(T, K, t) {
      const c = clauses(b0, DUR_END()).slice(0, 4);
      FT.at(K, 0, 0, FT.stick(t - b0), () => FT.house(K, 300, 1250, 1.1));
      FT.at(K, 0, 0, FT.stick(t - b0 - 0.2), () => FT.doll(K, 720, 1300, 1.1, { t, arms: 'wave', hairStyle: 'pigtails' }));
      c.forEach((q, i) => FT.at(K, 200 + i * 230, 1480, FT.stick(t - q.s), () => FT.flower(K, 0, 0, 0.7, [FT.pal.pink, FT.pal.purple, FT.pal.red, FT.pal.orange][i])));
    },
    top: (T, K, t) => { FT.captions(K, t); FT.disc(K, t, b0, { col: FT.pal.yellow }); },
  };
})();
