/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Um tsunami não começa na praia" · test reel for the woodblock format. Every print change lands on its word.
(() => {
  const P_ = UK.pal, w = (word, from, fb) => wordAt(word, from, 1, fb), S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4));
  const C1 = S(1) - 0.08, C2 = S(2) - 0.08, C3 = S(3) - 0.08, END = DUR_END();
  const clp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // key words in vermilion (indices from build/word_index.txt are looked up by text, so a new voice keeps working)
  const idx = (word, from = 0) => { for (let i = from; i < WORDS.length; i++) if (String(WORDS[i].w || WORDS[i].word || '').toLowerCase().replace(/[^a-zà-ú-]/g, '') === word) return i; return -1; };
  UK.capEm = {}; WORDS.forEach((_, i) => { UK.capEm[i] = false; }); ['tsunami', 'fundo', 'mexe', 'invisível', 'parede'].forEach(k => { const i = idx(k); if (i >= 0) UK.capEm[i] = true; });
  UK.cloudsAt(C1); UK.cloudsAt(C3);
  const shore = (K, t, y) => {   // sand strip with houses and a pine (the coast)
    UK.print(K, [[-60, y], ...[0, 1, 2, 3, 4, 5, 6].map(i => [i * 190, y - 10 + Math.sin(i * 1.7) * 8]), [1140, y], [1140, 2000], [-60, 2000]], P_.sand, { lw: 5 });
  };
  // ═════ 01 · praia [0 → C1] "Um tsunami não começa na praia." ═════
  const T_TS = w('tsunami', 0, 0.3), T_NAO = w('não', T_TS, 0.8), T_PR = w('praia', T_NAO, 1.8);
  cue(T_TS, 'swoosh', -8); cue(T_NAO, 'pop', -8); cue(T_PR, 'pop', -8);
  SC.praia = {
    noHeadline: () => true,
    back: (T, K, t) => UK.bg.print(K, t),
    cam: t => ({ x: 0, y: 0, z: 1.0 + 0.04 * clp(t / C1) }),
    draw(T, K, t) {
      UK.sun(K, 820, 600, 86, { p: UK.pop(t, 0.15) });
      UK.mountain(K, 300, 1080, 760, 470, { p: UK.draw(t, 0, 0.7) });
      UK.clouds(K, 860, { t, bands: [[-260, 0, 560, 58], [560, 60, 620, 54]] });
      UK.sea(K, 1060, { t, r: 44, bottom: 1300 });
      // far out at sea, the wave everyone pictures: small, and crossed out on "não"
      const wp = UK.draw(t, T_TS, 0.6); UK.wave(K, 600, 1150, 340, 300, { t, p: wp, seed: 1 });
      if (t > T_NAO) { const k = UK.draw(t, T_NAO, 0.25), k2 = UK.draw(t, T_NAO + 0.15, 0.25); UK.line(K, [[610, 880], [960, 1170]], { lw: 14, col: P_.red, p: k }); UK.line(K, [[960, 880], [610, 1170]], { lw: 14, col: P_.red, p: k2 }); }
      shore(K, t, 1290);
      const hp = UK.pop(t, T_PR); if (hp > 0.01) { UK.house(K, 640, 1420, 0.9 * hp); UK.house(K, 860, 1440, 0.75 * hp, { roof: P_.ochre }); }
      UK.pine(K, 170, 1470, 0.85, { t, p: UK.draw(t, 0.2, 0.6) });
      UK.traveler(K, 420, 1480, 0.55, { t, robe: P_.indigo });
      UK.crane(K, 200 + t * 70, 700 + UK.bob(t, 2, 12), 0.55, { t });
    },
    top: (T, K, t) => UK.captions(K, t),
  };
  // ═════ 02 · fundo [C1 → C2] "Começa no fundo do mar, quando a terra se mexe." — a cross-section of the sea ═════
  const T_FU = w('fundo', C1, C1 + 0.7), T_TE = w('terra', T_FU, C1 + 2.4), T_MX = w('mexe', T_TE, C1 + 3.2);
  cue(T_FU, 'swoosh', -8); cue(T_MX, 'thud', -2); kick(T_MX + 0.02, 0.9, 0.5);
  const SURF = 760, FLOOR = 1340;
  SC.fundo = {
    noHeadline: () => true,
    back: (T, K, t) => UK.bg.print(K, t, { skyH: 640 }),
    cam: t => { const sh = t > T_MX ? UK.shake(t, T_MX, 10) * Math.exp(-(t - T_MX) * 3) : 0; return { x: sh, y: sh * 0.6, z: 1.0 }; },
    draw(T, K, t) {
      const u = clp((t - T_MX) / 0.35), lift = 70 * Math.sin(Math.min(1, u) * Math.PI / 2);
      // the water column, indigo deepening to the floor
      const bump = t > T_MX ? 34 * Math.exp(-Math.pow((t - T_MX - 0.6) * 1.4, 2)) : 0;
      const surf = x => SURF + Math.sin(x * 0.012 + t * 1.2) * 6 - bump * Math.exp(-Math.pow((x - 640) / 220, 2));
      const wpts = []; for (let x = -60; x <= 1140; x += 20) wpts.push([x, surf(x)]); wpts.push([1140, FLOOR + 200], [-60, FLOOR + 200]);
      UK.print(K, wpts, (() => { const g = K.createLinearGradient(0, SURF, 0, FLOOR); g.addColorStop(0, P_.blue); g.addColorStop(1, P_.indigo); return g; })(), { lw: 5 });
      UK.boat(K, 300, surf(300) + 6, 0.55, { t });
      // depth ticks along the left edge
      for (let k = 0; k < 5; k++) { const yy = SURF + 90 + k * 100; UK.line(K, [[70, yy], [110, yy]], { lw: 3, col: P_.pale, p: UK.draw(t, C1 + 0.1 + k * 0.08, 0.2) }); }
      // the floor: two plates; the right one jumps up on "mexe"
      const fp = UK.draw(t, T_FU - 0.1, 0.5);
      if (fp > 0) {
        const L = [[-60, FLOOR], [200, FLOOR - 20], [520, FLOOR + 10], [600, FLOOR + 30], [560, 2000], [-60, 2000]];
        const R = [[600, FLOOR + 30 - lift], [800, FLOOR - 10 - lift], [1140, FLOOR - 30 - lift], [1140, 2000], [560, 2000]];
        K.save(); K.globalAlpha *= fp;
        UK.print(K, L, P_.ochre, { lw: 6 }); UK.print(K, R, P_.sand, { lw: 6 });
        [[0, 1440], [240, 1500], [80, 1590], [700, 1460 - lift * 0.5], [930, 1540 - lift * 0.5]].forEach(([x, y], i) => UK.line(K, [[x, y], [x + 120, y + 10], [x + 200, y - 6]], { lw: 3, col: P_.wood }));
        K.restore();
      }
      // the push: rings rise from the break toward the surface
      if (t > T_MX) for (let k = 0; k < 4; k++) { const a = (t - T_MX - k * 0.22); if (a <= 0 || a > 1.6) continue; const r = 60 + a * 380; K.save(); K.globalAlpha *= clp(1.4 - a); K.strokeStyle = P_.pale; K.lineWidth = 6; K.setLineDash([26, 18]); K.beginPath(); K.arc(600, FLOOR + 20, r, Math.PI * 1.08, Math.PI * 1.92); K.stroke(); K.restore(); }
      // the arrow of the shove, vermilion
      const ap = UK.draw(t, T_MX, 0.3); if (ap > 0) { UK.line(K, [[860, FLOOR + 160 - lift], [860, FLOOR + 40 - lift]], { lw: 12, col: P_.red, p: ap }); if (ap > 0.9) UK.print(K, [[828, FLOOR + 60 - lift], [860, FLOOR + 10 - lift], [892, FLOOR + 60 - lift]], P_.red, { lw: 4 }); }
      UK.crane(K, 760 + (t - C1) * 50, 560 + UK.bob(t, 4, 10), 0.45, { t, flip: true });
    },
    top: (T, K, t) => UK.captions(K, t),
  };
  // ═════ 03 · alto [C2 → C3] "A água sobe pouco em alto-mar, quase invisível." — the swell passes under a boat ═════
  const T_SO = w('sobe', C2, C2 + 0.6), T_AM = w('alto-mar', T_SO, C2 + 1.6), T_IN = w('invisível', T_AM, C2 + 2.6);
  cue(T_SO, 'swoosh', -10); cue(T_IN, 'pop', -8);
  SC.alto = {
    noHeadline: () => true,
    back: (T, K, t) => UK.bg.print(K, t, { skyCol: 'rgba(207,74,47,0.6)' }),
    cam: t => ({ x: 0, y: 0, z: 1.02 - 0.02 * clp((t - C2) / 3) }),
    draw(T, K, t) {
      UK.sun(K, 280, 760, 70, { p: UK.pop(t, C2) });
      UK.clouds(K, 820, { t, bands: [[-200, 0, 620, 56], [600, 70, 560, 50]] });
      const bx = -200 + (t - T_SO) * 330, bh = 46 * UK.draw(t, T_SO, 0.6);
      const surf = UK.swell(K, 1180, { t, bump: { x: bx, h: bh, w: 200 } });
      UK.boat(K, 540, surf(540) + 4, 0.95, { t });
      // a thin vermilion height mark that follows the swell: barely a hand
      if (t > T_AM - 0.1) { const k = UK.draw(t, T_AM - 0.1, 0.3), x = clp(bx, 120, 960); UK.line(K, [[x, 1180], [x, surf(x)]], { lw: 6, col: P_.red, p: k }); UK.line(K, [[x - 22, 1180], [x + 22, 1180]], { lw: 4, col: P_.red, p: k }); UK.line(K, [[x - 22, surf(x)], [x + 22, surf(x)]], { lw: 4, col: P_.red, p: k }); }
      // "quase invisível": the deep below, the swell above, nothing to see
      UK.crane(K, 820 - (t - C2) * 60, 640 + UK.bob(t, 6, 10), 0.5, { t, flip: true });
    },
    top: (T, K, t) => UK.captions(K, t),
  };
  // ═════ 04 · parede [C3 → END] "Perto da costa, ela freia, se empilha e vira uma parede." — the wave builds on three words ═════
  const T_CO = w('costa', C3, C3 + 0.7), T_FR = w('freia', T_CO, C3 + 1.6), T_EM = w('empilha', T_FR, C3 + 2.4), T_PA = w('parede', T_EM, C3 + 3.6);
  cue(T_FR, 'swoosh', -8); cue(T_EM, 'swoosh', -6); cue(T_PA, 'boom', -2); kick(T_PA + 0.02, 1, 0.5);
  SC.parede = {
    noHeadline: () => true,
    back: (T, K, t) => UK.bg.print(K, t, { skyCol: 'rgba(31,58,102,0.9)', skyH: 900 }),
    cam: t => { const sh = t > T_PA ? UK.shake(t, T_PA, 8) * Math.exp(-(t - T_PA) * 2.5) : 0; return { x: sh, y: 0, z: 1.0 + 0.05 * clp((t - T_EM) / 1.5) }; },
    draw(T, K, t) {
      UK.mountain(K, 860, 1200, 520, 330, { p: 1 });
      UK.clouds(K, 940, { t, bands: [[420, 0, 520, 50], [-200, 70, 520, 50]] });
      // the coast on the right
      const cp = UK.draw(t, T_CO - 0.15, 0.5);
      K.save(); K.translate(0, (1 - cp) * 200);
      UK.print(K, [[640, 1330], [800, 1300], [1140, 1290], [1140, 2000], [640, 2000]], P_.sand, { lw: 5 });
      UK.house(K, 820, 1350, 0.6); UK.house(K, 980, 1360, 0.5, { roof: P_.ochre }); UK.pine(K, 720, 1360, 0.6, { t });
      K.restore();
      // the wave: low, then taller on "freia", taller on "empilha", a wall on "parede"
      const k1 = UK.draw(t, T_FR, 0.5), k2 = UK.draw(t, T_EM, 0.5), k3 = UK.draw(t, T_PA - 0.1, 0.45);
      const H = 260 + 220 * k1 + 260 * k2 + 360 * k3, Wd = 620 + 120 * k2 + 160 * k3;
      UK.wave(K, -120 + 60 * k3, 1480, Wd, H, { t, p: UK.draw(t, C3, 0.4), seed: 3 });
      UK.sea(K, 1440, { t, r: 40, bottom: 2000 });
      UK.boat(K, 330, 1450 + UK.bob(t, 1, 6), 0.5, { t });
    },
    top: (T, K, t) => UK.captions(K, t),
  };
})();
