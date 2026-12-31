/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Três truques pra estudar" · test reel for the notebook format. Every stroke is cued on a word.
(() => {
  const P_ = CD.pal, dr = CD.draw, page = (T, K, t) => CD.bg.page(K, t);
  const S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 5));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, C4 = S(4) - 0.08, END = DUR_END();
  const w = (word, from, fb) => wordAt(word, from, 1, fb);
  const push = (a, b) => t => ({ z: 1 + 0.03 * win(t, a + 0.1, b, 1.2, 0.25) });
  CD.flipAt(C1); CD.flipAt(C4);
  [['truques', 0], ['esquecer', 0], ['25', 0], ['pausa', 0], ['voz', 0], ['amigo', 0], ['revise', 0], ['usa', 0]].forEach(([k, f]) => { const i = wordIndex(k, f); if (i >= 0) CD.capEm[i] = true; });
  const R = CD.sceneRule();

  // ── capa: "3 truques" written big, the buddy panics about forgetting ──
  const T_TR = w('truques', 0, 0.4), T_EST = w('estudar', 0, 1.1), T_ESQ = w('esquecer', 0, 1.9);
  kick(T_ESQ + 0.03, 0.6, 0.5); cue(T_TR, 'pop', -3); cue(T_ESQ, 'thud', -5);
  SC.capa = {
    noHeadline: () => true, back: page, cam: push(0, C1),
    draw(T, K, t) {
      const y0 = CD.sceneRuleY(7);
      CD.hl(K, 200, y0 - 130, 700, 120, { p: dr(t, T_TR, 0.35), col: P_.hlY, rot: -2, seed: 3 });
      CD.write(K, '3', 250, y0, 230, { p: dr(t, 0, 0.35), col: P_.red, lw: 17, seed: 4, t });
      CD.write(K, 'truques', 400, y0 - 10, 150, { p: dr(t, T_TR - 0.1, 0.6), col: P_.black, lw: 12, seed: 5, t });
      CD.underline(K, 230, y0 + 40, 650, { p: dr(t, T_EST, 0.3), col: P_.red, lw: 8, double: true, tip: false });
      // the brain leaking question marks on "esquecer"
      const bp = dr(t, 0.5, 0.8);
      CD.icon(K, 'brain', 700, 1080 + CD.bob(t, 1, 5), 1.9, { p: bp, t, col: P_.blue, fill: t > T_ESQ ? P_.hlP : null, seed: 7 });
      if (t > T_ESQ) for (let i = 0; i < 3; i++) { const u = ((t - T_ESQ) * 0.7 + i * 0.33) % 1; CD.write(K, '?', 720 + (i - 1) * 150 + Math.sin(u * 6 + i) * 20, 900 - u * 300, 120, { col: P_.red, a: 1 - u, seed: 20 + i, lw: 8, slant: 0 }); }
      CD.buddy(K, 290, 1560, 1.35, { t, p: dr(t, 0.1, 0.8), armL: t > T_ESQ ? 160 : 25, armR: t > T_ESQ ? 160 : 30, elbowL: 0, mouth: t > T_ESQ ? 'o' : 'smile', brow: t > T_ESQ ? 0.8 : 0, sweat: t > T_ESQ ? 1 : 0, look: [0.8, -0.6], jump: t > T_ESQ ? Math.max(0, Math.sin((t - T_ESQ) * 9)) * 0.15 : 0, seed: 2 });
      CD.tape(K, 920, 600, 200, { rot: 38, col: P_.tape[2], pattern: 'dots', seed: 2 });
    },
    top: (T, K, t) => CD.captions(K, t),
  };

  // ── 1: study in 25-minute blocks, with a break ──
  const T_BL = w('blocos', C1, C1 + 1.2), T_25 = w('25', C1, C1 + 1.6), T_MIN = w('minutos', C1, C1 + 2.2), T_PAU = w('pausa', C1, C1 + 3.2);
  kick(T_25 + 0.03, 0.7, 0.5); cue(C1 + 0.2, 'stamp', -4); cue(T_PAU, 'ding', -6);
  SC.um = {
    noHeadline: () => true, back: page, cam: push(C1, C2),
    draw(T, K, t) {
      const sl = CD.slap(t, C1 + 0.15);
      CD.sticky(K, 580, 920 + sl.y, 800, 700, { rot: -3 + sl.r, s: sl.s, col: P_.noteY, draw: (k, ww, hh) => {
        CD.num(k, 1, 80, 80, { p: dr(t, C1 + 0.3, 0.4), col: P_.red, t, tip: false });
        CD.icon(k, 'clock', 250, 330, 1.55, { p: dr(t, T_BL - 0.1, 0.6), h: 12, t: clamp((t - T_MIN) / 1.2) * 2.5, col: P_.blue, seed: 3 });
        if (t > T_25) CD.write(k, '25 min', 430, 370, 128, { p: dr(t, T_25, 0.5), col: P_.black, lw: 10, seed: 8, t, hl: P_.hlO });
        if (t > T_PAU) { CD.icon(k, 'coffee', 600, 570, 0.85, { p: dr(t, T_PAU, 0.5), t, col: P_.blue, seed: 9 }); CD.write(k, '+ 5 min', 280, 620, 92, { p: dr(t, T_PAU + 0.2, 0.3), col: P_.green, lw: 9, seed: 10, tip: false }); }
      } });
      if (t > C1 + 0.3) CD.tape(K, 580, 580, 260, { rot: -5, col: P_.tape[1], pattern: 'stripes', seed: 4 });
      const bd = CD.buddy(K, 240, 1600, 1.0, { t, p: dr(t, C1 + 0.4, 0.6), armR: 120, armL: 20, mouth: t > T_PAU ? 'grin' : 'flat', glasses: true, look: [1, -0.5], seed: 3 });
      if (t > C1 + 0.9) CD.arrow(K, bd.handR[0] + 20, bd.handR[1] - 30, 340, 1280, { p: dr(t, C1 + 0.9, 0.4), bend: -40, seed: 5, tip: false });
    },
    top: (T, K, t) => CD.captions(K, t),
  };

  // ── 2: explain it out loud, as if to a friend ──
  const T_EXP = w('explique', C2, C2 + 0.6), T_VOZ = w('voz', C2, C2 + 2.1), T_AMI = w('amigo', C2, C2 + 3.6);
  kick(T_AMI + 0.03, 0.7, 0.5); cue(T_VOZ, 'pop', -3); cue(T_AMI, 'ding', -5);
  SC.dois = {
    noHeadline: () => true, back: page, cam: push(C2, C3),
    draw(T, K, t) {
      CD.num(K, 2, 240, 640, { p: dr(t, C2 + 0.05, 0.4), col: P_.red, t, tip: false });
      CD.write(K, 'em voz alta', 320, 668, 120, { p: dr(t, T_VOZ - 0.2, 0.6), col: P_.black, lw: 9, seed: 30, t, hl: t > T_VOZ ? P_.hlG : null });
      const talk = t > T_EXP && t < T_AMI + 0.3;
      CD.buddy(K, 300, 1560, 1.3, { t, p: dr(t, C2 + 0.1, 0.6), armR: talk ? 95 + Math.sin(t * 9) * 25 : 30, armL: 30, mouth: talk ? (Math.sin(t * 18) > 0 ? 'grin' : 'o') : 'smile', look: [1, 0], seed: 2 });
      if (t > T_EXP) CD.say(K, 'blá blá blá...', 470, 900, { p: dr(t, T_EXP, 0.6), size: 92, to: [330, 1120], fill: '#ffffff', seed: 31 });
      if (t > T_VOZ) for (let i = 0; i < 3; i++) { const r = 70 + i * 40 + ((t * 60) % 40); CD.stroke(K, CD.geo.ell(560, 1250, r, r * 1.2, -40, 40), { col: P_.blue, lw: 5, a: 1 - ((t * 1.5 + i * 0.33) % 1) * 0.7, tip: false, seed: 40 + i }); }
      const got = t > T_AMI + 0.2;
      CD.buddy(K, 840, 1560, 1.15, { t, p: dr(t, T_AMI - 0.9, 0.6), flip: -1, fill: P_.noteB, hat: 'cap', capCol: P_.hlO, armL: got ? 150 : 25, armR: 25, mouth: got ? 'grin' : 'flat', mark: got ? '!' : '?', markCol: got ? P_.green : P_.red, look: [-1, 0], seed: 6 });
    },
    top: (T, K, t) => CD.captions(K, t),
  };

  // ── 3: review the next day ──
  const T_REV = w('revise', C3, C3 + 0.6), T_DIA = w('dia', C3, C3 + 1.3), T_SEG = w('seguinte', C3, C3 + 1.7);
  kick(T_SEG + 0.03, 0.7, 0.5); cue(T_SEG, 'pop', -3);
  SC.tres = {
    noHeadline: () => true, back: page, cam: push(C3, C4),
    draw(T, K, t) {
      const sl = CD.slap(t, C3 + 0.1);
      CD.sticky(K, 570, 940 + sl.y, 800, 700, { rot: 3 + sl.r, s: sl.s, col: P_.noteG, draw: (k, ww, hh) => {
        CD.num(k, 3, 80, 80, { p: dr(t, C3 + 0.25, 0.4), col: P_.red, t, tip: false });
        CD.icon(k, 'calendar', 330, 360, 1.9, { p: dr(t, T_REV - 0.1, 0.6), t, col: P_.blue, seed: 3 });
        if (t > T_SEG) CD.circle(k, 330 + 18 * 1.9, 360 + 26 * 1.9, 40, 36, { p: dr(t, T_SEG, 0.3), col: P_.red, lw: 8, tip: false });
        if (t > T_DIA) CD.write(k, 'amanhã', 470, 620, 104, { p: dr(t, T_DIA, 0.5), col: P_.black, lw: 8, seed: 33, t, ul: P_.red });
        if (t > T_REV) CD.icon(k, 'arrowloop', 640, 300, 0.9, { p: dr(t, T_REV, 0.5), rot: t * 50, col: P_.green, seed: 34, tip: false });
      } });
      if (t > C3 + 0.25) { CD.tape(K, 240, 620, 180, { rot: -30, col: P_.tape[0], pattern: 'grid', seed: 5 }); CD.tape(K, 900, 620, 180, { rot: 28, col: P_.tape[0], pattern: 'grid', seed: 6 }); }
      CD.buddy(K, 820, 1640, 0.95, { t, p: dr(t, C3 + 0.3, 0.5), armL: 150, wave: 1, waveL: 0, armR: 20, flip: -1, fill: P_.noteP, hat: 'bow', mouth: 'smile', seed: 8 });
    },
    top: (T, K, t) => CD.captions(K, t),
  };

  // ── fim: the brain keeps what it uses again ──
  const T_CER = w('cérebro', C4, C4 + 0.4), T_GU = w('guarda', C4, C4 + 0.9), T_USA = w('usa', C4, C4 + 2.2), T_NOV = w('novo', C4, C4 + 2.7);
  kick(T_USA + 0.03, 0.9, 0.6); cue(T_USA, 'impact', -4); cue(T_NOV, 'ding', -5);
  const LIST = [['blocos', T_GU], ['voz alta', T_GU + 0.35], ['revisar', T_GU + 0.7]];
  SC.fim = {
    noHeadline: () => true, back: page, cam: push(C4, END + 1),
    draw(T, K, t) {
      const on = clamp((t - T_USA) / 0.3);
      CD.icon(K, 'brain', 570, 840 + CD.bob(t, 2, 6), 2.4, { p: dr(t, T_CER - 0.1, 0.7), t, col: P_.blue, fill: on > 0 ? P_.hlG : P_.hlP, seed: 7 });
      if (t > T_USA) { CD.icon(K, 'arrowloop', 570, 840, 3.3, { p: dr(t, T_USA, 0.4), rot: t * 90, col: P_.red, seed: 9, tip: false }); CD.stars(K, 570, 840, 360, { p: dr(t, T_USA + 0.1, 0.3), rot: t * 15, col: P_.red, tip: false }); }
      CD.todo(K, 220, CD.sceneRuleY(16), LIST.map(([txt, t0], i) => ({ txt, t0: t0 - 0.3, tick: t0 + 0.2 })), { t, size: 84, gap: R * 1.5, tip: false });
      CD.buddy(K, 820, 1620, 1.05, { t, p: dr(t, C4 + 0.2, 0.5), armL: on ? 160 : 30, armR: on ? 160 : 30, mouth: on ? 'grin' : 'smile', jump: on ? Math.max(0, Math.sin((t - T_USA) * 8)) * 0.25 : 0, look: [-0.6, -0.8], seed: 2 });
    },
    top: (T, K, t) => CD.captions(K, t),
  };
})();
