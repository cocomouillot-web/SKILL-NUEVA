/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the embroidery format. They prove the kit runs with any script. They are a skeleton: stitch this reel's own story.
// Scene space (the engine scales it by 0.88 around the bottom centre). Stitch inside the hoop: BD.HOOP = { cx 540, cy 960, r 520 }.
(() => {
  const b0 = CUT_B, kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  cue(tA, 'pop', -4);
  SC.bastidor_a = {
    noHeadline: () => true,
    back: (T, K, t) => BD.bg(K, t),
    draw(T, K, t) {
      BD.hoop(K, t);
      BD.sun(K, 760, 640, 70, BD.pal.mustard, BD.sew(t, 0, 1.2), t);
      BD.cloud(K, 330, 690, 0.8, BD.sew(t, 0.3, 1.4), { t });
      BD.wave(K, 120, 960, 1230, BD.pal.sky, BD.sew(t, 0.2, 1.6), t, { rows: 3 });
      BD.person(K, 540, 1180, 0.95, { t, p: BD.sew(t, tA - 1.2, 1.6), arms: t > tA ? 'wave' : 'down', key: 'pa' });
      BD.rim(K, t);
    },
    top: (T, K, t) => { BD.captions(K, t); BD.swap(K, t, b0); },
  };
  SC.bastidor_b = {
    noHeadline: () => true,
    back: (T, K, t) => BD.bg(K, t),
    draw(T, K, t) {
      BD.hoop(K, t);
      const c = clauses(b0, DUR_END()).slice(0, 4), cols = [BD.pal.red, BD.pal.plum, BD.pal.coral, BD.pal.sky];
      BD.house(K, 540, 1060, 1.0, BD.sew(t, b0, 1.6), { key: 'hb' });
      c.forEach((q, i) => BD.flower(K, 200 + i * 230, 1380, 0.8, cols[i], BD.sew(t, q.s - 0.2, 1.0), { key: 'fb' + i }));
      BD.rim(K, t);
    },
    top: (T, K, t) => { BD.captions(K, t); BD.swap(K, t, b0); },
  };
})();
