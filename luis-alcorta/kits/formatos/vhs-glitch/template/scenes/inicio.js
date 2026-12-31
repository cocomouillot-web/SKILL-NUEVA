/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the vhs-glitch format. They prove the kit runs with any script. They are a skeleton: invent this reel's own footage.
// Footage is drawn on F (screen coordinates); the stage turns it into tape. Captions come from VH.stage. Key content between y 470 and 1480.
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
  const A = kw(a0, b0, 2);
  while (A.length < 2) A.push({ i: 0, t: a0 + 0.5 + A.length * 0.6, s: '' });
  const GL = t => Math.max(VH.glitch(t, [b0]), ...A.map(k => VH.hit(t, k.t, 0.18) * 0.6));
  cue(0.02, 'click', -6); A.forEach(k => cue(k.t, 'tick', -6));

  SC.fita = {
    noHeadline: () => true,
    back: (T, K, t) => VH.stage(K, t, { glitch: GL(t), osd: { mode: 'PLAY', date: '12 JUN 1995', clock: '16:20', battery: true } }, F => {
      VH.room(F, 'estudio', t, { wall: '#5a6a9a' });
      VH.cassette(F, 540, 900 + Math.sin(t * 1.2) * 10, 1.05, { label: (A[0].s || 'FITA 1').slice(0, 12), rot: -4 + Math.sin(t) * 2 });
      if (A[1].s && t > A[1].t) VH.title(F, A[1].s.slice(0, 12), 540, 1300, 120, { t, wave: 1 });
    }),
  };

  const R = kw(b0, DUR_END(), 2);
  R.forEach(k => cue(k.t, 'pop', -6));
  SC.sala = {
    noHeadline: () => true,
    back: (T, K, t) => VH.stage(K, t, { glitch: VH.glitch(t, [b0]), tracking: 0.3, osd: { mode: 'REC', date: '12 JUN 1995', clock: '16:21' } }, F => {
      VH.room(F, 'sala', t);
      VH.window(F, 640, 520, 300, 360); VH.sofa(F, 540, 1380, 1.1, '#3a5a8a'); VH.lamp(F, 170, 1380, 1);
      VH.person(F, 420, 1430, 0.85, { shirt: VH.C.red, t, wave: R[0] && t > R[0].t ? 1 : 0 });
      VH.person(F, 720, 1440, 0.6, { shirt: VH.C.yellow, hair: '#2a1a0a', t, cheer: R[1] && t > R[1].t ? 1 : 0, jump: R[1] && t > R[1].t ? Math.abs(Math.sin((t - R[1].t) * 8)) * 40 : 0 });
    }),
  };
})();
