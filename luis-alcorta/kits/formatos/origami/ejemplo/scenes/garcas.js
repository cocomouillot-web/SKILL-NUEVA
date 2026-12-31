/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Origami test reel · "mil garças" ═════════════
// 01 lenda   [0 → C1]   a big crane folds itself at frame 0; "Japão" mountain + sun, "lenda" clouds, "mil" a 1000 tag,
//                       "garças" six small cranes fold in around it and flap, "desejo" a golden star + confetti (kick).
// 02 menina  [C1 → C2]  the girl folds in, a red sheet floats by her hand, "Dobra" it folds, "vinca" it turns and squashes,
//                       "garça" the sheet unfolds away and a crane folds in on the same spot, she cheers.
// 03 mil     [C2 → C3]  strings of cranes hang from a rod: "dez" one string, "cem" five, "quinhentas" nine; a tag counts up.
// 04 voo     [C3 → end] night: moon, stars, the girl; "milésima" a golden crane folds in, "asas" it flaps, "céu" a flock
//                       crosses the sky, "voou" the golden crane rises with them.
(() => {
  const P = OG.pal, END = DUR_END();
  const RAIN = [P.red, P.orange, P.yellow, P.green, P.teal, P.blue, P.purple, P.pink];

  // a folded paper tag with a number on it (two facets that swing in from the hinge)
  function numTag(K, x, y, s, str, age, col, o = {}) {
    if (age < 0) return;
    const sw = Math.sin((o.t || 0) * 1.6) * 2.5;
    K.save(); K.translate(x, y); K.rotate(sw * Math.PI / 180);
    OG.thread(K, 0, -170, -60, o.t || 0, { sway: 0 });
    OG.facets(K, [{ p: [[-150, -60], [150, -60], [150, 10], [-150, 10]], c: col, k: 1.06, h: [0, 1] }, { p: [[-150, 10], [150, 10], [150, 80], [-150, 80]], c: col, k: 0.9, h: [0, 1], o: 0.6 }], 0, 0, s, { t: o.t, age, dur: 0.55 });
    const a = OG.prog(age, 0.35, 0.2);
    if (a > 0) { K.globalAlpha = a; K.font = `900 ${Math.round(96 * s)}px Figtree, "Fallback", sans-serif`; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillStyle = o.ink || P.white; K.fillText(str, 0, 12 * s); K.globalAlpha = 1; }
    K.restore();
  }
  function glowDisc(K, x, y, r, a, col = '255,230,160') {
    if (a <= 0) return; const g = K.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${0.55 * a})`); g.addColorStop(1, `rgba(${col},0)`);
    K.fillStyle = g; K.beginPath(); K.arc(x, y, r, 0, Math.PI * 2); K.fill();
  }

  // ── 01 · lenda ──
  const tJap = wordAt('Jap', 0, 1, 0.3), tLen = wordAt('lenda', 0, 1, 1.6), tMil = wordAt('mil', 0, 1, 2.9), tGar = wordAt('garças', 0, 1, 3.2), tDes = wordAt('desejo', 0, 1, 5);
  cue(tJap, 'pop', -6); cue(tMil, 'tick', -2); cue(tGar, 'swoosh', -6); cue(tDes, 'shimmer', -1); kick(tDes + 0.03, 0.55, 0.35);
  const SMALL = [[140, 930, 0.36, -8], [950, 960, 0.34, 6], [190, 1180, 0.32, 4], [900, 1200, 0.36, -5], [120, 720, 0.28, 10], [970, 1400, 0.3, -6]];
  SC.lenda = {
    noHeadline: () => true,
    back: (T, K, t) => OG.bg(K, t, { mood: 'blush' }),
    draw(T, K, t) {
      OG.figure(K, 'sun', 850, 660, 0.55, { t, age: t - tJap + 0.15, ground: false, rot: t * 8, cols: { a: '#f6b24a', b: P.coral } });
      OG.figure(K, 'cloud', 230 + t * 10, 700, 0.62, { t, age: t - tLen, ground: false });
      OG.figure(K, 'cloud', 900 - t * 8, 960, 0.5, { t, age: t - tLen - 0.15, ground: false });
      OG.figure(K, 'mountain', 600, 1430, 1.45, { t, age: t - tJap, cols: { a: '#3c4f8a', c2: '#5b8fa8' } });
      numTag(K, 250, 560, 0.85, '1000', t - tMil, P.navy, { t });
      SMALL.forEach((q, i) => { const id = OG.idle(t, i); OG.figure(K, 'crane', q[0], q[1] + id.dy, q[2], { t, age: t - tGar - i * 0.07, dur: 0.6, ground: false, flapT: t + i * 0.3, flip: i % 2 === 1, rot: q[3] + id.r, col: RAIN[(i * 3) % 8] }); });
      const sp = OG.prog(t, tDes, 0.4); glowDisc(K, 540, 520, 240 * sp, sp);
      OG.figure(K, 'star', 540, 650, 0.62 * (0.6 + 0.4 * OG.prog(t, tDes, 0.5, x => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2))), { t, age: t - tDes + 0.25, dur: 0.6, ground: false, rot: Math.sin(t * 2) * 6, cols: { a: '#f2c13c' } });
      const id = OG.idle(t, 9), wb = Math.exp(-6 * Math.max(0, t - tMil)) * Math.sin(Math.max(0, t - tMil) * 18) * (t > tMil ? 0.08 : 0);
      OG.figure(K, 'crane', 520, 1400, 1.42, { t, age: t + 0.4, dur: 1.15, flapT: t > tGar ? t : null, lift: 190 + id.dy * 2, rot: id.r, sx: 1 + wb, sy: 1 - wb });
      OG.confetti(K, 540, 560, t - tDes, { seed: 3, n: 30 });
    },
    top: (T, K, t) => { OG.captions(K, t); OG.fold(K, t, C1, { col: P.coral }); },
  };

  // ── 02 · menina ──
  const tMen = wordAt('menina', C1, 1, C1 + 0.4), tCom = wordAt('começou', C1, 1, C1 + 0.8), tFol = wordAt('folha', C1, 1, C1 + 1.9), tDob = wordAt('Dobra', C1, 1, C1 + 2.9),
    tVin = wordAt('vinca', C1, 1, C1 + 3.8), tGa = wordAt('garça', C1, 1, C1 + 5.1), tApa = wordAt('aparece', C1, 1, C1 + 5.5);
  cue(tMen, 'pop', -6); cue(tFol, 'pop', -4); cue(tDob, 'swoosh', -4); cue(tVin, 'click', -2); cue(tGa, 'ding', -2); kick(tGa + 0.05, 0.5, 0.3);
  SC.menina = {
    noHeadline: () => true,
    back: (T, K, t) => OG.bg(K, t, { mood: 'sand' }),
    draw(T, K, t) {
      OG.figure(K, 'sun', 870, 640, 0.42, { t, age: t - tCom, ground: false, rot: t * 10 });
      OG.figure(K, 'tree', 150, 1430, 0.95, { t, age: t - C1 - 0.05 });
      OG.figure(K, 'house', 930, 1430, 0.7, { t, age: t - C1 - 0.2 });
      [[480, 0.55, P.red], [560, 0.48, P.yellow], [840, 0.5, P.pink]].forEach((q, i) => OG.figure(K, 'tulip', q[0], 1440, q[1], { t, age: t - tCom - i * 0.08, rot: Math.sin(t * 1.5 + i) * 3, col: q[2] }));
      const cheer = t > tGa;
      OG.figure(K, 'person', 330, 1430, 1.45, { t, age: t - tMen + 0.45, cols: { a: P.pink, b: P.navy }, hairStyle: 'bob', armL: cheer ? -140 + Math.sin(t * 7) * 6 : 100, armR: cheer ? -40 - Math.sin(t * 7) * 6 : (t > tFol ? -12 + Math.sin(t * 5) * 4 : 80) });
      // the sheet: floats in, folds diagonally, turns and squashes, then unfolds away as the crane folds in
      const sx = 700, sy = 1000, fl = OG.prog(t, tDob, 0.45), turn = OG.prog(t, tVin, 0.4), id = OG.idle(t, 2);
      if (t < tGa + 0.6) OG.figure(K, 'sheet', sx, sy + 170 + id.dy, 1.15 - 0.25 * turn, { t, age: t - tFol + 0.25, dur: 0.5, ground: false, fold: fl, rot: -8 + 53 * turn + id.r, sy: 1 - 0.3 * turn, out: t > tGa ? t - tGa : null, col: P.red });
      if (t > tVin + 0.2 && t < tGa) { const p = OG.prog(t, tVin + 0.2, 0.3); OG.crease(K, sx - 90, sy - 60, sx + 90, sy + 60, p); }
      OG.figure(K, 'crane', sx, sy + 200, 1.0, { t, age: t - tGa + 0.15, dur: 0.75, ground: false, flapT: t > tApa ? t : null, lift: Math.sin(t * 2) * 10 });
      OG.confetti(K, sx, sy, t - tApa, { seed: 8, n: 22, r: 300 });
    },
    top: (T, K, t) => { OG.captions(K, t); OG.fold(K, t, C1, { col: P.coral }); },
  };

  // ── 03 · mil ──
  const tDez = wordAt('dez', C2, 1, C2 + 0.9), tCem = wordAt('cem', C2, 1, C2 + 1.4), tQui = wordAt('quinhentas', C2, 1, C2 + 1.8);
  cue(tDez, 'pop', -4); cue(tCem, 'pop', -3); cue(tQui, 'impact', -4); kick(tQui + 0.05, 0.8, 0.5);
  const ORDER = [4, 2, 6, 3, 5, 0, 8, 1, 7], WHEN = i => { const r = ORDER.indexOf(i); return r === 0 ? C2 + 0.2 : r < 5 ? tCem + (r - 1) * 0.06 : tQui + (r - 5) * 0.03; };
  SC.mil = {
    noHeadline: () => true,
    back: (T, K, t) => OG.bg(K, t, { mood: 'mint' }),
    draw(T, K, t) {
      // the rod
      K.save(); K.shadowColor = 'rgba(0,0,0,0.25)'; K.shadowBlur = 14; K.shadowOffsetY = 10; K.fillStyle = '#9a6a45'; K.fillRect(40, 610, 1000, 20); K.restore();
      K.fillStyle = '#b8835a'; K.fillRect(40, 610, 1000, 7);
      for (let i = 0; i < 9; i++) {
        const t0 = WHEN(i); if (t < t0 - 0.05) continue;
        const x = 540 + (i - 4) * 112, drop = OG.prog(t, t0 - 0.05, 0.28), bot = 630 + 760 * drop;
        const b = OG.thread(K, x, 630, bot, t, { seed: i, sway: 0.6 });
        for (let j = 0; j < 7; j++) {
          const yy = 700 + j * 108; if (yy > bot) break;
          const fx = x + (b[0] - x) * ((yy - 630) / 760);
          OG.figure(K, 'crane', fx, yy + 52, 0.24, { t, age: t - t0 - j * 0.03, dur: 0.45, ground: false, shA: 0.18, flip: (i + j) % 2 === 1, rot: Math.sin(t * 1.4 + i + j) * 5, col: RAIN[(i + j) % 8], eyes: false });
        }
      }
      const v = t < tCem ? 10 : t < tQui ? 10 + 90 * OG.prog(t, tCem, 0.35) : 100 + 400 * OG.prog(t, tQui, 0.3);
      numTag(K, 540, 520, 0.85, String(Math.round(v)), t - tDez + 0.2, P.red, { t });
    },
    top: (T, K, t) => { OG.captions(K, t); OG.fold(K, t, C3, { col: P.navy, col2: '#24335f' }); },
  };

  // ── 04 · voo ──
  const tMs = wordAt('milésima', C3, 1, C3 + 1.1), tAsa = wordAt('asas', C3, 1, C3 + 2.1), tCeu = wordAt('céu', C3, 1, C3 + 2.8), tVoo = wordAt('voou', C3, 1, C3 + 3.6);
  cue(tMs, 'shimmer', -2); cue(tAsa, 'swoosh', -4); cue(tCeu, 'riser', -6); cue(tVoo, 'whoosh', -3); kick(tMs + 0.1, 0.5, 0.3);
  const FLOCK = []; { const R = (n => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; })(91); for (let i = 0; i < 16; i++) FLOCK.push({ x0: -150 - R() * 700, y0: 820 + R() * 420, vx: 420 + R() * 160, vy: -(150 + R() * 130), s: 0.28 + R() * 0.3, d: i * 0.06, col: RAIN[i % 8], ph: R() * 6 }); }
  const STARS = [[150, 520], [320, 640], [700, 520], [980, 860], [90, 900], [420, 470], [600, 760]];
  SC.voo = {
    noHeadline: () => true,
    back: (T, K, t) => OG.bg(K, t, { mood: 'night' }),
    draw(T, K, t) {
      OG.figure(K, 'moon', 860, 820, 0.62, { t, age: t - C3 - 0.1, ground: false, rot: -10 });
      STARS.forEach((q, i) => OG.figure(K, 'star', q[0], q[1], 0.09 + 0.02 * Math.sin(t * 3 + i), { t, age: t - C3 - 0.15 - i * 0.06, ground: false, shadow: false, rot: t * 20 + i * 30 }));
      OG.figure(K, 'mountain', 640, 1440, 1.0, { t, age: t - C3, cols: { a: '#2c3b66', c2: '#3e5a7e' } });
      const up = t > tVoo;
      OG.figure(K, 'person', 860, 1450, 0.95, { t, age: t - C3 - 0.2, cols: { a: P.pink, b: P.navy }, hairStyle: 'bob', arms: up ? 'cheer' : 'down' });
      FLOCK.forEach((f, i) => { const a = t - tCeu - f.d; if (a < 0) return; OG.figure(K, 'crane', f.x0 + f.vx * a, f.y0 + f.vy * a, f.s, { t, ground: false, flapT: t + f.ph, col: f.col, rot: -14, shA: 0.3, eyes: false }); });
      const rise = OG.prog(t, tVoo, 1.4, x => x * x * (3 - 2 * x)), gl = OG.prog(t, tMs, 0.6);
      const gx = 520 - 120 * rise, gy = 1250 - 560 * rise;
      glowDisc(K, gx, gy - 260, 340 * gl, gl * 0.8);
      OG.figure(K, 'crane', gx, gy, 1.25 - 0.35 * rise, { t, age: t - tMs + 0.3, dur: 0.9, ground: rise < 0.05, lift: 100 + Math.sin(t * 2) * 12, flapT: t > tAsa ? t : null, flapF: t > tVoo ? 2.2 : 1.4, rot: -6 * rise, cols: { a: '#e8b23e' } });
    },
    top: (T, K, t) => { OG.captions(K, t); OG.fold(K, t, C3, { col: P.navy, col2: '#24335f' }); },
  };
})();
