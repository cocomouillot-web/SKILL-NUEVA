/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ caderno_kit.js · format "caderno" · DOODLE NOTEBOOK kit (window.CD) ═══════════════════════════
// A lined school notebook page where blue-pen doodles draw themselves, highlighter swipes across key words, sticky notes slap on,
// washi tape holds things down and a hand-drawn buddy acts it out. Captions are handwritten on the ruled lines with the key word
// highlighted. Pure functions of t; draw on K, in the ctx's CURRENT coordinates (K.save/translate/scale or X([K], ...)).
//
// ── COMMON OPTIONS (o) for anything drawn in pen ──
//    p 0..1 draw-on progress (default 1) · col ink colour (default CD.pal.blue) · lw line width · a alpha · seed (keep constant) ·
//    wob hand wobble (px) · tip true/false: the pen drawn at the moving point while 0 < p < 1 (default true) · t (absolute time).
//    Returns the tip [x, y] while drawing. CD.draw(t, t0, dur) → eased 0..1 for p.
//    Inks: CD.pal.blue (ballpoint, default), black, red (corrections, ticks), green, pencil (grey, grainy: margin sketches).
//
// ── BACKGROUND (screen space, in back(T, K, t)) ──
//    CD.bg.page(K, t, o)  notebook page: warm paper, blue rules every 66 px, red double margin, punched holes, faint pencil doodles in
//                         the margin. o: { ruling: 'lines'|'grid'|'dots', holes: true, spiral: false, margin: true, doodles: true, paper }
//    CD.ruleY(k) → screen y of rule k (k = 0 is the first rule, y 230). Captions sit on rules. In draw() (scene space) use
//    CD.sceneRuleY(k) and CD.sceneRule() (the rule spacing in scene units) so handwriting lands on the printed lines.
//
// ── PEN PRIMITIVES ──
//    CD.stroke(K, pts, o) · CD.line(K, x0, y0, x1, y1, o) · CD.rect(K, x, y, w, h, o) · CD.circle(K, cx, cy, rx, ry, o) ·
//    CD.poly(K, pts, o) · CD.arrow(K, x0, y0, x1, y1, o: {bend, head, curl (loop in the middle), dash}) ·
//    CD.underline(K, x, y, w, o: {double, wave}) · CD.loop(K, cx, cy, rx, ry, o) circle around a word · CD.strike(K, x, y, w, o) ·
//    CD.scribble(K, x, y, w, h, o) scribbled-out block · CD.check(K, x, y, s, o) · CD.cross(K, x, y, s, o) · CD.hatch(K, pts, o) ·
//    CD.spiral(K, cx, cy, r, turns, o) · CD.stars(K, cx, cy, r, o) little sparkle ticks around a thing · CD.box(K, x, y, s, o) checkbox.
//    CD.num(K, n, x, y, o) a circled number (list bullets).
//
// ── HANDWRITING ── (stroke font drawn in code, slanted like real handwriting)
//    CD.write(K, str, x, y, size, o)  pen text written on (x, y = baseline; o.align, o.p, o.col, o.lw, o.slant (8), o.hl colour =
//                                     highlighter behind it, o.ul = underline colour). Returns { w, tip }. CD.measure(str, size).
//    CD.todo(K, x, y, items, o)       handwritten checklist: items [{ txt, t0, tick }] (written at t0, box ticked in red at tick).
//                                     o: { t, size: 64, gap: 132 (two rules), w }.
//    CD.say(K, str, x, y, o)          speech balloon in pen, tail toward o.to.
//
// ── PAPER THINGS ──
//    CD.hl(K, x, y, w, h, o)          highlighter swipe (o: p, col: CD.pal.hlY|hlP|hlG|hlO, rot). Multiply ink, rough ends.
//    CD.sticky(K, x, y, w, h, o)      sticky note centred at (x, y): o: { col, rot, curl, lift, draw(K, w, h) content in local coords
//                                     with (0, 0) top-left }. CD.slap(t, t0) → { s, r, y } entrance (slapped on with a bounce).
//    CD.tape(K, x, y, w, o)           washi tape strip centred at (x, y): o: { col, rot, h: 54, pattern: 'stripes'|'dots'|'grid'|'plain' }.
//    CD.clip(K, x, y, s, rot)         paper clip.  CD.photo(K, x, y, w, h, o) taped snapshot frame (o.draw content).
//
// ── CHARACTER AND DOODLES ──
//    CD.buddy(K, x, y, s, st)  hand-drawn bean buddy, feet at (x, y), ~430 px tall at s = 1. st: t, p (draw-on), fill (body colour,
//                              default paper), ink, armL/armR (deg from hanging, + = outward/up), wave (0..1), jump 0..1, squash,
//                              look [-1..1, -1..1], mouth 'smile'|'grin'|'o'|'flat'|'frown'|'tongue', brow -1..1, blush, sweat,
//                              hat 'cap'|'bow'|'none', glasses, shoe colour, mark '!'|'?', flip. Returns { head, handL, handR, top }.
//    CD.icon(K, name, x, y, s, o)  ≈ 200 px doodles at s = 1: bulb gear atom flask globe clock heart star cloud sun magnifier book drop
//                              leaf battery eye coin house rocket brain qmark bang arrowloop moon bolt smiley coffee phone calendar
//                              trophy pencil burst money. o.fill = marker colour inside (CD.pal.hlY…), o.t animates. CD.ICONS.
//
// ── TRANSITION ──
//    CD.flipAt(tCut, o)  at load time: the page turns in the last o.dur s (0.45) before the cut, showing a clean page for the next
//                        scene. Drawn by CD.captions / CD.overlay. Cues its own sound.
//    CD.pop(t, t0) · CD.wob(t, seed, amp) · CD.bob(t, seed, amp) · CD.shake(t, t0, amp).
//
// ── CAPTIONS ── CD.captions(K, t) in every scene's top(): the line is handwritten in blue pen on the rules at the top of the page
//    (left-aligned after the margin, screen y ≈ 230-440), word by word as it is said; the key word gets a highlighter swipe.
//    Overrides: CD.capEm, CD.capNoEm, CD.capBreak (as {wordIdx: true}), CD.capHide(t), CD.capStyle {size, x, rows, maxW, lead, col, hls}.
//    reel.json "captions": false (the kit draws its own).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const CD = window.CD = {};
  const D = Math.PI / 180, TWO = Math.PI * 2;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.36) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const rng0 = (dt, f = 3.5, k = 7) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TWO * f * dt);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  const pal = CD.pal = {
    paper: '#fbf8ef', rule: '#a9c6ea', margin: '#e8767a', blue: '#2547b5', black: '#24252d', red: '#d93a3f', green: '#1f8d52', pencil: '#77736d',
    hlY: '#ffeb3b', hlP: '#ff8fd0', hlG: '#8dff7a', hlO: '#ffb35c', hlB: '#7fd8ff',
    noteY: '#fff07a', noteP: '#ffb3d6', noteG: '#b8f5a0', noteB: '#a9dcff', noteO: '#ffc98a',
    tape: ['#f7a8b8', '#9fd9c9', '#ffd77a', '#b9b3f2'], shoe: '#ef5a5a', skin: '#fffdf6',
  };
  CD.HLS = [pal.hlY, pal.hlP, pal.hlG, pal.hlO];
  try { if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__cdfonts')) { const _li = window.loadImg; if (typeof _li === 'function' && !_li.__cd) { const w = function (k, src) { if (k === '__cdfonts') return Promise.all(['800 100px Nunito', '700 100px Nunito'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; w.__cd = true; window.loadImg = w; } ASSETS.push(['__cdfonts', '']); } } catch (e) { console.warn('caderno_kit fonts: ' + e.message); }

  // ═════════════ single-stroke handwriting font (original, drawn as strokes so text can write itself on) ═════════════
  // Units: 100 = font size. Baseline y 0, x-height -50, caps -72, ascenders -76, descenders +24 (y down).
  // Commands: ['M',x,y] move · ['L',x,y,...] lines · ['Q',cx,cy,x,y] · ['A',cx,cy,rx,ry,a0,a1] arc (deg, y down) · ['D',x,y] dot.
  const HAND = (() => {
    const M = (x, y) => ['M', x, y], L = (...a) => ['L', ...a], Q = (...a) => ['Q', ...a], A = (...a) => ['A', ...a], Dt = (x, y) => ['D', x, y];
    const G = {
      a: [47, [[A(21, -25, 19, 25, -20, -380)], [M(41, -50), L(41, 0)]]],
      b: [47, [[M(5, -76), L(5, 0)], [A(25, -25, 20, 25, 180, -180)]]],
      c: [44, [[A(23, -25, 20, 25, -38, -322)]]],
      d: [47, [[A(21, -25, 19, 25, 20, -340)], [M(41, -76), L(41, 0)]]],
      e: [46, [[M(5, -25), L(42, -25), A(23, -25, 19, 25, 0, -318)]]],
      f: [31, [[M(32, -70), Q(27, -78, 20, -76), Q(13, -74, 13, -60), L(13, 0)], [M(3, -48), L(28, -48)]]],
      g: [47, [[A(21, -25, 19, 25, -20, -380)], [M(41, -50), L(41, 8), Q(41, 26, 22, 26), Q(9, 26, 4, 18)]]],
      h: [46, [[M(5, -76), L(5, 0)], [M(5, -30), Q(9, -50, 23, -50), Q(41, -50, 41, -30), L(41, 0)]]],
      i: [13, [[M(6, -50), L(6, 0)], [Dt(6, -68)]]],
      'ı': [13, [[M(6, -50), L(6, 0)]]],
      j: [21, [[M(14, -50), L(14, 10), Q(14, 26, 1, 24)], [Dt(14, -68)]]],
      'ȷ': [21, [[M(14, -50), L(14, 10), Q(14, 26, 1, 24)]]],
      k: [41, [[M(5, -76), L(5, 0)], [M(36, -50), L(6, -19)], [M(15, -28), L(39, 0)]]],
      l: [17, [[M(6, -76), L(6, -9), Q(6, 0, 15, 0)]]],
      m: [64, [[M(5, -50), L(5, 0)], [M(5, -34), Q(9, -50, 20, -50), Q(32, -50, 32, -34), L(32, 0)], [M(32, -34), Q(36, -50, 47, -50), Q(59, -50, 59, -34), L(59, 0)]]],
      n: [46, [[M(5, -50), L(5, 0)], [M(5, -31), Q(9, -50, 23, -50), Q(41, -50, 41, -30), L(41, 0)]]],
      o: [47, [[A(23, -25, 20, 25, -90, -450)]]],
      p: [47, [[M(5, -50), L(5, 24)], [A(25, -25, 20, 25, 180, -180)]]],
      q: [47, [[A(21, -25, 19, 25, -20, -380)], [M(41, -50), L(41, 24)]]],
      r: [33, [[M(5, -50), L(5, 0)], [M(5, -30), Q(11, -50, 32, -48)]]],
      s: [41, [[M(37, -43), Q(31, -51, 20, -50), Q(5, -49, 6, -37), Q(7, -28, 21, -25), Q(37, -22, 37, -11), Q(36, 0, 20, 0), Q(8, 0, 2, -8)]]],
      t: [31, [[M(14, -68), L(14, -9), Q(14, 0, 26, 0)], [M(2, -48), L(29, -48)]]],
      u: [46, [[M(5, -50), L(5, -20), Q(5, 0, 23, 0), Q(41, 0, 41, -20)], [M(41, -50), L(41, 0)]]],
      v: [40, [[M(2, -50), L(20, 0), L(38, -50)]]],
      w: [58, [[M(2, -50), L(15, 0), L(29, -40), L(43, 0), L(56, -50)]]],
      x: [41, [[M(4, -50), L(37, 0)], [M(37, -50), L(4, 0)]]],
      y: [41, [[M(2, -50), L(20, -3)], [M(39, -50), L(17, 11), Q(11, 25, 0, 22)]]],
      z: [43, [[M(4, -50), L(38, -50), L(4, 0), L(40, 0)]]],
      A: [50, [[M(2, 0), L(25, -72), L(48, 0)], [M(10, -24), L(40, -24)]]],
      B: [49, [[M(5, 0), L(5, -72), L(23, -72), Q(41, -72, 41, -55), Q(41, -38, 23, -38), L(5, -38)], [M(23, -38), Q(45, -38, 45, -19), Q(45, 0, 23, 0), L(5, 0)]]],
      C: [58, [[A(31, -36, 28, 36, -42, -318)]]],
      D: [53, [[M(5, 0), L(5, -72), L(19, -72), Q(49, -72, 49, -36), Q(49, 0, 19, 0), L(5, 0)]]],
      E: [45, [[M(41, -72), L(5, -72), L(5, 0), L(41, 0)], [M(5, -38), L(33, -38)]]],
      F: [43, [[M(41, -72), L(5, -72), L(5, 0)], [M(5, -38), L(33, -38)]]],
      G: [62, [[A(31, -36, 28, 36, -45, -360), L(59, -6)], [M(36, -32), L(59, -32)]]],
      H: [50, [[M(5, -72), L(5, 0)], [M(45, -72), L(45, 0)], [M(5, -38), L(45, -38)]]],
      I: [25, [[M(12, -72), L(12, 0)], [M(3, -72), L(22, -72)], [M(3, 0), L(22, 0)]]],
      J: [43, [[M(37, -72), L(37, -18), Q(37, 0, 19, 0), Q(5, 0, 2, -14)]]],
      K: [45, [[M(5, -72), L(5, 0)], [M(41, -72), L(6, -31)], [M(17, -42), L(43, 0)]]],
      L: [41, [[M(5, -72), L(5, 0), L(39, 0)]]],
      M: [58, [[M(4, 0), L(6, -72), L(29, -22), L(52, -72), L(54, 0)]]],
      N: [50, [[M(5, 0), L(5, -72), L(45, 0), L(45, -72)]]],
      O: [64, [[A(32, -36, 29, 36, -90, -450)]]],
      P: [47, [[M(5, 0), L(5, -72), L(23, -72), Q(43, -72, 43, -53), Q(43, -34, 23, -34), L(5, -34)]]],
      Q: [64, [[A(32, -36, 29, 36, -90, -450)], [M(37, -15), L(60, 6)]]],
      R: [49, [[M(5, 0), L(5, -72), L(23, -72), Q(43, -72, 43, -53), Q(43, -34, 23, -34), L(5, -34)], [M(22, -34), L(45, 0)]]],
      S: [50, [[M(46, -62), Q(39, -74, 25, -72), Q(6, -70, 6, -54), Q(6, -40, 26, -36), Q(46, -32, 46, -17), Q(46, 0, 24, 0), Q(8, 0, 2, -12)]]],
      T: [48, [[M(2, -72), L(46, -72)], [M(24, -72), L(24, 0)]]],
      U: [50, [[M(5, -72), L(5, -24), Q(5, 0, 25, 0), Q(45, 0, 45, -24), L(45, -72)]]],
      V: [48, [[M(2, -72), L(24, 0), L(46, -72)]]],
      W: [66, [[M(2, -72), L(17, 0), L(33, -50), L(49, 0), L(64, -72)]]],
      X: [48, [[M(4, -72), L(44, 0)], [M(44, -72), L(4, 0)]]],
      Y: [48, [[M(2, -72), L(24, -36), L(46, -72)], [M(24, -36), L(24, 0)]]],
      Z: [50, [[M(4, -72), L(45, -72), L(4, 0), L(46, 0)]]],
      0: [46, [[A(23, -35, 20, 35, -90, -450)]]],
      1: [34, [[M(6, -56), L(20, -70), L(20, 0)]]],
      2: [46, [[M(5, -54), Q(9, -71, 24, -70), Q(41, -68, 40, -51), Q(38, -35, 4, 0), L(42, 0)]]],
      3: [46, [[M(5, -62), Q(14, -71, 24, -70), Q(40, -68, 40, -54), Q(40, -39, 20, -38)], [M(20, -38), Q(43, -36, 42, -18), Q(40, 0, 21, 0), Q(8, 0, 2, -10)]]],
      4: [47, [[M(33, 0), L(33, -70), L(3, -20), L(45, -20)]]],
      5: [46, [[M(40, -70), L(10, -70), L(7, -40), Q(14, -46, 24, -45), Q(42, -43, 42, -22), Q(42, 0, 22, 0), Q(8, 0, 2, -10)]]],
      6: [46, [[M(37, -66), Q(29, -72, 21, -69), Q(4, -62, 4, -27), Q(4, 0, 23, 0), Q(42, 0, 42, -22), Q(42, -42, 23, -42), Q(6, -42, 4, -27)]]],
      7: [44, [[M(3, -70), L(42, -70), L(16, 0)]]],
      8: [44, [[A(22, -53, 15, 17, 90, -270)], [A(22, -19, 19, 19, -90, -450)]]],
      9: [46, [[A(22, -48, 19, 22, 0, -360)], [M(41, -48), L(40, -20), Q(38, 0, 20, 0), Q(8, 0, 4, -8)]]],
      '.': [13, [[Dt(6, -2)]]], ',': [13, [[M(7, -4), L(3, 9)]]], ':': [14, [[Dt(7, -34)], [Dt(7, -2)]]], ';': [14, [[Dt(7, -34)], [M(7, -4), L(3, 9)]]],
      '!': [15, [[M(7, -72), L(7, -20)], [Dt(7, -2)]]], '¡': [15, [[M(7, -50), L(7, 2)], [Dt(7, -68)]]],
      '?': [42, [[M(4, -56), Q(6, -72, 21, -72), Q(38, -72, 38, -56), Q(38, -43, 22, -37), L(22, -20)], [Dt(22, -2)]]],
      '¿': [42, [[M(38, -14), Q(36, 2, 21, 2), Q(4, 2, 4, -14), Q(4, -27, 20, -33), L(20, -50)], [Dt(20, -68)]]],
      '-': [30, [[M(4, -28), L(26, -28)]]], '–': [40, [[M(4, -28), L(36, -28)]]], '—': [52, [[M(4, -28), L(48, -28)]]],
      "'": [12, [[M(6, -74), L(5, -56)]]], '’': [12, [[M(7, -74), L(4, -56)]]], '‘': [12, [[M(6, -56), L(7, -74)]]],
      '"': [20, [[M(6, -74), L(5, -56)], [M(14, -74), L(13, -56)]]], '“': [20, [[M(6, -74), L(5, -56)], [M(14, -74), L(13, -56)]]], '”': [20, [[M(6, -74), L(5, -56)], [M(14, -74), L(13, -56)]]],
      '(': [22, [[M(18, -76), Q(2, -50, 4, -26), Q(6, 2, 18, 18)]]], ')': [22, [[M(4, -76), Q(20, -50, 18, -26), Q(16, 2, 4, 18)]]],
      '/': [32, [[M(28, -76), L(4, 10)]]], '+': [44, [[M(22, -48), L(22, -8)], [M(2, -28), L(42, -28)]]], '=': [44, [[M(4, -38), L(40, -38)], [M(4, -20), L(40, -20)]]],
      '×': [40, [[M(6, -44), L(34, -14)], [M(34, -44), L(6, -14)]]], '<': [40, [[M(36, -50), L(4, -28), L(36, -6)]]], '>': [40, [[M(4, -50), L(36, -28), L(4, -6)]]],
      '%': [56, [[A(13, -58, 10, 13, 0, -360)], [M(46, -72), L(10, 0)], [A(43, -14, 10, 13, 0, -360)]]],
      '$': [46, [[M(40, -58), Q(34, -68, 22, -66), Q(6, -64, 6, -50), Q(7, -38, 22, -35), Q(40, -31, 40, -17), Q(39, -4, 22, -4), Q(9, -4, 3, -14)], [M(22, -78), L(22, 8)]]],
      '#': [46, [[M(16, -66), L(10, -6)], [M(34, -66), L(28, -6)], [M(4, -48), L(42, -48)], [M(2, -24), L(40, -24)]]],
      '&': [52, [[M(48, 0), L(14, -48), Q(6, -60, 14, -69), Q(24, -77, 32, -68), Q(38, -58, 24, -46), L(10, -34), Q(0, -24, 6, -11), Q(14, 2, 30, -2), Q(42, -8, 48, -24)]]],
      '°': [24, [[A(12, -64, 8, 8, 0, -360)]]], '*': [36, [[M(18, -72), L(18, -40)], [M(4, -64), L(32, -48)], [M(32, -64), L(4, -48)]]],
      '…': [44, [[Dt(6, -2)], [Dt(21, -2)], [Dt(36, -2)]]], '·': [13, [[Dt(6, -28)]]],
      '€': [52, [[A(31, -36, 25, 34, -45, -315)], [M(2, -44), L(34, -44)], [M(2, -28), L(30, -28)]]], '£': [46, [[M(38, -62), Q(34, -74, 22, -72), Q(10, -70, 12, -50), L(14, -8), Q(12, 0, 4, 0), L(42, 0)], [M(4, -38), L(30, -38)]]],
      '@': [70, [[A(35, -30, 12, 14, 0, -360)], [M(47, -40), L(47, -22), Q(48, -12, 56, -14), Q(66, -18, 64, -34), Q(60, -64, 34, -64), Q(4, -62, 4, -30), Q(6, 4, 38, 4), Q(52, 4, 60, -2)]]],
    };
    const MARKS = { '́': 'acute', '̀': 'grave', '̂': 'circ', '̃': 'tilde', '̈': 'dia', '̧': 'ced', '̊': 'ring' };
    function markStrokes(kind, cx, top, bot) {
      const y0 = top - 9, y1 = top - 23;
      switch (kind) {
        case 'acute': return [[M(cx - 5, y0), L(cx + 7, y1)]];
        case 'grave': return [[M(cx + 5, y0), L(cx - 7, y1)]];
        case 'circ': return [[M(cx - 10, y0), L(cx, y1), L(cx + 10, y0)]];
        case 'tilde': return [[M(cx - 12, y0 - 2), Q(cx - 7, y1, cx - 1, y0 - 6), Q(cx + 6, y0 + 1, cx + 12, y1 + 2)]];
        case 'dia': return [[Dt(cx - 8, y0 - 6)], [Dt(cx + 8, y0 - 6)]];
        case 'ring': return [[A(cx, y0 - 7, 6, 6, 0, -360)]];
        case 'ced': return [[M(cx, bot), L(cx + 1, bot + 7), Q(cx + 10, bot + 9, cx + 8, bot + 15), Q(cx + 4, bot + 21, cx - 4, bot + 19)]];
      }
      return [];
    }
    function compile(cmds, step = 3.2) {
      const pts = []; let cx = 0, cy = 0;
      const push = (x, y) => { pts.push([x, y]); cx = x; cy = y; };
      for (const c of cmds) {
        const k = c[0];
        if (k === 'M') push(c[1], c[2]);
        else if (k === 'D') { push(c[1], c[2]); pts.push([c[1] + 0.6, c[2] + 0.4]); pts.dot = true; }
        else if (k === 'L') { for (let j = 1; j < c.length; j += 2) { const x = c[j], y = c[j + 1]; if (!pts.length) { push(x, y); continue; } const d = Math.hypot(x - cx, y - cy), n = Math.max(1, Math.ceil(d / step)), x0 = cx, y0 = cy; for (let i = 1; i <= n; i++) pts.push([x0 + (x - x0) * i / n, y0 + (y - y0) * i / n]); cx = x; cy = y; } }
        else if (k === 'Q') { const [, x1, y1, x, y] = c, x0 = cx, y0 = cy; const d = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x - x1, y - y1), n = Math.max(2, Math.ceil(d / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; pts.push([u * u * x0 + 2 * u * s * x1 + s * s * x, u * u * y0 + 2 * u * s * y1 + s * s * y]); } cx = x; cy = y; }
        else if (k === 'A') { const [, ax, ay, rx, ry, a0, a1] = c; const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.PI / 180 * Math.max(rx, ry) / step)); for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; const x = ax + Math.cos(a) * rx, y = ay + Math.sin(a) * ry; if (i === 0 && pts.length && Math.hypot(x - cx, y - cy) < 0.01) continue; pts.push([x, y]); } cx = pts[pts.length - 1][0]; cy = pts[pts.length - 1][1]; }
      }
      return pts;
    }
    const GC = {};
    function glyph(ch) {
      if (GC[ch] !== undefined) return GC[ch];
      let g = G[ch];
      if (g) return GC[ch] = { w: g[0], strokes: g[1].map(s => compile(s)) };
      const nf = ch.normalize('NFD'); let base = nf[0]; const marks = [...nf.slice(1)].map(m => MARKS[m]).filter(Boolean);
      if (marks.length && (G[base] || base === 'i' || base === 'j')) {
        if (base === 'i' && !marks.includes('ced')) base = 'ı'; if (base === 'j') base = 'ȷ';
        g = G[base]; const up = base === base.toUpperCase() && base !== base.toLowerCase();
        const top = up ? -72 : (/[bdfhklt]/.test(base) ? -76 : -50), cx = g[0] / 2 + (base === 'ı' ? 0 : 1);
        const extra = []; for (const m of marks) for (const s of markStrokes(m, cx, top, 0)) extra.push(s);
        return GC[ch] = { w: g[0], strokes: g[1].map(s => compile(s)).concat(extra.map(s => compile(s))) };
      }
      const lo = ch.toLowerCase(); if (lo !== ch && G[lo]) return GC[ch] = glyph(lo);
      return GC[ch] = null;
    }
    const hs1 = n => { const s = Math.sin(n * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
    const LC = new Map();
    // layout(str, size, o) → { sets: [{pts, len, dot}], total, w, words? }   o: { seed, slant (deg), jitter 0..1, track, fallback font }
    function layout(str, size, o = {}) {
      const key = str + '|' + size + '|' + (o.seed || 0) + '|' + (o.slant || 0) + '|' + (o.jitter ?? 1) + '|' + (o.track ?? 0);
      const hit = LC.get(key); if (hit) return hit;
      const k = size / 100, sl = Math.tan((o.slant || 0) * Math.PI / 180), jit = o.jitter ?? 1, seed = o.seed || 0;
      const sets = []; const fall = []; let x = 0; let n = 0;
      for (const ch of str) {
        n++;
        if (ch === ' ') { x += 26 * k; continue; }
        const g = glyph(ch);
        const r1 = hs1(seed * 7.3 + n * 1.91), r2 = hs1(seed * 3.1 + n * 4.37), r3 = hs1(seed * 5.9 + n * 2.71);
        const rot = (r1 - 0.5) * 5 * jit * Math.PI / 180, dy = (r2 - 0.5) * 3.2 * jit, sc = 1 + (r3 - 0.5) * 0.06 * jit;
        if (!g) { fall.push({ ch, x: x, w: 0.56 * size }); x += 0.56 * size + (o.track ?? 3) * k; continue; }
        const cxg = g.w / 2, c = Math.cos(rot), s = Math.sin(rot);
        for (const st of g.strokes) {
          const pts = st.map(([px, py], j) => {
            let ux = (px - cxg) * sc, uy = py * sc + dy;
            const wv = jit * 0.7 * Math.sin(j * 0.37 + n * 2.1 + seed);
            const rx = ux * c - uy * s, ry = ux * s + uy * c + wv;
            return [x + (rx + cxg + -ry * sl) * k, ry * k];
          });
          let len = 0; for (let j = 1; j < pts.length; j++) len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
          sets.push({ pts, len: Math.max(len, 0.5 * k), dot: !!st.dot });
        }
        x += (g.w + (o.track ?? 3)) * k;
      }
      const w = Math.max(0, x - (o.track ?? 3) * k);
      const out = { sets, total: sets.reduce((a, b) => a + b.len, 0), w, fall, size };
      if (LC.size > 900) LC.delete(LC.keys().next().value);
      LC.set(key, out); return out;
    }
    return { layout, glyph, compile, G };
  })();


  // ═════════════ geometry ═════════════
  function dens(p, step = 5) { const out = []; const n = p.length; if (n < 2) return p.slice(); for (let i = 0; i < n - 1; i++) { const a = p[i], b = p[i + 1]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.max(1, Math.ceil(d / step)); for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } out.push(p[n - 1]); return out; }
  function wobble(p, amp, seed) { if (!amp) return p; const q = dens(p, 6), n = q.length, out = []; let s = 0; const ph = [hs(seed) * 6.28, hs(seed + 1) * 6.28]; for (let i = 0; i < n; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; if (i) s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); const off = amp * (0.7 * Math.sin(s * 0.016 + ph[0]) + 0.3 * Math.sin(s * 0.05 + ph[1])); out.push([q[i][0] - dy / d * off, q[i][1] + dx / d * off]); } return out; }
  const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
  function cut(p, L) { const out = [p[0]]; let acc = 0; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + d >= L) { const u = (L - acc) / (d || 1); out.push([lp(p[i - 1][0], p[i][0], u), lp(p[i - 1][1], p[i][1], u)]); return out; } acc += d; out.push(p[i]); } return out; }
  function ellPts(cx, cy, rx, ry, a0 = 0, a1 = 360, step = 6) { const n = Math.max(10, Math.ceil(Math.abs(a1 - a0) * D * Math.max(rx, ry) / step)); const p = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
  function qPts(x0, y0, cx, cy, x1, y1, n = 24) { const p = []; for (let i = 0; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * x0 + 2 * u * s * cx + s * s * x1, u * u * y0 + 2 * u * s * cy + s * s * y1]); } return p; }
  CD.geo = { dens, wobble, plen, cut, ell: ellPts, quad: qPts };
  const tracePoly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) c.lineTo(q[0], q[1]); c.closePath(); };

  // ═════════════ ink rendering ═════════════
  let GRAIN = null;
  function pencilPat(c) { if (!GRAIN) { const S = 160, cv = mk(S, S), x = cv.getContext('2d'); x.fillStyle = pal.pencil; x.fillRect(0, 0, S, S); const id = x.getImageData(0, 0, S, S), d = id.data, r = prng(77); for (let i = 0; i < S * S; i++) d[i * 4 + 3] = r() < 0.35 ? 30 : 140 + r() * 115; x.putImageData(id, 0, 0); GRAIN = c.createPattern(cv, 'repeat'); } try { GRAIN.setTransform(c.getTransform().inverse()); } catch (e) {} return GRAIN; }
  const mkSet = strokes => strokes.filter(s => s && s.length > 1).map(pts => ({ pts, len: Math.max(0.5, plen(pts)) }));
  function inkPaths(c, paths, col, lw, a) {
    if (!paths.length) return;
    const P = new Path2D(); for (const p of paths) { P.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) P.lineTo(p[i][0], p[i][1]); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; const base = c.globalAlpha * (a ?? 1);
    if (col === pal.pencil) { c.strokeStyle = pencilPat(c); c.globalAlpha = base * 0.85; c.lineWidth = lw; c.stroke(P); c.restore(); return; }
    c.globalCompositeOperation = 'multiply';
    c.strokeStyle = col; c.globalAlpha = base * 0.14; c.lineWidth = lw * 1.9; c.stroke(P);      // ink bleeding into the paper
    c.globalAlpha = base * 0.92; c.lineWidth = lw; c.stroke(P);
    c.restore();
  }
  CD.inkPaths = inkPaths;
  function drawSet(c, set, o = {}) {
    let p = o.p ?? 1; if (p <= 0) return null; if (p > 0.9995) p = 1;
    const total = set.reduce((a, s) => a + s.len, 0), lim = p * total; let acc = 0, tip = null; const paths = [];
    for (const s of set) { if (acc >= lim - 1e-6) break; if (lim - acc >= s.len) { paths.push(s.pts); acc += s.len; if (p < 1) tip = s.pts[s.pts.length - 1]; } else { const part = cut(s.pts, lim - acc); paths.push(part); tip = part[part.length - 1]; acc = lim; } }
    inkPaths(c, paths, o.col || pal.blue, o.lw ?? 7, o.a);
    if (tip && p < 1 && o.tip !== false) penTip(c, tip[0], tip[1], o.col || pal.blue, o.t, o.lw ?? 7);
    return p < 1 ? tip : null;
  }
  CD.drawSet = drawSet;
  function penTip(c, x, y, col, t, lw) {
    const s = Math.max(0.75, lw / 7);
    c.save(); c.translate(x, y); c.rotate(-0.78 + Math.sin((t || 0) * 11) * 0.03); c.scale(s, s);
    c.fillStyle = 'rgba(40,30,20,0.18)'; c.beginPath(); c.ellipse(14, -150, 14, 150, 0.05, 0, TWO); c.fill();
    if (col === pal.pencil) {
      c.fillStyle = '#e8c9a0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-11, -34); c.lineTo(11, -34); c.closePath(); c.fill(); c.fillStyle = '#555'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-4, -12); c.lineTo(4, -12); c.closePath(); c.fill();
      const g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, '#e0a62a'); g.addColorStop(0.5, '#ffd257'); g.addColorStop(1, '#c98c18'); c.fillStyle = g; c.fillRect(-11, -260, 22, 226);
    } else {
      c.fillStyle = '#b9bcc4'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-9, -38); c.lineTo(9, -38); c.closePath(); c.fill(); c.fillStyle = '#7d8088'; c.fillRect(-1.5, -10, 3, 9);
      const g = c.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, 'rgba(225,230,240,0.95)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(200,205,215,0.95)');
      c.fillStyle = g; c.beginPath(); c.roundRect(-11, -250, 22, 214, 6); c.fill(); c.fillStyle = col; c.globalAlpha = 0.9; c.fillRect(-4, -240, 8, 190); c.globalAlpha = 1;
      c.fillStyle = col; c.beginPath(); c.roundRect(-12, -300, 24, 70, 8); c.fill(); c.fillRect(8, -296, 6, 64);
    }
    c.restore();
  }
  const LRU = new Map();
  CD.draw = (t, t0, dur = 0.5) => { const u = cl01((t - t0) / dur); return u >= 1 ? 1 : u * u * (3 - 2 * u) * 0.4 + u * 0.6; };
  CD.pop = (t, t0, f = 2.6, z = 0.42) => t < t0 ? 0 : spr(t - t0, f, z);
  CD.wob = (t, seed = 0, amp = 2) => amp * (0.62 * Math.sin(t * 1.9 + seed * 1.7) + 0.38 * nz(t * 1.2 + seed * 7.1));
  CD.bob = (t, seed = 0, amp = 5) => amp * Math.sin(t * 2.4 + seed * 2.3);
  CD.shake = (t, t0, amp = 10) => rng0(t - t0, 5, 8) * amp;
  CD.slap = (t, t0) => { if (t < t0) return { s: 0, r: 0, y: 0 }; const dt = t - t0; return { s: 1 + rng0(dt, 3, 7) * 0.12 + (dt < 0.08 ? (1 - dt / 0.08) * 0.35 : 0), r: rng0(dt, 2.6, 6) * 8, y: dt < 0.08 ? -(1 - dt / 0.08) * 40 : 0 }; };
  const W8 = (o, d) => o.wob ?? d;

  CD.stroke = (c, pts, o = {}) => drawSet(c, mkSet([wobble(o.close ? pts.concat([pts[0]]) : pts, W8(o, 1.2), o.seed ?? 3)]), o);
  CD.line = (c, x0, y0, x1, y1, o = {}) => drawSet(c, mkSet([wobble([[x0, y0], [x1, y1]], W8(o, 1.2), o.seed ?? 5)]), o);
  CD.rect = (c, x, y, w, h, o = {}) => { const sd = o.seed ?? 7, r = k => (hs(sd + k) - 0.5) * 6, ov = Math.min(14, w * 0.04); return drawSet(c, mkSet([wobble([[x - ov * 0.5, y + r(1)], [x + w + ov, y + r(2)], [x + w + r(3), y + h + ov * 0.4], [x + r(4) - ov * 0.4, y + h + r(5)], [x + r(6), y - ov]], W8(o, 1.2), sd)]), o); };
  CD.circle = (c, cx, cy, rx, ry = rx, o = {}) => { const sd = o.seed ?? 9, a0 = -110 + hs(sd) * 40; const pts = ellPts(cx, cy, rx, ry, a0, a0 + 375).map(([x, y], i, A) => { const u = i / (A.length - 1); return [x + (x - cx) * u * 0.06, y + (y - cy) * u * 0.06]; }); return drawSet(c, mkSet([wobble(pts, W8(o, 1.4), sd)]), o); };
  CD.poly = (c, pts, o = {}) => drawSet(c, mkSet([wobble(pts.concat(o.open ? [] : [pts[0]]), W8(o, 1.2), o.seed ?? 11)]), o);
  CD.loop = (c, cx, cy, rx, ry = rx * 0.55, o = {}) => { const sd = o.seed ?? 13, p = []; for (let i = 0; i <= 110; i++) { const u = i / 110, a = (-160 + u * 680) * D, k = 1 + 0.07 * Math.sin(u * 8 + sd) - u * 0.07; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return drawSet(c, mkSet([wobble(p, W8(o, 1.2), sd)]), Object.assign({ col: pal.red }, o)); };
  CD.arrow = (c, x0, y0, x1, y1, o = {}) => {
    const bend = o.bend ?? 0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / d * bend, cy = my + dx / d * bend; let body = qPts(x0, y0, cx, cy, x1, y1, Math.max(10, Math.round(d / 12)));
    if (o.curl) { const k = Math.floor(body.length / 2), [lx, ly] = body[k], r = Math.min(46, d * 0.14), nx = -dy / d, ny = dx / d, loop = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TWO; loop.push([lx + nx * r * (1 - Math.cos(a)) + dx / d * r * Math.sin(a) * 1.1, ly + ny * r * (1 - Math.cos(a)) + dy / d * r * Math.sin(a) * 1.1]); } body = body.slice(0, k).concat(loop, body.slice(k + 1)); }
    const ang = Math.atan2(y1 - cy, x1 - cx), hl = o.head ?? Math.min(34, d * 0.3);
    const strokes = [wobble(body, W8(o, 1.1), o.seed ?? 17), [[x1 + Math.cos(ang + Math.PI - 0.45) * hl, y1 + Math.sin(ang + Math.PI - 0.45) * hl], [x1, y1], [x1 + Math.cos(ang + Math.PI + 0.5) * hl, y1 + Math.sin(ang + Math.PI + 0.5) * hl]]];
    return drawSet(c, mkSet(strokes), o);
  };
  CD.underline = (c, x, y, w, o = {}) => { const mkL = (dy, sd) => { const p = []; const n = Math.max(8, Math.round(w / 12)); for (let i = 0; i <= n; i++) { const u = i / n; p.push([x + u * w, y + dy + (o.wave ? Math.sin(u * Math.PI * 2 * (w / 120)) * o.wave : (u - 0.5) * 5 + Math.sin(u * 6 + sd) * 1.5)]); } return p; }; return drawSet(c, mkSet(o.double ? [mkL(0, 1), mkL(12, 2).reverse()] : [mkL(0, 1)]), o); };
  CD.strike = (c, x, y, w, o = {}) => drawSet(c, mkSet([wobble([[x - 6, y + 4], [x + w + 6, y - 6]], 1.2, o.seed || 2)]), Object.assign({ col: pal.red, lw: 8 }, o));
  CD.scribble = (c, x, y, w, h, o = {}) => { const p = []; const n = Math.max(6, Math.round(w / 22)); for (let i = 0; i <= n; i++) p.push([x + w * i / n + (hs(i) - 0.5) * 8, i % 2 ? y + h - hs(i * 3) * 10 : y + hs(i * 5) * 10]); for (let i = n; i >= 0; i--) p.push([x + w * i / n + (hs(i + 9) - 0.5) * 8, i % 2 ? y + 8 + hs(i * 7) * 10 : y + h - 8]); return drawSet(c, mkSet([p]), Object.assign({ lw: 6 }, o)); };
  CD.check = (c, x, y, s = 50, o = {}) => drawSet(c, mkSet([[[x - s, y - s * 0.05], [x - s * 0.6, y + s * 0.35], [x - s * 0.28, y + s * 0.72], [x + s * 0.2, y - s * 0.1], [x + s * 1.05, y - s * 1.05]]]), Object.assign({ col: pal.red, lw: 9 }, o));
  CD.cross = (c, x, y, s = 50, o = {}) => drawSet(c, mkSet([wobble([[x - s, y - s], [x + s, y + s * 0.9]], 1, 1), wobble([[x + s, y - s * 0.9], [x - s * 0.9, y + s]], 1, 2)]), Object.assign({ col: pal.red, lw: 9 }, o));
  CD.box = (c, x, y, s = 48, o = {}) => CD.rect(c, x - s / 2, y - s / 2, s, s, Object.assign({ lw: 6, seed: 40 }, o));
  CD.spiral = (c, cx, cy, r, turns = 3, o = {}) => { const p = []; const n = Math.round(turns * 40); for (let i = 0; i <= n; i++) { const u = i / n, a = u * turns * TWO + (o.rot || 0) * D; p.push([cx + Math.cos(a) * r * u, cy + Math.sin(a) * r * u]); } return drawSet(c, mkSet([p]), o); };
  CD.stars = (c, cx, cy, r, o = {}) => { const s = []; for (let i = 0; i < 6; i++) { const a = (i * 60 + (o.rot || 0) - 90) * D, r0 = r, r1 = r + (i % 2 ? 22 : 36); s.push([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]]); } return drawSet(c, mkSet(s), Object.assign({ lw: 6 }, o)); };
  CD.hatch = (c, pts, o = {}) => { const gap = o.gap || 14, ang = (o.ang ?? -40) * D; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10, ca = Math.cos(ang), sa = Math.sin(ang), L = []; for (let k = -R; k <= R; k += gap) L.push([[cx - ca * R - sa * k, cy - sa * R + ca * k], [cx + ca * R - sa * k, cy + sa * R + ca * k]]); c.save(); tracePoly(c, pts); c.clip(); const r = drawSet(c, mkSet(L), Object.assign({ lw: 3.5, a: 0.7, tip: false }, o)); c.restore(); return r; };
  CD.num = (c, n, x, y, o = {}) => { const p = o.p ?? 1; CD.circle(c, x, y, 40, 38, Object.assign({}, o, { p: cl01(p / 0.6), lw: o.lw ?? 7, seed: 50 + n })); CD.write(c, String(n), x - 2, y + 22, 66, Object.assign({}, o, { align: 'center', p: cl01((p - 0.4) / 0.6), slant: 4, seed: n })); };

  // ═════════════ highlighter, sticky notes, tape ═════════════
  CD.hl = (c, x, y, w, h, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const ww = w * (p < 1 ? 1 - Math.pow(1 - p, 2) : 1), sd = o.seed || 1, sk = h * 0.18;
    c.save(); c.translate(x, y + h / 2); if (o.rot) c.rotate(o.rot * D); c.globalCompositeOperation = 'multiply'; c.fillStyle = o.col || pal.hlY;
    const edge = (x0, dir) => { const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([x0 + dir * (Math.sin(u * Math.PI) * 4 + (hs(sd + i * dir) - 0.5) * 6) - sk * (u - 0.5) * 2, -h / 2 + u * h]); } return pts; };
    const L = edge(0, -1), R = edge(ww, 1);
    c.globalAlpha *= o.a ?? 0.62; c.beginPath(); c.moveTo(L[0][0], L[0][1] + (hs(sd) - 0.5) * 4); for (const q of R) c.lineTo(q[0], q[1] + Math.sin(q[0] * 0.03 + sd) * 1.5); for (const q of L.slice().reverse()) c.lineTo(q[0], q[1]); c.closePath(); c.fill();
    c.globalAlpha *= 0.45; c.fillRect(-sk - 2, -h / 2 + 2, Math.min(24, ww), h - 4); if (p >= 1) c.fillRect(ww - 22 + sk * 0, -h / 2 + 2, 20, h - 4);
    c.restore();
  };
  CD.sticky = (c, x, y, w, h, o = {}) => {
    const col = o.col || pal.noteY, curl = o.curl ?? 1, lift = o.lift || 0;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * D); if (o.s != null) c.scale(o.s, o.s); if (o.alpha != null) c.globalAlpha *= o.alpha;
    c.save(); c.shadowColor = 'rgba(60,45,20,0.28)'; c.shadowBlur = 18 + lift * 20; c.shadowOffsetY = 10 + lift * 16; c.shadowOffsetX = 3;
    c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2 - 34 * curl); c.quadraticCurveTo(w / 2 - 6, h / 2 - 6, w / 2 - 44 * curl, h / 2); c.lineTo(-w / 2, h / 2); c.closePath(); c.fillStyle = col; c.fill(); c.restore();
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(0,0,0,0.07)'); g.addColorStop(0.16, 'rgba(0,0,0,0)'); g.addColorStop(0.8, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.05)');
    c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2 - 34 * curl); c.quadraticCurveTo(w / 2 - 6, h / 2 - 6, w / 2 - 44 * curl, h / 2); c.lineTo(-w / 2, h / 2); c.closePath(); c.fillStyle = g; c.fill();
    if (curl > 0) { c.beginPath(); c.moveTo(w / 2, h / 2 - 34 * curl); c.quadraticCurveTo(w / 2 - 30 * curl, h / 2 - 30 * curl, w / 2 - 44 * curl, h / 2); c.quadraticCurveTo(w / 2 - 20 * curl, h / 2 - 20 * curl, w / 2, h / 2 - 34 * curl); c.fillStyle = shadeHex(col, -0.14); c.fill(); }
    if (o.draw) { c.save(); c.translate(-w / 2, -h / 2); o.draw(c, w, h); c.restore(); }
    c.restore();
  };
  CD.tape = (c, x, y, w, o = {}) => {
    const h = o.h || 54, col = o.col || pal.tape[0], sd = o.seed || 3;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * D); if (o.alpha != null) c.globalAlpha *= o.alpha;
    const pts = []; const zz = (x0, dir) => { for (let i = 0; i <= 7; i++) { const u = i / 7; pts.push([x0 + dir * ((i % 2 ? 6 : 0) + hs(sd + i + dir) * 4), (dir > 0 ? -h / 2 + u * h : h / 2 - u * h)]); } };
    zz(w / 2, 1); zz(-w / 2, -1);
    c.save(); c.shadowColor = 'rgba(60,45,20,0.18)'; c.shadowBlur = 6; c.shadowOffsetY = 3; tracePoly(c, pts); c.globalAlpha *= 0.82; c.fillStyle = col; c.fill(); c.restore();
    c.save(); tracePoly(c, pts); c.clip(); c.globalAlpha *= 0.35; c.fillStyle = '#ffffff'; c.strokeStyle = '#ffffff';
    const pat = o.pattern || 'stripes';
    if (pat === 'stripes') { c.lineWidth = 9; for (let k = -w; k < w; k += 26) { c.beginPath(); c.moveTo(k, h); c.lineTo(k + h, -h); c.stroke(); } }
    else if (pat === 'dots') { for (let i = -w / 2; i < w / 2; i += 22) for (let j = -h / 2 + 10; j < h / 2; j += 20) { c.beginPath(); c.arc(i + ((j / 20) % 2 ? 11 : 0), j, 4, 0, TWO); c.fill(); } }
    else if (pat === 'grid') { c.lineWidth = 2; for (let i = -w / 2; i < w / 2; i += 16) { c.beginPath(); c.moveTo(i, -h); c.lineTo(i, h); c.stroke(); } for (let j = -h / 2; j < h / 2; j += 16) { c.beginPath(); c.moveTo(-w, j); c.lineTo(w, j); c.stroke(); } }
    c.globalAlpha = 0.25; c.fillRect(-w / 2, -h / 2, w, 4); c.restore();
    c.restore();
  };
  CD.clip = (c, x, y, s = 1, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round'; const P = new Path2D('M10 120 L10 -40 Q10 -70 -15 -70 Q-40 -70 -40 -40 L-40 100 Q-40 130 -10 130 Q20 130 20 100 L20 -20'); c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 9; c.translate(4, 5); c.stroke(P); c.translate(-4, -5); c.strokeStyle = '#9aa0aa'; c.lineWidth = 8; c.stroke(P); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2.5; c.stroke(P); c.restore(); };
  CD.photo = (c, x, y, w, h, o = {}) => { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * D); c.save(); c.shadowColor = 'rgba(60,45,20,0.25)'; c.shadowBlur = 14; c.shadowOffsetY = 8; c.fillStyle = '#ffffff'; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); c.fillStyle = o.bg || '#e9eef3'; c.fillRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 74); if (o.draw) { c.save(); c.beginPath(); c.rect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 74); c.clip(); c.translate(-w / 2 + 18, -h / 2 + 18); o.draw(c, w - 36, h - 74); c.restore(); } c.restore(); CD.tape(c, x + (o.rot || 0) * 2, y - h / 2, w * 0.45, { rot: (o.rot || 0) - 4, col: o.tapeCol, seed: 9 }); };

  // ═════════════ handwriting ═════════════
  CD.measure = (str, size, o = {}) => HAND.layout(String(str), size, { seed: o.seed ?? String(str).length, slant: o.slant ?? 8, jitter: o.jitter ?? 1 }).w;
  CD.write = (c, str, x, y, size, o = {}) => {
    str = String(str); const L = HAND.layout(str, size, { seed: o.seed ?? str.length, slant: o.slant ?? 8, jitter: o.jitter ?? 1, track: o.track });
    const al = o.align || 'left', ox = al === 'center' ? -L.w / 2 : al === 'right' ? -L.w : 0, p = o.p ?? 1;
    if (o.hl) CD.hl(c, x + ox - size * 0.1, y - size * 0.56, L.w + size * 0.2, size * 0.66, { p: o.hlP ?? cl01(p * 1.6), col: o.hl, seed: o.seed || 1, rot: -1 });
    c.save(); c.translate(x + ox, y);
    const tip = drawSet(c, L.sets, Object.assign({ lw: o.lw ?? Math.max(2.5, size * 0.07) }, o));
    if (L.fall.length) { c.fillStyle = o.col || pal.blue; c.font = `700 ${size * 0.84}px Nunito, Fallback`; for (const f of L.fall) if (p >= cl01(f.x / Math.max(1, L.w))) c.fillText(f.ch, f.x, 0); }
    c.restore();
    if (o.ul && p >= 1) CD.underline(c, x + ox, y + size * 0.18, L.w, { col: o.ul, lw: (o.lw ?? size * 0.07) * 0.9, p: o.ulP ?? 1, seed: 4, tip: false });
    return { w: L.w, tip: tip ? [tip[0] + x + ox, tip[1] + y] : null };
  };
  CD.todo = (c, x, y, items, o = {}) => {
    const t = o.t ?? 0, size = o.size || 64, gap = o.gap || 132;
    items.forEach((it, i) => { if (t < it.t0) return; const yy = y + i * gap, pb = CD.draw(t, it.t0, 0.25);
      CD.box(c, x + 26, yy - size * 0.32, size * 0.75, { p: pb, col: o.col, t, seed: 40 + i, tip: false });
      CD.write(c, it.txt, x + 80, yy, size, { p: CD.draw(t, it.t0 + 0.15, Math.min(0.9, 0.12 + it.txt.length * 0.05)), col: o.col, seed: 60 + i, t, hl: it.hl, tip: o.tip });
      if (it.tick != null && t > it.tick) { CD.check(c, x + 34, yy - size * 0.36, size * 0.5, { p: CD.draw(t, it.tick, 0.25), t, tip: false }); if (o.strike) CD.strike(c, x + 80, yy - size * 0.25, CD.measure(it.txt, size, { seed: 60 + i }), { p: CD.draw(t, it.tick + 0.2, 0.3), t, tip: false }); }
    });
  };
  CD.say = (c, str, x, y, o = {}) => {
    const size = o.size || 60, lines = String(str).split('\n'), w = Math.max(...lines.map(s => CD.measure(s, size))), lh = size * 1.15, h = lines.length * lh + size * 0.6, p = o.p ?? 1;
    const bw = w + size * 1.1, x0 = x - bw / 2, y0 = y - h / 2, to = o.to || [x - bw * 0.3, y + h / 2 + 70], tx = Math.max(x0 + 40, Math.min(x0 + bw - 40, to[0])), sg = to[0] < x ? 1 : -1;
    const pts = [[tx + 30 * sg, y0 + h], [x0 + bw - 24, y0 + h], [x0 + bw, y0 + h - 24], [x0 + bw, y0 + 24], [x0 + bw - 24, y0], [x0 + 24, y0], [x0, y0 + 24], [x0, y0 + h - 24], [x0 + 24, y0 + h], [tx - 10 * sg, y0 + h], to, [tx + 30 * sg, y0 + h]];
    if (o.fill) { c.save(); c.globalAlpha *= cl01(p / 0.4); tracePoly(c, pts); c.fillStyle = o.fill; c.fill(); c.restore(); }
    drawSet(c, mkSet([wobble(pts, 1, o.seed || 61)]), Object.assign({}, o, { p: cl01(p / 0.4), lw: o.lw ?? 6 }));
    lines.forEach((s, i) => CD.write(c, s, x, y0 + size * 0.3 + lh * (i + 0.78), size, Object.assign({}, o, { align: 'center', p: cl01((p - 0.35) / 0.65 * lines.length - i), col: o.txt || o.col })));
  };

  // ═════════════ buddy ═════════════
  const autoBlink = (t, seed = 0) => { if (t == null) return 0; let b = 0; for (let k = Math.floor(t / 3.1) - 1; k <= Math.floor(t / 3.1) + 1; k++) { const bt = k * 3.1 + hs(k + seed * 13) * 1.6, d = Math.abs(t - bt); if (d < 0.08) b = Math.max(b, 1 - d / 0.08); } return b; };
  CD.buddy = (c, x, y, s = 1, st = {}) => {
    const t = st.t ?? 0, ink = st.ink || pal.black, flip = st.flip || 1, seed = st.seed ?? 1, p = st.p ?? 1, lw = st.lw ?? 7;
    const jump = st.jump || 0, sq = st.squash || 0, by = -jump * 110, breathe = Math.sin(t * 2.6 + seed) * 0.015;
    const bx = 0, bcy = -215 + by, rx = 100 * (1 + sq * 0.12), ry = 128 * (1 - sq * 0.12 + breathe);
    const body = []; for (let i = 0; i <= 64; i++) { const a = (-95 + i / 64 * 362) * D; const k = 1 + 0.06 * Math.sin(a * 2 + 0.6) - (Math.sin(a) > 0 ? 0.04 * Math.sin(a) : 0); body.push([bx + Math.cos(a) * rx * k, bcy + Math.sin(a) * ry * k]); }
    const shL = [bx - rx * 0.9, bcy + 10], shR = [bx + rx * 0.9, bcy + 10];
    const arm = (sh, side, ang, wv) => { const a = (ang + (wv ? Math.sin(t * 14) * 22 * wv : 0)) * D * side, L = 120; const hx = sh[0] + Math.sin(a) * L, hy = sh[1] + Math.cos(a) * L; const mx = (sh[0] + hx) / 2 + side * Math.cos(a) * 18, my = (sh[1] + hy) / 2 - Math.sin(Math.abs(a)) * 14; return { pts: qPts(sh[0], sh[1], mx, my, hx, hy, 12), hand: [hx, hy] }; };
    const aL = arm(shL, -1, (st.armL ?? 20) + Math.sin(t * 1.8 + seed) * 4, st.waveL), aR = arm(shR, 1, (st.armR ?? 20) + Math.sin(t * 2.1 + seed) * 4, st.wave);
    const legY = bcy + ry * 0.92, ft = 0;
    const legL = [[bx - 38, legY], [bx - 44 - jump * 10, ft + by * 0.15 - 14]], legR = [[bx + 38, legY], [bx + 44 + jump * 10, ft + by * 0.15 - 14]];
    const lk = st.look || [0, 0], bl = st.blink ?? autoBlink(t, seed), ey = bcy - 38;
    c.save(); c.translate(x, y); c.scale(s * flip, s); if (st.rot) c.rotate(st.rot * D);
    // fill appears with the outline
    const fa = cl01((p - 0.25) / 0.3);
    if (fa > 0) { c.save(); c.globalAlpha *= fa; tracePoly(c, body); c.fillStyle = st.fill || pal.skin; c.fill(); c.restore(); if (fa >= 1) { c.save(); tracePoly(c, body); c.clip(); CD.hatch(c, [[bx + rx * 0.2, bcy - ry], [bx + rx * 1.2, bcy - ry], [bx + rx * 1.2, bcy + ry * 1.2], [bx - rx, bcy + ry * 1.2], [bx - rx, bcy + ry * 0.55]].map(q => q), { col: ink, gap: 13, lw: 2.6, a: 0.35, seed: 3 }); c.restore(); } }
    const strokes = [wobble(body, 1.4, seed), wobble(aL.pts, 1, seed + 1), wobble(aR.pts, 1, seed + 2), legL, legR];
    if (st.hat === 'cap') strokes.push(qPts(bx - rx * 0.75, bcy - ry * 0.62, bx, bcy - ry * 1.3, bx + rx * 0.75, bcy - ry * 0.62, 16), [[bx + rx * 0.55, bcy - ry * 0.68], [bx + rx * 1.3, bcy - ry * 0.6]]);
    drawSet(c, mkSet(strokes), { p: cl01(p / 0.8), col: ink, lw, t, tip: st.tip, a: st.alpha });
    if (p >= 0.8) {
      const q = cl01((p - 0.8) / 0.2);
      c.save(); c.globalAlpha *= q;
      // shoes
      for (const [lg, d] of [[legL, -1], [legR, 1]]) { const f = lg[1]; c.save(); c.translate(f[0] + d * 12, f[1] + 4); c.beginPath(); c.ellipse(0, 0, 34, 17, d * 0.08, 0, TWO); c.fillStyle = st.shoe || pal.shoe; c.fill(); c.restore(); inkPaths(c, [ellPts(f[0] + d * 12, f[1] + 4, 34, 17, 0, 360, 5)], ink, lw * 0.8); }
      // hands
      for (const h of [aL.hand, aR.hand]) { c.beginPath(); c.arc(h[0], h[1], 17, 0, TWO); c.fillStyle = st.fill || pal.skin; c.fill(); inkPaths(c, [ellPts(h[0], h[1], 17, 17, 0, 360, 4)], ink, lw * 0.8); }
      // eyes
      for (const ex of [-34, 34]) {
        if (bl > 0.6) { inkPaths(c, [qPts(bx + ex - 18, ey, bx + ex, ey + 8, bx + ex + 18, ey, 8)], ink, lw); continue; }
        c.beginPath(); c.ellipse(bx + ex, ey, 24, 30, 0, 0, TWO); c.fillStyle = '#ffffff'; c.fill(); inkPaths(c, [ellPts(bx + ex, ey, 24, 30, 0, 360, 4)], ink, lw * 0.8);
        c.beginPath(); c.ellipse(bx + ex + lk[0] * 8, ey + 4 + lk[1] * 9, 11, 14, 0, 0, TWO); c.fillStyle = ink; c.fill(); c.beginPath(); c.arc(bx + ex + lk[0] * 8 + 4, ey - 2 + lk[1] * 9, 4, 0, TWO); c.fillStyle = '#fff'; c.fill();
      }
      const br = st.brow || 0; if (br || st.angry) for (const ex of [-34, 34]) inkPaths(c, [[[bx + ex - 18, ey - 42 - br * 10 + (st.angry ? (ex < 0 ? -6 : 6) : 0)], [bx + ex + 18, ey - 42 - br * 10 - (st.angry ? (ex < 0 ? -6 : 6) : 0)]]], ink, lw);
      if (st.glasses) inkPaths(c, [ellPts(bx - 34, ey, 33, 33, 0, 360, 4), ellPts(bx + 34, ey, 33, 33, 0, 360, 4), [[bx - 2, ey - 4], [bx + 2, ey - 4]]], ink, lw * 0.8);
      const m = st.mouth || 'smile', my = bcy + 22;
      if (m === 'smile') inkPaths(c, [qPts(bx - 30, my, bx, my + 26, bx + 30, my, 12)], ink, lw);
      else if (m === 'grin' || m === 'tongue') { const P = qPts(bx - 36, my - 4, bx, my + 50, bx + 36, my - 4, 14); c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (const q2 of P) c.lineTo(q2[0], q2[1]); c.closePath(); c.fillStyle = '#7a2633'; c.fill(); if (m === 'tongue') { c.beginPath(); c.ellipse(bx + 6, my + 22, 14, 10, 0, 0, TWO); c.fillStyle = '#ff7f96'; c.fill(); } inkPaths(c, [P.concat([P[0]])], ink, lw); }
      else if (m === 'o') { c.beginPath(); c.ellipse(bx, my + 12, 14, 18, 0, 0, TWO); c.fillStyle = '#7a2633'; c.fill(); inkPaths(c, [ellPts(bx, my + 12, 14, 18, 0, 360, 4)], ink, lw); }
      else if (m === 'flat') inkPaths(c, [[[bx - 22, my + 10], [bx + 22, my + 8]]], ink, lw);
      else if (m === 'frown') inkPaths(c, [qPts(bx - 28, my + 18, bx, my - 4, bx + 28, my + 18, 12)], ink, lw);
      if (st.blush !== false) { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha *= 0.5; c.fillStyle = pal.hlP; c.beginPath(); c.ellipse(bx - 62, my - 6, 16, 10, 0, 0, TWO); c.ellipse(bx + 62, my - 6, 16, 10, 0, 0, TWO); c.fill(); c.restore(); }
      if (st.hat === 'bow') { c.save(); c.translate(bx + 48, bcy - ry * 0.92); c.rotate(0.3); c.fillStyle = pal.hlP; c.beginPath(); c.moveTo(0, 0); c.lineTo(-34, -22); c.lineTo(-34, 22); c.closePath(); c.moveTo(0, 0); c.lineTo(34, -22); c.lineTo(34, 22); c.closePath(); c.fill(); inkPaths(c, [[[0, 0], [-34, -22], [-34, 22], [0, 0], [34, -22], [34, 22], [0, 0]]], ink, lw * 0.7); c.restore(); }
      if (st.hat === 'cap') { c.save(); c.beginPath(); const P = qPts(bx - rx * 0.75, bcy - ry * 0.62, bx, bcy - ry * 1.3, bx + rx * 0.75, bcy - ry * 0.62, 16); c.moveTo(P[0][0], P[0][1]); for (const q2 of P) c.lineTo(q2[0], q2[1]); c.closePath(); c.fillStyle = st.capCol || pal.hlB; c.globalCompositeOperation = 'multiply'; c.fill(); c.restore(); }
      if (st.sweat) inkPaths(c, [[[bx + rx * 0.8, bcy - ry * 0.8], [bx + rx * 0.95, bcy - ry * 0.55], [bx + rx * 0.8, bcy - ry * 0.45], [bx + rx * 0.68, bcy - ry * 0.58], [bx + rx * 0.8, bcy - ry * 0.8]]], pal.blue, lw * 0.8, cl01(st.sweat));
      if (st.mark) { c.save(); c.translate(bx + rx * 0.9, bcy - ry * 1.15 + Math.sin(t * 6) * 4); c.scale(flip, 1); CD.write(c, st.mark, 0, 0, 96, { col: st.markCol || pal.red, align: 'center', seed: 5, lw: 8, slant: 0 }); c.restore(); }
      c.restore();
    }
    c.restore();
    const W2 = q => [x + q[0] * s * flip, y + q[1] * s];
    return { head: W2([bx, ey]), top: W2([bx, bcy - ry]), handL: W2(aL.hand), handR: W2(aR.hand) };
  };

  // ═════════════ doodles ═════════════
  const IC = {
    bulb: o => { const s = [ellPts(0, -28, 52, 54, 128, 412), [[-24, 16], [-22, 44]], [[24, 16], [22, 44]], [[-24, 46], [24, 46]], [[-20, 60], [20, 60]], [[-12, 74], [12, 74]], [[-12, -20], [-4, 8], [0, -24], [4, 8], [12, -20]]]; if (o.on) for (let i = 0; i < 7; i++) { const a = (-180 + i * 30) * D, r0 = 72, r1 = 72 + 28 * o.on + Math.sin((o.t || 0) * 8 + i) * 4; s.push([[Math.cos(a) * r0, -28 + Math.sin(a) * r0], [Math.cos(a) * r1, -28 + Math.sin(a) * r1]]); } return s; },
    gear: o => { const n = 9, p = []; const r = o.rot || 0; for (let i = 0; i <= n * 4; i++) { const k = i % 4, a = ((i / 4 + (k === 1 || k === 2 ? 0.04 : 0) - (k === 0 ? 0.08 : 0)) / n * 360 + r) * D, R = k === 1 || k === 2 ? 84 : 64; p.push([Math.cos(a) * R, Math.sin(a) * R]); } return [p, ellPts(0, 0, 24, 24)]; },
    atom: o => { const t = o.t || 0, s = [ellPts(0, 0, 12, 12, 0, 360, 3)]; for (let k = 0; k < 3; k++) { const rot = (k * 60 + 15) * D, e = ellPts(0, 0, 92, 34).map(([x, y]) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]); s.push(e); const a = t * (2.2 + k * 0.4) + k * 2; const ex = Math.cos(a) * 92, ey = Math.sin(a) * 34; s.push(ellPts(ex * Math.cos(rot) - ey * Math.sin(rot), ex * Math.sin(rot) + ey * Math.cos(rot), 6, 6, 0, 360, 2)); } return s; },
    flask: o => { const t = o.t || 0, s = [[[-22, -86], [-22, -30], [-70, 66], [-62, 80], [62, 80], [70, 66], [22, -30], [22, -86]], [[-32, -86], [32, -86]], [[-50, 26], [-20, 20], [10, 30], [50, 24]]]; for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i * 0.27) % 1; s.push(ellPts(-30 + i * 20 + Math.sin(u * 9 + i) * 6, 60 - u * 120, 6 + i % 2 * 3, 6 + i % 2 * 3, 0, 360, 2)); } return s; },
    globe: () => [ellPts(0, 0, 86, 86), ellPts(0, 0, 36, 86, -90, 270), [[-86, 0], [86, 0]], qPts(-76, -40, 0, -56, 76, -40, 16), qPts(-76, 40, 0, 56, 76, 40, 16)],
    clock: o => { const h = o.h ?? 3, m = o.t != null ? o.t * 180 : 0; const s = [ellPts(0, 0, 86, 86)]; for (let i = 0; i < 12; i++) { const a = i * 30 * D; s.push([[Math.cos(a) * 72, Math.sin(a) * 72], [Math.cos(a) * 80, Math.sin(a) * 80]]); } const ha = (h * 30 - 90) * D + m * D / 12, ma = (m - 90) * D; s.push([[0, 0], [Math.cos(ha) * 42, Math.sin(ha) * 42]]); s.push([[0, 0], [Math.cos(ma) * 64, Math.sin(ma) * 64]]); return s; },
    heart: () => { const p = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TWO; p.push([80 * Math.pow(Math.sin(a), 3), -(65 * Math.cos(a) - 26 * Math.cos(2 * a) - 10 * Math.cos(3 * a) - 4 * Math.cos(4 * a)) - 8]); } return [p]; },
    star: () => { const p = []; for (let i = 0; i <= 10; i++) { const a = (-90 + i * 36) * D, r = i % 2 ? 38 : 90; p.push([Math.cos(a) * r, Math.sin(a) * r + 8]); } return [p]; },
    cloud: () => { const p = []; const cs = [[-56, 10, 40], [-20, -22, 50], [32, -14, 46], [66, 14, 34]]; for (let i = 0; i <= 140; i++) { const a = i / 140 * TWO, ux = Math.cos(a), uy = Math.sin(a); let best = 0; for (const [ox, oy, r] of cs) { const fx = -ox, fy = 8 - oy, b = fx * ux + fy * uy, cc = fx * fx + fy * fy - r * r, d = b * b - cc; if (d >= 0) best = Math.max(best, -b + Math.sqrt(d)); } p.push([ux * best, 8 + Math.min(uy * best, 34)]); } return [p]; },
    sun: o => { const s = [ellPts(0, 0, 46, 46)]; const r = (o.t || 0) * 30; for (let i = 0; i < 10; i++) { const a = (i * 36 + r) * D; s.push([[Math.cos(a) * 62, Math.sin(a) * 62], [Math.cos(a) * 92, Math.sin(a) * 92]]); } return s; },
    magnifier: () => [ellPts(-18, -18, 56, 56), [[22, 22], [80, 80]], [[30, 18], [86, 74]], qPts(-50, -30, -46, -50, -28, -58, 8)],
    book: () => [[[0, -50], [-40, -66], [-90, -60], [-90, 56], [-40, 50], [0, 64], [40, 50], [90, 56], [90, -60], [40, -66], [0, -50], [0, 64]], [[-72, -30], [-20, -34]], [[-72, -8], [-20, -12]], [[20, -34], [72, -30]], [[20, -12], [72, -8]]],
    drop: () => [[[0, -86], [-30, -30], ...ellPts(0, 22, 56, 56, 200, 340), [30, -30], [0, -86]], qPts(-28, 22, -26, 46, -6, 54, 8)],
    leaf: () => [[...qPts(-70, 70, -80, -40, 70, -70, 20), ...qPts(70, -70, 60, 50, -70, 70, 20)], [[-70, 70], [40, -40]], [[-20, 20], [-20, -16]], [[10, -10], [24, 6]]],
    battery: o => { const v = o.v ?? 0.6, s = [[[-90, -40], [70, -40], [70, 40], [-90, 40], [-90, -40]], [[70, -16], [88, -16], [88, 16], [70, 16]]]; const n = Math.round(v * 4); for (let i = 0; i < n; i++) s.push([[-74 + i * 36, -24], [-74 + i * 36, 24], [-50 + i * 36, 24], [-50 + i * 36, -24], [-74 + i * 36, -24]]); return s; },
    eye: o => { const lk = o.look || 0; return [qPts(-90, 0, 0, -70, 90, 0, 20), qPts(-90, 0, 0, 70, 90, 0, 20), ellPts(lk * 20, 0, 30, 30), ellPts(lk * 20, 0, 9, 9, 0, 360, 2)]; },
    coin: () => [ellPts(0, 0, 80, 80), ellPts(0, 0, 62, 62), ...HAND.layout('$', 90, { seed: 2 }).sets.map(s => s.pts.map(([x, y]) => [x - 21, y + 32]))],
    house: () => [[[-80, 80], [-80, -10], [0, -84], [80, -10], [80, 80], [-80, 80]], [[-20, 80], [-20, 26], [20, 26], [20, 80]], [[36, -6], [66, -6], [66, 22], [36, 22], [36, -6]], [[44, -58], [44, -90], [62, -90], [62, -42]]],
    rocket: o => { const f = 0.7 + 0.3 * Math.sin((o.t || 0) * 30); return [[[0, -96], [-30, -40], [-30, 46], [30, 46], [30, -40], [0, -96]], ellPts(0, -24, 13, 13), [[-30, 10], [-60, 50], [-30, 46]], [[30, 10], [60, 50], [30, 46]], [[-16, 50], [0, 50 + 46 * f], [16, 50]]]; },
    brain: () => { const p = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * TWO, r = 1 + 0.09 * Math.sin(a * 9); p.push([Math.cos(a) * 92 * r, Math.sin(a) * 66 * r]); } return [p, qPts(0, -66, -14, 0, 0, 62, 14), qPts(-60, -30, -30, -10, -50, 20, 10), qPts(56, -34, 30, -6, 52, 24, 10), qPts(-30, -50, -10, -40, -20, -20, 8), qPts(30, 30, 10, 40, 24, 56, 8)]; },
    qmark: () => HAND.layout('?', 210, { seed: 4, jitter: 0.4 }).sets.map(s => s.pts.map(([x, y]) => [x - 44, y + 76])),
    bang: () => HAND.layout('!', 210, { seed: 4, jitter: 0.4 }).sets.map(s => s.pts.map(([x, y]) => [x - 15, y + 76])),
    arrowloop: () => [[...ellPts(0, 0, 70, 70, 200, 500)], [[48, -70], [80, -46], [42, -30]]],
    moon: () => [[...ellPts(0, 0, 80, 80, -60, 240), ...ellPts(40, -20, 66, 66, 210, -30)]],
    bolt: () => [[[16, -96], [-46, 10], [0, 10], [-20, 96], [48, -16], [4, -16], [16, -96]]],
    smiley: () => [ellPts(0, 0, 84, 84), [[-28, -24], [-27, -22]], [[28, -24], [29, -22]], qPts(-44, 14, 0, 62, 44, 14, 16)],
    coffee: o => { const t = o.t || 0, s = [[[-60, -40], [-50, 70], [40, 70], [50, -40], [-60, -40]], ellPts(64, 6, 26, 30, -80, 100)]; for (let i = 0; i < 3; i++) { const ph = t * 2 + i; s.push(qPts(-30 + i * 28, -56, -40 + i * 28 + Math.sin(ph) * 10, -86, -26 + i * 28, -110, 10)); } return s; },
    phone: () => [[[-56, -100], [56, -100], [56, 100], [-56, 100], [-56, -100]], [[-42, -76], [42, -76], [42, 66], [-42, 66], [-42, -76]], ellPts(0, 84, 7, 7, 0, 360, 2)],
    calendar: () => { const s = [[[-80, -64], [80, -64], [80, 80], [-80, 80], [-80, -64]], [[-80, -30], [80, -30]], [[-44, -84], [-44, -50]], [[44, -84], [44, -50]]]; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) s.push(ellPts(-54 + k * 36, -6 + r * 32, 4, 4, 0, 360, 2)); return s; },
    trophy: () => [[[-50, -80], [50, -80], [44, -10], ...qPts(44, -10, 0, 30, -44, -10, 10), [-50, -80]], ellPts(-58, -50, 22, 26, 90, 270), ellPts(58, -50, 22, 26, -90, 90), [[-8, 12], [-12, 50], [12, 50], [8, 12]], [[-46, 50], [46, 50], [46, 76], [-46, 76], [-46, 50]]],
    pencil: () => [[[-90, 30], [50, -110], [90, -70], [-50, 70], [-90, 30]], [[-90, 30], [-104, 84], [-50, 70]], [[30, -90], [70, -50]]],
    burst: () => { const p = []; for (let i = 0; i <= 24; i++) { const a = (-90 + i * 15) * D, r = i % 2 ? 56 : 96 + (i % 4 ? 0 : 10); p.push([Math.cos(a) * r, Math.sin(a) * r]); } return [p]; },
    money: () => [[[-96, -52], [96, -52], [96, 52], [-96, 52], [-96, -52]], ellPts(0, 0, 32, 34), [[-76, -32], [-60, -32]], [[60, 32], [76, 32]]],
  };
  CD.ICONS = Object.keys(IC);
  CD.icon = (c, name, x, y, s = 1, o = {}) => {
    const f = IC[name]; if (!f) return null;
    c.save(); c.translate(x, y); c.scale(s, s); if (o.rot && name !== 'gear') c.rotate(o.rot * D);
    const strokes = f(o).map((q, i) => wobble(q, o.wob ?? 1, (o.seed || 0) + i * 3 + 1));
    if (o.fill) { const fp = cl01(((o.p ?? 1) - 0.7) / 0.3); if (fp > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha *= 0.7 * fp; tracePoly(c, strokes[0]); c.fillStyle = o.fill; c.translate(0, 0); c.fill(); c.restore(); } }
    const tip = drawSet(c, mkSet(strokes), Object.assign({ lw: 7 / Math.max(0.5, s) * Math.min(1.3, Math.max(0.85, s)) }, o));
    c.restore(); return tip ? [x + tip[0] * s, y + tip[1] * s] : null;
  };

  // ═════════════ page (screen space) ═════════════
  const PCACHE = {};
  CD.RULE0 = 230; CD.RULE = 66;
  CD.ruleY = k => CD.RULE0 + k * CD.RULE;
  CD.sceneRuleY = k => { const S = typeof SAFE_S !== 'undefined' ? SAFE_S : 1; return 1920 - (1920 - CD.ruleY(k)) / S; };   // the same rule in scene space (camera at rest)
  CD.sceneRule = () => CD.RULE / (typeof SAFE_S !== 'undefined' ? SAFE_S : 1);
  function pageCanvas(o) {
    const key = JSON.stringify([o.ruling || 'lines', o.holes !== false, !!o.spiral, o.margin !== false, o.doodles !== false, o.paper || pal.paper]); if (PCACHE[key]) return PCACHE[key];
    const cv = mk(1080, 1920), x = cv.getContext('2d'), r = prng(4242), paper = o.paper || pal.paper;
    x.fillStyle = paper; x.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 40; i++) { const px = r() * 1080, py = r() * 1920, rr = 100 + r() * 300, g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, `rgba(${r() < 0.5 ? '255,255,250' : '214,200,170'},${0.015 + r() * 0.025})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 9000; i++) { x.globalAlpha = 0.03 + r() * 0.07; x.fillStyle = r() < 0.5 ? '#c9b994' : '#ffffff'; x.fillRect(r() * 1080, r() * 1920, 1 + r() * 3, 1); } x.globalAlpha = 1;
    const R0 = CD.RULE0, RS = CD.RULE, ru = o.ruling || 'lines';
    x.strokeStyle = pal.rule; x.lineWidth = 2.4;
    if (ru === 'lines' || ru === 'grid') for (let y = R0; y < 1920; y += RS) { x.globalAlpha = 0.85; x.beginPath(); x.moveTo(0, y); for (let xx = 0; xx <= 1080; xx += 60) x.lineTo(xx, y + Math.sin(xx * 0.004 + y) * 0.6); x.stroke(); }
    if (ru === 'grid') { x.lineWidth = 1.6; x.globalAlpha = 0.55; for (let xx = 18; xx < 1080; xx += RS / 2) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, 1920); x.stroke(); } for (let y = R0 - RS / 2; y < 1920; y += RS) { x.beginPath(); x.moveTo(0, y); x.lineTo(1080, y); x.stroke(); } }
    if (ru === 'dots') { x.fillStyle = pal.rule; for (let y = R0; y < 1920; y += RS / 2) for (let xx = 24; xx < 1080; xx += RS / 2) { x.globalAlpha = 0.9; x.beginPath(); x.arc(xx, y, 2.4, 0, TWO); x.fill(); } }
    x.globalAlpha = 1;
    if (o.margin !== false) { x.strokeStyle = pal.margin; x.lineWidth = 2.6; x.globalAlpha = 0.85; for (const mx of [150, 158]) { x.beginPath(); x.moveTo(mx, 0); x.lineTo(mx + 1.5, 1920); x.stroke(); } x.globalAlpha = 1; }
    if (o.holes !== false && !o.spiral) for (const hy of [420, 960, 1500]) { const g = x.createRadialGradient(64, hy, 4, 64, hy, 30); g.addColorStop(0, '#cfc8b8'); g.addColorStop(0.75, '#ddd6c6'); g.addColorStop(1, '#b9b09c'); x.fillStyle = g; x.beginPath(); x.arc(64, hy, 27, 0, TWO); x.fill(); x.strokeStyle = 'rgba(120,105,80,0.35)'; x.lineWidth = 2; x.stroke(); }
    if (o.spiral) for (let y = 70; y < 1920; y += 64) { x.fillStyle = '#d7d0c0'; x.beginPath(); x.arc(46, y, 13, 0, TWO); x.fill(); x.strokeStyle = '#8f949c'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, y + 16); x.quadraticCurveTo(30, y - 30, 52, y - 4); x.stroke(); x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 2; x.stroke(); }
    if (o.doodles !== false) {   // faint pencil doodles in the margin and a corner
      const tmp = { p: 1, col: pal.pencil, a: 0.4, tip: false };
      x.save(); x.translate(92, 680); x.scale(0.24, 0.24); drawSet(x, mkSet(IC.star({}).map(q => wobble(q, 1.5, 3))), Object.assign({}, tmp, { lw: 12 })); x.restore();
      x.save(); x.translate(96, 1240); drawSet(x, mkSet([ellPts(0, 0, 1, 1).map((q, i, A) => { const u = i / (A.length - 1), a = u * 3 * TWO; return [Math.cos(a) * 26 * u, Math.sin(a) * 26 * u]; })]), Object.assign({}, tmp, { lw: 3 })); x.restore();
      x.save(); x.translate(100, 1760); drawSet(x, mkSet([[[-24, -10], [0, -24], [24, -10], [0, 4], [-24, -10]], [[-24, -10], [-24, 18], [0, 32], [0, 4]], [[0, 32], [24, 18], [24, -10]]]), Object.assign({}, tmp, { lw: 3 })); x.restore();
      x.save(); x.translate(980, 1840); x.rotate(-0.1); drawSet(x, mkSet([[[-40, 0], [-20, -16], [0, 0], [20, -16], [40, 0]]]), Object.assign({}, tmp, { lw: 3 })); x.restore();
    }
    const g = x.createRadialGradient(560, 960, 700, 560, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,70,40,0.16)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    return PCACHE[key] = cv;
  }
  CD.pageCanvas = (o = {}) => pageCanvas(Object.assign({}, CD.page || {}, o));
  CD.page = {};
  CD.bg = {};
  CD.bg.page = (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(CD.pageCanvas(o), 0, 0); c.restore(); };

  // ═════════════ page flip ═════════════
  const FLIPS = [];
  CD.flipAt = (tc, o = {}) => { FLIPS.push({ tc, dur: o.dur || 0.45 }); try { cue(tc - (o.dur || 0.45) + 0.03, 'swoosh', -4); } catch (e) {} };
  CD.overlay = (c, t) => {
    for (const f of FLIPS) {
      const t0 = f.tc - f.dur; if (t < t0 || t >= f.tc) continue;
      const u = (t - t0) / f.dur, e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const fx = lp(1160, -420, e), sl = 110, wf = Math.min(300, (1160 - fx) * 0.55);
      const top = fx + sl, bot = fx - sl;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      // the clean page underneath, right of the fold
      c.save(); c.beginPath(); c.moveTo(top, 0); c.lineTo(1200, 0); c.lineTo(1200, 1920); c.lineTo(bot, 1920); c.closePath(); c.clip(); c.drawImage(CD.pageCanvas(), 0, 0);
      let g = c.createLinearGradient(fx, 0, fx + 90, 0); g.addColorStop(0, 'rgba(70,55,30,0.28)'); g.addColorStop(1, 'rgba(70,55,30,0)'); c.fillStyle = g; c.fillRect(fx - 200, 0, 500, 1920); c.restore();
      // shadow the turning page casts on the old page
      c.save(); c.beginPath(); c.moveTo(top - wf, 0); c.lineTo(top, 0); c.lineTo(bot, 1920); c.lineTo(bot - wf, 1920); c.closePath();
      c.shadowColor = 'rgba(50,40,20,0.35)'; c.shadowBlur = 40; c.shadowOffsetX = -24;
      g = c.createLinearGradient(fx - wf, 0, fx, 0); g.addColorStop(0, '#f1ede2'); g.addColorStop(0.7, '#e4dece'); g.addColorStop(1, '#cfc7b4'); c.fillStyle = g; c.fill(); c.restore();
      // faint rules seen through the back of the page
      c.save(); c.beginPath(); c.moveTo(top - wf, 0); c.lineTo(top, 0); c.lineTo(bot, 1920); c.lineTo(bot - wf, 1920); c.closePath(); c.clip(); c.strokeStyle = 'rgba(169,198,234,0.35)'; c.lineWidth = 2; for (let y = CD.RULE0; y < 1920; y += CD.RULE) { c.beginPath(); c.moveTo(-400, y); c.lineTo(1400, y); c.stroke(); } c.restore();
      c.strokeStyle = 'rgba(120,100,70,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(top - wf, 0); c.lineTo(bot - wf, 1920); c.stroke();
      c.restore();
    }
  };

  // ═════════════ captions ═════════════
  CD.capEm = CD.capEm || {}; CD.capNoEm = CD.capNoEm || {}; CD.capBreak = CD.capBreak || {};
  const CAPC = CD.capStyle = { size: 108, x: 196, rows: [1, 3], row1: 2, maxW: 800, lead: 0.16, col: pal.blue, hls: [pal.hlY, pal.hlP, pal.hlG, pal.hlO], maxWords: 5 };
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  const CONN = new Set(['and', 'but', 'so', 'that', 'which', 'in', 'at', 'with', 'when', 'if', 'because', 'for', 'to', 'e', 'mas', 'que', 'quando', 'se', 'porque', 'com', 'pra', 'para', 'por', 'y', 'pero', 'cuando', 'con', 'o', 'ou']);
  const WEAKEND = new Set(['the', 'a', 'an', 'of', 'to', 'and', 'o', 'os', 'as', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'em', 'el', 'la', 'los', 'las', 'un', 'una', 'del', 'en', 'y', 'e', 'seu', 'sua', 'su', 'mais', 'muito']);
  function cutsList() { try { if (typeof SCENES !== 'undefined' && SCENES.length) return SCENES.map(s => s.start).filter(v => v > 0).sort((a, b) => a - b); } catch (e) {} return []; }
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [], cuts = cutsList();
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) { if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || CD.capBreak[i]) { clauses.push(cur); cur = []; } } cur.push(i); }
    if (cur.length) clauses.push(cur);
    const lw_ = i => cleanW(ws[i].w).toLowerCase(), MX = CAPC.maxWords, chunks = [];
    for (const cl of clauses) {
      const n = cl.length; if (n <= MX) { chunks.push(cl); continue; }
      const best = new Array(n + 1).fill(1e9), from = new Array(n + 1).fill(0); best[0] = 0;
      for (let e = 1; e <= n; e++) for (let sz = 2; sz <= MX; sz++) { const b = e - sz; if (b < 0 || best[b] >= 1e9) continue; let cst = (sz - 4) * (sz - 4) * 0.6; if (b > 0 && CONN.has(lw_(cl[b]))) cst -= 2; if (e < n && WEAKEND.has(lw_(cl[e - 1]))) cst += 2.5; if (best[b] + cst < best[e]) { best[e] = best[b] + cst; from[e] = b; } }
      if (best[n] >= 1e9) { for (let st = 0; st < n; st += MX) chunks.push(cl.slice(st, st + MX)); continue; }
      const cs = []; for (let e = n; e > 0; e = from[e]) cs.unshift([from[e], e]); for (const [b, e] of cs) chunks.push(cl.slice(b, e));
    }
    const out = [];
    chunks.forEach((ix, n) => { const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0; const show = Math.max(segStart, ws[i0].s - CAPC.lead);
      let em = ix.filter(i => CD.capEm[i]); if (!em.length && !CD.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show, em, seg: sg }); });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.35)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1], last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.4) p.end = last + 1.4; });
    out.forEach(p => {
      let fs = CAPC.size; const sp = fs * 0.3, wd = p.ix.map(i => CD.measure(cleanCap(ws[i].w), fs, { seed: i }));
      const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1); let lines;
      if (tot <= CAPC.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b) + (a > b ? 0 : 6); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + wd[p.ix.indexOf(i)], 0) + sp * (L.length - 1)); const mx = Math.max(...lw); if (mx > CAPC.maxW) fs = Math.floor(fs * CAPC.maxW / mx);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  CD.phrases = () => (PH || (PH = buildPhrases()));
  CD.capHide = window.CD_NOCAP ? (() => true) : CD.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.45; });
  CD.captions = (c, t, o = {}) => {
    if (o.overlay !== false) CD.overlay(c, t);
    if (CD.capHide(t) || typeof WORDS === 'undefined' || !WORDS.length) return;
    const ph = CD.phrases(), ws = WORDS, p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const ex = cl01((t - (p.end - 0.12)) / 0.12); c.globalAlpha *= 1 - ex;
    const fs = p.fs, sp = fs * 0.3, rows = p.lines.length === 1 ? [CAPC.row1] : CAPC.rows, hc = CAPC.hls[p.n % CAPC.hls.length];
    p.lines.forEach((L, li) => {
      let xx = CAPC.x + (li === 1 ? 24 : 0); const y = CD.ruleY(rows[li]) - 6;
      L.forEach(i => {
        const word = cleanCap(ws[i].w), w = CD.measure(word, fs, { seed: i });
        const ta = Math.max(p.show, ws[i].s - CAPC.lead), dur = Math.min(0.42, Math.max(0.16, word.length * 0.04 + 0.08)), pr = ta <= 0.001 && p.show <= 0.001 ? 1 : cl01((t - ta) / dur);
        if (pr > 0) {
          const em = p.em.includes(i);
          if (em) CD.hl(c, xx - 12, y - fs * 0.6, w + 26, fs * 0.72, { p: cl01((t - ta) / 0.3), col: hc, seed: i, rot: -1.2 });
          CD.write(c, word, xx, y, fs, { p: pr, col: CAPC.col, lw: fs * 0.072, seed: i, tip: false });
        }
        xx += w + sp;
      });
    });
    c.restore();
  };

  function shadeHex(h, a) { if (!h || h[0] !== '#') return h; const n = parseInt(h.slice(1), 16); const rgb = [n >> 16 & 255, n >> 8 & 255, n & 255]; const tt = a > 0 ? 255 : 0, k = Math.abs(a); return '#' + rgb.map(v => Math.round(v + (tt - v) * k).toString(16).padStart(2, '0')).join(''); }
  CD.shade = shadeHex;
  CD.HAND = HAND;
})();
