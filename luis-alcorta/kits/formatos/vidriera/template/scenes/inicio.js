/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the stained-glass format. They prove the kit runs with any script: a skeleton, not a reel.
// Compose this script's own windows (panes that light up on each stressed word). Scene space: key content y 560-1500.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = VI.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  VI.leadAt(b0); VI.sweepAt(tA, { dur: 0.8 });
  kick(tA + 0.03, 0.5, 0.4);
  SC.vitral_a = {
    noHeadline: () => true,
    back: (T, K, t) => VI.bg.window(K, t),
    draw(T, K, t) {
      VI.rose(K, 540, 820, 250, { t, p: VI.draw(t, a0, 1.0), lit: t > tA ? 1 : 0.55 });
      VI.hills(K, 1330, { t, lit: 0.5 });
      VI.figure(K, 300, 1560, 0.82, { t, lit: VI.lit(t, a0 + 0.2), arm: t > tA ? 'up' : 'down', face: t > tA ? 'smile' : 'calm' });
      VI.tree(K, 800, 1540, 0.8, { t, lit: 0.6, fruit: t > tA });
      VI.rays(K, t);
    },
    top: (T, K, t) => VI.captions(K, t),
  };
  // scene B: one medallion per clause; each lights on its key word, the newest glows
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: VI.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 3);
  cls.forEach(q => cue(wi(q.key), 'ding', -8));
  const inner = [(K, x, y, t) => VI.sun(K, x, y, 60, { t }), (K, x, y, t) => VI.boat(K, x, y + 60, 0.45, { t }), (K, x, y, t) => VI.tower(K, x, y + 110, 0.4, { t })];
  SC.vitral_b = {
    noHeadline: () => true,
    back: (T, K, t) => VI.bg.window(K, t, { tint: 'green' }),
    draw(T, K, t) {
      VI.water(K, 1440, { t, lit: 0.6 });
      cls.forEach((q, i) => { const tk = wi(q.key), x = [300, 780, 540][i], y = [800, 800, 1180][i], k = VI.pop(t, tk - 0.2); if (k < 0.01) return;
        VI.medallion(K, x, y, 170 * Math.min(1.1, k), { t, lit: VI.lit(t, tk), glow: Math.exp(-Math.max(0, t - tk) * 3) * 0.6, col: [VI.pal.azure, VI.pal.violet, VI.pal.cobalt][i], inner: Kc => inner[i](Kc, x, y, t) }); });
      VI.rays(K, t);
    },
    top: (T, K, t) => VI.captions(K, t),
  };
})();
