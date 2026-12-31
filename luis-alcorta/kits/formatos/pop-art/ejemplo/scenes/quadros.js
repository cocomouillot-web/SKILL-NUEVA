/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the four paintings ═════════════
// radar  [0 → C2]   sky canvas with white dots · 1945 pops in letter by letter · a radar dish switches on · the engineer looks at it
// bolso  [C2 → C3]  dot wipe · pink rays · his close-up face goes from calm to worry to shock · the chocolate bar melts · a shout balloon
// pipoca [C3 → C4]  flash · a corn cob heats up next to the dish's waves · POW! · popcorn flies across the room · a striped box fills up
// forno  [C4 → end] dot wipe · a silkscreen grid: the same oven four times in four colourways · 1947 · all four switch on
(() => {
  const P = POP.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_MIL = W_('mil', 0, 0.2), T_ENG = W_('engenheiro', 0, 1.6), T_RAD = W_('radar', 0, 2.6), T_LIG = W_('ligado', 0, 3.0);
  const T_EST = W_('estranho', C2, C2 + 1.0), T_BOL = W_('bolso', C2, C2 + 1.4), T_CHO = W_('chocolate', C2, C2 + 2.0), T_DER = W_('derretido', C2, C2 + 2.6);
  const T_MIH = W_('milho', C3, C3 + 0.9), T_APA = W_('aparelho', C3, C3 + 1.5), T_POW = W_('pow', C3, C3 + 2.0), T_SAL = W_('sala', C3, C3 + 3.0);
  const T_ANO = W_('anos', C4, C4 + 0.4), T_PRI = W_('primeiro', C4, C4 + 1.0), T_FOR = W_('forno', C4, C4 + 1.4);
  cue(0.02, 'pop', -4); cue(T_MIL, 'stamp', -4); cue(T_RAD, 'pop', -6); cue(T_LIG, 'shimmer', -6);
  cue(C2, 'swoosh', -2); cue(T_EST, 'tick', -6); cue(T_CHO, 'pop', -6); cue(T_DER, 'impact', -2);
  cue(C3, 'whoosh', -4); cue(T_MIH, 'pop', -6); cue(T_POW, 'boom', -2); cue(T_SAL, 'pop', -6);
  cue(C4, 'swoosh', -2); cue(T_ANO, 'stamp', -2); cue(T_FOR, 'shimmer', -4);

  // ── radar ──
  SC.radar = { noHeadline: () => true, back(T, K, t) {
    POP.canvas(K, t, P.sky, { dots: P.white, size: 15, gap: 34, drift: 0.6 });
    POP.cam(K, t, [[0, 540, 960, 1.06], [T_ENG, 540, 960, 1.0], [T_LIG, 520, 1000, 1.04]], () => {
      // red ground band, the radar on it
      K.fillStyle = P.red; K.fillRect(-100, 1560, 1300, 600); K.fillStyle = P.black; K.fillRect(-100, 1550, 1300, 14);
      if (t > T_RAD - 0.15) { const u = POP.spr(t - T_RAD + 0.15, 2.4, 0.45); K.save(); K.translate(320, 1560); K.scale(u, u); POP.radar(K, 0, 0, 1.0, t, { on: POP.cl((t - T_LIG) / 0.3) }); K.restore(); }
      if (t > T_ENG - 0.1) { const u = POP.spr(t - T_ENG + 0.1, 2.2, 0.5); POP.face(K, POP.lp(1300, 840, u), 1250, 0.66, { t, who: 'him', expr: t > T_LIG + 0.2 ? 'smile' : 'calm', look: [-1, -0.4], glasses: true, blink: [T_RAD + 0.4] }); }
    });
    POP.title(K, '1945', 540, 650, { t, t0: T_MIL, size: 270, fill: P.yellow, shadow: P.red, rot: -6 });
    POP.dotWipe(K, t, C2, { col: P.pink });
  }, top: (T, K, t) => POP.captions(K, t) };

  // ── bolso ──
  SC.bolso = { noHeadline: () => true, back(T, K, t) {
    POP.canvas(K, t, P.pink, { rays: [P.pink, '#ffa9cf'], cx: 520, cy: 980, n: 22, spin: 0.12 });
    const [sx, sy] = POP.shake(t, [T_DER], 16);
    K.save(); K.translate(sx, sy);
    POP.cam(K, t, [[C2, 540, 960, 1.0], [T_EST, 540, 1000, 1.08], [T_DER, 540, 960, 1.0]], () => {
      const ex = t > T_DER - 0.05 ? 'shock' : t > T_EST - 0.05 ? 'worry' : 'calm';
      POP.face(K, 520, 1010, 1.0, { t, who: 'him', expr: ex, look: t > T_BOL ? [0.2, 1] : [0.6, 0], glasses: true, sweat: POP.cl((t - T_EST) / 0.4), shirt: P.sky });
      POP.chocolate(K, 560, 1500, 0.95, t, { melt: POP.cl((t - T_CHO) / (T_DER - T_CHO + 0.6)), rot: -8 });
    });
    K.restore();
    POP.balloon(K, 'Meu chocolate!', 790, 600, { t, t0: T_DER + 0.05, size: 62, maxW: 300, kind: 'shout', tail: [650, 900], fill: P.yellow });
    POP.dotWipe(K, t, C2, { col: P.pink });
    POP.flash(K, t, C3);
  }, top: (T, K, t) => POP.captions(K, t) };

  // ── pipoca ──
  SC.pipoca = { noHeadline: () => true, back(T, K, t) {
    const boom = t > T_POW - 0.02;
    if (boom) POP.canvas(K, t, P.yellow, { rays: [P.red, P.yellow], cx: 540, cy: 900, n: 18, spin: 0.25 });
    else POP.canvas(K, t, P.yellow, { dots: P.red, size: 24, gap: 44, drift: 0.4 });
    const [sx, sy] = POP.shake(t, [T_POW], 22);
    K.save(); K.translate(sx, sy);
    // the dish in the corner, its waves reaching the corn
    POP.radar(K, 170, 1330, 0.72, t, { on: 1, wave: P.sky });
    if (!boom) {
      const u = POP.spr(t - T_MIH + 0.1, 2.4, 0.45), heat = POP.cl((t - T_APA) / 0.6);
      K.save(); K.translate(640, 1060); K.scale(u, u); POP.corn(K, 0, 0, 1.45, t, { rot: -14, heat }); K.restore();
      // heat lines: short strokes that flicker around the cob
      if (heat > 0) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3, ph = (t * 3 + i * 0.37) % 1, r0 = 250 + ph * 70; K.save(); K.globalAlpha = heat * (1 - ph * 0.7); K.translate(640, 1060); K.rotate(a); K.fillStyle = P.black; K.fillRect(r0, -11, 80, 22); K.restore(); }
    } else {
      POP.box(K, 560, 1440, 1.0, t, { fill: POP.cl((t - T_POW - 0.3) / (T_SAL - T_POW + 0.4)) });
      POP.fly(K, t, T_POW, 560, 1150, { n: 44, seed: 3, speed: 1.0, spread: 2.6 });
    }
    K.restore();
    POP.pow(K, 'POW!', 540, 760, { t, t0: T_POW - 0.03, size: 210, rot: -10 });
    POP.flash(K, t, C3);
    POP.dotWipe(K, t, C4, { col: P.blue });
  }, top: (T, K, t) => POP.captions(K, t) };

  // ── forno ──
  SC.forno = { noHeadline: () => true, back(T, K, t) {
    POP.canvas(K, t, P.red, { dots: P.yellow, size: 18, gap: 36, drift: 0.8 });
    const onAt = i => POP.cl((t - T_FOR - i * 0.08) / 0.3);
    POP.grid(K, 2, 2, t, (k, cx, cy, s, way, i, tt) => POP.microwave(k, cx, cy + 30 * s, s * 0.92, tt, { col: way[1], on: onAt(i) }),
      { t0: C4 + 0.05, stagger: 0.14, x: 0, y: 470, w: 1080, h: 1100, gap: 16 });
    POP.title(K, '1947', 540, 1020, { t, t0: T_ANO - 0.05, size: 250, fill: P.yellow, shadow: P.red, rot: -8 });
    for (let i = 0; i < 7; i++) POP.popcorn(K, 90 + i * 150, 1700 + Math.sin(t * 3 + i) * 14, 1.0, i + 11, { rot: t * 0.6 });
    POP.dotWipe(K, t, C4, { col: P.blue });
  }, top: (T, K, t) => POP.captions(K, t) };
})();
