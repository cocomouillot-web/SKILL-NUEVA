/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ rpg_kit.js · format "rpg-16bits" · 16-BIT PIXEL RPG kit (window.RP) ═══════════════════════════
// An original top-down pixel RPG: a tile map world with a walking hero, villagers, a save crystal, chests; a front-view battle with
// monsters, damage numbers and a command menu; blue gradient windows, HP/MP bars, a pointing-hand cursor, typewriter dialogue,
// save slots and level-ups. Everything is a pure function of t. Nothing here knows the reel's topic. No real game's characters.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => RP.stage(K, t, { }, (P, t) => { ...pixel world on P... }, (U, t) => { ...UI on U... }) };
//    P is the pixel canvas: 270 × 480 px, drawn without smoothing and scaled ×4 (1 world px = 4 screen px). U is the screen (1080 × 1920)
//    for windows and text, drawn after the world. The stage adds the dialogue captions and the transitions.
//    reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { bg: '#hex' (P clear colour), night: 0..1 (blue night tint on the world, lit windows glow), mosaic: 1..16 (block size,
//               pixelate transition), fade: 0..1 (dithered fade to black), flash: 0..1 (white), shake: px, captions: true,
//               off: 0..1 (CRT power-off: the picture squeezes to a line), top: (U, t) => {} drawn last, over fades and power-off }
//
// ── WORLD (on P, pixel units; x, y = feet / bottom-centre unless noted) ──
//    RP.map(P, rows, camX, camY, t, o)  tile map, 16 px tiles. rows: array of strings. Tiles: '.' grass  ',' flowers  '"' tall grass
//                                   '=' path  ':' sand  '~' water (animated, with shores)  '#' stone floor  '_' wood floor
//                                   Objects (drawn standing, sorted by y): 'T' tree  'b' bush  'r' rock  'f' fence  's' sign  'c' chest
//                                   'C' open chest  'x' save crystal  'H' house (3 × 3 tiles, anchor = its bottom-left tile)  'I' inn
//                                   'w' wall block  'L' lamp post. Returns { tile(col, row) → [x, y] screen-of-P centre } for placing.
//                                   o: { extra: [[y, fn]] objects to sort in (fn(P) draws), lit: true (lit windows) }
//    RP.sprite(P, name, x, y, o)    pixel sprite. names: hero (o.dir 'down'|'up'|'left'|'right', o.walk phase → step frames), sage,
//                                   villager (palette swaps: o.pal {b: '#hex'}), cursor. o: { scale: 1|2|3, flip, frame, alpha }
//    RP.walk(t, speed) → frame index · RP.hero(P, x, y, t, o) shortcut: o { dir, moving, scale }
//    RP.monster(P, kind, x, y, t, o) baked pixel monster, bobbing. kinds: bat, mushroom, golem, ghost, shadow (boss), wisp.
//                                   o: { scale, hit: 0..1 (white flash + shake), fade: 0..1 (dies: dithers out), flip }
//    RP.prop(P, kind, x, y, t, o)   tree bush rock sign chest chestOpen crystal house inn bed lamp potion sword shield scroll key gem
//                                   coin heart star book clock (items are 12-16 px, good inside windows with RP.item on U)
//    RP.battleBg(P, t, o)           front-view battle backdrop. o: { kind: 'field'|'cave'|'night'|'castle', horizon: 260 }
//    RP.fx(P, kind, x, y, t, t0, o) slash, sparkle, heal, magic, hit, zzz, poof (one-shot effects starting at t0)
//
// ── UI (on U, screen px; everything snaps to the 4 px pixel grid) ──
//    RP.win(U, x, y, w, h, o)       blue gradient window, white bevel border (top-left corner x, y). o: { open: 0..1, col: 'blue'|'red'|
//                                   'green'|'dark', title (a name tab on top) }
//    RP.text(U, str, x, y, size, col, o)  pixel text (VT323) with a hard shadow. size multiple of 16 reads best (48, 64, 80, 96).
//                                   o: { align, chars (typewriter count), shadow: true } → width
//    RP.type(str, t, t0, cps) typewriter substring · RP.measure(str, size)
//    RP.hand(U, x, y, t)            pointing-hand cursor (bobs) pointing right, tip at x, y
//    RP.menu(U, x, y, w, items, sel, t, o)  window with a list and the hand on items[sel]. o: { size: 64, open, title, gap }
//    RP.bar(U, x, y, w, v, max, o)  HP-style bar with label and numbers. o: { label: 'HP', col, h: 28, numbers: true, size: 48 }
//    RP.dmg(U, value, x, y, t, t0, o) bouncing damage / heal number. o: { col, size: 96, prefix }
//    RP.item(U, kind, x, y, s)      a prop drawn on the screen at scale s (4 = world size) e.g. inside a window
//    RP.banner(U, str, y, t, t0, o)  sliding banner ("LEVEL UP!", "ITEM GET"). o: { col, size: 96, t1 }
//    RP.slot(U, x, y, w, o)         save-slot card. o: { n, name, level, time, place, sel, flash: 0..1, sprite: true }
//
// ── TIME ── RP.blink(t, hz) · RP.pop(t, t0) spring · RP.prog(t, t0, dur) · RP.count(t, t0, dur, a, b) · RP.fmt(1250) '1.250'
//    RP.trans(t, cuts, kind) → stage options for the cut: kind 'mosaic' (pixelate out/in) | 'fade' (dithered black) | 'flash'
//
// ── CAPTIONS ── automatic (stage o.captions !== false): a dialogue window at the top (screen y 150-420) whose text types itself as
//    the words are spoken, a blinking ▼ when the line is done, one key word per phrase in yellow. Phrases ≤ 6 words, never across a cut.
//    Overrides: RP.capEm = { wordIdx: true }, RP.capNoEm, RP.capBreak, RP.capHide = t => bool, RP.capStyle = { size, y, name, col, em,
//    win } (name: a speaker tab, e.g. 'NARRADOR'). RP.phrases() · RP.capBottom(t) → screen y under the dialogue window.
//
// ── PALETTE ── RP.C = { ink, white, yellow, red, green, blue, sky, grass, wood, gold, purple, hp, mp, exp }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const X = window.RP = {};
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

  // ═════════════ 16-bit RPG ═════════════
  const C = X.C = { ink: '#1a1028', white: '#f4f4ff', yellow: '#ffd84a', red: '#e8404a', green: '#58d068', blue: '#3a5ae0', sky: '#7ab8ff', grass: '#58b048', wood: '#a8683a', gold: '#ffc83a', purple: '#8a5ae0', hp: '#58e070', mp: '#4aa8ff', exp: '#ffc83a' };
  preloadFonts('__rpfonts', ['100px VT323']);
  const PW = 270, PHt = 480, SC4 = 4;
  const PC = mk(PW, PHt), P0 = PC.getContext('2d'); P0.imageSmoothingEnabled = false;
  const MO = mk(PW, PHt), mo = MO.getContext('2d');
  X.P = P0;
  const OUT = '#1a1028';
  const font = s => `${s}px VT323, "Fallback", monospace`;

  // ── baking: draw with shapes on a tiny canvas, snap alpha, add a 1 px outline → real pixel art ──
  const BK = new Map();
  function bake(key, w, h, fn, o = {}) {
    let cv = BK.get(key); if (cv) return cv;
    cv = mk(w, h); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; fn(g, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data;
    for (let i = 0; i < d.length; i += 4) d[i + 3] = d[i + 3] > 110 ? 255 : 0;
    if (o.outline !== false) {
      const ol = hex2(o.outline || OUT), src = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] ? 1 : 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i]) continue; if ((x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w])) { d[i * 4] = ol[0]; d[i * 4 + 1] = ol[1]; d[i * 4 + 2] = ol[2]; d[i * 4 + 3] = 255; } }
    }
    g.putImageData(id, 0, 0); BK.set(key, cv); return cv;
  }
  function asc(key, rows, pal) {
    let cv = BK.get(key); if (cv) return cv;
    const w = Math.max(...rows.map(r => r.length)), h = rows.length; cv = mk(w, h); const g = cv.getContext('2d');
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch === '.' || ch === ' ') continue; g.fillStyle = pal[ch] || '#ff00ff'; g.fillRect(x, y, 1, 1); } });
    BK.set(key, cv); return cv;
  }
  const px = (g, x, y, w = 1, h = 1, col) => { if (col) g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const disc = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TWO); g.fill(); };
  const elp = (g, x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TWO); g.fill(); };
  const pg = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); };

  // ── sprites (ASCII pixel art) ──
  const HPAL = { k: OUT, h: '#c8582a', H: '#7a2e1a', s: '#f8cca4', S: '#d8946a', m: '#a8404a', w: '#ffffff', b: '#3a6ad8', B: '#24408a', c: '#d83a3a', C: '#8a1f2a', y: '#ffd23a', p: '#6a4430', f: '#3a2418', v: '#7a4ad8', V: '#4a2a8a', g: '#f4f4f4', G: '#b8b8c8' };
  const LEGS = { a: ['...kbbbkkbbbk...', '...kppk..kppk...', '...kffk..kffk...', '...kkkk..kkkk...'], b: ['...kbbbkkbbbk...', '..kppk....kppk..', '..kffk....kffk..', '..kkkk....kkkk..'] };
  const HERO_D = ['....kkkkkkkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '.khhHhhhhhhhHhk.', '.khHsssssssssHhk', '.khsskssssksshk.', '.khsskssssksshk.', '..ksssssssssSk..', '...kSssmmssSk...', '..kcbbbbbbbbck..', '.kcCbbyybbbbCck.', '.ksCbbbbbbbbCsk.', '.kskbBBBBBBbksk.', '..kkyyyyyyyykk..'];
  const HERO_U = ['....kkkkkkkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhHhhhhHhhk..', '.khhHHhhhhHHhhk.', '.khhhhhhhhhhhhk.', '.khHhhhhhhhhHhk.', '.kHhhhhhhhhhhHk.', '..kHHhhhhhhHHk..', '...kSHHHHHHSk...', '..kcccccccccck..', '.kcCccccccccCck.', '.ksCccccccccCsk.', '.kskcCCCCCCcksk.', '..kkyyyyyyyykk..'];
  const HERO_S = ['....kkkkkkk.....', '...khhhhhhhk....', '..khhhhhhhhhk...', '..khhhhhhhhhhk..', '.khhhhhHsssshk..', '.khhhhHssskssk..', '.khhhhHssskssk..', '..khhhSsssssSk..', '...kkSsssmmsk...', '...kccbbbbbk....', '..kcCcbbyybbk...', '..kcCcbbbbsk....', '..kcCcBBBBbk....', '...kkyyyyyyk....', '....kbbbbbk.....'];
  const LEGS_S = { a: ['....kppkppk.....', '....kffkffk.....', '....kkkkkkk.....'], b: ['...kppk.kppk....', '...kffk.kffk....', '...kkkk.kkkk....'] };
  const SAGE = ['.......kk.......', '......kvvk......', '.....kvvvvk.....', '....kvvVvvvk....', '...kvvvVvvvvk...', '..kkkkkkkkkkkk..', '...ksssssssk....', '...ksksssksk....', '...kgsssssgk....', '...kgggggggk....', '..kvkgggggkvk...', '..kvvkgggkvvk...', '..kvvvkgkvvvk...', '..ksvvvvvvvsk...', '..kVvvvvvvvVk...', '..kVvvvvvvvVk...', '..kVVVVVVVVVk...', '...kkkkkkkkk....'];
  const HAND = ['..kkkk......', '.kwwwwkkkkk.', 'kwwwwwwwwwwk', 'kwwwwkkkkkk.', 'kwwwwwk.....', 'kwwwwkk.....', '.kwwwk......', '..kkk.......'];
  function spriteCanvas(name, o = {}) {
    const pal = Object.assign({}, HPAL, o.pal || {}), pk = JSON.stringify(o.pal || {});
    if (name === 'hero' || name === 'villager') {
      const dir = o.dir || 'down', fr = (o.frame || 0) % 2 ? 'b' : 'a';
      const pal2 = name === 'villager' ? Object.assign({ h: '#3a2a1a', H: '#24180e', b: '#4a9a48', B: '#2a6a2a', c: '#e0a030', C: '#a06a18' }, o.pal || {}) : pal;
      const top = dir === 'up' ? HERO_U : dir === 'down' ? HERO_D : HERO_S, legs = dir === 'up' || dir === 'down' ? LEGS[fr] : LEGS_S[fr];
      return asc(name + dir + fr + pk, top.concat(legs), Object.assign({}, HPAL, pal2));
    }
    if (name === 'sage') return asc('sage' + pk, SAGE, pal);
    if (name === 'cursor') return asc('hand', HAND, { k: '#20203a', w: '#ffffff' });
    return null;
  }
  X.sprite = (P, name, x, y, o = {}) => {
    const cv = spriteCanvas(name, o); if (!cv) return; const s = o.scale || 1, w = cv.width * s, h = cv.height * s;
    const flip = o.flip || o.dir === 'left';
    P.save(); P.globalAlpha *= (o.alpha ?? 1); P.translate(Math.round(x), Math.round(y)); if (flip) P.scale(-1, 1);
    if (o.shadow !== false) { P.fillStyle = 'rgba(10,10,30,0.35)'; P.fillRect(-w / 2 + 2 * s, -2 * s, w - 4 * s, 3 * s); }
    P.drawImage(cv, -Math.round(w / 2), -h, w, h); P.restore();
  };
  X.walk = (t, speed = 6) => Math.floor(t * speed) % 2;
  X.hero = (P, x, y, t, o = {}) => X.sprite(P, 'hero', x, y - (o.moving ? (X.walk(t, 8) ? 1 : 0) : 0), { dir: o.dir || 'down', frame: o.moving ? X.walk(t, 8) : 0, scale: o.scale || 1, pal: o.pal });

  // ── tiles ──
  const T16 = 16;
  function grassTile(v) { return bake('g' + v, 16, 16, g => { g.fillStyle = '#58b048'; g.fillRect(0, 0, 16, 16); const r = prng(v * 31 + 7); g.fillStyle = '#4a9a3e'; for (let i = 0; i < 9; i++) g.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 2, 1); g.fillStyle = '#7ad064'; for (let i = 0; i < 4; i++) { const a = Math.floor(r() * 14), b = Math.floor(r() * 14); g.fillRect(a, b, 1, 2); g.fillRect(a + 2, b + 1, 1, 2); } }, { outline: false }); }
  function flowerTile(v) { return bake('fl' + v, 16, 16, g => { g.drawImage(grassTile(v), 0, 0); const r = prng(v * 13 + 3); for (let i = 0; i < 3; i++) { const a = 2 + Math.floor(r() * 11), b = 2 + Math.floor(r() * 11), col = ['#ff6a8a', '#ffe060', '#ffffff'][i % 3]; g.fillStyle = col; g.fillRect(a, b - 1, 1, 1); g.fillRect(a - 1, b, 3, 1); g.fillRect(a, b + 1, 1, 1); g.fillStyle = '#ffd040'; g.fillRect(a, b, 1, 1); } }, { outline: false }); }
  function tallTile(v) { return bake('tg' + v, 16, 16, g => { g.drawImage(grassTile(v), 0, 0); g.fillStyle = '#3a8a32'; for (let i = 0; i < 4; i++) { const a = 1 + i * 4, b = 4 + (i % 2) * 3; g.fillRect(a, b, 1, 7); g.fillRect(a + 1, b + 2, 1, 5); g.fillRect(a + 2, b + 1, 1, 6); } g.fillStyle = '#8ae070'; for (let i = 0; i < 4; i++) g.fillRect(2 + i * 4, 5 + (i % 2) * 3, 1, 2); }, { outline: false }); }
  function pathTile(v) { return bake('p' + v, 16, 16, g => { g.fillStyle = '#d8b070'; g.fillRect(0, 0, 16, 16); const r = prng(v * 17 + 1); g.fillStyle = '#c09858'; for (let i = 0; i < 7; i++) g.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 2, 1); g.fillStyle = '#ecd098'; for (let i = 0; i < 4; i++) g.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 1, 1); }, { outline: false }); }
  function sandTile(v) { return bake('sd' + v, 16, 16, g => { g.fillStyle = '#f0d890'; g.fillRect(0, 0, 16, 16); const r = prng(v * 5 + 9); g.fillStyle = '#d8bc70'; for (let i = 0; i < 6; i++) g.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 1, 1); }, { outline: false }); }
  function stoneTile(v) { return bake('st' + v, 16, 16, g => { g.fillStyle = '#9a98b0'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#7a7890'; g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(7 + (v % 2) * 2, 0, 1, 7); g.fillRect(3 + (v % 3), 8, 1, 7); g.fillStyle = '#b8b6cc'; g.fillRect(1, 1, 5, 1); g.fillRect(9, 9, 5, 1); }, { outline: false }); }
  function woodTile(v) { return bake('wd' + v, 16, 16, g => { g.fillStyle = '#b8783e'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#8a542a'; for (let y = 3; y < 16; y += 4) g.fillRect(0, y, 16, 1); g.fillRect((v * 5) % 16, 0, 1, 3); g.fillRect((v * 7 + 4) % 16, 4, 1, 3); g.fillStyle = '#d0904e'; g.fillRect(2, 1, 4, 1); g.fillRect(9, 9, 4, 1); }, { outline: false }); }
  function waterTile(f) { return bake('wa' + f, 16, 16, g => { g.fillStyle = '#3a78d8'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#2a5ab8'; g.fillRect(0, 12, 16, 4); g.fillStyle = '#8ac8ff'; for (let i = 0; i < 3; i++) { const yy = (i * 5 + f) % 16, xx = (i * 6 + f * 2) % 16; g.fillRect(xx, yy, 4, 1); g.fillRect(xx + 1, yy - 1 < 0 ? 15 : yy - 1, 2, 1); } }, { outline: false }); }
  const GROUND = { '.': grassTile, ',': flowerTile, '"': tallTile, '=': pathTile, ':': sandTile, '#': stoneTile, '_': woodTile };

  // ── props (baked) ──
  const PROP = {
    tree: () => bake('tree', 32, 40, g => { g.fillStyle = '#6a3e1e'; g.fillRect(13, 26, 6, 13); g.fillStyle = '#4a2a12'; g.fillRect(17, 26, 2, 13); disc(g, 16, 16, 14, '#2a7a32'); disc(g, 9, 20, 8, '#2a7a32'); disc(g, 23, 20, 8, '#2a7a32'); disc(g, 15, 13, 10, '#3a9a3e'); disc(g, 10, 17, 6, '#3a9a3e'); disc(g, 13, 9, 6, '#58b848'); disc(g, 20, 12, 5, '#58b848'); px(g, 11, 6, 3, 2, '#8ad870'); px(g, 19, 9, 2, 2, '#8ad870'); px(g, 8, 14, 2, 1, '#8ad870'); }),
    bush: () => bake('bush', 18, 14, g => { disc(g, 6, 8, 5, '#2a7a32'); disc(g, 12, 8, 5, '#2a7a32'); disc(g, 9, 6, 5, '#3a9a3e'); px(g, 6, 3, 2, 1, '#8ad870'); px(g, 11, 4, 2, 1, '#8ad870'); px(g, 7, 8, 1, 1, '#ff5a6a'); px(g, 12, 7, 1, 1, '#ff5a6a'); }),
    rock: () => bake('rock', 16, 13, g => { elp(g, 8, 7, 7, 5, '#7a7890'); elp(g, 7, 6, 5, 3.5, '#9a98b0'); px(g, 5, 4, 3, 1, '#c8c6dc'); }),
    sign: () => bake('sign', 14, 16, g => { px(g, 6, 8, 2, 8, '#6a3e1e'); px(g, 1, 1, 12, 8, '#c08850'); px(g, 1, 7, 12, 2, '#8a5a2a'); px(g, 3, 3, 8, 1, '#5a3a1a'); px(g, 3, 5, 6, 1, '#5a3a1a'); }),
    chest: () => bake('chest', 16, 14, g => { px(g, 1, 3, 14, 10, '#a8602a'); px(g, 1, 3, 14, 4, '#c87a3a'); px(g, 1, 7, 14, 1, '#6a3a1a'); px(g, 1, 3, 1, 10, '#ffc83a'); px(g, 14, 3, 1, 10, '#ffc83a'); px(g, 7, 6, 2, 3, '#ffe070'); px(g, 2, 4, 5, 1, '#e8a060'); }),
    chestOpen: () => bake('chestO', 16, 16, g => { px(g, 1, 6, 14, 9, '#a8602a'); px(g, 2, 7, 12, 3, '#3a1a0a'); px(g, 1, 1, 14, 5, '#c87a3a'); px(g, 1, 1, 14, 1, '#e8a060'); px(g, 1, 6, 1, 9, '#ffc83a'); px(g, 14, 6, 1, 9, '#ffc83a'); px(g, 4, 7, 3, 2, '#ffe070'); px(g, 9, 7, 2, 2, '#ffe070'); }),
    house: lit => bake('house' + (lit ? 'L' : ''), 48, 54, g => { pg(g, [[0, 24], [24, 2], [48, 24]], '#c83a3a'); pg(g, [[4, 24], [24, 6], [24, 24]], '#e05a4a'); for (let y = 10; y < 24; y += 4) px(g, 24 - (y - 2), y, 2 * (y - 2), 1, '#8a2020'); px(g, 4, 24, 40, 28, '#f0dcb0'); px(g, 4, 24, 40, 3, '#c8a878'); px(g, 4, 24, 2, 28, '#8a5a30'); px(g, 42, 24, 2, 28, '#8a5a30'); px(g, 20, 36, 9, 16, '#7a4420'); px(g, 21, 37, 7, 15, '#9a5a2a'); px(g, 26, 44, 1, 2, '#ffd23a'); for (const wx of [8, 32]) { px(g, wx, 32, 8, 8, lit ? '#ffe070' : '#5a7ab8'); px(g, wx + 3, 32, 2, 8, '#8a5a30'); px(g, wx, 35, 8, 2, '#8a5a30'); } px(g, 34, 8, 5, 10, '#8a8090'); px(g, 33, 6, 7, 2, '#6a6070'); }),
    inn: lit => bake('inn' + (lit ? 'L' : ''), 48, 54, g => { g.drawImage(PROP.house(lit), 0, 0); px(g, 30, 26, 14, 8, '#5a3a1a'); px(g, 31, 27, 12, 6, '#e8c890'); px(g, 33, 29, 8, 3, '#d84a4a'); px(g, 33, 28, 3, 2, '#ffffff'); pg(g, [[0, 24], [24, 2], [48, 24]], '#3a5ac8'); pg(g, [[4, 24], [24, 6], [24, 24]], '#5a7ae0'); for (let y = 10; y < 24; y += 4) px(g, 24 - (y - 2), y, 2 * (y - 2), 1, '#24308a'); }),
    crystal: f => bake('cry' + f, 18, 28, g => { const w = [8, 6, 2.5, 6][f % 4], cx = 9; pg(g, [[cx, 1], [cx + w, 11], [cx, 26], [cx - w, 11]], '#3ac8f0'); pg(g, [[cx, 1], [cx + w * 0.4, 11], [cx, 26], [cx - w * 0.5, 11]], '#8ae8ff'); px(g, cx - 1, 5, 1, 4, '#ffffff'); pg(g, [[cx - w, 11], [cx + w, 11], [cx, 26]], 'rgba(20,100,200,0.0)'); px(g, cx - w + 1, 12, Math.max(1, w * 2 - 2), 1, '#1a8ad0'); }),
    lamp: () => bake('lamp', 10, 30, g => { px(g, 4, 8, 2, 21, '#3a3a4a'); px(g, 2, 28, 6, 2, '#3a3a4a'); px(g, 1, 1, 8, 7, '#3a3a4a'); px(g, 2, 2, 6, 5, '#ffe070'); }),
    fence: () => bake('fence', 16, 14, g => { px(g, 0, 4, 16, 2, '#c08850'); px(g, 0, 9, 16, 2, '#c08850'); px(g, 2, 1, 3, 13, '#d8a060'); px(g, 11, 1, 3, 13, '#d8a060'); }),
    wall: () => bake('wall', 16, 20, g => { px(g, 0, 0, 16, 20, '#8a88a0'); px(g, 0, 0, 16, 4, '#aaa8c0'); px(g, 0, 9, 16, 1, '#6a6880'); px(g, 0, 14, 16, 1, '#6a6880'); px(g, 5, 4, 1, 5, '#6a6880'); px(g, 11, 10, 1, 4, '#6a6880'); }),
    bed: () => bake('bed', 28, 22, g => { px(g, 1, 2, 26, 18, '#8a542a'); px(g, 3, 4, 22, 14, '#f4f4ff'); px(g, 3, 4, 22, 5, '#ffffff'); px(g, 3, 9, 22, 9, '#d84a5a'); px(g, 3, 9, 22, 1, '#a8303a'); px(g, 1, 0, 26, 3, '#6a3a1a'); }),
    potion: () => bake('potion', 12, 16, g => { px(g, 4, 0, 4, 3, '#a8683a'); px(g, 4, 3, 4, 2, '#d0e8ff'); elp(g, 6, 10, 5, 5, '#d0e8ff'); elp(g, 6, 11, 4, 3.5, '#e8404a'); px(g, 3, 8, 2, 2, '#ffffff'); }),
    sword: () => bake('sword', 8, 18, g => { px(g, 3, 0, 2, 12, '#d8e0f0'); px(g, 3, 0, 1, 12, '#ffffff'); px(g, 0, 11, 8, 2, '#ffc83a'); px(g, 3, 13, 2, 4, '#7a4420'); px(g, 2, 16, 4, 2, '#ffc83a'); }),
    shield: () => bake('shield', 14, 16, g => { pg(g, [[1, 1], [13, 1], [13, 8], [7, 15], [1, 8]], '#3a5ae0'); pg(g, [[3, 3], [11, 3], [11, 8], [7, 12], [3, 8]], '#5a7af0'); px(g, 6, 3, 2, 9, '#ffc83a'); px(g, 3, 6, 8, 2, '#ffc83a'); }),
    scroll: () => bake('scroll', 16, 14, g => { px(g, 2, 2, 12, 10, '#f0dcb0'); px(g, 0, 1, 3, 12, '#c8a878'); px(g, 13, 1, 3, 12, '#c8a878'); px(g, 4, 4, 8, 1, '#8a6a4a'); px(g, 4, 7, 6, 1, '#8a6a4a'); px(g, 4, 9, 7, 1, '#8a6a4a'); }),
    key: () => bake('key', 16, 10, g => { disc(g, 4, 5, 4, '#ffc83a'); px(g, 3, 4, 2, 2, '#1a1028'); px(g, 7, 4, 8, 2, '#ffc83a'); px(g, 12, 6, 2, 3, '#ffc83a'); px(g, 9, 6, 2, 2, '#ffc83a'); }),
    gem: () => bake('gem', 14, 14, g => { pg(g, [[3, 1], [11, 1], [13, 5], [7, 13], [1, 5]], '#e83a8a'); pg(g, [[3, 1], [7, 1], [7, 13], [1, 5]], '#ff7ab8'); px(g, 3, 3, 2, 1, '#ffffff'); }),
    coin: () => bake('coin', 12, 12, g => { disc(g, 6, 6, 5.5, '#ffc83a'); disc(g, 6, 6, 3.5, '#ffe070'); px(g, 5, 3, 2, 6, '#c89020'); }),
    heart: () => bake('heart', 14, 13, g => { disc(g, 4, 4, 3.6, '#e8404a'); disc(g, 10, 4, 3.6, '#e8404a'); pg(g, [[0.6, 5], [13.4, 5], [7, 12]], '#e8404a'); px(g, 3, 2, 2, 2, '#ff9aa0'); }),
    star: () => bake('starI', 14, 14, g => { const p = []; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * DEG, r = i % 2 ? 2.8 : 6.6; p.push([7 + Math.cos(a) * r, 7.4 + Math.sin(a) * r]); } pg(g, p, '#ffd84a'); px(g, 6, 4, 1, 3, '#ffffff'); }),
    book: () => bake('book', 16, 14, g => { px(g, 1, 1, 14, 12, '#3a5ae0'); px(g, 3, 1, 12, 10, '#f4f4ff'); px(g, 1, 1, 3, 12, '#24408a'); px(g, 6, 4, 7, 1, '#8a8aa8'); px(g, 6, 7, 6, 1, '#8a8aa8'); }),
    clock: () => bake('clockI', 14, 14, g => { disc(g, 7, 7, 6.5, '#ffc83a'); disc(g, 7, 7, 5, '#f4f4ff'); px(g, 7, 3, 1, 4, '#1a1028'); px(g, 7, 7, 3, 1, '#1a1028'); }),
  };
  X.prop = (P, kind, x, y, t = 0, o = {}) => {
    let cv; if (kind === 'crystal') cv = PROP.crystal(Math.floor(t * 8)); else if (kind === 'house' || kind === 'inn') cv = PROP[kind](!!o.lit); else cv = PROP[kind] && PROP[kind]();
    if (!cv) { console.warn('rpg prop? ' + kind); return; }
    const s = o.scale || 1, bob = kind === 'crystal' ? Math.round(Math.sin(t * 3) * 2) : 0;
    P.save(); P.globalAlpha *= (o.alpha ?? 1); P.translate(Math.round(x), Math.round(y + bob)); if (o.flip) P.scale(-1, 1);
    if (o.shadow) { P.fillStyle = 'rgba(10,10,30,0.3)'; P.fillRect(-cv.width * s / 2 + 2, -2 - bob, cv.width * s - 4, 3); }
    P.drawImage(cv, -Math.round(cv.width * s / 2), -cv.height * s, cv.width * s, cv.height * s); P.restore();
    if (kind === 'crystal' && o.glow !== false) LIGHTS.push([x, y - 14 + bob, 34, '#6ae0ff', 0.55 + 0.2 * Math.sin(t * 5)]);
    if (kind === 'lamp' && o.lit !== false) LIGHTS.push([x, y - 26, 30, '#ffe080', 0.6]);
  };

  // ── monsters (baked frames) ──
  const MON = {
    bat: f => bake('bat' + f, 30, 22, g => { const wing = f ? [[11, 11], [2, 17], [6, 14], [3, 20], [12, 15]] : [[11, 10], [1, 2], [4, 8], [0, 12], [11, 14]]; pg(g, wing, '#3a2a6a'); pg(g, wing.map(([a, b]) => [30 - a, b]), '#3a2a6a'); elp(g, 15, 12, 6, 6, '#5a3a9a'); pg(g, [[10, 8], [11, 2], [14, 7]], '#5a3a9a'); pg(g, [[20, 8], [19, 2], [16, 7]], '#5a3a9a'); px(g, 12, 10, 2, 2, '#ff3a3a'); px(g, 17, 10, 2, 2, '#ff3a3a'); px(g, 13, 15, 1, 2, '#ffffff'); px(g, 16, 15, 1, 2, '#ffffff'); px(g, 12, 8, 2, 1, '#8a6ad0'); }),
    mushroom: f => bake('mush' + f, 28, 30, g => { const b = f ? 1 : 0; px(g, 7, 26 - b, 5, 3, '#6a3a1a'); px(g, 16, 26 + b - 1, 5, 3, '#6a3a1a'); px(g, 8, 14, 12, 13, '#f0d8b0'); px(g, 8, 23, 12, 4, '#d0b088'); elp(g, 14, 11, 13, 9, '#c82a3a'); elp(g, 14, 9, 11, 6, '#e84a4a'); disc(g, 8, 8, 2.4, '#ffffff'); disc(g, 17, 6, 2, '#ffffff'); disc(g, 21, 11, 1.6, '#ffffff'); px(g, 10, 17, 2, 3, '#1a1028'); px(g, 16, 17, 2, 3, '#1a1028'); px(g, 9, 16, 3, 1, '#1a1028'); px(g, 16, 16, 3, 1, '#1a1028'); px(g, 12, 22, 4, 1, '#1a1028'); }),
    golem: f => bake('golem' + f, 40, 42, g => { const b = f ? 1 : 0; elp(g, 20, 26 + b, 13, 12, '#7a788e'); elp(g, 19, 24 + b, 10, 9, '#9a98b0'); elp(g, 20, 11, 9, 8, '#7a788e'); elp(g, 19, 9, 7, 5, '#9a98b0'); elp(g, 6, 24 - b, 6, 8, '#7a788e'); elp(g, 34, 24 - b, 6, 8, '#7a788e'); elp(g, 6, 22 - b, 4, 5, '#9a98b0'); elp(g, 34, 22 - b, 4, 5, '#9a98b0'); px(g, 12, 37, 6, 5, '#6a687e'); px(g, 23, 37, 6, 5, '#6a687e'); px(g, 15, 10, 3, 2, '#5af0ff'); px(g, 22, 10, 3, 2, '#5af0ff'); px(g, 13, 18 + b, 5, 2, '#58a048'); px(g, 25, 28 + b, 4, 2, '#58a048'); px(g, 15, 5, 4, 1, '#c8c6dc'); }),
    ghost: f => bake('ghost' + f, 26, 30, g => { disc(g, 13, 11, 10, '#e8f0ff'); px(g, 3, 11, 20, 12, '#e8f0ff'); for (let i = 0; i < 4; i++) disc(g, 5.5 + i * 5 + (f ? 2 : 0), 23, 2.8, '#e8f0ff'); elp(g, 9, 11, 2, 3, '#1a1028'); elp(g, 17, 11, 2, 3, '#1a1028'); px(g, 6, 15, 2, 1, '#ffa0c0'); px(g, 18, 15, 2, 1, '#ffa0c0'); elp(g, 13, 17, 2, 1.5, '#1a1028'); px(g, 7, 4, 4, 2, '#ffffff'); }),
    wisp: f => bake('wisp' + f, 14, 18, g => { pg(g, [[7, 0 + f], [12, 9], [11, 14], [7, 17], [3, 14], [2, 9]], '#4aa8ff'); pg(g, [[7, 5 + f], [10, 11], [7, 15], [4, 11]], '#aae0ff'); px(g, 5, 10, 1, 2, '#1a1028'); px(g, 8, 10, 1, 2, '#1a1028'); }),
    shadow: f => bake('shadow' + f, 64, 64, g => { const b = f ? 1 : 0; pg(g, [[18, 12], [12, 0], [24, 10]], '#e0d8c8'); pg(g, [[46, 12], [52, 0], [40, 10]], '#e0d8c8'); elp(g, 32, 30, 24, 22, '#2a1840'); elp(g, 30, 26, 19, 15, '#3e2660'); for (let i = 0; i < 7; i++) pg(g, [[10 + i * 7, 46], [13 + i * 7 + (i % 2 ? b : -b), 60 - (i % 3) * 3], [17 + i * 7, 46]], i % 2 ? '#5a2aa8' : '#2a1840'); pg(g, [[18, 22], [28, 26], [18, 28]], '#ffe040'); pg(g, [[46, 22], [36, 26], [46, 28]], '#ffe040'); px(g, 21, 24, 2, 2, '#1a1028'); px(g, 41, 24, 2, 2, '#1a1028'); pg(g, [[22, 36], [26, 40], [30, 36], [34, 40], [38, 36], [42, 40], [42, 42], [22, 42]], '#1a0a2a'); px(g, 25, 38, 2, 3, '#ffffff'); px(g, 37, 38, 2, 3, '#ffffff'); elp(g, 7, 34 + b, 6, 9, '#2a1840'); elp(g, 57, 34 + b, 6, 9, '#2a1840'); }),
  };
  X.monster = (P, kind, x, y, t, o = {}) => {
    const fr = Math.floor(t * (kind === 'bat' ? 8 : 3)) % 2, cv = MON[kind] && MON[kind](fr); if (!cv) { console.warn('rpg monster? ' + kind); return; }
    const s = o.scale || 1, hit = o.hit || 0, fade = o.fade || 0, bob = kind === 'bat' || kind === 'ghost' || kind === 'wisp' ? Math.round(Math.sin(t * 4) * 3) : Math.round(Math.sin(t * 2.6) * 1.6);
    const sx = hit > 0 ? Math.round(Math.sin(t * 90) * 3 * hit) : 0;
    P.save(); P.translate(Math.round(x + sx), Math.round(y + bob)); if (o.flip) P.scale(-1, 1);
    P.fillStyle = 'rgba(10,10,30,0.35)'; P.fillRect(-cv.width * s * 0.35, -bob - 2, cv.width * s * 0.7, 3);
    if (fade > 0) { const dc = ditherCanvas(cv, fade); P.drawImage(dc, -Math.round(cv.width * s / 2), -cv.height * s, cv.width * s, cv.height * s); }
    else P.drawImage(cv, -Math.round(cv.width * s / 2), -cv.height * s, cv.width * s, cv.height * s);
    if (hit > 0.5) { P.globalCompositeOperation = 'source-atop'; }
    P.restore();
    if (hit > 0.4) { const wc = whiteCanvas(cv); P.save(); P.translate(Math.round(x + sx), Math.round(y + bob)); if (o.flip) P.scale(-1, 1); P.globalAlpha = Math.min(1, (hit - 0.4) * 2); P.drawImage(wc, -Math.round(cv.width * s / 2), -cv.height * s, cv.width * s, cv.height * s); P.restore(); }
  };
  const WC = new Map();
  function whiteCanvas(cv) { let w = WC.get(cv); if (w) return w; w = mk(cv.width, cv.height); const g = w.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w.width, w.height); WC.set(cv, w); return w; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DC = mk(80, 80), dcx = DC.getContext('2d');
  function ditherCanvas(cv, k) { DC.width = cv.width; DC.height = cv.height; dcx.drawImage(cv, 0, 0); const lv = Math.floor(cl01(k) * 16); dcx.globalCompositeOperation = 'destination-out'; dcx.fillStyle = '#000'; for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (BAYER[(y % 4) * 4 + (x % 4)] < lv) dcx.fillRect(x, y, 1, 1); dcx.globalCompositeOperation = 'source-over'; return DC; }

  // ── the tile map ──
  let LIGHTS = [];
  const OBJ = { T: 'tree', b: 'bush', r: 'rock', s: 'sign', c: 'chest', C: 'chestOpen', x: 'crystal', H: 'house', I: 'inn', f: 'fence', w: 'wall', L: 'lamp' };
  X.map = (P, rows, camX = 0, camY = 0, t = 0, o = {}) => {
    const cx = Math.round(camX), cy = Math.round(camY), wf = Math.floor(t * 4) % 16;
    const c0 = Math.max(0, Math.floor(cx / T16) - 1), r0 = Math.max(0, Math.floor(cy / T16) - 1), c1 = c0 + Math.ceil(PW / T16) + 3, r1 = r0 + Math.ceil(PHt / T16) + 4;
    const at = (c, r) => (rows[r] || '')[c] || '.';
    const isW = (c, r) => at(c, r) === '~';
    const objs = [];
    for (let r = r0; r < Math.min(rows.length, r1); r++) for (let c = c0; c < c1; c++) {
      const ch = at(c, r), x = c * T16 - cx, y = r * T16 - cy, v = Math.floor(hs(c * 7.1 + r * 13.3) * 4);
      if (ch === '~') {
        P.drawImage(waterTile(wf), x, y);
        if (!isW(c, r - 1)) { P.fillStyle = '#e8f4ff'; P.fillRect(x, y, 16, 2); P.fillStyle = '#f0d890'; P.fillRect(x, y - 1, 16, 1); }
        if (!isW(c - 1, r)) { P.fillStyle = '#c8e4ff'; P.fillRect(x, y, 2, 16); } if (!isW(c + 1, r)) { P.fillStyle = '#c8e4ff'; P.fillRect(x + 14, y, 2, 16); }
        continue;
      }
      const gnd = GROUND[ch] || (ch === 'H' || ch === 'I' || ch === 'f' || ch === 'w' ? null : grassTile);
      P.drawImage((gnd || grassTile)(v), x, y);
      if (OBJ[ch]) objs.push([y + 16, ch, x, y]);
    }
    for (const e of (o.extra || [])) objs.push([e[0] - cy, null, 0, 0, e[1]]);
    objs.sort((a, b) => a[0] - b[0]);
    for (const [yy, ch, x, y, fn] of objs) {
      if (fn) { fn(P); continue; }
      const k = OBJ[ch];
      if (k === 'house' || k === 'inn') { X.prop(P, k, x + 24, y + 16, t, { lit: o.lit ?? true }); if (o.lit !== false) LIGHTS.push([x + 12, y - 12, 22, '#ffd070', 0.5], [x + 36, y - 12, 22, '#ffd070', 0.5]); }
      else if (k === 'fence' || k === 'wall') X.prop(P, k, x + 8, y + 16, t);
      else X.prop(P, k, x + 8, y + 16, t, { shadow: k !== 'crystal' });
    }
    return { tile: (c, r) => [c * T16 + 8 - cx, r * T16 + 8 - cy], at };
  };

  // ── battle backdrop ──
  X.battleBg = (P, t, o = {}) => {
    const kind = o.kind || 'field', hz = o.horizon ?? 250;
    const skies = { field: ['#3a68d8', '#5a88e8', '#7aa8f0', '#9ac8f8', '#c0e0ff'], night: ['#0a0a30', '#141848', '#1e2a60', '#2a3a78', '#3a4a90'], cave: ['#120a1e', '#1a1028', '#241632', '#2e1c3c', '#3a2448'], castle: ['#2a1030', '#4a1a40', '#7a2a48', '#b04a48', '#e07a50'] }[kind] || [];
    const bh = hz / skies.length; skies.forEach((c, i) => { P.fillStyle = c; P.fillRect(0, Math.floor(i * bh), PW, Math.ceil(bh) + 1); });
    if (kind === 'night') { const r = prng(9); P.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const a = r(), b = r(); if ((Math.floor(t * 2 + i) % 7)) P.fillRect(Math.floor(a * PW), Math.floor(b * hz * 0.8), 1, 1); } P.fillStyle = '#f4f0c8'; P.beginPath(); P.arc(210, 60, 16, 0, TWO); P.fill(); }
    if (kind === 'field' || kind === 'castle') { P.fillStyle = 'rgba(255,255,255,0.85)'; const cl = (x, y, s) => { P.fillRect(x, y, 28 * s, 6 * s); P.fillRect(x + 6 * s, y - 4 * s, 14 * s, 6 * s); }; cl(((t * 4) % 340) - 60, 50, 1); cl(((t * 3 + 170) % 340) - 60, 90, 0.8); }
    const mcol = kind === 'cave' ? ['#3a2a50', '#2a1c3c'] : kind === 'night' ? ['#28305a', '#1a2040'] : ['#6a88b8', '#4a6a9a'];
    for (let L = 0; L < 2; L++) { P.fillStyle = mcol[L]; P.beginPath(); P.moveTo(0, hz); for (let x = 0; x <= PW; x += 6) P.lineTo(x, hz - 10 - L * -10 - Math.abs(Math.sin(x * 0.03 + L * 2)) * (40 - L * 16) - Math.abs(Math.sin(x * 0.11 + L)) * 10); P.lineTo(PW, hz); P.fill(); }
    const gcols = kind === 'cave' ? ['#3a2e48', '#30263e', '#282034'] : kind === 'night' ? ['#2a5a3a', '#244e32', '#1e422a'] : kind === 'castle' ? ['#7a6a7a', '#6a5a6a', '#5a4a5a'] : ['#68c058', '#58b048', '#4aa03e'];
    for (let y = hz, i = 0; y < PHt; i++) { const hh = 4 + i * 3; P.fillStyle = gcols[i % 3]; P.fillRect(0, y, PW, hh); y += hh; }
    if (kind === 'castle') { P.fillStyle = '#3a2a3a'; for (let x = 0; x < PW; x += 30) { P.fillRect(x, hz - 70, 22, 70); P.fillRect(x - 2, hz - 78, 6, 8); P.fillRect(x + 8, hz - 78, 6, 8); P.fillRect(x + 18, hz - 78, 6, 8); } }
  };

  // ── one-shot effects (pixel units) ──
  X.fx = (P, kind, x, y, t, t0, o = {}) => {
    const dt = t - t0; if (dt < 0) return;
    const col = o.col;
    if (kind === 'slash') { if (dt > 0.3) return; const u = dt / 0.3; P.fillStyle = col || '#ffffff'; for (let k = 0; k < 3; k++) { const n = Math.floor(30 * Math.min(1, u * 2.2 - k * 0.25)); for (let i = 0; i < n; i++) P.fillRect(Math.round(x - 20 + i * 1.4 + k * 6), Math.round(y - 22 + i * 1.5 - k * 4), 2, 2); } return; }
    if (kind === 'hit') { if (dt > 0.25) return; const r = 4 + dt * 60; P.fillStyle = col || '#ffe060'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); } P.fillRect(x - 2, y - 2, 4, 4); return; }
    if (kind === 'sparkle') { const n = o.n ?? 6; for (let i = 0; i < n; i++) { const ph = (dt * 1.6 + i / n) % 1, a = i * 2.4, r = 6 + ph * 18, s = ph < 0.5 ? 2 : 1; P.fillStyle = i % 2 ? '#ffffff' : (col || '#ffe060'); const sx = Math.round(x + Math.cos(a) * r), sy = Math.round(y + Math.sin(a) * r - ph * 8); P.fillRect(sx - s, sy, s * 2 + 1, 1); P.fillRect(sx, sy - s, 1, s * 2 + 1); } return; }
    if (kind === 'heal') { for (let i = 0; i < 6; i++) { const ph = (dt * 0.9 + i / 6) % 1; if (dt < i * 0.1) continue; const sx = Math.round(x - 14 + (i * 11) % 28), sy = Math.round(y - ph * 30); P.fillStyle = col || '#7aff8a'; P.globalAlpha = 1 - ph; P.fillRect(sx - 2, sy, 5, 1); P.fillRect(sx, sy - 2, 1, 5); P.globalAlpha = 1; } return; }
    if (kind === 'magic') { const r = Math.min(30, dt * 80); for (let i = 0; i < 16; i++) { const a = i / 16 * TWO + dt * 3; P.fillStyle = i % 2 ? '#ffffff' : (col || '#aa7aff'); P.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.45), 2, 2); } return; }
    if (kind === 'zzz') { for (let i = 0; i < 3; i++) { const ph = (dt * 0.7 + i / 3) % 1, sx = Math.round(x + ph * 14 + Math.sin(ph * 6) * 3), sy = Math.round(y - ph * 28), s = 3 + i; P.globalAlpha = 1 - ph; P.fillStyle = col || '#ffffff'; P.fillRect(sx, sy, s, 1); P.fillRect(sx, sy + s - 1, s, 1); for (let k = 0; k < s; k++) P.fillRect(sx + s - 1 - k, sy + k, 1, 1); P.globalAlpha = 1; } return; }
    if (kind === 'poof') { if (dt > 0.6) return; const u = dt / 0.6; for (let i = 0; i < 6; i++) { const a = i / 6 * TWO, r = 4 + u * 16; P.fillStyle = `rgba(240,240,255,${1 - u})`; P.beginPath(); P.arc(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.6), 5 * (1 - u * 0.5), 0, TWO); P.fill(); } return; }
  };

  // ═════════════ UI (screen px, 4 px grid) ═════════════
  const snap = v => Math.round(v / 4) * 4;
  const WINC = { blue: ['#3848d8', '#2a38c0', '#2030a8', '#182890', '#122078', '#0c1860'], red: ['#c83848', '#b02a3a', '#98202e', '#801826', '#68121e', '#500c16'], green: ['#2a9a58', '#22884c', '#1c7640', '#166434', '#105228', '#0a401e'], dark: ['#2a2a3e', '#24243a', '#1e1e34', '#18182e', '#121228', '#0c0c22'] };
  X.win = (U, x, y, w, h, o = {}) => {
    const op = o.open == null ? 1 : oc(o.open); if (op <= 0.01) return;
    const hh = Math.max(24, snap(h * op)); x = snap(x); y = snap(y + (h - hh) / 2); w = snap(w);
    const cols = WINC[o.col || 'blue'];
    U.save(); U.globalAlpha *= (o.alpha ?? 1);
    // body: stepped gradient bands
    const n = cols.length, bh = hh / n; cols.forEach((c, i) => { U.fillStyle = c; U.fillRect(x + 8, y + 8 + Math.floor(i * (hh - 16) / n), w - 16, Math.ceil((hh - 16) / n) + 1); });
    // bevel border (pixel-rounded corners)
    U.fillStyle = '#0a0a20'; U.fillRect(x + 8, y, w - 16, 4); U.fillRect(x + 8, y + hh - 4, w - 16, 4); U.fillRect(x, y + 8, 4, hh - 16); U.fillRect(x + w - 4, y + 8, 4, hh - 16); U.fillRect(x + 4, y + 4, 4, 4); U.fillRect(x + w - 8, y + 4, 4, 4); U.fillRect(x + 4, y + hh - 8, 4, 4); U.fillRect(x + w - 8, y + hh - 8, 4, 4);
    U.fillStyle = '#f4f4ff'; U.fillRect(x + 8, y + 4, w - 16, 4); U.fillRect(x + 4, y + 8, 4, hh - 16); U.fillRect(x + 8, y + hh - 8, w - 16, 4); U.fillRect(x + w - 8, y + 8, 4, hh - 16);
    U.fillStyle = '#a0a8d0'; U.fillRect(x + 8, y + 8, w - 16, 4); U.fillRect(x + 8, y + 8, 4, hh - 16); U.fillStyle = '#6a70a0'; U.fillRect(x + 8, y + hh - 12, w - 16, 4); U.fillRect(x + w - 12, y + 8, 4, hh - 16);
    U.restore();
    if (o.title && op > 0.7) { const tw = snap(X.measure(o.title, 48) + 40); X.win(U, x + 24, y - 44, tw, 64, { col: o.col === 'blue' || !o.col ? 'dark' : o.col }); X.text(U, o.title, x + 44, y - 12, 48, C.yellow, { align: 'left' }); }
  };
  X.measure = (str, size) => { P0.save(); P0.setTransform(1, 0, 0, 1, 0, 0); P0.font = font(size); const w = P0.measureText(String(str)).width; P0.restore(); return w; };
  X.fit = (str, max, width) => Math.max(16, Math.min(max, Math.floor(100 * width / Math.max(1, X.measure(String(str), 100)))));
  X.text = (U, str, x, y, size = 64, col = C.white, o = {}) => {
    const s = o.chars != null ? String(str).slice(0, Math.max(0, o.chars)) : String(str); const full = X.measure(String(str), size);
    if (!s) return full; const al = o.align || 'left', x0 = snap(al === 'center' ? x - full / 2 : al === 'right' ? x - full : x);
    U.save(); U.font = font(size); U.textAlign = 'left'; U.textBaseline = 'middle'; U.globalAlpha *= (o.alpha ?? 1);
    if (o.shadow !== false) { U.fillStyle = o.shadowCol || '#0a0a28'; U.fillText(s, x0 + 4, snap(y) + 4); }
    U.fillStyle = col; U.fillText(s, x0, snap(y)); U.restore(); return full;
  };
  X.type = (str, t, t0, cps = 24) => String(str).slice(0, Math.max(0, Math.floor((t - t0) * cps)));
  X.blink = (t, hz = 2) => Math.floor(t * hz * 2) % 2 === 0;
  X.hand = (U, x, y, t) => { const cv = spriteCanvas('cursor'); const bx = Math.round(Math.sin(t * 7) * 1.5) * 4; U.save(); U.imageSmoothingEnabled = false; U.drawImage(cv, snap(x - cv.width * 4 + bx), snap(y - cv.height * 2), cv.width * 4, cv.height * 4); U.restore(); };
  X.menu = (U, x, y, w, items, sel, t, o = {}) => {
    const size = o.size || 64, gap = o.gap || size * 1.15, h = 56 + items.length * gap;
    X.win(U, x, y, w, h, { open: o.open, title: o.title, col: o.col });
    if ((o.open ?? 1) < 0.8) return h;
    items.forEach((it, i) => { const yy = y + 28 + gap * (i + 0.5), lbl = typeof it === 'string' ? it : it.label; const dim = typeof it === 'object' && it.dim; X.text(U, lbl, x + 96, yy, size, dim ? '#8a90b8' : (i === sel ? C.white : '#d8dcf8')); if (typeof it === 'object' && it.right) X.text(U, it.right, x + w - 40, yy, size, it.rightCol || C.yellow, { align: 'right' }); if (typeof it === 'object' && it.icon) X.item(U, it.icon, x + 60, yy + 28, 3); });
    if (sel != null && sel >= 0) X.hand(U, x + 84, y + 28 + gap * (sel + 0.5), t);
    return h;
  };
  X.bar = (U, x, y, w, v, max, o = {}) => {
    const h = o.h || 28, size = o.size || 48, lab = o.label ?? 'HP', u = cl01(v / Math.max(1e-6, max));
    const col = o.col || (lab === 'MP' ? C.mp : lab === 'EXP' ? C.exp : u < 0.25 ? C.red : u < 0.5 ? C.yellow : C.hp);
    let bx = x; if (lab) { X.text(U, lab, x, y, size, o.labCol || '#9ad0ff'); bx = x + snap(X.measure(lab, size) + 20); }
    const bw = snap(w - (bx - x)); U.save(); U.fillStyle = '#0a0a20'; U.fillRect(snap(bx) - 4, snap(y - h / 2) - 4, bw + 8, h + 8); U.fillStyle = '#2a2a48'; U.fillRect(snap(bx), snap(y - h / 2), bw, h);
    const fw = snap(bw * u); U.fillStyle = col; U.fillRect(snap(bx), snap(y - h / 2), fw, h); U.fillStyle = 'rgba(255,255,255,0.35)'; U.fillRect(snap(bx), snap(y - h / 2), fw, 4); U.fillStyle = 'rgba(0,0,0,0.25)'; U.fillRect(snap(bx), snap(y + h / 2) - 4, fw, 4); U.restore();
    if (o.numbers !== false) X.text(U, Math.round(v) + '/' + Math.round(max), x + w, y - h / 2 - size * 0.55, size * 0.9, C.white, { align: 'right' });
  };
  X.dmg = (U, value, x, y, t, t0, o = {}) => {
    const dt = t - t0; if (dt < 0 || dt > (o.hold ?? 1.2)) return; const s = String((o.prefix || '') + value), size = o.size || 96, col = o.col || C.white;
    const w = X.measure(s, size); let xx = x - w / 2;
    for (let i = 0; i < s.length; i++) { const d = dt - i * 0.04, by = d < 0 ? 0 : d < 0.35 ? -Math.sin(d / 0.35 * Math.PI) * 70 : d < 0.55 ? -Math.sin((d - 0.35) / 0.2 * Math.PI) * 18 : 0; if (d >= 0) X.text(U, s[i], xx, y + by, size, col, { alpha: dt > (o.hold ?? 1.2) - 0.2 ? ((o.hold ?? 1.2) - dt) / 0.2 : 1 }); xx += X.measure(s[i], size); }
  };
  X.item = (U, kind, x, y, s = 4) => { let cv; if (kind === 'crystal') cv = PROP.crystal(0); else cv = PROP[kind] && PROP[kind](); if (!cv) cv = MON[kind] && MON[kind](0); if (!cv) return; U.save(); U.imageSmoothingEnabled = false; U.drawImage(cv, snap(x - cv.width * s / 2), snap(y - cv.height * s), cv.width * s, cv.height * s); U.restore(); };
  X.banner = (U, str, y, t, t0, o = {}) => {
    const t1 = o.t1 ?? t0 + 1.6; if (t < t0 || t > t1 + 0.3) return; const size = o.size || 96, w = snap(X.measure(str, size) + 120), h = snap(size + 56);
    const u = oc((t - t0) / 0.25), v = t > t1 ? oc((t - t1) / 0.3) : 0, x = snap(540 - w / 2 + (1 - u) * -1100 + v * 1100);
    X.win(U, x, y - h / 2, w, h, { col: o.col || 'red' }); X.text(U, str, x + w / 2, y, size, X.blink(t, 4) || !o.flash ? (o.txt || C.yellow) : C.white, { align: 'center' });
  };
  X.slot = (U, x, y, w, o = {}) => {
    const h = 200; X.win(U, x, y, w, h, { col: o.sel ? 'blue' : 'dark', open: o.open });
    if ((o.open ?? 1) < 0.8) return;
    if (o.flash) { U.save(); U.globalAlpha = o.flash; U.fillStyle = '#ffffff'; U.fillRect(snap(x + 12), snap(y + 12), snap(w - 24), h - 24); U.restore(); }
    if (o.sprite !== false) { const cv = spriteCanvas('hero', { dir: 'down' }); U.save(); U.imageSmoothingEnabled = false; U.drawImage(cv, snap(x + 40), snap(y + 32), cv.width * 6, cv.height * 6); U.restore(); }
    X.text(U, (o.n ? o.n + '. ' : '') + (o.name || 'HERÓI'), x + 160, y + 56, 64, C.white);
    X.text(U, o.levelLabel || 'NV', x + 160, y + 128, 56, '#9ad0ff'); X.text(U, String(o.level ?? 1), x + 160 + X.measure(o.levelLabel || 'NV', 56) + 16, y + 128, 64, o.levelCol || C.yellow);
    if (o.time) X.text(U, o.time, x + w - 40, y + 56, 56, '#d8dcf8', { align: 'right' });
    if (o.place) X.text(U, o.place, x + w - 40, y + 128, 48, '#9ad0ff', { align: 'right' });
  };
  X.trans = (t, cuts = [], kind = 'mosaic', o = {}) => {
    const pre = o.pre ?? 0.22, post = o.post ?? 0.22; let k = 0;
    for (const c of cuts) { if (t >= c - pre && t < c) k = Math.max(k, (t - (c - pre)) / pre); else if (t >= c && t < c + post) k = Math.max(k, 1 - (t - c) / post); }
    if (kind === 'fade') return { fade: k };
    if (kind === 'flash') return { flash: k };
    return { mosaic: 1 + Math.round(k * k * 14), fade: Math.max(0, k - 0.6) * 2.5 };
  };

  // ═════════════ stage ═════════════
  const DPAT = [];
  function ditherPat(K, lv) { if (DPAT[lv]) return DPAT[lv]; const c = mk(16, 16), g = c.getContext('2d'); g.fillStyle = '#05050f'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (BAYER[y * 4 + x] < lv) g.fillRect(x * 4, y * 4, 4, 4); DPAT[lv] = K.createPattern(c, 'repeat'); return DPAT[lv]; }
  X.stage = (K, t, o = {}, world, ui) => {
    LIGHTS = [];
    P0.setTransform(1, 0, 0, 1, 0, 0); P0.globalAlpha = 1; P0.globalCompositeOperation = 'source-over'; P0.fillStyle = o.bg || '#101020'; P0.fillRect(0, 0, PW, PHt);
    if (world) { try { world(P0, t); } catch (e) { console.error('rpg world error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    P0.setTransform(1, 0, 0, 1, 0, 0); P0.globalAlpha = 1;
    const nt = o.night || 0;
    if (nt > 0) { P0.globalCompositeOperation = 'multiply'; P0.fillStyle = mixHex('#ffffff', '#3a48a8', nt); P0.fillRect(0, 0, PW, PHt); P0.globalCompositeOperation = 'lighter'; for (const [lx, ly, r, col, a] of LIGHTS) { const g = P0.createRadialGradient(lx, ly, 0, lx, ly, r); g.addColorStop(0, rgba(col, a * nt)); g.addColorStop(1, rgba(col, 0)); P0.fillStyle = g; P0.fillRect(lx - r, ly - r, r * 2, r * 2); } P0.globalCompositeOperation = 'source-over'; }
    else { P0.globalCompositeOperation = 'lighter'; for (const [lx, ly, r, col, a] of LIGHTS) if (col === '#6ae0ff') { const g = P0.createRadialGradient(lx, ly, 0, lx, ly, r); g.addColorStop(0, rgba(col, a * 0.5)); g.addColorStop(1, rgba(col, 0)); P0.fillStyle = g; P0.fillRect(lx - r, ly - r, r * 2, r * 2); } P0.globalCompositeOperation = 'source-over'; }
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over'; K.imageSmoothingEnabled = false;
    K.fillStyle = '#05050f'; K.fillRect(0, 0, SCW, SCH);
    const sh = o.shake ? Math.round(Math.sin(t * 61) * o.shake / 4) * 4 : 0;
    const m = Math.max(1, Math.round(o.mosaic || 1));
    if (m > 1) { const w2 = Math.ceil(PW / m), h2 = Math.ceil(PHt / m); mo.imageSmoothingEnabled = false; mo.clearRect(0, 0, PW, PHt); mo.drawImage(PC, 0, 0, w2, h2); K.drawImage(MO, 0, 0, w2, h2, sh, 0, w2 * m * SC4, h2 * m * SC4); }
    else K.drawImage(PC, 0, 0, PW, PHt, sh, 0, SCW, SCH);
    if (ui) { try { ui(K, t); } catch (e) { console.error('rpg ui error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1;
    const fd = cl01(o.fade || 0); if (fd > 0.01) { const lv = Math.round(fd * 16); if (lv >= 16) { K.fillStyle = '#05050f'; K.fillRect(0, 0, SCW, SCH); } else { K.fillStyle = ditherPat(K, lv); K.fillRect(0, 0, SCW, SCH); } }
    const fl = cl01(o.flash || 0); if (fl > 0.01) { K.globalAlpha = fl; K.fillStyle = '#ffffff'; K.fillRect(0, 0, SCW, SCH); K.globalAlpha = 1; }
    const off = cl01(o.off || 0); if (off > 0.01) { const hh = Math.max(4, SCH * (1 - oc(off * 1.25))), ww = off > 0.8 ? SCW * (1 - (off - 0.8) / 0.2) : SCW; K.fillStyle = '#000'; K.fillRect(0, 0, SCW, (SCH - hh) / 2); K.fillRect(0, (SCH + hh) / 2, SCW, (SCH - hh) / 2); if (off > 0.7) { K.fillRect(0, 0, SCW, SCH); K.fillStyle = '#ffffff'; K.fillRect((SCW - ww) / 2, SCH / 2 - 4, ww, 8); } }
    if (o.captions !== false) { try { X.captions(K, t); } catch (e) { console.error('rpg captions: ' + e.message); } }
    if (o.top) { try { o.top(K, t); } catch (e) { console.error('rpg top error: ' + e.message); } }
    K.restore();
  };

  // ═════════════ captions: a typewriter dialogue window ═════════════
  const CAP = X.capStyle = Object.assign({ size: 64, y: 140, x: 40, w: 1000, col: C.white, em: C.yellow, name: null, win: 'blue', lead: 0.12, maxWords: 6, line: 76 }, X.capStyle || {});
  let PH = null;
  function layoutCap(p) {
    let fs = CAP.size; const sp = X.measure(' ', fs), maxW = CAP.w - 112;
    const wd = p.words.map(w => X.measure(w, fs)); const b = balance(wd, sp, maxW);
    if (b.w > maxW) fs = Math.floor(fs * maxW / b.w / 4) * 4;
    p.fs = fs; p.lines = b.lines.map(L => L.map(k => p.ix[k]));
  }
  X.phrases = () => (PH || (PH = buildPhrases(CAP.maxWords, CAP.lead, layoutCap)));
  X.capHide = X.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  X.capBottom = t => CAP.y + 2 * CAP.line + 72;
  X.captions = (U, t) => {
    if (X.capHide(t)) return; const ph = X.phrases(), ws = WORDS; const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const h = 2 * CAP.line + 64, op = p.n === 0 || ph[p.n - 1].seg !== p.seg ? cl01((t - p.show) / 0.15) : 1;
    X.win(U, CAP.x, CAP.y, CAP.w, h, { col: CAP.win, open: op, title: CAP.name });
    if (op < 0.9) return;
    const fs = p.fs, sp = X.measure(' ', fs); let done = true;
    const y0 = p.lines.length === 1 ? CAP.y + h / 2 : CAP.y + 32 + CAP.line / 2;
    p.lines.forEach((Ln, li) => {
      let x = CAP.x + 56;
      Ln.forEach(i => {
        const s = cleanCap(ws[i].w), em = p.em.includes(i), a = Math.max(p.show, ws[i].s - CAP.lead), b = Math.max(a + 0.08, ws[i].e - 0.05);
        const n = t >= b ? s.length : t <= a ? 0 : Math.ceil(s.length * (t - a) / (b - a)); if (n < s.length) done = false;
        if (n > 0) X.text(U, s, x, y0 + li * CAP.line, fs, em ? CAP.em : CAP.col, { chars: n });
        x += X.measure(s, fs) + sp;
      });
    });
    if (done && X.blink(t, 2.5)) { const ax = CAP.x + CAP.w - 64, ay = CAP.y + h - 40; U.fillStyle = '#f4f4ff'; for (let r = 0; r < 4; r++) U.fillRect(snap(ax - 12 + r * 4), snap(ay + r * 4), 24 - r * 8, 4); }
  };
})();
