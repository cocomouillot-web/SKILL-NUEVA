/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ watercolor_kit.js · format "aquarela" · WATERCOLOUR kit (window.AQ) ═══════════════════════
// The watercolour look as reusable, pure-of-t drawing functions. Draw on K. Every function draws in the ctx's CURRENT
// coordinates (scene space inside draw(), screen space inside back()/top()). Textures (paper, washes, pigment mottling) are
// built once from fixed seeds and cached, so frames are deterministic and fast.
//
// ── LOOK ── warm cold-press paper with tooth; transparent colour washes that BLOOM in from a point, pool darker at their
//    edges, granulate and dry a little lighter; indigo-sepia ink lines with a living, tapered width drawn over the washes
//    (slightly off-register, like a real sketch); gentle round characters with closed, calm eyes and rosy cheeks; soft
//    landscapes. Transitions are paint splashes. Captions are hand-lettered brush text with one painted key word.
//
// ── TIME ── most functions take `age` = t - t0 in seconds (nothing before 0, blooms over o.dur, then dries a little lighter)
//    or `p` = 0..1 draw-in progress for ink lines. AQ.prog(t, t0, dur) gives an eased p.
//
// ── PAPER (screen space, call in back(T, K, t)) ──
//    AQ.bg(K, t, o)                 the paper. o: { tone: '#f6f0e4', sky: null | {age, top, mid, horizon: 1150} (a painted sky
//                                   wash blooming from the top), vignette: true }
//    AQ.paperTop(K, a = 0.55)       the paper tooth multiplied OVER everything (call first in top(); AQ.captions does it for you)
//
// ── PAINT ──
//    AQ.wash(K, cx, cy, w, h, col, age, o)  a cached watercolour blob (layered, edge-darkened, granulated) that blooms in.
//                                   o: { seed, dur: 0.9, from: [-1..1, -1..1] bloom origin inside the blob, dry: 0.86, a: 1,
//                                   rot (deg), shape: 'blob'|'band' (long horizontal brush wash)|'round' }
//    AQ.paint(K, pts, col, o)       watercolour fill of ANY shape [[x, y], ...]: transparent pigment, mottling, pooled dark
//                                   edge, off-register. o: { a: 0.62, age, dur: 0.6, from: [x, y] (bloom origin, local coords),
//                                   edge: 1, mottle: 1, off: [3, 2], solid: 0 (1 = opaque object over reserved paper), volume }
//    AQ.brush(K, pts, w, col, p, o) a painted brush stroke along a path (tapered ribbon, wet edge). o: { a: 0.55, seed }
//    AQ.splat(K, x, y, age, o)      paint splatter droplets flying out (o: { n: 26, r: 220, col, seed, size: 1, dur: 0.35 })
//    AQ.drip(K, x, y, age, o)       one drop landing and blooming into a ring (o: { col, r: 40 })
//    AQ.solid(K, pts, col, o)       a SOLID object: paper reserved under one unified wash (+ soft volume), so overlapping
//                                   objects and parts never show through each other. Use it for people, props, crowns, sun.
//    AQ.shade(col, k) · AQ.mix(a, b, f)  colour helpers (k < 1 darker).   AQ.pal  the palette.
//
// ── INK ──
//    AQ.ink(K, pts, p, o)           tapered, living ink line along a polyline (draw-in with p). o: { lw: 3.2, col, a: 0.9,
//                                   taper: true, seed, closed }
//    AQ.inkCircle(K, cx, cy, r, p, o) · AQ.inkLine(K, x0, y0, x1, y1, p, o) · AQ.path(cmds, closed) (M L Q C A) → pts
//    AQ.hatch(K, pts, p, o)         loose pen hatching inside a shape (o: { gap: 16, ang: -35, lw: 1.6 })
//
// ── SCENERY (all animated by t; each takes age for its bloom) ──
//    AQ.sky(K, t, age, o)           full-width sky wash (o: { top, mid, horizon, seed })      [screen or scene space]
//    AQ.sun(K, x, y, r, age, o)     warm round wash + glow ring.   AQ.cloud(K, x, y, s, age, t, o) drifting soft cloud
//    AQ.hill(K, y, amp, col, age, o) a painted ridge across the frame (o: { seed, x0: -60, x1: 1140, depth: 900, freq })
//    AQ.mountains(K, y, col, age, o) jagged far range with ink ridge + snow (o: { seed, h: 320 })
//    AQ.sea(K, y, t, age, o)        sea band with moving ink wave strokes and sparkles (o: { col, depth: 700 })
//    AQ.tree(K, x, y, s, t, age, o) round tree: inked trunk + 3 foliage washes that sway (o: { col, trunk, ink: false })
//    AQ.grass(K, x0, x1, y, t, p, o) ink grass blades swaying in the wind (o: { n, h: 60, wind: 1 })
//    AQ.flower(K, x, y, s, col, t, age) · AQ.leaf(K, x, y, s, rot, col, age) · AQ.bird(K, x, y, s, t, o) (ink gull, flapping)
//    AQ.wind(K, x, y, w, t, o)      flowing ink wind curls (o: { n: 3, a })
//
// ── PEOPLE & PROPS ──
//    AQ.person(K, x, y, s, st)      gentle illustrated person, feet (or seat) at x, y, ~600 px tall at s = 1 standing.
//                                   st: { t, age (bloom), p (ink draw-in), pose: 'stand'|'sit', arms: 'down'|'chest'|'open'|
//                                   'phone'|'wave', eyes: 'closed'|'open'|'wide', breath: 0..1 (rises with a breath),
//                                   hair: col, hairStyle: 'bob'|'bun'|'short', coat: col, trousers: col, skin: col,
//                                   scarf: col|null, wind: 0..1, tilt: deg, mouth: 'smile'|'calm'|'o', blush: 0..1,
//                                   phoneBuzz: 0..1 }  returns anchors { head, handL, handR, chest }
//    AQ.cup(K, x, y, s, t, age, o)  tea cup with curling steam.   AQ.phone(K, x, y, s, t, age, o) phone with buzzing lines
//                                   and notification washes (o: { buzz: 0..1, n: 3 notifications shown, col }).
//    AQ.clock(K, x, y, r, t, age, o) wall clock, hands from o.time (hours, may run fast: o.time = 9 + t * 2).
//    AQ.heart(K, x, y, s, col, age) · AQ.house(K, x, y, s, age, o) little cottage with lit window.
//
// ── TRANSITION ──
//    AQ.splash(K, t, tCut, o)       a paint flood that covers the frame by tCut and recedes after it, with splatter. Call it
//                                   in the top() of BOTH scenes around the cut. o: { col, from: [x, y], in: 0.45, out: 0.6 }
//
// ── CAPTIONS ── AQ.captions(K, t, o) in every scene's top(): the engine's phrases (PHRASES / captions.emphasize / swaps are
//    respected), hand-lettered in Instrument Serif italic thickened like a brush, inked words bleeding in as they are spoken,
//    the key word painted in the accent with a brush swash under it. Lays the paper tooth over the frame first.
//    Overrides: AQ.capStyle = { y: 300, size: 104, maxW: 900, ink, em, swash }; AQ.capHide(t) (default: last 0.3 s).
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const AQ = window.AQ = {};
  const D = Math.PI / 180, TWO = Math.PI * 2, BW = 1080, BH = 1920;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const ios = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

  const pal = AQ.pal = {
    paper: '#f6f0e4', ink: '#2f2b3a', inkSoft: '#4a4458', accent: '#d9603b',
    sky: '#8fb8d8', skyDeep: '#5d8fc0', dusk: '#f2b48a', sun: '#f6c35b', cloud: '#c9d6e6',
    leaf: '#7aa35a', leafDk: '#4f7a3c', moss: '#a7b86a', sea: '#4f8fb3', seaDk: '#2f6b8f', sand: '#e7c99a',
    hill: ['#a9c27a', '#7fa760', '#5f8a52'], mount: '#8d9bb8', earth: '#b27a52', trunk: '#7a5a44',
    skin: '#f1c9a8', blush: '#ee8f86', hair: '#5b3a2e', coat: '#d9603b', trousers: '#4a5a7a', scarf: '#e7b54a',
    rose: '#e0788a', lilac: '#a58cc4', gold: '#e7b54a', grey: '#9a98a4', teal: '#5aa6a0', swash: '#f2c46b',
  };
  // ── colour helpers ──
  const hex = c => { c = String(c).replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  AQ.shade = (c, k) => { const [r, g, b] = hex(c); return k <= 1 ? toHex([r * k, g * k, b * k]) : toHex([r + (255 - r) * (k - 1), g + (255 - g) * (k - 1), b + (255 - b) * (k - 1)]); };
  AQ.mix = (a, b, f) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * f)); };
  const rgba = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
  AQ.prog = (t, t0, dur = 0.6, e = oc) => e(cl((t - t0) / Math.max(1e-4, dur)));

  // ── fonts ──
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__aq) {
      const wrapped = function (k, src) {
        if (k === '__aqfonts') return Promise.all(['italic 400 100px "Instrument Serif"', '400 100px "Instrument Serif"', '700 100px Nunito', '600 100px Nunito'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__aq = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__aqfonts')) ASSETS.push(['__aqfonts', '']);
  } catch (e) { console.warn('watercolor_kit fonts: ' + e.message); }

  // ═════════════ geometry ═════════════
  function path(cmds, closed = false, step = 5) {
    const p = []; let cx = 0, cy = 0;
    for (const c of cmds) {
      const k = c[0];
      if (k === 'M') { cx = c[1]; cy = c[2]; p.push([cx, cy]); }
      else if (k === 'L') { const n = Math.max(1, Math.ceil(Math.hypot(c[1] - cx, c[2] - cy) / step)); for (let i = 1; i <= n; i++) p.push([cx + (c[1] - cx) * i / n, cy + (c[2] - cy) * i / n]); cx = c[1]; cy = c[2]; }
      else if (k === 'Q') { const [, x1, y1, x, y] = c; const n = Math.max(4, Math.ceil((Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x - x1, y - y1)) / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * cx + 2 * u * s * x1 + s * s * x, u * u * cy + 2 * u * s * y1 + s * s * y]); } cx = x; cy = y; }
      else if (k === 'C') { const [, x1, y1, x2, y2, x, y] = c; const n = Math.max(6, Math.ceil((Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2)) / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * u * cx + 3 * u * u * s * x1 + 3 * u * s * s * x2 + s * s * s * x, u * u * u * cy + 3 * u * u * s * y1 + 3 * u * s * s * y2 + s * s * s * y]); } cx = x; cy = y; }
      else if (k === 'A') { const [, ax, ay, r, a0, a1] = c; const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * D * r / step)); for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D; p.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r]); } const q = p[p.length - 1]; cx = q[0]; cy = q[1]; }
    }
    p.closed = closed; return p;
  }
  AQ.path = path;
  const ellP = (cx, cy, rx, ry, n = 48) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TWO; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } p.closed = true; return p; };
  AQ.ell = ellP;
  const trace = (c, p, close = true) => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); if (close) c.closePath(); };
  function measure(p) { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return L; }

  // ═════════════ cached textures ═════════════
  // pigment mottling: soft uneven blotches + granulation specks, grey on transparent; multiplied inside every painted shape
  let MOT = null;
  function mottle() {
    if (MOT) return MOT;
    const S = 640, c = mk(S, S), x = c.getContext('2d'), r = prng(77);
    x.fillStyle = '#fff'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 160; i++) { const bx = r() * S, by = r() * S, br = 20 + r() * 120, a = 0.03 + r() * 0.07; const g = x.createRadialGradient(bx, by, 0, bx, by, br); g.addColorStop(0, `rgba(60,55,70,${a})`); g.addColorStop(1, 'rgba(60,55,70,0)'); x.fillStyle = g; x.fillRect(bx - br, by - br, br * 2, br * 2); }
    for (let i = 0; i < 60; i++) { const bx = r() * S, by = r() * S, br = 30 + r() * 90; const g = x.createRadialGradient(bx, by, br * 0.7, bx, by, br); g.addColorStop(0, 'rgba(70,60,80,0)'); g.addColorStop(0.85, 'rgba(70,60,80,0.07)'); g.addColorStop(1, 'rgba(70,60,80,0)'); x.fillStyle = g; x.fillRect(bx - br, by - br, br * 2, br * 2); }   // dried bloom rings
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(50,45,60,${0.05 + r() * 0.12})`; const s = 0.6 + r() * 1.4; x.fillRect(r() * S, r() * S, s, s); }
    MOT = c; return c;
  }
  let PAPER = null, TOOTH = null, PAPER_TONE = '';
  function buildPaper(tone) {
    if (PAPER && PAPER_TONE === tone) return; PAPER_TONE = tone;
    const r = prng(9031);
    const c = mk(BW, BH), x = c.getContext('2d');
    x.fillStyle = tone; x.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 90; i++) { const bx = r() * BW, by = r() * BH, br = 100 + r() * 420, light = r() < 0.5; const g = x.createRadialGradient(bx, by, 0, bx, by, br); g.addColorStop(0, light ? 'rgba(255,253,246,0.18)' : 'rgba(170,150,120,0.05)'); g.addColorStop(1, light ? 'rgba(255,253,246,0)' : 'rgba(170,150,120,0)'); x.fillStyle = g; x.fillRect(bx - br, by - br, br * 2, br * 2); }
    const vg = x.createRadialGradient(540, 900, 500, 540, 960, 1250); vg.addColorStop(0, 'rgba(120,95,60,0)'); vg.addColorStop(1, 'rgba(120,95,60,0.13)'); x.fillStyle = vg; x.fillRect(0, 0, BW, BH);
    PAPER = c;
    // tooth: cold-press dimples (light/dark pairs), multiplied over everything
    const t = mk(BW / 2, BH / 2), y = t.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, t.width, t.height);
    const id = y.getImageData(0, 0, t.width, t.height), d = id.data, W2 = t.width;
    const field = new Float32Array(t.width * t.height);
    for (let i = 0; i < 26000; i++) { const px = Math.floor(r() * t.width), py = Math.floor(r() * t.height), rr = 1 + Math.floor(r() * 3), a = 0.4 + r() * 0.6; for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { const qx = px + dx, qy = py + dy; if (qx < 0 || qy < 0 || qx >= W2 || qy >= t.height) continue; const f = 1 - Math.hypot(dx, dy) / (rr + 0.5); if (f > 0) field[qy * W2 + qx] += f * a * (dy < 0 ? 1 : -0.6); } }
    for (let i = 0; i < field.length; i++) { const v = 255 - Math.max(0, field[i]) * 26 + Math.max(0, -field[i]) * 0 - r() * 9; d[i * 4] = v; d[i * 4 + 1] = v - 2; d[i * 4 + 2] = v - 6; d[i * 4 + 3] = 255; }
    y.putImageData(id, 0, 0); TOOTH = t;
  }
  AQ.bg = (c, t, o = {}) => {
    buildPaper(o.tone || (typeof THEME !== 'undefined' && THEME.paper) || pal.paper);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(PAPER, 0, 0);
    if (o.sky) AQ.sky(c, t, o.sky.age ?? t, o.sky);
    c.restore();
  };
  AQ.paperTop = (c, a = 0.55) => { if (!TOOTH) buildPaper(pal.paper); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.drawImage(TOOTH, 0, 0, BW, BH); c.restore(); };

  // ── layered watercolour blob (Hobbs-style deformation) ──
  function deform(pts, depth, vr, r) {
    let p = pts;
    for (let d = 0; d < depth; d++) {
      const out = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length]; out.push(a);
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]), g = (r() + r() + r() - 1.5) * 0.8;
        const v = (a[2] ?? 1) * vr;
        out.push([(a[0] + b[0]) / 2 + g * len * v * (r() - 0.5) * 2, (a[1] + b[1]) / 2 + g * len * v * (r() - 0.5) * 2, (a[2] ?? 1) * (0.7 + r() * 0.5)]);
      }
      p = out;
    }
    return p;
  }
  const WC = new Map();
  function washTex(w, h, col, seed, shape) {
    const key = [Math.round(w), Math.round(h), col, seed, shape].join('|'); let tx = WC.get(key); if (tx) return tx;
    const r = prng(seed * 131 + 7), pad = Math.max(w, h) * 0.22, cv = mk(w + pad * 2, h + pad * 2), x = cv.getContext('2d'), cx = cv.width / 2, cy = cv.height / 2;
    const base0 = [];
    if (shape === 'band') { const n = 14; for (let i = 0; i < n; i++) { const u = i / (n - 1); base0.push([cx - w / 2 + w * u, cy - h / 2 * (0.6 + r() * 0.4) * Math.sin(Math.PI * (0.1 + 0.8 * u) + 0.2) - h * 0.1, 1]); } for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1); base0.push([cx - w / 2 + w * u, cy + h / 2 * (0.6 + r() * 0.4) * Math.sin(Math.PI * (0.1 + 0.8 * u) + 0.2), 1]); } }
    else { const n = 12; for (let i = 0; i < n; i++) { const a = i / n * TWO, k = shape === 'round' ? 0.94 + r() * 0.08 : 0.82 + r() * 0.3; base0.push([cx + Math.cos(a) * w / 2 * k, cy + Math.sin(a) * h / 2 * k, shape === 'round' ? 0.6 : 1]); } }
    const base = deform(base0, 3, shape === 'round' ? 0.18 : 0.32, r);
    const L = 22, dark = AQ.shade(col, 0.72);
    for (let i = 0; i < L; i++) {
      const lay = deform(base, 3, shape === 'round' ? 0.12 : 0.24, r);
      x.beginPath(); lay.forEach((q, k) => k ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath();
      x.fillStyle = rgba(col, 0.058); x.fill();
      if (i % 5 === 0) { x.strokeStyle = rgba(dark, 0.07); x.lineWidth = 2.2; x.stroke(); }
    }
    // granulation + mottling, only where there is paint
    x.globalCompositeOperation = 'source-atop';
    const M = mottle(); x.globalAlpha = 0.28; x.drawImage(M, r() * -200, r() * -200, Math.max(cv.width, 640) * 1.2, Math.max(cv.height, 640) * 1.2); x.globalAlpha = 1;
    const n = Math.min(4000, w * h / 160);
    for (let i = 0; i < n; i++) { x.fillStyle = rgba(dark, 0.06 + r() * 0.1); const s = 0.8 + r() * 1.6; x.fillRect(cx + (r() - 0.5) * w * 1.1, cy + (r() - 0.5) * h * 1.1, s, s); }
    // cauliflower blooms: pale centres with a darker rim
    for (let i = 0; i < 2 + Math.floor(r() * 2); i++) { const bx = cx + (r() - 0.5) * w * 0.6, by = cy + (r() - 0.5) * h * 0.6, br = Math.min(w, h) * (0.12 + r() * 0.14); x.globalCompositeOperation = 'destination-out'; const g = x.createRadialGradient(bx, by, 0, bx, by, br); g.addColorStop(0, 'rgba(0,0,0,0.28)'); g.addColorStop(0.8, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(bx, by, br, 0, TWO); x.fill(); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = rgba(dark, 0.14); x.lineWidth = 1.6; x.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TWO, rr = br * (0.9 + 0.12 * Math.sin(a * 5 + i)); k ? x.lineTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr) : x.moveTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr); } x.stroke(); }
    x.globalCompositeOperation = 'source-over';
    tx = { cv, pad }; if (WC.size > 160) WC.clear(); WC.set(key, tx); return tx;
  }
  let SCR = null; const scratch = (w, h) => { if (!SCR || SCR.width < w || SCR.height < h) { SCR = mk(Math.max(w, SCR ? SCR.width : 0), Math.max(h, SCR ? SCR.height : 0)); } return SCR; };
  // reveal an image through a soft growing circle (the bloom) and draw it centred at (cx, cy)
  function bloomDraw(c, img, cx, cy, dw, dh, p, fx, fy, alpha) {
    if (p >= 0.999) { c.save(); c.globalAlpha *= alpha; c.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh); c.restore(); return; }
    const sw = img.width, sh = img.height, S = scratch(sw, sh), x = S.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, sw + 2, sh + 2); x.drawImage(img, 0, 0);
    const ox = sw / 2 + fx * sw * 0.32, oy = sh / 2 + fy * sh * 0.32, R = Math.hypot(sw, sh) * 0.62 * p + 1;
    x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(ox, oy, 0, ox, oy, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, sw, sh);
    x.globalCompositeOperation = 'source-over';
    c.save(); c.globalAlpha *= alpha; c.drawImage(S, 0, 0, sw, sh, cx - dw / 2, cy - dh / 2, dw, dh); c.restore();
  }
  AQ.wash = (c, cx, cy, w, h, col, age, o = {}) => {
    if (age < 0) return;
    const dur = o.dur ?? 0.9, p = oc(age / dur), dry = 1 - (1 - (o.dry ?? 0.86)) * ios((age - dur * 0.6) / 1.4);
    const tx = washTex(w, h, col, o.seed ?? Math.round(w * 3 + h * 7), o.shape || 'blob');
    const f = o.from || [0, 0], wet = 1 + 0.12 * (1 - ios(age / (dur * 1.4)));
    c.save(); c.translate(cx, cy); if (o.rot) c.rotate(o.rot * D);
    const s = 0.94 + 0.06 * p;
    bloomDraw(c, tx.cv, 0, 0, tx.cv.width * s, tx.cv.height * s, p, f[0], f[1], cl((o.a ?? 1) * dry * wet * Math.min(1, age / 0.08)));
    c.restore();
  };
  // ── paint any shape ──
  AQ.paint = (c, pts, col, o = {}) => {
    if (!pts || pts.length < 3) return;
    const age = o.age ?? 99, dur = o.dur ?? 0.6; if (age < 0) return;
    const p = oc(age / dur), a = (o.a ?? 0.62) * Math.min(1, age / 0.06) * (1 - 0.12 * ios((age - dur) / 1.4)), off = o.off || [3, 2];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const ra = o.rough ?? Math.min(7, Math.max(1.2, Math.max(x1 - x0, y1 - y0) / 90)); if (ra > 0) pts = roughen(pts, ra, o.seed ?? (x0 * 0.37 + y0 * 0.11));
    c.save(); c.translate(off[0], off[1]);
    if (o.solid) { c.save(); c.globalAlpha *= cl(age / 0.25) * o.solid; trace(c, pts); c.fillStyle = PAPER_TONE || pal.paper; c.fill(); c.restore(); }
    trace(c, pts); c.clip();
    if (p < 0.999) { const fx = o.from ? o.from[0] : (x0 + x1) / 2, fy = o.from ? o.from[1] : (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) * p * 1.05 + 1; c.beginPath(); const N = 40; for (let i = 0; i <= N; i++) { const an = i / N * TWO, rr = R * (0.88 + 0.12 * Math.sin(an * 4 + fx * 0.01)); i ? c.lineTo(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr) : c.moveTo(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr); } c.clip(); }
    c.globalAlpha *= a; c.fillStyle = col; c.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
    if ((o.mottle ?? 1) > 0) { const M = mottle(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a * 0.32 * (o.mottle ?? 1); const ms = 640, ox = (hs((o.seed ?? x0) * 0.13) * 300) % ms; c.drawImage(M, x0 - ox, y0 - ox, Math.max(ms, x1 - x0 + ox + 20), Math.max(ms, y1 - y0 + ox + 20)); c.globalCompositeOperation = 'source-over'; }
    if (o.solid && o.volume !== false) { c.globalAlpha = a * 0.5; const vg = c.createLinearGradient(0, y0, 0, y1); const dk2 = AQ.shade(col, 0.72); vg.addColorStop(0, rgba(dk2, 0)); vg.addColorStop(0.55, rgba(dk2, 0)); vg.addColorStop(1, rgba(dk2, 0.55)); c.fillStyle = vg; c.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20); }
    if ((o.edge ?? 1) > 0) { c.globalAlpha = Math.min(1, a * 1.2) * (o.edge ?? 1); const dk = AQ.shade(col, 0.68); trace(c, pts); c.strokeStyle = rgba(dk, 0.38); c.lineWidth = 3.2; c.stroke(); trace(c, pts); c.strokeStyle = rgba(dk, 0.12); c.lineWidth = 10; c.stroke(); }
    c.restore();
  };
  function roughen(pts, amp, seed) {
    const q = dens(Object.assign(pts.slice(), { closed: true }), 6), out = []; let sL = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      if (i) sL += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      const off = amp * (nz(sL * 0.035 + seed) + 0.45 * nz(sL * 0.13 + seed * 2.1));
      out.push([q[i][0] - dy / d * off, q[i][1] + dx / d * off]);
    }
    out.closed = true; return out;
  }
  // solid object: one unified wash over reserved paper, so parts of the same object never show through each other
  AQ.solid = (c, pts, col, o = {}) => AQ.paint(c, pts, col, Object.assign({ solid: 1, a: 0.8 }, o));
  // ── ribbon (shared by ink and brush) ──
  function ribbon(pts, w, seed, taper = true, jitter = 0.28) {
    const L = measure(pts), tot = L[L.length - 1] || 1, A = [], B = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const u = L[i] / tot, tp = taper ? Math.min(1, Math.pow(Math.sin(Math.PI * cl(u)), 0.5) * 1.25 + 0.08) : 1;
      const ww = w / 2 * tp * (1 + jitter * nz(L[i] * 0.03 + seed * 7.1) * (taper ? 1 : 0.6));
      A.push([pts[i][0] - dy / d * ww, pts[i][1] + dx / d * ww]); B.push([pts[i][0] + dy / d * ww, pts[i][1] - dx / d * ww]);
    }
    return A.concat(B.reverse());
  }
  function sub(pts, p) { if (p >= 1) return pts; const L = measure(pts), tg = L[L.length - 1] * cl(p), out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (L[i] <= tg) out.push(pts[i]); else { const f = (tg - L[i - 1]) / ((L[i] - L[i - 1]) || 1); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); break; } } return out; }
  function dens(p, step = 4) { const out = []; const n = p.length, segs = p.closed ? n : n - 1; for (let i = 0; i < segs; i++) { const a = p[i], b = p[(i + 1) % n]; const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } out.push(p.closed ? p[0] : p[n - 1]); return out; }
  AQ.ink = (c, pts, p = 1, o = {}) => {
    if (p <= 0 || !pts || pts.length < 2) return;
    const q = sub(dens(pts.closed || o.closed ? Object.assign(pts.slice(), { closed: true }) : pts), p); if (q.length < 2) return;
    const lw = o.lw ?? 3.2, seed = o.seed ?? (pts.length * 3.3 + pts[0][0] * 0.07);
    const rb = ribbon(q, lw, seed, o.taper !== false && !(pts.closed && p >= 1));
    c.save(); c.globalAlpha *= o.a ?? 0.9; trace(c, rb); c.fillStyle = o.col || pal.ink; c.fill();
    if (o.wet !== false) { c.globalAlpha *= 0.18; c.lineWidth = lw * 0.9; c.strokeStyle = o.col || pal.ink; c.lineJoin = 'round'; trace(c, q, false); c.stroke(); }
    c.restore();
  };
  AQ.inkLine = (c, x0, y0, x1, y1, p = 1, o = {}) => AQ.ink(c, [[x0, y0], [x1, y1]], p, o);
  AQ.inkCircle = (c, cx, cy, r, p = 1, o = {}) => { const pt = path([['A', cx, cy, r, (o.a0 ?? -100), (o.a0 ?? -100) + 350 + (o.over ?? 14)]]); AQ.ink(c, pt, p, Object.assign({ taper: true }, o)); };
  AQ.brush = (c, pts, w, col, p = 1, o = {}) => {
    if (p <= 0) return; const q = sub(dens(pts, 5), p); if (q.length < 2) return;
    const rb = ribbon(q, w, o.seed ?? 3, true, 0.22);
    AQ.paint(c, rb, col, { a: o.a ?? 0.55, age: 99, off: [0, 0], edge: o.edge ?? 1, seed: o.seed });
  };
  AQ.hatch = (c, pts, p = 1, o = {}) => {
    if (p <= 0) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const gap = o.gap ?? 16, ang = (o.ang ?? -35) * D, ux = Math.cos(ang), uy = Math.sin(ang), R = Math.hypot(x1 - x0, y1 - y0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    c.save(); trace(c, pts); c.clip(); const n = Math.ceil(2 * R / gap), sh = Math.floor(n * cl(p));
    for (let i = 0; i < sh; i++) { const d = -R + i * gap + nz(i * 1.7) * 3, px = cx - uy * d, py = cy + ux * d; AQ.ink(c, [[px - ux * R, py - uy * R], [px + ux * R, py + uy * R]], 1, { lw: o.lw ?? 1.6, a: 0.55, wet: false, seed: i }); }
    c.restore();
  };
  AQ.splat = (c, x, y, age, o = {}) => {
    if (age < 0) return; const n = o.n ?? 26, r = prng(o.seed ?? 5), R = o.r ?? 220, col = o.col || pal.accent, dur = o.dur ?? 0.35, sz = o.size ?? 1;
    c.save();
    for (let i = 0; i < n; i++) {
      const an = r() * TWO, d = R * (0.25 + r() * 0.9), s = (2 + r() * 13) * sz * (1 - d / R * 0.5), del = r() * 0.08, u = oc((age - del) / dur); if (u <= 0) continue;
      const px = x + Math.cos(an) * d * u, py = y + Math.sin(an) * d * u + 40 * u * u * r();
      c.globalAlpha = 0.55 + 0.3 * r(); c.fillStyle = col; c.beginPath(); c.ellipse(px, py, s * (1 + (1 - u) * 1.5), s, an, 0, TWO); c.fill();
      if (s > 7 && u >= 1) { c.globalAlpha = 0.25; c.strokeStyle = AQ.shade(col, 0.7); c.lineWidth = 1.2; c.beginPath(); c.arc(px, py, s * 0.95, 0, TWO); c.stroke(); }
    }
    c.restore();
  };
  AQ.drip = (c, x, y, age, o = {}) => { if (age < 0) return; const r = (o.r ?? 40) * oc(age / 0.5); AQ.wash(c, x, y, r * 2.2, r * 2, o.col || pal.accent, age, { shape: 'round', seed: o.seed ?? 11, dur: 0.5 }); };

  // ═════════════ scenery ═════════════
  const SKYC = new Map();
  AQ.sky = (c, t, age, o = {}) => {
    if (age < 0) return;
    const top = o.top || pal.skyDeep, mid = o.mid || pal.sky, hz = o.horizon ?? 1150, seed = o.seed ?? 3, key = [top, mid, hz, seed, o.warm || ''].join('|');
    let cv = SKYC.get(key);
    if (!cv) {
      cv = mk(BW / 2, (hz + 120) / 2); const x = cv.getContext('2d'), r = prng(seed * 17); x.scale(0.5, 0.5);
      const bands = 16;
      for (let i = 0; i < bands; i++) {
        const y0 = (hz + 60) * i / bands - 40, col = i < bands * 0.55 ? AQ.mix(top, mid, i / (bands * 0.55)) : (o.warm ? AQ.mix(mid, o.warm, (i - bands * 0.55) / (bands * 0.45)) : mid);
        for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(-40, y0 + (r() - 0.5) * 30); for (let xx = 0; xx <= BW + 80; xx += 60) x.lineTo(xx, y0 + Math.sin(xx * 0.006 + i + k) * 18 + (r() - 0.5) * 22); for (let xx = BW + 80; xx >= -40; xx -= 60) x.lineTo(xx, y0 + (hz / bands) * 2.2 + Math.sin(xx * 0.005 + i * 2) * 20 + (r() - 0.5) * 26); x.closePath(); x.fillStyle = rgba(col, 0.2); x.fill(); }
      }
      x.globalCompositeOperation = 'destination-out';   // lifted-out clouds of bare paper
      for (let i = 0; i < 7; i++) { const bx = r() * BW, by = 120 + r() * (hz * 0.6), br = 80 + r() * 160; const g = x.createRadialGradient(bx, by, 0, bx, by, br); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.save(); x.translate(bx, by); x.scale(1.9, 0.6); x.translate(-bx, -by); x.beginPath(); x.arc(bx, by, br, 0, TWO); x.fill(); x.restore(); }
      x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.22; x.drawImage(mottle(), 0, 0, BW, hz + 120);
      x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; const fg = x.createLinearGradient(0, hz - 60, 0, hz + 110); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = fg; x.fillRect(0, hz - 60, BW, 200);
      SKYC.set(key, cv);
    }
    const p = oc(age / (o.dur ?? 1.2));
    c.save(); c.globalAlpha *= Math.min(1, age / 0.1);
    if (p < 0.999) {
      const S = scratch(cv.width, cv.height), x = S.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width + 2, cv.height + 2); x.drawImage(cv, 0, 0);
      const ye = cv.height * 1.25 * p; x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, ye - 160, 0, ye); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'source-over';
      c.drawImage(S, 0, 0, cv.width, cv.height, 0, 0, BW, hz + 120);
    } else c.drawImage(cv, 0, 0, BW, hz + 120);
    c.restore();
  };
  AQ.sun = (c, x, y, r, age, o = {}) => { if (age < 0) return; AQ.wash(c, x, y, r * 1.75, r * 1.75, o.glow || pal.dusk, age, { shape: 'round', seed: 41, a: o.glowA ?? 0.3, dur: 1.1 }); AQ.solid(c, ellP(x, y, r, r, 64), o.col || pal.sun, { age: age - 0.15, dur: 0.8, a: 0.85, rough: 2.5, volume: false, off: [0, 0] }); };
  AQ.cloud = (c, x, y, s, age, t, o = {}) => { if (age < 0) return; const dx = (t || 0) * (o.speed ?? 10); AQ.wash(c, x + dx, y, 380 * s, 120 * s, o.col || pal.cloud, age, { shape: 'band', seed: o.seed ?? 7, a: o.a ?? 0.7, dur: 1 }); };
  function ridge(y, amp, seed, x0, x1, freq = 1) { const pts = []; for (let x = x0; x <= x1; x += 12) pts.push([x, y - amp * (0.55 * Math.sin(x * 0.004 * freq + seed) + 0.3 * Math.sin(x * 0.011 * freq + seed * 2.3) + 0.15 * nz(x * 0.02 + seed))]); return pts; }
  AQ.hill = (c, y, amp, col, age, o = {}) => {
    if (age < 0) return; const x0 = o.x0 ?? -150, x1 = o.x1 ?? 1230, r = ridge(y, amp, o.seed ?? 1, x0, x1, o.freq ?? 1);
    const poly = r.concat([[x1, y + (o.depth ?? 900)], [x0, y + (o.depth ?? 900)]]); poly.closed = true;
    AQ.paint(c, poly, col, { age, dur: o.dur ?? 0.9, a: o.a ?? 0.66, from: [o.fromX ?? 540, y], seed: o.seed, solid: o.solid ?? 1, volume: false });
    if (o.ink !== false) AQ.ink(c, r, AQ.prog(age, 0.1, 1.0), { lw: 2.4, a: 0.7, seed: o.seed });
    return r;
  };
  AQ.mountains = (c, y, col, age, o = {}) => {
    if (age < 0) return; const r = prng(o.seed ?? 13), h = o.h ?? 320, pts = [[-60, y]]; let x = -60;
    while (x < 1230) { const w = 120 + r() * 160; pts.push([x + w * 0.5, y - h * (0.45 + r() * 0.55)]); x += w; pts.push([x, y - h * (0.1 + r() * 0.25)]); }
    const poly = pts.concat([[1230, y + 400], [-150, y + 400]]); poly.closed = true;
    AQ.paint(c, poly, col, { age, a: 0.5, dur: 1, from: [540, y - h] });
    AQ.ink(c, pts, AQ.prog(age, 0.1, 1.1), { lw: 2.2, a: 0.6 });
    for (let i = 1; i < pts.length; i += 2) { const [px, py] = pts[i]; if (py < y - h * 0.7) { const cap = [[px, py], [px + 34, py + 40], [px + 12, py + 34], [px - 4, py + 48], [px - 30, py + 38]]; cap.closed = true; c.save(); c.globalAlpha *= 0.85 * AQ.prog(age, 0.6, 0.5); trace(c, cap); c.fillStyle = '#fbf8f1'; c.fill(); c.restore(); } }
  };
  AQ.sea = (c, y, t, age, o = {}) => {
    if (age < 0) return; const col = o.col || pal.sea, dp = o.depth ?? 700;
    const band = [[-150, y], [1230, y], [1230, y + dp], [-150, y + dp]]; band.closed = true;
    AQ.paint(c, band, col, { age, a: 0.6, dur: 1, from: [540, y], solid: 1, volume: false });
    const deep = [[-150, y + dp * 0.35], [1230, y + dp * 0.3], [1230, y + dp], [-150, y + dp]]; deep.closed = true; AQ.paint(c, deep, o.deep || pal.seaDk, { age: age - 0.3, a: 0.35, dur: 1 });
    const pi = AQ.prog(age, 0.3, 0.8);
    AQ.ink(c, [[-140, y + 2], [300, y - 1], [700, y + 2], [1220, y]], AQ.prog(age, 0, 0.9), { lw: 2.4, a: 0.7, col: o.inkCol || pal.seaDk });
    for (let i = 0; i < 9; i++) {
      const yy = y + 30 + i * (dp / 10) * (0.6 + i * 0.08), ph = t * (0.6 + i * 0.05) * 60, w = 70 + i * 16, n = 3 + (i % 3);
      for (let k = 0; k < n; k++) { const xx = ((k * 1080 / n + ph * (i % 2 ? 1 : -0.7) + i * 97) % 1260 + 1260) % 1260 - 90; AQ.ink(c, [[xx - w / 2, yy], [xx - w / 4, yy - 7], [xx, yy], [xx + w / 4, yy - 6], [xx + w / 2, yy]], pi, { lw: 2 + i * 0.15, a: 0.55, col: o.inkCol || pal.seaDk, seed: i * 9 + k }); }
    }
    if (o.sparkle !== false) for (let i = 0; i < 14; i++) { const sx = hs(i * 3.1) * 1080, sy = y + 20 + hs(i * 5.7) * dp * 0.5, tw = Math.max(0, Math.sin(t * 3 + i * 1.9)); if (tw > 0.6) { c.save(); c.globalAlpha *= (tw - 0.6) * 2.2 * pi; c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(sx, sy, 16, 3, 0, 0, TWO); c.fill(); c.restore(); } }
  };
  AQ.tree = (c, x, y, s, t, age, o = {}) => {
    if (age < 0) return; const sw = Math.sin((t || 0) * 1.3 + x * 0.01) * 2.2 * (o.wind ?? 1);
    c.save(); c.translate(x, y); c.rotate(sw * D * 0.4); c.scale(s, s);
    const trunk = path([['M', -18, 0], ['Q', -10, -120, -14, -230], ['L', 14, -230], ['Q', 10, -120, 22, 0], ['Z']], true);
    AQ.paint(c, trunk, o.trunk || pal.trunk, { age, a: 0.7, dur: 0.5, from: [0, 0] });
    AQ.ink(c, [[-18, 0], [-10, -120], [-14, -230]], AQ.prog(age, 0, 0.5), { lw: 2.6 }); AQ.ink(c, [[22, 0], [10, -120], [14, -230]], AQ.prog(age, 0.05, 0.5), { lw: 2.6 });
    AQ.ink(c, [[-2, -150], [-50, -220]], AQ.prog(age, 0.2, 0.4), { lw: 2.2 }); AQ.ink(c, [[4, -180], [46, -250]], AQ.prog(age, 0.25, 0.4), { lw: 2.2 });
    const col = o.col || pal.leaf;
    c.rotate(sw * D);
    const crown = crownPoly([[-80, -300, 120], [80, -315, 118], [0, -405, 128], [-120, -360, 86], [125, -380, 84]], 0, -340);
    AQ.solid(c, crown, col, { age: age - 0.2, dur: 0.8, from: [0, -260], a: 0.82, rough: 4 });
    if (age > 0.3) { c.save(); trace(c, crown); c.clip();   // variation inside the same crown: a darker underside, a lighter top (clipped: nothing shows through)
      AQ.wash(c, 20, -250, 330, 150, AQ.shade(col, 0.78), age - 0.5, { seed: 24, a: 0.55, shape: 'band' });
      AQ.wash(c, -30, -440, 200, 120, AQ.shade(col, 1.18), age - 0.6, { seed: 25, a: 0.5 }); c.restore(); }
    if (o.ink) AQ.ink(c, path([['M', -170, -300], ['Q', -190, -420, -60, -470], ['Q', 40, -540, 140, -440], ['Q', 210, -360, 170, -280]]), AQ.prog(age, 0.5, 0.8), { lw: 2.2, a: 0.6 });
    c.restore();
  };
  function crownPoly(circles, cx, cy) {
    const p = []; for (let i = 0; i < 96; i++) { const a = i / 96 * TWO, ux = Math.cos(a), uy = Math.sin(a); let best = 0;
      for (const [ox, oy, r] of circles) { const fx = cx - ox, fy = cy - oy, b = fx * ux + fy * uy, cc = fx * fx + fy * fy - r * r, disc = b * b - cc; if (disc >= 0) best = Math.max(best, -b + Math.sqrt(disc)); }
      p.push([cx + ux * best, cy + uy * best]); }
    p.closed = true; return p;
  }
  AQ.grass = (c, x0, x1, y, t, p = 1, o = {}) => {
    const n = o.n ?? Math.round((x1 - x0) / 22), h = o.h ?? 60, wnd = o.wind ?? 1;
    for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + hs(i * 2.3) * 0.8) / n, hh = h * (0.5 + hs(i * 7.7)), bend = (Math.sin(t * 2.1 + i * 0.6) * 0.5 + 0.7) * 22 * wnd; AQ.ink(c, [[x, y], [x + bend * 0.3, y - hh * 0.5], [x + bend, y - hh]], cl(p * 1.4 - i / n * 0.4), { lw: 2.2, a: 0.7, col: o.col || pal.leafDk, seed: i }); }
  };
  AQ.flower = (c, x, y, s, col, t, age) => {
    if (age < 0) return; const sw = Math.sin((t || 0) * 2 + x) * 4;
    c.save(); c.translate(x, y); c.rotate(sw * D); c.scale(s, s);
    AQ.ink(c, [[0, 0], [4, -50], [0, -100]], AQ.prog(age, 0, 0.4), { lw: 2, col: pal.leafDk });
    AQ.wash(c, 0, -110, 70, 60, col, age - 0.2, { shape: 'round', seed: Math.round(x) % 50 + 3, dur: 0.6 });
    c.save(); c.globalAlpha *= AQ.prog(age, 0.5, 0.3); c.fillStyle = AQ.shade(col, 0.6); c.beginPath(); c.arc(0, -110, 7, 0, TWO); c.fill(); c.restore();
    c.restore();
  };
  AQ.leaf = (c, x, y, s, rot, col, age) => { if (age < 0) return; c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(s, s); const lf = path([['M', 0, -40], ['Q', 26, -10, 0, 40], ['Q', -26, -10, 0, -40]], true); AQ.paint(c, lf, col || pal.leaf, { age, a: 0.7, dur: 0.3 }); AQ.ink(c, [[0, -36], [0, 44]], AQ.prog(age, 0, 0.3), { lw: 1.6 }); c.restore(); };
  AQ.bird = (c, x, y, s, t, o = {}) => { const f = Math.sin((t || 0) * (o.speed ?? 7) + x * 0.05), a = 16 + f * 14; c.save(); c.translate(x, y); c.scale(s, s); AQ.ink(c, [[-38, -a * 0.6], [-18, -6 - f * 6], [0, 0]], o.p ?? 1, { lw: 3, seed: 1 }); AQ.ink(c, [[0, 0], [18, -6 - f * 6], [38, -a * 0.6]], o.p ?? 1, { lw: 3, seed: 2 }); c.restore(); };
  AQ.wind = (c, x, y, w, t, o = {}) => {
    const n = o.n ?? 3;
    for (let i = 0; i < n; i++) {
      const ph = ((t || 0) * 0.5 + i / n) % 1, xx = x + w * ph - w * 0.2, yy = y + i * 46 + Math.sin(t * 2 + i) * 10, al = Math.sin(ph * Math.PI) * (o.a ?? 0.7);
      const pts = []; for (let k = 0; k <= 26; k++) { const u = k / 26; pts.push([xx + u * w * 0.45, yy + Math.sin(u * 6 + i) * 10 - (u > 0.8 ? (u - 0.8) * 120 : 0)]); }
      const tail = pts[pts.length - 1]; for (let k = 1; k <= 10; k++) { const an = -Math.PI / 2 + k / 10 * Math.PI * 1.4; pts.push([tail[0] + 14 + Math.cos(an) * 14, tail[1] + 14 + Math.sin(an) * 14]); }
      AQ.ink(c, pts, 1, { lw: 2.4, a: al, seed: i * 5, col: o.col || pal.inkSoft });
    }
  };

  // ═════════════ people & props ═════════════
  AQ.person = (c, x, y, s, st = {}) => {
    const t = st.t ?? 0, age = st.age ?? 99, p = st.p ?? 1, br = st.breath ?? (0.5 + 0.5 * Math.sin(t * 1.6)) * 0.35, sit = st.pose === 'sit';
    const skin = st.skin || pal.skin, coat = st.coat || pal.coat, hair = st.hair || pal.hair, trou = st.trousers || pal.trousers, wind = st.wind ?? 0;
    const pa = (a0, d = 0.6) => AQ.prog(p, a0, d, x => x);
    const ink = (pts, a0, o = {}) => AQ.ink(c, pts, pa(a0, o.d ?? 0.5), Object.assign({ lw: 2.6 }, o));
    const ag = d => age - d;
    const PP = (pts, col, o = {}) => AQ.paint(c, pts, col, Object.assign({ solid: st.reserve === false ? 0 : 1, volume: false }, o, { a: Math.max(0.78, o.a ?? 0.8) }));
    c.save(); c.translate(x, y); c.scale(s, s);
    const dy = sit ? 200 : 0;   // the upper body sits lower
    // legs / lap
    if (!sit) {
      const legL = path([['M', -48, -206], ['L', -46, -10], ['L', -14, -10], ['L', -8, -206], ['Z']], true), legR = path([['M', 8, -206], ['L', 14, -10], ['L', 46, -10], ['L', 48, -206], ['Z']], true);
      PP(legL, trou, { age: ag(0.1), a: 0.72 }); PP(legR, trou, { age: ag(0.12), a: 0.72 });
      ink([[-48, -206], [-46, -10]], 0.05); ink([[-8, -206], [-14, -10]], 0.08); ink([[8, -206], [14, -10]], 0.1); ink([[48, -206], [46, -10]], 0.12);
      for (const sx of [-1, 1]) { const sh = ellP(sx * 32, -6, 30, 13); PP(sh, pal.ink, { age: ag(0.2), a: 0.75, edge: 0 }); }
    } else {
      const lap = path([['M', -150, -20], ['Q', -150, -80, -60, -70], ['L', 60, -70], ['Q', 150, -80, 150, -20], ['Q', 150, 10, 90, 4], ['L', -90, 4], ['Q', -150, 10, -150, -20]], true);
      PP(lap, trou, { age: ag(0.1), a: 0.72 }); ink(lap, 0.05, { d: 0.6 });
      ink([[-20, -40], [40, -10], [110, -16]], 0.3, { lw: 2 });
      for (const sx of [-1, 1]) { const sh = ellP(sx * 120, -6, 26, 12); PP(sh, pal.ink, { age: ag(0.2), a: 0.7, edge: 0 }); }
    }
    c.translate(0, dy);
    const lift = -br * 8;
    // scarf tail behind
    if (st.scarf) { const ww = wind * 70 + 12, fl = Math.sin(t * 5) * 10 * (0.3 + wind); const tail = path([['M', 30, -440 + lift], ['Q', 70 + ww * 0.5, -420 + fl, 80 + ww, -380 + fl * 1.5], ['L', 66 + ww, -364 + fl * 1.5], ['Q', 50 + ww * 0.4, -400 + fl, 18, -420 + lift], ['Z']], true); PP(tail, st.scarf, { age: ag(0.45), a: 0.75 }); ink(tail, 0.55, { lw: 2 }); }
    // arms
    const A = st.arms || 'down', shL = [-72, -420 + lift], shR = [72, -420 + lift];
    const wv = Math.sin(t * 9) * 16;
    const HANDS = { down: [[-100, -240], [100, -240]], chest: [[-26, -360], [26, -350]], open: [[-210, -500 + Math.sin(t * 2) * 6], [210, -500 + Math.sin(t * 2 + 1) * 6]], phone: [[-24, -330], [24, -334]], wave: [[-100, -240], [170 + wv * 0.3, -560 + wv]] };
    const H = HANDS[A] || HANDS.down, anchors = { head: [x, y + (dy - 525) * s], chest: [x, y + (dy - 360) * s], handL: [x + H[0][0] * s, y + (dy + H[0][1]) * s], handR: [x + H[1][0] * s, y + (dy + H[1][1]) * s] };
    const front = A === 'chest' || A === 'phone';
    const arm = (sh, hd, side, a0) => {
      const mx = front ? sh[0] + side * 30 : (sh[0] + hd[0]) / 2 + side * 22, my = front ? hd[1] + 60 : (sh[1] + hd[1]) / 2 + 10;
      const pts = path([['M', sh[0], sh[1]], ['Q', mx, my, hd[0], hd[1]]]);
      const sl = (() => { const L = []; const n = pts.length; for (let i = 0; i < n; i++) L.push(pts[i]); return L; })();
      const rb = ribbon(sl, front ? 40 : 46, a0 * 10, false, 0.05); rb.closed = true;
      PP(rb, AQ.shade(coat, front ? 0.88 : 0.92), { age: ag(0.3), rough: 1 }); AQ.ink(c, sl, pa(a0, 0.4), { lw: 2.2, a: 0.5 });
      const hand = ellP(hd[0], hd[1], 17, 16); PP(hand, skin, { age: ag(0.4), a: 0.8, edge: 0.5 }); AQ.ink(c, hand, pa(a0 + 0.2, 0.3), { lw: 2 });
    };
    if (!front) { arm(shL, H[0], -1, 0.25); arm(shR, H[1], 1, 0.3); }
    // coat
    const coatP = path([['M', -72, -430 + lift], ['Q', -112, -320, -110, -200], ['Q', 0, -186, 110, -200], ['Q', 112, -320, 72, -430 + lift], ['Q', 0, -452 + lift, -72, -430 + lift]], true);
    PP(coatP, coat, { age: ag(0.2), a: 0.62, from: [0, -300] }); ink(coatP, 0.15, { d: 0.6 });
    ink([[0, -436 + lift], [0, -196]], 0.4, { lw: 1.8, a: 0.6 });
    for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha *= pa(0.6, 0.2); c.fillStyle = pal.ink; c.beginPath(); c.arc(12, -400 + i * 60 + lift * (1 - i / 3), 3.5, 0, TWO); c.fill(); c.restore(); }
    if (A === 'phone') { const ph = [[-46, -390], [46, -390], [46, -290], [-46, -290]]; ph.closed = true; const bz = (st.phoneBuzz ?? 0) * Math.sin(t * 60) * 4; c.save(); c.translate(bz, 0); PP(ph, '#3d3a48', { age: ag(0.35), a: 0.85 }); ink(ph, 0.5, { lw: 2 }); c.save(); c.globalAlpha *= 0.8 * pa(0.6, 0.2); c.fillStyle = '#bcd8ec'; c.fillRect(-36, -380, 72, 80); c.restore(); c.restore(); }
    if (front) { arm(shL, H[0], -1, 0.25); arm(shR, H[1], 1, 0.3); }
    // neck + head
    const tilt = (st.tilt ?? 0) + Math.sin(t * 0.9) * 1.5;
    c.save(); c.translate(0, -450 + lift); c.rotate(tilt * D); c.translate(0, 450 - lift);
    const neck = [[-15, -470 + lift], [15, -470 + lift], [15, -428 + lift], [-15, -428 + lift]]; neck.closed = true; PP(neck, skin, { age: ag(0.35), a: 0.8, edge: 0.4 });
    const hy = -528 + lift, hs_ = st.hairStyle || 'bob';
    const hw = wind * 26 * (0.6 + 0.4 * Math.sin(t * 4));
    if (hs_ === 'bob') { const back = path([['M', -78, hy + 60], ['Q', -96, hy - 70, 0, hy - 86], ['Q', 96, hy - 70, 78 + hw, hy + 60], ['Q', 40, hy + 72, 0, hy + 50], ['Q', -40, hy + 72, -78, hy + 60]], true); PP(back, hair, { age: ag(0.45), a: 0.78 }); ink(back, 0.5, { lw: 2.2 }); }
    if (hs_ === 'bun') { const bun = ellP(10, hy - 88, 34, 30); PP(bun, hair, { age: ag(0.45), a: 0.8 }); ink(bun, 0.5, { lw: 2.2 }); }
    const head = ellP(0, hy, 62, 66); PP(head, skin, { age: ag(0.4), a: 0.75, from: [0, hy] }); ink(head, 0.4, { d: 0.5 });
    const ear = ellP(-60, hy + 6, 9, 14); PP(ear, skin, { age: ag(0.45), a: 0.8, edge: 0.6 });
    const fringe = hs_ === 'short' ? path([['M', -64, hy - 4], ['Q', -70, hy - 80, 0, hy - 74], ['Q', 72, hy - 76, 64, hy - 6], ['Q', 40 + hw * 0.3, hy - 52, -10, hy - 50], ['Q', -44, hy - 44, -64, hy - 4]], true)
      : path([['M', -66, hy - 2], ['Q', -70, hy - 84, 6, hy - 76], ['Q', 72, hy - 72, 66 + hw * 0.4, hy + 4], ['Q', 40, hy - 40, 2, hy - 38], ['Q', -36, hy - 34, -66, hy - 2]], true);
    PP(fringe, hair, { age: ag(0.5), a: 0.82 }); ink(fringe, 0.55, { lw: 2.2 });
    // face
    const fp = pa(0.7, 0.25), ey = hy + 6, eyes = st.eyes || 'closed';
    c.save(); c.globalAlpha *= fp;
    if (eyes === 'closed') for (const sx of [-1, 1]) AQ.ink(c, path([['M', sx * 24 - 11, ey], ['Q', sx * 24, ey + 9, sx * 24 + 11, ey]]), 1, { lw: 2.6, taper: false });
    else { const bl = (Math.sin(t * 0.7 + 1.3) > 0.985) ? 0.15 : 1; for (const sx of [-1, 1]) { c.fillStyle = pal.ink; c.beginPath(); c.ellipse(sx * 24, ey, eyes === 'wide' ? 7 : 5.5, (eyes === 'wide' ? 9 : 7) * bl, 0, 0, TWO); c.fill(); } }
    const bl_ = st.blush ?? 1; for (const sx of [-1, 1]) { c.save(); c.globalAlpha *= 0.32 * bl_; const g = c.createRadialGradient(sx * 36, hy + 28, 0, sx * 36, hy + 28, 18); g.addColorStop(0, pal.blush); g.addColorStop(1, rgba(pal.blush, 0)); c.fillStyle = g; c.beginPath(); c.arc(sx * 36, hy + 28, 18, 0, TWO); c.fill(); c.restore(); }
    const m = st.mouth || 'smile';
    if (m === 'o') { c.fillStyle = AQ.shade(pal.blush, 0.6); c.beginPath(); c.ellipse(0, hy + 38, 7, 9, 0, 0, TWO); c.fill(); }
    else AQ.ink(c, path([['M', -11, hy + 34], ['Q', 0, hy + (m === 'smile' ? 44 : 38), 11, hy + 34]]), 1, { lw: 2.4, taper: false });
    c.restore();
    c.restore();
    if (st.scarf) { const sc = path([['M', -40, -446 + lift], ['Q', 0, -420 + lift, 40, -446 + lift], ['L', 44, -424 + lift], ['Q', 0, -396 + lift, -44, -424 + lift], ['Z']], true); PP(sc, st.scarf, { age: ag(0.45), a: 0.8 }); ink(sc, 0.5, { lw: 2 }); }
    c.restore();
    return anchors;
  };
  AQ.cup = (c, x, y, s, t, age, o = {}) => {
    if (age < 0) return; c.save(); c.translate(x, y); c.scale(s, s);
    const body = path([['M', -70, -110], ['L', 70, -110], ['Q', 66, -10, 30, 0], ['L', -30, 0], ['Q', -66, -10, -70, -110]], true);
    AQ.solid(c, body, o.col || pal.teal, { age }); AQ.ink(c, body, AQ.prog(age, 0, 0.5), { lw: 2.6 });
    AQ.ink(c, path([['M', 66, -90], ['Q', 112, -84, 100, -50], ['Q', 90, -26, 58, -30]]), AQ.prog(age, 0.2, 0.4), { lw: 2.6 });
    const sau = ellP(0, 4, 110, 16); AQ.solid(c, sau, '#e9e2d4', { age: age - 0.1, volume: false }); AQ.ink(c, sau, AQ.prog(age, 0.3, 0.4), { lw: 2.2 });
    for (let i = 0; i < 3; i++) { const ph = ((t * 0.5 + i / 3) % 1), yy = -130 - ph * 150, al = Math.sin(ph * Math.PI) * 0.6 * AQ.prog(age, 0.5, 0.5); const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([(i - 1) * 30 + Math.sin(u * 5 + t * 2 + i) * 14, yy - u * 70]); } AQ.ink(c, pts, 1, { lw: 2.4, a: al, col: pal.inkSoft, seed: i }); }
    c.restore();
  };
  AQ.phone = (c, x, y, s, t, age, o = {}) => {
    if (age < 0) return; const bz = (o.buzz ?? 0), sh = bz * Math.sin(t * 70) * 6;
    c.save(); c.translate(x + sh, y); c.rotate((o.rot ?? -6) * D + bz * Math.sin(t * 55) * 0.03); c.scale(s, s);
    const body = path([['M', -110, -200], ['Q', -110, -226, -84, -226], ['L', 84, -226], ['Q', 110, -226, 110, -200], ['L', 110, 200], ['Q', 110, 226, 84, 226], ['L', -84, 226], ['Q', -110, 226, -110, 200], ['Z']], true);
    AQ.solid(c, body, '#3d3a48', { age, a: 0.88, volume: false }); AQ.ink(c, body, AQ.prog(age, 0, 0.5), { lw: 3 });
    const scr = [[-92, -196], [92, -196], [92, 196], [-92, 196]]; scr.closed = true; AQ.paint(c, scr, o.screen || '#d8e6f0', { age: age - 0.15, a: 0.9, edge: 0.4 });
    const n = o.n ?? 3, cols = [pal.accent, pal.gold, pal.rose, pal.teal, pal.lilac];
    for (let i = 0; i < n; i++) { const ty = -160 + i * 92; const card = [[-80, ty], [80, ty], [80, ty + 74], [-80, ty + 74]]; card.closed = true; const ga = (o.t0s ? t - o.t0s[i] : age - 0.3 - i * 0.12); if (ga < 0) continue; c.save(); c.translate(0, (1 - oc(ga / 0.35)) * -30); AQ.paint(c, card, '#ffffff', { age: ga, a: 0.85, edge: 0.3, dur: 0.25 }); AQ.wash(c, -52, ty + 37, 40, 40, cols[i % cols.length], ga, { shape: 'round', seed: 60 + i, dur: 0.3 }); AQ.ink(c, [[-20, ty + 26], [60, ty + 26]], AQ.prog(ga, 0.1, 0.25), { lw: 3, a: 0.6 }); AQ.ink(c, [[-20, ty + 48], [36, ty + 48]], AQ.prog(ga, 0.15, 0.25), { lw: 3, a: 0.4 }); c.restore(); }
    c.restore();
    if (bz > 0.05) for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { const r0 = 150 * s + k * 26 + Math.sin(t * 20) * 4; AQ.ink(c, path([['A', x, y, r0 + 10, sd > 0 ? -30 : 150, sd > 0 ? 30 : 210]]), 1, { lw: 3, a: 0.6 * bz }); }
  };
  AQ.clock = (c, x, y, r, t, age, o = {}) => {
    if (age < 0) return; const face = ellP(x, y, r, r);
    AQ.wash(c, x, y, r * 2.3, r * 2.3, o.rim || pal.gold, age, { shape: 'round', seed: 77, a: 0.35 }); AQ.solid(c, face, o.col || '#f4ead6', { age, volume: false });
    AQ.inkCircle(c, x, y, r, AQ.prog(age, 0, 0.5), { lw: 3.2 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TWO; AQ.ink(c, [[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], AQ.prog(age, 0.2 + i * 0.02, 0.2), { lw: 2.4, taper: false }); }
    const hr = (o.time ?? 10.1) % 12, ha = hr / 12 * TWO - Math.PI / 2, ma = (hr % 1) * TWO - Math.PI / 2, hp = AQ.prog(age, 0.4, 0.3);
    AQ.ink(c, [[x, y], [x + Math.cos(ha) * r * 0.5, y + Math.sin(ha) * r * 0.5]], hp, { lw: 5, taper: false }); AQ.ink(c, [[x, y], [x + Math.cos(ma) * r * 0.75, y + Math.sin(ma) * r * 0.75]], hp, { lw: 3.4, taper: false, col: o.hand || pal.accent });
    c.save(); c.globalAlpha *= hp; c.fillStyle = pal.ink; c.beginPath(); c.arc(x, y, 6, 0, TWO); c.fill(); c.restore();
  };
  AQ.heart = (c, x, y, s, col, age) => { if (age < 0) return; const pts = []; for (let i = 0; i < 60; i++) { const a = i / 60 * TWO; pts.push([x + 16 * Math.pow(Math.sin(a), 3) * s * 3, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s * 3]); } pts.closed = true; AQ.solid(c, pts, col || pal.rose, { age, dur: 0.5 }); AQ.ink(c, pts, AQ.prog(age, 0, 0.5), { lw: 2.4 }); };
  AQ.house = (c, x, y, s, age, o = {}) => {
    if (age < 0) return; c.save(); c.translate(x, y); c.scale(s, s);
    const wall = [[-90, 0], [90, 0], [90, -120], [-90, -120]]; wall.closed = true; AQ.solid(c, wall, o.wall || '#efe2c8', { age, volume: false }); AQ.ink(c, wall, AQ.prog(age, 0, 0.5));
    const roof = [[-115, -116], [0, -210], [115, -116]]; roof.closed = true; AQ.solid(c, roof, o.roof || pal.accent, { age: age - 0.1, volume: false }); AQ.ink(c, roof, AQ.prog(age, 0.15, 0.5));
    const win = [[-60, -86], [-20, -86], [-20, -46], [-60, -46]]; win.closed = true; AQ.paint(c, win, pal.gold, { age: age - 0.3, a: 0.85 }); AQ.ink(c, win, AQ.prog(age, 0.3, 0.3), { lw: 2 });
    const door = [[20, 0], [60, 0], [60, -70], [20, -70]]; door.closed = true; AQ.paint(c, door, pal.earth, { age: age - 0.3, a: 0.7 }); AQ.ink(c, door, AQ.prog(age, 0.35, 0.3), { lw: 2 });
    c.restore();
  };

  // ═════════════ transition ═════════════
  const FL = new Map();
  AQ.splash = (c, t, tCut, o = {}) => {
    const tin = o.in ?? 0.45, tout = o.out ?? 0.6; if (t < tCut - tin || t > tCut + tout) return;
    const col = o.col || pal.accent, f = o.from || [540, 1000];
    let tx = FL.get(col); if (!tx) { tx = washTex(1500, 2300, col, 99, 'blob'); FL.set(col, tx); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const dw = 1500 * 1.44, dh = 2300 * 1.44;
    if (t < tCut) {
      const u = (t - (tCut - tin)) / tin;
      bloomDraw(c, tx.cv, 540, 960, dw, dh, oc(u) * 1.02, (f[0] - 540) / 1000, (f[1] - 960) / 1500, 1);
      // a solid core so the frame is fully covered at the cut
      c.globalAlpha = ios(u); const g = c.createRadialGradient(f[0], f[1], 0, f[0], f[1], 1600 * u); g.addColorStop(0, rgba(col, 0.92)); g.addColorStop(0.8, rgba(col, 0.8)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(0, 0, BW, BH); c.globalAlpha = 1;
      AQ.splat(c, f[0], f[1], t - (tCut - tin), { col: AQ.shade(col, 0.85), n: 34, r: 700, seed: 3, size: 2, dur: 0.3 });
    } else {
      const u = (t - tCut) / tout, S = scratch(BW, BH), x = S.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, BW, BH);
      x.drawImage(tx.cv, 540 - dw / 2, 960 - dh / 2, dw, dh); x.fillStyle = rgba(col, 0.8); x.fillRect(0, 0, BW, BH);
      x.globalCompositeOperation = 'destination-out'; const R = 1500 * oc(u) + 1, g = x.createRadialGradient(540, 900, R * 0.55, 540, 900, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, BW, BH);
      x.fillStyle = 'rgba(0,0,0,1)'; x.beginPath(); x.arc(540, 900, R * 0.55, 0, TWO); x.fill();
      c.globalAlpha = 1 - ios(u) * 0.7; c.drawImage(S, 0, 0, BW, BH, 0, 0, BW, BH);
      c.globalAlpha = 1 - ios(u); AQ.splat(c, f[0], f[1], 1, { col: AQ.shade(col, 0.85), n: 34, r: 700, seed: 3, size: 2 });
    }
    c.restore();
  };

  // ═════════════ captions ═════════════
  const CAPS = AQ.capStyle = AQ.capStyle || { y: 300, size: 108, maxW: 900, ink: null, em: null, swash: null, lead: 0.15 };
  AQ.capHide = AQ.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  const FNT = sz => `italic 400 ${sz}px "Instrument Serif", "Fallback", serif`;
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/[—–]+$/, ''); };
  let CL = null;
  function layout() {
    if (CL) return CL; const m = mk(4, 4).getContext('2d'); CL = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { CL.push(null); continue; }
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW; let lines, ws, sp;
      for (let k = 0; k < 6; k++) {
        m.font = FNT(size); ws = idx.map(i => m.measureText(capWord(i, ph)).width + size * 0.06); sp = size * 0.26;
        lines = [[]]; let lw = 0; idx.forEach((i, j) => { const add = (lines[lines.length - 1].length ? sp : 0) + ws[j]; if (lw + add > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(j); lw += (lines[lines.length - 1].length > 1 ? sp : 0) + ws[j]; });
        if (lines.length <= 2) break; size = Math.round(size * 0.88);
      }
      const lineW = lines.map(L => L.reduce((a, j, k) => a + ws[j] + (k ? sp : 0), 0));
      CL.push({ ph, idx, ws, sp, lines, lineW, size, em: new Set(ph.em || []) });
    }
    return CL;
  }
  AQ.captions = (c, t, o = {}) => {
    if (o.paper !== false) AQ.paperTop(c, o.tooth ?? 0.5);
    if (typeof WORDS === 'undefined' || !WORDS.length || AQ.capHide(t)) return;
    const L = layout(); let k = -1;
    for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - CAPS.lead) && t < it.ph.end + 0.05) k = i; }
    if (k < 0) return; const it = L[k];
    const inkC = CAPS.ink || pal.ink, emC = CAPS.em || (typeof THEME !== 'undefined' && THEME.accent) || pal.accent, sw = CAPS.swash || pal.swash;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const size = it.size, lh = size * 1.02, y0 = (o.y ?? CAPS.y) - (it.lines.length - 1) * lh / 2, exitP = cl((t - (it.ph.end - 0.12)) / 0.12);
    c.globalAlpha = 1 - exitP;
    it.lines.forEach((Lk, li) => {
      let xx = 540 - it.lineW[li] / 2; const by = y0 + li * lh + size * 0.3;
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(0, WORDS[wi_].s - CAPS.lead), u = cl((t - ta) / 0.28), w = it.ws[j], em = it.em.has(wi_);
        if (u > 0) {
          const str = capWord(wi_, it.ph), wob = nz(wi_ * 3.7 + t * 0.6) * 2.2, rise = (1 - oc(u)) * 10;
          if (em) { const sp_ = oc(cl((t - ta - 0.05) / 0.35)); const pts = []; for (let q = 0; q <= 12; q++) { const v = q / 12; pts.push([xx - 14 + (w + 28) * v, by - size * 0.18 + Math.sin(v * 3 + wi_) * 5]); } AQ.brush(c, pts, size * 0.62, sw, sp_, { a: 0.6, seed: wi_ }); }
          c.save(); c.translate(xx + w / 2, by + rise + nz(wi_ * 1.3) * 3); c.rotate(wob * D);
          c.font = FNT(size); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
          const col = em ? emC : inkC;
          c.globalAlpha *= oc(u);
          c.shadowColor = rgba(col, 0.35 * (1 - u * 0.6)); c.shadowBlur = 10 * (1 - u) + 2;
          c.strokeStyle = col; c.lineWidth = size * 0.034; c.strokeText(str, 0, 0); c.shadowColor = 'transparent';
          c.fillStyle = col; c.fillText(str, 0, 0);
          c.globalAlpha *= 0.25; c.lineWidth = size * 0.012; c.strokeStyle = AQ.shade(col, 0.6); c.strokeText(str, 0.8, 0.6);
          c.restore();
        }
        xx += w + it.sp;
      });
    });
    c.restore();
  };
})();
