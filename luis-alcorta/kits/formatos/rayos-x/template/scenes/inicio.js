/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the X-ray format. They prove the kit runs with any script. They are a skeleton: draw THIS reel's own object,
// once as it looks (solid) and once as what is inside (xray). Scene space; key content between y 480 and 1450. Captions: XR.captions in top().
(() => {
  const b0 = CUT_B;
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  kick(tA + 0.05, 0.5, 0.3); cue(tA, 'shimmer', -4);
  // a generic gadget: a rounded slab with a battery, a board and a speaker coil (replace with the reel's own object)
  const solid = K => {
    const g = K.createLinearGradient(300, 0, 780, 0); g.addColorStop(0, '#cfd8de'); g.addColorStop(0.5, '#f1f5f7'); g.addColorStop(1, '#b9c4cc');
    K.fillStyle = g; K.beginPath(); K.roundRect(320, 560, 440, 820, 70); K.fill(); K.fillStyle = '#263241'; K.beginPath(); K.roundRect(352, 600, 376, 520, 40); K.fill();
    K.fillStyle = '#ff8f5a'; K.beginPath(); K.arc(540, 1250, 46, 0, Math.PI * 2); K.fill();
  };
  const xray = (X, t) => {
    XR.rr(X, 320, 560, 440, 820, 70, 0.25); XR.cell(X, 380, 700, 150, 380, 0.75, { acc: t > tA ? 1 : 0 }); XR.board(X, 560, 640, 150, 300, 3, 0.6);
    XR.coil(X, 540, 1250, 60, 60, 6, 0.7); XR.wire(X, [[455, 700], [455, 660], [600, 660]], 0.7); XR.flow(X, [[455, 1080], [455, 660], [620, 660], [620, 640]], t, { r: 5 });
  };
  SC.raio_a = {
    noHeadline: () => true,
    back: (T, K, t) => XR.bg(K, t, { title: cleanWord(kA).toUpperCase(), code: 'RX-0001', on: 0 }),
    draw(T, K, t) {
      XR.scan(K, t, XR.band(t, 0.3, Math.max(1.2, b0 - 0.6), 420, 1500, 300), solid, xray);
      XR.label(K, 455, 900, 170, 760, cleanWord(kA).toUpperCase().slice(0, 12), XR.prog(t, tA, 0.6), { acc: true, t });
    },
    top: (T, K, t) => { XR.captions(K, t); XR.flash(K, t, b0); },
  };
  SC.raio_b = {
    noHeadline: () => true,
    back: (T, K, t) => XR.bg(K, t, { title: cleanWord(kA).toUpperCase(), code: 'RX-0001' }),
    draw(T, K, t) {
      XR.scan(K, t, { type: 'full' }, solid, xray);
      const c = clauses(b0, DUR_END()).slice(0, 3);
      c.forEach((q, i) => XR.label(K, [455, 635, 540][i], [900, 780, 1250][i], i % 2 ? 860 : 160, 640 + i * 260, cleanWord(q.key).toUpperCase().slice(0, 12), XR.prog(t, q.s, 0.6), { acc: i === c.length - 1 && t > q.s, n: i + 1, t, side: i % 2 ? -1 : 1 }));
      XR.reticle(K, 540, 1250, 110, t, XR.prog(t, b0 + 0.3, 0.5));
    },
    top: (T, K, t) => { XR.captions(K, t); XR.flash(K, t, b0); },
  };
})();
