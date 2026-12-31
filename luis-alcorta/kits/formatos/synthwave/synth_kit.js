/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ synth_kit.js · format "synthwave" · 80s NEON HORIZON kit (window.SY) ═══════════════════════════
// A neon grid racing to the horizon under a striped retro sun, wireframe mountains, palm silhouettes, chrome lettering, glowing
// wireframe objects and a sports car seen from behind. Everything is a pure function of t. Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => SY.stage(K, t, { sky: 'dusk' }, (c, t) => { ...draw on c... }) };
//    SY.stage paints sky, stars, sun, mountains and the moving grid, runs your fn on the scene layer c (camera applied), adds bloom
//    from every glowing primitive, the captions, scanlines and vignette. reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { sky: 'dusk'|'night'|'magenta'|'teal', horizon: 1180 (screen y), speed: 1 (grid lines per second), grid: '#ff2fd0',
//               grid2: '#2cf6ff' (horizon line), sun: true, sunR: 300, sunX: 540, sunY (default: rests on the horizon),
//               mountains: true, palms: true | 'left' | 'right', stars: 1, cam: {x, y, z, r} (z 1 = identity, r radians),
//               warp: SY.warp(t, cuts) (grid speed-burst transition), bloom: 1, scan: 0.08, captions: true, seed }
//
// ── GLOWING PRIMITIVES (draw on c, in the current transform; they feed the bloom by themselves) ──
//    SY.neon(c, pts, col, o)        glowing line along [[x,y],...]. o: { w: 6, on: 0..1, reveal: 0..1, closed, core: true }
//    SY.line / SY.circle(c, x, y, r, col, o) / SY.frame(c, x, y, w, h, r, col, o) (centred) / SY.arrow(c, x0, y0, x1, y1, col, o)
//    SY.icon(c, name, x, y, s, col, o)  neon line icon ~200 px at s = 1. o: { on, col2, reveal, t (animated), w }
//         names: SY.icons (heart star bolt dollar coin diamond crown trophy fire rocket phone laptop chip bulb eye lock chat music
//         coffee clock globe chart check cross question house cloud moon sun brain water bed zzz timer). Add: SY.ICON.x = t => [[pts, 0]]
//    SY.text(c, str, x, y, size, col, o)  neon lettering. o: { font: 'block' (Barlow Condensed italic) | 'script' (Instrument Serif
//                                   italic) | 'round' (Nunito) | 'anton', align, on, ls (letter spacing), chars (typewriter count) } → width
//    SY.chrome(c, str, x, y, size, o)  80s chrome lettering with extrusion, outline, a moving shine and a star glint.
//                                   o: { style: 'chrome'|'gold'|'sunset'|'ice', font: 'anton'|'block', skew: -0.18, depth: size*0.09,
//                                        shine: 0..1 (band position; null = none), glint: true, halo: '#ff2fa0', align, pop: 0..1 } → width
//    SY.glint(c, x, y, r, a)        four-point star sparkle · SY.glow(c, x, y, r, col, a) soft light blob
//    SY.wire(c, shape, x, y, size, o)  rotating glowing wireframe solid. shape: cube pyramid octa gem sphere torus prism ring grid.
//                                   o: { rx, ry, rz (radians), col, col2 (back edges), w: 4, on, reveal: 0..1 (edges draw in) }
//    SY.panel(c, x, y, w, h, o)     dark glass panel with a neon border and corner brackets (centred). o: { col, label, open: 0..1, on }
//    SY.bars(c, x, y, w, h, vals, p, o)  neon bar chart rising (x, y = bottom-left). o: { labels, cols, max, fmt, size }
//    SY.ring(c, x, y, r, p, col, o) progress ring · SY.laser(c, y, p, col) a horizontal laser line sweeping open
//
// ── SOLID PROPS (silhouettes and objects; no bloom unless they have neon parts) ──
//    SY.car(c, x, y, s, t, o)       a generic wedge sports car seen from behind, wheels on y. o: { body: '#16082c', light: '#ff2a55',
//                                   glow: '#2cf6ff' (underglow), bounce: 1, brake: 0..1 }  ~560 px wide at s = 1
//    SY.palm(c, x, y, s, t, o)      palm tree silhouette, foot at x, y, ~700 px tall at s = 1. o: { lean deg, rim: '#hex', flip }
//    SY.cassette(c, x, y, s, t, o)  a generic tape cassette with spinning reels. o: { label, col }
//    SY.screen(c, x, y, w, h, t, o, fn)  a CRT monitor; fn(c, w, h) draws inside its glass (clipped, scanlined)
//
// ── TIME ── SY.flick(t, t0, seed) neon power-on 0 → 1 · SY.pop(t, t0) spring · SY.prog(t, t0, dur) · SY.count(t, t0, dur, a, b)
//    SY.fmt(1250) '1.250' (pt/es) · SY.slide(t, a, b) camera x for push cuts · SY.warp(t, cuts) → { k, ph } pass as stage o.warp
//    SY.type(str, t, t0, cps) typewriter substring.
//
// ── CAPTIONS ── automatic (stage o.captions !== false): word by word, white italic block lettering with a pink glow that slides in as
//    spoken; one key word per phrase in chrome. Screen y 230-400. Phrases never cross a scene cut. Overrides: SY.capEm = { wordIdx: true },
//    SY.capNoEm = { phraseFirstWordIdx: true }, SY.capBreak = { wordIdx: true }, SY.capHide = t => bool, SY.capStyle = { size, y1, y2,
//    col, glow, emStyle, maxW }. SY.phrases() → [{i0, i1, show, end, em, lines}] · SY.capBottom(t) → screen y under the captions.
//
// ── PALETTE ── SY.C = { pink, magenta, cyan, purple, orange, yellow, blue, white, deep }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const X = window.SY = {};
  // ═════════════ shared helpers (pure functions; X is this kit's namespace) ═════════════
  const SCW = 1080, SCH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.36) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex2 = h => { let s = h.slice(1); if (s.length === 3) s = s.split('').map(c => c + c).join(''); const n = parseInt(s, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixHex = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], cl01(k))).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  const oc = u => 1 - Math.pow(1 - cl01(u), 3), ioc = u => { u = cl01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const ob = u => { u = cl01(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  X.mix = mixHex; X.rgba = rgba; X.hash = hs; X.noise = nz; X.rng = prng; X.ease = { oc, ioc, ob };
  X.pop = (t, t0, f = 2.6, z = 0.42) => t < t0 ? 0 : spr(t - t0, f, z);
  X.prog = (t, t0, dur) => cl01((t - t0) / Math.max(1e-3, dur));
  X.count = (t, t0, dur, a, b) => lp(a, b, oc((t - t0) / Math.max(1e-3, dur)));
  X.fmt = (v, dec = 0, o = {}) => { const s = Math.abs(v).toFixed(dec); let [i, d] = s.split('.'); const en = (o.lang || X.lang) === 'en'; i = i.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.'); return (v < 0 ? '-' : '') + i + (d ? (en ? '.' : ',') + d : ''); };
  X.slide = (t, a, b, o = {}) => { const d = o.d ?? 1100, ia = o.inDur ?? 0.3, oa = o.outDur ?? 0.22, dir = o.dir ?? 1; let x = 0; if (a > 0.01 && t < a + ia) { const u = cl01((t - a) / ia); x += dir * d * Math.pow(1 - u, 3); } if (b != null && t > b - oa) { const u = cl01((t - (b - oa)) / oa); x -= dir * d * u * u * u; } return x; };
  try { X.lang = (typeof REEL !== 'undefined' && REEL && REEL.language) || 'pt'; } catch (e) { X.lang = 'pt'; }

  // ═════════════ geometry ═════════════
  function ell(cx, cy, rx, ry, n = 72, a0 = 0, a1 = TWO) { const p = []; const full = Math.abs(a1 - a0) >= TWO - 1e-6; const m = full ? n : n + 1; for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } p.closed = full; return p; }
  function arc(cx, cy, r, a0, a1, n) { return ell(cx, cy, r, r, n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * r / 8)), a0 * DEG, a1 * DEG); }
  function rrect(x, y, w, h, r, n = 8) { r = Math.max(0.5, Math.min(r, w / 2, h / 2)); const p = []; const cs = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]; for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * DEG; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } p.closed = true; return p; }
  function path(cmds, closed = false) {
    const p = []; let cx = 0, cy = 0; const step = 5;
    for (const c of cmds) {
      const k = c[0];
      if (k === 'M') { cx = c[1]; cy = c[2]; p.push([cx, cy]); }
      else if (k === 'L') { p.push([c[1], c[2]]); cx = c[1]; cy = c[2]; }
      else if (k === 'Q') { const [, x1, y1, x, y] = c; const d = Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x - x1, y - y1); const n = Math.max(3, Math.ceil(d / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * cx + 2 * u * s * x1 + s * s * x, u * u * cy + 2 * u * s * y1 + s * s * y]); } cx = x; cy = y; }
      else if (k === 'C') { const [, x1, y1, x2, y2, x, y] = c; const d = Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2); const n = Math.max(3, Math.ceil(d / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * u * cx + 3 * u * u * s * x1 + 3 * u * s * s * x2 + s * s * s * x, u * u * u * cy + 3 * u * u * s * y1 + 3 * u * s * s * y2 + s * s * s * y]); } cx = x; cy = y; }
    }
    p.closed = closed; return p;
  }
  const poly = (pts, closed) => { const p = pts.map(q => [q[0], q[1]]); p.closed = !!closed; return p; };
  function plen(p) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (p.closed && p.length > 1) s += Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]); return s; }
  function trace(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); if (p.closed) c.closePath(); }
  function pointAt(p, u) { const tot = plen(p); let want = tot * cl01(u), acc = 0; const n = p.closed ? p.length : p.length - 1; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % p.length]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + d >= want) { const k = d ? (want - acc) / d : 0; return [lp(a[0], b[0], k), lp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; } acc += d; } const q = p[p.length - 1]; return [q[0], q[1], 0]; }
  X.geo = { ell, arc, rrect, path, poly, plen, pointAt, trace };

  // ═════════════ line icons (200 × 200 box centred on 0,0; [pts, colourIndex]) ═════════════
  const ICON = X.ICON = {};
  const I = (p, c = 0) => [p, c];
  ICON.heart = () => [I(path([['M', 0, 70], ['C', -40, 40, -95, 5, -88, -35], ['C', -82, -75, -25, -82, 0, -38], ['C', 25, -82, 82, -75, 88, -35], ['C', 95, 5, 40, 40, 0, 70]], true))];
  ICON.star = () => { const p = []; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * DEG, r = i % 2 ? 40 : 92; p.push([Math.cos(a) * r, Math.sin(a) * r + 6]); } return [I(poly(p, true))]; };
  ICON.bolt = () => [I(poly([[14, -92], [-48, 8], [-6, 8], [-20, 92], [48, -14], [6, -14], [24, -92]], true))];
  ICON.dollar = () => [I(path([['M', 52, -46], ['C', 40, -72, -50, -76, -50, -32], ['C', -50, 8, 52, -6, 52, 34], ['C', 52, 80, -42, 76, -56, 46]])), I(poly([[0, -92], [0, 92]]), 1)];
  ICON.coin = () => [I(ell(0, 0, 86, 86)), I(ell(0, 0, 64, 64), 1), I(path([['M', 22, -26], ['C', 14, -42, -30, -42, -30, -18], ['C', -30, 4, 28, -4, 28, 18], ['C', 28, 44, -24, 42, -32, 24]])), I(poly([[0, -48], [0, 48]]))];
  ICON.diamond = () => [I(poly([[-80, -30], [-46, -70], [46, -70], [80, -30], [0, 76]], true)), I(poly([[-80, -30], [80, -30]]), 1), I(poly([[-26, -70], [0, -30], [26, -70]]), 1), I(poly([[0, -30], [0, 76]]), 1)];
  ICON.crown = () => [I(poly([[-84, 50], [-90, -48], [-42, 0], [0, -70], [42, 0], [90, -48], [84, 50]], true)), I(poly([[-84, 74], [84, 74]]), 1)];
  ICON.trophy = () => [I(path([['M', -54, -78], ['L', 54, -78], ['L', 50, -10], ['Q', 40, 34, 0, 36], ['Q', -40, 34, -50, -10], ['L', -54, -78]], true)), I(path([['M', -54, -62], ['Q', -96, -60, -86, -24], ['Q', -78, 0, -48, 0]]), 1), I(path([['M', 54, -62], ['Q', 96, -60, 86, -24], ['Q', 78, 0, 48, 0]]), 1), I(poly([[0, 36], [0, 62]])), I(poly([[-44, 84], [44, 84], [36, 62], [-36, 62]], true))];
  ICON.fire = t => { const f = Math.sin((t || 0) * 9) * 6, g = Math.sin((t || 0) * 7 + 1) * 5; return [I(path([['M', 0, 88], ['C', -64, 88, -80, 30, -56, -10], ['C', -46, 18, -30, 24, -26, 14], ['C', -36, -30, -10, -70, 6 + f, -94], ['C', 4, -54, 38, -46, 52, -18], ['C', 76, 30, 60, 88, 0, 88]], true)), I(path([['M', 0, 86], ['C', -30, 86, -36, 50, -18, 30], ['C', -10, 44, 0, 44, 4, 30 + g], ['C', 14, 44, 32, 56, 22, 74], ['C', 16, 84, 8, 86, 0, 86]], true), 1)]; };
  ICON.rocket = t => { const fl = 18 + Math.abs(Math.sin((t || 0) * 14)) * 22; return [I(path([['M', 0, -96], ['C', 40, -66, 44, -10, 30, 40], ['L', -30, 40], ['C', -44, -10, -40, -66, 0, -96]], true)), I(ell(0, -26, 16, 16), 1), I(poly([[-30, 10], [-62, 52], [-28, 40]])), I(poly([[30, 10], [62, 52], [28, 40]])), I(poly([[-16, 48], [0, 48 + fl], [16, 48]]), 1)]; };
  ICON.phone = () => [I(rrect(-50, -92, 100, 184, 20)), I(poly([[-16, -76], [16, -76]]), 1), I(ell(0, 72, 7, 7), 1)];
  ICON.laptop = () => [I(rrect(-74, -70, 148, 100, 10)), I(poly([[-100, 46], [100, 46], [86, 66], [-86, 66]], true), 1)];
  ICON.chip = () => { const out = [I(rrect(-56, -56, 112, 112, 12)), I(rrect(-26, -26, 52, 52, 6), 1)]; for (let i = -1; i <= 1; i++) { const k = i * 30; out.push(I(poly([[k, -56], [k, -84]])), I(poly([[k, 56], [k, 84]])), I(poly([[-56, k], [-84, k]])), I(poly([[56, k], [84, k]]))); } return out; };
  ICON.bulb = () => [I(path([['M', -26, 40], ['C', -26, 10, -64, -6, -64, -42], ['C', -64, -80, -32, -96, 0, -96], ['C', 32, -96, 64, -80, 64, -42], ['C', 64, -6, 26, 10, 26, 40]])), I(poly([[-26, 40], [26, 40]]), 1), I(poly([[-22, 60], [22, 60]]), 1), I(poly([[-14, 80], [14, 80]]), 1), I(path([['M', -14, 20], ['L', -14, -20], ['Q', -14, -34, 0, -34], ['Q', 14, -34, 14, -20], ['L', 14, 20]]), 1)];
  ICON.eye = t => { const bl = (t != null && (t % 3.1) > 2.95) ? 0.15 : 1; return [I(path([['M', -96, 0], ['Q', 0, -76 * bl, 96, 0], ['Q', 0, 76 * bl, -96, 0]], true)), I(ell(0, 0, 30 * bl + 4, 30 * bl + 4), 1)]; };
  ICON.lock = () => [I(rrect(-64, -14, 128, 104, 14)), I(path([['M', -40, -14], ['L', -40, -46], ['C', -40, -100, 40, -100, 40, -46], ['L', 40, -14]]), 1), I(poly([[0, 22], [0, 56]]))];
  ICON.chat = () => [I(path([['M', -70, -70], ['L', 70, -70], ['Q', 92, -70, 92, -48], ['L', 92, 12], ['Q', 92, 34, 70, 34], ['L', -10, 34], ['L', -50, 76], ['L', -44, 34], ['L', -70, 34], ['Q', -92, 34, -92, 12], ['L', -92, -48], ['Q', -92, -70, -70, -70]], true)), I(ell(-40, -18, 6, 6), 1), I(ell(0, -18, 6, 6), 1), I(ell(40, -18, 6, 6), 1)];
  ICON.music = () => [I(poly([[-30, 56], [-30, -78], [62, -96], [62, 36]])), I(poly([[-30, -46], [62, -64]]), 1), I(ell(-52, 58, 24, 18)), I(ell(40, 38, 24, 18))];
  ICON.coffee = t => { const s = Math.sin((t || 0) * 4) * 8; return [I(path([['M', -70, -26], ['L', 50, -26], ['L', 42, 54], ['Q', 40, 76, 18, 76], ['L', -42, 76], ['Q', -64, 76, -66, 54], ['L', -70, -26]], true)), I(path([['M', 48, -6], ['Q', 90, -8, 84, 22], ['Q', 78, 46, 44, 40]]), 1), I(path([['M', -34, -46], ['Q', -44 + s, -66, -30, -82], ['Q', -18, -98, -26 - s, -112]]), 1), I(path([['M', 8, -46], ['Q', -2 - s, -66, 12, -82], ['Q', 24, -98, 16 + s, -112]]), 1)]; };
  ICON.clock = t => { const tt = t || 0; const a = tt * 2.2 - Math.PI / 2, b = tt * 0.25 - Math.PI / 2 + 1; return [I(ell(0, 0, 88, 88)), I(poly([[0, 0], [Math.cos(a) * 64, Math.sin(a) * 64]]), 1), I(poly([[0, 0], [Math.cos(b) * 42, Math.sin(b) * 42]]), 1)]; };
  ICON.globe = t => { const ph = (t || 0) * 0.9, out = [I(ell(0, 0, 88, 88))]; for (let k = 0; k < 3; k++) { const a = ph + k * Math.PI / 3; const rx = Math.abs(Math.cos(a)) * 88; if (rx > 4) out.push(I(ell(0, 0, rx, 88, 48), 1)); } out.push(I(poly([[-88, 0], [88, 0]]), 1)); return out; };
  ICON.chart = () => [I(poly([[-90, -86], [-90, 80], [92, 80]])), I(poly([[-66, 46], [-24, 4], [12, 26], [76, -54]]), 1), I(poly([[44, -56], [78, -58], [76, -24]]), 1)];
  ICON.check = () => [I(poly([[-74, 4], [-24, 54], [78, -58]]))];
  ICON.cross = () => [I(poly([[-66, -66], [66, 66]])), I(poly([[66, -66], [-66, 66]]))];
  ICON.question = () => [I(path([['M', -52, -44], ['C', -52, -96, 56, -100, 56, -40], ['C', 56, -4, 2, -2, 2, 34]])), I(ell(2, 76, 8, 8), 1)];
  ICON.house = () => [I(poly([[-92, -4], [0, -90], [92, -4]])), I(poly([[-66, -24], [-66, 84], [66, 84], [66, -24]])), I(poly([[-18, 84], [-18, 30], [18, 30], [18, 84]]), 1)];
  ICON.cloud = () => [I(path([['M', -60, 50], ['C', -100, 50, -100, -6, -62, -10], ['C', -60, -60, 10, -76, 30, -30], ['C', 70, -50, 100, -10, 84, 20], ['C', 104, 30, 94, 52, 70, 50], ['L', -60, 50]], true))];
  ICON.moon = () => [I(path([['M', 20, -88], ['C', -60, -80, -84, 30, -10, 76], ['C', 30, 98, 76, 70, 88, 30], ['C', 20, 60, -40, 0, 20, -88]], true)), I(ell(56, -50, 6, 6), 1)];
  ICON.sun = t => { const out = [I(ell(0, 0, 44, 44))], a0 = (t || 0) * 0.6; for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4; out.push(I(poly([[Math.cos(a) * 64, Math.sin(a) * 64], [Math.cos(a) * 92, Math.sin(a) * 92]]), 1)); } return out; };
  ICON.brain = () => [I(path([['M', 0, -78], ['C', -30, -96, -70, -80, -72, -48], ['C', -100, -40, -100, 0, -80, 12], ['C', -96, 40, -70, 76, -38, 70], ['C', -24, 92, 0, 86, 0, 70]])), I(path([['M', 0, -78], ['C', 30, -96, 70, -80, 72, -48], ['C', 100, -40, 100, 0, 80, 12], ['C', 96, 40, 70, 76, 38, 70], ['C', 24, 92, 0, 86, 0, 70]])), I(poly([[0, -78], [0, 70]]), 1), I(path([['M', -40, -40], ['Q', -20, -20, -44, 0], ['Q', -64, 20, -36, 36]]), 1), I(path([['M', 40, -40], ['Q', 20, -20, 44, 0], ['Q', 64, 20, 36, 36]]), 1)];
  ICON.water = t => { const s = Math.sin((t || 0) * 3) * 4; return [I(path([['M', 0, -92], ['C', 30, -46, 66, -10, 66, 26], ['C', 66, 64, 36, 88, 0, 88], ['C', -36, 88, -66, 64, -66, 26], ['C', -66, -10, -30, -46, 0, -92]], true)), I(path([['M', -34, 30 + s], ['Q', -32, 58, -6, 64]]), 1)]; };
  ICON.bed = () => [I(poly([[-96, -40], [-96, 70]])), I(poly([[96, 10], [96, 70]])), I(poly([[-96, 40], [96, 40]])), I(rrect(-84, -10, 60, 34, 12), 1), I(path([['M', -18, 26], ['L', -18, -4], ['Q', -18, -14, -6, -14], ['L', 84, -14], ['Q', 96, -14, 96, 0], ['L', 96, 26]]))];
  ICON.zzz = t => { const o = Math.sin((t || 0) * 2) * 6; return [I(poly([[-60, -10 + o], [-20, -10 + o], [-60, 30 + o], [-20, 30 + o]])), I(poly([[0, -50 - o], [30, -50 - o], [0, -20 - o], [30, -20 - o]]), 1), I(poly([[46, -86 + o], [66, -86 + o], [46, -66 + o], [66, -66 + o]]))]; };
  ICON.timer = t => { const a = (t || 0) * 3 - Math.PI / 2; return [I(ell(0, 12, 80, 80)), I(poly([[-18, -86], [18, -86]]), 1), I(poly([[0, -86], [0, -68]]), 1), I(poly([[0, 12], [Math.cos(a) * 56, 12 + Math.sin(a) * 56]]), 1)]; };
  X.icons = Object.keys(ICON);

  // ═════════════ fonts: wait for this kit's faces before the first frame ═════════════
  function preloadFonts(key, list) {
    try {
      const _li = window.loadImg;
      if (typeof _li === 'function') {
        const wrapped = function (k, src) { if (k === key) return Promise.all(list.map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); };
        window.loadImg = wrapped;
      }
      if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === key)) ASSETS.push([key, '']);
    } catch (e) { console.warn('kit fonts: ' + e.message); }
  }

  // ═════════════ caption phrases: clauses split on punctuation/pauses/cuts, ≤ 4 words, one key word each ═════════════
  X.capEm = X.capEm || {}; X.capNoEm = X.capNoEm || {}; X.capBreak = X.capBreak || {};
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases(maxWords, lead, layout) {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || X.capBreak[i]) { clauses.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) clauses.push(cur);
    const chunks = [];
    for (const c of clauses) { const n = c.length; if (n <= maxWords) { chunks.push(c); continue; } const k = Math.ceil(n / maxWords), sz = Math.ceil(n / k); for (let s = 0; s < n; s += sz) chunks.push(c.slice(s, s + sz)); }
    const out = [];
    chunks.forEach((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      const show = Math.max(segStart, ws[i0].s - lead);
      let em = ix.filter(i => X.capEm[i]);
      if (!em.length && !X.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show, em, seg: sg, words: ix.map(i => cleanCap(ws[i].w)) });
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.2) p.end = last + 1.2; });
    if (layout) out.forEach(layout);
    return out;
  }
  // split a phrase into ≤ 2 balanced lines given word widths (returns arrays of positions into p.ix)
  function balance(wd, sp, maxW) {
    const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
    if (tot <= maxW || wd.length < 2) return { lines: [wd.map((_, k) => k)], w: tot };
    let bk = 1, bw = 1e9;
    for (let k = 1; k < wd.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } }
    return { lines: [wd.slice(0, bk).map((_, k) => k), wd.slice(bk).map((_, k) => k + bk)], w: bw };
  }

  // ═════════════ synthwave ═════════════
  const C = X.C = { pink: '#ff2fa0', magenta: '#ff2fd0', cyan: '#2cf6ff', purple: '#9b3dff', orange: '#ff8a3d', yellow: '#ffe66d', blue: '#3d6bff', white: '#f6f0ff', deep: '#12022a' };
  preloadFonts('__syfonts', ['italic 800 100px "Barlow Condensed"', 'italic 700 100px "Barlow Condensed"', '800 100px "Barlow Condensed"', '100px Anton', 'italic 400 100px "Instrument Serif"', '900 100px Nunito', '800 100px Nunito']);
  const fontOf = (f, s, wgt) => f === 'script' ? `italic 400 ${s}px "Instrument Serif", "Fallback", serif` : f === 'round' ? `${wgt || 900} ${s}px Nunito, "Fallback", sans-serif` : f === 'anton' ? `${s}px Anton, "Fallback", sans-serif` : f === 'upright' ? `${wgt || 800} ${s}px "Barlow Condensed", "Fallback", sans-serif` : `italic ${wgt || 800} ${s}px "Barlow Condensed", "Fallback", sans-serif`;
  X.fontOf = fontOf;

  // ── layers ──
  const MC = mk(SCW, SCH), M0 = MC.getContext('2d');      // scene layer (solid + neon cores)
  const GC = mk(SCW, SCH), G0 = GC.getContext('2d');      // glow source (feeds the bloom only)
  const B1 = mk(270, 480), b1 = B1.getContext('2d'), B2 = mk(135, 240), b2 = B2.getContext('2d'), B3 = mk(68, 120), b3 = B3.getContext('2d');
  X.M = M0; X.G = G0;
  const syncG = c => { G0.setTransform(c.getTransform()); G0.globalAlpha = c.globalAlpha; };

  // ── time ──
  X.flick = (t, t0, seed = 0, dur = 0.3) => { if (t < t0) return 0; const dt = t - t0; if (dt >= dur) return 0.96 + 0.04 * nz(t * 9 + seed * 3.1); const slot = Math.floor(dt * 30); return hs(slot * 7.31 + seed * 13.7) < 0.35 + 0.65 * dt / dur ? 0.85 : 0.15; };
  X.type = (str, t, t0, cps = 22) => String(str).slice(0, Math.max(0, Math.floor((t - t0) * cps)));
  X.warp = (t, cuts = [], o = {}) => { let k = 0, ph = 0; const w = o.w ?? 0.22, amt = o.amt ?? 5; for (const c of cuts) { const d = (t - c) / w; k = Math.max(k, Math.exp(-d * d)); ph += amt * oc((t - c + w * 1.6) / (w * 3.2)); } return { k, ph }; };

  // ═════════════ glowing primitives ═════════════
  X.neon = (c, pts, col, o = {}) => {
    if (!pts || pts.length < 2) return;
    const p = o.closed != null ? Object.assign(pts.slice(), { closed: o.closed }) : pts;
    const w = o.w ?? 6, on = cl01(o.on ?? 1), rev = o.reveal ?? 1;
    if (on <= 0.003 || rev <= 0.001) return;
    const dash = rev < 0.999 ? [plen(p) * rev, plen(p) * 2 + 50] : null;
    for (const [ctx, lw, a, st] of [[G0, w * 2.4, on, col], [c, w, on, col], [c, Math.max(1.2, w * 0.36), on * 0.95, mixHex(col, '#ffffff', 0.75)]]) {
      if (o.core === false && st !== col) continue;
      ctx.save(); if (ctx === G0) syncG(c); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
      trace(ctx, p); ctx.strokeStyle = st; ctx.globalAlpha *= a; ctx.lineWidth = lw; ctx.stroke(); ctx.restore();
    }
  };
  X.line = (c, x0, y0, x1, y1, col, o) => X.neon(c, poly([[x0, y0], [x1, y1]]), col, o);
  X.circle = (c, x, y, r, col, o = {}) => X.neon(c, ell(x, y, r, r, Math.max(24, Math.ceil(r / 4))), col, o);
  X.frame = (c, x, y, w, h, r, col, o = {}) => X.neon(c, rrect(x - w / 2, y - h / 2, w, h, r), col, o);
  X.arrow = (c, x0, y0, x1, y1, col, o = {}) => { const a = Math.atan2(y1 - y0, x1 - x0), hd = o.head ?? 40; X.neon(c, poly([[x0, y0], [x1, y1]]), col, o); X.neon(c, poly([[x1 + Math.cos(a + 2.5) * hd, y1 + Math.sin(a + 2.5) * hd], [x1, y1], [x1 + Math.cos(a - 2.5) * hd, y1 + Math.sin(a - 2.5) * hd]]), col, Object.assign({}, o, { reveal: o.reveal == null ? 1 : cl01((o.reveal - 0.7) / 0.3) })); };
  X.glow = (c, x, y, r, col, a = 0.5) => { for (const ctx of [c, G0]) { ctx.save(); if (ctx === G0) syncG(c); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); } };
  X.glint = (c, x, y, r, a = 1) => {
    if (a <= 0.01) return;
    for (const ctx of [c, G0]) {
      ctx.save(); if (ctx === G0) syncG(c); ctx.globalAlpha *= a; ctx.fillStyle = '#ffffff'; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4, rr = i % 2 ? r * 0.16 : (i % 4 ? r * 0.55 : r); ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
  };
  X.icon = (c, name, x, y, s, col, o = {}) => {
    const fn = ICON[name]; if (!fn) { console.warn('synth icon? ' + name); return; }
    const strokes = fn(o.t); c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * DEG); c.scale(s, s);
    const w = (o.w ?? 7) / s, n = strokes.length;
    strokes.forEach(([p, ci], k) => X.neon(c, p, ci ? (o.col2 || col) : col, { on: o.on, w, reveal: o.reveal == null ? 1 : cl01(o.reveal * n - k * 0.85) }));
    c.restore();
  };
  X.measure = (str, size, o = {}) => { M0.save(); M0.font = fontOf(o.font || 'block', size, o.weight); try { M0.letterSpacing = (o.ls || 0) + 'px'; } catch (e) {} const w = M0.measureText(String(str)).width; M0.restore(); return w; };
  X.fit = (str, max, width, o = {}) => Math.max(10, Math.min(max, Math.floor(100 * width / Math.max(1, X.measure(String(str), 100, o)))));
  X.text = (c, str, x, y, size, col, o = {}) => {
    const s = o.chars != null ? String(str).slice(0, Math.max(0, o.chars)) : String(str); const on = cl01(o.on ?? 1);
    const full = X.measure(String(str), size, o);
    if (!s || on <= 0.003) return full;
    const al = o.align || 'center', x0 = al === 'center' ? x - full / 2 : al === 'right' ? x - full : x;
    for (const ctx of [G0, c]) {
      ctx.save(); if (ctx === G0) syncG(c); ctx.font = fontOf(o.font || 'block', size, o.weight); try { ctx.letterSpacing = (o.ls || 0) + 'px'; } catch (e) {}
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.globalAlpha *= on;
      if (ctx === G0) { ctx.fillStyle = col; ctx.fillText(s, x0, y); ctx.lineWidth = size * 0.08; ctx.strokeStyle = col; ctx.strokeText(s, x0, y); }
      else { ctx.fillStyle = col; ctx.fillText(s, x0, y); ctx.lineWidth = Math.max(1, size * 0.025); ctx.strokeStyle = mixHex(col, '#ffffff', 0.7); ctx.strokeText(s, x0, y); }
      ctx.restore();
    }
    return full;
  };

  // ── chrome lettering ──
  const CHROME = {
    chrome: [[0, '#0b2466'], [0.22, '#3f8cff'], [0.47, '#e8f8ff'], [0.5, '#24082c'], [0.57, '#5b2340'], [0.8, '#ff9a52'], [1, '#fff3cf']],
    gold: [[0, '#5a2a00'], [0.25, '#ffcf5a'], [0.47, '#fff8dc'], [0.5, '#6b3000'], [0.6, '#b8621a'], [0.82, '#ffc04a'], [1, '#fff4c2']],
    sunset: [[0, '#ffe66d'], [0.35, '#ffb04a'], [0.6, '#ff5d6c'], [1, '#d42bd8']],
    ice: [[0, '#ffffff'], [0.4, '#9cf3ff'], [0.5, '#1a2a6b'], [0.62, '#3c8cff'], [1, '#e9fbff']],
  };
  const chromeCache = new Map(); const SHC = mk(SCW, 600), shc = SHC.getContext('2d');
  function chromeBase(str, size, style, font, skew, depth) {
    const key = [str, size, style, font, skew, depth].join('|'); let e = chromeCache.get(key); if (e) return e;
    const f = font === 'block' ? fontOf('block', size, 800) : fontOf('anton', size);
    M0.save(); M0.font = f; const tw = M0.measureText(str).width; M0.restore();
    const pad = Math.ceil(size * 0.35 + depth + Math.abs(skew) * size), w = Math.ceil(tw + pad * 2), h = Math.ceil(size * 1.25 + depth + pad);
    const cv = mk(w, h), g = cv.getContext('2d'); const base = pad * 0.5 + size * 0.95;
    g.font = f; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.setTransform(1, 0, skew, 1, -skew * base + pad, 0);
    for (let d = Math.round(depth); d >= 1; d--) { g.fillStyle = mixHex('#1a0433', '#ff2fa0', 1 - d / depth * 0.85); g.fillText(str, 0, base + d); }
    g.strokeStyle = '#12021f'; g.lineWidth = size * 0.07; g.strokeText(str, 0, base);
    const gr = g.createLinearGradient(0, base - size * 0.74, 0, base + size * 0.02); (CHROME[style] || CHROME.chrome).forEach(([k, v]) => gr.addColorStop(k, v));
    g.fillStyle = gr; g.fillText(str, 0, base);
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = Math.max(1.2, size * 0.012); g.strokeText(str, 0, base);
    e = { cv, w, h, tw, ox: pad, oy: base, size }; if (chromeCache.size > 120) chromeCache.clear(); chromeCache.set(key, e); return e;
  }
  X.chrome = (c, str, x, y, size, o = {}) => {
    str = String(str); if (!str) return 0;
    const style = o.style || 'chrome', font = o.font || 'anton', skew = o.skew ?? -0.18, depth = Math.round(o.depth ?? size * 0.09);
    const e = chromeBase(str, Math.round(size), style, font, skew, depth);
    const al = o.align || 'center', left = al === 'center' ? x - e.tw / 2 : al === 'right' ? x - e.tw : x;
    const pop = o.pop == null ? 1 : o.pop; if (pop <= 0.001) return e.tw;
    c.save(); c.translate(left + e.tw / 2, y); c.scale(pop, pop); c.translate(-(left + e.tw / 2), -y);
    const dx = left - e.ox, dy = y - e.oy + size * 0.36;
    if (o.halo !== false) { syncG(c); G0.save(); G0.globalAlpha *= 0.55 * Math.min(1, pop); G0.font = font === 'block' ? fontOf('block', size, 800) : fontOf('anton', size); G0.fillStyle = o.halo || C.pink; G0.textBaseline = 'alphabetic'; G0.setTransform(G0.getTransform().multiply(new DOMMatrix([1, 0, skew, 1, -skew * (y + size * 0.36), 0]))); G0.fillText(str, left, y + size * 0.36); G0.restore(); }
    if (o.shine != null && o.shine > -0.2 && o.shine < 1.2) {
      if (SHC.width < e.w || SHC.height < e.h) { SHC.width = Math.max(SHC.width, e.w); SHC.height = Math.max(SHC.height, e.h); }
      shc.setTransform(1, 0, 0, 1, 0, 0); shc.globalCompositeOperation = 'copy'; shc.drawImage(e.cv, 0, 0); shc.globalCompositeOperation = 'source-atop';
      const bx = lp(-e.h, e.w + e.h, o.shine); const g = shc.createLinearGradient(bx - e.h * 0.5, 0, bx + e.h * 0.5, e.h);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); shc.fillStyle = g; shc.fillRect(0, 0, e.w, e.h);
      shc.globalCompositeOperation = 'source-over'; c.drawImage(SHC, 0, 0, e.w, e.h, dx, dy, e.w, e.h);
      if (o.glint !== false) { const gu = cl01(o.shine), ga = Math.sin(Math.PI * gu); X.glint(c, left + e.tw * gu + skew * -size * 0.6, y - size * 0.32, size * 0.42, ga); }
    } else c.drawImage(e.cv, dx, dy);
    c.restore();
    return e.tw;
  };

  // ── wireframe solids ──
  const SOL = {};
  (() => {
    const cube = { v: [], e: [] }; for (let i = 0; i < 8; i++) cube.v.push([(i & 1) ? 1 : -1, (i & 2) ? 1 : -1, (i & 4) ? 1 : -1]); for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) cube.e.push([i, i | b]); SOL.cube = cube;
    SOL.pyramid = { v: [[-1, 0.8, -1], [1, 0.8, -1], [1, 0.8, 1], [-1, 0.8, 1], [0, -1.1, 0]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]] };
    SOL.octa = { v: [[1, 0, 0], [-1, 0, 0], [0, 1.2, 0], [0, -1.2, 0], [0, 0, 1], [0, 0, -1]], e: [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2]] };
    const gem = { v: [[0, 1.1, 0]], e: [] }; const n = 8; for (let i = 0; i < n; i++) { const a = i / n * TWO; gem.v.push([Math.cos(a), -0.25, Math.sin(a)]); } for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TWO; gem.v.push([Math.cos(a) * 0.55, -0.6, Math.sin(a) * 0.55]); }
    for (let i = 0; i < n; i++) { gem.e.push([0, 1 + i], [1 + i, 1 + (i + 1) % n], [1 + i, 1 + n + i], [1 + (i + 1) % n, 1 + n + i], [1 + n + i, 1 + n + (i + 1) % n]); } SOL.gem = gem;
    const sph = { v: [], e: [] }; const la = 7, lo = 12; for (let i = 0; i <= la; i++) for (let j = 0; j < lo; j++) { const th = i / la * Math.PI, ph = j / lo * TWO; sph.v.push([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]); }
    for (let i = 0; i <= la; i++) for (let j = 0; j < lo; j++) { const k = i * lo + j; if (i > 0 && i < la) sph.e.push([k, i * lo + (j + 1) % lo]); if (i < la) sph.e.push([k, k + lo]); } SOL.sphere = sph;
    const tor = { v: [], e: [] }; const U = 16, V = 8; for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const u = i / U * TWO, v = j / V * TWO; tor.v.push([(1 + 0.38 * Math.cos(v)) * Math.cos(u), 0.38 * Math.sin(v), (1 + 0.38 * Math.cos(v)) * Math.sin(u)]); }
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const k = i * V + j; tor.e.push([k, i * V + (j + 1) % V], [k, ((i + 1) % U) * V + j]); } SOL.torus = tor;
    SOL.prism = { v: [[-1, 1, -0.6], [1, 1, -0.6], [0, -0.9, -0.6], [-1, 1, 0.6], [1, 1, 0.6], [0, -0.9, 0.6]], e: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]] };
    const ring = { v: [], e: [] }; for (let i = 0; i < 32; i++) { const a = i / 32 * TWO; ring.v.push([Math.cos(a), 0, Math.sin(a)], [Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7]); } for (let i = 0; i < 32; i++) ring.e.push([i * 2, ((i + 1) % 32) * 2], [i * 2 + 1, ((i + 1) % 32) * 2 + 1], ...(i % 4 === 0 ? [[i * 2, i * 2 + 1]] : [])); SOL.ring = ring;
    const grd = { v: [], e: [] }; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) grd.v.push([i / 3 - 1, 0, j / 3 - 1]); for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const k = i * 7 + j; if (i < 6) grd.e.push([k, k + 7]); if (j < 6) grd.e.push([k, k + 1]); } SOL.grid = grd;
  })();
  X.SOLIDS = SOL;
  X.wire = (c, shape, x, y, size, o = {}) => {
    const S = typeof shape === 'string' ? SOL[shape] : shape; if (!S) return;
    const rx = o.rx || 0, ry = o.ry || 0, rz = o.rz || 0, f = o.persp ?? 3.2;
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    const P = S.v.map(([a, b, d]) => { let X1 = a * cy + d * sy, Z1 = -a * sy + d * cy; let Y1 = b * cx - Z1 * sx; Z1 = b * sx + Z1 * cx; const X2 = X1 * cz - Y1 * sz, Y2 = X1 * sz + Y1 * cz; const k = f / (f + Z1); return [x + X2 * size * k, y + Y2 * size * k, Z1]; });
    const n = S.e.length, shown = Math.ceil(n * cl01(o.reveal ?? 1)); const col = o.col || C.cyan, col2 = o.col2 || mixHex(col, '#2a0a50', 0.55);
    const order = S.e.slice(0, shown).map(([a, b]) => [a, b, (P[a][2] + P[b][2]) / 2]).sort((p, q) => q[2] - p[2]);
    for (const [a, b, z] of order) { const back = z > 0.15; X.neon(c, poly([[P[a][0], P[a][1]], [P[b][0], P[b][1]]]), back ? col2 : col, { w: (o.w ?? 4) * (back ? 0.7 : 1), on: (o.on ?? 1) * (back ? 0.6 : 1), core: !back }); }
    return P;
  };

  X.panel = (c, x, y, w, h, o = {}) => {
    const op = o.open == null ? 1 : oc(o.open); if (op <= 0.001) return; const col = o.col || C.cyan, hh = h * op;
    c.save(); c.globalAlpha *= (o.on ?? 1);
    c.fillStyle = 'rgba(14,4,34,0.9)'; c.beginPath(); c.roundRect(x - w / 2, y - hh / 2, w, hh, 14); c.fill();
    const g = c.createLinearGradient(0, y - hh / 2, 0, y + hh / 2); g.addColorStop(0, rgba(col, 0.16)); g.addColorStop(0.5, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fill();
    c.restore();
    X.neon(c, rrect(x - w / 2, y - hh / 2, w, hh, 14), col, { w: 3, on: (o.on ?? 1) * 0.8 });
    const L = Math.min(60, w * 0.15);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) X.neon(c, poly([[x + sx * w / 2, y + sy * hh / 2 - sy * L], [x + sx * w / 2, y + sy * hh / 2], [x + sx * w / 2 - sx * L, y + sy * hh / 2]]), o.col2 || C.pink, { w: 6, on: o.on ?? 1 });
    if (o.label && op > 0.6) { const lw = X.measure(o.label, 38, { font: 'upright', ls: 4 }) + 30; c.save(); c.fillStyle = o.col2 || C.pink; c.fillRect(x - w / 2 + 30, y - hh / 2 - 24, lw, 48); c.restore(); X.text(c, o.label, x - w / 2 + 45, y - hh / 2, 38, '#1a0330', { font: 'upright', align: 'left', ls: 4 }); }
  };
  X.bars = (c, x, y, w, h, vals, p, o = {}) => {
    const n = vals.length, mx = o.max ?? Math.max(...vals, 1e-6), gap = w / n, bw = gap * 0.62, cols = o.cols || [C.cyan, C.purple, C.pink, C.orange];
    X.line(c, x - 10, y, x + w + 10, y, C.white, { w: 3, on: 0.7 });
    vals.forEach((v, i) => {
      const u = oc(cl01(p * n - i * 0.6)), bh = h * v / mx * u, bx = x + gap * i + (gap - bw) / 2, col = cols[i % cols.length];
      if (bh > 1) { c.save(); const g = c.createLinearGradient(0, y - bh, 0, y); g.addColorStop(0, rgba(col, 0.85)); g.addColorStop(1, rgba(col, 0.12)); c.fillStyle = g; c.fillRect(bx, y - bh, bw, bh); c.restore(); X.neon(c, poly([[bx, y], [bx, y - bh], [bx + bw, y - bh], [bx + bw, y]]), col, { w: 4 }); }
      if (u > 0.2) X.text(c, o.fmt ? o.fmt(v * u) : X.fmt(v * u), bx + bw / 2, y - bh - 40, o.size || 50, col, { on: u });
      if (o.labels) X.text(c, o.labels[i], bx + bw / 2, y + 44, (o.size || 50) * 0.7, C.white, { font: 'upright', on: 0.9 });
    });
  };
  X.ring = (c, x, y, r, p, col, o = {}) => { X.neon(c, ell(x, y, r, r, 96), mixHex(col, '#1a0533', 0.7), { w: o.w ?? 10, core: false }); if (p > 0.002) X.neon(c, ell(x, y, r, r, 96, -Math.PI / 2, -Math.PI / 2 + TWO * cl01(p)), col, { w: o.w ?? 10 }); };
  X.laser = (c, y, p, col = C.cyan) => { if (p <= 0 || p >= 1) return; const half = SCW * 0.6 * oc(p), a = Math.sin(Math.PI * p); X.neon(c, poly([[540 - half, y], [540 + half, y]]), col, { w: 5, on: a }); X.glint(c, 540 - half, y, 40, a); X.glint(c, 540 + half, y, 40, a); };

  // ═════════════ solid props ═════════════
  X.car = (c, x, y, s, t, o = {}) => {
    const b = (o.bounce ?? 1) * Math.sin(t * 23) * 1.6 * s, body = o.body || '#16082c', lt = o.light || '#ff2a55', ug = o.glow || C.cyan;
    c.save(); c.translate(x, y + b); c.scale(s, s);
    // underglow + shadow
    X.glow(c, 0, 4, 330, ug, 0.28); c.fillStyle = 'rgba(0,0,0,0.6)'; c.beginPath(); c.ellipse(0, 6, 300, 26, 0, 0, TWO); c.fill();
    // tyres
    c.fillStyle = '#05020a'; c.fillRect(-270, -70, 92, 76); c.fillRect(178, -70, 92, 76);
    // lower body
    const g = c.createLinearGradient(0, -230, 0, -20); g.addColorStop(0, mixHex(body, '#5a2a80', 0.5)); g.addColorStop(0.55, body); g.addColorStop(1, '#07020f'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-285, -40); c.lineTo(-290, -150); c.lineTo(-250, -200); c.lineTo(250, -200); c.lineTo(290, -150); c.lineTo(285, -40); c.quadraticCurveTo(0, -24, -285, -40); c.fill();
    // cabin
    c.fillStyle = mixHex(body, '#000000', 0.3); c.beginPath(); c.moveTo(-200, -200); c.lineTo(-150, -300); c.lineTo(150, -300); c.lineTo(200, -200); c.closePath(); c.fill();
    const wg = c.createLinearGradient(0, -292, 0, -208); wg.addColorStop(0, '#2a1250'); wg.addColorStop(0.55, '#ff5fa8'); wg.addColorStop(0.6, '#3a0f4a'); wg.addColorStop(1, '#ff9a52');
    c.fillStyle = wg; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(-180, -208); c.lineTo(-140, -290); c.lineTo(140, -290); c.lineTo(180, -208); c.closePath(); c.fill(); c.globalAlpha = 1;
    // spoiler
    c.fillStyle = '#0a0316'; c.fillRect(-300, -222, 600, 16); c.fillRect(-250, -210, 14, 18); c.fillRect(236, -210, 14, 18);
    // plate + vents
    c.fillStyle = '#05020a'; c.fillRect(-70, -110, 140, 44); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; c.strokeRect(-70, -110, 140, 44);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(-250 + i * 26, -95, 16, 40); c.fillRect(160 + i * 26, -95, 16, 40); }
    c.restore();
    // tail light bar + lamps (neon)
    c.save(); c.translate(x, y + b); c.scale(s, s);
    const on = 0.85 + 0.15 * (o.brake ?? 0);
    X.neon(c, poly([[-262, -165], [262, -165]]), lt, { w: 12, on });
    for (const sx of [-1, 1]) X.neon(c, poly([[sx * 262, -186], [sx * 190, -186], [sx * 190, -146], [sx * 262, -146]], true), lt, { w: 7, on });
    X.neon(c, poly([[-284, -42], [284, -42]]), ug, { w: 5, on: 0.9 });
    c.restore();
  };
  X.palm = (c, x, y, s, t, o = {}) => {
    const sway = Math.sin(t * 0.9 + x * 0.01) * 1.5 + (o.lean ?? -6), fl = o.flip ? -1 : 1, col = o.col || '#0a0216';
    c.save(); c.translate(x, y); c.scale(s * fl, s); c.fillStyle = col; c.strokeStyle = col;
    const tx = Math.sin(sway * DEG) * 700 + 40, ty = -680;
    // trunk: tapered, gently curved, with ring notches
    c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-8, -360, tx - 9, ty); c.lineTo(tx + 9, ty); c.quadraticCurveTo(30, -360, 26, 0); c.closePath(); c.fill();
    for (let i = 1; i < 16; i++) { const u = i / 16, px = lp(0, tx, u * u * 0.85 + u * 0.15), py = ty * u, hw = 26 - u * 15; c.beginPath(); c.moveTo(px - hw - 4, py + 4); c.lineTo(px + hw + 4, py); c.lineTo(px + hw, py + 7); c.lineTo(px - hw, py + 10); c.fill(); }
    // fronds: drooping spines with leaflets
    const fr = [[-168, 1.0], [-140, 1.05], [-112, 0.95], [-80, 0.8], [-50, 0.9], [-22, 1.05], [6, 1.0], [-95, 0.55]];
    fr.forEach(([ang, ln], k) => {
      const a = (ang + Math.sin(t * 1.2 + k * 1.7) * 2.5) * DEG, L = 330 * ln;
      const mx = tx + Math.cos(a) * L * 0.55, my = ty + Math.sin(a) * L * 0.55 - 40, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.35 + L * 0.42;
      const sp = path([['M', tx, ty], ['Q', mx, my, ex, ey]]);
      c.lineWidth = 9; c.lineCap = 'round'; trace(c, sp); c.stroke();
      const n = 16;
      for (let i = 1; i < n; i++) {
        const [px, py, da] = pointAt(sp, i / n), len = (1 - i / n * 0.75) * 120 * ln;
        for (const side of [-1, 1]) { const la = da + side * 0.9 + 0.35 * Math.sign(Math.cos(da)) * (side > 0 ? 0.6 : 0.6); const lx = px + Math.cos(la) * len, ly = py + Math.abs(Math.sin(la)) * len * 0.9 + len * 0.25; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo((px + lx) / 2, (py + ly) / 2 - 6, lx, ly); c.lineTo((px + lx) / 2 + 3, (py + ly) / 2 + 5); c.closePath(); c.lineWidth = 5; c.stroke(); c.fill(); }
      }
      if (o.rim) X.neon(c, sp, o.rim, { w: 2.5, on: 0.6, core: false });
    });
    c.beginPath(); c.arc(tx, ty + 6, 22, 0, TWO); c.fill();
    c.restore();
  };
  X.cassette = (c, x, y, s, t, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s); const col = o.col || C.pink;
    c.fillStyle = '#140626'; c.beginPath(); c.roundRect(-250, -160, 500, 320, 22); c.fill();
    c.fillStyle = '#efe6ff'; c.beginPath(); c.roundRect(-210, -130, 420, 170, 10); c.fill();
    const g = c.createLinearGradient(-210, 0, 210, 0); g.addColorStop(0, col); g.addColorStop(1, C.orange); c.fillStyle = g; c.fillRect(-210, -60, 420, 36);
    c.fillStyle = '#1a0a30'; c.font = fontOf('block', 46, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.label || 'MIX 85', 0, -98);
    c.fillStyle = '#05020a'; c.beginPath(); c.roundRect(-130, -20, 260, 60, 30); c.fill();
    for (const sx of [-1, 1]) { c.save(); c.translate(sx * 80, 10); c.rotate(t * 3 * sx); c.fillStyle = '#efe6ff'; c.beginPath(); c.arc(0, 0, 22, 0, TWO); c.fill(); c.fillStyle = '#05020a'; for (let k = 0; k < 6; k++) { c.rotate(Math.PI / 3); c.fillRect(-3, 10, 6, 10); } c.restore(); }
    c.fillStyle = '#0c0418'; c.beginPath(); c.moveTo(-170, 160); c.lineTo(-140, 90); c.lineTo(140, 90); c.lineTo(170, 160); c.fill();
    c.restore();
    X.neon(c, rrect(x - 250 * s, y - 160 * s, 500 * s, 320 * s, 22 * s), col, { w: 4, on: 0.8 });
  };
  X.screen = (c, x, y, w, h, t, o = {}, fn) => {
    c.save();
    c.fillStyle = '#1b1030'; c.beginPath(); c.roundRect(x - w / 2 - 40, y - h / 2 - 40, w + 80, h + 120, 26); c.fill();
    c.fillStyle = '#0d0619'; c.fillRect(x - 60, y + h / 2 + 80, 120, 50); c.fillRect(x - 160, y + h / 2 + 120, 320, 22);
    c.fillStyle = '#050208'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 30); c.fill();
    c.save(); c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 30); c.clip(); c.translate(x - w / 2, y - h / 2);
    if (fn) fn(c, w, h);
    c.fillStyle = 'rgba(0,0,0,0.22)'; for (let yy = 0; yy < h; yy += 6) c.fillRect(0, yy, w, 2);
    const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.restore();
    c.fillStyle = C.pink; c.beginPath(); c.arc(x + w / 2 - 10, y + h / 2 + 45, 7, 0, TWO); c.fill();
    c.restore();
    X.glow(c, x + w / 2 - 10, y + h / 2 + 45, 26, C.pink, 0.6);
  };

  // ═════════════ the backdrop ═════════════
  const SKY = {
    dusk: [[0, '#07001a'], [0.35, '#1d0640'], [0.62, '#5a0d6e'], [0.82, '#c42a7c'], [0.95, '#ff6a5c'], [1, '#ffb070']],
    night: [[0, '#020109'], [0.4, '#0a0630'], [0.75, '#24095a'], [0.93, '#5a137a'], [1, '#9a2a8a']],
    magenta: [[0, '#14002b'], [0.4, '#3d0057'], [0.75, '#9a0f7a'], [0.93, '#ff3a7c'], [1, '#ff9a5c']],
    teal: [[0, '#00101e'], [0.45, '#06264a'], [0.8, '#0c5a7a'], [0.95, '#2cc6c8'], [1, '#ffd08a']],
  };
  const starList = (() => { const r = prng(77), s = []; for (let i = 0; i < 160; i++) s.push([r() * SCW, r(), 0.6 + r() * 1.8, r() * 10]); return s; })();
  function mountainPts(seed, n, hmax, jag) { const r = prng(seed), p = []; for (let i = 0; i <= n; i++) { const u = i / n, env = 0.35 + 0.65 * Math.pow(Math.sin(Math.PI * (0.08 + u * 0.84)), 0.6); p.push([u, (i % 2 ? r() * 0.45 + 0.1 : r() * 0.5 + 0.5) * env * hmax * (1 - jag * Math.abs(u - 0.5))]); } return p; }
  const MT1 = mountainPts(11, 14, 330, 0.9), MT2 = mountainPts(23, 10, 230, 0.4);
  const SCAN = (() => { const c = mk(4, 6), g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, 4, 2); return c; })();
  let scanPat = null;

  function drawMountains(K, pts, hz, par, fill, edge, wire, scale) {
    const W2 = SCW * 1.5, x0 = -SCW * 0.25 + par;
    const P = pts.map(([u, h]) => [x0 + u * W2, hz - h * scale]);
    K.save(); const g = K.createLinearGradient(0, hz - 340, 0, hz); g.addColorStop(0, fill[0]); g.addColorStop(1, fill[1]); K.fillStyle = g;
    K.beginPath(); K.moveTo(P[0][0], hz); P.forEach(p => K.lineTo(p[0], p[1])); K.lineTo(P[P.length - 1][0], hz); K.closePath(); K.fill();
    K.strokeStyle = wire; K.lineWidth = 1.5; K.globalAlpha = 0.55;
    for (let i = 1; i < P.length - 1; i++) if (P[i][1] < P[i - 1][1] && P[i][1] < P[i + 1][1]) { for (const dx of [-0.6, -0.25, 0.25, 0.6]) { K.beginPath(); K.moveTo(P[i][0], P[i][1]); K.lineTo(P[i][0] + dx * (hz - P[i][1]) * 1.3, hz); K.stroke(); } }
    K.restore();
    for (const ctx of [K, G0]) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = edge; ctx.lineWidth = ctx === G0 ? 6 : 2.5; ctx.lineJoin = 'round'; ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore(); }
  }

  X.stage = (K, t, o = {}, fn) => {
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, o.cam || {});
    const wp = o.warp || { k: 0, ph: 0 }, wk = wp.k || 0;
    const hz = Math.round((o.horizon ?? 1180) + cam.y * 0.25);
    const par = -cam.x * 0.25;
    M0.setTransform(1, 0, 0, 1, 0, 0); M0.globalAlpha = 1; M0.clearRect(0, 0, SCW, SCH);
    G0.setTransform(1, 0, 0, 1, 0, 0); G0.globalAlpha = 1; G0.clearRect(0, 0, SCW, SCH);
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    // sky
    const sg = K.createLinearGradient(0, 0, 0, hz); (SKY[o.sky] || SKY.dusk).forEach(([k, v]) => sg.addColorStop(k, v)); K.fillStyle = sg; K.fillRect(0, 0, SCW, hz + 2);
    // stars
    if ((o.stars ?? 1) > 0) { K.fillStyle = '#ffffff'; for (const [sx, sy, r, ph] of starList) { const yy = sy * (hz - 380); if (yy > hz - 300) continue; const a = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + ph))) * (1 - yy / hz) * (o.stars ?? 1); K.globalAlpha = a; const xx = ((sx + par * 0.3) % SCW + SCW) % SCW; K.fillRect(xx, yy, r, r); } K.globalAlpha = 1; }
    // sun
    if (o.sun !== false) {
      const R = o.sunR ?? 300, sx = (o.sunX ?? 540) + par * 0.4, sy = o.sunY ?? (hz - R * 0.52);
      const hg = K.createRadialGradient(sx, sy, R * 0.6, sx, sy, R * 2.3); hg.addColorStop(0, 'rgba(255,90,140,0.45)'); hg.addColorStop(1, 'rgba(255,60,140,0)'); K.fillStyle = hg; K.fillRect(0, 0, SCW, hz);
      K.save(); K.beginPath(); K.rect(0, 0, SCW, hz); K.clip();
      K.beginPath(); K.arc(sx, sy, R, 0, TWO);
      const sgr = K.createLinearGradient(0, sy - R, 0, sy + R); sgr.addColorStop(0, '#fff27a'); sgr.addColorStop(0.45, '#ffa54a'); sgr.addColorStop(0.75, '#ff4f7c'); sgr.addColorStop(1, '#e02ab8'); K.fillStyle = sgr; K.fill();
      // stripes cut through the lower half, drifting down
      K.globalCompositeOperation = 'destination-out'; const ph = (t * 18) % 46;
      for (let k = 0; k < 16; k++) { const y0 = sy - R * 0.62, yy = y0 + k * 40 + ph * 40 / 46 - 40; if (yy < y0 - 2) continue; const th = 2.5 + (yy - y0) / R * 19; if (yy < sy + R) K.fillRect(sx - R - 2, yy, 2 * R + 4, th); }
      K.globalCompositeOperation = 'source-over'; K.restore();
      // sun haze: the sky colour shows through the stripes
    }
    // mountains
    if (o.mountains !== false) {
      drawMountains(K, MT1, hz, par * 0.5, ['#2a0a52', '#12022a'], C.purple, '#7a3dff', 1);
      drawMountains(K, MT2, hz, par * 0.8 + 140, ['#1e0640', '#0a0118'], C.magenta, '#ff2fd0', 1);
    }
    // ground + grid
    const gg = K.createLinearGradient(0, hz, 0, SCH); gg.addColorStop(0, '#2a0745'); gg.addColorStop(0.18, '#12022a'); gg.addColorStop(1, '#05000e'); K.fillStyle = gg; K.fillRect(0, hz, SCW, SCH - hz);
    const gcol = o.grid || C.magenta, vx = 540 + par * 1.2, camH = 950, sp = (o.speed ?? 1);
    const phase = (t * sp + (wp.ph || 0)) % 1;
    for (const ctx of [K, G0]) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = gcol; ctx.lineCap = 'butt';
      for (let k = 0; k < 44; k++) { const d = (k + 1 - phase) * 0.42; const yy = hz + camH / (d * 5.2 + 0.6) - camH / (44 * 0.42 * 5.2 + 0.6); if (yy > SCH + 4 || yy < hz) continue; const u = (yy - hz) / (SCH - hz); ctx.globalAlpha = Math.min(1, 0.15 + u * 1.6); ctx.lineWidth = (ctx === G0 ? 7 : 2.2) * (0.4 + u * 1.4); ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(SCW, yy); ctx.stroke(); }
      for (let j = -16; j <= 16; j++) { const bx = vx + j * 150 * 1.9; ctx.globalAlpha = 0.85; ctx.lineWidth = ctx === G0 ? 7 : 2.2; const g2 = ctx.createLinearGradient(0, hz, 0, SCH); g2.addColorStop(0, rgba(gcol, 0.1)); g2.addColorStop(0.35, rgba(gcol, 0.9)); g2.addColorStop(1, gcol); ctx.strokeStyle = g2; ctx.beginPath(); ctx.moveTo(vx + j * 6, hz); ctx.lineTo(bx + (bx - vx) * 0.6, SCH + 200); ctx.stroke(); }
      ctx.restore();
    }
    // horizon line + haze
    const hzg = K.createLinearGradient(0, hz - 60, 0, hz + 80); hzg.addColorStop(0, 'rgba(255,80,170,0)'); hzg.addColorStop(0.45, 'rgba(255,120,200,0.45)'); hzg.addColorStop(1, 'rgba(255,80,170,0)'); K.fillStyle = hzg; K.fillRect(0, hz - 60, SCW, 140);
    for (const ctx of [K, G0]) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = o.grid2 || C.cyan; ctx.globalAlpha = 0.9; ctx.fillRect(0, hz - 2, SCW, ctx === G0 ? 8 : 3); ctx.restore(); }
    // palms
    if (o.palms) { const side = o.palms; if (side === true || side === 'left') X.palm(K, 40 + par * 1.4, hz + 260, 1.05, t, { lean: 4, flip: true }); if (side === true || side === 'right') X.palm(K, 1040 + par * 1.4, hz + 300, 1.15, t, { lean: 5 }); }
    // the scene
    if (fn) {
      const z = (cam.z ?? 1) * (1 + wk * 0.06);
      for (const ctx of [M0, G0]) { ctx.save(); ctx.translate(SCW / 2 + (cam.x || 0) * 0, SCH / 2); ctx.rotate(cam.r || 0); ctx.scale(z, z); ctx.translate(-SCW / 2 - (cam.x || 0), -SCH / 2 - (cam.y || 0)); }
      try { fn(M0, t); } catch (e) { console.error('synth scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); }
      M0.restore(); G0.restore();
    }
    M0.setTransform(1, 0, 0, 1, 0, 0); G0.setTransform(1, 0, 0, 1, 0, 0);
    if (o.captions !== false) { try { X.captions(M0, t); } catch (e) { console.error('synth captions: ' + e.message); } }
    // bloom
    b1.globalCompositeOperation = 'copy'; b1.filter = 'blur(3px)'; b1.drawImage(GC, 0, 0, 270, 480); b1.filter = 'none';
    b2.globalCompositeOperation = 'copy'; b2.filter = 'blur(4px)'; b2.drawImage(B1, 0, 0, 135, 240); b2.filter = 'none';
    b3.globalCompositeOperation = 'copy'; b3.filter = 'blur(5px)'; b3.drawImage(B2, 0, 0, 68, 120); b3.filter = 'none';
    const bl = o.bloom ?? 1;
    K.globalCompositeOperation = 'lighter';
    K.globalAlpha = Math.min(1, 0.55 * bl); K.drawImage(B3, 0, 0, SCW, SCH);
    K.globalAlpha = Math.min(1, 0.8 * bl); K.drawImage(B2, 0, 0, SCW, SCH);
    K.globalAlpha = Math.min(1, 0.6 * bl); K.drawImage(B1, 0, 0, SCW, SCH);
    K.globalCompositeOperation = 'source-over'; K.globalAlpha = 1; K.drawImage(MC, 0, 0);
    // warp streaks + flash
    if (wk > 0.02) {
      const r = prng(Math.floor(t * 30)); K.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const yy = r() * SCH, len = 200 + r() * 700; K.globalAlpha = wk * (0.2 + r() * 0.5); K.fillStyle = r() < 0.5 ? C.cyan : C.pink; K.fillRect(r() * SCW - len / 2, yy, len, 2 + r() * 3); }
      K.globalAlpha = Math.max(0, wk - 0.55) * 1.6; K.fillStyle = '#ffd9f4'; K.fillRect(0, 0, SCW, SCH);
      K.globalCompositeOperation = 'source-over'; K.globalAlpha = 1;
    }
    // scanlines + vignette
    if (!scanPat) scanPat = K.createPattern(SCAN, 'repeat');
    K.globalAlpha = o.scan ?? 0.1; K.fillStyle = scanPat; K.fillRect(0, 0, SCW, SCH); K.globalAlpha = 1;
    const vg = K.createRadialGradient(540, 960, 560, 540, 960, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)'); K.fillStyle = vg; K.fillRect(0, 0, SCW, SCH);
    K.restore();
  };

  // ═════════════ captions ═════════════
  const CAP = X.capStyle = Object.assign({ size: 100, maxW: 940, y1: 300, y2: [244, 356], col: '#ffffff', glow: '#ff2fd0', emStyle: 'chrome', lead: 0.18, maxWords: 4 }, X.capStyle || {});
  let PH = null;
  function layoutCap(p) {
    let fs = CAP.size; const sp = fs * 0.3;
    const wd = p.words.map((w, k) => X.measure(w.toUpperCase(), fs, { font: p.em.includes(p.ix[k]) ? 'anton' : 'block' }) * (p.em.includes(p.ix[k]) ? 1.04 : 1));
    const b = balance(wd, sp, CAP.maxW); if (b.w > CAP.maxW) fs = Math.floor(fs * CAP.maxW / b.w);
    p.fs = fs; p.lines = b.lines.map(L => L.map(k => p.ix[k]));
  }
  X.phrases = () => (PH || (PH = buildPhrases(CAP.maxWords, CAP.lead, layoutCap)));
  X.capHide = X.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.35; });
  X.capBottom = t => { const p = X.phrases().find(q => t >= q.show && t < q.end); if (!p) return 160; return (p.lines.length === 1 ? CAP.y1 : CAP.y2[1]) + p.fs * 0.6; };
  X.captions = (c, t) => {
    if (X.capHide(t)) return; const ph = X.phrases(), ws = WORDS; const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, out = cl01((p.end - t) / 0.12), ys = p.lines.length === 1 ? [CAP.y1] : CAP.y2;
    p.lines.forEach((Ln, li) => {
      const items = Ln.map(i => ({ i, s: cleanCap(ws[i].w).toUpperCase(), em: p.em.includes(i) }));
      const wds = items.map(it => X.measure(it.s, fs, { font: it.em ? 'anton' : 'block' }) * (it.em ? 1.04 : 1)); const sp = fs * 0.3;
      const tw = wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1); let x = 540 - tw / 2;
      items.forEach((it, k) => {
        const ta = Math.max(p.show, ws[it.i].s - CAP.lead), u = ta <= 0.001 ? 1 : cl01((t - ta) / 0.14);
        if (u > 0.001) {
          const dx = (1 - oc(u)) * -46, a = u * out;
          if (it.em) X.chrome(c, it.s, x + wds[k] / 2 + dx, ys[li], fs * 1.04, { style: CAP.emStyle, pop: lp(0.7, 1, ob(u)) * (out < 1 ? out : 1), shine: cl01((t - ta - 0.1) / 0.6), depth: fs * 0.08 });
          else { c.save(); c.globalAlpha = a; c.font = fontOf('block', fs, 800); c.textBaseline = 'middle'; c.fillStyle = 'rgba(20,0,40,0.75)'; c.fillText(it.s, x + dx + 5, ys[li] + 6); c.restore(); X.text(c, it.s, x + wds[k] / 2 + dx, ys[li], fs, CAP.col, { on: a }); syncG(c); G0.save(); G0.globalAlpha = a * 0.8; G0.font = fontOf('block', fs, 800); G0.textBaseline = 'middle'; G0.fillStyle = CAP.glow; G0.fillText(it.s, x + dx, ys[li]); G0.restore(); }
        }
        x += wds[k] + sp;
      });
    });
  };
})();
