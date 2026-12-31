/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "As histórias em vidro" · test reel for the stained-glass format. Every pane lights on its word.
(() => {
  const P_ = VI.pal, w = (word, from, fb) => wordAt(word, from, 1, fb), S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, END = DUR_END();
  const idx = (word, from = 0) => { for (let i = from; i < WORDS.length; i++) if (String(WORDS[i].w || '').toLowerCase().replace(/[^a-zà-ú-]/g, '') === word) return i; return -1; };
  VI.capEm = {}; WORDS.forEach((_, i) => { VI.capEm[i] = false; }); ['ninguém', 'histórias', 'vidro', 'cobalto', 'ouro', 'sol'].forEach(k => { const i = idx(k); if (i >= 0) VI.capEm[i] = true; });
  VI.leadAt(C1); VI.leadAt(C3);
  // ═════ 01 · ler [0 → C1] "Na Idade Média, quase ninguém sabia ler." ═════
  const T_ID = w('idade', 0, 0.3), T_NI = w('ninguém', T_ID, 1.4), T_LE = w('ler', T_NI, 2.4);
  cue(T_ID, 'swoosh', -8); cue(T_NI, 'pop', -6); cue(T_LE, 'impact', -4); kick(T_LE + 0.02, 0.8, 0.5);
  SC.ler = {
    noHeadline: () => true,
    back: (T, K, t) => VI.bg.window(K, t, { tint: 'violet' }),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.03 * Math.min(1, t / C1) }),
    draw(T, K, t) {
      VI.hills(K, 1420, { t, lit: 0.8 });
      VI.book(K, 540, 820, 1.25 * Math.min(1, VI.pop(t, 0.05)), { t, lit: VI.lit(t, 0.05), glow: Math.exp(-Math.max(0, t - T_ID) * 2.5) * 0.5 });
      VI.crack(K, 540, 800, 300, VI.draw(t, T_LE, 0.35));
      const people = [[210, 1640, 0.62, P_.emerald, P_.amber], [540, 1700, 0.7, P_.cobalt, P_.ruby], [870, 1640, 0.62, P_.violet, P_.gold]];
      people.forEach(([x, y, s, robe, mantle], i) => { const ti = T_NI + i * 0.12; VI.figure(K, x, y + (1 - Math.min(1, VI.pop(t, ti - 0.1))) * 120, s, { t, seed: i, robe, mantle, lit: VI.lit(t, ti), glow: Math.exp(-Math.max(0, t - ti) * 3) * 0.5, face: t > T_LE ? 'shock' : 'calm', arm: i === 1 && t > T_LE ? 'up' : 'down', hair: [P_.brown, P_.amber, '#5a3418'][i], flip: i === 2 }); });
      VI.rays(K, t, { a: 0.8 });
    },
    top: (T, K, t) => VI.captions(K, t),
  };
  // ═════ 02 · vidro [C1 → C2] "Então as igrejas contavam as histórias em vidro." — the rose window lights ring by ring ═════
  const T_IG = w('igrejas', C1, C1 + 0.5), T_HI = w('histórias', T_IG, C1 + 1.4), T_VI = w('vidro', T_HI, C1 + 2.2);
  cue(T_IG, 'swoosh', -8); VI.sweepAt(T_VI - 0.05, { dur: 0.9 }); kick(T_VI + 0.05, 0.6, 0.3);
  const MED = [[220, 1300, (K, x, y, t) => VI.tree(K, x, y + 120, 0.42, { t, fruit: true })], [540, 1420, (K, x, y, t) => VI.boat(K, x, y + 70, 0.5, { t })], [860, 1300, (K, x, y, t) => VI.tower(K, x, y + 120, 0.4, { t })]];
  MED.forEach((_, i) => cue(T_HI + i * 0.14, 'ding', -10));
  SC.vidro = {
    noHeadline: () => true,
    back: (T, K, t) => VI.bg.window(K, t, { tint: 'blue', lit: 0.7 }),
    cam: t => ({ x: 0, y: 0, z: 1.02 - 0.02 * Math.min(1, (t - C1) / (C2 - C1)) }),
    draw(T, K, t) {
      VI.rose(K, 540, 860, 330, { t, p: VI.draw(t, C1 + 0.05, Math.max(0.6, T_HI - C1 - 0.1)), lit: 1, inner: k => VI.star(k, 540, 860, 80, { t, col: P_.ruby }) });
      MED.forEach(([x, y, f], i) => { const ti = T_HI + i * 0.14, k = VI.pop(t, ti - 0.05); if (k < 0.01) return; VI.medallion(K, x, y, 150 * Math.min(1.08, k), { t, lit: Math.max(0.5, VI.lit(t, ti)), glow: Math.exp(-Math.max(0, t - ti) * 3) * 0.5, col: [P_.sky, P_.azure, P_.violet][i], inner: Kc => f(Kc, x, y, t) }); });
      VI.rays(K, t);
    },
    top: (T, K, t) => VI.captions(K, t),
  };
  // ═════ 03 · metal [C2 → C3] "Cada cor vinha de um metal: cobalto para o azul, ouro para o vermelho." ═════
  const T_ME = w('metal', C2, C2 + 1.0), T_CO = w('cobalto', T_ME, C2 + 1.5), T_AZ = w('azul', T_CO, C2 + 2.0), T_OU = w('ouro', T_AZ, C2 + 2.5), T_VE = w('vermelho', T_OU, C2 + 3.0);
  cue(T_ME, 'thud', -6); cue(T_CO, 'pop', -6); cue(T_AZ, 'ding', -6); cue(T_OU, 'pop', -6); cue(T_VE, 'ding', -4); kick(T_VE + 0.04, 0.7, 0.4);
  SC.metal = {
    noHeadline: () => true,
    back: (T, K, t) => VI.bg.window(K, t, { tint: 'amber', lit: 0.75 }),
    draw(T, K, t) {
      // the furnace: an arch of stone panes with the flame inside
      const fk = Math.min(1, VI.pop(t, C2 + 0.05));
      VI.pane(K, [[300, 1720], [300, 1420], ...VI.arcP(540, 1420, 240, 200, 180, 360, 16).slice(1), [780, 1720]], '#6b5a4a', { t, lit: 1 });
      VI.flame(K, 540, 1700, 1.15 * fk * (t > T_ME ? 1 + 0.08 * Math.sin(t * 6) : 0.7), { t, lit: 1, glow: t > T_ME ? 0.3 : 0 });
      const side = (x, col, tA, tB, name, s0) => { const k = Math.max(0.82 * VI.pop(t, C2 + 0.15 + (x > 540 ? 0.12 : 0)), VI.pop(t, tA - 0.1)); if (k < 0.01) return; const lit = Math.max(t > tA ? 0.45 : 0.2, VI.lit(t, tB));
        VI.medallion(K, x, 900, 200 * Math.min(1.06, k), { t, col, ring: P_.gold, lit, glow: Math.exp(-Math.max(0, t - tB) * 2.5) * 0.7, inner: Kc => { VI.pane(Kc, VI.poly.star(x, 900, 70, 160, 8, -90 + t * 12), col, { t, lit, lead: 7 }); } });
        VI.label(K, x, 1180, name, { t, p: VI.draw(t, tA, 0.3), size: 52 }); };
      side(290, P_.cobalt, T_CO, T_AZ, 'COBALTO');
      side(790, P_.ruby, T_OU, T_VE, 'OURO');
      VI.rays(K, t, { a: 0.7 });
    },
    top: (T, K, t) => VI.captions(K, t),
  };
  // ═════ 04 · sol [C3 → END] "E a história só aparecia quando o sol batia." — a dark window, the sun lights it pane by pane ═════
  const T_AP = w('aparecia', C3, C3 + 1.0), T_SO = w('sol', T_AP, C3 + 1.8), T_BA = w('batia', T_SO, C3 + 2.2);
  cue(T_AP, 'swoosh', -8); VI.sweepAt(T_SO + 0.02, { dur: 1.0, dir: 'diag' }); kick(T_SO + 0.05, 0.9, 0.4); cue(T_BA, 'boom', -6);
  SC.sol = {
    noHeadline: () => true,
    back: (T, K, t) => VI.bg.window(K, t, { tint: t > T_SO + 0.3 ? 'blue' : 'night', lit: t > T_SO + 0.3 ? 0.9 : 0.5 }),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.04 * VI.draw(t, T_SO, 1.4) }),
    draw(T, K, t) {
      const dim = 0.12 + 0.18 * VI.draw(t, T_AP, 0.5);
      const sy = 760 - 180 * VI.draw(t, T_SO - 0.1, 0.8);
      VI.sun(K, 640, sy + 120, 110, { t, lit: Math.max(dim, VI.lit(t, T_SO - 0.05)), glow: t > T_SO ? 0.3 : 0 });
      VI.hills(K, 1240, { t, lit: dim });
      VI.water(K, 1500, { t, lit: dim, rows: 4 });
      VI.tower(K, 880, 1300, 0.85, { t, lit: dim });
      VI.tree(K, 190, 1330, 0.75, { t, lit: dim, fruit: true });
      VI.boat(K, 560, 1560, 0.55, { t, lit: dim });
      VI.figure(K, 450, 1390, 0.8, { t, lit: dim, arm: t > T_SO ? 'up' : 'down', face: t > T_SO ? 'smile' : 'calm', robe: P_.cobalt, mantle: P_.ruby, halo: false });
      VI.bird(K, 260 + (t - C3) * 40, 820 + VI.bob(t, 2, 10), 0.6, { t, lit: dim });
      VI.rays(K, t, { a: VI.draw(t, T_SO, 0.8) });
    },
    top: (T, K, t) => VI.captions(K, t),
  };
})();
