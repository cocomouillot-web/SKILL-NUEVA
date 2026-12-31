/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "o primeiro letreiro de neon" · four scenes on the neon kit ═════════════
// Beats (every one on a word): bulb sparks on frame 0 → NEON sign drops on "letreiro" → bulbs chase on "acendeu" → a lattice tower
// draws itself on "Paris" → 1910 rolls up · red tube on "neon" → VERMELHO → blue tube on "azul" → Ar + Hg labels · city signs switch on
// one per word, all flash on "luz" · clock on "hoje" → a bent tube draws itself on "tubo" → 15 ANOS with chasing bulbs → wink.
(() => {
  const P = t => NE.power(t, CUTS);
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);

  // ── this reel's own props ──
  function tower(L, x, base, h, col, rev, on) {   // a generic lattice tower drawn as tubes, base centre at (x, base)
    const legs = NE.geo.path([['M', x - h * 0.3, base], ['Q', x - h * 0.08, base - h * 0.45, x - h * 0.02, base - h * 0.92]]);
    const legs2 = NE.geo.path([['M', x + h * 0.3, base], ['Q', x + h * 0.08, base - h * 0.45, x + h * 0.02, base - h * 0.92]]);
    const arch = NE.geo.path([['M', x - h * 0.2, base], ['Q', x, base - h * 0.28, x + h * 0.2, base]]);
    const deck1 = NE.geo.poly([[x - h * 0.17, base - h * 0.3], [x + h * 0.17, base - h * 0.3]]);
    const deck2 = NE.geo.poly([[x - h * 0.09, base - h * 0.6], [x + h * 0.09, base - h * 0.6]]);
    const spire = NE.geo.poly([[x, base - h * 0.92], [x, base - h * 1.04]]);
    const parts = [legs, legs2, arch, deck1, deck2, spire];
    parts.forEach((p, i) => NE.tube(L, p, col, { on, w: 9, reveal: Math.min(1, Math.max(0, rev * parts.length - i * 0.7)) }));
    for (let k = 0; k < 7; k++) {   // cross bracing
      const u = (k + 0.5) / 8, ya = base - h * 0.92 * u, wa = h * (0.3 - 0.27 * Math.pow(u, 0.7));
      NE.tube(L, NE.geo.poly([[x - wa, ya], [x + wa * 0.7, ya - h * 0.06]]), col, { on: on * 0.8, w: 5, reveal: Math.min(1, Math.max(0, rev * 2 - 1 - k * 0.1)) });
    }
  }
  function labTube(L, x0, x1, y, col, on, t, lit) {   // a straight discharge tube with metal electrodes at both ends
    NE.dark(L, d => { for (const x of [x0 - 34, x1 + 4]) { d.fillStyle = '#2a2733'; d.beginPath(); d.roundRect(x, y - 22, 30, 44, 8); d.fill(); d.fillStyle = 'rgba(255,255,255,0.12)'; d.fillRect(x + 4, y - 18, 22, 4); } });
    NE.tube(L, NE.geo.poly([[x0, y], [x1, y]]), col, { on: on * lit, w: 30, core: NE.mix(col, '#ffffff', 0.55) });
    if (lit > 0.5) for (let k = 0; k < 7; k++) { const px = x0 + ((t * (220 + k * 40) + k * 130) % (x1 - x0)); NE.glow(L, px, y + Math.sin(t * 9 + k) * 6, 46, '#ffffff', 0.32 * on); }
  }

  // ═════════════ 01 · paris [0 → C1] ═════════════
  {
    const S1 = C1, tLet = W_('letreiro', 0, 1.4), tAc = W_('acend', 0, 2.6), tPar = W_('paris', 0, 3.4), tYr = W_('1910', 0, 4.2);
    cue(0.03, 'impact', -6); cue(tLet + 0.05, 'thud', -3); cue(tAc, 'shimmer', -6); cue(tPar, 'click', -4); cue(tYr, 'ding', -4);
    SC.paris = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const kz = 1 + 0.035 * Math.exp(-6 * Math.max(0, t - tYr)) * (t > tYr ? 1 : 0) + 0.02 * Math.exp(-5 * t);
        NE.stage(K, t, { bg: 'brick', power: P(t), cam: { z: kz * (1.03 - 0.03 * Math.min(1, t / S1)), x: Math.sin(t * 0.6) * 5 } }, L => {
          // the bulb: big in the centre on frame 0, moves up-left when the sign arrives
          const mv = Math.min(1, Math.max(0, (t - tLet) / 0.45)), e = 1 - Math.pow(1 - mv, 3);
          const bx = 540 + (180 - 540) * e, by = 820 + (1040 - 820) * e, bs = 1.9 - 1.25 * e;
          NE.icon(L, 'bulb', bx, by, bs, NE.C.yellow, { on: NE.flick(t, 0, 1, 0.3), col2: NE.C.orange, w: 12 });
          NE.sparks(L, 540, 640, t - 0.02, { seed: 2, n: 24 });
          // the NEON sign drops in on "letreiro"
          NE.hang(L, t, { x: 560, y: 760, w: 760, h: 300, t0: tLet - 0.05 }, L => {
            NE.board(L, 0, 0, 760, 300);
            NE.frame(L, 0, 0, 700, 240, 36, NE.C.cyan, { on: NE.flick(t, tAc, 4), double: true, col2: NE.C.purple });
            NE.text(L, 'Neon', 0, -4, 170, NE.C.pink, { font: 'script', on: NE.flick(t, tLet + 0.2, 3), t });
            NE.bulbs(L, NE.geo.rrect(-370, -150, 740, 300, 30), t, { on: t > tAc ? 1 : 0, gap: 52, r: 8 });
          });
          NE.sparks(L, 560, 900, t - tAc, { seed: 5 });
          // the tower draws itself on "Paris"
          const rv = Math.min(1, Math.max(0, (t - tPar) / 0.8));
          tower(L, 810, 1490, 450, NE.C.cyan, rv, NE.flick(t, tPar, 6, 0.25));
          // 1910 rolls up on its word
          const yv = Math.round(NE.count(t, tYr - 0.05, 0.5, 1850, 1910));
          const on9 = NE.flick(t, tYr - 0.05, 9, 0.25);
          NE.board(L, 300, 1350, 400, 250, { r: 30 });
          NE.frame(L, 300, 1350, 360, 210, 28, NE.C.yellow, { on: on9 });
          NE.text(L, 'PARIS', 300, 1290, 54, NE.C.cyan, { font: 'block', on: NE.flick(t, tPar + 0.1, 7), t, ls: 12 });
          NE.text(L, t > tYr - 0.05 ? String(yv) : '1910', 300, 1385, 108, NE.C.yellow, { on: on9 });
          NE.cable(L, 300, 1475, 120, 1545, 30);
        });
      },
    };
  }

  // ═════════════ 02 · gas [C1 → C2] ═════════════
  {
    const S0 = C1, S1 = C2, tNe = W_('neon', S0, S0 + 0.5), tVer = W_('verm', S0, S0 + 1.3), tAz = W_('azul', S0, S0 + 2.8), tAr = W_('arg', S0, S0 + 3.6), tHg = W_('merc', S0, S0 + 4.4);
    cue(tNe, 'click', -2); cue(tVer, 'pop', -6); cue(tAz, 'click', -2); cue(tAr, 'pop', -6); cue(tHg, 'pop', -6);
    SC.gas = {
      noHeadline: () => true,
      back: (T, K, t) => { const kk = tt => t > tt ? 0.035 * Math.exp(-6 * (t - tt)) : 0; return NE.stage(K, t, { bg: 'concrete', wall: '#a8b0d8', power: P(t), cam: { z: 1.0 + 0.07 * Math.min(1, (t - S0) / (S1 - S0)) + kk(tNe) + kk(tAz), x: 30 * Math.sin((t - S0) * 0.9), y: -20 * Math.min(1, (t - S0) / 2) } }, L => {
        // tube 1: neon gas → red-orange
        const on1 = NE.flick(t, tNe, 11, 0.5);
        labTube(L, 170, 910, 720, '#ff4a26', 1, t, on1);
        NE.circle(L, 150, 600, 54, '#ff6a3a', { on: NE.flick(t, S0 + 0.1, 12), w: 8 });
        NE.text(L, 'Ne', 150, 602, 58, '#ff6a3a', { on: NE.flick(t, S0 + 0.1, 12), t });
        if (t > tVer - 0.1) NE.text(L, 'VERMELHO', 560, 600, 84, '#ff5a30', { font: 'block', on: NE.flick(t, tVer, 13), t, ls: 8 });
        // tube 2: argon + mercury → blue
        const on2 = NE.flick(t, tAz, 14, 0.5);
        labTube(L, 170, 910, 1080, '#3a8bff', 1, t, on2);
        if (t > tAz - 0.1) NE.text(L, 'AZUL', 560, 960, 84, '#56a8ff', { font: 'block', on: on2, t, ls: 8 });
        NE.circle(L, 330, 1210, 54, NE.C.cyan, { on: NE.flick(t, tAr, 15), w: 8 });
        NE.text(L, 'Ar', 330, 1212, 58, NE.C.cyan, { on: NE.flick(t, tAr, 15), t });
        NE.text(L, '+', 470, 1212, 70, NE.C.white, { on: NE.flick(t, tHg, 16), t });
        NE.circle(L, 610, 1210, 54, NE.C.purple, { on: NE.flick(t, tHg, 17), w: 8 });
        NE.text(L, 'Hg', 610, 1212, 58, '#c58bff', { on: NE.flick(t, tHg, 17), t });
        NE.cable(L, 136, 742, 60, 1540, 0); NE.cable(L, 944, 1102, 1010, 1540, 0);
        // the little guy reacts: points at the tube that just lit
        const pt = t > tAz ? 'R' : t > tNe ? 'R' : null;
        const walk = Math.min(1, Math.max(0, (t - S0) / Math.max(0.4, tNe - S0))), gx = 1010 - 180 * walk, walking = walk < 1 || (t > tVer + 0.3 && t < tAz);
        const gx2 = t > tVer + 0.3 ? gx - Math.min(1, (t - tVer - 0.3) / Math.max(0.3, tAz - tVer - 0.3)) * 120 : gx;
        NE.guy(L, gx2, 1520, 0.48, { on: NE.flick(t, S0 + 0.2, 18), col: NE.C.green, run: walking ? t * 8 : undefined, point: walking ? null : pt, mouth: t > tAz ? 'o' : 'smile', lean: t > tAz ? -6 : 0, flip: -1, t, armL: 20 + Math.sin(t * 3) * 6 });
        NE.icon(L, 'bolt', 150, 1380, 0.45, NE.C.yellow, { on: NE.flick(t, tVer, 19) * (0.6 + 0.4 * Math.abs(Math.sin(t * 7))), t, rot: Math.sin(t * 5) * 8 });
      }); },
    };
  }

  // ═════════════ 03 · cidade [C2 → C3] ═════════════
  {
    const S0 = C2, S1 = C3;
    const ts = [W_('pouc', S0, S0 + 0.3), W_('anos', S0, S0 + 0.7), W_('cidad', S0, S0 + 1.4), W_('vira', S0, S0 + 1.9), W_('vitr', S0, S0 + 2.4)];
    const tLuz = W_('luz', S0, S0 + 3.2);
    ts.forEach((x, i) => cue(x, i % 2 ? 'pop' : 'click', -5)); cue(tLuz, 'shimmer', -3);
    SC.cidade = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const flash = t > tLuz ? 1 + 0.6 * Math.exp(-5 * (t - tLuz)) : 1;
        NE.stage(K, t, { bg: 'city', rain: 0.8, power: P(t) * flash, seed: 5, cam: { x: NE.slide(t, S0, null, { d: 900 }) - 40 * Math.min(1, (t - S0) / (S1 - S0)), z: 1.08 - 0.08 * Math.min(1, Math.max(0, (t - tLuz) / 0.6)) } }, L => {
          // one sign per word, all over the street
          const on = i => NE.flick(t, ts[i], 30 + i);
          NE.board(L, 270, 640, 380, 250, { r: 30 }); NE.icon(L, 'cocktail', 190, 640, 0.7, NE.C.pink, { on: on(0), col2: NE.C.green, t }); NE.text(L, 'BAR', 340, 645, 92, NE.C.cyan, { font: 'block', on: on(0), t, ls: 6 });
          NE.board(L, 900, 820, 120, 520, { r: 22 }); ['H', 'O', 'T', 'E', 'L'].forEach((ch, k) => NE.text(L, ch, 900, 610 + k * 100, 84, NE.C.yellow, { font: 'block', on: on(1) * NE.flick(t, ts[1] + k * 0.06, 40 + k), t }));
          NE.board(L, 430, 1010, 520, 230, { r: 30 }); NE.text(L, 'Café', 500, 1010, 120, NE.C.orange, { font: 'script', on: on(2), t }); NE.icon(L, 'coffee', 260, 1010, 0.62, NE.C.white, { on: on(2), col2: NE.C.orange, t });
          NE.icon(L, 'music', 790, 1260, 0.8, NE.C.purple, { on: on(3), col2: NE.C.cyan, t, rot: Math.sin(t * 4) * 6 });
          NE.icon(L, 'star', 220, 1300, 0.85, NE.C.yellow, { on: on(4), col2: NE.C.yellow, t, rot: t * 30 });
          NE.icon(L, 'heart', 520, 1330, 0.7, NE.C.pink, { on: on(4) * (0.75 + 0.25 * Math.sin(t * 9)), t });
          NE.bulbs(L, NE.geo.poly([[80, 1455], [1000, 1455]]), t, { on: t > tLuz ? 1 : 0.0, gap: 44 });
        });
      },
    };
  }

  // ═════════════ 04 · anos [C3 → end] ═════════════
  {
    const S0 = C3, tHoje = W_('hoje', S0, S0 + 0.5), tTubo = W_('tubo', S0, S0 + 1.3), tDura = W_('dura', S0, S0 + 2.4), tQ = W_('quinze', S0, S0 + 3.4), tEnd = W_('anos', S0 + 1, S0 + 3.9);
    cue(tHoje, 'tick', -4); cue(tTubo, 'riser', -8); cue(tQ, 'impact', -4); cue(tEnd + 0.2, 'ding', -6);
    const wave = NE.geo.path([['M', 110, 930], ['C', 250, 790, 380, 1070, 540, 930], ['C', 700, 790, 830, 1070, 970, 930]]);
    SC.anos = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const kq = t > tQ ? 0.04 * Math.exp(-6 * (t - tQ)) : 0;
        NE.stage(K, t, { bg: 'brick', wall: '#c9b8ff', power: P(t), cam: { z: 1 + kq + 0.03 * Math.min(1, (t - S0) / 4) } }, L => {
          NE.icon(L, 'clock', 820, 640, 0.95, NE.C.cyan, { on: NE.flick(t, tHoje, 50), col2: NE.C.white, t: t * 6 });
          // a bent glass tube draws itself across the wall on "tubo"
          const rv = Math.min(1, Math.max(0, (t - tTubo) / 0.9));
          NE.tube(L, wave, NE.C.green, { on: NE.flick(t, tTubo, 51, 0.2), reveal: rv, w: 16 });
          if (rv > 0 && rv < 1) { const [hx, hy] = NE.geo.pointAt(wave, rv); NE.sparks(L, hx, hy, ((t - tTubo) * 7) % 0.3, { seed: Math.floor((t - tTubo) * 7), n: 8, spread: 1.6 }); }
          // 15 ANOS with chasing bulbs
          const on15 = NE.flick(t, tQ - 0.05, 52, 0.3);
          NE.board(L, 540, 1260, 700, 400, { r: 40 });
          NE.bulbs(L, NE.geo.rrect(205, 1075, 670, 370, 40), t, { on: t > tDura ? 1 : 0, gap: 48, speed: 12 });
          const n = Math.round(NE.count(t, tDura, Math.max(0.3, tQ - tDura), 0, 15));
          NE.text(L, t > tDura ? String(n) : '', 540, 1220, 230, NE.C.yellow, { on: Math.max(on15, t > tDura ? 0.8 : 0), t });
          NE.text(L, 'ANOS', 540, 1385, 96, NE.C.pink, { font: 'block', on: NE.flick(t, tEnd, 53), t, ls: 14 });
          NE.face(L, 260, 640, 0.55, { mood: t > tEnd + 0.15 ? 'wink' : 'smile', t, on: NE.flick(t, S0 + 0.15, 54), col: NE.C.yellow });
        });
      },
    };
  }
})();
