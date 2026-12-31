/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the notebook format. They prove the kit runs with any script: a skeleton, not a reel. Invent this reel's own
// page (the list, the doodles, the buddy's gag), and cue every stroke on a word (build/word_index.txt).
// Scene space: key content y 560-1500, x 190-1000 (the red margin is at screen x 150). Captions: CD.captions in top(), on the rules.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  CD.flipAt(b0);                                    // the page turns just before scene B
  kick(tA + 0.03, 0.5, 0.4); cue(tA, 'pop', -4);
  SC.pagina_a = {
    noHeadline: () => true,
    back: (T, K, t) => CD.bg.page(K, t),
    draw(T, K, t) {
      // a sticky note slapped on with the key word, held by tape
      const sl = CD.slap(t, tA);
      if (sl.s > 0) {
        CD.sticky(K, 680, 860 + sl.y, 520, 480, { rot: -4 + sl.r, s: sl.s, col: CD.pal.noteY, draw: (k, w, h) => {
          CD.icon(k, 'bulb', w / 2, 190, 1.1, { p: CD.draw(t, tA + 0.1, 0.6), on: clamp((t - tA - 0.6) / 0.3), t, col: CD.pal.blue, seed: 3, tip: false });
          CD.write(k, cleanWord(kA).slice(0, 10), w / 2, 410, 84, { p: CD.draw(t, tA + 0.3, 0.5), align: 'center', col: CD.pal.black, seed: 9, tip: false });
        } });
        if (t > tA + 0.15) CD.tape(K, 680, 620, 220, { rot: 6, col: CD.pal.tape[1], pattern: 'stripes' });
      }
      // the buddy draws itself and waves
      const bd = CD.buddy(K, 320, 1580, 1.3, { t, p: CD.draw(t, a0, 0.9), armR: 150, wave: t > a0 + 0.8 ? 1 : 0, armL: 25, mouth: t > tA ? 'grin' : 'smile', brow: t > tA ? 0.6 : 0, mark: t > tA + 0.2 ? '!' : null, seed: 2 });
      if (t > a0 + 1.1) CD.arrow(K, bd.handR[0] + 40, bd.handR[1] - 40, 420, 1120, { p: CD.draw(t, a0 + 1.1, 0.45), bend: -50, curl: true, seed: 3, t });
      CD.stars(K, 680, 860, 300, { p: CD.draw(t, tA + 0.5, 0.3), rot: t * 20, col: CD.pal.red, tip: false });
    },
    top: (T, K, t) => CD.captions(K, t),
  };
  // scene B: a checklist, one line per clause, ticked as each is said
  const cls = clauses(b0, END).slice(0, 4), R = CD.sceneRule();
  cls.forEach(q => cue(wi(q.key), 'tick', -6));
  SC.pagina_b = {
    noHeadline: () => true,
    back: (T, K, t) => CD.bg.page(K, t),
    draw(T, K, t) {
      CD.todo(K, 210, CD.sceneRuleY(6), cls.map(q => ({ txt: cleanWord(q.key).slice(0, 14), t0: q.s, tick: wi(q.key) + 0.3 })), { t, size: 90, gap: R * 2, strike: false });
      CD.buddy(K, 830, 1600, 1.0, { t, p: CD.draw(t, b0 + 0.1, 0.8), armL: 160, armR: 30, mouth: 'smile', look: [-0.9, -0.6], fill: CD.pal.noteB, hat: 'cap', seed: 5 });
    },
    top: (T, K, t) => CD.captions(K, t),
  };
})();
