/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the scrapbook format. They prove the kit runs with any script. They are a skeleton: build this reel's own memories.
// Scene space (the engine scales it by 0.88 around the bottom centre). Key content between y 480 and 1700. Captions: SB.captions in top().
(() => {
  const b0 = CUT_B, END = DUR_END();
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  cue(0.05, 'thud', -6); cue(tA, 'stamp', -4);
  SC.pagina_a = {
    noHeadline: () => true,
    back: (T, K, t) => SB.page(K, t, { mat: 'gingham', age: t }),
    draw(T, K, t) {
      SB.map(K, 330, 1420, 520, 360, -6, { t, age: t - 0.5, p: SB.prog(t, 0.9, 1.4) });
      SB.polaroid(K, 560, 900, 520, 4, { t, age: t - 0.05, photo: 'mountain', label: cleanWord(kA) });
      SB.stamp(K, 850, 1380, 0.9, 8, { t, age: t - 0.8, art: 'bird', col: SB.pal.teal });
      SB.postmark(K, cleanWord(kA).toUpperCase().slice(0, 6), 760, 1520, 0.8, -12, { age: t - tA });
      SB.sticker(K, 'star', 230, 640, 0.8, -10, { t, age: t - tA - 0.2 });
    },
    top: (T, K, t) => { SB.captions(K, t); SB.turn(K, t, b0); },
  };
  SC.pagina_b = {
    noHeadline: () => true,
    back: (T, K, t) => SB.page(K, t, { mat: 'floral', age: t - b0 }),
    draw(T, K, t) {
      const cs = clauses(b0, END).slice(0, 4), photos = ['beach', 'family', 'city', 'sunset'];
      cs.forEach((q, i) => SB.polaroid(K, 330 + (i % 2) * 420, 760 + Math.floor(i / 2) * 560, 400, (i % 2 ? 5 : -4), { t, age: t - q.s, photo: photos[i], tape: 'corners' }));
      SB.ticket(K, 540, 1650, 460, -3, { t, age: t - b0 - 0.4, title: uiText('done'), sub: cleanWord(keyWordIdx(Math.max(0, WORDS.length - 6), WORDS.length - 1)) });
      SB.heart(K, 860, 560, 1.2, SB.prog(t, b0 + 0.8, 0.6));
    },
    top: (T, K, t) => { SB.captions(K, t); SB.turn(K, t, b0); },
  };
})();
