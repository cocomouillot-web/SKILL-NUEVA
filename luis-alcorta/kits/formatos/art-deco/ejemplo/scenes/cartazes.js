/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the four posters ═════════════
// corrida [0 → C2]   1929 medallion · two towers rise side by side · height ruler · a half sunburst rises on "alto" · bulbs frame
// segredo [C2 → C3]  doors · close on the right tower's crown · the hidden needle drawn dashed · "38 M" plate with a ruler
// agulha  [C3 → C4]  both towers · the rival tops out (glint) · the needle rises out of the crown · clock runs 90 minutes
// titulo  [C4 → end] fan wipe · poster finale: the winner on a full sunburst, marquee plate O MAIS ALTO, bulbs chase
(() => {
  const P = DECO.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_ARR = W_('arranha', 0, 0.8), T_DIS = W_('disputavam', 0, 1.6), T_ALT = W_('alto', 0, 3.4), T_MUN = W_('mundo', 0, 4.0);
  const T_SEG = W_('segredo', C2, C2 + 1.0), T_CUP = W_('cúpula', C2, C2 + 1.8), T_AGU = W_('agulha', C2, C2 + 2.4), T_MET = W_('metros', C2, C2 + 3.6);
  const T_RIV = W_('rival', C3, C3 + 0.5), T_TER = W_('terminou', C3, C3 + 0.9), T_SUB = W_('subiu', C3, C3 + 1.6), T_NOV = W_('noventa', C3, C3 + 2.0);
  const T_TIT = W_('título', C4, C4 + 0.3), T_DON = W_('dono', C4, C4 + 1.0), T_TAR = W_('tarde', C4, C4 + 1.8);
  cue(0.02, 'shimmer', -6); cue(T_ARR, 'riser', -6); cue(T_ALT, 'impact', -4); cue(T_MUN, 'ding', -6);
  cue(C2 - 0.25, 'whoosh', -2); cue(T_SEG, 'shimmer', -4); cue(T_AGU, 'ding', -4); cue(T_MET, 'stamp', -4);
  cue(T_TER, 'pop', -4); cue(T_SUB, 'riser', -2); cue(T_NOV, 'tick', -2); cue(T_NOV + 0.6, 'impact', -2);
  cue(C4 - 0.2, 'whoosh'); cue(T_DON, 'boom', -4); cue(T_TAR, 'shimmer', -2);
  const GROUND = 1500;
  const ground = (K, t, y = GROUND) => { K.fillStyle = DECO.gold(K, 0, y, 1080, y, t); K.fillRect(60, y, 960, 5); DECO.zigzag(K, 60, y + 22, 960, t, { h: 24, n: 32, lw: 3 }); };

  // ── corrida ──
  SC.corrida = { noHeadline: () => true, back(T, K, t) {
    DECO.bg(K, t, { pattern: 'rays', cy: 1500 });
    DECO.beams(K, t, { n: 3, y: GROUND, p: DECO.eo((t - 0.2) / 1.2) });
    K.save(); DECO.path(K, DECO.stepRect(50, 430, 980, 1150, 46)); K.clip();
    DECO.cam(K, t, [[0, 540, 1180, 1.14], [T_ARR, 540, 980, 1.0], [T_ALT, 540, 960, 1.04], [T_MUN, 540, 960, 1.0]], () => {
    DECO.sunburst(K, 540, GROUND, 760, t, { n: 44, p: DECO.eio((t - T_ALT) / 0.8), half: true, alpha: 0.75 });
    const pa = DECO.eio((t - T_ARR + 0.2) / 1.6), pb = DECO.eio((t - T_DIS + 0.1) / 1.6);
    const a = DECO.tower(K, 300, GROUND, 250, 900 * DECO.lp(0.75, 1, DECO.eo((t - T_DIS) / 2)), t, { p: pa, crown: 'step', seed: 2, lit: DECO.cl((t - T_ARR) / 1.5) });
    const b = DECO.tower(K, 780, GROUND, 270, 840 * DECO.lp(0.75, 1, DECO.eo((t - T_DIS) / 2.2)), t, { p: pb, crown: 'arch', seed: 5, lit: DECO.cl((t - T_DIS) / 1.5), spire: 0 });
    DECO.ruler(K, 540, GROUND - 10, 640, t, { at: Math.min(a.top[1], b.top[1]) });
    DECO.glint(K, b.top[0], b.top[1], 40, t, T_MUN);
    ground(K, t);
    });
    K.restore();
    DECO.medallion(K, 540, 560, 112, '1929', t, { t0: 0.05, size: 64, sub: 'nova york' });
    DECO.frame(K, 50, 430, 980, 1150, t, { t0: 0, dur: 1.0, step: 46, bulbs: 58, bulbT0: 0.4, bulbStep: 0.04 });
    DECO.doors(K, t, C2);
  }, top: (T, K, t) => DECO.captions(K, t) };

  // ── segredo ──
  SC.segredo = { noHeadline: () => true, back(T, K, t) {
    DECO.bg(K, t, { pattern: 'fan', cy: 700 });
    DECO.sunburst(K, 540, 700, 620, t, { n: 40, p: DECO.eio((t - C2) / 0.9), alpha: 0.45 });
    DECO.cam(K, t, [[C2, 540, 1240, 1.0], [C2 + 0.05, 540, 1100, 1.0], [T_CUP, 540, 860, 1.12], [T_AGU, 540, 700, 1.32], [T_MET - 0.1, 540, 900, 1.0]], () => {
      DECO.tower(K, 540, 2380, 620, 1900, t, { p: 1, crown: 'arch', seed: 5, lit: 0.85, spireH: 0.2, spire: 0, ghost: t > T_CUP });
      DECO.glint(K, 540, 400, 50, t, T_AGU + 0.1);
    });
    // the hidden needle glows on "agulha"
    if (t > T_AGU) { const k = 0.5 + 0.5 * Math.sin((t - T_AGU) * 6); const g = K.createRadialGradient(540, 580, 0, 540, 580, 260); g.addColorStop(0, `rgba(255,236,170,${0.22 + 0.12 * k})`); g.addColorStop(1, 'rgba(255,236,170,0)'); K.fillStyle = g; K.fillRect(280, 300, 520, 560); }
    { const u = DECO.eio((t - T_SEG + 0.1) / 0.4); if (u > 0) { const g = K.createLinearGradient(0, 1100, 0, 1360); g.addColorStop(0, 'rgba(6,5,4,0)'); g.addColorStop(0.3, `rgba(6,5,4,${0.88 * u})`); g.addColorStop(0.7, `rgba(6,5,4,${0.88 * u})`); g.addColorStop(1, 'rgba(6,5,4,0)'); K.fillStyle = g; K.fillRect(60, 1100, 960, 260); } }
    DECO.title(K, 'SEGREDO', 540, 1270, { t, t0: T_SEG, size: 130, ls: 0.22, col: 'ivory' });
    DECO.rule(K, 540, 1316, 520, DECO.eio((t - T_SEG - 0.2) / 0.5), t);
    DECO.plaque(K, 830, 560, 250, 110, '38 M', t, { t0: T_MET - 0.05, serif: true, size: 62 });
    if (t > T_MET) DECO.ruler(K, 640, 770, 400, t, { at: 400 });
    DECO.frame(K, 50, 430, 980, 1150, t, { step: 46 });
    DECO.doors(K, t, C2);
  }, top: (T, K, t) => DECO.captions(K, t) };

  // ── agulha ──
  SC.agulha = { noHeadline: () => true, back(T, K, t) {
    DECO.bg(K, t, { pattern: 'chevron', cy: 1300 });
    const sp = DECO.eio((t - T_SUB) / Math.max(1.0, T_NOV - T_SUB + 0.7));
    DECO.beams(K, t, { n: 2, y: GROUND, xs: [180, 920], a: 0.8 });
    K.save(); DECO.path(K, DECO.stepRect(50, 430, 980, 1150, 46)); K.clip();
    DECO.cam(K, t, [[C3, 540, 960, 1.0], [T_RIV, 360, 980, 1.18], [T_SUB - 0.1, 720, 900, 1.2], [T_NOV, 700, 760, 1.14], [T_NOV + 0.7, 540, 960, 1.0]], () => {
    DECO.sunburst(K, 780, 640, 560, t, { n: 40, p: DECO.eio((t - T_NOV - 0.5) / 0.6), alpha: 0.55 });
    const a = DECO.tower(K, 300, GROUND, 250, 900, t, { p: 1, crown: 'step', seed: 2, lit: 1 });
    if (t > T_TER) { const u = DECO.eo((t - T_TER) / 0.4); K.fillStyle = DECO.gold(K, 290, 0, 330, 0, t); K.fillRect(298, a.top[1] - 90 * u, 4, 90 * u); K.beginPath(); K.moveTo(302, a.top[1] - 90 * u); K.lineTo(302 + 60 * u, a.top[1] - 75 * u + Math.sin(t * 6) * 4); K.lineTo(302, a.top[1] - 60 * u); K.fillStyle = P.ivory; K.fill(); }
    DECO.glint(K, a.top[0], a.top[1] - 90, 46, t, T_TER + 0.2);
    const b = DECO.tower(K, 780, GROUND, 270, 840, t, { p: 1, crown: 'arch', seed: 5, lit: 1, spire: sp, spireH: 0.36 });
    if (b.tip) DECO.glint(K, b.tip[0], b.tip[1], 60, t, T_NOV + 0.55);
    DECO.ruler(K, 540, GROUND - 10, 800, t, { at: b.tip ? Math.min(b.tip[1], a.top[1] - 90) : a.top[1] - 90 });
    DECO.clock(K, 540, 640, 110, t, { min: 90 * DECO.eio((t - T_NOV + 0.3) / 1.2) });
    if (t > T_NOV) DECO.title(K, '90 MIN', 540, 830, { t, t0: T_NOV, size: 70, ls: 0.16, col: 'ivory', stagger: 0.03 });
    ground(K, t);
    });
    K.restore();
    DECO.frame(K, 50, 430, 980, 1150, t, { step: 46 });
    DECO.fanWipe(K, t, C4);
  }, top: (T, K, t) => DECO.captions(K, t) };

  // ── titulo ──
  SC.titulo = { noHeadline: () => true, back(T, K, t) {
    DECO.bg(K, t, { pattern: 'rays', tint: 'jade', cy: 760 });
    DECO.beams(K, t, { n: 4, y: GROUND, speed: 0.8 });
    DECO.sunburst(K, 540, 760, 900, t, { n: 52, p: DECO.eio((t - C4) / 0.9), alpha: 0.7, spin: 0.08 });
    DECO.fan(K, 540, GROUND + 4, 330, DECO.eio((t - C4 - 0.2) / 0.8), t, { ribs: 11 });
    const b = DECO.tower(K, 540, GROUND, 300, 900, t, { p: 1, crown: 'arch', seed: 5, lit: 1, spire: 1, spireH: 0.36 });
    if (b.tip) DECO.glint(K, b.tip[0], b.tip[1], 70, t, T_TAR);
    DECO.column(K, 150, GROUND, 80, 620, t); DECO.column(K, 930, GROUND, 80, 620, t);
    DECO.plaque(K, 540, 1300, 560, 120, 'O MAIS ALTO', t, { t0: T_DON - 0.05, size: 66, bulbs: true });
    { const u = DECO.eio((t - T_TAR + 0.2) / 0.3); if (u > 0) { K.save(); K.globalAlpha = u; DECO.path(K, DECO.stepRect(170, 1378, 740, 90, 20)); K.fillStyle = 'rgba(8,7,6,0.92)'; K.fill(); K.strokeStyle = DECO.gold(K, 170, 0, 910, 0, t); K.lineWidth = 3; K.stroke(); K.restore(); } }
    DECO.title(K, 'NUMA SÓ TARDE', 540, 1448, { t, t0: T_TAR - 0.1, size: 70, ls: 0.2, stagger: 0.03 });
    ground(K, t, GROUND + 6);
    DECO.frame(K, 50, 430, 980, 1150, t, { step: 46, bulbs: 58, bulbT0: C4 + 0.2, bulbStep: 0.02 });
    DECO.fanWipe(K, t, C4);
  }, top: (T, K, t) => DECO.captions(K, t) };
})();
