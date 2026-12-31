/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the TV-news format. They prove the kit runs with any script. They are a skeleton: give each beat of THIS
// script its own graphic (a map, a chart, a field report, an icon wall) and its own lower third. Screen coordinates throughout:
// back() = studio under the TV camera, top() = broadcast graphics (bug, captions, lower thirds, ticker). Key content above y 1400.
(() => {
  const a0 = 0, b0 = CUT_B, end = DUR_END();
  const s1 = SENTENCES[0] || { i0: 0, i1: Math.min(6, WORDS.length - 1) };
  const k1 = keyWordIdx(s1.i0, s1.i1), k2 = keyWordIdx(Math.min(s1.i1 + 1, WORDS.length - 1), WORDS.length - 1);
  const head = TJ.words(s1.i0, Math.min(s1.i1, s1.i0 + 4));
  const T_WIN = wi(k1), T_K2 = Math.max(b0 + 0.6, wi(k2));
  cue(T_WIN, 'swoosh', -6); cue(T_K2, 'pop', -4);
  SC.estudio = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      TJ.shot(K, t, [[a0, 'wide'], [Math.min(T_WIN, b0 - 0.6), 'medium']], () => {
        TJ.studio(K, t, { wall: 'globe' });
        const pointing = t > T_WIN ? 1 : 0;
        TJ.anchorDesk(K, t, { look: 'a', gesture: pointing ? 'point' : 'desk', gp: TJ.u.oc((t - T_WIN) / 0.35), side: 1, lookAt: pointing ? [0.8, -0.3] : [0, 0] });
      });
    },
    top(T, K, t) {
      TJ.win(K, t, { x: 600, y: 470, w: 400, h: 300, t0: T_WIN, t1: b0 - 0.3, label: TJ.say('now'), live: true }, (K, x, y, w, h, lt) => {
        TJ.iconTile(K, 'globe', w / 2, h / 2 - 24, 0.75, t);
        TJ.text(K, TJ.upper(cleanWord(k1)), w / 2, h - 24, TJ.fit(K, TJ.upper(cleanWord(k1)), 40, w - 40, 800, 'barlow'), '#ffffff', { fam: 'barlow', w: 800, align: 'center' });
      });
      TJ.overlay(K, t, { breaking: [a0, Math.min(1.3, b0 - 0.4)], lowers: [{ t0: 1.0, t1: b0 - 0.25, tag: 'breaking', title: head, sub: TJ.say('developing') }] }); TJ.sting(K, t, b0);
    },
  };
  SC.grafico = {
    noHeadline: () => true, noChrome: true,
    back(T, K, t) {
      TJ.full(K, t, { t0: b0, title: cleanWord(k2), tag: 'update' }, (K, x, y, w, h, lt) => {
        TJ.map(K, x, y + 40, w, 620, t, { seed: 5, pins: [{ u: 0.55, v: 0.45, t0: T_K2, label: cleanWord(k2) }], zoom: [[b0, 0.5, 0.5, 1], [T_K2, 0.55, 0.45, 1.6]] });
      });
    },
    top(T, K, t) { TJ.overlay(K, t, { lowers: [] }); TJ.sting(K, t, b0); },
  };
})();
