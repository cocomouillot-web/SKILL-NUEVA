/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Starter scene for the dollhouse format. It proves the kit runs with any script; it is a skeleton: furnish the rooms this story
// needs, give each room its own props and dolls, and cue the camera tour on the words. Screen space; captions: CM.captions in top().
(() => {
  const P = CM.pal, END = DUR_END();
  // one room per sentence (up to 4), in this order; the camera starts on the whole house and comes back to it at the end
  const ORDER = ['R0', 'L1', 'L0', 'R1'], ST = SENTENCES.slice(0, 5);
  const stops = ST.slice(1, 5).map((s, i) => [s.s - 0.3, ORDER[i]]);
  const KEYS = CM.tour([[0, 'all', 0.94], [0.02, 'all']].concat(stops).concat([[Math.max(END - 1.6, (stops.length ? stops[stops.length - 1][0] : 0) + 1.2), 'all']]));
  stops.forEach(([tt]) => cue(tt, 'swoosh', -6)); cue(0.05, 'whoosh', -8);
  const keyAt = id => { const k = stops.findIndex(s => s[1] === id); return k < 0 ? null : ST[k + 1]; };
  const dolly = (id, look) => (K, r, t) => {
    const s = keyAt(id), kw = s ? keyWordIdx(s.i0, s.i1) : -1, T_K = kw >= 0 ? wi(kw) : 1e9;
    const h = CM.hop(t, [[0, r.x + 110, r.floorY - 8], [T_K - 0.2, r.cx + 40, r.floorY - 8]]);
    CM.doll(K, h.x, h.y, 0.95, Object.assign({ t, hop: h.hop, rot: h.rot, squash: h.sq, expr: t > T_K ? 'wow' : 'smile', talk: s ? CM.talk(t, s.i0, s.i1) * 0.6 : 0 }, look));
    if (kw >= 0) CM.badge(K, cleanWord(kw).toUpperCase(), r.x + r.w * 0.3, r.y + 140, { t, t0: T_K, col: P.butter, size: 32 });
  };
  const rooms = {
    R0: { wall: 'tiles', col: P.mint, floor: 'check', draw: (K, r, t) => { CM.f.fridge(K, r.x + r.w - 90, r.floorY - 24, 0.9, { t }); CM.f.stove(K, r.x + 110, r.floorY - 24, 0.8, { t }); dolly('R0', { body: P.red, hair: 'bun' })(K, r, t); } },
    L1: { wall: 'tiles', col: P.sky, floor: 'tiles', draw: (K, r, t) => { CM.f.tub(K, r.x + 150, r.floorY - 20, 0.85, { bubbles: true, t }); dolly('L1', { body: P.yellow, hair: 'curls', skin: 'd', hairCol: '#2a1a12' })(K, r, t); } },
    L0: { wall: 'stripes', col: P.butter, draw: (K, r, t) => { CM.f.sofa(K, r.x + 150, r.floorY - 22, 0.8); CM.f.tv(K, r.x + r.w - 90, r.floorY - 20, 0.7, { t }); dolly('L0', { body: P.blue, hair: 'short', skin: 'c' })(K, r, t); } },
    R1: { wall: 'flowers', col: P.pink, floor: 'carpet', draw: (K, r, t) => { CM.f.bed(K, r.x + r.w - 150, r.floorY - 22, 0.85); CM.f.window(K, r.x + 110, r.y + 170, 0.9, { night: true }); dolly('R1', { body: P.green, hair: 'pigtails', hairCol: '#c0632a' })(K, r, t); } },
    L2: { wall: 'dots', col: P.lilac, floor: 'carpet', floorCol: '#e3b7c8', draw: (K, r, t) => { CM.f.crib(K, r.x + 140, r.floorY - 22, 0.9); CM.f.shelf(K, r.x + r.w - 90, r.floorY - 22, 0.9); } },
    R2: { wall: 'check', col: P.peach, draw: (K, r, t) => { CM.f.desk(K, r.x + 150, r.floorY - 22, 0.9); CM.f.plant(K, r.x + r.w - 80, r.floorY - 22, 1, { t }); } },
  };
  SC.casa = { noHeadline: () => true, top: (T, K, t) => CM.captions(K, t), back(T, K, t) { CM.cam(K, t, KEYS, () => CM.house(K, t, { rooms })); } };
})();
