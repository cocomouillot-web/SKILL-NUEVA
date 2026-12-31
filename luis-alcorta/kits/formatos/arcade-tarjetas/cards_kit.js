/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ cards_kit.js · format "arcade-tarjetas" · COLLECTIBLE CARDS kit (window.AC) ═══════════════════════════
// Every idea is a collectible card: a foil pack shakes and tears open, cards fly out face down, each one flips in 3D and reveals itself
// with a burst, light rays and a holographic shine; rarity climbs from common to legendary and the best card comes last. Everything is
// a pure function of t. Nothing here knows the reel's topic. No real card game's names, frames, symbols or characters.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => AC.stage(K, t, { bg: 'arcade' }, (K, t) => { ...cards... }) };
//    AC.stage paints the backdrop (rays, bokeh, floor glow), runs your fn with the camera, then the captions and the flash.
//    reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { bg: 'arcade'|'gold'|'night'|'violet', rays: { x, y, col, a } (light rays behind a card, rotating), cam: {x, y, z, r},
//               flash: 0..1 (white), shake: px, dust: 1 (floating sparkles), captions: true, top: (K, t) => {} }
//
// ── CARDS ──
//    AC.card(K, x, y, s, o)         a trading card centred on x, y, 630 × 880 px at s = 1. o: {
//                                   flip: 0..1 (0 = face down, 1 = face up; turns in 3D through edge-on at 0.5), rot deg, tilt -1..1 (idle
//                                   3D sway), rarity: 'comum'|'rara'|'epica'|'lendaria', title, num ('#01'), icon (line icon name, see
//                                   AC.icons), art: (K, w, h, t) => {} (draw your own art in the window, origin top-left), stat: {label,
//                                   value, max: 100}, text (one short line), stars (1-5, default by rarity), foil: 0..1 (holographic
//                                   shine), glow: 0..1 (rarity aura), t, back: { col, label } }
//    AC.pack(K, x, y, s, t, o)      a foil booster pack, 520 × 760 at s = 1. o: { tear: 0..1 (top strip rips off), shake: 0..1,
//                                   glow: 0..1 (light from inside), label, col, col2 }
//    AC.fan(n, x, y, o) → [{x, y, rot}] positions of n cards fanned (o: { spread: 160, arc: 40, rotStep: 8 })
//    AC.row(n, y, o) → [{x, y}] positions of n small cards in a collection row (o: { s, gap })
//    AC.fly(t, t0, dur, from, to, o) → {x, y, rot, s} an eased throw from one {x, y, rot, s} to another (o.arc lifts the path)
//
// ── EFFECTS ──
//    AC.rays(K, x, y, t, col, a, o) rotating light rays · AC.burst(K, x, y, t, t0, col, o) one-shot ring, streaks and sparks
//    AC.sparkles(K, x, y, w, h, t, o) twinkling stars in a box · AC.banner(K, str, x, y, t, t0, o) a big bouncing word (e.g.
//    "LENDÁRIA!") with gradient fill. o: { size, cols, t1 } · AC.chip(K, str, x, y, o) a small rounded label
//    AC.iconArt(K, name, x, y, s, col, o) a line icon drawn as a chunky sticker (fill, dark outline, highlight)
//
// ── TIME ── AC.pop(t, t0) spring · AC.prog(t, t0, dur) · AC.count(t, t0, dur, a, b) · AC.fmt(1250) '1.250' · AC.flipAt(t, t0, dur)
//    eased 0 → 1 flip · AC.shakeAt(t, t0, t1, amp) build-up shake · AC.flash(t, times, dur) white flash after each time
//
// ── RARITY ── AC.R = { comum: {name, frame, light, gem, stars}, rara, epica, lendaria } (names are pt; override AC.R.x.name per language).
//
// ── CAPTIONS ── automatic (stage o.captions !== false): heavy condensed capitals with a thick dark edge that bounce in word by word, one
//    key word per phrase in a gold gradient. Screen y 240-420. Phrases never cross a scene cut. Overrides: AC.capEm = { wordIdx: true },
//    AC.capNoEm, AC.capBreak, AC.capHide = t => bool, AC.capStyle = { size, y1, y2, col, maxW }. AC.phrases() · AC.capBottom(t).
//
// ── PALETTE ── AC.C = { gold, gold2, silver, blue, purple, pink, cyan, green, red, white, ink, night }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const X = window.AC = {};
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

  // ═════════════ collectible cards ═════════════
  const C = X.C = { gold: '#ffc83a', gold2: '#fff2a8', silver: '#c8d0e0', blue: '#3a8aff', purple: '#a24dff', pink: '#ff4fa8', cyan: '#3ae8ff', green: '#4ade6a', red: '#ff4a4a', white: '#ffffff', ink: '#14082a', night: '#07020f' };
  preloadFonts('__acfonts', ['100px Anton', '800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', '600 100px "Barlow Condensed"', '900 100px Nunito']);
  const anton = s => `${s}px Anton, "Fallback", sans-serif`, barlow = (s, w = 800) => `${w} ${s}px "Barlow Condensed", "Fallback", sans-serif`;
  const R = X.R = {
    comum: { name: 'COMUM', frame: ['#e8eef8', '#9aa6bc', '#5a6478'], light: '#dfe8ff', art: ['#5a6a8a', '#232a3e'], gem: '#c8d0e0', stars: 1 },
    rara: { name: 'RARA', frame: ['#bfe2ff', '#3a8aff', '#1a3a9a'], light: '#7ac0ff', art: ['#2a6ad8', '#0a1a5a'], gem: '#3a8aff', stars: 2 },
    epica: { name: 'ÉPICA', frame: ['#f0d0ff', '#a24dff', '#4a1a8a'], light: '#c88aff', art: ['#7a2ad8', '#24084a'], gem: '#a24dff', stars: 4 },
    lendaria: { name: 'LENDÁRIA', frame: ['#fff6c8', '#ffc83a', '#a8620a'], light: '#ffd870', art: ['#ff9a2a', '#5a1a04'], gem: '#ffc83a', stars: 5 },
  };
  const CW = 630, CH = 880;
  const POOL = []; let poolI = 0;
  const poolCanvas = () => { if (!POOL[poolI]) POOL[poolI] = mk(CW, CH); return POOL[poolI++]; };
  const MC = mk(8, 8).getContext('2d');
  X.measure = (str, size, f = 'anton') => { MC.font = f === 'anton' ? anton(size) : barlow(size); return MC.measureText(String(str)).width; };
  X.fit = (str, max, width, f = 'anton') => Math.max(10, Math.min(max, Math.floor(100 * width / Math.max(1, X.measure(String(str), 100, f)))));
  const rrp = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const star5 = (g, x, y, r, col, stroke) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * DEG, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = col; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = r * 0.18; g.stroke(); } };

  // ── time ──
  X.flipAt = (t, t0, dur = 0.5) => ioc((t - t0) / dur);
  X.shakeAt = (t, t0, t1, amp = 10) => { if (t < t0 || t > t1) return 0; const u = (t - t0) / Math.max(0.01, t1 - t0); return Math.sin(t * 70) * amp * u; };
  X.flash = (t, times = [], dur = 0.25) => times.reduce((m, t0) => Math.max(m, t >= t0 && t < t0 + dur ? 1 - (t - t0) / dur : 0), 0);
  X.fly = (t, t0, dur, a, b, o = {}) => { const u = oc((t - t0) / dur); const lift = Math.sin(Math.PI * u) * (o.arc ?? 120); return { x: lp(a.x, b.x, u), y: lp(a.y, b.y, u) - lift, rot: lp(a.rot || 0, b.rot || 0, u) + Math.sin(Math.PI * u) * (o.spin ?? 0), s: lp(a.s ?? 1, b.s ?? 1, u) }; };
  X.fan = (n, x, y, o = {}) => { const sp = o.spread ?? 170, rs = o.rotStep ?? 9, arc = o.arc ?? 40; return Array.from({ length: n }, (_, i) => { const k = i - (n - 1) / 2; return { x: x + k * sp, y: y + Math.abs(k) * arc * Math.abs(k) * 0.6, rot: k * rs }; }); };
  X.row = (n, y, o = {}) => { const s = o.s ?? 0.3, gap = o.gap ?? 24, w = CW * s; const tot = n * w + (n - 1) * gap; return Array.from({ length: n }, (_, i) => ({ x: 540 - tot / 2 + w / 2 + i * (w + gap), y, s })); };

  // ── chunky sticker icons ──
  X.iconArt = (K, name, x, y, s, col, o = {}) => {
    const fn = ICON[name]; if (!fn) { console.warn('cards icon? ' + name); return; }
    const strokes = fn(o.t); K.save(); K.translate(x, y); K.scale(s, s); K.lineCap = 'round'; K.lineJoin = 'round';
    const dark = o.dark || '#1a0c30', col2 = o.col2 || mixHex(col, '#ffffff', 0.45);
    for (const [p] of strokes) { trace(K, p); K.strokeStyle = dark; K.lineWidth = 26 / Math.max(0.4, s * 0.6) * 0.6; K.stroke(); }
    for (const [p, ci] of strokes) { trace(K, p); if (p.closed) { const g = K.createLinearGradient(0, -90, 0, 90); g.addColorStop(0, ci ? col2 : mixHex(col, '#ffffff', 0.25)); g.addColorStop(1, ci ? mixHex(col2, '#000000', 0.2) : mixHex(col, '#000000', 0.25)); K.fillStyle = g; K.fill(); } K.strokeStyle = ci ? col2 : col; K.lineWidth = 12; K.stroke(); }
    for (const [p] of strokes) { trace(K, p); K.strokeStyle = 'rgba(255,255,255,0.55)'; K.lineWidth = 3.5; K.stroke(); }
    K.restore();
  };
  X.icons = Object.keys(ICON);

  // ── card faces ──
  function drawBack(g, o, t) {
    const col = (o.back && o.back.col) || '#5a2ad8';
    g.clearRect(0, 0, CW, CH); rrp(g, 0, 0, CW, CH, 36); const fg = g.createLinearGradient(0, 0, CW, CH); fg.addColorStop(0, mixHex(col, '#ffffff', 0.3)); fg.addColorStop(1, mixHex(col, '#000000', 0.45)); g.fillStyle = fg; g.fill();
    rrp(g, 26, 26, CW - 52, CH - 52, 24); g.fillStyle = '#0e0624'; g.fill();
    g.save(); rrp(g, 26, 26, CW - 52, CH - 52, 24); g.clip();
    g.strokeStyle = rgba(col, 0.55); g.lineWidth = 3; for (let k = -12; k < 24; k++) { g.beginPath(); g.moveTo(k * 50, 0); g.lineTo(k * 50 + CH, CH); g.stroke(); g.beginPath(); g.moveTo(k * 50 + CH, 0); g.lineTo(k * 50, CH); g.stroke(); }
    const rg = g.createRadialGradient(CW / 2, CH / 2, 40, CW / 2, CH / 2, 420); rg.addColorStop(0, rgba(col, 0.7)); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, CW, CH);
    g.restore();
    g.beginPath(); g.arc(CW / 2, CH / 2, 170, 0, TWO); g.fillStyle = '#0e0624'; g.fill(); g.lineWidth = 14; g.strokeStyle = mixHex(col, '#ffffff', 0.5); g.stroke();
    star5(g, CW / 2, CH / 2 + 8, 120, '#ffd84a', '#7a3a00');
    g.font = anton(150); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a0a50'; g.fillText((o.back && o.back.label) || '?', CW / 2, CH / 2 + 18);
  }
  function drawFront(g, o, t) {
    const r = R[o.rarity || 'comum'] || R.comum;
    g.clearRect(0, 0, CW, CH);
    // frame
    rrp(g, 0, 0, CW, CH, 36); const fg = g.createLinearGradient(0, 0, CW, CH); fg.addColorStop(0, r.frame[0]); fg.addColorStop(0.45, r.frame[1]); fg.addColorStop(1, r.frame[2]); g.fillStyle = fg; g.fill();
    if (o.rarity === 'lendaria' || o.rarity === 'epica') { g.save(); rrp(g, 0, 0, CW, CH, 36); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 6; for (let k = -10; k < 20; k++) { g.beginPath(); g.moveTo(k * 60, 0); g.lineTo(k * 60 - 300, CH); g.stroke(); } g.restore(); }
    rrp(g, 22, 22, CW - 44, CH - 44, 26); g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 4; g.stroke();
    // title plate
    rrp(g, 40, 40, CW - 80, 84, 18); g.fillStyle = '#140a2a'; g.fill(); g.lineWidth = 4; g.strokeStyle = r.frame[0]; g.stroke();
    const title = String(o.title || '').toUpperCase(); g.font = anton(Math.min(58, X.fit(title, 58, CW - 230))); g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(title, 140, 84);
    g.beginPath(); g.arc(92, 82, 40, 0, TWO); g.fillStyle = r.frame[1]; g.fill(); g.lineWidth = 5; g.strokeStyle = '#140a2a'; g.stroke(); g.font = anton(34); g.textAlign = 'center'; g.fillStyle = '#140a2a'; g.fillText(o.num || '#1', 92, 84);
    // art window
    const ax = 40, ay = 144, aw = CW - 80, ah = 430;
    g.save(); rrp(g, ax, ay, aw, ah, 20); g.clip();
    const ag = g.createRadialGradient(ax + aw / 2, ay + ah * 0.45, 20, ax + aw / 2, ay + ah / 2, aw * 0.8); ag.addColorStop(0, r.light); ag.addColorStop(0.45, r.art[0]); ag.addColorStop(1, r.art[1]); g.fillStyle = ag; g.fillRect(ax, ay, aw, ah);
    g.save(); g.translate(ax + aw / 2, ay + ah * 0.48); g.rotate((o.t || t) * 0.25); g.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 12; i++) { g.rotate(TWO / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, -600); g.lineTo(60, -600); g.fill(); } g.restore();
    if (o.art) { g.save(); g.translate(ax, ay); try { o.art(g, aw, ah, o.t || t); } catch (e) { console.error('card art: ' + e.message); } g.restore(); }
    else if (o.icon) X.iconArt(g, o.icon, ax + aw / 2, ay + ah * 0.5, 1.55, o.iconCol || mixHex(r.gem, '#ffffff', 0.3), { t: o.t || t });
    g.restore();
    rrp(g, ax, ay, aw, ah, 20); g.lineWidth = 6; g.strokeStyle = '#140a2a'; g.stroke();
    // type line
    rrp(g, 40, 590, CW - 80, 54, 14); g.fillStyle = 'rgba(20,10,42,0.85)'; g.fill(); g.font = barlow(34, 800); g.fillStyle = r.frame[0]; g.textAlign = 'left'; g.fillText((o.type || 'HÁBITO') + '  •  ' + r.name, 64, 618);
    for (let i = 0; i < (o.stars ?? r.stars); i++) star5(g, CW - 74 - i * 40, 617, 16, '#ffd84a', '#7a3a00');
    // text box
    rrp(g, 40, 656, CW - 80, 104, 14); g.fillStyle = '#f6f0e4'; g.fill(); g.fillStyle = '#2a1a3a'; g.font = barlow(36, 700); g.textAlign = 'center';
    const words = String(o.text || '').split(' '); let l1 = '', l2 = ''; for (const w of words) { const tr = l1 ? l1 + ' ' + w : w; if (!l2 && X.measure(tr, 36, 'barlow') < CW - 120) l1 = tr; else l2 = l2 ? l2 + ' ' + w : w; }
    if (l2) { g.fillText(l1, CW / 2, 690); g.fillText(l2, CW / 2, 728); } else g.fillText(l1, CW / 2, 708);
    // stat
    if (o.stat) { const st = o.stat, v = st.value, mx = st.max ?? 100; rrp(g, 40, 774, CW - 80, 70, 16); g.fillStyle = '#140a2a'; g.fill(); g.font = barlow(36, 800); g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.fillText(String(st.label || '').toUpperCase(), 62, 810); g.font = anton(54); g.textAlign = 'right'; g.fillStyle = r.frame[0]; g.fillText(String(Math.round(v)), CW - 62, 810); const bx = 230, bw = CW - 62 - 90 - bx; rrp(g, bx, 798, bw, 22, 11); g.fillStyle = '#2e2048'; g.fill(); rrp(g, bx, 798, Math.max(22, bw * cl01(v / mx)), 22, 11); const bg = g.createLinearGradient(bx, 0, bx + bw, 0); bg.addColorStop(0, r.frame[1]); bg.addColorStop(1, r.frame[0]); g.fillStyle = bg; g.fill(); }
    // holo foil + sweeping shine
    const foil = o.foil ?? (o.rarity === 'lendaria' ? 1 : o.rarity === 'epica' ? 0.7 : o.rarity === 'rara' ? 0.45 : 0.15);
    if (foil > 0) { g.save(); rrp(g, 0, 0, CW, CH, 36); g.clip(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.55 * foil; const ph = ((o.t || t) * 0.35 + (o.tilt || 0) * 0.4) % 1; const hg = g.createLinearGradient(-CW + ph * CW * 2, 0, ph * CW * 2, CH); ['#ff4a8a', '#ffd84a', '#4aff8a', '#4ad8ff', '#a24dff', '#ff4a8a'].forEach((c, i) => hg.addColorStop(i / 5, c)); g.fillStyle = hg; g.fillRect(0, 0, CW, CH); g.restore(); }
    const sh = o.shine; if (sh != null && sh > 0 && sh < 1) { g.save(); rrp(g, 0, 0, CW, CH, 36); g.clip(); g.globalCompositeOperation = 'lighter'; const bx = lp(-400, CW + 400, sh); const sg = g.createLinearGradient(bx - 160, 0, bx + 160, CH * 0.4); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.6)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(0, 0, CW, CH); g.restore(); }
  }
  X.card = (K, x, y, s, o = {}) => {
    const t = o.t || 0, flip = cl01(o.flip ?? 1), ang = (1 - flip) * Math.PI, cs = Math.cos(ang), front = cs >= 0;
    const tilt = (o.tilt || 0), sx = Math.max(0.02, Math.abs(cs)) * Math.cos(tilt * 0.35), skew = Math.sin(ang) * 0.10 * (front ? 1 : -1) + tilt * 0.04;
    const cv = poolCanvas(), g = cv.getContext('2d'); if (front) drawFront(g, o, t); else drawBack(g, o, t);
    const r = R[o.rarity || 'comum'] || R.comum;
    K.save(); K.translate(x, y); K.rotate((o.rot || 0) * DEG);
    // aura + shadow
    const gl = o.glow ?? 0; if (gl > 0 && front) { const rg = K.createRadialGradient(0, 0, CW * 0.2 * s, 0, 0, CW * 0.95 * s); rg.addColorStop(0, rgba(r.gem, 0.55 * gl)); rg.addColorStop(1, rgba(r.gem, 0)); K.fillStyle = rg; K.fillRect(-CW * s, -CH * s, CW * 2 * s, CH * 2 * s); }
    K.fillStyle = 'rgba(0,0,0,0.38)'; K.beginPath(); K.ellipse(18 * s, CH * 0.53 * s, CW * 0.42 * s * sx, 34 * s, 0, 0, TWO); K.fill();
    K.transform(sx, skew, 0, 1, 0, 0); K.scale(s, s);
    K.drawImage(cv, -CW / 2, -CH / 2);
    K.restore();
  };

  // ── pack ──
  X.pack = (K, x, y, s, t, o = {}) => {
    const col = o.col || '#a24dff', col2 = o.col2 || '#ff4fa8', tear = cl01(o.tear || 0), sh = (o.shake || 0) * Math.sin(t * 60) * 4;
    const W = 520, H = 760;
    const body = (g, top) => {
      const zig = (y0, dir) => { for (let i = 0; i <= 26; i++) g.lineTo(-W / 2 + i * W / 26, y0 + (i % 2 ? 14 : 0) * dir); };
      g.beginPath(); g.moveTo(-W / 2, top); zig(top, -1); g.lineTo(W / 2, H / 2); for (let i = 26; i >= 0; i--) g.lineTo(-W / 2 + i * W / 26, H / 2 + (i % 2 ? 14 : 0)); g.closePath();
    };
    K.save(); K.translate(x, y); K.rotate((sh + (o.rot || 0)) * DEG); K.scale(s, s);
    if ((o.glow || 0) > 0) { const rg = K.createRadialGradient(0, -H / 2 + 40, 10, 0, -H / 2 + 40, 520); rg.addColorStop(0, `rgba(255,240,180,${0.85 * o.glow})`); rg.addColorStop(1, 'rgba(255,200,80,0)'); K.fillStyle = rg; K.fillRect(-600, -H / 2 - 520, 1200, 1100); }
    K.fillStyle = 'rgba(0,0,0,0.4)'; K.beginPath(); K.ellipse(20, H / 2 + 30, W * 0.45, 36, 0, 0, TWO); K.fill();
    const g1 = K.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); g1.addColorStop(0, mixHex(col, '#ffffff', 0.35)); g1.addColorStop(0.5, col); g1.addColorStop(1, mixHex(col2, '#000000', 0.25));
    body(K, -H / 2 + 90); K.fillStyle = g1; K.fill(); K.lineWidth = 6; K.strokeStyle = '#1a0830'; K.stroke();
    K.save(); body(K, -H / 2 + 90); K.clip();
    K.globalCompositeOperation = 'lighter'; const ph = (t * 0.4) % 1; for (let k = 0; k < 3; k++) { const bx = lp(-700, 700, (ph + k / 3) % 1); const sg = K.createLinearGradient(bx - 90, -H / 2, bx + 90, H / 2); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.28)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); K.fillStyle = sg; K.fillRect(-W, -H, W * 2, H * 2); }
    K.globalCompositeOperation = 'source-over';
    K.beginPath(); K.arc(0, -40, 170, 0, TWO); K.fillStyle = 'rgba(20,8,42,0.75)'; K.fill(); K.lineWidth = 10; K.strokeStyle = '#ffd84a'; K.stroke();
    star5(K, 0, -30, 120, '#ffd84a', '#7a3a00');
    K.font = anton(86); K.textAlign = 'center'; K.textBaseline = 'middle'; K.lineWidth = 14; K.strokeStyle = '#1a0830'; K.strokeText(o.label || 'PACOTE', 0, 230); K.fillStyle = '#ffffff'; K.fillText(o.label || 'PACOTE', 0, 230);
    K.font = barlow(44, 800); K.fillStyle = '#ffd84a'; K.fillText(o.sub || '3 CARTAS', 0, 300);
    K.restore();
    // the top strip (tears off)
    K.save(); K.translate(tear * 260, -tear * 220); K.rotate(tear * 0.5);
    K.beginPath(); K.moveTo(-W / 2, -H / 2); K.lineTo(W / 2, -H / 2); K.lineTo(W / 2, -H / 2 + 90); for (let i = 26; i >= 0; i--) K.lineTo(-W / 2 + i * W / 26, -H / 2 + 90 - (i % 2 ? 14 : 0)); K.closePath();
    const g2 = K.createLinearGradient(-W / 2, 0, W / 2, 0); g2.addColorStop(0, mixHex(col2, '#ffffff', 0.3)); g2.addColorStop(1, col2); K.fillStyle = g2; K.globalAlpha = 1 - Math.max(0, tear - 0.7) / 0.3; K.fill(); K.lineWidth = 6; K.strokeStyle = '#1a0830'; K.stroke();
    for (let i = 0; i < 26; i++) { K.fillStyle = 'rgba(255,255,255,0.25)'; K.fillRect(-W / 2 + 10 + i * 19.5, -H / 2 + 14, 6, 50); }
    K.restore();
    K.restore();
  };

  // ── effects ──
  X.rays = (K, x, y, t, col = '#ffd870', a = 0.5, o = {}) => { if (a <= 0.01) return; K.save(); K.translate(x, y); K.rotate(t * (o.speed ?? 0.35)); const n = o.n ?? 14, L = o.len ?? 1400; for (let i = 0; i < n; i++) { K.rotate(TWO / n); const g = K.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); K.fillStyle = g; K.beginPath(); K.moveTo(0, 0); K.lineTo(-L * 0.09, -L); K.lineTo(L * 0.09, -L); K.closePath(); K.fill(); } K.restore(); };
  X.burst = (K, x, y, t, t0, col = '#ffd870', o = {}) => {
    const dt = t - t0; if (dt < 0 || dt > 1.2) return; const u = dt / 1.2, r = prng(o.seed ?? 7);
    K.save(); K.globalCompositeOperation = 'lighter';
    K.lineWidth = 18 * (1 - u); K.strokeStyle = rgba(col, 1 - u); K.beginPath(); K.arc(x, y, 60 + oc(u) * 600, 0, TWO); K.stroke();
    for (let i = 0; i < 26; i++) { const a = r() * TWO, sp = 400 + r() * 900, d = oc(u) * sp, L = 60 + r() * 120; K.strokeStyle = rgba(i % 3 ? col : '#ffffff', (1 - u) * 0.9); K.lineWidth = 6 + r() * 6; K.beginPath(); K.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); K.lineTo(x + Math.cos(a) * (d + L * (1 - u)), y + Math.sin(a) * (d + L * (1 - u))); K.stroke(); }
    for (let i = 0; i < 18; i++) { const a = r() * TWO, d = oc(u) * (200 + r() * 500); star5(K, x + Math.cos(a) * d, y + Math.sin(a) * d + u * u * 200, (10 + r() * 16) * (1 - u), i % 2 ? '#ffffff' : col); }
    K.restore();
  };
  X.sparkles = (K, x, y, w, h, t, o = {}) => { const n = o.n ?? 16, r = prng(o.seed ?? 3); K.save(); K.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const px_ = x + r() * w, py_ = y + r() * h, ph = r() * TWO, sp = 1.5 + r() * 2.5, a = Math.max(0, Math.sin(t * sp + ph)); if (a < 0.05) continue; const s = (6 + r() * 14) * a; K.fillStyle = rgba(o.col || '#ffffff', a); K.beginPath(); for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4, rr = k % 2 ? s * 0.2 : s; K.lineTo(px_ + Math.cos(an) * rr, py_ + Math.sin(an) * rr); } K.fill(); } K.restore(); };
  X.banner = (K, str, x, y, t, t0, o = {}) => {
    const t1 = o.t1 ?? 1e9; if (t < t0 || t > t1) return; const size = o.size || 150, u = ob(cl01((t - t0) / 0.35)), wob = Math.sin((t - t0) * 6) * 0.03;
    K.save(); K.translate(x, y); K.rotate((o.rot ?? -4) * DEG + wob); K.scale(u, u);
    K.font = anton(size); K.textAlign = 'center'; K.textBaseline = 'middle'; K.lineJoin = 'round';
    K.lineWidth = size * 0.22; K.strokeStyle = '#14082a'; K.strokeText(str, 0, size * 0.06); K.strokeText(str, 0, 0);
    const g = K.createLinearGradient(0, -size * 0.5, 0, size * 0.5); (o.cols || ['#fffbe0', '#ffd84a', '#ff8a1a']).forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c)); K.fillStyle = g; K.fillText(str, 0, 0);
    K.lineWidth = 3; K.strokeStyle = 'rgba(255,255,255,0.7)'; K.strokeText(str, 0, 0);
    K.restore();
  };
  X.chip = (K, str, x, y, o = {}) => { const size = o.size || 40, w = X.measure(str, size, 'barlow') + size * 1.2, h = size * 1.5; K.save(); K.fillStyle = o.bg || 'rgba(20,8,42,0.85)'; rrp(K, x - w / 2, y - h / 2, w, h, h / 2); K.fill(); K.lineWidth = 4; K.strokeStyle = o.col || C.gold; K.stroke(); K.font = barlow(size); K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillStyle = o.col || C.gold; K.fillText(str, x, y + 2); K.restore(); };

  // ═════════════ stage ═════════════
  const BG = { arcade: ['#3a1068', '#14062e', '#06020e'], gold: ['#6a3a08', '#2a1404', '#0a0502'], night: ['#123a7a', '#08183a', '#02050e'], violet: ['#5a1a6a', '#22082e', '#08020e'] };
  const BOKEH = (() => { const r = prng(21), a = []; for (let i = 0; i < 26; i++) a.push([r() * SCW, r() * SCH, 20 + r() * 70, r() * TWO, r()]); return a; })();
  X.stage = (K, t, o = {}, fn) => {
    poolI = 0;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    const b = BG[o.bg || 'arcade'] || BG.arcade; const g = K.createRadialGradient(540, 900, 80, 540, 960, 1300); g.addColorStop(0, b[0]); g.addColorStop(0.55, b[1]); g.addColorStop(1, b[2]); K.fillStyle = g; K.fillRect(0, 0, SCW, SCH);
    // floor: a glowing stage
    const fl = K.createRadialGradient(540, 1560, 40, 540, 1560, 700); fl.addColorStop(0, rgba(o.bg === 'gold' ? '#ffb040' : '#a24dff', 0.35)); fl.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = fl; K.save(); K.translate(540, 1560); K.scale(1, 0.28); K.translate(-540, -1560); K.fillRect(-200, 860, 1480, 1400); K.restore();
    // bokeh
    K.globalCompositeOperation = 'lighter'; for (const [bx, by, br, ph, k] of BOKEH) { const yy = ((by - t * (10 + k * 25)) % SCH + SCH) % SCH, xx = bx + Math.sin(t * 0.3 + ph) * 30; const bg = K.createRadialGradient(xx, yy, 0, xx, yy, br); const col = k < 0.33 ? '#ff4fa8' : k < 0.66 ? '#3ae8ff' : '#ffd84a'; bg.addColorStop(0, rgba(col, 0.16)); bg.addColorStop(1, rgba(col, 0)); K.fillStyle = bg; K.fillRect(xx - br, yy - br, br * 2, br * 2); } K.globalCompositeOperation = 'source-over';
    if (o.rays) { const ry = o.rays; K.globalCompositeOperation = 'lighter'; X.rays(K, ry.x ?? 540, ry.y ?? 960, t, ry.col || '#ffd870', ry.a ?? 0.35, ry); K.globalCompositeOperation = 'source-over'; }
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, o.cam || {}), sh = o.shake ? Math.sin(t * 61) * o.shake : 0;
    if (fn) { K.save(); K.translate(540 + sh, 960); K.rotate(cam.r || 0); K.scale(cam.z, cam.z); K.translate(-540 - cam.x, -960 - cam.y); try { fn(K, t); } catch (e) { console.error('cards scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } K.restore(); }
    if ((o.dust ?? 1) > 0) X.sparkles(K, 0, 0, SCW, 1500, t, { n: 22, seed: 5, col: '#fff4d0' });
    K.setTransform(1, 0, 0, 1, 0, 0);
    const vg = K.createRadialGradient(540, 960, 600, 540, 960, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)'); K.fillStyle = vg; K.fillRect(0, 0, SCW, SCH);
    if (o.captions !== false) { try { X.captions(K, t); } catch (e) { console.error('cards captions: ' + e.message); } }
    if (o.top) { try { o.top(K, t); } catch (e) { console.error('cards top: ' + e.message); } }
    const fl2 = cl01(o.flash || 0); if (fl2 > 0.01) { K.fillStyle = `rgba(255,250,235,${fl2 * 0.85})`; K.fillRect(0, 0, SCW, SCH); }
    K.restore();
  };

  // ═════════════ captions ═════════════
  const CAP = X.capStyle = Object.assign({ size: 112, maxW: 940, y1: 320, y2: [254, 380], col: '#ffffff', lead: 0.12, maxWords: 4 }, X.capStyle || {});
  let PH = null;
  function layoutCap(p) { let fs = CAP.size; const sp = fs * 0.24; const wd = p.words.map(w => X.measure(w.toUpperCase(), fs)); const b = balance(wd, sp, CAP.maxW); if (b.w > CAP.maxW) fs = Math.floor(fs * CAP.maxW / b.w); p.fs = fs; p.lines = b.lines.map(L => L.map(k => p.ix[k])); }
  X.phrases = () => (PH || (PH = buildPhrases(CAP.maxWords, CAP.lead, layoutCap)));
  X.capHide = X.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  X.capBottom = t => { const p = X.phrases().find(q => t >= q.show && t < q.end); if (!p) return 160; return (p.lines.length === 1 ? CAP.y1 : CAP.y2[1]) + p.fs * 0.6; };
  X.captions = (K, t) => {
    if (X.capHide(t)) return; const ph = X.phrases(), ws = WORDS; const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, ys = p.lines.length === 1 ? [CAP.y1] : CAP.y2, sp = fs * 0.24;
    K.save(); K.font = anton(fs); K.textAlign = 'center'; K.textBaseline = 'middle'; K.lineJoin = 'round';
    p.lines.forEach((Ln, li) => {
      const items = Ln.map(i => ({ i, s: cleanCap(ws[i].w).toUpperCase(), em: p.em.includes(i) })), wds = items.map(it => X.measure(it.s, fs));
      let x = 540 - (wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1)) / 2; const y = ys[li];
      items.forEach((it, k) => {
        const ta = Math.max(p.show, ws[it.i].s - CAP.lead), u = ta <= 0.001 ? 1 : cl01((t - ta) / 0.22);
        if (u > 0) {
          const sc = lp(0.4, 1, ob(u)), cx = x + wds[k] / 2;
          K.save(); K.translate(cx, y); K.scale(sc, sc); K.rotate(it.em ? -0.04 : 0);
          K.lineWidth = fs * 0.2; K.strokeStyle = '#14082a'; K.strokeText(it.s, 0, fs * 0.05); K.strokeText(it.s, 0, 0);
          if (it.em) { const g = K.createLinearGradient(0, -fs * 0.45, 0, fs * 0.45); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd84a'); g.addColorStop(1, '#ff8a1a'); K.fillStyle = g; } else K.fillStyle = CAP.col;
          K.fillText(it.s, 0, 0); K.restore();
        }
        x += wds[k] + sp;
      });
    });
    K.restore();
  };
})();
