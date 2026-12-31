/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Pop-up book test reel · "a menina e o escuro" ═════════════
// 01 quarto  [0 → C1]   the book opens at frame 0 on a bedroom spread: "Era" the bed stands up, "vez" the lamp and the window,
//                       "menina" the girl puppet springs up, "medo" she covers her face and shivers, "escuro" lights out (the spread
//                       goes dark) and two yellow eyes blink under the bed (kick).
// 02 livro   [C1 → C2]  the page turns; night room: "noite" moon in the window, "abria" a little book opens in her hands, "livro"
//                       the pull-tab slides out, "quarto" the room pieces wobble, "virava" they fold down and the forest springs up
//                       around her (the wall turns from wallpaper to woods), "floresta" a big tree and birds.
// 03 dragao  [C2 → C3]  night woods: "dragão" a dragon stands up (kick), "pequeno" it squashes small, "acendia" it breathes a
//                       little flame, "estrelas" / "uma" / "por" / "uma" stars pop out of the sky one per word and glow.
// 04 coragem [C3 → end] sunrise: the girl stands tall, "coragem" a big heart pops above her (kick), "cabe" the dragon hugs in,
//                       "página" a FIM sign and paper confetti.
(() => {
  const P = PB.pal, END = DUR_END();

  // a window on the wall (custom art): wooden frame, night or day outside, curtains
  const windowArt = night => ({ w: 300, h: 340, draw(c) {
    PB.ink.rr(c, -130, -320, 260, 300, 10, P.wood);
    c.save(); c.beginPath(); c.rect(-108, -298, 216, 256); c.clip();
    const g = c.createLinearGradient(0, -298, 0, -42); g.addColorStop(0, night ? '#1d2656' : '#7fb7d8'); g.addColorStop(1, night ? '#3a4a86' : '#d6eef2'); c.fillStyle = g; c.fillRect(-110, -300, 220, 260);
    if (night) { for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,240,190,0.9)'; c.beginPath(); c.arc(-90 + (i * 47) % 190, -280 + (i * 71) % 200, 2.5, 0, Math.PI * 2); c.fill(); } }
    c.restore();
    PB.ink.rr(c, -108, -298, 216, 256, 2, null, { lw: 4 }); PB.ink.line(c, [[0, -298], [0, -42]], { lw: 6, ink: P.wood }); PB.ink.line(c, [[-108, -170], [108, -170]], { lw: 6, ink: P.wood });
    PB.ink.curve(c, [['M', -130, -330], ['L', -60, -330], ['Q', -70, -180, -40, -30], ['L', -130, -30]], P.pink, { bb: [-130, -330, -60, -30], dots: true });
    PB.ink.curve(c, [['M', 130, -330], ['L', 60, -330], ['Q', 70, -180, 40, -30], ['L', 130, -30]], P.pink, { bb: [60, -330, 130, -30], dots: true });
    PB.ink.rr(c, -150, -346, 300, 22, 8, P.brown);
  } });
  const W_NIGHT = windowArt(true);
  const darkness = (K, a, col = '12,16,48') => { if (a <= 0) return; K.save(); K.globalCompositeOperation = 'multiply'; K.fillStyle = `rgba(${col},${a})`; K.fillRect(-600, -600, 2300, 3200); K.restore(); };
  const eyes = (K, x, y, t, a) => {
    if (a <= 0) return; const bl = Math.floor(t * 0.9) !== Math.floor(t * 0.9 + 0.07);
    [[-26, 0], [26, 0]].forEach(([dx]) => { PB.glow(K, x + dx, y, 46, a, '255,220,90'); K.save(); K.globalAlpha = a; K.fillStyle = '#ffe36b'; K.beginPath(); K.ellipse(x + dx, y, 15, bl ? 2 : 11, 0, 0, Math.PI * 2); K.fill(); K.fillStyle = '#2a1a10'; if (!bl) { K.beginPath(); K.ellipse(x + dx + 3, y, 5, 8, 0, 0, Math.PI * 2); K.fill(); } K.restore(); });
  };

  // ── 01 · quarto ──
  const tEra = 0.25, tVez = wordAt('vez', 0, 1, 0.8), tMen = wordAt('menina', 0, 1, 1.5), tMed = wordAt('medo', 0, 1, 2.4), tEsc = wordAt('escuro', 0, 1, 3.2);
  cue(0.05, 'swoosh', -4); cue(tVez, 'pop', -6); cue(tMen, 'pop', -2); cue(tMed, 'tick', -4); cue(tEsc, 'boom', -6); kick(tEsc + 0.03, 0.6, 0.4);
  SC.quarto = {
    noHeadline: () => true,
    cam: t => ({ x: 0, y: 0, z: 1 + 0.035 * PB.slide(t, tMen, 1.6) * (1 - PB.slide(t, C1 - 0.4, 0.35)), r: 0 }),
    back: (T, K, t) => PB.table(K, t, { wood: 'walnut' }),
    draw(T, K, t) {
      PB.book(K, t, { s0: 0, s1: C1, open: true, wall: PB.paint.room, floor: PB.floor.wood });
      PB.pop(K, W_NIGHT, { t, x: 540, y: 900, s: 0.95, age: t - tVez - 0.05, key: 'winN' });
      PB.pop(K, 'bed', { t, x: 250, d: 0.22, s: 1.05, age: t - tEra });
      PB.pop(K, 'lamp', { t, x: 880, d: 0.18, s: 1.0, age: t - tVez, sway: Math.sin(t * 2) * 1.5 });
      PB.pop(K, 'book', { t, x: 830, d: 0.62, s: 0.55, age: t - tVez - 0.2 });
      const sc = PB.prog(t, tMed, 0.25), shiver = t > tMed ? Math.sin(t * 46) * 4 * (1 - 0.5 * PB.prog(t, tEsc + 0.6, 0.5)) : 0;
      const cover = t > tMed ? 150 : 14;
      PB.person(K, { t, x: 560 + shiver, d: 0.55, s: 1.0, age: t - tMen + 0.12, hairStyle: 'bob', hairCol: 'auburn', dress: true, shirt: P.pink, armL: lerp(14, cover, sc), armR: lerp(14, cover, sc), mouth: t > tMed ? 'o' : 'smile', look: t > tEsc ? -0.8 : 0, id: 1 });
      const dk = PB.prog(t, tEsc, 0.18) * 0.62;
      darkness(K, dk);
      eyes(K, 230, 1240, t, PB.prog(t, tEsc + 0.25, 0.3));
    },
    top: (T, K, t) => PB.captions(K, t),
  };

  // ── 02 · livro ──
  const tNoi = wordAt('noite', C1, 1, C1 + 0.4), tAbr = wordAt('abria', C1, 1, C1 + 1.0), tLiv = wordAt('livro', C1, 1, C1 + 1.5), tQua = wordAt('quarto', C1, 1, C1 + 2.2),
    tVir = wordAt('virava', C1, 1, C1 + 2.6), tFlo = wordAt('floresta', C1, 1, C1 + 3.1);
  cue(tAbr, 'swoosh', -6); cue(tLiv, 'click', -2); cue(tVir, 'whoosh', -4); cue(tFlo, 'shimmer', -2); kick(tVir + 0.05, 0.55, 0.35);
  const TREES = [['pine', 140, 0.12, 0.95], ['tree', 330, 0.06, 0.95], ['pine', 760, 0.08, 1.05], ['tree', 930, 0.16, 0.9], ['bush', 230, 0.62, 0.7], ['bush', 880, 0.66, 0.75], ['flower', 380, 0.82, 0.7], ['flower', 700, 0.86, 0.65], ['flower', 150, 0.9, 0.6]];
  SC.livro = {
    noHeadline: () => true,
    back: (T, K, t) => PB.table(K, t, { wood: 'walnut' }),
    draw(T, K, t) {
      const f = PB.slide(t, tVir, 0.5);
      PB.book(K, t, { s0: C1, s1: C2, wall: (K, x, y, w, h, tt) => { PB.paint.room(K, x, y, w, h, tt); if (f > 0) { K.save(); K.globalAlpha = f; PB.paint.forest(K, x, y, w, h, tt); K.restore(); } },
        floor: (K, x, y, w, h, tt) => { PB.floor.wood(K, x, y, w, h, tt); if (f > 0) { K.save(); K.globalAlpha = f; PB.floor.grass(K, x, y, w, h, tt); K.restore(); } } });
      const outR = t - tVir, wq = t > tQua ? Math.sin((t - tQua) * 22) * 4 * Math.exp(-(t - tQua) * 3) : 0;
      PB.pop(K, W_NIGHT, { t, x: 540, y: 900, s: 0.95, age: t - C1 - 0.15, out: outR, key: 'winN', rot: wq });
      PB.pop(K, 'moon', { t, x: 760, y: 700, s: 0.55, age: t - tNoi, sway: Math.sin(t * 1.5) * 4 });
      PB.pop(K, 'bed', { t, x: 250, d: 0.22, s: 1.05, age: t - C1 - 0.2, out: outR + 0.05, rot: wq });
      PB.pop(K, 'lamp', { t, x: 880, d: 0.18, s: 1.0, age: t - C1 - 0.3, out: outR, rot: -wq });
      TREES.forEach(([n, x, d, s], i) => PB.pop(K, n, { t, x, d, s, age: t - tVir - 0.12 - i * 0.07, sway: Math.sin(t * 1.3 + i) * 1.5 }));
      PB.pop(K, 'tree', { t, x: 560, d: 0.03, s: 1.25, age: t - tFlo, cols: { fruit: P.yellow } });
      [[300, 640], [420, 590], [720, 620]].forEach(([x, y], i) => PB.pop(K, 'bird', { t, x: x + Math.sin(t * 2 + i) * 14, y: y + Math.cos(t * 3 + i) * 8, s: 0.6, age: t - tFlo - 0.15 - i * 0.1 }));
      const g = PB.person(K, { t, x: 540, d: 0.6, s: 1.0, age: t - C1 - 0.25, hairStyle: 'bob', hairCol: 'auburn', dress: true, shirt: P.pink, armL: 24, armR: lerp(14, 58, PB.prog(t, tAbr, 0.3)), mouth: t > tVir ? 'grin' : 'smile', look: t > tFlo ? 0.6 : 0.3, id: 1 });
      if (g) PB.pop(K, 'book', { t, x: g.handR.x + 28, y: g.handR.y + 26, s: 0.48 * (1 + 0.1 * Math.sin(t * 3)), age: t - tAbr, cols: { a: P.teal } });
      PB.tab(K, 940, PB.FRONT - 6, { t, p: PB.slide(t, tLiv, 0.35), col: P.teal });
      PB.confetti(K, 540, 900, t - tVir, { seed: 5, n: 22, cols: [P.green, P.lime, P.dkgreen, P.yellow] });
    },
    top: (T, K, t) => PB.captions(K, t),
  };

  // ── 03 · dragao ──
  const tDra = wordAt('dragão', C2, 1, C2 + 0.4), tPeq = wordAt('pequeno', C2, 1, C2 + 0.9), tAce = wordAt('acendia', C2, 1, C2 + 1.8), tEst = wordAt('estrelas', C2, 1, C2 + 2.4),
    tU1 = wordAt('uma', tEst, 1, tEst + 0.5), tPor = wordAt('por', tEst, 1, tEst + 0.8), tU2 = wordAt('uma', tPor, 1, tEst + 1.1);
  cue(tDra, 'impact', -4); cue(tPeq, 'pop', -4); cue(tAce, 'swoosh', -4); [tEst, tU1, tPor, tU2].forEach(x => cue(x, 'ding', -6)); kick(tDra + 0.04, 0.7, 0.5);
  const STARS = [[230, 640, tEst, 0.7], [420, 560, tEst + 0.1, 0.5], [640, 600, tU1, 0.75], [560, 800, tPor, 0.6], [340, 760, tU2, 0.55], [900, 560, tU2 + 0.08, 0.5]];
  const nightWoods = (K, x, y, w, h, tt) => { PB.paint.night(K, x, y, w, h, tt); K.fillStyle = 'rgba(28,48,60,0.9)'; for (let i = 0; i < 12; i++) { const px = x + (i * 97) % w, ph = h * (0.22 + (i * 37 % 20) / 60); K.beginPath(); K.moveTo(px - 46, y + h); K.lineTo(px, y + h - ph); K.lineTo(px + 46, y + h); K.fill(); } };
  SC.dragao = {
    noHeadline: () => true,
    cam: t => ({ x: 0, y: -20 * PB.slide(t, tEst, 0.8) * (1 - PB.slide(t, C3 - 0.4, 0.35)), z: 1 + 0.03 * PB.slide(t, tDra, 0.8) * (1 - PB.slide(t, C3 - 0.4, 0.35)), r: 0 }),
    back: (T, K, t) => PB.table(K, t, { wood: 'walnut' }),
    draw(T, K, t) {
      PB.book(K, t, { s0: C2, s1: C3, wall: nightWoods, floor: PB.floor.grass });
      PB.pop(K, 'moon', { t, x: 860, y: 640, s: 0.5, age: t - C2 - 0.2 });
      STARS.forEach(([x, y, t0, s], i) => { const a = PB.prog(t, t0, 0.3); PB.glow(K, x, y - 60 * s, 120 * s * a, a); PB.pop(K, 'star', { t, x, y, s, age: t - t0, sway: Math.sin(t * 2.4 + i) * 8 }); });
      PB.pop(K, 'pine', { t, x: 130, d: 0.1, s: 1.0, age: t - C2 - 0.15 });
      PB.pop(K, 'pine', { t, x: 950, d: 0.14, s: 1.1, age: t - C2 - 0.25 });
      PB.pop(K, 'fire', { t, x: 470, d: 0.82, s: 0.7, age: t - tAce - 0.3, sway: Math.sin(t * 11) * 3 });
      const sq = t > tPeq ? 0.78 + 0.22 * Math.exp(-(t - tPeq) * 5) * Math.cos((t - tPeq) * 18) : 1;
      const dr = PB.creature(K, { t, kind: 'dragon', x: 690, d: 0.48, s: 0.95 * sq, age: t - tDra + 0.1, flip: true, id: 'dr' });
      // the little flame it breathes on "acendia"
      const fa = PB.prog(t, tAce, 0.2) * (1 - PB.prog(t, tAce + 0.9, 0.4));
      if (dr && fa > 0) { const fx = dr.x + 150 * dr.k * sq, fy = dr.y - 200 * dr.k * sq; PB.glow(K, fx + 40, fy - 30, 160 * fa, fa, '255,170,60'); K.save(); K.globalAlpha = fa; for (let i = 0; i < 5; i++) { const ph = (t * 2.2 + i * 0.2) % 1; PB.ink.circ(K, fx + 20 + ph * 140, fy - 10 - ph * 120 + Math.sin(t * 12 + i) * 8, (1 - ph) * 30 + 6, i % 2 ? P.yellow : P.orange, { lw: 3 }); } K.restore(); }
      PB.person(K, { t, x: 300, d: 0.62, s: 0.95, age: t - C2 - 0.3, hairStyle: 'bob', hairCol: 'auburn', dress: true, shirt: P.pink, armL: t > tEst ? 120 : 20, armR: t > tAce ? 40 : 16, mouth: t > tEst ? 'grin' : 'o', look: t > tEst ? 0.2 : 1, id: 1 });
    },
    top: (T, K, t) => PB.captions(K, t),
  };

  // ── 04 · coragem ──
  const tCor = wordAt('coragem', C3, 1, C3 + 1.2), tCab = wordAt('cabe', C3, 1, C3 + 1.7), tPag = wordAt('página', C3, 1, C3 + 2.4);
  cue(tCor, 'shimmer', -2); cue(tCab, 'pop', -4); cue(tPag, 'ding', -2); kick(tCor + 0.04, 0.6, 0.35);
  const FIM = { pt: 'Fim', es: 'Fin', en: 'The End' }[typeof reelLang === 'function' ? reelLang() : 'pt'] || 'Fim';
  SC.coragem = {
    noHeadline: () => true,
    back: (T, K, t) => PB.table(K, t, { wood: 'walnut' }),
    draw(T, K, t) {
      PB.book(K, t, { s0: C3, s1: null, wall: PB.paint.dusk, floor: PB.floor.grass });
      PB.pop(K, 'sun', { t, x: 820, y: 860, s: 0.9, age: t - C3 - 0.2, sway: Math.sin(t) * 3 });
      PB.pop(K, 'hills', { t, x: 540, d: 0.01, s: 1.0, age: t - C3 - 0.15 });
      PB.pop(K, 'cloud', { t, x: 250 + t * 6, y: 700, s: 0.7, age: t - C3 - 0.3 });
      PB.pop(K, 'cloud', { t, x: 860 - t * 5, y: 620, s: 0.55, age: t - C3 - 0.4 });
      PB.pop(K, 'pine', { t, x: 150, d: 0.2, s: 0.9, age: t - C3 - 0.3 });
      PB.pop(K, 'tree', { t, x: 930, d: 0.25, s: 0.85, age: t - C3 - 0.35 });
      const hp = PB.prog(t, tCor, 0.3); PB.glow(K, 520, 720, 260 * hp, hp, '255,150,140');
      PB.pop(K, 'heart', { t, x: 520, y: 840 + Math.sin(t * 3) * 8, s: 1.25 * (1 + 0.06 * Math.sin(t * 6) * hp), age: t - tCor });
      const hug = PB.slide(t, tCab, 0.4);
      PB.creature(K, { t, kind: 'dragon', x: lerp(830, 720, hug), d: 0.62, s: 0.6, age: t - C3 - 0.45, flip: true, id: 'dr' });
      PB.person(K, { t, x: 470, d: 0.58, s: 1.05, age: t - C3 - 0.25, hairStyle: 'bob', hairCol: 'auburn', dress: true, shirt: P.pink, armL: t > tCor ? 150 : 30, armR: t > tCor ? 150 : 30, mouth: 'grin', hop: Math.max(0, Math.sin((t - tCor) * 7)) * (t > tCor && t < tCor + 0.9 ? 0.5 : 0), id: 1 });
      PB.sign(K, FIM, { t, x: 250, d: 0.86, s: 0.9, age: t - tPag, size: 70, col: '#f6e3b8' });
      PB.confetti(K, 540, 760, t - tPag, { seed: 9, n: 32 });
    },
    top: (T, K, t) => PB.captions(K, t),
  };
})();
