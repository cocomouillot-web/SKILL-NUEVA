/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the manga format. They prove the kit runs with any script: a skeleton, not a reel.
// Act this script out on its own page (a reaction, a sound effect or a balloon on each stressed word). Scene space: panels x 40-1040, y 280-1880.
(() => {
  const b0 = CUT_B, END = DUR_END();
  const kA0 = MA.keyWord(0, Math.min(8, WORDS.length - 1)), kA = kA0 >= 0 ? kA0 : keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = Math.min(wi(kA), b0 - 0.6);
  MA.flipAt(b0); cue(tA, 'thud', -4); kick(tA + 0.03, 0.8, 0.5);
  const [pA1, pA2] = MA.layout('two');
  SC.pagina_a = {
    noHeadline: () => true,
    back: (T, K, t) => MA.bg.page(K, t),
    draw(T, K, t) {
      MA.panel(K, pA1, { p: MA.pop(t, 0), t, tone: 0.25, toneGrad: [280, 1000], draw: K => MA.face(K, 540, 930, 0.95, { t, expr: t < tA ? 'calm' : 'shock', hair: 'spiky' }) });
      MA.panel(K, pA2, { p: MA.pop(t, tA - 0.15), from: 'right', t, focus: [540, 1500], draw: K => { MA.burst(K, 540, 1500, 300, { p: MA.slam(t, tA), t }); MA.sfx(K, 540, 1500, 'DON!', { p: MA.draw(t, tA, 0.3), size: 200, t }); } });
    },
    top: (T, K, t) => MA.captions(K, t),
  };
  // scene B: one panel per clause, each slammed in on its key word
  const cls = clauses(b0, END).map(q => Object.assign({}, q, { key: MA.keyWord(q.i0, q.i1, 0) })).filter(q => q.key >= 0).slice(0, 3);
  cls.forEach(q => cue(wi(q.key), 'pop', -6));
  const P3 = MA.layout('three'), ex = ['tired', 'smile', 'grin'];
  SC.pagina_b = {
    noHeadline: () => true,
    back: (T, K, t) => MA.bg.page(K, t),
    draw(T, K, t) {
      if (!cls.length) MA.panel(K, MA.layout('full')[0], { p: 1, t, focus: [540, 1100], draw: K => MA.face(K, 540, 1500, 1.2, { t, expr: 'smile', hair: 'bob' }) });
      cls.forEach((q, i) => { const Q = P3[i], cx = Q.reduce((a, p) => a + p[0] / 4, 0), cy = Q.reduce((a, p) => a + p[1] / 4, 0);
        MA.panel(K, Q, { p: MA.pop(t, wi(q.key) - 0.1), from: ['zoom', 'left', 'right'][i], t, tone: i === 1 ? 0.2 : 0, speed: i === 2 ? 90 : null, draw: K => MA.face(K, cx, cy + (i ? 300 : 240), i ? 0.7 : 0.75, { t, expr: ex[i], hair: ['spiky', 'bob', 'short'][i] }) }); });
    },
    top: (T, K, t) => MA.captions(K, t),
  };
})();
