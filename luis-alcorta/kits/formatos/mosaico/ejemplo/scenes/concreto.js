/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O concreto romano" · test reel for the mosaic format. Every picture lays itself on its word.
(() => {
  const P_ = MO.pal, w = (word, from, fb) => wordAt(word, from, 1, fb), S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, END = DUR_END();
  const idx = (word, from = 0) => { for (let i = from; i < WORDS.length; i++) if (String(WORDS[i].w || '').toLowerCase().replace(/[^a-zà-ú-]/g, '') === word) return i; return -1; };
  MO.capEm = {}; WORDS.forEach((_, i) => { MO.capEm[i] = false; }); ['cimento', 'vulcão', 'forte', 'mil'].forEach(k => { const i = idx(k); if (i >= 0) MO.capEm[i] = true; });
  MO.tilesAt(C1); MO.tilesAt(C3);
  // this reel's own pictures
  const heap = (key, col, dark) => MO.shape(key, 400, 250, g => { g.beginPath(); g.moveTo(14, 240); g.bezierCurveTo(50, 40, 350, 40, 386, 240); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 14; g.strokeStyle = P_.black; g.stroke(); g.fillStyle = dark; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(80 + (i * 47) % 250, 140 + (i * 29) % 80, 12, 0, Math.PI * 2); g.fill(); } }, { tile: 15 });
  const lava = MO.shape('lava', 420, 420, g => { g.fillStyle = P_.red; g.beginPath(); g.moveTo(170, 420); g.bezierCurveTo(60, 300, 120, 140, 210, 20); g.bezierCurveTo(300, 140, 360, 300, 250, 420); g.closePath(); g.fill(); g.fillStyle = P_.terracotta; g.beginPath(); g.moveTo(185, 420); g.bezierCurveTo(130, 320, 170, 220, 210, 130); g.bezierCurveTo(250, 220, 290, 320, 235, 420); g.closePath(); g.fill(); g.fillStyle = P_.gold; g.beginPath(); g.moveTo(195, 420); g.lineTo(210, 260); g.lineTo(225, 420); g.closePath(); g.fill(); [[60, 160], [360, 120], [100, 60], [330, 250]].forEach(([x, y]) => { g.fillStyle = P_.terracotta; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); }); }, { tile: 15, gold: [P_.gold] });
  const plus = MO.text('plus', '+', { size: 220, col: P_.ochre }), cross = MO.text('cross', '×', { size: 460, col: P_.red });
  const person = MO.motif('person', { k: 1.6 }), column = MO.motif('column', { k: 1.6 }), sack = MO.motif('sack', { k: 1.4 });
  // ═════ 01 · cimento [0 → C1] "Os romanos não tinham cimento como o nosso." ═════
  const T_RO = w('romanos', 0, 0.3), T_CI = w('cimento', T_RO, 1.2), T_NO = w('nosso', T_CI, 2.0);
  MO.clickAt(0.05); MO.clickAt(T_CI); cue(T_NO, 'stamp', -4); kick(T_NO + 0.3, 0.8, 0.5);
  SC.cimento = {
    noHeadline: () => true,
    back: (T, K, t) => MO.bg.floor(K, t),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.03 * Math.min(1, t / C1) }),
    draw(T, K, t) {
      MO.place(K, column, 760, 520, MO.lay(t, 0, 0.8), { t, order: 'up' });
      MO.place(K, person, 70, 560, MO.lay(t, 0.02, 1.0), { t, from: 'scatter', order: 'radial' });
      MO.place(K, sack, 430, 1180, MO.lay(t, T_CI - 0.1, 0.7), { t });
      MO.place(K, cross, 420, 1120, MO.lay(t, T_NO, 0.45), { t, order: 'random', spread: 0.4 });
    },
    top: (T, K, t) => MO.captions(K, t),
  };
  // ═════ 02 · vulcao [C1 → C2] "Eles misturavam cal com cinza de vulcão." ═════
  const T_MI = w('misturavam', C1, C1 + 0.4), T_CA = w('cal', T_MI, C1 + 1.0), T_CZ = w('cinza', T_CA, C1 + 1.6), T_VU = w('vulcão', T_CZ, C1 + 2.2);
  MO.clickAt(T_MI); MO.clickAt(T_CA); MO.clickAt(T_CZ); cue(T_VU, 'boom', -6); kick(T_VU + 0.2, 1, 0.6);
  const amph = MO.motif('amphora', { k: 1.4 }), lime = heap('lime', P_.white, P_.stone), ash = heap('ash', P_.grey, '#5b564e'), volc = MO.motif('volcano', { k: 1.45 });
  SC.vulcao = {
    noHeadline: () => true,
    back: (T, K, t) => MO.bg.floor(K, t),
    cam: t => { const sh = t > T_VU ? Math.sin((t - T_VU) * 40) * 8 * Math.exp(-(t - T_VU) * 4) : 0; return { x: sh, y: 0, z: 1 }; },
    draw(T, K, t) {
      MO.place(K, volc, 90, 380, MO.lay(t, C1 + 0.02, 1.1), { t, order: 'up', from: 'below' });
      MO.place(K, lava, 372, 300, MO.lay(t, T_VU, 0.5), { t, s: 0.8, order: 'up', from: 'below', spread: 0.5 });
      MO.place(K, amph, 358, 1110, MO.lay(t, T_MI - 0.1, 0.7), { t });
      MO.place(K, lime, 40, 1520, MO.lay(t, T_CA - 0.05, 0.6), { t });
      MO.place(K, ash, 640, 1520, MO.lay(t, T_CZ, 0.6), { t });
    },
    top: (T, K, t) => MO.captions(K, t),
  };
  // ═════ 03 · mar [C2 → C3] "Quando a água do mar entrava, a pedra ficava mais forte." ═════
  const T_AG = w('água', C2, C2 + 0.4), T_PE = w('pedra', T_AG, C2 + 1.6), T_FO = w('forte', T_PE, C2 + 2.4);
  MO.clickAt(T_AG); MO.clickAt(T_PE); cue(T_FO, 'shimmer', -4); kick(T_FO + 0.05, 0.8, 0.4);
  const wv1 = MO.motif('wave', { k: 1.04 }), wv2 = MO.motif('wave', { k: 1.04, col: P_.teal, bg: P_.sky }), blk = MO.motif('block', { k: 1.7 }), blkX = MO.motif('block', { k: 1.7, crystals: true, gold: [P_.gold] }), fish = MO.motif('fish', { k: 1.0 });
  SC.mar = {
    noHeadline: () => true,
    back: (T, K, t) => MO.bg.floor(K, t),
    draw(T, K, t) {
      [1360, 1485, 1610, 1735].forEach((y, i) => MO.place(K, i % 2 ? wv2 : wv1, 20, y, MO.lay(t, (i < 2 ? C2 + 0.02 : T_AG - 0.1) + (i % 2) * 0.12, 0.6), { t, order: 'left', from: 'below' }));
      const strong = t > T_FO;
      MO.place(K, strong ? blkX : blk, 234, 560, strong ? 1 : MO.lay(t, Math.min(T_PE - 0.1, C2 + 0.6), 0.9), { t, order: 'up' });
      if (strong) { const k = MO.pop(t, T_FO); K.save(); K.globalAlpha = Math.max(0, 1 - (t - T_FO) * 1.5); K.strokeStyle = P_.gold; K.lineWidth = 10; K.beginPath(); K.arc(540, 820, 300 + 200 * k, 0, Math.PI * 2); K.stroke(); K.restore(); }
      MO.place(K, fish, 700 - ((t - C2) * 90) % 500, 1560, MO.lay(t, T_AG, 0.6), { t });
    },
    top: (T, K, t) => MO.captions(K, t),
  };
  // ═════ 04 · portos [C3 → END] "Por isso os portos deles estão de pé há dois mil anos." ═════
  const T_PO = w('portos', C3, C3 + 0.5), T_PE2 = w('pé', T_PO, C3 + 1.4), T_DO = w('dois', T_PE2, C3 + 1.8), T_AN = w('anos', T_DO, C3 + 2.5);
  MO.clickAt(T_PO); MO.clickAt(T_PE2); cue(T_DO, 'impact', -4); kick(T_DO + 0.3, 1, 0.5); MO.clickAt(T_AN);
  const arches = MO.motif('arches', { k: 1.0 }), boat = MO.motif('boat', { k: 1.1 }), n2000 = MO.text('n2000', '2000', { size: 280, col: P_.gold, gold: [P_.gold] }), anos = MO.text('anos', 'ANOS', { size: 130, col: P_.red });
  const star = MO.motif('star', { k: 0.8 });
  SC.portos = {
    noHeadline: () => true,
    back: (T, K, t) => MO.bg.floor(K, t),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.04 * MO.draw(t, T_DO, 1.2) }),
    draw(T, K, t) {
      [1730].forEach((y, i) => MO.place(K, wv1, 20, y, MO.lay(t, C3 + 0.02, 0.5), { t, order: 'left' }));
      MO.place(K, arches, 90, 1320, MO.lay(t, C3 + 0.05, 0.8), { t, order: 'up' });
      MO.place(K, boat, 254 + Math.sin(t * 1.3) * 10, 930, MO.lay(t, T_PO - 0.1, 0.6), { t });
      const nw = n2000.w || 0;
      MO.place(K, n2000, 540 - 360, 330, MO.lay(t, T_DO - 0.05, 0.7), { t, order: 'left', from: 'scatter' });
      MO.place(K, anos, 540 - 200, 690, MO.lay(t, T_AN - 0.05, 0.5), { t });
      MO.place(K, star, 110, 700, MO.lay(t, T_AN, 0.4), { t, order: 'radial' }); MO.place(K, star, 810, 700, MO.lay(t, T_AN + 0.1, 0.4), { t, order: 'radial' });
    },
    top: (T, K, t) => MO.captions(K, t),
  };
})();
