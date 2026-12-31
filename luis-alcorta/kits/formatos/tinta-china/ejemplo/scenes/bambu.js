/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O bambu chinês" · test reel for the ink-and-brush format. Every stroke is laid on its word.
(() => {
  const P_ = TC.pal, w = (word, from, fb) => wordAt(word, from, 1, fb), S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 5));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, END = DUR_END();
  const GY = 1180;                                             // the ground line (scene y)
  const ground = (K, t, p) => { TC.brush(K, [[-80, GY + 6], [300, GY - 4], [700, GY + 4], [1160, GY - 6]], { w: 16, p, dry: 0.4, seed: 2, taper: [0.03, 0.2], end: 0.4 }); TC.wash(K, [[-60, GY], [1140, GY - 10], [1140, GY + 70], [-60, GY + 80]], { tone: 0.12 * p, soft: 18 }); };
  const sprout = (K, t, x, s, p) => { TC.brush(K, [[x, GY], [x + 2, GY - 40 * s], [x - 2, GY - 80 * s]], { w: 10 * s, p, seed: 4 }); if (p > 0.6) { TC.leaf(K, x - 2, GY - 70 * s, 70 * s, -150 + TC.sway(t, 1, 5), { p: cl((p - 0.6) * 2.5), w: 18 * s }); TC.leaf(K, x, GY - 76 * s, 64 * s, -35 + TC.sway(t, 2, 5), { p: cl((p - 0.7) * 3), w: 16 * s }); } };
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // ═════ 01 · anos [0 → C1] "O bambu chinês passa cinco anos sem crescer quase nada." ═════
  const T_BAM = w('bambu', 0, 0.3), T_CIN = w('cinco', 0, 1.6), T_ANO = w('anos', T_CIN, 2.0), T_NAD = w('nada', T_ANO, 3.2);
  const TALLY = [0, 1, 2, 3, 4].map(i => T_CIN + i * Math.max(0.12, (T_ANO - T_CIN + 0.5) / 5));
  TALLY.forEach((tt, i) => cue(tt, 'tick', -10)); cue(T_NAD, 'thud', -8);
  SC.anos = {
    noHeadline: () => true,
    back: (T, K, t) => TC.bg.paper(K, t),
    cam: t => ({ x: 0, y: 0, z: 1.02 + 0.03 * clamp(t / 3.5) }),
    draw(T, K, t) {
      TC.mountains(K, 1000, { p: TC.draw(t, 0, 1.2) });
      TC.sun(K, 790, 650, 92, { p: TC.pop(t, 0.3) });
      ground(K, t, TC.draw(t, 0.1, 0.7));
      sprout(K, t, 540, 1.1, TC.draw(t, T_BAM, 0.8));
      // five years: five brush marks, the fifth across
      TALLY.forEach((tt, i) => { const x = 170 + i * 52; if (i < 4) TC.brush(K, [[x, 1330], [x + 4, 1400], [x + 2, 1470]], { w: 18, p: TC.draw(t, tt, 0.18), seed: 10 + i, dry: 0.3 }); else TC.brush(K, [[140, 1440], [270, 1400], [380, 1360]], { w: 16, p: TC.draw(t, tt, 0.2), seed: 15, dry: 0.4 }); });
      // "quase nada": a tiny drop of ink falls by the sprout
      if (t > T_NAD - 0.05) TC.splat(K, 620, GY - 30, { p: TC.draw(t, T_NAD - 0.05, 0.3), n: 9, r: 50, size: 9, seed: 21 });
      TC.bird(K, 260 + (t * 70) % 900, 560 + Math.sin(t * 1.3) * 20, 0.7, { t, p: TC.draw(t, 1.0, 0.4) });
    },
    top: (T, K, t) => TC.captions(K, t),
  };
  // ═════ 02 · raizes [C1 → C2] "Por baixo da terra, ele cria raízes." — the camera drops below the ground ═════
  const T_BAI = w('baixo', C1, C1 + 0.3), T_TER = w('terra', C1, C1 + 0.8), T_RAI = w('raízes', C1, C1 + 1.6);
  cue(T_RAI, 'swoosh', -6); kick(T_RAI + 0.05, 0.4, 0.3);
  const R0 = [540, GY + 10];
  const ROOTS = (() => { const out = [], Rg = (n => { let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(77);
    const grow = (x, y, ang, len, depth, t0) => { const pts = [[x, y]]; let a = ang, px = x, py = y; for (let k = 0; k < 8; k++) { a += (Rg() - 0.5) * 18; px += Math.cos(a * Math.PI / 180) * len / 8; py += Math.sin(a * Math.PI / 180) * len / 8; pts.push([px, py]); } out.push({ pts, depth, t0 }); if (depth < 3) for (let b = 0; b < 2; b++) { const k = 3 + Math.floor(Rg() * 4); grow(pts[k][0], pts[k][1], a + (b ? 1 : -1) * (25 + Rg() * 30), len * 0.6, depth + 1, t0 + 0.18 + depth * 0.12); } };
    [[100, 330], [80, 300], [60, 260], [120, 280], [140, 320]].forEach(([ang, len], i) => grow(R0[0], R0[1], ang, len, 0, i * 0.1)); return out; })();
  SC.raizes = {
    noHeadline: () => true,
    back: (T, K, t) => TC.bg.paper(K, t),
    cam: t => { const u = clamp((t - C1) / 0.9), k = u * u * (3 - 2 * u), out = 1 - clamp((t - (C2 - 0.4)) / 0.4); return { x: 0, y: -260 * k * out, z: 1 + 0.04 * k * out }; },
    draw(T, K, t) {
      TC.mountains(K, 1000, { p: 1 });
      ground(K, t, 1);
      TC.wash(K, [[-60, GY + 20], [1140, GY + 10], [1140, 2300], [-60, 2300]], { tone: 0.1 * TC.draw(t, T_BAI, 0.6), soft: 30 });
      sprout(K, t, 540, 1.1, 1);
      const base = T_BAI - 0.1;
      ROOTS.forEach((r, i) => TC.brush(K, r.pts, { w: [16, 10, 6, 4][r.depth], p: TC.draw(t, base + r.t0, 0.9), dry: 0.5, seed: 30 + i, taper: [0.02, 0.6], a: 0.88 }));
      if (t > T_RAI) TC.splat(K, 540, GY + 260, { p: TC.draw(t, T_RAI, 0.3), n: 14, r: 240, size: 10, seed: 41 });
    },
    top: (T, K, t) => TC.captions(K, t),
  };
  // ═════ 03 · sobe [C2 → C3] "Depois, em seis semanas, sobe mais de vinte metros." — the stalks shoot up, the camera rides along ═════
  const T_SEI = w('seis', C2, C2 + 0.6), T_SOB = w('sobe', C2, C2 + 1.4), T_VIN = w('vinte', T_SOB, C2 + 2.0), T_MET = w('metros', T_VIN, C2 + 2.4);
  TC.inkAt(C3, { x: 540, y: 820 });
  cue(T_SOB, 'riser', -6); kick(T_VIN + 0.05, 0.6, 0.4);
  const WEEKS = [0, 1, 2, 3, 4, 5].map(i => T_SEI + i * 0.07);
  const grow = t => clamp((t - T_SOB + 0.1) / Math.max(0.6, T_MET - T_SOB + 0.5));
  SC.sobe = {
    noHeadline: () => true,
    back: (T, K, t) => TC.bg.paper(K, t),
    cam: t => { const g = grow(t); return { x: 0, y: 140 * (1 - g) - 60 * g, z: 1.05 - 0.07 * g }; },
    draw(T, K, t) {
      const g = grow(t), gE = 1 - Math.pow(1 - g, 2.2);
      TC.mountains(K, 1000, { p: 1 });
      ground(K, t, 1);
      // six weeks: six small moons along the top
      WEEKS.forEach((tt, i) => { const k = TC.draw(t, tt, 0.2); if (k > 0) TC.moon(K, 210 + i * 132, 600, 32, { p: k, tone: 0.22 }); });
      // three stalks shoot up, leaves open as they pass
      [[440, 1, 0], [600, 0.82, 1], [330, 0.66, 2]].forEach(([x, hk, i]) => TC.bamboo(K, x, GY, GY - (720 * hk) * gE - 40, { p: clamp(gE * 1.15 - i * 0.08), t, segs: 6 - i, w: 34 - i * 5, leaves: [[2, -150, 140], [3, -30, 150], [4, -160, 130], [5, -20, 120]] }));
      // the height mark: a dry vertical stroke with ticks, "20 m"
      if (t > T_VIN - 0.1) { const k = TC.draw(t, T_VIN - 0.1, 0.5); TC.brush(K, [[860, GY], [866, GY - 400], [862, GY - 760]], { w: 10, p: k, dry: 0.3, seed: 60 }); for (let j = 0; j < 6; j++) TC.brush(K, [[846, GY - j * 150], [884, GY - j * 150 - 4]], { w: 7, p: clamp(k * 6 - j), seed: 61 + j }); TC.seal(K, 900, GY - 820, 96, { p: clamp((t - T_MET) / 0.3), text: '20 m', seed: 9 }); }
    },
    top: (T, K, t) => TC.captions(K, t),
  };
  // ═════ 04 · preparo [C3 → END] "Não era lentidão. Era preparo." — the enso, a stalk inside it, and the seal ═════
  const T_LEN = w('lentidão', C3, C3 + 0.6), T_PRE = w('preparo', C3, C3 + 1.6);
  cue(T_PRE, 'stamp', -2); kick(T_PRE + 0.05, 0.8, 0.5);
  SC.preparo = {
    noHeadline: () => true,
    back: (T, K, t) => TC.bg.paper(K, t),
    cam: t => ({ x: 0, y: 0, z: 1 + 0.04 * clamp((t - C3) / 2.5) }),
    draw(T, K, t) {
      TC.sun(K, 690, 760, 120, { p: TC.pop(t, C3 + 0.6) });
      TC.enso(K, 540, 900, 330, { p: TC.draw(t, C3 + 0.15, 1.0), seed: 3, w: 64 });
      TC.bamboo(K, 500, 1180, 650, { p: TC.draw(t, T_LEN - 0.1, 0.9), t, segs: 4, w: 30, leaves: [[1, -160, 150], [2, -20, 160], [3, -150, 130]] });
      TC.branch(K, [[1120, 520], [960, 600], [820, 580]], { p: TC.draw(t, T_LEN, 0.6), blossoms: [[0.35, 22], [0.7, 26], [1, 18]], bloomP: TC.draw(t, T_PRE - 0.2, 0.6) });
      if (t > T_PRE) TC.splat(K, 760, 1180, { p: TC.draw(t, T_PRE, 0.25), n: 16, r: 90, size: 12, seed: 71 });
      TC.seal(K, 790, 1210, 120, { p: clamp((t - T_PRE) / 0.3), seed: 11 });
    },
    top: (T, K, t) => TC.captions(K, t),
  };
})();
