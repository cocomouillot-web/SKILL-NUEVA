/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ vhs_kit.js · format "vhs-glitch" · 90s HOME-VIDEO TAPE kit (window.VH) ═══════════════════════════
// The reel looks like a family tape from the 90s: soft camcorder footage with colour bleed, tracking lines, a wobbling picture,
// head-switching noise, a date in the corner and PLAY / REC / PAUSE / REW on screen, cut with digital glitches. Everything is a pure
// function of t. Nothing here knows the reel's topic: rooms, people, props, title cards and the tape treatment.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => VH.stage(K, t, { osd: { mode: 'PLAY' } }, (F, t) => { ...footage on F... }) };
//    F is the footage canvas (1080 × 1920, same coordinates as the screen). VH.stage lets your fn draw on F (with the hand-held camera
//    applied), then softens it to tape resolution, splits the colour channels, wobbles the lines, adds noise, tracking and the
//    on-screen display, and finally the captions. reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { cam: {x, y, z, r} (z 1 = identity), shake: 1 (hand-held amount, 0 = tripod), bleed: 1 (colour split), wobble: 1,
//               tracking: 0..1 (a rolling band of noise), noise: 0.1, warm: 0.15 (yellowed tape), glitch: 0..1 (blocks, RGB tear),
//               blue: 0..1 (VCR blue screen), snow: 0..1 (static), rew: 0..1 (rewind lines), pause: tStop (the footage freezes at that time and jitters),
//               osd: { mode: 'PLAY'|'REC'|'PAUSE'|'REW'|'FF'|'STOP'|null, date: '28 NOV 1996', clock: '21:47' (minutes tick with t),
//                      counter: true (tape counter 0:00:00), battery: true, frame: true (camcorder corner marks) },
//               captions: true, seed }
//
// ── FOOTAGE (draw on F in screen px; the tape treatment softens it, so draw big and simple) ──
//    VH.room(F, kind, t, o)         full background: 'sala' (living room) | 'festa' (party room, garland, balloons on the wall) |
//                                   'quintal' (backyard, sky, fence, tree) | 'praia' (beach) | 'noite' (night street) | 'cozinha' |
//                                   'estudio' (plain gradient backdrop). o: { wall: '#hex', light: 0..1, floor: 1380 (screen y) }
//    VH.person(F, x, y, s, o)       a soft home-video person, feet at x, y, ~700 px tall at s = 1 (kids: s ≈ 0.6). o: { shirt, pants,
//                                   hair, skin, wave: 0..1, cheer: 0..1, jump: px, lean deg, blow: 0..1 (cheeks), look: -1..1, hat,
//                                   t (blinks, breathing), flip }
//    VH.cake(F, x, y, s, o)         birthday cake. o: { candles: 5, lit: 0..1, t, col }
//    VH.balloon(F, x, y, s, col, t) · VH.gift(F, x, y, s, col, o) · VH.confetti(F, t, t0, o)
//    VH.sofa(F, x, y, s, col) · VH.lamp(F, x, y, s, on) · VH.plant(F, x, y, s) · VH.window(F, x, y, w, h, o)
//    VH.tv(F, x, y, w, h, t, o, fn)  a CRT television on a stand; fn(F, w, h) draws its picture (clipped). o: { label, on: 0..1 }
//    VH.cassette(F, x, y, s, o)     a VHS cassette with a handwritten label. o: { label, rot deg, col (label stripe) }
//    VH.polaroid(F, x, y, w, h, o, fn)  instant photo with white frame (centred), fn draws the picture. o: { rot, caption }
//    VH.calendar(F, x, y, s, o)     a tear-off calendar page. o: { day, month, tear: 0..1 }
//    VH.phone(F, x, y, s, o)        a generic 90s cordless phone. o: { ring: 0..1, t }
//    VH.camcorder(F, x, y, s, o)    a generic camcorder held up (no brand). o: { rec: true, t }
//    VH.title(F, str, x, y, size, o) camcorder title-generator lettering (chunky, each letter a bright colour, black edge).
//                                   o: { colors: [...], align, chars, wave: 0..1 }
//
// ── ON-SCREEN (drawn on K after the tape, crisp like the deck's display) ──
//    VH.osdText(K, str, x, y, size, col, o)  VT323 lettering with a hard shadow. o: { align, blink: hz }
//    VH.card(K, str, sub, t, t0, o) a full blue-screen card ("FITA 2", "1996") that flashes in on t0. o: { t1, bg }
//
// ── TIME ── VH.glitch(t, cuts, o) → 0..1 around each cut (pass as stage o.glitch) · VH.hit(t, t0, dur) one-off glitch pulse
//    VH.pop(t, t0) spring · VH.prog(t, t0, dur) · VH.count(t, t0, dur, a, b) · VH.fmt(1250) '1.250' · VH.handheld(t, amt) → {x, y, r}
//
// ── CAPTIONS ── automatic (stage o.captions !== false): blocky VT323 subtitles that snap on word by word, white with a black edge and
//    a red/cyan ghost from the tape, one key word per phrase in yellow, screen y 230-420. Phrases never cross a scene cut. Overrides:
//    VH.capEm = { wordIdx: true }, VH.capNoEm, VH.capBreak, VH.capHide = t => bool, VH.capStyle = { size, y1, y2, col, em, maxW }.
//    VH.phrases() · VH.capBottom(t) → screen y under the captions.
//
// ── PALETTE ── VH.C = { white, yellow, red, cyan, blue, green, orange, pink, purple, skin, skin2, wood, wall }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const X = window.VH = {};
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

  // ═════════════ VHS home video ═════════════
  const C = X.C = { white: '#f4f0e8', yellow: '#ffe14a', red: '#e8403a', cyan: '#3ad8e8', blue: '#2a50d8', green: '#4ab84a', orange: '#f08a2a', pink: '#f07aa8', purple: '#8a5ad8', skin: '#f0c49a', skin2: '#c88a5a', wood: '#a0683a', wall: '#e8d8b0' };
  preloadFonts('__vhfonts', ['100px VT323', '800 100px Nunito', '900 100px Nunito']);
  const osdFont = s => `${s}px VT323, "Fallback", monospace`;
  const FC = mk(SCW, SCH), F0 = FC.getContext('2d');            // footage (full res)
  const LW = 360, LH = 640;
  const SC_ = mk(LW, LH), sc = SC_.getContext('2d');             // tape resolution
  const SR = mk(LW, LH), sr = SR.getContext('2d'), SG = mk(LW, LH), sg = SG.getContext('2d');   // channel split
  const NZ = []; for (let k = 0; k < 4; k++) { const c = mk(270, 480), g = c.getContext('2d'), id = g.createImageData(270, 480), r = prng(100 + k); for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); NZ.push(c); }
  X.F = F0;

  // ── time ──
  X.handheld = (t, amt = 1) => ({ x: (nz(t * 0.7) * 14 + nz(t * 2.3 + 5) * 4) * amt, y: (nz(t * 0.6 + 9) * 12 + nz(t * 2.1 + 2) * 4) * amt, r: nz(t * 0.5 + 3) * 0.012 * amt });
  X.hit = (t, t0, dur = 0.25) => t < t0 || t > t0 + dur ? 0 : 1 - (t - t0) / dur;
  X.glitch = (t, cuts = [], o = {}) => { let k = 0; const pre = o.pre ?? 0.14, post = o.post ?? 0.2; for (const c of cuts) { if (t >= c - pre && t < c) k = Math.max(k, (t - (c - pre)) / pre); else if (t >= c && t < c + post) k = Math.max(k, 1 - (t - c) / post); } return k; };

  // ═════════════ footage props ═════════════
  const rr = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const circ = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TWO); g.fill(); };
  X.room = (F, kind = 'sala', t = 0, o = {}) => {
    const fy = o.floor ?? 1380, light = o.light ?? 1;
    if (kind === 'quintal' || kind === 'praia' || kind === 'noite') {
      const night = kind === 'noite';
      const sky = F.createLinearGradient(0, 0, 0, fy); if (night) { sky.addColorStop(0, '#0a1030'); sky.addColorStop(1, '#2a3060'); } else { sky.addColorStop(0, '#5aa0e8'); sky.addColorStop(1, '#c8e4f8'); } F.fillStyle = sky; F.fillRect(0, 0, SCW, fy);
      if (!night) { circ(F, 820, 380, 90, '#fff4c0'); F.fillStyle = 'rgba(255,255,255,0.9)'; for (const [cx, cy, s] of [[200 + (t * 6) % 300, 300, 1], [700 - (t * 4) % 200, 520, 0.7]]) { circ(F, cx, cy, 60 * s, '#ffffff'); circ(F, cx + 60 * s, cy + 10, 50 * s, '#ffffff'); circ(F, cx - 60 * s, cy + 14, 44 * s, '#ffffff'); } }
      else { circ(F, 800, 360, 70, '#f4f0c8'); F.fillStyle = '#ffffff'; const r = prng(4); for (let i = 0; i < 60; i++) F.fillRect(r() * SCW, r() * fy * 0.7, 3, 3); }
      if (kind === 'praia') { F.fillStyle = '#2a7ac8'; F.fillRect(0, fy - 260, SCW, 140); F.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 8; i++) F.fillRect(((i * 170 + t * 40) % 1300) - 100, fy - 200 + (i % 3) * 30, 90, 6); F.fillStyle = '#f0d8a0'; F.fillRect(0, fy - 120, SCW, SCH); }
      else if (night) { F.fillStyle = '#1a1a2a'; F.fillRect(0, fy - 520, 380, 520); F.fillRect(700, fy - 640, 380, 640); F.fillStyle = '#ffd870'; for (let i = 0; i < 10; i++) F.fillRect(60 + (i % 3) * 100, fy - 470 + Math.floor(i / 3) * 120, 50, 70); for (let i = 0; i < 12; i++) F.fillRect(760 + (i % 3) * 100, fy - 590 + Math.floor(i / 3) * 130, 50, 70); F.fillStyle = '#2a2a38'; F.fillRect(0, fy, SCW, SCH); }
      else { F.fillStyle = '#58a848'; F.fillRect(0, fy - 60, SCW, SCH); F.fillStyle = '#e8e0d0'; for (let x = -20; x < SCW; x += 70) { F.fillRect(x, fy - 260, 40, 220); F.beginPath(); F.moveTo(x, fy - 260); F.lineTo(x + 20, fy - 290); F.lineTo(x + 40, fy - 260); F.fill(); } F.fillRect(0, fy - 210, SCW, 24); F.fillRect(0, fy - 110, SCW, 24); F.fillStyle = '#6a4a2a'; F.fillRect(110, fy - 520, 50, 470); circ(F, 135, fy - 600, 170, '#3a8a3a'); circ(F, 60, fy - 540, 110, '#3a8a3a'); circ(F, 220, fy - 520, 110, '#4a9a42'); }
      return;
    }
    if (kind === 'estudio') { const g = F.createRadialGradient(540, 860, 100, 540, 900, 1300); g.addColorStop(0, o.wall || '#6a7ab8'); g.addColorStop(1, mixHex(o.wall || '#6a7ab8', '#000000', 0.6)); F.fillStyle = g; F.fillRect(0, 0, SCW, SCH); return; }
    // interiors: wallpaper, baseboard, floor
    const wall = o.wall || (kind === 'cozinha' ? '#d8e8d0' : kind === 'festa' ? '#f0d8c0' : C.wall);
    F.fillStyle = wall; F.fillRect(0, 0, SCW, fy);
    F.fillStyle = mixHex(wall, '#a07850', 0.18); for (let x = 0; x < SCW; x += 90) F.fillRect(x, 0, 30, fy);
    if (kind === 'cozinha') { F.fillStyle = '#ffffff'; for (let y = 700; y < fy - 300; y += 60) for (let x = (y / 60 % 2) * 30; x < SCW; x += 60) F.fillRect(x, y, 56, 56); }
    F.fillStyle = '#8a5a3a'; F.fillRect(0, fy - 30, SCW, 30);
    const fl = F.createLinearGradient(0, fy, 0, SCH); fl.addColorStop(0, '#a87a50'); fl.addColorStop(1, '#6a4a30'); F.fillStyle = fl; F.fillRect(0, fy, SCW, SCH - fy);
    F.fillStyle = 'rgba(60,30,10,0.25)'; for (let y = fy + 40; y < SCH; y += 70) F.fillRect(0, y, SCW, 4);
    if (kind === 'festa') {
      // garland of pennants and balloons on the wall
      const cols = [C.red, C.yellow, C.blue, C.green, C.pink, C.orange];
      F.strokeStyle = '#6a4a2a'; F.lineWidth = 4; F.beginPath(); F.moveTo(-20, 560); F.quadraticCurveTo(540, 720, 1100, 560); F.stroke();
      for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = lp(-20, 1100, u), y = 560 + Math.sin(Math.PI * u) * 120 - 6; F.fillStyle = cols[i % cols.length]; F.beginPath(); F.moveTo(x - 34, y); F.lineTo(x + 34, y); F.lineTo(x, y + 80); F.fill(); }
      X.balloon(F, 120, 900, 1, C.red, t); X.balloon(F, 200, 860, 0.9, C.yellow, t + 1); X.balloon(F, 960, 880, 1, C.blue, t + 2); X.balloon(F, 880, 930, 0.85, C.green, t + 3);
    }
    if (light < 1) { F.fillStyle = `rgba(10,10,30,${1 - light})`; F.fillRect(0, 0, SCW, SCH); }
  };
  X.person = (F, x, y, s, o = {}) => {
    const t = o.t || 0, shirt = o.shirt || C.blue, pants = o.pants || '#3a3a5a', skin = o.skin || C.skin, hair = o.hair || '#4a2a1a';
    const jump = o.jump || 0, breathe = Math.sin(t * 2.2) * 4, fl = o.flip ? -1 : 1;
    F.save(); F.translate(x, y - jump); F.scale(s * fl, s); F.rotate((o.lean || 0) * DEG);
    // legs
    rr(F, -70, -330, 60, 330, 26, pants); rr(F, 10, -330, 60, 330, 26, pants); rr(F, -82, -24, 82, 30, 14, '#2a2a2a'); rr(F, 0, -24, 82, 30, 14, '#2a2a2a');
    // arms (behind / in front)
    const armL = o.cheer ? -150 * o.cheer : o.wave ? -130 : 10, armR = o.cheer ? 150 * o.cheer : o.wave ? 140 + Math.sin(t * 12) * 25 * o.wave : -10;
    const arm = (ax, ang, len) => { F.save(); F.translate(ax, -560 + breathe); F.rotate(ang * DEG); rr(F, -24, 0, 48, len, 24, shirt); circ(F, 0, len, 26, skin); F.restore(); };
    arm(-96, armL, 260);
    // torso
    rr(F, -110, -600 + breathe, 220, 300, 60, shirt); F.fillStyle = 'rgba(255,255,255,0.18)'; F.fillRect(-90, -540 + breathe, 180, 20);
    arm(96, -armR, 260);
    // head
    const hy = -700 + breathe, lk = (o.look || 0) * 18;
    rr(F, -22, -630 + breathe, 44, 50, 10, skin);
    circ(F, 0, hy, 105, skin);
    F.fillStyle = hair; F.beginPath(); F.arc(0, hy - 10, 110, Math.PI * 1.02, Math.PI * 1.98); F.fill(); rr(F, -112, hy - 40, 40, 90, 20, hair); rr(F, 72, hy - 40, 40, 90, 20, hair);
    if (o.hat) { F.fillStyle = o.hat; F.beginPath(); F.moveTo(-60, hy - 90); F.lineTo(0, hy - 270); F.lineTo(60, hy - 90); F.fill(); circ(F, 0, hy - 270, 16, C.yellow); }
    const bl = (t % 3.3) > 3.18 ? 0.2 : 1;
    F.fillStyle = '#2a1a1a'; F.beginPath(); F.ellipse(-36 + lk, hy - 5, 11, 15 * bl, 0, 0, TWO); F.ellipse(36 + lk, hy - 5, 11, 15 * bl, 0, 0, TWO); F.fill();
    F.fillStyle = 'rgba(240,120,120,0.35)'; circ(F, -62 + lk, hy + 30, 20 + (o.blow || 0) * 14, 'rgba(240,120,120,0.35)'); circ(F, 62 + lk, hy + 30, 20 + (o.blow || 0) * 14, 'rgba(240,120,120,0.35)');
    F.strokeStyle = '#7a3a3a'; F.lineWidth = 9; F.lineCap = 'round'; F.beginPath();
    if (o.blow) { F.fillStyle = '#7a3a3a'; F.arc(lk, hy + 45, 14, 0, TWO); F.fill(); } else { F.arc(lk, hy + 25, 36, 0.2 * Math.PI, 0.8 * Math.PI); F.stroke(); }
    F.restore();
  };
  X.cake = (F, x, y, s, o = {}) => {
    const n = o.candles ?? 5, t = o.t || 0, lit = o.lit ?? 1, col = o.col || C.pink;
    F.save(); F.translate(x, y); F.scale(s, s);
    F.fillStyle = 'rgba(0,0,0,0.25)'; F.beginPath(); F.ellipse(0, 0, 260, 40, 0, 0, TWO); F.fill();
    F.fillStyle = '#f4f4f4'; F.beginPath(); F.ellipse(0, -10, 250, 36, 0, 0, TWO); F.fill();
    rr(F, -200, -230, 400, 220, 30, '#f8e8d0'); F.fillStyle = col; F.fillRect(-200, -150, 400, 40); F.beginPath(); F.ellipse(0, -230, 200, 40, 0, 0, TWO); F.fillStyle = '#fff4f8'; F.fill();
    for (let i = 0; i < 9; i++) circ(F, -180 + i * 45, -228 + Math.sin(i) * 8, 14, i % 2 ? C.red : C.yellow);
    for (let i = 0; i < n; i++) { const cx = -150 + i * (300 / Math.max(1, n - 1)), cy = -250; rr(F, cx - 9, cy - 90, 18, 90, 6, [C.blue, C.yellow, C.green, C.red, C.purple, C.cyan][i % 6]); if (lit > 0.05) { const fl = 1 + Math.sin(t * 17 + i) * 0.15; F.fillStyle = `rgba(255,200,80,${0.22 * lit})`; F.beginPath(); F.arc(cx, cy - 112, 24, 0, TWO); F.fill(); F.fillStyle = `rgba(255,230,120,${lit})`; F.beginPath(); F.ellipse(cx, cy - 115, 11 * fl, 22 * fl, 0, 0, TWO); F.fill(); } else { F.strokeStyle = 'rgba(200,200,200,0.6)'; F.lineWidth = 5; F.beginPath(); F.moveTo(cx, cy - 95); F.quadraticCurveTo(cx + 20, cy - 140 - (t % 1) * 30, cx - 10, cy - 190); F.stroke(); } }
    F.restore();
  };
  X.balloon = (F, x, y, s, col, t = 0) => { const bx = x + Math.sin(t * 1.3) * 10 * s, by = y + Math.sin(t * 1.7) * 8 * s; F.strokeStyle = 'rgba(80,60,40,0.8)'; F.lineWidth = 3; F.beginPath(); F.moveTo(bx, by + 110 * s); F.quadraticCurveTo(bx - 20 * s, by + 220 * s, bx + 10 * s, by + 330 * s); F.stroke(); F.fillStyle = col; F.beginPath(); F.ellipse(bx, by, 80 * s, 100 * s, 0, 0, TWO); F.fill(); F.beginPath(); F.moveTo(bx - 12 * s, by + 110 * s); F.lineTo(bx + 12 * s, by + 110 * s); F.lineTo(bx, by + 96 * s); F.fill(); F.fillStyle = 'rgba(255,255,255,0.45)'; F.beginPath(); F.ellipse(bx - 28 * s, by - 36 * s, 16 * s, 30 * s, -0.4, 0, TWO); F.fill(); };
  X.gift = (F, x, y, s, col = C.red, o = {}) => { F.save(); F.translate(x, y); F.scale(s, s); rr(F, -120, -200, 240, 200, 10, col); F.fillStyle = o.ribbon || C.yellow; F.fillRect(-20, -200, 40, 200); F.fillRect(-120, -120, 240, 36); rr(F, -136, -230, 272, 50, 10, mixHex(col, '#000000', 0.12)); F.fillStyle = o.ribbon || C.yellow; F.fillRect(-20, -230, 40, 50); F.beginPath(); F.ellipse(-46, -248, 44, 24, -0.4, 0, TWO); F.ellipse(46, -248, 44, 24, 0.4, 0, TWO); F.fill(); F.restore(); };
  X.confetti = (F, t, t0, o = {}) => { if (t < t0) return; const r = prng(o.seed ?? 3), n = o.n ?? 70, cols = [C.red, C.yellow, C.blue, C.green, C.pink, C.orange]; for (let i = 0; i < n; i++) { const x0 = r() * SCW, sp = 200 + r() * 300, ph = r() * TWO, dt = t - t0 - r() * 0.4; if (dt < 0) continue; const y = -40 + dt * sp; if (y > SCH) continue; F.save(); F.translate(x0 + Math.sin(dt * 3 + ph) * 40, y); F.rotate(dt * 5 + ph); F.fillStyle = cols[i % cols.length]; F.fillRect(-12, -6, 24, 12); F.restore(); } };
  X.sofa = (F, x, y, s, col = '#8a3a3a') => { F.save(); F.translate(x, y); F.scale(s, s); rr(F, -320, -300, 640, 200, 40, mixHex(col, '#000000', 0.15)); rr(F, -340, -160, 680, 140, 40, col); rr(F, -380, -240, 110, 240, 40, mixHex(col, '#000000', 0.1)); rr(F, 270, -240, 110, 240, 40, mixHex(col, '#000000', 0.1)); F.fillStyle = '#3a2a1a'; F.fillRect(-320, -20, 30, 20); F.fillRect(290, -20, 30, 20); F.restore(); };
  X.lamp = (F, x, y, s, on = 1) => { F.save(); F.translate(x, y); F.scale(s, s); F.fillStyle = '#5a4a3a'; F.fillRect(-8, -420, 16, 420); rr(F, -70, -20, 140, 20, 8, '#5a4a3a'); if (on) { const g = F.createRadialGradient(0, -460, 10, 0, -460, 300); g.addColorStop(0, 'rgba(255,220,140,0.5)'); g.addColorStop(1, 'rgba(255,220,140,0)'); F.fillStyle = g; F.fillRect(-300, -760, 600, 600); } F.fillStyle = on ? '#fff0c0' : '#e8d8b0'; F.beginPath(); F.moveTo(-60, -420); F.lineTo(60, -420); F.lineTo(100, -540); F.lineTo(-100, -540); F.fill(); F.restore(); };
  X.plant = (F, x, y, s) => { F.save(); F.translate(x, y); F.scale(s, s); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32; F.fillStyle = i % 2 ? '#3a8a3a' : '#4aa04a'; F.beginPath(); F.ellipse(Math.cos(a) * 110, -150 + Math.sin(a) * 110, 30, 90, a + Math.PI / 2, 0, TWO); F.fill(); } F.fillStyle = '#b8603a'; F.beginPath(); F.moveTo(-80, -140); F.lineTo(80, -140); F.lineTo(60, 0); F.lineTo(-60, 0); F.fill(); F.restore(); };
  X.window = (F, x, y, w, h, o = {}) => { rr(F, x - 20, y - 20, w + 40, h + 40, 8, '#f4f0e8'); const g = F.createLinearGradient(0, y, 0, y + h); if (o.night) { g.addColorStop(0, '#0a1030'); g.addColorStop(1, '#2a3060'); } else { g.addColorStop(0, '#6ab0f0'); g.addColorStop(1, '#d8eef8'); } F.fillStyle = g; F.fillRect(x, y, w, h); F.fillStyle = '#f4f0e8'; F.fillRect(x + w / 2 - 8, y, 16, h); F.fillRect(x, y + h / 2 - 8, w, 16); if (o.curtain !== false) { F.fillStyle = o.curtain || '#c84a4a'; F.fillRect(x - 60, y - 40, 90, h + 80); F.fillRect(x + w - 30, y - 40, 90, h + 80); } };
  X.tv = (F, x, y, w, h, t, o = {}, fn) => {
    F.save();
    rr(F, x - w / 2 - 50, y - h / 2 - 50, w + 100, h + 140, 30, o.body || '#3a3430'); F.fillStyle = 'rgba(255,255,255,0.08)'; F.fillRect(x - w / 2 - 40, y - h / 2 - 44, w + 80, 10);
    rr(F, x - w / 2 - 50, y + h / 2 + 90, w + 100, 30, 8, '#2a2420'); F.fillStyle = '#5a4a3a'; F.fillRect(x - w / 2, y + h / 2 + 120, 30, 120); F.fillRect(x + w / 2 - 30, y + h / 2 + 120, 30, 120);
    for (let i = 0; i < 3; i++) circ(F, x + w / 2 - 20 - i * 50, y + h / 2 + 50, 14, '#1a1614');
    if (o.label) { F.fillStyle = '#d8d0c0'; F.font = osdFont(40); F.textAlign = 'left'; F.textBaseline = 'middle'; F.fillText(o.label, x - w / 2, y + h / 2 + 52); }
    F.fillStyle = '#0a0a0a'; F.beginPath(); F.roundRect(x - w / 2, y - h / 2, w, h, 40); F.fill();
    const on = o.on ?? 1;
    if (on > 0.01 && fn) { F.save(); F.beginPath(); F.roundRect(x - w / 2, y - h / 2, w, h, 40); F.clip(); F.translate(x - w / 2, y - h / 2); F.globalAlpha = on; fn(F, w, h); F.globalAlpha = 1; F.fillStyle = 'rgba(0,0,0,0.2)'; for (let yy = 0; yy < h; yy += 8) F.fillRect(0, yy, w, 3); const g = F.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); F.fillStyle = g; F.fillRect(0, 0, w, h); F.restore(); }
    F.fillStyle = 'rgba(255,255,255,0.10)'; F.beginPath(); F.ellipse(x - w * 0.22, y - h * 0.28, w * 0.25, h * 0.12, -0.3, 0, TWO); F.fill();
    F.restore();
  };
  X.cassette = (F, x, y, s, o = {}) => {
    F.save(); F.translate(x, y); F.rotate((o.rot || 0) * DEG); F.scale(s, s);
    F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.roundRect(-370, -200, 760, 420, 20); F.fill();
    rr(F, -380, -220, 760, 420, 20, '#1a1a1e'); rr(F, -360, -200, 720, 380, 14, '#26262c');
    rr(F, -300, -190, 600, 170, 8, '#f4f0e0'); F.fillStyle = o.col || C.red; F.fillRect(-300, -190, 600, 34);
    F.fillStyle = '#2a2aa0'; F.font = `italic 800 ${o.labelSize || 74}px Nunito, "Fallback", sans-serif`; F.textAlign = 'center'; F.textBaseline = 'middle'; F.save(); F.translate(0, -88); F.rotate(-0.03); F.fillText(o.label || 'FITA 1', 0, 0); F.restore();
    F.strokeStyle = 'rgba(40,40,160,0.35)'; F.lineWidth = 3; for (let i = 0; i < 2; i++) { F.beginPath(); F.moveTo(-270, -48 + i * 0); F.lineTo(270, -48); F.stroke(); }
    rr(F, -230, 10, 460, 140, 70, '#0e0e10'); for (const sx of [-1, 1]) { circ(F, sx * 140, 80, 56, '#3a2a20'); circ(F, sx * 140, 80, 26, '#d8d8d8'); }
    F.fillStyle = 'rgba(255,255,255,0.06)'; F.fillRect(-360, -200, 720, 30);
    F.restore();
  };
  X.polaroid = (F, x, y, w, h, o = {}, fn) => {
    F.save(); F.translate(x, y); F.rotate((o.rot || 0) * DEG);
    F.fillStyle = 'rgba(0,0,0,0.3)'; F.fillRect(-w / 2 + 14, -h / 2 + 18, w, h + h * 0.22);
    F.fillStyle = '#f8f6f0'; F.fillRect(-w / 2 - 30, -h / 2 - 30, w + 60, h + 60 + h * 0.22);
    F.save(); F.beginPath(); F.rect(-w / 2, -h / 2, w, h); F.clip(); F.translate(-w / 2, -h / 2); if (fn) fn(F, w, h); else { F.fillStyle = '#5a6a8a'; F.fillRect(0, 0, w, h); } F.restore();
    if (o.caption) { F.fillStyle = '#2a2a80'; F.font = `italic 800 ${Math.round(h * 0.12)}px Nunito, "Fallback", sans-serif`; F.textAlign = 'center'; F.textBaseline = 'middle'; F.fillText(o.caption, 0, h / 2 + h * 0.13); }
    F.restore();
  };
  X.calendar = (F, x, y, s, o = {}) => {
    F.save(); F.translate(x, y); F.scale(s, s);
    rr(F, -200, -260, 400, 520, 20, '#f8f4ec'); F.fillStyle = C.red; F.fillRect(-200, -260, 400, 120); F.fillStyle = '#ffffff'; F.font = osdFont(80); F.textAlign = 'center'; F.textBaseline = 'middle'; F.fillText(o.month || 'NOV', 0, -200);
    F.fillStyle = '#2a2a2a'; F.font = '900 240px Nunito, "Fallback", sans-serif'; F.fillText(String(o.day ?? 28), 0, 40);
    for (let i = -1; i <= 1; i++) circ(F, i * 120, -270, 16, '#5a5a5a');
    if (o.tear) { F.save(); F.translate(0, -140); F.rotate(-o.tear * 0.6); F.translate(o.tear * 300, o.tear * 500); rr(F, -200, 0, 400, 400, 10, '#f8f4ec'); F.restore(); }
    F.restore();
  };
  X.phone = (F, x, y, s, o = {}) => { const sh = (o.ring || 0) * Math.sin((o.t || 0) * 60) * 0.06; F.save(); F.translate(x, y); F.rotate(sh); F.scale(s, s); rr(F, -70, -320, 140, 420, 40, '#d8d4cc'); F.fillStyle = '#1a1a1a'; F.fillRect(-12, -400, 24, 90); rr(F, -50, -270, 100, 80, 10, '#7a9a7a'); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) rr(F, -48 + c * 36, -160 + r * 50, 26, 34, 6, '#5a5a5a'); F.restore(); };
  X.camcorder = (F, x, y, s, o = {}) => { F.save(); F.translate(x, y); F.scale(s, s); rr(F, -260, -120, 420, 220, 40, '#2a2a2e'); rr(F, 140, -90, 160, 160, 30, '#1a1a1e'); circ(F, 300, -10, 70, '#0a0a10'); circ(F, 300, -10, 40, '#2a3a6a'); circ(F, 285, -25, 12, 'rgba(255,255,255,0.4)'); rr(F, -240, -200, 180, 90, 14, '#3a3a40'); if (o.rec !== false && Math.floor((o.t || 0) * 2) % 2 === 0) circ(F, -200, -80, 14, C.red); F.restore(); };
  X.title = (F, str, x, y, size, o = {}) => {
    const s = o.chars != null ? String(str).slice(0, Math.max(0, o.chars)) : String(str), cols = o.colors || [C.yellow, C.cyan, C.pink, C.green, C.orange];
    F.save(); F.font = `900 ${size}px Nunito, "Fallback", sans-serif`; F.textBaseline = 'middle'; F.textAlign = 'left'; F.lineJoin = 'round';
    const full = F.measureText(String(str)).width; let cx = (o.align || 'center') === 'center' ? x - full / 2 : (o.align === 'right' ? x - full : x);
    for (let i = 0; i < s.length; i++) { const ch = s[i], w = F.measureText(ch).width, yy = y + (o.wave ? Math.sin((o.t || 0) * 6 + i * 0.7) * size * 0.06 * o.wave : 0); F.lineWidth = size * 0.16; F.strokeStyle = '#101018'; F.strokeText(ch, cx, yy); F.fillStyle = cols[i % cols.length]; F.fillText(ch, cx, yy); F.fillStyle = 'rgba(255,255,255,0.35)'; F.fillRect(cx + w * 0.15, yy - size * 0.28, w * 0.25, size * 0.08); cx += w; }
    F.restore(); return full;
  };

  // ═════════════ on-screen display (crisp) ═════════════
  X.osdText = (K, str, x, y, size, col = '#ffffff', o = {}) => {
    if (o.blink && Math.floor(o.t * o.blink * 2) % 2) return 0;
    K.save(); K.font = osdFont(size); K.textBaseline = 'middle'; K.textAlign = o.align || 'left';
    K.fillStyle = 'rgba(0,0,0,0.85)'; K.fillText(str, x + size * 0.06, y + size * 0.06); K.fillStyle = col; K.fillText(str, x, y);
    const w = K.measureText(str).width; K.restore(); return w;
  };
  X.card = (K, str, sub, t, t0, o = {}) => {
    const t1 = o.t1 ?? t0 + 1.2; if (t < t0 || t > t1) return;
    K.save(); K.fillStyle = o.bg || '#1838c8'; K.fillRect(0, 0, SCW, SCH);
    X.osdText(K, str, 540, 900, o.size || 150, '#ffffff', { align: 'center' }); if (sub) X.osdText(K, sub, 540, 1040, 72, '#ffffff', { align: 'center' });
    K.restore();
  };
  function drawOSD(K, t, d) {
    if (!d) return;
    const mode = d.mode, m = 'rgba(255,255,255,0.95)';
    if (mode) {
      const icon = { PLAY: '▶', REC: '●', PAUSE: '❚❚', REW: '◀◀', FF: '▶▶', STOP: '■' }[mode] || '';
      if (mode === 'REC') { if (Math.floor(t * 1.6) % 2 === 0) { K.save(); K.fillStyle = '#ff2a2a'; K.beginPath(); K.arc(96, 120, 22, 0, TWO); K.fill(); K.restore(); } X.osdText(K, 'REC', 132, 120, 76, '#ffffff'); }
      else { X.osdText(K, icon + ' ' + mode, 76, 120, 76, m, { blink: mode === 'PAUSE' ? 1 : 0, t }); }
      X.osdText(K, 'SP', 1004, 120, 64, m, { align: 'right' });
    }
    if (d.counter) { const tt = Math.floor((d.counterStart ?? 0) + t), hh = Math.floor(tt / 3600), mm = Math.floor(tt / 60) % 60, ss = tt % 60; X.osdText(K, `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, 1004, 1330, 64, m, { align: 'right' }); }
    if (d.date) X.osdText(K, d.date, 76, 1400, 76, m);
    if (d.clock) { const [h0, m0] = String(d.clock).split(':').map(Number); const mm = (m0 + Math.floor(t / 60)) % 60; X.osdText(K, `${String(h0).padStart(2, ' ')}:${String(mm).padStart(2, '0')}`, 76, 1330, 76, m); }
    if (d.battery) { K.save(); K.strokeStyle = '#ffffff'; K.lineWidth = 5; K.strokeRect(880, 1380, 90, 44); K.fillStyle = '#ffffff'; K.fillRect(970, 1392, 10, 20); for (let i = 0; i < 3; i++) K.fillRect(890 + i * 27, 1388, 20, 28); K.restore(); }
    if (d.frame) { K.save(); K.strokeStyle = 'rgba(255,255,255,0.8)'; K.lineWidth = 6; for (const [x, y, sx, sy] of [[60, 200, 1, 1], [1020, 200, -1, 1], [60, 1460, 1, -1], [1020, 1460, -1, -1]]) { K.beginPath(); K.moveTo(x, y + sy * 70); K.lineTo(x, y); K.lineTo(x + sx * 70, y); K.stroke(); } K.restore(); }
  }

  // ═════════════ stage: footage → tape ═════════════
  X.stage = (K, t, o = {}, fn) => {
    const tf = typeof o.pause === 'number' ? Math.min(t, o.pause) : t;      // pause: the footage stops at that time (pure function of t)
    const hh = X.handheld(tf, o.shake ?? 1), cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, o.cam || {});
    const gl = cl01(o.glitch || 0), rew = cl01(o.rew || 0);
    // 1 · footage
    {
      F0.setTransform(1, 0, 0, 1, 0, 0); F0.globalAlpha = 1; F0.fillStyle = '#101010'; F0.fillRect(0, 0, SCW, SCH);
      F0.save(); F0.translate(SCW / 2, SCH / 2); F0.rotate((cam.r || 0) + hh.r); const z = (cam.z || 1) * (1 + 0.035 * (o.shake ?? 1)); F0.scale(z, z); F0.translate(-SCW / 2 - (cam.x || 0) + hh.x, -SCH / 2 - (cam.y || 0) + hh.y);
      if (fn) { try { fn(F0, tf); } catch (e) { console.error('vhs scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
      F0.restore();
      // 2 · tape resolution, colour of an old tape
      sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'source-over'; sc.filter = `blur(0.6px) saturate(${o.sat ?? 0.92}) contrast(0.94) brightness(1.04)`; sc.drawImage(FC, 0, 0, LW, LH); sc.filter = 'none';
      sc.globalCompositeOperation = 'soft-light'; sc.fillStyle = `rgba(255,190,120,${o.warm ?? 0.15})`; sc.fillRect(0, 0, LW, LH);
      sc.globalCompositeOperation = 'lighten'; sc.fillStyle = 'rgb(18,14,24)'; sc.fillRect(0, 0, LW, LH); sc.globalCompositeOperation = 'source-over';
    }
    // 3 · channel split
    sr.globalCompositeOperation = 'copy'; sr.drawImage(SC_, 0, 0); sr.globalCompositeOperation = 'multiply'; sr.fillStyle = '#ff0000'; sr.fillRect(0, 0, LW, LH); sr.globalCompositeOperation = 'destination-in'; sr.drawImage(SC_, 0, 0); sr.globalCompositeOperation = 'source-over';
    sg.globalCompositeOperation = 'copy'; sg.drawImage(SC_, 0, 0); sg.globalCompositeOperation = 'multiply'; sg.fillStyle = '#00ffff'; sg.fillRect(0, 0, LW, LH); sg.globalCompositeOperation = 'destination-in'; sg.drawImage(SC_, 0, 0); sg.globalCompositeOperation = 'source-over';
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over'; K.imageSmoothingEnabled = true;
    K.fillStyle = '#000'; K.fillRect(0, 0, SCW, SCH);
    const bleed = (o.bleed ?? 1) * (3 + gl * 22 + rew * 10), wob = (o.wobble ?? 1);
    const trk = cl01(o.tracking || 0), trY = ((t * 0.18) % 1.3 - 0.15) * SCH;
    const strips = 48, sh = SCH / strips;
    for (let i = 0; i < strips; i++) {
      const y0 = i * sh, dTr = Math.abs(y0 - trY); let dx = nz(t * 3.1 + i * 0.37) * 1.5 * wob + Math.sin(i * 0.9 + t * 40) * 0.6 * wob;
      if (trk > 0 && dTr < 160) dx += (1 - dTr / 160) * 26 * trk * nz(t * 30 + i);
      if (gl > 0 && hs(i * 3.7 + Math.floor(t * 20)) < gl * 0.5) dx += (hs(i + Math.floor(t * 20)) - 0.5) * 160 * gl;
      if (rew > 0) dx += (hs(i * 1.3 + Math.floor(t * 24)) - 0.5) * 60 * rew;
      if (i > strips - 3) dx += (i - (strips - 3)) * 14 * wob;          // head-switching skew at the bottom
      const sy = y0 / SCH * LH, shh = sh / SCH * LH;
      K.globalCompositeOperation = 'source-over'; K.drawImage(SG, 0, sy, LW, shh, dx - bleed, y0, SCW, sh + 1);
      K.globalCompositeOperation = 'lighter'; K.drawImage(SR, 0, sy, LW, shh, dx + bleed, y0, SCW, sh + 1);
    }
    K.globalCompositeOperation = 'source-over';
    // 4 · noise, scanlines, tracking band, rewind lines, snow, blue screen
    const nzA = (o.noise ?? 0.1) + gl * 0.15 + rew * 0.1;
    K.globalCompositeOperation = 'overlay'; K.globalAlpha = Math.min(1, nzA * 1.4); K.drawImage(NZ[Math.floor(t * 30) % 4], 0, 0, SCW, SCH); K.globalAlpha = 1;
    K.globalCompositeOperation = 'source-over'; K.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < SCH; y += 6) K.fillRect(0, y, SCW, 2);
    if (trk > 0) { const r = prng(Math.floor(t * 30)); K.fillStyle = '#ffffff'; for (let i = 0; i < 70 * trk; i++) { const y = trY + (r() - 0.5) * 120; K.globalAlpha = 0.25 + r() * 0.5; K.fillRect(r() * SCW, y, 20 + r() * 220, 3); } K.globalAlpha = 1; }
    if (rew > 0) { const r = prng(Math.floor(t * 24) + 7); for (let i = 0; i < 6; i++) { const y = r() * SCH, h = 20 + r() * 50; K.globalAlpha = 0.5 * rew; K.fillStyle = '#d8d8e8'; K.fillRect(0, y, SCW, h); K.globalAlpha = 0.8 * rew; K.drawImage(NZ[i % 4], 0, 0, 270, 10, 0, y, SCW, h); } K.globalAlpha = 1; }
    const sn = cl01(o.snow || 0); if (sn > 0) { K.globalAlpha = sn; K.drawImage(NZ[Math.floor(t * 30 + 1) % 4], 0, 0, SCW, SCH); K.globalAlpha = 1; }
    // bottom head-switching noise strip
    { const r = prng(Math.floor(t * 30) + 3); K.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 18; i++) K.fillRect(r() * SCW, SCH - 40 + r() * 36, 30 + r() * 140, 3); }
    // glitch blocks: copy slices of the frame sideways, colour tears
    if (gl > 0.02) {
      const r = prng(Math.floor(t * 24) * 13 + 5), cv = K.canvas;
      for (let i = 0; i < 10 * gl; i++) { const y = r() * SCH, h = 30 + r() * 160, dx = (r() - 0.5) * 300 * gl; K.drawImage(cv, 0, y, SCW, h, dx, y + (r() - 0.5) * 20, SCW, h); }
      for (let i = 0; i < 6 * gl; i++) { K.globalCompositeOperation = 'lighter'; K.fillStyle = [C.red, C.cyan, '#ff00ff', '#00ff66'][i % 4]; K.globalAlpha = 0.35 * gl; K.fillRect(r() * SCW, r() * SCH, 80 + r() * 400, 10 + r() * 60); }
      K.globalCompositeOperation = 'source-over'; K.globalAlpha = 1;
    }
    const bl = cl01(o.blue || 0); if (bl > 0) { K.globalAlpha = bl; K.fillStyle = '#1838c8'; K.fillRect(0, 0, SCW, SCH); K.globalAlpha = 1; if (bl > 0.6) X.osdText(K, o.blueText || 'PLAY ▶', 540, 960, 110, '#ffffff', { align: 'center' }); }
    // vignette + soft edge
    const vg = K.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)'); K.fillStyle = vg; K.fillRect(0, 0, SCW, SCH);
    // 5 · on-screen display + captions
    drawOSD(K, t, o.osd);
    if (o.top) { try { o.top(K, t); } catch (e) { console.error('vhs top: ' + e.message); } }
    if (o.captions !== false) { try { X.captions(K, t); } catch (e) { console.error('vhs captions: ' + e.message); } }
    K.restore();
  };

  // ═════════════ captions ═════════════
  const CAP = X.capStyle = Object.assign({ size: 104, maxW: 940, y1: 310, y2: [252, 360], col: '#ffffff', em: C.yellow, lead: 0.1, maxWords: 4 }, X.capStyle || {});
  let PH = null;
  const measureO = (s, size) => { F0.save(); F0.font = osdFont(size); const w = F0.measureText(s).width; F0.restore(); return w; };
  function layoutCap(p) { let fs = CAP.size; const sp = measureO(' ', fs); const wd = p.words.map(w => measureO(w.toUpperCase(), fs)); const b = balance(wd, sp, CAP.maxW); if (b.w > CAP.maxW) fs = Math.floor(fs * CAP.maxW / b.w); p.fs = fs; p.lines = b.lines.map(L => L.map(k => p.ix[k])); }
  X.phrases = () => (PH || (PH = buildPhrases(CAP.maxWords, CAP.lead, layoutCap)));
  X.capHide = X.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  X.capBottom = t => { const p = X.phrases().find(q => t >= q.show && t < q.end); if (!p) return 160; return (p.lines.length === 1 ? CAP.y1 : CAP.y2[1]) + p.fs * 0.6; };
  X.captions = (K, t) => {
    if (X.capHide(t)) return; const ph = X.phrases(), ws = WORDS; const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, ys = p.lines.length === 1 ? [CAP.y1] : CAP.y2, sp = measureO(' ', fs);
    K.save(); K.font = osdFont(fs); K.textBaseline = 'middle'; K.textAlign = 'left'; K.lineJoin = 'round';
    p.lines.forEach((Ln, li) => {
      const items = Ln.map(i => ({ i, s: cleanCap(ws[i].w).toUpperCase(), em: p.em.includes(i) })), wds = items.map(it => measureO(it.s, fs));
      let x = 540 - (wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1)) / 2; const y = ys[li];
      items.forEach((it, k) => {
        const ta = Math.max(p.show, ws[it.i].s - CAP.lead);
        if (t >= ta) {
          const jit = t - ta < 0.08 ? (hs(it.i * 7 + Math.floor(t * 60)) - 0.5) * 16 : 0;
          K.globalCompositeOperation = 'lighter'; K.globalAlpha = 0.55; K.fillStyle = '#ff2030'; K.fillText(it.s, x + 5 + jit, y); K.fillStyle = '#20e0ff'; K.fillText(it.s, x - 5 + jit, y); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
          K.lineWidth = fs * 0.14; K.strokeStyle = '#000000'; K.strokeText(it.s, x + jit, y); K.fillStyle = it.em ? CAP.em : CAP.col; K.fillText(it.s, x + jit, y);
        }
        x += wds[k] + sp;
      });
    });
    K.restore();
  };
})();
