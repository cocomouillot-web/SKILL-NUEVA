/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the origami format. They prove the kit runs with any script. They are a skeleton: fold this reel's own story.
// Scene space (the engine scales it by 0.88 around the bottom centre). Table line ≈ scene y 1420. Captions: OG.captions in top().
(() => {
  const b0 = CUT_B;
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  cue(0.05, 'swoosh', -6); cue(tA, 'pop', -4);
  SC.dobra_a = {
    noHeadline: () => true,
    back: (T, K, t) => OG.bg(K, t, { mood: 'sky' }),
    draw(T, K, t) {
      OG.figure(K, 'cloud', 250, 760, 0.8, { t, age: t - 0.2, lift: 0, ground: false, shadow: true });
      OG.figure(K, 'sun', 820, 700, 0.6, { t, age: t - 0.4, ground: false, rot: t * 6 });
      OG.figure(K, 'mountain', 640, 1420, 1.1, { t, age: t - 0.1 });
      OG.figure(K, 'tree', 230, 1430, 0.9, { t, age: t - 0.5 });
      const d = OG.drop(t - tA, 380);
      OG.figure(K, 'crane', 560, 1400, 1.25, { t, age: t - tA + 0.6, dur: 0.9, flapT: t, sx: d.sx, sy: d.sy, lift: 120 + Math.sin(t * 2) * 14 });
    },
    top: (T, K, t) => { OG.captions(K, t); OG.fold(K, t, b0, { col: OG.pal.coral }); },
  };
  SC.dobra_b = {
    noHeadline: () => true,
    back: (T, K, t) => OG.bg(K, t, { mood: 'sand' }),
    draw(T, K, t) {
      const c = clauses(b0, DUR_END()).slice(0, 4), names = ['house', 'person', 'heart', 'star'];
      OG.figure(K, 'house', 330, 1420, 1.05, { t, age: t - b0 - 0.1 });
      OG.figure(K, 'person', 700, 1420, 1.1, { t, age: t - b0 - 0.35, arms: 'wave' });
      c.slice(1).forEach((q, i) => { const d = OG.drop(t - q.s, 300); OG.figure(K, names[2 + (i % 2)], 300 + i * 260, 900 + d.dy, 0.5, { t, age: t - q.s + 0.3, ground: false, sx: d.sx, sy: d.sy }); });
      OG.confetti(K, 540, 820, t - (c.length ? c[c.length - 1].s : b0 + 1), { seed: 4 });
    },
    top: (T, K, t) => { OG.captions(K, t); OG.fold(K, t, b0, { col: OG.pal.coral }); },
  };
})();
