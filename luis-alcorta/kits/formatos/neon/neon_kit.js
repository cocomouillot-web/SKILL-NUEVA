/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ neon_kit.js · format "neon" · NEON SIGNS AT NIGHT kit (window.NE) ═══════════════════════════
// Glowing glass-tube signs on a night wall or a city street, with real bloom, light spilling on the bricks and reflections on a
// wet floor. Everything is a pure function of t. Nothing here knows the reel's topic: tubes, letters, icons, characters, signs.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => NE.stage(K, t, { bg: 'brick' }, (L, t) => { ...tubes on L... }) };
//    NE.stage paints the background, runs your fn on the LIGHT layer L (with the camera applied), adds bloom, light spill on the
//    wall, the wet-floor reflection and the captions. reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { bg: 'brick'|'concrete'|'city'|'void', floor: 1540 (screen y of the floor line, false = no floor),
//               cam: {x, y, z, r}  (z 1 = identity; r in radians), wet: 0.75 (reflection strength), spill: 1 (light on the wall),
//               bloom: 1, rain: 0..1, fog: 0..1, power: 1 (multiplies every tube: dim the whole street), captions: true,
//               wall: '#hex' (tint of bricks/concrete), sky: [top, horizon] (city), seed }
//
// ── LIGHT PRIMITIVES (draw on L, in the current transform; widths are in screen px unless noted) ──
//    Brightness o.on 0..1 (use NE.flick / NE.life). Unlit tubes still show as grey glass. o.glass: false hides the glass.
//    NE.tube(L, pts, col, o)        a glass tube along a polyline [[x,y],...] (pts.closed = true closes it).
//                                   o: { on, w: 11, reveal: 0..1 (draws itself along its length), chase: speed (moving dash),
//                                        core: '#hex' (hot centre), glass: true, closed }
//    NE.text(L, str, x, y, size, col, o)  neon lettering. o: { on, font: 'round' (Nunito) | 'block' (Barlow Condensed) |
//                                   'script' (Instrument Serif italic), weight, align: 'center'|'left'|'right', letters: i => 0..1
//                                   (per-letter brightness), flickT0 (letters flicker on one by one from this time), stagger 0.05,
//                                   broken: i (that letter buzzes and drops out), ls (letter spacing px), glass }  returns width.
//    NE.frame(L, x, y, w, h, r, col, o)   rounded-rectangle tube centred at x, y. o: { on, w, double: true, reveal, gap }
//    NE.circle(L, x, y, r, col, o) · NE.line(L, x0, y0, x1, y1, col, o) · NE.arrow(L, x0, y0, x1, y1, col, o) (o.head 44)
//    NE.bulbs(L, pts, t, o)         marquee bulbs along a path, chasing. o: { gap: 46, r: 9, col: '#ffd890', speed: 9, every: 3, on }
//    NE.icon(L, name, x, y, s, col, o)   tube-line icon, ~200 px at s = 1 (centre x, y). o: { on, col2, reveal, t (animated ones), w }
//         names: heart star bolt dollar coin cash diamond crown trophy fire rocket phone laptop chip bulb eye lock chat music
//                cocktail coffee clock globe chart check cross question house cloud moon wifi gift bell cart pin sun
//         NE.icons → the list. Add your own: NE.ICON.mything = t => [[pts, 0], [pts2, 1, true]]  (in a 200 × 200 box, 0 = col, 1 = col2, true = closed).
//    NE.board(L, x, y, w, h, o)     dark acrylic backing plate with screws, behind a sign (solid, no glow). o: { r: 26, col, edge: true }
//    NE.hang(L, t, o, fn)           a sign hanging on two chains: drops in at o.t0 and swings. o: { x, y, w, h, t0, top: -20, swing: 1 }
//                                   fn(L) draws the sign around (0, 0) in the swinging frame.
//    NE.sparks(L, x, y, dt, o)      short-circuit sparks (o: n 18, seed, spread 1, col). NE.glow(L, x, y, r, col, a) soft light blob.
//    NE.dark(L, fn)                 draw SOLID things (silhouettes, wires, brackets, boxes) in the current transform: fn(D).
//    NE.cable(L, x0, y0, x1, y1, sag) a dark power cable on the wall.
//
// ── CHARACTERS (tube line art) ──
//    NE.guy(L, x, y, s, st)         walking-man sign figure, feet at x, y, ~560 px tall at s = 1. st: { on, col, col2 (head),
//                                   run: phase rad (walk cycle), armL, armR, elbowL, elbowR, legL, legR (deg, 0 = down, + = out/up),
//                                   cheer: 0..1, wave: 0..1, point: 'L'|'R', lean deg, mouth 'smile'|'o'|'flat'|'sad', flip }
//                                   returns anchors { head, handL, handR }.
//    NE.face(L, x, y, s, st)        big emoji-style sign face, ~360 px at s = 1. st: { on, col, col2, mood: 'smile'|'grin'|'wow'|
//                                   'sad'|'wink'|'cool'|'love'|'money'|'angry'|'meh', t (blinks), look: [-1..1, -1..1] }
//
// ── DATA SIGNS ──
//    NE.rank(L, x, y, n, label, col, o)   ranking row: number in a circle tube + label (left edge at x). o: { on, size: 76, col2 }
//    NE.graph(L, x, y, w, h, vals, p, col, o)   axes + line drawing itself (p 0..1), pulsing end dot, arrow. x, y = bottom-left.
//    NE.count(t, t0, dur, a, b)  eased number · NE.fmt(v, dec = 0) '1.250' style (pt/es separators; o.lang 'en' → '1,250').
//
// ── TIME ── NE.flick(t, t0, seed, dur = 0.42)  0 before t0, flickers on, then a steady buzz (≈ 0.93-1).
//    NE.off(t, t1, seed) flickers off after t1 · NE.life(t, t0, t1, seed) both · NE.buzz(t, seed) the steady hum.
//    NE.pop(t, t0) spring 0 → 1 · NE.swing(t, t0, amp, f) decaying swing in degrees · NE.slide(t, a, b, o) camera x for push cuts.
//    NE.power(t, cuts, o) 1, dipping to a blackout around each cut (pass it as stage o.power for a "power cut" transition).
//
// ── CAPTIONS ── automatic (stage o.captions !== false): word by word neon lettering, flickering on as spoken, screen y 220-400,
//    one key word per phrase in pink, phrases never cross a scene cut. Overrides: NE.capEm = { wordIdx: true }, NE.capNoEm =
//    { phraseFirstWordIdx: true }, NE.capBreak = { wordIdx: true }, NE.capHide = t => bool (default: last 0.4 s),
//    NE.capStyle = { size, y1, y2, col, em, font, lead, maxW }. NE.phrases() → [{i0, i1, show, end, em, lines}].
//    NE.capBottom(t) → screen y under the current caption block (keep signs below it).
//
// ── PALETTE ── NE.C = { pink, cyan, yellow, purple, orange, green, red, blue, white, warm }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const NE = window.NE = {};
  const SW = 1080, SH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.36) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixHex = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  NE.mix = mixHex; NE.rgba = rgba; NE.hash = hs; NE.noise = nz; NE.rng = prng;

  const C = NE.C = { pink: '#ff2f92', cyan: '#2fe6ff', yellow: '#ffd23a', purple: '#b04dff', orange: '#ff8424', green: '#3dff86',
    red: '#ff3b47', blue: '#3f7dff', white: '#f2eeff', warm: '#ffd9a0' };

  // ── fonts: wait for the tube faces before the first frame ──
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__ne) {
      const wrapped = function (k, src) {
        if (k === '__nefonts') return Promise.all(['300 100px Nunito', '400 100px Nunito', '700 100px Nunito', '800 100px Nunito', '900 100px Nunito',
          '800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', 'italic 400 100px "Instrument Serif"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__ne = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__nefonts')) ASSETS.push(['__nefonts', '']);
  } catch (e) { console.warn('neon_kit fonts: ' + e.message); }

  // ═════════════ layers ═════════════
  const LC = mk(SW, SH), L0 = LC.getContext('2d');          // light (tubes, bulbs, captions)
  const DCv = mk(SW, SH), D0 = DCv.getContext('2d');        // solid things drawn over the wall (boards, glass, cables)
  const B1 = mk(270, 480), b1 = B1.getContext('2d');          // tight bloom
  const B2 = mk(135, 240), b2 = B2.getContext('2d');          // wide bloom
  const B3 = mk(68, 120), b3 = B3.getContext('2d');           // ambient
  const SPc = mk(540, 960), sp = SPc.getContext('2d');        // light spilling on the wall
  const LH = mk(540, 960), lh = LH.getContext('2d');          // half-res lights, source of the reflection
  const CLc = mk(540, 960), cl = CLc.getContext('2d');       // background city lights (behind boards and signs)
  let RF = null, rf = null;                                   // reflection strip
  let POW = 1;                                                // stage power multiplier (captions ignore it)
  NE.L = L0; NE.D = D0;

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
  NE.geo = { ell, arc, rrect, path, poly, plen, pointAt, trace };

  // ═════════════ time ═════════════
  NE.buzz = (t, seed = 0) => { const drop = hs(Math.floor(t * 14) * 3.1 + seed * 17.7) > 0.992 ? 0.55 : 1; return (0.94 + 0.06 * nz(t * 11 + seed * 5.3)) * drop; };
  NE.flick = (t, t0, seed = 0, dur = 0.42) => {
    if (t < t0) return 0; const dt = t - t0;
    if (dt >= dur) return NE.buzz(t, seed);
    const slot = Math.floor(dt * 30), u = dt / dur;
    if (slot === 0) return 0.95;
    const on = hs(slot * 7.31 + seed * 13.7) < 0.3 + 0.7 * u;
    return on ? 0.75 + 0.25 * u : 0.06 + 0.1 * hs(slot + seed);
  };
  NE.off = (t, t1, seed = 0, dur = 0.24) => { if (t1 == null || t < t1) return 1; const dt = t - t1; if (dt >= dur) return 0; const slot = Math.floor(dt * 30); return hs(slot * 5.7 + seed * 3.3) < 0.75 - 0.75 * dt / dur ? 0.85 : 0.08; };
  NE.life = (t, t0, t1, seed = 0) => Math.min(NE.flick(t, t0, seed), NE.off(t, t1, seed));
  NE.pop = (t, t0, f = 2.6, z = 0.42) => t < t0 ? 0 : spr(t - t0, f, z);
  NE.swing = (t, t0, amp = 8, f = 0.9, k = 1.6) => t < t0 ? 0 : amp * Math.exp(-k * (t - t0)) * Math.sin(TWO * f * (t - t0));
  NE.count = (t, t0, dur, a, b) => { const u = cl01((t - t0) / dur); return lp(a, b, 1 - Math.pow(1 - u, 3)); };
  NE.fmt = (v, dec = 0, o = {}) => { const s = Math.abs(v).toFixed(dec); let [i, d] = s.split('.'); const th = o.lang === 'en' ? ',' : '.', dc = o.lang === 'en' ? '.' : ','; i = i.replace(/\B(?=(\d{3})+(?!\d))/g, th); return (v < 0 ? '-' : '') + i + (d ? dc + d : ''); };
  NE.slide = (t, a, b, o = {}) => { const d = o.d ?? 1100, ia = o.inDur ?? 0.3, oa = o.outDur ?? 0.22, dir = o.dir ?? 1; let x = 0; if (a > 0.01 && t < a + ia) { const u = cl01((t - a) / ia); x += dir * d * Math.pow(1 - u, 3); } if (b != null && t > b - oa) { const u = cl01((t - (b - oa)) / oa); x -= dir * d * u * u * u; } return x; };
  NE.power = (t, cuts = [], o = {}) => { let p = 1; for (const c of cuts) { const pre = o.pre ?? 0.16, post = o.post ?? 0.12; if (t >= c - pre && t < c) { const k = (t - (c - pre)) / pre; p = Math.min(p, hs(Math.floor(t * 30) * 2.7 + c) < 1 - k ? 0.9 : 0.05); } else if (t >= c && t < c + post) p = Math.min(p, 0.15 + 0.85 * (t - c) / post); } return p; };

  // ═════════════ the glass tube ═════════════
  const GLASS = 'rgba(150,158,190,0.20)', GLASS_HI = 'rgba(235,240,255,0.13)';
  function syncD(L) { D0.setTransform(L.getTransform()); D0.globalAlpha = L.globalAlpha; }
  NE.dark = (L, fn) => { D0.save(); syncD(L); fn(D0); D0.restore(); };
  function strokeTube(L, p, col, b, w, core, dash, dashOff) {
    L.save(); L.lineCap = 'round'; L.lineJoin = 'round';
    if (dash) { L.setLineDash(dash); L.lineDashOffset = dashOff || 0; }
    trace(L, p);
    const a0 = L.globalAlpha;
    L.strokeStyle = col; L.globalAlpha = a0 * b * 0.32; L.lineWidth = w * 2.3; L.stroke();
    L.globalAlpha = a0 * b; L.lineWidth = w; L.stroke();
    L.strokeStyle = core || mixHex(col, '#ffffff', 0.72); L.lineWidth = Math.max(1.5, w * 0.36); L.stroke();
    L.restore();
  }
  NE.tube = (L, pts, col, o = {}) => {
    if (!pts || pts.length < 2) return;
    const p = o.closed != null ? Object.assign(pts.slice(), { closed: o.closed }) : pts;
    const w = (o.w ?? 11), b = cl01((o.on ?? 1)) * POW, rev = o.reveal ?? 1;
    if (o.glass !== false) { D0.save(); syncD(L); D0.lineCap = 'round'; D0.lineJoin = 'round'; trace(D0, p); D0.strokeStyle = GLASS; D0.lineWidth = w + 4; D0.stroke(); D0.strokeStyle = GLASS_HI; D0.lineWidth = Math.max(1, w * 0.28); D0.stroke(); D0.restore(); }
    if (b <= 0.003 || rev <= 0.001) return;
    let dash = null, off = 0;
    if (rev < 0.999) { const len = plen(p); dash = [len * rev, len * 2 + 50]; }
    else if (o.chase) { const seg = o.seg ?? 34; dash = [seg, seg * 0.8]; off = -(o.t ?? 0) * o.chase * 60; }
    strokeTube(L, p, col, b, w, o.core, dash, off);
  };
  NE.line = (L, x0, y0, x1, y1, col, o) => NE.tube(L, poly([[x0, y0], [x1, y1]]), col, o);
  NE.circle = (L, x, y, r, col, o = {}) => NE.tube(L, ell(x, y, r, r, Math.max(24, Math.ceil(r / 4))), col, o);
  NE.frame = (L, x, y, w, h, r, col, o = {}) => {
    NE.tube(L, rrect(x - w / 2, y - h / 2, w, h, r), col, o);
    if (o.double) { const g = o.gap ?? 22; NE.tube(L, rrect(x - w / 2 + g, y - h / 2 + g, w - 2 * g, h - 2 * g, Math.max(4, r - g)), o.col2 || col, Object.assign({}, o, { w: (o.w ?? 11) * 0.7 })); }
  };
  NE.arrow = (L, x0, y0, x1, y1, col, o = {}) => {
    const a = Math.atan2(y1 - y0, x1 - x0), hd = o.head ?? 44;
    NE.tube(L, poly([[x0, y0], [x1, y1]]), col, o);
    NE.tube(L, poly([[x1 + Math.cos(a + 2.5) * hd, y1 + Math.sin(a + 2.5) * hd], [x1, y1], [x1 + Math.cos(a - 2.5) * hd, y1 + Math.sin(a - 2.5) * hd]]), col, Object.assign({}, o, { reveal: o.reveal == null ? 1 : cl01((o.reveal - 0.7) / 0.3) }));
  };
  NE.glow = (L, x, y, r, col, a = 0.5) => { L.save(); const g = L.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a * POW)); g.addColorStop(1, rgba(col, 0)); L.fillStyle = g; L.fillRect(x - r, y - r, 2 * r, 2 * r); L.restore(); };

  // marquee bulbs
  NE.bulbs = (L, pts, t, o = {}) => {
    const gap = o.gap ?? 46, r = o.r ?? 9, col = o.col || '#ffd890', every = o.every ?? 3, sp_ = o.speed ?? 9, on = (o.on ?? 1) * POW;
    const len = plen(pts), n = Math.max(1, Math.floor(len / gap));
    const ph = Math.floor(t * sp_);
    for (let i = 0; i < n; i++) {
      const [x, y] = pointAt(pts, (i + 0.5) / n);
      D0.save(); syncD(L); D0.fillStyle = '#16131c'; D0.beginPath(); D0.arc(x, y, r * 1.55, 0, TWO); D0.fill(); D0.fillStyle = 'rgba(200,190,170,0.25)'; D0.beginPath(); D0.arc(x, y, r, 0, TWO); D0.fill(); D0.restore();
      const lit = ((i + ph) % every === 0 ? 1 : 0.28) * on;
      if (lit <= 0.01) continue;
      L.save(); L.globalAlpha *= lit; const g = L.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, rgba(col, 0)); L.fillStyle = g; L.beginPath(); L.arc(x, y, r * 2.6, 0, TWO); L.fill(); L.restore();
    }
  };

  // ═════════════ lettering ═════════════
  const FAM = { round: ['Nunito', 800, 300], block: ['"Barlow Condensed"', 800, 0], script: ['"Instrument Serif"', 400, 0] };
  const fontOf = (kind, size, wt, italic) => `${italic ? 'italic ' : ''}${wt} ${size}px ${FAM[kind] ? FAM[kind][0] : kind}, Fallback, sans-serif`;
  NE.font = (size, kind = 'round', wt) => fontOf(kind, size, wt ?? (FAM[kind] || FAM.round)[1], kind === 'script');
  NE.measure = (str, size, o = {}) => { const k = o.font || 'round'; L0.save(); L0.font = fontOf(k, size, o.weight ?? (FAM[k] || FAM.round)[1], k === 'script'); const ls = o.ls ?? 0; const w = L0.measureText(str).width + ls * Math.max(0, [...str].length - 1); L0.restore(); return w; };
  NE.fit = (str, max, width, o = {}) => { const w = NE.measure(String(str), 100, o); return Math.max(10, Math.min(max, Math.floor(100 * width / Math.max(1, w)))); };
  NE.text = (L, str, x, y, size, col, o = {}) => {
    str = String(str); const kind = o.font || 'round', fam = FAM[kind] || FAM.round, wt = o.weight ?? fam[1], it = kind === 'script';
    const chars = [...str], ls = o.ls ?? (kind === 'block' ? size * 0.04 : size * 0.02);
    L.save(); L.font = fontOf(kind, size, wt, it); L.textBaseline = 'middle'; L.textAlign = 'left';
    const xs = []; let acc = 0; for (let i = 0; i < chars.length; i++) { xs.push(acc); acc += L.measureText(chars[i]).width + ls; }
    const tw = acc - ls, x0 = o.align === 'left' ? x : o.align === 'right' ? x - tw : x - tw / 2;
    const base = cl01(o.on ?? 1) * POW, tt = o.t ?? 0;
    const lb = i => { let v = base; if (o.letters) v *= cl01(o.letters(i)); if (o.flickT0 != null) v *= NE.flick(tt, o.flickT0 + i * (o.stagger ?? 0.05), i * 3 + (o.seed || 0), 0.3); if (o.broken === i) v *= hs(Math.floor(tt * 9) + i) > 0.55 ? 1 : 0.1; return v; };
    const core = o.core || mixHex(col, '#ffffff', 0.78), hw = Math.max(1.5, size * 0.034);
    if (o.glass !== false) { D0.save(); syncD(L); D0.font = L.font; D0.textBaseline = 'middle'; D0.lineJoin = 'round'; D0.strokeStyle = 'rgba(160,165,195,0.24)'; D0.lineWidth = hw * 1.3; for (let i = 0; i < chars.length; i++) D0.strokeText(chars[i], x0 + xs[i], y); D0.restore(); }
    for (let i = 0; i < chars.length; i++) {
      const b = lb(i); if (b <= 0.003 || chars[i] === ' ') continue;
      const cx = x0 + xs[i], rim = size * (kind === 'script' ? 0.026 : 0.05);
      L.lineJoin = 'round';
      L.globalAlpha = b * 0.33; L.strokeStyle = col; L.lineWidth = hw * 3.4; L.strokeText(chars[i], cx, y);
      L.globalAlpha = b; L.fillStyle = core; L.fillText(chars[i], cx, y);
      L.strokeStyle = col; L.lineWidth = rim; L.strokeText(chars[i], cx, y);
    }
    L.restore();
    return tw;
  };
  // Nunito 300 drawn on top of Nunito 800 is a thinner glyph with the same skeleton, but it is narrower: centre each core glyph
  (() => {
    const t0 = NE.text;
    NE.text = (L, str, x, y, size, col, o = {}) => {
      const kind = o.font || 'round'; if (kind !== 'round') return t0(L, str, x, y, size, col, o);
      str = String(str); const chars = [...str], ls = o.ls ?? size * 0.02, wt = o.weight ?? 800;
      L.save(); L.textBaseline = 'middle';
      const fMain = fontOf('round', size, wt), fCore = fontOf('round', size, 300);
      L.font = fMain; const ws = chars.map(ch => L.measureText(ch).width); L.font = fCore; const wc = chars.map(ch => L.measureText(ch).width);
      const tw = ws.reduce((a, b) => a + b, 0) + ls * (chars.length - 1);
      let xx = o.align === 'left' ? x : o.align === 'right' ? x - tw : x - tw / 2;
      const base = cl01(o.on ?? 1) * POW, tt = o.t ?? 0, hw = Math.max(1.5, size * 0.03), core = o.core || mixHex(col, '#ffffff', 0.8);
      if (o.glass !== false) { D0.save(); syncD(L); D0.font = fMain; D0.textBaseline = 'middle'; D0.lineJoin = 'round'; D0.strokeStyle = 'rgba(160,165,195,0.22)'; D0.lineWidth = hw * 1.2; let x2 = xx; chars.forEach((ch, i) => { D0.strokeText(ch, x2, y); x2 += ws[i] + ls; }); D0.restore(); }
      chars.forEach((ch, i) => {
        let b = base; if (o.letters) b *= cl01(o.letters(i)); if (o.flickT0 != null) b *= NE.flick(tt, o.flickT0 + i * (o.stagger ?? 0.05), i * 3 + (o.seed || 0), 0.3); if (o.broken === i) b *= hs(Math.floor(tt * 9) + i) > 0.55 ? 1 : 0.1;
        if (b > 0.003 && ch !== ' ') {
          L.font = fMain; L.lineJoin = 'round';
          L.globalAlpha = b * 0.33; L.strokeStyle = col; L.lineWidth = hw * 3.4; L.strokeText(ch, xx, y);
          L.globalAlpha = b; L.fillStyle = col; L.fillText(ch, xx, y);
          L.font = fCore; L.fillStyle = core; L.fillText(ch, xx + (ws[i] - wc[i]) / 2, y);
        }
        xx += ws[i] + ls;
      });
      L.restore();
      return tw;
    };
  })();

  // ═════════════ solid pieces ═════════════
  NE.board = (L, x, y, w, h, o = {}) => {
    NE.dark(L, d => {
      const r = o.r ?? 26;
      d.save(); d.shadowColor = 'rgba(0,0,0,0.55)'; d.shadowBlur = 30; d.shadowOffsetY = 18;
      d.fillStyle = o.col || 'rgba(14,12,22,0.86)'; d.beginPath(); d.roundRect(x - w / 2, y - h / 2, w, h, r); d.fill(); d.restore();
      if (o.edge !== false) { d.strokeStyle = 'rgba(255,255,255,0.10)'; d.lineWidth = 2; d.beginPath(); d.roundRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, r); d.stroke(); }
      const sc = [[x - w / 2 + 22, y - h / 2 + 22], [x + w / 2 - 22, y - h / 2 + 22], [x - w / 2 + 22, y + h / 2 - 22], [x + w / 2 - 22, y + h / 2 - 22]];
      for (const [sx, sy] of sc) { d.fillStyle = '#2b2836'; d.beginPath(); d.arc(sx, sy, 7, 0, TWO); d.fill(); d.fillStyle = 'rgba(255,255,255,0.18)'; d.beginPath(); d.arc(sx - 2, sy - 2, 2.5, 0, TWO); d.fill(); }
    });
  };
  NE.cable = (L, x0, y0, x1, y1, sag = 60) => NE.dark(L, d => { d.strokeStyle = '#08070c'; d.lineWidth = 6; d.lineCap = 'round'; d.beginPath(); d.moveTo(x0, y0); d.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); d.stroke(); d.strokeStyle = 'rgba(255,255,255,0.06)'; d.lineWidth = 2; d.stroke(); });
  NE.hang = (L, t, o, fn) => {
    const t0 = o.t0 ?? 0, x = o.x ?? 540, y = o.y ?? 700, w = o.w ?? 600, h = o.h ?? 300, top = o.top ?? -20;
    if (t < t0) return;
    const dt = t - t0, drop = 1 - spr(dt, 1.7, 0.42), yo = -drop * (y - top + h);
    const ang = (NE.swing(t, t0 + 0.15, 7 * (o.swing ?? 1), 0.75, 1.1) + Math.sin(t * 1.3 + x) * 1.2 * (o.swing ?? 1)) * DEG;
    const cx = x, cy = y + yo;
    const corner = sx => [cx + Math.cos(ang) * sx - Math.sin(ang) * (-h / 2), cy + Math.sin(ang) * sx + Math.cos(ang) * (-h / 2)];
    NE.dark(L, d => {
      for (const sx of [-w * 0.36, w * 0.36]) {
        const [ex, ey] = corner(sx), ax = x + sx * 0.9, ay = top;
        const len = Math.hypot(ex - ax, ey - ay), n = Math.max(2, Math.floor(len / 16));
        d.strokeStyle = '#3a3644'; d.lineWidth = 3.5;
        for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; const px = lp(ax, ex, (u0 + u1) / 2), py = lp(ay, ey, (u0 + u1) / 2); d.beginPath(); d.ellipse(px, py, i % 2 ? 3 : 5, 9, Math.atan2(ey - ay, ex - ax) + Math.PI / 2, 0, TWO); d.stroke(); }
      }
    });
    L.save(); L.translate(cx, cy); L.rotate(ang); fn(L); L.restore();
  };
  NE.sparks = (L, x, y, dt, o = {}) => {
    if (dt < 0 || dt > (o.dur ?? 0.7)) return;
    const n = o.n ?? 18, r = prng((o.seed ?? 7) * 101 + 3), sp2 = o.spread ?? 1;
    L.save(); L.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.6 * sp2, v = 380 + r() * 700, life = 0.25 + r() * 0.4; if (dt > life) continue;
      const px = x + Math.cos(a) * v * dt, py = y + Math.sin(a) * v * dt + 1400 * dt * dt;
      const vx = Math.cos(a) * v, vy = Math.sin(a) * v + 2800 * dt, k = 0.028;
      L.globalAlpha = (1 - dt / life) * POW; L.strokeStyle = i % 3 ? '#fff3c4' : (o.col || C.yellow); L.lineWidth = 3.2;
      L.beginPath(); L.moveTo(px, py); L.lineTo(px - vx * k, py - vy * k); L.stroke();
    }
    L.restore();
    if (dt < 0.08) NE.glow(L, x, y, 140, '#fff6d8', 0.8 * (1 - dt / 0.08));
  };

  // ═════════════ icons (200 × 200 box centred on 0, 0) ═════════════
  const ICON = NE.ICON = {};
  const I = (p, c = 0) => [p, c];
  ICON.heart = () => [I(path([['M', 0, 70], ['C', -40, 40, -95, 5, -88, -35], ['C', -82, -75, -25, -82, 0, -38], ['C', 25, -82, 82, -75, 88, -35], ['C', 95, 5, 40, 40, 0, 70]], true))];
  ICON.star = () => { const p = []; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * DEG, r = i % 2 ? 40 : 92; p.push([Math.cos(a) * r, Math.sin(a) * r + 6]); } return [I(poly(p, true))]; };
  ICON.bolt = () => [I(poly([[14, -92], [-48, 8], [-6, 8], [-20, 92], [48, -14], [6, -14], [24, -92]], true))];
  ICON.dollar = () => [I(path([['M', 52, -46], ['C', 40, -72, -50, -76, -50, -32], ['C', -50, 8, 52, -6, 52, 34], ['C', 52, 80, -42, 76, -56, 46]])), I(poly([[0, -92], [0, 92]]), 1)];
  ICON.coin = () => [I(ell(0, 0, 86, 86)), I(ell(0, 0, 64, 64), 1), I(path([['M', 22, -26], ['C', 14, -42, -30, -42, -30, -18], ['C', -30, 4, 28, -4, 28, 18], ['C', 28, 44, -24, 42, -32, 24]])), I(poly([[0, -48], [0, 48]]))];
  ICON.cash = () => [I(rrect(-94, -54, 188, 108, 12)), I(ell(0, 0, 28, 34), 1), I(ell(-64, -28, 7, 7)), I(ell(64, 28, 7, 7))];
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
  ICON.cocktail = () => [I(poly([[-80, -76], [80, -76], [0, 10]], true)), I(poly([[0, 10], [0, 80]])), I(poly([[-44, 84], [44, 84]])), I(ell(30, -54, 12, 12), 1), I(poly([[40, -96], [-6, -34]]), 1)];
  ICON.coffee = t => { const s = Math.sin((t || 0) * 4) * 8; return [I(path([['M', -70, -26], ['L', 50, -26], ['L', 42, 54], ['Q', 40, 76, 18, 76], ['L', -42, 76], ['Q', -64, 76, -66, 54], ['L', -70, -26]], true)), I(path([['M', 48, -6], ['Q', 90, -8, 84, 22], ['Q', 78, 46, 44, 40]]), 1), I(path([['M', -34, -46], ['Q', -44 + s, -66, -30, -82], ['Q', -18, -98, -26 - s, -112]]), 1), I(path([['M', 8, -46], ['Q', -2 - s, -66, 12, -82], ['Q', 24, -98, 16 + s, -112]]), 1)]; };
  ICON.clock = t => { const tt = t || 0; const a = tt * 2.2 - Math.PI / 2, b = tt * 0.25 - Math.PI / 2 + 1; return [I(ell(0, 0, 88, 88)), I(poly([[0, 0], [Math.cos(a) * 64, Math.sin(a) * 64]]), 1), I(poly([[0, 0], [Math.cos(b) * 42, Math.sin(b) * 42]]), 1)]; };
  ICON.globe = t => { const ph = (t || 0) * 0.9, out = [I(ell(0, 0, 88, 88))]; for (let k = 0; k < 3; k++) { const a = ph + k * Math.PI / 3; const rx = Math.abs(Math.cos(a)) * 88; if (rx > 4) out.push(I(ell(0, 0, rx, 88, 48, -Math.PI / 2, Math.PI / 2 * (Math.cos(a) > 0 ? 1 : 3) - (Math.cos(a) > 0 ? 0 : TWO)), 1)); } out.push(I(poly([[-88, 0], [88, 0]]), 1), I(ell(0, -44, 76, 12, 40, 0, Math.PI), 1), I(ell(0, 44, 76, 12, 40, Math.PI, TWO), 1)); return out; };
  ICON.chart = () => [I(poly([[-90, -86], [-90, 80], [92, 80]])), I(poly([[-66, 46], [-24, 4], [12, 26], [76, -54]]), 1), I(poly([[44, -56], [78, -58], [76, -24]]), 1)];
  ICON.check = () => [I(poly([[-74, 4], [-24, 54], [78, -58]]))];
  ICON.cross = () => [I(poly([[-66, -66], [66, 66]])), I(poly([[66, -66], [-66, 66]]))];
  ICON.question = () => [I(path([['M', -52, -44], ['C', -52, -96, 56, -100, 56, -40], ['C', 56, -4, 2, -2, 2, 34]])), I(ell(2, 76, 8, 8), 1)];
  ICON.house = () => [I(poly([[-92, -4], [0, -90], [92, -4]])), I(poly([[-66, -24], [-66, 84], [66, 84], [66, -24]])), I(poly([[-18, 84], [-18, 30], [18, 30], [18, 84]]), 1)];
  ICON.cloud = () => [I(path([['M', -60, 50], ['C', -100, 50, -100, -6, -62, -10], ['C', -60, -60, 10, -76, 30, -30], ['C', 70, -50, 100, -10, 84, 20], ['C', 104, 30, 94, 52, 70, 50], ['L', -60, 50]], true))];
  ICON.moon = () => [I(path([['M', 20, -88], ['C', -60, -80, -84, 30, -10, 76], ['C', 30, 98, 76, 70, 88, 30], ['C', 20, 60, -40, 0, 20, -88]], true)), I(ell(56, -50, 6, 6), 1)];
  ICON.wifi = t => { const k = Math.floor((t || 0) * 3) % 4, out = [I(ell(0, 66, 9, 9), 1)]; [36, 72, 108].forEach((r, i) => { if (t == null || i < k || k === 3) out.push(I(arc(0, 66, r, -135, -45))); }); return out; };
  ICON.gift = () => [I(rrect(-80, -20, 160, 104, 8)), I(rrect(-90, -50, 180, 30, 6)), I(poly([[0, -50], [0, 84]]), 1), I(path([['M', 0, -50], ['C', -30, -96, -80, -70, -40, -50]]), 1), I(path([['M', 0, -50], ['C', 30, -96, 80, -70, 40, -50]]), 1)];
  ICON.bell = t => { const r = Math.sin((t || 0) * 10) * 0.12; const c = Math.cos(r), s = Math.sin(r); const R = p => { const q = p.map(([x, y]) => [x * c - (y + 80) * s, x * s + (y + 80) * c - 80]); q.closed = p.closed; return q; }; return [I(R(path([['M', -70, 50], ['C', -56, 30, -60, -10, -56, -30], ['C', -50, -80, 50, -80, 56, -30], ['C', 60, -10, 56, 30, 70, 50], ['L', -70, 50]], true))), I(R(ell(0, 72, 14, 14)), 1), I(R(poly([[0, -76], [0, -92]])), 1)]; };
  ICON.cart = () => [I(poly([[-96, -70], [-66, -70], [-40, 40], [70, 40], [88, -40], [-56, -40]])), I(ell(-30, 72, 13, 13), 1), I(ell(58, 72, 13, 13), 1)];
  ICON.pin = () => [I(path([['M', 0, 92], ['C', -20, 50, -66, 10, -66, -30], ['C', -66, -70, -34, -94, 0, -94], ['C', 34, -94, 66, -70, 66, -30], ['C', 66, 10, 20, 50, 0, 92]], true)), I(ell(0, -30, 24, 24), 1)];
  ICON.sun = t => { const out = [I(ell(0, 0, 44, 44))], a0 = (t || 0) * 0.6; for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4; out.push(I(poly([[Math.cos(a) * 64, Math.sin(a) * 64], [Math.cos(a) * 92, Math.sin(a) * 92]]), 1)); } return out; };
  NE.icons = Object.keys(ICON);
  NE.icon = (L, name, x, y, s, col, o = {}) => {
    const fn = ICON[name]; if (!fn) { console.warn('neon icon? ' + name); return; }
    const strokes = fn(o.t);
    L.save(); L.translate(x, y); if (o.rot) L.rotate(o.rot * DEG); L.scale(s, s);
    const w = (o.w ?? 11) / s, n = strokes.length;
    strokes.forEach(([p, ci], k) => {
      const rv = o.reveal == null ? 1 : cl01(o.reveal * n - k * 0.85);
      NE.tube(L, p, ci ? (o.col2 || col) : col, { on: o.on, w, reveal: rv, glass: o.glass });
    });
    L.restore();
  };

  // ═════════════ characters ═════════════
  NE.guy = (L, x, y, s, st = {}) => {
    const col = st.col || C.cyan, col2 = st.col2 || col, on = st.on ?? 1, w = (st.w ?? 13);
    const run = st.run, wv = st.wave || 0, ch = st.cheer || 0, tt = st.t ?? 0;
    let armL = st.armL ?? 14, armR = st.armR ?? 14, elL = st.elbowL ?? 10, elR = st.elbowR ?? 10, legL = st.legL ?? 6, legR = st.legR ?? 6, knL = 0, knR = 0, bob = 0;
    if (run != null) { const c = Math.sin(run); legL = 28 * c; legR = -28 * c; knL = Math.max(0, -c) * 34; knR = Math.max(0, c) * 34; armL = -26 * c + 8; armR = 26 * c + 8; elL = elR = 40; bob = -Math.abs(Math.cos(run)) * 14; }
    if (ch > 0) { armL = lp(armL, 150, ch); armR = lp(armR, 150, ch); elL = lp(elL, 12, ch); elR = lp(elR, 12, ch); }
    if (wv > 0) { armR = lp(armR, 140, wv); elR = lp(elR, 40 + 28 * Math.sin(tt * 12), wv); }
    if (st.point === 'R') { armR = 90; elR = 0; } if (st.point === 'L') { armL = 90; elL = 0; }
    L.save(); L.translate(x, y + bob * s); L.scale(s * (st.flip || 1), s); L.rotate((st.lean || 0) * DEG);
    const ww = w / s, hip = [0, -250], neck = [0, -430], head = [0, -500];
    const limb = (base, a1, a2, l1, l2, side) => { const A = (side * a1) * DEG, x1 = base[0] + Math.sin(A) * l1, y1 = base[1] + Math.cos(A) * l1; const B = A + side * a2 * DEG; return [[base[0], base[1]], [x1, y1], [x1 + Math.sin(B) * l2, y1 + Math.cos(B) * l2]]; };
    const legs = [limb(hip, legL, -knL, 130, 125, -1), limb(hip, legR, knR, 130, 125, 1)];
    const sh = [0, -410];
    const arms = [limb(sh, armL, elL, 92, 88, -1), limb(sh, armR, elR, 92, 88, 1)];
    const T = (p, c) => NE.tube(L, poly(p), c, { on, w: ww });
    legs.forEach(p => T(p, col)); T([hip, neck], col); arms.forEach(p => T(p, col));
    NE.tube(L, ell(head[0], head[1], 62, 62, 40), col2, { on, w: ww });
    const m = st.mouth || 'smile';
    NE.tube(L, ell(-22, -512, 4, 7, 10), col2, { on, w: ww * 0.75 }); NE.tube(L, ell(22, -512, 4, 7, 10), col2, { on, w: ww * 0.75 });
    if (m === 'o') NE.tube(L, ell(0, -472, 12, 14, 18), col2, { on, w: ww * 0.8 });
    else if (m === 'flat') NE.tube(L, poly([[-20, -474], [20, -474]]), col2, { on, w: ww * 0.8 });
    else if (m === 'sad') NE.tube(L, arc(0, -450, 26, 220, 320), col2, { on, w: ww * 0.8 });
    else NE.tube(L, arc(0, -490, 28, 30, 150), col2, { on, w: ww * 0.8 });
    L.restore();
    const tr = p => [x + p[0] * s * (st.flip || 1), y + bob * s + p[1] * s];
    return { head: tr(head), handL: tr(arms[0][2]), handR: tr(arms[1][2]) };
  };
  NE.face = (L, x, y, s, st = {}) => {
    const col = st.col || C.yellow, col2 = st.col2 || col, on = st.on ?? 1, mood = st.mood || 'smile', tt = st.t ?? 0;
    const [lx, ly] = st.look || [0, 0];
    L.save(); L.translate(x, y); L.scale(s, s);
    const w = (st.w ?? 10) / s, T = (p, c = col, k = 1) => NE.tube(L, p, c, { on, w: w * k });
    T(ell(0, 0, 170, 170, 80));
    const blink = (tt % 3.7) > 3.55 ? 0.12 : 1;
    const ex = [-58, 58], ey = -36 + ly * 10;
    if (mood === 'cool') { T(path([['M', -122, -52], ['L', 122, -52], ['L', 112, -18], ['Q', 96, 14, 54, 10], ['Q', 22, 6, 12, -28], ['L', -12, -28], ['Q', -22, 6, -54, 10], ['Q', -96, 14, -112, -18], ['L', -122, -52]], true), col2); }
    else if (mood === 'love') { ex.forEach(cx => { const p = ICON.heart()[0][0].map(([a, b]) => [cx + a * 0.36, ey + b * 0.36]); p.closed = true; T(p, col2); }); }
    else if (mood === 'money') { ex.forEach(cx => { ICON.dollar().forEach(([p]) => { const q = p.map(([a, b]) => [cx + a * 0.34, ey + b * 0.34]); q.closed = p.closed; T(q, col2, 0.85); }); }); }
    else if (mood === 'wink') { T(ell(ex[0] + lx * 8, ey, 18, 30 * blink, 22), col2); T(arc(ex[1], ey + 14, 26, 200, 340), col2); }
    else if (mood === 'wow') { ex.forEach(cx => T(ell(cx + lx * 8, ey - 6, 20, 26 * blink, 24), col2)); }
    else { ex.forEach(cx => T(ell(cx + lx * 8, ey, 18, 30 * blink, 22), col2)); }
    if (mood === 'angry') { T(poly([[-92, -86], [-30, -62]]), col2); T(poly([[92, -86], [30, -62]]), col2); }
    if (mood === 'sad') { T(path([['M', 70, 0], ['Q', 84, 30, 70, 44], ['Q', 56, 30, 70, 0]], true), C.cyan, 0.8); }
    if (mood === 'wow') T(ell(0, 74, 34, 44, 40), col2);
    else if (mood === 'sad' || mood === 'angry') T(arc(0, 130, 64, 230, 310), col2);
    else if (mood === 'meh') T(poly([[-56, 76], [56, 64]]), col2);
    else if (mood === 'grin' || mood === 'money' || mood === 'love') { T(path([['M', -92, 34], ['Q', 0, 64, 92, 34], ['Q', 70, 120, 0, 122], ['Q', -70, 120, -92, 34]], true), col2); T(poly([[-80, 54], [80, 54]]), col2, 0.6); }
    else T(arc(0, 20, 90, 25, 155), col2);
    L.restore();
  };

  // ═════════════ data signs ═════════════
  NE.rank = (L, x, y, n, label, col, o = {}) => {
    const sz = o.size ?? 76, on = o.on ?? 1, r = sz * 0.78;
    NE.circle(L, x + r, y, r, o.col2 || col, { on, w: 9 });
    NE.text(L, String(n), x + r, y + sz * 0.03, sz * 0.82, o.col2 || col, { on, glass: o.glass });
    return NE.text(L, label, x + r * 2 + sz * 0.45, y + sz * 0.02, sz, col, { on, align: 'left', glass: o.glass, flickT0: o.flickT0, t: o.t });
  };
  NE.graph = (L, x, y, w, h, vals, p, col, o = {}) => {
    const on = o.on ?? 1, tt = o.t ?? 0, mn = Math.min(...vals), mx = Math.max(...vals);
    NE.tube(L, poly([[x, y - h], [x, y], [x + w, y]]), o.axis || C.purple, { on, w: 8 });
    const pts = vals.map((v, i) => [x + 30 + (w - 60) * i / (vals.length - 1), y - 30 - (h - 60) * (v - mn) / (mx - mn || 1)]);
    NE.tube(L, poly(pts), col, { on, w: 12, reveal: p });
    if (p > 0.02) { const [ex, ey, a] = pointAt(poly(pts), p); const pu = 1 + 0.25 * Math.sin(tt * 8); NE.circle(L, ex, ey, 16 * pu, o.dot || C.white, { on, w: 8 }); if (p > 0.97 && o.arrow !== false) NE.arrow(L, ex - Math.cos(a) * 10, ey - Math.sin(a) * 10, ex + Math.cos(a) * 70, ey + Math.sin(a) * 70, col, { on, w: 10, head: 30 }); }
  };

  // ═════════════ backgrounds ═════════════
  let BRICK = null, CONC = null, GRIME = null, FLOORTEX = null;
  function brickTex() {
    if (BRICK) return BRICK;
    const bw = 136, bh = 52, m = 8, cols = 8, rows = 16, cw = cols * (bw + m), chh = rows * (bh + m);
    const cv = mk(cw, chh), c = cv.getContext('2d'), r = prng(41);
    c.fillStyle = '#4a4248'; c.fillRect(0, 0, cw, chh);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '20,18,22' : '120,112,110'},${0.15 + r() * 0.2})`; c.fillRect(r() * cw, r() * chh, 2, 2); }
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
      const x = i * (bw + m) + (j % 2 ? (bw + m) / 2 : 0) + m / 2, y = j * (bh + m) + m / 2;
      const tone = 0.75 + r() * 0.4, hue = r();
      const R = Math.round((150 + hue * 30) * tone), G = Math.round((86 + hue * 14) * tone), B = Math.round((82 + hue * 8) * tone);
      c.fillStyle = `rgb(${R},${G},${B})`; c.beginPath(); c.roundRect(x, y, bw, bh, 4); c.fill();
      const g = c.createLinearGradient(x, y, x, y + bh); g.addColorStop(0, 'rgba(255,240,230,0.16)'); g.addColorStop(0.25, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.30)'); c.fillStyle = g; c.fill();
      for (let k = 0; k < 70; k++) { c.fillStyle = `rgba(${r() < 0.6 ? '40,20,20' : '230,200,190'},${0.08 + r() * 0.16})`; c.fillRect(x + r() * bw, y + r() * bh, 1 + r() * 3, 1 + r() * 2); }
      if (r() < 0.12) { c.fillStyle = 'rgba(30,24,28,0.35)'; c.beginPath(); c.ellipse(x + r() * bw, y + r() * bh, 10 + r() * 22, 6 + r() * 10, r() * 3, 0, TWO); c.fill(); }
    }
    BRICK = cv; return cv;
  }
  function concTex() {
    if (CONC) return CONC;
    const cv = mk(540, 960), c = cv.getContext('2d'), r = prng(77);
    c.fillStyle = '#8b8790'; c.fillRect(0, 0, 540, 960);
    for (let i = 0; i < 60; i++) { const g = c.createRadialGradient(r() * 540, r() * 960, 0, 0, 0, 0); const x = r() * 540, y = r() * 960, rr = 30 + r() * 140; const gg = c.createRadialGradient(x, y, 0, x, y, rr); gg.addColorStop(0, `rgba(${r() < 0.5 ? '40,38,46' : '170,168,176'},0.28)`); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
    for (let i = 0; i < 14000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '30,30,36' : '200,200,206'},${0.1 + r() * 0.2})`; c.fillRect(r() * 540, r() * 960, 1, 1); }
    c.strokeStyle = 'rgba(40,38,46,0.55)'; c.lineWidth = 2; for (const y of [240, 480, 720]) { c.beginPath(); c.moveTo(0, y); c.lineTo(540, y); c.stroke(); } c.beginPath(); c.moveTo(270, 0); c.lineTo(270, 960); c.stroke();
    CONC = cv; return cv;
  }
  function grimeTex() {
    if (GRIME) return GRIME;
    const cv = mk(270, 480), c = cv.getContext('2d'), r = prng(9);
    for (let i = 0; i < 26; i++) { const x = r() * 270, w = 6 + r() * 26, y0 = r() * 200, h = 120 + r() * 360; const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, `rgba(0,0,0,${0.12 + r() * 0.2})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y0, w, h); }
    GRIME = cv; return cv;
  }
  function floorTex() {
    if (FLOORTEX) return FLOORTEX;
    const cv = mk(540, 300), c = cv.getContext('2d'), r = prng(5);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '150,150,170'},${0.05 + r() * 0.12})`; c.fillRect(r() * 540, r() * 300, 1 + r() * 1.5, 1); }
    FLOORTEX = cv; return cv;
  }
  const PUD = {};
  function puddleMask(hh) {     // alpha mask for the reflection: strong in puddles, fading with distance from the wall
    if (PUD[hh]) return PUD[hh];
    const cv = mk(540, hh), c = cv.getContext('2d'), r = prng(13);
    const g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0.18)'); c.fillStyle = g; c.fillRect(0, 0, 540, hh);
    for (let i = 0; i < 9; i++) { const x = r() * 540, y = r() * hh, rx = 60 + r() * 150, ry = 10 + r() * 34; const gg = c.createRadialGradient(x, y, 0, x, y, rx); gg.addColorStop(0, 'rgba(255,255,255,0.65)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = gg; c.beginPath(); c.arc(x, y, rx, 0, TWO); c.fill(); c.restore(); }
    PUD[hh] = cv; return cv;
  }
  const PAT = new WeakMap();
  function pattern(ctx, cv) { let m = PAT.get(ctx); if (!m) { m = new Map(); PAT.set(ctx, m); } let p = m.get(cv); if (!p) { p = ctx.createPattern(cv, 'repeat'); m.set(cv, p); } return p; }
  function camT(ctx, cam, k = 1) { const z = cam.z ?? 1; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.translate(SW / 2 + (cam.x || 0), SH / 2 + (cam.y || 0)); ctx.rotate(cam.r || 0); ctx.scale(z, z); ctx.translate(-SW / 2, -SH / 2); }

  function wallAlbedo(ctx, kind, cam, k, tint) {   // paints the wall's albedo (lit colour) in world space
    ctx.save(); camT(ctx, cam, k);
    if (kind === 'concrete') { ctx.fillStyle = pattern(ctx, concTex()); ctx.save(); ctx.scale(2, 2); ctx.fillRect(-600, -600, SW + 1200, SH + 1200); ctx.restore(); }
    else { ctx.fillStyle = pattern(ctx, brickTex()); ctx.fillRect(-800, -800, SW + 1600, SH + 1600); }
    if (tint) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(-800, -800, SW + 1600, SH + 1600); }
    ctx.restore();
  }

  let CITY = null;
  function cityLayers(seed) {   // building geometry, made once: [{x, w, h, layer, roof, win: [[x, y, w, h, kind, hash]], signs: [...]}]
    if (CITY && CITY.seed === seed) return CITY;
    const r = prng(seed * 31 + 7), out = [];
    const L_ = [{ n: 0, h0: 520, h1: 980, col: '#140e2a', edge: 'rgba(170,120,255,0.10)', win: 0.16, wa: 0.30, ww: 7, wh: 10, gx: 7, gy: 11 },
                { n: 1, h0: 380, h1: 820, col: '#0c0919', edge: 'rgba(255,90,170,0.12)', win: 0.22, wa: 0.48, ww: 10, wh: 14, gx: 9, gy: 14 },
                { n: 2, h0: 240, h1: 600, col: '#06050d', edge: 'rgba(80,220,255,0.12)', win: 0.26, wa: 0.65, ww: 14, wh: 19, gx: 12, gy: 17 }];
    L_.forEach(ly => {
      let x = -260 - r() * 120;
      while (x < SW + 260) {
        const bw = (ly.n === 0 ? 90 : 120) + r() * (ly.n === 0 ? 150 : 200), bh = ly.h0 + r() * (ly.h1 - ly.h0);
        const b = { x, w: bw, h: bh, ly, roof: r(), ant: r() < 0.4 ? 40 + r() * 90 : 0, win: [], signs: [], step: r() < 0.3 ? 0.3 + r() * 0.3 : 0 };
        const cols = Math.floor((bw - 24) / (ly.ww + ly.gx)), x0 = x + (bw - cols * (ly.ww + ly.gx) + ly.gx) / 2;
        for (let yy = 30; yy < bh - 30; yy += ly.wh + ly.gy) for (let c = 0; c < cols; c++) { const h_ = r(); if (h_ < ly.win) b.win.push([x0 + c * (ly.ww + ly.gx), yy, ly.ww, ly.wh, h_ < ly.win * 0.22 ? 1 : 0, r()]); }
        if (ly.n === 1 && bh > 500 && r() < 0.5) { const vert = r() < 0.5; const sc = [C.pink, C.cyan, C.yellow, C.purple, C.orange][Math.floor(r() * 5)]; b.signs.push({ vert, col: sc, u: 0.15 + r() * 0.5, len: vert ? 120 + r() * 160 : 60 + r() * 60, seed: r() * 100 }); }
        out.push(b);
        x += bw + (ly.n === 0 ? 4 : 10) + r() * 34;
      }
    });
    CITY = { seed, list: out }; return CITY;
  }
  function cityBack(K, t, o, cam) {
    const sky = o.sky || ['#06041a', '#2b0f44'], fy = o.floor === false ? SH : (o.floor ?? 1540);
    K.save(); camT(K, cam);
    const g = K.createLinearGradient(0, -300, 0, fy); g.addColorStop(0, sky[0]); g.addColorStop(0.7, sky[1]); g.addColorStop(1, mixHex(sky[1], '#ff4fa0', 0.3));
    K.fillStyle = g; K.fillRect(-700, -700, SW + 1400, fy + 700);
    // a few stars and a hazy glow on the horizon
    for (let i = 0; i < 40; i++) { K.globalAlpha = 0.25 + 0.35 * hs(i * 3.7 + Math.floor(t * 2) * 0.01); K.fillStyle = '#cfd6ff'; K.fillRect(hs(i) * 1400 - 160, hs(i * 2.3) * 700 - 200, 2, 2); }
    K.globalAlpha = 1;
    const hz = K.createRadialGradient(540, fy, 50, 540, fy, 900); hz.addColorStop(0, 'rgba(255,80,170,0.22)'); hz.addColorStop(1, 'rgba(255,80,170,0)'); K.fillStyle = hz; K.fillRect(-400, fy - 900, SW + 800, 900);
    const city = cityLayers(o.seed || 3);
    cl.save(); camT(cl, cam, 0.5);
    for (const b of city.list) {
      const ly = b.ly, top = fy - b.h, par = [0.55, 0.8, 1][ly.n], px = (cam.x || 0) * (par - 1) / (cam.z || 1);
      K.save(); K.translate(px, 0); cl.save(); cl.translate(px, 0);
      K.fillStyle = ly.col; K.beginPath();
      if (b.step) { const sw = b.w * b.step; K.rect(b.x + sw / 2, top - 50, b.w - sw, 52); }
      K.rect(b.x, top, b.w, b.h + 4); K.fill();
      K.fillStyle = ly.edge; K.fillRect(b.x, top, b.w, 3); K.fillRect(b.x + b.w - 3, top, 3, b.h);
      if (b.ant) { K.fillStyle = ly.col; K.fillRect(b.x + b.w * 0.5 - 3, top - b.ant - (b.step ? 50 : 0), 6, b.ant + 4); const on = Math.sin(t * 3 + b.x) > 0.2 ? 1 : 0.15; cl.globalAlpha = on * POW; cl.fillStyle = '#ff3b47'; cl.beginPath(); cl.arc(b.x + b.w * 0.5, top - b.ant - (b.step ? 50 : 0), 5, 0, TWO); cl.fill(); }
      for (const [wx, wy, ww, wh, kind, h_] of b.win) {
        if (hs(Math.floor(t * 0.35 + h_ * 40) * 1.7 + wx) < 0.06) continue;
        cl.globalAlpha = ly.wa * (0.45 + 0.55 * h_) * POW; cl.fillStyle = kind ? '#8fd0ff' : (h_ > 0.6 ? '#ffd79a' : '#ffbf6a');
        cl.fillRect(wx, top + wy, ww, wh);
      }
      for (const sg of b.signs) {
        const on = NE.buzz(t, sg.seed) * (hs(Math.floor(t * 0.8) + sg.seed) > 0.07 ? 1 : 0.1) * POW;
        cl.globalAlpha = on; cl.strokeStyle = sg.col; cl.lineWidth = 6; cl.lineCap = 'round';
        const sx = b.x + b.w * sg.u, sy = top + 40;
        if (sg.vert) { cl.strokeRect(sx, sy, 34, sg.len); for (let k = 0; k < 4; k++) { cl.beginPath(); cl.moveTo(sx + 10, sy + 20 + k * sg.len / 4.4); cl.lineTo(sx + 24, sy + 20 + k * sg.len / 4.4 + 8); cl.stroke(); } }
        else { cl.beginPath(); cl.roundRect(Math.min(sx, b.x + b.w - sg.len - 10), sy, sg.len, 30, 15); cl.stroke(); }
      }
      K.restore(); cl.restore();
    }
    cl.restore();
    K.restore();
  }

  function rain(K, t, amt, fy) {
    if (amt <= 0) return;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.lineCap = 'round';
    const n = Math.round(160 * amt);
    for (let i = 0; i < n; i++) {
      const sp_ = 1700 + hs(i * 3.3) * 900, len = 36 + hs(i * 7.1) * 50, x0 = hs(i * 1.7) * (SW + 200) - 100;
      const y = ((hs(i * 5.9) * (SH + 300) + t * sp_) % (SH + 300)) - 150, x = x0 - (y * 0.12);
      if (y > fy + 40) continue;
      K.globalAlpha = 0.12 + 0.18 * hs(i * 2.2); K.strokeStyle = '#c9d6ff'; K.lineWidth = 1.6 + hs(i) * 1.2;
      K.beginPath(); K.moveTo(x, y); K.lineTo(x - len * 0.12, y + len); K.stroke();
    }
    if (fy < SH) for (let i = 0; i < Math.round(26 * amt); i++) {   // splashes on the floor
      const per = 0.45 + hs(i * 4.4) * 0.5, ph = (t / per + hs(i * 9.1)) % 1, x = hs(i * 6.3 + Math.floor(t / per + hs(i * 9.1)) * 1.3) * SW, y = fy + 20 + hs(i * 2.9 + Math.floor(t / per + hs(i * 9.1))) * (SH - fy - 40);
      K.globalAlpha = 0.35 * (1 - ph); K.strokeStyle = '#d8e2ff'; K.lineWidth = 1.5; K.beginPath(); K.ellipse(x, y, 4 + ph * 26, 1.5 + ph * 6, 0, 0, TWO); K.stroke();
    }
    K.restore();
  }
  function fog(K, t, amt) {
    if (amt <= 0) return;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) { const x = ((hs(i) * 1600 + t * (14 + i * 5)) % 1600) - 260, y = 700 + hs(i * 3) * 900, r = 380 + hs(i * 5) * 300; const g = K.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(120,110,170,${0.08 * amt})`); g.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = g; K.fillRect(x - r, y - r, 2 * r, 2 * r); }
    K.restore();
  }

  // ═════════════ the stage ═════════════
  NE.stage = (K, t, o = {}, fn) => {
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, o.cam || {});
    const kind = o.bg || 'brick', fyW = o.floor === false ? null : (o.floor ?? 1540);
    // screen y of the floor line through the camera (rotation ignored for the mirror)
    const fy = fyW == null ? SH : Math.round(SH / 2 + (cam.y || 0) + (fyW - SH / 2) * (cam.z ?? 1));
    L0.setTransform(1, 0, 0, 1, 0, 0); L0.globalAlpha = 1; L0.globalCompositeOperation = 'source-over'; L0.clearRect(0, 0, SW, SH);
    D0.setTransform(1, 0, 0, 1, 0, 0); D0.globalAlpha = 1; D0.clearRect(0, 0, SW, SH);
    cl.setTransform(1, 0, 0, 1, 0, 0); cl.globalAlpha = 1; cl.clearRect(0, 0, 540, 960);
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    K.fillStyle = '#040308'; K.fillRect(0, 0, SW, SH);
    POW = o.power ?? 1;
    // ── background ──
    const wall = kind === 'brick' || kind === 'concrete';
    if (wall) {
      wallAlbedo(K, kind, cam, 1, o.wall);
      K.setTransform(1, 0, 0, 1, 0, 0);
      K.fillStyle = 'rgba(4,3,9,0.86)'; K.fillRect(0, 0, SW, SH);
      K.globalCompositeOperation = 'multiply'; K.drawImage(grimeTex(), 0, 0, SW, SH); K.globalCompositeOperation = 'source-over';
      const mg = K.createLinearGradient(0, 0, SW, SH); mg.addColorStop(0, 'rgba(60,70,140,0.10)'); mg.addColorStop(0.6, 'rgba(0,0,0,0)'); K.fillStyle = mg; K.fillRect(0, 0, SW, SH);
    } else if (kind === 'city') {
      cityBack(K, t, o, cam);
      K.setTransform(1, 0, 0, 1, 0, 0); K.globalCompositeOperation = 'lighter';
      K.filter = 'blur(6px)'; K.globalAlpha = 0.9; K.drawImage(CLc, 0, 0, SW, SH); K.filter = 'none'; K.globalAlpha = 1; K.drawImage(CLc, 0, 0, SW, SH);
      K.globalCompositeOperation = 'source-over';
    }
    else { const g = K.createRadialGradient(540, 900, 100, 540, 900, 1300); g.addColorStop(0, '#120d22'); g.addColorStop(1, '#030206'); K.fillStyle = g; K.fillRect(0, 0, SW, SH); }
    // ── the scene's lights ──
    if (fn) { L0.save(); camT(L0, cam); try { fn(L0, t); } catch (e) { console.error('neon scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } L0.restore(); }
    POW = 1;
    D0.setTransform(1, 0, 0, 1, 0, 0); L0.setTransform(1, 0, 0, 1, 0, 0);
    // captions (screen space, full power)
    if (o.captions !== false) { try { NE.captions(L0, t); } catch (e) { console.error('neon captions: ' + e.message); } }
    // ── bloom passes ──
    b1.globalCompositeOperation = 'copy'; b1.filter = 'blur(3px)'; b1.drawImage(LC, 0, 0, 270, 480); b1.filter = 'none';
    b2.globalCompositeOperation = 'copy'; b2.filter = 'blur(4px)'; b2.drawImage(B1, 0, 0, 135, 240); b2.filter = 'none';
    b3.globalCompositeOperation = 'copy'; b3.filter = 'blur(5px)'; b3.drawImage(B2, 0, 0, 68, 120); b3.filter = 'none';
    const bl = o.bloom ?? 1;
    // ── light spilling on the wall ──
    if (wall && (o.spill ?? 1) > 0) {
      sp.setTransform(1, 0, 0, 1, 0, 0); sp.globalCompositeOperation = 'source-over'; sp.fillStyle = '#000'; sp.fillRect(0, 0, 540, 960);
      sp.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) sp.drawImage(B3, 0, 0, 540, 960); for (let k = 0; k < 3; k++) sp.drawImage(B2, 0, 0, 540, 960); sp.drawImage(B1, 0, 0, 540, 960);
      sp.globalCompositeOperation = 'multiply'; wallAlbedo(sp, kind, cam, 0.5, o.wall); sp.setTransform(1, 0, 0, 1, 0, 0);
      sp.globalCompositeOperation = 'source-over';
      K.globalCompositeOperation = 'lighter'; K.globalAlpha = Math.min(1, (o.spill ?? 1)); K.drawImage(SPc, 0, 0, SW, SH); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    }
    // top band behind the captions: a little darker so the words read
    if (o.captions !== false) { const g = K.createLinearGradient(0, 120, 0, 560); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = g; K.fillRect(0, 0, SW, 560); }
    // ── solid pieces (boards, glass, cables) ──
    K.drawImage(DCv, 0, 0);
    // ── floor ──
    if (fy < SH) {
      const fg = K.createLinearGradient(0, fy, 0, SH); fg.addColorStop(0, '#0d0b16'); fg.addColorStop(1, '#030207');
      K.fillStyle = fg; K.fillRect(0, fy, SW, SH - fy);
      K.globalAlpha = 0.9; K.drawImage(floorTex(), 0, fy, SW, SH - fy); K.globalAlpha = 1;
      const sg = K.createLinearGradient(0, fy - 90, 0, fy); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.55)'); K.fillStyle = sg; K.fillRect(0, fy - 90, SW, 90);
      // reflection: the lights mirrored about the floor line, rippled, faded
      lh.setTransform(1, 0, 0, 1, 0, 0); lh.globalCompositeOperation = 'copy'; lh.drawImage(LC, 0, 0, 540, 960); lh.globalCompositeOperation = 'lighter'; lh.globalAlpha = bl; lh.drawImage(B2, 0, 0, 540, 960); lh.drawImage(B1, 0, 0, 540, 960); lh.globalAlpha = 1; lh.drawImage(CLc, 0, 0); lh.globalCompositeOperation = 'source-over';
      const hh = Math.ceil((SH - fy) / 2), fyh = fy / 2;
      if (!RF || RF.height !== hh) { RF = mk(540, hh); rf = RF.getContext('2d'); }
      rf.globalCompositeOperation = 'source-over'; rf.clearRect(0, 0, 540, hh);
      const sh2 = 2;
      for (let j = 0; j < hh; j += sh2) {
        const sy = fyh - j - sh2; if (sy < 0) break;
        const dx = Math.sin(j * 0.3 + t * 3.1) * (0.4 + j * 0.018) + Math.sin(j * 0.08 - t * 1.3) * 0.8;
        rf.drawImage(LH, 0, sy, 540, sh2, dx, j, 540, sh2);
      }
      rf.globalCompositeOperation = 'destination-in'; rf.drawImage(puddleMask(hh), 0, 0); rf.globalCompositeOperation = 'source-over';
      K.globalCompositeOperation = 'lighter'; K.globalAlpha = o.wet ?? 0.8; K.filter = 'blur(1.5px)'; K.drawImage(RF, 0, fy, SW, hh * 2); K.filter = 'none'; K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
      K.fillStyle = 'rgba(255,255,255,0.05)'; K.fillRect(0, fy, SW, 2);
    }
    // ── bloom + tubes ──
    K.globalCompositeOperation = 'lighter';
    K.globalAlpha = Math.min(1, 0.9 * bl); K.drawImage(B3, 0, 0, SW, SH);
    K.globalAlpha = Math.min(1, 1.0 * bl); K.drawImage(B2, 0, 0, SW, SH);
    K.globalAlpha = Math.min(1, 0.7 * bl); K.drawImage(B1, 0, 0, SW, SH);
    K.globalCompositeOperation = 'source-over'; K.globalAlpha = 1; K.drawImage(LC, 0, 0);
    fog(K, t, o.fog ?? (kind === 'city' ? 0.6 : 0.25));
    rain(K, t, o.rain ?? 0, fy);
    // vignette
    const vg = K.createRadialGradient(540, 960, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); K.fillStyle = vg; K.fillRect(0, 0, SW, SH);
    K.restore();
  };

  // ═════════════ captions ═════════════
  NE.capEm = NE.capEm || {}; NE.capNoEm = NE.capNoEm || {}; NE.capBreak = NE.capBreak || {};
  const CAPC = NE.capStyle = Object.assign({ size: 96, maxW: 900, y1: 300, y2: [238, 362], col: '#3fe9ff', em: '#ff3d9e', font: 'round', lead: 0.22, emScale: 1.08 }, NE.capStyle || {});
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || NE.capBreak[i]) { clauses.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) clauses.push(cur);
    const chunks = [];
    for (const cl of clauses) { const n = cl.length; if (n <= 4) { chunks.push(cl); continue; } const k = Math.ceil(n / 4), sz = Math.ceil(n / k); for (let s = 0; s < n; s += sz) chunks.push(cl.slice(s, s + sz)); }
    const out = [];
    chunks.forEach((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      const show = Math.max(segStart, ws[i0].s - CAPC.lead);
      let em = ix.filter(i => NE.capEm[i]);
      if (!em.length && !NE.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show, em, seg: sg });
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.2) p.end = last + 1.2; });
    const mc = mk(4, 4).getContext('2d');
    out.forEach(p => {
      let fs = CAPC.size; mc.font = fontOf(CAPC.font, fs, 800); const sp = mc.measureText(' ').width + fs * 0.1;
      const wd = p.ix.map(i => mc.measureText(cleanCap(ws[i].w)).width * (p.em.includes(i) ? CAPC.emScale : 1) + fs * 0.02 * cleanCap(ws[i].w).length);
      const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines;
      if (tot <= CAPC.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(Ln => Ln.reduce((a, i) => a + wd[p.ix.indexOf(i)], 0) + sp * (Ln.length - 1));
      const mxw = Math.max(...lw); if (mxw > CAPC.maxW) fs = Math.floor(fs * CAPC.maxW / mxw);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  NE.phrases = () => (PH || (PH = buildPhrases()));
  NE.capHide = NE.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.4; });
  NE.capBottom = t => { const p = NE.phrases().find(q => t >= q.show && t < q.end); if (!p) return 160; return (p.lines.length === 1 ? CAPC.y1 : CAPC.y2[1]) + p.fs * 0.6; };
  NE.captions = (L, t) => {
    if (NE.capHide(t)) return;
    const ph = NE.phrases(), ws = WORDS;
    const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, offK = NE.off(t, p.end - 0.12, p.n);
    const ys = p.lines.length === 1 ? [CAPC.y1] : CAPC.y2;
    L.save(); L.setTransform(1, 0, 0, 1, 0, 0);
    p.lines.forEach((Ln, li) => {
      const items = Ln.map(i => ({ i, s: cleanCap(ws[i].w), em: p.em.includes(i) }));
      const sizes = items.map(it => it.em ? fs * CAPC.emScale : fs);
      const wds = items.map((it, k) => NE.measure(it.s, sizes[k], { font: CAPC.font, ls: sizes[k] * 0.02 }));
      L.font = fontOf(CAPC.font, fs, 800); const sp = L.measureText(' ').width + fs * 0.1;
      const tw = wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1);
      let x = 540 - tw / 2;
      items.forEach((it, k) => {
        const ta = Math.max(p.show, ws[it.i].s - CAPC.lead);
        const b = (ta <= 0.001 ? 1 : NE.flick(t, ta, it.i * 1.7 + 3, 0.2)) * offK;
        if (b > 0.003) NE.text(L, it.s, x + wds[k] / 2, ys[li], sizes[k], it.em ? CAPC.em : CAPC.col, { on: b, glass: false, font: CAPC.font });
        x += wds[k] + sp;
      });
    });
    L.restore();
  };
})();
