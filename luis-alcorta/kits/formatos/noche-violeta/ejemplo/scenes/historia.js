/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "o cérebro decide antes" · four scenes on the noche-violeta kit ═════════════
// Beats (each on a word): bubbles fill a wall screen from frame 0 while the kid looks up → SEU CÉREBRO pill on "cérebro" → bubbles turn
// gold on "decide" → the kid gasps on "antes" · a flip counter rolls one page per word up to 7 on "sete" (burst), cards float in on
// "estudo" / "atividade", pill on "escolha" · a constellation head draws itself on "junta", PADRÕES on "padrões", three cards flip on
// "prevê" / "próximo" / "passo" · a settings phone: a finger flips the second switch on "sente" and taps it again on "decidiu".
(() => {
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const bump = (t, t0, a = 0.03) => t < t0 ? 0 : a * Math.exp(-(t - t0) * 5) * Math.cos((t - t0) * 18);
  const camOf = (t, s0, s1, extra = 0) => ({ z: 1.0 + 0.06 * NV.ease(t, s0, Math.max(1, s1 - s0)) + extra, y: Math.sin(t * 0.9) * 10, x: Math.sin(t * 0.6) * 8, r: Math.sin(t * 0.5) * 0.006 });

  // ═════════════ 01 · mesa [0 → C1] ═════════════
  const T_CER = W_('cérebro', 0, 0.8), T_DEC = W_('decide', 0, 1.3), T_ANT = W_('antes', 0, 1.7), T_VOC = W_('você', T_ANT, 2.1);
  cue(0.02, 'shimmer', -6); cue(T_CER, 'pop', -4); cue(T_DEC, 'ding', -6); cue(T_ANT, 'impact', -6);
  SC.mesa = {
    noHeadline: () => true,
    back: (T, K, t) => NV.stage(K, t, { sky: 'violet', halo: { x: 540, y: 820, r: 470 }, cam: camOf(t, 0, C1, bump(t, T_ANT)) }, (K, t) => {
      NV.desk(K, t, { y: 1440, mug: true, kidX: 540, kidS: 1.0, kid: {
        mood: t > T_ANT ? 'wow' : t > T_CER ? 'open' : 'smile', look: [Math.sin(t * 1.3) * 0.5, -1], arms: t > T_VOC ? 'think' : 'down',
        glow: '#59c8ff', blush: 0.6 } });
      // wall screen with the crowd of thoughts
      const k = NV.pop(t, -0.25, 2.2, 0.55);
      NV.at(K, 540, 735 + NV.float(t, 1, 5), 0.9 + 0.1 * k, 0, () => NV.screen(K, 0, 0, 640, 420, (K, x0, y0, w, h) => {
        NV.crowd(K, x0 + w / 2, y0 + h / 2 + 20, 0.82, { p: NV.ease(t, 0, Math.max(0.8, T_DEC - 0.1)), t, gold: NV.ease(t, T_DEC, 0.6) });
      }));
      NV.burst(K, 540, 735, t - T_DEC, { r: 360, n: 14, col: '#ffe18a' });
      NV.pill(K, 'SEU CÉREBRO', 540, 470, { p: NV.pop(t, T_CER), t, col: 'pink' });
      if (t > T_ANT) for (let i = 0; i < 3; i++) NV.sparkle(K, 540 + (i - 1) * 130, 1040 - Math.abs(i - 1) * 40 - NV.ease(t, T_ANT, 0.4) * 30, 18 * NV.pop(t, T_ANT + i * 0.06), '#fff3b0');
    }),
  };

  // ═════════════ 02 · segundos [C1 → C2] ═════════════
  const T_EST = W_('estudo', C1, C1 + 0.4), T_ATI = W_('atividade', C1, C1 + 0.9), T_SETE = W_('sete', C1, C1 + 1.8), T_ESC = W_('escolha', C1, C2 - 0.5);
  const flips = []; for (let i = 0; i < WORDS.length; i++) { const s = WORDS[i].s; if (s >= C1 && s < T_SETE - 0.05) flips.push(s); }
  while (flips.length > 6) flips.splice(1 + Math.floor(hash(flips.length) * (flips.length - 2)), 1);
  const FL = flips.slice(0, 6).concat([T_SETE]);   // page n shows n + 1, page 7 on "sete"
  FL.forEach((s, i) => cue(s, i === FL.length - 1 ? 'stamp' : 'tick', i === FL.length - 1 ? -2 : -8));
  cue(T_EST, 'pop', -6); cue(T_ESC, 'ding', -4);
  SC.segundos = {
    noHeadline: () => true,
    back: (T, K, t) => NV.stage(K, t, { sky: 'indigo', halo: { x: 540, y: 1000, r: 480, col: '#9fb4ff' }, cam: camOf(t, C1, C2, bump(t, T_SETE, 0.045)) }, (K, t) => {
      let n = 0; FL.forEach((s, i) => { if (t >= s) n = i + 1; });
      const lastS = n ? FL[n - 1] : C1, val = Math.max(1, n), p = n ? NV.ease(t, lastS, 0.22) : 1;
      const ent = NV.pop(t, C1, 2.4, 0.5);
      NV.calendar(K, 540, 960 + NV.float(t, 2, 6), { s: 1.75 * (0.6 + 0.4 * ent), value: String(val), prev: n > 1 ? String(val - 1) : null, p, label: 'SEGUNDOS' });
      NV.burst(K, 540, 1000, t - T_SETE, { r: 380, n: 16 });
      NV.card(K, 190, 1400, { s: 1.0 * NV.pop(t, T_EST), icon: 'clock', col: NV.C.teal, num: 1, rot: -10 + Math.sin(t * 1.3) * 3, lift: 0.4 });
      NV.card(K, 890, 1400, { s: 1.0 * NV.pop(t, T_ATI), icon: 'bolt', col: NV.C.violet, num: 2, rot: 9 + Math.sin(t * 1.1 + 1) * 3, lift: 0.4 });
      const T_ANT2 = W_('antes', T_SETE, T_SETE + 0.5);
      NV.card(K, 540, 1420 + NV.float(t, 9, 5) - 26 * NV.ease(t, T_ESC, 0.3), { s: 0.95 * NV.pop(t, T_ANT2), icon: 'question', col: NV.C.magenta, back: '?', flip: NV.ease(t, T_ESC, 0.35), lift: NV.ease(t, T_ESC, 0.3) });
      NV.burst(K, 540, 1400, t - T_ESC - 0.1, { r: 190, n: 10 });
      NV.pill(K, 'ANTES DA ESCOLHA', 540, 560, { p: NV.pop(t, T_ESC), t, col: 'yellow' });
    }),
  };
  const C = NV.C;

  // ═════════════ 03 · padroes [C2 → C3] ═════════════
  const T_JUN = W_('junta', C2, C2 + 0.5), T_PAD = W_('padrões', C2, C2 + 0.9), T_PRE = W_('prevê', C2, C3 - 1.2), T_PRO = W_('próximo', C2, C3 - 0.8), T_PAS = W_('passo', C2, C3 - 0.4);
  cue(T_JUN, 'shimmer', -6); cue(T_PAD, 'pop', -4); [T_PRE, T_PRO, T_PAS].forEach((s, i) => cue(s, i === 2 ? 'ding' : 'swoosh', -6));
  SC.padroes = {
    noHeadline: () => true,
    back: (T, K, t) => NV.stage(K, t, { sky: 'plum', halo: { x: 540, y: 960, r: 470, col: '#c3a8ff' }, cam: camOf(t, C2, C3, bump(t, T_PAS)) }, (K, t) => {
      const up = NV.ease(t, T_PRE - 0.1, 0.5);
      const ent = NV.pop(t, C2, 2.2, 0.55);
      NV.brain(K, 540, lerp(1010, 900, up) + NV.float(t, 3, 6), lerp(1.35, 1.05, up) * (0.7 + 0.3 * ent), { p: NV.ease(t, T_JUN - 0.15, 1.1), outline: NV.ease(t, C2, 0.9), t, seed: 5 });
      NV.pill(K, t < T_PRE ? 'PADRÕES' : 'PRÓXIMO PASSO', 540, 560, { p: t < T_PRE ? NV.pop(t, T_PAD) : NV.pop(t, T_PRE), t, col: t < T_PRE ? 'mint' : 'yellow' });
      [[T_PRE, 'moon', C.gold, 260], [T_PRO, 'clock', C.teal, 540], [T_PAS, 'question', C.magenta, 820]].forEach(([s, ic, col, x], i) => {
        const k = NV.pop(t, T_PRE - 0.2 + i * 0.07, 2.6, 0.5); if (k <= 0.001) return;
        NV.card(K, x, 1360 + NV.float(t, 4 + i, 5) - (i === 2 ? 20 * NV.ease(t, T_PAS, 0.3) : 0), { s: 0.95 * k, icon: ic, col, num: i + 1, back: i + 1, flip: NV.ease(t, s, 0.35), lift: i === 2 ? NV.ease(t, T_PAS, 0.3) : 0, rot: (i - 1) * 6 });
      });
      NV.burst(K, 820, 1340, t - T_PAS - 0.2, { r: 200, n: 10 });
    }),
  };

  // ═════════════ 04 · decidiu [C3 → end] ═════════════
  const T_SEN = W_('sente', C3, C3 + 0.6), T_DCD = W_('decidiu', C3, C3 + 1.1);
  cue(T_SEN, 'click', -4); cue(T_DCD, 'click', -2); cue(T_DCD + 0.12, 'shimmer', -6);
  SC.decidiu = {
    noHeadline: () => true,
    back: (T, K, t) => NV.stage(K, t, { sky: 'teal', grid: 1, halo: { x: 540, y: 1010, r: 470, col: '#8ff0e0' }, cam: camOf(t, C3, DUR_END(), bump(t, T_DCD, 0.035)) }, (K, t) => {
      const ent = NV.pop(t, C3, 2.4, 0.55);
      const on2 = NV.ease(t, T_SEN + 0.12, 0.2);
      const ph = NV.phone(K, 540, 1030 + NV.float(t, 6, 5) + (1 - ent) * 200, { s: 1.08, title: 'Ajustes', sub: 'Mente', rows: [
        { label: 'Automático', on: 1, hot: t < T_SEN }, { label: 'Eu decido', on: on2, hot: t > T_DCD } ], lines: 3 });
      // the finger slides in before "sente", flips the switch, then taps again on "decidiu"
      const fin = NV.ease(t, T_SEN - 0.45, 0.4), press = Math.max(Math.exp(-Math.pow((t - T_SEN - 0.06) * 9, 2)), Math.exp(-Math.pow((t - T_DCD - 0.06) * 9, 2)));
      const tg = ph.toggles[1] || [640, 1030];
      NV.finger(K, lerp(tg[0] + 640, tg[0] + 30, fin) - press * 12, tg[1], { s: 1.0, press });
      NV.pill(K, 'VOCÊ DECIDIU?', 540, 520, { p: NV.pop(t, T_DCD), t, col: 'mint' });
      NV.burst(K, tg[0], tg[1], t - T_DCD - 0.06, { r: 150, n: 10, col: '#c8ffe8' });
    }),
  };
})();
