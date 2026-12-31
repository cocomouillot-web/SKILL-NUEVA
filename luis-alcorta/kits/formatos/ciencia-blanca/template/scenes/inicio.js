/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the ciencia-blanca format. They prove the kit runs with any script. They are a skeleton: invent this reel's own
// study, data cards and poses. Everything is drawn from back() in SCREEN space; the header and captions come from CB.stage.
// Content between y 580 and the floor (1430), x 60..1020. Set the header for THIS reel's study (source, year, length).
(() => {
  CB.head = { kicker: ['CORPO', 'EM DADOS'], study: 'Estudo · ano · duração' };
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
  const curlP = (t, per = 1.05) => { const u = (t / per) % 1; return u < 0.45 ? Math.sin(u / 0.45 * Math.PI / 2) : Math.cos((u - 0.45) / 0.55 * Math.PI / 2); };
  cue(0.03, 'pop', -6); cue(A[1].t, 'swoosh', -6); cue(A[2].t + 0.02, 'stamp', -3);

  SC.treino = {
    noHeadline: () => true,
    back: (T, K, t) => CB.stage(K, t, { tag: (A[0].s || 'ESTUDO').slice(0, 14), cam: { z: 1.02 + 0.04 * Math.min(1, t / b0) + CB.kick(t, [A[1].t, A[2].t + 0.02], 0.05) } }, (K, t) => {
      const p = curlP(t);
      CB.athlete(K, 300, CB.FLOOR, 1, { who: 'A', pose: 'curl', p, hold: 'N', face: p > 0.5 ? 'grin' : 'focus', glow: 0.5 + 0.5 * p, sweat: 1, effort: p, t });
      const n = Math.max(1, Math.min(6, Math.floor(t / 1.05 + 0.55)));
      CB.counter(K, 790, 680, n, 6, 'REPS', { a: CB.pop(t, 0.05) });
      CB.stairs(K, 600, CB.FLOOR, [1, 2, 3, 4, 5], { unit: 56, base: 40, a: CB.ease(t, A[1].t, 0.6), fill: Math.min(5, (t - A[1].t) * 1.6), hot: Math.min(4, Math.max(0, Math.floor((t - A[1].t) * 1.6))) });
      if (A[1].s) CB.pill(K, A[1].s.slice(0, 14), 790, 860, { a: CB.pop(t, A[1].t), size: 36 });
      if (A[2].s) CB.stamp(K, A[2].s.slice(0, 10), 780, 1020, t - A[2].t - 0.02, { size: 58 });
    }),
  };

  const R = kw(b0, DUR_END(), 3);
  R.forEach(k => cue(k.t, 'pop', -6));
  SC.comparacao = {
    noHeadline: () => true,
    back: (T, K, t) => CB.stage(K, t, { tag: 'RESULTADO', tagT: b0, shift: CB.push(t, b0), cam: { z: 1 + 0.04 * Math.min(1, (t - b0) / 3) + CB.kick(t, R.map(k => k.t), 0.04) } }, (K, t) => {
      const last = R.length ? R[R.length - 1].t : b0 + 1;
      CB.athlete(K, 250, CB.FLOOR, 0.8, { who: 'A', pose: 'rest', hold: 'N', face: 'tired', sweat: 1, t });
      CB.athlete(K, 800, CB.FLOOR, 0.8, { who: 'B', pose: t > last ? 'cheer' : 'stand', face: t > last ? 'happy' : 'smile', glow: t > last ? 1 : 0, t, flip: true });
      CB.battery(K, 250, 660, 0.7 - 0.45 * CB.ease(t, b0 + 0.3, 1.5), { w: 200, a: CB.pop(t, b0 + 0.1) });
      R.forEach((k, i) => { if (k.s) CB.stat(K, 800, 650 + i * 0, k.s.slice(0, 12), '', { a: CB.pop(t, k.t) * (i === R.length - 1 || t < (R[i + 1] || {}).t ? 1 : 0), size: 52, col: [CB.C.green, CB.C.blue, CB.C.purple][i] }); });
    }),
  };
})();
