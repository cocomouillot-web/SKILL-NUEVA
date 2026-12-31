/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Embroidery test reel · "um ponto por dia" ═════════════
// 01 avo     [0 → C1]   grandma sews herself into the hoop at frame 0; "dizia" a stitched speech bubble with three knots,
//                       "bordado" a heart starts to sew, "pronto" it stops half done, needle hanging.
// 02 ponto   [C1 → C2]  a cross-stitch calendar: one red cross per day, faster and faster, the day count embroidered below.
// 03 jardim  [C2 → C3]  "Primeiro" a chalk-like guide appears, "linha" the ground is stem-stitched, "folha" a leaf, "flor" a
//                       flower, "casinha" a house, each sewing itself with the needle travelling.
// 04 olhar   [C3 → end] close-up on one flower being sewn; "olha pra trás" the camera pulls back to the whole hoop: a full
//                       embroidered garden; "pequenos pontos" knots pop everywhere, birds fly.
(() => {
  const P = BD.pal, END = DUR_END();

  // a stitched speech bubble (this reel's prop)
  function bubble(K, x, y, w, h, p, t) {
    const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([x + Math.cos(a) * w / 2, y + Math.sin(a) * h / 2]); }
    const tail = [[x - w * 0.22, y + h * 0.42], [x - w * 0.42, y + h * 0.78], [x - w * 0.06, y + h * 0.49]];
    BD.satin(K, pts, P.cream, BD.sew(p, 0, 0.5), { ang: 0, gap: 7, needle: false, key: 'bub' });
    BD.run(K, pts, P.plum, BD.sew(p, 0.2, 0.8), { style: 'back', lw: 5, len: 14, t });
    BD.run(K, tail, P.plum, BD.sew(p, 0.7, 0.3), { style: 'back', lw: 5, len: 14, needle: false });
    for (let i = 0; i < 3; i++) BD.knot(K, x - 50 + i * 50, y, 13, P.plum, (p - 0.75 - i * 0.07) * 4 + Math.max(0, Math.sin(t * 5 - i) * 0) );
  }

  // ── 01 · avo ──
  const tDiz = wordAt('dizia', 0, 1, 0.7), tBor = wordAt('bordado', 0, 1, 1.7), tPro = wordAt('pronto', 0, 1, 2.9);
  cue(tDiz, 'pop', -6); cue(tBor, 'tick', -4); cue(tPro, 'click', -2);
  SC.avo = {
    noHeadline: () => true,
    back: (T, K, t) => BD.bg(K, t),
    draw(T, K, t) {
      BD.hoop(K, t);
      BD.flower(K, 180, 1390, 0.55, P.pink, BD.sew(t, 0.1, 0.9), { key: 'af1' });
      BD.flower(K, 880, 1400, 0.5, P.sky, BD.sew(t, 0.4, 0.9), { key: 'af2' });
      BD.run(K, [[110, 1400], [970, 1400]], P.sage, BD.sew(t, 0, 1.2), { style: 'stem', lw: 6, needle: false });
      BD.person(K, 390, 1380, 1.12, { t, p: BD.sew(t, -0.55, 1.5), arms: t > tBor ? 'hold' : 'down', armR: t > tBor ? -18 + Math.sin(t * 6) * 6 : undefined, shirt: P.plum, trousers: '#5b6b8a', hair: '#c9c2b8', hairStyle: 'bun', key: 'gma', needle: false });
      bubble(K, 720, 640, 300, 190, (t - tDiz) / 0.9, t);
      // the heart sews, then stops half done with the needle hanging
      const hp = Math.min(0.56, BD.sew(t, tBor, 1.4));
      BD.heart(K, 760, 1050, 1.15, P.red, hp, { key: 'h1', t, needle: false });
      if (t > tBor) { const hang = t > tPro ? Math.sin((t - tPro) * 4) * Math.exp(-(t - tPro) * 1.2) * 0.4 : 0; BD.needle(K, 800, 920, -1.2 + hang + (t > tPro ? 0.9 : 0), t, { col: P.red }); }
      BD.rim(K, t);
    },
    top: (T, K, t) => { BD.captions(K, t); BD.swap(K, t, C1, { col: P.sage }); },
  };

  // ── 02 · ponto ──
  const tPon = wordAt('ponto', C1, 1, C1 + 0.6), tDia = wordAt('dia', C1, 1, C1 + 1.3);
  const NC = 28, CELL = 88, GX = 540 - 3.5 * CELL, GY = 790;
  const dayT = i => { const u = i / (NC - 1); return tPon - 0.15 + (C2 - 0.2 - (tPon - 0.15)) * Math.pow(u, 0.62); };
  for (let i = 0; i < NC; i += 4) cue(dayT(i), 'tick', -8);
  SC.ponto = {
    noHeadline: () => true,
    back: (T, K, t) => BD.bg(K, t),
    draw(T, K, t) {
      BD.hoop(K, t, { fabric: '#f1ead9' });
      const gp = BD.sew(t, C1 - 0.05, 0.5);
      for (let r = 0; r <= 4; r++) BD.run(K, [[GX, GY + r * CELL], [GX + 7 * CELL, GY + r * CELL]], '#b9ab98', gp, { style: 'back', lw: 3, len: 12, needle: false, shadow: false });
      for (let c = 0; c <= 7; c++) BD.run(K, [[GX + c * CELL, GY], [GX + c * CELL, GY + 4 * CELL]], '#b9ab98', gp, { style: 'back', lw: 3, len: 12, needle: false, shadow: false });
      let n = 0;
      for (let i = 0; i < NC; i++) { const a = t - dayT(i); if (a < 0) continue; n++; const cx = GX + (i % 7 + 0.5) * CELL, cy = GY + (Math.floor(i / 7) + 0.5) * CELL; BD.cross(K, cx, cy, CELL * 0.62, i === NC - 1 || a < 0.25 ? P.red : BD.shade(P.red, 0.85), a * 1.4); }
      const lastI = Math.max(0, n - 1), lx = GX + (lastI % 7 + 0.5) * CELL + 40, ly = GY + (Math.floor(lastI / 7) + 0.5) * CELL - 20;
      if (n > 0 && n < NC) BD.needle(K, lx, ly, -0.6, t, { col: P.red });
      BD.text(K, String(Math.max(1, n)), 540, 1330, 150, P.navy, BD.sew(t, tPon, 0.3));
      BD.sun(K, 260, 640, 46, P.mustard, BD.sew(t, C1, 0.8), t);
      BD.cloud(K, 800, 650, 0.6, BD.sew(t, C1 + 0.2, 0.8), { t });
      BD.rim(K, t);
    },
    top: (T, K, t) => { BD.captions(K, t); },
  };

  // ── 03 · jardim ──
  const tLin = wordAt('linha', C2, 1, C2 + 1.2), tFol = wordAt('folha', C2, 1, C2 + 2.9), tFlo = wordAt('flor', C2, 1, C2 + 3.7), tCas = wordAt('casinha', C2, 1, C2 + 4.5);
  cue(tLin, 'swoosh', -6); cue(tFol, 'pop', -4); cue(tFlo, 'pop', -4); cue(tCas, 'ding', -4);
  const GROUND = []; for (let x = 110; x <= 970; x += 20) GROUND.push([x, 1310 + Math.sin(x * 0.012) * 14]);
  SC.jardim = {
    noHeadline: () => true,
    back: (T, K, t) => BD.bg(K, t, { spool: P.green, spool2: P.mustard }),
    cam: t => ({ z: 1 + 0.04 * BD.sew(t, C2, C3 - C2), x: 0, y: 0 }),
    draw(T, K, t) {
      BD.hoop(K, t);
      // a faint drawn guide line before the thread arrives
      if (t < tLin + 0.8) { K.save(); K.globalAlpha = 0.35 * (1 - BD.sew(t, tLin, 0.8)); K.setLineDash([3, 9]); K.strokeStyle = '#6b6050'; K.lineWidth = 2.5; K.beginPath(); GROUND.forEach((q, i) => i ? K.lineTo(q[0], q[1]) : K.moveTo(q[0], q[1])); K.stroke(); K.restore(); }
      BD.run(K, GROUND, P.green, BD.sew(t, tLin - 0.1, 0.9), { style: 'stem', lw: 8, t });
      BD.sun(K, 800, 660, 62, P.mustard, BD.sew(t, C2 + 0.1, 1.2), t);
      BD.leaf(K, 290, 1300, 1.5, -24, P.sage, BD.sew(t, tFol - 0.1, 0.8), { key: 'jl', t });
      BD.leaf(K, 330, 1300, 1.1, 30, P.green, BD.sew(t, tFol + 0.2, 0.7), { key: 'jl2', needle: false });
      BD.flower(K, 540, 1305, 1.45, P.coral, BD.sew(t, tFlo - 0.15, 0.9), { key: 'jf', center: P.yellow });
      BD.house(K, 800, 1300, 0.78, BD.sew(t, tCas - 0.2, 0.5), { key: 'jh' });
      BD.bird(K, 260 + ((t - C2) * 60) % 300, 720, 0.9, BD.sew(t, C2 + 0.6, 0.6), t);
      BD.rim(K, t);
    },
    top: (T, K, t) => { BD.captions(K, t); BD.swap(K, t, C3, { col: P.coral }); },
  };

  // ── 04 · olhar ──
  const tOlh = wordAt('olha', C3, 1, C3 + 3.6), tPeq = wordAt('pequenos', C3, 1, C3 + 5.3), tJar = wordAt('jardim', C3, 1, C3 + 7.1);
  cue(tOlh, 'whoosh', -4); cue(tPeq, 'shimmer', -4); cue(tJar, 'ding', -2);
  const FX = 520, FY = 1000, R0 = prng(41);
  const KNOTS = []; for (let i = 0; i < 46; i++) { const a = R0() * Math.PI * 2, r = Math.sqrt(R0()) * 470; KNOTS.push([540 + Math.cos(a) * r, 960 + Math.sin(a) * r * 0.95, [P.pink, P.yellow, P.white, P.coral, P.sky][i % 5], R0() * 0.8]); }
  const FLOWERS = [[200, 1330, 0.7, P.pink], [330, 1370, 0.55, P.yellow], [700, 1360, 0.6, P.plum], [850, 1330, 0.7, P.red], [430, 1420, 0.45, P.sky], [620, 1430, 0.45, P.coral], [760, 1440, 0.4, P.pink]];
  function prng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  SC.olhar = {
    noHeadline: () => true,
    back: (T, K, t) => BD.bg(K, t, { spool: P.plum, spool2: P.pink }),
    cam: t => { const u = BD.sew(t, tOlh - 0.05, 1.3), z = 2.2 - 1.2 * u, py = 960; return { z, x: -(FX - 540) * z * (1 - u), y: (-131 - (py - 960) * z) * (1 - u) }; },
    draw(T, K, t) {
      BD.hoop(K, t, { fabric: '#efe6d1' });
      BD.sun(K, 810, 620, 58, P.mustard, 1, t);
      BD.cloud(K, 300, 640, 0.7, 1, { t, key: 'oc1' }); BD.cloud(K, 600, 560, 0.5, 1, { t, key: 'oc2' });
      BD.mountain(K, 700, 1180, 0.75, 1, { t });
      BD.tree(K, 200, 1290, 0.9, 1, { key: 'ot' });
      BD.house(K, 820, 1270, 0.62, 1, { key: 'oh' });
      BD.run(K, [[100, 1300], [980, 1300]], P.green, 1, { style: 'stem', lw: 7, needle: false });
      FLOWERS.forEach((f, i) => BD.flower(K, f[0], f[1], f[2], f[3], 1, { key: 'of' + i }));
      // the flower being sewn in the close-up
      BD.flower(K, FX, 1300, 1.25, P.red, BD.sew(t, C3 - 0.3, tOlh - C3 + 0.3), { key: 'ofz', h: 270 });
      BD.person(K, 330, 1290, 0.42, { t, p: 1, arms: t > tJar ? 'up' : 'down', shirt: P.plum, trousers: '#5b6b8a', hair: '#c9c2b8', hairStyle: 'bun', key: 'og' });
      KNOTS.forEach(k => BD.knot(K, k[0], k[1], 7, k[2], (t - tPeq - k[3]) * 3));
      for (let i = 0; i < 3; i++) BD.bird(K, 120 + ((t - tOlh) * 90 + i * 160) % 800, 760 + i * 40 + Math.sin(t * 2 + i) * 14, 0.6, BD.sew(t, tOlh + 0.3 + i * 0.2, 0.4), t, { ph: i });
      BD.rim(K, t);
    },
    top: (T, K, t) => { BD.captions(K, t); BD.swap(K, t, C3, { col: P.coral }); },
  };
})();
