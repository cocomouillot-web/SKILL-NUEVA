/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the one-line format. They prove the kit runs with any script: a skeleton, not a reel.
// The reel is ONE line: LINE holds its shapes; each key morphs the same line into a new shape on its word. Both scenes draw the same
// LINE, so it never lifts across the cut. Invent this script's own shapes (LC.SHAPES, LC.multi, or your own polyline in pts).
(() => {
  const END = DUR_END(), SHAPES = ['bulb', 'sprout', 'faces', 'house', 'heart', 'star'], BLOBS = [LC.pal.mustard, LC.pal.sage, LC.pal.rose, LC.pal.terra, LC.pal.blue, LC.pal.mustard];
  const cls = clauses(0, END).map(q => Object.assign({}, q, { key: LC.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0);
  const picks = [{ t: 0, key: cls[0] ? cls[0].key : 0 }]; cls.slice(1).forEach(q => { if (wi(q.key) - picks[picks.length - 1].t > 1.4 && picks.length < SHAPES.length) picks.push({ t: wi(q.key), key: q.key }); });
  const LINE = picks.map((p, i) => ({ t: i ? p.t - 0.1 : 0, shape: SHAPES[i], x: 540, y: 930, s: i === 0 ? 3.0 : 3.2, dur: i ? 0.9 : 1.3 }));
  LINE.forEach((k, i) => { if (i) cue(k.t, 'swoosh', -10); });
  const draw = (T, K, t) => {
    LINE.forEach((k, i) => { const out = LINE[i + 1] ? LINE[i + 1].t : 1e9, p = LC.pop(t, k.t + 0.2) * (1 - clamp((t - out) / 0.4)); LC.blob(K, 590 + (i % 2 ? -60 : 60), 880, 230, 210, { col: BLOBS[i], p, t, seed: i + 1 }); });
    LC.line(K, t, LINE);
    picks.forEach((p, i) => { const out = picks[i + 1] ? picks[i + 1].t : 1e9; if (t > p.t && t < out) LC.label(K, cleanWord(p.key).toLowerCase(), 540, 1330, 64, { p: clamp((t - p.t - 0.5) / 0.4) * (1 - clamp((t - out + 0.3) / 0.3)) }); });
  };
  const cam = t => ({ x: 0, y: 0, z: 1 + 0.02 * Math.sin(t * 0.5) });
  SC.linha_a = { noHeadline: () => true, back: (T, K, t) => LC.bg.paper(K, t), cam, draw, top: (T, K, t) => LC.captions(K, t) };
  SC.linha_b = { noHeadline: () => true, back: (T, K, t) => LC.bg.paper(K, t), cam, draw, top: (T, K, t) => LC.captions(K, t) };
})();
