/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ board-game reel: your money is a board game ═════════════
// abre   [0 → C2]   the whole board on the table · a die tumbles in · the red pawn drops on the start · "tabuleiro": every square
//                   lights up in a wave along the path · the camera leans in towards the start
// avanca [C2 → C3]  camera follows the pawn · "salário": the die rolls a 5, coins drop by the start · "avançar": the pawn hops
//                   5 squares, each landing lights its square · "casas": +5 pops on SALÁRIO
// volta  [C3 → C4]  "cartão": a card slides off the deck and flips: CARTÃO, juros, volte 3 · "juros": the JUROS square flashes ·
//                   "volta": the card flies off, a red arrow paints backwards, the pawn hops back 3, sad face, −3
// pausa  [C4 → C5]  "parcelar": the hourglass slams down and flips beside the pawn · "rodada": PERDE A VEZ stamp ·
//                   "sem jogar": the blue and yellow pawns hop past it
// vence  [C5 → end] "regra": the golden-rule card flips (a jar with 10%) · "guarde": the card flies off, the camera pulls back to the
//                   whole board and the pawn races to the trophy, lighting the path · coins stack, a 10% chip pops · confetti
(() => {
  const P = JM.pal, B = jmxB, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_JOG = W_('jogo', 0, 1.0), T_TAB = W_('tabuleiro', 0, 1.4);
  const T_SAL = W_('salário', C2, C2 + 0.4), T_AVA = W_('avançar', C2, C2 + 1.0), T_CAS = W_('casas', C2, C2 + 2.2);
  const T_CAR = W_('cartão', C3, C3 + 0.5), T_JUR = W_('juros', C3, C3 + 1.4), T_VOL = W_('volta', C3, C3 + 2.0);
  const T_PAR = W_('parcelar', C4, C4 + 0.1), T_ROD = W_('rodada', C4, C4 + 1.0), T_SEM = W_('sem', C4, C4 + 1.4);
  const T_REG = W_('regra', C5, C5 + 0.2), T_GUA = W_('guarde', C5, C5 + 1.6), T_DEZ = W_('dez', C5, C5 + 1.9), T_CEN = W_('cento', C5, C5 + 2.2), T_ANT = W_('antes', C5, C5 + 2.5);
  const ZIP = 0.085, T_LAND = T_GUA + 21 * ZIP;
  // moves of the three pawns
  const RED = [[0.5, 0, 0], [T_AVA, 0, 5], [T_VOL + 0.1, 5, 2], [T_GUA, 2, 23]];
  const BLUE = [[0, 0, 0], [T_SEM - 0.1, 0, 6]], YEL = [[0, 0, 0], [T_SEM + 0.45, 0, 4]];
  const red = t => JM.walk(t, B, RED.slice(0, 3), { hop: 0.3 }), redZ = t => t >= T_GUA ? JM.walk(t, B, RED.slice(3), { hop: ZIP, height: 55 }) : red(t);
  // squares that light up
  const lit = {};
  B.tiles.forEach((T, i) => { lit[i] = [T_TAB + i * 0.035, T_TAB + i * 0.035 + 0.5]; });
  for (let i = 1; i <= 5; i++) lit[i] = [T_AVA + i * 0.3, T_AVA + i * 0.3 + (i === 5 ? 1.8 : 0.45)];
  lit[7] = [T_JUR, T_VOL]; lit[2] = [T_VOL + 1.0, C5];
  for (let i = 3; i <= 23; i++) lit[i] = [T_GUA + (i - 2) * ZIP, i === 23 ? 99 : T_GUA + (i - 2) * ZIP + 0.35];
  // sounds + punches
  cue(0.04, 'swoosh', -4); cue(0.5, 'thud', -2); cue(T_JOG, 'pop', -2); cue(T_TAB, 'shimmer', -4);
  cue(C2, 'whoosh', -4); cue(T_SAL, 'click'); cue(T_SAL + 0.55, 'thud', -4); for (let i = 1; i <= 5; i++) cue(T_AVA + i * 0.3, 'tick', -6); cue(T_CAS, 'ding', -2);
  cue(C3, 'whoosh', -4); cue(T_CAR - 0.4, 'swoosh', -4); cue(T_CAR, 'click'); cue(T_JUR, 'stamp', -4); cue(T_VOL, 'swoosh', -2); cue(T_VOL + 1.0, 'thud', -4);
  cue(C4, 'whoosh', -4); cue(T_PAR, 'thud'); cue(T_ROD, 'stamp'); cue(T_SEM, 'tick', -6);
  cue(C5, 'whoosh', -4); cue(T_REG, 'click'); cue(T_GUA, 'riser', -4); cue(T_DEZ, 'cash', -4); cue(T_LAND, 'impact', -2); cue(T_LAND + 0.1, 'shimmer', -2);
  JM.kick(T_JOG + 0.03, 0.6); JM.kick(T_CAS + 0.03, 0.5); JM.kick(T_VOL + 0.05, 0.6); JM.kick(T_ROD + 0.03, 0.8); JM.kick(T_LAND + 0.03, 0.9);
  const top = (T, K, t) => { JM.captions(K, t); JM.sweeps(K, t, [C3, C5]); };
  const ST = JM.tile(B, 0);

  // ── the shared table: board + pawns + whatever this scene adds (extra(t) returns layer items) ──
  const world = (K, t, cam, extra) => {
    JM.view(K, cam, () => {
      JM.table(K); JM.drawBoard(K, B, t, { lit });
      const r = redZ(t), b = JM.walk(t, B, BLUE), y = JM.walk(t, B, YEL);
      const drop = t < 0.5 ? 700 * (1 - JM.eo(t / 0.5)) : 0;
      const sad = t > T_VOL + 0.4 && t < T_REG, shock = r.hopping && t > T_VOL && t < T_VOL + 1.1;
      const items = [
        { y: b.y - 40, draw: () => JM.pawn(K, b.x - 50, b.y - 40, { col: P.blue, s: 0.82, lift: b.lift, squash: b.squash, t, seed: 2, mood: b.hopping ? 'shock' : 'happy' }) },
        { y: y.y - 32, draw: () => JM.pawn(K, y.x + 52, y.y - 32, { col: P.yellow, s: 0.82, lift: y.lift, squash: y.squash, t, seed: 3, look: -0.6 }) },
        { y: r.y + 10, draw: () => JM.pawn(K, r.x, r.y + 10, { col: P.red, s: 1.05, lift: r.lift + drop, squash: r.squash, t, seed: 1, mood: shock ? 'shock' : sad ? 'sad' : 'happy', lean: r.hopping ? r.dir * 6 : 0 }) },
      ].concat(extra ? extra(t) : []);
      JM.layer(K, items);
    });
    JM.light(K);
  };

  // ── abre ──
  SC.abre = { noHeadline: () => true, top, back(T, K, t) {
    const cam = JM.cam(t, [[0, 0, 0, 40, 0.9, -2], [0.6, 1.2, -40, 160, 1.02, 0], [T_TAB + 0.6, C2 - T_TAB - 0.4, ST.x + 160, ST.y - 140, 1.4, 0]]);
    world(K, t, cam, t => [{ y: 700, draw: () => JM.die(K, ST.x + 250, 690, { t, t0: 0.02, dur: 0.8, v: 6, s: 1.25, from: [900, 1300], seed: 4 }) }]);
  } };

  // ── avanca ──
  const coinT = [T_SAL + 0.5, T_SAL + 0.62, T_SAL + 0.74, T_SAL + 0.86, T_SAL + 0.98];
  SC.avanca = { noHeadline: () => true, top, back(T, K, t) {
    const r = red(t), t5 = JM.tile(B, 5);
    const cam = JM.follow(t, { x: lerp(ST.x + 160, r.x, JM.eio((t - C2) / 0.6)), y: lerp(ST.y - 80, r.y, JM.eio((t - C2) / 0.6)) }, 1.45, { dy: -150 });
    world(K, t, cam, t => [
      { y: 720, draw: () => JM.die(K, ST.x + 170, 720, { t, t0: T_SAL - 0.15, dur: 0.6, v: 5, s: 1.15, from: [700, 1100], seed: 9 }) },
      { y: ST.y + 150, draw: () => JM.coins(K, ST.x - 10, ST.y + 150, { t, times: coinT, s: 1.0 }) },
      { y: t5.y + 1, draw: () => JM.pop(K, '+5', t5.x, t5.y, { t, t0: Math.max(T_CAS, T_AVA + 1.5), col: P.green, size: 80, life: 1.6 }) },
    ]);
  } };

  // ── volta ──
  SC.volta = { noHeadline: () => true, top, back(T, K, t) {
    const r = red(t), t5 = JM.tile(B, 5), t2 = JM.tile(B, 2), t7 = JM.tile(B, 7);
    const cam = JM.cam(t, [[C3, 0, r.x - 40, r.y - 200, 1.4], [T_JUR - 0.2, 0.5, t7.x * 0.5 + t5.x * 0.5, t7.y - 60, 1.55], [T_VOL - 0.1, 0.8, (t5.x + t2.x) / 2, t2.y - 160, 1.5]]);
    world(K, t, cam, t => [
      { y: 9999, draw: () => JM.arrow(K, t5.x + 60, t5.y - 40, t2.x + 70, t2.y - 80, { t, t0: T_VOL, dur: 0.55, col: P.red, w: 20, bend: -90 }) },
      { y: t2.y + 1, draw: () => JM.pop(K, '-3', t2.x, t2.y, { t, t0: T_VOL + 1.0, col: P.red, size: 80, life: 1.4 }) },
      { y: t7.y + 1, draw: () => JM.stamp(K, 'JUROS', t7.x, t7.y - 40, { t, t0: T_JUR, col: P.red, size: 70, rot: -12 }) },
    ]);
    // the card (screen space, over a soft dim)
    const dim = JM.cl((t - T_CAR + 0.45) / 0.3) * (1 - JM.cl((t - T_VOL + 0.1) / 0.35));
    if (dim > 0) { K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.fillStyle = `rgba(20,10,4,${0.35 * dim})`; K.fillRect(0, 0, 1080, 1920); K.restore(); }
    JM.card(K, 560, 1080, { t, t0: T_CAR - 0.45, flip: T_CAR, w: 520, h: 730, rot: -5, title: 'CARTÃO', text: 'Juros! Volte 3 casas.', icon: (c, s) => jmxCredit(c, s * 0.68), col: P.red, from: [1450, 1500], out: T_VOL - 0.1, outTo: [-500, 700] });
  } };

  // ── pausa ──
  SC.pausa = { noHeadline: () => true, top, back(T, K, t) {
    const t2 = JM.tile(B, 2);
    const cam = JM.cam(t, [[C4, 0, t2.x - 20, 320, 1.5], [T_PAR, 0.3, t2.x + 40, 330, 1.7], [T_SEM - 0.25, 0.7, -40, 300, 1.5]]);
    world(K, t, cam, t => [
      { y: t2.y - 70, draw: () => JM.hourglass(K, t2.x + 150, t2.y - 70, { t, t0: T_PAR + 0.05, s: 0.9 }) },
      { y: 9999, draw: () => JM.stamp(K, 'PERDE A VEZ', t2.x - 10, t2.y - 330, { t, t0: T_ROD, col: P.red, size: 76, rot: -8 }) },
    ]);
  } };

  // ── vence ──
  SC.vence = { noHeadline: () => true, top, back(T, K, t) {
    const r = redZ(t), t2 = JM.tile(B, 2), tE = JM.tile(B, 23);
    const cam = JM.cam(t, [[C5, 0, t2.x, t2.y - 160, 1.35], [T_REG - 0.3, T_GUA - T_REG + 0.1, t2.x - 60, t2.y - 260, 1.6, 2], [T_GUA - 0.1, 1.3, 0, -10, 0.93, -1.5], [T_LAND + 0.15, 0.9, -150, -200, 1.3, 0]]);
    world(K, t, cam, t => [
      { y: 760, draw: () => JM.coins(K, -330, 760, { t, times: [T_GUA + 0.1, T_DEZ, T_CEN, T_ANT, T_ANT + 0.25], s: 1.1 }) },
      { y: 760, draw: () => JM.chip(K, -150, 770, { t, t0: T_DEZ, col: P.red, txt: '10%', s: 1.15 }) },
      { y: 9999, draw: () => JM.pop(K, 'VITÓRIA!', tE.x + 80, tE.y + 20, { t, t0: T_LAND + 0.05, col: P.gold, size: 74, life: 3 }) },
    ]);
    JM.card(K, 540, 1100, { t, t0: T_REG - 0.45, flip: T_REG, w: 520, h: 730, rot: 4, title: 'REGRA DE OURO', text: 'Guarde 10% antes de gastar.', icon: (c, s) => jmxJar(c, s * 0.75), col: P.gold, back: P.rim, from: [-400, 1500], out: T_GUA - 0.05, outTo: [1500, 500] });
    JM.confetti(K, t, T_LAND, { n: 90, y: 700 });
  } };
})();
