/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the pencil sketchbook format. They prove the kit runs with any script: a skeleton, not a reel.
// Invent this script's own drawing (what is being said, drawn as a study that builds up), cue every stroke on a word.
// Scene space: key content y 520-1480, x 80-1000. Captions: LB.captions in top(), screen y 210-430.
(() => {
  const a0 = 0, b0 = CUT_B, END = DUR_END();
  const kA0 = LB.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  LB.eraseAt(b0);
  kick(tA + 0.03, 0.4, 0.3); cue(tA, 'pop', -6);
  SC.esboco_a = {
    noHeadline: () => true,
    back: (T, K, t) => LB.bg.page(K, t),
    draw(T, K, t) {
      // a study page: a sphere and a box drawn with construction lines, then the key word circled in red
      LB.sphere(K, 330, 820, 150, { p: LB.draw(t, a0 + 0.1, 1.2), seed: 3 });
      LB.cube(K, 700, 1000, 1.5, { p: LB.draw(t, a0 + 0.7, 1.3), seed: 4 });
      if (t > tA - 0.05) { LB.write(K, cleanWord(kA).slice(0, 12), 540, 1290, 96, { p: LB.draw(t, tA - 0.05, 0.6), align: 'center', col: LB.pal.red, seed: 9 }); LB.underline(K, 540 - LB.measure(cleanWord(kA).slice(0, 12), 96) / 2, 1312, LB.measure(cleanWord(kA).slice(0, 12), 96), { p: LB.draw(t, tA + 0.5, 0.3) }); }
      LB.note(K, 'estudo nº 1', 150, 610, 44, { p: LB.draw(t, a0 + 0.3, 0.5) });
      LB.tape(K, 870, 600, 160, 12);
    },
    top: (T, K, t) => LB.captions(K, t),
  };
  // scene B: the mannequin is built part by part on the clauses' key words, then shaded
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: LB.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 4);
  const tk = i => cls[i] ? wi(cls[i].key) : b0 + 0.4 + i * 0.6;
  cls.forEach(q => cue(wi(q.key), 'tick', -8));
  SC.esboco_b = {
    noHeadline: () => true,
    back: (T, K, t) => LB.bg.page(K, t),
    draw(T, K, t) {
      LB.mannequin(K, 540, 1450, 1.6, { t, pp: { head: LB.draw(t, b0 + 0.05, 0.6), torso: LB.draw(t, tk(1) - 0.2, 0.7), arms: LB.draw(t, tk(2) - 0.2, 0.8), legs: LB.draw(t, tk(3) - 0.2, 0.8) }, armL: 30, armR: 120 + Math.sin(t * 2) * 6, elbowR: 30, legL: 10, legR: 6, seed: 5 });
      cls.forEach((q, i) => LB.note(K, cleanWord(q.key).toLowerCase().slice(0, 12), i % 2 ? 860 : 220, 700 + i * 160, 46, { p: LB.draw(t, wi(q.key), 0.4), align: 'center', col: i === cls.length - 1 ? LB.pal.red : LB.pal.soft }));
    },
    top: (T, K, t) => LB.captions(K, t),
  };
})();
