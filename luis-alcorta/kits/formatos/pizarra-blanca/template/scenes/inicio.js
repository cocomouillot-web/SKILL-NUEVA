/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the whiteboard format. They prove the kit runs with any script: a skeleton, not a reel. Invent this explanation's
// own diagram (what is being explained, drawn as a mechanism), and cue every stroke on a word (build/word_index.txt).
// Scene space: key content y 520-1480, x 80-1000. Captions are written by PB.captions in top(), screen y 200-420.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = PB.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  PB.eraseAt(b0);                                   // the felt eraser wipes the board just before scene B
  kick(tA + 0.03, 0.5, 0.4); cue(tA, 'pop', -4);
  SC.lousa_a = {
    noHeadline: () => true,
    back: (T, K, t) => PB.bg.board(K, t),
    draw(T, K, t) {
      const on = clamp((t - tA) / 0.25);
      // the idea: a bulb drawn in black, coloured in yellow and outlined in red on the key word
      PB.icon(K, 'bulb', 700, 820 + PB.bob(t, 2, 5), 2.0, { p: PB.draw(t, a0 + 0.2, 1.0), col: on > 0 ? PB.pal.red : PB.pal.black, fill: on > 0 ? PB.pal.yellow : null, fillA: 0.7 * on, seed: 4 });
      if (on > 0) for (let i = 0; i < 7; i++) { const a = (-160 + i * 23) * Math.PI / 180, r0 = 230, r1 = 230 + 70 * on; PB.line(K, 700 + Math.cos(a) * r0, 770 + Math.sin(a) * r0, 700 + Math.cos(a) * r1, 770 + Math.sin(a) * r1, { col: PB.pal.orange, lw: 10, tip: false, seed: i }); }
      // the key word, written and boxed under it
      if (t > tA - 0.05) PB.label(K, cleanWord(kA).toUpperCase().slice(0, 12), 700, 1160, 92, { p: PB.draw(t, tA - 0.05, 0.7), col: PB.pal.red, seed: 9 });
      // a sticky note held by a magnet slaps in
      PB.note(K, 250, 640, { w: 250, rot: -6, in: PB.pop(t, a0 + 0.5), col: PB.pal.yellow, text: '!', size: 120, p: PB.draw(t, a0 + 0.7, 0.3), magnet: PB.pal.blue });
      // the character draws itself and points at the idea
      PB.guy(K, 270, 1470, 1.0, { t, p: PB.draw(t, a0, 0.9), armR: lerp(14, 128, PB.pop(t, a0 + 0.8)), elbowR: 8, armL: 16 + Math.sin(t * 2) * 6, mouth: t > tA ? 'wow' : 'smile', brow: t > tA ? 0.7 : 0, mark: t > tA + 0.2 ? '!' : null, hair: 'spiky', shirt: PB.pal.blue, seed: 2 });
    },
    top: (T, K, t) => PB.captions(K, t),
  };
  // scene B: one sticky note per clause (key word), linked by marker arrows as they are said; the newest one is red
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: PB.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 3);
  const pos = [[280, 700], [770, 930], [330, 1220]], notes = [PB.pal.yellow, PB.pal.mint, PB.pal.pink];
  cls.forEach(q => cue(q.s, 'pop', -6));
  SC.lousa_b = {
    noHeadline: () => true,
    back: (T, K, t) => PB.bg.board(K, t),
    draw(T, K, t) {
      cls.forEach((q, i) => {
        if (t < q.s - 0.1) return;
        const [x, y] = pos[i], newest = !cls[i + 1] || t < cls[i + 1].s;
        if (i > 0) { const [px, py] = pos[i - 1]; PB.arrow(K, px + (x > px ? 170 : -170), py + 40, x + (x > px ? -190 : 190), y - 40, { p: PB.draw(t, q.s - 0.1, 0.4), bend: 60, seed: 20 + i, col: newest ? PB.pal.red : PB.pal.black }); }
        PB.note(K, x, y + PB.bob(t, i, 3), { w: 330, h: 230, rot: [-5, 4, -3][i], in: PB.pop(t, q.s), col: notes[i], text: cleanWord(q.key).slice(0, 11), size: 62, p: PB.draw(t, q.s + 0.15, 0.5), ink: newest ? PB.pal.red : PB.pal.black, magnet: [PB.pal.red, PB.pal.blue, PB.pal.green][i], seed: i + 30 });
      });
      PB.guy(K, 840, 1500, 0.85, { t, p: PB.draw(t, b0 + 0.05, 0.8), armR: 150, elbowR: 110, armL: 15, mouth: 'flat', look: [-0.8, -0.5], mark: '?', markCol: PB.pal.blue, hair: 'curly', shirt: PB.pal.green, seed: 5 });
    },
    top: (T, K, t) => PB.captions(K, t),
  };
})();
