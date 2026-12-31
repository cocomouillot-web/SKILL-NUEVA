/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the reto-neon format: "can you follow the red ball?" Four scenes on one continuous game.
// regra: the rule pill + the red ball marked · jogo: every ball turns one colour, the DIFFICULTY bar climbs, swaps speed up
// escolha: the balls land on spots 1 2 3, countdown above the head · revela: spot 3 lights, the ball turns red, sticker.
(() => {
  const A = RX_A, B = RX_B, Cc = RX_C, END = DUR_END();
  const FX = 540, FY = 1730, FS = 1.15;                       // the person silhouette (feet, scale)
  const at = (px, py) => [FX + px * FS, FY + py * FS];
  // six places on the body; balls 0-2 start on the first three (ball 0 = the red one), the other three are empty spots
  const SPOTS = [at(-150, -735), at(120, -640), at(0, -470), at(0, -905), at(-216, -356), at(216, -356)];
  const T_GO = wordAt('parece', 0, 1, 1.4);
  // ball 0 must end on the right hand (spot 5) so it lands on spot "3" of the answer row
  const SH = RN.shuffle({ spots: SPOTS, t0: T_GO, t1: B - 0.3, seed: 4, rate: [1.0, 4.2], dur: [0.85, 0.3], double: 0.7, arc: 0.36, want: { ball: 0, spot: 5 } });
  for (const s of SH.swaps.filter((_, i) => i % 2 === 0)) cue(s.t, 'swoosh', -12);
  const T_SAME = wordAt('mesma', A, 1, A + 0.6), T_FAST = wordAt('rápido', A, 1, A + 1.6), T_BLINK = wordAt('pisca', A, 1, A + 2.4);
  cue(T_FAST, 'riser', -8); cue(T_BLINK, 'impact', -6);
  const SAME_COLS = [[T_SAME, RN.C.green], [T_FAST, RN.C.yellow], [T_BLINK, RN.C.cyan]];
  const sameCol = t => { let c = RN.C.green, p = RN.C.green; let k = 1; for (const [t0, col] of SAME_COLS) if (t >= t0) { p = c; c = col; k = RN.p(t, t0, 0.3); } return RN.mix(p, c, k); };
  const START_COLS = [RN.C.red, RN.C.green, RN.C.green];
  const colOf = (b, t) => t < T_SAME ? START_COLS[b] : RN.mix(START_COLS[b], sameCol(t), RN.p(t, T_SAME, 0.4));
  const level = t => { let lv = 0.12 + 0.55 * RN.ease(SH.level(t)); if (t > T_FAST) lv += 0.15 * RN.p(t, T_FAST, 0.3); if (t > T_BLINK) lv += 0.2 * RN.p(t, T_BLINK, 0.3); return Math.min(1, lv); };
  const person = (L, t, o = {}) => RN.figure(L, 'person', FX, FY, FS, Object.assign({ breathe: t, armL: 10 + 3 * Math.sin(t * 1.3), armR: 10 + 3 * Math.sin(t * 1.3 + 1) }, o));
  const drawBalls = (L, t, o = {}) => {
    const P = SH.at(t);
    for (let b = 2; b >= 0; b--) {
      const p = P[b], bob = Math.sin(t * 2.2 + b * 2) * 7 * (1 - p.moving);
      RN.ball(L, p.x, p.y + bob, 32, o.col ? o.col(b, t) : colOf(b, t), { t, trail: p.moving > 0.05 ? RN.trail(SH, b, t) : null, mark: o.mark ? o.mark(b, t) : 0, squash: p.moving * 0.4 });
    }
  };

  // ── 01 · the rule ──
  cue(0.05, 'pop', -6);
  const T_EASY = wordAt('fácil', 0, 1, 1.2), T_NOT = wordAt('não', T_EASY, 1, A - 0.6);
  SC.regra = {
    noHeadline: () => true,
    back: (T, K, t) => RN.stage(K, t, { cam: { z: 1.06 - 0.06 * RN.ease(RN.p(t, 0, A)), y: 20 * (1 - RN.p(t, 0, A)) } }, L => {
      person(L, t, { on: 0.35 + 0.65 * RN.p(t, 0, 0.35) });
      const drop = b => { const k = Math.min(1, RN.pop(t, 0.08 + b * 0.12, 2.4, 0.5)); return k; };
      const P = SH.at(t);
      for (let b = 2; b >= 0; b--) {
        const p = P[b], k = drop(b), idle = 1 - p.moving, y = p.y - (1 - k) * 260 + Math.sin(t * 2.2 + b * 2) * 9 * idle;
        RN.ball(L, p.x + Math.cos(t * 1.7 + b * 2) * 8 * idle, y, 32, colOf(b, t), { t, a: Math.min(1, k * 2), trail: p.moving > 0.05 ? RN.trail(SH, b, t) : null, mark: b === 0 ? RN.win(t, 0.4, T_NOT, 0.25, 0.3) : 0, squash: p.moving * 0.4 });
      }
      RN.pill(L, [[RN.say('follow') + ' ', 'white'], ['VERMELHA', RN.C.red]], 540, 438, { t, t0: 0.12, size: 38 });
    }),
  };

  // ── 02 · the game speeds up ──
  SC.jogo = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const lv = level(t), sh = RN.shakeAt(t, [T_FAST, T_BLINK], 12);
      return RN.stage(K, t, { heat: Math.max(0, (lv - 0.55) / 0.45), shake: 0.15 * Math.max(0, lv - 0.6), cam: { x: sh[0], y: sh[1], z: 1 + 0.025 * Math.sin((t - A) * 0.9), r: 0.006 * Math.sin((t - A) * 1.7) * lv } }, L => {
        person(L, t, { pulse: Math.max(RN.win(t, T_BLINK, T_BLINK + 0.25, 0.02, 0.2), 0) });
        drawBalls(L, t);
        RN.difficulty(L, t, 540, 452, 560, lv, { t0: A + 0.02 });
      });
    },
  };

  // ── 03 · where is it? ──
  const ROW = [[400, 1290], [540, 1290], [680, 1290]];
  const fin = SH.final();                                         // spot → ball id
  const ballsOrder = [0, 1, 2].map(b => ({ b, sp: fin.indexOf(b) })).sort((p, q) => SPOTS[p.sp][0] - SPOTS[q.sp][0]).map(p => p.b);  // left → right
  const slotOf = b => ballsOrder.indexOf(b);
  const T_UM = wordAt('um', B, 1, B + 1.4), T_DOIS = wordAt('dois', B, 1, B + 1.8), T_TRES = wordAt('três', B, 1, B + 2.2);
  const T_WRITE = wordAt('escreve', B, 1, B + 2.6);
  const STEP = Math.max(0.42, Math.min(0.85, (Cc - 0.25 - T_WRITE) / 3));
  for (let k = 0; k < 3; k++) cue(T_WRITE + k * STEP, 'tick', -2);
  const ballAtRow = (b, t) => {
    const from = SH.at(B - 0.01)[b], to = ROW[slotOf(b)], k = RN.ease(RN.p(t, B + 0.05 + slotOf(b) * 0.07, 0.6));
    return [RN.lerp(from.x, to[0], k), RN.lerp(from.y, to[1], k) - Math.sin(k * Math.PI) * 120];
  };
  const whiteCol = (b, t) => RN.mix(sameCol(t), '#b7acff', RN.p(t, B + 0.1, 0.5));
  const hotNow = t => (t >= T_TRES ? 2 : t >= T_DOIS ? 1 : t >= T_UM ? 0 : -1);
  SC.escolha = {
    noHeadline: () => true,
    back: (T, K, t) => RN.stage(K, t, { cam: { z: 1 + 0.035 * RN.ease(RN.p(t, B, Cc - B)) } }, L => {
      person(L, t, { dim: RN.p(t, B, 0.5) * 0.6 });
      const hv = hotNow(t);
      RN.slots(L, t, ROW, { t0: B + 0.35, hot: hv >= 0 && t < T_WRITE ? hv : null, hotT: [T_UM, T_DOIS, T_TRES][Math.max(0, hv)] });
      for (const b of [2, 1, 0]) { const [x, y] = ballAtRow(b, t); RN.ball(L, x, y + Math.sin(t * 2.4 + b) * 4, 28, whiteCol(b, t), { t, glow: 0.55 }); }
      RN.pill(L, RN.say('where'), 540, 452, { t, t0: B + 0.05, size: 38 });
      RN.countdown(L, t, T_WRITE, 540, 680, { step: STEP, end: '?' });
      RN.timerBar(L, t, T_WRITE, T_WRITE + 3 * STEP, 540, 1420, 420);
    }),
  };

  // ── 04 · reveal ──
  const T_ERA = wordAt('três', Cc, 1, Cc + 0.45);
  const ANS = slotOf(0);
  kick(T_ERA + 0.02, 0.9, 0.8); cue(T_ERA, 'impact', -2); cue(T_ERA + 0.12, 'ding', -4);
  const T_SEND = wordAt('manda', Cc, 1, Cc + 2.2);
  cue(T_SEND, 'swoosh', -6);
  SC.revela = {
    noHeadline: () => true,
    back: (T, K, t) => RN.stage(K, t, { flash: T_ERA, cam: { z: 1.035 + 0.04 * RN.ease(RN.p(t, T_ERA, END - T_ERA)) } }, L => {
      person(L, t, { dim: 0.6 - 0.45 * RN.p(t, T_SEND, 0.4), pulse: RN.win(t, T_ERA, T_ERA + 0.5, 0.02, 0.45), col: t > T_ERA ? RN.mix(RN.C.violet, RN.C.lime, 0.25 * RN.win(t, T_ERA, END, 0.2, 0.3)) : undefined });
      RN.slots(L, t, ROW, { t0: -1, hot: ANS, hotT: T_ERA, dim: ANS, dimT: T_ERA });
      for (const b of [2, 1, 0]) {
        const [x, y] = ROW[slotOf(b)], win = b === 0, k = RN.p(t, T_ERA, 0.25);
        const col = win ? RN.mix('#b7acff', RN.C.red, k) : '#b7acff';
        RN.ball(L, x, y + Math.sin(t * 2.4 + b) * 4 - (win ? 26 * Math.min(1, RN.pop(t, T_ERA, 2.2, 0.35)) : 0), win ? 28 + 6 * k : 28, col, { t, dim: win ? 0 : 0.7 * k, glow: win ? 0.55 + 0.6 * k : 0.55, mark: win ? k : 0 });
      }
      RN.burst(L, ROW[ANS][0], ROW[ANS][1] - 20, t - T_ERA, { col: RN.C.lime });
      RN.tag(L, RN.say('itWas'), ROW[ANS][0] - 20, ROW[ANS][1] - 190, T_ERA + 0.12, { t, size: 40 });
      RN.badge(L, String(ANS + 1), 540, 680, T_ERA, { t, r: 86 });
      // "send it to someone": a second silhouette slides in on the right
      if (t > T_SEND - 0.05) { const k = RN.ease(RN.p(t, T_SEND, 0.55)); RN.figure(L, 'bust', 1180 - 250 * k, 1420, 0.6, { on: k, col: RN.C.cyan, fill: '#0f1a3e', breathe: t }); RN.figure(L, 'bust', -100 + 250 * k, 1420, 0.6, { on: k, col: RN.C.pink, fill: '#2a0f3e', breathe: t + 1 }); }
    }),
  };
})();
