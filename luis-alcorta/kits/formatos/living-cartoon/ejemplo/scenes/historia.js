/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the living-cartoon format: "what if you spent a month without your phone?" (pt-BR).
// One room, one character (and a friend at the end); every stressed word changes the pose, a prop or the framing.
(() => {
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const ink = '#3a1d10';

  // ═════════════ 01 · pergunta  [0 → LC_D1] ═════════════
  // aconteceria → snap to the face · mês → calendar "30" pops on the wall · sem → the phone flies away · celular → SEM CELULAR?
  {
    const S0 = 0, S1 = LC_D1;
    const tAc = W_('aconteceria', S0, 0.6), tFic = W_('ficasse', S0, 1.8), tMes = W_('mês', S0, 2.6), tSem = W_('sem', S0, 3.4), tCel = W_('celular', S0, 3.8);
    cue(0.02, 'pop', -6); cue(tFic, 'click', -4); cue(tMes, 'pop', -4); cue(tSem, 'swoosh', -2); cue(tCel, 'impact', -4); kick(tCel + 0.02, 0.6, 0.5);
    SC.pergunta = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const cam = LV.shots(t, [[S0, { x: 560, y: 980, z: 1.05 }], [S0 + 0.05, { x: 560, y: 960, z: 1.18 }, 'push'], [tAc, LV.face(560, 700, 1.75), 'snap'], [tFic, { x: 600, y: 900, z: 1.5 }, 'move'], [tMes, { x: 620, y: 860, z: 1.3 }, 'move'], [tCel, { x: 560, y: 900, z: 1.18 }, 'snap']]);
        cam.z *= LV.kick(t, [tSem, tCel], 0.05);
        LV.stage(K, t, { cam, set: 'A', setOpt: { clock: false }, big: [{ t: tCel, s: 'sem celular?' }] }, A => {
          const lost = t > tSem;
          const g = LV.person(A, 560, 1300, 1, { look: 'boy', t, pose: lost ? 'armsUp' : 'hold', mood: lost ? 'wow' : t > tAc ? 'o' : 'smile', talk: !lost, lookX: lost ? 0.6 : 0, lookY: lost ? -0.6 : 0.5, jump: Math.max(0, LV.wob(t, tSem, 2, 5)) * 50 });
          // the phone: in both hands, then it flies off to the top right, spinning
          const hx = (g.handL.x + g.handR.x) / 2, hy = (g.handL.y + g.handR.y) / 2 - 30;
          if (!lost) { LV.phone(A, hx, hy, 0.62, t, { lit: true, buzz: t > tFic }); if (t > tFic) LV.rings(A, hx, hy, t, tFic, { r: 120, n: 2 }); const gl = A.createRadialGradient(hx, hy, 0, hx, hy, 160); gl.addColorStop(0, 'rgba(255,140,220,0.35)'); gl.addColorStop(1, 'rgba(255,140,220,0)'); A.fillStyle = gl; A.fillRect(hx - 160, hy - 160, 320, 320); }
          else { const u = Math.min(1, (t - tSem) / 0.7); if (u < 1) { A.save(); A.translate(hx + u * 520, hy - u * 620 + u * u * 120); A.rotate(u * 9); A.globalAlpha = 1 - u * 0.3; LV.phone(A, 0, 0, 0.62 * (1 - u * 0.4), t, { lit: true }); A.restore(); } LV.puffs(A, hx, hy, t, tSem, { dir: [1.6, -1.6] }); }
          // calendar on the wall: a month
          if (t > tMes) LV.calendar(A, 900, 560, 0.95 * Math.min(1, LV.pop(t, tMes)), '30', t);
          if (t > tMes) LV.tag(A, 'dias', 900, 700, { size: 34 });
          if (lost) { LV.icon(A, 'question', g.head.x - 170, g.head.y - 90 - Math.sin(t * 4) * 10, 1.1 * Math.min(1, LV.pop(t, tSem + 0.1)), '#fff2dc'); LV.sparkles(A, g.head.x, g.head.y - 30, t, { r: 220, seed: 2 }); }
        });
      },
    };
  }

  // ═════════════ 02 · dia1  [LC_D1 → LC_D7] ═════════════
  // DIA 1 → calendar flips to 1 · procura → pats the pockets, "?" pops · aparelho → thought bubble with a phone · bolso → push on the pocket
  // cinco → wall clock spins fast, 5 MIN
  {
    const S0 = LC_D1, S1 = LC_D7;
    const tDia = W_('dia', S0, S0 + 0.1), tPro = W_('procura', S0, S0 + 1.1), tApa = W_('aparelho', S0, S0 + 1.8), tBol = W_('bolso', S0, S0 + 2.6), tCin = W_('cinco', S0, S0 + 3.6);
    cue(tDia + 0.02, 'stamp', -4); cue(tPro, 'pop', -6); cue(tApa, 'pop', -4); cue(tBol, 'swoosh', -6); cue(tCin, 'tick', -2); kick(tDia + 0.03, 0.7, 0.6);
    SC.dia1 = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const cam = LV.shots(t, [[S0, { x: 540, y: 900, z: 1.12 }], [tPro, { x: 470, y: 980, z: 1.35 }, 'move'], [tBol, { x: 450, y: 1080, z: 1.8 }, 'snap'], [tCin, { x: 620, y: 820, z: 1.4 }, 'move']]);
        cam.z *= LV.kick(t, [tCin], 0.06);
        LV.stage(K, t, { cam, set: 'C', setOpt: { clock: false, window: true }, night: 0, big: [{ t: tDia, t1: tPro - 0.05, s: 'dia 1' }, { t: tCin, s: '5 min' }] , room: (R, t) => LV.clock(R, 790, 420, 80, t, { speed: t > tCin ? 900 : 1, h: 9, m: 0 }) }, A => {
          const pat = t > tPro && t < tCin ? Math.sin((t - tPro) * 9) : 0;
          const g = LV.person(A, 450, 1310, 1, { look: 'boy', t, pose: t > tPro && t < tCin ? (pat > 0 ? 'hips' : 'hold') : t > tCin ? 'shrug' : 'stand', mood: t > tPro ? 'worried' : 'meh', lookX: Math.sin(t * 3) * 0.6, talk: true, lean: pat * 4 });
          LV.calendar(A, 230, 560, 0.85, '1', t, tDia, '30');
          if (t > tPro) LV.icon(A, 'question', g.head.x + 150, g.head.y - 120 + Math.sin(t * 5) * 8, Math.min(1, LV.pop(t, tPro)), '#ffc93c');
          if (t > tPro + 0.4) LV.icon(A, 'question', g.head.x - 150, g.head.y - 60 + Math.sin(t * 5 + 2) * 8, 0.7 * Math.min(1, LV.pop(t, tPro + 0.4)), '#fff2dc');
          LV.bubble(A, g.head.x + 250, g.head.y - 210, 230, 190, t, tApa, (c) => LV.phone(c, 0, 0, 0.55, t, { lit: false, buzz: true }), { think: true, t1: tCin - 0.1, to: [g.head.x + 60, g.head.y - 90] });
          if (t > tBol && t < tCin) { // the empty pocket: a dashed phone outline where it used to be
            const px = 450 + 70, py = 1310 - 290; A.save(); A.setLineDash([12, 10]); A.lineDashOffset = -t * 30; A.strokeStyle = 'rgba(255,242,220,0.9)'; A.lineWidth = 6; LV.rr(A, px - 34, py - 60, 68, 120, 12); A.stroke(); A.restore();
            LV.icon(A, 'cross', px, py, 0.6 * Math.min(1, LV.pop(t, tBol + 0.1)), '#ef4a3c');
          }
          if (t > tCin) { LV.rings(A, 790, 420, t, tCin, { r: 160 }); LV.sweat(A, g.head.x + 70, g.head.y - 40, t); }
        });
      },
    };
  }

  // ═════════════ 03 · dia7  [LC_D7 → LC_D30] ═════════════
  // DIA 7 → slumped on the sofa · tédio → the boredom gauge fills, zzz · cérebro → thought bubble with a brain · novidade → it lights up, he jumps
  {
    const S0 = LC_D7, S1 = LC_D30;
    const tDia = W_('dia', S0, S0 + 0.1), tTed = W_('tédio', S0, S0 + 1), tCer = W_('cérebro', S0, S0 + 2.5), tNov = W_('novidade', S0, S0 + 4);
    cue(tDia + 0.02, 'stamp', -4); cue(tTed, 'riser', -8); cue(tCer, 'pop', -4); cue(tNov, 'shimmer', -2); kick(tNov + 0.02, 0.8, 0.6);
    SC.dia7 = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const cam = LV.shots(t, [[S0, { x: 560, y: 1000, z: 1.1 }], [tTed, { x: 480, y: 960, z: 1.3 }, 'push'], [tCer, LV.face(470, 790, 1.6), 'move'], [tNov, { x: 540, y: 900, z: 1.22 }, 'snap']]);
        cam.z *= LV.kick(t, [tNov], 0.07);
        const glum = t < tNov;
        LV.stage(K, t, { cam, set: 'B', setOpt: { clock: true, tvShow: 'static' }, night: 0.25, big: [{ t: tDia, t1: tTed - 0.05, s: 'dia 7' }, { t: tTed, t1: tCer - 0.05, s: 'tédio' }, { t: tNov, s: 'novidade!' }] }, A => {
          const g = LV.person(A, 470, 1250, 1, { look: 'boy', t, sit: 1, pose: glum ? 'stand' : 'armsUp', mood: glum ? (t > tCer ? 'worried' : 'meh') : 'grin', tilt: glum ? -14 : 0, lean: glum ? -6 : 0, talk: true, jump: glum ? 0 : Math.max(0, LV.wob(t, tNov, 2, 5)) * 60, sq: glum ? 0.96 : 1 });
          const fill = Math.min(1, Math.max(0, (t - tTed) / Math.max(0.5, tNov - tTed))) * (glum ? 1 : 1 - LV.ease(t, tNov, 0.4) * 0.8);
          LV.meter(A, 900, 1110, 360, fill * 0.95, { label: 'TÉDIO', col: '#ef4a3c', t });
          if (glum && t > tTed) LV.zzz(A, g.head.x + 90, g.head.y - 80, t);
          LV.bubble(A, g.head.x + 230, g.head.y - 210, 230, 200, t, tCer, (c) => { LV.icon(c, 'brain', 0, 0, 1.5, t > tNov ? '#ff8fb8' : '#e7a3be'); if (t > tNov) LV.sparkles(c, 0, 0, t, { r: 90, n: 5 }); }, { think: true, to: [g.head.x + 90, g.head.y - 60] });
          if (!glum) { LV.icon(A, 'exclaim', g.head.x - 200, g.head.y - 120, Math.min(1, LV.pop(t, tNov)) * 1.1, '#ffc93c'); LV.rings(A, g.head.x + 230, g.head.y - 210, t, tNov, { r: 200 }); }
        });
      },
    };
  }

  // ═════════════ 04 · dia30  [LC_D30 → end] ═════════════
  // DIA 30 at night, lamp on → dorme: he dozes, zzz, close-up · conversa: wide reveal, a friend on the sofa, bubbles back and forth
  // sofá → a heart badge pops between them
  {
    const S0 = LC_D30;
    const tDia = W_('dia', S0, S0 + 0.1), tMui = W_('muita', S0, S0 + 0.9), tDor = W_('dorme', S0, S0 + 2.3), tQue = W_('quem', S0 + 3, S0 + 4.6), tCon = W_('conversa', S0, S0 + 3.4), tSof = W_('sofá', S0, S0 + 5.6);
    cue(tDia + 0.02, 'stamp', -4); cue(tMui, 'shimmer', -8); cue(tDor, 'pop', -8); cue(tCon, 'pop', -4); cue(tSof, 'ding', -2);
    SC.dia30 = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const cam = LV.shots(t, [[S0, { x: 560, y: 980, z: 1.08 }], [tMui, { x: 500, y: 920, z: 1.3 }, 'push'], [tDor, LV.face(420, 790, 1.7), 'move'], [tCon, { x: 560, y: 960, z: 1.15 }, 'snap'], [tQue, LV.face(740, 790, 1.6), 'move'], [tSof, { x: 560, y: 920, z: 1.25 }, 'move']]);
        const asleep = t > tDor && t < tCon, friend = t > tCon;
        LV.stage(K, t, { cam, set: 'B', setOpt: { clock: true, lampOn: 1, tvShow: 'night' }, night: 0.85, big: [{ t: tDia, t1: tDor - 0.05, s: 'dia 30' }, { t: tDor, t1: tCon - 0.05, s: 'dorme melhor' }, { t: tCon, s: 'conversa' }] }, A => {
          const talkA = friend && Math.floor((t - tCon) / 0.9) % 2 === 0;
          const g = LV.person(A, 420, 1250, 1, { look: 'boy', t, sit: 1, pose: friend ? 'hold' : 'cross', mood: asleep ? 'sleep' : friend ? (talkA ? 'grin' : 'smile') : 'calm', tilt: asleep ? 16 : 0, talk: friend && talkA, lookX: friend ? 0.8 : 0 });
          if (asleep) LV.zzz(A, g.head.x + 80, g.head.y - 90, t);
          if (t > tMui && t < tCon) { const k = Math.min(1, LV.pop(t, tMui)); LV.icon(A, 'moon', 180, 620 + Math.sin(t * 1.5) * 10, 1.1 * k, '#ffe7a3'); LV.sparkles(A, 180, 620, t, { r: 130, n: 5, seed: 6 }); LV.icon(A, 'star', 300, 520, 0.4 * Math.min(1, LV.pop(t, tMui + 0.3)), '#ffe7a3'); }
          if (friend) {
            const k = Math.min(1, LV.pop(t, tCon, 2.4, 0.5));
            const f = LV.person(A, 740 + (1 - k) * 260, 1250, 1, { look: 'girl', t, sit: 1, pose: 'shrug', mood: talkA ? 'smile' : 'laugh', talk: !talkA, lookX: -0.8, seed: 4, glow: 0.4 });
            const n = Math.floor((t - tCon) / 0.9);
            for (let j = Math.max(0, n - 1); j <= n; j++) { const t0 = tCon + j * 0.9, left = j % 2 === 0; LV.bubble(A, left ? 330 : 810, 640 - (n - j) * 30, 170, 120, t, t0, (c) => LV.icon(c, left ? 'chat' : 'heart', 0, 0, 0.7, left ? '#2a63e8' : '#ef4a3c'), { t1: t0 + 1.6, to: left ? [g.head.x, g.head.y - 80] : [f.head.x, f.head.y - 80] }); }
          }
          if (t > tSof) { LV.medal(A, 580, 560, 92, 'heart', t, { t0: tSof }); LV.sparkles(A, 580, 560, t, { r: 200, n: 7 }); }
        });
      },
    };
  }
})();
