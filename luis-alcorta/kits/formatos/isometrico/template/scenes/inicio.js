/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter dioramas for the isometric format. They prove the kit runs with any script. They are a skeleton: build THIS reel's own
// place (an office, a street, a small factory...) piece by piece on its words. Scene space; the diorama sits around y 700-1450.
(() => {
  const b0 = CUT_B;
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  kick(tA + 0.05, 0.5, 0.3); cue(tA, 'thud', -3);
  const c2 = clauses(b0, DUR_END()).slice(0, 3);
  for (const q of c2) cue(q.s, 'pop', -4);
  const ROAD = [[-2.9, 0.6], [2.9, 0.6]];
  SC.iso_a = {
    noHeadline: () => true,
    back: (T, K, t) => IS.bg(K, t),
    draw(T, K, t) {
      const tr = IS.turn(t, 0, b0, { first: true });
      IS.view({ yaw: 45 + tr.yaw + Math.sin(t * 0.4) * 2, s: 124 * tr.k, cy: 940 }); K.save(); K.globalAlpha *= tr.a;
      IS.begin(K);
      IS.slab(-3.5, -3, 7, 6, { in: IS.inP(t, 0.05, 0.5) });
      IS.floor(-3.5, 0.2, 7, 0.8, IS.pal.road, { in: IS.prog(t, 0.3, 0.5), from: 'x' });
      IS.path(ROAD, '#ffffff', { w: 0.06, dash: [0.3, 0.3], p: IS.prog(t, 0.4, 0.6) });
      IS.box(-2.6, -2.4, 0, 2.2, 1.8, 2.4, IS.pal.lilac, { in: IS.inP(t, 0.3, 0.6), grid: { rows: 4, cols: 3, faces: ['+x', '-y'], lit: (r, c) => (t > tA && (r + c) % 2 === 0) ? 1 : 0 } });
      IS.house(0.6, -2.2, { in: IS.inP(t, 0.55, 0.6), col: IS.pal.peach });
      IS.tree(2.6, -1.6, { in: IS.inP(t, 0.7, 0.4) }); IS.tree(2.9, 1.9, { in: IS.inP(t, 0.8, 0.4) }); IS.tree(-2.8, 2.0, { in: IS.inP(t, 0.85, 0.4) });
      const v = IS.walk(ROAD, t, 1.4, { t0: 0.6 }); IS.vehicle(v.x, v.y, { kind: 'van', dir: 0, col: IS.pal.coral, in: IS.inP(t, 0.6, 0.5) });
      const w = IS.walk([[-1, 1.6], [2, 1.6]], t, 0.5, { loop: false, t0: 0.9 }); IS.person(w.x, w.y, { t, walk: w.moving ? 1 : 0, col: IS.pal.sky, in: IS.inP(t, 0.9, 0.4) });
      IS.label(-1.5, -1.5, 2.4, cleanWord(kA).toUpperCase().slice(0, 14), IS.prog(t, tA, 0.5), { col: IS.pal.coral });
      IS.ring(-1.5, -1.5, 0, IS.inP(t, tA, 0.8), { r: 1.8 });
      IS.end(K); K.restore();
    },
    top: (T, K, t) => IS.captions(K, t),
  };
  SC.iso_b = {
    noHeadline: () => true,
    back: (T, K, t) => IS.bg(K, t),
    draw(T, K, t) {
      const tr = IS.turn(t, b0, DUR_END() + 1, { last: true });
      IS.view({ yaw: 45 + tr.yaw + Math.sin(t * 0.4) * 2, s: 132 * tr.k, cy: 940 }); K.save(); K.globalAlpha *= tr.a;
      IS.begin(K);
      IS.slab(-3, -3, 6, 6, {});
      IS.path([[-2.4, 2.2], [-2.4, -2.2], [2.4, -2.2]], IS.pal.grey, { w: 0.5, cap: 'butt' });
      IS.flow([[-2.4, 2.2], [-2.4, -2.2], [2.4, -2.2]], t, { n: 7, speed: 1.1, box: true, col: IS.pal.peach });
      c2.forEach((q, i) => {
        const p = IS.inP(t, q.s, 0.6), h = [1.2, 1.8, 2.6][i] || 1.4;
        IS.box(-0.8 + i * 1.3, 0.2, 0, 1, 1, h, [IS.pal.mint, IS.pal.butter, IS.pal.coral][i], { in: p, how: 'grow' });
        IS.label(-0.3 + i * 1.3, 0.7, h, cleanWord(q.key).toUpperCase().slice(0, 12), IS.prog(t, q.s + 0.15, 0.5), { col: [IS.pal.mint, IS.pal.butter, IS.pal.coral][i], h: 70, size: 30 });
      });
      for (let i = 0; i < 3; i++) { const w = IS.walk([[1.8, 0.8 + i * 0.5], [1.8, 2.4], [-1.6, 2.4], [-1.6, 0.8 + i * 0.5]], t, 0.6, { t0: i * 1.3 }); IS.person(w.x, w.y, { t, walk: 1, ph: i, id: i, col: [IS.pal.lilac, IS.pal.sky, IS.pal.rose][i] }); }
      IS.end(K); K.restore();
    },
    top: (T, K, t) => IS.captions(K, t),
  };
})();
