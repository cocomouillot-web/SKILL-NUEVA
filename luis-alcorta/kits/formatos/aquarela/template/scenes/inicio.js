/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the watercolour format. They prove the kit runs with any script. They are a skeleton: paint this reel's own story.
// Scene space (the engine scales it by 0.88 around the bottom centre). Key content between y 480 and 1400. Captions: AQ.captions in top().
(() => {
  const a0 = 0, b0 = CUT_B;
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  cue(tA, 'shimmer', -6);
  SC.pintura_a = {
    noHeadline: () => true,
    back: (T, K, t) => AQ.bg(K, t, { sky: { age: t, horizon: 1250, warm: AQ.pal.dusk } }),
    draw(T, K, t) {
      AQ.sun(K, 760, 760, 90, t - 0.3);
      AQ.cloud(K, 300, 650, 0.9, t - 0.5, t, { seed: 3 });
      AQ.hill(K, 1180, 70, AQ.pal.hill[0], t - 0.2, { seed: 2 });
      AQ.hill(K, 1300, 50, AQ.pal.hill[1], t - 0.45, { seed: 5 });
      AQ.tree(K, 860, 1320, 0.8, t, t - 0.7);
      AQ.person(K, 420, 1420, 0.95, { t, age: t - 0.6, p: AQ.prog(t, 0.5, 1.2, x => x), arms: t > tA ? 'open' : 'down', scarf: AQ.pal.scarf, wind: 0.5 });
      AQ.grass(K, 60, 1020, 1440, t, AQ.prog(t, 1, 0.8));
      AQ.bird(K, 260 + t * 30, 820 - Math.sin(t) * 20, 0.8, t);
    },
    top: (T, K, t) => { AQ.captions(K, t); AQ.splash(K, t, b0, { col: AQ.pal.sky }); },
  };
  SC.pintura_b = {
    noHeadline: () => true,
    back: (T, K, t) => AQ.bg(K, t, { sky: { age: t - b0 + 2, horizon: 1000, top: AQ.pal.sky, mid: '#cfe0ec', seed: 8 } }),
    draw(T, K, t) {
      AQ.sea(K, 1000, t, t - b0, { depth: 400 });
      AQ.hill(K, 1380, 30, AQ.pal.sand, t - b0 - 0.1, { seed: 14 });
      const c = clauses(b0, DUR_END()).slice(0, 4);
      c.forEach((q, i) => AQ.flower(K, 120 + i * 260 + (i > 1 ? 200 : 0), 1500, 1.2, [AQ.pal.rose, AQ.pal.gold, AQ.pal.lilac, AQ.pal.accent][i], t, t - q.s));
      AQ.cup(K, 540, 1470, 1.2, t, t - b0 - 0.3);
      for (let i = 0; i < 3; i++) AQ.bird(K, ((200 + i * 260 + t * 40) % 1200) - 60, 700 + i * 50, 0.7, t + i);
    },
    top: (T, K, t) => { AQ.captions(K, t); AQ.splash(K, t, b0, { col: AQ.pal.sky }); },
  };
})();
