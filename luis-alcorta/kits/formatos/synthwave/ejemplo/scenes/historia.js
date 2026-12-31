/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═════════════ Example reel · "seu celular vs. o computador da Lua" · four scenes on the synthwave kit ═════════════
// Beats (every one on a word): car on the grid at frame 0 → a neon phone rises on "celular" → wireframe Moon on "Lua", a rocket arc
// draws itself from the phone → 1969 counts up in chrome → CRT types "4 KB" on "kilobytes" → two bars: 1969 tiny, "hoje" shoots up on
// "milhão", 1.000.000x pops in gold → the phone plays a cat video on "gato", hearts float, the car drives off.
(() => {
  const WARP = t => SY.warp(t, CUTS);
  const W_ = (w, from, fb) => wordAt(w, from, 1, fb);

  // ── this reel's own props ──
  function phone(c, x, y, s, t, on, fn) {   // a neon smartphone outline (centre x, y), fn(c, w, h) draws on its screen
    const w = 300 * s, h = 560 * s;
    c.save(); c.fillStyle = 'rgba(10,2,26,0.88)'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 40 * s); c.fill(); c.restore();
    if (fn) { c.save(); c.beginPath(); c.roundRect(x - w / 2 + 16 * s, y - h / 2 + 50 * s, w - 32 * s, h - 100 * s, 14 * s); c.clip(); c.translate(x - w / 2 + 16 * s, y - h / 2 + 50 * s); fn(c, w - 32 * s, h - 100 * s); c.restore(); }
    SY.frame(c, x, y, w, h, 40 * s, SY.C.cyan, { on, w: 7 });
    SY.line(c, x - 40 * s, y - h / 2 + 26 * s, x + 40 * s, y - h / 2 + 26 * s, SY.C.cyan, { on, w: 5 });
    SY.circle(c, x, y + h / 2 - 26 * s, 10 * s, SY.C.cyan, { on, w: 4 });
  }
  function cat(c, x, y, s, col, on, t) {      // a neon cat face drawn for this reel
    const P = SY.geo.path, bl = (t % 2.6) > 2.45 ? 0.2 : 1;
    c.save(); c.translate(x, y); c.scale(s, s);
    SY.neon(c, P([['M', -90, -10], ['L', -100, -110], ['L', -40, -70], ['Q', 0, -84, 40, -70], ['L', 100, -110], ['L', 90, -10], ['Q', 96, 80, 0, 90], ['Q', -96, 80, -90, -10]], true), col, { on, w: 7 / s });
    for (const sx of [-1, 1]) { SY.neon(c, SY.geo.ell(sx * 38, -8, 12, 16 * bl, 20), SY.C.yellow, { on, w: 6 / s }); SY.neon(c, SY.geo.poly([[sx * 50, 30], [sx * 130, 18]]), col, { on, w: 4 / s }); SY.neon(c, SY.geo.poly([[sx * 50, 44], [sx * 128, 50]]), col, { on, w: 4 / s }); }
    SY.neon(c, P([['M', -14, 26], ['L', 14, 26], ['L', 0, 40], ['Z']], true), SY.C.pink, { on, w: 5 / s });
    SY.neon(c, P([['M', 0, 40], ['Q', -10, 58, -26, 52]]), col, { on, w: 4 / s }); SY.neon(c, P([['M', 0, 40], ['Q', 10, 58, 26, 52]]), col, { on, w: 4 / s });
    c.restore();
  }

  // ═════════════ 01 · lua [0 → C1] ═════════════
  {
    const tCel = W_('celular', 0, 0.4), tPot = W_('potente', 0, 1.0), tLev = W_('levou', 0, 2.0), tLua = W_('lua', 0, 2.6);
    cue(0.02, 'riser', -6); cue(tCel, 'pop', -4); cue(tPot, 'shimmer', -6); cue(tLev, 'swoosh', -5); cue(tLua, 'ding', -4);
    SC.lua = {
      noHeadline: () => true,
      back: (T, K, t) => SY.stage(K, t, { sky: 'dusk', palms: true, warp: WARP(t), cam: { z: 1.06 - 0.06 * SY.ease.oc(t / 2), y: -10 * Math.sin(t * 0.7) } }, c => {
        // the car drives into the scene and toward the horizon
        const cu = SY.prog(t, 0, C1), cs = 1.05 - 0.6 * SY.ease.oc(cu);
        SY.car(c, 540 + Math.sin(t * 1.4) * 40 * (1 - cu), 1640 - 260 * SY.ease.oc(cu), cs, t);
        // the phone rises on "celular" and gets an aura on "potente"
        const pu = SY.ease.ob(SY.prog(t, tCel - 0.05, 0.5)), py = 1000 + (1 - pu) * 500;
        if (pu > 0.001) {
          phone(c, 300, py, 0.95, t, SY.flick(t, tCel, 1), (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a0b6e'); g.addColorStop(1, '#ff4f9e'); c.fillStyle = g; c.fillRect(0, 0, w, h); SY.icon(c, 'bolt', w / 2, h / 2, 0.9, SY.C.yellow, { on: SY.flick(t, tPot, 3), t }); });
          if (t > tPot) SY.ring(c, 300, py, 330, SY.prog(t, tPot, 0.6), SY.C.yellow, { w: 6 });
        }
        // the Moon (wireframe sphere) appears top-right on "Lua"; a rocket arc draws itself from the phone on "levou"
        const mu = SY.ease.ob(SY.prog(t, tLua - 0.1, 0.5));
        if (mu > 0.001) SY.wire(c, 'sphere', 800, 640, 150 * mu, { ry: t * 0.4, rx: 0.3, col: '#e8e4ff', col2: '#5a3a9a' });
        const arcP = SY.geo.path([['M', 360, 700], ['C', 420, 380, 640, 360, 720, 560]]);
        const ru = SY.prog(t, tLev, Math.max(0.4, tLua - tLev + 0.2));
        if (ru > 0) { SY.neon(c, arcP, SY.C.pink, { w: 4, reveal: ru }); const [rx, ry, ra] = SY.geo.pointAt(arcP, ru); SY.icon(c, 'rocket', rx, ry, 0.42, SY.C.white, { t, rot: ra / (Math.PI / 180) + 90, col2: SY.C.orange }); }
      }),
    };
  }

  // ═════════════ 02 · memoria [C1 → C2] ═════════════
  {
    const tYr = W_('1969', C1, C1 + 0.3), tMaq = W_('máquina', C1, C1 + 1.2), tKb = W_('kilobytes', C1, C1 + 2.0), tMem = W_('memória', C1, C1 + 2.6);
    cue(tYr, 'tick', -4); cue(tMaq, 'click', -5); cue(tKb, 'type', -4); cue(tMem, 'stamp', -4);
    SC.memoria = {
      noHeadline: () => true,
      back: (T, K, t) => SY.stage(K, t, { sky: 'night', speed: 0.6, mountains: true, warp: WARP(t), cam: { x: SY.slide(t, C1, null), z: 1.02 + 0.02 * Math.sin(t) } }, c => {
        const yr = Math.round(SY.count(t, tYr - 0.1, 0.7, 1950, 1969));
        SY.chrome(c, String(yr), 540, 560, 230, { style: 'chrome', pop: SY.pop(t, tYr - 0.12), shine: SY.prog(t, tYr + 0.6, 0.8) });
        // the old computer: a CRT that types 4 KB on "kilobytes"
        const su = SY.ease.oc(SY.prog(t, tMaq - 0.1, 0.4));
        if (su > 0.001) SY.screen(c, 540, 960 + (1 - su) * 400, 620, 400, t, {}, (c, w, h) => {
          c.fillStyle = '#04140a'; c.fillRect(0, 0, w, h);
          c.font = '40px VT323, "Fallback", monospace'; c.fillStyle = '#7dffb0'; c.textBaseline = 'top';
          ['> MEMORIA TOTAL:', '> ' + SY.type('4 KB', t, tKb, 8)].forEach((l, i) => c.fillText(l, 36, 40 + i * 54));
          if (t > tKb + 0.3) { c.font = '150px VT323, "Fallback", monospace'; c.fillStyle = '#b6ffd2'; c.textAlign = 'center'; c.fillText('4 KB', w / 2, 175); }
          if (Math.floor(t * 2.5) % 2) { c.font = '40px VT323, "Fallback", monospace'; c.fillRect(36 + c.measureText('> ' + SY.type('4 KB', t, tKb, 8)).width + 4, 96, 18, 38); }
        });
        // a memory chip lights up on "memória"
        SY.icon(c, 'chip', 840, 1360, 0.75, SY.C.cyan, { on: SY.flick(t, tMem, 5), col2: SY.C.pink, reveal: SY.prog(t, tMem, 0.5) });
        SY.text(c, 'MEMÓRIA', 330, 1360, 80, SY.C.cyan, { on: SY.flick(t, tMem + 0.08, 6) });
      }),
    };
  }

  // ═════════════ 03 · milhao [C2 → C3] ═════════════
  {
    const tSeu = W_('seu', C2, C2 + 0.2), tMil = W_('milhão', C2, C2 + 1.2), tVez = W_('vezes', C2, C2 + 1.7);
    cue(tSeu, 'pop', -5); cue(tMil, 'impact', -3); cue(tVez, 'cash', -5);
    SC.milhao = {
      noHeadline: () => true,
      back: (T, K, t) => {
        const kz = 1 + 0.05 * Math.exp(-6 * Math.max(0, t - tMil)) * (t > tMil ? 1 : 0);
        SY.stage(K, t, { sky: 'magenta', speed: 2.2, warp: WARP(t), sunR: 340, cam: { x: SY.slide(t, C2, null), z: kz } }, c => {
          // two bars: 1969 (a sliver) and today (shoots past the top on "milhão")
          SY.panel(c, 540, 1030, 860, 640, { label: 'MEMÓRIA', open: SY.prog(t, C2 + 0.02, 0.3) });
          const base = 1240, u1 = SY.ease.oc(SY.prog(t, tSeu, 0.4)), u2 = SY.ease.oc(SY.prog(t, tMil - 0.05, 0.6));
          SY.line(c, 160, base, 920, base, SY.C.white, { w: 3, on: 0.7 });
          c.save(); c.fillStyle = 'rgba(44,246,255,0.7)'; c.fillRect(260, base - 8 * u1, 180, 8 * u1); c.restore(); SY.frame(c, 350, base - 4 * u1, 180, 8 * u1 + 2, 2, SY.C.cyan, { w: 3, on: u1 });
          const h2 = 520 * u2; if (h2 > 1) { c.save(); const g = c.createLinearGradient(0, base - h2, 0, base); g.addColorStop(0, 'rgba(255,47,160,0.95)'); g.addColorStop(1, 'rgba(255,138,61,0.25)'); c.fillStyle = g; c.fillRect(640, base - h2, 180, h2); c.restore(); SY.neon(c, SY.geo.poly([[640, base], [640, base - h2], [820, base - h2], [820, base]]), SY.C.pink, { w: 5 }); }
          SY.text(c, '1969', 350, base + 60, 56, SY.C.cyan, { on: u1 }); SY.text(c, 'HOJE', 730, base + 60, 56, SY.C.pink, { on: u2 });
          SY.chrome(c, '1.000.000x', 540, 545, 160, { style: 'gold', pop: SY.pop(t, tVez - 0.1), shine: SY.prog(t, tVez + 0.1, 0.8), halo: SY.C.orange });
          SY.wire(c, 'cube', 200, 1500, 60, { ry: t, rx: t * 0.6, col: SY.C.cyan, on: u2 }); SY.wire(c, 'octa', 880, 1500, 60, { ry: -t, rx: 0.4, col: SY.C.yellow, on: u2 });
        });
      },
    };
  }

  // ═════════════ 04 · gato [C3 → end] ═════════════
  {
    const tGen = W_('gente', C3, C3 + 0.3), tVid = W_('vídeo', C3, C3 + 1.0), tGat = W_('gato', C3, C3 + 1.4), END = DUR_END();
    cue(tVid, 'click', -5); cue(tGat, 'pop', -3); cue(tGat + 0.3, 'shimmer', -6);
    SC.gato = {
      noHeadline: () => true,
      back: (T, K, t) => SY.stage(K, t, { sky: 'dusk', palms: true, speed: 0.8, warp: WARP(t), cam: { z: 1 + 0.04 * SY.prog(t, C3, END - C3), x: SY.slide(t, C3, null) } }, c => {
        const pu = SY.ease.ob(SY.prog(t, C3 + 0.02, 0.45));
        phone(c, 540, 1010 + (1 - pu) * 600, 1.25, t, 1, (c, w, h) => {
          c.fillStyle = '#12032a'; c.fillRect(0, 0, w, h);
          if (t > tVid) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a0a5a'); g.addColorStop(1, '#ff6a8a'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
          SY.icon(c, 'question', w / 2, h / 2, 0.8, SY.C.purple, { on: t < tVid ? SY.flick(t, tGen, 7) : 0 });
          if (t > tGat - 0.1) cat(c, w / 2, h * 0.46, 1.1 + 0.05 * Math.sin(t * 6), SY.C.white, SY.flick(t, tGat - 0.1, 8), t);
          // the progress bar of the video
          c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(24, h - 40, w - 48, 8); c.fillStyle = SY.C.pink; c.fillRect(24, h - 40, (w - 48) * SY.prog(t, tVid, END - tVid), 8);
        });
        // hearts float up after "gato"
        for (let k = 0; k < 7; k++) { const t0 = tGat + 0.1 + k * 0.18, u = (t - t0) / 1.6; if (u < 0 || u > 1) continue; SY.icon(c, 'heart', 540 + Math.sin(k * 2.3) * 300 + Math.sin(t * 3 + k) * 20, 1300 - u * 700, 0.3 + 0.1 * (k % 3), [SY.C.pink, SY.C.cyan, SY.C.yellow][k % 3], { on: 1 - u * u, w: 6 }); }
      }),
    };
  }
})();
