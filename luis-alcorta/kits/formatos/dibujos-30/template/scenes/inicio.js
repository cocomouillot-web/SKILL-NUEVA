/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the 1930s cartoon format. They prove the kit runs with any script; they are a skeleton: write this reel's own
// short with the cast, props and gags it needs. Screen space (draw in back()). top() = D30.top (intertitle captions + old film).
(() => {
  const b0 = CUT_B, END = DUR_END();
  const iB = Math.max(1, WORDS.findIndex(w => w.s >= b0)), s0 = SENTENCES.length ? SENTENCES[0].i1 : iB - 1, kw = keyWordIdx(0, Math.max(0, Math.min(iB - 1, s0))), T_K = wi(kw);
  cue(0.05, 'whoosh', -8); cue(T_K, 'pop', -2); cue(b0 - 0.35, 'whoosh', -4);
  const top = (T, K, t) => D30.top(K, t);
  const wv = (K, t, fn) => { const [dx, dy] = D30.weave(t); K.save(); K.translate(dx, dy); fn(); K.restore(); };
  // 1 · stage + spotlight: the bean dances in, the hook's key word pops on a burst
  SC.abertura = { noHeadline: () => true, top, back(T, K, t) { wv(K, t, () => {
    D30.bg.stage(K, t);
    const x = Math.min(540, -200 + t * 900);
    D30.char(K, 'bean', x, 1560, 1.05, { t, pose: x < 540 ? 'walk' : t > T_K ? 'cheer' : 'wave', expr: t > T_K ? 'shock' : 'happy', talk: D30.talk(t, 0, iB) });
    D30.marks.bang(K, cleanWord(kw).toUpperCase(), 540, 640, { t, t0: T_K, hold: 99, r: 200 });
    D30.marks.notes(K, 760, 1100, t, 3);
    D30.iris(K, t, b0, 540, 1000);
  }); } };
  // 2 · hills: the kettle and the clock; each clause's key word goes up on a wooden sign
  const CL = clauses(b0, END).slice(0, 3);
  CL.forEach(q => cue(wi(q.key), 'pop', -4));
  SC.morro = { noHeadline: () => true, top, back(T, K, t) { wv(K, t, () => {
    D30.bg.hills(K, t, {});
    let cur = null; CL.forEach(q => { if (t >= wi(q.key) - 0.1) cur = q; });
    if (cur) D30.sign(K, cleanWord(cur.key).toUpperCase(), 540, 1180, { t, t0: wi(cur.key) - 0.1, w: 520 });
    D30.char(K, 'kettle', 250, 1720, 0.8, { t, pose: cur ? 'point' : 'idle', at: [540, 1060], talk: D30.talk(t), expr: 'happy' });
    D30.char(K, 'clock', 820, 1720, 0.75, { t, pose: 'dance', flip: true });
    D30.iris(K, t, b0, 540, 1000);
  }); } };
})();
