/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the hacker format. They prove the kit runs with any script. They are a skeleton: invent this reel's own screens.
// Everything is drawn from back() in SCREEN space. Captions come from HK.stage (screen y 230-330). Key content y 420..1480, x 70..1010.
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
  const A = kw(a0, b0, 3); while (A.length < 3) A.push({ i: 0, t: a0 + 0.6 + A.length * 0.6, s: 'OK' });
  cue(0.02, 'type', -6); A.forEach(k => cue(k.t, 'click', -6));

  SC.terminal = {
    noHeadline: () => true,
    back: (T, K, t) => HK.stage(K, t, { rain: 0.35, glitch: HK.spike(t, 0, 0.25) + HK.cut(t, [b0]) }, S => {
      const win = HK.window(S, 70, 430, 940, 560, t, { t0: a0 - 0.12, title: 'scan' });
      if (win.p >= 1) HK.lines(S, win.x, win.y, A.map((k, j) => ({ s: `run ${k.s.toLowerCase()} --deep`, t0: k.t - 0.25, prompt: '$ ' })).concat(A.map((k, j) => ({ s: `[ok] ${k.s.toLowerCase()} 0x${HK.hex(j + 3, 6)}`, t0: k.t + 0.15, col: HK.dim }))).sort((p, q) => p.t0 - q.t0), t, { size: 34, max: 9 });
      HK.art(S, 'globe', 90, 1030, 420, 420, { t, cell: 16, reveal: HK.ease(t, a0 + 0.3, 0.8) });
      HK.progress(S, 560, 1100, 440, Math.min(1, Math.max(0, (t - a0) / Math.max(0.5, b0 - a0))), { label: A[0].s.slice(0, 12), t });
      HK.log(S, 560, 1240, 440, 8, t, { seed: 4 });
    }),
  };

  const R = kw(b0, DUR_END(), 3); R.forEach(k => cue(k.t, 'pop', -6));
  SC.diagrama = {
    noHeadline: () => true,
    back: (T, K, t) => HK.stage(K, t, { grid: 1, glitch: HK.cut(t, [b0]) }, S => {
      const pos = [[300, 640], [780, 900], [300, 1160]];
      const nodes = R.map((k, i) => HK.node(S, pos[i][0], pos[i][1], k.s.slice(0, 12) || '?', t, { t0: k.t, hot: i === R.length - 1 && t > k.t + 0.4 }));
      for (let i = 1; i < nodes.length; i++) HK.link(S, nodes[i - 1], nodes[i], t, { t0: R[i].t - 0.15, packets: 3 });
      HK.art(S, 'robot', 660, 1040, 340, 260, { t, cell: 15 });
      const last = R.length ? R[R.length - 1].t + 0.5 : b0 + 1.5;
      HK.alert(S, 540, 1420, 820, 190, R.length ? R[R.length - 1].s.slice(0, 14) : 'OK', t, last, { kind: 'ok', size: 70 });
    }),
  };
})();
