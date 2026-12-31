/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Por que o céu é azul?" · test reel for the chalkboard format. Every stroke is cued on a word.
(() => {
  const P_ = GZ.pal, VIO = '#c9a6ff', RAIN = [P_.red, P_.orange, P_.yellow, P_.green, P_.blue, VIO];
  const S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 6));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, C4 = S(4) - 0.08, END = DUR_END();
  const w = (word, from, fb) => wordAt(word, from, 1, fb);
  const dr = GZ.draw, board = (T, K, t) => GZ.bg.board(K, t);
  const push = (a, b) => t => ({ z: 1 + 0.035 * win(t, a + 0.1, b, 1.2, 0.25) });
  GZ.eraseAt(C2); GZ.eraseAt(C4);
  [['azul', 0], ['branca', 0], ['cores', 0], ['espalha', 0], ['vermelho', 0], ['lado', 0], ['tarde', 0], ['laranja', 0]].forEach(([k, f]) => { const i = wordIndex(k, f); if (i >= 0) GZ.capEm[i] = true; });
  // colour words get their own chalk (the key-word colour otherwise rotates)
  const COLW = { azul: P_.blue, vermelho: P_.red, laranja: P_.orange, branca: P_.white, cores: P_.yellow };
  WORDS.forEach((wd, i) => { const c = COLW[cleanWord(i).toLowerCase()]; if (c) { GZ.capCol[i] = c; GZ.capEm[i] = true; } });

  // ── 01 hook: a sky window that turns blue on "azul" ──
  const T_AZ = w('azul', 0, 1.4), T_Q = w('que', 0, 0.3);
  kick(T_AZ + 0.03, 0.7, 0.5); cue(T_AZ, 'pop', -2);
  SC.hook = {
    noHeadline: () => true, back: board, cam: push(0, C1),
    draw(T, K, t) {
      const x0 = 130, y0 = 540, ww = 820, hh = 470, blue = clamp((t - T_AZ) / 0.35);
      if (blue > 0) { GZ.rub(K, [[x0, y0], [x0 + ww, y0], [x0 + ww, y0 + hh], [x0, y0 + hh]], { col: P_.blue, a: 0.32 * blue }); GZ.hatch(K, [[x0 + 10, y0 + 10], [x0 + ww - 10, y0 + 10], [x0 + ww - 10, y0 + hh - 10], [x0 + 10, y0 + hh - 10]], { col: P_.blue, p: blue, gap: 26, lw: 5, a: 0.55, seed: 2 }); }
      GZ.rect(K, x0, y0, ww, hh, { p: dr(t, 0, 0.55), lw: 11, t, seed: 4 });
      GZ.icon(K, 'sun', 790, 690, 0.8, { p: dr(t, 0.35, 0.5), t, col: P_.yellow, seed: 1 });
      GZ.icon(K, 'cloud', 330 + Math.sin(t * 0.8) * 14, 700, 1.1, { p: dr(t, 0.45, 0.5), t, seed: 2 });
      GZ.icon(K, 'cloud', 700 + Math.sin(t * 0.7 + 2) * 12, 880, 0.8, { p: dr(t, 0.6, 0.45), t, seed: 3 });
      if (t > T_AZ) GZ.dust(K, 540, 820, t - T_AZ, { r: 260, n: 18, col: P_.blue });
      const st = GZ.stick(K, 560, 1520, 0.95, { t, p: dr(t, 0.1, 0.7), look: [0.2, -1], armL: 40 + Math.sin(t * 3) * 6, armR: 150, elbowR: 30, point: 'R', mouth: t > T_AZ ? 'wow' : 'flat', brow: t > T_AZ ? 0.8 : 0.3, mark: t > T_Q ? '?' : null, markCol: P_.pink, hair: 'spiky', seed: 2 });
      if (t > T_AZ + 0.1) GZ.write(K, 'AZUL', 330, 940, 130, { p: dr(t, T_AZ + 0.1, 0.4), align: 'center', col: P_.blue, lw: 12, seed: 7, t });
    },
    top: (T, K, t) => GZ.captions(K, t),
  };

  // ── 02 sunlight looks white but carries every colour ──
  const T_LUZ = w('luz', C1, C1 + 0.3), T_BR = w('branca', C1, C1 + 1.5), T_MAS = w('mas', C1, C1 + 2.1), T_TODAS = w('todas', C1, C1 + 2.8), T_CORES = w('cores', C1, C1 + 3.5);
  kick(T_CORES + 0.05, 0.8, 0.6); cue(T_TODAS, 'shimmer', -4); cue(T_LUZ, 'swoosh', -6);
  SC.luz = {
    noHeadline: () => true, back: board, cam: push(C1, C2),
    draw(T, K, t) {
      GZ.icon(K, 'sun', 210, 760, 1.25, { p: dr(t, C1 + 0.02, 0.5), t, col: P_.yellow, seed: 5 });
      const bp = dr(t, T_LUZ, 0.5);
      GZ.line(K, 330, 790, 600, 860, { p: bp, lw: 13, t, seed: 6 }); GZ.line(K, 330, 820, 600, 875, { p: bp, lw: 7, t, seed: 7, a: 0.8 });
      if (t > T_BR) GZ.write(K, 'branca', 470, 750, 64, { p: dr(t, T_BR, 0.4), align: 'center', seed: 8, t });
      // prism
      const pr = dr(t, T_MAS, 0.45);
      GZ.poly(K, [[640, 700], [540, 980], [740, 980]], { p: pr, lw: 11, t, seed: 9 });
      if (pr >= 1) GZ.rub(K, [[640, 700], [540, 980], [740, 980]], { a: 0.12 });
      // the fan of colours, one stroke per colour, staggered on "todas as cores"
      RAIN.forEach((col, i) => { const t0 = T_TODAS + i * (T_CORES - T_TODAS + 0.3) / 6; if (t < t0) return; const ye = 610 + i * 105 + Math.sin(t * 2 + i) * 4; GZ.line(K, 690, 845 + i * 6, 1010, ye, { p: dr(t, t0, 0.35), col, lw: 14, t, seed: 10 + i }); });
      if (t > T_CORES) GZ.dust(K, 900, 860, t - T_CORES, { r: 200, n: 18, col: P_.yellow });
      GZ.stick(K, 230, 1470, 0.85, { t, p: dr(t, C1 + 0.15, 0.6), armR: 120 + Math.sin(t * 2) * 5, point: 'R', armL: 20, look: [1, -0.4], mouth: t > T_CORES ? 'grin' : 'smile', hair: 'spiky', seed: 2 });
      if (t > T_CORES + 0.1) RAIN.forEach((col, i) => GZ.circle(K, 620 + i * 62, 1260 + Math.sin(t * 3 + i) * 6, 22, 22, { p: dr(t, T_CORES + 0.1 + i * 0.05, 0.25), col, lw: 9, seed: 13 + i, tip: false }));
    },
    top: (T, K, t) => GZ.captions(K, t),
  };

  // ── 03 the air scatters blue far more than red ──
  const T_AR = w('ar', C2, C2 + 1.4), T_AZ2 = w('azul', C2, C2 + 2.1), T_ESP = w('espalha', C2, C2 + 2.7), T_MUI = w('muito', C2, C2 + 3.2), T_VER = w('vermelho', C2, C2 + 4.5);
  kick(T_ESP + 0.05, 0.9, 0.7); cue(T_ESP, 'impact', -4); cue(T_VER, 'swoosh', -6); cue(T_AR, 'pop', -6);
  const MOL = [[560, 880], [790, 740], [720, 1030], [920, 920], [420, 1110], [940, 1140], [620, 640]];
  SC.espalha = {
    noHeadline: () => true, back: board, cam: push(C2, C3),
    draw(T, K, t) {
      GZ.icon(K, 'sun', 150, 640, 0.75, { p: dr(t, C2 + 0.05, 0.4), t, col: P_.yellow, seed: 5 });
      MOL.forEach(([x, y], i) => { const t0 = T_AR - 0.2 + i * 0.07; if (t < t0) return; GZ.circle(K, x + GZ.bob(t, i, 6), y + GZ.bob(t + 1, i + 3, 6), 46, 46, { p: dr(t, t0, 0.3), lw: 9, seed: 20 + i, t }); });
      if (t > T_AR) GZ.write(K, 'ar', 980, 650, 84, { p: dr(t, T_AR, 0.3), align: 'center', seed: 30, t });
      // blue: short wave hits the first molecule, then bounces everywhere
      const bw = dr(t, T_AZ2 - 0.3, 0.45);
      GZ.wave(K, 110, 860, 500, 26, 64, { p: bw, col: P_.blue, lw: 10, phase: -t * 8, t, seed: 31 });
      if (t > T_ESP) for (let i = 0; i < 8; i++) { const a = (i * 45 + 20) * Math.PI / 180, r0 = 62, r1 = 170 + 70 * clamp((t - T_MUI) / 0.4); GZ.arrow(K, 560 + Math.cos(a) * r0, 880 + Math.sin(a) * r0, 560 + Math.cos(a) * r1, 880 + Math.sin(a) * r1, { p: dr(t, T_ESP + i * 0.04, 0.3), col: P_.blue, lw: 9, head: 22, seed: 40 + i, tip: false }); }
      if (t > T_AZ2) GZ.write(K, 'azul', 290, 780, 90, { p: dr(t, T_AZ2, 0.35), align: 'center', col: P_.blue, seed: 32, t });
      // red: long wave goes straight through
      const rw = dr(t, T_VER - 0.25, 0.7);
      GZ.wave(K, 90, 1320, 1000, 44, 280, { p: rw, col: P_.red, lw: 11, phase: -t * 4, t, seed: 33 });
      if (t > T_VER) GZ.write(K, 'vermelho', 700, 1460, 90, { p: dr(t, T_VER, 0.45), align: 'center', col: P_.red, seed: 34, t });
      if (t > T_VER + 0.4) GZ.arrow(K, 880, 1320, 1020, 1320, { p: dr(t, T_VER + 0.4, 0.3), col: P_.red, lw: 9, seed: 35, tip: false });
    },
    top: (T, K, t) => GZ.captions(K, t),
  };

  // ── 04 so blue comes at you from everywhere ──
  const T_VE = w('vê', C3, C3 + 1), T_AZ3 = w('azul', C3, C3 + 1.3), T_TODO = w('todo', C3, C3 + 2), T_LADO = w('lado', C3, C3 + 2.4);
  kick(T_LADO + 0.05, 0.6, 0.4); cue(T_LADO, 'ding', -6);
  SC.lado = {
    noHeadline: () => true, back: board, cam: push(C3, C4),
    draw(T, K, t) {
      const dome = []; for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI; dome.push([540 + Math.cos(a) * 440, 1330 + Math.sin(a) * 700]); }
      const dp = dr(t, C3 + 0.02, 0.6);
      if (t > T_AZ3) GZ.rub(K, dome.concat([[980, 1330], [100, 1330]]), { col: P_.blue, a: 0.25 * clamp((t - T_AZ3) / 0.4) });
      GZ.stroke(K, dome, { p: dp, lw: 11, t, seed: 50 });
      GZ.line(K, 60, 1330, 1020, 1330, { p: dp, lw: 9, t, seed: 51, tip: false });
      const N = 9; for (let i = 0; i < N; i++) { const a = Math.PI + (i + 0.5) / N * Math.PI, sx = 540 + Math.cos(a) * 410, sy = 1330 + Math.sin(a) * 660, t0 = T_AZ3 + i * (T_LADO - T_AZ3 + 0.2) / N; if (t < t0) continue; const hx = 540, hy = 1080; GZ.arrow(K, sx, sy, lerp(sx, hx, 0.62), lerp(sy, hy, 0.62), { p: dr(t, t0, 0.3), col: P_.blue, lw: 9, head: 24, seed: 60 + i, tip: false }); }
      const cheer = clamp((t - T_LADO) / 0.25);
      GZ.stick(K, 540, 1320, 0.62, { t, p: dr(t, C3 + 0.2, 0.5), look: [0, -1], armL: lerp(25, 150, cheer), armR: lerp(25, 150, cheer), elbowL: 10, elbowR: 10, mouth: cheer > 0 ? 'grin' : 'o', jump: cheer > 0 ? Math.max(0, Math.sin((t - T_LADO) * 7)) * 0.25 : 0, hair: 'spiky', seed: 2 });
      if (t > T_VE) GZ.icon(K, 'eye', 860, 1490, 0.75, { p: dr(t, T_VE, 0.4), look: Math.sin(t * 2), t, seed: 70 });
      if (t > T_LADO) GZ.dust(K, 540, 900, t - T_LADO, { r: 300, n: 18, col: P_.blue });
    },
    top: (T, K, t) => GZ.captions(K, t),
  };

  // ── 05 at sunset light crosses more air: the blue is lost, orange is left ──
  const T_TAR = w('tarde', C4, C4 + 1.1), T_ATR = w('atravessa', C4, C4 + 2.3), T_PER = w('perde', C4, C4 + 4.6), T_LAR = w('laranja', C4, C4 + 6);
  kick(T_LAR + 0.05, 1, 0.7); cue(T_LAR, 'impact', -3); cue(T_PER, 'thud', -6); cue(T_ATR, 'riser', -10);
  SC.tarde = {
    noHeadline: () => true, back: board, cam: push(C4, END + 1),
    draw(T, K, t) {
      const earth = [], air = []; for (let i = 0; i <= 50; i++) { const a = -Math.PI / 2 - 0.62 + i / 50 * 1.24; earth.push([540 + Math.cos(a) * 1150, 2400 + Math.sin(a) * 1150]); air.push([540 + Math.cos(a) * 1480, 2400 + Math.sin(a) * 1480]); }
      const sky = clamp((t - T_TAR) / 0.6);
      if (sky > 0) GZ.rub(K, air.concat(earth.slice().reverse()), { col: P_.orange, a: 0.2 * sky });
      GZ.stroke(K, earth, { p: dr(t, C4 + 0.02, 0.5), lw: 12, t, seed: 80 });
      GZ.dashed(K, air, { p: dr(t, C4 + 0.3, 0.5), lw: 7, t, seed: 81, tip: false });
      const sun = [150, 1130 - 40 * sky];
      GZ.icon(K, 'sun', sun[0], sun[1], 1.1, { p: dr(t, C4 + 0.1, 0.4), t, col: P_.orange, seed: 82 });
      // the long path through the air
      const path = []; for (let i = 0; i <= 30; i++) { const u = i / 30; path.push([lerp(270, 800, u), lerp(1110, 1225, u) - Math.sin(u * Math.PI) * 90]); }
      GZ.stroke(K, path, { p: dr(t, T_ATR, 0.9), lw: 12, col: P_.white, t, seed: 83 });
      if (t > T_ATR + 0.3) GZ.write(K, 'mais ar', 560, 870, 92, { p: dr(t, T_ATR + 0.3, 0.45), align: 'center', seed: 84, t });
      // blue escapes early and is crossed out
      if (t > T_PER - 0.5) for (let i = 0; i < 4; i++) { const a = (-120 + i * 40) * Math.PI / 180, x0 = 360 + i * 50, y0 = 1080 - i * 14; GZ.arrow(K, x0, y0, x0 + Math.cos(a) * 120, y0 + Math.sin(a) * 120, { p: dr(t, T_PER - 0.5 + i * 0.06, 0.3), col: P_.blue, lw: 8, head: 20, seed: 90 + i, tip: false }); }
      if (t > T_PER) GZ.cross(K, 330, 880, 70, { p: dr(t, T_PER, 0.3), col: P_.red, lw: 12, t });
      // orange arrives
      if (t > T_LAR - 0.4) GZ.arrow(K, 630, 1175, 790, 1215, { p: dr(t, T_LAR - 0.4, 0.3), col: P_.orange, lw: 13, head: 30, seed: 95, tip: false });
      const happy = t > T_LAR;
      GZ.stick(K, 880, 1268, 0.62, { t, p: dr(t, C4 + 0.4, 0.5), look: [-1, -0.3], armL: happy ? 140 : 20, armR: 20, mouth: happy ? 'grin' : 'smile', hair: 'curly', seed: 9 });
      if (t > T_LAR) { GZ.tag(K, 'LARANJA', 540, 700, 120, { p: dr(t, T_LAR, 0.45), col: P_.orange, box: P_.white, seed: 96, t }); GZ.dust(K, 540, 700, t - T_LAR, { r: 220, n: 18, col: P_.orange }); }
    },
    top: (T, K, t) => GZ.captions(K, t),
  };
})();
