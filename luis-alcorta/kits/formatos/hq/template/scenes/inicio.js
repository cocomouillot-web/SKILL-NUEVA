/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the comic format. They prove the kit runs with any script. They are a skeleton: write this reel's own pages,
// cast and sound effects. Screen space (draw in back()). Key content above y 1400 and inside x 60..1020. Captions: HQ.captions in top().
(() => {
  const b0 = CUT_B, END = DUR_END();
  const kw = keyWordIdx(0, Math.max(0, WORDS.findIndex(w => w.s >= b0) - 1));
  const T_K = wi(kw);
  cue(T_K, 'impact'); cue(0.05, 'whoosh', -6);
  // page 1: a slanted two-panel splash
  const P1 = HQ.grid('tilt', { y0: 360, y1: 1880, split: 0.48 });
  const page1 = (K, t) => {
    HQ.page(K, t);
    HQ.panel(K, P1[0], { t, t0: 0, from: 'left', bg: HQ.pal.yellow, content(K, r) {
      HQ.bg.burst(K, r, t, { a: HQ.pal.yellow, b: HQ.pal.orange, cy: r.y + r.h * 0.55 });
      HQ.title(K, [cleanWord(kw)], 540, r.y + r.h * 0.6, { t, t0: 0.1, size: 170, rot: -6 });
    } });
    HQ.panel(K, P1[1], { t, t0: 0.25, from: 'right', bg: HQ.pal.cyan, content(K, r) {
      HQ.bg.speed(K, r, t, { ang: -0.3, col: 'rgba(255,255,255,0.6)' });
      const a = HQ.char(K, 380, r.y + r.h + 360, 1.25, { look: 'ana', t, expr: t > T_K ? 'shock' : 'happy', pose: t > T_K ? 'shock' : 'wave', talk: HQ.talk(t, 0, kw) });
      HQ.balloon(K, cleanWord(Math.max(0, kw - 1)) + ' ' + cleanWord(kw) + '?!', 790, r.y + 230, { t, t0: T_K, kind: 'shout', tail: a.mouth, size: 54, em: [cleanWord(kw)] });
    } });
    HQ.sfx(K, 'TCHAN', 820, 560, { t, t0: T_K + 0.05, size: 120, rot: 10 });
  };
  SC.capa = { noHeadline: () => true, back: (T, K, t) => page1(K, t), top: (T, K, t) => HQ.captions(K, t) };
  // page 2: three panels, one per clause, each a character saying the clause's key word
  const CL = clauses(b0, END).slice(0, 3), P2 = HQ.grid('three', { y0: 360, y1: 1880 });
  const looks = ['beto', 'dra', 'vovo'], bgs = [HQ.pal.pink, HQ.pal.greenL, HQ.pal.blueL];
  CL.forEach((q, i) => cue(q.s, i ? 'pop' : 'swoosh', -4));
  SC.pagina = { noHeadline: () => true, back(T, K, t) {
    HQ.page(K, t);
    CL.forEach((q, i) => HQ.panel(K, P2[i], { t, t0: Math.max(b0 + 0.05, q.s - 0.2), from: i === 0 ? 'top' : i === 1 ? 'left' : 'right', bg: bgs[i], fx: 'dots', content(K, r) {
      const big = i === 0, x = r.x + r.w * (big ? 0.3 : 0.5), s = big ? 1.1 : 0.85;
      const a = HQ.char(K, x, r.y + r.h + (big ? 330 : 300), s, { look: looks[i], t, seed: i, expr: t > wi(q.key) ? 'happy' : 'neutral', pose: t > wi(q.key) ? 'point' : 'idle', talk: HQ.talk(t, q.i0, q.i1) });
      HQ.balloon(K, cleanWord(q.key), big ? r.x + r.w * 0.7 : r.x + r.w * 0.5, r.y + 120, { t, t0: wi(q.key), tail: a.mouth, size: big ? 56 : 44 });
    } }));
    HQ.turn(K, t, b0, x => page1(x, b0 - 0.02));
  }, top: (T, K, t) => HQ.captions(K, t) };
})();
