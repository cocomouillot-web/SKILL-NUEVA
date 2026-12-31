/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "dormir é salvar o jogo" · four scenes on the rpg-16bits kit ═════════════
// Beats (every one on a word): night village, the hero walks up the path → the save crystal flashes on "salva", a SAVE? menu points at
// SIM → "jogo" PARTIDA SALVA → inside the inn the hero sleeps (zzz) → on "aprendeu" a MEMÓRIA window fills with three items → on
// "recupera" HP and MP refill with a heal → battle against CANSAÇO, it hits on "Dormir", a 5h/6h sleep bar on "seis" → the screen
// powers off on "desligar" and DADOS NÃO SALVOS shows on black → morning, the save slot drops from level 12 to 8 on "perde".
(() => {
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  RP.capStyle.name = 'NARRADOR';                       // a speaker tab on the dialogue window
  const VILA = ['~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~', '::~~~~~~~~~~~~:::', '.::::::~~~::::::.', 'T.,...:::::..,..T', 'T..T..........T.T', 'T...............T', 'T...............T',
    'T.L....I...x..L.T', 'T.,.....=.....,.T', 'Tff.....=.....ffT', 'T..H....=...H...T', 'T.......=.......T', 'T.b..,..=..s..b.T', 'T"......=......"T', 'T.,.....=.....,.T', 'T..T....=....T..T', 'T.......=.......T', 'T..r....=....c..T', 'TT......=......TT', 'T.,.....=.....,.T', 'TT".....=.....TTT', 'TTT.....=.....TTT', 'TTTT....=....TTTT', 'TTTT....=....TTTT', 'TTTTT...=...TTTTT', 'TTTTT...=...TTTTT', 'TTTTT...=...TTTTT', 'TTTTT...=...TTTTT', 'TTTTTT..=..TTTTTT', 'TTTTTT..=..TTTTTT', 'TTTTTT..=..TTTTTT'];
  const QUARTO = ['wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'w_______________w', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwww'];

  // ═════════════ 01 · vila [0 → C1] ═════════════
  {
    const tCer = W_('cérebro', 0, 0.9), tSal = W_('salva', 0, 1.6), tJog = W_('jogo', 0, 2.0);
    cue(0.05, 'shimmer', -8); cue(tSal, 'ding', -4); cue(tJog + 0.1, 'stamp', -5);
    SC.vila = {
      noHeadline: () => true,
      back: (T, K, t) => RP.stage(K, t, Object.assign({ night: 0.75 }, RP.trans(t, [C1], 'mosaic')), (P, t) => {
        const cy = 64 * (1 - RP.ease.ioc(RP.prog(t, 0, Math.max(0.8, tSal - 0.1))));   // the camera scrolls up with the hero
        RP.map(P, VILA, 0, cy, t, { lit: true });
        P.save(); P.translate(0, -cy);
        const u = RP.prog(t, 0, Math.max(0.8, tSal - 0.1)), hy = 400 - 190 * RP.ease.ioc(u);
        RP.hero(P, 136, hy, t, { dir: u < 1 ? 'up' : 'right', moving: u < 1 });
        RP.sprite(P, 'sage', 200, 262, { flip: true });
        const vx = 40 + ((t * 18) % 190); RP.sprite(P, 'villager', vx, 322, { dir: 'right', frame: RP.walk(t, 6) });
        if (t > tSal) { RP.fx(P, 'sparkle', 184, 146, t, tSal, { col: '#8ae8ff', n: 8 }); RP.fx(P, 'magic', 184, 162, t, tSal, { col: '#6ae0ff' }); }
        if (t > tCer && t < tSal) RP.fx(P, 'sparkle', 136, hy - 26, t, tCer, { n: 4 });
        P.restore();
      }, (U, t) => {
        RP.menu(U, 600, 1080, 420, [{ label: 'SIM' }, { label: 'NÃO' }], 0, t, { open: RP.prog(t, tSal - 0.15, 0.2), title: 'SALVAR?' });
        RP.banner(U, 'PARTIDA SALVA!', 1420, t, tJog + 0.05, { col: 'green', size: 80, t1: C1 - 0.25 });
      }),
    };
  }

  // ═════════════ 02 · quarto [C1 → C2] ═════════════
  {
    const tDor = W_('dorme', C1, C1 + 0.8), tApr = W_('aprendeu', C1, C1 + 1.8), tRec = W_('recupera', C1, C1 + 2.4), tEne = W_('energia', C1, C1 + 3.0);
    const ITEMS = [['book', 'AULA DE HOJE'], ['scroll', 'TREINO DO DIA'], ['key', 'SENHA NOVA']];
    cue(tDor, 'swoosh', -8); ITEMS.forEach((_, i) => cue(tApr + i * 0.22, 'pop', -7)); cue(tRec, 'shimmer', -4); cue(tEne, 'ding', -5);
    SC.quarto = {
      noHeadline: () => true,
      back: (T, K, t) => RP.stage(K, t, Object.assign({ bg: '#1a1028', night: 0.35 + 0.25 * RP.prog(t, tDor, 0.5) }, RP.trans(t, [C1], 'mosaic')), (P, t) => {
        RP.map(P, QUARTO, 0, 0, t, { lit: false });
        // a window on the wall with the moon, a rug, the bed
        P.fillStyle = '#1a1028'; P.fillRect(176, 86, 52, 40); P.fillStyle = '#18204a'; P.fillRect(180, 90, 44, 32); P.fillStyle = '#f4f0c8'; P.fillRect(206, 96, 8, 8); P.fillStyle = '#8a542a'; P.fillRect(200, 90, 4, 32); P.fillRect(180, 104, 44, 3);
        P.fillStyle = '#a83a4a'; P.fillRect(40, 236, 190, 40); P.fillStyle = '#d8a040'; P.fillRect(44, 240, 182, 2); P.fillRect(44, 270, 182, 2);
        RP.prop(P, 'bed', 92, 230, t, { scale: 3 });
        // the sleeping hero: head on the pillow
        P.save(); P.beginPath(); P.rect(50, 150, 90, 38); P.clip(); RP.sprite(P, 'hero', 92, 214, { dir: 'down', scale: 3, shadow: false }); P.restore();
        RP.fx(P, 'zzz', 126, 150, t, tDor - 0.2);
        RP.prop(P, 'lamp', 170, 236, t); RP.prop(P, 'chest', 214, 240, t, { shadow: true }); RP.prop(P, 'potion', 220, 216, t);
        if (t > tRec) RP.fx(P, 'heal', 92, 200, t, tRec);
        for (let i = 0; i < 3; i++) if (t > tApr + i * 0.22) RP.fx(P, 'sparkle', 92, 170, t, tApr + i * 0.22, { n: 4, col: '#ffe060' });
      }, (U, t) => {
        RP.menu(U, 60, 1000, 960, ITEMS.map(([ic, s], i) => ({ label: t > tApr + i * 0.22 ? s : '- - -', icon: t > tApr + i * 0.22 ? ic : null, right: t > tApr + i * 0.22 + 0.2 ? 'OK' : '', rightCol: RP.C.green })), -1, t, { open: RP.prog(t, C1 + 0.15, 0.25), title: 'MEMÓRIA', gap: 76 });
        RP.win(U, 60, 1320, 960, 170, { open: RP.prog(t, C1 + 0.3, 0.25) });
        const hp = RP.count(t, tRec, 0.9, 12, 120), mp = RP.count(t, tEne - 0.1, 0.8, 5, 60);
        RP.bar(U, 120, 1372, 840, hp, 120, { size: 48 }); RP.bar(U, 120, 1444, 840, mp, 60, { label: 'MP', size: 48 });
        if (t > tRec) RP.dmg(U, '+108', 820, 880, t, tRec + 0.3, { col: RP.C.green, size: 96 });
      }),
    };
  }

  // ═════════════ 03 · batalha [C2 → C3] ═════════════
  {
    const tDo = W_('dormir', C2, C2 + 0.2), tSeis = W_('seis', C2, C2 + 1.0), tDes = W_('desligar', C2, C2 + 2.0), tSem = W_('sem', tDes, tDes + 0.5);
    cue(tDo + 0.05, 'impact', -3); cue(tSeis, 'tick', -5); cue(tDes, 'thud', -3); cue(tSem + 0.1, 'stamp', -4);
    SC.batalha = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const hit = t > tDo && t < tDo + 0.35 ? 1 - (t - tDo) / 0.35 : 0;
        return RP.stage(K, t, Object.assign({ shake: hit * 16, flash: hit > 0.85 ? 0.6 : 0, off: RP.prog(t, tDes, 0.45), top: (U, t) => {
          // the "not saved" window over the black screen
          const ou = RP.prog(t, tSem - 0.05, 0.2); if (ou <= 0) return;
          RP.win(U, 140, 860, 800, 220, { col: 'red', open: ou });
          if (ou > 0.8) { RP.text(U, 'DADOS NÃO', 540, 930, 80, RP.C.white, { align: 'center' }); RP.text(U, 'SALVOS', 540, 1010, 80, RP.C.yellow, { align: 'center' }); }
        } }, t < C2 + 0.3 ? RP.trans(t, [C2], 'mosaic') : {}), (P, t) => {
          RP.battleBg(P, t, { kind: 'night' });
          RP.monster(P, 'shadow', 135, 268, t, { scale: 2 });
          RP.monster(P, 'bat', 50 + Math.sin(t * 1.7) * 18, 200 + Math.cos(t * 2.3) * 12, t, { scale: 1 }); RP.monster(P, 'bat', 222 + Math.sin(t * 1.4 + 2) * 18, 190 + Math.cos(t * 2.1 + 1) * 12, t + 0.3, { scale: 1, flip: true });
          RP.fx(P, 'hit', 135, 380, t, tDo);
        }, (U, t) => {
          RP.win(U, 300, 1100 - 680, 480, 96, { col: 'dark', open: RP.prog(t, C2 + 0.15, 0.2) }); RP.text(U, 'CANSAÇO', 540, 1100 - 632, 64, RP.C.red, { align: 'center' });
          RP.dmg(U, '-45', 540, 1250, t, tDo + 0.05, { col: RP.C.red });
          // party window: HP drops, flashes red when low
          RP.win(U, 40, 1290, 1000, 190, { open: RP.prog(t, C2 + 0.1, 0.25) });
          const hp = t > tDo ? RP.count(t, tDo, 0.4, 68, 23) : 68;
          RP.text(U, 'HERÓI', 96, 1350, 64, hp < 30 && RP.blink(t, 3) ? RP.C.red : RP.C.white); RP.bar(U, 380, 1350, 620, hp, 120, { size: 48 });
          // the sleep gauge on "seis"
          const su = RP.prog(t, tSeis - 0.1, 0.5);
          if (su > 0) { RP.text(U, 'SONO', 96, 1430, 56, '#9ad0ff'); U.fillStyle = '#0a0a20'; U.fillRect(376, 1412, 628, 36); U.fillStyle = '#2a2a48'; U.fillRect(380, 1416, 620, 28); U.fillStyle = RP.C.yellow; U.fillRect(380, 1416, Math.round(620 * 5 / 8 * su / 4) * 4, 28); U.fillStyle = RP.C.white; U.fillRect(380 + Math.round(620 * 6 / 8 / 4) * 4, 1404, 8, 52); RP.text(U, '6H', 380 + 620 * 6 / 8 - 20, 1396 - 24, 48, RP.C.white); RP.text(U, '5H', 380 + 620 * 5 / 8 * su - 60, 1430, 48, '#1a1028', { shadow: false }); }
        });
      },
    };
  }

  // ═════════════ 04 · save [C3 → end] ═════════════
  {
    const tDia = W_('dia', C3, C3 + 0.3), tPer = W_('perde', C3, C3 + 1.2), tPro = W_('progresso', C3, C3 + 1.8), END = DUR_END();
    cue(tDia, 'ding', -6); cue(tPer, 'thud', -4); cue(tPro, 'stamp', -4);
    SC.save = {
      noHeadline: () => true,
      back: (T, K, t) => RP.stage(K, t, Object.assign({ night: 0 }, RP.trans(t, [C3], 'fade')), (P, t) => {
        const cy = 64 * RP.ease.ioc(RP.prog(t, C3, END - C3));
        RP.map(P, VILA, 0, cy, t, { lit: false });
        RP.hero(P, 136, 330 - cy * 0.2, t, { dir: 'down' });
        P.fillStyle = 'rgba(10,10,40,0.45)'; P.fillRect(0, 0, 270, 480);
      }, (U, t) => {
        RP.win(U, 140, 520, 800, 100, { col: 'dark', open: RP.prog(t, C3 + 0.05, 0.2) }); RP.text(U, 'CARREGAR JOGO', 540, 570, 64, RP.C.yellow, { align: 'center' });
        const lv = Math.round(RP.count(t, tPer, 0.9, 12, 8));
        RP.slot(U, 60, 660, 960, { n: 1, name: 'HERÓI', level: lv, levelCol: t > tPer ? RP.C.red : RP.C.yellow, time: 'DIA 2', place: 'VILA', sel: true, open: RP.prog(t, C3 + 0.15, 0.25) });
        RP.slot(U, 60, 880, 960, { n: 2, name: '- - -', level: '-', sprite: false, open: RP.prog(t, C3 + 0.25, 0.25) });
        RP.win(U, 60, 1100, 960, 130, { open: RP.prog(t, C3 + 0.35, 0.25) });
        RP.bar(U, 120, 1170, 840, RP.count(t, tPer, 0.9, 80, 30), 100, { label: 'EXP', size: 48, numbers: false });
        if (t > tPer) RP.dmg(U, '-4 NV', 470, 790, t, tPer + 0.05, { col: RP.C.red, size: 80, hold: 2.5 });
        RP.banner(U, '-30% PROGRESSO', 1340, t, tPro, { col: 'red', size: 80, t1: END + 1 });
      }),
    };
  }
})();
