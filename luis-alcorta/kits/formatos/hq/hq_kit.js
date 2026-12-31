/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ hq_kit.js · format "hq" · COMIC BOOK kit (window.HQ) ═══════════════════════════
// A comic-book page as pure-of-t drawing functions on a canvas ctx. Draw everything on K, in SCREEN space, from the scene's
// back(T, K, t) (full-bleed page) and the captions from top(T, K, t). reel.json: "captions": false, "presenter": false.
// Every function draws in the ctx's CURRENT transform, so pieces can be placed with K.translate / K.scale.
//
// ── FONTS ── Nunito 900 (lettering), Anton (sound effects, titles), Barlow Condensed 800 (labels) are awaited before frame 0.
//    HQ.font(size, weight = 900, fam = 'Nunito')
//
// ── PAGE + PANELS ──
//    HQ.page(K, t, o)                 the comic page: warm newsprint white, faint dot screen, print grain. o: { col, dots: true }
//    HQ.grid(name, o)                 panel rects for a page. names: 'one' 'two' 'two-v' 'three' (wide + 2) 'three-r' (2 + wide)
//                                     'four' 'tilt' (2 panels, diagonal cut) 'tilt3' (3 rows, slanted gutters) 'big-small' (tall left
//                                     + 2 right). o: { y0: 60, y1: 1870, x0: 40, x1: 1040, g: 26 (gutter), slant: 70 }
//                                     returns [{x, y, w, h, poly?}] (poly = [[x,y]...] for slanted panels; x/y/w/h = its bbox)
//    HQ.panel(K, r, o)                one panel: hard black drop shadow, coloured ground, effect, content clipped, 9 px ink border.
//        o: { t, t0 (entrance), from: 'left'|'right'|'top'|'bottom'|'pop'|'none', bg: '#hex', fx: 'dots'|'burst'|'speed'|
//             'grad'|null, fxCol, fxAng (speed lines, rad), lw: 9, shadow: 14, out: [t1, dir] (slides away), content(K, r, lt) }
//        content gets the panel rect and lt = t - t0. Returns the entrance progress 0..1 (0 = not on screen yet).
//    HQ.inPanel(K, r, fn)             clip to a panel (poly-aware) and run fn: for drawing over an already drawn panel.
//
// ── PANEL GROUNDS (inside content, or on their own) ── all take the rect r and t
//    HQ.bg.burst(K, r, t, o)          radial rays (o: { cx, cy, a: col, b: col, n: 22, spin: 0.15 })
//    HQ.bg.speed(K, r, t, o)          speed lines streaming (o: { ang: 0, col, bg, n: 40 })
//    HQ.bg.dots(K, r, o)              Ben-Day dot field (o: { col, bg, size: 7, gap: 18 })
//    HQ.bg.fade(K, r, o)              dots that grow toward one side (o: { col, dir: 'down'|'up'|'left'|'right' })
//    HQ.bg.sky(K, r, t, o)            flat sky + inked clouds drifting (o: { sky, ground: 0.78 (fraction), groundCol })
//    HQ.bg.city(K, r, t, o)           skyline with lit windows over a sky (o: { sky, night: false })
//    HQ.bg.room(K, r, t, o)           wall, floor line, a window, a frame (o: { wall, floor, window: true })
//
// ── CHARACTERS (original cartoon cast; x, y = feet, ~780 px tall at s = 1; draw them big and let the panel crop them) ──
//    HQ.char(K, x, y, s, st)          st: { look: name|object (HQ.cast), expr: 'neutral'|'happy'|'joy'|'shock'|'angry'|'sad'|'sly'|
//                                     'scared'|'think'|'sleep', pose: 'idle'|'wave'|'point'|'cheer'|'shrug'|'think'|'hips'|'shock'|
//                                     'hold'|'run', armL, armR (deg from hanging, + = outward/up), elbowL, elbowR, talk 0..1 (jaw),
//                                     look: [lx, ly] -1..1, t (blink + idle), lean (deg), flip (-1), sweat, blush, run (phase) }
//                                     returns anchors { head: [x,y], mouth, handL, handR, top } in the caller's coords
//    HQ.cast                          looks: ana (curly red hair, teal tee), beto (spiky black hair, yellow tee), dra (scientist, bun,
//                                     glasses, lab coat), vovo (grey moustache, cap, cardigan), rei (crown, beard, red cape),
//                                     kid (cap, striped tee). A look = { skin, hair, hairCol, top, topCol, pants, glasses, beard,
//                                     hat, hatCol, coat }
//    HQ.talk(t, i0, i1)               jaw 0..1 from the voice words i0..i1 (lip flap for the speaking character)
//
// ── LETTERING ──
//    HQ.balloon(K, str, x, y, o)      speech balloon centred at x, y. o: { t, t0, tail: [tx, ty], kind: 'speech'|'shout'|'thought'|
//                                     'whisper'|'radio', size: 46, maxW: 520, em: ['WORD'] (red), fill, reveal: 'pop'|'type',
//                                     t1 (pops away), tailGap: 70 (px the tail stops short of its target) or tailK (fraction of the way) }
//                                     returns { x, y, w, h }
//    HQ.box(K, str, x, y, o)          narration caption box (top-left at x, y). o: { t, t0, w, size: 40, fill: yellow, rot }
//    HQ.sfx(K, word, x, y, o)         onomatopoeia: extruded letters on a starburst, pops + shakes. o: { t, t0, size: 170, rot: -8,
//                                     fill, side (extrusion col), burst: true, burstCol, spikes: 14, skew, hold (s before it fades, 99) }
//    HQ.title(K, lines, x, y, o)      cover-style title: big extruded Anton letters that drop in one by one. o: { t, t0, size: 150,
//                                     fill, side, lead, rot, stagger: 0.05 }
//    HQ.burst(K, x, y, r, o)          starburst shape (o: { spikes: 14, inner: 0.7, fill, lw, seed, rot })
//
// ── MARKS + PROPS ── (K, x, y, s, o) unless noted
//    HQ.marks.shock(K, x, y, r, t)    radiating ink strokes around a head     HQ.marks.zip(K, x0, y0, x1, y1, n) motion lines
//    HQ.marks.drops(K, x, y, s, t)    sweat drops flying                       HQ.marks.stars(K, x, y, r, t) dizzy stars orbiting
//    HQ.marks.wobble(K, x, y, w, t)   shake brackets ((  ))                     HQ.marks.zzz(K, x, y, s, t) sleeping Zs
//    HQ.prop.bulb(K, x, y, s, o)      idea bulb with rays (o.on 0..1)          HQ.prop.puff(K, x, y, s, dt) dust cloud burst
//    HQ.prop.mark(K, x, y, s, ch, o)  big ! or ? (o.col)                       HQ.prop.heart / star / coin / clock(o.t) / book
//
// ── CAMERA + TRANSITIONS ──
//    HQ.cam(K, t, keys, fn)           guided view: keys [[t, cx, cy, z], ...] springs between framings (z 1 = whole page), runs fn
//                                     inside the transform. HQ.shake(t, times, amp) → [dx, dy] small impact shake for K.translate.
//    HQ.turn(K, t, t0, drawOld, o)    page turn: from t0 for o.dur (0.55 s) the OLD page (drawOld(ctx) draws it, frozen) curls away
//                                     to the left and shows what you drew underneath. Call it LAST in back(). o: { dur, dir: 1 }
//    HQ.snap(key, fn)                 cached offscreen 1080×1920 canvas of fn(ctx): use it to freeze the old page for HQ.turn.
//
// ── CAPTIONS ── HQ.captions(K, t) in every scene's top(): the voice as comic narration — a yellow caption box (top-left, screen
//    y 96-330) where each word pops in, the key word in red. Phrases split on punctuation, pauses and scene cuts.
//    HQ.capStyle = { x: 64, y: 100, size: 64, maxW: 860, fill, ink, em } · HQ.capEm = { wordIdx: true } · HQ.capNoEm = { i0: true }
//    HQ.capBreak = { wordIdx: true } · HQ.capHide(t) → true hides (default: last 0.35 s) · HQ.phrases()
//
// HQ.pal is the palette. Seeded randomness only (HQ.rng(seed)); nothing reads the clock.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const HQ = window.HQ = {};
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  HQ.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ring = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3);
  HQ.spr = spr; HQ.ring = ring; HQ.nz = nz;

  const pal = HQ.pal = {
    ink: '#151313', paper: '#f8f1de', paperD: '#efe4c8', white: '#fffdf4',
    yellow: '#ffd23a', yellowL: '#ffe885', red: '#e5332a', redD: '#b32019', blue: '#2a63d4', blueL: '#5aa6f0', cyan: '#33bfe8',
    magenta: '#ec4c8a', pink: '#ff9cbc', green: '#3fb04b', greenL: '#8fd86a', orange: '#ff8a1e', purple: '#7746c0', teal: '#1fae9c',
    sky: '#7fd0f2', night: '#24306b', wall: '#f4cf7c', floor: '#c98a4b', grey: '#9a948a',
    skin: { a: '#ffd2a8', b: '#f1b07c', c: '#c98352', d: '#8d5530' },
  };
  HQ.font = (size, weight = 900, fam = 'Nunito') => `${weight} ${size}px ${fam}, Fallback, sans-serif`;
  const FA = s => `${s}px Anton, Fallback, sans-serif`;

  // fonts before the first frame
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__hq) {
      const wrapped = function (k, src) {
        if (k === '__hqfonts') return Promise.all(['900 100px Nunito', '800 100px Nunito', 'italic 900 100px Nunito', '100px Anton', '800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"']
          .map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__hq = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__hqfonts')) ASSETS.push(['__hqfonts', '']);
  } catch (e) { console.warn('hq_kit fonts: ' + e.message); }

  // ═════════════ small drawing helpers ═════════════
  const path = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); };
  const ellP = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, TAU); };
  const inkFill = (c, fill, lw = 7, col = pal.ink) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
  const rrP = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  HQ.path = path; HQ.ell = ellP; HQ.ink = inkFill;
  const shadeCol = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (k < 1) { r *= k; g *= k; b *= k; } else { r += (255 - r) * (k - 1); g += (255 - g) * (k - 1); b += (255 - b) * (k - 1); } return `rgb(${r | 0},${g | 0},${b | 0})`; };
  HQ.shade = shadeCol;

  // dot patterns (cached), drawn screen-aligned
  const PATS = {};
  function dotPat(c, col, size = 7, gap = 18) {
    const key = col + size + '_' + gap;
    if (!PATS[key]) {
      const cv = document.createElement('canvas'); cv.width = gap; cv.height = gap; const x = cv.getContext('2d');
      x.fillStyle = col; x.beginPath(); x.arc(gap / 2, gap / 2, size / 2, 0, TAU); x.fill();
      x.beginPath(); for (const [a, b] of [[0, 0], [gap, 0], [0, gap], [gap, gap]]) { x.moveTo(a, b); x.arc(a, b, size / 4, 0, TAU); } x.globalAlpha = 0; x.fill();
      PATS[key] = cv;
    }
    const p = c.createPattern(PATS[key], 'repeat');
    try { const m = c.getTransform().inverse(); p.setTransform(m.rotate(0, 0, 18)); } catch (e) { }
    return p;
  }
  HQ.dots = (c, col = 'rgba(0,0,0,0.18)', size = 7, gap = 18) => dotPat(c, col, size, gap);
  // fill the current path region with dots
  HQ.dotFill = (c, col, size, gap) => { c.fillStyle = dotPat(c, col, size, gap); c.fill(); };

  // ═════════════ page ═════════════
  HQ.page = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = o.col || pal.paper; c.fillRect(0, 0, 1080, 1920);
    if (o.dots !== false) { c.fillStyle = dotPat(c, 'rgba(120,90,40,0.07)', 5, 14); c.fillRect(0, 0, 1080, 1920); }
    // soft yellowed edges
    const g = c.createRadialGradient(540, 900, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(120,80,20,0.16)');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();
  };

  // ═════════════ layouts ═════════════
  HQ.grid = (name = 'three', o = {}) => {
    const x0 = o.x0 ?? 40, x1 = o.x1 ?? 1040, y0 = o.y0 ?? 60, y1 = o.y1 ?? 1870, g = o.g ?? 26, sl = o.slant ?? 70;
    const W_ = x1 - x0, H_ = y1 - y0, R = (x, y, w, h) => ({ x, y, w, h });
    const rowsH = (fr) => { const tot = fr.reduce((a, b) => a + b, 0), avail = H_ - g * (fr.length - 1); let y = y0; return fr.map(f => { const h = avail * f / tot; const r = [y, h]; y += h + g; return r; }); };
    const halfW = (W_ - g) / 2;
    if (name === 'one') return [R(x0, y0, W_, H_)];
    if (name === 'two') return rowsH(o.fr || [1, 1]).map(([y, h]) => R(x0, y, W_, h));
    if (name === 'two-v') return [R(x0, y0, halfW, H_), R(x0 + halfW + g, y0, halfW, H_)];
    if (name === 'three') { const [[ya, ha], [yb, hb]] = rowsH(o.fr || [1.1, 1]); return [R(x0, ya, W_, ha), R(x0, yb, halfW, hb), R(x0 + halfW + g, yb, halfW, hb)]; }
    if (name === 'three-r') { const [[ya, ha], [yb, hb]] = rowsH(o.fr || [1, 1.1]); return [R(x0, ya, halfW, ha), R(x0 + halfW + g, ya, halfW, ha), R(x0, yb, W_, hb)]; }
    if (name === 'four') { const [[ya, ha], [yb, hb]] = rowsH(o.fr || [1, 1]); return [R(x0, ya, halfW, ha), R(x0 + halfW + g, ya, halfW, ha), R(x0, yb, halfW, hb), R(x0 + halfW + g, yb, halfW, hb)]; }
    if (name === 'big-small') { const wl = W_ * 0.56, wr = W_ - wl - g, [[ya, ha], [yb, hb]] = (() => { const h = (H_ - g) / 2; return [[y0, h], [y0 + h + g, h]]; })(); return [R(x0, y0, wl, H_), R(x0 + wl + g, ya, wr, ha), R(x0 + wl + g, yb, wr, hb)]; }
    const polyR = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, poly: pts }; };
    if (name === 'tilt') { const m = y0 + H_ * (o.split ?? 0.5); return [polyR([[x0, y0], [x1, y0], [x1, m - sl - g / 2], [x0, m + sl - g / 2]]), polyR([[x0, m + sl + g / 2], [x1, m - sl + g / 2], [x1, y1], [x0, y1]])]; }
    if (name === 'tilt3') {
      const fr = o.fr || [1, 1, 1], tot = fr.reduce((a, b) => a + b, 0); const cuts = [y0]; let acc = 0; for (let i = 0; i < fr.length - 1; i++) { acc += fr[i]; cuts.push(y0 + H_ * acc / tot); } cuts.push(y1);
      return fr.map((f, i) => { const a = cuts[i], b = cuts[i + 1], s1 = i ? (i % 2 ? sl : -sl) : 0, s2 = i < fr.length - 1 ? ((i + 1) % 2 ? sl : -sl) : 0;
        return polyR([[x0, a + (i ? s1 + g / 2 : 0)], [x1, a + (i ? -s1 + g / 2 : 0)], [x1, b - (s2 ? -s2 + g / 2 : 0)], [x0, b - (s2 ? s2 + g / 2 : 0)]]); });
    }
    return [R(x0, y0, W_, H_)];
  };
  const rectPts = r => r.poly || [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
  HQ.inPanel = (c, r, fn) => { c.save(); path(c, rectPts(r)); c.clip(); fn(); c.restore(); };

  // ═════════════ panel ═════════════
  HQ.panel = (c, r, o = {}) => {
    const t = o.t ?? 0, t0 = o.t0 ?? -1, lt = t - t0;
    if (lt < 0) return 0;
    const from = o.from || 'pop', p = from === 'none' ? 1 : spr(lt, 2.1, 0.5);
    let dx = 0, dy = 0, sc = 1, rot = 0;
    const off = 1 - p;
    if (from === 'left') { dx = -(r.x + r.w + 60) * off; rot = -4 * off; }
    else if (from === 'right') { dx = (1080 - r.x + 60) * off; rot = 4 * off; }
    else if (from === 'top') { dy = -(r.y + r.h + 60) * off; rot = 3 * off; }
    else if (from === 'bottom') { dy = (1920 - r.y + 60) * off; rot = -3 * off; }
    else if (from === 'pop') { sc = 0.35 + 0.65 * p; rot = 6 * off; }
    if (o.out) { const [t1, dir = -1] = o.out, q = cl((t - t1) / 0.35); const e = q * q; dx += dir * 1300 * e; rot += dir * 8 * e; if (q >= 1) return 0; }
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, pts = rectPts(r), lw = o.lw ?? 9, sh = o.shadow ?? 14;
    c.save();
    c.translate(cx + dx, cy + dy); c.rotate(rot * D); c.scale(sc, sc); c.translate(-cx, -cy);
    if (sh) { c.save(); c.translate(sh, sh); path(c, pts); c.fillStyle = pal.ink; c.fill(); c.restore(); }
    path(c, pts); c.fillStyle = o.bg || pal.white; c.fill();
    c.save(); path(c, pts); c.clip();
    const fx = o.fx;
    if (fx === 'dots') HQ.bg.dots(c, r, { col: o.fxCol });
    else if (fx === 'burst') HQ.bg.burst(c, r, t, { a: o.bg, b: o.fxCol, cx: o.cx, cy: o.cy });
    else if (fx === 'speed') HQ.bg.speed(c, r, t, { ang: o.fxAng || 0, col: o.fxCol, bg: null });
    else if (fx === 'grad') HQ.bg.fade(c, r, { col: o.fxCol, dir: o.fxDir });
    if (o.content) o.content(c, r, lt);
    c.restore();
    path(c, pts); c.lineWidth = lw; c.strokeStyle = pal.ink; c.lineJoin = 'miter'; c.stroke();
    c.restore();
    return p;
  };

  // ═════════════ panel grounds ═════════════
  HQ.bg = {};
  HQ.bg.burst = (c, r, t, o = {}) => {
    const cx = o.cx ?? r.x + r.w / 2, cy = o.cy ?? r.y + r.h / 2, n = o.n || 22, R = Math.hypot(r.w, r.h) * 1.1, a0 = t * (o.spin ?? 0.15);
    c.fillStyle = o.a || pal.yellow; c.fillRect(r.x - 20, r.y - 20, r.w + 40, r.h + 40);
    c.fillStyle = o.b || pal.orange; c.beginPath();
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, b = a + TAU / n * 0.5; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(b) * R, cy + Math.sin(b) * R); c.closePath(); }
    c.fill();
  };
  HQ.bg.speed = (c, r, t, o = {}) => {
    if (o.bg) { c.fillStyle = o.bg; c.fillRect(r.x, r.y, r.w, r.h); }
    const n = o.n || 40, ang = o.ang || 0, R = Math.hypot(r.w, r.h), rnd = HQ.rng(7);
    c.save(); c.translate(r.x + r.w / 2, r.y + r.h / 2); c.rotate(ang); c.strokeStyle = o.col || 'rgba(21,19,19,0.55)'; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const y = (rnd() - 0.5) * R, len = 120 + rnd() * 320, sp = 900 + rnd() * 900, x = ((rnd() * 2000 - t * sp) % 2000 + 2000) % 2000 - 1000; c.lineWidth = 3 + rnd() * 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke(); }
    c.restore();
  };
  HQ.bg.dots = (c, r, o = {}) => {
    if (o.bg) { c.fillStyle = o.bg; c.fillRect(r.x, r.y, r.w, r.h); }
    c.fillStyle = dotPat(c, o.col || 'rgba(21,19,19,0.16)', o.size || 7, o.gap || 18); c.fillRect(r.x, r.y, r.w, r.h);
  };
  HQ.bg.fade = (c, r, o = {}) => {
    const dir = o.dir || 'down', gap = o.gap || 20; c.fillStyle = o.col || 'rgba(21,19,19,0.22)'; c.beginPath();
    for (let y = r.y; y < r.y + r.h + gap; y += gap) for (let x = r.x + ((Math.round((y - r.y) / gap) % 2) * gap / 2); x < r.x + r.w + gap; x += gap) {
      const u = dir === 'down' ? (y - r.y) / r.h : dir === 'up' ? 1 - (y - r.y) / r.h : dir === 'right' ? (x - r.x) / r.w : 1 - (x - r.x) / r.w;
      const rad = gap * 0.5 * cl(u * 1.1); if (rad > 0.6) { c.moveTo(x + rad, y); c.arc(x, y, rad, 0, TAU); }
    }
    c.fill();
  };
  HQ.cloud = (c, x, y, s, fill = pal.white, lw = 6) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
    const bumps = [[-80, 10, 46], [-35, -22, 58], [25, -30, 62], [80, 0, 48], [40, 26, 44], [-20, 28, 46]];
    for (const [bx, by, br] of bumps) { c.moveTo(bx + br, by); c.arc(bx, by, br, 0, TAU); }
    c.fillStyle = fill; c.fill(); c.lineWidth = lw / s; c.strokeStyle = pal.ink; c.stroke();
    c.globalCompositeOperation = 'source-over'; c.beginPath(); for (const [bx, by, br] of bumps) { c.moveTo(bx + br - 6, by); c.arc(bx, by, br - 6, 0, TAU); } c.fillStyle = fill; c.fill();
    c.restore();
  };
  HQ.bg.sky = (c, r, t, o = {}) => {
    c.fillStyle = o.sky || pal.sky; c.fillRect(r.x, r.y, r.w, r.h);
    HQ.bg.fade(c, { x: r.x, y: r.y, w: r.w, h: r.h * 0.6 }, { col: 'rgba(255,255,255,0.35)', dir: 'up', gap: 22 });
    const n = o.clouds ?? 3; for (let i = 0; i < n; i++) { const w = r.w + 400; const x = r.x - 200 + ((hs(i + 3) * w + t * (14 + i * 6)) % w); HQ.cloud(c, x, r.y + r.h * (0.14 + 0.16 * hs(i + 9)), 0.55 + 0.35 * hs(i + 1)); }
    const gy = r.y + r.h * (o.ground ?? 0.78);
    if (o.ground !== false) { c.fillStyle = o.groundCol || pal.greenL; c.fillRect(r.x, gy, r.w, r.h); c.beginPath(); c.moveTo(r.x, gy); c.lineTo(r.x + r.w, gy); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke(); c.save(); c.beginPath(); c.rect(r.x, gy, r.w, r.h); c.fillStyle = dotPat(c, 'rgba(0,60,0,0.18)', 7, 18); c.fill(); c.restore(); }
  };
  HQ.bg.city = (c, r, t, o = {}) => {
    const night = !!o.night; c.fillStyle = o.sky || (night ? pal.night : pal.sky); c.fillRect(r.x, r.y, r.w, r.h);
    if (night) { c.fillStyle = '#fffbe0'; for (let i = 0; i < 26; i++) { const x = r.x + hs(i) * r.w, y = r.y + hs(i + 40) * r.h * 0.5, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); c.beginPath(); c.arc(x, y, 2 + 2 * tw, 0, TAU); c.fill(); } }
    const base = r.y + r.h * (o.base ?? 0.86); let x = r.x - 20, i = 0;
    while (x < r.x + r.w + 20) {
      const w = 90 + hs(i * 3.1) * 120, h = 160 + hs(i * 7.7) * r.h * 0.45, col = ['#c95b4e', '#6b7fb8', '#e2a24c', '#8a6aa8', '#5e9e8f'][i % 5];
      c.beginPath(); c.rect(x, base - h, w, h + 200); inkFill(c, night ? shadeCol(col, 0.55) : col, 6);
      c.fillStyle = night ? '#ffe27a' : 'rgba(255,255,255,0.75)';
      for (let wy = base - h + 26; wy < base - 30; wy += 46) for (let wx = x + 16; wx < x + w - 26; wx += 34) { if (hs(wx * 0.3 + wy * 0.7 + i) > (night ? 0.45 : 0.3)) c.fillRect(wx, wy, 16, 22); }
      x += w + 8; i++;
    }
    c.fillStyle = night ? '#2b2b3a' : '#8c8c8c'; c.fillRect(r.x, base, r.w, r.h); c.beginPath(); c.moveTo(r.x, base); c.lineTo(r.x + r.w, base); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
  };
  HQ.bg.room = (c, r, t, o = {}) => {
    const fy = r.y + r.h * (o.floorAt ?? 0.74);
    c.fillStyle = o.wall || pal.wall; c.fillRect(r.x, r.y, r.w, fy - r.y);
    c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, fy - r.y); c.fillStyle = dotPat(c, 'rgba(140,70,0,0.16)', 6, 18); c.fill(); c.restore();
    c.fillStyle = o.floor || pal.floor; c.fillRect(r.x, fy, r.w, r.y + r.h - fy);
    c.strokeStyle = 'rgba(21,19,19,0.35)'; c.lineWidth = 4; for (let x = r.x - 200; x < r.x + r.w + 200; x += 110) { c.beginPath(); c.moveTo(x, fy); c.lineTo(x + (x - (r.x + r.w / 2)) * 0.8, r.y + r.h); c.stroke(); }
    c.beginPath(); c.moveTo(r.x, fy); c.lineTo(r.x + r.w, fy); c.lineWidth = 7; c.strokeStyle = pal.ink; c.stroke();
    if (o.window !== false) {
      const wx = r.x + r.w * (o.winX ?? 0.66), wy = r.y + r.h * 0.12, ww = Math.min(260, r.w * 0.3), wh = ww * 1.1;
      c.beginPath(); c.rect(wx, wy, ww, wh); inkFill(c, o.winSky || pal.sky, 7);
      c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); HQ.cloud(c, wx + ww * 0.3 + Math.sin(t * 0.4) * 20, wy + wh * 0.35, 0.45); c.restore();
      c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh / 2); c.lineTo(wx + ww, wy + wh / 2); c.lineWidth = 7; c.stroke();
    }
  };

  // ═════════════ characters ═════════════
  HQ.cast = {
    ana: { skin: pal.skin.b, hair: 'curly', hairCol: '#d9481c', top: 'tee', topCol: pal.teal, pants: '#2b3a6b' },
    beto: { skin: pal.skin.c, hair: 'spiky', hairCol: '#1d1b1f', top: 'tee', topCol: pal.yellow, pants: '#3f4f8a' },
    dra: { skin: pal.skin.a, hair: 'bun', hairCol: '#5a3622', top: 'tee', topCol: '#7fc8e8', coat: '#ffffff', glasses: true, pants: '#3d3d55' },
    vovo: { skin: pal.skin.a, hair: 'bald', hairCol: '#d8d4cc', beard: 'mustache', top: 'cardigan', topCol: '#9d5a3c', pants: '#55524c', glasses: true, hat: 'cap', hatCol: '#5b6b4a' },
    rei: { skin: pal.skin.b, hair: 'flat', hairCol: '#7a4a1e', beard: 'full', top: 'tee', topCol: pal.purple, coat: pal.red, hat: 'crown', pants: '#3a2a55' },
    prof: { skin: pal.skin.a, hair: 'side', hairCol: '#3b2a1e', beard: 'mustache', top: 'tee', topCol: '#d64a3a', coat: '#ffffff', glasses: true, pants: '#3a3f58' },
    kid: { skin: pal.skin.d, hair: 'flat', hairCol: '#18161a', top: 'stripes', topCol: pal.red, pants: '#2f5fb0', hat: 'cap', hatCol: pal.blue },
  };
  const POSES = {
    idle: { armL: 8, armR: 8, elbowL: 10, elbowR: 10 }, wave: { armL: 8, armR: 150, elbowL: 10, elbowR: 30 }, point: { armL: 6, armR: 92, elbowL: 10, elbowR: 0 },
    cheer: { armL: 160, armR: 160, elbowL: 15, elbowR: 15 }, shrug: { armL: 60, armR: 60, elbowL: -100, elbowR: -100 }, think: { armL: 10, armR: 30, elbowL: 10, elbowR: 150 },
    hips: { armL: 40, armR: 40, elbowL: -110, elbowR: -110 }, shock: { armL: 120, armR: 120, elbowL: 70, elbowR: 70 }, hold: { armL: 40, armR: 40, elbowL: 60, elbowR: 60 },
    run: { armL: 40, armR: -30, elbowL: 80, elbowR: 80 },
  };
  const EXPR = {
    neutral: { brow: 0, tilt: 0, mouth: 'smile', lid: 0, pup: 1 }, happy: { brow: 0.4, tilt: -0.1, mouth: 'grin', lid: 0, pup: 1 },
    joy: { brow: 0.6, tilt: 0, mouth: 'grin', lid: 0, pup: 1, closed: true }, shock: { brow: 1, tilt: -0.2, mouth: 'O', lid: 0, pup: 0.55, lines: true },
    angry: { brow: -0.4, tilt: 0.9, mouth: 'teeth', lid: 0.25, pup: 0.9 }, sad: { brow: 0.2, tilt: -0.8, mouth: 'frown', lid: 0.2, pup: 1, tear: true },
    sly: { brow: 0.1, tilt: 0.3, mouth: 'smirk', lid: 0.45, pup: 1, oneBrow: true }, scared: { brow: 0.8, tilt: -0.7, mouth: 'wavy', lid: 0, pup: 0.5, sweat: true },
    think: { brow: 0.2, tilt: 0.2, mouth: 'side', lid: 0.1, pup: 1, look: [0.6, -0.7], oneBrow: true }, sleep: { brow: -0.1, tilt: 0, mouth: 'small', lid: 1, pup: 1 },
  };
  HQ.POSES = POSES; HQ.EXPR = EXPR;
  function limb(c, pts, w, col) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    path(c, pts, false); c.lineWidth = w + 14; c.strokeStyle = pal.ink; c.stroke();
    path(c, pts, false); c.lineWidth = w; c.strokeStyle = col; c.stroke();
  }
  function hand(c, x, y, r, skin, open) {
    ellP(c, x, y, r, r * 0.92); inkFill(c, skin, 6);
    if (open) { c.beginPath(); c.arc(x + r * 0.2, y - r * 0.9, r * 0.32, 0, TAU); inkFill(c, skin, 5); }
  }
  HQ.char = (c, x, y, s = 1, st = {}) => {
    const L = Object.assign({ skin: pal.skin.b, hair: 'flat', hairCol: '#2a1d14', top: 'tee', topCol: pal.blue, pants: '#2f3b66' }, typeof st.look === 'string' ? HQ.cast[st.look] : st.look || {});
    const P = Object.assign({}, POSES[st.pose || 'idle'] || POSES.idle);
    for (const k of ['armL', 'armR', 'elbowL', 'elbowR']) if (st[k] !== undefined) P[k] = st[k];
    const X_ = Object.assign({}, EXPR[st.expr || 'neutral'] || EXPR.neutral);
    const t = st.t ?? 0, flip = st.flip || 1, run = st.run;
    const bob = run !== undefined ? -Math.abs(Math.sin(run)) * 26 : Math.sin(t * 2.2 + (st.seed || 0)) * 4;
    const out = {};
    const M = (lx, ly) => { const a = (st.lean || 0) * D, xx = lx * Math.cos(a) - ly * Math.sin(a), yy = lx * Math.sin(a) + ly * Math.cos(a); return [x + xx * s * flip, y + (yy + bob) * s]; };
    c.save(); c.translate(x, y); c.scale(s * flip, s); c.rotate((st.lean || 0) * D); c.translate(0, bob);
    if (st.sx || st.sy) c.scale(st.sx || 1, st.sy || 1);
    const skin = L.skin, sk2 = shadeCol(skin, 0.82);
    // legs
    const legA = run !== undefined ? Math.sin(run) * 34 : (st.legL || 0), legB = run !== undefined ? -Math.sin(run) * 34 : (st.legR || 0);
    for (const [sx, a] of [[-46, legA], [46, legB]]) {
      const kx = sx + Math.sin(a * D) * 140, ky = -300 + Math.cos(a * D) * 150, fx = kx + Math.sin((a * 0.4) * D) * 140, fy = Math.min(-10, ky + 150);
      limb(c, [[sx, -300], [kx, ky], [fx, fy]], 58, L.pants);
      ellP(c, fx + 18 * Math.sign(sx || 1), fy + 10, 48, 24); inkFill(c, pal.ink, 0);
    }
    // torso
    const torP = () => { c.beginPath(); c.moveTo(-40, -586); c.lineTo(40, -586); c.bezierCurveTo(100, -584, 124, -560, 120, -500); c.lineTo(102, -300); c.lineTo(-102, -300); c.lineTo(-120, -500); c.bezierCurveTo(-124, -560, -100, -584, -40, -586); c.closePath(); };
    const tor = { p: torP }; const path0 = path; const pathT = (cc, q) => q && q.p ? q.p() : path0(cc, q);
    pathT(c, tor); inkFill(c, L.topCol, 7);
    c.save(); pathT(c, tor); c.clip();
    if (L.top === 'stripes') { c.fillStyle = pal.white; for (let yy = -540; yy < -300; yy += 56) c.fillRect(-130, yy, 260, 24); }
    if (L.top === 'cardigan') { c.fillStyle = shadeCol(L.topCol, 1.5); c.fillRect(-26, -570, 52, 280); c.fillStyle = pal.ink; for (let yy = -520; yy < -320; yy += 60) { c.beginPath(); c.arc(-36, yy, 7, 0, TAU); c.fill(); } }
    c.beginPath(); c.rect(30, -580, 120, 300); c.fillStyle = dotPat(c, 'rgba(0,0,0,0.2)', 7, 16); c.fill();
    c.restore();
    pathT(c, tor); inkFill(c, null, 7);
    c.beginPath(); c.moveTo(-42, -586); c.quadraticCurveTo(0, -548, 42, -586); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
    if (L.coat) {
      for (const sd of [-1, 1]) { path(c, [[sd * 30, -572], [sd * 118, -572], [sd * 112, -262], [sd * 40, -262], [sd * 10, -470]]); inkFill(c, L.coat, 7); c.save(); path(c, [[sd * 30, -572], [sd * 118, -572], [sd * 112, -262], [sd * 40, -262], [sd * 10, -470]]); c.clip(); if (sd > 0) { c.beginPath(); c.rect(50, -580, 80, 330); c.fillStyle = dotPat(c, 'rgba(0,0,0,0.16)', 7, 16); c.fill(); } c.restore(); }
    }
    // neck + head
    c.beginPath(); c.rect(-30, -610, 60, 50); inkFill(c, sk2, 6);
    const hy = -720;
    // arms (behind head? in front of torso)
    const arm = (side, ang, elb) => {
      const sx = side * 104, sy = -548, a = ang * D, ux = sx + side * Math.sin(a) * 150, uy = sy + Math.cos(a) * 150;
      const b = a + elb * D, hx = ux + side * Math.sin(b) * 140, hy2 = uy + Math.cos(b) * 140;
      limb(c, [[sx, sy], [ux, uy], [hx, hy2]], 46, L.coat || L.topCol);
      hand(c, hx, hy2, 34, skin, ang > 100 && elb < 40);
      return [hx, hy2];
    };
    const hl = arm(-1, P.armL, P.elbowL), hr = arm(1, P.armR, P.elbowR);
    // head
    ellP(c, -124, hy + 10, 26, 34); inkFill(c, skin, 6); ellP(c, 124, hy + 10, 26, 34); inkFill(c, skin, 6);
    const head = () => { c.beginPath(); c.moveTo(-118, hy - 40); c.bezierCurveTo(-120, hy - 150, 120, hy - 150, 118, hy - 40); c.bezierCurveTo(124, hy + 70, 70, hy + 132, 0, hy + 134); c.bezierCurveTo(-70, hy + 132, -124, hy + 70, -118, hy - 40); c.closePath(); };
    head(); inkFill(c, skin, 0);
    c.save(); head(); c.clip(); c.beginPath(); c.ellipse(120, hy + 20, 70, 140, 0, 0, TAU); c.fillStyle = dotPat(c, 'rgba(120,40,0,0.22)', 7, 15); c.fill(); c.restore();
    head(); inkFill(c, null, 7);
    if (L.beard === 'full') { c.beginPath(); c.moveTo(-112, hy + 10); c.bezierCurveTo(-110, hy + 150, 110, hy + 150, 112, hy + 10); c.bezierCurveTo(80, hy + 70, -80, hy + 70, -112, hy + 10); inkFill(c, L.hairCol, 6); }
    // hair
    const hc = L.hairCol;
    if (L.hair === 'spiky') { const pts = [[-124, hy - 30]]; for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; pts.push([Math.cos(a) * 150, hy - 50 + Math.sin(a) * 150 * (i % 2 ? 1.05 : 0.72)]); } pts.push([124, hy - 30], [60, hy - 70], [-20, hy - 60], [-80, hy - 80]); path(c, pts); inkFill(c, hc, 7); }
    else if (L.hair === 'curly') { c.beginPath(); for (let i = 0; i < 11; i++) { const a = Math.PI * 0.92 + i / 10 * Math.PI * 1.16, rx = Math.cos(a) * 128, ry = hy - 40 + Math.sin(a) * 120; c.moveTo(rx + 46, ry); c.arc(rx, ry, 46, 0, TAU); } c.moveTo(-140, hy + 40); c.arc(-130, hy + 40, 40, 0, TAU); c.moveTo(150, hy + 40); c.arc(130, hy + 40, 40, 0, TAU); inkFill(c, hc, 7); c.beginPath(); for (let i = 0; i < 11; i++) { const a = Math.PI * 0.92 + i / 10 * Math.PI * 1.16, rx = Math.cos(a) * 128, ry = hy - 40 + Math.sin(a) * 120; c.moveTo(rx + 40, ry); c.arc(rx, ry, 40, 0, TAU); } c.fillStyle = hc; c.fill(); }
    else if (L.hair === 'bun') { ellP(c, 0, hy - 165, 58, 50); inkFill(c, hc, 7); c.beginPath(); c.moveTo(-124, hy - 10); c.bezierCurveTo(-130, hy - 170, 130, hy - 170, 124, hy - 10); c.bezierCurveTo(90, hy - 80, 10, hy - 95, -10, hy - 70); c.bezierCurveTo(-50, hy - 100, -100, hy - 70, -124, hy - 10); inkFill(c, hc, 7); }
    else if (L.hair === 'flat') { c.beginPath(); c.moveTo(-124, hy - 20); c.bezierCurveTo(-130, hy - 168, 130, hy - 168, 124, hy - 20); c.lineTo(110, hy - 70); c.bezierCurveTo(60, hy - 95, -40, hy - 110, -110, hy - 60); c.closePath(); inkFill(c, hc, 7); }
    else if (L.hair === 'side') { c.beginPath(); c.moveTo(-126, hy - 10); c.bezierCurveTo(-136, hy - 176, 124, hy - 186, 126, hy - 20); c.bezierCurveTo(110, hy - 60, 60, hy - 112, -30, hy - 104); c.quadraticCurveTo(-80, hy - 80, -104, hy - 40); c.closePath(); inkFill(c, hc, 7); c.beginPath(); c.moveTo(-30, hy - 150); c.quadraticCurveTo(10, hy - 120, -26, hy - 104); c.lineWidth = 5; c.stroke(); }
    else if (L.hair === 'bald') { for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 120, hy - 30); c.quadraticCurveTo(sd * 140, hy + 10, sd * 116, hy + 40); c.lineTo(sd * 104, hy - 30); c.closePath(); inkFill(c, hc, 6); } c.beginPath(); c.ellipse(-50, hy - 105, 30, 12, -0.3, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill(); }
    // face
    const look = st.look2 || st.lookAt || st.gaze || X_.look || [0, 0];
    const lx = (st.lookX ?? look[0]) * 10, ly = (st.lookY ?? look[1]) * 10;
    const autoBlink = ((t * 0.9 + (st.seed || 0) * 0.37) % 3.1) > 3.0 ? 1 : 0;
    const lid = Math.max(X_.lid, st.blink ?? autoBlink);
    for (const sd of [-1, 1]) {
      const ex = sd * 48, ey = hy - 12;
      if (X_.closed) { c.beginPath(); c.arc(ex, ey + 10, 26, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 8; c.strokeStyle = pal.ink; c.stroke(); continue; }
      ellP(c, ex, ey, 32, 40); inkFill(c, pal.white, 6);
      const pr = 15 * (X_.pup || 1); ellP(c, ex + lx, ey + ly + 4, pr, pr * 1.15); c.fillStyle = pal.ink; c.fill();
      c.beginPath(); c.arc(ex + lx - pr * 0.35, ey + ly - pr * 0.3, pr * 0.32, 0, TAU); c.fillStyle = '#fff'; c.fill();
      if (lid > 0.02) { c.save(); ellP(c, ex, ey, 32, 40); c.clip(); c.fillStyle = skin; c.fillRect(ex - 40, ey - 44, 80, 84 * lid); c.beginPath(); c.moveTo(ex - 36, ey - 44 + 84 * lid); c.lineTo(ex + 36, ey - 44 + 84 * lid); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke(); c.restore(); ellP(c, ex, ey, 32, 40); inkFill(c, null, 6); }
      // brows
      const br = X_.brow + (X_.oneBrow && sd > 0 ? 0.6 : 0), tl = X_.tilt * sd;
      c.save(); c.translate(ex, ey - 62 - br * 24); c.rotate(tl * 0.35); c.beginPath(); c.moveTo(-34, 4); c.quadraticCurveTo(0, -12, 34, 4); c.lineWidth = 14; c.strokeStyle = L.beard === 'full' || L.hair === 'bald' ? shadeCol(L.hairCol, 0.7) : L.hairCol === '#d8d4cc' ? '#8a857c' : pal.ink; c.lineCap = 'round'; c.stroke(); c.restore();
    }
    if (L.glasses) { c.lineWidth = 7; c.strokeStyle = pal.ink; for (const sd of [-1, 1]) { ellP(c, sd * 48, hy - 12, 46, 46); c.stroke(); } c.beginPath(); c.moveTo(-4, hy - 16); c.lineTo(4, hy - 16); c.stroke(); }
    // nose
    c.beginPath(); c.moveTo(4, hy + 2); c.quadraticCurveTo(22, hy + 26, 0, hy + 31); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
    if (st.blush || X_.blush) { for (const sd of [-1, 1]) { ellP(c, sd * 72, hy + 40, 24, 13); c.fillStyle = 'rgba(240,90,110,0.45)'; c.fill(); } }
    // mouth
    const talk = cl(st.talk || 0), my = hy + 62;
    let mo = st.mouth || X_.mouth; if (talk > 0.05 && (mo === 'smile' || mo === 'small' || mo === 'side' || mo === 'smirk')) mo = 'talk';
    c.lineWidth = 7; c.strokeStyle = pal.ink;
    if (mo === 'smile') { c.beginPath(); c.arc(0, my - 22, 34, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    else if (mo === 'small') { c.beginPath(); c.moveTo(-16, my); c.lineTo(16, my); c.stroke(); }
    else if (mo === 'side') { c.beginPath(); c.moveTo(-6, my + 2); c.quadraticCurveTo(14, my + 6, 34, my - 8); c.stroke(); }
    else if (mo === 'smirk') { c.beginPath(); c.moveTo(-28, my); c.quadraticCurveTo(10, my + 14, 40, my - 14); c.stroke(); }
    else if (mo === 'frown') { c.beginPath(); c.arc(0, my + 30, 30, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
    else if (mo === 'wavy') { c.beginPath(); for (let i = 0; i <= 8; i++) { const xx = -36 + i * 9; i ? c.lineTo(xx, my + (i % 2 ? -7 : 7)) : c.moveTo(xx, my); } c.stroke(); }
    else if (mo === 'O') { ellP(c, 0, my + 8, 26 + talk * 4, 34 + talk * 6); inkFill(c, '#5a1414', 7); ellP(c, 0, my + 26, 14, 8); c.fillStyle = '#e86a7a'; c.fill(); }
    else if (mo === 'teeth') { rrP(c, -42, my - 18, 84, 38, 10); inkFill(c, pal.white, 7); c.beginPath(); c.moveTo(-42, my + 1); c.lineTo(42, my + 1); for (let xx = -24; xx <= 24; xx += 16) { c.moveTo(xx, my - 18); c.lineTo(xx, my + 20); } c.lineWidth = 4; c.stroke(); }
    else { // grin / talk: open D
      const open = mo === 'grin' ? 0.75 + talk * 0.25 : 0.15 + talk * 0.85, w = mo === 'grin' ? 56 : 38;
      c.beginPath(); c.moveTo(-w, my - 12); c.quadraticCurveTo(0, my - 4 + (mo === 'grin' ? 0 : 2), w, my - 12); c.quadraticCurveTo(w * 0.8, my + 10 + 50 * open, 0, my + 12 + 52 * open); c.quadraticCurveTo(-w * 0.8, my + 10 + 50 * open, -w, my - 12); c.closePath();
      inkFill(c, '#5a1414', 0); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-w, my - 16, w * 2, 14); ellP(c, 0, my + 18 + 52 * open, w * 0.6, 22); c.fillStyle = '#e86a7a'; c.fill(); c.restore();
      c.lineWidth = 7; c.stroke();
    }
    if (L.beard === 'mustache' || L.beard === 'full') { c.beginPath(); c.moveTo(0, my - 26); c.bezierCurveTo(-30, my - 44, -76, my - 30, -80, my - 4); c.bezierCurveTo(-50, my - 14, -20, my - 12, 0, my - 16); c.bezierCurveTo(20, my - 12, 50, my - 14, 80, my - 4); c.bezierCurveTo(76, my - 30, 30, my - 44, 0, my - 26); inkFill(c, L.beard === 'full' ? shadeCol(L.hairCol, 0.85) : L.hairCol, 5); }
    // hats
    if (L.hat === 'crown') { const cy0 = hy - 128; path(c, [[-92, cy0 + 20], [-100, cy0 - 70], [-50, cy0 - 20], [0, cy0 - 90], [50, cy0 - 20], [100, cy0 - 70], [92, cy0 + 20]]); inkFill(c, pal.yellow, 7); for (const xx of [-50, 0, 50]) { ellP(c, xx, cy0 + 2, 11, 11); inkFill(c, xx ? pal.red : pal.blue, 4); } }
    else if (L.hat === 'cap') { c.beginPath(); c.moveTo(-122, hy - 50); c.bezierCurveTo(-122, hy - 175, 122, hy - 175, 122, hy - 50); c.closePath(); inkFill(c, L.hatCol || pal.red, 7); c.beginPath(); c.moveTo(40, hy - 58); c.quadraticCurveTo(160, hy - 70, 200, hy - 40); c.quadraticCurveTo(140, hy - 30, 40, hy - 40); c.closePath(); inkFill(c, shadeCol(L.hatCol || pal.red, 0.8), 6); }
    // effects
    if (st.sweat || X_.sweat) { const k = st.sweat ?? 1; for (const [dx, dy, r] of [[118, -150, 1], [150, -90, 0.7]]) { const yy = hy + dy + ((t * 60 + dx) % 40) * k; c.beginPath(); c.moveTo(dx, yy - 26 * r); c.quadraticCurveTo(dx + 16 * r, yy, dx, yy + 10 * r); c.quadraticCurveTo(dx - 16 * r, yy, dx, yy - 26 * r); inkFill(c, '#9fdcff', 4); } }
    if (X_.tear) { const yy = hy + 20 + ((t * 80) % 90); ellP(c, -60, yy, 9, 14); inkFill(c, '#9fdcff', 4); }
    c.restore();
    if (X_.lines || st.lines) { const [hx, hy3] = M(0, hy - 30); HQ.marks.shock(c, hx, hy3, 200 * s, t); }
    out.head = M(0, hy); out.mouth = M(0, hy + 80); out.top = M(0, hy - 170); out.handL = M(hl[0], hl[1]); out.handR = M(hr[0], hr[1]); out.chest = M(0, -440);
    return out;
  };
  HQ.talk = (t, i0, i1) => {
    if (typeof WORDS === 'undefined' || !WORDS.length) return 0;
    for (let i = Math.max(0, i0); i <= Math.min(WORDS.length - 1, i1); i++) { const w = WORDS[i]; if (t >= w.s && t <= w.e) { const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((w.e - w.s) / 0.13)))); } }
    return 0;
  };

  // ═════════════ lettering ═════════════
  const MC = document.createElement('canvas').getContext('2d');
  const wrap = (str, font, maxW) => { MC.font = font; const out = []; let line = ''; for (const w of String(str).split(/\s+/)) { const tst = line ? line + ' ' + w : w; if (MC.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; } if (line) out.push(line); return out; };
  HQ.wrap = wrap;
  HQ.burst = (c, x, y, r, o = {}) => {
    const n = o.spikes || 14, inner = o.inner ?? 0.68, rnd = HQ.rng(o.seed || 3), pts = [];
    for (let i = 0; i < n * 2; i++) { const a = (o.rot || 0) + i / (n * 2) * TAU, rr = (i % 2 ? inner : 1) * r * (0.86 + rnd() * 0.28); pts.push([x + Math.cos(a) * rr * (o.sx || 1), y + Math.sin(a) * rr]); }
    path(c, pts); inkFill(c, o.fill || pal.yellow, o.lw ?? 8);
    return pts;
  };
  function textLines(c, lines, x, y, size, o = {}) {
    c.font = o.font || HQ.font(size); c.textAlign = 'center'; c.textBaseline = 'middle';
    const lh = size * (o.lead || 1.08), y0 = y - (lines.length - 1) * lh / 2, em = (o.em || []).map(s => s.toUpperCase());
    lines.forEach((ln, i) => {
      if (!em.length) { c.fillStyle = o.col || pal.ink; c.fillText(ln, x, y0 + i * lh); return; }
      const ws = ln.split(' '), sp = c.measureText(' ').width, wd = ws.map(w => c.measureText(w).width), tw = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
      let xx = x - tw / 2; ws.forEach((w, k) => { c.fillStyle = em.includes(w.replace(/[^\p{L}\p{N}]/gu, '')) ? pal.red : (o.col || pal.ink); c.textAlign = 'left'; c.fillText(w, xx, y0 + i * lh); xx += wd[k] + sp; });
      c.textAlign = 'center';
    });
  }
  HQ.balloon = (c, str, x, y, o = {}) => {
    const t = o.t ?? 0, t0 = o.t0 ?? -1, lt = t - t0; if (lt < 0) return null;
    const gone = o.t1 !== undefined ? cl((t - o.t1) / 0.15) : 0; if (gone >= 1) return null;
    const size = o.size || 46, kind = o.kind || 'speech', font = HQ.font(size), up = String(str).toUpperCase();
    let shown = up;
    if (o.reveal === 'type') { const n = Math.floor(lt * (o.cps || 28)); shown = up.slice(0, n); }
    const lines = wrap(up, font, o.maxW || 520); MC.font = font; const tw = Math.max(...lines.map(l => MC.measureText(l).width)), th = lines.length * size * 1.08;
    const rx = tw / 2 + size * 1.0, ry = th / 2 + size * 0.8;
    const p = o.reveal === 'type' ? cl(spr(lt, 3, 0.5) * 1.05) : spr(lt, 2.8, 0.42), sc = (0.2 + 0.8 * p) * (1 - gone * 0.6);
    const tl = o.tail;
    c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate((1 - p) * -8 * D + (o.rot || 0) * D);
    const fill = o.fill || pal.white;
    const shape = () => {
      if (kind === 'shout') { const n = 22, rnd = HQ.rng(o.seed || 9), pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, k = i % 2 ? 1.0 : 1.22 + rnd() * 0.12; pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); } path(c, pts); }
      else if (kind === 'thought') { c.beginPath(); const n = 12; for (let i = 0; i < n; i++) { const a = i / n * TAU, bx = Math.cos(a) * rx * 0.92, by = Math.sin(a) * ry * 0.9, br = Math.min(rx, ry) * 0.42; c.moveTo(bx + br, by); c.arc(bx, by, br, 0, TAU); } c.moveTo(rx * 0.95, 0); c.ellipse(0, 0, rx * 0.95, ry * 0.92, 0, 0, TAU); }
      else if (kind === 'radio') { const n = 18, pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, k = i % 2 ? 1 : 1.08; pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); } path(c, pts); }
      else ellP(c, 0, 0, rx, ry);
    };
    const tailP = () => {
      if (!tl || kind === 'thought') return;
      const dd = Math.hypot(tl[0] - x, tl[1] - y) || 1, k_ = o.tailK ?? Math.max(0.45, 1 - (o.tailGap ?? 70) / dd), tx = (tl[0] - x) / sc * k_, ty = (tl[1] - y) / sc * k_, a = Math.atan2(ty, tx), bw = Math.min(rx, ry) * 0.36, nx = -Math.sin(a), ny = Math.cos(a);
      const bx = Math.cos(a) * rx * 0.72, by = Math.sin(a) * ry * 0.72;
      c.beginPath(); c.moveTo(bx + nx * bw, by + ny * bw); c.quadraticCurveTo((bx + tx) / 2 + nx * bw * 0.2, (by + ty) / 2 + ny * bw * 0.2, tx, ty); c.lineTo(bx - nx * bw, by - ny * bw); c.closePath();
    };
    // outline pass (shape + tail), then fill pass to merge them
    c.lineWidth = 7; c.strokeStyle = pal.ink; c.lineJoin = 'round';
    if (kind === 'whisper') c.setLineDash([14, 10]);
    shape(); c.stroke(); tailP(); if (tl && kind !== 'thought') c.stroke();
    c.setLineDash([]);
    shape(); c.fillStyle = fill; c.fill(); tailP(); if (tl && kind !== 'thought') c.fill();
    if (kind === 'thought' && tl) { const tx = (tl[0] - x) / sc, ty = (tl[1] - y) / sc; for (let i = 0; i < 3; i++) { const u = 0.55 + i * 0.17, r = Math.min(rx, ry) * (0.2 - i * 0.05); ellP(c, tx * u + 0, ty * u, r, r * 0.85); inkFill(c, fill, 5); } }
    const sl = o.reveal === 'type' ? wrap(shown, font, o.maxW || 520) : lines;
    textLines(c, sl, 0, 2, size, { em: o.em, col: o.col });
    if (o.reveal === 'type' && shown.length < up.length) { /* keep box size, partial text sits at top-left */ }
    c.restore();
    return { x, y, w: rx * 2, h: ry * 2 };
  };
  HQ.box = (c, str, x, y, o = {}) => {
    const t = o.t ?? 0, t0 = o.t0 ?? -1, lt = t - t0; if (lt < 0) return null;
    const size = o.size || 40, font = HQ.font(size, 800, 'Nunito'), w = o.w || 520, lines = wrap(String(str).toUpperCase(), font, w - size * 1.2);
    const h = lines.length * size * 1.12 + size * 0.9, p = spr(lt, 3, 0.55);
    c.save(); c.translate(x, y); c.rotate((o.rot ?? -1.2) * D); c.scale(1, cl(p * 1.2, 0, 1.2));
    c.fillStyle = pal.ink; c.fillRect(8, 8, w, h); c.beginPath(); c.rect(0, 0, w, h); inkFill(c, o.fill || pal.yellowL, 6);
    c.font = font; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = pal.ink;
    lines.forEach((l, i) => c.fillText(l, size * 0.6, size * 0.48 + i * size * 1.12));
    c.restore();
    return { x, y, w, h };
  };
  function extruded(c, str, x, y, font, o) {
    c.font = font; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const dep = o.depth ?? 12;
    c.lineJoin = 'round';
    for (let k = dep; k > 0; k -= 2) { c.lineWidth = o.lw ?? 14; c.strokeStyle = pal.ink; c.strokeText(str, x + k, y + k); c.fillStyle = o.side || pal.red; c.fillText(str, x + k, y + k); }
    c.lineWidth = o.lw ?? 14; c.strokeStyle = pal.ink; c.strokeText(str, x, y);
    c.fillStyle = o.fill || pal.yellow; c.fillText(str, x, y);
    if (o.shine !== false) { c.save(); c.beginPath(); c.rect(x - 2000, y - parseFloat(font.match(/(\d+)px/)[1]) * 0.98, 4000, parseFloat(font.match(/(\d+)px/)[1]) * 0.36); c.clip(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillText(str, x, y); c.restore(); }
  }
  HQ.extruded = extruded;
  HQ.sfx = (c, word, x, y, o = {}) => {
    const t = o.t ?? 0, t0 = o.t0 ?? -1, lt = t - t0; if (lt < 0) return;
    const hold = o.hold ?? 99; if (lt > hold + 0.3) return;
    const fade = cl((lt - hold) / 0.3), size = o.size || 170, str = String(word).toUpperCase();
    const p = spr(lt, 3.2, 0.32), sh = ring(lt, 9, 7) * 10, grow = 1 + Math.min(lt, 2) * 0.03;
    c.save(); c.translate(x + sh, y - sh * 0.4); c.rotate((o.rot ?? -8) * D + ring(lt, 4, 5) * 0.12); c.scale(p * grow * (1 + fade * 0.3), p * grow * (1 + fade * 0.3)); c.globalAlpha = 1 - fade;
    if (o.burst !== false) { c.save(); c.rotate(lt * 0.4); MC.font = FA(size); const bw = MC.measureText(str).width; HQ.burst(c, 0, -size * 0.35, Math.max(bw * 0.62, size * 0.95), { spikes: o.spikes || 14, fill: o.burstCol || pal.white, seed: str.length + 3, sx: 1, lw: 8 }); c.restore(); }
    // letters
    c.font = FA(size); const chars = [...str], wd = chars.map(ch => c.measureText(ch).width), tw = wd.reduce((a, b) => a + b, 0) * 0.94;
    let xx = -tw / 2;
    chars.forEach((ch, i) => {
      const li = lt - i * 0.035, lp_ = spr(li, 3.6, 0.35), jr = (hs(i * 7 + str.length) - 0.5) * 14, jy = (hs(i * 3 + 1) - 0.5) * size * 0.12;
      c.save(); c.translate(xx + wd[i] / 2, jy); c.rotate(jr * D); c.transform(1, 0, o.skew ?? -0.12, 1, 0, 0); c.scale(lp_, lp_);
      extruded(c, ch, 0, 0, FA(size), { fill: o.fill || pal.yellow, side: o.side || pal.red, depth: size * 0.08, lw: size * 0.085 });
      c.restore(); xx += wd[i] * 0.94;
    });
    c.restore();
  };
  HQ.title = (c, lines, x, y, o = {}) => {
    const t = o.t ?? 0, t0 = o.t0 ?? -1; const size = o.size || 150, lead = o.lead || size * 1.02;
    c.save(); c.translate(x, y); c.rotate((o.rot ?? -4) * D);
    lines.forEach((ln, li) => {
      const fs = Array.isArray(o.sizes) ? o.sizes[li] : size; c.font = FA(fs); const chars = [...String(ln).toUpperCase()], wd = chars.map(ch => c.measureText(ch).width), tw = wd.reduce((a, b) => a + b, 0);
      let xx = -tw / 2; const yy = li * lead;
      chars.forEach((ch, i) => {
        const lt = t - t0 - (li * chars.length * 0.3 + i) * (o.stagger ?? 0.04); if (lt < 0) { xx += wd[i]; return; }
        const dy = (1 - spr(lt, 2.6, 0.45)) * -260, s = 0.6 + 0.4 * spr(lt, 3, 0.4), wob = Math.sin(t * 2.4 + i) * 1.5;
        c.save(); c.translate(xx + wd[i] / 2, yy + dy); c.rotate(wob * D); c.scale(s, s);
        extruded(c, ch, 0, 0, FA(fs), { fill: (o.fills && o.fills[li]) || o.fill || pal.yellow, side: o.side || pal.red, depth: fs * 0.09, lw: fs * 0.09 });
        c.restore(); xx += wd[i];
      });
    });
    c.restore();
  };

  // ═════════════ marks + props ═════════════
  HQ.marks = {
    shock(c, x, y, r, t) { c.save(); c.strokeStyle = pal.ink; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI, jit = Math.sin(t * 20 + i) * 0.06; const r0 = r * (0.95 + 0.05 * Math.sin(t * 18 + i * 2)), r1 = r0 + r * 0.32; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(x + Math.cos(a + jit) * r0, y + Math.sin(a + jit) * r0); c.lineTo(x + Math.cos(a + jit) * r1, y + Math.sin(a + jit) * r1); c.stroke(); } c.restore(); },
    zip(c, x0, y0, x1, y1, n = 4, w = 8) { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a); c.save(); c.strokeStyle = pal.ink; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 28, k = 1 - Math.abs(i - (n - 1) / 2) / n * 0.6; c.lineWidth = w; c.beginPath(); c.moveTo(x0 + nx * o, y0 + ny * o); c.lineTo(x0 + (x1 - x0) * k + nx * o, y0 + (y1 - y0) * k + ny * o); c.stroke(); } c.restore(); },
    drops(c, x, y, s, t) { for (let i = 0; i < 3; i++) { const u = ((t * 1.6 + i / 3) % 1), a = -1.2 + i * 0.55, d = 40 + u * 90; const px = x + Math.cos(a) * d * s, py = y + Math.sin(a) * d * s + u * u * 60 * s; c.save(); c.translate(px, py); c.rotate(a + Math.PI / 2); c.scale(s, s); c.globalAlpha = 1 - u * 0.8; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(13, 2, 0, 9); c.quadraticCurveTo(-13, 2, 0, -20); inkFill(c, '#9fdcff', 4); c.restore(); } },
    stars(c, x, y, r, t) { for (let i = 0; i < 4; i++) { const a = t * 3 + i / 4 * TAU; HQ.prop.star(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.35, 0.45, { fill: pal.yellow }); } },
    wobble(c, x, y, w, t) { c.save(); c.strokeStyle = pal.ink; c.lineWidth = 7; c.lineCap = 'round'; const j = Math.sin(t * 30) * 4; for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(x + sd * (w / 2 + k * 26 + j), y, 50 + k * 14, sd > 0 ? -0.6 : Math.PI - 0.6, sd > 0 ? 0.6 : Math.PI + 0.6); c.stroke(); } c.restore(); },
    zzz(c, x, y, s, t) { for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; c.save(); c.translate(x + u * 80 * s + Math.sin(u * 6) * 10, y - u * 160 * s); c.rotate(-0.2); c.globalAlpha = Math.sin(u * Math.PI); extruded(c, 'Z', 0, 0, FA(Math.round((40 + u * 50) * s)), { fill: pal.white, side: pal.blueL, depth: 4, lw: 6, shine: false }); c.restore(); } },
  };
  HQ.prop = {
    bulb(c, x, y, s = 1, o = {}) { const on = o.on ?? 1, t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s);
      if (on > 0) { c.strokeStyle = pal.ink; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.95 + i / 8 * Math.PI * 0.9, r0 = 100, r1 = 100 + (40 + 14 * Math.sin(t * 12 + i)) * on; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 - 20); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 - 20); c.stroke(); } }
      c.beginPath(); c.arc(0, -20, 72, Math.PI * 0.78, Math.PI * 2.22); c.lineTo(28, 70); c.lineTo(-28, 70); c.closePath(); inkFill(c, on > 0.5 ? pal.yellowL : '#e8e8e0', 8);
      c.beginPath(); c.arc(-26, -44, 18, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill();
      rrP(c, -30, 70, 60, 46, 8); inkFill(c, '#b8b8b8', 7); c.beginPath(); c.moveTo(-30, 86); c.lineTo(30, 86); c.moveTo(-30, 101); c.lineTo(30, 101); c.lineWidth = 5; c.stroke(); c.restore(); },
    puff(c, x, y, s, dt) { if (dt < 0 || dt > 0.8) return; const u = dt / 0.8; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = 1 - u * u; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, d = 30 + eo(u) * 110, r = 46 * (1 - u * 0.5); ellP(c, Math.cos(a) * d, Math.sin(a) * d * 0.6, r, r * 0.85); inkFill(c, pal.white, 6); } c.restore(); },
    mark(c, x, y, s, ch = '!', o = {}) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) * D); extruded(c, ch, 0, 60, FA(200), { fill: o.col || pal.red, side: pal.ink, depth: 10, lw: 14, shine: false }); c.restore(); },
    heart(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-90, -30, -50, -90, 0, -50); c.bezierCurveTo(50, -90, 90, -30, 0, 30); inkFill(c, o.fill || pal.red, 7); c.restore(); },
    star(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, r = i % 2 ? 26 : 60; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } path(c, pts); inkFill(c, o.fill || pal.yellow, 7); c.restore(); },
    coin(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); ellP(c, 8, 8, 70, 70); c.fillStyle = pal.ink; c.fill(); ellP(c, 0, 0, 70, 70); inkFill(c, pal.yellow, 7); ellP(c, 0, 0, 50, 50); inkFill(c, null, 5); c.font = FA(64); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = pal.orange; c.fillText(o.ch || '$', 0, 4); c.restore(); },
    clock(c, x, y, s, o = {}) { const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s); ellP(c, 8, 8, 110, 110); c.fillStyle = pal.ink; c.fill(); ellP(c, 0, 0, 110, 110); inkFill(c, pal.white, 9); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 86, Math.sin(a) * 86); c.lineTo(Math.cos(a) * 98, Math.sin(a) * 98); c.lineWidth = 6; c.stroke(); } const hA = (o.h ?? t * 0.5) * TAU / 12 - Math.PI / 2, mA = (o.m ?? t * 6) * TAU / 60 - Math.PI / 2; c.lineCap = 'round'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(hA) * 50, Math.sin(hA) * 50); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(mA) * 80, Math.sin(mA) * 80); c.stroke(); ellP(c, 0, 0, 10, 10); c.fillStyle = pal.red; c.fill(); c.restore(); },
    book(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) * D); rrP(c, -110, -80, 220, 160, 10); inkFill(c, o.fill || pal.red, 8); c.beginPath(); c.rect(-96, 60, 196, 18); inkFill(c, pal.white, 5); c.beginPath(); c.moveTo(-70, -30); c.lineTo(70, -30); c.moveTo(-70, 0); c.lineTo(40, 0); c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.stroke(); c.restore(); },
  };

  // ═════════════ camera + transitions ═════════════
  HQ.cam = (c, t, keys, fn) => {
    let cx = 540, cy = 960, z = 1;
    if (keys && keys.length) {
      [, cx, cy, z] = keys[0];
      for (let i = 1; i < keys.length; i++) { const [kt, kx, ky, kz] = keys[i], u = spr(t - kt, 1.3, 0.75); if (t >= kt) { cx = lp(cx, kx, u); cy = lp(cy, ky, u); z = lp(z, kz, u); } }
    }
    c.save(); c.translate(540, 960); c.scale(z, z); c.translate(-cx, -cy); fn(); c.restore();
  };
  HQ.shake = (t, times = [], amp = 14) => { let dx = 0, dy = 0; for (const tt of times) { const r = ring(t - tt, 11, 9); dx += r * amp; dy += ring(t - tt - 0.02, 13, 9) * amp * 0.6; } return [dx, dy]; };
  const SNAPS = {};
  HQ.snap = (key, fn) => {
    if (!SNAPS[key]) { const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const x = cv.getContext('2d'); fn(x); SNAPS[key] = cv; }
    return SNAPS[key];
  };
  HQ.turn = (c, t, t0, drawOld, o = {}) => {
    const dur = o.dur || 0.55, u = (t - t0) / dur;
    if (u >= 1) return false;
    const img = typeof drawOld === 'function' ? HQ.snap(o.key || ('turn' + t0.toFixed(3)), drawOld) : drawOld;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (u <= 0) { c.drawImage(img, 0, 0); c.restore(); return true; }
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    // fold line sweeps from the right edge to past the left edge, slightly slanted
    const fx = lp(1080, -260, e), slant = 160 * (1 - Math.abs(0.5 - e) * 2) + 40;
    const top = fx + slant, bot = fx - slant;
    // remaining flat part of the old page (left of the fold)
    c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(top, 0); c.lineTo(bot, 1920); c.lineTo(0, 1920); c.closePath(); c.clip(); c.drawImage(img, 0, 0);
    const gs = c.createLinearGradient(fx - 120, 0, fx, 0); gs.addColorStop(0, 'rgba(0,0,0,0)'); gs.addColorStop(1, 'rgba(0,0,0,0.25)'); c.fillStyle = gs; c.fillRect(fx - 200, 0, 220 + slant, 1920);
    c.restore();
    // shadow cast on the new page, right of the fold
    c.save(); c.beginPath(); c.moveTo(top, 0); c.lineTo(1080, 0); c.lineTo(1080, 1920); c.lineTo(bot, 1920); c.closePath(); c.clip();
    const gn = c.createLinearGradient(fx, 0, fx + 220, 0); gn.addColorStop(0, 'rgba(0,0,0,0.35)'); gn.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gn; c.fillRect(fx - slant, 0, 260 + slant * 2, 1920); c.restore();
    // the lifted flap: back of the page, mirrored across the fold, foreshortened
    const flapW = (1080 - fx) * (0.55 + 0.45 * e);
    c.save(); c.beginPath(); c.moveTo(top, 0); c.lineTo(top - flapW, 0); c.lineTo(bot - flapW, 1920); c.lineTo(bot, 1920); c.closePath();
    c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 40; c.shadowOffsetX = -20; c.fillStyle = o.back || pal.paperD; c.fill(); c.shadowColor = 'transparent';
    c.clip(); c.globalAlpha = 0.12; c.translate(top + bot - 0, 0); c.scale(-1, 1); c.drawImage(img, 0, 0); c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
    const gb = c.createLinearGradient(fx - flapW, 0, fx, 0); gb.addColorStop(0, 'rgba(255,255,255,0.0)'); gb.addColorStop(0.7, 'rgba(255,255,255,0.35)'); gb.addColorStop(1, 'rgba(0,0,0,0.18)'); c.fillStyle = gb; c.fillRect(fx - flapW - slant, 0, flapW + slant * 2, 1920);
    c.restore();
    c.beginPath(); c.moveTo(top, 0); c.lineTo(bot, 1920); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.35)'; c.stroke();
    c.restore();
    return true;
  };

  // ═════════════ captions: narration box ═════════════
  HQ.capEm = HQ.capEm || {}; HQ.capNoEm = HQ.capNoEm || {}; HQ.capBreak = HQ.capBreak || {};
  const CAPS = HQ.capStyle = { x: 64, y: 96, size: 70, maxW: 860, fill: pal.yellow, ink: pal.ink, em: pal.red, lead: 0.28, maxWords: 6 };
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const capW = w => String(w).replace(/[—–]+$/, '').toUpperCase();
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []).concat(HQ.cuts || []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || HQ.capBreak[i] || cur.length >= CAPS.maxWords) { groups.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
    // avoid 1-word leftovers by borrowing from the previous group in the same segment
    for (let k = 1; k < groups.length; k++) if (groups[k].length === 1 && groups[k - 1].length > 3 && seg(groups[k][0]) === seg(groups[k - 1][0]) && !/[.,!?;:…—]["'”’)]*$/.test(ws[groups[k - 1][groups[k - 1].length - 1]].w)) groups[k].unshift(groups[k - 1].pop());
    const out = groups.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => HQ.capEm[i]);
      if (!em.length && !HQ.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], seg: sg, show: Math.max(segStart, ws[i0].s - CAPS.lead), em };
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = CAPS.size; MC.font = HQ.font(fs); const sp = MC.measureText(' ').width + fs * 0.14;
      const wd = p.ix.map(i => MC.measureText(capW(ws[i].w)).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines;
      if (tot <= CAPS.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + MC.measureText(capW(ws[i].w)).width, 0) + sp * (L.length - 1)), mx = Math.max(...lw);
      if (mx > CAPS.maxW) fs = Math.floor(fs * CAPS.maxW / mx);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  HQ.phrases = () => (PH || (PH = buildPhrases()));
  HQ.capHide = HQ.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.35; });
  HQ.captions = (c, t) => {
    if (HQ.capHide(t)) return;
    const ph = HQ.phrases(), ws = WORDS, p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = HQ.font(fs);
    const sp = c.measureText(' ').width + fs * 0.14, lh = fs * 1.1;
    // the box grows with the words that are already showing
    let vis = [], nl = 0;
    p.lines.forEach((L, li) => { let acc = 0, v = 0; L.forEach((i, k) => { const wdt = c.measureText(capW(ws[i].w)).width + (k ? sp : 0), ta = Math.max(p.show, ws[i].s - CAPS.lead), u = ta <= 0.001 ? 1 : eo((t - ta) / 0.12); if (u > 0) { v = acc + wdt * u; if (k === 0) nl = Math.max(nl, li + u); } acc += wdt; }); vis.push(v); });
    nl = Math.max(1, nl);
    const bw = Math.max(fs * 1.4, ...vis) + fs * 0.9, bh = (nl) * lh + fs * 0.62;
    const lt = t - p.show, inP = p.show <= 0.001 ? 1 : spr(lt, 3.2, 0.6), outP = cl((t - (p.end - 0.1)) / 0.1);
    const x = CAPS.x, y = CAPS.y, rot = (p.n % 2 ? 1 : -1) * 1.1;
    c.translate(x, y); c.rotate(rot * D); c.translate(-(1 - inP) * 70, 0); c.globalAlpha = cl(inP * 2) * (1 - outP);
    c.fillStyle = pal.ink; c.fillRect(10, 10, bw, bh);
    c.beginPath(); c.rect(0, 0, bw, bh); inkFill(c, CAPS.fill, 6);
    c.textBaseline = 'middle'; c.textAlign = 'left';
    p.lines.forEach((L, li) => {
      let xx = fs * 0.45; const yy = fs * 0.31 + lh * li + lh / 2 + fs * 0.02;
      L.forEach(i => {
        const w = capW(ws[i].w), wd = c.measureText(w).width, ta = Math.max(p.show, ws[i].s - CAPS.lead), dt = t - ta;
        if (dt >= 0) {
          const s = ta <= 0.001 ? 1 : 0.55 + 0.45 * spr(dt, 4, 0.55), em = p.em.includes(i);
          c.save(); c.translate(xx + wd / 2, yy); c.scale(s, s); c.rotate(em ? -2 * D : 0);
          if (em) { c.lineWidth = fs * 0.14; c.strokeStyle = pal.ink; c.lineJoin = 'round'; c.textAlign = 'center'; c.strokeText(w, 0, 0); }
          c.fillStyle = em ? CAPS.em : CAPS.ink; c.textAlign = 'center'; c.fillText(w, 0, 0); c.restore();
        }
        xx += wd + sp;
      });
    });
    c.restore();
  };
})();
