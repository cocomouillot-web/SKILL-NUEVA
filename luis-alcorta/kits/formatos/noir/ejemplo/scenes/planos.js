/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the four shots ═════════════
// noite   [0 → C2]   wet street, lamp, rain, fog · 1892 slams in · lightning on "crime" · windows go dark · he walks · rain doubles
// porta   [C2 → C3]  blinds wipe · office door in blinds light, his shadow on the wall · a torch searches · the fingerprint glows
// compara [C3 → C4]  desk under the lamp · two evidence prints slide in · matching lines connect · IGUAIS slams, both glow
// fim     [C4 → end] iris · silent-film title card: CASO ENCERRADO with the print drawn on
(() => {
  const P = NOIR.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_CRI = W_('crime', 0, 0.9), T_PER = W_('perfeito', 0, 1.6), T_TES = W_('testemunha', 0, 2.4), T_PIS = W_('pista', 0, 3.2), T_CHU = W_('chuva', 0, 4.0);
  const T_POR = W_('porta', C2, C2 + 0.4), T_MAR = W_('marca', C2, C2 + 1.0), T_DED = W_('dedo', C2, C2 + 1.5);
  const T_DET = W_('detetive', C3, C3 + 0.2), T_COM = W_('comparou', C3, C3 + 0.6), T_SUS = W_('suspeita', C3, C3 + 1.4), T_IGU = W_('iguais', C3, C3 + 2.0);
  const T_PRI = W_('primeiro', C4, C4 + 0.3), T_CAS = W_('caso', C4, C4 + 0.7), T_IMP = W_('impressão', C4, C4 + 1.5);
  cue(0.02, 'boom', -8); cue(0.12, 'stamp', -4); cue(T_CRI, 'boom', -2); cue(T_TES, 'tick', -6); cue(T_CHU, 'whoosh', -6);
  cue(C2, 'swoosh', -2); cue(T_POR, 'click', -4); cue(T_DED, 'impact', -4);
  cue(T_COM, 'swoosh', -4); cue(T_SUS, 'swoosh', -6); cue(T_IGU, 'stamp');
  cue(C4, 'whoosh', -4); cue(T_CAS, 'boom', -6); cue(T_IMP, 'shimmer', -6);

  // ── noite ──
  SC.noite = { noHeadline: () => true, back(T, K, t) {
    const [wx, wy] = NOIR.weave(t), [sx, sy] = NOIR.shake(t, [T_CRI], 10);
    K.save(); K.translate(wx + sx, wy + sy);
    NOIR.cam(K, t, [[0, 540, 1000, 1.1], [T_CRI, 540, 960, 1.0], [T_PIS, 560, 980, 1.06], [T_CHU, 540, 1080, 1.12]], () => {
      NOIR.street(K, t, { vx: 540, vy: 880, lampX: 760, windows: 0.6 * (1 - NOIR.cl((t - T_TES) / 0.5)) + 0.08 });
      NOIR.fog(K, t, { y: 1050, a: 0.4 });
      NOIR.lamp(K, 760, 1560, 900, t);
      const walk = t > T_PIS - 0.1, x = walk ? 520 - Math.min(1.2, t - T_PIS + 0.1) * 110 : 520;
      NOIR.detective(K, x, 1560, 1.12, { t, pose: walk && t < T_PIS + 1.1 ? 'walk' : 'hands', ph: t * 1.3, side: 1, flip: walk && t < T_PIS + 1.1 ? -1 : 1 });
      NOIR.fog(K, t, { y: 1560, a: 0.3 });
    });
    NOIR.rain(K, t, { n: t > T_CHU ? 260 : 140, speed: 1, ground: 1520, a: t > T_CHU ? 1 : 0.8 });
    if (t < T_TES + 0.15 || Math.floor(t * 50) % 2 && t < T_TES + 0.3) NOIR.title(K, '1892', 540, 700, { t, t0: 0.12, size: 210 });
    NOIR.title(K, 'SEM PISTAS', 540, 690, { t, t0: T_PIS, size: 120, ls: 10 });
    K.restore();
    NOIR.lightning(K, t, [T_CRI, T_CHU + 0.1], { x: 300 });
    NOIR.blindsWipe(K, t, C2);
    NOIR.film(K, t);
  }, top: (T, K, t) => NOIR.captions(K, t) };

  // ── porta ──
  const shadowGuy = NOIR.shadowOf(x => NOIR.detective(x, 930, 1700, 1.55, { t: 0, pose: 'look', light: 'black', flip: -1 }));
  SC.porta = { noHeadline: () => true, back(T, K, t) {
    const [wx, wy] = NOIR.weave(t); K.save(); K.translate(wx, wy);
    NOIR.cam(K, t, [[C2, 540, 960, 1.0], [T_MAR, 600, 1040, 1.12], [T_DED, 640, 1120, 1.3]], () => {
      NOIR.wall(K, t, { x: 40, y: 380, w: 900, h: 1100, slats: 11, skew: 0.3, shadow: t > T_POR - 0.2 ? shadowGuy : null });
      NOIR.door(K, 270, 470, 540, 1000, t, { text: 'Agência', sub: 'investigações', light: 0.9 });
      const glow = NOIR.cl((t - T_DED) / 0.4);
      NOIR.print(K, 660, 1150, 0.5, t, { p: NOIR.cl((t - T_MAR + 0.2) / 0.8), col: `rgba(235,235,225,${0.55 + 0.4 * glow})`, glow, seed: 7, rot: -12 });
    });
    K.restore();
    // a torch searches the door, then lands on the print
    const X = t2 => t2 < T_MAR ? 540 + Math.sin((t2 - C2) * 2.2) * 260 : NOIR.lp(540 + Math.sin((T_MAR - C2) * 2.2) * 260, 670, NOIR.eio((t2 - T_MAR) / 0.5));
    const Y = t2 => t2 < T_MAR ? 940 + Math.cos((t2 - C2) * 1.7) * 200 : NOIR.lp(940 + Math.cos((T_MAR - C2) * 1.7) * 200, 1160, NOIR.eio((t2 - T_MAR) / 0.5));
    NOIR.flashlight(K, t, X, Y, t2 => 300 + 40 * Math.sin(t2 * 3), { dark: 0.62 * (1 - NOIR.cl((t - T_DED - 0.3) / 0.5)) });
    NOIR.blindsWipe(K, t, C2);
    NOIR.film(K, t);
  }, top: (T, K, t) => NOIR.captions(K, t) };

  // ── compara ──
  const printOn = seed => (c, w, h) => { c.fillStyle = '#d6d5cf'; c.fillRect(0, 0, w, h); NOIR.print(c, w / 2, h / 2, 0.95, 0, { seed, col: '#1a1a1a' }); };
  SC.compara = { noHeadline: () => true, back(T, K, t) {
    const [wx, wy] = NOIR.weave(t), [sx, sy] = NOIR.shake(t, [T_IGU], 12); K.save(); K.translate(wx + sx, wy + sy);
    NOIR.office(K, t, { power: 0.6 });
    NOIR.desk(K, t, { y: 1180, lampX: 150 });
    const ck = NOIR.camAt(t, [[C3, 540, 1000, 1.0], [T_COM, 380, 940, 1.16], [T_SUS, 700, 940, 1.16], [T_IGU, 540, 900, 1.0]]);
    K.save(); K.translate(540, 960); K.scale(ck.z, ck.z); K.translate(-ck.cx, -ck.cy);
    NOIR.cup(K, 900, 1330, 0.8, t);
    const a = NOIR.spr(t - T_COM + 0.1, 1.6, 0.6), b = NOIR.spr(t - T_SUS + 0.1, 1.6, 0.6);
    if (t > T_COM - 0.1) NOIR.photo(K, NOIR.lp(-300, 295, a), 880, 430, 540, t, { rot: -5, label: 'PORTA', content: printOn(7), seed: 2 });
    if (t > T_SUS - 0.1) NOIR.photo(K, NOIR.lp(1400, 785, b), 900, 430, 540, t, { rot: 4, label: 'SUSPEITA', content: printOn(7), seed: 5 });
    // matching points
    const m = NOIR.cl((t - T_SUS - 0.35) / 0.6);
    if (m > 0) { K.save(); K.setLineDash([12, 10]); K.strokeStyle = 'rgba(245,245,240,0.85)'; K.lineWidth = 4; [[-40, -60], [30, 10], [-10, 80], [50, -90]].forEach(([dx, dy], i) => { const u = NOIR.cl(m * 4 - i); if (u <= 0) return; const x0 = 300 + dx, y0 = 880 + dy, x1 = 780 + dx, y1 = 900 + dy; K.beginPath(); K.moveTo(x0, y0); K.lineTo(NOIR.lp(x0, x1, u), NOIR.lp(y0, y1, u)); K.stroke(); NOIR.ell(K, x0, y0, 14, 14); K.stroke(); if (u >= 1) { NOIR.ell(K, x1, y1, 14, 14); K.stroke(); } }); K.restore(); }
    if (t > T_IGU) { const g = 0.5 + 0.5 * Math.sin((t - T_IGU) * 5); [300, 780].forEach(x => { const rg = K.createRadialGradient(x, 880, 40, x, 880, 300); rg.addColorStop(0, `rgba(255,255,245,${0.18 + 0.1 * g})`); rg.addColorStop(1, 'rgba(255,255,245,0)'); K.fillStyle = rg; K.fillRect(x - 300, 580, 600, 600); }); }
    K.restore();
    NOIR.title(K, 'IGUAIS', 540, 560, { t, t0: T_IGU, size: 150, ls: 14 });
    NOIR.phone(K, 190, 1330, 0.85, t, { ring: T_IGU + 0.1 });
    K.restore();
    NOIR.iris(K, t, C4, { x: 540, y: 900 });
    NOIR.film(K, t);
  }, top: (T, K, t) => NOIR.captions(K, t) };

  // ── fim ──
  SC.fim = { noHeadline: () => true, back(T, K, t) {
    const [wx, wy] = NOIR.weave(t); K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.fillStyle = '#050505'; K.fillRect(0, 0, 1080, 1920); K.translate(wx, wy);
    NOIR.card(K, [], t, { t0: C4, w: 900, h: 1000, y: 960, full: false });
    K.fillStyle = P.l2; K.font = NOIR.serif(56, true); K.textAlign = 'center'; K.fillText('Argentina, 1892', 540, 590);
    NOIR.print(K, 540, 920, 1.05, t, { p: NOIR.cl((t - C4 - 0.1) / 1.4), col: P.l2, glow: NOIR.cl((t - T_IMP) / 0.5), seed: 7 });
    NOIR.title(K, 'CASO', 540, 1270, { t, t0: T_CAS, size: 120, ls: 18 });
    NOIR.title(K, 'ENCERRADO', 540, 1390, { t, t0: T_CAS + 0.25, size: 96, ls: 12 });
    K.restore();
    NOIR.rain(K, t, { n: 70, ground: false, a: 0.35 });
    NOIR.iris(K, t, C4, { x: 540, y: 900 });
    NOIR.film(K, t);
  }, top: (T, K, t) => NOIR.captions(K, t) };
})();
