/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the mosaic format. They prove the kit runs with any script: a skeleton, not a reel.
// Compose this script's own mosaics (a picture that lays itself tile by tile on each stressed word). Scene space: key content y 560-1700.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = MO.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.8);
  MO.tilesAt(b0); MO.clickAt(a0 + 0.1); MO.clickAt(tA);
  kick(tA + 0.3, 0.5, 0.4);
  const person = MO.motif('person'), sun = MO.motif('sun'), wave = MO.motif('wave');
  SC.mosaico_a = {
    noHeadline: () => true,
    back: (T, K, t) => MO.bg.floor(K, t),
    draw(T, K, t) {
      MO.place(K, wave, 40, 1560, MO.lay(t, a0, 0.8), { t, order: 'left' });
      MO.place(K, person, 180, 900, MO.lay(t, a0 + 0.1, 1.0), { t, s: 1.15 });
      MO.place(K, sun, 600, 760, MO.lay(t, tA, 0.9), { t, order: 'radial', from: 'scatter' });
    },
    top: (T, K, t) => MO.captions(K, t),
  };
  // scene B: one motif per clause, laid on its key word
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: MO.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 3);
  cls.forEach(q => MO.clickAt(wi(q.key)));
  const shapes = [MO.motif('amphora'), MO.motif('fish'), MO.motif('bird')], pos = [[140, 900], [560, 980], [380, 1380]];
  SC.mosaico_b = {
    noHeadline: () => true,
    back: (T, K, t) => MO.bg.floor(K, t),
    draw(T, K, t) {
      cls.forEach((q, i) => MO.place(K, shapes[i], pos[i][0], pos[i][1], MO.lay(t, wi(q.key) - 0.1, 0.8), { t, order: ['up', 'left', 'radial'][i] }));
    },
    top: (T, K, t) => MO.captions(K, t),
  };
})();
