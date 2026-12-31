/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ one house, one camera tour ═════════════
// all  [0 → cozinha]    whole house, slow push; the lamps light up room by room on "energia"
// R0   [cozinha]        kitchen: mum hops to the fridge on "geladeira", it opens; meter climbs on "trabalha"; 24H badge on "inteiro"
// L1   [banheiro]       bathroom: the shower turns on on "chuveiro", steam; meter hits red on "elétrico"; trophy on "campeão"
// L0   [sala]           living room: dad on the sofa, the TV goes dark with a blinking standby light on "espera"; bolts on "come"
// R1   [quarto]         bedroom: the forgotten charger glows on "carregador" / "esquecido"; badge on "tomada"
// all  [desliga → end]  the teen hops over and pulls the plug, the glow dies; the camera pulls back to the whole house; heart on "agradece"
(() => {
  const P = CM.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_ENE = W_('energia', 0, 2), T_COZ = W_('cozinha', 0, 3.1), T_GEL = W_('geladeira', T_COZ, 4), T_TRA = W_('trabalha', T_COZ, 4.6), T_INT = W_('inteiro', T_COZ, 5.6);
  const T_BAN = W_('banheiro', T_INT, 6.7), T_CHU = W_('chuveiro', T_BAN, 7.6), T_ELE = W_('elétrico', T_BAN, 8.2), T_CAM = W_('campeão', T_BAN, 9.2);
  const T_SAL = W_('sala', T_CAM, 10.3), T_TV = W_('tv', T_SAL, 11), T_ESP = W_('espera', T_SAL, 11.6), T_COM = W_('come', T_SAL, 12.5);
  const T_QUA = W_('quarto', T_COM, 14.2), T_CAR = W_('carregador', T_QUA, 15), T_ESQ = W_('esquecido', T_QUA, 15.6), T_TOM = W_('tomada', T_QUA, 16.4);
  const T_DES = W_('desliga', T_TOM, 17.2), T_AGR = W_('agradece', T_DES, 19.3);
  const KEYS = CM.tour([[0, 'all', 0.92], [0.0, 'all', 1.12, T_COZ - 0.3], [T_COZ - 0.3, 'R0'], [T_BAN - 0.3, 'L1'], [T_SAL - 0.3, 'L0'], [T_QUA - 0.3, 'R1'], [T_DES + 0.45, 'all']]);
  cue(0.05, 'whoosh', -8); cue(T_ENE, 'shimmer', -4);
  [T_COZ, T_BAN, T_SAL, T_QUA].forEach(tt => cue(tt - 0.3, 'swoosh', -4));
  cue(T_GEL, 'pop', -3); cue(T_INT, 'ding', -4); cue(T_CHU, 'swoosh', -6); cue(T_CAM, 'ding'); cue(T_ESP, 'click', -2); cue(T_COM, 'pop', -4);
  cue(T_CAR, 'shimmer', -6); cue(T_TOM, 'pop', -3); cue(T_DES + 0.15, 'stamp'); cue(T_DES + 0.45, 'whoosh', -4); cue(T_AGR, 'ding', -2);
  kick(T_CAM + 0.02, 0.6, 0.5); kick(T_DES + 0.17, 0.7, 0.7);
  const on = (t0, t) => Math.min(1, Math.max(0, (t - t0) / 0.15));
  const T_CASA = W_('casa', 0, 0.9), LT = i => T_CASA + (T_ENE - T_CASA) * [5, 6, 3, 4, 1, 2, 0][i] / 6;   // lamps switch on top to bottom, word by word
  const litAt = i => t => t < LT(i) ? 0.12 : 0.12 + 0.88 * on(LT(i), t);
  for (let i = 0; i < 7; i++) cue(LT(i), 'click', -8);
  const meter = (r, t, v, x) => CM.meter(null || CMk, x || r.x + r.w - 92, r.y + 132, 120, v, { t });
  let CMk = null;   // the ctx is passed through draw()
  const unplug = t => t < T_DES + 0.15 ? 1 : Math.max(0, 1 - CM.spr(t - T_DES - 0.15, 2.2, 0.5));
  const rooms = {
    R0: { wall: 'tiles', col: P.mint, floor: 'check', label: 'COZINHA', lit: litAt(0), draw(K, r, t) { CMk = K;
      PR.counter(K, r.x + 150, r.floorY - 20, 0.9); CM.f.stove(K, r.x + 150, r.floorY - 136, 0.55, { on: t > T_TRA, t });
      const op = t > T_GEL + 0.25 && t < T_INT + 0.4 ? CM.spr(t - T_GEL - 0.25, 2.4, 0.5) : t >= T_INT + 0.4 ? Math.max(0, 1 - (t - T_INT - 0.4) * 4) : 0;
      K.save(); if (t > T_TRA) K.translate(Math.sin(t * 40) * 2.5, 0); CM.f.fridge(K, r.x + r.w - 100, r.floorY - 26, 0.95, { open: op, t }); K.restore(); if (t > T_TRA) CM.steam(K, r.x + 150, r.floorY - 300, 0.9, t);
      const h = CM.hop(t, [[0, r.x + 120, r.floorY - 6], [T_GEL - 0.15, r.x + 270, r.floorY - 6]]);
      CM.doll(K, h.x, h.y, 1, { t, body: P.red, body2: P.white, hair: 'bun', hairCol: '#7a4a2a', skin: 'b', hop: h.hop, rot: h.rot, squash: h.sq, expr: t > T_INT ? 'wow' : 'smile', talk: CM.talk(t, 7, 14) * 0.6 });
      meter(r, t, t < T_TRA ? 0.15 : Math.min(0.62, 0.15 + (t - T_TRA) * 0.6));
      CM.badge(K, '24H', r.x + r.w - 100, r.y + 250, { t, t0: T_INT, col: P.butter, size: 38 });
    } },
    L1: { wall: 'tiles', col: P.sky, floor: 'tiles', label: 'BANHEIRO', lit: litAt(1), draw(K, r, t) { CMk = K;
      CM.f.tub(K, r.x + 150, r.floorY - 20, 0.9, { bubbles: true, t }); CM.f.toilet(K, r.x + r.w - 70, r.floorY - 22, 0.8);
      const sOn = t > T_CHU ? Math.min(1, (t - T_CHU) / 0.2) : 0;
      CM.f.shower(K, r.x + r.w - 210, r.floorY - 22, 0.95, { on: sOn, t });
      CM.doll(K, r.x + r.w - 140, r.floorY - 24, 0.9, { t, body: P.yellow, body2: P.blue, hair: 'curls', hairCol: '#2a1a12', skin: 'd', expr: sOn ? 'happy' : 'smile', talk: CM.talk(t, 15, 22) * 0.6, wave: t > T_CAM ? 1 : 0 });
      meter(r, t, t < T_ELE ? 0.2 + sOn * 0.3 : Math.min(0.97, 0.5 + CM.spr(t - T_ELE, 2.2, 0.4) * 0.47), r.x + 120);
      if (t > T_CAM) { const p = CM.spr(t - T_CAM, 2.6, 0.45); K.save(); K.translate(r.cx - 30, r.y + 210); K.scale(p, p); PR.trophy(K, 0, 0, 0.9, t); K.restore(); }
    } },
    L0: { wall: 'stripes', col: P.butter, floor: 'wood', label: 'SALA', lit: litAt(2), draw(K, r, t) { CMk = K;
      CM.f.frame(K, r.x + 130, r.y + 150, 0.9); CM.f.clock(K, r.cx + 40, r.y + 130, 0.9, { t });
      CM.f.rug(K, r.cx, r.floorY - 12, 1.1);
      CM.f.tv(K, r.x + r.w - 96, r.floorY - 20, 0.75, { on: t < T_ESP ? 1 : 0, standby: t >= T_ESP, t });
      CM.f.sofa(K, r.x + 160, r.floorY - 22, 0.82, { col: P.green });
      CM.doll(K, r.x + 150, r.floorY - 70, 0.85, { t, body: P.blue, body2: P.white, hair: 'short', hairCol: '#3a2a1e', skin: 'c', expr: t > T_COM ? 'wow' : 'smile', talk: CM.talk(t, 23, 31) * 0.6 });
      if (t > T_COM) for (let i = 0; i < 3; i++) { const ph = ((t - T_COM) * 0.8 + i / 3) % 1; CM.bolt(K, r.x + r.w - 96 + (i - 1) * 40, r.floorY - 200 - ph * 140, 0.45 * (1 - ph * 0.5), { t, col: P.yellow }); }
      CM.badge(K, 'EM ESPERA', r.x + r.w - 130, r.y + 230, { t, t0: T_ESP + 0.05, col: '#ffd9d6', size: 32 });
    } },
    R1: { wall: 'flowers', col: P.pink, floor: 'carpet', label: 'QUARTO', lit: litAt(3), draw(K, r, t) { CMk = K;
      CM.f.window(K, r.x + 110, r.y + 170, 0.95, { night: true });
      CM.f.bed(K, r.x + r.w - 150, r.floorY - 22, 0.9, { col: P.lilac });
      const pl = unplug(t), glow = t > T_CAR ? on(T_CAR, t) * pl : 0;
      PR.socket(K, r.cx - 10, r.backY - 140, 0.9, t, pl, glow);
      const h = CM.hop(t, [[0, r.x + r.w - 130, r.floorY - 60], [T_DES - 0.3, r.cx - 60, r.floorY - 8]]);
      CM.doll(K, h.x, h.y, 0.85, { t, body: P.green, body2: P.yellow, hair: 'pigtails', hairCol: '#c0632a', skin: 'a', hop: h.hop, rot: h.rot, squash: h.sq, expr: t > T_ESQ && t < T_DES ? 'wow' : 'happy', talk: CM.talk(t, 32, 46) * 0.6 });
      CM.badge(K, 'ESQUECIDO', r.cx + 100, r.y + 140, { t, t0: T_TOM, col: P.butter, size: 32, rot: 5 });
    } },
    L2: { wall: 'dots', col: P.lilac, floor: 'carpet', floorCol: '#e3b7c8', lit: litAt(4), draw(K, r, t) { CM.f.crib(K, r.x + 140, r.floorY - 22, 0.9); CM.f.shelf(K, r.x + r.w - 90, r.floorY - 22, 0.9); CM.zzz(K, r.x + 150, r.y + 170, 0.9, t); } },
    R2: { wall: 'check', col: P.peach, floor: 'wood', lit: litAt(5), draw(K, r, t) { CM.f.desk(K, r.x + 150, r.floorY - 22, 0.9); CM.f.chair(K, r.x + 230, r.floorY - 20, 0.85, { col: P.red }); CM.f.plant(K, r.x + r.w - 80, r.floorY - 22, 1.0, { t }); CM.f.lamp(K, r.x + r.w - 170, r.floorY - 22, 0.9, { on: litAt(5)(t) }); } },
    A: { wall: 'plain', col: '#efd9b7', lit: litAt(6), draw(K, r, t) { PR.boxes(K, 420, 600, 0.75); CM.f.plant(K, 650, 600, 0.6, { t }); CM.dust(K, { x: 340, y: 400, w: 400, h: 200, cx: 540 }, t); } },
  };
  SC.casa = { noHeadline: () => true, top: (T, K, t) => CM.captions(K, t), back(T, K, t) {
    CM.cam(K, t, KEYS, () => {
      CM.house(K, t, { rooms });
      if (t > T_AGR) { const p = CM.spr(t - T_AGR, 2.6, 0.45); K.save(); K.translate(540, 470); K.scale(p * 2.6, p * 2.6); CM.heart(K, 0, 0, 1, t); K.restore(); }
    });
  } };
})();
