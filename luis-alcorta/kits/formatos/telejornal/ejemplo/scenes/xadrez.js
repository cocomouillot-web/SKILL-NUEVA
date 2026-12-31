/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// telejornal test: "Urgente: uma IA aprendeu xadrez sozinha em apenas quatro horas..." Props of THIS reel: knight, chessboard, trophy.
(() => {
  const { cl, oc, oe, ob, io, spr, rg } = TJ.u;
  const D = Math.PI / 180;
  // ── THIS REEL'S PROPS ──
  function knight(K, x, y, s, col = '#f5f8ff', dark = '#0b1f4d') {
    K.save(); K.translate(x, y); K.scale(s, s);
    K.fillStyle = col; K.beginPath();
    K.moveTo(-46, 60); K.lineTo(46, 60); K.lineTo(40, 40); K.bezierCurveTo(30, 10, 34, -20, 44, -40); K.bezierCurveTo(52, -70, 20, -92, -6, -88);
    K.lineTo(-14, -104); K.lineTo(-24, -84); K.bezierCurveTo(-46, -70, -60, -40, -58, -14); K.lineTo(-40, -6); K.bezierCurveTo(-26, -20, -10, -26, 0, -30); K.bezierCurveTo(-10, -4, -30, 16, -40, 40); K.closePath(); K.fill();
    K.fillStyle = dark; K.beginPath(); K.arc(-14, -58, 6, 0, Math.PI * 2); K.fill();
    TJ.g.fillRR(K, -56, 56, 112, 20, 6, col);
    K.restore();
  }
  function board(K, x, y, size, t, o = {}) {
    const c = size / 8;
    K.save(); K.shadowColor = 'rgba(0,0,0,0.5)'; K.shadowBlur = 40; TJ.g.fillRR(K, x - 14, y - 14, size + 28, size + 28, 16, '#0b1f4d'); K.restore();
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = oe((t - (o.t0 ?? 0) - (i + j) * 0.025) / 0.25); if (p <= 0) continue; K.fillStyle = (i + j) % 2 ? '#2a66ff' : '#dbe6ff'; const g = c * (1 - p) / 2; K.fillRect(x + i * c + g, y + j * c + g, c - g * 2, c - g * 2); }
    // L-shaped move squares (the rule)
    if (o.moveT != null) { const p = oc((t - o.moveT) / 0.3); for (const [i, j, k] of [[3, 4, 0], [3, 3, 1], [3, 2, 2], [4, 2, 3]]) { const q = cl(p * 4 - k); if (q > 0) { K.fillStyle = `rgba(255,197,49,${0.85 * q})`; K.fillRect(x + i * c + 4, y + j * c + 4, c - 8, c - 8); } } }
    // knight hops along the L
    let kx = 3, ky = 5; if (o.moveT != null) { const p = io((t - o.moveT - 0.5) / 0.6); kx = 3 + (p > 0.5 ? (p - 0.5) * 2 : 0); ky = 5 - Math.min(1, p * 2) * 3; }
    const hop = o.moveT != null ? Math.sin(cl((t - o.moveT - 0.5) / 0.6) * Math.PI) * c * 0.8 : 0;
    if (t > (o.t0 ?? 0) + 0.4) { const kx_ = x + (kx + 0.5) * c, ky_ = y + (ky + 0.5) * c - hop - 4 + Math.sin(t * 3) * 2; K.save(); K.shadowColor = '#ffffff'; K.shadowBlur = 0; for (const [ox, oy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) knight(K, kx_ + ox, ky_ + oy, c / 118, '#ffffff', '#ffffff'); K.restore(); knight(K, kx_, ky_, c / 118, '#e3192b', '#ffffff'); }
    // pawns
    for (let i = 0; i < 8; i++) { const p = ob((t - (o.t0 ?? 0) - 0.5 - i * 0.05) / 0.3); if (p <= 0) continue; const px = x + (i + 0.5) * c, py = y + 1.5 * c; K.save(); K.translate(px, py); K.scale(p, p); K.fillStyle = '#071640'; K.beginPath(); K.arc(0, -c * 0.16, c * 0.14, 0, Math.PI * 2); K.fill(); K.beginPath(); K.moveTo(-c * 0.2, c * 0.28); K.lineTo(c * 0.2, c * 0.28); K.lineTo(c * 0.08, -c * 0.04); K.lineTo(-c * 0.08, -c * 0.04); K.fill(); K.restore(); }
  }
  function trophy(K, x, y, s, t) {
    K.save(); K.translate(x, y); K.scale(s, s);
    TJ.g.glow(K, 0, -40, 160, '#ffc531', 0.35 + 0.1 * Math.sin(t * 4));
    K.fillStyle = '#ffc531'; K.beginPath(); K.moveTo(-70, -110); K.lineTo(70, -110); K.bezierCurveTo(70, -20, 40, 10, 0, 14); K.bezierCurveTo(-40, 10, -70, -20, -70, -110); K.fill();
    K.strokeStyle = '#ffc531'; K.lineWidth = 14; K.beginPath(); K.arc(-74, -66, 30, Math.PI * 0.5, Math.PI * 1.5); K.stroke(); K.beginPath(); K.arc(74, -66, 30, -Math.PI * 0.5, Math.PI * 0.5); K.stroke();
    K.fillRect(-12, 10, 24, 40); TJ.g.fillRR(K, -54, 48, 108, 30, 6, '#d99a12');
    K.fillStyle = 'rgba(255,255,255,0.45)'; K.beginPath(); K.ellipse(-30, -70, 10, 30, 0.2, 0, Math.PI * 2); K.fill();
    K.restore();
  }

  TJ.capOff = [[0, wi(1) - 0.2]];
  // ═════════════ 01 · ABERTURA [0 → C_REGRAS] ═════════════
  const T_MED = wi(1) - 0.05, T_LOW = wi(2), T_KN = wi(5), T_4 = wi(9), E1 = C_REGRAS;
  cue(T_KN, 'pop', -3); cue(T_4, 'tick', -2); cue(T_LOW, 'swoosh', -6);
  SC.abertura = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      TJ.shot(K, t, [[0, { x: 540, y: 960, z: 1.0, push: 0.06 }], [T_MED, 'medium']], () => {
        TJ.studio(K, t, { wall: 'globe', alert: t < T_MED ? 1 : 0 });
        const pt = t > T_KN ? 1 : 0;
        TJ.anchorDesk(K, t, { look: 'a', gesture: pt ? 'point' : 'desk', gp: oc((t - T_KN) / 0.35), side: 1, lookAt: pt ? [0.9, -0.3] : [0, 0.1], brow: t > T_4 && t < T_4 + 0.8 ? 0.8 : 0 });
      });
    },
    top(T, K, t) {
      TJ.win(K, t, { x: 590, y: 470, w: 420, h: 330, t0: T_KN, t1: E1 - 0.3, label: TJ.say('tech'), live: true }, (K, x, y, w, h, lt) => {
        const sw = oc((t - T_4) / 0.35);
        if (sw < 1) { K.save(); K.globalAlpha = 1 - sw; TJ.g.glow(K, w / 2, h / 2, 200, '#2a66ff', 0.5); knight(K, w / 2, h / 2 + 10, 1.25 + 0.04 * Math.sin(t * 3)); K.restore(); }
        if (sw > 0) { K.save(); K.globalAlpha = sw; TJ.icon(K, 'clock', 110, h / 2 - 6, 1.2, '#ffffff', t * (t > T_4 ? 8 : 1)); TJ.number(K, '4', 270, h / 2 + 60, 190, oc((t - T_4) / 0.6), { color: '#ffc531' }); TJ.text(K, 'H', 350, h / 2 + 50, 70, '#ffffff', { fam: 'anton', w: 400 }); K.restore(); }
      });
      TJ.overlay(K, t, { breaking: [0, T_MED + 0.35, TJ.say('breaking')], lowers: [{ t0: T_LOW, t1: E1 - 0.25, tag: 'breaking', title: 'IA aprende xadrez sozinha', sub: 'Em apenas 4 horas, sem ajuda humana' }],
        ticker: { items: ['IA APRENDE XADREZ SOZINHA EM 4 HORAS', 'CEM PARTIDAS CONTRA O CAMPEÃO', 'NENHUMA DERROTA'] } });
      TJ.sting(K, t, C_REGRAS);
    },
  };

  // ═════════════ 02 · REGRAS [C_REGRAS → C_DUELO] ═════════════
  const T_PART = wi(13), T_REG = wi(18), E2 = C_DUELO;
  cue(T_PART, 'stamp', -3); cue(wi(15), 'pop', -4); cue(T_REG, 'ding', -3);
  SC.regras = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      TJ.full(K, t, { t0: C_REGRAS, title: 'Só as regras', tag: 'analysis' }, (K, x, y, w, h, lt) => {
        const bs = 560, bx = 540 - bs / 2 - 120 * oc((t - T_PART) / 0.5) + 120 * oc((t - T_REG) / 0.5), by = y + 30;
        board(K, bx, by, bs, t, { t0: C_REGRAS + 0.1, moveT: T_REG });
        // "games watched: 0" card slides in on "partidas" and gets crossed out
        const pp = oe((t - T_PART) / 0.4), out = oe((t - T_REG) / 0.35);
        if (pp > 0 && out < 1) {
          K.save(); K.translate(800 + (1 - pp) * 400 + out * 500, by + 200); K.rotate(4 * D);
          TJ.g.fillRR(K, -150, -150, 300, 300, 22, '#ffffff'); TJ.text(K, TJ.upper('partidas'), 0, -90, 46, '#071640', { fam: 'barlow', w: 800, align: 'center' });
          TJ.number(K, '0', 0, 70, 170, 1, { color: '#e3192b', glow: false });
          const xp = oc((t - T_PART - 0.25) / 0.3); K.strokeStyle = '#e3192b'; K.lineWidth = 16; K.lineCap = 'round';
          K.beginPath(); K.moveTo(-110, -110); K.lineTo(-110 + 220 * xp, -110 + 220 * xp); K.stroke();
          K.restore();
        }
        const T_ELA = wi(15), T_SO = wi(16), rb = ob((t - T_ELA) / 0.35);
        if (rb > 0) { K.save(); K.translate(170, by + bs - 40 + (1 - rb) * 200); K.rotate((-8 + Math.sin(t * 3) * 3) * D); TJ.iconTile(K, 'robot', 0, 0, 0.62 * rb, t, { tile: '#1747d6' }); K.restore(); }
        if (t > T_SO) { const pu = Math.exp(-(t - T_SO) * 5) * Math.sin((t - T_SO) * 20) * 6; K.save(); K.strokeStyle = `rgba(255,197,49,${Math.max(0, 1 - (t - T_SO) * 1.5)})`; K.lineWidth = 8; K.strokeRect(bx - 22 - pu, by - 22 - pu, bs + 44 + pu * 2, bs + 44 + pu * 2); K.restore(); }
        const rp = ob((t - T_REG - 0.15) / 0.4);
        if (rp > 0) { K.save(); K.translate(540, by + bs + 90); K.scale(rp, rp); TJ.badge(K, 'Regras ✓', 0, 0, 1.5, t, { align: 'center', col: '#ffc531' }); K.restore(); }
      });
    },
    top(T, K, t) { TJ.overlay(K, t, { ticker: { items: ['IA APRENDE XADREZ SOZINHA EM 4 HORAS', 'CEM PARTIDAS CONTRA O CAMPEÃO', 'NENHUMA DERROTA'] } }); TJ.sting(K, t, C_REGRAS); },
  };

  // ═════════════ 03 · DUELO [C_DUELO → C_PLACAR] ═════════════
  const T_VS = wi(21), T_CAMP = wi(24), T_MUNDO = wi(26), E3 = C_PLACAR;
  cue(T_VS, 'impact', -2); cue(T_CAMP, 'shimmer', -4);
  const wallDuel = (K, x, y, w, h, t) => {
    const cx = x + w / 2, cy = y + h * 0.42;
    const pl = oe((t - C_DUELO - 0.05) / 0.45), pr = oe((t - T_VS + 0.25) / 0.45);
    K.save(); K.translate(-(1 - pl) * 600, 0); TJ.iconTile(K, 'robot', cx - 250, cy, 1.25, t, { label: 'IA', tile: '#1747d6' }); K.restore();
    K.save(); K.translate((1 - pr) * 600, 0); TJ.iconTile(K, 'chip', cx + 250, cy, 1.25, t, { label: TJ.upper('campeão'), tile: '#a80f1d', col: '#ff5a66' });
    const cp = ob((t - T_CAMP) / 0.4); if (cp > 0) { K.save(); K.translate(cx + 250, cy - 150); K.scale(cp * 0.55, cp * 0.55); trophy(K, 0, 40, 1, t); K.restore(); }
    K.restore();
    const vp = ob((t - T_VS) / 0.35); if (vp > 0) { K.save(); K.translate(cx, cy); K.scale(vp * (1 + rg(t - T_VS - 0.35, 3, 6) * 0.15), vp); K.rotate(-8 * D); TJ.text(K, 'VS', 0, 50, 150, '#ffc531', { fam: 'anton', w: 400, align: 'center', shadow: 'rgba(0,0,0,0.6)', blur: 20 }); K.restore(); }
  };
  SC.duelo = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      TJ.shot(K, t, [[C_DUELO, { x: 540, y: 690, z: 1.2, punch: [T_VS] }], [T_MUNDO - 0.05, { x: 540, y: 760, z: 1.06 }]], () => {
        TJ.studio(K, t, { wall: wallDuel });
      });
    },
    top(T, K, t) {
      TJ.overlay(K, t, { lowers: [{ t0: C_DUELO + 0.3, t1: E3 - 0.25, tag: 'live', title: 'Duelo de máquinas', sub: 'IA contra o programa campeão do mundo', col: '#1747d6' }],
        ticker: { items: ['IA APRENDE XADREZ SOZINHA EM 4 HORAS', 'CEM PARTIDAS CONTRA O CAMPEÃO', 'NENHUMA DERROTA'] } });
    },
  };

  // ═════════════ 04 · PLACAR [C_PLACAR → C_ANALISE] ═════════════
  const T_100 = wi(28), T_BARS = wi(29), T_ZERO = wi(32), E4 = C_ANALISE;
  cue(T_100, 'tick', -2); cue(T_ZERO + 0.05, 'stamp', 0);
  SC.placar = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      const [sx, sy] = TJ.shake(t, [T_ZERO + 0.05]);
      K.save(); K.translate(sx, sy);
      TJ.full(K, t, { t0: C_PLACAR, title: '100 partidas', tag: 'update' }, (K, x, y, w, h, lt) => {
        TJ.number(K, '100', 540, y + 190, 220, oc((t - T_100) / 0.8), { color: '#ffffff' });
        TJ.text(K, TJ.upper('partidas'), 540, y + 250, 48, '#9fb0d4', { fam: 'barlow', w: 800, align: 'center' });
        TJ.bars(K, 140, y + 330, 800, 320, t, T_BARS, [{ label: 'vitórias', v: 28 }, { label: 'empates', v: 72 }, { label: 'derrotas', v: 0, hot: true }], { max: 80 });
        const zp = ob((t - T_ZERO - 0.05) / 0.3);
        if (zp > 0) { K.save(); K.translate(800, y + 560); K.rotate(-10 * D); K.scale((2 - zp) * 0.8, (2 - zp) * 0.8); K.globalAlpha = cl(zp * 2);
          TJ.g.fillRR(K, -190, -90, 380, 180, 18, '#e3192b'); K.strokeStyle = '#ffffff'; K.lineWidth = 8; TJ.g.rr(K, -176, -76, 352, 152, 12); K.stroke();
          TJ.text(K, '0 ' + TJ.upper('derrotas'), 0, 30, 76, '#ffffff', { fam: 'anton', w: 400, align: 'center' }); K.restore(); }
      });
      TJ.flash(K, t, T_ZERO + 0.05, 0.5);
      K.restore();
    },
    top(T, K, t) { TJ.overlay(K, t, { ticker: { items: ['IA APRENDE XADREZ SOZINHA EM 4 HORAS', 'CEM PARTIDAS CONTRA O CAMPEÃO', 'NENHUMA DERROTA'] } }); TJ.sting(K, t, C_PLACAR); },
  };

  // ═════════════ 05 · ANÁLISE [C_ANALISE → end] ═════════════
  const T_ESP = wi(37), T_COM = wi(42);
  cue(T_COM, 'ding', -4); cue(wi(38), 'pop', -3);
  SC.analise = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      const zz = 1 + 0.06 * TJ.u.io((t - wi(38)) / 1.2); K.save(); K.translate(540, 760); K.scale(zz, zz); K.translate(-540, -760);
      TJ.studio(K, t, { wall: 'city' });
      TJ.split(K, t, { t0: C_ANALISE, labelL: TJ.say('news') },
        (K, x, y, w, h) => TJ.inset(K, x, y, w, h, K2 => { TJ.studio(K2, t, { wall: 'globe' }); TJ.anchorDesk(K2, t, { look: 'a', talk: t < T_ESP ? undefined : 0, lookAt: [0.6, 0], gesture: 'desk' }); }, { cy: 1000, zoom: 1.7 }),
        (K, x, y, w, h) => TJ.field(K, x, y, w, h, t, { place: 'Londres', look: 'b', talk: tt => tt >= T_ESP ? TJ.talk(tt) : 0 }));
      K.restore();
    },
    top(T, K, t) {
      const T_ISSO = wi(38), bp = ob((t - T_ISSO) / 0.35);
      if (bp > 0) { K.save(); K.translate(540, 1000); K.scale(bp, bp); K.rotate(-4 * D + Math.sin(t * 2) * 0.01); TJ.badge(K, 'developing', 0, 0, 1.25, t, { align: 'center', col: '#ffc531', dot: true }); K.restore(); }
      TJ.overlay(K, t, { lowers: [{ t0: C_ANALISE + 0.35, tag: 'analysis', title: 'Para especialistas, é só o começo', sub: 'A mesma técnica já é estudada em outras áreas' }],
        ticker: { items: ['IA APRENDE XADREZ SOZINHA EM 4 HORAS', 'CEM PARTIDAS CONTRA O CAMPEÃO', 'NENHUMA DERROTA'] } });
    },
  };
})();
