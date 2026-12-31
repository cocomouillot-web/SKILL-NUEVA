/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the chalkboard format. They prove the kit runs with any script: a skeleton, not a reel. Invent this lesson's own
// diagram (what is being explained, drawn as a mechanism), and cue every stroke on a word (build/word_index.txt).
// Scene space: key content y 520-1480, x 80-1000. Captions are written by GZ.captions in top(), screen y 190-420.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = GZ.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  GZ.eraseAt(b0);                                   // the board is wiped just before scene B
  kick(tA + 0.03, 0.5, 0.4); cue(tA, 'pop', -4);
  SC.quadro_a = {
    noHeadline: () => true,
    back: (T, K, t) => GZ.bg.board(K, t),
    draw(T, K, t) {
      const on = clamp((t - tA) / 0.25);
      // the idea: a bulb drawing itself, lighting up on the key word
      GZ.icon(K, 'bulb', 690, 820 + GZ.bob(t, 2, 4), 1.9, { p: GZ.draw(t, a0 + 0.25, 1.1), on, t, col: on > 0 ? GZ.pal.yellow : GZ.pal.white, fill: on > 0 ? GZ.pal.yellow : null, fillA: 0.22 * on, seed: 4 });
      if (t > tA) GZ.dust(K, 690, 800, t - tA, { r: 170, n: 16, col: GZ.pal.yellow });
      // the key word, written and boxed under it
      if (t > tA - 0.05) GZ.tag(K, cleanWord(kA).toUpperCase().slice(0, 12), 690, 1120, 84, { p: GZ.draw(t, tA - 0.05, 0.6), col: GZ.pal.yellow, box: GZ.pal.white, seed: 9, t });
      // a stick figure that draws itself and points at it
      const st = GZ.stick(K, 270, 1430, 1.05, { t, p: GZ.draw(t, a0, 0.9), armR: lerp(20, 125, GZ.pop(t, a0 + 0.8)), elbowR: 6, point: t > a0 + 1 ? 'R' : null, armL: 22 + Math.sin(t * 2) * 6, mouth: t > tA ? 'wow' : 'smile', brow: t > tA ? 0.7 : 0, mark: t > tA + 0.2 ? '!' : null, hair: 'spiky', seed: 2 });
      if (t > a0 + 1.0) GZ.arrow(K, st.handR[0] + 30, st.handR[1] - 20, 520, 900, { p: GZ.draw(t, a0 + 1.0, 0.45), bend: -60, col: GZ.pal.white, seed: 3, t });
    },
    top: (T, K, t) => GZ.captions(K, t),
  };
  // scene B: one node per clause (icon + key word), linked by arrows as they are said; the newest one is in coloured chalk
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: GZ.keyWord(q.i0, q.i1, { ahead: 0 }) })).filter(q => q.key >= 0).slice(0, 3), icons = ['gear', 'atom', 'star'], pos = [[270, 700], [770, 930], [330, 1210]];
  cls.forEach(q => cue(q.s, 'tick', -6));   // GZ.keyWord skips weak words ("Por eso" → the next real word)
  SC.quadro_b = {
    noHeadline: () => true,
    back: (T, K, t) => GZ.bg.board(K, t),
    draw(T, K, t) {
      cls.forEach((q, i) => {
        if (t < q.s - 0.1) return;
        const [x, y] = pos[i], newest = !cls[i + 1] || t < cls[i + 1].s, col = newest ? GZ.pal.yellow : GZ.pal.white;
        if (i > 0) { const [px, py] = pos[i - 1]; GZ.arrow(K, px + (x > px ? 120 : -120), py + 60, x + (x > px ? -130 : 130), y - 40, { p: GZ.draw(t, q.s - 0.1, 0.4), bend: 50, seed: 20 + i, t }); }
        GZ.icon(K, icons[i], x, y - 40 + GZ.bob(t, i, 3), 1.15, { p: GZ.draw(t, q.s, 0.6), t, rot: t * 40, col, seed: i * 5 });
        GZ.write(K, cleanWord(q.key).slice(0, 12), x, y + 140, 84, { p: GZ.draw(t, q.s + 0.25, 0.5), align: 'center', col, seed: i + 30, t });
      });
      GZ.stick(K, 850, 1500, 0.85, { t, p: GZ.draw(t, b0 + 0.05, 0.8), armR: 150, elbowR: 120, armL: 15, mouth: 'flat', look: [-0.8, -0.5], mark: '?', markCol: GZ.pal.blue, hair: 'curly', seed: 5 });
    },
    top: (T, K, t) => GZ.captions(K, t),
  };
})();
