/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Scrapbook test reel · "a primeira viagem da vó" ═════════════
// 01 viagem  [0 → C1]   frame 0: the cut-out letters "2019" slap in one by one; "avó" her portrait polaroid lands and develops;
//                       "viagem" a torn map lands, the route draws itself and a plane sticker flies along it; "setenta" a 70
//                       postmark slams (kick) and the gel pen circles it.
// 02 guardou [C1 → C2]  "guardou" a manila tag; "bilhete" the train ticket lands and tape unrolls over it; "flor" a pressed flower;
//                       "mar" the sea polaroid lands and develops; gel-pen arrows link them.
// 03 album   [C2 → C3]  the album fills up: a polaroid slaps on almost every word, then "lugar" the big family photo lands on top
//                       (kick) with heart stickers.
// 04 tarde   [C3 → end] her portrait in a sun hat, "tarde" cut-out letters "70 ANOS", "começar" a check sticker and pen stars.
(() => {
  const P = SB.pal, END = DUR_END();
  const VO = { older: true, shirt: P.teal, bg: '#e9d6b4', bg2: '#d2b58a' };

  // ── 01 · viagem ──
  const tAvo = wordAt('avó', 0, 1, 1.0), tPri = wordAt('primeira', 0, 1, 2.0), tVia = wordAt('viagem', 0, 1, 2.6), tSet = wordAt('setenta', 0, 1, 4.2);
  cue(0.02, 'thud', -6); cue(tAvo, 'thud', -2); cue(tVia, 'swoosh', -4); cue(tSet, 'stamp', 0); kick(tSet + 0.03, 0.6, 0.45);
  SC.viagem = {
    noHeadline: () => true,
    back: (T, K, t) => SB.page(K, t, { mat: 'gingham', age: t + 0.3 }),
    draw(T, K, t) {
      const route = SB.map(K, 690, 1480, 640, 450, 7, { t, age: t - tVia + 0.1, p: SB.prog(t, tVia + 0.2, 1.3), route: [[0.1, 0.78], [0.3, 0.5], [0.52, 0.66], [0.7, 0.34], [0.88, 0.2]] });
      SB.polaroid(K, 380, 1020, 600, -5, { t, age: t - tAvo, photo: 'portrait', who: VO, label: 'vó', tapeCol: P.pink });
      SB.letters(K, '2019', 560, 560, { size: 200, age: t + 0.05, gap: 0.09, seed: 4 });
      const u = SB.prog(t, tVia + 0.2, 1.3);
      if (t > tVia + 0.2) { const a = route(u), b = route(Math.min(1, u + 0.02)); SB.sticker(K, 'plane', a[0], a[1] - 30, 0.75, Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI / 180) + 15, { t, age: t - tVia - 0.2 }); }
      SB.arrow(K, 610, 1180, 640, 1320, SB.prog(t, tPri, 0.45), { bend: -50 });
      SB.postmark(K, '70', 830, 900, 1.1, -14, { age: t - tSet, sub: 'anos', seed: 12 });
      SB.loop(K, 830, 900, 190, 170, SB.prog(t, tSet + 0.35, 0.5));
      SB.sticker(K, 'star', 210, 1520, 0.7, -12, { t, age: t - tSet - 0.25 });
    },
    top: (T, K, t) => { SB.captions(K, t); SB.turn(K, t, C1); },
  };

  // ── 02 · guardou ──
  const tGua = wordAt('guardou', C1, 1, C1 + 0.4), tTud = wordAt('tudo', C1, 1, C1 + 0.8), tBil = wordAt('bilhete', C1, 1, C1 + 1.3), tTre = wordAt('trem', C1, 1, C1 + 1.7),
    tFlo = wordAt('flor', C1, 1, C1 + 2.3), tFot = wordAt('foto', C1, 1, C1 + 3.2), tMar = wordAt('mar', C1, 1, C1 + 3.6);
  cue(tGua, 'thud', -4); cue(tBil, 'thud', -2); cue(tTre, 'swoosh', -6); cue(tFlo, 'thud', -4); cue(tFot, 'thud', -2); kick(tFot + 0.03, 0.4, 0.3);
  SC.guardou = {
    noHeadline: () => true,
    back: (T, K, t) => SB.page(K, t, { mat: 'floral', age: t - C1 + 0.05, matRot: 2 }),
    draw(T, K, t) {
      SB.tag(K, 870, 760, 1.0, 12, { t, age: t - tGua, text: '2019', sub: 'serra · mar' });
      SB.ticket(K, 430, 760, 700, -6, { t, age: t - tBil, title: 'trem', sub: 'ida · serra', num: 'Nº 0070', col: P.mustard });
      SB.tape(K, 170, 690, 170, -50, { age: t - tTre, col: P.mint, pattern: 'stripes' });
      SB.flower(K, 290, 1220, 1.35, -14, { t, age: t - tFlo, col: P.lilac });
      SB.tape(K, 290, 1400, 210, 72, { age: t - tFlo - 0.3, col: P.yellow, pattern: 'dots', h: 50 });
      SB.polaroid(K, 710, 1320, 580, 7, { t, age: t - tFot, photo: 'beach', label: 'o mar!', dev: 0.7, tapeCol: P.sky, tapePat: 'grid' });
      SB.stamp(K, 250, 1640, 0.75, -8, { t, age: t - tFot - 0.35, art: 'boat', col: P.coral, value: '70' });
      SB.arrow(K, 470, 960, 360, 1060, SB.prog(t, tFlo + 0.2, 0.4), { bend: 40 });
      SB.stars(K, 240, 480, 60, SB.prog(t, tMar, 0.5));
    },
    top: (T, K, t) => { SB.captions(K, t); SB.turn(K, t, C1); SB.turn(K, t, C2); },
  };

  // ── 03 · album ──
  const W3 = []; for (let i = wordIndex('Hoje', C2 - 0.2); i >= 0 && i < WORDS.length && wi(i) < C3 - 0.6; i++) W3.push(wi(i)); W3.splice(5);
  const tFam = wordAt('lugar', C2, 1, C2 + 2.0);
  const SPOTS = [[290, 760, 430, -8, 'mountain'], [790, 760, 410, 6, 'train'], [240, 1290, 410, 5, 'flowers'], [830, 1280, 430, -6, 'sunset'], [540, 1680, 400, 3, 'snow']];
  W3.slice(0, SPOTS.length).forEach((x, i) => cue(x, 'thud', -8));
  cue(tFam, 'thud', 0); kick(tFam + 0.03, 0.6, 0.45);
  SC.album = {
    noHeadline: () => true,
    back: (T, K, t) => SB.page(K, t, { mat: 'dots', age: t - C2 + 0.05, matRot: -1.5 }),
    draw(T, K, t) {
      SPOTS.forEach(([x, y, w, r, ph], i) => { const t0 = W3[i] ?? (C2 + 0.15 + i * 0.25); SB.polaroid(K, x, y, w, r, { t, age: t - t0, photo: ph, dev: 0.7, tape: i % 2 ? 'corners' : true, tapeCol: [P.mint, P.pink, P.yellow, P.sky][i % 4] }); });
      SB.polaroid(K, 540, 1150, 700, -2, { t, age: t - tFam, photo: 'family', label: 'família', dev: 0.9, tapeCol: P.coral, tapePat: 'hearts' });
      SB.sticker(K, 'heart', 250, 1560, 0.85, -14, { t, age: t - tFam - 0.35 });
      SB.sticker(K, 'heart', 860, 760, 0.6, 12, { t, age: t - tFam - 0.5 });
    },
    top: (T, K, t) => { SB.captions(K, t); SB.turn(K, t, C2); SB.turn(K, t, C3); },
  };

  // ── 04 · tarde ──
  const tNun = wordAt('Nunca', C3, 1, C3 + 0.2), tTar = wordAt('tarde', C3, 1, C3 + 0.8), tCom = wordAt('começar', C3, 1, C3 + 1.4);
  cue(tNun, 'thud', -2); cue(tTar, 'stamp', -2); cue(tCom, 'ding', -2); kick(tTar + 0.05, 0.5, 0.35);
  SC.tarde = {
    noHeadline: () => true,
    back: (T, K, t) => SB.page(K, t, { mat: 'stripes', age: t - C3 + 0.05, matRot: 2 }),
    draw(T, K, t) {
      SB.leaf(K, 860, 1520, 1.0, 30, { t, age: t - C3 - 0.3 });
      SB.polaroid(K, 520, 1100, 680, -4, { t, age: t - tNun + 0.1, photo: 'portrait', who: { ...VO, hat: true, bg: '#9fd0ea', bg2: '#f3e3b6', shirt: P.coral }, label: 'vó, 70', dev: 1.0, tape: 'corners', tapeCol: P.yellow });
      SB.letters(K, '70 ANOS', 540, 560, { size: 150, age: t - tTar, gap: 0.05, seed: 9 });
      SB.sticker(K, 'check', 860, 1520, 1.1, 10, { t, age: t - tCom });
      SB.stars(K, 220, 1560, 80, SB.prog(t, tCom + 0.1, 0.5));
      SB.heart(K, 860, 760, 1.4, SB.prog(t, tCom + 0.2, 0.5));
    },
    top: (T, K, t) => { SB.captions(K, t); SB.turn(K, t, C3); },
  };
})();
