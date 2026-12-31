/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the short: the people paid to wake others up ═════════════
// rua     [0 → C2]   night street, the moon snores, houses breathe · the bean walks in with his long pole, tips his hat on "paga",
//                    raises the pole on "acordar" · music notes
// janela  [C2 → C3]  big house: the pole knocks on "batiam" and "janelas" (TOC! TOC!), shutters burst open, the kettle in a nightcap
//                    pops out furious · the pole telescopes on "compridas"
// relogio [C3 → C4]  iris in · sunny hills · the alarm clock marches in on "relógio", rings on "toca" (TRIIIM!) · the bean jumps out of
//                    his skin, money bag flies off on "emprego", a rain cloud follows him on "sumiu"
// quarto  [C4 → end] bedroom at night · clock rings on the nightstand · the kettle's glove slaps it on "soneca" · points at you on "você"
(() => {
  const P = D30.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const T_DES = W_('despertador', 0, 1.4), T_PAG = W_('paga', 0, 3), T_ACO = W_('acordar', 0, 4);
  const T_BAT = W_('batiam', C2, C2 + 0.4), T_JAN = W_('janelas', C2, C2 + 1.1), T_VAR = W_('varas', C2, C2 + 1.9), T_COM = W_('compridas', C2, C2 + 2.3);
  const T_REL = W_('relógio', C3, C3 + 1), T_TOC = W_('toca', C3, C3 + 1.8), T_EMP = W_('emprego', C3, C3 + 3.2), T_SUM = W_('sumiu', C3, C3 + 3.7);
  const T_APE = W_('aperta', C4, C4 + 0.8), T_SON = W_('soneca', C4, C4 + 1.5), T_VOC = W_('você', C4, C4 + 2.2);
  cue(0.05, 'whoosh', -8); cue(T_PAG, 'pop', -4); cue(T_ACO, 'swoosh', -6);
  cue(T_BAT, 'thud'); cue(T_JAN, 'thud'); cue(T_JAN + 0.25, 'impact', -4); cue(T_COM, 'swoosh', -4);
  cue(C3 - 0.4, 'whoosh', -4); cue(T_REL, 'pop', -4); cue(T_TOC, 'ding'); cue(T_TOC + 0.3, 'boom', -6); cue(T_SUM, 'thud', -4);
  cue(C4, 'whoosh', -6); cue(C4 + 0.2, 'ding', -4); cue(T_SON, 'stamp'); cue(T_VOC, 'pop', -2);
  kick(T_JAN + 0.25, 0.7, 0.9); kick(T_TOC + 0.05, 0.9, 1); kick(T_SON + 0.02, 0.8, 0.8);
  const top = (T, K, t) => D30.top(K, t);
  const wv = (K, t, fn) => { const [dx, dy] = D30.weave(t); K.save(); K.translate(dx, dy); fn(); K.restore(); };

  // ── rua ──
  SC.rua = { noHeadline: () => true, top, back(T, K, t) { wv(K, t, () => {
    D30.bg.street(K, t, { night: true });
    D30.house(K, 250, 1390, 0.85, t, { win: 0, ph: 0.2 }); D30.house(K, 870, 1390, 0.75, t, { win: 0, ph: 0.6 });
    D30.marks.zzz(K, 300, 950, 1, t); D30.marks.zzz(K, 900, 1010, 0.8, t + 0.7);
    const tq = D30.tq(t), walkEnd = T_PAG - 0.1, wx = t < walkEnd ? -200 + (560 + 200) * (t / walkEnd) : 560;
    const pose = t < walkEnd ? 'walk' : t < T_ACO ? 'idle' : 'hold';
    const tip = t > T_PAG && t < T_PAG + 0.6 ? -25 * Math.sin((t - T_PAG) / 0.6 * Math.PI) : 0;
    const a = D30.char(K, 'bean', wx, 1640, 0.92, { t, pose, expr: 'happy', talk: 0, hatTip: tip, arms: pose === 'walk' ? { R: { a: 70, bend: -0.2 }, gr: 'fist' } : pose === 'idle' ? { R: { a: 70, bend: -0.2 }, gr: 'fist' } : { R: { a: 130, bend: -0.2 }, gr: 'fist' } });
    const up = t > T_ACO ? D30.spr(t - T_ACO, 2, 0.5) : 0;
    PR.pole(K, a.handR[0], a.handR[1], -0.5 - up * 0.6, 520);
    if (t > T_DES) D30.marks.notes(K, wx - 120, 1000, t, 3);
  }); } };

  // ── janela ──
  SC.janela = { noHeadline: () => true, top, back(T, K, t) { wv(K, t, () => {
    D30.bg.street(K, t, { night: true, moonExpr: t > T_JAN ? 'shock' : 'sleep' });
    const win = t < T_JAN + 0.2 ? 0 : Math.min(1, D30.spr(t - T_JAN - 0.2, 3, 0.4));
    D30.house(K, 690, 1420, 1.55, t, { win, lit: win > 0.3, smoke: true });
    if (win > 0.3) {   // the sleeper pops out of the window, clipped at the sill
      const pop = Math.min(1.1, D30.spr(t - T_JAN - 0.25, 3, 0.4)), sill = 1420 - 1.55 * 200;
      K.save(); K.beginPath(); K.rect(0, 0, 1080, sill); K.clip();
      D30.char(K, 'kettle', 690, sill + 330 - pop * 230, 0.62, { t, expr: 'angry', talk: D30.talk(t, 16, 19), cap: 'night', pose: 'idle', arms: { L: { a: -150, bend: 0.4 }, R: { a: 150, bend: -0.4 }, gl: 'fist', gr: 'fist' } });
      K.restore();
    }
    const knock = [T_BAT, T_JAN];
    let hit = 0; for (const k of knock) { const d = t - k; if (d > -0.15 && d < 0.2) hit = Math.max(hit, d < 0 ? 1 + d / 0.15 : 1 - d / 0.2); }
    const a = D30.char(K, 'bean', 190, 1700, 0.85, { t, pose: 'hold', expr: t > T_JAN + 0.3 ? 'shock' : 'happy', arms: { R: { a: 120 - hit * 10, bend: -0.2 }, gr: 'fist' } });
    const len = 560 + (t > T_COM ? D30.spr(t - T_COM, 2, 0.5) * 220 : 0);
    const ang = Math.atan2(1420 - 1.55 * 260 - a.handR[1], 690 - a.handR[0]) + 0.05 - hit * 0.05;
    PR.pole(K, a.handR[0], a.handR[1], ang, len - hit * 30);
    D30.marks.bang(K, 'TOC!', 640, 760, { t, t0: T_BAT + 0.02, hold: 0.5, r: 130, rot: -10 });
    D30.marks.bang(K, 'TOC!', 860, 820, { t, t0: T_JAN + 0.02, hold: 0.6, r: 140, rot: 8, seed: 5 });
    if (t > T_JAN + 0.4) D30.marks.shock(K, 690, 1100, 170, t);
    D30.iris(K, t, C3, 540, 1100, { x2: 540, y2: 1150 });
  }); } };

  // ── relogio ──
  SC.relogio = { noHeadline: () => true, top, back(T, K, t) { wv(K, t, () => {
    D30.bg.hills(K, t, {});
    D30.tree(K, 980, 1300, 0.62, t);
    const cx = t < T_REL ? 1300 : Math.max(740, 1300 - (t - T_REL) * 1400);
    const ringing = t > T_TOC && t < T_EMP ? 1 : 0;
    const ck = D30.char(K, 'clock', cx, 1700, 0.85, { t, pose: cx > 740 ? 'walk' : ringing ? 'cheer' : 'hips', expr: ringing ? 'happy' : 'sly', ring: ringing, talk: 0, flip: true });
    if (ringing) { D30.marks.shock(K, ck.head[0], ck.head[1] - 60, 200, t); }
    D30.marks.bang(K, 'TRIIIM!', 640, 780, { t, t0: T_TOC + 0.02, hold: 1.1, r: 180, rot: -6 });
    const sad = t > T_SUM, jump = t > T_TOC && t < T_TOC + 0.6;
    const bx = sad ? 260 - Math.max(0, t - T_SUM - 0.3) * 260 : 260;
    D30.char(K, 'bean', bx, 1720, 0.85, { t, pose: jump ? 'shock' : sad ? 'walk' : 'idle', expr: jump ? 'shock' : sad ? 'sad' : 'happy', flip: sad, walk: D30.tq(t) * 4 });
    if (t > T_EMP) { const u = Math.min(1.2, (t - T_EMP) * 0.9); PR.bag(K, 330 + u * 500, 1200 - u * 700, 0.9, t); }
    if (t > T_SUM - 0.2) { K.save(); K.globalAlpha = Math.min(1, (t - T_SUM + 0.2) / 0.2); D30.char(K, 'cloud', bx, 920, 0.75, { t, expr: 'sad', dark: true, rain: 1 }); K.restore(); }
    D30.iris(K, t, C3, 540, 1100, { x2: 540, y2: 1150 });
  }); } };

  // ── quarto ──
  SC.quarto = { noHeadline: () => true, top, back(T, K, t) { wv(K, t, () => {
    D30.bg.room(K, t, { night: true, winX: 300 });
    PR.nightstand(K, 860, 1560);
    const slap = t > T_SON - 0.12, ringing = t < T_SON - 0.05 && t > C4 + 0.1;
    const ck = D30.char(K, 'clock', 860, 1330 + (slap ? Math.min(40, (t - T_SON + 0.12) * 600) : 0), 0.42, { t, pose: 'idle', expr: slap ? 'shock' : 'happy', ring: ringing ? 1 : 0, talk: 0 });
    if (ringing) { D30.marks.shock(K, ck.head[0], ck.head[1], 120, t); D30.marks.notes(K, 900, 1000, t, 3); }
    PR.bedBack(K, 380, 1640, t);
    const point = t > T_VOC - 0.05;
    const kt = D30.char(K, 'kettle', 300, 1560, 0.7, { t, pose: point ? 'point' : 'idle', at: [540, 700], expr: point ? 'wink' : slap ? 'angry' : 'sleep', cap: 'night', lean: -8,
      arms: point ? undefined : { R: { a: slap ? 70 : 100, bend: -0.3 }, gr: slap ? 'open' : 'open' } });
    PR.bedFront(K, 380, 1640, t);
    if (!slap) D30.marks.zzz(K, 360, 1100, 1, t);
    if (slap && t < T_SON + 0.4) { D30.glove(K, 800, ck.head[1] - 30, Math.PI / 2, 1.6, { shape: 'open' }); D30.marks.puff(K, 860, 1240, 1, t - T_SON); }
    D30.marks.bang(K, 'PLAFT!', 700, 900, { t, t0: T_SON + 0.02, hold: 0.7, r: 150, rot: 10 });
    void kt; void T_APE;
  }); } };
})();
