/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the neon format. They prove the kit runs with any script. They are a skeleton: invent this reel's own signs.
// Everything is drawn from back() in SCREEN space. Captions come from NE.stage. Key content between y 470 and 1480, x 60..1020.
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
  const fitSize = (s, max, w) => NE.fit(s, max, w);
  cue(0.02, 'thud', -4); cue(A[1].t, 'click', -6); cue(A[2].t, 'click', -6);

  SC.letreiro = {
    noHeadline: () => true,
    back: (T, K, t) => NE.stage(K, t, { bg: 'brick', cam: { z: 1.04 - 0.04 * Math.min(1, t / 3), x: Math.sin(t * 0.5) * 6 } }, L => {
      // the hanging sign drops in at frame 0 with the first key word
      NE.hang(L, t, { x: 540, y: 690, w: 820, h: 330, t0: a0 - 0.3 }, L => {
        NE.board(L, 0, 0, 820, 330);
        NE.frame(L, 0, 0, 760, 270, 40, NE.C.cyan, { on: NE.flick(t, a0, 1), double: true, col2: NE.C.purple });
        const s = A[0].s || '•';
        NE.text(L, s, 0, 6, fitSize(s, 150, 640), NE.C.pink, { on: NE.flick(t, a0 + 0.25, 2), t, flickT0: a0 + 0.25 });
      });
      NE.sparks(L, 540, 860, t - (a0 + 0.12), { seed: 3 });
      // second and third key words: small wall signs that flicker on, with an icon each
      [[A[1], 290, 1170, 'star', NE.C.yellow], [A[2], 790, 1170, 'bolt', NE.C.green]].forEach(([k, x, y, ic, col], j) => {
        const on = NE.flick(t, k.t, 10 + j);
        NE.icon(L, ic, x, y - 120, 0.62, col, { on, t, reveal: Math.min(1, (t - k.t) * 3) });
        if (k.s) NE.text(L, k.s, x, y + 30, fitSize(k.s, 84, 400), col, { on, t });
      });
      // marquee bulbs along the bottom and a little walking figure on the floor
      NE.bulbs(L, NE.geo.poly([[120, 1400], [960, 1400]]), t, { on: NE.flick(t, a0 + 0.6, 4) });
      NE.guy(L, 120 + ((t * 120) % 880), 1530, 0.42, { run: t * 7, on: NE.flick(t, a0 + 0.8, 5), col: NE.C.orange });
    }),
  };

  const R = kw(b0, DUR_END(), 3);
  R.forEach(k => cue(k.t, 'pop', -6));
  SC.rua = {
    noHeadline: () => true,
    back: (T, K, t) => NE.stage(K, t, { bg: 'city', rain: 0.7, cam: { x: NE.slide(t, b0, null), z: 1 + 0.03 * Math.min(1, (t - b0) / 4) } }, L => {
      const hB = 120 + Math.max(1, R.length) * 190, yB = 650 + hB / 2;
      NE.board(L, 540, yB, 900, hB + 40, { r: 34 });
      NE.frame(L, 540, yB, 860, hB, 30, NE.C.purple, { on: NE.flick(t, b0 + 0.05, 7) });
      R.forEach((k, i) => {
        const on = NE.flick(t, k.t, 20 + i);
        if (k.s) NE.rank(L, 150, 740 + i * 190, i + 1, k.s.slice(0, 12), [NE.C.cyan, NE.C.yellow, NE.C.pink][i], { on, t });
      });
      const last = R.length ? R[R.length - 1].t : b0 + 1;
      NE.face(L, 880, 520, 0.36, { mood: t > last ? 'wow' : 'smile', t, on: NE.flick(t, b0 + 0.3, 8), col: NE.C.yellow });
      NE.guy(L, 980 - ((t - b0) * 140 % 900), 1530, 0.4, { run: t * 7, flip: -1, on: NE.flick(t, b0 + 0.4, 9), col: NE.C.green });
    }),
  };
})();
