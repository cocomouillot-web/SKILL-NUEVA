/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the blueprint format. They prove the kit runs with any script. They are a skeleton: draw this reel's own machine.
// Scene space (the engine scales it by 0.88 around the bottom centre). Key content between y 520 and 1400. Captions: BP.captions in top().
(() => {
  const a0 = 0, b0 = CUT_B;
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  kick(tA + 0.05, 0.6, 0.4); cue(tA, 'click', -4);
  SC.folha_a = {
    noHeadline: () => true,
    back: (T, K, t) => BP.bg(K, t, { drawIn: 0, title: cleanWord(kA).toUpperCase(), sheet: '1/2', scale: '1:5' }),
    draw(T, K, t) {
      const rot = t * 40;
      BP.gear(K, 400, 900, 230, 16, rot, BP.prog(t, a0 + 0.1, 1.2), {});
      BP.gear(K, 700, 1150, 140, 10, -rot * 1.6 + 9, BP.prog(t, a0 + 0.5, 1.0), { accent: t > tA });
      BP.dim(K, 170, 1180, 630, 1180, '⌀ 460', BP.prog(t, a0 + 0.9, 0.8), { off: 90 });
      const al = 1 - BP.prog(t, a0 + 1.6, 0.4);
      BP.compass(K, 700, 1150, 200, -90, 200, BP.prog(t, a0 + 0.3, 1.3), { alpha: al, lw: 1.6 });
      const p = BP.prog(t, tA, 0.5);
      if (p > 0) BP.text(K, cleanWord(kA).toUpperCase(), 540, 600, 110, { p, accent: true });
    },
    top: (T, K, t) => { BP.captions(K, t); BP.sheetIn(K, t, b0); },
  };
  SC.folha_b = {
    noHeadline: () => true,
    back: (T, K, t) => BP.bg(K, t, { title: cleanWord(kA).toUpperCase(), sheet: '2/2', scale: '1:2' }),
    draw(T, K, t) {
      const ex = BP.explode(t, b0 + 0.6, 0.7, 140);
      BP.screw(K, 540, 560 - ex, 420, 70, BP.prog(t, b0 + 0.05, 1.0));
      BP.spring(K, 540, 1080 + ex * 0.3, 540, 1330 + ex * 0.3, 7, 50, BP.prog(t, b0 + 0.4, 0.8));
      const c = clauses(b0, DUR_END()).slice(0, 3);
      c.forEach((q, i) => BP.callout(K, 540 + (i % 2 ? 36 : -36), 700 + i * 220 - ex * (i ? 0 : 1), i % 2 ? 860 : 220, 640 + i * 230, i + 1, cleanWord(q.key).toUpperCase().slice(0, 12), BP.prog(t, q.s, 0.8), { accent: i === c.length - 1 && t > q.s, side: i % 2 ? -1 : 1 }));
      BP.ruler(K, 120, 1440, 840, -2, { alpha: BP.prog(t, b0 + 0.2, 0.5) });
    },
    top: (T, K, t) => BP.captions(K, t),
  };
})();
