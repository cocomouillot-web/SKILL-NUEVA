/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Toda grande ideia começa pequena" · test reel for the one-line format. One line, eleven shapes, each on its word.
(() => {
  const P_ = LC.pal, w = (word, from, fb) => wordAt(word, from, 1, fb), END = DUR_END();
  const T_IDE = w('ideia', 0, 0.6), T_PEQ = w('pequena', 0, 1.6), T_SEM = w('semente', T_PEQ, 2.4), T_BRO = w('broto', T_SEM, 3.0), T_ARV = w('árvore', T_BRO, 4.2),
    T_CON = w('conversa', T_ARV, 5.2), T_PLA = w('plano', T_CON, 6.0), T_RAB = w('rabisco', T_PLA, 6.8), T_CAS = w('casa', T_RAB, 7.6), T_INT = w('linha', T_CAS, 9.4), T_PRO = w('próximo', T_INT, 11), T_TRA = w('traço', T_PRO, 11.6);
  const vI = wordIndex('vira', T_CON); if (vI > 0) LC.capBreak[vI] = true;   // "Uma conversa" / "vira um plano."
  // the step: a horizon that climbs ONE step, for "só o próximo traço"
  const STEP = [[-220, 1180], [300, 1180], [440, 1180], [440, 880], [560, 880], [1300, 880]];
  const LINE = [
    { t: 0, shape: 'bulb', x: 540, y: 900, s: 3.6, dur: 1.3 },
    { t: T_PEQ - 0.25, dur: 0.75, shape: 'drop', x: 540, y: 1010, s: 1.4 },
    { t: T_SEM - 0.05, dur: 0.75, shape: 'leaf', x: 540, y: 960, s: 2.2, r: 20 },
    { t: T_BRO - 0.25, dur: 0.75, shape: 'sprout', x: 540, y: 960, s: 3.6 },
    { t: T_ARV - 0.25, dur: 0.75, shape: 'tree', x: 540, y: 900, s: 4.2 },
    { t: T_CON - 0.25, dur: 0.75, shape: 'faces', x: 540, y: 920, s: 3.5 },
    { t: T_PLA - 0.25, dur: 0.75, shape: 'stairs', x: 540, y: 930, s: 3.4 },
    { t: T_RAB - 0.25, dur: 0.75, shape: 'spiral', x: 540, y: 920, s: 3.0 },
    { t: T_CAS - 0.25, dur: 0.75, shape: 'house', x: 540, y: 930, s: 3.5 },
    { t: T_INT - 0.2, parts: [['bulb', 230, 740, 1.3], ['sprout', 540, 740, 1.3], ['tree', 850, 700, 1.3], ['house', 850, 1180, 1.25], ['stairs', 540, 1190, 1.25], ['faces', 230, 1180, 1.25]], dur: 1.0 },
    { t: T_PRO - 0.25, dur: 0.75, pts: STEP, dur: 1.0 },
  ];
  LINE.forEach((k, i) => { if (i) cue(k.t, i % 2 ? 'swoosh' : 'whoosh', -10); });
  cue(T_TRA, 'ding', -6);
  // flat colour behind each shape: [t in, t out, x, y, rx, ry, colour, seed]
  const BL = [
    [0.35, T_PEQ, 600, 860, 250, 230, P_.mustard, 1], [T_PEQ, T_BRO, 560, 1030, 120, 110, P_.blue, 2], [T_SEM + 0.2, T_ARV, 600, 900, 240, 220, P_.sage, 3],
    [T_ARV, T_CON, 580, 800, 330, 280, P_.sage, 4], [T_CON, T_PLA, 520, 880, 250, 260, P_.rose, 5], [T_PLA, T_RAB, 600, 960, 260, 210, P_.mustard, 6],
    [T_RAB, T_CAS, 520, 900, 230, 230, P_.blue, 7], [T_CAS, T_INT, 600, 880, 260, 240, P_.terra, 8],
  ];
  const DOTS = [[230, 720, P_.mustard], [540, 730, P_.sage], [850, 660, P_.sage], [230, 1170, P_.rose], [540, 1190, P_.mustard], [850, 1170, P_.terra]];
  function draw(T, K, t) {
    for (const [a, b, x, y, rx, ry, col, sd] of BL) { const p = LC.pop(t, a + 0.15) * (1 - clamp((t - b) / 0.35)); LC.blob(K, x, y, rx, ry, { col, p, t, seed: sd }); }
    if (t > T_INT) DOTS.forEach(([x, y, col], i) => LC.blob(K, x + 34, y - 10, 120, 108, { col, p: LC.pop(t, T_INT + 0.5 + i * 0.12) * (1 - clamp((t - T_PRO) / 0.3)), t, seed: 20 + i }));
    if (t > T_PRO) { const q = LC.pop(t, T_TRA - 0.1, 2.2, 0.4); LC.blob(K, 520, 900, 150 * (1 + 0.04 * Math.sin(t * 4)), 140, { col: P_.terra, p: q, t, seed: 30 }); }
    LC.line(K, t, LINE, { lw: 10 });
    if (t > T_PRO + 0.3) LC.label(K, 'o próximo', 760, 800, 78, { p: clamp((t - T_PRO - 0.3) / 0.4), col: P_.terra });
  }
  // camera: a slow breath on each shape, a pull back for "a linha inteira"
  const camF = t => { const out = clamp((t - T_INT + 0.2) / 0.8) * (1 - clamp((t - T_PRO + 0.1) / 0.5)); return { x: 0, y: -20 * out, z: 1 + 0.025 * Math.sin(t * 0.8) - 0.06 * eoL(out) }; };
  const eoL = u => 1 - Math.pow(1 - u, 3);
  for (const k of ['s0', 's1', 's2', 's3', 's4', 's5']) SC[k] = { noHeadline: () => true, back: (T, K, t) => LC.bg.paper(K, t), cam: camF, draw, top: (T, K, t) => LC.captions(K, t) };
})();
