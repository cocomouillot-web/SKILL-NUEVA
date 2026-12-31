/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Como o seu pacote chega em um dia?" A parcel's day in five little dioramas. Pieces drop, grow and pop on their words.
(() => {
  const pal = IS.pal, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lp = (a, b, u) => a + (b - a) * u;
  const CARD = '#e8b884', TAPE = '#c9925e';
  const hsh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // a cardboard parcel with a tape cross on top and an optional white label on the front
  const parcel = (x, y, z, s, o = {}) => IS.box(x - s / 2, y - s / 2, z, s, s, s * 0.78, o.col || CARD, { in: o.in, how: o.how || 'drop', shadow: o.shadow, dd: o.dd,
    face: (nm, q, c) => {
      if (nm === 'top') { c.strokeStyle = IS.shade(TAPE, 0.95); c.lineWidth = Math.max(2, 0.07 * s * IS.V.s); const a = IS.QP(q, 0.5, 0), b = IS.QP(q, 0.5, 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      if (o.tag && nm === '+y') IS.fillPoly(c, IS.subQuad(q, 0.2, 0.35, 0.8, 0.75), '#ffffff');
      if (o.tag && nm === '+y') IS.fillPoly(c, IS.subQuad(q, 0.28, 0.45, 0.5, 0.65), pal.coral);
    } });
  const yawOf = t => 45 + Math.sin(t * 0.45) * 2.5;
  const CUTS = { casa: [0, C2], galpao: [C2, C3], esteira: [C3, C4], cidade: [C4, C5], manha: [C5, 999] };
  const S = key => CUTS[key];   // scene bounds from timeline.js (sceneStart/sceneEnd are not ready at load time)

  // ── the street (scene 1 and 5) ──
  const street = (t, o) => {
    IS.slab(-3.5, -3, 7, 6, { in: o.slabIn });
    IS.floor(-3.5, 0.5, 7, 1.4, pal.road, { in: o.roadIn, from: 'x' });
    IS.path([[-3.5, 1.2], [3.5, 1.2]], '#ffffff', { w: 0.07, dash: [0.35, 0.3], p: o.roadIn });
    IS.floor(-3.5, 0.05, 7, 0.45, '#ece5f2', { in: o.roadIn, from: 'x' });
    IS.house(-3.35, -2.5, { w: 1.4, d: 1.4, h: 0.9, col: pal.mint, roof: pal.lilac, in: o.hIn(0), doorFace: '+y', doorFace2: 'none', winFace: '+x', lit: o.lit });
    IS.house(-1.0, -2.85, { w: 2.0, d: 1.85, h: 1.35, col: pal.peach, roof: pal.coral, in: o.hIn(1), doorFace: '+y', doorFace2: 'none', winFace: '+x', lit: o.lit, roofH: 0.8 });
    IS.house(1.85, -2.5, { w: 1.5, d: 1.5, h: 1.0, col: pal.butter, roof: '#8f84d6', in: o.hIn(2), doorFace: '+y', doorFace2: 'none', winFace: '+x', lit: o.lit });
    IS.box(-1.15, -0.95, 0, 0.18, 0.9, 0.35, '#ffffff', { in: o.hIn(1) }); IS.box(1.2, -0.95, 0, 0.18, 0.9, 0.35, '#ffffff', { in: o.hIn(1) });
    [[-3.1, 2.5], [-1.2, 2.6], [0.9, 2.5], [3.0, 2.55], [3.2, -2.7], [-1.6, -2.75]].forEach((p, i) => IS.tree(p[0], p[1], { in: o.tIn(i), s: i > 3 ? 0.8 : 1, col: i % 2 ? pal.leaf : '#7fd3a0' }));
  };

  // ═══ 1 · casa ═══
  {
    const tPac = wi(3), tDia = wi(7), tVoce = wi(8), tClica = wi(9), tComp = wi(11), [s0, s1] = S('casa');
    kick(tPac + 0.05, 0.6, 0.4); cue(tPac, 'thud', -2); cue(tDia, 'pop', -3); cue(tVoce, 'pop', -5); cue(tClica, 'click', -2); cue(tComp, 'ding', -4); kick(tComp + 0.05, 0.5, 0.3);
    SC.casa = {
      noHeadline: () => true,
      back: (T, K, t) => IS.bg(K, t),
      draw(T, K, t) {
        const tr = IS.turn(t, s0, s1, { first: true });
        IS.view({ yaw: yawOf(t) + tr.yaw, s: 128 * tr.k * lp(1.08, 1, IS.prog(t, 0, 1.2)), cy: 920 }); K.save(); K.globalAlpha *= tr.a; IS.begin(K);
        street(t, { slabIn: IS.inP(t, 0.0, 0.45), roadIn: IS.prog(t, 0.15, 0.5), hIn: i => IS.inP(t, 0.25 + i * 0.12, 0.6), tIn: i => IS.inP(t, 0.5 + i * 0.06, 0.4) });
        // traffic and walkers
        const edge = x => cl((3.5 - Math.abs(x)) / 0.5);
        const c1 = IS.walk([[-3.6, 0.85], [3.6, 0.85]], t, 2.2, { t0: 0.4 }); IS.vehicle(c1.x, c1.y, { kind: 'car', dir: 0, col: pal.sky, how: 'pop', in: Math.min(IS.inP(t, 0.5, 0.3), edge(c1.x)) });
        const c2 = IS.walk([[3.6, 1.55], [-3.6, 1.55]], t, 1.7, { t0: 1.6 }); IS.vehicle(c2.x, c2.y, { kind: 'car', dir: 180, col: pal.lilac, how: 'pop', in: Math.min(IS.inP(t, 0.7, 0.3), edge(c2.x)) });
        const w1 = IS.walk([[-3.2, 0.28], [3.2, 0.28]], t, 0.55, { t0: 0.6 }); IS.person(w1.x, w1.y, { t, walk: 1, col: pal.leaf, id: 2, in: IS.inP(t, 0.7, 0.3) });
        // the parcel: lands in front of the house on "pacote", flies off on "comprar"
        const fly = IS.prog(t, tComp + 0.1, 0.9, IS.ease.io);
        if (fly < 1) {
          const pz = fly * 6, px = 0.1 + fly * 4;
          parcel(px, 2.2 - fly * 1.5, pz, 1.1, { in: IS.inP(t, tPac, 0.7), tag: true, dd: 2 });
          IS.label(px, 2.2 - fly * 1.5, pz + 0.95, 'SEU PACOTE', IS.prog(t, tPac + 0.2, 0.5) * (1 - cl(fly * 3)), { col: pal.coral, h: 90 });
        }
        IS.bubble(-2.7, -0.1, 1.5, '1 DIA?', IS.prog(t, tDia, 0.5), { size: 70 });
        // the buyer at the door, phone in hand, taps "comprar"
        IS.person(0.05, -0.7, { t, col: pal.lilac, id: 0, in: IS.inP(t, tVoce, 0.4), s: 1.25 });
        IS.label(0.05, -0.7, 1.55, 'COMPRAR', IS.prog(t, tClica, 0.45), { col: pal.leaf, h: 150, bg: t > tComp ? pal.coral : '#ffffff', ink: t > tComp ? '#ffffff' : pal.ink });
        IS.ring(0.05, -0.7, 0, IS.inP(t, tComp, 0.8), { r: 1.6 }); IS.ring(0.05, -0.7, 0, IS.inP(t, tComp + 0.25, 0.8), { r: 2.4 });
        if (t > tComp) IS.flow([[0.05, -0.5], [0.05, 0.3], [4.2, 0.3]], t, { n: 7, speed: 2.5, col: pal.coral, r: 0.1, a: IS.prog(t, tComp, 0.3) });
        IS.end(K); K.restore();
      },
      top: (T, K, t) => IS.captions(K, t),
    };
  }

  // ═══ 2 · galpão ═══
  {
    const tGal = wi(13), tGig = wi(14), tRob = wi(16), tPega = wi(18), tCx = wi(21), [s0, s1] = S('galpao');
    cue(tGal, 'thud', -3); cue(tGig, 'impact', -4); kick(tGig + 0.1, 0.8, 0.5); cue(tRob, 'pop', -3); cue(tPega, 'click', -3); cue(tCx, 'ding', -5);
    const RACKS = [0, 1, 2, 3];
    const ROBO = [[-3.5, 3.0], [-3.5, 1.05], [0.6, 1.05]];
    SC.galpao = {
      noHeadline: () => true,
      back: (T, K, t) => IS.bg(K, t, { top: '#dfe9ff', mid: '#eef0fb', bot: '#ffe8dc' }),
      draw(T, K, t) {
        const tr = IS.turn(t, s0, s1);
        IS.view({ yaw: yawOf(t) + tr.yaw, s: 112 * tr.k, cy: 920 }); K.save(); K.globalAlpha *= tr.a; IS.begin(K);
        IS.slab(-4, -3.5, 8, 7, { col: '#eef0f7', side: '#c9cde6', grid: true });
        IS.floor(-4, 1.75, 8, 0.5, pal.butter, { in: IS.prog(t, s0 + 0.2, 0.5), from: 'x', z: 0.004 }); IS.floor(-4, 0.62, 8, 0.06, '#ffffff', { in: IS.prog(t, s0 + 0.3, 0.5), from: 'x', z: 0.004 });
        // back walls (cut-away)
        IS.box(-4, -3.5, 0, 8, 0.25, 2.3, '#cfd3f2', { in: IS.inP(t, s0 + 0.05, 0.5), how: 'grow', grid: { rows: 1, cols: 5, faces: ['+y'], col: '#a9c8ff', inset: 0.2, v1: 0.55 } });
        IS.box(-4, -3.25, 0, 0.25, 6.75, 2.3, '#c3c8ee', { in: IS.inP(t, s0 + 0.1, 0.5), how: 'grow' });
        // racks: the "gigante" wave drops them row by row
        RACKS.forEach(r => {
          const y0 = -3.0 + r * 1.0, tIn = r < 2 ? tGal + r * 0.12 : tGig + (r - 2) * 0.12;
          IS.box(-2.4, y0, 0, 5.6, 0.6, 1.5, '#5d6fb3', { in: IS.inP(t, tIn, 0.7), grid: { rows: 3, cols: 7, faces: ['+y', '+x'], inset: 0.1, col: (rr, cc) => [CARD, pal.peach, '#d9a676', pal.butter][(rr * 7 + cc + r) % 4], lit: (rr, cc) => (r === 1 && rr === 0 && cc === 1 && t > tPega - 0.1) ? 0 : 0 } });
        });
        // background robots on their loops
        for (let i = 0; i < 3; i++) { const w = IS.walk([[3.6, -2.4 + i * 1.0], [3.6, 2.0], [-3.2, 2.0], [-3.2, 2.9], [3.6, 2.9]], t, 1.3, { t0: i * 2.4 }); const d = Math.round(w.dir / 90) * 90; IS.vehicle(w.x, w.y, { kind: 'robot', dir: d, col: pal.sky, lights: pal.mint, in: IS.inP(t, s0 + 0.3 + i * 0.1, 0.4) }); }
        // the hero robot: arrives on "robô", picks the parcel on "pega"
        const rw = IS.walk(ROBO, t, 2.6, { loop: false, t0: tRob }); const rd = Math.round(rw.dir / 90) * 90;
        IS.vehicle(rw.x, rw.y, { kind: 'robot', dir: rd, col: pal.coral, lights: pal.butter, in: IS.inP(t, tRob - 0.05, 0.4), dd: 0.2 });
        const lift = IS.prog(t, tPega, 0.6, IS.ease.ob);
        const px = t < tPega ? 0.6 : rw.x, py = t < tPega ? 0.45 : rw.y, pz = t < tPega ? 0.55 : lp(0.55, 0.3, lift);
        parcel(px, t < tPega ? 0.45 : lp(0.45, py, cl(lift)), pz, 0.5, { in: 1, shadow: false, tag: t > tCx, dd: 0.4 });
        IS.label(rw.x, rw.y, 0.6, 'ROBÔ', IS.prog(t, tRob + 0.1, 0.5) * (1 - IS.prog(t, tCx - 0.1, 0.2)), { col: pal.coral, h: 110 });
        IS.label(px, py, 0.9, 'SUA CAIXA', IS.prog(t, tCx, 0.5), { col: pal.coral, h: 130 });
        IS.ring(px, py, 0, IS.inP(t, tCx, 0.8), { r: 1.2 });
        IS.bubble(1.2, -3.4, 2.5, '40.000 m²', IS.prog(t, tGig, 0.5), { size: 56, col: pal.ink });
        IS.end(K); K.restore();
      },
      top: (T, K, t) => IS.captions(K, t),
    };
  }

  // ═══ 3 · esteira ═══
  {
    const tCor = wi(23), tEst = wi(25), tEti = wi(28), tSobe = wi(30), tCam = wi(32), [s0, s1] = S('esteira');
    cue(tEst, 'swoosh', -4); cue(tEti, 'stamp', -3); kick(tEti + 0.05, 0.5, 0.3); cue(tCam, 'thud', -2); kick(tCam + 0.08, 0.8, 0.5);
    const GX = -1.0, BELT_Y = 0.0, X0 = -3.4, X1 = 1.0;
    SC.esteira = {
      noHeadline: () => true,
      back: (T, K, t) => IS.bg(K, t, { top: '#e3f6ee', mid: '#f1f2fb', bot: '#ffe6d6' }),
      draw(T, K, t) {
        const tr = IS.turn(t, s0, s1);
        IS.view({ yaw: yawOf(t) + tr.yaw, s: 124 * tr.k, cy: 920 }); K.save(); K.globalAlpha *= tr.a; IS.begin(K);
        IS.slab(-3.5, -3, 7, 6, { col: '#f1eff8' });
        IS.floor(1.1, -1.0, 2.4, 2.0, '#d7d3e6', { z: 0.004 });   // loading dock
        IS.floor(-3.5, 1.2, 7, 0.12, pal.butter, {}); IS.floor(-3.5, -1.1, 4.6, 0.12, pal.butter, {});
        // pallets waiting at the back
        [[-3.1, -2.6], [-1.7, -2.6], [-0.3, -2.6]].forEach(([x, y], i) => { IS.box(x, y, 0, 1.1, 1.1, 0.14, '#c99a6b', { in: IS.inP(t, s0 + 0.25 + i * 0.1, 0.5) }); IS.stack(x + 0.08, y + 0.08, [6, 9, 4][i], { in: k => IS.inP(t, s0 + 0.3 + i * 0.1 + k * 0.04, 0.5) }); });
        IS.box(1.4, -2.8, 0, 1.8, 1.2, 1.3, pal.lilac, { in: IS.inP(t, s0 + 0.2, 0.6), grid: { rows: 2, cols: 3, faces: ['+x', '+y'], col: pal.sky } });
        // the belt: grows on "esteira", rollers run
        const bp = IS.prog(t, s0 + 0.15, 0.6), bw = (X1 - X0) * bp;
        if (bp > 0) IS.box(X0, BELT_Y - 0.4, 0, bw, 0.8, 0.55, '#4a4f7a', { top: '#6b7099', face: (nm, q, c) => { if (nm !== 'top') return; c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; const n = Math.max(1, Math.floor(bw * 3)); for (let i = 0; i < n; i++) { const u = ((i + (t * 4) % 1) / n); const a = IS.QP(q, u, 0), b = IS.QP(q, u, 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } } });
        for (const lx of [-3.2, -1.8, 0.2]) if (bp > (lx - X0) / (X1 - X0)) IS.box(lx, BELT_Y + 0.42, 0, 0.12, 0.12, 0.42, '#3a3e66', { shadow: false });
        // the label gate: pops on "etiqueta"
        const gp = IS.inP(t, tEti - 0.05, 0.5);
        IS.box(GX - 0.1, BELT_Y - 0.65, 0, 0.2, 0.2, 1.5, pal.coral, { in: gp, how: 'grow' }); IS.box(GX - 0.1, BELT_Y + 0.45, 0, 0.2, 0.2, 1.5, pal.coral, { in: gp, how: 'grow' });
        IS.box(GX - 0.15, BELT_Y - 0.65, 1.5, 0.3, 1.3, 0.3, pal.coral, { in: gp, how: 'drop', shadow: false, face: (nm, q, c) => { if (nm === '+x') IS.fillPoly(c, IS.subQuad(q, 0.15, 0.25, 0.85, 0.75), t > tEti && Math.sin(t * 14) > 0 ? pal.butter : '#ffd3cc'); } });
        // parcels riding the belt (speed picks up on "corre")
        const sp = t < tCor ? 0.5 : lp(0.5, 1.6, IS.prog(t, tCor, 0.5)), off = 0.5 * (t - s0) + Math.max(0, t - tCor) * 1.0 * IS.prog(t, tCor, 0.5);
        const L = X1 - X0 + 0.4, n = 6;
        for (let k = 0; k < n; k++) {
          const s = ((off * 1.0 + k * L / n) % L + L) % L, x = X0 + s - 0.2; if (x > X0 + bw - 0.2) continue;
          const tagged = t > tEti && x > GX;
          parcel(x, BELT_Y, 0.55, 0.52, { in: 1, shadow: false, tag: tagged, col: [CARD, '#dcae7c', '#efc493'][k % 3], dd: 0.3 });
        }
        // the truck at the dock and the stack climbing into it
        IS.vehicle(2.55, 0.0, { kind: 'truck', dir: 0, col: pal.coral, cargo: '#ffffff', stripe: pal.coral, in: IS.inP(t, s0 + 0.35, 0.7), dd: -0.2 });
        const nStack = Math.floor(lp(0, 9, IS.prog(t, tSobe, 1.2)));
        IS.stack(1.2, 0.75, nStack, { in: i => IS.inP(t, tSobe + i * 0.12, 0.45) });
        const wk = IS.walk([[-2.8, 1.6], [2.8, 1.6], [2.8, 2.4], [-2.8, 2.4]], t, 0.9, { t0: s0 });
        IS.person(wk.x, wk.y, { t, walk: 1, col: pal.butter, cap: pal.coral, carry: CARD, id: 1 });
        IS.person(-2.6, 0.75, { t, col: pal.sky, cap: pal.coral, id: 3, in: IS.inP(t, s0 + 0.5, 0.4) });
        IS.label(GX, BELT_Y, 1.8, 'ETIQUETA', IS.prog(t, tEti, 0.5), { col: pal.coral, h: 90 });
        IS.label(2.6, 0.0, 1.2, 'CAMINHÃO', IS.prog(t, tCam, 0.5), { col: pal.coral, h: 140 });
        IS.bubble(-3.0, BELT_Y, 0.9, IS.num(Math.round(lp(1200, 1960, IS.prog(t, tCor, 3.5)))) + '/h', IS.prog(t, tCor + 0.1, 0.5), { size: 52, col: pal.ink });
        IS.end(K); K.restore();
      },
      top: (T, K, t) => IS.captions(K, t),
    };
  }

  // ═══ 4 · cidade de madrugada ═══
  {
    const tMad = wi(34), tCruza = wi(36), tCid = wi(38), tInt = wi(39), [s0, s1] = S('cidade');
    cue(tMad, 'shimmer', -6); cue(tCid, 'thud', -4); cue(tInt, 'impact', -5); kick(tInt + 0.05, 0.6, 0.3);
    const BLD = [];
    for (let qx = 0; qx < 2; qx++) for (let qy = 0; qy < 2; qy++) for (let k = 0; k < 3; k++) {
      const x = qx ? 1.0 + (k % 2) * 1.4 : -3.9 + (k % 2) * 1.5, y = qy ? 1.0 + Math.floor(k / 2) * 1.4 : -3.9 + Math.floor(k / 2) * 1.5, i = BLD.length;
      BLD.push({ x, y, w: 1.15, d: 1.1, h: 0.9 + hsh(i) * 2.6, col: [pal.lilac, '#8f9be6', '#b0a3f0', '#7c8ad6'][i % 4], early: i % 3 === 0 });
    }
    const ROUTE = [[-4.4, 0.25], [0.25, 0.25], [0.25, 4.4]];
    SC.cidade = {
      noHeadline: () => true,
      back: (T, K, t) => IS.bg(K, t, { night: IS.prog(t, s0, 0.6) }),
      top: (T, K, t) => IS.captions(K, t, { ink: IS.mix(pal.ink, '#ffffff', IS.prog(t, s0, 0.6)) }),
      draw(T, K, t) {
        const tr = IS.turn(t, s0, s1);
        IS.view({ yaw: yawOf(t) + tr.yaw, s: 106 * tr.k, cy: 940 }); K.save(); K.globalAlpha *= tr.a; IS.begin(K);
        IS.slab(-4, -4, 8, 8, { col: '#3d3672', side: '#2a2458', grid: false });
        IS.floor(-4, -0.45, 8, 1.4, '#5a5390', {}); IS.floor(-0.45, -4, 1.4, 8, '#5a5390', {});
        IS.path([[-4, 0.25], [4, 0.25]], '#ffe9a8', { w: 0.05, dash: [0.3, 0.3] }); IS.path([[0.25, -4], [0.25, 4]], '#ffe9a8', { w: 0.05, dash: [0.3, 0.3] });
        BLD.forEach((b, i) => {
          const tIn = b.early ? s0 + 0.2 + i * 0.03 : (i % 2 ? tCid : tInt) + hsh(i + 9) * 0.35;
          IS.box(b.x, b.y, 0, b.w, b.d, b.h, b.col, { in: IS.inP(t, tIn, 0.6), how: 'grow', grid: { rows: Math.max(2, Math.round(b.h * 2.2)), cols: 3, faces: ['+x', '+y'], col: '#4b4590', inset: 0.24, lit: (r, c, f) => hsh(i * 31 + r * 7 + c * 3 + (f === '+x' ? 1 : 0) + Math.floor(t * 0.7 + hsh(i) * 3)) > 0.45 ? 1 : 0 } });
        });
        for (const [lx, ly] of [[-2.2, -0.6], [1.1, -2.2], [1.1, 1.8], [-2.2, 1.1]]) { IS.cyl(lx, ly, 0, 0.05, 1.0, '#9b94c8', { n: 8 }); IS.ball(lx, ly, 1.05, 0.12, '#fff2b0'); }
        // the truck crosses town on "cruza", headlights on
        const tw = IS.walk(ROUTE, t, 2.0, { loop: false, t0: tCruza - 1.0 }); const td = Math.round(tw.dir / 90) * 90;
        IS.vehicle(tw.x, tw.y + (td === 0 ? 0.1 : 0), { kind: 'truck', dir: td, col: pal.coral, cargo: '#ffffff', stripe: pal.coral, lights: '#fff2a8', in: IS.inP(t, s0 + 0.3, 0.5), dd: 0.3 });
        IS.label(tw.x, tw.y, 1.4, 'SEU PACOTE', IS.prog(t, tCruza, 0.5), { col: pal.coral, h: 110 });
        IS.addUI(c => { const a = IS.prog(t, tMad, 0.5); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#ffffff'; IS.rr(c, 640, 560, 330, 120, 60); c.fill(); c.fillStyle = pal.ink; c.font = IS.fonts.SG(64); c.textAlign = 'center'; c.textBaseline = 'middle'; const m = Math.floor(lp(0, 47, IS.prog(t, tMad, 3.2, x => x))); c.fillText('03:' + String(m).padStart(2, '0'), 805, 623); c.restore(); });
        IS.end(K); K.restore();
      },
    };
  }

  // ═══ 5 · manhã: a campainha ═══
  {
    const tOito = wi(42), tMan = wi(44), tAlg = wi(45), tToca = wi(46), tCamp = wi(49), [s0, s1] = S('manha');
    const NIGHT5 = t => 0.85 * (1 - IS.prog(t, s0 + 0.2, Math.max(0.6, tMan - s0)));
    cue(tOito, 'pop', -3); cue(tMan, 'shimmer', -6); cue(tCamp, 'ding', -1); kick(tCamp + 0.05, 0.9, 0.5);
    SC.manha = {
      noHeadline: () => true,
      back: (T, K, t) => IS.bg(K, t, { night: NIGHT5(t) }),
      top: (T, K, t) => IS.captions(K, t, { ink: IS.mix(pal.ink, '#ffffff', NIGHT5(t)) }),
      draw(T, K, t) {
        const tr = IS.turn(t, s0, DUR_END() + 5, { last: true });
        const push = IS.prog(t, tToca, 1.2, IS.ease.io);
        IS.view({ yaw: yawOf(t) + tr.yaw, s: 128 * tr.k * lp(1, 1.3, push), cy: lp(920, 960, push), cx: lp(540, 450, push) }); K.save(); K.globalAlpha *= tr.a; IS.begin(K);
        street(t, { slabIn: 1, roadIn: 1, hIn: () => 1, tIn: () => 1, lit: t < tMan });
        // the van drives in and parks
        const vw = IS.walk([[-3.2, 0.85], [1.6, 0.85]], t, 3.0, { loop: false, t0: s0 + 0.1 });
        IS.vehicle(vw.x, vw.y, { kind: 'van', dir: 0, col: pal.coral, how: 'pop', in: IS.inP(t, s0 + 0.1, 0.3), lights: t < tMan ? '#fff2a8' : null });
        // the courier walks to the door with the parcel
        const cw = IS.walk([[1.3, 0.35], [0.4, 0.35], [0.4, -0.6]], t, 0.9, { loop: false, t0: tOito });
        if (t > tOito) IS.person(cw.x, cw.y, { t, walk: cw.moving ? 1 : 0, col: pal.coral, cap: pal.ink, carry: CARD, id: 1, s: 1.2 });
        IS.person(-0.3, -0.75, { t, col: pal.lilac, id: 0, in: IS.inP(t, tCamp + 0.2, 0.4), s: 1.2 });
        IS.addUI(c => { const a = IS.prog(t, tOito, 0.45, IS.ease.ob); if (a <= 0) return; c.save(); c.globalAlpha *= cl(a * 2); c.translate(800, 640); c.scale(a, a); c.fillStyle = '#ffffff'; IS.rr(c, -150, -62, 300, 124, 62); c.fill(); c.fillStyle = pal.coral; c.font = IS.fonts.SG(72); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('08:00', 0, 4); c.restore(); });
        IS.ring(0.05, -0.95, 0.9, IS.inP(t, tCamp, 0.8), { r: 1.2 }); IS.ring(0.05, -0.95, 0.9, IS.inP(t, tCamp + 0.22, 0.8), { r: 1.8 });
        IS.bubble(0.05, -0.95, 1.3, 'DING DONG!', IS.prog(t, tCamp, 0.45), { size: 58 });
        IS.label(1.6, 0.85, 0.9, 'ENTREGUE', IS.prog(t, tCamp + 0.35, 0.5), { col: pal.leaf, h: 90, side: 'right' });
        IS.end(K); K.restore();
      },
    };
  }
})();
