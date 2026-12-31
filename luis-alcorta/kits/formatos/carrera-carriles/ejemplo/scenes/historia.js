/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Três pessoas começam a aprender violão no mesmo dia." Each lane is one way of learning; the counter is the day of the year.
// Pressa sprints and sits down tired, Perfeição trips on the first hard chord, Constância jogs slowly and is the only one to finish.
(() => {
  const T_PRESSA = wordAt('Pressa', 0, 1, frac(0.2)), T_CINCO = wordAt('cinco', T_PRESSA, 1, T_PRESSA + 0.8);
  const T_CANSOU = wordAt('cansou', T_PRESSA, 1, frac(0.38));
  const T_PERF = wordAt('Perfeição', T_CANSOU, 1, frac(0.43)), T_PERFEITA = wordAt('perfeita', T_PERF, 1, T_PERF + 1.6);
  const T_TRAVA = wordAt('trava', T_PERF, 1, frac(0.54)), T_DIFICIL = wordAt('difícil', T_TRAVA, 1, T_TRAVA + 1.5);
  const T_CONST = wordAt('Constância', T_TRAVA, 1, frac(0.66)), T_QUINZE = wordAt('quinze', T_CONST, 1, T_CONST + 1.2);
  const T_FIM = wordAt('fim', T_CONST, 1, frac(0.82)), T_CHEGOU = wordAt('chegou', T_FIM, 1, frac(0.92));
  const T_DEVAGAR = wordAt('Devagar', T_CHEGOU, 1, VO_END - 1.2);

  const PRESSA = { label: 'PRESSA', col: CR.C.red, biomes: ['city', 'bridge', 'forest'], seg: 3600,
    keys: [[0, 'run', 1], [T_PRESSA + 0.1, 'sprint', 1.55], [T_CANSOU, 'tired', 0.4], [T_CANSOU + 0.85, 'kneel', 0], [T_PERF + 0.6, 'sit', 0]],
    bubble: [[T_CINCO, T_CANSOU - 0.2, '5h'], [T_CANSOU + 0.15, T_PERF + 0.4, '...']],
    result: { t0: T_CANSOU + 0.9, text: 'CANSOU', col: CR.C.red } };
  const PERF = { label: 'PERFEIÇÃO', col: CR.C.violet, biomes: ['track', 'city', 'forest'], seg: 3200,
    keys: [[0, 'run', 1], [T_PERFEITA, 'walk', 0.35], [T_TRAVA, 'fall', 0], [T_TRAVA + 0.8, 'down', 0]],
    bubble: [[T_PERF + 0.2, T_TRAVA - 0.1, '♪?'], [T_DIFICIL, T_CONST - 0.1, '?!']],
    result: { t0: T_DIFICIL + 0.1, text: 'TRAVOU', col: CR.C.violet } };
  const CONST = { label: 'CONSTÂNCIA', col: CR.C.cyan, biomes: ['track', 'city', 'bridge', 'forest', 'desert', 'stadium'], seg: 2700,
    keys: [[0, 'run', 0.78], [T_CHEGOU + 0.12, 'cheer', 0]], finish: T_CHEGOU,
    bubble: [[T_QUINZE, T_FIM - 0.1, '15 min']],
    result: { t0: T_CHEGOU + 0.25, text: 'CHEGOU', col: CR.C.green } };

  const RACE = {
    lanes: [PRESSA, PERF, CONST],
    unit: 'DIA', kicker: ['APRENDENDO', 'VIOLÃO'], max: 365,
    km: t => CR.ramp(t, [[0, 1], [T_PRESSA, 6], [T_CANSOU, 14], [T_TRAVA, 40], [T_CONST, 70], [T_CHEGOU, 365]], x => x),
    enter: -0.25,
    focus: t => t >= T_PRESSA - 0.2 && t < T_PERF - 0.3 ? 0 : t >= T_PERF - 0.3 && t < T_CONST - 0.3 ? 1 : t >= T_CONST - 0.3 && t < T_CHEGOU + 1.2 ? 2 : -1,
    weights: t => [CR.ramp(t, [[T_FIM, 1], [T_FIM + 0.6, 0.62]]), CR.ramp(t, [[T_FIM, 1], [T_FIM + 0.6, 0.62]]), CR.ramp(t, [[T_FIM, 1], [T_FIM + 0.6, 1.9]])],
    shake: t => CR.jolt(t, T_TRAVA + 0.58, 12) + CR.jolt(t, T_CANSOU + 0.9, 6),
    plate: [{ t0: T_DEVAGAR - 0.1, lines: ['Devagar', 'também chega.'], y: 760, size: 74 }],
  };
  CR.capHide = t => t > T_DEVAGAR - 0.15;     // the plate says the last line

  cue(0.02, 'whoosh', -4);
  cue(T_PRESSA + 0.1, 'riser', -8); cue(T_CANSOU + 0.9, 'stamp', -4);
  cue(T_TRAVA + 0.55, 'thud', -1); cue(T_DIFICIL + 0.1, 'stamp', -4);
  cue(T_CHEGOU, 'ding', -2); cue(T_CHEGOU + 0.25, 'stamp', -3); cue(T_DEVAGAR, 'impact', -6);

  const back = (T, K, t) => CR.race(K, t, RACE);
  for (const key of ['largada', 'pressa', 'perfeicao', 'constancia', 'final']) SC[key] = { noHeadline: () => true, back };
})();
