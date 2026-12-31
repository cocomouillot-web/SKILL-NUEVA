/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Felt test reel · "o time de defesa" ═════════════
// 01 corpo  [0 → C1]   a beating felt heart; "time" three white-cell plushies are pressed onto the board; "defesa" a shield
//                      drops into the middle one's hands.
// 02 virus  [C1 → C2]  "vírus" a spiky green germ is pressed on and shakes; "glóbulos brancos" white cells run in from both
//                      sides with felt dust puffs; the germ gets scared.
// 03 cerco  [C2 → C3]  "cercam" six cells circle the germ; "chamam" an SOS tag swings in; "reforços" three more drop in;
//                      "vencer" the germ shrinks and bursts into felt bits, everyone cheers, a star.
// 04 forte  [C3 → end] "dormir" a cell sleeps in a felt bed under the moon; "água" a glass of water fills; "forte" the hero
//                      cell flexes in front with a heart.
(() => {
  const P = FT.pal, cell = (o) => Object.assign({ kind: 'blob', col: P.white, belly: '#fde7e7', stitch: P.pink }, o);
  // red blood cells drifting in the background (this reel's prop): a red felt disc with a darker dimple
  const RBC = [[150, 560, 0.9, 0], [430, 700, 0.7, 1.3], [760, 540, 1.0, 2.1], [960, 800, 0.75, 0.6], [300, 880, 0.6, 2.8], [620, 860, 0.55, 1.9]];
  const bloodCells = (K, t, t0) => RBC.forEach(([x, y, s, ph], i) => { const st = FT.stick(t - t0 - i * 0.07); const dx = ((t * 40 + x) % 1300) - 110; FT.at(K, dx, y + Math.sin(t * 1.3 + ph) * 18, Object.assign(st, { rot: t * 12 + ph * 40 }), () => { FT.oval(K, 0, 0, 62 * s, 50 * s, '#d9534f', { stitch: '#f6b3ad', inset: 8 * s, lw: 2.6, seed: 31 + i }); FT.oval(K, 0, 0, 28 * s, 20 * s, '#b83c3a', { depth: 1, shadow: 0.2, fuzz: 0.5, seed: 41 + i }); }); });
  const puff = (K, x, y, age, seed) => { if (age < 0 || age > 0.6) return; for (let i = 0; i < 4; i++) { const a = age / 0.6; FT.circle(K, x - 40 * a - i * 26 * a, y - 10 - i * 8 * (1 - a), 16 * (1 - a) + 4, '#f3e8dc', { a: 1 - a, depth: 1, shadow: 0.3, fuzz: 0.6, seed: seed + i }); } };

  // ── 01 · corpo ──
  const tCor = wordAt('corpo', 0, 1, 0.3), tTim = wordAt('time', 0, 1, 1.3), tDef = wordAt('defesa', 0, 1, 2);
  cue(tCor, 'pop', -6); cue(tTim, 'pop', -3); cue(tDef, 'thud', -3); kick(tDef + 0.03, 0.4, 0.3);
  SC.corpo = {
    noHeadline: () => true,
    back: (T, K, t) => FT.board(K, t, { col: '#f0a9a0' }),
    draw(T, K, t) {
      const beat = 1 + 0.06 * Math.max(0, Math.sin(t * 7.5)) ** 8;
      FT.at(K, 790, 700, Object.assign(FT.stick(t - tCor + 0.1), {}), () => { K.scale(beat, beat); FT.heart(K, 0, 0, 0.95, P.red); });
      FT.at(K, 250, 640, FT.stick(t - 0.15), () => FT.cloud(K, 0, 0, 0.7, { col: '#fde9e6', stitch: P.red }));
      [[250, 1380, -0.15, 1], [540, 1400, tTim - 0.05, 0], [830, 1380, tTim + 0.12, 2]].forEach(([x, y, t0, sd], i) => {
        const st = FT.stick(t - t0); FT.at(K, x, y, st, () => FT.critter(K, 0, 0, i === 1 ? 1.12 : 0.9, cell({ t, seed: sd, arms: i === 1 && t > tDef ? 'up' : 'down', mood: t > tDef ? 'wow' : 'happy' })));
      });
      const sd = FT.stick(t - tDef); FT.at(K, 540, 930 + Math.sin(t * 5) * 6, sd, () => FT.shield(K, 0, 0, 0.75, P.blue, { rot: Math.sin(t * 3) * 4 }));
    },
    top: (T, K, t) => { FT.captions(K, t); FT.disc(K, t, C1, { col: '#8bc34a', from: [540, 1100] }); },
  };

  // ── 02 · virus ──
  const tVir = wordAt('vírus', C1, 1, C1 + 0.8), tEnt = wordAt('entra', C1, 1, C1 + 1.2), tGlo = wordAt('glóbulos', C1, 1, C1 + 2), tCor2 = wordAt('correndo', C1, 1, C1 + 3.4);
  cue(tVir, 'thud', -2); cue(tEnt, 'impact', -6); cue(tGlo, 'swoosh', -4); cue(tCor2, 'swoosh', -6); kick(tVir + 0.05, 0.6, 0.6);
  const RUN = [[-1, 260, 1380, 0], [-1, 120, 1220, 0.15], [1, 820, 1380, 0.07], [1, 960, 1220, 0.22]];
  SC.virus = {
    noHeadline: () => true,
    back: (T, K, t) => FT.board(K, t, { col: '#8fc7b8' }),
    draw(T, K, t) {
      bloodCells(K, t, C1 + 0.05);
      FT.at(K, 0, 0, FT.stick(t - C1), () => FT.hill(K, 1420, '#6aa88f', { amp: 20, seed: 4, key: 'vh' }));
      const sh = t > tEnt ? Math.sin((t - tEnt) * 40) * 10 * Math.exp(-(t - tEnt) * 4) : 0, scared = t > tGlo + 0.4;
      FT.at(K, 540 + sh, 1170, FT.stick(t - tVir + 0.1), () => FT.critter(K, 0, 0, 1.15, { t, kind: 'germ', mood: scared ? 'scared' : 'angry', bob: 1.4, arms: scared ? 'up' : 'flex', seed: 4 }));
      RUN.forEach(([side, x, y, d], i) => {
        const a = t - tGlo - d; if (a < -0.05) return; const u = FT.prog(a, 0, 0.7), px = side < 0 ? -200 + (x + 200) * u : 1280 - (1280 - x) * u;
        FT.critter(K, px, y, 0.72, cell({ t: t * 1.6, seed: i, flip: side > 0, arms: u < 1 ? 'up' : 'down', mood: 'angry', bob: u < 1 ? 2 : 1 }));
        puff(K, px - side * 60, y, a - 0.1, i * 9);
        if (u < 1) FT.stitch(K, [[px - side * 120, y - 140], [px - side * 300, y - 140]], P.white, 1, { len: 18, gap: 12 });
      });
    },
    top: (T, K, t) => { FT.captions(K, t); FT.disc(K, t, C1, { col: '#8bc34a', from: [540, 1100] }); },
  };

  // ── 03 · cerco ──
  const tCer = wordAt('cercam', C2, 1, C2 + 0.4), tCha = wordAt('chamam', C2, 1, C2 + 1.7), tRef = wordAt('reforços', C2, 1, C2 + 2.2), tVen = wordAt('vencer', C2, 1, C2 + 4.2);
  cue(tCer, 'swoosh', -4); cue(tCha, 'ding', -4); cue(tRef, 'pop', -3); cue(tVen, 'boom', -4); kick(tVen + 0.05, 0.9, 0.6);
  SC.cerco = {
    noHeadline: () => true,
    back: (T, K, t) => FT.board(K, t, { col: '#c3b2e0' }),
    draw(T, K, t) {
      const cx = 540, cy = 1020, rot = (t - C2) * 0.35, ring = FT.prog(t, tCer - 0.1, 0.6);
      const gone = FT.prog(t, tVen, 0.3), cheer = t > tVen + 0.1;
      if (t > tVen) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = (t - tVen) * 700, g = 900 * (t - tVen) ** 2; FT.circle(K, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7 + g, 16, i % 2 ? P.lime : P.purple, { depth: 2, shadow: 0.4, a: 1 - FT.prog(t, tVen + 0.4, 0.4) }); }
      const RING = []; for (let i = 0; i < 6; i++) { const a = rot + i / 6 * Math.PI * 2, r = 370 * ring + 650 * (1 - ring); RING.push({ i, x: cx + Math.cos(a) * r, y: cy + 230 + Math.sin(a) * r * 0.42, back: Math.sin(a) < 0 }); }
      const drawCell = q => FT.critter(K, q.x, q.y, 0.55, cell({ t, seed: q.i, arms: cheer ? 'up' : q.i % 2 ? 'flex' : 'down', mood: cheer ? 'happy' : 'angry', flip: q.x > cx }));
      RING.filter(q => q.back).sort((a, b) => a.y - b.y).forEach(drawCell);
      if (gone < 1) FT.at(K, cx, cy + 190, { s: 1 - gone * 0.9, rot: gone * 90 }, () => FT.critter(K, 0, 0, 0.95, { t, kind: 'germ', mood: 'scared', seed: 4, arms: 'up' }));
      RING.filter(q => !q.back).sort((a, b) => a.y - b.y).forEach(drawCell);
      [[170, 640, 0], [910, 650, 0.1], [540, 520, 0.2]].forEach(([x, y, d], i) => { const st = FT.stick(t - tRef - d); FT.at(K, x, y + 260 * 0, st, () => FT.critter(K, 0, 0, 0.5, cell({ t, seed: 7 + i, arms: cheer ? 'up' : 'wave', mood: cheer ? 'happy' : 'wow' }))); });
      const tg = t - tCha; if (tg > 0 && t < tRef + 0.1) FT.at(K, 820, 470, { rot: Math.sin(tg * 5) * 8 * Math.exp(-tg * 1.5), s: Math.min(1, tg * 6) }, () => FT.tag(K, 0, 0, 'SOS', { size: 64, col: P.yellow, stitch: P.red, string: 60 }));
      if (cheer) FT.at(K, cx, cy - 200, FT.stick(t - tVen - 0.15), () => FT.star(K, 0, 0, 1.2, P.yellow, { rot: Math.sin(t * 3) * 8 }));
    },
    top: (T, K, t) => { FT.captions(K, t); FT.disc(K, t, C3, { col: P.navy, from: [540, 1000] }); },
  };

  // ── 04 · forte ──
  const tDor = wordAt('dormir', C3, 1, C3 + 0.9), tAgu = wordAt('água', C3, 1, C3 + 2.3), tFor = wordAt('forte', C3, 1, C3 + 4.5), tTim2 = wordAt('time', C3, 1, C3 + 3.4);
  cue(tDor, 'pop', -4); cue(tAgu, 'pop', -4); cue(tFor, 'stamp', -3); kick(tFor + 0.04, 0.8, 0.5);
  SC.forte = {
    noHeadline: () => true,
    back: (T, K, t) => FT.board(K, t, { col: '#9cc8e8' }),
    draw(T, K, t) {
      const aside = FT.prog(t, tTim2 - 0.1, 0.5);
      FT.at(K, 170, 600, FT.stick(t - C3), () => FT.moon(K, 0, 0, 80, { rot: -15 }));
      [[330, 520], [420, 640], [120, 760]].forEach(([x, y], i) => FT.at(K, x, y, FT.stick(t - C3 - 0.1 - i * 0.08), () => FT.star(K, 0, 0, 0.28, P.yellow, { rot: t * 20 + i * 40 })));
      FT.at(K, 300 - 40 * aside, 1180 - 180 * aside, Object.assign(FT.stick(t - tDor + 0.1), { s: 1 - 0.25 * aside }), () => { FT.bed(K, 0, 0, 0.9); FT.critter(K, -110, -150, 0.42, cell({ t, mood: 'sleep', bounce: false, arms: 'down' })); });
      const lv = FT.prog(t, tAgu - 0.05, 0.6);
      FT.at(K, 830 + 40 * aside, 1180 - 180 * aside, Object.assign(FT.stick(t - tAgu + 0.2), { s: 1 - 0.25 * aside }), () => { FT.cup(K, 0, 0, 1.1, { level: 0.2 + 0.6 * lv }); FT.drop(K, 0, -340 + 20 * Math.sin(t * 3), 0.5, P.sky); });
      const st = FT.stick(t - tFor + 0.12);
      FT.at(K, 540, 1430, st, () => FT.critter(K, 0, 0, 1.25, cell({ t, arms: 'flex', mood: 'happy', seed: 3 })));
      if (t > tFor) FT.at(K, 540, 820, FT.stick(t - tFor - 0.1), () => { const b = 1 + 0.06 * Math.max(0, Math.sin(t * 8)) ** 6; K.scale(b, b); FT.heart(K, 0, 0, 0.6, P.red); });
    },
    top: (T, K, t) => { FT.captions(K, t); FT.disc(K, t, C3, { col: P.navy, from: [540, 1000] }); },
  };
})();
