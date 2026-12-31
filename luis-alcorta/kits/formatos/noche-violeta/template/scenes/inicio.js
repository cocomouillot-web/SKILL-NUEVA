/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the noche-violeta format. They prove the kit runs with any script. They are a skeleton: invent this reel's own objects.
// Everything is drawn from back() in SCREEN space. Captions come from NV.stage. Key content between y 470 and 1480, x 60..1020.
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
  cue(0.02, 'shimmer', -6); cue(A[1].t, 'pop', -6); cue(A[2].t, 'ding', -6);

  SC.quarto = {
    noHeadline: () => true,
    back: (T, K, t) => NV.stage(K, t, { sky: 'violet', halo: { x: 540, y: 800, r: 460 }, cam: { z: 1 + 0.04 * NV.ease(t, 0, b0) } }, (K, t) => {
      NV.desk(K, t, { y: 1440, mug: true, kid: { mood: t > A[2].t ? 'wow' : 'smile', look: [0, -1], glow: '#59c8ff', arms: t > A[2].t ? 'think' : 'down' } });
      NV.at(K, 540, 770 + NV.float(t, 1, 5), 0.9 + 0.1 * NV.pop(t, -0.25, 2.2, 0.55), 0, () => NV.screen(K, 0, 0, 620, 410, (K, x0, y0, w, h) => {
        NV.brain(K, x0 + w / 2, y0 + h / 2 + 10, 0.72, { p: NV.ease(t, 0, Math.max(0.8, A[1].t)), t, star: t > A[1].t ? NV.C.pink : NV.C.yellow });
      }));
      if (A[0].s) NV.pill(K, A[0].s, 540, 500, { p: NV.pop(t, A[0].t), t, size: NV.fit(A[0].s, 46, 760, { weight: 900 }) });
      NV.burst(K, 540, 770, t - A[1].t, { r: 340, n: 12 });
    }),
  };

  const R = kw(b0, DUR_END(), 3);
  R.forEach(k => cue(k.t, 'swoosh', -6));
  const ICONS = ['moon', 'clock', 'question', 'heart', 'bolt'], COLS = [NV.C.gold, NV.C.teal, NV.C.magenta];
  SC.cartas = {
    noHeadline: () => true,
    back: (T, K, t) => NV.stage(K, t, { sky: 'indigo', halo: { x: 540, y: 1000, r: 470, col: '#a9b8ff' }, cam: { z: 1 + 0.03 * NV.ease(t, b0, 3) } }, (K, t) => {
      R.forEach((k, i) => {
        const x = 230 + i * 310, y = 1000 + (i === 1 ? -60 : 40) + NV.float(t, i, 6);
        NV.card(K, x, y, { s: 1.15 * NV.pop(t, b0 - 0.15 + i * 0.08), icon: ICONS[i], col: COLS[i], back: i + 1, flip: NV.ease(t, k.t, 0.35), lift: t > k.t && (i === R.length - 1 || t < R[i + 1].t) ? 1 : 0, rot: (i - 1) * 6, label: k.s.slice(0, 10) });
      });
      const last = R.length ? R[R.length - 1] : null;
      if (last) NV.pill(K, last.s, 540, 560, { p: NV.pop(t, last.t), t, col: 'mint', size: NV.fit(last.s, 46, 760, { weight: 900 }) });
    }),
  };
})();
