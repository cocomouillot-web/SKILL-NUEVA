/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the carrera-carriles format. They prove the kit runs with any script: three lanes labelled with the
// script's strongest words, one keeps going, one gets tired and sits, one falls. A skeleton: give each lane THIS script's option.
(() => {
  // the n strongest words of the script: numbers first, then the longest non-stop words, in time order
  const kw = n => {
    const c = [];
    for (let i = 0; i < WORDS.length; i++) { const k = cleanWord(i); if (isStopWord(WORDS[i].w) || (k.length < 4 && !/\d/.test(k))) continue; c.push({ i, t: WORDS[i].s, s: k.toUpperCase().slice(0, 12), sc: (/\d/.test(k) ? 100 : 0) + k.length }); }
    c.sort((a, b) => b.sc - a.sc || a.t - b.t); const out = [];
    for (const q of c) { if (out.length >= n) break; if (!out.some(o => o.s === q.s)) out.push(q); }
    return out.sort((a, b) => a.t - b.t);
  };
  const A = kw(3); while (A.length < 3) A.push({ s: ['A', 'B', 'C'][A.length], t: frac(0.2 + A.length * 0.2) });
  const END = VO_END, T1 = frac(0.35), T2 = frac(0.6), T3 = Math.max(T2 + 1, END - 1.2);
  const RACE = {
    km: t => CR.ramp(t, [[0, 0], [END, 42]], x => x), max: 42,
    enter: -0.2,
    lanes: [
      { label: A[0].s, col: CR.C.cyan, biomes: ['track', 'city', 'bridge'], keys: [[0, 'run', 1], [T1, 'tired', 0.45], [T2, 'sit', 0]], bubble: [[T1 + 0.3, T2, '...']] },
      { label: A[1].s, col: CR.C.amber, biomes: ['track', 'city', 'forest', 'desert', 'stadium'], keys: [[0, 'run', 1]], finish: T3, seg: 3000 },
      { label: A[2].s, col: CR.C.red, biomes: ['track', 'bridge', 'forest'], keys: [[0, 'sprint', 1.3], [T2, 'fall', 0], [T2 + 0.8, 'down', 0]] },
    ],
  };
  RACE.lanes[1].keys.push([T3 + 0.1, 'cheer', 0]);
  RACE.shake = t => CR.jolt(t, T2 + 0.55, 10);
  cue(T2 + 0.5, 'thud', -2); cue(T3, 'ding', -3); cue(T1, 'swoosh', -6);
  SC.largada = { noHeadline: () => true, back: (T, K, t) => CR.race(K, t, RACE) };
  SC.final = { noHeadline: () => true, back: (T, K, t) => CR.race(K, t, RACE) };
})();
