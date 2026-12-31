/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the contador-cartoon format. They prove the kit runs with any script. They are a skeleton: invent this
// reel's own rooms, props and character moments, one new scene per repetition of the counter (window.CC_COUNT in timeline.js).
// Everything is drawn from back() in SCREEN space with CC.stage. Key content y 600-1450, x 60..1020; feet ≈ 1560.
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
  const A = kw(a0, b0, 2); while (A.length < 2) A.push({ i: 0, t: a0 + 0.6 + A.length * 0.7, s: '' });
  kick(A[1].t + 0.05, 0.7, 0.5); cue(A[0].t, 'pop', -6); cue(A[1].t, 'stamp', -4);

  SC.quarto = {
    noHeadline: () => true,
    cam: t => ({ z: 1.03 + 0.04 * CC.in(t, a0, 2.5) }),
    back: (T, K, t) => CC.stage(K, t, { room: 'night', window: { x: 820, y: 860, w: 260, h: 320 }, bed: { x: 250, w: 520 }, lamp: { x: 930 } }, (K, t) => {
      CC.kid(K, 560, 1560, 1.0, { t, ...CC.pose(t, [[a0, 'idle'], [A[0].t, 'shrug'], [A[1].t, 'point']]), mood: CC.moodAt(t, [[a0, 'smile'], [A[0].t, 'shock'], [A[1].t, 'grin']]) });
      if (A[0].s) CC.bubble(K, 330, 880, A[0].s.slice(0, 14), t - A[0].t, { size: 46, tail: 'br' });
      if (A[1].s) CC.stamp(K, 760, 1200, A[1].s.slice(0, 12), t - A[1].t, { size: 60 });
    }),
  };

  const R = kw(b0, DUR_END(), 3);
  R.forEach(k => cue(k.t, 'tick', -6));
  SC.dados = {
    noHeadline: () => true,
    cam: t => ({ z: 1.0 + 0.04 * CC.in(t, b0, 3) }),
    back: (T, K, t) => CC.stage(K, t, { room: 'deep' }, (K, t) => {
      const k = CC.pop(t, b0 + 0.05);
      K.save(); K.translate(540, 980); K.scale(k, k); CC.scope(K, 0, 0, 330, t, { n: 10 }); K.restore();
      CC.blob(K, 540, 980, 0.8 * CC.pop(t, R[0] ? R[0].t : b0 + 0.5), { kind: 'cell', t, mood: 'happy' });
      if (R.length) CC.big(K, 540, 1420, R[R.length - 1].s.slice(0, 14), 90 * CC.pop(t, R[R.length - 1].t));
    }),
  };
})();
