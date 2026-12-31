/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the reto-neon format. They prove the kit runs with any script; they are a skeleton, not the reel:
// invent this reel's own game (what to follow, on which body or object, what the twist is). Everything is drawn from back()
// in SCREEN space; captions come from RN.stage. Key content between y 430 and 1420, x 60..1020.
(() => {
  const CUT = RX_CUT, END = DUR_END();
  // the n strongest words spoken in [t0, t1): numbers first, then the longest non-stop words, at least 0.35 s apart, in time order
  const kw = (t0, t1, n) => {
    const c = [];
    for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], k = cleanWord(i); if (w.s < t0 || w.s >= t1 - 0.1 || isStopWord(w.w) || (k.length < 4 && !/\d/.test(k))) continue; c.push({ i, t: w.s, s: k.toUpperCase(), sc: (/\d/.test(k) ? 100 : 0) + k.length }); }
    c.sort((a, b) => b.sc - a.sc || a.t - b.t); const out = [];
    for (const q of c) { if (out.length >= n) break; if (out.every(o => Math.abs(o.t - q.t) > 0.35)) out.push(q); }
    return out.sort((a, b) => a.t - b.t);
  };
  const FX = 540, FY = 1730, FS = 1.15, at = (px, py) => [FX + px * FS, FY + py * FS];
  const SPOTS = [at(-150, -735), at(120, -640), at(0, -470), at(0, -905), at(-216, -356), at(216, -356)];
  const K1 = kw(0, CUT, 3); while (K1.length < 3) K1.push({ t: 0.6 + K1.length * 0.8, s: '' });
  const T_GO = Math.min(K1[0].t, CUT * 0.3), T_BAR = Math.min(K1[1].t, CUT * 0.5);
  const SH = RN.shuffle({ spots: SPOTS, t0: T_GO, t1: CUT - 0.3, seed: 2, rate: [1.0, 4], dur: [0.8, 0.3], double: 0.6, want: { ball: 0, spot: 5 } });
  SH.swaps.forEach((s, i) => { if (i % 3 === 0) cue(s.t, 'swoosh', -12); });
  cue(0.05, 'pop', -6); cue(K1[2].t, 'riser', -8);
  const cols = [RN.C.red, RN.C.cyan, RN.C.cyan];
  const colOf = (b, t) => RN.mix(cols[b], RN.C.cyan, RN.p(t, T_BAR, 0.4));
  const level = t => Math.min(1, 0.1 + 0.9 * RN.ease(SH.level(t)));
  SC.jogo = {
    noHeadline: () => true,
    back: (T, K, t) => { const lv = level(t), sh = RN.shakeAt(t, [K1[2].t], 10); return RN.stage(K, t, { heat: Math.max(0, (lv - 0.6) / 0.4), cam: { x: sh[0], y: sh[1], z: 1.05 - 0.05 * RN.ease(RN.p(t, 0, 1.5)) } }, L => {
      RN.figure(L, 'person', FX, FY, FS, { breathe: t, on: 0.4 + 0.6 * RN.p(t, 0, 0.35), pulse: RN.win(t, K1[2].t, K1[2].t + 0.3, 0.02, 0.25) });
      const P = SH.at(t);
      for (let b = 2; b >= 0; b--) { const p = P[b], k = Math.min(1, RN.pop(t, 0.06 + b * 0.1, 2.4, 0.5)); RN.ball(L, p.x, p.y - (1 - k) * 240, 32, colOf(b, t), { t, a: Math.min(1, k * 2), trail: p.moving > 0.05 ? RN.trail(SH, b, t) : null, mark: b === 0 ? RN.win(t, 0.3, T_BAR, 0.2, 0.3) : 0, squash: p.moving * 0.4 }); }
      if (t < T_BAR) RN.pill(L, [[RN.say('follow') + ' ', 'white'], ['●', RN.C.red]], 540, 438, { t, t0: 0.1, size: 38 });
      else RN.difficulty(L, t, 540, 452, 560, lv, { t0: T_BAR });
    }); },
  };
  const ROW = [[400, 1290], [540, 1290], [680, 1290]];
  const fin = SH.final(), order = [0, 1, 2].map(b => ({ b, sp: fin.indexOf(b) })).sort((p, q) => SPOTS[p.sp][0] - SPOTS[q.sp][0]).map(p => p.b);
  const slotOf = b => order.indexOf(b), ANS = slotOf(0);
  const K2 = kw(CUT, END, 2); const T_REV = K2.length > 1 ? K2[K2.length - 1].t : CUT + (END - CUT) * 0.7;
  const T_CD = CUT + 0.6, STEP = Math.max(0.35, Math.min(0.8, (T_REV - 0.2 - T_CD) / 3));
  for (let k = 0; k < 3; k++) cue(T_CD + k * STEP, 'tick', -3);
  kick(T_REV + 0.02, 0.8, 0.7); cue(T_REV, 'impact', -3); cue(T_REV + 0.1, 'ding', -5);
  SC.resposta = {
    noHeadline: () => true,
    back: (T, K, t) => RN.stage(K, t, { flash: T_REV, cam: { z: 1 + 0.04 * RN.ease(RN.p(t, CUT, END - CUT)) } }, L => {
      RN.figure(L, 'person', FX, FY, FS, { breathe: t, dim: 0.6 * RN.p(t, CUT, 0.4), pulse: RN.win(t, T_REV, T_REV + 0.4, 0.02, 0.35) });
      RN.slots(L, t, ROW, { t0: CUT + 0.3, hot: ANS, hotT: T_REV, dim: ANS, dimT: T_REV });
      for (const b of [2, 1, 0]) {
        const from = SH.at(CUT - 0.01)[b], to = ROW[slotOf(b)], k = RN.ease(RN.p(t, CUT + 0.05 + slotOf(b) * 0.07, 0.6)), r = RN.p(t, T_REV, 0.25), win = b === 0;
        RN.ball(L, RN.lerp(from.x, to[0], k), RN.lerp(from.y, to[1], k) - Math.sin(k * Math.PI) * 110, 30, win ? RN.mix('#b7acff', RN.C.red, r) : RN.mix(RN.C.cyan, '#b7acff', k), { t, dim: win ? 0 : 0.7 * r, mark: win ? r : 0 });
      }
      if (t < T_REV) { RN.pill(L, RN.say('where'), 540, 452, { t, t0: CUT + 0.05, size: 38 }); RN.countdown(L, t, T_CD, 540, 680, { step: STEP, end: '?' }); }
      else { RN.badge(L, String(ANS + 1), 540, 680, T_REV, { t }); RN.burst(L, ROW[ANS][0], ROW[ANS][1] - 20, t - T_REV); RN.tag(L, RN.say('itWas'), ROW[ANS][0] - 20, ROW[ANS][1] - 190, T_REV + 0.1, { t }); }
    }),
  };
})();
