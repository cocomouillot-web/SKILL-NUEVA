/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter pages for the magazine-chart format. They prove the kit runs with any script. They are a skeleton: chart THIS reel's
// own numbers (and say where they come from in GR.source). Scene space; the page content lives between y 380 and 1500.
(() => {
  const b0 = CUT_B;
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  kick(tA + 0.05, 0.4, 0.2); cue(tA, 'tick', -4);
  const DATA = [[0, 12], [1, 14], [2, 13], [3, 18], [4, 22], [5, 21], [6, 30], [7, 38]];
  SC.pagina_a = {
    noHeadline: () => true,
    back: (T, K, t) => GR.page(K, t, { section: 'ECONOMIA', page: 12, on: 0 }),
    draw(T, K, t) {
      GR.kicker(K, GR.say('chart') + ' 1', 90, 470, GR.prog(t, 0.1, 0.5));
      GR.headline(K, cleanWord(kA).toUpperCase(), 90, 580, 96, GR.prog(t, 0.2, 0.7));
      const f = GR.frame({ x: 90, y: 760, w: 860, h: 560 }, [0, 7], [0, 40]);
      GR.axes(K, f, GR.prog(t, 0.4, 0.8), { yTicks: [0, 10, 20, 30, 40], xTicks: [0, 1, 2, 3, 4, 5, 6, 7], fx: v => '0' + v });
      const h = GR.line(K, f, DATA, GR.prog(t, 0.8, Math.max(0.8, tA - 0.8), x => x), { area: 0.08 });
      GR.marker(K, f, 7, 38, GR.prog(t, tA, 0.5), { label: '38', t });
      GR.source(K, GR.say('source') + ': dados ilustrativos', 90, 1450, GR.prog(t, 1.0, 0.5));
    },
    top: (T, K, t) => { GR.captions(K, t); GR.turn(K, t, b0); },
  };
  SC.pagina_b = {
    noHeadline: () => true,
    back: (T, K, t) => GR.page(K, t, { section: 'ECONOMIA', page: 13 }),
    draw(T, K, t) {
      const c = clauses(b0, DUR_END()).slice(0, 3);
      GR.kicker(K, GR.say('chart') + ' 2', 90, 470, GR.prog(t, b0 + 0.1, 0.5));
      const f = GR.frame({ x: 120, y: 620, w: 820, h: 620 }, [0.4, 3.6], [0, 100]);
      GR.axes(K, f, GR.prog(t, b0 + 0.1, 0.6), { yTicks: [0, 50, 100] });
      GR.bars(K, f, c.map((q, i) => ({ x: i + 1, v: [30, 55, 90][i], label: cleanWord(q.key).toUpperCase().slice(0, 10), col: i === c.length - 1 ? GR.pal.red : GR.pal.blue })), i => c[i] ? GR.prog(t, c[i].s, 0.7) : 0, { bw: 150 });
      GR.pie(K, 760, 1420, 0, [], 0);
    },
    top: (T, K, t) => GR.captions(K, t),
  };
})();
