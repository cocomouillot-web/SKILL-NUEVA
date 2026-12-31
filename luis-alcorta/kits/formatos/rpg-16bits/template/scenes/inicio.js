/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the rpg-16bits format. They prove the kit runs with any script. They are a skeleton: invent this reel's own quest.
// The pixel world is drawn on P (270 × 480, ×4), the windows on U (screen). Captions are the dialogue window at the top.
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
  const MAP = ['~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~', '::~~~~~~~~~~~~:::', '.::::::~~~::::::.', 'T.,...:::::..,..T', 'T..T..........T.T', 'T...............T', 'T...............T',
    'T.L....I...x..L.T', 'T.,.....=.....,.T', 'Tff.....=.....ffT', 'T.......=.......T', 'T.b..,..=..s..b.T', 'T.......=.......T', 'T..T....=....T..T', 'T.......=.......T', 'T..r....=....c..T', 'TT......=......TT', 'T.,.....=.....,.T', 'T"......=......"T', 'TT,.....=.....,TT', 'TTT.....=.....TTT', 'TTTT....=....TTTT', 'TTTT....=....TTTT', 'TTTTT...=...TTTTT', 'TTTTT...=...TTTTT', 'TTTTT...=...TTTTT', 'TTTTT...=...TTTTT'];
  const TR = t => RP.trans(t, [b0], 'mosaic');
  cue(0.05, 'ding', -8); A.forEach(k => cue(k.t, 'pop', -8));

  SC.mundo = {
    noHeadline: () => true,
    back: (T, K, t) => RP.stage(K, t, Object.assign({ bg: '#58b048' }, TR(t)), (P, t) => {
      RP.map(P, MAP, 0, 0, t);
      const u = RP.prog(t, 0.1, Math.max(1, A[1].t)), hy = 372 - 170 * u;
      RP.hero(P, 136, hy, t, { dir: 'up', moving: u > 0 && u < 1 });
      RP.fx(P, 'sparkle', 184, 150, t, A[0].t);
    }, (U, t) => {
      const items = A.filter(k => k.s).map(k => k.s.slice(0, 16));
      const sel = A.filter(k => k.s && t >= k.t).length - 1;
      if (items.length) RP.menu(U, 120, 1040, 840, items.map((s, i) => ({ label: s, dim: t < A[i].t })), sel, t, { open: RP.prog(t, A[0].t - 0.1, 0.25), title: 'MISSÃO' });
    }),
  };

  const R = kw(b0, DUR_END(), 3);
  R.forEach(k => cue(k.t, 'impact', -6));
  SC.batalha = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const hit = R.reduce((m, k) => Math.max(m, t > k.t && t < k.t + 0.3 ? 1 - (t - k.t) / 0.3 : 0), 0);
      return RP.stage(K, t, Object.assign({ shake: hit * 12 }, TR(t)), (P, t) => {
        RP.battleBg(P, t, { kind: 'field' });
        RP.monster(P, 'golem', 135, 300, t, { scale: 3, hit });
        R.forEach(k => RP.fx(P, 'slash', 135, 230, t, k.t));
      }, (U, t) => {
        R.forEach((k, i) => k.s && RP.dmg(U, k.s.slice(0, 12), 540, 820 + i * 10, t, k.t, { size: 80, col: i === R.length - 1 ? RP.C.yellow : RP.C.white }));
        RP.win(U, 40, 1260, 1000, 220, { open: RP.prog(t, b0 + 0.1, 0.25) });
        RP.text(U, 'HERÓI', 96, 1320, 64); RP.bar(U, 400, 1320, 600, 120 - 20 * R.filter(k => t > k.t).length, 120, { size: 48 });
        RP.bar(U, 400, 1410, 600, 40, 60, { label: 'MP', size: 48 });
      });
    },
  };
})();
