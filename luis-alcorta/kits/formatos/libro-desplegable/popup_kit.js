/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ popup_kit.js · format "libro-desplegable" · POP-UP BOOK kit (window.PB) ═══════════════════
// A pop-up book open on a wooden table, seen from the front and a little above. The left page stands up (the WALL), the right page
// lies flat (the FLOOR): a little paper stage. Printed paper cut-outs stand up from the pages on their words, puppets move on brass
// rivets, pull-tabs slide, flaps lift, and scene changes turn the page. Pure functions of t; draw on K.
//
// ── GEOMETRY (scene space) ── the gutter (where wall meets floor) is PB.G = 1180; the wall goes up to PB.TOP = 470; the floor comes
//    toward the camera down to PB.FRONT = 1548. A spot on the floor is (x, d): x = 90..990 across the page, d = 0 (at the wall) ..
//    1 (front edge). PB.at(x, d) → { x, y, k } screen-of-scene point and perspective scale. Key content between y 470 and 1600. The table below the book (y 1640-1900) may hold a prop or two.
//
// ── TABLE + BOOK (call in this order) ──
//    back(T, K, t):  PB.table(K, t, o)            wooden table + warm lamp pool (screen space). o: { wood: 'walnut'|'oak'|'night' }
//    draw(T, K, t):  PB.book(K, t, o)             FIRST thing in draw(): cover boards, page stack, the wall page and the floor page.
//                    o: { s0, s1 (scene bounds: the page turns in at s0 and starts turning away 0.32 s before s1; pass null to skip),
//                         open: true (only the first scene: the book opens at s0), wall: PB.paint.sky|dusk|night|sea|forest|room|space
//                         or (K, x, y, w, h, t) => {}, floor: PB.floor.grass|sand|sea|wood|snow|road|moon or fn, cover: '#hex' }
//                    It also sets the scene bounds every PB.pop() uses (pieces fold flat when the page turns away).
//                    (the old page falls flat over the floor during the first 0.45 s of a scene: give floor pieces an age that starts ≥ 0.3 s after s0)
//
// ── POP-UP PIECES ──
//    PB.pop(K, art, o)    a printed cut-out. art = a library name (below) or (c, o) => {} drawing in local coords (origin = bottom
//                         centre, up is -y, ~1 unit = 1 px at s 1). o: { x, d (stands on the floor at depth d) | y (glued on the
//                         wall at scene y: a raised layer), s, age (t - t0: rises with a paper spring; < 0 = flat, hidden),
//                         p (override rise 0..1), out (t - tEnd: folds down), sway (deg), rot, flip, w, h (bounds for custom art),
//                         key (cache a static custom art), cols (recolour library art), t, shadow: true }
//                         Returns { x, y, top } in scene space (top = the standing top of the piece).
//    LIBRARY (≈ size at s 1): tree 300x420 · pine 220x420 · bush 260x150 · flower 90x200 · house 320x360 · tower 220x520 ·
//                         castle 520x480 · mountains 820x420 · hills 900x260 · cloud 300x150 · sun 260x260 · moon 220x220 ·
//                         star 120x120 · rain 300x320 · boat 340x320 · waves 900x160 · whale 420x220 · fish 180x110 ·
//                         lighthouse 200x560 · bird 150x90 · city 900x420 · tent 300x240 · fire 150x170 · sign 260x300 ·
//                         rocket 200x420 · planet 260x260 · heart 200x180 · bridge 700x260 · door 220x360 · chest 260x200 ·
//                         gift 200x200 · balloon 140x380 · clock 260x300 · bed 380x220 · lamp 140x320 · book 220x160.
//                         PB.ART[name] = { w, h, draw(c, o) } (add your own the same way; draw with PB.ink helpers below).
//    PB.person(K, o)      paper puppet on brass rivets, feet on the floor: o: { x, d, s, age, out, t, skin, hair, hairCol,
//                         hairStyle: 'short'|'bob'|'bun'|'curly'|'cap'|'long', shirt, pants, dress (bool), armL, armR (deg from
//                         hanging, + = out/up), look (-1..1), mouth: 'smile'|'o'|'flat'|'grin', walk (t → legs swing), hop (0..1),
//                         blink: true, flip, older: true (grey hair, glasses) }. ~430 px tall at s 1. Returns anchors {head, handL, handR}.
//    PB.creature(K, o)    paper animal puppet (cat, dog, rabbit, bear, owl, fox, dragon): o: { kind, x, d, s, age, col, t, flip, mouth }.
//    PB.sign(K, str, o)   a pop-up sign card on a post with printed words: o: { x, d, s, age, col, ink, size, sub }.
//    PB.number(K, str, o) a big printed number card that pops up from the floor (o as sign, size default 150).
//
// ── MECHANISMS ──
//    PB.tab(K, x, y, o)          a pull-tab sticking out of the page edge with an arrow and "PUXE"/"TIRA"/"PULL" (o: { p 0..1 pulled,
//                                dir: 1|-1, col, label }). Draw it at the front edge (y ≈ PB.FRONT - 10).
//    PB.wheel(K, cx, cy, r, ang, o)  a volvelle: printed paper disc turning behind a window cut in the wall (o: { segs: [{col, draw}],
//                                win: deg }). PB.slide(t, t0, dur) eased 0..1 for tabs and wheels.
//    PB.flap(K, x, y, w, h, p, o) a flap that lifts up on its top hinge revealing o.inside(c, w, h) (o.front(c, w, h), o.col).
//    PB.spring(K, art, x, y, t, o)  a piece on a paper spring that bobs (o: { age, s, len: 120, amp }).
//    PB.rivet(c, x, y, r)        brass split-pin.  PB.confetti(K, x, y, age, o) paper bits.  PB.glow(K, x, y, r, a).
//
// ── INK HELPERS (inside custom art) ── PB.ink.shape(c, pathFn, fill, o) fills + outlines in brown ink with printed shading;
//    PB.ink.poly(c, pts, fill, o) · PB.ink.circ(c, x, y, r, fill, o) · PB.ink.rr(c, x, y, w, h, r, fill, o) · PB.ink.line(c, ...pts, o)
//    o: { lw: 5, ink, shade: true (lamp gradient), dots: false (halftone) }. PB.pal = palette. PB.shade(hex, k), PB.mix(a, b, f).
//
// ── TRANSITION ── the page turns: PB.book(..., {s0, s1}) handles it (the wall tilts away in the last 0.32 s, the old page falls flat in the first 0.45 s). Cue a 'swoosh' at the cut.
// ── CAPTIONS ── PB.captions(K, t) in every scene's top(): storybook type (Playfair Display) on a cream card with a deckled edge that
//    pops up from its bottom hinge; the first word of a sentence gets an ornamented drop cap, the key word is printed italic in the
//    accent with a flourish under it. reel.json "captions": false. Overrides: PB.capStyle = { y: 300, size: 84, maxW: 800, lead: 0.28 };
//    PB.capHide(t) (default: last 0.25 s).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const PB = window.PB = {};
  const D = Math.PI / 180, TAU = Math.PI * 2, BW = 1080, BH = 1920;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const ios = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const sprg = (dt, f = 2.0, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const wob = (dt, f = 3, k = 6) => dt <= 0 ? 0 : Math.exp(-k * dt) * Math.sin(TAU * f * dt);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const hex = c => { c = String(c).replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const shade = (c, k) => { const [r, g, b] = hex(c); return k <= 1 ? toHex(r * k, g * k, b * k) : toHex(r + (255 - r) * (k - 1), g + (255 - g) * (k - 1), b + (255 - b) * (k - 1)); };
  const mix = (a, b, f) => { const A = hex(a), B = hex(b); return toHex(lp(A[0], B[0], f), lp(A[1], B[1], f), lp(A[2], B[2], f)); };
  const rgba = (c, a = 1) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
  const pathPts = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); };
  const rrPath = (c, x, y, w, h, r) => { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  PB.shade = shade; PB.mix = mix; PB.rgba = rgba;
  // the storybook serif must be loaded before the first frame (the engine waits on ASSETS)
  try { if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__pbfonts')) { const _li = window.loadImg; if (typeof _li === 'function' && !_li.__pb) { const w = function (k, src) { if (k === '__pbfonts') return Promise.all(['700 100px "Playfair Display"', '800 100px "Playfair Display"', '900 100px "Playfair Display"', 'italic 800 100px "Playfair Display"', 'italic 600 100px "Playfair Display"', '600 100px "Playfair Display"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; w.__pb = true; window.loadImg = w; } ASSETS.push(['__pbfonts', '']); } } catch (e) { console.warn('popup_kit fonts: ' + e.message); }
  PB.slide = (t, t0, dur = 0.6) => ios((t - t0) / dur);
  PB.prog = (t, t0, dur = 0.5) => oc((t - t0) / dur);

  // ═════════════ palette ═════════════
  const pal = PB.pal = {
    ink: '#3a2418', paper: '#f6eedb', cream: '#efe2c4', accent: '#d2452f',
    red: '#d2452f', coral: '#ea7a58', orange: '#ee9a3a', yellow: '#f3c94b', lime: '#a8c35a', green: '#5c9a4f', dkgreen: '#3e7448',
    teal: '#3b9a92', sky: '#8fc3dc', blue: '#3f74b5', navy: '#2c3f70', purple: '#7d5aa6', pink: '#ec8fa8', brown: '#8b5a3a',
    wood: '#b5794a', stone: '#a7a39a', white: '#fbf7ee', grey: '#8d8a86', skin: '#f1c7a0', skin2: '#c98d62', hair: '#4a2c1e', gold: '#d9a63a',
  };
  const accent = () => (typeof THEME !== 'undefined' && THEME && THEME.accent) || pal.accent;

  // ═════════════ geometry ═════════════
  const V = 0.71, FS = 0.42, PH = 1000, G = PB.G = 1180, TOP = PB.TOP = G - PH * V, FRONT = PB.FRONT = G + PH * FS, HW0 = 470, HWF = 508;
  PB.at = (x, d) => { d = cl(d, -0.05, 1.1); const k = 1 + d * 0.16; return { x: 540 + (x - 540) * (1 + d * (HWF / HW0 - 1)), y: G + d * (FRONT - G), k }; };

  // ═════════════ printed textures (cached) ═════════════
  let DOTS = null, FIB = null;
  const dotsPat = c => {
    if (!DOTS) { DOTS = mk(12, 12); const x = DOTS.getContext('2d'); x.fillStyle = 'rgba(0,0,0,1)'; x.beginPath(); x.arc(3, 3, 1.5, 0, TAU); x.arc(9, 9, 1.5, 0, TAU); x.fill(); }
    return c.createPattern(DOTS, 'repeat');
  };
  const fibre = () => {
    if (!FIB) {
      FIB = mk(540, 960); const x = FIB.getContext('2d'), R = prng(31); x.fillStyle = '#fff'; x.fillRect(0, 0, 540, 960);
      for (let i = 0; i < 7000; i++) { const g = 205 + R() * 50; x.fillStyle = `rgba(${g},${g - 3},${g - 10},${0.25 + R() * 0.4})`; x.fillRect(R() * 540, R() * 960, 1 + R() * 1.6, 1); }
      x.strokeStyle = 'rgba(160,140,110,0.16)'; x.lineWidth = 0.7;
      for (let i = 0; i < 380; i++) { const px = R() * 540, py = R() * 960, an = R() * TAU, l = 5 + R() * 12; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an + 1) * l * 0.5, py + Math.sin(an + 1) * l * 0.5, px + Math.cos(an) * l, py + Math.sin(an) * l); x.stroke(); }
    }
    return FIB;
  };

  // ═════════════ ink helpers (printed storybook illustration: flat colour + lamp shading + brown ink outline) ═════════════
  const INK = PB.ink = {};
  INK.fillShade = (c, fill, o, bb) => {
    if (o.shade === false || !bb) { c.fillStyle = fill; c.fill(); return; }
    const g = c.createLinearGradient(bb[0], bb[1], bb[2], bb[3]);
    g.addColorStop(0, shade(fill, 1.12)); g.addColorStop(0.55, fill); g.addColorStop(1, shade(fill, 0.84));
    c.fillStyle = g; c.fill();
  };
  INK.shape = (c, pathFn, fill, o = {}) => {
    pathFn(c);
    if (fill) INK.fillShade(c, fill, o, o.bb);
    if (o.dots) { c.save(); c.clip(); c.globalAlpha = o.dots === true ? 0.09 : o.dots; c.fillStyle = dotsPat(c); c.fillRect(-2000, -2000, 4000, 4000); c.restore(); pathFn(c); }
    if (o.lw !== 0) { c.lineWidth = o.lw || 5; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = o.ink || pal.ink; c.stroke(); }
  };
  const bbOf = pts => { let a = 1e9, b = 1e9, cx = -1e9, d = -1e9; for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); cx = Math.max(cx, p[0]); d = Math.max(d, p[1]); } return [a, b, cx, d]; };
  INK.poly = (c, pts, fill, o = {}) => INK.shape(c, cc => pathPts(cc, pts, o.open !== true), fill, { bb: bbOf(pts), ...o });
  INK.circ = (c, x, y, r, fill, o = {}) => INK.shape(c, cc => { cc.beginPath(); cc.arc(x, y, r, 0, TAU); }, fill, { bb: [x - r, y - r, x + r * 0.6, y + r], ...o });
  INK.ell = (c, x, y, rx, ry, fill, o = {}) => INK.shape(c, cc => { cc.beginPath(); cc.ellipse(x, y, Math.abs(rx), Math.abs(ry), o.rot || 0, 0, TAU); }, fill, { bb: [x - rx, y - ry, x + rx * 0.6, y + ry], ...o });
  INK.rr = (c, x, y, w, h, r, fill, o = {}) => INK.shape(c, cc => rrPath(cc, x, y, w, h, r), fill, { bb: [x, y, x + w * 0.7, y + h], ...o });
  INK.line = (c, pts, o = {}) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = o.lw || 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = o.ink || pal.ink; c.stroke(); };
  INK.curve = (c, cmds, fill, o = {}) => INK.shape(c, cc => { cc.beginPath(); for (const q of cmds) { if (q[0] === 'M') cc.moveTo(q[1], q[2]); else if (q[0] === 'L') cc.lineTo(q[1], q[2]); else if (q[0] === 'Q') cc.quadraticCurveTo(q[1], q[2], q[3], q[4]); else if (q[0] === 'C') cc.bezierCurveTo(q[1], q[2], q[3], q[4], q[5], q[6]); } if (o.open !== true) cc.closePath(); }, fill, o);
  const blobPts = (cx, cy, rx, ry, n, seed, j = 0.18) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 1 + (hs(seed + i * 3.1) - 0.5) * j * 2; o.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } return o; };
  const smoothBlob = (c, pts) => { c.beginPath(); const n = pts.length; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { const pm = pts[n - 1], m0 = [(pm[0] + p[0]) / 2, (pm[1] + p[1]) / 2]; c.moveTo(m0[0], m0[1]); } c.quadraticCurveTo(p[0], p[1], m[0], m[1]); } c.closePath(); };
  INK.blob = (c, cx, cy, rx, ry, fill, o = {}) => INK.shape(c, cc => smoothBlob(cc, blobPts(cx, cy, rx, ry, o.n || 9, o.seed || 1, o.j ?? 0.2)), fill, { bb: [cx - rx, cy - ry, cx + rx * 0.6, cy + ry], ...o });
  PB.rivet = (c, x, y, r = 7) => {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, 0.5, x, y, r);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(0.45, '#d8a940'); g.addColorStop(1, '#7c5517');
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(60,35,10,0.7)'; c.stroke();
  };

  // ═════════════ the library of printed cut-outs ═════════════
  const ART = PB.ART = {};
  const C = (o, k, d) => (o && o.cols && o.cols[k]) || d;
  ART.tree = { w: 320, h: 430, draw(c, o) {
    INK.poly(c, [[-26, 0], [-20, -170], [-50, -230], [-14, -205], [0, -250], [14, -205], [52, -238], [22, -170], [28, 0]], C(o, 'trunk', pal.brown));
    const g = C(o, 'a', pal.green);
    INK.blob(c, -70, -260, 95, 85, shade(g, 0.88), { seed: 3 }); INK.blob(c, 75, -265, 95, 85, shade(g, 0.92), { seed: 5 });
    INK.blob(c, 0, -330, 120, 95, g, { seed: 7, dots: true });
    [[-60, -300], [40, -350], [70, -260], [-20, -250], [10, -390]].forEach(([x, y], i) => INK.circ(c, x, y, 11, C(o, 'fruit', pal.red), { lw: 3 }));
  } };
  ART.pine = { w: 230, h: 430, draw(c, o) {
    INK.rr(c, -16, -60, 32, 60, 4, pal.brown);
    const g = C(o, 'a', pal.dkgreen);
    [[-110, -60, -175], [-90, -150, -265], [-68, -235, -350], [-44, -310, -420]].forEach(([w, y0, y1], i) => INK.poly(c, [[w, y0], [0, y1], [-w, y0]].map(p => [p[0] * (i % 2 ? -1 : 1), p[1]]), shade(g, 0.9 + i * 0.06), { dots: i === 0 }));
  } };
  ART.bush = { w: 270, h: 160, draw(c, o) { const g = C(o, 'a', pal.green); INK.blob(c, -60, -60, 75, 60, shade(g, 0.85), { seed: 11 }); INK.blob(c, 60, -60, 75, 58, shade(g, 0.9), { seed: 12 }); INK.blob(c, 0, -85, 90, 70, g, { seed: 13, dots: true }); [[-40, -90], [30, -110], [70, -60]].forEach(([x, y]) => INK.circ(c, x, y, 9, C(o, 'b', pal.pink), { lw: 3 })); } };
  ART.flower = { w: 100, h: 210, draw(c, o) {
    INK.line(c, [[0, 0], [4, -90], [0, -150]], { lw: 6, ink: pal.dkgreen }); INK.ell(c, 22, -80, 26, 12, pal.green, { lw: 3, rot: -0.5 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; INK.ell(c, Math.cos(a) * 26, -158 + Math.sin(a) * 26, 20, 13, C(o, 'a', pal.pink), { lw: 3, rot: a }); }
    INK.circ(c, 0, -158, 14, pal.yellow, { lw: 3 });
  } };
  ART.house = { w: 330, h: 370, draw(c, o) {
    const wall = C(o, 'a', '#f0d9a8'), roof = C(o, 'b', pal.red);
    INK.rr(c, 98, -330, 34, 80, 3, pal.stone);
    INK.rr(c, -130, -210, 260, 210, 6, wall, { dots: true });
    INK.poly(c, [[-160, -200], [0, -340], [160, -200]], roof);
    for (let i = 0; i < 4; i++) INK.line(c, [[-120 + i * 8 + i * 40, -214], [-30 + i * 25, -300 + i * 6]], { lw: 2.5, ink: shade(roof, 0.6) });
    INK.rr(c, -30, -110, 60, 110, 26, C(o, 'door', pal.teal)); INK.circ(c, 18, -55, 4, pal.gold, { lw: 2 });
    [[-100, -150], [52, -150]].forEach(([x, y]) => { INK.rr(c, x, y, 48, 48, 4, C(o, 'win', '#fbe7a1')); INK.line(c, [[x + 24, y], [x + 24, y + 48]], { lw: 3 }); INK.line(c, [[x, y + 24], [x + 48, y + 24]], { lw: 3 }); });
  } };
  ART.tower = { w: 230, h: 530, draw(c, o) {
    const st = C(o, 'a', '#c9c2b4'), roof = C(o, 'b', pal.navy);
    INK.rr(c, -80, -400, 160, 400, 4, st, { dots: true });
    for (let r = 0; r < 9; r++) for (let k = 0; k < 3; k++) INK.rr(c, -80 + ((r % 2) * 26) + k * 52 - 13, -390 + r * 44, 46, 34, 3, null, { lw: 2, ink: rgba(pal.ink, 0.35) });
    INK.poly(c, [[-100, -400], [0, -525], [100, -400]], roof);
    INK.rr(c, -28, -320, 56, 80, 28, '#ffe8a6'); INK.rr(c, -36, -96, 72, 96, 34, pal.brown);
    INK.line(c, [[0, -525], [0, -560]], { lw: 4 }); INK.poly(c, [[0, -560], [44, -548], [0, -536]], accent(), { lw: 3 });
  } };
  ART.castle = { w: 540, h: 500, draw(c, o) {
    const st = C(o, 'a', '#d3cab8'), roof = C(o, 'b', pal.blue);
    const merl = (x, y, w) => { const pts = [[x, y + 40]]; for (let i = 0; i <= 4; i++) { const xx = x + i * w / 4.5; pts.push([xx, y + 40], [xx, y], [xx + w / 9, y], [xx + w / 9, y + 40]); } pts.push([x + w, y + 40]); return pts; };
    INK.rr(c, -190, -260, 380, 260, 4, st, { dots: true });
    INK.poly(c, merl(-190, -300, 380).concat([[190, -260], [-190, -260]]), st);
    [[-250, 120, 400], [250, 120, 400]].forEach(([x, w, h]) => { INK.rr(c, x - w / 2, -h, w, h, 4, shade(st, 0.95), { dots: true }); INK.poly(c, [[x - w / 2 - 14, -h], [x, -h - 110], [x + w / 2 + 14, -h]], roof); INK.rr(c, x - 18, -h + 70, 36, 56, 18, '#ffe7a3'); });
    INK.rr(c, -60, -150, 120, 150, 60, pal.brown); INK.line(c, [[-60, -100], [60, -100]], { lw: 3 }); INK.line(c, [[0, -150], [0, 0]], { lw: 3 });
    INK.line(c, [[0, -300], [0, -420]], { lw: 4 }); INK.poly(c, [[0, -420], [60, -402], [0, -384]], accent(), { lw: 3 });
  } };
  ART.mountains = { w: 840, h: 430, draw(c, o) {
    const a = C(o, 'a', '#7f8fb8'), b = C(o, 'b', '#5e6f9c');
    INK.poly(c, [[-420, 0], [-220, -300], [-120, -190], [-20, -330], [160, -120], [280, -260], [420, 0]], b);
    INK.poly(c, [[-330, 0], [-110, -410], [110, 0]], a, { dots: true }); INK.poly(c, [[-160, -318], [-110, -410], [-62, -318], [-90, -334], [-112, -306], [-134, -332]], pal.white, { lw: 4 });
    INK.poly(c, [[60, 0], [260, -330], [430, 0]], shade(a, 1.06)); INK.poly(c, [[222, -268], [260, -330], [298, -268], [272, -280], [258, -258], [244, -282]], pal.white, { lw: 4 });
  } };
  ART.hills = { w: 920, h: 270, draw(c, o) {
    INK.curve(c, [['M', -460, 0], ['Q', -300, -260, -60, -150], ['Q', 120, -70, 220, -170], ['Q', 360, -280, 460, -120], ['L', 460, 0]], C(o, 'b', '#86b35a'), { bb: [-460, -280, 300, 0] });
    INK.curve(c, [['M', -460, 0], ['Q', -200, -180, 40, -90], ['Q', 260, -10, 460, -60], ['L', 460, 0]], C(o, 'a', pal.lime), { bb: [-460, -180, 300, 0], dots: true });
  } };
  ART.cloud = { w: 310, h: 160, draw(c, o) { const f = C(o, 'a', pal.white); INK.shape(c, cc => { cc.beginPath(); cc.moveTo(-140, -10); cc.arc(-90, -40, 50, Math.PI * 0.8, Math.PI * 1.6); cc.arc(-10, -80, 66, Math.PI * 1.15, Math.PI * 1.9); cc.arc(80, -50, 54, Math.PI * 1.35, Math.PI * 0.1); cc.lineTo(140, -10); cc.closePath(); }, f, { bb: [-140, -150, 100, -10] }); } };
  ART.sun = { w: 270, h: 270, draw(c, o) {
    const f = C(o, 'a', pal.yellow);
    const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 92 : 128; pts.push([Math.cos(a) * r, -130 + Math.sin(a) * r]); }
    INK.poly(c, pts, C(o, 'b', pal.orange)); INK.circ(c, 0, -130, 78, f, { dots: true });
    if (o.face !== false) { INK.circ(c, -26, -140, 6, pal.ink, { lw: 0 }); INK.circ(c, 26, -140, 6, pal.ink, { lw: 0 }); c.beginPath(); c.arc(0, -122, 24, 0.2, Math.PI - 0.2); c.lineWidth = 5; c.strokeStyle = pal.ink; c.stroke(); INK.circ(c, -44, -116, 9, rgba(pal.coral, 0.6), { lw: 0 }); INK.circ(c, 44, -116, 9, rgba(pal.coral, 0.6), { lw: 0 }); }
  } };
  ART.moon = { w: 230, h: 230, draw(c, o) { INK.shape(c, cc => { cc.beginPath(); cc.arc(0, -112, 100, -Math.PI * 0.62, Math.PI * 0.62, true); cc.arc(-58, -112, 84, Math.PI * 0.5, -Math.PI * 0.5, false); cc.closePath(); }, C(o, 'a', '#f7e7a6'), { bb: [-100, -212, 60, -12], dots: true }); INK.circ(c, -40, -60, 5, pal.ink, { lw: 0 }); } };
  ART.star = { w: 130, h: 130, draw(c, o) { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, r = i % 2 ? 26 : 60; pts.push([Math.cos(a) * r, -62 + Math.sin(a) * r]); } INK.poly(c, pts, C(o, 'a', pal.yellow), { lw: 4 }); } };
  ART.rain = { w: 310, h: 330, draw(c, o) { for (let i = 0; i < 7; i++) { const x = -110 + i * 36, y = -150 + (i % 3) * 40; INK.shape(c, cc => { cc.beginPath(); cc.moveTo(x, y); cc.quadraticCurveTo(x + 14, y + 26, x, y + 36); cc.quadraticCurveTo(x - 14, y + 26, x, y); }, pal.sky, { lw: 3 }); } c.save(); c.translate(0, -150); ART.cloud.draw(c, { cols: { a: '#b9c3cf' } }); c.restore(); } };
  ART.boat = { w: 350, h: 330, draw(c, o) {
    INK.line(c, [[0, -40], [0, -300]], { lw: 7 });
    INK.poly(c, [[8, -290], [8, -90], [140, -90]], C(o, 'sail', pal.white), { dots: true }); INK.poly(c, [[-8, -250], [-8, -100], [-110, -100]], shade(C(o, 'sail', pal.white), 0.94));
    INK.poly(c, [[-170, -70], [170, -70], [120, 0], [-120, 0]], C(o, 'a', pal.red)); INK.line(c, [[-150, -46], [150, -46]], { lw: 4, ink: pal.white });
    INK.poly(c, [[0, -300], [60, -286], [0, -272]], pal.yellow, { lw: 3 });
  } };
  ART.waves = { w: 920, h: 170, draw(c, o) {
    const a = C(o, 'a', pal.blue);
    for (let r = 0; r < 2; r++) { const yy = -120 + r * 60, col = shade(a, 1 + r * 0.12); INK.shape(c, cc => { cc.beginPath(); cc.moveTo(-460, 0); cc.lineTo(-460, yy); for (let i = 0; i < 9; i++) { const x0 = -460 + i * 115; cc.quadraticCurveTo(x0 + 30, yy - 50, x0 + 70, yy - 20); cc.quadraticCurveTo(x0 + 80, yy - 4, x0 + 115, yy); } cc.lineTo(460, 0); cc.closePath(); }, col, { bb: [-460, yy - 50, 300, 0], dots: r === 1 }); }
  } };
  ART.whale = { w: 430, h: 230, draw(c, o) {
    const a = C(o, 'a', '#4f7fb3');
    INK.curve(c, [['M', -200, -60], ['Q', -190, -200, 20, -190], ['Q', 190, -180, 190, -80], ['Q', 200, -10, 80, -10], ['L', -120, -10], ['Q', -170, -14, -200, -60]], a, { bb: [-200, -200, 120, -10], dots: true });
    INK.curve(c, [['M', -190, -80], ['Q', -250, -150, -260, -190], ['Q', -220, -150, -190, -150], ['Q', -230, -200, -210, -230], ['Q', -170, -170, -160, -110]], shade(a, 0.9));
    INK.curve(c, [['M', 190, -70], ['Q', 60, -50, -110, -20], ['Q', 40, -8, 150, -16]], '#e8eef2', { lw: 4 });
    INK.circ(c, 120, -110, 8, pal.ink, { lw: 0 }); c.beginPath(); c.arc(140, -84, 18, 0.3, 1.4); c.lineWidth = 4; c.strokeStyle = pal.ink; c.stroke();
  } };
  ART.fish = { w: 190, h: 120, draw(c, o) { const a = C(o, 'a', pal.orange); INK.poly(c, [[-60, -55], [-95, -95], [-95, -15]], shade(a, 0.85)); INK.ell(c, 0, -55, 70, 42, a, { dots: true }); INK.circ(c, 36, -64, 7, pal.ink, { lw: 0 }); INK.line(c, [[-10, -90], [-14, -20]], { lw: 3, ink: shade(a, 0.6) }); } };
  ART.lighthouse = { w: 210, h: 570, draw(c, o) {
    INK.poly(c, [[-80, 0], [-50, -400], [50, -400], [80, 0]], pal.white, { dots: true });
    for (let i = 0; i < 3; i++) { const y0 = -60 - i * 120, y1 = y0 - 60, w0 = 80 - (60 + i * 120) / 400 * 30, w1 = 80 - (120 + i * 120) / 400 * 30; INK.poly(c, [[-w0, y0], [-w1, y1], [w1, y1], [w0, y0]], accent(), { lw: 4 }); }
    INK.rr(c, -64, -420, 128, 24, 4, pal.ink); INK.rr(c, -40, -496, 80, 76, 6, '#ffe28a'); INK.poly(c, [[-56, -496], [0, -556], [56, -496]], pal.navy);
    INK.rr(c, -20, -80, 40, 80, 18, pal.brown);
  } };
  ART.bird = { w: 160, h: 100, draw(c, o) { const a = C(o, 'a', pal.navy); INK.curve(c, [['M', -70, -50], ['Q', -30, -96, 0, -50], ['Q', 30, -96, 70, -50], ['Q', 30, -66, 0, -38], ['Q', -30, -66, -70, -50]], a, { lw: 4 }); } };
  ART.city = { w: 920, h: 430, draw(c, o) {
    const cols = [C(o, 'a', '#6d7fa6'), C(o, 'b', '#8a96b4'), '#5a6b93', '#9aa6c0'], R = prng(o.seed || 4);
    let x = -460; let i = 0;
    while (x < 440) { const w = 80 + R() * 70, h = 160 + R() * 240, col = cols[i % 4]; INK.rr(c, x, -h, w, h, 3, col, { dots: i % 2 === 0, lw: 4 });
      for (let yy = -h + 22; yy < -30; yy += 42) for (let xx = x + 14; xx < x + w - 26; xx += 30) INK.rr(c, xx, yy, 16, 22, 2, R() > 0.35 ? '#ffe39a' : shade(col, 0.75), { lw: 2 });
      x += w + 6; i++; }
  } };
  ART.tent = { w: 310, h: 250, draw(c, o) { const a = C(o, 'a', pal.orange); INK.poly(c, [[-150, 0], [0, -230], [150, 0]], a, { dots: true }); INK.poly(c, [[-40, 0], [0, -150], [40, 0]], shade(a, 0.6)); INK.line(c, [[0, -230], [0, -260]], { lw: 4 }); } };
  ART.fire = { w: 160, h: 180, draw(c, o) { INK.rr(c, -70, -24, 140, 22, 10, pal.brown, { rot: 0 }); INK.curve(c, [['M', -50, -24], ['Q', -70, -90, -10, -170], ['Q', 0, -110, 20, -130], ['Q', 70, -70, 50, -24]], pal.orange); INK.curve(c, [['M', -24, -24], ['Q', -30, -70, 0, -110], ['Q', 34, -60, 24, -24]], pal.yellow, { lw: 4 }); } };
  ART.sign = { w: 270, h: 310, draw(c, o) { INK.rr(c, -12, -200, 24, 200, 4, pal.brown); INK.poly(c, [[-120, -290], [100, -290], [130, -250], [100, -210], [-120, -210]], C(o, 'a', '#f4e2b8'), { dots: true }); } };
  ART.rocket = { w: 210, h: 430, draw(c, o) {
    const a = C(o, 'a', pal.white);
    INK.poly(c, [[-60, -70], [-110, -10], [-50, -10]], accent()); INK.poly(c, [[60, -70], [110, -10], [50, -10]], accent());
    INK.curve(c, [['M', -60, -20], ['Q', -80, -260, 0, -410], ['Q', 80, -260, 60, -20], ['Z']], a, { bb: [-80, -410, 40, -20], dots: true });
    INK.circ(c, 0, -230, 36, pal.sky); INK.circ(c, 0, -230, 20, '#d9f0fb', { lw: 3 }); INK.poly(c, [[-60, -20], [60, -20], [40, 0], [-40, 0]], pal.grey);
  } };
  ART.planet = { w: 270, h: 270, draw(c, o) { const a = C(o, 'a', pal.purple); c.save(); c.translate(0, -130); c.rotate(-0.35); INK.ell(c, 0, 0, 132, 34, null, { lw: 10, ink: pal.ink }); INK.ell(c, 0, 0, 132, 34, null, { lw: 5, ink: pal.gold }); c.restore(); INK.circ(c, 0, -130, 84, a, { dots: true }); c.save(); c.translate(0, -130); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, 132, 34, 0, 0, Math.PI); c.lineWidth = 10; c.strokeStyle = pal.ink; c.stroke(); c.lineWidth = 5; c.strokeStyle = pal.gold; c.stroke(); c.restore(); } };
  ART.heart = { w: 210, h: 190, draw(c, o) { INK.curve(c, [['M', 0, -10], ['C', -120, -80, -110, -190, -50, -180], ['C', -20, -176, 0, -150, 0, -130], ['C', 0, -150, 20, -176, 50, -180], ['C', 110, -190, 120, -80, 0, -10]], C(o, 'a', accent()), { bb: [-110, -190, 60, -10], dots: true }); } };
  ART.bridge = { w: 720, h: 270, draw(c, o) { const a = C(o, 'a', pal.red); INK.shape(c, cc => { cc.beginPath(); cc.moveTo(-350, 0); cc.lineTo(-350, -150); cc.quadraticCurveTo(0, -260, 350, -150); cc.lineTo(350, 0); cc.lineTo(260, 0); cc.quadraticCurveTo(0, -170, -260, 0); cc.closePath(); }, a, { bb: [-350, -260, 200, 0], dots: true }); for (let i = -5; i <= 5; i++) INK.line(c, [[i * 60, -150 - (1 - Math.pow(i / 6, 2)) * 60], [i * 60, -120 - (1 - Math.pow(i / 6, 2)) * 40]], { lw: 3 }); } };
  ART.door = { w: 230, h: 370, draw(c, o) { INK.rr(c, -100, -360, 200, 360, 90, C(o, 'frame', pal.stone)); INK.rr(c, -78, -340, 156, 340, 76, C(o, 'a', pal.teal), { dots: true }); INK.circ(c, 46, -170, 9, pal.gold, { lw: 3 }); INK.line(c, [[0, -330], [0, 0]], { lw: 3 }); } };
  ART.chest = { w: 270, h: 210, draw(c, o) { const a = C(o, 'a', pal.brown); INK.rr(c, -120, -120, 240, 120, 8, a, { dots: true }); INK.curve(c, [['M', -124, -120], ['Q', 0, -230, 124, -120], ['Z']], shade(a, 1.1), { bb: [-124, -200, 60, -120] }); INK.rr(c, -130, -126, 260, 18, 4, pal.gold); INK.rr(c, -18, -110, 36, 44, 6, pal.gold); } };
  ART.gift = { w: 210, h: 210, draw(c, o) { const a = C(o, 'a', pal.teal); INK.rr(c, -90, -150, 180, 150, 6, a, { dots: true }); INK.rr(c, -100, -170, 200, 34, 6, shade(a, 1.1)); INK.rr(c, -14, -170, 28, 170, 2, accent(), { lw: 4 }); INK.ell(c, -30, -186, 32, 18, accent(), { lw: 4, rot: 0.3 }); INK.ell(c, 30, -186, 32, 18, accent(), { lw: 4, rot: -0.3 }); } };
  ART.balloon = { w: 150, h: 390, draw(c, o) { INK.line(c, [[0, 0], [10, -120], [-6, -230]], { lw: 3 }); INK.ell(c, 0, -300, 66, 82, C(o, 'a', accent()), { dots: true }); INK.poly(c, [[0, -220], [-12, -206], [12, -206]], C(o, 'a', accent()), { lw: 3 }); INK.ell(c, -24, -326, 12, 22, 'rgba(255,255,255,0.55)', { lw: 0, rot: 0.4 }); } };
  ART.clock = { w: 270, h: 310, draw(c, o) { INK.rr(c, -14, -60, 28, 60, 4, pal.brown); INK.circ(c, 0, -170, 120, C(o, 'a', pal.gold)); INK.circ(c, 0, -170, 96, pal.white, { dots: true }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; INK.line(c, [[Math.cos(a) * 80, -170 + Math.sin(a) * 80], [Math.cos(a) * 90, -170 + Math.sin(a) * 90]], { lw: 4 }); } const h = (o.hour ?? 3) / 12 * TAU - Math.PI / 2, m = (o.min ?? 0) / 60 * TAU - Math.PI / 2; INK.line(c, [[0, -170], [Math.cos(h) * 50, -170 + Math.sin(h) * 50]], { lw: 8 }); INK.line(c, [[0, -170], [Math.cos(m) * 74, -170 + Math.sin(m) * 74]], { lw: 5, ink: accent() }); PB.rivet(c, 0, -170, 8); } };
  ART.bed = { w: 390, h: 230, draw(c, o) { INK.rr(c, -180, -210, 30, 210, 6, pal.brown); INK.rr(c, 150, -150, 30, 150, 6, pal.brown); INK.rr(c, -160, -110, 320, 60, 10, pal.white); INK.rr(c, -150, -130, 90, 40, 18, '#f7f2e6'); INK.rr(c, -80, -116, 250, 70, 14, C(o, 'a', pal.blue), { dots: true }); } };
  ART.lamp = { w: 150, h: 330, draw(c, o) { INK.rr(c, -50, -16, 100, 16, 6, pal.brown); INK.line(c, [[0, -16], [0, -220]], { lw: 8 }); INK.poly(c, [[-60, -210], [60, -210], [36, -310], [-36, -310]], C(o, 'a', pal.yellow), { dots: true }); } };
  ART.book = { w: 230, h: 170, draw(c, o) { INK.poly(c, [[-100, -20], [0, 0], [0, -130], [-100, -150]], pal.white); INK.poly(c, [[100, -20], [0, 0], [0, -130], [100, -150]], shade(pal.white, 0.94)); INK.poly(c, [[-104, -16], [0, 6], [104, -16], [104, -8], [0, 14], [-104, -8]], C(o, 'a', pal.red), { lw: 3 }); for (let i = 0; i < 4; i++) { INK.line(c, [[-84, -120 + i * 24], [-16, -106 + i * 24]], { lw: 2.5, ink: rgba(pal.ink, 0.5) }); INK.line(c, [[16, -106 + i * 24], [84, -120 + i * 24]], { lw: 2.5, ink: rgba(pal.ink, 0.5) }); } } };

  // ═════════════ sprite rendering (offscreen: art + die-cut cream edge + printed texture) ═════════════
  const CACHE = {}, POOL = {};
  function render(key, art, o, s, dynamic) {
    const w = (o.w || art.w || 300) * s + 60, h = (o.h || art.h || 300) * s + 60;
    if (!dynamic && CACHE[key]) return CACHE[key];
    let A, B;
    if (dynamic) { POOL[key] = POOL[key] || { A: mk(w, h), B: mk(w, h) }; A = POOL[key].A; B = POOL[key].B; if (A.width < w || A.height < h) { A.width = B.width = Math.ceil(w); A.height = B.height = Math.ceil(h); } }
    else { A = mk(w, h); B = mk(w, h); }
    const a = A.getContext('2d'), b = B.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, A.width, A.height);
    a.save(); a.translate(w / 2, h - 30); a.scale(s, s); (art.draw || art)(a, o); a.restore();
    // printed paper fibre on the art (B = textured art), then the die-cut edge grown ~4 px in cream paper (A = final)
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, B.width, B.height);
    b.drawImage(A, 0, 0); b.globalCompositeOperation = 'multiply'; b.globalAlpha = 0.28; b.drawImage(fibre(), 0, 0, B.width, B.height);
    b.globalCompositeOperation = 'destination-in'; b.globalAlpha = 1; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-over';
    a.clearRect(0, 0, A.width, A.height);
    const r = 4.5;
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; a.drawImage(B, Math.cos(an) * r, Math.sin(an) * r); }
    a.globalCompositeOperation = 'source-in'; a.fillStyle = '#f8f0dc'; a.fillRect(0, 0, A.width, A.height);
    a.globalCompositeOperation = 'source-over'; a.drawImage(B, 0, 0);
    const out = { c: A, w, h, ox: w / 2, oy: h - 30 };
    if (!dynamic) CACHE[key] = out;
    return out;
  }

  // ═════════════ scene state (set by PB.book each frame) ═════════════
  let S0 = null, S1 = null, TURN_IN = 0.45, TURN_OUT = 0.32;
  const closeF = t => (S1 == null ? 0 : ios((t - (S1 - TURN_OUT)) / TURN_OUT));
  PB.closing = closeF;

  // rise: a standing paper piece springs up from flat (0) to standing (1) with overshoot
  PB.rise = (age, out) => { let p = age == null ? 1 : (age <= 0 ? 0 : sprg(age, 1.7, 0.36)); if (out != null && out > 0) p *= 1 - ios(out / 0.35); return p; };

  // draw a rendered sprite standing at base point (bx, by) with standing factor u (0 flat … 1 up, may overshoot)
  function placeSprite(K, spr, bx, by, k, u, o, wall) {
    const vis = lp(0.04, 1, u), lean = (1 - cl(u)) * 0.0;
    if (u <= 0.002) return;
    const sw = (o.sway || 0) * D, rot = (o.rot || 0) * D + sw, fl = o.flip ? -1 : 1;
    // shadow
    if (o.shadow !== false) {
      K.save(); K.translate(bx, by);
      if (wall) { K.translate(14 * k * u, 12 * k * u); K.rotate(rot); K.scale(k * fl, k * vis); }
      else { K.transform(1, 0, -0.55, 1, 0, 0); K.rotate(rot * 0.3); K.scale(k * fl, k * 0.32 * cl(u, 0, 1.2)); }
      K.globalAlpha = wall ? 0.26 * cl(u) : 0.22 * cl(u); K.filter = `brightness(0) blur(${wall ? 6 : 9}px)`;
      K.drawImage(spr.c, -spr.ox, -spr.oy); K.restore();
      if (!wall && o.d != null && o.d < 0.22 && u > 0.2) { // also falls on the wall behind
        K.save(); K.translate(bx + 24 * k, by - 4); K.rotate(rot); K.scale(k * fl, k * vis * 0.96); K.globalAlpha = 0.16 * cl(u) * (1 - o.d / 0.22); K.filter = 'brightness(0) blur(10px)'; K.drawImage(spr.c, -spr.ox, -spr.oy); K.restore();
      }
    }
    // paper thickness (a darker edge just below) + the face, darker while it is still lying down
    K.save(); K.translate(bx, by); K.rotate(rot); K.scale(k * fl, k * vis);
    K.filter = 'brightness(0.62) sepia(0.5)'; K.drawImage(spr.c, -spr.ox + 2, -spr.oy + 4 / Math.max(0.2, vis));
    const br = lp(0.72, 1, cl(u)); K.filter = br < 0.999 ? `brightness(${br.toFixed(3)})` : 'none';
    K.drawImage(spr.c, -spr.ox, -spr.oy); K.restore();
  }

  PB.pop = (K, art, o = {}) => {
    const t = o.t ?? 0, s = o.s ?? 1, A = typeof art === 'string' ? ART[art] : (art.draw ? art : { w: o.w || 300, h: o.h || 300, draw: art });
    if (!A) return null;
    let u = o.p != null ? o.p : PB.rise(o.age, o.out);
    u *= 1 - closeF(t);
    const wall = o.d == null;
    let bx, by, k;
    if (wall) { bx = o.x ?? 540; by = o.y ?? 900; k = 1; } else { const q = PB.at(o.x ?? 540, o.d); bx = q.x; by = q.y; k = q.k; }
    if (o.lift) by -= o.lift;
    const key = typeof art === 'string' ? art + '|' + JSON.stringify(o.cols || {}) + '|' + (o.face === false ? 0 : 1) + '|' + s : (o.key || null);
    const spr = render(key || ('dyn' + (o.id || 0)), A, o, s, !key);
    placeSprite(K, spr, bx, by, k, u, o, wall);
    const hh = (o.h || A.h || 300) * s * k * lp(0.04, 1, u);
    return { x: bx, y: by, top: by - hh, k, u };
  };

  // ═════════════ puppet person (jointed paper, brass rivets) ═════════════
  const HAIRS = { brown: '#5a3522', black: '#2a1f1c', blonde: '#e3b15c', red: '#b5502a', grey: '#b9b4ac', white: '#ece8df', auburn: '#8a3f22' };
  function drawPerson(c, o) {
    const skin = o.skin || pal.skin, shirt = o.shirt || pal.teal, pants = o.pants || pal.navy, hairC = HAIRS[o.hairCol] || o.hairCol || (o.older ? HAIRS.grey : pal.hair), t = o.t || 0;
    const walk = o.walk != null ? Math.sin(o.walk * 7) : 0, look = o.look || 0;
    // legs
    const leg = (x, a) => { c.save(); c.translate(x, -150); c.rotate(a); INK.rr(c, -19, 0, 38, 140, 14, o.dress ? skin : pants, { lw: 4.5 }); INK.rr(c, -22, 128, 52, 24, 11, pal.ink, { lw: 0 }); c.restore(); };
    leg(-24, walk * 0.32); leg(24, -walk * 0.32);
    // arms (behind for the far one? both in front, pinned with rivets)
    const arm = (side, deg) => {
      const sx = side * 64; c.save(); c.translate(sx, -300); c.rotate(-side * deg * D);
      INK.rr(c, -17, -12, 34, 130, 16, shirt, { lw: 4.5 }); INK.circ(c, 0, 128, 21, skin, { lw: 4.5 }); PB.rivet(c, 0, 0, 6.5); c.restore();
    };
    // torso
    if (o.dress) INK.poly(c, [[-56, -318], [56, -318], [96, -140], [-96, -140]], shirt, { dots: true });
    else INK.rr(c, -64, -320, 128, 182, 28, shirt, { dots: true });
    if (!o.dress) { INK.rr(c, -64, -170, 128, 30, 8, pants, { lw: 4.5 }); }
    INK.poly(c, [[-26, -320], [0, -292], [26, -320]], shade(shirt, 1.25), { lw: 3.5 });
    arm(-1, o.armL ?? 8); arm(1, o.armR ?? 8);
    // head
    c.save(); c.translate(0, -322); c.rotate(look * 0.08);
    const hs_ = o.hairStyle || 'short';
    if (hs_ === 'long' || hs_ === 'bob') INK.rr(c, -78, -150, 156, hs_ === 'long' ? 190 : 140, 60, hairC, { lw: 4.5 });
    INK.rr(c, -22, -26, 44, 34, 8, skin, { lw: 4 });
    INK.ell(c, 0, -92, 74, 80, skin);
    if (hs_ === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; INK.circ(c, Math.cos(a) * 70, -100 + Math.sin(a) * 74, 26, hairC, { lw: 4 }); } }
    else if (hs_ === 'cap') { INK.curve(c, [['M', -76, -104], ['Q', -70, -186, 0, -186], ['Q', 70, -186, 76, -104], ['Z']], accent(), { bb: [-76, -186, 40, -104] }); INK.rr(c, look >= 0 ? 0 : -116, -112, 116, 18, 8, shade(accent(), 0.85), { lw: 4 }); }
    else { INK.curve(c, [['M', -76, -86], ['Q', -82, -178, 0, -176], ['Q', 80, -176, 78, -86], ['Q', 40, -130, -10, -128], ['Q', -50, -126, -76, -86]], hairC, { bb: [-80, -178, 40, -86] }); if (hs_ === 'bun') INK.circ(c, 0, -186, 30, hairC, { lw: 4.5 }); }
    const bl = o.blink !== false && (Math.floor(t * 0.5 + (o.seed || 0) * 0.37) !== Math.floor(t * 0.5 + 0.08 + (o.seed || 0) * 0.37));
    const ex = look * 10;
    [[-26, -88], [26, -88]].forEach(([x, y]) => { if (bl) INK.line(c, [[x - 9 + ex, y], [x + 9 + ex, y]], { lw: 4 }); else { INK.circ(c, x + ex, y, 8.5, pal.ink, { lw: 0 }); INK.circ(c, x + ex + 3, y - 3, 2.6, '#fff', { lw: 0 }); } });
    if (o.older) { c.lineWidth = 4; c.strokeStyle = pal.ink; c.beginPath(); c.arc(-26 + ex, -88, 17, 0, TAU); c.moveTo(43 + ex, -88); c.arc(26 + ex, -88, 17, 0, TAU); c.moveTo(-9 + ex, -90); c.lineTo(9 + ex, -90); c.stroke(); }
    INK.circ(c, -46 + ex * 0.5, -62, 11, rgba(pal.coral, 0.55), { lw: 0 }); INK.circ(c, 46 + ex * 0.5, -62, 11, rgba(pal.coral, 0.55), { lw: 0 });
    const m = o.mouth || 'smile'; c.lineWidth = 4.5; c.strokeStyle = pal.ink; c.lineCap = 'round';
    if (m === 'o') INK.ell(c, ex * 0.6, -48, 10, 13, '#7a2e22', { lw: 4 });
    else if (m === 'flat') { c.beginPath(); c.moveTo(-12 + ex * 0.6, -50); c.lineTo(12 + ex * 0.6, -50); c.stroke(); }
    else if (m === 'grin') { INK.shape(c, cc => { cc.beginPath(); cc.arc(ex * 0.6, -60, 22, 0.15, Math.PI - 0.15); cc.closePath(); }, '#fff', { lw: 4 }); }
    else { c.beginPath(); c.arc(ex * 0.6, -62, 18, 0.35, Math.PI - 0.35); c.stroke(); }
    PB.rivet(c, 0, 8, 6);
    c.restore();
  }
  PB.person = (K, o = {}) => {
    const t = o.t ?? 0, s = o.s ?? 1, hop = o.hop || 0;
    const art = { w: 300, h: 560, draw: drawPerson };
    const r = PB.pop(K, art, { ...o, id: 'p' + (o.id ?? Math.round((o.x || 0) + (o.d || 0) * 1000)), lift: (o.lift || 0) + hop * 90, key: null });
    if (!r) return null;
    const k = r.k * s, fl = o.flip ? -1 : 1;
    return { head: { x: r.x, y: r.y - 420 * k * r.u }, handL: { x: r.x - 70 * k * fl, y: r.y - 190 * k }, handR: { x: r.x + 70 * k * fl, y: r.y - 190 * k }, top: r.top, base: r };
  };

  // ═════════════ paper animals ═════════════
  function drawCreature(c, o) {
    const kind = o.kind || 'cat', col = o.col || ({ cat: pal.orange, dog: '#c99a68', rabbit: '#f1ece2', bear: '#9b6a45', owl: '#a77b55', fox: '#e0743a', dragon: pal.green })[kind] || pal.orange;
    const t = o.t || 0, bl = Math.floor(t * 0.45 + 0.3) !== Math.floor(t * 0.45 + 0.38);
    if (kind === 'owl') {
      INK.ell(c, 0, -120, 92, 120, col, { dots: true }); INK.ell(c, 0, -90, 56, 70, shade(col, 1.35), { lw: 4 });
      INK.poly(c, [[-80, -210], [-60, -250], [-40, -214]], col); INK.poly(c, [[80, -210], [60, -250], [40, -214]], col);
      [[-36, -170], [36, -170]].forEach(([x, y]) => { INK.circ(c, x, y, 30, '#fff7e0', { lw: 4 }); bl ? INK.line(c, [[x - 12, y], [x + 12, y]], { lw: 4 }) : INK.circ(c, x, y, 13, pal.ink, { lw: 0 }); });
      INK.poly(c, [[-12, -150], [12, -150], [0, -128]], pal.orange, { lw: 3 }); return;
    }
    if (kind === 'dragon') {
      INK.curve(c, [['M', 60, -60], ['Q', 200, -40, 230, -150], ['Q', 190, -90, 120, -100]], shade(col, 0.9));
      INK.poly(c, [[-20, -180], [-120, -300], [-40, -250], [30, -320], [40, -200]], shade(col, 1.2), { dots: true });
      INK.ell(c, 20, -100, 110, 80, col, { dots: true }); INK.ell(c, 30, -80, 60, 40, '#f4dc8a', { lw: 4 });
      INK.rr(c, -50, -50, 36, 50, 12, col, { lw: 4 }); INK.rr(c, 60, -50, 36, 50, 12, col, { lw: 4 });
      INK.ell(c, -90, -190, 70, 56, col); INK.poly(c, [[-120, -236], [-130, -280], [-96, -244]], '#f4dc8a', { lw: 3 }); INK.poly(c, [[-70, -240], [-60, -284], [-48, -238]], '#f4dc8a', { lw: 3 });
      bl ? INK.line(c, [[-108, -200], [-86, -200]], { lw: 4 }) : INK.circ(c, -98, -200, 9, pal.ink, { lw: 0 });
      c.beginPath(); c.arc(-130, -168, 16, 0.2, 1.6); c.lineWidth = 4; c.strokeStyle = pal.ink; c.stroke(); return;
    }
    // four-legged / sitting animals share a body
    INK.curve(c, kind === 'fox' || kind === 'cat' ? [['M', 70, -60], ['Q', 190, -70, 170, -200], ['Q', 140, -120, 90, -110]] : [['M', 70, -60], ['Q', 120, -60, 110, -100], ['Q', 90, -80, 70, -90]], kind === 'fox' ? col : shade(col, 0.92));
    if (kind === 'fox') INK.curve(c, [['M', 170, -200], ['Q', 176, -168, 158, -150], ['Q', 150, -180, 170, -200]], '#fff', { lw: 3 });
    INK.ell(c, 10, -100, 90, 90, col, { dots: true });
    if (kind !== 'bear') INK.ell(c, 0, -80, 46, 56, shade(col, kind === 'rabbit' ? 0.95 : 1.4), { lw: 4 });
    [-40, 40].forEach(x => INK.rr(c, x - 20, -40, 40, 40, 14, col, { lw: 4 }));
    c.save(); c.translate(-10, -200);
    if (kind === 'rabbit') { INK.ell(c, -30, -110, 22, 70, col, { rot: -0.15 }); INK.ell(c, 30, -110, 22, 70, col, { rot: 0.15 }); INK.ell(c, -30, -110, 10, 50, pal.pink, { lw: 0, rot: -0.15 }); INK.ell(c, 30, -110, 10, 50, pal.pink, { lw: 0, rot: 0.15 }); }
    else if (kind === 'dog') { INK.ell(c, -70, -10, 26, 52, shade(col, 0.7), { rot: 0.3 }); INK.ell(c, 70, -10, 26, 52, shade(col, 0.7), { rot: -0.3 }); }
    else if (kind === 'bear') { INK.circ(c, -58, -60, 28, col); INK.circ(c, 58, -60, 28, col); INK.circ(c, -58, -60, 12, shade(col, 0.7), { lw: 0 }); INK.circ(c, 58, -60, 12, shade(col, 0.7), { lw: 0 }); }
    else { INK.poly(c, [[-70, -30], [-60, -110], [-16, -66]], col); INK.poly(c, [[70, -30], [60, -110], [16, -66]], col); INK.poly(c, [[-58, -46], [-56, -88], [-30, -62]], pal.pink, { lw: 0 }); INK.poly(c, [[58, -46], [56, -88], [30, -62]], pal.pink, { lw: 0 }); }
    INK.ell(c, 0, 0, 82, 72, col);
    if (kind === 'fox' || kind === 'cat') INK.ell(c, 0, 24, 46, 32, '#fff6e6', { lw: 3.5 });
    if (kind === 'dog' || kind === 'bear') INK.ell(c, 0, 26, 34, 26, shade(col, 1.35), { lw: 3.5 });
    [[-28, -8], [28, -8]].forEach(([x, y]) => bl ? INK.line(c, [[x - 9, y], [x + 9, y]], { lw: 4 }) : (INK.circ(c, x, y, 9, pal.ink, { lw: 0 }), INK.circ(c, x + 3, y - 3, 2.6, '#fff', { lw: 0 })));
    INK.ell(c, 0, 16, 10, 7, pal.ink, { lw: 0 });
    const m = o.mouth || 'smile'; c.lineWidth = 4; c.strokeStyle = pal.ink; c.beginPath();
    if (m === 'o') { c.arc(0, 36, 8, 0, TAU); } else { c.moveTo(-14, 30); c.quadraticCurveTo(-7, 38, 0, 28); c.quadraticCurveTo(7, 38, 14, 30); } c.stroke();
    INK.circ(c, -50, 20, 10, rgba(pal.coral, 0.5), { lw: 0 }); INK.circ(c, 50, 20, 10, rgba(pal.coral, 0.5), { lw: 0 });
    c.restore();
  }
  PB.creature = (K, o = {}) => PB.pop(K, { w: o.kind === 'dragon' ? 480 : 420, h: o.kind === 'rabbit' ? 470 : 360, draw: drawCreature }, { ...o, id: 'c' + (o.id ?? (o.kind || '') + Math.round(o.x || 0)), key: null });

  // ═════════════ printed signs and numbers ═════════════
  const serif = (w, sz, it) => `${it ? 'italic ' : ''}${w} ${sz}px "Playfair Display", "Fallback", serif`;
  PB.sign = (K, str, o = {}) => {
    const size = o.size || 64; const m = mk(4, 4).getContext('2d'); m.font = serif(800, size); const tw = Math.max(m.measureText(str).width, o.sub ? (m.font = serif(600, size * 0.42), m.measureText(o.sub).width) : 0);
    const w = tw + size * 1.4, hh = size * (o.sub ? 1.9 : 1.45), post = o.post ?? 150;
    const art = { w: w + 30, h: hh + post + 30, draw(c) {
      if (post > 0) INK.rr(c, -12, -post - 10, 24, post + 10, 4, pal.brown);
      INK.rr(c, -w / 2, -post - hh, w, hh, 12, o.col || '#f4e4bd', { dots: true });
      c.save(); c.setLineDash([10, 8]); INK.rr(c, -w / 2 + 12, -post - hh + 12, w - 24, hh - 24, 8, null, { lw: 2.5, ink: rgba(o.ink || pal.ink, 0.5) }); c.restore();
      c.font = serif(800, size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.ink || pal.ink; c.fillText(str, 0, -post - hh / 2 - (o.sub ? size * 0.25 : 0) + size * 0.04);
      if (o.sub) { c.font = serif(600, size * 0.42, true); c.fillStyle = rgba(o.ink || pal.ink, 0.8); c.fillText(o.sub, 0, -post - hh / 2 + size * 0.48); }
      PB.rivet(c, 0, -post - 26, 6);
    } };
    return PB.pop(K, art, { ...o, key: 'sign|' + str + '|' + (o.sub || '') + '|' + (o.col || '') + size + '|' + post });
  };
  PB.number = (K, str, o = {}) => PB.sign(K, str, { size: 150, post: 0, col: o.col || accent(), ink: o.ink || pal.white, ...o });

  // ═════════════ mechanisms ═════════════
  const WORD = { pull: { pt: 'PUXE', es: 'TIRA', en: 'PULL', fr: 'TIRE', it: 'TIRA', de: 'ZIEH' } };
  const lang = () => (typeof reelLang === 'function' ? reelLang() : 'pt');
  PB.word = k => (WORD[k] && (WORD[k][lang()] || WORD[k].en)) || k;
  PB.tab = (K, x, y, o = {}) => {
    const p = o.p || 0, dir = o.dir || 1, col = o.col || accent(), L = 150 + p * 110;
    K.save(); K.translate(x, y);
    K.save(); K.globalAlpha = 0.25; K.filter = 'blur(5px)'; K.fillStyle = '#000'; rrPath(K, -40, 8, 80, L, 14); K.fill(); K.restore();
    INK.rr(K, -42, 0, 84, L, 14, col, { lw: 4 }); INK.circ(K, 0, L - 34, 14, '#f8f0dc', { lw: 3.5 });
    K.font = serif(800, 24); K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillStyle = '#fff'; K.save(); K.translate(0, L / 2 - 14); K.rotate(-Math.PI / 2); K.fillText(o.label || PB.word('pull'), 0, 0); K.restore();
    const ab = Math.sin((o.t || 0) * 5) * 6 * (1 - p);
    K.translate(0, L + 34 + ab); INK.poly(K, [[-22, -14], [0, 14], [22, -14], [10, -14], [10, -30], [-10, -30], [-10, -14]], pal.white, { lw: 3.5 });
    K.restore();
  };
  PB.wheel = (K, cx, cy, r, ang, o = {}) => {
    const segs = o.segs || [{ col: pal.yellow }, { col: pal.sky }, { col: pal.pink }, { col: pal.lime }], n = segs.length, win = (o.win || 70) * D;
    K.save(); K.translate(cx, cy);
    K.save(); K.beginPath(); K.arc(0, 0, r + 6, 0, TAU); K.clip();
    K.rotate(ang * D);
    segs.forEach((sg, i) => { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; K.beginPath(); K.moveTo(0, 0); K.arc(0, 0, r, a0, a1); K.closePath(); K.fillStyle = sg.col; K.fill(); K.lineWidth = 4; K.strokeStyle = pal.ink; K.stroke(); if (sg.draw) { K.save(); K.rotate((a0 + a1) / 2); K.translate(r * 0.62, 0); K.rotate(Math.PI / 2); sg.draw(K); K.restore(); } });
    K.restore();
    // the wall over the wheel with a window cut out (drawn as a ring mask)
    K.beginPath(); K.arc(0, 0, r + 8, 0, TAU); K.moveTo(0, 0); K.arc(0, 0, r * 0.96, -Math.PI / 2 - win / 2, -Math.PI / 2 + win / 2); K.closePath();
    K.fillStyle = o.cover || '#efe2c4'; K.fill('evenodd'); K.lineWidth = 5; K.strokeStyle = pal.ink; K.stroke();
    PB.rivet(K, 0, 0, 12); K.restore();
  };
  PB.flap = (K, x, y, w, h, p, o = {}) => {
    p = cl(p, 0, 1.2); const k = Math.cos(Math.PI * cl(p)), col = o.col || '#f2dfb6';
    K.save(); K.translate(x, y);
    if (o.inside) { K.save(); rrPath(K, 0, 0, w, h, 10); K.clip(); K.fillStyle = shade(col, 0.82); K.fillRect(0, 0, w, h); o.inside(K, w, h); K.restore(); }
    if (Math.abs(k) > 0.01) {
      K.save(); K.globalAlpha = 0.25; K.filter = 'blur(8px)'; K.fillStyle = '#000'; K.fillRect(6, 10, w, h * Math.max(0, k)); K.restore();
      K.save(); K.scale(1, k); INK.rr(K, 0, 0, w, h, 10, k > 0 ? col : shade(col, 0.85), { lw: 4 }); if (k > 0 && o.front) o.front(K, w, h); K.restore();
    }
    K.restore();
  };
  PB.spring = (K, art, x, y, t, o = {}) => {
    const len = (o.len || 120) * (o.age == null ? 1 : PB.rise(o.age)), b = Math.sin(t * 3.2 + (o.seed || 0)) * (o.amp ?? 14);
    K.save(); K.strokeStyle = '#d8c9a6'; K.lineWidth = 6; K.beginPath(); for (let i = 0; i <= 16; i++) { const yy = y - i / 16 * (len + b), xx = x + (i % 2 ? 14 : -14) * (i > 0 && i < 16 ? 1 : 0); i ? K.lineTo(xx, yy) : K.moveTo(xx, yy); } K.stroke(); K.restore();
    return PB.pop(K, art, { ...o, x, y: y - len - b, d: undefined, shadow: true });
  };
  PB.confetti = (K, x, y, age, o = {}) => {
    if (age < 0 || age > (o.dur || 2.2)) return; const R = prng(o.seed || 7), n = o.n || 26, cols = o.cols || [pal.red, pal.yellow, pal.teal, pal.pink, pal.blue];
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.6, v = (o.r || 420) * (0.5 + R() * 0.7), px = x + Math.cos(a) * v * oc(age / 0.9), py = y + Math.sin(a) * v * oc(age / 0.9) + age * age * 260, fl = Math.cos(age * (5 + R() * 6) + i);
      K.save(); K.globalAlpha = 1 - cl((age - (o.dur || 2.2) + 0.4) / 0.4); K.translate(px, py); K.rotate(R() * TAU + age * 3); K.scale(1, fl); K.fillStyle = Math.abs(fl) < 0.3 ? '#f8f0dc' : cols[i % cols.length]; K.fillRect(-9, -6, 18, 12); K.restore(); }
  };
  PB.glow = (K, x, y, r, a = 1, col = '255,226,150') => { if (a <= 0) return; const g = K.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${0.6 * a})`); g.addColorStop(1, `rgba(${col},0)`); K.fillStyle = g; K.fillRect(x - r, y - r, r * 2, r * 2); };

  // ═════════════ table (screen space) ═════════════
  const WOODS = { walnut: ['#5a3a26', '#7a5034', '#3a2416'], oak: ['#9a6a42', '#b98858', '#6e4528'], night: ['#2a2532', '#3c3446', '#17141d'] };
  let TABLE = {};
  PB.table = (K, t, o = {}) => {
    const wd = o.wood || 'walnut', W = WOODS[wd] || WOODS.walnut;
    if (!TABLE[wd]) {
      const cv = mk(BW, BH), x = cv.getContext('2d'), R = prng(wd.length * 13 + 5);
      x.fillStyle = W[1]; x.fillRect(0, 0, BW, BH);
      let y = 0, i = 0; while (y < BH) { const h = 150 + i * 14; const g = x.createLinearGradient(0, y, 0, y + h); const base = mix(W[1], W[i % 2 ? 0 : 1], 0.35 + R() * 0.3); g.addColorStop(0, shade(base, 1.04)); g.addColorStop(1, shade(base, 0.92)); x.fillStyle = g; x.fillRect(0, y, BW, h);
        x.strokeStyle = rgba(W[2], 0.55); x.lineWidth = 3; x.beginPath(); x.moveTo(0, y + h - 1); x.lineTo(BW, y + h - 1); x.stroke();
        for (let k = 0; k < 26; k++) { const yy = y + R() * h, amp = 2 + R() * 5, ph = R() * 10; x.strokeStyle = rgba(W[2], 0.08 + R() * 0.12); x.lineWidth = 1 + R() * 2; x.beginPath(); for (let xx = 0; xx <= BW; xx += 30) { const v = yy + Math.sin(xx * 0.006 + ph) * amp; xx ? x.lineTo(xx, v) : x.moveTo(xx, v); } x.stroke(); }
        if (R() > 0.4) { const kx = R() * BW, ky = y + h * (0.3 + R() * 0.4); for (let r = 3; r < 26; r += 5) { x.strokeStyle = rgba(W[2], 0.18); x.lineWidth = 1.5; x.beginPath(); x.ellipse(kx, ky, r * 2.2, r * 0.6, 0, 0, TAU); x.stroke(); } }
        y += h; i++; }
      TABLE[wd] = cv;
    }
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.drawImage(TABLE[wd], 0, 0);
    const lx = 470 + Math.sin(t * 0.4) * 6, ly = 1080;
    const g = K.createRadialGradient(lx, ly, 80, lx, ly, 1150);
    g.addColorStop(0, wd === 'night' ? 'rgba(170,190,255,0.16)' : 'rgba(255,214,150,0.30)'); g.addColorStop(0.55, 'rgba(255,200,130,0.04)'); g.addColorStop(1, 'rgba(10,5,0,0.62)');
    K.fillStyle = g; K.fillRect(0, 0, BW, BH);
    K.restore();
  };

  // ═════════════ wall and floor page paints (page-local: x, y, w, h of the page) ═════════════
  const paperPrint = (K, x, y, w, h, a = 0.07) => { K.save(); K.globalAlpha = a; K.fillStyle = dotsPat(K); K.fillRect(x, y, w, h); K.restore(); };
  const grad = (K, x, y, w, h, cols) => { const g = K.createLinearGradient(0, y, 0, y + h); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); K.fillStyle = g; K.fillRect(x, y, w, h); };
  const printedClouds = (K, x, y, w, h, seed, col = 'rgba(255,255,255,0.75)') => { const R = prng(seed); for (let i = 0; i < 4; i++) { const cx = x + R() * w, cy = y + h * (0.12 + R() * 0.4), s = 0.5 + R() * 0.5; K.fillStyle = col; K.beginPath(); K.ellipse(cx, cy, 90 * s, 26 * s, 0, 0, TAU); K.ellipse(cx - 40 * s, cy - 14 * s, 44 * s, 26 * s, 0, 0, TAU); K.ellipse(cx + 30 * s, cy - 20 * s, 50 * s, 30 * s, 0, 0, TAU); K.fill(); } };
  PB.paint = {
    sky: (K, x, y, w, h) => { grad(K, x, y, w, h, ['#7fb7d8', '#bfe0ec', '#f2ead0']); printedClouds(K, x, y, w, h, 3); paperPrint(K, x, y, w, h); },
    dusk: (K, x, y, w, h) => { grad(K, x, y, w, h, ['#5d5a9a', '#e58b78', '#f6cf8e']); printedClouds(K, x, y, w, h, 9, 'rgba(255,220,200,0.45)'); paperPrint(K, x, y, w, h); },
    night: (K, x, y, w, h, t = 0) => { grad(K, x, y, w, h, ['#1b2350', '#2f3f7a', '#4f5f9a']); const R = prng(5); for (let i = 0; i < 46; i++) { const sx = x + R() * w, sy = y + R() * h * 0.85, r = 1.5 + R() * 2.5, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); K.fillStyle = `rgba(255,240,190,${0.4 + 0.6 * tw})`; K.beginPath(); K.arc(sx, sy, r, 0, TAU); K.fill(); } paperPrint(K, x, y, w, h, 0.1); },
    sea: (K, x, y, w, h) => { grad(K, x, y, w, h, ['#8cc6e0', '#d6eef2', '#f4ecd2']); printedClouds(K, x, y, w, h * 0.7, 21); K.fillStyle = '#6aa7c8'; K.fillRect(x, y + h * 0.78, w, h * 0.22); paperPrint(K, x, y, w, h); },
    forest: (K, x, y, w, h) => { grad(K, x, y, w, h, ['#a8d1c0', '#e3efd5', '#cfe0b0']); const R = prng(14); for (let i = 0; i < 14; i++) { const px = x + R() * w, ph = h * (0.25 + R() * 0.3); K.fillStyle = rgba(mix('#5f9a74', '#3e7458', R()), 0.55); K.beginPath(); K.moveTo(px - 40, y + h); K.lineTo(px, y + h - ph); K.lineTo(px + 40, y + h); K.fill(); } paperPrint(K, x, y, w, h); },
    room: (K, x, y, w, h) => { K.fillStyle = '#f1dcc0'; K.fillRect(x, y, w, h); for (let i = 0; i < 12; i++) { K.fillStyle = i % 2 ? 'rgba(210,150,120,0.22)' : 'rgba(255,255,255,0.18)'; K.fillRect(x + i * w / 12, y, w / 24, h); } K.fillStyle = '#c9a27c'; K.fillRect(x, y + h - 60, w, 60); paperPrint(K, x, y, w, h); },
    space: (K, x, y, w, h, t = 0) => { grad(K, x, y, w, h, ['#120f2e', '#2a1d5a', '#3b2a72']); const R = prng(8); for (let i = 0; i < 60; i++) { const sx = x + R() * w, sy = y + R() * h, r = 1 + R() * 2.4; K.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.5 + i))})`; K.beginPath(); K.arc(sx, sy, r, 0, TAU); K.fill(); } K.fillStyle = 'rgba(200,120,255,0.14)'; K.beginPath(); K.ellipse(x + w * 0.3, y + h * 0.4, w * 0.4, h * 0.12, -0.4, 0, TAU); K.fill(); paperPrint(K, x, y, w, h, 0.1); },
  };
  PB.floor = {
    grass: (K, x, y, w, h) => { grad(K, x, y, w, h, ['#8fbd5e', '#6d9f45']); const R = prng(2); for (let i = 0; i < 70; i++) { const px = x + R() * w, py = y + R() * h; K.strokeStyle = 'rgba(60,110,40,0.5)'; K.lineWidth = 3; K.beginPath(); K.moveTo(px, py); K.lineTo(px - 4, py - 12); K.moveTo(px + 6, py); K.lineTo(px + 8, py - 10); K.stroke(); } paperPrint(K, x, y, w, h); },
    sand: (K, x, y, w, h) => { grad(K, x, y, w, h, ['#efd59b', '#e2bf7c']); paperPrint(K, x, y, w, h, 0.12); },
    sea: (K, x, y, w, h, t = 0) => { grad(K, x, y, w, h, ['#4f8fc0', '#3a72a6']); for (let r = 0; r < 6; r++) { K.strokeStyle = 'rgba(255,255,255,0.35)'; K.lineWidth = 3; K.beginPath(); for (let xx = x; xx <= x + w; xx += 20) { const yy = y + 20 + r * h / 6 + Math.sin(xx * 0.03 + t * 2 + r) * 5; xx === x ? K.moveTo(xx, yy) : K.lineTo(xx, yy); } K.stroke(); } paperPrint(K, x, y, w, h); },
    wood: (K, x, y, w, h) => { K.fillStyle = '#c99a6a'; K.fillRect(x, y, w, h); for (let i = 0; i < 9; i++) { K.strokeStyle = 'rgba(100,60,30,0.35)'; K.lineWidth = 3; K.beginPath(); K.moveTo(x + i * w / 8, y); K.lineTo(x + (i * w / 8 - w / 2) * 1.15 + w / 2, y + h); K.stroke(); } paperPrint(K, x, y, w, h); },
    snow: (K, x, y, w, h) => { grad(K, x, y, w, h, ['#f4f6fa', '#d9e2ee']); paperPrint(K, x, y, w, h, 0.06); },
    road: (K, x, y, w, h) => { K.fillStyle = '#8fbd5e'; K.fillRect(x, y, w, h); K.fillStyle = '#7d7a76'; K.beginPath(); K.moveTo(x + w * 0.42, y); K.lineTo(x + w * 0.58, y); K.lineTo(x + w * 0.72, y + h); K.lineTo(x + w * 0.28, y + h); K.fill(); K.setLineDash([24, 22]); K.strokeStyle = '#f6e9b5'; K.lineWidth = 5; K.beginPath(); K.moveTo(x + w / 2, y); K.lineTo(x + w / 2, y + h); K.stroke(); K.setLineDash([]); paperPrint(K, x, y, w, h); },
    moon: (K, x, y, w, h) => { grad(K, x, y, w, h, ['#b8b4c4', '#9a96aa']); const R = prng(3); for (let i = 0; i < 12; i++) { K.fillStyle = 'rgba(80,75,100,0.3)'; K.beginPath(); K.ellipse(x + R() * w, y + R() * h, 20 + R() * 40, 8 + R() * 12, 0, 0, TAU); K.fill(); } paperPrint(K, x, y, w, h); },
  };

  // ═════════════ the book ═════════════
  // page quad helpers: the wall stands from the gutter (y G) up; when tilted toward the camera (a < 90°) it shortens, flips past
  // ~31° (the camera then sees its back) and lies on the floor page at a = 0.
  const wallH = a => PH * (V * Math.sin(a * D) - FS * Math.cos(a * D));  // projected height (negative = lies toward camera)
  function wallQuad(a) { const hp = wallH(a), f = hp >= 0 ? hp / (PH * V) : hp / (PH * FS); const tw = hp >= 0 ? lp(HW0, HW0 - 18, f) : lp(HW0, HWF, -f); return [[540 - HW0, G], [540 + HW0, G], [540 + tw, G - hp], [540 - tw, G - hp]]; }
  function clipQuad(K, q) { pathPts(K, q); K.clip(); }
  let BOOKO = {};
  PB.book = (K, t, o = {}) => {
    S0 = o.s0 ?? null; S1 = o.s1 ?? null; BOOKO = o;
    const cover = o.cover || '#7b2f2a', wallP = o.wall || PB.paint.sky, floorP = o.floor || PB.floor.grass;
    // opening at the very start (the first scene only)
    let a = 90;
    if (o.open && S0 != null) a = lp(0, 90, sprg(t - S0, 1.3, 0.5));
    // turning away at the end of the scene
    if (S1 != null) a = lp(a, 62, ios((t - (S1 - TURN_OUT)) / TURN_OUT));
    // cover boards (cloth with a stamped border) + table shadow
    K.save(); K.globalAlpha = 0.45; K.filter = 'blur(22px)'; K.fillStyle = '#100800'; pathPts(K, [[540 - HWF - 40, FRONT + 70], [540 + HWF + 40, FRONT + 70], [540 + HW0 + 60, G - 40], [540 - HW0 - 60, G - 40]]); K.fill(); K.restore();
    INK.poly(K, [[540 - HWF - 22, FRONT + 22], [540 + HWF + 22, FRONT + 22], [540 + HW0 + 22, G], [540 - HW0 - 22, G]], cover, { lw: 3, shade: false });
    K.fillStyle = shade(cover, 0.7); pathPts(K, [[540 - HWF - 22, FRONT + 22], [540 + HWF + 22, FRONT + 22], [540 + HWF + 22, FRONT + 36], [540 - HWF - 22, FRONT + 36]]); K.fill();
    // page stack under the floor page (front edge shows the leaves)
    for (let i = 5; i >= 0; i--) { const yy = FRONT + i * 3.2; K.fillStyle = i % 2 ? '#e6d6b2' : '#f4e9cf'; pathPts(K, [[540 - HWF - 4, yy], [540 + HWF + 4, yy], [540 + HWF + 4, yy + 4], [540 - HWF - 4, yy + 4]]); K.fill(); }
    // floor page
    const FQ = [[540 - HW0, G], [540 + HW0, G], [540 + HWF, FRONT], [540 - HWF, FRONT]];
    K.save(); clipQuad(K, FQ); K.fillStyle = pal.paper; K.fillRect(0, G - 2, BW, FRONT - G + 4);
    // the floor art is painted in a rectangle and squashed into the trapezoid by a light perspective
    K.save(); K.translate(540, G); K.scale(1, 1); floorP(K, -HWF, 0, HWF * 2, FRONT - G, t); K.restore();
    const sh = K.createLinearGradient(0, G, 0, G + 120); sh.addColorStop(0, 'rgba(40,20,5,0.35)'); sh.addColorStop(1, 'rgba(40,20,5,0)'); K.fillStyle = sh; K.fillRect(0, G, BW, 120);
    K.globalCompositeOperation = 'multiply'; K.globalAlpha = 0.35; K.drawImage(fibre(), 0, G, BW, FRONT - G); K.restore();
    // decorative printed frame on the floor page
    K.save(); K.strokeStyle = rgba(pal.ink, 0.28); K.lineWidth = 2; pathPts(K, [[540 - HW0 + 22, G + 10], [540 + HW0 - 22, G + 10], [540 + HWF - 26, FRONT - 16], [540 - HWF + 26, FRONT - 16]]); K.stroke(); K.restore();
    // the wall behind (the next page) when the page is turning away
    const WQ90 = wallQuad(90);
    if (a < 89.5 && !o.open) { K.save(); clipQuad(K, WQ90); K.fillStyle = '#efe3c6'; K.fillRect(0, TOP - 10, BW, G - TOP + 10); K.globalCompositeOperation = 'multiply'; K.globalAlpha = 0.3; K.drawImage(fibre(), 0, TOP, BW, G - TOP); K.restore(); }
    // the wall page itself
    const q = wallQuad(a), hp = wallH(a);
    if (hp > 2) {
      // spine thickness behind the wall + side leaves
      K.fillStyle = shade(cover, 0.85); pathPts(K, [[q[3][0] - 16, q[3][1] - 10], [q[2][0] + 16, q[2][1] - 10], [q[2][0] + 16, G], [q[3][0] - 16, G]]); K.fill();
      for (let i = 3; i >= 1; i--) { K.fillStyle = i % 2 ? '#e8d9b8' : '#f3e8cd'; pathPts(K, [[q[3][0] - i * 4, q[3][1] - i * 2], [q[2][0] + i * 4, q[2][1] - i * 2], [q[1][0] + i * 4, G], [q[0][0] - i * 4, G]]); K.fill(); }
      K.save(); clipQuad(K, q);
      const sy = hp / (PH * V);
      K.save(); K.translate(0, G); K.scale(1, sy); K.translate(0, -G);
      K.fillStyle = pal.paper; K.fillRect(0, TOP - 4, BW, G - TOP + 8);
      wallP(K, 540 - HW0, TOP, HW0 * 2, G - TOP, t);
      K.globalCompositeOperation = 'multiply'; K.globalAlpha = 0.35; K.drawImage(fibre(), 0, TOP, BW, G - TOP); K.globalCompositeOperation = 'source-over'; K.globalAlpha = 1;
      K.strokeStyle = rgba(pal.ink, 0.3); K.lineWidth = 2; K.strokeRect(540 - HW0 + 22, TOP + 22, HW0 * 2 - 44, G - TOP - 44);
      K.restore();
      // lamp light from the top-left + page darkening while it tilts
      const lg = K.createLinearGradient(540 - HW0, TOP, 540 + HW0, G); lg.addColorStop(0, 'rgba(255,240,210,0.16)'); lg.addColorStop(1, 'rgba(40,20,5,0.16)'); K.fillStyle = lg; K.fillRect(0, TOP - 20, BW, G - TOP + 20);
      const dk = 1 - cl((a - 55) / 35); if (dk > 0) { K.fillStyle = `rgba(226,212,182,${Math.min(1, 1.15 * dk)})`; K.fillRect(0, TOP - 20, BW, G - TOP + 20); }
      K.restore(); if (dk > 0.85) pageLines(K, q, hp); K.save();
      K.restore();
      // gutter crease
      const cg = K.createLinearGradient(0, G - 26, 0, G + 8); cg.addColorStop(0, 'rgba(40,20,5,0)'); cg.addColorStop(1, 'rgba(40,20,5,0.3)'); K.fillStyle = cg; K.fillRect(540 - HW0, G - 26, HW0 * 2, 34);
    } else {
      // closed or lying down: the back of the page (or the cover when closed) covers the floor
      K.save(); K.globalAlpha = 0.3; K.filter = 'blur(10px)'; K.fillStyle = '#000'; pathPts(K, q.map(p => [p[0] + 8, p[1] + 12])); K.fill(); K.restore();
      const closed = o.open && S0 != null && t - S0 < 0.35;
      INK.poly(K, q, closed ? cover : '#efe2c4', { lw: 3, shade: false });
      if (closed) { K.save(); K.strokeStyle = pal.gold; K.lineWidth = 4; pathPts(K, q.map(p => [lp(p[0], 540, 0.08), lp(p[1], (q[0][1] + q[2][1]) / 2, 0.12)])); K.stroke(); K.restore(); }
    }
    if (o.props !== false) PB.props(K, t);
    fallingPage(K, t, floorP);
    // the ribbon bookmark hanging over the front edge
    const rb = Math.sin(t * 1.6) * 6;
    K.save(); K.fillStyle = shade(accent(), 0.85); pathPts(K, [[700, FRONT - 6], [736, FRONT - 6], [740 + rb, FRONT + 110], [720 + rb, FRONT + 92], [702 + rb, FRONT + 112]]); K.fill(); K.restore();
  };
  // things on the table below the book (scene space): a cup of tea with steam and a pencil. PB.book draws them unless o.props === false.
  PB.props = (K, t) => {
    const cx = 150, cy = 1800;
    K.save(); K.globalAlpha = 0.4; K.filter = 'blur(10px)'; K.fillStyle = '#100800'; K.beginPath(); K.ellipse(cx + 16, cy + 18, 120, 34, 0, 0, TAU); K.fill(); K.restore();
    INK.ell(K, cx, cy, 118, 32, '#f3ece0', { lw: 3 }); INK.ell(K, cx, cy - 4, 92, 22, '#e6dccb', { lw: 0 });
    INK.shape(K, c => { c.beginPath(); c.moveTo(cx - 72, cy - 110); c.lineTo(cx - 56, cy - 14); c.quadraticCurveTo(cx, cy + 8, cx + 56, cy - 14); c.lineTo(cx + 72, cy - 110); c.closePath(); }, '#f6efe3', { lw: 3, bb: [cx - 72, cy - 110, cx + 40, cy] });
    K.save(); K.lineWidth = 12; K.strokeStyle = '#f0e7d8'; K.beginPath(); K.arc(cx + 80, cy - 70, 26, -1.3, 1.3); K.stroke(); K.lineWidth = 3; K.strokeStyle = pal.ink; K.beginPath(); K.arc(cx + 80, cy - 70, 32, -1.3, 1.3); K.stroke(); K.restore();
    INK.ell(K, cx, cy - 110, 72, 16, '#9a5a32', { lw: 3 }); INK.rr(K, cx - 40, cy - 80, 80, 14, 4, accent(), { lw: 0 });
    for (let i = 0; i < 3; i++) { const ph = t * 0.8 + i * 0.33, f = ph - Math.floor(ph); K.save(); K.globalAlpha = 0.35 * Math.sin(f * Math.PI); K.strokeStyle = '#fff6e6'; K.lineWidth = 5; K.lineCap = 'round'; K.beginPath(); for (let k = 0; k <= 10; k++) { const yy = cy - 130 - f * 120 - k * 8, xx = cx - 20 + i * 20 + Math.sin(k * 0.7 + t * 2 + i) * 9; k ? K.lineTo(xx, yy) : K.moveTo(xx, yy); } K.stroke(); K.restore(); }
    // pencil
    K.save(); K.translate(860, 1830); K.rotate(-0.18);
    K.save(); K.globalAlpha = 0.35; K.filter = 'blur(6px)'; K.fillStyle = '#000'; K.fillRect(-150, 6, 300, 22); K.restore();
    INK.poly(K, [[-150, -12], [110, -12], [110, 12], [-150, 12]], pal.yellow, { lw: 3 }); INK.poly(K, [[110, -12], [160, 0], [110, 12]], '#f0cfa0', { lw: 3 }); INK.poly(K, [[146, -4], [160, 0], [146, 4]], pal.ink, { lw: 0 });
    INK.rr(K, -176, -12, 30, 24, 5, pal.pink, { lw: 3 }); K.restore();
  };
  // the old page falling onto the floor page during the first 0.45 s of a scene (after the cut). PB.book draws it itself, right after the
  // pages and before your pieces; its back is printed with the new floor art, so it lands exactly as the new floor page.
  // faint printed lines + frame on a page seen while it turns (scene space quad, projected height hp > 0)
  function pageLines(K, q, hp) {
    const k = hp / (PH * V); K.save(); clipQuad(K, q); K.globalCompositeOperation = 'multiply'; K.globalAlpha = 0.3; K.drawImage(fibre(), 0, G - hp, BW, hp); K.globalCompositeOperation = 'source-over'; K.globalAlpha = 1;
    K.strokeStyle = rgba(pal.ink, 0.25); K.lineWidth = 2; const yT = G - hp; K.strokeRect(540 - HW0 + 24, yT + 22 * k, HW0 * 2 - 48, hp - 44 * k);
    K.fillStyle = rgba(pal.ink, 0.13); for (let r = 0; r < 14; r++) { const yy = yT + (70 + r * 42) * k; if (yy > G - 30 * k) break; const R = hs(r * 3.3); K.fillRect(540 - HW0 + 70, yy, (HW0 * 2 - 140) * (r % 5 === 4 ? 0.5 + R * 0.2 : 0.9 + R * 0.1), Math.max(1.5, 9 * k)); }
    K.fillStyle = `rgba(40,20,5,0.12)`; K.fillRect(0, yT, BW, hp); K.restore();
  }
  function fallingPage(K, t, floorP) {
    if (S0 == null || BOOKO.open) return; const u = (t - S0) / TURN_IN; if (u < 0 || u >= 1) return;
    const e = u * u, a = lp(62, 0, e), q = wallQuad(a), hp = wallH(a);
    K.save(); K.globalAlpha = 0.35 * (1 - u); K.filter = 'blur(14px)'; K.fillStyle = '#000'; pathPts(K, q.map(p => [p[0] + 10, p[1] + 16])); K.fill(); K.restore();
    if (hp > 0) { INK.poly(K, q, '#e2d4b6', { lw: 3, shade: false }); pageLines(K, q, hp); return; }
    K.save(); clipQuad(K, q); K.fillStyle = pal.paper; K.fillRect(0, G - 2, BW, -hp + 4);
    K.translate(540, G); K.scale(1, -hp / (FRONT - G)); floorP(K, -HWF, 0, HWF * 2, FRONT - G, t); K.restore();
    K.save(); clipQuad(K, q); K.fillStyle = `rgba(255,245,225,${0.35 * (1 - u)})`; K.fillRect(0, G - 2, BW, -hp + 4); K.restore();
    K.save(); K.strokeStyle = rgba(pal.ink, 0.5); K.lineWidth = 3; K.beginPath(); K.moveTo(q[3][0], q[3][1]); K.lineTo(q[2][0], q[2][1]); K.stroke(); K.restore();
  }
  PB.turnOver = () => {};   // kept for old scenes: the page turn is drawn by PB.book now

  // ═════════════ captions: storybook type on a deckled card ═════════════
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/["“”]/g, '').replace(/[—–]+$/, ''); };
  const CAPS = PB.capStyle = PB.capStyle || { y: 300, size: 80, maxW: 820, lead: 0.28 };
  const durEnd = () => (typeof DUR_END === 'function' ? DUR_END() : 999);
  PB.capHide = PB.capHide || (t => t > durEnd() - 0.25);
  const FN = (sz, em) => em ? serif(800, sz, true) : serif(700, sz);
  let CAPL = null;
  const isStart = i => i === 0 || /[.!?…]["”)]*$/.test(WORDS[i - 1].w);
  function layout() {
    if (CAPL) return CAPL;
    const m = mk(4, 4).getContext('2d'), out = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { out.push(null); continue; }
      const em = new Set(ph.em || []); let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW; let lines, ws, sp, drop;
      for (let k = 0; k < 7; k++) {
        drop = isStart(idx[0]) && /^[A-Za-zÀ-ÿ]/.test(capWord(idx[0], ph)) && capWord(idx[0], ph).length > 1;
        ws = idx.map((i, j) => { m.font = FN(size, em.has(i)); const s = capWord(i, ph); if (j === 0 && drop) return size * 0.98 + m.measureText(s.slice(1)).width; return m.measureText(s).width; });
        sp = size * 0.27; lines = [[]]; let lw = 0;
        idx.forEach((i, j) => { const L = lines[lines.length - 1], add = (L.length ? sp : 0) + ws[j]; if (lw + add > maxW && L.length) { lines.push([j]); lw = ws[j]; } else { L.push(j); lw += add; } });
        if (lines.length <= 2 && Math.max(...ws) <= maxW) break; size = Math.round(size * 0.88);
      }
      const lineW = lines.map(L => L.reduce((a, j, k) => a + ws[j] + (k ? sp : 0), 0));
      out.push({ ph, idx, ws, sp, lines, lineW, size, em, drop });
    }
    if (out.length) CAPL = out;
    return out;
  }
  function capNow(L, t) { let k = -1; for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - CAPS.lead) && t < it.ph.end + 0.08) k = i; } return k < 0 ? null : L[k]; }
  function deckle(K, x, y, w, h, seed) {
    K.beginPath(); const n = Math.ceil(w / 14), m = Math.ceil(h / 14);
    for (let i = 0; i <= n; i++) K.lineTo(x + i / n * w, y + (hs(seed + i) - 0.5) * 4);
    for (let i = 0; i <= m; i++) K.lineTo(x + w + (hs(seed + 50 + i) - 0.5) * 4, y + i / m * h);
    for (let i = n; i >= 0; i--) K.lineTo(x + i / n * w, y + h + (hs(seed + 90 + i) - 0.5) * 4);
    for (let i = m; i >= 0; i--) K.lineTo(x + (hs(seed + 130 + i) - 0.5) * 4, y + i / m * h);
    K.closePath();
  }
  const corner = (K, x, y, sx, sy, col) => { K.save(); K.translate(x, y); K.scale(sx, sy); K.strokeStyle = col; K.lineWidth = 2.5; K.beginPath(); K.moveTo(0, 26); K.quadraticCurveTo(0, 0, 26, 0); K.moveTo(8, 30); K.quadraticCurveTo(8, 8, 30, 8); K.stroke(); K.fillStyle = col; K.beginPath(); K.arc(14, 14, 3.5, 0, TAU); K.fill(); K.restore(); };
  PB.captions = (K, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || PB.capHide(t)) return;
    const L = layout(), it = capNow(L, t); if (!it) return;
    const t0 = Math.max(0, WORDS[it.idx[0]].s - CAPS.lead), ex = cl((t - (it.ph.end - 0.04)) / 0.12);
    const inkC = o.ink || pal.ink, emC = o.em || accent(), size = it.size, lh = size * 1.18;
    const wMax = Math.max(...it.lineW), cw = wMax + size * 1.1, ch = it.lines.length * lh + size * 0.62, cx = 540, cyB = (o.y ?? CAPS.y) + ch / 2;
    const up = sprg(t - t0, 2.2, 0.42) * (1 - ios(ex)), k = lp(0.02, 1, up);
    if (up <= 0.01) return;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0);
    K.translate(cx, cyB); K.rotate(-0.8 * D);
    // shadow on the table (grows as the card stands)
    K.save(); K.globalAlpha = 0.4 * cl(up); K.filter = 'blur(12px)'; K.fillStyle = '#140a02'; K.fillRect(-cw / 2 + 10, -ch * k + 18, cw, ch * k); K.restore();
    K.scale(1, k);
    const seed = it.idx[0] * 7;
    deckle(K, -cw / 2, -ch, cw, ch, seed); const g = K.createLinearGradient(0, -ch, 0, 0); g.addColorStop(0, '#fbf4e2'); g.addColorStop(1, '#efe1c2'); K.fillStyle = g; K.fill();
    K.save(); K.clip(); K.globalCompositeOperation = 'multiply'; K.globalAlpha = 0.45; K.drawImage(fibre(), -cw / 2, -ch, cw, ch); K.restore();
    const orn = rgba(emC, 0.55); K.strokeStyle = orn; K.lineWidth = 2; K.strokeRect(-cw / 2 + 12, -ch + 12, cw - 24, ch - 24);
    corner(K, -cw / 2 + 18, -ch + 18, 1, 1, orn); corner(K, cw / 2 - 18, -ch + 18, -1, 1, orn); corner(K, -cw / 2 + 18, -18, 1, -1, orn); corner(K, cw / 2 - 18, -18, -1, -1, orn);
    // words
    it.lines.forEach((Lk, li) => {
      let xx = -it.lineW[li] / 2; const by = -ch + size * 0.31 + li * lh + lh * 0.52;
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(0, WORDS[wi_].s - CAPS.lead), u = cl((t - ta) / 0.2), em = it.em.has(wi_), s = capWord(wi_, it.ph);
        if (u > 0) {
          K.globalAlpha = oc(u); const dy = (1 - oc(u)) * 12;
          K.textAlign = 'left'; K.textBaseline = 'middle';
          let x0 = xx, str = s;
          if (j === 0 && it.drop) {
            const bs = size * 0.86; K.globalAlpha = oc(u);
            K.fillStyle = emC; rrPath(K, x0, by - bs / 2 - size * 0.04 + dy, bs, bs, 6); K.fill();
            K.strokeStyle = '#fbf4e2'; K.lineWidth = 2; rrPath(K, x0 + 5, by - bs / 2 - size * 0.04 + 5 + dy, bs - 10, bs - 10, 4); K.stroke();
            K.font = serif(900, size * 0.78); K.textAlign = 'center'; K.fillStyle = '#fbf4e2'; K.fillText(s[0].toUpperCase(), x0 + bs / 2, by + size * 0.02 + dy);
            K.textAlign = 'left'; x0 += size * 0.98; str = s.slice(1);
          }
          K.font = FN(size, em); K.fillStyle = em ? emC : inkC; K.fillText(str, x0, by + dy);
          if (em) { const p = oc(cl((t - ta - 0.1) / 0.35)), ww = it.ws[j] - (j === 0 && it.drop ? size * 0.98 : 0), yy = by + size * 0.5; K.globalAlpha = 1; K.strokeStyle = emC; K.lineWidth = 4; K.lineCap = 'round'; K.beginPath(); for (let q = 0; q <= 24 * p; q++) { const f = q / 24, X = x0 + f * ww, Y = yy + Math.sin(f * Math.PI * 2) * 5; q ? K.lineTo(X, Y) : K.moveTo(X, Y); } K.stroke(); }
        }
        xx += it.ws[j] + it.sp;
      });
    });
    K.restore();
  };
})();
