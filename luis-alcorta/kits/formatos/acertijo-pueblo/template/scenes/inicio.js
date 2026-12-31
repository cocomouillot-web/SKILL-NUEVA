/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the acertijo-pueblo format. They prove the kit runs with any script; they are a skeleton, not a riddle.
// Write this reel's own riddle: its containers (AP.puzzle caps), its rules, its moves on the words that say them.
// Everything is drawn from back() in SCREEN space by AP.stage. Key content between y 470 and 1480, x 60..1020.
(() => {
  const CUT = AP_CUT, END = DUR_END();
  // the n strongest words spoken in [t0, t1): numbers first, then the longest non-stop words, at least 0.45 s apart, in time order
  const kw = (t0, t1, n) => {
    const c = [];
    for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], k = cleanWord(i); if (w.s < t0 || w.s >= t1 - 0.1 || isStopWord(w.w) || (k.length < 4 && !/\d/.test(k))) continue; c.push({ i, t: w.s, s: k.toUpperCase(), sc: (/\d/.test(k) ? 100 : 0) + k.length }); }
    c.sort((a, b) => b.sc - a.sc || a.t - b.t); const out = [];
    for (const q of c) { if (out.length >= n) break; if (out.every(o => Math.abs(o.t - q.t) > 0.45)) out.push(q); }
    return out.sort((a, b) => a.t - b.t);
  };
  const A = kw(0.3, CUT - 0.8, 3); while (A.length < 3) A.push({ t: 0.6 + A.length * 0.8, s: '•' });
  const tThink = Math.max(A[2].t + 0.4, CUT - 2.2);
  const M = kw(CUT, END - 0.6, 6); const mt = k => (M[k] ? M[k].t : CUT + 0.3 + k * (END - CUT - 0.8) / 6);
  // a well-known two-jug riddle (5 L and 3 L → 4 L): six moves spread over the solution's strongest words
  const P = AP.puzzle({ caps: [5, 3], xs: [380, 700], steps: [[mt(0), 'fill', 0], [mt(1), 'pour', 0, 1], [mt(2), 'empty', 1], [mt(3), 'pour', 0, 1], [mt(4), 'fill', 0], [mt(5), 'pour', 0, 1]], dur: Math.min(0.9, Math.max(0.5, (mt(5) - mt(0)) / 6 - 0.05)) });
  const tWin = P.steps[5].t + P.steps[5].dur;
  const RULES = A.map(a => ({ t0: a.t, txt: a.s.slice(0, 18) }));
  RULES.forEach(r => cue(r.t0, 'pop', -6)); cue(tWin, 'ding', -2);
  const people = (L, t) => {
    const S = P.at(t), a = S.act, think = t >= tThink && t < CUT;
    AP.kid(L, 215, 1218, 0.95, { t, mood: t > tWin ? 'grin' : think ? 'think' : a ? 'grin' : 'smile', pose: t > tWin ? 'cheer' : think ? 'think' : 'idle', look: [0.6, think ? -1 : 0.3] });
    AP.elder(L, 872, 1218, 0.95, { t, mood: t > tWin ? 'proud' : 'smile', talk: t < tThink ? AP.talk(t) : 0, watch: true, look: [-0.6, 0.2] });
  };
  const front = (L, t) => { AP.jugs(L, t, P, { hot: t => (t > tWin ? [0] : []) }); AP.cat(L, 880, 1730, 0.9, t); };
  SC.enigma = {
    noHeadline: () => true,
    back: (T, K, t) => AP.stage(K, t, {
      cam: AP.shot(t, [[0, { cx: 540, cy: 1000, z: 1.16 }], [A[1].t, { cx: 540, cy: 1030, z: 1.1, glide: 1 }]]),
      dim: AP.win(t, tThink, CUT, 0.3, 0.2), mid: people,
      hud: (K, t) => { AP.rules(K, t, RULES); AP.headline(K, t, 0, A[0].t - 0.1, '5 L + 3 L = 4 L?', null); AP.think(K, t, tThink, 3, { dur: CUT - tThink - 0.1 }); AP.stepsAuto(K, t, P, { t0: 0.2 }); },
    }, front),
  };
  SC.resposta = {
    noHeadline: () => true,
    back: (T, K, t) => AP.stage(K, t, {
      cam: AP.shot(t, [[CUT, { cx: 540, cy: 1120, z: 1.3 }], [tWin, { cx: 540, cy: 1040, z: 1.12 }]]), mid: people,
      hud: (K, t) => { AP.rules(K, t, RULES); AP.badge(K, t, tWin, '4 L!', { y: 600 }); AP.stepsAuto(K, t, P, {}); },
    }, front),
  };
})();
