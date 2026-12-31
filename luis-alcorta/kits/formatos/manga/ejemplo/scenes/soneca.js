/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Você aperta soneca..." · test reel for the manga format. Every reaction, sound effect and balloon lands on its word.
(() => {
  const w = (word, from, fb) => wordAt(word, from, 1, fb), S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, END = DUR_END();
  const idx = (word, from = 0) => { for (let i = from; i < WORDS.length; i++) if (String(WORDS[i].w || '').toLowerCase().replace(/[^a-zà-ú-]/g, '') === word) return i; return -1; };
  MA.capEm = {}; WORDS.forEach((_, i) => { MA.capEm[i] = false; }); ['soneca', 'cinco', 'novo', 'arranca', 'cansado'].forEach(k => { const i = idx(k); if (i >= 0) MA.capEm[i] = true; });
  MA.flipAt(C1); MA.flipAt(C2); MA.flipAt(C3);
  const HERO = { hair: 'spiky' };
  // ═════ 01 · soneca [0 → C1] "Você aperta soneca achando que ganhou mais cinco minutos." ═════
  const T_AP = w('aperta', 0, 0.3), T_SO = w('soneca', T_AP, 0.6), T_AC = w('achando', T_SO, 1.1), T_CI = w('cinco', T_AC, 2.0);
  cue(0.05, 'ding', -10); cue(T_AP, 'slam', -2); kick(T_AP + 0.03, 1, 0.6); cue(T_AC, 'pop', -8); cue(T_CI, 'bubble', -6);
  const [s1a, s1b] = MA.layout('two');
  SC.soneca = {
    noHeadline: () => true,
    back: (T, K, t) => MA.bg.page(K, t),
    draw(T, K, t) {
      const hit = t >= T_AP, dn = MA.draw(t, T_AP - 0.22, 0.22);
      MA.panel(K, s1a, { p: MA.pop(t, 0), t, focus: hit ? [640, 640] : null, focusR: 300, tone: hit ? 0 : 0.18, draw: K => {
        if (hit) MA.burst(K, 640, 640, 330, { p: MA.slam(t, T_AP), t, spikes: 16 });
        MA.clock(K, 640, 700, 190, { t, ring: !hit, h: 6.9, m: 55 });
        MA.hand(K, 640, MA.lp(-80, 440, dn) + (hit ? Math.sin((t - T_AP) * 40) * 4 * Math.max(0, 1 - (t - T_AP) * 3) : 0), 1.15, { rot: 90, pose: 'open' });
        if (!hit) MA.sfx(K, 270, 520, 'TRIM', { p: MA.draw(t, 0.05, 0.3), size: 120, rot: -14, t, shake: true });
        MA.sfx(K, 280, 760, 'PÁ!', { p: MA.draw(t, T_AP, 0.25), size: 230, rot: -10, t });
      } });
      MA.panel(K, s1b, { p: MA.pop(t, T_AC - 0.15), from: 'down', t, tone: 0.35, toneGrad: [1100, 1700], draw: K => {
        K.save(); K.fillStyle = MA.pal.paper; K.beginPath(); K.roundRect(170, 1330, 740, 330, 60); K.fill(); K.lineWidth = 6; K.strokeStyle = MA.pal.ink; K.stroke(); K.restore();
        MA.tone(K, [[40, 1690], [1040, 1640], [1040, 1880], [40, 1880]], 0.5);
        MA.face(K, 560, 1640, 0.95, Object.assign({ t, expr: 'sleep', blush: t > T_CI, body: false }, HERO));
        K.save(); K.fillStyle = MA.pal.paper; K.beginPath(); K.moveTo(40, 1700); K.quadraticCurveTo(540, 1620, 1040, 1680); K.lineTo(1040, 1880); K.lineTo(40, 1880); K.closePath(); K.fill(); K.lineWidth = 7; K.strokeStyle = MA.pal.ink; K.stroke(); K.restore();
        MA.tone(K, [[40, 1700], [1040, 1680], [1040, 1880], [40, 1880]], 0.22, { dot: 8 });
        MA.bubble(K, 300, 1250, 420, 230, 'só mais\n5 min...', { kind: 'think', p: MA.pop(t, T_CI - 0.1), size: 54 });
      } });
    },
    top: (T, K, t) => MA.captions(K, t),
  };
  // ═════ 02 · ciclo [C1 → C2] "Mas o cérebro começa um novo ciclo de sono." ═════
  const T_CE = w('cérebro', C1, C1 + 0.4), T_CO = w('começa', T_CE, C1 + 0.8), T_NO = w('novo', T_CO, C1 + 1.2), T_CC = w('ciclo', T_NO, C1 + 1.5);
  cue(T_CE, 'pop', -6); cue(T_CO, 'rise', -8); cue(T_NO, 'slam', -4); kick(T_NO + 0.03, 0.7, 0.5);
  const [s2a, s2b] = MA.layout('inset');
  const LV = { acordado: 700, leve: 950, medio: 1200, profundo: 1500 }, X0 = 250, X1 = 990;
  const hyp = [[X0, LV.acordado], [X0 + 60, LV.acordado], [X0 + 60, LV.leve], [X0 + 170, LV.leve], [X0 + 170, LV.medio], [X0 + 280, LV.medio], [X0 + 280, LV.profundo], [X0 + 470, LV.profundo], [X0 + 470, LV.medio], [X0 + 580, LV.medio], [X0 + 580, LV.leve], [X1, LV.leve]];
  SC.ciclo = {
    noHeadline: () => true,
    back: (T, K, t) => MA.bg.page(K, t),
    draw(T, K, t) {
      MA.panel(K, s2a, { p: 1, t, tone: 0.55, toneGrad: [280, 1880], draw: K => {
        K.save(); K.fillStyle = MA.pal.paper; K.globalAlpha = 0.92; K.beginPath(); K.roundRect(90, 560, 940, 1180, 30); K.fill(); K.globalAlpha = 1; K.lineWidth = 5; K.strokeStyle = MA.pal.ink; K.stroke(); K.restore();
        K.save(); K.fillStyle = MA.pal.ink; K.font = MA.font('Inter', 40, 800); K.textAlign = 'left'; [['ACORDADO', LV.acordado], ['LEVE', LV.leve], ['MÉDIO', LV.medio], ['PROFUNDO', LV.profundo]].forEach(([s, y], i) => { K.globalAlpha = MA.draw(t, C1 + 0.1 + i * 0.08, 0.2); K.fillText(s, 110, y - 16); K.globalAlpha *= 0.35; K.fillRect(110, y, 880, 3); }); K.restore();
        MA.tone(K, [[X0 + 280, LV.profundo], [X0 + 470, LV.profundo], [X0 + 470, 1580], [X0 + 280, 1580]], 0.5 * MA.draw(t, T_CC, 0.3));
        MA.wave(K, hyp, MA.draw(t, T_CO - 0.05, Math.max(0.8, T_CC - T_CO + 0.6)), { lw: 12 });
        K.save(); K.globalAlpha = MA.draw(t, T_CC + 0.2, 0.3); K.fillStyle = MA.pal.ink; K.font = MA.font('Anton', 64, 400); K.textAlign = 'center'; K.fillText('~ 90 MIN', X0 + 375, 1680); K.restore();
        MA.sfx(K, 840, 1330, 'NOVO!', { p: MA.draw(t, T_NO, 0.25), size: 120, rot: -12, t });
      } });
      MA.panel(K, s2b, { p: MA.pop(t, T_CE - 0.12), from: 'right', t, focus: [800, 560], focusR: 160, focusN: 70, border: 8, draw: K => {
        MA.face(K, 805, 760, 0.5, Object.assign({ t, expr: 'sleep', body: true }, HERO));
        MA.sparkle(K, 660, 400, 0.7, t); MA.sparkle(K, 960, 690, 0.5, t + 1);
      } });
    },
    top: (T, K, t) => MA.captions(K, t),
  };
  // ═════ 03 · alarme [C2 → C3] "Quando o alarme toca de novo, ele te arranca do meio desse ciclo." ═════
  const T_AL = w('alarme', C2, C2 + 0.4), T_TO = w('toca', T_AL, C2 + 0.7), T_AR = w('arranca', T_TO, C2 + 1.6), T_ME = w('meio', T_AR, C2 + 2.0);
  cue(T_TO, 'impact', -2); kick(T_TO + 0.03, 1, 0.7); cue(T_AR, 'shock', -3); kick(T_AR + 0.03, 1.1, 0.7); cue(T_ME, 'swoosh', -8);
  const [s3a, s3b] = MA.layout('split');
  SC.alarme = {
    noHeadline: () => true,
    back: (T, K, t) => MA.bg.page(K, t),
    draw(T, K, t) {
      const ring = t >= T_TO;
      MA.panel(K, s3a, { p: MA.pop(t, C2), t, focus: ring ? [560, 640] : null, focusR: 280, focusN: 120, draw: K => {
        MA.clock(K, 560, 650, 220 * (ring ? 1 + Math.sin(t * 30) * 0.015 : 1), { t, ring, h: 7.1, m: 5 });
        MA.sfx(K, 560, 1030, 'TRRRIM!', { p: MA.draw(t, T_TO, 0.3), size: 190, rot: -6, t, shake: true });
      } });
      MA.panel(K, s3b, { p: MA.pop(t, T_AR - 0.18), from: 'down', t, focus: t >= T_AR ? [560, 1420] : null, focusR: 330, focusN: 130, tone: t >= T_AR ? 0 : 0.3, draw: K => {
        MA.face(K, 560, 1700, 0.95, Object.assign({ t, expr: t >= T_AR ? 'shock' : 'sleep', body: true, outfit: 'tee' }, HERO));
        MA.sfx(K, 880, 1340, '!?', { p: MA.draw(t, T_AR, 0.2), size: 170, rot: 12, t });
      } });
      if (t >= T_ME) MA.speed(K, 40, 1180, 1000, 700, 90, { t, n: 18 });
    },
    top: (T, K, t) => MA.captions(K, t),
  };
  // ═════ 04 · cansado [C3 → END] "Por isso você acorda mais cansado." ═════
  const T_AC2 = w('acorda', C3, C3 + 0.6), T_CA = w('cansado', T_AC2, C3 + 1.2);
  cue(T_AC2, 'pop', -8); cue(T_CA, 'boom', -4); kick(T_CA + 0.05, 0.8, 0.6);
  const [s4] = MA.layout('full');
  SC.cansado = {
    noHeadline: () => true,
    back: (T, K, t) => MA.bg.page(K, t),
    cam: t => ({ x: 0, y: 0, z: 1 + 0.04 * MA.draw(t, T_CA, 1.2) }),
    draw(T, K, t) {
      const g = MA.draw(t, T_CA, 0.5);
      MA.panel(K, s4, { p: 1, t, tone: 0.12 + 0.3 * g, toneGrad: [280, 1300], draw: K => {
        MA.gloom(K, 60, 280, 960, 700 * Math.max(0.05, g), { t, n: 34 });
        MA.face(K, 540, 1560, 1.6, Object.assign({ t, expr: 'tired', body: true, outfit: 'tee' }, HERO));
        MA.bubble(K, 800, 520, 360, 210, 'ugh...', { tail: [700, 760], p: MA.pop(t, T_AC2), size: 70 });
        MA.sfx(K, 250, 560, 'DOOON', { p: MA.draw(t, T_CA, 0.35), size: 140, rot: -6, t });
      } });
    },
    top: (T, K, t) => MA.captions(K, t),
  };
})();
