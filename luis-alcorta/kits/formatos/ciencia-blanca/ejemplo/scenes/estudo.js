/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "descansar mais entre as séries" · six scenes on the ciencia-blanca kit (pt-BR) ═════════════
// Beats (every one on a word): curl reps count on "Descansar" → staircase of sets on "séries" → rest timer on "pode" → flex + stamp on
// "forte" · study dial on "estudo" → two athletes walk in on "grupos" → 8 week boxes fill on "oito semanas" · 1:00 over A on "um
// minuto" → 3:00 over B on "três minutos" · both curl in sync, pills on "treino", "=" stamp on "peso" · A's battery drains, B flexes,
// "+ FORÇA" on "força", "+ MÚSCULO" on "músculo" · B rests on the bench, the battery charges along a dotted line, full on "inteiro",
// B jumps up cheering on "próxima".
(() => {
  CB.head = { kicker: ['CORPO', 'EM DADOS'], study: 'Schoenfeld et al. 2016 · 8 semanas' };
  const W_ = (w, from, fb, n = 1) => wordAt(w, from, n, fb);
  const cam0 = (t, a, b, z = 0.04) => ({ z: 1 + z * Math.min(1, (t - a) / Math.max(0.5, b - a)), x: Math.sin(t * 0.7) * 4 });
  const curlP = (t, t0, per = 1.05) => { if (t < t0) return 0; const u = ((t - t0) / per) % 1; return u < 0.45 ? Math.sin(u / 0.45 * Math.PI / 2) : Math.cos((u - 0.45) / 0.55 * Math.PI / 2); };
  const reps = (t, t0, per = 1.05) => t < t0 ? 0 : Math.floor((t - t0) / per + 0.55);

  // ═════════════ 01 · gancho [0 → C1] ═════════════
  {
    const S1 = C1, tSer = W_('séries', 0, 1.6), tPod = W_('pode', 0, 2.1), tFor = W_('forte', 0, 3.6);
    cue(0.03, 'pop', -6); cue(tSer, 'swoosh', -6); cue(tPod, 'tick', -4); cue(tFor + 0.03, 'stamp', -2);
    SC.gancho = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const flex = CB.ease(t, tFor - 0.05, 0.25);
        CB.stage(K, t, { tag: 'DESCANSO', cam: { ...cam0(t, 0, S1), z: 1.02 + 0.05 * Math.min(1, t / S1) + CB.kick(t, [tSer, tPod, tFor + 0.03], 0.05) } }, (K, t) => {
          const p = t < tFor ? curlP(t, 0) : 0;
          CB.athlete(K, 300, CB.FLOOR, 1, { who: 'A', pose: 'curl', p, mix: { pose: 'flex', k: flex }, hold: flex > 0.5 ? null : 'N', face: flex > 0.5 ? 'happy' : (p > 0.5 ? 'grin' : 'focus'), glow: 0.6 + 0.4 * p, sweat: 1, effort: flex > 0.5 ? 0 : p, t });
          // reps counter (counts every curl until "forte")
          const n = Math.max(1, Math.min(6, reps(Math.min(t, tFor), 0)));
          CB.counter(K, 790, 680, n, 6, 'DE 6 REPS', { a: CB.pop(t, 0.05) });
          // staircase of sets: bars fill as the reps go up
          CB.stairs(K, 600, CB.FLOOR, [1, 2, 3, 4, 5], { w: 70, unit: 56, base: 40, a: CB.ease(t, tSer, 0.6), fill: Math.min(5, (t - tSer) * 1.6), hot: Math.min(4, Math.max(0, Math.floor((t - tSer) * 1.6))), tag: 'SÉRIE', tagA: CB.pop(t, tSer + 0.3) });
          // rest timer counts down from 3:00 on "pode"
          CB.timer(K, 790, 860, Math.max(0, 180 - (t - tPod) * 26), 'DESCANSO', { a: CB.pop(t, tPod), p: 1 - (t - tPod) * 0.14, col: CB.C.blue });
          CB.stamp(K, '+ FORTE', 780, 1000, t - tFor - 0.03, { rot: -7, size: 66 });
          CB.burst(K, 230, 860, t - tFor - 0.03, { r: 120 });
        });
      },
    };
  }

  // ═════════════ 02 · estudo [C1 → C2] ═════════════
  {
    const S0 = C1, S1 = C2, tEst = W_('estudo', S0, S0 + 0.3), tGru = W_('grupos', S0, S0 + 1.2), tOit = W_('oito', S0, S0 + 2.2);
    cue(tEst, 'ding', -6); cue(tGru, 'swoosh', -8); cue(tOit, 'tick', -4);
    SC.estudo = {
      noHeadline: () => true,
      back: (T, K, t) => {
        CB.stage(K, t, { tag: 'O ESTUDO', tagT: S0, shift: CB.push(t, S0), cam: { ...cam0(t, S0, S1, 0.05), z: 1 + 0.05 * CB.ease(t, S0, 2.5) + CB.kick(t, [tEst, tOit], 0.05) } }, (K, t) => {
          const k = CB.pop(t, tEst, 2.2, 0.5);
          CB.badge(K, 'ESTUDO', 540, 760, t, { a: k, r: 150 });
          // two groups walk in from the sides and stop
          const wA = CB.ease(t, S0 + 0.05, Math.max(0.8, tGru - S0)), wB = CB.ease(t, S0 + 0.2, Math.max(0.8, tGru - S0));
          const walking = (w) => w < 0.98;
          CB.athlete(K, -200 + 470 * wA, CB.FLOOR, 0.82, { who: 'A', pose: walking(wA) ? 'walk' : 'stand', phase: t * 9, face: 'smile', t });
          CB.athlete(K, 1300 - 490 * wB, CB.FLOOR, 0.82, { who: 'B', pose: walking(wB) ? 'walk' : 'stand', phase: t * 9 + 1, face: 'smile', t, flip: true });
          // 8 week boxes fill on "oito semanas"
          const wk = Math.max(0, Math.min(8, Math.floor((t - tOit) * 9)));
          if (t > tOit - 0.2) { K.save(); K.globalAlpha = CB.ease(t, tOit - 0.2, 0.2); CB.boxes(K, 540 - 4 * 46 + 3, 980, [1, 2, 3, 4, 5, 6, 7, 8], { on: wk, col: CB.C.blue }); K.restore(); }
          if (wk >= 8) CB.text(K, 'SEMANAS', 540, 1040, { w: 700, size: 24, f: '"JetBrains Mono", "Fallback", monospace', col: '#5b6678' });
        });
      },
    };
  }

  // ═════════════ 03 · descanso [C2 → C3] ═════════════
  {
    const S0 = C2, S1 = C3, tUm = W_('minuto', S0, S0 + 1.0), tTr = W_('três', S0, S0 + 2.6), tMin = W_('minutos', S0, S0 + 3.0);
    cue(tUm, 'pop', -4); cue(tTr, 'pop', -4);
    SC.descanso = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const lean = 60 * CB.win(t, S0 + 0.1, tTr - 0.1, 0.4, 0.3) - 60 * CB.ease(t, tTr - 0.1, 0.4);
        CB.stage(K, t, { tag: 'DESCANSO', tagT: S0, shift: CB.push(t, S0, -1080), cam: { x: lean, z: 1.0 + 0.03 * CB.ease(t, S0, 2) + CB.kick(t, [tUm, tTr], 0.05) } }, (K, t) => {
          const dA = CB.win(t, tUm, null, 0.2), dB = CB.win(t, tTr, null, 0.2);
          CB.athlete(K, 270, CB.FLOOR, 0.78, { who: 'A', pose: t < tUm ? 'stand' : 'rest', hold: 'N', face: t < tUm ? 'smile' : 'tired', sweat: dA, t });
          CB.athlete(K, 810, CB.FLOOR, 0.78, { who: 'B', pose: t < tTr ? 'stand' : 'hands', face: t < tTr ? 'smile' : 'happy', t, flip: true });
          // 1:00 over A, 3:00 over B (rings run on their own clocks)
          CB.timer(K, 270, 640, Math.max(0, 60 - (t - tUm) * 12), '', { a: CB.pop(t, tUm), w: 290, red: true, p: 1 - (t - tUm) * 0.2 });
          CB.pill(K, '1 MIN', 270, 760, { a: CB.pop(t, tUm + 0.15), col: CB.C.red, size: 36 });
          CB.timer(K, 810, 640, Math.max(0, 180 - (t - tTr) * 12), '', { a: CB.pop(t, tTr), w: 290, col: CB.C.green, p: 1 - (t - tTr) * 0.066 });
          CB.pill(K, '3 MIN', 810, 760, { a: CB.pop(t, tMin), col: CB.C.green, size: 36 });
        });
      },
    };
  }

  // ═════════════ 04 · treino [C3 → C4] ═════════════
  {
    const S0 = C3, S1 = C4, tTre = W_('treino', S0, S0 + 0.4), tPes = W_('peso', S0, S0 + 1.3);
    cue(tTre, 'swoosh', -8); cue(tPes + 0.02, 'stamp', -3);
    SC.treino = {
      noHeadline: () => true,
      back: (T, K, t) => {
        CB.stage(K, t, { tag: 'MESMO TREINO', tagT: S0, shift: CB.push(t, S0), cam: { z: 1.0 + 0.03 * CB.ease(t, S0, 2) + CB.kick(t, [tPes + 0.02], 0.045) } }, (K, t) => {
          const p = curlP(t, S0, 0.9);
          CB.athlete(K, 250, CB.FLOOR, 0.82, { who: 'A', pose: 'curl', p, hold: 'N', face: p > 0.5 ? 'grin' : 'focus', glow: 0.4 + 0.6 * p, effort: p, t });
          CB.athlete(K, 740, CB.FLOOR, 0.82, { who: 'B', pose: 'curl', p, hold: 'N', face: p > 0.5 ? 'grin' : 'focus', glow: 0.4 + 0.6 * p, effort: p, t });
          const n = Math.min(4, reps(t, S0, 0.9));
          CB.boxes(K, 160, 690, [6, 6, 6, 6], { on: n, col: CB.C.teal });
          CB.boxes(K, 650, 690, [6, 6, 6, 6], { on: n, col: CB.C.coral });
          CB.pill(K, 'SÉRIES', 250, 780, { a: CB.pop(t, tTre), col: CB.C.teal, size: 34 });
          CB.pill(K, 'SÉRIES', 740, 780, { a: CB.pop(t, tTre + 0.08), col: CB.C.coral, size: 34 });
          CB.stamp(K, '=', 520, 980, t - tPes - 0.02, { rot: 0, size: 150, col: CB.C.blue });
        });
      },
    };
  }

  // ═════════════ 05 · resultado [C4 → C5] ═════════════
  {
    const S0 = C4, S1 = C5, tTr = W_('três', S0, S0 + 1.0), tFor = W_('força', S0, S0 + 2.6), tMus = W_('músculo', S0, S0 + 3.6);
    cue(tTr, 'pop', -6); cue(tFor, 'ding', -2); cue(tMus, 'ding', -4);
    SC.resultado = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const fx = CB.ease(t, tFor - 0.1, 0.3);
        CB.stage(K, t, { tag: 'RESULTADO', tagT: S0, shift: CB.push(t, S0, -1080), cam: { x: 20 * CB.ease(t, tTr, 0.6), z: 1.0 + 0.04 * CB.ease(t, S0, 3) + CB.kick(t, [tTr, tFor, tMus], 0.05) } }, (K, t) => {
          CB.athlete(K, 230, CB.FLOOR, 0.78, { who: 'A', pose: 'rest', hold: 'N', face: 'tired', sweat: 1, t });
          CB.athlete(K, 800, CB.FLOOR, 0.8, { who: 'B', pose: 'stand', mix: { pose: 'flex', k: fx }, face: fx > 0.5 ? 'happy' : 'smile', glow: fx, t, flip: true });
          // A's battery drains (it never fully refilled)
          CB.battery(K, 200, 645, 0.75 - 0.5 * CB.ease(t, S0 + 0.3, 1.5), { w: 200, a: CB.pop(t, S0 + 0.1) });
          CB.pill(K, '1 MIN', 230, 765, { a: CB.pop(t, S0 + 0.2), col: CB.C.red, size: 32 });
          CB.pill(K, '3 MIN', 800, 765, { a: CB.pop(t, tTr), col: CB.C.green, size: 32 });
          CB.stat(K, 500, 645, '+ FORÇA', 'GANHO MAIOR', { a: CB.pop(t, tFor), size: 46 });
          CB.stat(K, 815, 645, '+ MÚSCULO', 'ESPESSURA', { a: CB.pop(t, tMus), size: 46, col: CB.C.purple });
          CB.burst(K, 500, 645, t - tFor, { r: 150, col: CB.C.green });
        });
      },
    };
  }

  // ═════════════ 06 · segredo [C5 → end] ═════════════
  {
    const S0 = C5, tSeg = W_('segredo', S0, S0 + 0.3), tInt = W_('inteiro', S0, S0 + 1.4), tPro = W_('próxima', S0, S0 + 2.2);
    cue(tSeg, 'shimmer', -6); cue(tInt, 'ding', -3); cue(tPro, 'impact', -4);
    SC.segredo = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const up = CB.ease(t, tPro - 0.05, 0.35);
        CB.stage(K, t, { tag: 'O SEGREDO', tagT: S0, shift: CB.push(t, S0), cam: { z: 1.0 + 0.04 * CB.ease(t, S0, 2.5) + CB.kick(t, [tSeg, tInt, tPro], 0.05), x: Math.sin(t * 0.8) * 4 } }, (K, t) => {
          CB.bench(K, 330, CB.FLOOR, 380);
          CB.athlete(K, 300, CB.FLOOR, 0.86, { who: 'B', pose: 'sit', mix: { pose: 'cheer', k: up }, face: up > 0.5 ? 'happy' : (t < tInt ? 'sleep' : 'smile'), t });
          if (t < tInt) CB.zz(K, 380, 780, t);
          // the rest timer fills while the battery charges along a dotted line
          const lvl = 0.15 + 0.85 * CB.ease(t, S0 + 0.2, Math.max(0.6, tInt - S0 - 0.2));
          CB.timer(K, 760, 690, Math.min(180, (t - S0) * 80), 'DESCANSO', { a: CB.pop(t, S0 + 0.05), p: Math.min(1, (t - S0) * 0.44), col: CB.C.blue });
          CB.dots(K, 420, 1000, 650, 960, CB.ease(t, tSeg, 0.6), t);
          CB.battery(K, 790, 960, lvl, { w: 250, a: CB.pop(t, tSeg) });
          CB.burst(K, 790, 960, t - tInt, { r: 150, col: CB.C.green });
          CB.pill(K, 'PRÓXIMA SÉRIE', 760, 1200, { a: CB.pop(t, tPro), col: CB.C.orange, size: 40 });
        });
      },
    };
  }
})();
