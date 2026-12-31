/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ scrapbook_kit.js · format "scrapbook" · SCRAPBOOK ALBUM kit (window.SB) ═══════════════════
// A kraft-paper album page seen from above. Memories land on it one by one: polaroids that DEVELOP in front of you, washi tape that
// unrolls over them, postage stamps, ticket stubs, manila tags, torn map scraps with a route, pressed flowers, glossy stickers,
// rubber-stamp postmarks that slam, cut-out "ransom" letters and white gel-pen doodles. Captions are typed on a typewriter on torn
// paper strips (the key word in the red half of the ribbon). Pure functions of t; draw on K, scene space unless noted.
//
// ── ENTRANCE ── everything takes `age` = t - t0 (nothing before 0) and lands with a slap: it drops onto the page from a little above
//    (bigger, with a wide soft shadow), overshoots its rotation and settles. SB.slap(age) → { s, r, lift, a }. `out` = t - tLeave
//    lifts it off again. SB.prog(t, t0, dur) eased 0..1.
//
// ── PAGE (screen space, in back(T, K, t)) ──
//    SB.page(K, t, o)    kraft album page with fibres, a soft lamp light and the album's binding holes on the left.
//                        o: { mat: 'gingham'|'dots'|'stripes'|'floral'|'grid'|'none', matCol: '#hex', age (the mat slaps in), kraft: '#hex',
//                        matX, matY, matW, matH, matRot (screen space; default a 860x1300 sheet a little tilted, kraft around it) }
//
// ── MEMORIES (x, y = centre, rot in degrees, all accept { age, out, t }) ──
//    SB.polaroid(K, x, y, w, rot, o)   instant photo, w ≈ 300-560. o: { photo: 'beach'|'mountain'|'city'|'train'|'sunset'|'park'|
//                                      'family'|'flowers'|'party'|'snow' or (c, w, h, t) => {}, who: { hair, hairCol, glasses, skin,
//                                      shirt, hat, older } for photo 'portrait', dev (develop seconds, 1.4; 0 = already developed),
//                                      label (handwritten-style caption under the photo), tape: true|false|'corners' }
//    SB.tape(K, x, y, w, rot, o)       washi tape strip that unrolls from its left end. o: { col, pattern: 'stripes'|'dots'|'grid'|
//                                      'plain'|'hearts', h: 58, age (unroll from 0), dur: 0.3 }
//    SB.stamp(K, x, y, s, rot, o)      postage stamp with perforated edge (≈ 200x240 at s 1). o: { art: 'flower'|'bird'|'mountain'|
//                                      'heart'|'sun'|'boat'|'leaf' or fn, col, value: '25', country: text }
//    SB.postmark(K, str, x, y, s, rot, o) round rubber-stamp postmark that SLAMS (dt-based: o.age), ink colour o.col, o.sub line.
//    SB.ticket(K, x, y, w, rot, o)     ticket stub: o: { title, sub, num, col }  (≈ w x w*0.42)
//    SB.tag(K, x, y, s, rot, o)        manila shipping tag with an eyelet and string: o: { text, sub, col }
//    SB.note(K, x, y, w, h, rot, o)    torn note paper (lined or squared) with typed lines o.lines (array of strings), o.col
//    SB.map(K, x, y, w, h, rot, o)     torn map scrap with roads and a dashed route that draws on: o: { p (route 0..1), route: [[u,v]...]
//                                      in 0..1 of the map, pin: true, col }. Returns a fn (u) → scene point on the route (for a plane).
//    SB.flower(K, x, y, s, rot, o)     pressed flower (o.col) · SB.leaf(K, x, y, s, rot, o)
//    SB.sticker(K, kind, x, y, s, rot, o) glossy die-cut sticker: heart star sun plane flower smile check bolt camera
//    SB.letters(K, str, x, y, o)       cut-out ransom letters, each on its own scrap, slapped one after another.
//                                      o: { size: 150, age, gap: 0.06 (s between letters), seed, cols, align: 'center' }
//    SB.clip(K, x, y, s, rot, col)     paper clip.  SB.coin? no.  SB.photoCorner(K, x, y, s, rot)
//
// ── GEL PEN DOODLES (white on kraft, o.col to change) ──
//    SB.pen(K, pts, p, o) · SB.arrow(K, x0, y0, x1, y1, p, o: { bend }) · SB.loop(K, cx, cy, rx, ry, p, o) · SB.stars(K, cx, cy, r, p, o)
//    SB.dashes(K, pts, p, o) dashed trail · SB.heart(K, cx, cy, s, p, o) · SB.underline(K, x, y, w, p, o)
//
// ── TRANSITION ── SB.turn(K, t, tCut, o) in the top() of BOTH scenes around a cut: a fresh album page slides over from the right
//    (curled leading edge, shadow) and covers the frame at tCut. Cue a 'swoosh' at tCut - 0.3.
// ── CAPTIONS ── SB.captions(K, t) in every scene's top(): each line is typed on a torn paper strip held by a bit of tape, letter by
//    letter as it is spoken; the key word comes out in red ink. reel.json "captions": false.
//    Overrides: SB.capStyle = { y: 300, size: 64, maxW: 820, lead: 0.25 }; SB.capHide(t).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const SB = window.SB = {};
  const D = Math.PI / 180, TAU = Math.PI * 2, BW = 1080, BH = 1920;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const ios = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const sprg = (dt, f = 2.4, z = 0.45) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const hex = c => { c = String(c).replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const shade = (c, k) => { const [r, g, b] = hex(c); return k <= 1 ? toHex(r * k, g * k, b * k) : toHex(r + (255 - r) * (k - 1), g + (255 - g) * (k - 1), b + (255 - b) * (k - 1)); };
  const mix = (a, b, f) => { const A = hex(a), B = hex(b); return toHex(lp(A[0], B[0], f), lp(A[1], B[1], f), lp(A[2], B[2], f)); };
  const rgba = (c, a = 1) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
  const pathPts = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); };
  const rrPath = (c, x, y, w, h, r) => { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  SB.shade = shade; SB.mix = mix; SB.rgba = rgba;
  SB.prog = (t, t0, dur = 0.5) => oc((t - t0) / dur);
  // fonts used by the kit must be loaded before the first frame (the engine waits on ASSETS)
  try { if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__sbfonts')) { const _li = window.loadImg; if (typeof _li === 'function' && !_li.__sb) { const w = function (k, src) { if (k === '__sbfonts') return Promise.all(['600 100px "IBM Plex Mono"', '500 100px "IBM Plex Mono"', 'italic 400 100px "Instrument Serif"', '400 100px "Instrument Serif"', '400 100px Anton', '900 100px "Playfair Display"', '800 100px "Barlow Condensed"', '900 100px Nunito', '800 100px Figtree'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; w.__sb = true; window.loadImg = w; } ASSETS.push(['__sbfonts', '']); } } catch (e) { console.warn('scrapbook_kit fonts: ' + e.message); }

  const pal = SB.pal = {
    kraft: '#b98d5f', ink: '#2b2622', red: '#c8352e', white: '#fbf8f1', cream: '#f3ead6', manila: '#e6c98f',
    mint: '#9fd3c1', blue: '#5b8fc9', navy: '#2f4a78', pink: '#ef9bb0', coral: '#ef7d62', yellow: '#f4cf5b', mustard: '#d9a83a',
    green: '#6aa765', sage: '#a9c49a', teal: '#3f9a96', lilac: '#b49ad6', brown: '#7a5134', sky: '#9fd0ea', sand: '#efd9a4',
  };
  const accent = () => (typeof THEME !== 'undefined' && THEME && THEME.accent) || pal.red;
  const MONO = (sz, w = 600) => `${w} ${sz}px "IBM Plex Mono", "Fallback", monospace`;
  const HAND = sz => `italic 400 ${sz}px "Instrument Serif", "Fallback", serif`;

  // ═════════════ entrance ═════════════
  SB.slap = (age, out, seed = 0) => {
    if (age == null) age = 9;
    if (age <= 0) return { s: 1.2, r: 0, lift: 1, a: 0 };
    const sp = sprg(age, 2.6, 0.5), d = cl(age / 0.22);
    let s = lp(1.22, 1, oc(d)) + (age > 0.22 ? Math.exp(-(age - 0.22) * 9) * Math.sin((age - 0.22) * 30) * 0.015 : 0);
    let lift = 1 - oc(d), a = cl(age / 0.08), r = (1 - sp) * (hs(seed) > 0.5 ? 9 : -9);
    if (out != null && out > 0) { const u = ios(out / 0.3); s = lp(s, 1.25, u); lift = Math.max(lift, u); a *= 1 - u; }
    return { s, r, lift, a };
  };
  // place: applies the slap transform around (x, y) with rotation; fn(c) draws in local coords centred at 0,0
  function place(K, x, y, rot, o, fn) {
    const sl = SB.slap(o.age, o.out, o.seed ?? Math.round(x + y));
    if (sl.a <= 0) return null;
    K.save(); K.globalAlpha *= sl.a; K.translate(x, y - sl.lift * 30); K.rotate((rot + sl.r) * D); K.scale(sl.s, sl.s);
    fn(K, sl); K.restore(); return sl;
  }
  // soft shadow under a shape (path built by pathFn) depending on lift
  function shadowed(K, pathFn, fill, sl, o = {}) {
    const lift = sl ? sl.lift : 0;
    K.save(); K.shadowColor = `rgba(40,22,8,${0.38 - lift * 0.1})`; K.shadowBlur = 14 + lift * 40; K.shadowOffsetX = 4 + lift * 14; K.shadowOffsetY = 8 + lift * 34;
    pathFn(K); K.fillStyle = fill; K.fill(); K.restore();
  }

  // ═════════════ textures ═════════════
  let FIB = null, KRAFT = {};
  const fibre = () => {
    if (!FIB) {
      FIB = mk(540, 960); const x = FIB.getContext('2d'), R = prng(19); x.fillStyle = '#fff'; x.fillRect(0, 0, 540, 960);
      for (let i = 0; i < 6000; i++) { const g = 200 + R() * 55; x.fillStyle = `rgba(${g},${g - 4},${g - 12},${0.25 + R() * 0.45})`; x.fillRect(R() * 540, R() * 960, 1 + R() * 1.4, 1); }
      x.strokeStyle = 'rgba(150,120,90,0.2)'; x.lineWidth = 0.8;
      for (let i = 0; i < 500; i++) { const px = R() * 540, py = R() * 960, an = R() * TAU, l = 5 + R() * 14; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an + 1) * l * 0.5, py + Math.sin(an + 1) * l * 0.5, px + Math.cos(an) * l, py + Math.sin(an) * l); x.stroke(); }
    }
    return FIB;
  };
  const paperTex = (K, x, y, w, h, a = 0.35) => { K.save(); K.globalCompositeOperation = 'multiply'; K.globalAlpha *= a; K.drawImage(fibre(), x, y, w, h); K.restore(); };
  // torn rectangle path: jagged on the sides listed in `sides` ('t','r','b','l')
  function torn(K, x, y, w, h, seed, sides = 'trbl', amp = 5) {
    K.beginPath(); const st = 11;
    const edge = (x0, y0, x1, y1, on, sd) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / st)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (let i = 0; i <= n; i++) { const f = i / n, j = on ? (hs(sd + i * 1.7) - 0.5) * 2 * amp : 0; K.lineTo(x0 + (x1 - x0) * f + nx * j, y0 + (y1 - y0) * f + ny * j); } };
    K.moveTo(x, y); edge(x, y, x + w, y, sides.includes('t'), seed); edge(x + w, y, x + w, y + h, sides.includes('r'), seed + 40); edge(x + w, y + h, x, y + h, sides.includes('b'), seed + 80); edge(x, y + h, x, y, sides.includes('l'), seed + 120); K.closePath();
  }
  SB.torn = torn;

  // ═════════════ page ═════════════
  const MATS = { gingham: pal.blue, dots: pal.pink, stripes: pal.mint, floral: pal.coral, grid: pal.sage, none: null };
  function matPattern(K, kind, col, x, y, w, h, seed) {
    K.fillStyle = mix(col, '#ffffff', 0.72); K.fillRect(x, y, w, h);
    if (kind === 'gingham') { K.fillStyle = rgba(col, 0.35); for (let i = 0; i < w; i += 56) K.fillRect(x + i, y, 28, h); for (let j = 0; j < h; j += 56) K.fillRect(x, y + j, w, 28); }
    else if (kind === 'dots') { K.fillStyle = rgba(col, 0.6); for (let j = 0, r = 0; j < h; j += 46, r++) for (let i = (r % 2) * 23; i < w; i += 46) { K.beginPath(); K.arc(x + i, y + j, 7, 0, TAU); K.fill(); } }
    else if (kind === 'stripes') { K.fillStyle = rgba(col, 0.55); for (let i = -h; i < w; i += 60) { K.beginPath(); K.moveTo(x + i, y); K.lineTo(x + i + 26, y); K.lineTo(x + i + 26 + h, y + h); K.lineTo(x + i + h, y + h); K.fill(); } }
    else if (kind === 'grid') { K.strokeStyle = rgba(col, 0.55); K.lineWidth = 2; for (let i = 0; i < w; i += 40) { K.beginPath(); K.moveTo(x + i, y); K.lineTo(x + i, y + h); K.stroke(); } for (let j = 0; j < h; j += 40) { K.beginPath(); K.moveTo(x, y + j); K.lineTo(x + w, y + j); K.stroke(); } }
    else if (kind === 'floral') { const R = prng(seed); for (let j = 0, r = 0; j < h + 60; j += 110, r++) for (let i = (r % 2) * 60; i < w + 60; i += 120) { const fx = x + i + (R() - 0.5) * 20, fy = y + j + (R() - 0.5) * 20; K.fillStyle = rgba(col, 0.55); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; K.beginPath(); K.ellipse(fx + Math.cos(a) * 14, fy + Math.sin(a) * 14, 11, 8, a, 0, TAU); K.fill(); } K.fillStyle = rgba(pal.yellow, 0.8); K.beginPath(); K.arc(fx, fy, 6, 0, TAU); K.fill(); K.fillStyle = rgba(pal.green, 0.45); K.beginPath(); K.ellipse(fx + 26, fy + 22, 12, 5, 0.6, 0, TAU); K.fill(); } }
  }
  SB.page = (K, t, o = {}) => {
    const kc = o.kraft || pal.kraft;
    if (!KRAFT[kc]) {
      const cv = mk(BW, BH), x = cv.getContext('2d'), R = prng(7);
      x.fillStyle = kc; x.fillRect(0, 0, BW, BH);
      for (let i = 0; i < 26000; i++) { const v = R(); x.fillStyle = v > 0.5 ? `rgba(255,240,215,${0.05 + R() * 0.08})` : `rgba(70,40,15,${0.05 + R() * 0.08})`; x.fillRect(R() * BW, R() * BH, 1 + R() * 2.5, 1 + R()); }
      x.strokeStyle = 'rgba(80,50,20,0.12)'; x.lineWidth = 1.2; for (let i = 0; i < 900; i++) { const px = R() * BW, py = R() * BH, an = R() * TAU, l = 8 + R() * 22; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an + 0.8) * l * 0.5, py + Math.sin(an + 0.8) * l * 0.5, px + Math.cos(an) * l, py + Math.sin(an) * l); x.stroke(); }
      x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.25; x.drawImage(fibre(), 0, 0, BW, BH); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      // binding: a darker strip with punched holes on the left
      const g = x.createLinearGradient(0, 0, 90, 0); g.addColorStop(0, 'rgba(40,20,5,0.45)'); g.addColorStop(1, 'rgba(40,20,5,0)'); x.fillStyle = g; x.fillRect(0, 0, 90, BH);
      for (let y = 120; y < BH; y += 150) { x.fillStyle = '#3b2716'; x.beginPath(); x.arc(38, y, 13, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,230,190,0.25)'; x.lineWidth = 2; x.beginPath(); x.arc(38, y + 1.5, 13, 0.2, Math.PI - 0.2); x.stroke(); }
      KRAFT[kc] = cv;
    }
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.drawImage(KRAFT[kc], 0, 0);
    // mat (patterned paper) that slaps in
    const mk_ = o.mat || 'none';
    if (mk_ !== 'none') {
      const col = o.matCol || MATS[mk_] || pal.blue, sl = SB.slap(o.age ?? 9, null, 3);
      if (sl.a > 0) {
        K.save(); K.globalAlpha = sl.a; K.translate(o.matX ?? 566, (o.matY ?? 1090) - sl.lift * 30); K.rotate(((o.matRot ?? -2.5) + sl.r * 0.3) * D); K.scale(sl.s, sl.s);
        const w = o.matW ?? 860, h = o.matH ?? 1300;
        shadowed(K, c => torn(c, -w / 2, -h / 2, w, h, 77, 'tb', 4), '#fff', sl);
        K.save(); torn(K, -w / 2, -h / 2, w, h, 77, 'tb', 4); K.clip(); matPattern(K, mk_, col, -w / 2, -h / 2, w, h, 5); paperTex(K, -w / 2, -h / 2, w, h, 0.4); K.restore();
        K.restore();
      }
    }
    const v = K.createRadialGradient(560, 900, 300, 560, 960, 1250); v.addColorStop(0, 'rgba(255,235,200,0.10)'); v.addColorStop(1, 'rgba(30,15,0,0.42)'); K.fillStyle = v; K.fillRect(0, 0, BW, BH);
    K.restore();
  };

  // ═════════════ photo illustrations (photo-local: 0,0 top-left, w x h) ═════════════
  const sky = (c, w, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  const sunDisc = (c, x, y, r, col = '#fff1b8') => { const g = c.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,245,200,0.9)'); g.addColorStop(1, 'rgba(255,245,200,0)'); c.fillStyle = g; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const hillP = (c, w, y0, amp, col, seed) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, y0); for (let i = 0; i <= 10; i++) c.lineTo(i / 10 * w, y0 - Math.abs(Math.sin(i * 0.9 + seed)) * amp); c.lineTo(w, 9999); c.lineTo(0, 9999); c.fill(); };
  function bust(c, x, y, s, o = {}) {   // a simple flat person, chest at y, head above
    const skin = o.skin || '#f0c4a0', shirt = o.shirt || pal.coral, hairC = o.hairCol || (o.older ? '#d9d4cc' : '#4a2e20');
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = shirt; rrPath(c, -70, -10, 140, 120, 50); c.fill();
    c.fillStyle = skin; c.fillRect(-14, -40, 28, 40);
    if (o.hair === 'long') { c.fillStyle = hairC; rrPath(c, -52, -120, 104, 120, 40); c.fill(); }
    c.fillStyle = skin; c.beginPath(); c.ellipse(0, -78, 44, 50, 0, 0, TAU); c.fill();
    c.fillStyle = hairC; c.beginPath(); c.ellipse(0, -112, 46, 26, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.ellipse(-30, -100, 18, 26, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(30, -100, 18, 26, -0.4, 0, TAU); c.fill();
    if (o.hair === 'bun' || o.older) { c.beginPath(); c.arc(0, -138, 20, 0, TAU); c.fill(); }
    if (o.hat) { c.fillStyle = o.hat === true ? '#f2dc9a' : o.hat; c.beginPath(); c.ellipse(0, -118, 80, 18, 0, 0, TAU); c.fill(); rrPath(c, -42, -158, 84, 46, 18); c.fill(); c.fillStyle = pal.red; c.fillRect(-42, -126, 84, 9); }
    c.fillStyle = '#2b2622'; c.beginPath(); c.arc(-15, -80, 4.5, 0, TAU); c.arc(15, -80, 4.5, 0, TAU); c.fill();
    if (o.glasses || o.older) { c.strokeStyle = '#2b2622'; c.lineWidth = 3; c.beginPath(); c.arc(-15, -80, 11, 0, TAU); c.moveTo(26, -80); c.arc(15, -80, 11, 0, TAU); c.moveTo(-4, -81); c.lineTo(4, -81); c.stroke(); }
    c.strokeStyle = '#8a3b2a'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, -62, 13, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = 'rgba(240,120,110,0.35)'; c.beginPath(); c.arc(-26, -64, 7, 0, TAU); c.arc(26, -64, 7, 0, TAU); c.fill();
    c.restore();
  }
  SB.bust = bust;
  const fig = (c, x, y, h, col, skin = '#e9b48f', arm = 0) => { c.fillStyle = col; rrPath(c, x - h * 0.16, y - h * 0.68, h * 0.32, h * 0.46, h * 0.1); c.fill(); c.fillRect(x - h * 0.12, y - h * 0.26, h * 0.09, h * 0.26); c.fillRect(x + h * 0.03, y - h * 0.26, h * 0.09, h * 0.26); c.fillStyle = skin; c.beginPath(); c.arc(x, y - h * 0.8, h * 0.13, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = h * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - h * 0.15, y - h * 0.6); c.lineTo(x - h * 0.26, y - h * (0.38 + arm)); c.moveTo(x + h * 0.15, y - h * 0.6); c.lineTo(x + h * 0.26, y - h * (0.38 + arm)); c.stroke(); };
  const PHOTOS = SB.photos = {
    beach: (c, w, h, t) => { sky(c, w, h, '#7cc3e6', '#d8f0f6'); sunDisc(c, w * 0.75, h * 0.22, w * 0.07); c.fillStyle = '#3f8fc0'; c.fillRect(0, h * 0.5, w, h * 0.2); c.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 6; i++) c.fillRect((i * 0.17 + (t * 0.02) % 0.17) * w, h * (0.55 + (i % 3) * 0.04), w * 0.08, 3); c.fillStyle = pal.sand; c.beginPath(); c.moveTo(0, h * 0.66); c.quadraticCurveTo(w * 0.5, h * 0.6, w, h * 0.7); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.strokeStyle = '#6b4a2c'; c.lineWidth = w * 0.012; c.beginPath(); c.moveTo(w * 0.28, h * 0.92); c.lineTo(w * 0.33, h * 0.55); c.stroke(); c.fillStyle = pal.red; c.beginPath(); c.moveTo(w * 0.12, h * 0.6); c.quadraticCurveTo(w * 0.33, h * 0.38, w * 0.54, h * 0.56); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * 0.26, h * 0.5); c.quadraticCurveTo(w * 0.33, h * 0.42, w * 0.4, h * 0.5); c.fill(); },
    mountain: (c, w, h) => { sky(c, w, h, '#86b9de', '#e3f1f6'); c.fillStyle = '#6b7fa6'; pathPts(c, [[0, h * 0.62], [w * 0.3, h * 0.22], [w * 0.55, h * 0.5], [w * 0.72, h * 0.3], [w, h * 0.6], [w, h], [0, h]]); c.fill(); c.fillStyle = '#fff'; pathPts(c, [[w * 0.24, h * 0.3], [w * 0.3, h * 0.22], [w * 0.36, h * 0.3], [w * 0.31, h * 0.28]]); c.fill(); pathPts(c, [[w * 0.67, h * 0.35], [w * 0.72, h * 0.3], [w * 0.77, h * 0.35]]); c.fill(); hillP(c, w, h * 0.78, h * 0.08, '#5f9a5c', 2); c.fillStyle = '#3e6e46'; for (let i = 0; i < 7; i++) { const x = w * (0.08 + i * 0.14), y = h * (0.86 + (i % 2) * 0.04); pathPts(c, [[x - w * 0.04, y], [x, y - h * 0.16], [x + w * 0.04, y]]); c.fill(); } },
    city: (c, w, h) => { sky(c, w, h, '#31407a', '#f0a07a'); const R = prng(3); let x = 0; while (x < w) { const bw = w * (0.08 + R() * 0.1), bh = h * (0.25 + R() * 0.4); c.fillStyle = `rgb(${40 + R() * 30},${45 + R() * 30},${80 + R() * 30})`; c.fillRect(x, h - bh, bw, bh); c.fillStyle = '#ffd98a'; for (let yy = h - bh + 10; yy < h - 10; yy += 16) for (let xx = x + 6; xx < x + bw - 8; xx += 13) if (R() > 0.45) c.fillRect(xx, yy, 6, 8); x += bw + 2; } },
    train: (c, w, h, t) => { sky(c, w, h, '#9fd0ea', '#eef6e6'); hillP(c, w, h * 0.6, h * 0.12, '#8cbf6a', 1); hillP(c, w, h * 0.72, h * 0.05, '#6fa457', 3); const ox = w * 0.1; c.fillStyle = '#6b4a2c'; c.fillRect(0, h * 0.8, w, h * 0.025); for (let i = 0; i < 3; i++) { const x = ox + i * w * 0.27; c.fillStyle = i ? pal.teal : pal.red; rrPath(c, x, h * 0.6, w * 0.25, h * 0.18, 8); c.fill(); c.fillStyle = '#e8f4f8'; for (let k = 0; k < 3; k++) c.fillRect(x + w * (0.025 + k * 0.075), h * 0.63, w * 0.05, h * 0.06); c.fillStyle = '#2b2622'; c.beginPath(); c.arc(x + w * 0.05, h * 0.79, h * 0.03, 0, TAU); c.arc(x + w * 0.2, h * 0.79, h * 0.03, 0, TAU); c.fill(); } c.fillStyle = '#3a3a3a'; c.fillRect(ox + w * 0.03, h * 0.5, w * 0.04, h * 0.1); for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(255,255,255,${0.8 - i * 0.18})`; c.beginPath(); c.arc(ox + w * 0.05 - i * w * 0.05, h * 0.45 - i * h * 0.06, h * (0.04 + i * 0.015), 0, TAU); c.fill(); } },
    sunset: (c, w, h) => { sky(c, w, h, '#5d4b8f', '#f6b26b'); sunDisc(c, w * 0.5, h * 0.62, w * 0.12, '#ffd27a'); c.fillStyle = '#3d2f5c'; c.fillRect(0, h * 0.66, w, h * 0.34); c.fillStyle = 'rgba(255,200,120,0.5)'; for (let i = 0; i < 6; i++) c.fillRect(w * 0.5 - w * (0.2 - i * 0.03), h * (0.7 + i * 0.045), w * (0.4 - i * 0.06), 3); },
    park: (c, w, h) => { sky(c, w, h, '#a8d8ee', '#eaf6ea'); hillP(c, w, h * 0.66, h * 0.06, '#7fb85e', 4); c.fillStyle = '#7a5134'; c.fillRect(w * 0.7, h * 0.4, w * 0.04, h * 0.3); c.fillStyle = '#4f9a52'; c.beginPath(); c.arc(w * 0.72, h * 0.36, w * 0.14, 0, TAU); c.fill(); c.fillStyle = pal.red; c.fillRect(w * 0.15, h * 0.8, w * 0.32, h * 0.1); },
    family: (c, w, h) => { sky(c, w, h, '#a8d8ee', '#f3f0dc'); sunDisc(c, w * 0.8, h * 0.18, w * 0.06); hillP(c, w, h * 0.7, h * 0.05, '#86bd62', 5); const cols = [pal.navy, pal.coral, pal.teal, pal.yellow, pal.lilac]; [[0.2, 0.62], [0.38, 0.58], [0.54, 0.4], [0.68, 0.46], [0.84, 0.6]].forEach(([u, hh], i) => fig(c, w * u, h * 0.93, h * hh, cols[i], i === 1 ? '#c98d62' : '#efc39e', 0.25)); c.strokeStyle = 'rgba(0,0,0,0.0)'; },
    flowers: (c, w, h) => { sky(c, w, h, '#bfe3f2', '#f4f1e0'); hillP(c, w, h * 0.55, h * 0.05, '#8cc06a', 2); const R = prng(4); for (let i = 0; i < 40; i++) { const x = R() * w, y = h * (0.6 + R() * 0.4), r = 4 + R() * 6; c.fillStyle = [pal.yellow, pal.pink, '#fff', pal.coral][i % 4]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } },
    party: (c, w, h) => { sky(c, w, h, '#f6d6a6', '#f0b98d'); const R = prng(9); for (let i = 0; i < 30; i++) { c.fillStyle = [pal.red, pal.yellow, pal.teal, pal.pink][i % 4]; c.fillRect(R() * w, R() * h * 0.5, 7, 12); } c.fillStyle = '#fff'; c.fillRect(w * 0.3, h * 0.55, w * 0.4, h * 0.25); c.fillStyle = pal.pink; c.fillRect(w * 0.3, h * 0.55, w * 0.4, h * 0.07); for (let i = 0; i < 4; i++) { c.fillStyle = '#fff6c8'; c.fillRect(w * (0.36 + i * 0.09), h * 0.45, 6, h * 0.1); c.fillStyle = '#ffb02e'; c.beginPath(); c.ellipse(w * (0.36 + i * 0.09) + 3, h * 0.43, 4, 8, 0, 0, TAU); c.fill(); } },
    snow: (c, w, h) => { sky(c, w, h, '#b9cde6', '#eef3f8'); hillP(c, w, h * 0.7, h * 0.1, '#ffffff', 2); c.fillStyle = '#4f7a6a'; for (let i = 0; i < 5; i++) { const x = w * (0.12 + i * 0.2); pathPts(c, [[x - w * 0.05, h * 0.8], [x, h * 0.5], [x + w * 0.05, h * 0.8]]); c.fill(); } c.fillStyle = '#fff'; const R = prng(2); for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(R() * w, R() * h, 2 + R() * 2, 0, TAU); c.fill(); } },
    portrait: (c, w, h, t, o) => { sky(c, w, h, (o && o.bg) || '#e6d3b3', (o && o.bg2) || '#cdb48d'); c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.arc(w * 0.3, h * 0.25, w * 0.3, 0, TAU); c.fill(); bust(c, w * 0.5, h * 0.78, w / 300, o || {}); },
  };

  // ═════════════ polaroid ═════════════
  SB.polaroid = (K, x, y, w, rot = 0, o = {}) => {
    const t = o.t ?? 0, h = w * 1.2, ph = w * 0.86, pw = w * 0.86, m = w * 0.07;
    return place(K, x, y, rot, o, (c, sl) => {
      shadowed(c, cc => rrPath(cc, -w / 2, -h / 2, w, h, 4), '#fbfaf5', sl);
      const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fdfcf8'); g.addColorStop(1, '#efebe0'); c.fillStyle = g; rrPath(c, -w / 2, -h / 2, w, h, 4); c.fill();
      paperTex(c, -w / 2, -h / 2, w, h, 0.25);
      // photo
      c.save(); c.translate(-pw / 2, -h / 2 + m); c.beginPath(); c.rect(0, 0, pw, ph); c.clip();
      const fn = typeof o.photo === 'function' ? o.photo : (PHOTOS[o.photo || (o.who ? 'portrait' : 'beach')] || PHOTOS.beach);
      fn(c, pw, ph, t, o.who);
      const devT = o.dev ?? 1.4, age = o.age ?? 9, dev = devT <= 0 ? 1 : ios(cl((age - 0.15) / devT));
      if (dev < 1) { c.fillStyle = `rgba(62,72,66,${Math.pow(1 - dev, 0.9) * 0.97})`; c.fillRect(0, 0, pw, ph); c.fillStyle = `rgba(120,150,170,${(1 - dev) * 0.25})`; c.fillRect(0, 0, pw, ph); }
      const gl = c.createLinearGradient(0, 0, pw, ph); gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(0.4, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.08)'); c.fillStyle = gl; c.fillRect(0, 0, pw, ph);
      c.restore();
      c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1.5; c.strokeRect(-pw / 2, -h / 2 + m, pw, ph);
      if (o.label) { const p = o.labelP ?? cl((age - 0.3) / 0.4); if (p > 0) { c.save(); c.beginPath(); const lw = w * 0.8; c.rect(-lw / 2, h / 2 - (h - ph - m) + 4, lw * p, h - ph - m); c.clip(); c.font = HAND(Math.round(w * 0.12)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.labelCol || '#2b3a66'; c.fillText(o.label, 0, h / 2 - (h - ph - m) / 2 + 2); c.restore(); } }
      if (o.tape !== false) {
        const tc = o.tapeCol || pal.mint, ta = o.age == null ? 9 : o.age - 0.25;
        if (o.tape === 'corners') { [[-w / 2 + 10, -h / 2 + 10, -45], [w / 2 - 10, -h / 2 + 10, 45]].forEach(([tx, ty, tr], i) => SB.tape(c, tx, ty, w * 0.34, tr, { age: ta - i * 0.08, col: tc, pattern: o.tapePat || 'stripes', h: 40, t })); }
        else SB.tape(c, 0, -h / 2 + 6, w * 0.46, -4 + hs(x) * 8, { age: ta, col: tc, pattern: o.tapePat || 'dots', h: 48, t });
      }
    });
  };

  // ═════════════ washi tape ═════════════
  SB.tape = (K, x, y, w, rot = 0, o = {}) => {
    const age = o.age ?? 9, p = o.p ?? oc(cl(age / (o.dur || 0.3))); if (p <= 0) return;
    const h = o.h || 58, col = o.col || pal.mint, pat = o.pattern || 'stripes', L = w * p, sd = Math.round(x * 3 + y);
    K.save(); K.translate(x, y); K.rotate(rot * D); K.translate(-w / 2, -h / 2);
    torn(K, 0, 0, L, h, sd, p >= 1 ? 'lr' : 'l', 3.5);
    K.save(); K.shadowColor = 'rgba(40,20,5,0.18)'; K.shadowBlur = 4; K.shadowOffsetY = 2; K.fillStyle = rgba(col, 0.82); K.fill(); K.restore();
    K.save(); K.clip();
    K.fillStyle = rgba(shade(col, 0.75), 0.55);
    if (pat === 'stripes') for (let i = -h; i < L; i += 26) { K.beginPath(); K.moveTo(i, h); K.lineTo(i + 10, h); K.lineTo(i + 10 + h, 0); K.lineTo(i + h, 0); K.fill(); }
    else if (pat === 'dots') { K.fillStyle = 'rgba(255,255,255,0.75)'; for (let j = 0; j < 3; j++) for (let i = (j % 2) * 12; i < L; i += 24) { K.beginPath(); K.arc(i, 10 + j * (h - 20) / 2, 4, 0, TAU); K.fill(); } }
    else if (pat === 'grid') { K.strokeStyle = 'rgba(255,255,255,0.6)'; K.lineWidth = 2; for (let i = 0; i < L; i += 16) { K.beginPath(); K.moveTo(i, 0); K.lineTo(i, h); K.stroke(); } for (let j = 0; j < h; j += 16) { K.beginPath(); K.moveTo(0, j); K.lineTo(L, j); K.stroke(); } }
    else if (pat === 'hearts') { K.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 16; i < L; i += 40) { const cy = h / 2; K.beginPath(); K.moveTo(i, cy + 7); K.bezierCurveTo(i - 14, cy - 4, i - 6, cy - 12, i, cy - 4); K.bezierCurveTo(i + 6, cy - 12, i + 14, cy - 4, i, cy + 7); K.fill(); } }
    K.fillStyle = 'rgba(255,255,255,0.16)'; K.fillRect(0, 0, L, h * 0.35);
    K.restore();
    if (p < 1) { // the roll end still lifting
      K.fillStyle = rgba(shade(col, 0.9), 0.9); K.beginPath(); K.ellipse(L, h / 2, 8, h / 2, 0, 0, TAU); K.fill();
    }
    K.restore();
  };

  // ═════════════ stamps ═════════════
  const STAMP_ART = {
    flower: (c, w, h, col) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.fillStyle = col; c.beginPath(); c.ellipse(Math.cos(a) * 22, -10 + Math.sin(a) * 22, 18, 11, a, 0, TAU); c.fill(); } c.fillStyle = pal.yellow; c.beginPath(); c.arc(0, -10, 12, 0, TAU); c.fill(); c.strokeStyle = pal.green; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, 60); c.stroke(); },
    bird: (c, w, h, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 40, 26, -0.2, 0, TAU); c.fill(); c.beginPath(); c.arc(30, -20, 16, 0, TAU); c.fill(); c.fillStyle = pal.mustard; pathPts(c, [[44, -22], [60, -16], [44, -12]]); c.fill(); c.fillStyle = shade(col, 0.75); c.beginPath(); c.ellipse(-6, -6, 26, 12, -0.6, 0, TAU); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(34, -23, 3, 0, TAU); c.fill(); },
    mountain: (c, w, h, col) => { c.fillStyle = col; pathPts(c, [[-60, 50], [-10, -40], [20, 10], [40, -20], [70, 50]]); c.fill(); c.fillStyle = '#fff'; pathPts(c, [[-22, -18], [-10, -40], [2, -18]]); c.fill(); c.fillStyle = pal.yellow; c.beginPath(); c.arc(40, -50, 14, 0, TAU); c.fill(); },
    heart: (c, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-70, -10, -40, -60, 0, -26); c.bezierCurveTo(40, -60, 70, -10, 0, 40); c.fill(); },
    sun: (c, w, h, col) => { c.strokeStyle = col; c.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); c.stroke(); } c.fillStyle = col; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); },
    boat: (c, w, h, col) => { c.fillStyle = pal.blue; c.fillRect(-70, 30, 140, 40); c.fillStyle = col; pathPts(c, [[-50, 20], [50, 20], [36, 40], [-36, 40]]); c.fill(); c.fillStyle = '#fff'; pathPts(c, [[4, 16], [4, -50], [44, 14]]); c.fill(); pathPts(c, [[-4, 16], [-4, -36], [-34, 14]]); c.fill(); },
    leaf: (c, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 56); c.quadraticCurveTo(-56, 0, 0, -56); c.quadraticCurveTo(56, 0, 0, 56); c.fill(); c.strokeStyle = shade(col, 0.7); c.lineWidth = 3; c.beginPath(); c.moveTo(0, 56); c.lineTo(0, -40); c.stroke(); },
  };
  SB.stamp = (K, x, y, s = 1, rot = 0, o = {}) => place(K, x, y, rot, o, (c, sl) => {
    c.scale(s, s); const w = 200, h = 240, col = o.col || pal.coral, bg = o.bg || mix(col, '#ffffff', 0.82);
    const perf = cc => { cc.beginPath(); const r = 7, st = 20; cc.moveTo(-w / 2, -h / 2); for (let i = 0; i <= w / st; i++) cc.arc(-w / 2 + i * st, -h / 2, r, 0, Math.PI, false); for (let i = 0; i <= h / st; i++) cc.arc(w / 2, -h / 2 + i * st, r, -Math.PI / 2, Math.PI / 2, false); for (let i = 0; i <= w / st; i++) cc.arc(w / 2 - i * st, h / 2, r, Math.PI, 0, false); for (let i = 0; i <= h / st; i++) cc.arc(-w / 2, h / 2 - i * st, r, Math.PI / 2, -Math.PI / 2, false); cc.closePath(); };
    shadowed(c, cc => rrPath(cc, -w / 2, -h / 2, w, h, 2), '#fbf7ee', sl);
    c.fillStyle = '#fbf7ee'; c.fillRect(-w / 2, -h / 2, w, h);
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (let i = 0; i <= w / 20; i++) { c.beginPath(); c.arc(-w / 2 + i * 20, -h / 2, 7, 0, TAU); c.arc(-w / 2 + i * 20, h / 2, 7, 0, TAU); c.fill(); } for (let i = 0; i <= h / 20; i++) { c.beginPath(); c.arc(-w / 2, -h / 2 + i * 20, 7, 0, TAU); c.arc(w / 2, -h / 2 + i * 20, 7, 0, TAU); c.fill(); } c.restore();
    c.fillStyle = bg; c.fillRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36);
    c.save(); c.beginPath(); c.rect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36); c.clip(); c.translate(0, -6); (typeof o.art === 'function' ? o.art : STAMP_ART[o.art || 'flower'])(c, w, h, col); c.restore();
    c.font = `900 34px Nunito, "Fallback", sans-serif`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = shade(col, 0.6); c.fillText(o.value || '25', -w / 2 + 28, -h / 2 + 24);
    c.font = MONO(15, 500); c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText((o.country || 'CORREIO').toUpperCase(), 0, h / 2 - 24);
    paperTex(c, -w / 2, -h / 2, w, h, 0.3);
  });
  SB.postmark = (K, str, x, y, s = 1, rot = 0, o = {}) => {
    const age = o.age ?? 9; if (age < 0) return;
    const sq = age < 0.12 ? lp(1.6, 1, oc(age / 0.12)) : 1 + Math.exp(-(age - 0.12) * 14) * Math.sin((age - 0.12) * 40) * 0.03, a = cl(age / 0.05) * (o.out > 0 ? 1 - cl(o.out / 0.3) : 1);
    const col = o.col || accent(), R = prng(o.seed || 11), r = 120;
    K.save(); K.globalAlpha *= a * 0.88; K.translate(x, y); K.rotate(rot * D); K.scale(s * sq, s * sq);
    K.strokeStyle = col; K.fillStyle = col; K.lineWidth = 7; K.beginPath(); K.arc(0, 0, r, 0, TAU); K.stroke(); K.lineWidth = 3; K.beginPath(); K.arc(0, 0, r - 16, 0, TAU); K.stroke();
    for (let i = 0; i < 5; i++) { const yy = -60 + i * 30; K.lineWidth = 5; K.beginPath(); for (let xx = r + 10; xx < r + 260; xx += 8) { const v = yy + Math.sin(xx * 0.06) * 8; xx === r + 10 ? K.moveTo(xx, v) : K.lineTo(xx, v); } K.stroke(); }
    K.font = `400 ${str.length > 4 ? 56 : 84}px Anton, "Fallback", sans-serif`; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillText(str, 0, o.sub ? -8 : 4);
    if (o.sub) { K.font = MONO(22, 600); K.fillText(o.sub.toUpperCase(), 0, 56); }
    K.restore();
    // worn specks drawn in page colour on top (cheap and safe)
    K.save(); K.translate(x, y); K.rotate(rot * D); K.scale(s * sq, s * sq); K.fillStyle = 'rgba(205,170,120,0.55)'; for (let i = 0; i < 70; i++) { const an = R() * TAU, rr = R() * (r + 200); const px = Math.cos(an) * Math.min(rr, r) + (rr > r ? (rr - r) : 0), py = Math.sin(an) * Math.min(rr, r) * 0.9; K.fillRect(px, py, 2 + R() * 6, 2 + R() * 3); } K.restore();
    if (age < 0.5 && age > 0.1) { K.save(); K.globalAlpha = 0.5 * (1 - age / 0.5); K.strokeStyle = col; K.lineWidth = 4; K.beginPath(); K.arc(x, y, (r + 40 + (age - 0.1) * 400) * s, 0, TAU); K.stroke(); K.restore(); }
  };

  // ═════════════ ticket, tag, note ═════════════
  SB.ticket = (K, x, y, w, rot = 0, o = {}) => place(K, x, y, rot, o, (c, sl) => {
    const h = w * 0.42, col = o.col || pal.mustard, stub = w * 0.26;
    const shape = cc => { cc.beginPath(); cc.moveTo(-w / 2, -h / 2); cc.lineTo(w / 2, -h / 2); cc.lineTo(w / 2, -h / 2 + h * 0.35); cc.arc(w / 2, 0, h * 0.15, -Math.PI / 2, Math.PI / 2, true); cc.lineTo(w / 2, h / 2); cc.lineTo(-w / 2, h / 2); cc.lineTo(-w / 2, h * 0.15); cc.arc(-w / 2, 0, h * 0.15, Math.PI / 2, -Math.PI / 2, true); cc.closePath(); };
    shadowed(c, shape, col, sl); shape(c); c.fillStyle = col; c.fill();
    c.save(); shape(c); c.clip(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-w / 2, -h / 2, w, h * 0.22); paperTex(c, -w / 2, -h / 2, w, h, 0.35); c.restore();
    c.setLineDash([6, 7]); c.strokeStyle = 'rgba(40,25,10,0.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(w / 2 - stub, -h / 2 + 6); c.lineTo(w / 2 - stub, h / 2 - 6); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(40,25,10,0.55)'; c.lineWidth = 2; c.strokeRect(-w / 2 + 16, -h / 2 + 14, w - stub - 30, h - 28);
    c.fillStyle = pal.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `400 ${Math.round(h * 0.3)}px Anton, "Fallback", sans-serif`; c.fillText((o.title || '').toUpperCase(), -stub / 2, -h * 0.08);
    c.font = MONO(Math.round(h * 0.11), 600); c.fillText((o.sub || '').toUpperCase(), -stub / 2, h * 0.24);
    c.save(); c.translate(w / 2 - stub / 2, 0); c.rotate(-Math.PI / 2); c.font = MONO(Math.round(h * 0.12), 600); c.fillText(o.num || 'Nº 0427', 0, 0); c.restore();
  });
  SB.tag = (K, x, y, s = 1, rot = 0, o = {}) => place(K, x, y, rot, o, (c, sl) => {
    c.scale(s, s); const w = 220, h = 360, col = o.col || pal.manila;
    const shape = cc => pathPts(cc, [[-w / 2, -h / 2 + 50], [-w / 2 + 50, -h / 2], [w / 2 - 50, -h / 2], [w / 2, -h / 2 + 50], [w / 2, h / 2], [-w / 2, h / 2]]);
    // string
    c.strokeStyle = '#efe6d2'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -h / 2 + 40); c.bezierCurveTo(-40, -h / 2 - 60, 60, -h / 2 - 90, 20, -h / 2 - 160); c.stroke();
    shadowed(c, shape, col, sl); shape(c); c.fillStyle = col; c.fill();
    c.save(); shape(c); c.clip(); paperTex(c, -w / 2, -h / 2, w, h, 0.45); c.restore();
    c.fillStyle = '#d9c7a0'; c.beginPath(); c.arc(0, -h / 2 + 40, 22, 0, TAU); c.fill(); c.fillStyle = '#7c6a4a'; c.beginPath(); c.arc(0, -h / 2 + 40, 11, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(40,25,10,0.3)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-w / 2 + 24, -h / 2 + 130 + i * 44); c.lineTo(w / 2 - 24, -h / 2 + 130 + i * 44); c.stroke(); }
    c.fillStyle = o.ink || pal.ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if (o.text) { const fs = o.text.length > 6 ? 54 : 84; c.font = `400 ${fs}px Anton, "Fallback", sans-serif`; c.fillText(o.text.toUpperCase(), 0, -h / 2 + 170 + fs * 0.3); }
    if (o.sub) { c.font = HAND(44); c.fillStyle = '#2b3a66'; c.fillText(o.sub, 0, -h / 2 + 300); }
  });
  SB.note = (K, x, y, w, h, rot = 0, o = {}) => place(K, x, y, rot, o, (c, sl) => {
    const col = o.col || '#fbf8ef', sd = Math.round(x + y);
    shadowed(c, cc => torn(cc, -w / 2, -h / 2, w, h, sd, 'b', 5), col, sl);
    torn(c, -w / 2, -h / 2, w, h, sd, 'b', 5); c.fillStyle = col; c.fill();
    c.save(); torn(c, -w / 2, -h / 2, w, h, sd, 'b', 5); c.clip(); paperTex(c, -w / 2, -h / 2, w, h, 0.3);
    c.strokeStyle = 'rgba(80,130,190,0.35)'; c.lineWidth = 2; for (let yy = -h / 2 + 70; yy < h / 2; yy += 46) { c.beginPath(); c.moveTo(-w / 2, yy); c.lineTo(w / 2, yy); c.stroke(); }
    c.strokeStyle = 'rgba(200,60,60,0.4)'; c.beginPath(); c.moveTo(-w / 2 + 60, -h / 2); c.lineTo(-w / 2 + 60, h / 2); c.stroke(); c.restore();
    const lines = o.lines || [], age = o.age ?? 9;
    c.font = MONO(o.size || 32, 600); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = pal.ink;
    lines.forEach((s, i) => { const n = Math.floor(cl((age - 0.3 - i * 0.35) / 0.4) * s.length); c.fillText(s.slice(0, n), -w / 2 + 76, -h / 2 + 62 + i * 46); });
  });

  // ═════════════ map scrap with a route ═════════════
  SB.map = (K, x, y, w, h, rot = 0, o = {}) => {
    const route = o.route || [[0.12, 0.8], [0.3, 0.55], [0.5, 0.62], [0.68, 0.35], [0.88, 0.22]], p = o.p ?? 1, sd = 31;
    const sl = place(K, x, y, rot, o, (c, sl_) => {
      shadowed(c, cc => torn(cc, -w / 2, -h / 2, w, h, sd, 'trbl', 6), '#eef0df', sl_);
      c.save(); torn(c, -w / 2, -h / 2, w, h, sd, 'trbl', 6); c.clip();
      c.fillStyle = '#e9edd8'; c.fillRect(-w / 2, -h / 2, w, h);
      c.fillStyle = '#b9d9e9'; c.beginPath(); c.moveTo(-w / 2, h * 0.1); c.quadraticCurveTo(-w * 0.2, h * 0.3, -w * 0.05, h / 2); c.lineTo(-w / 2, h / 2); c.fill();
      c.fillStyle = '#cfe2b8'; c.beginPath(); c.ellipse(w * 0.2, -h * 0.15, w * 0.22, h * 0.16, 0.3, 0, TAU); c.fill();
      c.strokeStyle = '#f6e7c0'; c.lineWidth = 7; const R = prng(5); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-w / 2 + R() * w, -h / 2); c.bezierCurveTo(-w / 2 + R() * w, 0, -w / 2 + R() * w, 0, -w / 2 + R() * w, h / 2); c.stroke(); }
      c.strokeStyle = 'rgba(120,110,90,0.35)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-w / 2, -h / 2 + R() * h); c.bezierCurveTo(-w / 6, -h / 2 + R() * h, w / 6, -h / 2 + R() * h, w / 2, -h / 2 + R() * h); c.stroke(); }
      paperTex(c, -w / 2, -h / 2, w, h, 0.4);
      // folds
      c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(-w / 6, -h / 2, 3, h); c.fillRect(w / 6, -h / 2, 3, h); c.fillRect(-w / 2, 0, w, 3);
      // route
      const P = route.map(([u, v]) => [-w / 2 + u * w, -h / 2 + v * h]);
      c.strokeStyle = o.col || accent(); c.lineWidth = 6; c.setLineDash([16, 12]); c.lineCap = 'round';
      const pts = []; for (let i = 0; i <= 80; i++) pts.push(curveAt(P, i / 80));
      const n = Math.round(80 * p); if (n > 0) { c.beginPath(); for (let i = 0; i <= n; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]); c.stroke(); } c.setLineDash([]);
      if (o.pin !== false) { [P[0], P[P.length - 1]].forEach((q, i) => { if (i === 1 && p < 0.98) return; c.fillStyle = i ? accent() : pal.navy; c.beginPath(); c.arc(q[0], q[1] - 26, 15, 0, TAU); c.fill(); c.beginPath(); c.moveTo(q[0] - 12, q[1] - 20); c.lineTo(q[0], q[1]); c.lineTo(q[0] + 12, q[1] - 20); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1] - 26, 6, 0, TAU); c.fill(); }); }
      c.restore();
    });
    // route point in scene space (ignores the slap; use after it has landed)
    return u => { const P = route.map(([a, b]) => [-w / 2 + a * w, -h / 2 + b * h]), q = curveAt(P, cl(u)), cs = Math.cos(rot * D), sn = Math.sin(rot * D); return [x + q[0] * cs - q[1] * sn, y + q[0] * sn + q[1] * cs]; };
  };
  function curveAt(P, u) { // Catmull-Rom through points
    const n = P.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), tt = f - i;
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)], t2 = tt * tt, t3 = t2 * tt;
    return [0, 1].map(k => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * tt + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
  }

  // ═════════════ pressed flower, leaf, stickers, clip ═════════════
  SB.flower = (K, x, y, s = 1, rot = 0, o = {}) => place(K, x, y, rot, o, (c) => {
    c.scale(s, s); const col = o.col || pal.lilac;
    c.save(); c.shadowColor = 'rgba(40,20,5,0.25)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
    c.strokeStyle = '#6f8f4e'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(-14, 140, 6, 240); c.stroke();
    c.fillStyle = '#7fa25a'; c.beginPath(); c.ellipse(-30, 140, 34, 13, -0.6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(30, 190, 30, 12, 0.6, 0, TAU); c.fill();
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2; c.fillStyle = mix(col, '#ffffff', 0.15 + (i % 2) * 0.15); c.beginPath(); c.ellipse(Math.cos(a) * 36, Math.sin(a) * 36, 34, 20, a, 0, TAU); c.fill(); }
    c.fillStyle = pal.mustard; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,0.15)'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2; c.beginPath(); c.ellipse(Math.cos(a) * 40, Math.sin(a) * 40, 14, 5, a, 0, TAU); c.fill(); }
  });
  SB.leaf = (K, x, y, s = 1, rot = 0, o = {}) => place(K, x, y, rot, o, (c) => {
    c.scale(s, s); const col = o.col || '#c9873e';
    c.save(); c.shadowColor = 'rgba(40,20,5,0.25)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.fillStyle = col; c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(-80, 0, 0, -100); c.quadraticCurveTo(80, 0, 0, 90); c.fill(); c.restore();
    c.strokeStyle = shade(col, 0.7); c.lineWidth = 3; c.beginPath(); c.moveTo(0, 110); c.lineTo(0, -80); for (let i = 0; i < 4; i++) { c.moveTo(0, 50 - i * 34); c.lineTo(-34 + i * 4, 20 - i * 34); c.moveTo(0, 50 - i * 34); c.lineTo(34 - i * 4, 20 - i * 34); } c.stroke();
  });
  const STK = {
    heart: c => { c.beginPath(); c.moveTo(0, 50); c.bezierCurveTo(-90, -10, -50, -80, 0, -36); c.bezierCurveTo(50, -80, 90, -10, 0, 50); },
    star: c => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, r = i % 2 ? 30 : 66; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); },
    sun: c => { c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 50 : 66; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); },
    plane: c => { pathPts(c, [[-70, 10], [70, -30], [-10, 40], [-20, 20], [-60, 30]]); },
    flower: c => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.moveTo(Math.cos(a) * 34 + 30, Math.sin(a) * 34); c.arc(Math.cos(a) * 34, Math.sin(a) * 34, 30, 0, TAU); } },
    smile: c => { c.beginPath(); c.arc(0, 0, 60, 0, TAU); },
    check: c => { c.beginPath(); c.arc(0, 0, 58, 0, TAU); },
    bolt: c => { pathPts(c, [[10, -70], [-40, 10], [0, 10], [-14, 70], [40, -14], [2, -14]]); },
    camera: c => { rrPath(c, -66, -40, 132, 90, 14); },
  };
  const STK_COL = { heart: pal.red, star: pal.yellow, sun: pal.yellow, plane: pal.blue, flower: pal.pink, smile: pal.yellow, check: pal.green, bolt: pal.mustard, camera: pal.navy };
  SB.sticker = (K, kind, x, y, s = 1, rot = 0, o = {}) => place(K, x, y, rot, o, (c, sl) => {
    c.scale(s, s); const P = STK[kind] || STK.heart, col = o.col || STK_COL[kind] || accent();
    c.save(); c.shadowColor = `rgba(40,20,5,${0.35 - sl.lift * 0.1})`; c.shadowBlur = 8 + sl.lift * 26; c.shadowOffsetY = 4 + sl.lift * 24; P(c); c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
    P(c); c.fillStyle = col; c.fill();
    if (kind === 'smile') { c.fillStyle = pal.ink; c.beginPath(); c.arc(-20, -12, 7, 0, TAU); c.arc(20, -12, 7, 0, TAU); c.fill(); c.strokeStyle = pal.ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 4, 28, 0.3, Math.PI - 0.3); c.stroke(); }
    if (kind === 'check') { c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, 2); c.lineTo(-6, 22); c.lineTo(28, -20); c.stroke(); }
    if (kind === 'flower') { c.fillStyle = pal.yellow; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); }
    if (kind === 'camera') { c.fillStyle = '#e6eef6'; c.beginPath(); c.arc(0, 6, 28, 0, TAU); c.fill(); c.fillStyle = pal.ink; c.beginPath(); c.arc(0, 6, 15, 0, TAU); c.fill(); c.fillStyle = pal.red; c.fillRect(30, -32, 18, 10); }
    // gloss
    c.save(); P(c); c.clip(); const g = c.createLinearGradient(-60, -70, 40, 40); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.35, 'rgba(255,255,255,0.0)'); c.fillStyle = g; c.fillRect(-90, -90, 180, 180); c.restore();
  });
  SB.clip = (K, x, y, s = 1, rot = 0, col = '#b8bec6') => { K.save(); K.translate(x, y); K.rotate(rot * D); K.scale(s, s); K.strokeStyle = 'rgba(40,20,5,0.3)'; K.lineWidth = 9; const path = dx => { K.beginPath(); K.moveTo(dx - 12, 60); K.lineTo(dx - 12, -40); K.arc(dx + 2, -40, 14, Math.PI, 0); K.lineTo(dx + 16, 70); K.arc(dx - 4, 70, 20, 0, Math.PI); K.lineTo(dx - 24, -30); }; path(4); K.translate(0, 4); K.stroke(); K.translate(0, -4); K.strokeStyle = col; K.lineWidth = 6; path(0); K.stroke(); K.strokeStyle = 'rgba(255,255,255,0.6)'; K.lineWidth = 2; path(-1); K.stroke(); K.restore(); };
  SB.photoCorner = (K, x, y, s = 1, rot = 0) => { K.save(); K.translate(x, y); K.rotate(rot * D); K.scale(s, s); K.shadowColor = 'rgba(0,0,0,0.3)'; K.shadowBlur = 4; K.shadowOffsetY = 2; K.fillStyle = '#2b2622'; pathPts(K, [[0, 0], [60, 0], [0, 60]]); K.fill(); K.restore(); };

  // ═════════════ ransom letters ═════════════
  const LFONTS = [sz => `400 ${sz}px Anton, "Fallback"`, sz => `900 ${sz}px "Playfair Display", "Fallback"`, sz => `800 ${sz}px "Barlow Condensed", "Fallback"`, sz => `600 ${sz}px "IBM Plex Mono", "Fallback"`, sz => `900 ${sz}px Nunito, "Fallback"`, sz => `italic 400 ${sz}px "Instrument Serif", "Fallback"`];
  SB.letters = (K, str, x, y, o = {}) => {
    const size = o.size || 150, R = prng(o.seed || 5), gap = o.gap ?? 0.06, chars = [...String(str)];
    const cols = o.cols || [['#fbf8f1', pal.ink], [pal.ink, '#fbf8f1'], [pal.red, '#fff'], [pal.yellow, pal.ink], [pal.mint, pal.ink], [pal.pink, pal.ink], ['#e9dfc6', pal.red], [pal.navy, pal.yellow]];
    const m = mk(4, 4).getContext('2d'), items = chars.map((ch, i) => { const f = LFONTS[Math.floor(R() * LFONTS.length)], sz = size * (0.82 + R() * 0.3); m.font = f(sz); const w = ch === ' ' ? size * 0.35 : m.measureText(ch).width + size * 0.22; return { ch, f, sz, w, col: cols[Math.floor(R() * cols.length)], rot: (R() - 0.5) * 16, dy: (R() - 0.5) * size * 0.12, sd: Math.floor(R() * 999) }; });
    const total = items.reduce((a, it) => a + it.w + size * 0.05, 0); let xx = x - (o.align === 'left' ? 0 : total / 2);
    items.forEach((it, i) => {
      const cx = xx + it.w / 2; xx += it.w + size * 0.05; if (it.ch === ' ') return;
      place(K, cx, y + it.dy, it.rot, { age: (o.age ?? 9) - i * gap, out: o.out, seed: it.sd }, (c, sl) => {
        const h = it.sz * 1.12, w = it.w;
        shadowed(c, cc => torn(cc, -w / 2, -h / 2, w, h, it.sd, 'trbl', 3), it.col[0], sl);
        torn(c, -w / 2, -h / 2, w, h, it.sd, 'trbl', 3); c.fillStyle = it.col[0]; c.fill();
        c.save(); torn(c, -w / 2, -h / 2, w, h, it.sd, 'trbl', 3); c.clip(); paperTex(c, -w / 2, -h / 2, w, h, 0.35); c.restore();
        c.font = it.f(it.sz); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = it.col[1]; c.fillText(it.ch, 0, it.sz * 0.04);
      });
    });
    return total;
  };

  // ═════════════ gel pen doodles ═════════════
  const PEN = '#fbf6ea';
  SB.pen = (K, pts, p = 1, o = {}) => {
    if (p <= 0 || pts.length < 2) return; let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    const target = L * cl(p); let acc = 0;
    K.save(); K.strokeStyle = o.col || PEN; K.lineWidth = o.lw || 6; K.lineCap = 'round'; K.lineJoin = 'round'; if (o.dash) K.setLineDash(o.dash);
    K.shadowColor = 'rgba(40,20,5,0.25)'; K.shadowBlur = 2; K.shadowOffsetY = 1;
    K.beginPath(); K.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { if (acc + seg[i - 1] >= target) { const f = (target - acc) / (seg[i - 1] || 1); K.lineTo(lp(pts[i - 1][0], pts[i][0], f), lp(pts[i - 1][1], pts[i][1], f)); break; } K.lineTo(pts[i][0], pts[i][1]); acc += seg[i - 1]; }
    K.stroke(); K.restore();
  };
  const wobblePts = (pts, amp, seed) => pts.map((q, i) => [q[0] + (hs(seed + i) - 0.5) * amp, q[1] + (hs(seed + i + 50) - 0.5) * amp]);
  SB.arrow = (K, x0, y0, x1, y1, p = 1, o = {}) => {
    const bend = o.bend ?? 60, mx = (x0 + x1) / 2 - (y1 - y0) / Math.hypot(x1 - x0, y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) / Math.hypot(x1 - x0, y1 - y0) * bend, pts = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1]); }
    SB.pen(K, pts, cl(p / 0.8), o);
    if (p > 0.8) { const q = cl((p - 0.8) / 0.2), a = Math.atan2(y1 - pts[28][1], x1 - pts[28][0]), L = 30; SB.pen(K, [[x1 - Math.cos(a - 0.5) * L, y1 - Math.sin(a - 0.5) * L], [x1, y1], [x1 - Math.cos(a + 0.5) * L, y1 - Math.sin(a + 0.5) * L]], q, o); }
  };
  SB.loop = (K, cx, cy, rx, ry, p = 1, o = {}) => { const pts = []; for (let i = 0; i <= 44; i++) { const a = -2.2 + i / 40 * TAU, r = 1 + (i / 44) * 0.08; pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } SB.pen(K, wobblePts(pts, 4, o.seed || 3), p, o); };
  SB.stars = (K, cx, cy, r, p = 1, o = {}) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * TAU + 0.3, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8, q = cl(p * 5 - i), s = 14 + (i % 2) * 8; SB.pen(K, [[x - s, y], [x + s, y]], q, o); SB.pen(K, [[x, y - s], [x, y + s]], q, o); } };
  SB.dashes = (K, pts, p = 1, o = {}) => SB.pen(K, pts, p, { dash: [14, 14], ...o });
  SB.heart = (K, cx, cy, s = 1, p = 1, o = {}) => { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; pts.push([cx + s * 16 * Math.pow(Math.sin(a), 3) * 3, cy - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 3]); } SB.pen(K, pts, p, o); };
  SB.underline = (K, x, y, w, p = 1, o = {}) => SB.pen(K, wobblePts([[x, y], [x + w * 0.5, y + 4], [x + w, y - 2]], 3, 9), p, o);

  // ═════════════ transition: a fresh page slides over ═════════════
  SB.turn = (K, t, tc, o = {}) => {
    const tin = o.in ?? 0.36, tout = o.out ?? 0.32; if (t < tc - tin || t > tc + tout) return;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0);
    let x0;
    if (t < tc) x0 = lp(BW + 60, -40, ios((t - (tc - tin)) / tin)); else x0 = lp(-40, -BW - 160, ios((t - tc) / tout));
    // the page (left edge at x0, slight curl on the leading edge)
    const kc = o.kraft || pal.kraft;
    K.save(); K.shadowColor = 'rgba(20,10,0,0.45)'; K.shadowBlur = 50; K.shadowOffsetX = t < tc ? -20 : 20;
    if (KRAFT[kc]) { const pt = K.createPattern(KRAFT[kc], 'repeat'); pt.setTransform(new DOMMatrix().translate(x0, 0)); K.fillStyle = pt; } else K.fillStyle = kc;
    K.beginPath(); if (t < tc) { K.moveTo(x0, 0); K.quadraticCurveTo(x0 - 40, BH / 2, x0, BH); K.lineTo(BW + 300, BH); K.lineTo(BW + 300, 0); } else { K.moveTo(x0 + BW + 40, 0); K.quadraticCurveTo(x0 + BW + 80, BH / 2, x0 + BW + 40, BH); K.lineTo(x0 - 300, BH); K.lineTo(x0 - 300, 0); } K.closePath(); K.fill(); K.restore();
    const ex = t < tc ? x0 : x0 + BW + 40, g = K.createLinearGradient(ex, 0, ex + (t < tc ? 120 : -120), 0); g.addColorStop(0, 'rgba(255,240,215,0.35)'); g.addColorStop(1, 'rgba(255,240,215,0)');
    K.fillStyle = g; if (t < tc) K.fillRect(ex - 20, 0, 140, BH); else K.fillRect(ex - 120, 0, 140, BH);
    K.restore();
  };

  // ═════════════ captions: typewriter on torn strips ═════════════
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/["“”]/g, '').replace(/[—–]+$/, ''); };
  const CAPS = SB.capStyle = SB.capStyle || { y: 300, size: 64, maxW: 820, lead: 0.25 };
  const durEnd = () => (typeof DUR_END === 'function' ? DUR_END() : 999);
  SB.capHide = SB.capHide || (t => t > durEnd() - 0.25);
  let CAPL = null;
  function layout() {
    if (CAPL) return CAPL;
    const m = mk(4, 4).getContext('2d'), out = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { out.push(null); continue; }
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW; let lines, ws, sp;
      for (let k = 0; k < 7; k++) {
        m.font = MONO(size); ws = idx.map(i => m.measureText(capWord(i, ph)).width); sp = m.measureText(' ').width;
        lines = [[]]; let lw = 0;
        idx.forEach((i, j) => { const L = lines[lines.length - 1], add = (L.length ? sp : 0) + ws[j]; if (lw + add > maxW && L.length) { lines.push([j]); lw = ws[j]; } else { L.push(j); lw += add; } });
        if (lines.length <= 3 && Math.max(...ws) <= maxW) break; size = Math.round(size * 0.9);
      }
      const lineW = lines.map(L => L.reduce((a, j, k) => a + ws[j] + (k ? sp : 0), 0));
      out.push({ ph, idx, ws, sp, lines, lineW, size, em: new Set(ph.em || []) });
    }
    if (out.length) CAPL = out;
    return out;
  }
  function capNow(L, t) { let k = -1; for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - CAPS.lead) && t < it.ph.end + 0.08) k = i; } return k < 0 ? null : L[k]; }
  SB.captions = (K, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || SB.capHide(t)) return;
    const L = layout(), it = capNow(L, t); if (!it) return;
    const ex = cl((t - (it.ph.end - 0.02)) / 0.14), size = it.size, sh = size * 1.32, gapY = size * 0.32;
    const n = it.lines.length, y0 = (o.y ?? CAPS.y) - (n * sh + (n - 1) * gapY) / 2;
    const emC = o.em || accent(), inkC = o.ink || pal.ink;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0);
    it.lines.forEach((Lk, li) => {
      const ta0 = Math.max(0, WORDS[it.idx[Lk[0]]].s - CAPS.lead), age = t - ta0 + 0.06; if (age <= 0) return;
      const sl = SB.slap(age, ex > 0 ? ex * 0.3 : null, li * 13 + it.idx[0]); if (sl.a <= 0) return;
      const pad = size * 0.45, w = it.lineW[li] + pad * 2, cy = y0 + li * (sh + gapY) + sh / 2, rot = (li % 2 ? 1.2 : -1.4) + (hs(it.idx[0] + li) - 0.5) * 1.2, cx = 540 + (li % 2 ? 14 : -10);
      K.save(); K.globalAlpha = sl.a; K.translate(cx, cy - sl.lift * 20); K.rotate((rot + sl.r * 0.4) * D); K.scale(sl.s, sl.s);
      const sd = it.idx[0] * 7 + li * 31;
      shadowed(K, c => torn(c, -w / 2, -sh / 2, w, sh, sd, 'lr', 7), '#fbf8ef', sl);
      torn(K, -w / 2, -sh / 2, w, sh, sd, 'lr', 7); K.fillStyle = '#fbf8ef'; K.fill();
      K.save(); torn(K, -w / 2, -sh / 2, w, sh, sd, 'lr', 7); K.clip(); paperTex(K, -w / 2, -sh / 2, w, sh, 0.35); K.restore();
      // typed letters
      K.font = MONO(size); K.textAlign = 'left'; K.textBaseline = 'middle';
      let xx = -it.lineW[li] / 2; const R = prng(sd + 5);
      Lk.forEach(j => {
        const wi_ = it.idx[j], s = capWord(wi_, it.ph), em = it.em.has(wi_), ta = Math.max(0, WORDS[wi_].s - CAPS.lead), dur = Math.min(0.32, Math.max(0.1, (WORDS[wi_].e - WORDS[wi_].s) * 0.9)), nShow = Math.floor(cl((t - ta) / dur) * s.length + (t >= ta ? 1 : 0));
        let cxp = xx;
        for (let k = 0; k < s.length; k++) {
          const ch = s[k], cw = K.measureText(ch).width, jy = (R() - 0.5) * 2.2, ja = 0.8 + R() * 0.2;
          if (k < nShow) { K.globalAlpha = sl.a * ja; K.fillStyle = em ? emC : inkC; K.fillText(ch, cxp, jy + size * 0.04); }
          cxp += cw;
        }
        xx += it.ws[j] + it.sp;
      });
      K.globalAlpha = sl.a;
      // a bit of tape on the left end
      SB.tape(K, -w / 2 + 6, -sh * 0.12, size * 1.1, -58 + li * 9, { col: li % 2 ? pal.pink : pal.yellow, pattern: li % 2 ? 'dots' : 'stripes', h: size * 0.6, age: age - 0.1, dur: 0.18 });
      K.restore();
    });
    K.restore();
  };
})();
