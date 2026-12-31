/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "A curva do esquecimento" · test reel for the whiteboard format. Every stroke is cued on a word.
(() => {
  PB.capStyle.maxWords = 6;                       // longer caption lines for this reel
  const P_ = PB.pal, S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 6));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C4 = S(4) - 0.08, END = DUR_END();
  const w = (word, from, fb) => wordAt(word, from, 1, fb);
  // ── chart geometry shared by three scenes ──
  const X0 = 170, Y0 = 1290, CW = 790, CH = 600, cx = u => X0 + u * CW, cy = v => Y0 - v * CH;
  const R1 = 0.2, R2 = 0.45, R3 = 0.75;
  const plain = u => 0.12 + 0.88 * Math.exp(-4 * u);
  const saw = u => u < R1 ? plain(u) : u < R2 ? 0.35 + 0.65 * Math.exp(-2.2 * (u - R1)) : u < R3 ? 0.6 + 0.4 * Math.exp(-1.2 * (u - R2)) : 0.82 + 0.18 * Math.exp(-0.6 * (u - R3));
  function sawPts(uEnd) { const pts = []; let prev = null; for (let i = 0; i <= 120; i++) { const u = i / 120 * uEnd; for (const r of [R1, R2, R3]) if (prev !== null && prev < r && u >= r) { pts.push([cx(r), cy(saw(r - 1e-4))]); pts.push([cx(r), cy(1)]); } pts.push([cx(u), cy(saw(u))]); prev = u; } return pts; }
  function chart(K, t, p0, o = {}) {
    PB.axes(K, X0, Y0, CW + 40, CH + 60, { p: o.axesP ?? 1, seed: 3, col: P_.black, tip: o.tip });
    PB.write(K, 'memória', X0 + 24, Y0 - CH - 20, 54, { p: o.labP ?? 1, col: P_.blue, seed: 4 });
    PB.write(K, 'tempo', X0 + CW + 30, Y0 + 70, 54, { p: o.labP ?? 1, col: P_.blue, align: 'right', seed: 5 });
    PB.write(K, '100%', X0 - 20, cy(1) + 18, 40, { p: o.labP ?? 1, col: P_.black, align: 'right', seed: 6 });
  }

  // ═════ 01 · hook [0 → C1] "Você esquece metade do que aprende em um dia." ═════
  const T_ESQ = w('esquece', 0, 0.3), T_MET = w('metade', 0, 0.9), T_APR = w('aprende', 0, 1.5), T_DIA = T_APR - 0.25;
  PB.eraseAt(C1, { dur: 0.5 });
  kick(T_MET + 0.04, 0.7, 0.6); cue(T_MET, 'swoosh', -4); cue(T_DIA, 'pop', -4);
  SC.hook = {
    noHeadline: () => true,
    back: (T, K, t) => PB.bg.board(K, t),
    draw(T, K, t) {
      const bx = 560, by = 730 + PB.bob(t, 1, 5);
      PB.icon(K, 'cloud', bx, by, 3.3, { p: PB.draw(t, 0.0, 0.7), seed: 2, lw: 12 });
      for (const [dx, dy, r] of [[-330, 210, 28], [-385, 290, 17]]) PB.circle(K, bx + dx, by + dy, r, r, { p: PB.draw(t, 0.55, 0.25), seed: 30 + r, lw: 9, tip: false });
      // the brain: right half fades to a ghost on "metade"
      const fade = clamp((t - T_MET - 0.1) / 0.5), bp = PB.draw(t, 0.25, 0.9), bs = 1.75;
      K.save(); K.beginPath(); K.rect(0, 0, bx, 1920); K.clip(); PB.icon(K, 'brain', bx, by - 4, bs, { p: bp, fill: P_.pink, fillA: 0.75, seed: 7 }); K.restore();
      K.save(); K.beginPath(); K.rect(bx, 0, 1080, 1920); K.clip(); K.globalAlpha *= 1 - fade * 0.88; PB.icon(K, 'brain', bx, by - 4, bs, { p: bp, fill: P_.pink, fillA: 0.75, seed: 7, tip: false }); K.restore();
      if (t > T_MET - 0.05) { const lp_ = PB.draw(t, T_MET - 0.05, 0.3); for (let k = 0; k < 8; k++) PB.line(K, bx, by - 190 + k * 48, bx, by - 164 + k * 48, { p: clamp(lp_ * 8 - k), col: P_.red, lw: 11, seed: k, tip: false }); }
      // 100% → 50%
      const strike = PB.draw(t, T_MET + 0.1, 0.25);
      PB.write(K, '100%', 400, 1150, 120, { p: PB.draw(t, T_ESQ, 0.5), col: P_.blue, align: 'center', seed: 11 });
      if (strike > 0) PB.line(K, 260, 1115, 550, 1092, { p: strike, col: P_.red, lw: 14, seed: 12 });
      if (t > T_MET + 0.3) { PB.arrow(K, 570, 1110, 650, 1110, { p: PB.draw(t, T_MET + 0.3, 0.25), col: P_.red, lw: 10, head: 28, seed: 16, tip: false }); PB.label(K, '50%', 830, 1158, 120, { p: PB.draw(t, T_MET + 0.35, 0.6), col: P_.red, seed: 13 }); }
      // "em um dia": a sticky note with a clock slaps on the board
      PB.note(K, 800, 1400, { w: 250, h: 250, rot: 7, in: PB.pop(t, T_DIA - 0.05), col: P_.yellow, magnet: P_.blue, seed: 14,
        draw: (c, ww, hh) => { PB.icon(c, 'clock', 0, -14, 0.68, { p: 1, lw: 8, h: 4, m: (t - T_DIA) * 360, seed: 3, tip: false }); PB.write(c, '1 dia', 0, 96, 50, { align: 'center', p: PB.draw(t, T_DIA + 0.1, 0.35), col: P_.red, seed: 15 }); } });
      PB.guy(K, 250, 1640, 0.95, { t, p: PB.draw(t, 0.1, 0.8), armR: t > T_MET ? 150 : 60, elbowR: t > T_MET ? 30 : 70, armL: 20, mouth: t > T_MET ? 'o' : 'smile', brow: t > T_MET ? 0.8 : 0.2, mark: t > T_MET + 0.15 ? '?' : null, hair: 'curly', shirt: P_.green, look: [0.8, -0.6], seed: 3 });
    },
    top: (T, K, t) => PB.captions(K, t),
  };

  // ═════ 02 · curva [C1 → C2] "Isso tem nome: a curva do esquecimento." ═════
  const T_NOME = w('nome', C1, C1 + 0.4), T_CUR = w('curva', C1, C1 + 0.9), T_ESQ2 = w('esquecimento', C1, C1 + 1.4);
  kick(T_ESQ2 + 0.05, 0.6, 0.5); cue(T_CUR, 'swoosh', -6); cue(T_ESQ2, 'pop', -5);
  SC.curva = {
    noHeadline: () => true,
    back: (T, K, t) => PB.bg.board(K, t),
    draw(T, K, t) {
      chart(K, t, 0, { axesP: PB.draw(t, C1 + 0.02, 0.5), labP: PB.draw(t, T_NOME, 0.5) });
      const cp = PB.draw(t, T_CUR - 0.05, 1.0);
      PB.stroke(K, Array.from({ length: 61 }, (_, i) => [cx(i / 60), cy(plain(i / 60))]), { p: cp, col: P_.red, lw: 13, seed: 21 });
      // day 1 marker: dashed guides + 50%
      if (t > T_ESQ2 - 0.1) { const dp = PB.draw(t, T_ESQ2 - 0.1, 0.4), ux = cx(0.2), vy = cy(plain(0.2)); for (let k = 0; k < 6; k++) PB.line(K, ux, Y0 - k * ((Y0 - vy) / 6), ux, Y0 - k * ((Y0 - vy) / 6) - (Y0 - vy) / 12, { p: clamp(dp * 6 - k), col: P_.blue, lw: 8, seed: 40 + k, tip: false }); PB.write(K, '1 dia', ux, Y0 + 70, 46, { p: dp, align: 'center', col: P_.blue, seed: 41 }); }
      if (t > T_ESQ2) PB.loop(K, cx(0.1), cy(plain(0.1)), 110, 95, { p: PB.draw(t, T_ESQ2, 0.5), seed: 9 });
      // the brain sits in the corner and keeps "leaking" dots down the slope
      const bxp = 820, byp = 760 + PB.bob(t, 3, 4);
      PB.icon(K, 'brain', bxp, byp, 0.8, { p: PB.draw(t, C1 + 0.2, 0.6), fill: P_.pink, fillA: 0.6, seed: 8, lw: 9 });
      for (let k = 0; k < 4; k++) { const ph = ((t - C1) * 0.9 + k * 0.25) % 1; if (t > C1 + 0.8) { K.save(); K.globalAlpha = 1 - ph; K.fillStyle = P_.pink; K.beginPath(); K.arc(bxp - 30 - ph * 160, byp + 60 + ph * ph * 260, 9, 0, Math.PI * 2); K.fill(); K.restore(); } }
    },
    top: (T, K, t) => PB.captions(K, t),
  };

  // ═════ 03 · revisa [C2 → C4] "Mas tem um truque. Revise no dia seguinte, depois em três dias, depois em uma semana." ═════
  const T_TRQ = w('truque', C2, C2 + 0.5), T_REV = w('Revise', C2, C2 + 1.2), T_SEG = w('seguinte', T_REV, T_REV + 0.8), T_TRE = w('três', T_SEG, T_SEG + 1.0), T_SEM = w('semana', T_TRE, T_TRE + 1.2);
  const uAt = t => t < T_REV ? 0 : t < T_SEG ? lerp(0, R1, clamp((t - T_REV) / (T_SEG - T_REV))) : t < T_TRE ? lerp(R1, R2, clamp((t - T_SEG) / (T_TRE - T_SEG))) : t < T_SEM ? lerp(R2, R3, clamp((t - T_TRE) / (T_SEM - T_TRE))) : lerp(R3, 1, clamp((t - T_SEM) / 0.9));
  const REVS = [[T_SEG, R1, 'D+1', P_.yellow], [T_TRE, R2, 'D+3', P_.mint], [T_SEM, R3, 'D+7', P_.sky]];
  kick(T_TRQ + 0.04, 0.6, 0.5); cue(T_TRQ, 'pop', -3); REVS.forEach(r => { cue(r[0], 'tick', -2); kick(r[0] + 0.03, 0.35, 0.3); });
  function reviewsLayer(K, t, all) {
    const u = all ? 1 : uAt(t);
    PB.stroke(K, Array.from({ length: 61 }, (_, i) => [cx(i / 60), cy(plain(i / 60))]), { col: '#9aa3ad', lw: 7, seed: 21, a: 0.6, tip: false });
    if (u > 0) { const pts = sawPts(Math.max(0.002, u)); PB.stroke(K, pts, { col: P_.red, lw: 13, seed: 22, tip: !all && t < T_SEM + 0.9 }); }
    REVS.forEach(([tt, r, lab, nc], i) => { if (!all && t < tt - 0.05) return; PB.note(K, cx(r), Y0 + 112, { w: 150, h: 112, rot: [-6, 5, -4][i], in: all ? 1 : PB.pop(t, tt - 0.05), col: nc, text: lab, size: 46, p: all ? 1 : PB.draw(t, tt + 0.05, 0.3), magnet: [P_.red, P_.blue, P_.green][i], seed: 50 + i }); });
  }
  SC.revisa = {
    noHeadline: () => true,
    cam: t => { const k = 1 - clamp((t - (C4 - 0.4)) / 0.4), e = clamp((t - C2) / 0.6); return { x: -(cx(uAt(t)) - 540) * 0.1 * k * e, y: 0, z: 1 + (0.025 + 0.035 * clamp((t - C2) / 4)) * k * e }; },
    back: (T, K, t) => PB.bg.board(K, t),
    draw(T, K, t) {
      chart(K, t, 0, { tip: false });
      reviewsLayer(K, t, false);
      PB.note(K, 790, 590, { w: 300, h: 200, rot: 5, in: PB.pop(t, T_TRQ - 0.04), col: P_.pink, magnet: P_.red, seed: 60,
        draw: (c, ww, hh) => { PB.icon(c, 'bulb', -84, 6, 0.6, { p: 1, lw: 8, fill: P_.yellow, fillA: 0.8, seed: 3, tip: false }); PB.write(c, 'truque', 34, 22, 52, { align: 'center', p: PB.draw(t, T_TRQ + 0.05, 0.4), col: P_.red, seed: 61 }); } });
    },
    top: (T, K, t) => PB.captions(K, t),
  };

  // ═════ 04 · fim [C4 → END] "Cada revisão deixa a curva mais plana. E a memória fica." ═════
  const T_PLA = w('plana', C4, C4 + 1.2), T_MEM = w('memória', C4, C4 + 1.8), T_FIC = w('fica', C4, C4 + 2.2);
  kick(T_PLA + 0.05, 0.6, 0.5); kick(T_FIC + 0.05, 0.9, 0.7); cue(T_PLA, 'ding', -4); cue(T_FIC, 'stamp', -2);
  SC.fim = {
    noHeadline: () => true,
    cam: t => ({ x: 0, y: 30 * clamp((t - C4) / 3), z: 1 + 0.05 * clamp((t - C4) / 3) + 0.02 * Math.max(0, Math.sin((t - T_FIC) * 6)) * (t > T_FIC ? 1 : 0) }),
    back: (T, K, t) => PB.bg.board(K, t),
    draw(T, K, t) {
      chart(K, t, 0, { tip: false });
      reviewsLayer(K, t, true);
      // the flat tail glows green: underline + check
      if (t > T_PLA - 0.1) { const gp = PB.draw(t, T_PLA - 0.1, 0.5); PB.stroke(K, Array.from({ length: 31 }, (_, i) => { const u = R3 + (1 - R3) * i / 30; return [cx(u), cy(saw(u)) - 34]; }), { p: gp, col: P_.green, lw: 12, seed: 70 }); PB.check(K, cx(0.88), cy(0.97) - 120, 0.9, { p: PB.draw(t, T_PLA + 0.25, 0.35), seed: 71 }); }
      // the brain, whole again, locked in a box on "memória" / "fica"
      const mb = PB.pop(t, T_MEM - 0.05);
      if (mb > 0.01) { K.save(); K.translate(520, 560 + PB.bob(t, 4, 5)); K.scale(mb, mb); PB.icon(K, 'brain', 0, 0, 1.05, { p: PB.draw(t, T_MEM - 0.05, 0.5), fill: P_.pink, fillA: 0.8, seed: 7, tip: false }); if (t > T_FIC) PB.box(K, -130, -110, 260, 220, { p: PB.draw(t, T_FIC, 0.4), col: P_.green, lw: 12, seed: 72, r: 30 }); K.restore(); }
      if (t > T_FIC) for (let i = 0; i < 6; i++) { const a = (-150 + i * 24) * Math.PI / 180, k = PB.draw(t, T_FIC + 0.1, 0.3); PB.line(K, 520 + Math.cos(a) * 170, 560 + Math.sin(a) * 160, 520 + Math.cos(a) * (170 + 60 * k), 560 + Math.sin(a) * (160 + 60 * k), { col: P_.orange, lw: 10, tip: false, seed: i + 80 }); }
    },
    top: (T, K, t) => PB.captions(K, t),
  };
})();
