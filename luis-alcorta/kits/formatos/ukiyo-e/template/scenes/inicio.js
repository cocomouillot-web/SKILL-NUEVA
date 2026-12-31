/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the woodblock format. They prove the kit runs with any script: a skeleton, not a reel.
// Compose this script's own prints (a landscape that changes on each stressed word). Scene space: key content y 520-1480.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = UK.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  UK.cloudsAt(b0);
  kick(tA + 0.03, 0.5, 0.4); cue(tA, 'swoosh', -6);
  SC.gravura_a = {
    noHeadline: () => true,
    back: (T, K, t) => UK.bg.print(K, t),
    draw(T, K, t) {
      UK.sun(K, 780, 640, 90, { p: UK.pop(t, a0 + 0.2) });
      UK.mountain(K, 540, 1180, 820, 520, { p: UK.draw(t, a0, 0.8) });
      UK.clouds(K, 980, { t, bands: [[-200, 0, 560, 60], [520, 50, 640, 56]] });
      UK.sea(K, 1180, { t, r: 50 });
      UK.wave(K, 80, 1560, 640, 560 * (t > tA ? 1 : 0.35), { t, p: UK.draw(t, a0 + 0.3, 0.8), seed: 2 });
      UK.crane(K, 300 + (t - a0) * 60, 760 + UK.bob(t, 3, 14), 0.7, { t });
    },
    top: (T, K, t) => UK.captions(K, t),
  };
  // scene B: one motif per clause, set side by side along the shore; the newest gets the vermilion
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: UK.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 3);
  cls.forEach(q => cue(wi(q.key), 'pop', -6));
  SC.gravura_b = {
    noHeadline: () => true,
    back: (T, K, t) => UK.bg.print(K, t, { skyCol: 'rgba(207,74,47,0.55)' }),
    draw(T, K, t) {
      UK.clouds(K, 640, { t });
      UK.swell(K, 1240, { t });
      cls.forEach((q, i) => { const k = UK.pop(t, wi(q.key)); if (k < 0.01) return; if (i === 0) UK.pine(K, 230, 1260, 0.9 * k, { t }); else if (i === 1) UK.boat(K, 620, 1260 + UK.bob(t, 2, 8), 0.9 * k, { t }); else UK.traveler(K, 880, 1250, 0.8 * k, { t, robe: UK.pal.red }); });
    },
    top: (T, K, t) => UK.captions(K, t),
  };
})();
