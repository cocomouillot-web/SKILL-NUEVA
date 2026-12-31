/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ sticker reel: notifications steal your focus ═════════════
// cerebro  [0 → C2]   pink: the brain sticker slaps in · battery peels on and drains on "energia" · DEMAIS! slaps · phone drops on "celular"
// notif    [C2 → C3]  teal: phone in the middle · notification stickers pop out one per stressed word · the eye is pulled off on "atenção" ·
//                     clock + 20 MIN on "vinte minutos"
// conta    [C3 → C4]  yellow: three bells slam on "três" "toques" · the hourglass flies away on "embora" · 1 HORA peels off
// silencio [C4 → end] violet: the old frame peels away · bulb on "solução" · bell with a slash on "silencia" · sun + check on "dia",
//                     the tired brain becomes the happy one, star stickers rain
(() => {
  const P = ST.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_ENE = W_('energia', 0, 1.2), T_DEM = W_('demais', 0, 1.7), T_CEL = W_('celular', 0, 2.7);
  const T_NOT = W_('notifica', C2, C2 + 0.5), T_ROU = W_('rouba', C2, C2 + 1.1), T_ATE = W_('atenção', C2, C2 + 1.8), T_VIN = W_('vinte', C2, C2 + 2.6);
  const T_TRE = W_('três', C3, C3 + 0.1), T_TOQ = W_('toques', C3, C3 + 0.5), T_HOR = W_('hora', C3, C3 + 1.4), T_EMB = W_('embora', C3, C3 + 2.2);
  const T_SOL = W_('solução', C4, C4 + 0.4), T_SIL = W_('silencia', C4, C4 + 1.4), T_GAN = W_('ganha', C4, C4 + 2.6), T_DIA = W_('dia', C4, C4 + 3);
  cue(0.03, 'stamp', -2); cue(T_ENE, 'swoosh', -6); cue(T_DEM, 'stamp'); cue(T_CEL, 'thud', -2);
  cue(C2, 'whoosh', -4); cue(T_NOT, 'pop'); cue(T_ROU, 'pop', -2); cue(T_ATE, 'swoosh', -4); cue(T_VIN, 'stamp');
  cue(C3, 'whoosh', -4); cue(T_TRE, 'impact', -4); cue(T_TOQ, 'ding', -4); cue(T_EMB, 'whoosh', -2);
  cue(C4, 'swoosh'); cue(T_SOL, 'pop', -2); cue(T_SIL, 'stamp'); cue(T_DIA, 'ding'); cue(T_DIA + 0.2, 'shimmer', -4);
  kick(T_DEM + 0.02, 0.6, 0.6); kick(T_VIN + 0.02, 0.6, 0.6); kick(T_SIL + 0.02, 0.7, 0.7);
  const top = (T, K, t) => ST.captions(K, t);

  // ── cerebro ──
  const page1 = (K, t) => {
    ST.bg(K, t, { col: ST.bgs.pink, pattern: 'dots' });
    ST.sticker(K, 'brain', c => PR.brain(c, 1.25), 520, 900 + ST.bounce(t, T_DEM, 30), { t, t0: 0, size: [380, 330], s: 1.35, rot: -4, curl: 0.6 });
    const lvl = t < T_ENE ? 1 : Math.max(0.12, 1 - (t - T_ENE) * 0.9);
    ST.sticker(K, 'bat' + Math.round(lvl * 10), c => ST.art.battery(c, 0.8, { v: Math.round(lvl * 10) / 10 }), 270, 1330, { t, t0: T_ENE - 0.2, mode: 'peel', from: 'tl', size: [240, 140], s: 1.3, rot: 8, shine: false });
    ST.word(K, 'DEMAIS!', 760, 560, { t, t0: T_DEM, size: 120, col: P.yellow, rot: 8 });
    ST.sticker(K, 'phone', c => ST.art.phone(c, 1), 800, 1300, { t, t0: T_CEL - 0.05, mode: 'drop', size: [180, 300], s: 1.1, rot: -12 });
  };
  SC.cerebro = { noHeadline: () => true, top, back: (T, K, t) => page1(K, t) };

  // ── notif ──
  const NOTES = [T_NOT, T_NOT + 0.25, T_ROU, T_ROU + 0.3];
  SC.notif = { noHeadline: () => true, top, back(T, K, t) {
    ST.bg(K, t, { col: ST.bgs.teal, pattern: 'grid' });
    ST.sticker(K, 'phoneBig', c => ST.art.phone(c, 1.6, { col: '#bff0ff' }), 540, 1050, { t, t0: C2 + 0.02, mode: 'slap', size: [270, 460], s: 1.15, rot: 3 });
    NOTES.forEach((tn, i) => ST.sticker(K, 'notif' + i, c => PR.notif(c, 1, { n: String(i + 1), col: [P.red, P.violet, P.orange, P.green][i] }), 540 + (i % 2 ? 90 : -80), 660 + i * 120, { t, t0: tn, mode: 'pop', size: [420, 140], s: 1.0, rot: (i % 2 ? 5 : -6) }));
    ST.sticker(K, 'eye', c => ST.art.eye(c, 0.9), 230, 1350, { t, t0: C2 + 0.3, mode: 'peel', from: 'bl', size: [280, 180], s: 1.1, rot: -8, out: T_ATE + 0.1, outMode: 'peel' });
    if (t > T_VIN) { ST.sticker(K, 'clock', c => ST.art.clock(c, 0.9), 830, 1350, { t, t0: T_VIN, size: [250, 250], s: 1.0, rot: 10 }); ST.word(K, '20 MIN', 540, 1580, { t, t0: T_VIN + 0.12, size: 130, col: P.white, col2: P.red, rot: -4 }); }
    ST.burst(K, 540, 700, t - T_NOT, { col: '#fff' });
  } };

  // ── conta ──
  const page3 = (K, t) => {
    ST.bg(K, t, { col: ST.bgs.yellow, pattern: 'stripes' });
    const B = [[260, 760, T_TRE, -12], [540, 690, T_TOQ - 0.15, 4], [820, 760, T_TOQ + 0.12, 14]];
    B.forEach(([x, y, tt, r], i) => ST.sticker(K, 'bell', c => PR.bell(c, 1), x, y + ST.bounce(t, tt + 0.1, 24), { t, t0: tt, size: [240, 260], s: 0.95, rot: r + ST.wiggle(t, tt + 0.1) }));
    ST.sticker(K, 'hour', c => PR.hourglass(c, 1), 540, 1170, { t, t0: T_HOR - 0.25, mode: 'drop', size: [230, 320], s: 1.2, rot: -6, out: T_EMB + 0.05, outMode: 'fly' });
    ST.word(K, '1 HORA', 540, 1500, { t, t0: T_HOR, size: 150, col: P.red, col2: P.ink, rot: 3, out: T_EMB + 0.25, outMode: 'peel' });
  };
  SC.conta = { noHeadline: () => true, top, back: (T, K, t) => page3(K, t) };

  // ── silencio ──
  SC.silencio = { noHeadline: () => true, top, back(T, K, t) {
    ST.bg(K, t, { col: ST.bgs.violet, pattern: 'stars' });
    ST.sticker(K, 'bulb', c => ST.art.bulb(c, 0.9), 250, 640, { t, t0: T_SOL, mode: 'pop', size: [220, 280], s: 1.0, rot: -10 });
    ST.sticker(K, 'belloff', c => PR.bell(c, 1, { off: 1 }), 540, 930, { t, t0: T_SIL, size: [280, 290], s: 1.45, rot: 4 });
    const happy = t > T_DIA;
    ST.sticker(K, happy ? 'brainH' : 'brainT', c => (happy ? PR.brain : PR.brainTired)(c, 1), 300, 1360 + ST.bounce(t, T_DIA, 36), { t, t0: C4 + 0.1, mode: happy ? 'none' : 'peel', from: 'bl', size: [300, 270], s: 1.15, rot: -6 });
    ST.sticker(K, 'sun', c => ST.art.sun(c, 0.9), 800, 1330, { t, t0: T_GAN, mode: 'peel', from: 'br', size: [300, 300], s: 1.05, rot: 8 });
    ST.sticker(K, 'ok', c => ST.art.check(c, 0.6), 880, 600, { t, t0: T_DIA, size: [170, 170], s: 1.1, rot: 10 });
    for (let i = 0; i < 9; i++) { const R = ST.rng(i + 5), tt = T_DIA + 0.1 + i * 0.07; ST.sticker(K, 'mini' + (i % 3), c => ST.art[['star', 'heart', 'sparkle'][i % 3]](c, 0.35), 100 + R() * 880, 450 + R() * 1100, { t, t0: tt, mode: 'pop', size: [110, 110], s: 0.9, rot: (R() - 0.5) * 40, shine: false }); }
    ST.peelAway(K, t, C4, x => page3(x, C4 - 0.02), { from: 'br' });
  } };
})();
