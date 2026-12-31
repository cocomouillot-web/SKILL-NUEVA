/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the ink-and-brush format. They prove the kit runs with any script: a skeleton, not a reel.
// Paint this script's own images (few strokes, a lot of paper), each stroke on its word. Scene space: key content y 520-1480.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = TC.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  TC.inkAt(b0, { x: 540, y: 900 });
  cue(tA, 'thud', -6);
  SC.tinta_a = {
    noHeadline: () => true,
    back: (T, K, t) => TC.bg.paper(K, t),
    draw(T, K, t) {
      TC.mountains(K, 1260, { p: TC.draw(t, a0, 1.4) });
      TC.enso(K, 540, 860, 270, { p: TC.draw(t, a0 + 0.3, 1.1), seed: 3 });
      TC.bird(K, 330 + (t - a0) * 40, 640 + TC.bob(t, 2, 10), 0.8, { t, p: TC.draw(t, a0 + 0.8, 0.5) });
      if (t > tA) TC.splat(K, 760, 1090, { p: TC.draw(t, tA, 0.25), seed: 5, r: 90 });
      TC.seal(K, 800, 1120, 110, { p: clamp((t - tA) / 0.3), seed: 7 });
    },
    top: (T, K, t) => TC.captions(K, t),
  };
  // scene B: one bamboo stalk per clause, growing on its key word; blossoms on the last
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: TC.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 3);
  cls.forEach(q => cue(wi(q.key), 'swoosh', -10));
  SC.tinta_b = {
    noHeadline: () => true,
    back: (T, K, t) => TC.bg.paper(K, t),
    draw(T, K, t) {
      TC.wash(K, [[-40, 1380], [1120, 1340], [1120, 1500], [-40, 1520]], { tone: 0.18, p: TC.draw(t, b0, 0.6) });
      cls.forEach((q, i) => TC.bamboo(K, 300 + i * 230, 1420, 640 + i * 90, { p: TC.draw(t, wi(q.key) - 0.1, 0.9), t, segs: 5 - i, w: 30 - i * 4, leaves: [[1, -150, 120], [2, -30, 130], [3, -160, 110]] }));
      TC.branch(K, [[1100, 700], [900, 760], [760, 720]], { p: TC.draw(t, b0 + 0.3, 0.8), blossoms: [[0.3, 20], [0.6, 24], [0.95, 18]], bloomP: TC.draw(t, cls.length ? wi(cls[cls.length - 1].key) : b0 + 1, 0.8) });
    },
    top: (T, K, t) => TC.captions(K, t),
  };
})();
