/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the show: 3 mistakes that kill your battery ═════════════
// abre  [0 → C2]   host walks in waving, holds up 3 fingers · post sign springs up with a phone · battery drains on "matam" → "celular", facepalm
// um    [C2 → C3]  sign 1 drops on ropes: BRILHO · the sun grows as the slider slams to max on "máximo" · host jumps (wow) · big X
// dois  [C3 → C4]  host on the right · easel 2 slides in: CARREGAR · moon on "noite", the plug overheats on "inteira", 7 day ticks on "todo dia" · X
// tres  [C4 → C5]  board 3 flips in: FECHAR APPS · the app icons fly off one per word · facepalm · X · striped wipe
// fecha [C5 → end] three mini signs drop with a check each · the phone springs up and fills to 100% · thumbs up, jump + confetti on "mais"
(() => {
  const P = CP.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_TRES = W_('três', 0, 0.05), T_MAT = W_('matam', 0, 1.1), T_CEL = W_('celular', 0, 2.8);
  const T_BRI = W_('brilho', C2, C2 + 0.8), T_SEM = W_('sempre', C2, C2 + 1.2), T_MAX = W_('máximo', C2, C2 + 2), T_MAXE = wordEnd('máximo', C2, 1, T_MAX + 0.4);
  const T_DEI = W_('deixar', C3, C3 + 0.8), T_CAR = W_('carregando', C3, C3 + 1.3), T_NOI = W_('noite', C3, C3 + 2.1), T_INT = W_('inteira', C3, C3 + 2.5), T_TOD = W_('todo', C3, C3 + 3.1), T_DIA = W_('dia', C3, C3 + 3.7);
  const T_FEC = W_('fechar', C4, C4 + 0.8), T_APP = W_('aplicativos', C4, C4 + 2), T_HOR = W_('hora', C4, C4 + 3);
  const T_COR = W_('corrige', C5, C5 + 0.1), T_ESS = W_('esses', C5, C5 + 0.6), T_TR3 = W_('três', C5, C5 + 1), T_BAT = W_('bateria', C5, C5 + 1.8), T_DUR = W_('dura', C5, C5 + 2.3), T_MAI = W_('mais', C5, C5 + 3);
  const X1 = T_MAXE + 0.08, X2 = wordEnd('dia', C3, 1, T_DIA + 0.3) + 0.06, X3 = wordEnd('hora', C4, 1, T_HOR + 0.3) + 0.06;
  // sounds
  cue(0.02, 'whoosh', -6); cue(0.9, 'pop', -3); cue(T_MAT, 'swoosh', -6); cue(T_CEL, 'thud', -2);
  cue(C2, 'whoosh', -4); cue(T_MAX, 'riser', -6); cue(X1, 'impact');
  cue(C3, 'whoosh', -4); cue(T_NOI, 'shimmer', -6); cue(T_INT, 'swoosh', -6); cue(T_DIA - 0.05, 'tick', -2); cue(X2, 'impact');
  cue(C4, 'whoosh', -4); cue(T_FEC, 'pop', -4); cue(T_APP, 'swoosh', -6); cue(X3, 'impact'); cue(C5 - 0.2, 'whoosh');
  cue(T_COR, 'ding', -4); cue(T_TR3, 'ding', -4); cue(T_BAT, 'riser', -6); cue(T_MAI, 'boom', -4); cue(T_MAI + 0.1, 'shimmer', -4);
  kick(X1 + 0.02, 0.7, 0.8); kick(X2 + 0.02, 0.7, 0.8); kick(X3 + 0.02, 0.7, 0.8); kick(T_MAI + 0.02, 0.8, 0.6);
  const cap = (T, K, t) => CP.captions(K, t);

  // ── abre ──
  const SIGN0 = [770, 930];
  SC.abre = { noHeadline: () => true, top: cap, back(T, K, t) {
    CP.set(K, t, { spot: [400, 900], rug: [330, 520], pattern: 'dots' });
    CP.badge(K, '3', 600, 470, 84, { t, t0: T_TRES + 0.02, fill: P.red });
    CP.stamp(K, 'ERROS', 830, 480, { t, t0: T_TRES + 0.25, size: 60, rot: -8 });
    CP.sign(K, SIGN0[0], SIGN0[1], 420, 640, { t, t0: 0.75, kind: 'post', floorY: 1560, fill: '#fff6e6', content(K, w, h) {
      const lvl = t < T_MAT ? 0.92 : Math.max(0.04, 0.92 - (t - T_MAT) / (T_CEL - T_MAT + 0.2) * 0.88);
      PR.phone(K, w / 2, h / 2 + 10, 0.95, lvl, t, { rot: Math.sin(t * 3) * 2 });
    } });
    if (t > T_CEL) CP.marks.lines(K, 330, 860, 200, t);
    CP.hostAt(K, t, { x: -260, y: 1790, s: 0.95, look: 'leo', keys: [[0, 'wave', { x: 330 }], [T_TRES + 0.05, 'count', { n: 3, at: [600, 470] }], [T_MAT - 0.1, 'point', { at: SIGN0, expr: 'worried' }], [T_CEL, 'facepalm', { sweat: 1 }]] });
  } };

  // ── um ──
  const S1 = [745, 880];
  SC.um = { noHeadline: () => true, top: cap, back(T, K, t) {
    CP.cam(K, t, [[0, 540, 960, 1], [T_MAX, 600, 900, 1.06], [X1 + 0.3, 540, 960, 1]], () => {
      CP.set(K, t, { spot: [700, 860], rug: [280, 480], pattern: 'plus', wall: '#ff9f5a', lampCol: P.blue });
      const lvl = t < T_SEM ? 0.35 : t < T_MAX ? 0.35 + 0.2 * CP.spr(t - T_SEM, 2, 0.5) : 0.55 + 0.45 * Math.min(1.1, CP.spr(t - T_MAX, 2.6, 0.45));
      CP.sign(K, S1[0], S1[1], 560, 640, { t, t0: C2 + 0.05, kind: 'hang', num: '1', title: 'BRILHO', titleSize: 76, content(K, w, h) {
        PR.sun(K, w / 2, h / 2 + 30, 1.05 + 0.25 * (lvl - 0.35), lvl, t);
        PR.slider(K, 70, h - 90, w - 140, Math.min(1, lvl));
        CP.text(K, 'MÁX', w - 70, h - 140, 34, { col: lvl > 0.9 ? P.red : '#9b8f80', align: 'right', w: 900 });
      } });
      CP.stampX(K, S1[0], S1[1] + 40, 1.1, t - X1);
      CP.hostAt(K, t, { x: 255, y: 1790, s: 0.95, look: 'leo', keys: [[C2, 'count', { n: 1, at: [700, 700] }], [T_BRI - 0.05, 'point', { at: [640, 900] }], [T_SEM, 'present', { at: [700, 1050] }], [T_MAX, 'wow'], [X1 + 0.2, 'hips', { expr: 'angry' }]] });
    });
  } };

  // ── dois ──
  const S2 = [370, 840];
  const days = Array.from({ length: 7 }, (_, i) => T_TOD + i * Math.max(0.06, (T_DIA + 0.3 - T_TOD) / 7));
  SC.dois = { noHeadline: () => true, top: cap, back(T, K, t) {
    const night = CP.spr(t - T_NOI, 1.6, 0.8);
    CP.set(K, t, { spot: [380, 860], rug: [790, 480], pattern: 'zig', wall: night > 0.5 ? '#4a4fb8' : '#3fb8c9', lampCol: P.pink });
    CP.sign(K, S2[0], S2[1], 560, 600, { t, t0: C3 + 0.02, kind: 'easel', num: '2', title: 'CARREGAR', titleSize: 70, fill: night > 0.5 ? '#e9e4ff' : P.cream, content(K, w, h) {
      PR.phone(K, w * 0.34, h * 0.56, 0.62, Math.min(1, 0.6 + (t - T_CAR) * 0.4), t, { bolt: t > T_CAR ? 1 : 0 });
      const cx = w * 0.34, cy = h * 0.56 + 170; K.beginPath(); K.moveTo(cx, cy); K.bezierCurveTo(cx + 40, cy + 60, w * 0.7, cy + 40, w * 0.76, h * 0.64); K.lineWidth = 12; K.strokeStyle = P.ink; K.stroke();
      PR.plug(K, w * 0.76, h * 0.56, 0.8, t, t > T_INT);
      if (t > T_NOI) { K.save(); K.globalAlpha = Math.min(1, (t - T_NOI) / 0.2); PR.moon(K, w * 0.72, 200, 0.6 + 0.1 * CP.spr(t - T_NOI, 3, 0.4), t); K.restore(); }
      // 7 day ticks along the bottom
      for (let i = 0; i < 7; i++) { const dx = 60 + i * (w - 120) / 6.6, on = t > days[i];
        CP.rr(K, dx - 26, h - 96, 52, 52, 12); CP.ink(K, on ? P.red : '#fff', 5); if (on) CP.text(K, '✓', dx, h - 70, 40, { col: '#fff' }); }
    } });
    CP.stampX(K, S2[0], S2[1] + 30, 1.05, t - X2);
    CP.hostAt(K, t, { x: 800, y: 1790, s: 0.95, look: 'leo', keys: [[C3, 'count', { n: 2, at: [300, 700] }], [T_DEI, 'point', { at: [300, 820] }], [T_NOI, 'point', { at: [495, 720], expr: 'think' }], [T_INT, 'present', { at: [480, 900], expr: 'worried' }], [T_TOD, 'shrug', { expr: 'worried' }], [X2 + 0.15, 'hips', { expr: 'angry' }]] });
    if (t > T_INT) CP.marks.sweat(K, 940, 860, 1, t);
  } };

  // ── tres ──
  const S3 = [730, 860];
  const closed = Array.from({ length: 9 }, (_, i) => T_FEC + 0.1 + i * (T_HOR + 0.15 - T_FEC) / 9);
  SC.tres = { noHeadline: () => true, top: cap, back(T, K, t) {
    CP.set(K, t, { spot: [740, 860], rug: [290, 480], pattern: 'dots', wall: '#8a5cf6', lampCol: P.yellow });
    CP.sign(K, S3[0], S3[1], 580, 640, { t, t0: C4 + 0.02, kind: 'board', num: '3', title: 'FECHAR APPS', titleSize: 64, edge: P.blue, content(K, w, h) {
      PR.apps(K, w / 2, h / 2 + 50, 1.18, t, closed);
      if (t > T_APP) { const u = Math.min(1, (t - T_APP) / 0.3); K.save(); K.globalAlpha = u; CP.text(K, 'swipe!', w / 2, h - 60, 46, { col: P.purple, w: 900 }); K.restore(); }
    } });
    CP.stampX(K, S3[0], S3[1] + 40, 1.1, t - X3);
    CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: 'leo', keys: [[C4, 'count', { n: 3, at: [700, 700] }], [T_FEC, 'point', { at: [720, 900] }], [T_APP, 'wave', { at: [720, 900] }], [T_HOR, 'facepalm', { expr: 'worried' }], [X3 + 0.15, 'cross', { expr: 'sly' }]] });
    CP.wipe(K, t, C5);
  } };

  // ── fecha ──
  const MINI = [[200, 600, '1'], [540, 560, '2'], [880, 600, '3']], TM = [T_COR, T_ESS, T_TR3];
  SC.fecha = { noHeadline: () => true, top: cap, back(T, K, t) {
    CP.set(K, t, { spot: [540, 900], rug: [300, 480], pattern: 'plus', wall: '#2fc46b', lampCol: P.pink });
    MINI.forEach(([x, y, n], i) => {
      CP.sign(K, x, y, 260, 220, { t, t0: TM[i] - 0.15, kind: 'hang', num: n, fill: '#fff', content(K, w, h) { CP.stampOK(K, w * 0.66, h * 0.56, 0.48, t - TM[i] - 0.1); } });
    });
    CP.sign(K, 770, 1080, 380, 560, { t, t0: T_BAT - 0.2, kind: 'post', floorY: 1600, fill: '#e8fff0', content(K, w, h) {
      const lvl = Math.min(1, 0.1 + 0.9 * Math.min(1, Math.max(0, (t - T_BAT) / (T_MAI - T_BAT))));
      PR.phone(K, w / 2, h / 2 + 10, 0.85, lvl, t, { bolt: lvl < 1 ? 1 : 0, screen: lvl >= 1 ? '#c8ffd9' : '#bfefff' });
    } });
    CP.confetti(K, 540, 1100, t - T_MAI, { n: 80, seed: 3 });
    CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: 'leo', expr: 'happy', keys: [[C5, 'point', { at: [200, 600], expr: 'happy' }], [T_ESS, 'point', { at: [540, 560] }], [T_TR3, 'count', { n: 3, at: [880, 600] }], [T_BAT, 'present', { at: [770, 1050], expr: 'happy' }], [T_DUR, 'thumb', { expr: 'sly' }], [T_MAI, 'wow', { expr: 'happy' }]] });
    CP.wipe(K, t, C5);
  } };
})();
