/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O azul mais caro" · test reel for the oil-painting format. Every picture is painted on its word.
(() => {
  const P_ = OL.pal, w = (word, from, fb) => wordAt(word, from, 1, fb), S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, C4 = S(4) - 0.08, END = DUR_END();
  const idx = (word, from = 0) => { for (let i = from; i < WORDS.length; i++) if (String(WORDS[i].w || '').toLowerCase().replace(/[^a-zà-ú-]/g, '') === word) return i; return -1; };
  OL.capEm = {}; WORDS.forEach((_, i) => { OL.capEm[i] = false; }); ['pronta', 'pedras', 'cores', 'azul', 'ouro', 'reis'].forEach(k => { const i = idx(k); if (i >= 0) OL.capEm[i] = true; });
  OL.swipeAt(C1); OL.swipeAt(C2); OL.swipeAt(C4);
  const grd = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([u, c]) => q.addColorStop(u, c)); return q; };
  const rad = (g, x, y, r, st, ox = 0, oy = 0) => { const q = g.createRadialGradient(x + ox, y + oy, 2, x, y, r); st.forEach(([u, c]) => q.addColorStop(u, c)); return q; };
  // ═════ 01 · tinta [0 → C1] "Os pintores antigos não compravam tinta pronta." — the studio ═════
  const T_PI = w('pintores', 0, 0.3), T_TI = w('tinta', T_PI, 1.6), T_PR = w('pronta', T_TI, 2.0);
  cue(T_PI, 'swoosh', -8); cue(T_TI, 'swoosh', -8); cue(T_PR, 'stamp', -4); kick(T_PR + 0.1, 0.7, 0.4);
  const studio = OL.backdrop('studio', [[0, '#3a2a20'], [0.55, '#6b4c34'], [0.56, '#5a3a22'], [1, '#2a1a10']], { glow: [300, 500, 700, 'rgba(255,210,140,0.55)'] });
  const easel = OL.picture('easel', 520, 900, g => { g.fillStyle = '#6a4024'; g.save(); g.translate(260, 0); [[-200, 900, -40, 0], [200, 900, 40, 0]].forEach(([x1, y1, x0]) => { g.beginPath(); g.moveTo(x0 - 14, 0); g.lineTo(x0 + 14, 0); g.lineTo(x1 + 14, y1); g.lineTo(x1 - 14, y1); g.fill(); }); g.restore();
    g.fillStyle = grd(g, 60, 120, 460, 520, [[0, '#f4ead2'], [1, '#cbb894']]); g.fillRect(60, 110, 400, 470); g.fillStyle = '#8a5a30'; g.fillRect(40, 580, 440, 26);
    g.fillStyle = rad(g, 260, 330, 160, [[0, '#f2b630'], [1, '#d9452b']]); g.beginPath(); g.arc(260, 330, 120, 0, 7); g.fill(); g.fillStyle = '#25358f'; g.fillRect(60, 430, 400, 150); }, { brush: 15 });
  const painter = OL.motif('person', { k: 1.4, coat: '#7a2a1e', hat: '#1d1712' });
  const bottle = OL.motif('bottle', { k: 1.2, col: '#5a3a7a' });
  const cross = OL.picture('cross', 380, 380, g => { g.strokeStyle = P_.vermilion; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 40); g.lineTo(340, 340); g.moveTo(340, 40); g.lineTo(40, 340); g.stroke(); }, { brush: 16, order: 'left' });
  SC.tinta = {
    noHeadline: () => true,
    back: (T, K, t) => OL.bg.canvas(K, t),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.03 * Math.min(1, t / C1) }),
    draw(T, K, t) {
      OL.paintBackdrop(K, studio, OL.lay(t, 0, 0.6));
      OL.paint(K, easel, 470, 560, OL.lay(t, 0.15, 0.9));
      OL.paint(K, painter, 90, 900, OL.lay(t, T_PI - 0.1, 0.8), { brush: true });
      OL.paint(K, bottle, 640, 1300, OL.lay(t, T_TI - 0.1, 0.6), { brush: true });
      OL.paint(K, cross, 560, 1280, OL.lay(t, T_PR, 0.35), { s: 0.9 });
    },
    top: (T, K, t) => OL.captions(K, t),
  };
  // ═════ 02 · cores [C1 → C2] "Eles moíam pedras e terra para fazer as cores." — mortar and pigments ═════
  const T_MO = w('moíam', C1, C1 + 0.4), T_PD = w('pedras', T_MO, C1 + 0.9), T_TE = w('terra', T_PD, C1 + 1.4), T_CO = w('cores', T_TE, C1 + 2.2);
  cue(T_MO, 'thud', -6); cue(T_PD, 'swoosh', -8); cue(T_TE, 'swoosh', -8); cue(T_CO, 'shimmer', -4); kick(T_CO + 0.2, 0.6, 0.3);
  const table = OL.backdrop('table', [[0, '#4a3a2c'], [0.48, '#6a5240'], [0.49, '#8a5a36'], [1, '#3a2010']], { glow: [540, 900, 800, 'rgba(255,220,160,0.4)'] });
  const mortar = OL.picture('mortar', 520, 560, g => { g.fillStyle = grd(g, 0, 0, 0, 560, [[0, '#b9b2a4'], [1, '#5a544c']]); g.beginPath(); g.moveTo(30, 230); g.lineTo(490, 230); g.bezierCurveTo(480, 470, 380, 540, 260, 540); g.bezierCurveTo(140, 540, 40, 470, 30, 230); g.fill(); g.fillStyle = '#3a342e'; g.beginPath(); g.ellipse(260, 232, 230, 40, 0, 0, 7); g.fill(); g.fillStyle = '#25358f'; g.beginPath(); g.ellipse(260, 240, 190, 26, 0, 0, 7); g.fill();
    g.save(); g.translate(330, 160); g.rotate(0.6); g.fillStyle = grd(g, -30, 0, 30, 0, [[0, '#d8d0c0'], [1, '#6a645a']]); g.beginPath(); g.roundRect(-30, -170, 60, 300, 30); g.fill(); g.restore(); }, { brush: 14 });
  const stones = OL.picture('stones', 560, 240, g => { [[90, 150, 80, '#3f5aa8'], [230, 170, 70, '#7a6a5a'], [360, 150, 85, '#9a4f2a'], [480, 170, 60, '#5d8a32']].forEach(([x, y, r, col]) => { g.fillStyle = rad(g, x, y, r, [[0, '#f0e6d0'], [0.3, col], [1, '#1d1712']], -r * 0.3, -r * 0.4); g.beginPath(); g.ellipse(x, y, r, r * 0.75, 0.2, 0, 7); g.fill(); }); }, { brush: 13 });
  const piles = OL.picture('piles', 980, 300, g => { [[110, P_.ochre], [300, P_.sienna], [490, P_.vermilion], [680, P_.sap], [870, P_.ultramarine]].forEach(([x, col]) => { g.fillStyle = grd(g, 0, 120, 0, 300, [[0, col], [1, P_.umber]]); g.beginPath(); g.moveTo(x - 100, 290); g.bezierCurveTo(x - 70, 120, x + 70, 120, x + 100, 290); g.fill(); g.fillStyle = 'rgba(255,240,210,0.45)'; g.beginPath(); g.ellipse(x - 20, 190, 26, 12, -0.4, 0, 7); g.fill(); }); }, { brush: 14, order: 'left' });
  SC.cores = {
    noHeadline: () => true,
    back: (T, K, t) => OL.bg.canvas(K, t, { tone: 'grey' }),
    draw(T, K, t) {
      OL.paintBackdrop(K, table, OL.lay(t, C1 + 0.02, 0.55));
      OL.paint(K, mortar, 280, 560, OL.lay(t, T_MO - 0.15, 0.8), { brush: true });
      OL.paint(K, stones, 260, 1140, OL.lay(t, T_PD - 0.1, 0.6), { brush: true });
      OL.paint(K, piles, 50, 1420, OL.lay(t, T_TE, Math.max(0.6, T_CO - T_TE + 0.3)), { brush: true });
    },
    top: (T, K, t) => OL.captions(K, t),
  };
  // ═════ 03 · pedra [C2 → C3] "O azul mais caro vinha de uma pedra das montanhas." — mountains at dusk, the lapis stone ═════
  const T_AZ = w('azul', C2, C2 + 0.3), T_PE = w('pedra', T_AZ, C2 + 1.4), T_MT = w('montanhas', T_PE, C2 + 2.0);
  cue(T_AZ, 'swoosh', -6); cue(T_PE, 'impact', -6); kick(T_PE + 0.3, 0.8, 0.4); cue(T_MT, 'swoosh', -8);
  const dusk = OL.backdrop('dusk', [[0, '#1c2648'], [0.4, '#3f5aa8'], [0.75, '#c98a6a'], [1, '#e9b07a']], { glow: [540, 1300, 600, 'rgba(255,200,140,0.6)'] });
  const mts = OL.picture('mts', 1080, 760, g => { [['#2a3a6a', 120, 0], ['#3c4f86', 260, 1], ['#5a5a78', 420, 2]].forEach(([col, y0, i]) => { g.fillStyle = grd(g, 0, y0, 0, 760, [[0, col], [1, '#1c1a2a']]); g.beginPath(); g.moveTo(0, 760); const pk = [[0, y0 + 120], [180 + i * 60, y0 - 60], [380, y0 + 80], [600 - i * 40, y0 - 110], [820, y0 + 40], [1000, y0 - 40], [1080, y0 + 60]]; pk.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(1080, 760); g.closePath(); g.fill(); g.fillStyle = 'rgba(240,240,255,0.75)'; [[180 + i * 60, y0 - 60], [600 - i * 40, y0 - 110]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 50, y + 60); g.lineTo(x + 50, y + 60); g.closePath(); g.fill(); }); }); }, { brush: 22, order: 'up' });
  const lapis = OL.picture('lapis', 520, 420, g => { g.fillStyle = rad(g, 260, 210, 250, [[0, '#7fa0ff'], [0.35, '#2a44b8'], [1, '#0c1450']], -80, -80); g.beginPath(); [[40, 230], [120, 70], [300, 30], [470, 140], [500, 300], [330, 400], [120, 380]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.fillStyle = '#f2c94a'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(90 + (i * 53) % 340, 90 + (i * 37) % 260, 5 + (i % 3) * 3, 0, 7); g.fill(); } }, { brush: 13, order: 'radial' });
  SC.pedra = {
    noHeadline: () => true,
    back: (T, K, t) => OL.bg.canvas(K, t, { tone: 'grey' }),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.05 * OL.draw(t, T_PE, 1.4) }),
    draw(T, K, t) {
      OL.paintBackdrop(K, dusk, OL.lay(t, C2 + 0.02, 0.6));
      OL.paint(K, mts, 0, 1100, OL.lay(t, C2 + 0.15, Math.max(0.7, T_MT - C2)));
      OL.paint(K, lapis, 280, 600 + Math.sin(t * 1.4) * 8, OL.lay(t, T_PE - 0.1, 0.8), { brush: true });
    },
    top: (T, K, t) => OL.captions(K, t),
  };
  // ═════ 04 · ouro [C3 → END] "Custava mais que ouro." — the jar of blue outweighs the gold ═════
  const T_CU = w('custava', C3, C3 + 0.2), T_OU = w('ouro', T_CU, C3 + 1.0);
  cue(T_CU, 'swoosh', -6); cue(T_OU, 'cash', -4); kick(T_OU + 0.15, 1, 0.5);
  const velvet = OL.backdrop('velvet', [[0, '#3a0f16'], [0.6, '#6a1a24'], [0.61, '#4a2a18'], [1, '#2a1408']], { glow: [540, 1000, 700, 'rgba(255,190,120,0.45)'] });
  const jar = OL.picture('jar', 360, 460, g => { g.fillStyle = grd(g, 40, 0, 320, 0, [[0, '#0c1450'], [0.4, '#3f5ae0'], [1, '#0c1450']]); g.beginPath(); g.moveTo(110, 80); g.lineTo(250, 80); g.bezierCurveTo(350, 140, 350, 420, 180, 440); g.bezierCurveTo(10, 420, 10, 140, 110, 80); g.fill(); g.fillStyle = '#c9a050'; g.fillRect(100, 40, 160, 46); g.fillStyle = '#f2e8cf'; g.fillRect(80, 220, 200, 110); g.fillStyle = '#25358f'; g.font = '800 60px "Playfair Display"'; g.textAlign = 'center'; g.fillText('AZUL', 180, 296); }, { brush: 12 });
  const coins = OL.picture('coins', 560, 380, g => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { const x = 70 + i * 80 + r * 40, y = 320 - r * 60; g.fillStyle = grd(g, x - 40, y - 20, x + 40, y + 20, [[0, '#fff0b0'], [0.5, '#d9a632'], [1, '#7a5212']]); g.beginPath(); g.ellipse(x, y, 52, 26, 0, 0, 7); g.fill(); g.strokeStyle = '#6a4610'; g.lineWidth = 4; g.stroke(); } }, { brush: 12, order: 'up' });
  const beam = OL.picture('beam', 900, 160, g => { const q = g.createLinearGradient(0, 40, 0, 80); q.addColorStop(0, '#f6dc8a'); q.addColorStop(1, '#8a5a16'); g.fillStyle = q; g.fillRect(120, 50, 660, 30); g.beginPath(); g.arc(450, 65, 34, 0, 7); g.fill(); }, { brush: 10, order: 'left' });
  const post = OL.picture('post', 160, 760, g => { const q = g.createLinearGradient(40, 0, 120, 0); q.addColorStop(0, '#8a5a16'); q.addColorStop(0.5, '#f0cf78'); q.addColorStop(1, '#6a4610'); g.fillStyle = q; g.fillRect(60, 0, 40, 700); g.beginPath(); g.ellipse(80, 720, 80, 34, 0, 0, 7); g.fill(); }, { brush: 10, order: 'up' });
  const pan = OL.picture('pan', 300, 70, g => { const q = g.createLinearGradient(0, 0, 0, 70); q.addColorStop(0, '#f6dc8a'); q.addColorStop(1, '#7a5212'); g.fillStyle = q; g.beginPath(); g.ellipse(150, 20, 150, 50, 0, 0, Math.PI); g.fill(); }, { brush: 9 });
  SC.ouro = {
    noHeadline: () => true,
    back: (T, K, t) => OL.bg.canvas(K, t),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.03 * OL.draw(t, T_OU, 1.0) }),
    draw(T, K, t) {
      OL.paintBackdrop(K, velvet, OL.lay(t, C3 + 0.02, 0.5));
      const tip = OL.draw(t, T_OU, 0.7), ang = 2 - 16 * (1 - Math.pow(1 - tip, 3)) + (t > T_OU ? Math.sin((t - T_OU) * 9) * 3 * Math.exp(-(t - T_OU) * 3) : 0), a = ang * Math.PI / 180;
      const cx = 540, cy = 760, L = 310, lx = cx - Math.cos(a) * L, ly = cy - Math.sin(a) * L, rx = cx + Math.cos(a) * L, ry = cy + Math.sin(a) * L;
      OL.paint(K, post, cx - 80, cy - 20, OL.lay(t, C3 + 0.05, 0.5));
      OL.paint(K, beam, cx - 450, cy - 65, OL.lay(t, C3 + 0.15, 0.4), { rot: ang, pivot: [450, 65] });
      // pans hang straight down from the beam ends
      K.save(); K.strokeStyle = '#7a5212'; K.lineWidth = 5; [[lx, ly], [rx, ry]].forEach(([x, y]) => { if (t < C3 + 0.4) return; K.beginPath(); K.moveTo(x, y); K.lineTo(x - 130, y + 260); K.moveTo(x, y); K.lineTo(x + 130, y + 260); K.stroke(); }); K.restore();
      OL.paint(K, jar, lx - 160, ly + 260 - 440, OL.lay(t, C3 + 0.25, 0.6), { brush: true, s: 0.9 });
      OL.paint(K, pan, lx - 150, ly + 255, OL.lay(t, C3 + 0.4, 0.3));
      OL.paint(K, coins, rx - 182, ry + 260 - 247, OL.lay(t, T_OU - 0.15, 0.5), { brush: true, s: 0.65 });
      OL.paint(K, pan, rx - 150, ry + 255, OL.lay(t, C3 + 0.4, 0.3));
      if (t > T_OU) { const k = OL.draw(t, T_OU, 0.8); K.save(); K.globalAlpha = (1 - k) * 0.8; K.strokeStyle = '#ffe9a0'; K.lineWidth = 12; K.beginPath(); K.arc(lx, ly + 100, 160 + 240 * k, 0, Math.PI * 2); K.stroke(); K.restore(); }
    },
    top: (T, K, t) => OL.captions(K, t),
  };
  // ═════ 05 · reis [C4 → END] "Por isso, nos quadros, só os reis vestiam azul." — a portrait in its frame ═════
  const T_QU = w('quadros', C4, C4 + 0.5), T_RE = w('reis', T_QU, C4 + 1.2), T_AZ2 = w('azul', T_RE, C4 + 1.9);
  cue(T_QU, 'swoosh', -8); cue(T_RE, 'swoosh', -6); cue(T_AZ2, 'shimmer', -4); kick(T_AZ2 + 0.1, 0.8, 0.4);
  const hall = OL.backdrop('hall', [[0, '#1f2a22'], [0.6, '#33463a'], [0.61, '#3a2618'], [1, '#1d1208']], { glow: [540, 900, 650, 'rgba(255,215,150,0.45)'] });
  const gilt = OL.picture('gilt', 700, 900, g => { const q = g.createLinearGradient(0, 0, 700, 900); q.addColorStop(0, '#f6dc8a'); q.addColorStop(0.5, '#8a5a16'); q.addColorStop(1, '#e0b450'); g.fillStyle = q; g.fillRect(0, 0, 700, 900); const r = g.createRadialGradient(350, 380, 30, 350, 450, 420); r.addColorStop(0, '#6a5a40'); r.addColorStop(1, '#2a2016'); g.fillStyle = r; g.fillRect(60, 60, 580, 780); }, { brush: 14, order: 'radial' });
  const king = OL.picture('king', 460, 700, g => { const q = g.createLinearGradient(40, 0, 420, 0); q.addColorStop(0, '#0c1450'); q.addColorStop(0.45, '#3f5ae0'); q.addColorStop(1, '#0c1450'); g.fillStyle = q; g.beginPath(); g.moveTo(130, 330); g.lineTo(330, 330); g.lineTo(440, 700); g.lineTo(20, 700); g.closePath(); g.fill();
    g.fillStyle = '#f2e8cf'; g.beginPath(); g.moveTo(170, 330); g.lineTo(290, 330); g.lineTo(230, 420); g.closePath(); g.fill();
    const f = g.createRadialGradient(210, 220, 5, 230, 240, 110); f.addColorStop(0, '#f4c9a4'); f.addColorStop(1, '#a86a44'); g.fillStyle = f; g.beginPath(); g.ellipse(230, 240, 82, 100, 0, 0, 7); g.fill();
    g.fillStyle = '#4a2a16'; g.beginPath(); g.ellipse(230, 300, 62, 40, 0, 0, Math.PI); g.fill(); g.fillStyle = '#2a160a'; [[200, 228], [262, 228]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 11, 8, 0, 0, 7); g.fill(); g.fillRect(x - 18, y - 24, 36, 7); }); g.fillStyle = '#8a4a2a'; g.beginPath(); g.moveTo(232, 236); g.lineTo(222, 276); g.lineTo(244, 276); g.closePath(); g.fill(); g.fillStyle = '#7a2a1a'; g.fillRect(212, 296, 40, 8);
    g.fillStyle = '#f2b630'; g.beginPath(); g.moveTo(150, 160); g.lineTo(150, 80); g.lineTo(190, 120); g.lineTo(230, 60); g.lineTo(270, 120); g.lineTo(310, 80); g.lineTo(310, 160); g.closePath(); g.fill(); g.fillStyle = '#d9452b'; g.beginPath(); g.arc(230, 130, 14, 0, 7); g.fill(); }, { brush: 10 });
  SC.reis = {
    noHeadline: () => true,
    back: (T, K, t) => OL.bg.canvas(K, t),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.05 * OL.draw(t, T_AZ2, 1.2) }),
    draw(T, K, t) {
      OL.paintBackdrop(K, hall, OL.lay(t, C4 + 0.02, 0.5));
      OL.paint(K, gilt, 190, 600, OL.lay(t, T_QU - 0.15, 0.6));
      OL.paint(K, king, 310, 680, OL.lay(t, T_RE - 0.1, 0.8), { brush: true });
      if (t > T_AZ2) { const k = OL.draw(t, T_AZ2, 0.8); K.save(); K.globalAlpha = (1 - k) * 0.7; K.strokeStyle = '#ffe9a0'; K.lineWidth = 12; K.strokeRect(190 - 30 * k, 600 - 30 * k, 700 + 60 * k, 900 + 60 * k); K.restore(); }
    },
    top: (T, K, t) => OL.captions(K, t),
  };
})();
