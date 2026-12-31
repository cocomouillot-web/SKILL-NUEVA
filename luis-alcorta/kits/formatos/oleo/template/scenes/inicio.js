/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the oil-painting format. They prove the kit runs with any script: a skeleton, not a reel.
// Paint this script's own pictures (a backdrop first, then one picture per stressed word). Scene space: key content y 520-1800.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = OL.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.9);
  OL.swipeAt(b0); cue(tA, 'swoosh', -8); kick(tA + 0.4, 0.4, 0.3);
  const sky = OL.backdrop('tplsky', [[0, '#f0b36a'], [0.5, '#e88f5a'], [1, '#7a4a6a']], { glow: [700, 700, 500, 'rgba(255,230,150,0.9)'] });
  const hills = OL.motif('hills'), sun = OL.motif('sun', { k: 1.2 }), tree = OL.motif('tree');
  SC.tela_a = {
    noHeadline: () => true,
    back: (T, K, t) => OL.bg.canvas(K, t),
    draw(T, K, t) {
      OL.paintBackdrop(K, sky, OL.lay(t, a0, 0.7));
      OL.paint(K, sun, 560, 560, OL.lay(t, a0 + 0.3, 0.6));
      OL.paint(K, hills, 0, 1260, OL.lay(t, a0 + 0.4, 0.9));
      OL.paint(K, tree, 120, 1060, OL.lay(t, tA, 0.9), { brush: true });
    },
    top: (T, K, t) => OL.captions(K, t),
  };
  // scene B: one still-life object per clause, painted on its key word
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: OL.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 3);
  cls.forEach(q => cue(wi(q.key), 'swoosh', -10));
  const wall = OL.backdrop('tplwall', [[0, '#5a4636'], [0.62, '#7a5f48'], [0.63, '#8a5a36'], [1, '#4a2e1c']]);
  const objs = [OL.motif('vase', { k: 1.3 }), OL.motif('fruit'), OL.motif('cup')], pos = [[110, 760], [480, 1180], [700, 900]];
  SC.tela_b = {
    noHeadline: () => true,
    back: (T, K, t) => OL.bg.canvas(K, t, { tone: 'grey' }),
    draw(T, K, t) {
      OL.paintBackdrop(K, wall, OL.lay(t, b0, 0.6));
      cls.forEach((q, i) => OL.paint(K, objs[i], pos[i][0], pos[i][1], OL.lay(t, wi(q.key) - 0.1, 0.9), { brush: true }));
    },
    top: (T, K, t) => OL.captions(K, t),
  };
})();
