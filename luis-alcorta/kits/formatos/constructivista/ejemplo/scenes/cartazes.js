/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the four posters ═════════════
// torre  [0 → C2]   red sun, black diagonal · the lattice tower stacks up · 160 METROS block type · radio lines · the hand points
// dentro [C2 → C3]  slash wipe · a crane gets a red X · the tower telescopes up one ring per word · UM ANEL POR VEZ
// aco    [C3 → C4]  split wipe · a shouting profile with sound lines · 1/4 · a ring of steel with a red quarter
// fim    [C4 → end] slash wipe · the whole tower on a red sun · a face looking up · 100 ANOS · DE PÉ
(() => {
  const P = CONS.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_TOR = W_('torre', 0, 0.2), T_RAD = W_('rádio', 0, 0.6), T_CEN = W_('cento', 0, 1.2), T_MET = W_('metros', 0, 2.2), T_ACO = W_('aço', 0, 3.4), T_CRU = W_('cruzado', 0, 3.8);
  const T_GUI = W_('guindaste', C2, C2 + 0.8), T_SUB = W_('subiu', C2, C2 + 1.8), T_DEN = W_('dentro', C2, C2 + 2.2), T_ANE = W_('anel', C2, C2 + 2.8), T_TEL = W_('telescópio', C2, C2 + 3.6);
  const T_QUA = W_('quarto', C3, C3 + 0.5), T_AC2 = W_('aço', C3, C3 + 0.9), T_COM = W_('comum', C3, C3 + 1.6);
  const T_CEM = W_('cem', C4, C4 + 0.1), T_ANO = W_('anos', C4, C4 + 0.4), T_PE = W_('pé', C4, C4 + 1.6);
  cue(0.02, 'impact', -4); cue(T_RAD, 'pop', -4); cue(T_CEN, 'stamp', -2); cue(T_MET, 'thud', -4); cue(T_CRU, 'swoosh', -4);
  cue(C2, 'whoosh'); cue(T_GUI, 'stamp'); cue(T_SUB, 'thud', -4); cue(T_ANE, 'thud', -4); cue(T_TEL, 'thud', -2);
  cue(C3, 'whoosh'); cue(T_QUA, 'impact', -2); cue(T_COM, 'thud', -4);
  cue(C4, 'whoosh'); cue(T_ANO, 'stamp'); cue(T_PE, 'boom', -4);
  const SECS = [[300, 170, 118], [250, 118, 84], [210, 84, 60], [170, 60, 42]];

  // ── torre ──
  SC.torre = { noHeadline: () => true, back(T, K, t) {
    CONS.paper(K, t);
    CONS.disc(K, 720, 900, 360, P.red, { t, t0: 0.02 });
    CONS.band(K, 540, 1600, 1700, 150, -24, P.black, { t, t0: 0.12, from: 1 });
    CONS.band(K, 220, 560, 900, 26, -24, P.black, { t, t0: T_MET + 0.1 });
    const top = CONS.lattice(K, 700, 1440, t, { secs: SECS, rise: SECS.map((s, i) => (t - (T_TOR - 0.1 + i * 0.32)) / 0.4), spin: 0.05 }).top;
    if (t > T_RAD) CONS.lines(K, top[0], top[1] - 90, -90, t, { t0: T_RAD, n: 5, len: 220, spread: 90, lw: 14 });
    CONS.block(K, '160', 70, 880, { t, t0: T_CEN, size: 330, rot: -12, col: P.black });
    CONS.block(K, 'METROS', 110, 990, { t, t0: T_MET, size: 110, rot: -12, col: P.cream, plate: P.black, font: 'cond' });
    CONS.photo(K, 'hand', 340, 1180, 0.62, -18, t, { t0: T_CRU - 0.05, from: [-1, 0.2] });
    CONS.slash(K, t, C2);
  }, top: (T, K, t) => CONS.captions(K, t) };

  // ── dentro ──
  SC.dentro = { noHeadline: () => true, back(T, K, t) {
    CONS.paper(K, t);
    CONS.band(K, 760, 900, 300, 1400, 0, P.red, { t, t0: C2 + 0.05, from: -1 });
    CONS.grid(K, 80, 500, 180, 180, t, { n: 5 });
    CONS.crane(K, 300, 860, 0.74, t, { t0: C2 + 0.1, cross: T_GUI + 0.05, from: [-1, -0.2] });
    const rise = [1, (t - T_SUB) / 0.45, (t - T_ANE) / 0.45, (t - T_TEL) / 0.45];
    const top = CONS.lattice(K, 760, 1440, t, { secs: SECS, rise, spin: 0.05, col: P.black, back: 'rgba(22,20,18,0.45)' }).top;
    [T_SUB, T_ANE, T_TEL].forEach(tt => { if (t > tt && t < tt + 0.5) CONS.lines(K, 760, top[1] + 10, -90, t, { t0: tt, n: 3, len: 140, spread: 70, lw: 10, col: P.black }); });
    CONS.stack(K, ['UM ANEL', 'POR VEZ'], 90, 1300, { t, t0: T_ANE, size: 120, rot: -12, cols: [P.black, P.red], lead: 0.95 });
    CONS.slash(K, t, C2); CONS.split(K, t, C3);
  }, top: (T, K, t) => CONS.captions(K, t) };

  // ── aco ──
  SC.aco = { noHeadline: () => true, back(T, K, t) {
    CONS.paper(K, t);
    CONS.band(K, 540, 1060, 1900, 420, -24, P.black, { t, t0: C3 + 0.02, from: -1 });
    CONS.block(K, '1/4', 60, 900, { t, t0: T_QUA, size: 360, rot: -12, col: P.red });
    CONS.disc(K, 330, 1230, 210, P.cream, { t, t0: T_AC2 - 0.05, ring: 42 });
    CONS.disc(K, 330, 1230, 210, P.red, { t, t0: T_QUA + 0.15, a0: -Math.PI / 2, a1: 0 });
    CONS.block(K, 'COMUM', 200, 1500, { t, t0: T_COM, size: 90, rot: -12, col: P.black, plate: P.cream, font: 'cond' });
    CONS.photo(K, 'shout', 800, 1130, 0.8, 0, t, { t0: C3 + 0.08, from: [1, 0.3] });
    CONS.lines(K, 620, 1090, 196, t, { t0: T_QUA, n: 4, len: 200, spread: 40, lw: 14 });
    CONS.split(K, t, C3); CONS.slash(K, t, C4, { ang: 24 });
  }, top: (T, K, t) => CONS.captions(K, t) };

  // ── fim ──
  SC.fim = { noHeadline: () => true, back(T, K, t) {
    CONS.paper(K, t);
    CONS.disc(K, 740, 900, 300, P.red, { t, t0: C4 + 0.05 });
    CONS.disc(K, 740, 900, 390, P.black, { t, t0: C4 + 0.15, ring: 14 });
    CONS.band(K, 540, 1460, 1800, 120, -10, P.black, { t, t0: C4 + 0.1, from: 1 });
    CONS.lattice(K, 770, 1420, t, { secs: SECS, spin: 0.08 });
    CONS.photo(K, 'back', 270, 1250, 0.7, -4, t, { t0: C4 + 0.2, from: [-1, 0.5] });
    CONS.block(K, '100 ANOS', 60, 640, { t, t0: T_ANO - 0.05, size: 150, rot: -12, col: P.black });
    CONS.block(K, 'DE PÉ', 470, 1350, { t, t0: T_PE - 0.05, size: 150, rot: -12, col: P.cream, plate: P.red });
    CONS.slash(K, t, C4, { ang: 24 });
  }, top: (T, K, t) => CONS.captions(K, t) };
})();
