/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "três hábitos que valem ouro" · five scenes on the arcade-tarjetas kit ═════════════
// Beats (every one on a word): the pack drops in → it shakes harder and harder and tears open on "ouro", three cards fly out face down
// → card 1 flies to the centre and flips on "comum" (water, ENERGIA 70) → it files itself into the album row, card 2 flips on "rara"
// (sun, HUMOR 85, blue burst) → card 3 shakes and glows during "E a carta…", flips on "lendária" with a flash, gold rays and the
// "LENDÁRIA!" banner; the phone slides out of its art on "longe" → the three cards fan out together, "SUBIU DE NÍVEL!" on "nível".
(() => {
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);
  const MAIN = { x: 540, y: 1010, s: 0.92, rot: 0 };
  const SLOTS = AC.row(3, 1665, { s: 0.25, gap: 44 });
  const phoneArt = tLon => (g, w, h, t) => {
    AC.iconArt(g, 'moon', w * 0.72, h * 0.28, 0.75, '#ffe28a', { t });
    AC.iconArt(g, 'zzz', w * 0.25, h * 0.24, 0.5, '#ffffff', { t });
    const away = AC.ease.ioc(AC.prog(t, tLon, 0.6));
    g.save(); g.globalAlpha = 1 - away * 0.85; AC.iconArt(g, 'phone', w * 0.42 + away * w * 0.5, h * 0.6 + away * 40, 1.05, '#4a8af0', { t }); g.restore();
    if (away > 0.5) AC.iconArt(g, 'bed', w * 0.36, h * 0.66, 0.9, '#c8a8ff', { t });
  };
  const CARDS = [
    { rarity: 'comum', title: 'Água', num: '#01', icon: 'water', iconCol: '#5ab8ff', type: 'HÁBITO', text: 'Beber água ao acordar', stat: { label: 'Energia', value: 70 } },
    { rarity: 'rara', title: 'Sol', num: '#02', icon: 'sun', iconCol: '#ffd84a', type: 'HÁBITO', text: '10 minutos de sol pela manhã', stat: { label: 'Humor', value: 85 } },
    { rarity: 'lendaria', title: 'Sono', num: '#03', type: 'HÁBITO', text: 'Celular longe na hora de dormir', stat: { label: 'Sono', value: 99 } },
  ];
  const slot = (K, i, t) => { const p = SLOTS[i], w = 630 * p.s, h = 880 * p.s; K.save(); K.setLineDash([14, 10]); K.lineWidth = 4; K.strokeStyle = 'rgba(255,255,255,0.28)'; K.beginPath(); K.roundRect(p.x - w / 2, p.y - h / 2, w, h, 14); K.stroke(); K.setLineDash([]); K.font = '70px Anton, sans-serif'; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillStyle = 'rgba(255,255,255,0.22)'; K.fillText('?', p.x, p.y + 4); K.restore(); };
  const album = (K, t, n, from) => { for (let i = 0; i < 3; i++) slot(K, i, t); for (let i = 0; i < n; i++) { const p = SLOTS[i]; let q = { x: p.x, y: p.y, s: p.s, rot: 0 }; if (i === n - 1 && from != null) q = AC.fly(t, from, 0.45, MAIN, q, { arc: 90, spin: -8 }); AC.card(K, q.x, q.y, q.s, Object.assign({}, CARDS[i], { rot: q.rot, t, foil: CARDS[i].rarity === 'lendaria' ? 1 : undefined, art: i === 2 ? phoneArt(-1) : undefined })); } };
  // a face-down card that enters from below-right and lands in the centre
  const enter = (t, t0) => AC.fly(t, t0, 0.4, { x: 980, y: 1500, s: 0.5, rot: 25 }, MAIN, { arc: 60 });

  // ═════════════ 01 · pacote [0 → C1] ═════════════
  {
    const tTre = W_('três', 0, 0.1), tOur = W_('ouro', 0, C1 - 0.5);
    cue(0.05, 'pop', -6); cue(tOur - 0.9, 'riser', -8); cue(tOur, 'impact', -4); cue(tOur + 0.2, 'shimmer', -6);
    const FAN = AC.fan(3, 540, 1080, { spread: 250, rotStep: 12 });
    SC.pacote = {
      noHeadline: () => true,
      back: (T, K, t) => AC.stage(K, t, { bg: 'arcade', rays: { y: 1000, a: 0.38 * AC.prog(t, tOur, 0.3) }, flash: AC.flash(t, [tOur], 0.3), shake: t > tOur - 0.6 && t < tOur ? 6 * AC.prog(t, tOur - 0.6, 0.6) : 0 }, (K, t) => {
        const s = AC.pop(t, 0.02) * 1.05, gone = AC.prog(t, tOur + 0.25, 0.35);
        if (gone < 1) { K.save(); K.globalAlpha = 1 - gone; AC.pack(K, 540, 1060 + gone * 500, s * (1 - gone * 0.3), t, { tear: AC.prog(t, tOur, 0.45), shake: AC.prog(t, tOur - 0.9, 0.9) * (t < tOur ? 1 : 0), glow: AC.prog(t, tOur - 0.4, 0.4), label: 'HÁBITOS', sub: '3 CARTAS' }); K.restore(); }
        AC.burst(K, 540, 700, t, tOur, AC.C.gold, { seed: 11 });
        FAN.forEach((p, i) => { const t0 = tOur + 0.15 + i * 0.1; if (t < t0) return; const f = AC.fly(t, t0, 0.5, { x: 540, y: 760, rot: 0, s: 0.15 }, { x: p.x, y: p.y + Math.sin(t * 2 + i) * 10, rot: p.rot, s: 0.5 }, { arc: 160, spin: 30 }); AC.card(K, f.x, f.y, f.s, { flip: 0, rot: f.rot, t, back: { col: '#5a2ad8', label: String(i + 1) } }); });
        if (t > tTre && t < tOur) AC.chip(K, '3 HÁBITOS', 540, 1560, { size: 44 });
      }),
    };
  }

  // ═════════════ 02 · comum [C1 → C2] ═════════════
  {
    const tCom = W_('comum', C1, C1 + 0.5), tAgu = W_('água', tCom, tCom + 0.8);
    cue(tCom, 'swoosh', -5); cue(tCom + 0.15, 'pop', -5); cue(tAgu, 'ding', -7);
    SC.comum = {
      noHeadline: () => true,
      back: (T, K, t) => AC.stage(K, t, { bg: 'night', rays: { y: MAIN.y, col: '#bcd4ff', a: 0.22 * AC.prog(t, tCom, 0.3) } }, (K, t) => {
        album(K, t, 0);
        const f = AC.fly(t, C1, 0.35, { x: 290, y: 1104, s: 0.5, rot: -12 }, MAIN, { arc: 40 });
        AC.card(K, f.x, f.y, f.s, Object.assign({}, CARDS[0], { flip: AC.flipAt(t, tCom - 0.05, 0.45), rot: f.rot, tilt: Math.sin(t * 1.4) * 0.45, t, stat: { label: 'Energia', value: AC.count(t, tCom + 0.3, 0.8, 0, 70) }, shine: AC.prog(t, tCom + 0.35, 0.7), glow: 0.3 }));
        AC.burst(K, MAIN.x, MAIN.y, t, tCom + 0.15, '#dfe8ff', { seed: 4 });
        AC.sparkles(K, 160, 560, 760, 900, t, { n: 10, seed: 8, col: '#cfe0ff' });
      }),
    };
  }

  // ═════════════ 03 · rara [C2 → C3] ═════════════
  {
    const tRar = W_('rara', C2, C2 + 0.5), tSol = W_('sol', tRar, tRar + 1.2);
    cue(C2 + 0.35, 'tick', -6); cue(tRar, 'swoosh', -5); cue(tRar + 0.15, 'shimmer', -5); cue(tSol, 'ding', -6);
    SC.rara = {
      noHeadline: () => true,
      back: (T, K, t) => AC.stage(K, t, { bg: 'night', rays: { y: MAIN.y, col: '#5aa8ff', a: 0.4 * AC.prog(t, tRar, 0.3) }, flash: AC.flash(t, [tRar + 0.1], 0.2) * 0.4 }, (K, t) => {
        album(K, t, 1, C2);
        const f = enter(t, C2 + 0.15);
        if (t > C2 + 0.15) AC.card(K, f.x, f.y, f.s, Object.assign({}, CARDS[1], { flip: AC.flipAt(t, tRar - 0.05, 0.45), rot: f.rot, tilt: Math.sin(t * 1.4) * 0.5, t, stat: { label: 'Humor', value: AC.count(t, tRar + 0.3, 0.8, 0, 85) }, shine: AC.prog(t, tRar + 0.35, 0.7), glow: 0.7 * AC.prog(t, tRar, 0.3) }));
        AC.burst(K, MAIN.x, MAIN.y, t, tRar + 0.15, '#5aa8ff', { seed: 5 });
        if (t > tSol) AC.chip(K, '+ HUMOR', 840, 600 - 30 * AC.prog(t, tSol, 0.4), { size: 40, col: '#7ac0ff' });
      }),
    };
  }

  // ═════════════ 04 · lendaria [C3 → C4] ═════════════
  {
    const tLen = W_('lendária', C3, C3 + 0.9), tLon = W_('longe', tLen, tLen + 1.4), tDor = W_('dormir', tLon, tLon + 1.0);
    cue(C3 + 0.3, 'riser', -6); cue(tLen, 'impact', -3); cue(tLen + 0.1, 'shimmer', -4); cue(tLon, 'whoosh', -6); cue(tDor, 'ding', -6);
    SC.lendaria = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const up = AC.prog(t, C3 + 0.4, tLen - C3 - 0.4), on = t >= tLen;
        return AC.stage(K, t, { bg: on ? 'gold' : 'arcade', rays: { y: MAIN.y, col: '#ffd870', a: on ? 0.55 : 0.2 * up, speed: on ? 0.35 : 1.2 }, flash: AC.flash(t, [tLen], 0.4), shake: on && t < tLen + 0.3 ? 10 : 0 }, (K, t) => {
          album(K, t, 2, C3);
          const f = enter(t, C3 + 0.15);
          const sh = on ? 0 : AC.shakeAt(t, C3 + 0.4, tLen, 9);
          if (t > C3 + 0.15) AC.card(K, f.x + sh, f.y, f.s * (1 + 0.06 * AC.pop(t, tLen) * (on ? 1 : 0)), Object.assign({}, CARDS[2], { flip: AC.flipAt(t, tLen - 0.05, 0.4), rot: f.rot + sh * 0.3, tilt: Math.sin(t * 1.4) * 0.5, t, art: phoneArt(tLon), glow: on ? 1 : 0.6 * up, back: { col: on ? '#c88a1a' : up > 0.5 ? '#a8620a' : '#5a2ad8', label: '?' }, stat: { label: 'Sono', value: AC.count(t, tLen + 0.3, 0.9, 0, 99) }, shine: AC.prog(t, tLen + 0.3, 0.8) }));
          AC.burst(K, MAIN.x, MAIN.y, t, tLen, AC.C.gold, { seed: 9 });
          AC.burst(K, MAIN.x, MAIN.y, t, tLen + 0.25, '#ffffff', { seed: 13 });
          if (on) AC.sparkles(K, 100, 520, 880, 980, t, { n: 26, seed: 2, col: '#fff2a8' });
          AC.banner(K, 'LENDÁRIA!', 540, 500, t, tLen + 0.1, { size: 136 });
        });
      },
    };
  }

  // ═════════════ 05 · colecao [C4 → end] ═════════════
  {
    const tTre = W_('três', C4, C4 + 0.4), tNiv = W_('nível', tTre, DUR_END() - 0.4);
    cue(tTre, 'swoosh', -5); cue(tNiv, 'stamp', -4); cue(tNiv + 0.1, 'shimmer', -5);
    const FAN = AC.fan(3, 540, 1060, { spread: 270, rotStep: 11, arc: 50 });
    SC.colecao = {
      noHeadline: () => true,
      back: (T, K, t) => AC.stage(K, t, { bg: 'violet', rays: { y: 1000, col: '#ffd870', a: 0.3 + 0.25 * AC.prog(t, tNiv, 0.3) }, flash: AC.flash(t, [tNiv], 0.3) * 0.6 }, (K, t) => {
        const POS = [0, 2, 1];
        [0, 1, 2].forEach(i => {
          const from = i === 2 ? MAIN : { x: SLOTS[i].x, y: SLOTS[i].y, s: SLOTS[i].s, rot: 0 }, p = FAN[POS[i]];
          const f = AC.fly(t, i === 2 ? C4 : tTre - 0.1 + i * 0.08, 0.5, from, { x: p.x, y: p.y + Math.sin(t * 2 + i) * 8, rot: p.rot, s: i === 2 ? 0.64 : 0.52 }, { arc: 80 });
          AC.card(K, f.x, f.y, f.s, Object.assign({}, CARDS[i], { rot: f.rot, t, art: i === 2 ? phoneArt(-1) : undefined, glow: i === 2 ? 0.8 : 0.3, shine: AC.prog(t, tNiv + i * 0.1, 0.6) }));
        });
        AC.burst(K, 540, 1000, t, tNiv, AC.C.gold, { seed: 21 });
        AC.banner(K, 'SUBIU DE NÍVEL!', 540, 1560, t, tNiv, { size: 104, rot: -3 });
        if (t > tTre && t < tNiv) AC.chip(K, 'COLEÇÃO 3/3', 540, 1560, { size: 44 });
      }),
    };
  }
})();
