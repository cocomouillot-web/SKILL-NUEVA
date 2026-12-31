/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ the four pages ═════════════
// p1 [0 → C2]   splash: "1928" title · scientist leaves on holiday (speed lines, FUI!) · the messy bench wobbles
// p2 [C2 → C3]  page turn · he comes back, shock (ECA!) · mould invades the dish · bacteria faint (PUF!)
// p3 [C3 → C4]  he nearly bins it (lid opens) · close-up, looks again, idea bulb (HMM?)
// p4 [C4 → end] page turn · splash: PENICILINA title on a burst, dish glowing, cheering, caption box
(() => {
  const P = HQ.pal, END = DUR_END();
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  // ── cues ──
  const T_CIEN = W_('cientista', 0, 1.0), T_FER = W_('férias', 0, 2.2), T_BAG = W_('bagunça', 0, 3.7), T_LAB = W_('laboratório', 0, 4.5);
  const T_SUS = W_('susto', C2, C2 + 1.6), T_FUN = W_('fungo', C2, C2 + 2.4), T_INV = W_('invadido', C2, C2 + 3.2), T_MAT = W_('matado', C2, C2 + 4.6);
  const T_JOG = W_('jogou', C3, C3 + 0.7), T_LIX = W_('lixo', C3, C3 + 1.7), T_MAS = W_('mas', C3, C3 + 2.4), T_NOV = W_('novo', C3, C3 + 3.4);
  const T_VIR = W_('virou', C4, C4 + 0.9), T_PEN = W_('penicilina', C4, C4 + 1.5), T_PRI = W_('primeiro', C4, C4 + 2.5);
  cue(0.02, 'whoosh', -4); cue(T_CIEN - 0.12, 'swoosh', -6); cue(T_FER + 0.1, 'whoosh'); cue(T_BAG - 0.15, 'swoosh', -6); cue(T_BAG + 0.25, 'thud', -3);
  cue(C2, 'whoosh'); cue(T_SUS, 'impact'); cue(T_FUN - 0.1, 'swoosh', -6); cue(T_INV, 'pop', -2); cue(T_MAT, 'boom', -4);
  cue(C3, 'swoosh', -4); cue(T_LIX, 'thud'); cue(T_MAS - 0.1, 'swoosh', -6); cue(T_NOV, 'ding');
  cue(C4, 'whoosh'); cue(T_PEN, 'impact'); cue(T_PEN + 0.3, 'shimmer', -4); cue(T_PRI, 'pop', -3);

  // ── page 1 ──
  const G1 = HQ.grid('tilt3', { y0: 330, y1: 1880, fr: [0.85, 1.1, 1.05], slant: 60 });
  function page1(K, t) {
    HQ.page(K, t);
    const [sx, sy] = HQ.shake(t, [T_FER + 0.1, T_BAG + 0.25], 10);
    K.save(); K.translate(sx, sy);
    HQ.panel(K, G1[0], { t, t0: 0, from: 'left', content(K, r) {
      HQ.bg.burst(K, r, t, { a: P.yellow, b: P.orange, cx: 560, cy: r.y + r.h * 0.55 });
      HQ.title(K, ['1928'], 640, r.y + r.h * 0.8, { t, t0: 0.05, size: 230, rot: -5, fill: P.white, side: P.red });
      HQ.box(K, 'Londres, Inglaterra', r.x + 26, r.y + 26, { t, t0: 0.45, w: 300, size: 34 });
    } });
    HQ.panel(K, G1[1], { t, t0: Math.min(0.45, T_CIEN - 0.2), from: 'right', bg: P.cyan, content(K, r, lt) {
      HQ.bg.speed(K, r, t, { ang: 0, col: 'rgba(255,255,255,0.75)', n: 30 });
      const run = t > T_FER - 0.2, x = run ? 420 + (t - (T_FER - 0.2)) * 120 : 420;
      const a = HQ.char(K, x, r.y + r.h + 380, 1.0, { look: 'prof', t, pose: run ? 'run' : 'wave', run: run ? t * 9 : undefined, expr: run ? 'joy' : 'happy', talk: HQ.talk(t, 2, 6), lean: run ? 8 : 0 });
      PR.suitcase(K, a.handL[0] - 10, a.handL[1] - 10, 0.9, run ? Math.sin(t * 9) * 8 : 0);
      if (run) HQ.marks.zip(K, x - 240, r.y + r.h * 0.45, x - 520, r.y + r.h * 0.45, 4, 9);
      HQ.balloon(K, 'Férias!', 800, r.y + 150, { t, t0: T_FER - 0.05, kind: 'shout', tail: a.mouth, size: 58, em: ['FÉRIAS!'] });
    } });
    HQ.panel(K, G1[2], { t, t0: Math.min(T_BAG - 0.25, T_FER + 0.55), from: 'left', bg: P.wall, content(K, r) {
      HQ.bg.room(K, r, t, { window: true, winX: 0.68, floorAt: 0.8 });
      const wob = t > T_BAG + 0.1 ? 1 : 0.2;
      PR.bench(K, 470, r.y + r.h * 0.66, 720, t, { wob });
      HQ.prop.clock(K, 880, r.y + 150, 0.62, { t: t * 8 });
      HQ.marks.wobble(K, 420, r.y + r.h * 0.48, 200, t);
    } });
    HQ.sfx(K, 'Fui!', 250, 1000, { t, t0: T_FER + 0.1, size: 150, rot: -12, fill: P.yellow, side: P.red, hold: 1.0 });
    HQ.sfx(K, 'Trec!', 790, 1430, { t, t0: T_BAG + 0.25, size: 120, rot: 9, fill: P.white, side: P.blue, burstCol: P.yellowL, hold: 1.2 });
    K.restore();
  }
  SC.p1 = { noHeadline: () => true, back: (T, K, t) => page1(K, t), top: (T, K, t) => HQ.captions(K, t) };

  // ── page 2 ──
  const G2 = HQ.grid('three', { y0: 330, y1: 1880, fr: [1.12, 1] });
  function page2(K, t) {
    HQ.page(K, t);
    const [sx, sy] = HQ.shake(t, [T_SUS, T_MAT], 14);
    K.save(); K.translate(sx, sy);
    HQ.cam(K, t, [[C2, 540, 960, 1], [T_SUS - 0.05, 540, 760, 1.06], [T_FUN, 540, 960, 1]], () => {
      HQ.panel(K, G2[0], { t, t0: C2 - 0.01, from: 'none', bg: P.wall, content(K, r) {
        HQ.bg.room(K, r, t, { window: false, floorAt: 0.86 });
        const shock = t > T_SUS - 0.05;
        if (shock) HQ.bg.burst(K, r, t, { a: P.yellow, b: '#ffe985', cx: 600, cy: r.y + r.h * 0.5, n: 26 });
        PR.door(K, 120, r.y + r.h * 0.86, 520, Math.min(1, (t - C2) * 2.5));
        const a = HQ.char(K, 560, r.y + r.h + 300, 1.05, { look: 'prof', t, expr: shock ? 'shock' : 'neutral', pose: shock ? 'shock' : 'idle', talk: HQ.talk(t, 13, 17), lean: shock ? -6 : 0, sweat: shock ? 1 : 0 });
        HQ.balloon(K, 'Que cheiro é esse?', 300, r.y + 110, { t, t0: C2 + 0.35, tail: a.mouth, tailGap: 200, size: 40, maxW: 300 });
      } });
      HQ.panel(K, G2[1], { t, t0: T_FUN - 0.2, from: 'left', bg: P.greenL, fx: 'dots', content(K, r) {
        const mold = Math.min(1, Math.max(0, (t - T_FUN) / Math.max(0.6, T_MAT - T_FUN)));
        PR.dish(K, r.x + r.w / 2, r.y + r.h * 0.4, 1.02, { t, mold: 0.15 + mold * 0.85, kill: t > T_MAT ? Math.min(1, (t - T_MAT) * 3) : 0 });
        HQ.box(K, 'A placa', r.x + 20, r.y + 22, { t, t0: T_FUN - 0.1, w: 230, size: 34 });
      } });
      HQ.panel(K, G2[2], { t, t0: T_INV - 0.1, from: 'right', bg: P.pink, fx: 'grad', fxCol: 'rgba(160,30,80,0.25)', content(K, r) {
        const dead = t > T_MAT ? Math.min(1, (t - T_MAT) * 2.5) : 0;
        for (let i = 0; i < 5; i++) { const bx = r.x + 90 + (i % 3) * 140 + (i > 2 ? 70 : 0), by = r.y + r.h * (i > 2 ? 0.56 : 0.36) + (dead ? dead * 40 : 0); PR.bug(K, bx, by, 0.8, { t: t * 1.3 + i, dead, seed: i * 0.3 }); }
        HQ.balloon(K, 'Socorro!', r.x + r.w * 0.5, r.y + 100, { t, t0: T_INV + 0.1, kind: 'shout', tail: [r.x + 160, r.y + r.h * 0.32], size: 40, seed: 4, t1: T_MAT - 0.05 });
      } });
    });
    HQ.sfx(K, 'Eca!', 830, 820, { t, t0: T_SUS, size: 190, rot: 10, fill: P.greenL, side: '#1f6e2a', hold: 99 });
    HQ.sfx(K, 'Puf!', 810, 1300, { t, t0: T_MAT, size: 150, rot: -10, fill: P.white, side: P.purple, burstCol: P.yellowL, hold: 2 });
    K.restore();
    HQ.turn(K, t, C2, x => page1(x, C2 - 0.02), { key: 'p1' });
  }
  SC.p2 = { noHeadline: () => true, back: (T, K, t) => page2(K, t), top: (T, K, t) => HQ.captions(K, t) };

  // ── page 3 ──
  const G3 = HQ.grid('two', { y0: 330, y1: 1880, fr: [1, 1] });
  function page3(K, t) {
    HQ.page(K, t);
    const [sx, sy] = HQ.shake(t, [T_LIX], 10);
    K.save(); K.translate(sx, sy);
    HQ.panel(K, G3[0], { t, t0: C3 + 0.02, from: 'top', bg: P.blueL, fx: 'speed', fxAng: Math.PI / 2, fxCol: 'rgba(255,255,255,0.5)', content(K, r) {
      const tip = Math.min(1, Math.max(0, (t - T_JOG) / 0.5));
      PR.trash(K, 760, r.y + r.h - 20, 1.0, tip);
      const a = HQ.char(K, 360, r.y + r.h + 330, 0.95, { look: 'prof', t, expr: 'angry', pose: 'point', armR: 70 + tip * 30, elbowR: -20, talk: HQ.talk(t, 28, 33) });
      PR.dish(K, a.handR[0] + 40 + tip * 120, a.handR[1] - 10 + tip * 60, 0.42, { t, mold: 1, kill: 1, face: true });
      HQ.balloon(K, 'Pro lixo!', 640, r.y + 120, { t, t0: T_JOG - 0.1, tail: a.mouth, size: 46 });
    } });
    HQ.panel(K, G3[1], { t, t0: Math.min(T_MAS - 0.15, T_LIX + 0.15), from: 'bottom', bg: P.yellowL, fx: 'dots', fxCol: 'rgba(200,120,0,0.22)', content(K, r) {
      const idea = t > T_NOV;
      if (idea) HQ.bg.burst(K, r, t, { a: P.yellowL, b: P.yellow, cx: 420, cy: r.y + r.h * 0.45 });
      const a = HQ.char(K, 330, r.y + r.h + 690, 1.75, { look: 'prof', t, expr: idea ? 'happy' : t > T_MAS - 0.05 ? 'think' : 'angry', talk: HQ.talk(t, 34, 37), look2: idea ? [0.5, 0] : t > T_MAS - 0.05 ? [0.8, -0.2] : [-0.6, 0] });
      PR.dish(K, 850, r.y + r.h * 0.5, 0.55, { t, mold: 1, kill: 1 });
      if (idea) HQ.prop.bulb(K, 760, r.y + 210, 0.95 * Math.min(1, HQ.spr(t - T_NOV, 3, 0.4)), { t, on: 1 });
      else HQ.balloon(K, '?', 790, r.y + 170, { t, t0: T_MAS + 0.1, kind: 'thought', tail: a.top, size: 80 });
    } });
    HQ.sfx(K, 'Plim!', 900, 1190, { t, t0: T_NOV + 0.05, size: 96, rot: 10, fill: P.white, side: P.blue, burstCol: P.yellow, hold: 99 });
    K.restore();
  }
  SC.p3 = { noHeadline: () => true, back: (T, K, t) => page3(K, t), top: (T, K, t) => HQ.captions(K, t) };

  // ── page 4 ──
  const G4 = HQ.grid('one', { y0: 330, y1: 1880 });
  function page4(K, t) {
    HQ.page(K, t);
    const [sx, sy] = HQ.shake(t, [T_PEN], 16);
    K.save(); K.translate(sx, sy);
    HQ.panel(K, G4[0], { t, t0: C4 - 0.01, from: 'none', bg: P.yellow, content(K, r) {
      HQ.bg.burst(K, r, t, { a: P.yellow, b: P.orange, cx: 540, cy: 1180, n: 26, spin: 0.25 });
      HQ.bg.fade(K, r, { col: 'rgba(200,40,0,0.22)', dir: 'down' });
      const cheer = t > T_VIR;
      const a = HQ.char(K, 540, r.y + r.h + 80, 1.15, { look: 'prof', t, expr: cheer ? 'joy' : 'happy', pose: cheer ? 'cheer' : 'hold', talk: HQ.talk(t, 38, 45) });
      const hx = (a.handL[0] + a.handR[0]) / 2, hy = Math.min(a.handL[1], a.handR[1]) - 60;
      PR.dish(K, hx, hy, 0.62, { t, mold: 1, kill: 1, glow: cheer ? 1 : 0, face: true });
      for (let i = 0; i < 6; i++) { const ang = t * 0.8 + i; HQ.prop.star(K, 540 + Math.cos(ang) * 420, 1100 + Math.sin(ang * 1.3) * 260, 0.5 + 0.2 * Math.sin(t * 4 + i), { fill: i % 2 ? P.white : P.yellowL }); }
      HQ.sfx(K, 'Uau!', 830, 760, { t, t0: T_VIR, size: 120, rot: 12, fill: P.white, side: P.red, hold: Math.max(0.3, T_PEN - T_VIR - 0.1) });
      HQ.title(K, ['Penicilina!'], 540, r.y + 250, { t, t0: T_PEN - 0.05, size: 150, rot: -6, fill: P.white, side: P.red, stagger: 0.035 });
      HQ.box(K, 'O primeiro antibiótico', 110, r.y + 330, { t, t0: T_PRI - 0.05, w: 560, size: 42, rot: 2, fill: P.white });
    } });
    K.restore();
    HQ.turn(K, t, C4, x => page3(x, C4 - 0.02), { key: 'p3' });
  }
  SC.p4 = { noHeadline: () => true, back: (T, K, t) => page4(K, t), top: (T, K, t) => HQ.captions(K, t) };
})();
