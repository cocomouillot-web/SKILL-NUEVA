/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Por que o café ficou tão caro?" · test reel for the editorial-collage format. Every cut-out, stamp and marker mark lands on its word.
(() => {
  const P_ = CE.pal, w = (word, from, fb) => wordAt(word, from, 1, fb), S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, C4 = S(4) - 0.08, END = DUR_END();
  const idx = (word, from = 0) => { for (let i = from; i < WORDS.length; i++) if (String(WORDS[i].w || '').toLowerCase().replace(/[^a-zà-ú-]/g, '') === word) return i; return -1; };
  CE.capEm = {}; WORDS.forEach((_, i) => { CE.capEm[i] = false; }); ['caro', 'seca', 'menos', 'mais', 'dobrou', 'você'].forEach(k => { const i = idx(k); if (i >= 0) CE.capEm[i] = true; });
  CE.sheetAt(C1, { col: P_.tomato }); CE.sheetAt(C3, { col: P_.cobalt }); CE.sheetAt(C4, { col: P_.lemon });
  const sway = (t, s) => Math.sin(t * 1.1 + s) * 1.2;
  // ═════ 01 · caro [0 → C1] "Por que o café ficou tão caro?" ═════
  const T_CA = w('café', 0, 0.4), T_FI = w('ficou', T_CA, 0.8), T_CR = w('caro', T_FI, 1.4);
  cue(T_CA, 'pop', -6); cue(T_CR, 'stamp', -2); kick(T_CR + 0.03, 0.9, 0.6);
  const cup = CE.motif('cup', { k: 1.45, fill: P_.lemon }), beans = CE.motif('beans', { k: 1.0 });
  SC.caro = {
    noHeadline: () => true,
    back: (T, K, t) => CE.bg.paper(K, t),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.03 * Math.min(1, t / C1) }),
    draw(T, K, t) {
      K.translate(540, 1150); K.scale(1.1, 1.1); K.translate(-540, -1190);
      CE.block(K, 110, 600, 640, 820, P_.cobalt, { rot: -4, p: CE.slap(t, 0) });
      CE.doc(K, 620, 1240, 380, 470, { kind: 'receipt', title: 'CAFÉ 500 g', lines: 7, p: CE.slap(t, T_FI - 0.1), rot: 6, hi: 5, text: [null, null, null, null, null, 'TOTAL  R$ ??'] });
      CE.place(K, cup, 430, 1010 + sway(t, 1), { p: CE.slap(t, T_CA - 0.12), rot: 3 + sway(t, 2) });
      CE.tape(K, 430, 660, 240, -6);
      CE.place(K, beans, 270, 1560, { p: CE.slap(t, 0.25), rot: -8 });
      CE.circle(K, 810, 1595, 170, 46, CE.draw(t, T_CR, 0.45), { seed: 4 });
      CE.stamp(K, 700, 760, 'CARO', t - T_CR, { size: 120, rot: -14 });
    },
    top: (T, K, t) => CE.captions(K, t),
  };
  // ═════ 02 · seca [C1 → C2] "A seca derrubou as colheitas nos maiores produtores." ═════
  const T_SE = w('seca', C1, C1 + 0.3), T_DE = w('derrubou', T_SE, C1 + 0.8), T_CO = w('colheitas', T_DE, C1 + 1.3), T_PR = w('produtores', T_CO, C1 + 2.2);
  cue(T_SE, 'pop', -6); cue(T_DE, 'thud', -4); cue(T_CO, 'swoosh', -8); cue(T_PR, 'stamp', -4); kick(T_DE + 0.05, 0.8, 0.5);
  const sun = CE.motif('sun', { k: 1.25, fill: P_.lemon }), plant = CE.motif('plant', { k: 1.25 }), globe = CE.motif('globe', { k: 0.95, fill: P_.mint });
  SC.seca = {
    noHeadline: () => true,
    back: (T, K, t) => CE.bg.paper(K, t, { grid: true }),
    draw(T, K, t) {
      K.translate(540, 1150); K.scale(1.1, 1.1); K.translate(-540, -1190);
      CE.block(K, 480, 560, 520, 560, P_.tomato, { rot: 5, p: CE.slap(t, C1 + 0.02) });
      CE.place(K, sun, 740, 830 + sway(t, 3) * 4, { p: CE.slap(t, T_SE - 0.1), rot: (t - C1) * 12 });
      const fall = t > T_DE ? Math.min(1, (t - T_DE) / 0.35) : 0;
      CE.place(K, plant, 320, 1060 + fall * 40, { p: CE.slap(t, C1 + 0.1), rot: -4 - fall * 22 });
      CE.cross(K, 320, 1060, 200, CE.draw(t, T_DE, 0.4));
      CE.doc(K, 120, 1360, 470, 380, { title: 'SAFRA 2024', lines: 5, p: CE.slap(t, T_CO - 0.1), rot: -5, text: ['Brasil ......  ↓', 'Vietnã ......  ↓', null, null, null], hi: 0 });
      CE.arrow(K, 560, 1500, 560, 1740, CE.draw(t, T_CO, 0.4), { bend: -0.3 });
      CE.place(K, globe, 820, 1500, { p: CE.slap(t, T_PR - 0.1), rot: 8 });
      CE.stamp(K, 820, 1500, 'SECA', t - T_PR, { size: 90, rot: 10, round: true });
    },
    top: (T, K, t) => CE.captions(K, t),
  };
  // ═════ 03 · graos [C2 → C3] "Menos grãos, mais gente querendo comprar." ═════
  const T_ME = w('menos', C2, C2 + 0.1), T_GR = w('grãos', T_ME, C2 + 0.5), T_MA = w('mais', T_GR, C2 + 0.9), T_GE = w('gente', T_MA, C2 + 1.2), T_CM = w('comprar', T_GE, C2 + 2.0);
  cue(T_ME, 'pop', -6); cue(T_MA, 'pop', -6); cue(T_GE, 'swoosh', -8); cue(T_CM, 'cash', -4); kick(T_CM + 0.05, 0.6, 0.4);
  const beansS = CE.motif('beans', { k: 0.8, fill: P_.white }), bust = CE.motif('bust', { k: 0.9 }), bust2 = CE.motif('bust', { k: 0.82, fill: P_.pink }), bust3 = CE.motif('bust', { k: 0.86, fill: P_.lemon }), bag = CE.motif('bag', { k: 0.9 });
  SC.graos = {
    noHeadline: () => true,
    back: (T, K, t) => CE.bg.paper(K, t),
    draw(T, K, t) {
      K.translate(540, 1150); K.scale(1.1, 1.1); K.translate(-540, -1190);
      CE.block(K, 70, 560, 440, 760, P_.lemon, { rot: -3, p: CE.slap(t, C2 + 0.02) });
      CE.block(K, 560, 620, 450, 900, P_.mint, { rot: 3, p: CE.slap(t, C2 + 0.12) });
      CE.place(K, bag, 290, 900, { p: CE.slap(t, C2 + 0.05), rot: -4, s: 1 - 0.25 * CE.draw(t, T_GR, 0.5) });
      CE.place(K, beansS, 290, 1180, { p: CE.slap(t, T_GR - 0.1), rot: 5 });
      CE.label(K, 290, 660, '− MENOS', { p: CE.slap(t, T_ME), bg: P_.ink, col: P_.white, size: 70, rot: -6 });
      [[790, 860, bust, T_GE], [690, 1180, bust2, T_GE + 0.15], [900, 1240, bust3, T_GE + 0.3]].forEach(([x, y, b, tt], i) => CE.place(K, b, x, y + sway(t, i) * 3, { p: CE.slap(t, tt - 0.05), rot: [4, -6, 7][i] }));
      CE.label(K, 790, 700, '+ MAIS', { p: CE.slap(t, T_MA), bg: P_.tomato, col: P_.white, size: 70, rot: 5 });
      CE.note(K, 330, 1520, 'quero\n2 kg!', { p: CE.slap(t, T_CM - 0.05), rot: -7, w: 280, size: 62 });
      CE.arrow(K, 470, 1520, 700, 1420, CE.draw(t, T_CM, 0.4), { bend: 0.25 });
    },
    top: (T, K, t) => CE.captions(K, t),
  };
  // ═════ 04 · preco [C3 → END] "E o preço quase dobrou em um ano." ═════
  const T_PE = w('preço', C3, C3 + 0.2), T_DB = w('dobrou', T_PE, C3 + 0.8), T_AN = w('ano', T_DB, C3 + 1.4);
  cue(T_PE, 'pop', -6); cue(T_DB, 'stamp', -2); kick(T_DB + 0.05, 1, 0.6); cue(T_AN, 'pop', -8);
  const coins = CE.motif('coins', { k: 1.0, fill: P_.lemon });
  SC.preco = {
    noHeadline: () => true,
    back: (T, K, t) => CE.bg.paper(K, t, { grid: true }),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.04 * CE.draw(t, T_DB, 1.0) }),
    draw(T, K, t) {
      K.translate(540, 1150); K.scale(1.1, 1.1); K.translate(-540, -1190);
      CE.block(K, 90, 580, 900, 1060, P_.cobalt, { rot: -2, p: CE.slap(t, C3 + 0.02) });
      CE.doc(K, 150, 660, 780, 860, { kind: 'chart', title: 'PREÇO DA SACA', p: CE.slap(t, C3 + 0.08), rot: 1.5, data: [40, 42, 45, 44, 52, 58, 64, 70, 76, 80], chartP: CE.draw(t, T_PE - 0.05, Math.max(0.5, T_DB - T_PE + 0.1)) });
      CE.tape(K, 260, 668, 200, -10); CE.tape(K, 820, 676, 200, 8);
      CE.stamp(K, 700, 1000, '× 2', t - T_DB, { size: 170, rot: -10, round: true });
      CE.label(K, 300, 1600, '12 MESES', { p: CE.slap(t, T_AN - 0.05), bg: P_.lemon, col: P_.ink, size: 64, rot: -4 });
      CE.place(K, coins, 820, 1660, { p: CE.slap(t, T_DB + 0.1), rot: 6 });
      CE.underline(K, 200, 420, 1650, CE.draw(t, T_AN, 0.3));
    },
    top: (T, K, t) => CE.captions(K, t),
  };
  // ═════ 05 · balcao [C4 → END] "Quem paga a diferença é você, no balcão." ═════
  const T_PA = w('paga', C4, C4 + 0.3), T_VO = w('você', T_PA, C4 + 1.2), T_BA = w('balcão', T_VO, C4 + 1.8);
  cue(T_PA, 'pop', -6); cue(T_VO, 'stamp', -2); kick(T_VO + 0.05, 0.9, 0.6); cue(T_BA, 'cash', -6);
  const hand = CE.motif('hand', { k: 1.3 }), cup2 = CE.motif('cup', { k: 0.9, fill: P_.pink }), coins2 = CE.motif('coins', { k: 0.8, fill: P_.lemon });
  SC.balcao = {
    noHeadline: () => true,
    back: (T, K, t) => CE.bg.paper(K, t),
    draw(T, K, t) {
      K.translate(540, 1150); K.scale(1.1, 1.1); K.translate(-540, -1190);
      CE.block(K, 140, 600, 800, 640, P_.lemon, { rot: 3, p: CE.slap(t, C4 + 0.02) });
      CE.doc(K, 300, 660, 480, 560, { kind: 'receipt', title: 'BALCÃO', lines: 7, p: CE.slap(t, C4 + 0.1), rot: -4, hi: 6, text: ['1 café ........', '1 pão .........', null, null, null, null, 'TOTAL   ↑↑'] });
      CE.place(K, cup2, 230, 1380, { p: CE.slap(t, T_PA - 0.1), rot: -6 });
      CE.place(K, hand, 760, 1180 + Math.sin(t * 3) * 6, { p: CE.slap(t, T_VO - 0.1), from: 'right', rot: -10, flip: true });
      CE.stamp(K, 560, 1500, 'VOCÊ', t - T_VO, { size: 130, rot: -8 });
      CE.place(K, coins2, 820, 1640, { p: CE.slap(t, T_BA - 0.05), rot: 5 });
      CE.circle(K, 540, 1110, 230, 70, CE.draw(t, T_BA, 0.4), { seed: 9 });
    },
    top: (T, K, t) => CE.captions(K, t),
  };
})();
