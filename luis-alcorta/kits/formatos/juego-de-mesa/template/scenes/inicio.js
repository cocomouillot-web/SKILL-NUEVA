/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scenes for the board-game format. They prove the kit runs with any script; they are a skeleton: give this reel its own
// squares (icons + labels from the script), its own cards and its own moves. Captions: JM.captions + JM.sweeps in top().
(() => {
  const b0 = CUT_B, END = DUR_END();
  const iB = Math.max(1, WORDS.findIndex(w => w.s >= b0)), s0 = SENTENCES.length ? SENTENCES[0].i1 : iB - 1, kw = keyWordIdx(0, Math.max(0, Math.min(iB - 1, s0))), T_K = wi(kw);
  // beats after the cut: content words at least 1 s apart (up to 5); each one moves the pawn 3 squares onto a square named after it
  const BT = []; for (let i = iB; i < WORDS.length && BT.length < 5; i++) { const w = WORDS[i]; if (w.s > END - 0.6 || isStopWord(w.w) || cleanWord(i).length < 4) continue; if (BT.length && w.s - BT[BT.length - 1].s < 1.0) continue; BT.push({ key: i, s: w.s }); }
  const ICONS = ['star', 'bolt', 'heart', 'coin', 'flag'], tiles = [];
  BT.forEach((q, k) => { q.sq = 3 * (k + 1); q.t0 = Math.max(b0 + 0.1, q.s - 0.5); tiles[q.sq] = { icon: ICONS[k], label: cleanWord(q.key).toUpperCase().slice(0, 12) }; });
  const B = JM.board({ path: JM.snake({ cols: 4, rows: 6 }), tiles });
  const moves = [[0.55, 0, 0]].concat(BT.map((q, k) => [q.t0, 3 * k, 3 * (k + 1)]));
  const lit = {}; BT.forEach(q => { lit[q.sq] = q.t0 + 0.9; });
  cue(0.05, 'swoosh', -4); cue(0.6, 'thud', -2); cue(T_K, 'pop'); cue(b0, 'whoosh', -4);
  BT.forEach(q => { cue(q.t0 - 0.3, 'tick', -4); cue(q.t0 + 0.9, 'ding', -4); });
  JM.kick(T_K + 0.05, 0.6);
  const pawn = t => JM.walk(t, B, moves);
  const world = (K, t, cam) => {
    JM.view(K, cam, () => {
      JM.table(K); JM.drawBoard(K, B, t, { lit });
      const p = pawn(t), st = JM.tile(B, 0);
      JM.layer(K, [
        { y: st.y - 30, draw: () => JM.pawn(K, st.x - 46, st.y - 30, { col: JM.pal.blue, s: 0.8, t, seed: 2 }) },
        { y: st.y + 40, draw: () => JM.pawn(K, st.x + 50, st.y + 40, { col: JM.pal.yellow, s: 0.8, t, seed: 3 }) },
        { y: p.y, draw: () => JM.pawn(K, p.x, p.y, { col: JM.pal.red, lift: t < 0.55 ? 600 * (1 - JM.eo(t / 0.55)) + p.lift : p.lift, squash: p.squash, t, mood: p.hopping ? 'shock' : 'happy' }) },
      ]);
      BT.forEach(q => { const tp = JM.tile(B, q.sq); JM.pop(K, '+3', tp.x, tp.y, { t, t0: q.t0 + 0.9, col: JM.pal.green }); });
      const d = BT.length ? BT[BT.length - 1] : null;
      BT.forEach((q, k) => { const tp = JM.tile(B, q.sq - 3); if (t > q.t0 - 0.4 && t < (BT[k + 1] ? BT[k + 1].t0 - 0.4 : END + 1)) JM.die(K, tp.x + 150, tp.y + 60, { t, t0: q.t0 - 0.4, dur: 0.4, v: 3, s: 0.9, seed: k + 2, from: [tp.x + 600, tp.y + 200] }); });
    });
    JM.light(K);
  };
  const top = (T, K, t) => { JM.captions(K, t); JM.sweeps(K, t); };
  // 1 · the whole board, a die lands, the pawn drops onto the start, the camera leans in; the hook's key word turns up on a card
  SC.abre = { noHeadline: () => true, top, back(T, K, t) {
    const st = JM.tile(B, 0);
    world(K, t, JM.cam(t, [[0, 0, 0, 0, 0.92], [0.5, Math.max(0.6, b0 - 0.8), st.x + 120, st.y - 220, 1.35]]));
    JM.die(K, 300, 1500, { t, t0: 0.02, v: 6, s: 1.2, from: [1300, 1700] });
    JM.card(K, 600, 1180, { t, t0: T_K - 0.45, flip: T_K, w: 400, h: 560, rot: 6, title: cleanWord(kw), icon: 'star', col: JM.pal.purple, out: b0 - 0.35 });
  } };
  // 2 · one stretch per beat: the die rolls a 3, the pawn hops 3 squares onto the square named after the word, it lights up, +3
  SC.jogo = { noHeadline: () => true, top, back(T, K, t) { const p = pawn(t); world(K, t, JM.follow(t, p, 1.45, { dy: -120 })); } };
})();
