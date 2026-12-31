/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the edition ═════════════
// capa    [0 → C2]   the front page spins in · masthead · EXTRA · headline stamps line by line on its words · engraved sun flares
// ceu     [C2 → C4]  page turn · tall inner page, the camera reads down it: aurora photo (red loop on "Caribe") → telegraph office
//                    engraving, sparks on "faíscas", smoking tape on "queimaram", second headline stamps
// recorte [C4 → end] scissors cut the "sem bateria" article out, it lifts off the page onto the desk; red pulses run along the
//                    wires on "mensagens"; HISTÓRIA REAL stamp on "Sol"
(() => {
  const P = JN.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_TEMP = W_('tempestade', 0, 1.8), T_SOL = W_('solar', 0, 2.4), T_TER = W_('terra', 0, 3.5);
  const T_VER = W_('vermelho', C2, C2 + 1), T_CAR = W_('caribe', C2, C2 + 2.1), T_TEL = W_('telégrafos', C2, C2 + 3.1), T_FAI = W_('faíscas', C2, C2 + 4.3), T_QUE = W_('queimaram', C2, C2 + 5);
  const T_EST = W_('estranho', C4, C4 + 0.8), T_OPE = W_('operadores', C4, C4 + 1.5), T_DES = W_('desligaram', C4, C4 + 2.1), T_BAT = W_('baterias', C4, C4 + 3), T_MEN = W_('mensagens', C4, C4 + 4.2), T_SO = W_('só', C4, C4 + 6.2), T_SOLF = W_('sol', T_SO, END - 0.6);
  cue(0.05, 'riser', -6); cue(0.85, 'thud'); cue(T_TEMP, 'stamp'); cue(T_SOL, 'stamp', -3); cue(T_TER, 'impact', -2);
  cue(C2, 'swoosh'); cue(T_VER, 'stamp', -3); cue(T_CAR + 0.1, 'swoosh', -8); cue(T_TEL - 0.2, 'whoosh', -6); cue(T_FAI, 'impact', -3); cue(T_FAI + 0.1, 'tick', -6); cue(T_QUE, 'stamp', -4);
  cue(T_OPE, 'swoosh', -8); cue(T_DES, 'click', -2); cue(T_MEN, 'shimmer', -6); cue(T_SOLF, 'stamp');
  const DATE = 'SÁBADO, 3 DE SETEMBRO DE 1859';

  // ── front page ──
  function front(K, t) {
    JN.page(K, t, { seed: 3 });
    const yM = JN.masthead(K, 40, 46, 1000, { date: 'ANO XII · Nº 304', center: DATE, right2: '4 PÁGINAS' });
    JN.kicker(K, 'EDIÇÃO EXTRA', 540, yM + 52, { box: true, size: 34 });
    const yH = JN.headline(K, ['TEMPESTADE', 'NO SOL ATINGE', 'A TERRA'], 100, yM + 74, { w: 880, size: 170, t, times: [T_TEMP, T_SOL, T_TER], lead: 1.0 });
    JN.rule(K, 40, yH + 6, 1000, 'double');
    const yB = yH + 30;
    JN.columns(K, 40, yB, 250, 1880 - yB, { n: 1, size: 22, seed: 4, drop: 'O', head: 'Clarões no céu da madrugada' });
    JN.columns(K, 790, yB, 250, 1880 - yB, { n: 1, size: 22, seed: 9, head: 'Telégrafos em pane' });
    K.save(); K.beginPath(); K.rect(310, yB, 460, 560); K.clip();
    const fl = t > T_TEMP ? Math.min(1, (t - T_TEMP) * 1.5) : 0.15;
    JN.ill.sun(K, 540, yB + 290, 0.72 + 0.03 * Math.sin(t * 2), { t, flare: fl, angry: t > T_TER });
    K.restore();
    K.strokeStyle = P.ink; K.lineWidth = 2; K.strokeRect(310, yB, 460, 560);
    K.font = '400 italic 26px "Instrument Serif"'; JN.press(K, 'O Sol, visto pelos astrônomos na quinta-feira.', 540, yB + 594, { align: 'center', col: P.ink2 });
    JN.columns(K, 310, yB + 630, 460, 1880 - yB - 630, { n: 2, size: 22, seed: 12 });
    JN.stamp(K, '1859', 900, yM + 40, { t, t0: 0.85, size: 56, shape: 'round', rot: 14, sub: 'SETEMBRO' });
  }
  SC.capa = { noHeadline: () => true, back(T, K, t) {
    const [dx, dy] = JN.shake(t, [T_TEMP + 0.1, T_SOL + 0.1, T_TER + 0.1], 7);
    JN.desk(K, t);
    K.save(); K.translate(dx, dy);
    JN.cam(K, t, [[0, 540, 960, 1], [0.9, 540, 930, 1.02, 1.4], [T_TER + 0.2, 540, 1060, 1.06, 1.0]], () => front(K, t));
    K.restore();
    JN.spin(K, t, 0, x => front(x, 0.9 - 1e-3), { key: 'front', turns: 2 });
  }, top: (T, K, t) => JN.captions(K, t) };

  // ── inner page (tall, read by the camera) ──
  const PH_Y = 360;   // photo top (world)
  const CAP = 'Clarões no céu do Caribe, na madrugada de 2 de setembro.';
  function inner(K, t) {
    K.save();
    JN.sheet(K, -20, -20, 1120, 3600, { seed: 8, shadow: 0, fold: false });
    JN.rule(K, 40, 60, 1000, 'thin'); K.font = '600 24px "Barlow Condensed"'; JN.press(K, 'DIÁRIO DAS HORAS · ' + DATE, 40, 92); JN.press(K, 'PÁGINA 2', 1040, 92, { align: 'right' }); JN.rule(K, 40, 104, 1000, 'double');
    JN.kicker(K, 'DE NOSSOS CORRESPONDENTES', 540, 168, { size: 28 });
    JN.headline(K, ['CÉU VERMELHO', 'ATÉ NO CARIBE'], 90, 190, { w: 900, size: 150, t, times: [C2 + 0.15, T_VER], red: [] });
    JN.photo(K, 70, PH_Y + 150, 940, 640, PC.auroraPhoto, { t, t0: C2 + 0.2, cell: 8, contrast: 1.2, caption: CAP, credit: 'Arquivo' });
    // red loop around the caption's place word
    K.font = '400 italic 30px "Instrument Serif"'; const cx0 = 70 + K.measureText(CAP.split('Caribe')[0]).width, cw = K.measureText('Caribe').width;
    JN.circle(K, cx0 + cw / 2 + 10, PH_Y + 150 + 640 + 12 + 20, cw / 2 + 34, 34, Math.min(1, Math.max(0, (t - T_CAR) / 0.45)), { seed: 3 });
    JN.columns(K, 40, PH_Y + 900, 1000, 300, { n: 3, size: 22, seed: 21 });
    JN.rule(K, 40, PH_Y + 1230, 1000, 'ornament');
    // telegraph section
    const y2 = PH_Y + 1290;
    JN.headline(K, ['FAÍSCAS NOS', 'TELÉGRAFOS'], 90, y2, { w: 900, size: 150, t, times: [T_TEL, T_FAI] });
    K.save(); K.beginPath(); K.rect(70, y2 + 330, 940, 620); K.clip();
    PC.office(K, 540, y2 + 950, 1.12, t, { spark: t > T_FAI ? Math.min(1, (t - T_FAI) * 3) : 0, burn: t > T_QUE ? Math.min(1, (t - T_QUE) * 2) : 0 });
    K.restore(); K.strokeStyle = P.ink; K.lineWidth = 2; K.strokeRect(70, y2 + 330, 940, 620);
    K.font = '400 italic 28px "Instrument Serif"'; JN.press(K, 'Na estação, o papel da fita pegou fogo sozinho.', 540, y2 + 990, { align: 'center', col: P.ink2 });
    JN.stamp(K, 'QUEIMOU', 830, y2 + 520, { t, t0: T_QUE + 0.05, size: 64, rot: -10 });
    JN.columns(K, 40, y2 + 1030, 1000, 600, { n: 3, size: 22, seed: 33 });
    K.restore();
  }
  SC.ceu = { noHeadline: () => true, back(T, K, t) {
    JN.desk(K, t);
    const [dx, dy] = JN.shake(t, [T_VER + 0.1, T_FAI + 0.1, T_QUE + 0.1], 6);
    K.save(); K.translate(dx, dy);
    JN.cam(K, t, [[C2, 540, 900, 1.0], [T_VER + 0.3, 540, 1130, 1.08, 0.9], [T_CAR - 0.1, 400, 1200, 1.22, 0.6], [T_TEL - 0.3, 540, 2280, 1.0, 0.8], [T_FAI + 0.1, 520, 2420, 1.12, 0.9]], () => inner(K, t));
    K.restore();
    JN.turn(K, t, C2, x => { JN.desk(x, C2); JN.cam(x, C2 - 1e-3, [[0, 540, 1060, 1.06]], () => front(x, C2 - 1e-3)); }, { key: 'front-turn' });
  }, top: (T, K, t) => JN.captions(K, t) };

  // ── the clipping ──
  const CR = { x: 90, y: 540, w: 900, h: 860 };
  function article(K, w, h, t) {
    JN.kicker(K, 'TELEGRAMA', w / 2, 56, { size: 30 });
    JN.headline(K, ['MENSAGENS', 'SEM BATERIA'], 30, 70, { w: w - 60, size: 120, t: 1e9, t0: -1 });
    JN.rule(K, 30, 330, w - 60, 'thin');
    // poles + wires with red pulses
    const a = JN.ill.pole(K, 170, 690, 0.62, { h: 520 }), b = JN.ill.pole(K, 450, 690, 0.62, { h: 520 }), c2 = JN.ill.pole(K, 730, 690, 0.62, { h: 520 });
    const pulses = t > T_MEN ? t - T_MEN : undefined;
    for (let k = 0; k < 4; k++) JN.ill.wires(K, [a[k * 2], b[k * 2], c2[k * 2], [w + 40, c2[k * 2][1] + 20]], { sag: 30, pulses: k < 2 ? pulses : undefined, speed: 0.7 + k * 0.1 });
    JN.ill.townRow(K, 20, 700, w - 40, { seed: 3, tall: 0.5, dark: 0.35 });
    K.fillStyle = P.ink; K.fillRect(20, 700, w - 40, 3);
    JN.columns(K, 30, 730, w - 60, h - 760, { n: 3, size: 21, seed: 44 });
  }
  SC.recorte = { noHeadline: () => true, back(T, K, t) {
    JN.desk(K, t);
    const zoomOut = Math.min(1, Math.max(0, (t - (T_SO - 0.1)) / 0.9));
    JN.cam(K, t, [[C4, 540, 960, 1], [C4 + 0.05, 540, 700, 1.1, 0.9], [T_OPE - 0.2, 540, 960, 0.96, 0.7], [T_DES + 0.3, 540, 900, 0.86, 0.9], [T_MEN, 560, 1080, 1.02, 1.1], [T_SO - 0.1, 540, 960, 0.8, 0.9]], () => {
      JN.sheet(K, -20, 20, 1120, 1880, { seed: 15, shadow: 1, content(K2, w, h) {
        K2.save(); K2.translate(20, -20);
        K2.font = '600 24px "Barlow Condensed"'; JN.press(K2, 'DIÁRIO DAS HORAS · ' + DATE, 40, 92); JN.press(K2, 'PÁGINA 3', 1040, 92, { align: 'right' }); JN.rule(K2, 40, 104, 1000, 'double');
        JN.headline(K2, ['O MAIS ESTRANHO'], 50, 130, { w: 980, size: 130, t, times: [T_EST] });
        JN.columns(K2, 40, 1440, 1000, 400, { n: 3, size: 22, seed: 51 });
        JN.columns(K2, 40, 330, 1000, 180, { n: 3, size: 22, seed: 52 });
        K2.restore();
      } });
      // the article on the page until it is cut, then the lifted clipping
      const lifted = t > T_DES;
      if (!lifted) { K.save(); K.translate(CR.x, CR.y); article(K, CR.w, CR.h, t); K.restore(); }
      JN.clip(K, CR, { t, tCut: T_OPE - 0.1, tLift: T_DES, dur: 0.7, to: [540, 900, 1.0, -3], seed: 7 }, (K2, w, h) => article(K2, w, h, t));
      JN.circle(K, 300, 760, 250, 70, Math.min(1, Math.max(0, (t - T_BAT) / 0.4)), { seed: 9, lw: 10 });
      JN.arrow(K, 860, 1420, 700, 1200, Math.min(1, Math.max(0, (t - T_MEN - 0.3) / 0.4)), { bend: -80 });
      JN.stamp(K, 'HISTÓRIA REAL', 640, 1235, { t, t0: T_SOLF, size: 92, rot: -8, sub: 'SETEMBRO DE 1859' });
    });
  }, top: (T, K, t) => JN.captions(K, t) };
})();
