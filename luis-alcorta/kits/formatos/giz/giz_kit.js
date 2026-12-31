/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ chalk_kit.js · format "giz" · CHALKBOARD kit (window.GZ) ═══════════════════════════
// A dark school chalkboard where everything is drawn in chalk and draws itself on: lines, diagrams, stick figures, doodles and
// the captions, written word by word in the kit's own single-stroke handwriting. Pure functions of t; draw on K.
// Every function draws in the ctx's CURRENT coordinates (place with K.save/translate/scale, or X([K], x, y, s, rot, fn)).
//
// ── COMMON OPTIONS (o) for anything drawn in chalk ──
//    p 0..1 draw-on progress (strokes appear in order, like a hand drawing them; default 1) · col chalk colour (default white) ·
//    lw line width (in the current units) · a alpha · seed (keep constant for a shape that animates) · wob hand wobble (px) ·
//    tip true/false: the chalk stick drawing at the pen point while 0 < p < 1 (default true) · t (absolute time: dust from the tip).
//    Draw-on returns the tip point [x, y] (or null) so you can attach something to the moving chalk.
//    GZ.draw(t, t0, dur) → eased 0..1 progress for p (0 before t0).
//
// ── COLOURS ── GZ.pal: white '#f2efe4', yellow, pink, blue, green, orange, red (chalk colours) + board/frame tones.
//    One accent colour per beat: white for everything, ONE coloured chalk for the focus.
//
// ── BACKGROUND (screen space, call in back(T, K, t)) ──
//    GZ.bg.board(K, t, o)   slate board with smudges, eraser arcs, faint ghosts of old lessons, chalk dust, floating motes,
//                           wooden frame and a chalk tray. o: { variant: 'green'|'black'|'slate', frame: true, tray: true,
//                           motes: true, ghosts: true }
//
// ── CHALK PRIMITIVES (any ctx coords) ──
//    GZ.stroke(K, pts, o)            freehand chalk line along points [[x,y],...] (o.close closes it).
//    GZ.line(K, x0, y0, x1, y1, o) · GZ.rect(K, x, y, w, h, o) · GZ.circle(K, cx, cy, rx, ry, o) (overshooting hand loop) ·
//    GZ.poly(K, pts, o) · GZ.arrow(K, x0, y0, x1, y1, o: {bend, head: 34, both, dash}) · GZ.underline(K, x, y, w, o: {wave}) ·
//    GZ.loop(K, cx, cy, rx, ry, o) scribbled double circle around something · GZ.cross(K, x, y, s, o) · GZ.check(K, x, y, s, o) ·
//    GZ.hatch(K, pts, o: {gap: 16, ang: -35}) hatching inside a polygon · GZ.rub(K, pts, o) soft rubbed-chalk fill (colour dust) ·
//    GZ.wave(K, x0, y, x1, amp, wl, o: {phase}) sine wave · GZ.rays(K, cx, cy, r0, r1, n, o: {rot}) · GZ.spiral(K, cx, cy, r, turns, o)
//    GZ.axes(K, x, y, w, h, o) chart axes with arrows and ticks (x, y = origin) · GZ.plot(K, x, y, w, h, f(u) → 0..1, o) curve ·
//    GZ.bars(K, x, y, w, h, [v...], o: {max, hot, gap}) hand-drawn bars with hatching (o.p grows them) ·
//    GZ.dashed(K, pts, o) dashed chalk line. GZ.smudge(K, x, y, w, h, a) eraser smear.
//
// ── HANDWRITING ── (the kit's own stroke font: Latin letters with pt/es accents, digits, punctuation, + - = × % $ ° …)
//    GZ.write(K, str, x, y, size, o)  chalk text written on (x, y = baseline; o.align 'left'|'center'|'right', o.p, o.col, o.lw,
//                                     o.slant deg, o.jitter 0..1). Returns { w, tip }. GZ.measure(str, size) → width.
//    GZ.title(K, str, x, y, size, o)  written heading + underline drawn after it (o.ul colour).
//    GZ.tag(K, str, x, y, size, o)    word inside a hand-drawn box (o.shape 'box'|'circle'|'cloud').
//    GZ.say(K, str, x, y, o)          speech balloon with a tail toward o.to [x, y] (o.size, o.w).
//    GZ.think(K, x, y, s, o)          thought cloud with bubbles (o.to tail target); draw an icon inside it yourself.
//
// ── CHARACTERS AND DOODLES ──
//    GZ.stick(K, x, y, s, st)  chalk stick figure, feet at (x, y), ~440 px tall at s = 1. st: t, p (draw-on), col, armL/armR (deg from
//                              hanging, + = outward/up), elbowL/elbowR, legL/legR (deg), walk (phase rad), jump 0..1, lean (deg),
//                              look [-1..1, -1..1], mouth 'smile'|'grin'|'o'|'flat'|'frown'|'wow', brow -1..1, hair 'spiky'|'curly'|
//                              'bun'|'long'|'cap'|'none', glasses, sweat, mark '!'|'?', point 'L'|'R' (index pointing), flip.
//                              Returns anchors { head, handL, handR, top } in caller coords.
//    GZ.icon(K, name, x, y, s, o)  ~200 px doodles at s = 1, centred: bulb (o.on 0..1 glow rays) · gear (o.rot) · atom (o.t orbits) ·
//                              flask (o.t bubbles) · globe · clock (o.h hours, o.t sweeps) · heart · star · cloud · sun (o.t) ·
//                              magnifier · book · drop · leaf · battery (o.v level) · eye · coin · house · rocket (o.t flame) ·
//                              brain · qmark · bang · arrowloop · moon · bolt. GZ.ICONS lists them.
//
// ── FX AND TRANSITIONS ──
//    GZ.dust(K, x, y, dt, o)   chalk-dust puff (o: n, r, col, dur) · GZ.tapDust(K, x, y, dt) a small one for a tap or a hit.
//    GZ.eraseAt(tCut, o)       at load time: an eraser wipes the board below the captions (o.top screen y 470, o.passes 3) in the
//                              last o.dur s (0.55) before the cut, then leaves. The caption line stays readable on top.
//                              Drawn by GZ.captions/GZ.overlay. Cues its own sound.
//    GZ.pop(t, t0, f, z) spring 0 → 1 · GZ.wob(t, seed, amp) idle wobble (deg) · GZ.bob(t, seed, amp) · GZ.shake(t, t0, amp).
//
// ── CAPTIONS ── GZ.captions(K, t) in every scene's top(): the spoken line is written in chalk at the top of the board, word by
//    word as it is said (screen y ≈ 190-420), white chalk, the key word in coloured chalk with an underline that draws itself. When the
//    next phrase starts the old one is smeared away like a quick wipe. Overrides: GZ.capEm = {wordIdx: true}, GZ.capNoEm =
//    {phraseFirstWordIdx: true}, GZ.capBreak = {wordIdx: true}, GZ.capCol = {wordIdx: colour} (a colour word in its own colour:
//    'azul' in GZ.pal.blue, 'vermelho' in GZ.pal.red), GZ.capHide(t), GZ.capStyle {size, y1, y2, maxW, lead, cols}.
//    GZ.keyWord(i0, i1) → key word index of a range that skips weak words (por, que, de, the, of, el, la…), -1 if none.
//    GZ.phrases() → [{i0, i1, show, end, em, lines}]. reel.json "captions": false (the kit draws its own).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const GZ = window.GZ = {};
  const D = Math.PI / 180, TWO = Math.PI * 2;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.36) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const rng0 = (dt, f = 3.5, k = 7) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TWO * f * dt);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  const pal = GZ.pal = {
    white: '#f2efe4', yellow: '#ffe27a', pink: '#ff9ec2', blue: '#8fd3ff', green: '#a9ef9c', orange: '#ffb26a', red: '#ff7f73',
    board: '#2b4638', boardDk: '#1a2c23', frame: '#8a5d38', frameDk: '#5b3a21', frameLt: '#a97a4e', felt: '#55565e', wood: '#9a6a3e',
  };
  GZ.COLS = [pal.yellow, pal.pink, pal.blue, pal.green, pal.orange];

  // fonts used for fallback glyphs
  try { if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__gzfonts')) { const _li = window.loadImg; if (typeof _li === 'function' && !_li.__gz) { const w = function (k, src) { if (k === '__gzfonts') return Promise.all(['800 100px Nunito', '700 100px Nunito'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; w.__gz = true; window.loadImg = w; } ASSETS.push(['__gzfonts', '']); } } catch (e) { console.warn('chalk_kit fonts: ' + e.message); }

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


  // ═════════════ chalk texture ═════════════
  const PATS = {};
  function grainCanvas(col, dens = 1) {
    const S = 200, cv = mk(S, S), x = cv.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, S, S);
    const id = x.getImageData(0, 0, S, S), d = id.data, r = prng(913 + Math.round(dens * 10));
    let prev = 1;
    for (let i = 0; i < S * S; i++) {
      let a = Math.pow(r(), 0.45); if (r() < 0.17 * dens) a = r() * 0.25;      // holes where the chalk skipped the board's grain
      a = a * 0.65 + prev * 0.35; prev = a;                                   // slight horizontal drag
      d[i * 4 + 3] = Math.round(255 * Math.min(1, a));
    }
    x.putImageData(id, 0, 0); return cv;
  }
  function chalkPat(c, col) {
    let p = PATS[col]; if (!p) p = PATS[col] = c.createPattern(grainCanvas(col), 'repeat');
    try { p.setTransform(c.getTransform().inverse()); } catch (e) {}
    return p;
  }
  const tScale = c => { const m = c.getTransform(); return Math.max(0.05, Math.hypot(m.a, m.b)); };

  // ═════════════ geometry ═════════════
  function dens(p, step = 5) { const out = []; const n = p.length; if (n < 2) return p.slice(); for (let i = 0; i < n - 1; i++) { const a = p[i], b = p[i + 1]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.max(1, Math.ceil(d / step)); for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } out.push(p[n - 1]); return out; }
  function wobble(p, amp, seed) {   // hand wobble along the normal, keyed to arc length (stable while a shape moves)
    if (!amp) return p; const q = dens(p, 6), n = q.length, out = []; let s = 0; const ph = [hs(seed) * 6.28, hs(seed + 1) * 6.28];
    for (let i = 0; i < n; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      if (i) s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      const off = amp * (0.7 * Math.sin(s * 0.013 + ph[0]) + 0.3 * Math.sin(s * 0.041 + ph[1]));
      out.push([q[i][0] - dy / d * off, q[i][1] + dx / d * off]);
    }
    return out;
  }
  const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
  function cut(p, L) { const out = [p[0]]; let acc = 0; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + d >= L) { const u = (L - acc) / (d || 1); out.push([lp(p[i - 1][0], p[i][0], u), lp(p[i - 1][1], p[i][1], u)]); return out; } acc += d; out.push(p[i]); } return out; }
  function ellPts(cx, cy, rx, ry, a0 = 0, a1 = 360, step = 6) { const n = Math.max(10, Math.ceil(Math.abs(a1 - a0) * D * Math.max(rx, ry) / step)); const p = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
  function qPts(x0, y0, cx, cy, x1, y1, n = 24) { const p = []; for (let i = 0; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * x0 + 2 * u * s * cx + s * s * x1, u * u * y0 + 2 * u * s * cy + s * s * y1]); } return p; }
  GZ.geo = { dens, wobble, plen, cut, ell: ellPts, quad: qPts };

  // ═════════════ chalk rendering ═════════════
  // a "set" = [{pts, len}] drawn in order; p reveals by total length
  const mkSet = strokes => strokes.filter(s => s && s.length > 1).map(pts => ({ pts, len: Math.max(0.5, plen(pts)) }));
  function chalkPaths(c, paths, col, lw, a) {
    if (!paths.length) return;
    const P = new Path2D(); for (const p of paths) { P.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) P.lineTo(p[i][0], p[i][1]); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const pat = chalkPat(c, col), base = c.globalAlpha * (a ?? 1);
    c.strokeStyle = pat; c.globalAlpha = base * 0.16; c.lineWidth = lw * 2.1; c.stroke(P);   // dust halo
    c.globalAlpha = base * 0.95; c.lineWidth = lw; c.stroke(P);                              // body
    c.strokeStyle = col; c.globalAlpha = base * 0.42; c.lineWidth = lw * 0.42; c.stroke(P);  // packed core
    c.restore();
  }
  GZ.chalkPaths = chalkPaths;
  function drawSet(c, set, o = {}) {
    let p = o.p ?? 1; if (p <= 0) return null; if (p > 0.9995) p = 1;
    const total = set.reduce((a, s) => a + s.len, 0), lim = p * total; let acc = 0, tip = null, tipDir = 0; const paths = [];
    for (const s of set) {
      if (acc >= lim - 1e-6) break;
      if (lim - acc >= s.len) { paths.push(s.pts); acc += s.len; if (p < 1) { const q = s.pts; tip = q[q.length - 1]; } }
      else { const part = cut(s.pts, lim - acc); paths.push(part); tip = part[part.length - 1]; const q = part[Math.max(0, part.length - 3)]; tipDir = Math.atan2(tip[1] - q[1], tip[0] - q[0]); acc = lim; }
    }
    chalkPaths(c, paths, o.col || pal.white, o.lw ?? 9, o.a);
    if (tip && p < 1 && o.tip !== false) chalkStick(c, tip[0], tip[1], o.lw ?? 9, o.col || pal.white, o.t, tipDir);
    return p < 1 ? tip : null;
  }
  GZ.drawSet = drawSet;
  function chalkStick(c, x, y, lw, col, t, dir = 0) {
    const s = Math.max(0.7, lw / 9) * 1.15;
    c.save(); c.translate(x, y); c.rotate(-0.62 + Math.sin((t || 0) * 9) * 0.04);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(6 * s, -38 * s, 9 * s, 40 * s, 0.1, 0, TWO); c.fill();
    const g = c.createLinearGradient(-8 * s, 0, 8 * s, 0); g.addColorStop(0, shadeHex(col, -0.25)); g.addColorStop(0.45, col); g.addColorStop(1, shadeHex(col, -0.12));
    c.fillStyle = g; c.beginPath(); c.moveTo(-6 * s, -3 * s); c.lineTo(6 * s, -3 * s); c.lineTo(8 * s, -78 * s); c.lineTo(-8 * s, -78 * s); c.closePath(); c.fill();
    c.fillStyle = shadeHex(col, 0.3); c.beginPath(); c.ellipse(0, -78 * s, 8 * s, 3 * s, 0, 0, TWO); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(0, -2 * s, 6 * s, 3 * s, 0, 0, TWO); c.fill();
    c.restore();
    if (t != null) {   // dust falling from the tip
      c.save(); c.fillStyle = col;
      for (let i = 0; i < 6; i++) { const ph = (t * 1.7 + hs(i * 3.3)) % 1, dx = (hs(i * 7.1) - 0.5) * 22 * s, dy = ph * 70 * s; c.globalAlpha = 0.5 * (1 - ph); c.beginPath(); c.arc(x + dx, y + dy + 4, (1 + hs(i) * 1.8) * s, 0, TWO); c.fill(); }
      c.restore();
    }
  }
  GZ.chalkStick = chalkStick;
  const LRU = new Map();
  function cached(key, build) { let v = LRU.get(key); if (v) return v; v = build(); if (LRU.size > 600) LRU.delete(LRU.keys().next().value); LRU.set(key, v); return v; }
  GZ.draw = (t, t0, dur = 0.5) => { const u = cl01((t - t0) / dur); return u >= 1 ? 1 : u * u * (3 - 2 * u) * 0.35 + u * 0.65; };
  GZ.pop = (t, t0, f = 2.6, z = 0.42) => t < t0 ? 0 : spr(t - t0, f, z);
  GZ.wob = (t, seed = 0, amp = 2) => amp * (0.62 * Math.sin(t * 1.9 + seed * 1.7) + 0.38 * nz(t * 1.2 + seed * 7.1));
  GZ.bob = (t, seed = 0, amp = 5) => amp * Math.sin(t * 2.4 + seed * 2.3);
  GZ.shake = (t, t0, amp = 10) => rng0(t - t0, 5, 8) * amp;
  const W8 = (o, d) => o.wob ?? d;

  GZ.stroke = (c, pts, o = {}) => { const q = o.close ? pts.concat([pts[0]]) : pts; return drawSet(c, mkSet([wobble(q, W8(o, 1.6), o.seed ?? 3)]), o); };
  GZ.line = (c, x0, y0, x1, y1, o = {}) => drawSet(c, mkSet([wobble([[x0, y0], [x1, y1]], W8(o, 1.4), o.seed ?? 5)]), o);
  GZ.rect = (c, x, y, w, h, o = {}) => {
    const sd = o.seed ?? 7, ov = Math.min(18, w * 0.05), r = k => (hs(sd + k) - 0.5) * 6;
    const set = mkSet([
      wobble([[x - ov, y + r(1)], [x + w + ov * 0.6, y + r(2)]], W8(o, 1.4), sd), wobble([[x + w + r(3), y - ov * 0.5], [x + w + r(4), y + h + ov * 0.6]], W8(o, 1.4), sd + 1),
      wobble([[x + w + ov * 0.4, y + h + r(5)], [x - ov * 0.7, y + h + r(6)]], W8(o, 1.4), sd + 2), wobble([[x + r(7), y + h + ov * 0.3], [x + r(8), y - ov]], W8(o, 1.4), sd + 3)]);
    return drawSet(c, set, o);
  };
  GZ.circle = (c, cx, cy, rx, ry = rx, o = {}) => { const sd = o.seed ?? 9, a0 = -100 + hs(sd) * 40; const pts = ellPts(cx, cy, rx, ry, a0, a0 + 372).map(([x, y], i, A) => { const u = i / (A.length - 1); return [x + (x - cx) * u * 0.05, y + (y - cy) * u * 0.05]; }); return drawSet(c, mkSet([wobble(pts, W8(o, 1.8), sd)]), o); };
  GZ.poly = (c, pts, o = {}) => drawSet(c, mkSet([wobble(pts.concat(o.open ? [] : [pts[0]]), W8(o, 1.4), o.seed ?? 11)]), o);
  GZ.loop = (c, cx, cy, rx, ry = rx * 0.6, o = {}) => { const sd = o.seed ?? 13; const p = []; for (let i = 0; i <= 120; i++) { const u = i / 120, a = (-150 + u * 700) * D, k = 1 + 0.08 * Math.sin(u * 9 + sd) - u * 0.06; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return drawSet(c, mkSet([wobble(p, W8(o, 1.4), sd)]), o); };
  GZ.arrow = (c, x0, y0, x1, y1, o = {}) => {
    const bend = o.bend ?? 0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / d * bend, cy = my + dx / d * bend; const body = qPts(x0, y0, cx, cy, x1, y1, Math.max(8, Math.round(d / 14)));
    const ang = Math.atan2(y1 - cy, x1 - cx), hl = o.head ?? Math.min(38, d * 0.3);
    const head = a => [[x1 + Math.cos(ang + Math.PI - a) * hl, y1 + Math.sin(ang + Math.PI - a) * hl], [x1, y1], [x1 + Math.cos(ang + Math.PI + a) * hl, y1 + Math.sin(ang + Math.PI + a) * hl]];
    const strokes = [];
    if (o.dash) { const q = dens(body, 4); let acc = 0, on = true, cur = [q[0]]; for (let i = 1; i < q.length; i++) { acc += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); cur.push(q[i]); if (acc > (on ? 26 : 16)) { if (on) strokes.push(cur); cur = [q[i]]; acc = 0; on = !on; } } if (on && cur.length > 1) strokes.push(cur); }
    else strokes.push(wobble(body, W8(o, 1.4), o.seed ?? 17));
    strokes.push(head(0.5));
    if (o.both) { const a2 = Math.atan2(y0 - cy, x0 - cx); strokes.unshift([[x0 + Math.cos(a2 + Math.PI - 0.5) * hl, y0 + Math.sin(a2 + Math.PI - 0.5) * hl], [x0, y0], [x0 + Math.cos(a2 + Math.PI + 0.5) * hl, y0 + Math.sin(a2 + Math.PI + 0.5) * hl]]); }
    return drawSet(c, mkSet(strokes), o);
  };
  GZ.underline = (c, x, y, w, o = {}) => { const p = []; const n = Math.max(8, Math.round(w / 12)); for (let i = 0; i <= n; i++) { const u = i / n; p.push([x + u * w, y + (o.wave ? Math.sin(u * Math.PI * 2 * (w / 140)) * o.wave : (u - 0.5) * 6 + Math.sin(u * 5) * 2)]); } return drawSet(c, mkSet([p]), o); };
  GZ.cross = (c, x, y, s = 60, o = {}) => drawSet(c, mkSet([wobble([[x - s, y - s], [x + s, y + s * 0.9]], 1.2, 1), wobble([[x + s, y - s * 0.9], [x - s * 0.9, y + s]], 1.2, 2)]), o);
  GZ.check = (c, x, y, s = 60, o = {}) => drawSet(c, mkSet([[[x - s, y - s * 0.05], [x - s * 0.62, y + s * 0.32], [x - s * 0.3, y + s * 0.7], [x + s * 0.2, y - s * 0.1], [x + s, y - s]]]), o);
  GZ.wave = (c, x0, y, x1, amp = 30, wl = 120, o = {}) => { const p = []; const n = Math.max(12, Math.round((x1 - x0) / 6)); for (let i = 0; i <= n; i++) { const x = lp(x0, x1, i / n); p.push([x, y + Math.sin((x - x0) / wl * TWO + (o.phase || 0)) * amp * (o.taper ? Math.sin(i / n * Math.PI) : 1)]); } return drawSet(c, mkSet([p]), o); };
  GZ.rays = (c, cx, cy, r0, r1, n = 8, o = {}) => { const s = []; for (let i = 0; i < n; i++) { const a = (i / n * 360 + (o.rot || 0)) * D; s.push([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]]); } return drawSet(c, mkSet(s), o); };
  GZ.spiral = (c, cx, cy, r, turns = 3, o = {}) => { const p = []; const n = Math.round(turns * 40); for (let i = 0; i <= n; i++) { const u = i / n, a = u * turns * TWO + (o.rot || 0) * D; p.push([cx + Math.cos(a) * r * u, cy + Math.sin(a) * r * u]); } return drawSet(c, mkSet([p]), o); };
  GZ.dashed = (c, pts, o = {}) => { const q = dens(pts, 4); const s = []; let acc = 0, on = true, cur = [q[0]]; for (let i = 1; i < q.length; i++) { acc += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); cur.push(q[i]); if (acc > (on ? (o.on || 24) : (o.off || 16))) { if (on) s.push(cur); cur = [q[i]]; acc = 0; on = !on; } } if (on && cur.length > 1) s.push(cur); return drawSet(c, mkSet(s), o); };
  GZ.hatch = (c, pts, o = {}) => {
    const gap = o.gap || 16, ang = (o.ang ?? -35) * D; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10, ca = Math.cos(ang), sa = Math.sin(ang); const lines = [];
    for (let k = -R, i = 0; k <= R; k += gap, i++) { const j = (hs(i + (o.seed || 0)) - 0.5) * gap * 0.4; lines.push([[cx - ca * R - sa * (k + j), cy - sa * R + ca * (k + j)], [cx + ca * R - sa * (k + j), cy + sa * R + ca * (k + j)]]); }
    c.save(); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) c.lineTo(q[0], q[1]); c.closePath(); c.clip();
    const r = drawSet(c, mkSet(lines), Object.assign({ lw: 5, a: 0.75, tip: false }, o)); c.restore(); return r;
  };
  GZ.rub = (c, pts, o = {}) => {
    c.save(); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) c.lineTo(q[0], q[1]); c.closePath();
    c.globalAlpha *= (o.a ?? 0.28) * (o.p ?? 1); c.fillStyle = chalkPat(c, o.col || pal.white); c.fill(); c.restore();
  };
  GZ.smudge = (c, x, y, w, h, a = 0.08, col = pal.white) => { c.save(); c.globalAlpha *= a; c.strokeStyle = chalkPat(c, col); c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.lineWidth = h * (0.5 - i * 0.08); c.beginPath(); c.moveTo(x, y + h / 2 + (i - 1.5) * h * 0.12); c.quadraticCurveTo(x + w / 2, y + h * (0.3 + i * 0.12), x + w, y + h / 2 + (i - 1.5) * h * 0.1); c.stroke(); } c.restore(); };
  GZ.axes = (c, x, y, w, h, o = {}) => { const p = o.p ?? 1, a = cl01(p * 2), b = cl01(p * 2 - 1); GZ.arrow(c, x, y, x, y - h, Object.assign({}, o, { p: a, head: 26, seed: 31 })); GZ.arrow(c, x, y, x + w, y, Object.assign({}, o, { p: b, head: 26, seed: 32 })); const n = o.ticks ?? 4; for (let i = 1; i <= n; i++) { const tx = x + w * i / (n + 1); if (b > i / (n + 1)) GZ.line(c, tx, y - 10, tx, y + 10, Object.assign({}, o, { lw: (o.lw ?? 9) * 0.6, tip: false })); } };
  GZ.plot = (c, x, y, w, h, f, o = {}) => { const p = []; const n = o.n || 60; for (let i = 0; i <= n; i++) { const u = i / n; p.push([x + u * w, y - f(u) * h]); } return drawSet(c, mkSet([wobble(p, W8(o, 1), o.seed || 41)]), o); };
  GZ.bars = (c, x, y, w, h, vals, o = {}) => {
    const n = vals.length, gap = o.gap ?? 0.32, bw = w / (n + (n + 1) * gap), mx = o.max || Math.max(...vals), p = o.p ?? 1;
    vals.forEach((v, i) => { const pi = cl01(p * n - i * 0.7), bh = h * v / mx * (pi < 1 ? 1 - Math.pow(1 - pi, 3) : 1); if (pi <= 0) return; const bx = x + gap * bw + i * bw * (1 + gap); const col = o.hot === i ? (o.hotCol || pal.yellow) : (o.col || pal.white);
      const q = [[bx, y], [bx, y - bh], [bx + bw, y - bh], [bx + bw, y]]; GZ.hatch(c, q, { col, gap: 15, lw: 5, seed: i + 3, a: 0.6 }); GZ.poly(c, q, { col, lw: o.lw ?? 8, open: true, seed: 50 + i, tip: false }); });
    GZ.line(c, x - 10, y, x + w + 10, y, Object.assign({}, o, { p: 1, tip: false, seed: 77 }));
  };

  // ═════════════ handwriting ═════════════
  GZ.measure = (str, size, o = {}) => HAND.layout(String(str), size, o).w;
  GZ.write = (c, str, x, y, size, o = {}) => {
    str = String(str); const L = HAND.layout(str, size, { seed: o.seed ?? str.length, slant: o.slant ?? 0, jitter: o.jitter ?? 1, track: o.track });
    const al = o.align || 'left', ox = al === 'center' ? -L.w / 2 : al === 'right' ? -L.w : 0;
    c.save(); c.translate(x + ox, y);
    const set = L.sets, tip = drawSet(c, set, Object.assign({ lw: o.lw ?? Math.max(3, size * 0.085) }, o));
    if (L.fall.length) { c.fillStyle = chalkPat(c, o.col || pal.white); c.font = `800 ${size * 0.86}px Nunito, Fallback`; c.textBaseline = 'alphabetic'; for (const f of L.fall) { const u = L.total > 0 ? 1 : 1; if ((o.p ?? 1) * u >= cl01(f.x / Math.max(1, L.w))) c.fillText(f.ch, f.x, 0); } }
    c.restore();
    return { w: L.w, tip: tip ? [tip[0] + x + ox, tip[1] + y] : null };
  };
  GZ.title = (c, str, x, y, size, o = {}) => { const p = o.p ?? 1, w = GZ.measure(str, size), al = o.align || 'left', ox = al === 'center' ? -w / 2 : al === 'right' ? -w : 0; GZ.write(c, str, x, y, size, Object.assign({}, o, { p: cl01(p / 0.8) })); if (p > 0.8) GZ.underline(c, x + ox - 8, y + size * 0.2, w + 16, Object.assign({}, o, { p: (p - 0.8) / 0.2, col: o.ul || o.col, lw: (o.lw ?? size * 0.085) * 0.9, seed: 3 })); return w; };
  GZ.tag = (c, str, x, y, size, o = {}) => { const p = o.p ?? 1, w = GZ.measure(str, size), pad = size * 0.38, h = size * 1.05; GZ.write(c, str, x, y + size * 0.28, size, Object.assign({}, o, { align: 'center', p: cl01(p / 0.65) })); const q = cl01((p - 0.55) / 0.45); const so = Object.assign({}, o, { p: q, lw: (o.lw ?? size * 0.085) * 0.9, col: o.box || o.col });
    if ((o.shape || 'box') === 'circle') GZ.circle(c, x, y, w / 2 + pad * 1.2, h * 0.78, so); else if (o.shape === 'cloud') cloudShape(c, x, y, w / 2 + pad * 1.6, h * 0.95, so); else GZ.rect(c, x - w / 2 - pad, y - h / 2, w + pad * 2, h, so); return { w: w + pad * 2, h }; };
  function cloudShape(c, cx, cy, rx, ry, o) { const p = []; const n = 9; for (let k = 0; k < n; k++) { const a0 = k / n * 360, a1 = (k + 1) / n * 360; for (let i = 0; i <= 10; i++) { const u = i / 10, a = lp(a0, a1, u) * D, bump = Math.sin(u * Math.PI) * 0.16; p.push([cx + Math.cos(a) * rx * (1 + bump), cy + Math.sin(a) * ry * (1 + bump)]); } } return drawSet(c, mkSet([wobble(p, 1, 21)]), o); }
  GZ.cloudShape = cloudShape;
  GZ.say = (c, str, x, y, o = {}) => {
    const size = o.size || 64, lines = String(str).split('\n'), w = Math.max(...lines.map(s => GZ.measure(s, size))), lh = size * 1.15, h = lines.length * lh + size * 0.6, p = o.p ?? 1;
    const bw = w + size * 1.1, x0 = x - bw / 2, y0 = y - h / 2, to = o.to || [x - bw * 0.3, y + h / 2 + 70];
    const q = cl01(p / 0.4), tx = Math.max(x0 + 40, Math.min(x0 + bw - 40, to[0])), sgn = to[0] < x ? 1 : -1;
    const pts = [[tx + 30 * sgn, y0 + h], [x0 + bw - 20, y0 + h], [x0 + bw, y0 + h - 20], [x0 + bw, y0 + 20], [x0 + bw - 20, y0], [x0 + 20, y0], [x0, y0 + 20], [x0, y0 + h - 20], [x0 + 20, y0 + h], [tx - 10 * sgn, y0 + h], to, [tx + 30 * sgn, y0 + h]];
    drawSet(c, mkSet([wobble(pts, 1.2, o.seed || 61)]), Object.assign({}, o, { p: q, lw: o.lw ?? 8 }));
    lines.forEach((s, i) => GZ.write(c, s, x, y0 + size * 0.3 + lh * (i + 0.78), size, Object.assign({}, o, { align: 'center', p: cl01((p - 0.35) / 0.65 * lines.length - i), col: o.txt || o.col })));
  };
  GZ.think = (c, x, y, s = 1, o = {}) => { const p = o.p ?? 1; cloudShape(c, x, y, 170 * s, 115 * s, Object.assign({ lw: 8 }, o, { p: cl01(p / 0.7) })); const to = o.to || [x - 160 * s, y + 220 * s]; for (let i = 0; i < 3; i++) { const u = 0.35 + i * 0.25; if (p > 0.7 + i * 0.1) GZ.circle(c, lp(x, to[0], u), lp(y + 110 * s, to[1], u), (22 - i * 6) * s, (18 - i * 5) * s, Object.assign({ lw: 7 }, o, { p: 1, seed: 70 + i, tip: false })); } };

  // ═════════════ characters ═════════════
  const autoBlink = (t, seed = 0) => { if (t == null) return 0; let b = 0; for (let k = Math.floor(t / 3.1) - 1; k <= Math.floor(t / 3.1) + 1; k++) { const bt = k * 3.1 + hs(k + seed * 13) * 1.6, d = Math.abs(t - bt); if (d < 0.08) b = Math.max(b, 1 - d / 0.08); } return b; };
  GZ.stick = (c, x, y, s = 1, st = {}) => {
    const t = st.t ?? 0, col = st.col || pal.white, flip = st.flip || 1, lw = st.lw ?? 10, seed = st.seed ?? 1;
    const ph = st.walk, wl = ph != null ? Math.sin(ph) : 0, jump = st.jump || 0;
    const breathe = Math.sin(t * 2.6 + seed) * 3, by = -jump * 120 - (ph != null ? Math.abs(Math.cos(ph)) * 10 : 0);
    const hip = [0, -200 + by], neck = [Math.sin((st.lean || 0) * D) * 140, -340 + by + breathe * 0.4], head = [neck[0] * 1.08, neck[1] - 62];
    const leg = (side, ang, knee) => { const a = (ang) * D, l1 = 105, l2 = 100; const kx = hip[0] + Math.sin(a) * l1 + side * 8, ky = hip[1] + Math.cos(a) * l1; const a2 = a - (knee || 0) * D; return [[hip[0], hip[1]], [kx, ky], [kx + Math.sin(a2) * l2 + side * 6, Math.min(0 + by * (jump ? 1 : 0), ky + Math.cos(a2) * l2)]]; };
    const legL = leg(-1, (st.legL ?? -8) + wl * 30 - jump * 20, ph != null ? Math.max(0, -wl) * 40 : jump * 50);
    const legR = leg(1, (st.legR ?? 8) - wl * 30 + jump * 20, ph != null ? Math.max(0, wl) * 40 : jump * 50);
    const sh = [neck[0] * 0.92, neck[1] + 26];
    const arm = (side, ang, elb) => { const a = (ang) * D * side, l1 = 82, l2 = 78; const ex = sh[0] + Math.sin(a) * l1, ey = sh[1] + Math.cos(a) * l1; const a2 = a + (elb || 0) * D * side; return [[sh[0], sh[1]], [ex, ey], [ex + Math.sin(a2) * l2, ey + Math.cos(a2) * l2]]; };
    const swing = ph != null ? Math.sin(ph) * 28 : 0;
    const aL = arm(-1, (st.armL ?? 18) + swing + Math.sin(t * 1.7 + seed) * 3, st.elbowL ?? 12), aR = arm(1, (st.armR ?? 18) - swing + Math.sin(t * 1.9 + seed) * 3, st.elbowR ?? 12);
    const hr = 50, lk = st.look || [0, 0], bl = st.blink ?? autoBlink(t, seed);
    const strokes = [];
    strokes.push(wobble(ellPts(head[0], head[1], hr, hr * 1.04, -100, 268), 1.3, seed * 3 + 1));
    // hair
    const hx = head[0], hy = head[1];
    if (st.hair === 'spiky') for (let i = -2; i <= 2; i++) strokes.push([[hx + i * 16, hy - hr + 6], [hx + i * 22 + (i % 2 ? 4 : -4), hy - hr - 26 + Math.abs(i) * 6]]);
    else if (st.hair === 'curly') for (let i = -2; i <= 2; i++) strokes.push(ellPts(hx + i * 19, hy - hr + 2 + Math.abs(i) * 6, 12, 12, 200, 520, 4));
    else if (st.hair === 'bun') { strokes.push(ellPts(hx + 6, hy - hr - 18, 22, 18, 0, 360, 4)); strokes.push(qPts(hx - hr + 4, hy - 10, hx - 20, hy - hr - 18, hx + hr - 4, hy - 16, 14)); }
    else if (st.hair === 'long') { strokes.push(qPts(hx - hr + 8, hy - 22, hx - hr - 22, hy + 30, hx - hr + 4, hy + 70, 14)); strokes.push(qPts(hx + hr - 8, hy - 22, hx + hr + 22, hy + 30, hx + hr - 4, hy + 70, 14)); strokes.push(qPts(hx - hr + 6, hy - 24, hx, hy - hr - 30, hx + hr - 6, hy - 24, 16)); }
    else if (st.hair === 'cap') { strokes.push(qPts(hx - hr + 2, hy - 18, hx, hy - hr - 36, hx + hr - 2, hy - 18, 16)); strokes.push([[hx - hr + 2, hy - 18], [hx + hr * 1.7 * flip, hy - 20]]); }
    // face
    const ex = lk[0] * 6, ey = lk[1] * 5;
    const eyes = [];
    for (const sx of [-17, 17]) { if (bl > 0.6) eyes.push([[hx + sx - 8, hy - 6], [hx + sx + 8, hy - 6]]); else eyes.push([[hx + sx + ex, hy - 8 + ey], [hx + sx + ex + 0.7, hy - 7.5 + ey]]); }
    if (st.glasses) { strokes.push(ellPts(hx - 18, hy - 8, 15, 13, 0, 360, 4)); strokes.push(ellPts(hx + 18, hy - 8, 15, 13, 0, 360, 4)); strokes.push([[hx - 3, hy - 9], [hx + 3, hy - 9]]); }
    const brow = st.brow || 0; if (brow) for (const sx of [-17, 17]) strokes.push([[hx + sx - 10, hy - 26 - brow * 8 + (sx < 0 ? 1 : -1) * (st.angry ? -5 : 0)], [hx + sx + 10, hy - 26 - brow * 8 - (sx < 0 ? 1 : -1) * (st.angry ? -5 : 0)]]);
    const m = st.mouth || 'smile', my = hy + 20;
    if (m === 'smile') strokes.push(qPts(hx - 18, my - 2, hx, my + 16, hx + 18, my - 2, 10));
    else if (m === 'grin') { strokes.push(qPts(hx - 22, my - 4, hx, my + 22, hx + 22, my - 4, 12)); strokes.push([[hx - 22, my - 4], [hx + 22, my - 4]]); }
    else if (m === 'o' || m === 'wow') strokes.push(ellPts(hx, my + 4, m === 'wow' ? 13 : 8, m === 'wow' ? 16 : 10, 0, 360, 3));
    else if (m === 'flat') strokes.push([[hx - 14, my + 4], [hx + 14, my + 4]]);
    else if (m === 'frown') strokes.push(qPts(hx - 18, my + 10, hx, my - 6, hx + 18, my + 10, 10));
    // body + limbs
    const body = [[neck[0], head[1] + hr], [lp(neck[0], hip[0], 0.5) + Math.sin(t * 1.3) * 1.5, lp(neck[1], hip[1], 0.5)], hip];
    strokes.push(body); strokes.push(aL); strokes.push(aR); strokes.push(legL); strokes.push(legR);
    const fl = legL[2], fr = legR[2]; strokes.push([[fl[0], fl[1]], [fl[0] - 26, fl[1] + 2]]); strokes.push([[fr[0], fr[1]], [fr[0] + 26, fr[1] + 2]]);
    if (st.point) { const a = st.point === 'L' ? aL : aR, h = a[2], e = a[1], dx = h[0] - e[0], dy = h[1] - e[1], dd = Math.hypot(dx, dy) || 1; strokes.push([[h[0], h[1]], [h[0] + dx / dd * 26, h[1] + dy / dd * 26]]); }
    c.save(); c.translate(x, y); c.scale(s * flip, s); if (st.rot) c.rotate(st.rot * D);
    const p = st.p ?? 1;
    drawSet(c, mkSet(strokes.map((q, i) => i === 0 ? q : wobble(q, 1, seed + i))), { p, col, lw, t, tip: st.tip, a: st.alpha });
    if (p >= 0.999) {
      chalkPaths(c, eyes, col, lw * 1.25, st.alpha);
      if (st.blush) { c.save(); c.globalAlpha *= 0.35; c.fillStyle = chalkPat(c, pal.pink); c.beginPath(); c.ellipse(hx - 30, hy + 10, 12, 8, 0, 0, TWO); c.ellipse(hx + 30, hy + 10, 12, 8, 0, 0, TWO); c.fill(); c.restore(); }
      if (st.sweat) chalkPaths(c, [[[hx + hr + 4, hy - 34], [hx + hr + 14, hy - 14], [hx + hr + 4, hy - 6], [hx + hr - 2, hy - 16], [hx + hr + 4, hy - 34]]], pal.blue, lw * 0.7, cl01(st.sweat));
      if (st.mark) { c.save(); c.translate(hx + 8, hy - hr - 52 + Math.sin(t * 6) * 4); c.scale(flip, 1); GZ.write(c, st.mark, 0, 0, 92, { col: st.markCol || pal.yellow, align: 'center', seed: 5, lw: 9 }); c.restore(); }
    }
    c.restore();
    const W2 = (q) => [x + q[0] * s * flip, y + q[1] * s];
    return { head: W2(head), top: W2([head[0], head[1] - hr]), handL: W2(aL[2]), handR: W2(aR[2]), hip: W2(hip), footL: W2(fl), footR: W2(fr) };
  };

  // ═════════════ doodles (≈ 200 px at s = 1, centred) ═════════════
  const IC = {
    bulb: o => { const s = [ellPts(0, -28, 52, 54, 128, 412), [[-24, 16], [-22, 44]], [[24, 16], [22, 44]], [[-24, 46], [24, 46]], [[-20, 60], [20, 60]], [[-12, 74], [12, 74]], [[-12, -20], [-4, 8], [0, -24], [4, 8], [12, -20]]];
      if (o.on) for (let i = 0; i < 7; i++) { const a = (-180 + i * 30) * D, r0 = 72, r1 = 72 + 28 * o.on + Math.sin((o.t || 0) * 8 + i) * 4; s.push([[Math.cos(a) * r0, -28 + Math.sin(a) * r0], [Math.cos(a) * r1, -28 + Math.sin(a) * r1]]); } return s; },
    gear: o => { const n = 9, p = []; const r = o.rot || 0; for (let i = 0; i <= n * 4; i++) { const k = i % 4, a = ((i / 4 + (k === 1 || k === 2 ? 0.04 : 0) - (k === 0 ? 0.08 : 0)) / n * 360 + r) * D, R = k === 1 || k === 2 ? 84 : 64; p.push([Math.cos(a) * R, Math.sin(a) * R]); } return [p, ellPts(0, 0, 24, 24)]; },
    atom: o => { const t = o.t || 0, s = [ellPts(0, 0, 12, 12, 0, 360, 3)]; for (let k = 0; k < 3; k++) { const rot = (k * 60 + 15) * D, e = ellPts(0, 0, 92, 34).map(([x, y]) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]); s.push(e); const a = t * (2.2 + k * 0.4) + k * 2; const ex = Math.cos(a) * 92, ey = Math.sin(a) * 34; const px = ex * Math.cos(rot) - ey * Math.sin(rot), py = ex * Math.sin(rot) + ey * Math.cos(rot); s.push(ellPts(px, py, 6, 6, 0, 360, 2)); } return s; },
    flask: o => { const t = o.t || 0, s = [[[-22, -86], [-22, -30], [-70, 66], [-62, 80], [62, 80], [70, 66], [22, -30], [22, -86]], [[-32, -86], [32, -86]], [[-50, 26], [-20, 20], [10, 30], [50, 24]]]; for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i * 0.27) % 1; s.push(ellPts(-30 + i * 20 + Math.sin(u * 9 + i) * 6, 60 - u * 120, 6 + i % 2 * 3, 6 + i % 2 * 3, 0, 360, 2)); } return s; },
    globe: () => [ellPts(0, 0, 86, 86), ellPts(0, 0, 36, 86, -90, 270), [[-86, 0], [86, 0]], qPts(-76, -40, 0, -56, 76, -40, 16), qPts(-76, 40, 0, 56, 76, 40, 16)],
    clock: o => { const h = o.h ?? 3, m = o.t != null ? o.t * 360 / 2 : 0; const s = [ellPts(0, 0, 86, 86)]; for (let i = 0; i < 12; i++) { const a = i * 30 * D; s.push([[Math.cos(a) * 72, Math.sin(a) * 72], [Math.cos(a) * 80, Math.sin(a) * 80]]); } const ha = (h * 30 - 90) * D + m * D / 12, ma = (m - 90) * D; s.push([[0, 0], [Math.cos(ha) * 42, Math.sin(ha) * 42]]); s.push([[0, 0], [Math.cos(ma) * 64, Math.sin(ma) * 64]]); return s; },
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
  };
  GZ.ICONS = Object.keys(IC);
  GZ.icon = (c, name, x, y, s = 1, o = {}) => {
    const f = IC[name]; if (!f) return null;
    c.save(); c.translate(x, y); c.scale(s, s); if (o.rot && name !== 'gear') c.rotate(o.rot * D);
    const strokes = f(o).map((q, i) => wobble(q, o.wob ?? 1.2, (o.seed || 0) + i * 3 + 1));
    const tip = drawSet(c, mkSet(strokes), Object.assign({ lw: 9 / Math.max(0.5, s) * Math.min(1.4, Math.max(0.8, s)) }, o));
    if (o.fill) GZ.rub(c, strokes[0], { col: o.fill, a: o.fillA ?? 0.3, p: cl01(((o.p ?? 1) - 0.8) / 0.2) });
    c.restore(); return tip ? [x + tip[0] * s, y + tip[1] * s] : null;
  };

  // ═════════════ fx ═════════════
  GZ.dust = (c, x, y, dt, o = {}) => {
    const dur = o.dur || 0.9; if (dt < 0 || dt > dur) return; const u = dt / dur, e = 1 - Math.pow(1 - u, 3), n = o.n || 14, R = o.r || 90, r = prng(o.seed || 7);
    c.save(); const pat = chalkPat(c, o.col || pal.white);
    for (let i = 0; i < n; i++) { const a = r() * TWO, d = R * (0.3 + r() * 0.9) * e, rr = (8 + r() * 18) * (1 + u * 1.6) * (R / 90); c.globalAlpha = (1 - u) * (0.18 + r() * 0.22); c.fillStyle = pat; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - u * 20 + u * u * 30, rr, 0, TWO); c.fill(); }
    c.fillStyle = o.col || pal.white; for (let i = 0; i < n; i++) { const a = r() * TWO, d = R * 1.3 * e * (0.5 + r()); c.globalAlpha = (1 - u) * 0.7; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 + u * u * 60, 1.5 + r() * 2, 0, TWO); c.fill(); }
    c.restore();
  };
  GZ.tapDust = (c, x, y, dt, o = {}) => GZ.dust(c, x, y, dt, Object.assign({ n: 8, r: 50, dur: 0.6 }, o));

  // ═════════════ board (screen space) ═════════════
  const VARS = { green: ['#304e3f', '#1c3027', '#e6efe6'], black: ['#2f3332', '#1a1c1c', '#eeeeea'], slate: ['#2f3b48', '#1b232c', '#e6ecf2'] };
  const BCACHE = {};
  const GHOSTS = ['2 + 2 = 4', 'x = 7', 'a + b', '100%', '45°', '3 × 4 = 12', 'y = 2x', '1, 2, 3', '?', 'ABC', 'π', '10 + 5'];
  function boardCanvas(v, frame, tray, ghosts) {
    const key = v + frame + tray + ghosts; if (BCACHE[key]) return BCACHE[key];
    const [c1, c0, chalk] = VARS[v] || VARS.green, cv = mk(1080, 1920), x = cv.getContext('2d'), r = prng(1234);
    let g = x.createRadialGradient(540, 860, 120, 540, 960, 1300); g.addColorStop(0, c1); g.addColorStop(1, c0); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    // cloudy unevenness
    for (let i = 0; i < 70; i++) { const px = r() * 1080, py = r() * 1920, rr = 80 + r() * 320, a = 0.02 + r() * 0.035; const gg = x.createRadialGradient(px, py, 0, px, py, rr); const lite = r() < 0.6; gg.addColorStop(0, lite ? `rgba(230,240,230,${a})` : `rgba(0,0,0,${a * 1.4})`); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    // eraser arcs (wide smeared bands with felt streaks)
    const pat = x.createPattern(grainCanvas(chalk, 1.4), 'repeat');
    for (let i = 0; i < 16; i++) {
      const y0 = -100 + r() * 2100, x0 = -150 + r() * 300, x1 = 900 + r() * 330, cy = y0 + (r() - 0.5) * 520, lw = 70 + r() * 110;
      x.save(); x.lineCap = 'round'; x.strokeStyle = pat; x.globalAlpha = 0.025 + r() * 0.035; x.lineWidth = lw; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(540, cy, x1, y0 + (r() - 0.5) * 300); x.stroke();
      x.globalAlpha = 0.03; x.lineWidth = 2; for (let k = 0; k < 7; k++) { const o2 = (k / 6 - 0.5) * lw * 0.85; x.beginPath(); x.moveTo(x0, y0 + o2); x.quadraticCurveTo(540, cy + o2, x1, y0 + o2 + (r() - 0.5) * 20); x.stroke(); }
      x.restore();
    }
    // ghosts of old lessons
    if (ghosts) {
      x.save(); x.filter = 'blur(2.4px)';
      for (let i = 0; i < 11; i++) { const s = GHOSTS[i % GHOSTS.length], px = 80 + r() * 800, py = 260 + r() * 1500, sz = 50 + r() * 70; x.save(); x.translate(px, py); x.rotate((r() - 0.5) * 0.25); const L = HAND.layout(s, sz, { seed: i }); chalkPaths(x, L.sets.map(q => q.pts), chalk, sz * 0.08, 0.04 + r() * 0.025); x.restore(); }
      for (let i = 0; i < 6; i++) { const px = 100 + r() * 880, py = 300 + r() * 1400, rr = 40 + r() * 90; chalkPaths(x, [ellPts(px, py, rr, rr * (0.6 + r() * 0.5), 0, 300 + r() * 60)], chalk, 7, 0.04); }
      x.restore();
    }
    // fine dust
    x.fillStyle = chalk; for (let i = 0; i < 5000; i++) { x.globalAlpha = 0.02 + r() * 0.09; const s = 0.6 + r() * 1.6; x.fillRect(r() * 1080, r() * 1920, s, s); } x.globalAlpha = 1;
    // vignette
    g = x.createRadialGradient(540, 960, 600, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.38)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    if (frame) {
      const F = 30, wood = (x0, y0, w, h, vert) => { const wg = vert ? x.createLinearGradient(x0, 0, x0 + w, 0) : x.createLinearGradient(0, y0, 0, y0 + h); wg.addColorStop(0, pal.frameLt); wg.addColorStop(0.5, pal.frame); wg.addColorStop(1, pal.frameDk); x.fillStyle = wg; x.fillRect(x0, y0, w, h); x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.strokeStyle = 'rgba(60,35,15,0.35)'; x.lineWidth = 1.4; for (let k = 0; k < 7; k++) { x.beginPath(); if (vert) { const xx = x0 + 3 + k * (w - 6) / 6; x.moveTo(xx, y0); for (let yy = y0; yy <= y0 + h; yy += 40) x.lineTo(xx + Math.sin(yy * 0.013 + k) * 2.2, yy); } else { const yy = y0 + 3 + k * (h - 6) / 6; x.moveTo(x0, yy); for (let xx = x0; xx <= x0 + w; xx += 40) x.lineTo(xx, yy + Math.sin(xx * 0.013 + k) * 2.2); } x.stroke(); } x.restore(); };
      wood(0, 0, F, 1920, true); wood(1080 - F, 0, F, 1920, true); wood(0, 0, 1080, F, false); wood(0, 1920 - F, 1080, F, false);
      x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 6; x.strokeRect(F + 3, F + 3, 1080 - 2 * F - 6, 1920 - 2 * F - 6);
      x.strokeStyle = 'rgba(255,230,190,0.25)'; x.lineWidth = 2; x.strokeRect(1, 1, 1078, 1918);
    }
    if (tray) {
      const ty = 1836; const tg = x.createLinearGradient(0, ty, 0, 1920); tg.addColorStop(0, pal.frameLt); tg.addColorStop(0.25, pal.wood); tg.addColorStop(1, pal.frameDk);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, ty - 14, 1080, 16); x.fillStyle = tg; x.fillRect(0, ty, 1080, 84);
      x.fillStyle = 'rgba(255,240,210,0.22)'; x.fillRect(0, ty, 1080, 4);
      const stick = (sx, w, col, rot) => { x.save(); x.translate(sx, ty + 22); x.rotate(rot); const sg = x.createLinearGradient(0, -9, 0, 9); sg.addColorStop(0, shadeHex(col, 0.15)); sg.addColorStop(1, shadeHex(col, -0.25)); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(-w / 2 + 3, -6, w, 18); x.fillStyle = sg; x.beginPath(); x.roundRect(-w / 2, -9, w, 18, 8); x.fill(); x.restore(); };
      stick(180, 110, '#f2efe4', 0.04); stick(300, 78, pal.yellow, -0.05); stick(372, 54, pal.pink, 0.08); stick(860, 92, '#f2efe4', -0.03);
      x.save(); x.translate(640, ty + 20); x.rotate(-0.03); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(-118, -18, 240, 46); x.fillStyle = '#7a4e2c'; x.beginPath(); x.roundRect(-120, -26, 240, 30, 6); x.fill(); x.fillStyle = pal.felt; x.fillRect(-120, 2, 240, 18); x.fillStyle = 'rgba(240,240,230,0.25)'; x.fillRect(-120, 14, 240, 6); x.restore();
      for (let i = 0; i < 260; i++) { x.globalAlpha = 0.25 * r(); x.fillStyle = chalk; x.fillRect(r() * 1080, ty + 4 + r() * 16, 1.5, 1.5); } x.globalAlpha = 1;
    }
    return BCACHE[key] = cv;
  }
  GZ.boardCanvas = (o = {}) => boardCanvas(o.variant || GZ.variant || 'green', o.frame !== false, o.tray !== false, o.ghosts !== false);
  GZ.bg = {};
  GZ.bg.board = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(GZ.boardCanvas(o), 0, 0);
    if (o.motes !== false) { c.fillStyle = (VARS[o.variant || GZ.variant || 'green'] || VARS.green)[2]; for (let i = 0; i < 18; i++) { const sp = 18 + hs(i) * 30, px = (hs(i * 2.7) * 1080 + Math.sin(t * 0.4 + i) * 40), py = ((hs(i * 5.3) * 2100 + t * sp) % 2100) - 90; c.globalAlpha = 0.12 + 0.12 * Math.sin(t * 1.3 + i * 2); c.beginPath(); c.arc(px, py, 1.4 + hs(i * 9) * 2.2, 0, TWO); c.fill(); } }
    c.restore();
  };
  GZ.variant = 'green';

  // ═════════════ erase transition ═════════════
  const ERASES = [];
  GZ.eraseAt = (tc, o = {}) => { const dur = o.dur || 0.55; ERASES.push({ tc, dur, passes: o.passes || 3, top: o.top ?? 470 }); try { cue(tc - dur + 0.02, 'whoosh', -6); cue(tc - dur * 0.45, 'swoosh', -10); } catch (e) {} };
  function eraser(c, x, y, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.roundRect(-128, -52, 270, 118, 14); c.fill();
    const g = c.createLinearGradient(0, -60, 0, 10); g.addColorStop(0, '#b07c4c'); g.addColorStop(1, '#7c4f2b'); c.fillStyle = g; c.beginPath(); c.roundRect(-135, -62, 270, 74, 12); c.fill();
    c.strokeStyle = 'rgba(60,30,10,0.4)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-120, -50 + i * 15); c.bezierCurveTo(-40, -46 + i * 15, 40, -54 + i * 15, 120, -50 + i * 15); c.stroke(); }
    c.fillStyle = '#5d5e66'; c.beginPath(); c.roundRect(-135, 8, 270, 44, 6); c.fill();
    c.fillStyle = 'rgba(240,240,230,0.35)'; c.fillRect(-135, 38, 270, 14);
    c.restore();
  }
  GZ.overlay = (c, t) => {
    for (const e of ERASES) {
      const t0 = e.tc - e.dur; if (t < t0 || t > e.tc + 0.25) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const Y0 = e.top, bh = (1920 - Y0) / e.passes, u = cl01((t - t0) / e.dur) * e.passes, k = Math.min(e.passes - 1, Math.floor(u)), f = u - k;
      if (t < e.tc) {
        c.save(); c.beginPath();
        for (let j = 0; j < k; j++) c.rect(0, Y0 + j * bh - 20, 1080, bh + 40);
        const dirR = k % 2 === 0, ex = dirR ? lp(-120, 1200, f) : lp(1200, -120, f);
        if (dirR) c.rect(0, Y0 + k * bh - 20, ex, bh + 40); else c.rect(ex, Y0 + k * bh - 20, 1080 - ex, bh + 40);
        c.clip(); c.drawImage(GZ.boardCanvas(), 0, 0);
        for (let j = 0; j <= k; j++) GZ.smudge(c, -40, Y0 + j * bh + bh * 0.15, 1160, bh * 0.7, 0.05);
        c.restore();
        const ey = Y0 + k * bh + bh / 2 + Math.sin(f * Math.PI * 2) * 40;
        GZ.dust(c, ex + (dirR ? -120 : 120), ey + 40, (f * 0.6) % 0.6, { n: 10, r: 80, seed: k + 3, dur: 0.6 });
        eraser(c, ex, ey, (dirR ? 0.12 : -0.12) + Math.sin(f * 9) * 0.05);
      } else {
        const v = (t - e.tc) / 0.25, ex = (e.passes % 2 ? lp(1080, 1500, v) : lp(0, -420, v)), ey = 1920 - bh / 2;
        eraser(c, ex, ey, 0.1);
      }
      c.restore();
    }
  };

  // ═════════════ captions ═════════════
  GZ.capEm = GZ.capEm || {}; GZ.capNoEm = GZ.capNoEm || {}; GZ.capBreak = GZ.capBreak || {}; GZ.capCol = GZ.capCol || {};
  // key word of a word range that skips weak words (the engine's keyWordIdx falls back to the first word when a range holds only
  // stop words, e.g. "Por eso"). Looks up to o.ahead (5) words past i1 before giving up; returns -1 when there is none.
  const WEAK = new Set(['por', 'que', 'de', 'a', 'o', 'e', 'um', 'uma', 'os', 'as', 'do', 'da', 'no', 'na', 'em', 'pra', 'para', 'com', 'se', 'mas', 'isso', 'eso', 'esto', 'the', 'of', 'and', 'to', 'in', 'is', 'it', 'that', 'this', 'el', 'la', 'los', 'las', 'un', 'una', 'y', 'en', 'del', 'con', 'es', 'lo', 'su', 'seu', 'sua', 'muito', 'mais', 'very', 'so']);
  GZ.weak = w => { const c = cleanWord0(w).toLowerCase(); return c.length < 3 || WEAK.has(c) || isStop(c); };
  GZ.keyWord = (i0, i1, o = {}) => { const ws = (typeof WORDS !== 'undefined' && WORDS) || []; const end = Math.min(ws.length - 1, i1 + (o.ahead ?? 5)); let best = -1, bs = -1; for (let i = Math.max(0, i0); i <= end; i++) { if (i > i1 && best >= 0) break; const w = cleanWord0(ws[i].w); if (GZ.weak(w)) continue; const sc = /\d/.test(w) ? 100 : w.length + (i - i0) * 0.5; if (sc > bs) { bs = sc; best = i; } } return best; };
  const CAPC = GZ.capStyle = { size: 114, maxW: 900, y1: 300, y2: [240, 392], lead: 0.16, col: pal.white, cols: [pal.yellow, pal.pink, pal.blue, pal.green], lw: 9.5, maxWords: 5 };
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  function cleanWord0(w) { return String(w).replace(/[^\p{L}\p{N}%$-]/gu, ''); }
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  const CONN = new Set(['and', 'but', 'so', 'that', 'which', 'in', 'at', 'with', 'when', 'if', 'because', 'for', 'to', 'e', 'mas', 'que', 'quando', 'se', 'porque', 'com', 'pra', 'para', 'por', 'y', 'pero', 'cuando', 'con', 'o', 'ou']);
  const WEAKEND = new Set(['the', 'a', 'an', 'of', 'to', 'and', 'o', 'os', 'as', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'em', 'el', 'la', 'los', 'las', 'un', 'una', 'del', 'en', 'y', 'e', 'seu', 'sua', 'su', 'mais', 'muito']);
  function cutsList() { try { if (typeof SCENES !== 'undefined' && SCENES.length) return SCENES.map(s => s.start).filter(v => v > 0).sort((a, b) => a - b); } catch (e) {} return []; }
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [], cuts = cutsList();
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) { if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || GZ.capBreak[i]) { clauses.push(cur); cur = []; } } cur.push(i); }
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
      let em = ix.filter(i => GZ.capEm[i]); if (!em.length && !GZ.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : GZ.weak(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show, em, seg: sg }); });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.35)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1], last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.4) p.end = last + 1.4; if (nx && nx.seg !== p.seg) p.end = Math.min(p.end, cuts[nx.seg - 1] ?? p.end); });
    out.forEach(p => {
      let fs = CAPC.size; const sp = fs * 0.34, wd = p.ix.map(i => GZ.measure(cleanCap(ws[i].w), fs, { seed: i }));
      const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1); let lines;
      if (tot <= CAPC.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b) + (a > b ? 0 : 6); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + wd[p.ix.indexOf(i)], 0) + sp * (L.length - 1)); const mx = Math.max(...lw); if (mx > CAPC.maxW) fs = Math.floor(fs * CAPC.maxW / mx);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  GZ.phrases = () => (PH || (PH = buildPhrases()));
  GZ.capHide = window.GZ_NOCAP ? (() => true) : GZ.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.45; });
  function drawPhrase(c, p, t, alpha, smear) {
    const ws = WORDS, fs = p.fs, sp = fs * 0.34, ys = p.lines.length === 1 ? [CAPC.y1] : CAPC.y2, hc = CAPC.cols[p.n % CAPC.cols.length];
    p.lines.forEach((L, li) => {
      const wd = L.map(i => GZ.measure(cleanCap(ws[i].w), fs, { seed: i })), tw = wd.reduce((a, b) => a + b, 0) + sp * (L.length - 1);
      let xx = 540 - tw / 2; const y = ys[li] + Math.sin(p.n * 1.7 + li) * 4;
      L.forEach((i, k) => {
        const ta = Math.max(p.show, ws[i].s - CAPC.lead), dur = Math.min(0.42, Math.max(0.16, cleanCap(ws[i].w).length * 0.04 + 0.08)), pr = ta <= 0.001 && p.show <= 0.001 ? 1 : cl01((t - ta) / dur);
        if (pr > 0) {
          const em = p.em.includes(i), col = em ? (GZ.capCol[i] || hc) : CAPC.col;
          c.save(); c.globalAlpha *= alpha; c.translate(smear * (k + 1) * 6, 0);
          GZ.write(c, cleanCap(ws[i].w), xx, y, fs, { p: pr, col, lw: CAPC.lw * fs / CAPC.size * (em ? 1.12 : 1), seed: i, tip: false });
          if (em && pr >= 1) { const up = cl01((t - ta - dur) / 0.22); if (up > 0) GZ.underline(c, xx - 6, y + fs * 0.2, wd[k] + 12, { p: up, col, lw: CAPC.lw * 0.9, seed: i + 5, tip: false, wave: 4 }); }
          c.restore();
        }
        xx += wd[k] + sp;
      });
    });
  }
  GZ.captions = (c, t, o = {}) => {
    if (o.overlay !== false) GZ.overlay(c, t);       // the eraser passes under the caption: the line being said stays readable
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!GZ.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length) {
      const ph = GZ.phrases();
      for (const p of ph) {
        if (t >= p.show && t < p.end) { const ex = cl01((t - (p.end - 0.14)) / 0.14); drawPhrase(c, p, t, 1 - ex * 0.8, ex); }
        else if (t >= p.end && t < p.end + 0.5) { const u = (t - p.end) / 0.5, ys = p.lines.length === 1 ? [CAPC.y1] : CAPC.y2; for (const y of ys) GZ.smudge(c, 120, y - p.fs * 0.75, 840, p.fs, 0.05 * (1 - u)); }
      }
    }
    c.restore();
  };

  function shadeHex(h, a) { if (!h || h[0] !== '#') return h; const n = parseInt(h.slice(1), 16); const rgb = [n >> 16 & 255, n >> 8 & 255, n & 255]; const tt = a > 0 ? 255 : 0, k = Math.abs(a); return '#' + rgb.map(v => Math.round(v + (tt - v) * k).toString(16).padStart(2, '0')).join(''); }
  GZ.shade = shadeHex;
  GZ.HAND = HAND;
})();
