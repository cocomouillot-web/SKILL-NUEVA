/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the four title cards ═════════════
// abre   [0 → C2]   orange field · rings · the agent walks in with a case · GUERRA FRIA · a page flies in · it becomes a full stop (arrows)
// truque [C2 → C3]  bar wipe · teal field · MICROPUNTO credit · a page shrinks in steps into a dot · a grain of sand beside it
// carta  [C3 → C4]  mustard field · the letter slides in with the dot · border post, barrier lifts, dashed route, the agent runs
// fim    [C4 → end] iris · ink frame with one spotlight on the dot · the giant eye looks and blinks · UM SIMPLES PONTO
(() => {
  const P = SPY.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_ESP = W_('espiões', 0, 0.9), T_PAG = W_('páginas', 0, 1.8), T_PON = W_('ponto', 0, 3.0);
  const T_MIC = W_('micropunto', C2, C2 + 1.0), T_DOC = W_('documento', C2, C2 + 1.8), T_ENC = W_('encolhido', C2, C2 + 2.4), T_GRA = W_('grão', C2, C2 + 3.6);
  const T_COL = W_('colado', C3, C3 + 0.1), T_CAR = W_('carta', C3, C3 + 0.8), T_ATR = W_('atravessava', C3, C3 + 1.6), T_FRO = W_('fronteira', C3, C3 + 2.4);
  const T_NIN = W_('ninguém', C4, C4 + 0.1), T_DES = W_('desconfia', C4, C4 + 0.7), T_SIM = W_('simples', C4, C4 + 1.4), T_PT2 = W_('ponto', C4, C4 + 1.9);
  cue(0.02, 'whoosh', -4); cue(T_ESP, 'swoosh', -4); cue(T_PAG, 'whoosh', -2); cue(T_PON, 'impact'); cue(T_PON + 0.25, 'stamp', -4);
  cue(C2, 'whoosh'); cue(T_MIC, 'impact', -2); cue(T_DOC, 'swoosh', -4); cue(T_ENC, 'riser', -6); cue(T_GRA, 'pop', -2);
  cue(C3, 'whoosh'); cue(T_COL, 'thud', -2); cue(T_ATR, 'swoosh', -4); cue(T_FRO, 'impact', -2);
  cue(C4, 'whoosh', -2); cue(T_DES, 'shimmer', -4); cue(T_SIM, 'stamp', -2); cue(T_PT2, 'boom', -4);

  // ── abre ──
  SC.abre = { noHeadline: () => true, back(T, K, t) {
    SPY.field(K, t, P.orange);
    const [sx, sy] = NS_shake(t, [T_PON], 12); K.save(); K.translate(sx, sy);
    SPY.bars(K, t, { t0: 0, n: 3, dir: 'h', x: 0, y: 1500, w: 1080, h: 420, gap: 16, cols: [P.ink, P.teal, P.cream], from: 1 });
    SPY.rings(K, 690, 980, 360, t, { t0: 0.05, n: 7, cols: [P.ink, P.cream, P.ink, P.cream, P.teal], pulse: T_PON });
    // the page flies into the rings, then collapses into a full stop
    const fly = SPY.spr(SPY.step(t - T_PAG, 12), 1.6, 0.55), col = SPY.ei(SPY.step(t - (T_PON - 0.15), 12) / 0.3);
    if (t >= T_PAG && col < 1) SPY.page(K, SPY.lp(1200, 690, fly), SPY.lp(400, 980, fly), 0.62 * (1 - col) + 0.02, { rot: SPY.lp(40, -6, fly) + col * 90 });
    if (t >= T_PON - 0.05) { const k = 1 + SPY.ring(t - T_PON - 0.1, 3, 7) * 0.25; SPY.disc(K, 690, 980, 70 * Math.min(1, col * 1.2) * k, P.ink, { seed: 600, boil: t }); }
    SPY.arrow(K, 60, 1310, 590, 1070, SPY.eo(SPY.step(t - T_PON - 0.12, 12) / 0.22), { w: 64, col: P.cream, seed: 601, boil: t });
    SPY.arrow(K, 1040, 640, 790, 900, SPY.eo(SPY.step(t - T_PON - 0.22, 12) / 0.22), { w: 54, col: P.ink, seed: 602, boil: t });
    // cast
    const x = Math.min(330, SPY.walkX(t, 0, -120, 300));
    SPY.agent(K, x, 1560, 1.3, { t, pose: x < 330 ? 'walk' : 'stand', ph: t * 1.6, item: 'case', echo: 'rgba(196,48,31,0.55)' });
    if (t >= T_ESP - 0.1) { const u = SPY.eo(SPY.step(t - T_ESP + 0.1, 12) / 0.3); SPY.lady(K, SPY.lp(1240, 960, u), 1560, 1.2, { t, pose: 'peek', flip: -1, band: P.mustard, echo: 'rgba(22,119,128,0.55)' }); }
    SPY.title(K, 'GUERRA FRIA', 540, 600, { t, t0: 0.15, size: 132, col: P.cream, plate: P.ink, seed: 4 });
    K.restore();
    SPY.barWipe(K, t, C2, { cols: [P.teal, P.ink, P.cream, P.teal, P.mustard, P.ink] });
  }, top: (T, K, t) => SPY.captions(K, t) };

  // ── truque ──
  SC.truque = { noHeadline: () => true, back(T, K, t) {
    SPY.field(K, t, P.teal);
    SPY.bars(K, t, { t0: C2 + 0.1, n: 4, dir: 'v', x: 60, y: 1460, w: 960, h: 520, gap: 22, cols: [P.ink, P.cream, P.orange, P.ink], from: 1 });
    SPY.credit(K, 'o truque se chamava', 'MICROPUNTO', 540, 640, { t, t0: T_MIC - 0.05, size: 128, col: P.cream });
    const cx = 540, cy = 1060;
    SPY.rings(K, cx, cy, 290, t, { t0: C2 + 0.05, n: 6, cols: [P.cream, P.ink, P.cream, P.orange], spin: -0.25, pulse: T_GRA });
    // page → dot in stop-motion steps
    const sh = SPY.step(SPY.cl((t - T_ENC) / Math.max(0.6, T_GRA - T_ENC - 0.2)), 6), pin = SPY.spr(SPY.step(t - T_DOC, 12), 1.8, 0.5);
    if (t >= T_DOC && sh < 1) SPY.page(K, cx, cy, (0.72 * (1 - sh) + 0.04) * pin, { rot: -4 + sh * 30 });
    if (sh >= 1) SPY.disc(K, cx, cy, 30, P.ink, { seed: 610, boil: t });
    if (t >= T_GRA) {
      const u = SPY.spr(SPY.step(t - T_GRA, 12), 2, 0.5);
      K.save(); K.translate(cx + 300, cy + 170); K.scale(u * 1.2, u * 1.2);
      SPY.paper(K, [[-70, -40], [-10, -78], [62, -52], [80, 10], [40, 66], [-36, 72], [-82, 22]], P.mustard, { seed: 611, boil: t });
      K.font = SPY.serif(46); K.fillStyle = P.cream; K.textAlign = 'center'; K.fillText('areia', 0, 130); K.restore();
      SPY.arrow(K, cx + 190, cy + 130, cx + 50, cy + 30, SPY.eo(SPY.step(t - T_GRA - 0.1, 12) / 0.2), { w: 34, col: P.cream, seed: 612 });
    }
    SPY.barWipe(K, t, C2, { cols: [P.teal, P.ink, P.cream, P.teal, P.mustard, P.ink] });
  }, top: (T, K, t) => SPY.captions(K, t) };

  // ── carta ──
  SC.carta = { noHeadline: () => true, back(T, K, t) {
    SPY.field(K, t, P.mustard);
    SPY.bars(K, t, { t0: C3, n: 2, dir: 'h', x: 0, y: 1560, w: 1080, h: 360, gap: 14, cols: [P.ink, P.orange], from: -1 });
    SPY.bars(K, t, { t0: C3 + 0.05, n: 3, dir: 'v', x: 760, y: 0, w: 320, h: 1560, gap: 12, cols: [P.orange, P.cream, P.teal], from: -1 });
    const lift = SPY.eo(SPY.step(t - T_FRO, 12) / 0.3);
    SPY.dash(K, 40, 1240, 1040, 1240, SPY.cl((t - T_ATR) / Math.max(0.5, T_FRO - T_ATR + 0.4)), { col: P.ink, lw: 12 });
    // border post on the right, barrier arm across the route (lifts on "fronteira")
    K.save(); K.translate(930, 1430); K.scale(-1, 1); SPY.border(K, 0, 0, 400, { lift, arm: 420 }); K.restore();
    const ein = SPY.spr(SPY.step(t - T_COL + 0.05, 12), 1.7, 0.55), go = SPY.eio(SPY.cl((t - T_ATR) / Math.max(0.8, T_FRO - T_ATR + 0.5)));
    const dp = SPY.envelope(K, SPY.lp(-500, 470, ein) + go * 140, 900 + Math.sin(t * 3) * 6 - go * 40, 1.08, { rot: -5 + go * 8, dot: true, dotS: 1.8 });
    if (dp && t >= T_CAR) { SPY.rings(K, dp[0], dp[1], 64, t, { t0: T_CAR, n: 3, cols: [P.red, P.cream], spin: 1 }); SPY.disc(K, dp[0], dp[1], 18, P.ink, { seed: 615, boil: t }); }
    if (dp && t >= T_CAR + 0.1) SPY.arrow(K, dp[0] - 330, dp[1] + 300, dp[0] - 60, dp[1] + 50, SPY.eo(SPY.step(t - T_CAR - 0.1, 12) / 0.2), { w: 40, col: P.ink, seed: 616 });
    const rx = SPY.walkX(t, T_ATR - 0.3, -220, 560);
    if (t > T_ATR - 0.3) SPY.agent(K, rx, 1580, 1.0, { t, pose: 'run', ph: t * 2.6, echo: 'rgba(196,48,31,0.5)' });
    SPY.title(K, 'FRONTEIRA', 540, 560, { t, t0: T_FRO, size: 124, col: P.cream, plate: P.ink, seed: 8, stagger: 0.03 });
    SPY.iris(K, t, C4, { x: 540, y: 860 });
  }, top: (T, K, t) => SPY.captions(K, t) };

  // ── fim ──
  SC.fim = { noHeadline: () => true, back(T, K, t) {
    SPY.field(K, t, P.cream);
    const cx = 540, cy = 900;
    SPY.rings(K, cx, cy, 120, t, { t0: T_PT2, n: 4, cols: [P.orange, P.cream] });
    SPY.disc(K, cx, cy, 24 + SPY.ring(t - T_PT2, 2.5, 5) * 8, P.ink, { seed: 620, boil: t });
    SPY.agent(K, 330, 1150, 0.62, { t, pose: 'look', echo: 'rgba(224,86,44,0.5)' });
    SPY.lady(K, 760, 1150, 0.6, { t, pose: t > T_DES ? 'point' : 'stand', flip: -1, band: P.teal, echo: 'rgba(22,119,128,0.5)' });
    // spotlight glides onto the dot and narrows
    const R = t2 => SPY.lp(560, 300, SPY.eio((t2 - C4) / 1.2)), X = t2 => cx + Math.sin((t2 - C4) * 1.4) * 80 * (1 - SPY.cl((t2 - T_DES) / 0.6));
    SPY.spot(K, t, X, cy, R, { col: P.ink });
    if (t >= T_DES - 0.1) { const u = SPY.spr(SPY.step(t - T_DES + 0.1, 12), 1.8, 0.5); SPY.eye(K, 540, 500, 0.62 * u, t, { look: [0, 0.9], blink: [T_DES + 0.9], iris: P.orange }); }
    SPY.title(K, 'UM SIMPLES', 540, 1290, { t, t0: T_SIM, size: 104, col: P.cream, seed: 11, stagger: 0.03 });
    SPY.title(K, 'PONTO.', 540, 1410, { t, t0: T_PT2, size: 112, col: P.ink, plate: P.orange, seed: 12, stagger: 0.04 });
    SPY.iris(K, t, C4, { x: 540, y: 860 });
  }, top: (T, K, t) => SPY.captions(K, t) };

  function NS_shake(t, times, a) { let dx = 0, dy = 0; for (const tt of times) { dx += SPY.ring(t - tt, 11, 9) * a; dy += SPY.ring(t - tt - 0.02, 13, 9) * a * 0.6; } return [dx, dy]; }
})();
