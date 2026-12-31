/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Por que os dedos enrugam no banho?" A worked example of the cartoon-cenital kit. Four scenes, world drawn from above, every beat on a word.
// Custom props for this reel (not in the kit): the hand on the tub rim (with wrinkles and grip), the rubber duck, the red X stamp,
// the nerve with travelling pulses, the tyre with tread, the wet soap bar.
(() => {
  const W0 = 0, B = EX_B, Cc = EX_C, D = EX_D, END = DUR_END();
  const T_MIN = wordAt('vinte', 0, 1, 0.4), T_BAN = wordAt('banheira', 0, 1, 1.4), T_DED = wordAt('dedos', 0, 1, 2.2), T_ENR = wordAt('enrugados', 0, 1, 2.9);
  const T_PELE = wordAt('pele', B, 1, B + 0.5), T_AGUA = wordAt('água', B, 1, B + 1.0), T_ERR = wordAt('errado', B, 1, B + 1.8);
  const T_NERV = wordAt('nervos', Cc, 1, Cc + 1.0), T_VAS = wordAt('vasos', Cc, 1, Cc + 1.6), T_APE = wordAt('apertarem', Cc, 1, Cc + 2.0), T_DOB = wordAt('dobras', Cc, 1, Cc + 3.2);
  const T_HIP = wordAt('hipótese', D, 1, D + 0.4), T_PNEU = wordAt('pneus', D, 1, D + 1.0), T_SEG = wordAt('segurar', D, 1, D + 1.8), T_MOL = wordAt('molhadas', D, 1, D + 2.6);
  cue(0.02, 'swoosh', -6); cue(T_MIN, 'tick', -4); cue(T_ENR, 'pop', -2); cue(T_PELE, 'pop', -4); cue(T_ERR, 'stamp', 0);
  cue(T_NERV, 'shimmer', -6); cue(T_APE, 'thud', -3); cue(T_DOB, 'pop', -3); cue(T_HIP, 'ding', -6); cue(T_PNEU, 'swoosh', -6); cue(T_SEG, 'click', -4);
  CN.capEm = {}; [T_ENR, T_ERR, T_APE, T_DOB, T_PNEU].forEach(tt => { const i = WORDS.findIndex(w => Math.abs(w.s - tt) < 1e-6); if (i >= 0) CN.capEm[i] = true; });
  const C = CN.C, ink = C.ink, SKIN = '#d9a274';

  // ── THIS REEL'S PROPS ──
  // a hand seen from above, fingers pointing to angle `rot` (deg, 0 = up). wr 0..1 wrinkles, grip 0..1 curls the fingers in.
  function hand(K, x, y, s, rot, o = {}) {
    const wr = o.wr || 0, grip = o.grip || 0, sk = o.skin || SKIN;
    K.save(); K.translate(x, y); K.rotate(rot * Math.PI / 180); K.scale(s, s);
    CN.shadowRR(K, -70, -60, 140, 170, 50, 0.25, 12);
    const fing = [[-48, 92, -8], [-17, 108, -2], [15, 104, 2], [44, 84, 8]];
    fing.forEach(([fx, L, a], i) => {
      const len = L * (1 - grip * 0.55);
      K.save(); K.translate(fx, -40); K.rotate(a * Math.PI / 180);
      CN.rr(K, -15, -len, 30, len + 20, 15); CN.shade(K, sk, -15, -len, 15, 20, { lw: 4.5 });
      K.fillStyle = CN.rgba('#ffffff', 0.35); CN.rr(K, -9, -len + 6, 12, 22, 6); K.fill();
      if (wr > 0) { K.globalAlpha = wr; for (let k = 0; k < 4; k++) { const yy = -len + 14 + k * 9; K.beginPath(); K.moveTo(-11, yy); K.quadraticCurveTo(-5, yy - 4, 0, yy); K.quadraticCurveTo(5, yy + 4, 11, yy); CN.stroke(K, 2.6, CN.dk(sk, 0.45)); } K.globalAlpha = 1; }
      K.restore();
    });
    // thumb
    K.save(); K.translate(-66, 30); K.rotate((-50 + grip * 30) * Math.PI / 180); CN.rr(K, -16, -70, 32, 84, 16); CN.shade(K, sk, -16, -70, 16, 14, { lw: 4.5 });
    if (wr > 0) { K.globalAlpha = wr; for (let k = 0; k < 3; k++) { const yy = -58 + k * 9; K.beginPath(); K.moveTo(-11, yy); K.quadraticCurveTo(0, yy - 4, 11, yy); CN.stroke(K, 2.6, CN.dk(sk, 0.45)); } K.globalAlpha = 1; }
    K.restore();
    CN.rr(K, -72, -56, 144, 150, 52); CN.shade(K, sk, -72, -56, 72, 94, { lw: 4.5 });
    K.beginPath(); K.moveTo(-40, -30); K.quadraticCurveTo(-30, -38, -18, -30); K.moveTo(-6, -34); K.quadraticCurveTo(6, -42, 18, -34); K.moveTo(30, -30); K.quadraticCurveTo(40, -36, 50, -28); CN.stroke(K, 3, CN.dk(sk, 0.35));
    K.restore();
  }
  function duck(K, x, y, s, t) {
    K.save(); K.translate(x, y); K.rotate(Math.sin(t * 1.3) * 0.25); K.scale(s, s);
    CN.ell(K, 0, 12, 64, 48); CN.shade(K, '#f6c834', -64, -36, 64, 60, { lw: 4.5 });
    CN.ell(K, 0, -32, 34, 32); CN.shade(K, '#f6c834', -34, -64, 34, 0, { lw: 4.5 });
    K.beginPath(); K.moveTo(-14, -58); K.quadraticCurveTo(0, -84, 14, -58); K.closePath(); CN.shade(K, '#ef7d2e', -14, -84, 14, -58, { lw: 4 });
    K.fillStyle = ink; CN.ell(K, -14, -40, 4.5, 5); K.fill(); CN.ell(K, 14, -40, 4.5, 5); K.fill();
    K.beginPath(); K.moveTo(-30, 20); K.quadraticCurveTo(-10, 6, -30, -4); CN.stroke(K, 3.5, CN.dk('#f6c834', 0.35)); K.beginPath(); K.moveTo(30, 20); K.quadraticCurveTo(10, 6, 30, -4); CN.stroke(K, 3.5, CN.dk('#f6c834', 0.35));
    K.restore();
  }
  function xStamp(K, x, y, s, k) {
    if (k <= 0.001) return; K.save(); K.translate(x, y); K.rotate(-0.12); K.scale(s * (2 - k), s * (2 - k)); K.globalAlpha = Math.min(1, k * 1.4);
    for (const r of [1, -1]) { K.save(); K.rotate(r * Math.PI / 4); CN.rr(K, -150, -30, 300, 60, 18); CN.shade(K, C.red, -150, -30, 150, 30, { lw: 7 }); K.restore(); }
    K.restore();
  }
  function nerve(K, x0, y0, x1, y1, t, k) {
    if (k <= 0) return; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 60;
    const pt = u => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
    K.save(); K.beginPath(); for (let i = 0; i <= 40 * k; i++) { const [px, py] = pt(i / 40); K[i ? 'lineTo' : 'moveTo'](px, py); } CN.stroke(K, 14, ink); K.beginPath(); for (let i = 0; i <= 40 * k; i++) { const [px, py] = pt(i / 40); K[i ? 'lineTo' : 'moveTo'](px, py); } CN.stroke(K, 7, '#f4d35e');
    if (k >= 1) for (let n = 0; n < 3; n++) { const u = (t * 0.9 + n / 3) % 1, [px, py] = pt(u); K.fillStyle = '#fff6c2'; CN.ell(K, px, py, 11, 11); K.fill(); CN.stroke(K, 3, '#e0a52b'); }
    K.restore();
  }
  function tyre(K, x, y, s, t, k) {
    if (k <= 0.001) return; K.save(); K.translate(x, y); K.scale(s * k, s * k);
    CN.shadowRR(K, -80, -190, 160, 380, 40, 0.3, 14);
    CN.rr(K, -80, -190, 160, 380, 44); CN.shade(K, '#2f2b33', -80, -190, 80, 190, { lw: 5 });
    K.save(); CN.rr(K, -80, -190, 160, 380, 44); K.clip(); const off = (t * 160) % 60;
    K.strokeStyle = '#4b4552'; K.lineWidth = 12; for (let yy = -240 + off; yy < 240; yy += 60) { K.beginPath(); K.moveTo(-70, yy); K.lineTo(0, yy + 26); K.lineTo(70, yy); K.stroke(); }
    K.strokeStyle = '#1b181e'; K.lineWidth = 8; K.beginPath(); K.moveTo(-28, -200); K.lineTo(-28, 200); K.moveTo(28, -200); K.lineTo(28, 200); K.stroke(); K.restore();
    K.restore();
  }
  function soap(K, x, y, s, t, o = {}) {
    K.save(); K.translate(x + (o.slip || 0), y); K.rotate((o.rot || 0) + Math.sin(t * 3) * 0.02 * (o.slip ? 1 : 0)); K.scale(s, s);
    CN.shadowRR(K, -90, -55, 180, 110, 40, 0.25, 10);
    CN.rr(K, -90, -55, 180, 110, 44); CN.shade(K, '#f3a6b8', -90, -55, 90, 55, { lw: 4.5 });
    CN.rr(K, -60, -30, 120, 60, 26); K.fillStyle = CN.rgba('#ffffff', 0.35); K.fill();
    CN.puffs(K, [[-70, -40, 18, 18], [-50, -52, 14, 14], [60, 44, 16, 16], [78, 30, 12, 12]], '#ffffff', 1, 3.5);
    K.restore();
  }
  const roomBath = (K, t) => {
    CN.room(K, 0, 0, 1080, 1920, { floor: 'checker', col: '#e3ebe6', col2: '#3f6f74', size: 135, door: null });
    CN.rug(K, 120, 1430, 360, 230, { col: '#e8a94a', col2: '#fff3d6', round: true });
    CN.plant(K, 950, 1540, 80, t, { flowers: true });
    CN.towel(K, 90, 120, 240, 120, { col: '#ef7d63' });
    CN.slippers(K, 300, 1700, 0.9, -14);
  };

  // ═════════════ 01 · BANHO  [0 → B] ═════════════
  // vinte minutos → the timer chip counts to 20 · banheira → wide on the tub · dedos → push to the hand on the rim · enrugados → wrinkles draw, burst
  SC.banho = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cam = CN.cam(t, [[W0, 560, 560, 1.75], [T_BAN, 560, 860, 1.02], [T_DED, 770, 760, 1.6], [T_ENR + 0.3, 770, 740, 1.75]]), d = CN.drift(t, 5);
      CN.stage(K, t, { cam: { x: cam.x + d.x, y: cam.y + d.y, z: cam.z }, shake: [[T_ENR, 0.4]],
        post: (K, t) => { const n = Math.round(20 * CN.ease(CN.P(t, T_MIN, 1.0))); CN.chip(K, 540, 250, String(n), 'min', { k: CN.pop(t, T_MIN - 0.05) }); } }, (K, t) => {
        roomBath(K, t);
        CN.tub(K, 320, 260, 480, 1060, { t, who: { mood: 'calm', hair: 'curly', hairCol: 'black', skin: 'brown', top: '#ffffff' }, water: 1 });
        duck(K, 470 + Math.sin(t * 0.7) * 40, 820 + Math.cos(t * 0.5) * 30, 0.75, t);
        hand(K, 770, 720, 0.95, 90, { wr: CN.ease(CN.P(t, T_ENR, 0.5)) });
        CN.burst(K, 860, 720, t - T_ENR, { r: 110, col: '#ffffff', n: 12 });
        // steam
        K.save(); K.globalAlpha = 0.35; for (let i = 0; i < 4; i++) { const ph = (t * 0.25 + i / 4) % 1; K.fillStyle = '#ffffff'; K.filter = 'blur(12px)'; CN.ell(K, 420 + i * 70 + Math.sin(t + i) * 20, 900 - ph * 400, 60, 40); K.fill(); } K.filter = 'none'; K.restore();
      });
    },
  };

  // ═════════════ 02 · MITO  [B → C] ═════════════
  // pele → lens opens over the fingertip · água → water drops seep into the layers · errado → red X slams, the drops fall out, shake
  SC.mito = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cam = CN.cam(t, [[B, 770, 740, 1.75], [T_PELE, 760, 640, 1.35]]), d = CN.drift(t, 4);
      CN.stage(K, t, { cam: { x: cam.x + d.x, y: cam.y + d.y, z: cam.z }, shake: [[T_ERR, 1]] }, (K, t) => {
        roomBath(K, t);
        CN.tub(K, 320, 260, 480, 1060, { t, who: { mood: t > T_ERR ? 'shock' : 'calm', hair: 'curly', hairCol: 'black', skin: 'brown', top: '#ffffff' }, water: 1 });
        duck(K, 470 + Math.sin(t * 0.7) * 40, 820 + Math.cos(t * 0.5) * 30, 0.75, t);
        hand(K, 770, 720, 0.95, 90, { wr: 1 });
        CN.lens(K, 720, 430, 230, t, { t0: T_PELE, target: [855, 705] }, (K, r, t) => {
          CN.layers(K, r, t, [{ h: 70, col: '#e4f0f6', kind: 'flat', wave: 0 }, { h: 40, col: '#f6dcc0', kind: 'fibers' }, { h: 60, col: '#e9c75a', kind: 'cells', size: 18 }, { h: 40, col: '#e8a3a6', kind: 'flow' }, { h: 60, col: '#d98d93', kind: 'fibers' }], {});
          // water drops: sink in after "água", fall back out after "errado"
          for (let n = 0; n < 12; n++) {
            const x = (CN.hash(n * 3.7) * 2 - 1) * r * 0.8, t0 = T_AGUA + n * 0.04;
            let yy = -r * 0.7 + CN.ease(CN.P(t, t0, 0.7)) * r * (0.55 + CN.hash(n) * 0.35);
            if (t > T_ERR) yy -= CN.ease(CN.P(t, T_ERR + 0.05, 0.4)) * r * 1.4;
            if (t < t0) continue; K.beginPath(); K.moveTo(x, yy - 16); K.quadraticCurveTo(x + 11, yy, x, yy + 7); K.quadraticCurveTo(x - 11, yy, x, yy - 16); K.fillStyle = '#5aa9e6'; K.fill(); CN.stroke(K, 3);
          }
          xStamp(K, 0, 0, 0.9, CN.pop(t, T_ERR, 3, 0.5));
        });
      });
    },
  };

  // ═════════════ 03 · DENTRO  [C → D] ═════════════
  // olha → iris opens on a giant fingertip and a big lens · nervos → the nerve draws in, pulses travel · vasos/apertarem → the vessel squeezes,
  // blood darkens and slows · dobras → the surface folds into waves
  SC.dentro = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cam = CN.cam(t, [[Cc, 540, 960, 1.15], [T_NERV, 500, 900, 1.05], [T_APE, 560, 860, 1.18], [T_DOB, 540, 940, 1.0]]);
      const sq = CN.ease(CN.P(t, T_APE, 0.6)), fold = CN.ease(CN.P(t, T_DOB, 0.7));
      CN.stage(K, t, { cam, iris: [Cc], irisAt: [540, 700], shake: [[T_APE, 0.5]] }, (K, t) => {
        CN.floor(K, 'checker', -200, -200, 1480, 2400, { col: '#e3ebe6', col2: '#3f6f74', size: 135 });
        K.save(); K.fillStyle = 'rgba(24,26,58,0.62)'; K.fillRect(-200, -200, 1480, 2400); K.restore();
        hand(K, 540 + Math.sin(t * 1.1) * 14, 1560 + Math.sin(t * 0.8) * 10, 2.4, Math.sin(t * 0.9) * 3, { wr: 1 });
        const lx = 540, ly = 720, r = 380;
        CN.lens(K, lx, ly, r, t, { t0: Cc + 0.1, target: [520, 1080], sway: 0.6 }, (K, r, t) => {
          CN.layers(K, r, t, [
            { h: 80, col: '#efe2c4', kind: 'dots', wave: 0 },
            { h: 34, col: '#f6dcc0', kind: 'flat', wave: 3 + fold * 34, freq: 0.03 + fold * 0.025, phase: t * 1.2 + fold * 2 },
            { h: 70, col: '#e9c75a', kind: 'cells', size: 22, wave: 3 + fold * 26, freq: 0.03 + fold * 0.025, phase: t * 1.2 + fold * 2 },
            { h: 50 - sq * 26, col: '#e8a3a6', kind: 'flow', col2: CN.mix('#c1121f', '#5a1830', sq * 0.8), wave: 3 + fold * 16, freq: 0.03 + fold * 0.025, phase: t * 1.2 + fold * 2 },
            { h: 40 + sq * 26, col: '#d98d93', kind: 'fibers', wave: 3 },
            { h: 70, col: '#c88a6e', kind: 'grains', wave: 3 },
          ], { flow: 1 - sq * 0.8, press: sq * 0.5, dip: 40 });
          nerve(K, -r * 1.1, r * 0.55, r * 0.15, r * 0.05, t, CN.ease(CN.P(t, T_NERV, 0.5)));
          if (t > T_APE) for (const sx of [-1, 1]) { const a = CN.win(t, T_APE, T_DOB, 0.1, 0.2); K.globalAlpha = a; CN.pushArrow(K, sx * r * 0.42, r * 0.02, 0.5, t, { rot: sx * 90 + 0, col: '#ffffff' }); K.globalAlpha = 1; }
        });
        CN.tag(K, 'vasos', lx + 250, ly + 300, { k: CN.pop(t, T_VAS), size: 46 });
        CN.tag(K, 'nervo', lx - 250, ly + 300, { k: CN.pop(t, T_NERV), size: 46, col: '#f4d35e' });
      });
    },
  };

  // ═════════════ 04 · PNEU  [D → END] ═════════════
  // hipótese → chip · pneus → a tyre rolls down a wet street beside the hand · segurar → the hand grips the soap · molhadas → drops splash
  SC.pneu = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cam = CN.cam(t, [[D, 540, 900, 1.4], [T_PNEU, 540, 880, 1.2], [T_SEG, 560, 880, 1.3]]), d = CN.drift(t, 5);
      CN.stage(K, t, { cam: { x: cam.x + d.x, y: cam.y + d.y, z: cam.z }, iris: [D], irisAt: [540, 900],
        post: (K, t) => CN.chip(K, 540, 250, '?', 'hipótese', { k: CN.pop(t, T_HIP), col: '#ffd23f' }) }, (K, t) => {
        // left half: wet street; right half: kitchen counter tiles
        CN.floor(K, 'concrete', -100, -100, 640, 2200, { col: '#6c7280' });
        K.save(); K.globalAlpha = 0.5; for (let i = 0; i < 9; i++) { K.fillStyle = '#9fb7d6'; CN.ell(K, 80 + CN.hash(i) * 380, ((CN.hash(i * 3) * 2000 + t * 160) % 2100) - 100, 40 + CN.hash(i * 7) * 50, 18 + CN.hash(i * 5) * 12); K.fill(); } K.restore();
        CN.floor(K, 'azulejo', 540, -100, 640, 2200, { size: 120 });
        CN.wall(K, 540, -100, 540, 2100, { th: 30 });
        tyre(K, 280, 860, 1.5, t, CN.pop(t, T_PNEU, 2, 0.6));
        const grip = CN.ease(CN.P(t, T_SEG, 0.35));
        soap(K, 810, 800, 1.15, t, { slip: 0, rot: 0.2 });
        hand(K, 810, 1000 - grip * 70, 1.45, 0, { wr: 1, grip });
        for (let n = 0; n < 8; n++) { const a = n / 8 * Math.PI * 2, dt = t - T_MOL, p = CN.P(t, T_MOL, 0.6); if (dt < 0 || p >= 1) continue;
          const x = 810 + Math.cos(a) * (120 + p * 120), y = 800 + Math.sin(a) * (80 + p * 100); K.globalAlpha = 1 - p; K.beginPath(); K.moveTo(x, y - 16); K.quadraticCurveTo(x + 11, y, x, y + 7); K.quadraticCurveTo(x - 11, y, x, y - 16); K.fillStyle = '#5aa9e6'; K.fill(); CN.stroke(K, 3); K.globalAlpha = 1; }
        CN.tag(K, 'pneu', 280, 520, { k: CN.pop(t, T_PNEU + 0.2), size: 44 });
        CN.tag(K, 'dedo', 810, 600, { k: CN.pop(t, T_SEG), size: 44 });
      });
    },
  };
})();
