/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the newspaper format. They prove the kit runs with any script. They are a skeleton: write this reel's own
// edition (headlines in the reel's language, its engravings, its photo, its red marks). Screen space (draw in back()).
// Key content above y 1400 and inside x 60..1020. Captions: JN.captions in top() (a paper slip low on the page).
(() => {
  const b0 = CUT_B, END = DUR_END();
  const iB = Math.max(1, WORDS.findIndex(w => w.s >= b0));
  // headline = the first sentence's content words, two per line, at most three lines, each line stamping on its first word
  const pick = (i0, i1, n) => { const out = []; for (let i = i0; i < i1 && out.length < n; i++) { const w = cleanWord(i); if (/\d/.test(w) || (w.length > 2 && !isStopWord(w))) out.push(i); } return out; };
  const H1 = pick(0, iB, 6), L1 = []; for (let k = 0; k < H1.length; k += 2) L1.push(H1.slice(k, k + 2));
  const H1T = L1.map(g => wi(g[0])); H1T.forEach(tt => cue(tt, 'stamp', -3));
  const key1 = keyWordIdx(0, iB - 1), key2 = keyWordIdx(iB, WORDS.length - 1);
  const T_K2 = wi(key2), T_END = wi(WORDS.length - 1);
  cue(T_K2, 'swoosh', -6); cue(T_END, 'stamp');
  function front(K, t) {
    JN.page(K, t, { seed: 2 });
    const yM = JN.masthead(K, 40, 46, 1000, {});
    JN.kicker(K, uiText('today').toUpperCase(), 540, yM + 50, { box: true, size: 32 });
    const yH = JN.headline(K, L1.map(g => g.map(cleanWord).join(' ').toUpperCase()), 100, yM + 70, { w: 880, size: 150, t, times: H1T });
    JN.rule(K, 40, yH + 6, 1000, 'double');
    const yB = yH + 30;
    JN.columns(K, 40, yB, 250, 1880 - yB, { n: 1, size: 22, seed: 4, drop: cleanWord(0).charAt(0).toUpperCase() });
    JN.columns(K, 790, yB, 250, 1880 - yB, { n: 1, size: 22, seed: 9 });
    K.save(); K.beginPath(); K.rect(310, yB, 460, 520); K.clip();
    JN.ill.building(K, 540, yB + 470, 0.7, { w: 520, h: 360 });
    JN.ill.crowd(K, 310, yB + 560, 460, { s: 0.42, t, arms: t > wi(key1) });
    K.restore(); K.strokeStyle = JN.pal.ink; K.lineWidth = 2; K.strokeRect(310, yB, 460, 520);
    JN.columns(K, 310, yB + 560, 460, 1880 - yB - 560, { n: 2, size: 22, seed: 12 });
    JN.circle(K, 540, yM + 70 + 75, 420, 90, Math.min(1, Math.max(0, (t - wi(key1) - 0.2) / 0.45)), { seed: 2 });
  }
  SC.capa = { noHeadline: () => true, back(T, K, t) {
    JN.desk(K, t);
    JN.cam(K, t, [[0, 540, 960, 1], [0.9, 540, 930, 1.03, 1.4]], () => front(K, t));
    JN.spin(K, t, 0, x => front(x, 0.9), { key: 'front' });
  }, top: (T, K, t) => JN.captions(K, t) };
  const grey = (c, w, h, t) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9a9a9a'); g.addColorStop(1, '#d8d8d8'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.save(); c.translate(0, 0); JN.ill.townRow(c, -20 + Math.sin(t * 0.3) * 10, h * 0.85, w + 40, { seed: 5, dark: 0.7 }); c.restore(); };
  SC.dentro = { noHeadline: () => true, back(T, K, t) {
    JN.desk(K, t);
    JN.cam(K, t, [[b0, 540, 900, 1], [T_K2 - 0.1, 540, 1000, 1.06, 1.0]], () => {
      JN.page(K, t, { seed: 6 });
      JN.headline(K, [cleanWord(key2).toUpperCase()], 100, 120, { w: 880, size: 170, t, times: [T_K2] });
      JN.photo(K, 90, 400, 900, 620, grey, { t, t0: b0 + 0.2, credit: '' });
      JN.columns(K, 40, 1140, 1000, 740, { n: 3, size: 22, seed: 21 });
      JN.stamp(K, cleanWord(key2).toUpperCase(), 760, 960, { t, t0: T_END, size: 76, rot: -10 });
    });
    JN.turn(K, t, b0, x => { JN.desk(x, b0); JN.cam(x, b0, [[0, 540, 930, 1.03]], () => front(x, b0 - 1e-3)); }, { key: 'turn1' });
  }, top: (T, K, t) => JN.captions(K, t) };
})();
