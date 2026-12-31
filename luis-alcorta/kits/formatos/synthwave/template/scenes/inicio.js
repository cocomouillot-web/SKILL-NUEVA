/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the synthwave format. They prove the kit runs with any script. They are a skeleton: invent this reel's own props.
// Everything is drawn from back() in SCREEN space. Captions come from SY.stage. Key content between y 470 and 1480, x 60..1020.
(() => {
  const a0 = 0, b0 = CUT_B;
  // the n strongest words spoken in [t0, t1): numbers first, then the longest non-stop words, at least 0.35 s apart, in time order
  const kw = (t0, t1, n) => {
    const c = [];
    for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], k = cleanWord(i); if (w.s < t0 || w.s >= t1 - 0.15 || isStopWord(w.w) || (k.length < 4 && !/\d/.test(k))) continue; c.push({ i, t: w.s, s: k.toUpperCase(), sc: (/\d/.test(k) ? 100 : 0) + k.length }); }
    c.sort((a, b) => b.sc - a.sc || a.t - b.t); const out = [];
    for (const q of c) { if (out.length >= n) break; if (out.every(o => Math.abs(o.t - q.t) > 0.35)) out.push(q); }
    return out.sort((a, b) => a.t - b.t);
  };
  const A = kw(a0, b0, 3);
  while (A.length < 3) A.push({ i: 0, t: a0 + 0.5 + A.length * 0.6, s: '' });
  const WARP = t => SY.warp(t, [b0]);
  cue(0.02, 'riser', -6); cue(A[0].t, 'shimmer', -6); cue(A[1].t, 'pop', -6); cue(A[2].t, 'pop', -6);

  SC.horizonte = {
    noHeadline: () => true,
    back: (T, K, t) => SY.stage(K, t, { sky: 'dusk', palms: true, warp: WARP(t), cam: { z: 1.05 - 0.05 * SY.prog(t, 0, 2.5) } }, c => {
      // first key word in chrome, big, with a shine passing over it
      const s = A[0].s || '';
      if (s) SY.chrome(c, s, 540, 640, SY.fit(s, 210, 900, { font: 'anton' }), { pop: SY.pop(t, A[0].t - 0.05), shine: SY.prog(t, A[0].t + 0.2, 0.9) });
      // two wireframe solids on the next key words
      SY.wire(c, 'gem', 290, 930, 120, { ry: t * 0.9, rx: 0.35, col: SY.C.cyan, reveal: SY.prog(t, A[1].t, 0.5) });
      SY.wire(c, 'cube', 790, 930, 95, { ry: -t * 0.7, rx: t * 0.4, col: SY.C.pink, reveal: SY.prog(t, A[2].t, 0.5) });
      if (A[1].s) SY.text(c, A[1].s, 290, 1110, SY.fit(A[1].s, 70, 420), SY.C.cyan, { on: SY.flick(t, A[1].t, 1) });
      if (A[2].s) SY.text(c, A[2].s, 790, 1110, SY.fit(A[2].s, 70, 420), SY.C.pink, { on: SY.flick(t, A[2].t, 2) });
      // the car drives toward the horizon
      const u = SY.prog(t, 0, Math.max(1, b0)), s2 = 1 - 0.55 * u;
      SY.car(c, 540, 1560 - 220 * u, s2, t);
    }),
  };

  const R = kw(b0, DUR_END(), 3);
  R.forEach(k => cue(k.t, 'click', -6));
  SC.painel = {
    noHeadline: () => true,
    back: (T, K, t) => SY.stage(K, t, { sky: 'night', speed: 1.6, warp: WARP(t), cam: { x: SY.slide(t, b0, null), z: 1 + 0.03 * SY.prog(t, b0, 4) } }, c => {
      const hB = 120 + Math.max(1, R.length) * 170;
      SY.panel(c, 540, 560 + hB / 2, 900, hB, { label: 'TOP 3', open: SY.prog(t, b0 + 0.05, 0.35) });
      R.forEach((k, i) => {
        const y = 660 + i * 170, on = SY.flick(t, k.t, 10 + i), col = [SY.C.cyan, SY.C.yellow, SY.C.pink][i];
        SY.circle(c, 190, y, 48, col, { on, w: 5 }); SY.text(c, String(i + 1), 190, y + 2, 64, col, { on, font: 'anton' });
        if (k.s) SY.text(c, k.s.slice(0, 14), 270, y, SY.fit(k.s.slice(0, 14), 84, 620), SY.C.white, { on, align: 'left' });
      });
      SY.wire(c, 'sphere', 540, 1300, 150, { ry: t * 0.6, rx: 0.4, col: SY.C.purple, col2: '#3a1470' });
    }),
  };
})();
