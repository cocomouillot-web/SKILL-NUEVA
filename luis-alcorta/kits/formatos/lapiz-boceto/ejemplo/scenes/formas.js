/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Todo desenho difícil começa com formas fáceis" · test reel for the pencil sketchbook format. Every stroke is cued on a word.
(() => {
  LB.capStyle.maxWords = 5;
  const P_ = LB.pal, w = (word, from, fb) => wordAt(word, from, 1, fb), S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 5));
  const C1 = S(1) - 0.08, C4 = S(4) - 0.08, END = DUR_END();
  // ═════ 01 · estudo [0 → C1] "Todo desenho difícil começa com formas fáceis." ═════
  const T_DIF = w('difícil', 0, 0.7), T_FOR = w('formas', 0, 1.8), T_FAC = w('fáceis', 0, 2.3);
  LB.eraseAt(C1, { dur: 0.45 });
  kick(T_DIF + 0.04, 0.4, 0.5); cue(T_DIF, 'thud', -6); cue(T_FOR, 'tick', -6); cue(T_FAC, 'tick', -6);
  // a tangled "difícil" drawing: a scribbled hand, crossed out, before the easy shapes
  const TANGLE = Array.from({ length: 160 }, (_, i) => { const u = i / 160, a = u * Math.PI * 14; return [Math.cos(a) * (60 + 40 * Math.sin(u * 23)) + Math.sin(u * 9) * 50, Math.sin(a * 1.13) * (70 + 30 * Math.cos(u * 17)) + u * 30]; });
  SC.estudo = {
    noHeadline: () => true,
    back: (T, K, t) => LB.bg.page(K, t),
    cam: t => ({ x: 0, y: 0, z: 1 + 0.03 * clamp((t - T_FOR) / 1.2) }),
    draw(T, K, t) {
      const sh = LB.shake(t, T_DIF + 0.3, 8);
      K.save(); K.translate(300 + sh, 760); LB.stroke(K, TANGLE, { p: LB.draw(t, 0.1, Math.max(0.5, T_DIF - 0.1)), lw: 3.2, a: 0.8, guide: false, seed: 2, tip: t < T_DIF }); K.restore();
      if (t > T_DIF) LB.strokes(K, [[[170, 640], [440, 900]], [[440, 640], [170, 900]]], { p: LB.draw(t, T_DIF + 0.05, 0.3), col: P_.red, lw: 6, guide: false, seed: 4, tip: false });
      LB.note(K, 'difícil?', 300, 990, 52, { p: LB.draw(t, T_DIF + 0.1, 0.4), align: 'center', col: P_.red });
      // the easy shapes: a ball and a box, drawn with construction lines and shaded
      LB.sphere(K, 770, 690, 150, { p: LB.draw(t, T_DIF + 0.25, 0.85), seed: 3 });
      LB.cube(K, 560, 1340, 1.85, { p: LB.draw(t, T_FOR - 0.35, 0.9), seed: 4 });
      LB.note(K, 'esfera', 790, 935, 50, { p: LB.draw(t, T_FOR - 0.2, 0.35), align: 'center' });
      LB.note(K, 'caixa', 880, 1400, 50, { p: LB.draw(t, T_FAC - 0.05, 0.35), align: 'center' });
      LB.tape(K, 880, 560, 170, 10);
    },
    top: (T, K, t) => LB.captions(K, t),
  };
  // ═════ 02 · figura [C1 → C4] "Um círculo vira uma cabeça. Uma caixa vira um corpo. Linhas viram braços e pernas." ═════
  const T_CIR = w('círculo', C1, C1 + 0.4), T_CAB = w('cabeça', C1, C1 + 1.0), T_CAI = w('caixa', T_CAB, C1 + 1.8), T_COR = w('corpo', T_CAI, C1 + 2.4), T_LIN = w('Linhas', T_COR, C1 + 3.0), T_BRA = w('braços', T_LIN, C1 + 3.5), T_PER = w('pernas', T_BRA, C1 + 4.0);
  [T_CAB, T_COR, T_BRA, T_PER].forEach(x => cue(x, 'tick', -5)); kick(T_PER + 0.05, 0.4, 0.3);
  const MX = 560, MY = 1480, MS = 1.95;           // the mannequin's spot
  const toS = (x, y) => [MX + x * MS, MY + y * MS];
  function guides(K, t) {   // the blue construction: circle for the head, a box for the chest, gesture lines for the limbs
    const c1 = LB.draw(t, T_CIR - 0.1, 0.5), b1 = LB.draw(t, T_CAI - 0.1, 0.5), l1 = LB.draw(t, T_LIN - 0.1, 0.6);
    const [hx, hy] = toS(0, -440), [cx, cy] = toS(0, -330);
    if (c1 > 0) LB.ellipse(K, hx, hy, 52 * MS / 1.2, 58 * MS / 1.2, { p: c1, col: P_.blue, lw: 3.4, a: 0.7, tip: t < T_CAB, seed: 21 });
    if (b1 > 0) LB.box(K, cx - 62 * MS, cy - 78 * MS, 124 * MS, 156 * MS, { p: b1, col: P_.blue, lw: 3.4, a: 0.7, tip: t < T_COR, seed: 22 });
    if (l1 > 0) LB.strokes(K, [[toS(-54, -365), toS(-120, -280), toS(-150, -190)], [toS(54, -365), toS(140, -420), toS(190, -480)], [toS(-26, -205), toS(-50, -100), toS(-60, 0)], [toS(26, -205), toS(56, -100), toS(70, 0)]], { p: l1, col: P_.blue, lw: 3.4, a: 0.7, guide: false, tip: t < T_BRA, seed: 23 });
  }
  const POSE = t => ({ armL: 38, elbowL: 18, armR: 128 + Math.sin(t * 2.2) * 5, elbowR: 26, legL: 12, kneeL: 6, legR: 10, kneeR: 10 });
  SC.figura = {
    noHeadline: () => true,
    back: (T, K, t) => LB.bg.page(K, t),
    cam: t => { const k = 1 - clamp((t - (C4 - 0.4)) / 0.4); return { x: 0, y: (-40 + 60 * clamp((t - T_LIN) / 1.2)) * k, z: 1 + 0.06 * k * (1 - clamp((t - T_LIN) / 1.2)) }; },
    draw(T, K, t) {
      guides(K, t);
      LB.mannequin(K, MX, MY, MS, Object.assign({ t, guide: false, shade: 0, shadow: 0.6, seed: 5, pp: { head: LB.draw(t, T_CAB - 0.05, 0.5), torso: LB.draw(t, T_COR - 0.05, 0.6), arms: LB.draw(t, T_BRA - 0.05, 0.6), legs: LB.draw(t, T_PER - 0.05, 0.6) } }, POSE(t)));
      // margin notes
      [[T_CAB, 'cabeça', 210, 610, 450, 640], [T_COR, 'corpo', 870, 990, 680, 960], [T_BRA, 'braços', 200, 1300, 270, 1000], [T_PER, 'pernas', 880, 1330, 690, 1340]].forEach(([tt, s, x, y, ax, ay], i, a) => { const newest = !a[i + 1] || t < a[i + 1][0], col = newest ? P_.red : P_.soft; LB.note(K, s, x, y, 52, { p: LB.draw(t, tt + 0.1, 0.4), align: 'center', col }); if (t > tt + 0.3) LB.arrow(K, x + (ax > x ? 70 : -70) * 0.9, y - 20, ax, ay, { p: LB.draw(t, tt + 0.3, 0.35), col, lw: 3, head: 22, bend: 30, seed: 40 + i, tip: false }); });
    },
    top: (T, K, t) => LB.captions(K, t),
  };
  // ═════ 03 · pronto [C4 → END] "Depois você sombreia, apaga o que sobrou, e pronto: parece que você sabe desenhar." ═════
  const T_SOM = w('sombreia', C4, C4 + 0.5), T_APA = w('apaga', T_SOM, C4 + 1.2), T_PRO = w('pronto', T_APA, C4 + 2.2), T_SAB = w('sabe', T_PRO, C4 + 3.2), T_DES = w('desenhar', T_PRO, C4 + 3.6);
  cue(T_SOM, 'swoosh', -10); cue(T_APA, 'swoosh', -8); cue(T_PRO, 'ding', -4); kick(T_PRO + 0.05, 0.6, 0.4); cue(T_DES, 'pop', -6);
  SC.pronto = {
    noHeadline: () => true,
    back: (T, K, t) => LB.bg.page(K, t),
    draw(T, K, t) {
      const fade = 1 - clamp((t - T_APA - 0.05) / 0.5);
      K.save(); K.globalAlpha *= fade; guides(K, 1e9); K.restore();
      const cheer = clamp((t - T_PRO) / 0.4), pose = POSE(t);
      LB.mannequin(K, MX, MY, MS, Object.assign({ t, guide: false, shade: LB.draw(t, T_SOM - 0.05, 0.8), shadow: 0.6 + 0.4 * LB.draw(t, T_SOM, 0.6), seed: 5, pp: { head: 1, torso: 1, arms: 1, legs: 1 } }, pose, { armL: lerp(pose.armL, 150, cheer), elbowL: lerp(18, 30, cheer), armR: lerp(pose.armR, 150, cheer), elbowR: lerp(26, -20, cheer) }));
      // the eraser rubs out the construction, leaving crumbs
      if (t > T_APA - 0.1 && t < T_APA + 0.7) { const u = (t - T_APA + 0.1) / 0.8, ex = 380 + Math.sin(u * Math.PI * 5) * 180, ey = 640 + u * 600; K.save(); K.translate(ex, ey); K.rotate(0.3 + Math.sin(u * 20) * 0.1); K.fillStyle = 'rgba(0,0,0,0.15)'; K.beginPath(); K.roundRect(-96, -26, 200, 78, 14); K.fill(); K.fillStyle = '#e48f8f'; K.beginPath(); K.roundRect(-100, -38, 200, 76, 14); K.fill(); K.fillStyle = '#d27474'; K.beginPath(); K.roundRect(-100, 14, 200, 24, 10); K.fill(); K.restore(); }
      if (t > T_APA) for (let i = 0; i < 18; i++) { K.fillStyle = i % 3 ? 'rgba(90,80,80,0.45)' : 'rgba(225,140,140,0.75)'; K.beginPath(); K.ellipse(240 + hash(i * 3.3) * 560, 700 + hash(i * 5.1) * 700 + Math.min(1, (t - T_APA) * 2) * 20, 7 + hash(i) * 6, 3, hash(i * 2) * 3, 0, Math.PI * 2); K.fill(); }
      // finished study: red check, a frame and a signature-like note
      if (t > T_PRO - 0.05) { LB.strokes(K, [[[110, 500], [980, 488]], [[972, 480], [982, 1600]], [[988, 1590], [100, 1598]], [[108, 1606], [116, 492]]], { p: LB.draw(t, T_PRO - 0.05, 0.6), col: P_.graphite, lw: 3.6, guide: false, tip: false, seed: 31 }); LB.icon(K, 'check', 870, 600, 0.75, { p: LB.draw(t, T_PRO + 0.05, 0.4), col: P_.red, lw: 7, guide: false, seed: 32 }); }
      if (t > T_SAB - 0.1) LB.note(K, 'estudo nº 2 · ok!', 150, 1570, 48, { p: LB.draw(t, T_SAB - 0.1, 0.6), col: P_.red });
      LB.tape(K, 130, 500, 150, -14); LB.tape(K, 960, 1590, 150, -12);
      K.save(); K.translate(640, 1700); K.rotate(-0.12); LB.pencil(K, 0, 0, { ang: 0 }); K.restore();
    },
    top: (T, K, t) => LB.captions(K, t),
  };
})();
