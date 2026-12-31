/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the technical-drawing format. They prove the kit runs with any script. They are a skeleton: model THIS reel's own part.
// Scene space (scaled 0.88 around the bottom centre). Key content between y 520 and 1450. Captions: PT.captions in top().
(() => {
  const b0 = CUT_B;
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  kick(tA + 0.05, 0.5, 0.3); cue(tA, 'click', -4);
  // a generic part: a flanged bushing with a bolt (replace with the reel's own object)
  const PARTS = t => [
    { mesh: PT.tube(150, 70, 120, 48, 'y'), at: [0, 0, 0] },
    { mesh: PT.tube(230, 70, 30, 48, 'y'), at: [0, -75, 0] },
    { mesh: PT.cyl(40, 300, 24, 'y'), at: [0, 60 + PT.explode(t, tA, 0.7, 120), 0], accent: t > tA },
  ];
  SC.folha_a = {
    noHeadline: () => true,
    back: (T, K, t) => PT.bg(K, t, { drawIn: 0, title: cleanWord(kA).toUpperCase(), sheet: '1/2', scale: '1:2' }),
    draw(T, K, t) {
      const cam = PT.cam({ yaw: -30 + t * 14, pitch: 24, s: 1.25, cx: 540, cy: 1000 });
      PT.model(K, PARTS(t), cam, PT.prog(t, 0.05, 1.6, x => x), {});
      PT.dim(K, 252, 1300, 828, 1300, 460, PT.prog(t, 1.0, 0.8), { off: 40, unit: 'mm' });
      PT.cursor(K, 540 + Math.sin(t * 1.1) * 160, 760 + Math.cos(t * 0.9) * 60, t, { label: 'P1' });
    },
    top: (T, K, t) => { PT.captions(K, t); PT.wipeOut(K, t, b0); },
  };
  SC.folha_b = {
    noHeadline: () => true,
    back: (T, K, t) => PT.bg(K, t, { title: cleanWord(kA).toUpperCase(), sheet: '2/2', scale: '1:4' }),
    draw(T, K, t) {
      const parts = PARTS(1e9).map(p => Object.assign(p, { accent: false, at: [0, p.at[1] > 0 ? 60 : p.at[1], 0] }));
      PT.views(K, parts, { cx: 380, cy: 1150, s: 0.62, gap: 80 }, PT.prog(t, b0 + 0.05, 1.6, x => x));
      const iso = PT.cam({ yaw: -35 + (t - b0) * 20, pitch: 28, s: 0.55, cx: 800, cy: 760 });
      PT.model(K, parts, iso, PT.prog(t, b0 + 0.8, 1.0, x => x), {});
      PT.cut(K, parts, iso, { axis: 'x', at: 0 }, PT.prog(t, b0 + 1.4, 1.0), { ext: 260, letter: 'A' });
      const c = clauses(b0, DUR_END()).slice(0, 2);
      c.forEach((q, i) => PT.tag(K, cleanWord(q.key).toUpperCase().slice(0, 14), 120, 1500 + i * 60, { p: PT.prog(t, q.s, 0.5), accent: i === c.length - 1 && t > q.s }));
    },
    top: (T, K, t) => PT.captions(K, t),
  };
})();
