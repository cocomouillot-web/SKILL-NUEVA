/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the pop-up book format. They prove the kit runs with any script. They are a skeleton: build this reel's own story.
// Scene space: the wall page stands from the gutter (PB.G = 1180) up to PB.TOP = 470; floor spots are (x, d), d 0 = at the wall .. 1 = front.
// Captions: PB.captions in top(). The page turns by itself at each cut (PB.book with s0/s1).
(() => {
  const b0 = CUT_B, END = DUR_END();
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  cue(0.05, 'swoosh', -6); cue(tA, 'pop', -4);
  SC.pagina_a = {
    noHeadline: () => true,
    back: (T, K, t) => PB.table(K, t, { wood: 'walnut' }),
    draw(T, K, t) {
      PB.book(K, t, { s0: 0, s1: b0, open: true, wall: PB.paint.sky, floor: PB.floor.grass });
      PB.pop(K, 'sun', { t, x: 800, y: 760, s: 0.75, age: t - 0.5, sway: Math.sin(t * 1.4) * 4 });
      PB.pop(K, 'cloud', { t, x: 300 + Math.sin(t * 0.8) * 20, y: 720, s: 0.8, age: t - 0.7 });
      PB.pop(K, 'mountains', { t, x: 540, d: 0.02, s: 1, age: t - 0.45 });
      PB.pop(K, 'tree', { t, x: 230, d: 0.35, s: 0.85, age: t - 0.65 });
      PB.pop(K, 'house', { t, x: 800, d: 0.3, s: 0.8, age: t - 0.8 });
      PB.person(K, { t, x: 540, d: 0.6, s: 0.85, age: t - tA + 0.15, armR: 20 + 60 * PB.prog(t, tA, 0.4), mouth: 'grin', id: 1 });
    },
    top: (T, K, t) => PB.captions(K, t),
  };
  SC.pagina_b = {
    noHeadline: () => true,
    back: (T, K, t) => PB.table(K, t, { wood: 'walnut' }),
    draw(T, K, t) {
      PB.book(K, t, { s0: b0, s1: null, wall: PB.paint.night, floor: PB.floor.grass });
      PB.pop(K, 'moon', { t, x: 760, y: 760, s: 0.9, age: t - b0 - 0.3 });
      const cs = clauses(b0, END).slice(0, 5);
      cs.forEach((q, i) => PB.pop(K, 'star', { t, x: 200 + i * 150, y: 620 + (i % 2) * 90, s: 0.6, age: t - q.s, sway: Math.sin(t * 2 + i) * 6 }));
      PB.pop(K, 'pine', { t, x: 180, d: 0.15, s: 0.9, age: t - b0 - 0.35 });
      PB.pop(K, 'pine', { t, x: 900, d: 0.2, s: 1, age: t - b0 - 0.45 });
      PB.pop(K, 'tent', { t, x: 400, d: 0.45, s: 0.9, age: t - b0 - 0.5 });
      PB.pop(K, 'fire', { t, x: 650, d: 0.7, s: 0.8, age: t - b0 - 0.6, sway: Math.sin(t * 9) * 3 });
      PB.creature(K, { t, kind: 'owl', x: 840, d: 0.65, s: 0.6, age: t - b0 - 0.7 });
    },
    top: (T, K, t) => PB.captions(K, t),
  };
})();
