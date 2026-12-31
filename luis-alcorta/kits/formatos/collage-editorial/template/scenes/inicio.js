/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the editorial-collage format. They prove the kit runs with any script: a skeleton, not a reel.
// Build this script's own collage (a cut-out, a document, a stamp or a marker mark on each stressed word). Scene space: content y 520-1800.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = CE.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  CE.sheetAt(b0); cue(tA, 'stamp', -4); kick(tA + 0.03, 0.6, 0.5);
  const globe = CE.motif('globe', { k: 1.3, fill: CE.pal.lemon }), hand = CE.motif('hand', { k: 1.1 });
  SC.colagem_a = {
    noHeadline: () => true,
    back: (T, K, t) => CE.bg.paper(K, t),
    draw(T, K, t) {
      CE.block(K, 120, 640, 620, 760, CE.pal.cobalt, { rot: -3, p: CE.slap(t, a0) });
      CE.place(K, globe, 450, 1000, { p: CE.slap(t, a0 + 0.15), rot: 4 });
      CE.tape(K, 450, 720, 220, -8);
      CE.doc(K, 600, 1260, 380, 420, { title: '// 01', p: CE.slap(t, a0 + 0.4), rot: 5 });
      CE.place(K, hand, 300, 1520, { p: CE.slap(t, tA - 0.1), from: 'left', rot: -6 });
      CE.stamp(K, 780, 1440, '!', t - tA, { size: 120 });
      CE.circle(K, 450, 1000, 290, 290, CE.draw(t, tA, 0.5));
    },
    top: (T, K, t) => CE.captions(K, t),
  };
  // scene B: one cut-out per clause, slapped on its key word, with a marker arrow to the newest one
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: CE.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 3);
  cls.forEach(q => cue(wi(q.key), 'pop', -6));
  const cuts = [CE.motif('bulb', { fill: CE.pal.lemon }), CE.motif('coins'), CE.motif('house', { fill: CE.pal.pink })], pos = [[300, 820], [760, 1080], [380, 1440]];
  SC.colagem_b = {
    noHeadline: () => true,
    back: (T, K, t) => CE.bg.paper(K, t, { grid: true }),
    draw(T, K, t) {
      CE.block(K, 520, 600, 460, 600, CE.pal.tomato, { rot: 4, p: CE.slap(t, b0) });
      cls.forEach((q, i) => { CE.place(K, cuts[i], pos[i][0], pos[i][1], { p: CE.slap(t, wi(q.key) - 0.05), rot: [-5, 6, -3][i] }); if (i) CE.arrow(K, pos[i - 1][0] + 120, pos[i - 1][1] + 80, pos[i][0] - 60, pos[i][1] - 120, CE.draw(t, wi(q.key), 0.4)); });
    },
    top: (T, K, t) => CE.captions(K, t),
  };
})();
