/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example scenes for "contador-cartoon": five yawns a day. Each repetition = a new room and a new prop, the counter ticks on the word.
// Everything is drawn from back() in SCREEN space with CC.stage. Key content y 600-1450, x 60..1020.
(() => {
  const S = k => HCUT.find(c => c[0] === k)[1], E = k => { const i = HCUT.findIndex(c => c[0] === k); return HCUT[i + 1] ? HCUT[i + 1][1] : DUR_END(); };
  const ME = { shirt: '#2fb5a6', hair: 'tuft' };   // this reel's character

  // ── 1 · hook: "Você boceja umas cinco vezes por dia." ── night bedroom, a huge yawn
  {
    const a = S('gancho'), tY = wordAt('boceja', a, 1, a + 0.3), t5 = wordAt('cinco', a, 1, a + 1), tD = wordAt('dia', a, 1, a + 1.6);
    kick(t5 + 0.05, 0.9, 0.6); cue(tY, 'swoosh', -6); cue(tD, 'pop', -6);
    SC.gancho = {
      noHeadline: () => true,
      cam: t => ({ z: 1.04 + 0.05 * CC.in(t, a, 2.5), y: -20 * CC.in(t, a, 2.5) }),
      back: (T, K, t) => CC.stage(K, t, { room: 'night', window: { x: 820, y: 860, w: 260, h: 320 }, bed: { x: 250, w: 520 }, lamp: { x: 930 } }, (K, t) => {
        const yawn = CC.win(t, tY, tD + 0.6, 0.25, 0.3);
        CC.kid(K, 560, 1560 - 10 * CC.pop(t, a, 2, 0.5), 1.05, Object.assign({ t, ...CC.pose(t, [[a, 'idle'], [tY, 'yawn'], [tD + 0.5, 'idle']]), mood: yawn > 0.5 ? 'yawn' : 'sleepy', tilt: -6 * yawn, hop: 0 }, ME));
        if (yawn > 0.2) CC.lines(K, 560, 900, t, { r: 150 });
        // a sun / moon dial that spins once around the day on "dia"
        const sp = CC.in(t, tD - 0.2, 0.9);
        K.save(); K.translate(240, 860); K.rotate(sp * Math.PI * 2); K.globalAlpha = CC.win(t, tD - 0.25, null, 0.2);
        K.fillStyle = '#ffd34d'; K.beginPath(); K.arc(0, -90, 34, 0, Math.PI * 2); K.fill();
        K.fillStyle = '#e9ecff'; K.beginPath(); K.arc(0, 90, 30, 0, Math.PI * 2); K.fill();
        K.strokeStyle = 'rgba(255,255,255,0.35)'; K.lineWidth = 4; K.setLineDash([8, 12]); K.beginPath(); K.arc(0, 0, 90, 0, Math.PI * 2); K.stroke(); K.setLineDash([]);
        K.restore();
      }),
    };
  }

  // ── 2 · ×1 "de manhã, quando o cérebro ainda está carregando." ── the brain boots like a slow computer
  {
    const a = S('manha'), b = E('manha'), tM = wordAt('manhã', a, 1, a + 0.5), tB = wordAt('cérebro', a, 1, a + 1.2), tC = wordAt('carregando', a, 1, a + 2);
    kick(tB + 0.05, 0.7, 0.4); cue(tB, 'thud', -4); cue(tC, 'type', -8);
    SC.manha = {
      noHeadline: () => true,
      cam: t => ({ z: 1.0 + 0.04 * CC.in(t, tB, 2) }),
      back: (T, K, t) => CC.stage(K, t, { room: 'day', window: { x: 830, y: 790, w: 250, h: 300, sun: true } }, (K, t) => {
        // morning light pool
        CC.glow(K, 830, 800, 420 * CC.in(t, tM, 0.8), '#fff2b0', 0.25);
        const land = CC.pop(t, Math.min(tB - 0.05, a + 0.25), 2.2, 0.45), y = 1180;
        CC.blob(K, 470, y, 1.25 * land, { kind: 'brain', t, mood: t < tC ? 'sleepy' : 'meh', squash: Math.max(0, CC.ring(t, tB + 0.12, 2.5, 6)) });
        const p = 0.03 + 0.35 * CC.in(t, tC, b - tC + 0.2) + 0.03 * Math.max(0, Math.sin(t * 5));
        K.save(); const k = CC.pop(t, tC - 0.1); K.translate(470, 760); K.scale(k, k);
        CC.loading(K, 0, 0, 560, p, 'CARREGANDO...', { t }); K.restore();
        if (t > tB) CC.zzz(K, 700, 1010, t);
        // a mug of something warm steaming on the floor
        K.save(); K.translate(860, 1400); CC.shadow(K, 0, 14, 80, 14);
        K.fillStyle = '#e8475a'; CC.rr(K, -50, -110, 100, 120, 22); K.fill(); K.lineWidth = 16; K.strokeStyle = '#e8475a'; K.beginPath(); K.arc(56, -55, 30, -1.2, 1.2); K.stroke();
        K.strokeStyle = 'rgba(255,255,255,0.6)'; K.lineWidth = 7; K.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; K.globalAlpha = Math.sin(ph * Math.PI); K.beginPath(); K.moveTo(-26 + i * 26, -130 - ph * 90); K.quadraticCurveTo(-10 + i * 26 + Math.sin(t * 3 + i) * 12, -160 - ph * 90, -26 + i * 26, -190 - ph * 90); K.stroke(); }
        K.restore();
      }),
    };
  }

  // ── 3 · ×2 "depois do almoço, a bateria cai." ── full plate, battery draining over the head
  {
    const a = S('almoco'), b = E('almoco'), tA = wordAt('almoço', a, 1, a + 0.6), tBat = wordAt('bateria', a, 1, a + 1.2), tC = wordAt('cai', a, 1, a + 1.6);
    kick(tC + 0.05, 1, 0.8); cue(tA, 'pop', -6); cue(tC, 'thud', -2);
    SC.almoco = {
      noHeadline: () => true,
      cam: t => ({ z: 1.02 + 0.03 * CC.in(t, a, 2), x: 10 * Math.sin(t * 0.7) }),
      back: (T, K, t) => CC.stage(K, t, { room: 'warm' }, (K, t) => {
        CC.clock(K, 210, 760, 92, t, { time: 12.5 + (t - a) * 1.2 });   // time-lapse: the afternoon flies
        const drop = CC.in(t, tC, 0.5), sag = drop;
        CC.kid(K, 690, 1560, 1.0, Object.assign({ t, ...CC.pose(t, [[a, 'hold'], [tC, 'worried']]), mood: t < tBat ? 'grin' : t < tC ? 'meh' : 'sleepy', lean: 5 * sag, tilt: 10 * sag, sweat: 0 }, ME));
        // table with a big plate in front
        CC.table(K, 380, 1520, 470, { col: '#b07a4e' });
        K.save(); K.translate(380, 1300); const pk = CC.pop(t, tA - 0.05);
        K.scale(pk, pk); CC.shadow(K, 0, 8, 160, 18, 0.3);
        K.fillStyle = '#ffffff'; K.beginPath(); K.ellipse(0, 0, 175, 48, 0, 0, Math.PI * 2); K.fill(); K.fillStyle = '#e9edf4'; K.beginPath(); K.ellipse(0, -4, 120, 30, 0, 0, Math.PI * 2); K.fill();
        const eat = 1 - 0.6 * CC.in(t, tBat, 1.2);
        K.fillStyle = '#f2d36b'; K.beginPath(); K.ellipse(-30, -24, 70 * eat, 30 * eat, 0, Math.PI, 0); K.fill();
        K.fillStyle = '#6b3d22'; K.beginPath(); K.ellipse(45, -20, 50 * eat, 26 * eat, 0, Math.PI, 0); K.fill();
        K.fillStyle = '#56b55a'; for (let i = 0; i < 3; i++) { K.beginPath(); K.arc(-70 + i * 22, -28, 13 * eat, 0, Math.PI * 2); K.fill(); }
        K.restore();
        // the battery above the head
        const bk = CC.pop(t, tBat - 0.05);
        K.save(); K.translate(690, 700 + 30 * drop); K.scale(bk, bk);
        CC.battery(K, 0, 0, 260, 0.92 - 0.8 * CC.in(t, tC - 0.05, 0.6), t); K.restore();
        if (t > tC) CC.zzz(K, 820, 880, t);
      }),
    };
  }

  // ── 4 · ×3 "alguém boceja do seu lado e você copia." ── a yawn travels from one face to the other
  {
    const a = S('copia'), tO = wordAt('boceja', a, 1, a + 0.6), tL = wordAt('lado', a, 1, a + 1.1), tC = wordAt('copia', a, 1, a + 1.6);
    cue(tO, 'swoosh', -6); cue(tC, 'pop', -2); kick(tC + 0.05, 0.8, 0.5);
    SC.copia = {
      noHeadline: () => true,
      cam: t => ({ z: 1.0 + 0.05 * CC.in(t, tC, 0.8), x: -30 * CC.in(t, tO, 0.6) + 60 * CC.in(t, tC - 0.2, 0.6) }),
      back: (T, K, t) => CC.stage(K, t, { room: 'clinic' }, (K, t) => {
        CC.sofa(K, 540, 1500, 860, { col: '#4b7fe0' });
        const oy = CC.win(t, tO, null, 0.2), my = CC.win(t, tC, null, 0.2);
        CC.kid(K, 300, 1520, 0.92, { t, shirt: '#e86a92', hair: 'bun', hairCol: 'brown', skin: '#c98a62', ...CC.pose(t, [[a, 'idle'], [tO, 'yawn']]), mood: oy > 0.5 ? 'yawn' : 'smile', tilt: -6 * oy });
        CC.kid(K, 780, 1520, 0.92, Object.assign({ t, ...CC.pose(t, [[a, 'idle'], [tL, 'think'], [tC, 'yawn']]), mood: my > 0.5 ? 'yawn' : t > tL ? 'worried' : 'smile', look: t > tO && t < tC ? [-1, 0] : [0, 0], tilt: 6 * my, flip: 1 }, ME));
        // the yawn as a dotted wave travelling from her mouth to his
        const p = CC.in(t, tL - 0.1, tC - tL + 0.1);
        CC.arrow(K, 380, 960, 700, 960, p, { bend: -90, col: 'rgba(255,255,255,0.95)', lw: 10 });
        if (t > tO) CC.bubble(K, 230, 820, 'aaah', t - tO, { size: 46, tail: 'br' });
        if (t > tC) CC.bubble(K, 870, 820, 'aaah!', t - tC, { size: 46, tail: 'bl' });
        if (oy > 0.3) CC.lines(K, 300, 1010, t, { r: 120, col: 'rgba(60,70,90,0.5)' });
        if (my > 0.3) CC.lines(K, 780, 1010, t, { r: 120, col: 'rgba(60,70,90,0.5)' });
      }),
    };
  }

  // ── 5 · ×4 "no tédio, o relógio não anda." ── spotlight, a giant clock that refuses to move
  {
    const a = S('tedio'), tT = wordAt('tédio', a, 1, a + 0.5), tR = wordAt('relógio', a, 1, a + 1), tN = wordAt('anda', a, 1, a + 1.5);
    cue(tT, 'stamp', -2); kick(tT + 0.05, 1, 0.7); cue(tN, 'tick', -6);
    SC.tedio = {
      noHeadline: () => true,
      cam: t => ({ z: 1.0 + 0.03 * CC.in(t, a, 2.4) }),
      back: (T, K, t) => CC.stage(K, t, { room: 'spot' }, (K, t) => {
        const ck = CC.pop(t, a + 0.1, 2.2, 0.5) * (1 + 0.12 * CC.ring(t, tR, 3, 6));
        // the clock hand twitches forward and snaps back: time stuck
        const tick = (t * 2) % 1, stuck = 10.15 + (tick < 0.15 ? 0.012 * Math.sin(tick / 0.15 * Math.PI) : 0);   // the hand tries, and falls back
        K.save(); K.translate(540, 840); K.scale(ck, ck); CC.clock(K, 0, 0, 200, t, { time: stuck, rim: '#3d7cf0' }); K.restore();
        CC.kid(K, 540, 1560, 0.95, Object.assign({ t, pose: 'facepalm', mood: 'meh', lean: -4, tilt: -8 + 3 * Math.sin(t * 1.3), look: [0, -1] }, ME));
        if (t > tT) CC.stamp(K, 780, 1180, 'TÉDIO', t - tT, { col: '#3d7cf0', rot: -8, size: 70 });
        // dust motes in the spotlight
        for (let i = 0; i < 18; i++) { const ph = (t * 0.05 + CC.hash(i)) % 1; K.fillStyle = `rgba(255,245,210,${0.5 * Math.sin(ph * Math.PI)})`; K.beginPath(); K.arc(300 + CC.hash(i * 3) * 480 + Math.sin(t + i) * 20, 400 + ph * 1100, 3, 0, Math.PI * 2); K.fill(); }
      }),
    };
  }

  // ── 6 · ×5 "E a quinta: à noite, o corpo pede cama." ── pyjamas, the bed calls, lamp goes off
  {
    const a = S('noite'), tN = wordAt('noite', a, 1, a + 0.8), tCo = wordAt('corpo', a, 1, a + 1.2), tCa = wordAt('cama', a, 1, a + 1.7);
    cue(tCa, 'ding', -4); kick(tCa + 0.05, 0.6, 0.3);
    SC.noite = {
      noHeadline: () => true,
      cam: t => ({ z: 1.03 + 0.06 * CC.in(t, tCo, 1.6), y: -30 * CC.in(t, tCo, 1.6) }),
      back: (T, K, t) => CC.stage(K, t, { room: 'night', window: { x: 840, y: 830, w: 260, h: 320 }, bed: { x: 300, w: 560, col: '#5a4fd8' }, lamp: { x: 930, on: 1 - CC.in(t, tCa + 0.3, 0.15) } }, (K, t) => {
        const walk = CC.in(t, a, tCa - a);
        CC.kid(K, 720 - 120 * walk, 1560, 1.0, Object.assign({ t, ...CC.pose(t, [[a, 'yawn'], [tCo, 'hold'], [tCa, 'cheer']]), mood: t > tCa ? 'happy' : 'yawn', pj: true, shirt: '#7b6ff0', hop: 14 * Math.abs(Math.sin((t - a) * 6)) * (t < tCa ? walk * (1 - walk) * 4 : 0), zzz: t > tCo }, ME, { shirt: '#7b6ff0' }));
        if (t > tCa) CC.sparkles(K, 300, 1250, 170, t);
        if (t > tCo) CC.bubble(K, 330, 980, 'cama!', t - tCa + 0.05, { size: 50, tail: 'br' });
      }),
    };
  }
})();
