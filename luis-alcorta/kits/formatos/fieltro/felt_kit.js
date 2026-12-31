/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ felt_kit.js · format "fieltro" · FELT BOARD kit (window.FT) ═══════════════════════
// Felt as reusable, pure-of-t drawing functions. Draw on K. Every function draws in the ctx's CURRENT coordinates
// (scene space inside draw(), screen space inside back()/top()). Textures (wool fibres) are built once and cached.
//
// ── LOOK ── a felt board filling the frame; every piece is cut felt: soft wool texture, fuzzy fibres on the edges, a little
//    thickness (darker underside), a soft shadow, and VISIBLE STITCHES in embroidery floss along the edges (running or
//    blanket stitch). Buttons with crossed thread, button eyes, felt cheeks, stitched smiles. Plush characters bounce and
//    squash; pieces are pressed onto the board. Captions are felt letters stuck on a stitched felt strip. Transitions are a
//    felt disc with a blanket-stitched edge that grows over the frame.
//
// ── TIME ── pieces take `age` = t - t0 (FT.stick(age) presses a piece onto the board: from above, bigger, then squash and
//    settle). Characters take `t` for their idle bounce and blinks.
//
// ── BOARD (screen space, in back(T, K, t)) ──
//    FT.board(K, t, o)              the felt board. o: { col: '#7fb8c9', border: true (stitched frame), vignette: true }
//
// ── FELT PIECES (scene space) ──
//    FT.felt(K, pts, col, o)        ANY shape [[x, y], ...] as cut felt. o: { stitch: col|null, style: 'run'|'blanket'|null,
//                                   inset: 12, fuzz: 1, shadow: 1, depth: 4, key (cache id for static shapes) }
//    FT.circle(K, x, y, r, col, o) · FT.oval(K, x, y, rx, ry, col, o) · FT.rrect(K, x, y, w, h, r, col, o) (x, y = centre)
//    FT.button(K, x, y, r, col, o)  a 4-hole button with crossed thread (o: { thread, holes: 4|2 })
//    FT.stitch(K, pts, col, p, o)   a running stitch on top of felt (mouths, details, dashed paths); p = draw-in 0..1
//    FT.stick(age, o)               { dy, s, sx, sy, a, sh } for a piece being pressed onto the board (use with FT.at)
//    FT.at(K, x, y, st, fn)         draw fn() at x, y with a stick/bounce state { dy, s, sx, sy, rot, a }
//    FT.bounce(t, seed, amt = 1)    { dy, sx, sy, rot } plush idle bounce
//
// ── CHARACTERS (scene space, base centre at x, y) ──
//    FT.critter(K, x, y, s, st)     a plush creature ~360 px tall at s = 1. st: { t, kind: 'blob'|'bear'|'cat'|'bunny'|'owl'|'germ',
//                                   col, belly, mood: 'happy'|'angry'|'scared'|'wow'|'sleep', arms: 'down'|'up'|'flex'|'wave',
//                                   look: -1..1, blink, seed, eye: 'button'|'stitch' }  returns { top, handL, handR, face }
//    FT.doll(K, x, y, s, st)        a felt doll (person) ~520 px tall. st: { t, dress, skin, hair, hairStyle: 'bob'|'pigtails'|'short',
//                                   arms, mood, seed }
//
// ── SCENERY & PROPS (scene space) ──
//    FT.hill(K, y, col, o) (o: { amp, seed, stitch }) · FT.sun(K, x, y, r, t, o) · FT.cloud(K, x, y, s, o) · FT.moon(K, x, y, r, o)
//    FT.tree(K, x, y, s, o) · FT.house(K, x, y, s, o) · FT.flower(K, x, y, s, col, o) · FT.heart(K, x, y, s, col, o)
//    FT.star(K, x, y, s, col, o) · FT.drop(K, x, y, s, col, o) · FT.cup(K, x, y, s, o) (glass of water, o: { level })
//    FT.bed(K, x, y, s, o) · FT.shield(K, x, y, s, col, o) · FT.tag(K, x, y, str, o) a felt tag with felt letters
//    FT.word(K, str, x, y, size, col, o) felt letters (cached), o: { align, rot }
//
// ── TRANSITION ── FT.disc(K, t, tCut, o) a felt disc with a blanket-stitched edge grows from o.from to cover the frame by
//    tCut and shrinks into o.to after it. Call it in the top() of BOTH scenes around the cut. o: { col, from, to, in: 0.4, out: 0.45 }
//
// ── CAPTIONS ── FT.captions(K, t, o) in every scene's top(): the engine's phrases (PHRASES / captions.emphasize / swaps are
//    respected) as felt letters pressed one word at a time onto a stitched felt strip; the key word in the accent felt.
//    Overrides: FT.capStyle = { y: 300, size: 88, maxW: 840, strip, ink, em }; FT.capHide(t) (default: last 0.25 s).
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const FT = window.FT = {};
  // ── shared helpers (pure, deterministic) ──
  const D = Math.PI / 180, TAU = Math.PI * 2, BW = 1080, BH = 1920;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const ios = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const ob = x => { x = cl(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const sprg = (dt, f = 2.4, z = 0.42) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const wob = (dt, f = 3, k = 6) => dt <= 0 ? 0 : Math.exp(-k * dt) * Math.sin(TAU * f * dt);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const hex = c => { c = String(c).replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgba = (c, a = 1) => { if (String(c).startsWith('rgb')) return c; const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
  const toHex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const shade = (c, k) => { const [r, g, b] = hex(c); return k <= 1 ? toHex(r * k, g * k, b * k) : toHex(r + (255 - r) * (k - 1), g + (255 - g) * (k - 1), b + (255 - b) * (k - 1)); };
  const mix = (a, b, f) => { const A = hex(a), B = hex(b); return toHex(lp(A[0], B[0], f), lp(A[1], B[1], f), lp(A[2], B[2], f)); };
  const prog = (t, t0, d, e = oc) => e(cl((t - t0) / Math.max(1e-4, d)));
  const pathPts = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); };
  const rrect = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const polyLen = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  const partial = (pts, p) => { if (p >= 1) return pts.slice(); const L = polyLen(pts) * cl(p), out = [pts[0]]; let acc = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= L) { const f = d ? (L - acc) / d : 0; out.push([lp(pts[i - 1][0], pts[i][0], f), lp(pts[i - 1][1], pts[i][1], f)]); return out; } acc += d; out.push(pts[i]); } return out; };
  const circlePts = (cx, cy, rx, ry, n = 48, a0 = 0) => { const o = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
  // SVG-like path → points: [['M',x,y],['L',x,y],['Q',cx,cy,x,y],['C',c1x,c1y,c2x,c2y,x,y]]
  const pathOf = (cmds, step = 14) => { const o = []; let px = 0, py = 0; for (const c of cmds) { if (c[0] === 'M' || c[0] === 'L') { px = c[1]; py = c[2]; o.push([px, py]); } else if (c[0] === 'Q') { const n = Math.max(4, Math.ceil(Math.hypot(c[3] - px, c[4] - py) / step)); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; o.push([v * v * px + 2 * v * u * c[1] + u * u * c[3], v * v * py + 2 * v * u * c[2] + u * u * c[4]]); } px = c[3]; py = c[4]; } else if (c[0] === 'C') { const n = Math.max(6, Math.ceil(Math.hypot(c[5] - px, c[6] - py) / step)); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; o.push([v * v * v * px + 3 * v * v * u * c[1] + 3 * v * u * u * c[3] + u * u * u * c[5], v * v * v * py + 3 * v * v * u * c[2] + 3 * v * u * u * c[4] + u * u * u * c[6]]); } px = c[5]; py = c[6]; } } return o; };

  // ── captions: the engine's phrases (PHRASES / captions.emphasize / swaps), laid out in lines for a given font ──
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/["“”]/g, '').replace(/[—–]+$/, ''); };
  const capCache = {};
  function capLayout(key, FNT, CAPS, maxLines = 2) {
    if (capCache[key]) return capCache[key];
    const m = mk(4, 4).getContext('2d'), out = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { out.push(null); continue; }
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW; let lines, ws, sp;
      for (let k = 0; k < 7; k++) {
        m.font = FNT(size); const tr = CAPS.upper ? (s => s.toUpperCase()) : (s => s);
        ws = idx.map(i => m.measureText(tr(capWord(i, ph))).width + (CAPS.ls || 0) * tr(capWord(i, ph)).length); sp = size * (CAPS.space || 0.28);
        lines = [[]]; let lw = 0;
        idx.forEach((i, j) => { const L = lines[lines.length - 1], add = (L.length ? sp : 0) + ws[j]; if (lw + add > maxW && L.length) { lines.push([j]); lw = ws[j]; } else { L.push(j); lw += add; } });
        if (lines.length <= maxLines && Math.max(...ws) <= maxW) break; size = Math.round(size * 0.88);
      }
      const lineW = lines.map(L => L.reduce((a, j, k) => a + ws[j] + (k ? sp : 0), 0));
      out.push({ ph, idx, ws, sp, lines, lineW, size, em: new Set(ph.em || []) });
    }
    if (out.length) capCache[key] = out;
    return out;
  }
  function capNow(L, t, lead) {
    let k = -1;
    for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - lead) && t < it.ph.end + 0.08) k = i; }
    return k < 0 ? null : L[k];
  }
  const durEnd = () => (typeof DUR_END === 'function' ? DUR_END() : 999);
  const capText = (it, j, upper) => { const s = capWord(it.idx[j], it.ph); return upper ? s.toUpperCase() : s; };

  // ═════════════ palette (felt colours) ═════════════
  const pal = FT.pal = {
    board: '#7fb8c9', ink: '#3b2f3a', accent: '#e2463f', cream: '#f6ecd9', white: '#f7f3ea',
    red: '#e2463f', coral: '#f0866b', orange: '#f29a3d', yellow: '#f6c844', lime: '#b5d35a', green: '#5cae5e', forest: '#3d7f4f',
    teal: '#3aa6a0', sky: '#7fc0e3', blue: '#3f72c4', navy: '#2e3e6e', purple: '#8a62c0', pink: '#f29bb8', brown: '#9a6542',
    tan: '#d9b48a', grey: '#a8a6a2', black: '#2b2830', skin: '#f3c9a6', hair: '#6b3d2a', floss: '#fff7e8',
  };
  FT.shade = shade; FT.mix = mix; FT.rgba = rgba; FT.prog = prog;

  // ═════════════ wool texture ═════════════
  let TEX = null;
  function tex() {
    if (TEX) return TEX; const S = 256, cv = mk(S, S), x = cv.getContext('2d'), R = prng(5);
    x.fillStyle = '#808080'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 5200; i++) {
      const px = R() * S, py = R() * S, an = R() * TAU, l = 3 + R() * 9, light = R() < 0.5;
      x.strokeStyle = light ? `rgba(200,200,200,${0.18 + R() * 0.25})` : `rgba(40,40,40,${0.12 + R() * 0.22})`; x.lineWidth = 0.6 + R() * 0.7;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (Math.abs(px + ox - S / 2) > S * 0.75 || Math.abs(py + oy - S / 2) > S * 0.75) continue; x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + Math.cos(an + 0.8) * l * 0.6, py + oy + Math.sin(an + 0.8) * l * 0.6, px + ox + Math.cos(an) * l, py + oy + Math.sin(an) * l); x.stroke(); }
    }
    TEX = cv; return cv;
  }
  const patCache = new WeakMap();
  const pattern = c => { let p = patCache.get(c); if (!p) { p = c.createPattern(tex(), 'repeat'); patCache.set(c, p); } return p; };

  // ═════════════ geometry helpers ═════════════
  const area = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  function offsetPoly(pts, d) {   // d > 0 = inward
    const s = area(pts) > 0 ? 1 : -1, n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
      let n1x = -(b[1] - a[1]), n1y = b[0] - a[0], n2x = -(c[1] - b[1]), n2y = c[0] - b[0];
      const l1 = Math.hypot(n1x, n1y) || 1, l2 = Math.hypot(n2x, n2y) || 1; n1x /= l1; n1y /= l1; n2x /= l2; n2y /= l2;
      let nx = n1x + n2x, ny = n1y + n2y; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const k = Math.min(2.2, 1 / Math.max(0.35, (nx * n1x + ny * n1y)));
      out.push([b[0] + nx * d * k * s, b[1] + ny * d * k * s]);
    }
    return out;
  }
  const bbox = pts => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return [x0, y0, x1, y1]; };
  const rrPts = (x, y, w, h, r, n = 6) => { r = Math.min(r, w / 2, h / 2); const o = [], cs = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]; for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = (a0 + i / n * 90) * D; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
  const tr = (pts, x, y, s = 1, rot = 0) => { const cs = Math.cos(rot * D), sn = Math.sin(rot * D); return pts.map(p => [x + (p[0] * cs - p[1] * sn) * s, y + (p[0] * sn + p[1] * cs) * s]); };
  FT.rrPts = rrPts; FT.offset = offsetPoly;

  // ═════════════ thread on felt ═════════════
  function thread(c, segs, col, lw = 3.4) {
    if (!segs.length) return; c.save(); c.lineCap = 'round';
    const go = (dx, dy, cut = 0) => { c.beginPath(); for (const s of segs) { const ex = (s[2] - s[0]) * cut, ey = (s[3] - s[1]) * cut; c.moveTo(s[0] + ex + dx, s[1] + ey + dy); c.lineTo(s[2] - ex + dx, s[3] - ey + dy); } c.stroke(); };
    c.strokeStyle = 'rgba(30,20,20,0.3)'; c.lineWidth = lw * 1.1; go(0.8, 1.4);
    c.strokeStyle = shade(col, 0.78); c.lineWidth = lw; go(0, 0);
    c.strokeStyle = col; c.lineWidth = lw * 0.62; go(-0.3, -0.4);
    c.fillStyle = 'rgba(20,10,10,0.35)'; for (const s of segs) { c.beginPath(); c.arc(s[0], s[1], lw * 0.32, 0, TAU); c.arc(s[2], s[3], lw * 0.32, 0, TAU); c.fill(); }
    c.restore();
  }
  function dashes(pts, len, gap, closed = true, p = 1) {
    const P = closed ? [...pts, pts[0]] : pts, acc = [0]; for (let i = 1; i < P.length; i++) acc.push(acc[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = acc[acc.length - 1] * cl(p), at = s => { let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const d = acc[i] - acc[i - 1] || 1, f = (s - acc[i - 1]) / d; return [lp(P[i - 1][0], P[i][0], f), lp(P[i - 1][1], P[i][1], f)]; };
    const out = []; for (let s = gap * 0.5; s < L; s += len + gap) { const a = at(s), b = at(Math.min(L, s + len)); out.push([a[0], a[1], b[0], b[1]]); }
    return out;
  }
  FT.stitch = (c, pts, col = pal.floss, p = 1, o = {}) => { if (p <= 0) return; thread(c, dashes(pts, o.len || 14, o.gap || 9, !!o.closed, p), col, o.lw || 3.4); };

  // ═════════════ the felt piece ═════════════
  const fuzzCache = new Map();
  function fuzz(c, pts, col, amt, seed) {
    if (amt <= 0) return; const s = area(pts) > 0 ? 1 : -1, segsA = [], segsB = []; let k = seed || 1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / (L || 1) * -s, ny = (b[0] - a[0]) / (L || 1) * -s;
      for (let d = 0; d < L; d += 4.5) {
        k++; const f = d / L, px = lp(a[0], b[0], f), py = lp(a[1], b[1], f), r1 = hs(k * 1.37), r2 = hs(k * 2.71), len = (1.2 + r1 * 3.6) * amt, tj = (r2 - 0.5) * 4;
        (r1 > 0.5 ? segsA : segsB).push([px - nx, py - ny, px + nx * len + (b[0] - a[0]) / (L || 1) * tj, py + ny * len + (b[1] - a[1]) / (L || 1) * tj]);
      }
    }
    c.save(); c.lineCap = 'round'; c.lineWidth = 1.1;
    const go = (segs, colr) => { c.strokeStyle = colr; c.beginPath(); for (const q of segs) { c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); } c.stroke(); };
    go(segsA, rgba(shade(col, 1.12), 0.75)); go(segsB, rgba(shade(col, 0.86), 0.7)); c.restore();
  }
  FT.felt = (c, pts, col, o = {}) => {
    if (!pts || pts.length < 3) return;
    const depth = o.depth ?? 4, sh = o.shadow ?? 1, [x0, y0, x1, y1] = bbox(pts);
    c.save(); if (o.a != null) c.globalAlpha *= o.a;
    if (sh) { c.save(); c.shadowColor = `rgba(25,25,40,${0.3 * sh})`; c.shadowBlur = 18; c.shadowOffsetX = 5; c.shadowOffsetY = 10; pathPts(c, pts); c.fillStyle = shade(col, 0.6); c.fill(); c.restore(); }
    if (depth) { c.save(); c.translate(depth * 0.5, depth); pathPts(c, pts); c.fillStyle = shade(col, 0.7); c.fill(); c.restore(); }
    pathPts(c, pts); c.fillStyle = col; c.fill();
    c.save(); pathPts(c, pts); c.clip();
    c.globalCompositeOperation = 'overlay'; c.globalAlpha *= 0.55; c.fillStyle = pattern(c); c.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = o.a ?? 1;
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,20,40,0.1)');
    c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.restore();
    fuzz(c, pts, col, o.fuzz ?? 1, o.seed || Math.round(x0 * 7 + y0 * 3));
    if (o.stitch && o.style !== null) {
      const ins = offsetPoly(pts, o.inset ?? 11);
      if (o.style === 'blanket') { const segs = dashes(ins, 0.01, 13, true); const out = offsetPoly(pts, 1.5), sg = []; for (let i = 0; i < segs.length; i++) { const p = [segs[i][0], segs[i][1]]; let best = out[0], bd = 1e9; for (const q of out) { const dd = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (dd < bd) { bd = dd; best = q; } } sg.push([p[0], p[1], best[0], best[1]]); } thread(c, sg, o.stitch, o.lw || 3.2); thread(c, dashes(offsetPoly(pts, 2.5), 13, 0.5, true), o.stitch, (o.lw || 3.2) * 0.8); }
      else thread(c, dashes(ins, o.len || 13, o.gap || 8, true, o.sp ?? 1), o.stitch, o.lw || 3.4);
    }
    c.restore();
  };
  FT.circle = (c, x, y, r, col, o = {}) => FT.felt(c, circlePts(x, y, r, r, Math.max(18, Math.round(r / 3))), col, o);
  FT.oval = (c, x, y, rx, ry, col, o = {}) => FT.felt(c, tr(circlePts(0, 0, rx, ry, Math.max(20, Math.round((rx + ry) / 5))), x, y, 1, o.rot || 0), col, o);
  FT.rrect = (c, x, y, w, h, r, col, o = {}) => FT.felt(c, tr(rrPts(-w / 2, -h / 2, w, h, r), x, y, 1, o.rot || 0), col, o);
  FT.button = (c, x, y, r, col = pal.red, o = {}) => {
    c.save(); c.shadowColor = 'rgba(20,20,30,0.35)'; c.shadowBlur = 6; c.shadowOffsetX = 2; c.shadowOffsetY = 4;
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, shade(col, 1.35)); g.addColorStop(1, shade(col, 0.75));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = shade(col, 0.6); c.lineWidth = Math.max(1, r * 0.1); c.beginPath(); c.arc(x, y, r * 0.78, 0, TAU); c.stroke();
    const hd = r * 0.3, hr = Math.max(1.2, r * 0.13), holes = o.holes === 2 ? [[-hd, 0], [hd, 0]] : [[-hd, -hd], [hd, -hd], [hd, hd], [-hd, hd]];
    c.fillStyle = shade(col, 0.4); for (const h of holes) { c.beginPath(); c.arc(x + h[0], y + h[1], hr, 0, TAU); c.fill(); }
    if (o.thread !== false) thread(c, holes.length === 4 ? [[x - hd, y - hd, x + hd, y + hd], [x + hd, y - hd, x - hd, y + hd]] : [[x - hd, y, x + hd, y]], o.thread || pal.floss, Math.max(1.5, r * 0.16));
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(x - r * 0.42, y - r * 0.45, r * 0.2, r * 0.12, -0.6, 0, TAU); c.fill();
    c.restore();
  };

  // ═════════════ motion ═════════════
  FT.stick = (age, o = {}) => {
    if (age < 0) return { a: 0, dy: -40, s: 1.2, sx: 1, sy: 1, sh: 2 };
    const d = o.dur || 0.28; if (age < d) { const u = oc(age / d); return { a: cl(age / 0.08), dy: -40 * (1 - u), s: lp(1.18, 1, u), sx: 1, sy: 1, sh: lp(2, 1, u) }; }
    const w = wob(age - d, 3.2, 8) * 0.07; return { a: 1, dy: 0, s: 1, sx: 1 + w, sy: 1 - w, sh: 1 };
  };
  FT.bounce = (t, seed = 0, amt = 1) => { const ph = t * 2.6 + seed * 1.7, b = Math.abs(Math.sin(ph)); return { dy: -b * 14 * amt, sx: 1 + (1 - b) * 0.03 * amt, sy: 1 - (1 - b) * 0.03 * amt, rot: Math.sin(ph * 0.5) * 2 * amt }; };
  FT.at = (c, x, y, st, fn) => { if (st && st.a === 0) return; c.save(); c.translate(x, y + (st && st.dy || 0)); if (st && st.rot) c.rotate(st.rot * D); const s = (st && st.s) || 1; c.scale(s * ((st && st.sx) || 1), s * ((st && st.sy) || 1)); if (st && st.a != null) c.globalAlpha *= st.a; fn(); c.restore(); };

  // ═════════════ faces ═════════════
  function eyes(c, x, y, gap, r, st, kind) {
    const t = st.t || 0, bl = st.blink ?? ((t + (st.seed || 0) * 0.7) % 3.4 < 0.13 ? 1 : 0), lk = (st.look || 0) * r * 0.35, mood = st.mood || 'happy';
    for (const sx of [-1, 1]) {
      const ex = x + sx * gap, ey = y;
      if (mood === 'sleep' || bl) { thread(c, [[ex - r, ey, ex - r * 0.3, ey + r * 0.35], [ex - r * 0.3, ey + r * 0.35, ex + r * 0.3, ey + r * 0.35], [ex + r * 0.3, ey + r * 0.35, ex + r, ey]], pal.black, 4); continue; }
      if (st.eye === 'stitch') { thread(c, [[ex - r * 0.6, ey - r * 0.6, ex + r * 0.6, ey + r * 0.6], [ex + r * 0.6, ey - r * 0.6, ex - r * 0.6, ey + r * 0.6]], pal.black, 4.2); continue; }
      if (mood === 'wow' || mood === 'scared') { FT.circle(c, ex, ey, r * 1.35, pal.white, { depth: 2, shadow: 0.4, fuzz: 0.6 }); }
      FT.button(c, ex + lk, ey, r, pal.black, { thread: false, holes: 2 });
    }
    if (mood === 'angry') thread(c, [[x - gap - r * 1.1, y - r * 1.9, x - gap + r * 0.9, y - r * 1.2], [x + gap + r * 1.1, y - r * 1.9, x + gap - r * 0.9, y - r * 1.2]], pal.black, 5);
    if (mood === 'scared') thread(c, [[x - gap - r, y - r * 1.5, x - gap + r, y - r * 2.1], [x + gap + r, y - r * 1.5, x + gap - r, y - r * 2.1]], pal.black, 4);
  }
  function mouth(c, x, y, w, st) {
    const m = st.mood || 'happy';
    if (m === 'wow') { FT.oval(c, x, y + 4, w * 0.32, w * 0.4, '#7a2b35', { depth: 2, shadow: 0.3, fuzz: 0.5 }); return; }
    if (m === 'angry') { thread(c, [[x - w * 0.5, y + 6, x - w * 0.17, y - 4], [x - w * 0.17, y - 4, x + w * 0.17, y + 6], [x + w * 0.17, y + 6, x + w * 0.5, y - 4]], pal.black, 4.5); return; }
    if (m === 'scared') { const pts = []; for (let i = 0; i <= 6; i++) pts.push([x - w * 0.5 + i / 6 * w, y + (i % 2 ? -6 : 6)]); thread(c, pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1]]), pal.black, 4); return; }
    const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.12 + i / 8 * 0.76); pts.push([x + Math.cos(a) * w * 0.55, y - w * 0.25 + Math.sin(a) * w * (m === 'sleep' ? 0.12 : 0.5)]); }
    thread(c, pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1]]), pal.black, 4.2);
  }

  // ═════════════ characters ═════════════
  FT.critter = (c, x, y, s = 1, st = {}) => {
    const t = st.t || 0, kind = st.kind || 'blob', col = st.col || (kind === 'germ' ? pal.lime : kind === 'bear' ? pal.brown : kind === 'cat' ? pal.orange : kind === 'bunny' ? pal.white : kind === 'owl' ? pal.purple : pal.teal);
    const belly = st.belly || shade(col, 1.35), b = st.bounce === false ? { dy: 0, sx: 1, sy: 1, rot: 0 } : FT.bounce(t, st.seed || 0, st.bob ?? 1), mood = st.mood || (kind === 'germ' ? 'angry' : 'happy');
    const S = Object.assign({}, st, { mood });
    c.save(); c.translate(x, y + b.dy * s); c.rotate(b.rot * D); c.scale(s * b.sx * (st.flip ? -1 : 1), s * b.sy);
    const stitch = st.stitch || pal.floss, arms = st.arms || 'down';
    // behind the body: ears, spikes, arms
    if (kind === 'bear') for (const sx of [-1, 1]) { FT.circle(c, sx * 108, -300, 50, col, { stitch, inset: 9 }); FT.circle(c, sx * 108, -300, 26, belly, { shadow: 0.3, depth: 2 }); }
    if (kind === 'cat') for (const sx of [-1, 1]) FT.felt(c, [[sx * 50, -290], [sx * 150, -265], [sx * 128, -400]], col, { stitch, inset: 10 });
    if (kind === 'bunny') for (const sx of [-1, 1]) { FT.oval(c, sx * 62, -390, 34, 100, col, { rot: sx * 9, stitch, inset: 10 }); FT.oval(c, sx * 62, -385, 15, 70, pal.pink, { rot: sx * 9, shadow: 0.3, depth: 2 }); }
    if (kind === 'owl') for (const sx of [-1, 1]) FT.felt(c, [[sx * 60, -310], [sx * 140, -290], [sx * 130, -370]], shade(col, 0.85), { stitch, inset: 9 });
    if (kind === 'germ') for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + i / 11 * TAU + Math.sin(t * 3 + i) * 0.08, r0 = 150, r1 = 200; const px = Math.cos(a) * r1, py = -170 + Math.sin(a) * r1 * 1.05; FT.felt(c, [[Math.cos(a - 0.1) * r0, -170 + Math.sin(a - 0.1) * r0], [Math.cos(a + 0.1) * r0, -170 + Math.sin(a + 0.1) * r0], [px, py]], shade(col, 0.8), { shadow: 0.5, depth: 2, fuzz: 0.6 }); FT.circle(c, px, py, 20, st.knob || pal.purple, { depth: 2, shadow: 0.5 }); }
    const armPose = sx => arms === 'up' || (arms === 'wave' && sx > 0) ? [-58 + (arms === 'wave' ? Math.sin(t * 9) * 16 : 0), -255] : arms === 'flex' ? [-40, -215] : [55, -160];
    const arm = sx => { const [ang, ay] = armPose(sx), rot = sx > 0 ? ang : 180 - ang; FT.at(c, sx * 128, ay, { rot }, () => { FT.rrect(c, 46, 0, 110, 52, 26, shade(col, 0.92), { stitch, inset: 9 }); if (arms === 'flex') FT.circle(c, 70, -26, 32, shade(col, 0.96), { depth: 2, shadow: 0.4 }); }); };
    // feet + body + arms (in front) + belly
    for (const sx of [-1, 1]) FT.oval(c, sx * 62, -12, 48, 26, shade(col, 0.78), { stitch, inset: 8 });
    FT.oval(c, 0, -175, 152, 168, col, { stitch, style: st.style || 'run', inset: 12, key: 'b' + kind });
    arm(-1); arm(1);
    if (kind !== 'germ') FT.oval(c, 0, -120, 88, 78, belly, { stitch: shade(belly, 0.75), inset: 9, depth: 2, shadow: 0.35 });
    if (kind === 'owl') FT.felt(c, [[-16, -170], [16, -170], [0, -140]], pal.orange, { depth: 2, shadow: 0.4 });
    if (kind === 'germ') for (const [px, py, r] of [[-70, -90, 18], [80, -110, 14], [40, -60, 10]]) FT.circle(c, px, py, r, shade(col, 0.85), { depth: 1, shadow: 0.2, fuzz: 0.5 });
    // face
    if (mood !== 'sleep') for (const sx of [-1, 1]) FT.circle(c, sx * 88, -188, 17, pal.pink, { depth: 1, shadow: 0.2, fuzz: 0.6 });
    eyes(c, 0, kind === 'owl' ? -228 : -222, 50, 19, S, kind);
    if (kind === 'owl') { for (const sx of [-1, 1]) FT.circle(c, sx * 50, -228, 40, pal.cream, { depth: 2, shadow: 0.3 }); eyes(c, 0, -228, 50, 19, S, kind); }
    if (kind === 'bear' || kind === 'cat' || kind === 'bunny') FT.oval(c, 0, -190, 16, 11, pal.black, { depth: 1, shadow: 0.2, fuzz: 0.4 });
    mouth(c, 0, kind === 'owl' ? -120 : -165, 56, S);
    if (mood === 'sleep') FT.word(c, 'z', 150, -300 - (t * 30) % 40, 60, pal.white, {});
    c.restore();
    return { top: [x, y - 400 * s], face: [x, y - 210 * s], handL: [x - 200 * s, y - 200 * s], handR: [x + 200 * s, y - 200 * s] };
  };
  FT.doll = (c, x, y, s = 1, st = {}) => {
    const t = st.t || 0, b = st.bounce === false ? { dy: 0, sx: 1, sy: 1, rot: 0 } : FT.bounce(t, st.seed || 0, (st.bob ?? 1) * 0.6), dress = st.dress || pal.red, skin = st.skin || pal.skin, hair = st.hair || pal.hair, stitch = st.stitch || pal.floss;
    c.save(); c.translate(x, y + b.dy * s); c.rotate(b.rot * D); c.scale(s * b.sx, s * b.sy);
    const arms = st.arms || 'down', A = { down: [100, 80], up: [-125, -55], wave: [100, -60 + Math.sin(t * 9) * 16], hips: [140, 40], hold: [150, 30], cheer: [-140, -40] }[arms] || [100, 80];
    if (st.hairStyle === 'pigtails') for (const sx of [-1, 1]) { FT.circle(c, sx * 98, -430, 42, hair, { stitch: shade(hair, 1.4), inset: 8 }); FT.circle(c, sx * 70, -446, 14, pal.pink, { depth: 2, shadow: 0.3 }); }
    for (const sx of [-1, 1]) { FT.rrect(c, sx * 30, -66, 34, 120, 14, pal.navy, { depth: 3 }); FT.oval(c, sx * 36, -8, 34, 18, pal.black, { depth: 2 }); }
    const arm = (sx, a) => FT.at(c, sx * 60, -318, { rot: a }, () => { FT.rrect(c, 66, 0, 132, 40, 20, shade(dress, 0.9), { stitch, inset: 8 }); FT.circle(c, 140, 0, 22, skin, { depth: 2, shadow: 0.4 }); });
    arm(-1, A[0]); arm(1, A[1]);
    FT.felt(c, [[-56, -350], [56, -350], [110, -110], [-110, -110]], dress, { stitch, inset: 12, key: 'dress' });
    FT.stitch(c, [[-100, -140], [100, -140]], stitch, 1, {});
    FT.button(c, 0, -300, 11, pal.yellow); FT.button(c, 0, -255, 11, pal.yellow);
    FT.rrect(c, 0, -368, 40, 30, 8, skin, { depth: 2, shadow: 0.4 });
    if (st.hairStyle === 'bob') FT.felt(c, tr(rrPts(-96, -470, 192, 150, 60), 0, 0), hair, { stitch: shade(hair, 1.4), inset: 10 });
    FT.circle(c, 0, -440, 80, skin, { stitch: shade(skin, 0.8), inset: 9 });
    const cap = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * (1.0 + i / 18); cap.push([Math.cos(a) * 86, -444 + Math.sin(a) * 88]); } cap.push([60, -470], [20, -455], [-30, -470], [-70, -455]);
    FT.felt(c, cap, hair, { stitch: shade(hair, 1.4), inset: 10 });
    for (const sx of [-1, 1]) FT.circle(c, sx * 48, -408, 13, pal.pink, { depth: 1, shadow: 0.2, fuzz: 0.5 });
    eyes(c, 0, -432, 30, 11, st, 'doll'); mouth(c, 0, -400, 34, st);
    c.restore();
    return { top: [x, y - 540 * s], face: [x, y - 440 * s] };
  };

  // ═════════════ scenery & props ═════════════
  FT.hill = (c, y, col, o = {}) => { const pts = [], amp = o.amp ?? 40, sd = o.seed || 1; for (let x = -80; x <= 1160; x += 40) pts.push([x, y + Math.sin(x * 0.006 + sd) * amp + Math.sin(x * 0.017 + sd * 2) * amp * 0.3]); pts.push([1160, y + 1100], [-80, y + 1100]); FT.felt(c, pts, col, { stitch: o.stitch ?? shade(col, 1.45), inset: 14, key: o.key }); };
  FT.sun = (c, x, y, r, t = 0, o = {}) => { const rot = t * (o.spin ?? 10) * D; for (let i = 0; i < 10; i++) { const a = rot + i / 10 * TAU; FT.felt(c, [[x + Math.cos(a - 0.17) * r * 1.05, y + Math.sin(a - 0.17) * r * 1.05], [x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55], [x + Math.cos(a + 0.17) * r * 1.05, y + Math.sin(a + 0.17) * r * 1.05]], o.ray || pal.orange, { shadow: 0.6, depth: 2 }); } FT.circle(c, x, y, r, o.col || pal.yellow, { stitch: pal.orange, inset: 10 }); if (o.face !== false) { eyes(c, x, y - r * 0.1, r * 0.3, r * 0.1, { t, mood: 'happy', seed: 3 }); mouth(c, x, y + r * 0.25, r * 0.4, { mood: 'happy' }); } };
  FT.cloud = (c, x, y, s = 1, o = {}) => { const pts = pathOf([['M', -150, 0], ['Q', -195, -10, -165, -62], ['Q', -150, -112, -90, -96], ['Q', -60, -162, 12, -142], ['Q', 72, -152, 92, -92], ['Q', 162, -102, 166, -40], ['Q', 176, 0, 140, 0], ['L', -150, 0]], 18); FT.felt(c, tr(pts, x, y, s), o.col || pal.white, { stitch: o.stitch || pal.sky, inset: 11 }); };
  FT.moon = (c, x, y, r, o = {}) => { const pts = []; for (let i = 0; i <= 16; i++) { const a = (-110 + i * 13.75) * D; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let i = 16; i >= 0; i--) { const a = (-100 + i * 12.5) * D; pts.push([-r * 0.35 + Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.82]); } FT.felt(c, tr(pts, x, y, 1, o.rot || 0), o.col || pal.yellow, { stitch: pal.orange, inset: 9 }); };
  FT.tree = (c, x, y, s = 1, o = {}) => { FT.rrect(c, x, y - 90 * s, 46 * s, 190 * s, 14, o.trunk || pal.brown, { stitch: pal.tan, inset: 8 }); const crown = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, rr = 135 + Math.sin(a * 6) * 14; crown.push([Math.cos(a) * rr, -290 + Math.sin(a) * rr * 0.9]); } FT.felt(c, tr(crown, x, y, s), o.col || pal.green, { stitch: pal.lime, inset: 14 }); if (o.fruit !== false) [[-60, -320], [50, -250], [20, -350], [-30, -230], [80, -320]].forEach(([fx, fy]) => FT.button(c, x + fx * s, y + fy * s, 15 * s, o.fruit || pal.red, { holes: 2 })); };
  FT.house = (c, x, y, s = 1, o = {}) => { const T = p => tr(p, x, y, s); FT.felt(c, T(rrPts(-140, -230, 280, 230, 16)), o.wall || pal.yellow, { stitch: pal.orange, inset: 12 }); FT.felt(c, T([[-178, -220], [0, -390], [178, -220]]), o.roof || pal.red, { stitch: pal.floss, inset: 14 }); FT.felt(c, T(rrPts(-32, -125, 64, 125, 30)), o.door || pal.brown, { stitch: pal.tan, inset: 8 }); FT.button(c, x + 18 * s, y - 62 * s, 7 * s, pal.yellow, { thread: false, holes: 2 }); for (const sx of [-1, 1]) { FT.felt(c, T(rrPts(sx * 90 - 30, -190, 60, 60, 8)), o.win || pal.sky, { stitch: pal.white, inset: 7, depth: 2 }); FT.stitch(c, T([[sx * 90, -186], [sx * 90, -134]]), pal.white, 1, { len: 10, gap: 5 }); } };
  FT.flower = (c, x, y, s = 1, col = pal.pink, o = {}) => { const h = (o.h ?? 190) * s; if (o.stem !== false) { FT.rrect(c, x, y - h / 2, 14 * s, h, 7, pal.forest, { depth: 2, shadow: 0.5, fuzz: 0.5 }); FT.oval(c, x + 34 * s, y - h * 0.4, 38 * s, 16 * s, pal.green, { rot: -30, depth: 2, shadow: 0.5 }); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + (o.rot || 0); FT.oval(c, x + Math.cos(a) * 42 * s, y - h + Math.sin(a) * 42 * s, 34 * s, 24 * s, col, { rot: a / D, depth: 2, shadow: 0.5, stitch: shade(col, 1.4), inset: 6, lw: 2.4 }); } FT.button(c, x, y - h, 24 * s, o.center || pal.yellow); };
  const heartPts = () => { const o = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; o.push([16 * Math.pow(Math.sin(a), 3) * 7, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 7]); } return o; };
  FT.heart = (c, x, y, s = 1, col = pal.red, o = {}) => FT.felt(c, tr(heartPts(), x, y, s, o.rot || 0), col, { stitch: o.stitch || pal.floss, inset: 12 });
  FT.star = (c, x, y, s = 1, col = pal.yellow, o = {}) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 50 : 105; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } FT.felt(c, tr(pts, x, y, s, o.rot || 0), col, { stitch: o.stitch || pal.orange, inset: 10 }); };
  FT.drop = (c, x, y, s = 1, col = pal.sky, o = {}) => { const pts = pathOf([['M', 0, -120], ['C', 30, -70, 70, -30, 70, 10], ['C', 70, 50, 38, 75, 0, 75], ['C', -38, 75, -70, 50, -70, 10], ['C', -70, -30, -30, -70, 0, -120]], 10); FT.felt(c, tr(pts, x, y, s), col, { stitch: pal.white, inset: 10 }); };
  FT.cup = (c, x, y, s = 1, o = {}) => { const T = p => tr(p, x, y, s), lv = o.level ?? 0.7; FT.felt(c, T([[-80, -250], [80, -250], [62, 0], [-62, 0]]), '#dfeff5', { stitch: pal.sky, inset: 10 }); const top = -18 - 220 * lv, wl = 62 + (80 - 62) * (-top / 250); FT.felt(c, T([[-wl + 6, top], [wl - 6, top], [58, -12], [-58, -12]]), pal.sky, { depth: 2, shadow: 0.3, stitch: pal.white, inset: 8 }); };
  FT.bed = (c, x, y, s = 1, o = {}) => { const T = p => tr(p, x, y, s); FT.felt(c, T(rrPts(-230, -300, 70, 300, 20)), pal.brown, { stitch: pal.tan, inset: 9 }); FT.felt(c, T(rrPts(-170, -150, 400, 150, 20)), pal.white, { stitch: pal.sky, inset: 10 }); FT.oval(c, x - 110 * s, y - 170 * s, 70 * s, 40 * s, pal.cream, { stitch: pal.pink, inset: 8 }); FT.felt(c, T(rrPts(-60, -175, 290, 140, 24)), o.blanket || pal.purple, { stitch: pal.floss, style: 'blanket', inset: 10 }); };
  FT.shield = (c, x, y, s = 1, col = pal.blue, o = {}) => { const pts = pathOf([['M', 0, -150], ['Q', 60, -120, 120, -125], ['Q', 125, 30, 0, 110], ['Q', -125, 30, -120, -125], ['Q', -60, -120, 0, -150]], 12); FT.felt(c, tr(pts, x, y, s, o.rot || 0), col, { stitch: pal.floss, inset: 12 }); FT.star(c, x, y - 15 * s, s * 0.45, pal.yellow, { rot: o.rot || 0 }); };

  // ═════════════ felt letters (cached) ═════════════
  const wCache = new Map(), WF = sz => `900 ${sz}px Nunito, "Fallback", sans-serif`;
  function wordBitmap(str, size, col) {
    const k = str + '|' + size + '|' + col; if (wCache.has(k)) return wCache.get(k);
    const m = mk(4, 4).getContext('2d'); m.font = WF(size); const tw = m.measureText(str).width, pad = size * 0.25, W = tw + pad * 2, H = size * 1.5, base = H * 0.55;
    const cv = mk(W, H), x = cv.getContext('2d'); x.font = WF(size); x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.fillStyle = shade(col, 0.66); x.fillText(str, pad + 2, base + 3.5);
    const L = mk(W, H), y = L.getContext('2d'); y.font = WF(size); y.textBaseline = 'middle'; y.fillStyle = col; y.fillText(str, pad, base);
    y.globalCompositeOperation = 'source-atop'; y.globalAlpha = 0.5; y.fillStyle = y.createPattern(tex(), 'repeat'); y.globalCompositeOperation = 'overlay'; y.fillRect(0, 0, W, H);
    y.globalAlpha = 1; y.globalCompositeOperation = 'destination-in'; y.fillStyle = '#000'; y.fillText(str, pad, base);
    y.globalCompositeOperation = 'source-atop'; const g = y.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.08)'); y.fillStyle = g; y.fillRect(0, 0, W, H);
    x.shadowColor = col; x.shadowBlur = 1.5; x.drawImage(L, 0, 0);
    const out = { cv, W, H, tw, pad }; if (wCache.size > 500) wCache.clear(); wCache.set(k, out); return out;
  }
  FT.word = (c, str, x, y, size, col = pal.red, o = {}) => {
    const b = wordBitmap(String(str), size, col), ax = o.align === 'left' ? 0 : o.align === 'right' ? 1 : 0.5;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * D); c.shadowColor = 'rgba(25,20,35,0.3)'; c.shadowBlur = 8; c.shadowOffsetX = 3; c.shadowOffsetY = 6;
    c.drawImage(b.cv, -b.pad - b.tw * ax, -b.H * 0.55); c.restore();
  };
  FT.wordWidth = (str, size) => wordBitmap(String(str), size, '#000000').tw;
  FT.tag = (c, x, y, str, o = {}) => { const size = o.size || 70, w = FT.wordWidth(str, size) + size * 0.9, h = size * 1.45; c.save(); c.strokeStyle = 'rgba(80,60,50,0.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - h / 2 - (o.string ?? 120)); c.lineTo(x, y - h / 2 + 10); c.stroke(); c.restore(); FT.rrect(c, x, y, w, h, 18, o.col || pal.cream, { stitch: o.stitch || pal.red, inset: 10, rot: o.rot || 0 }); FT.word(c, str, x, y + 4, size, o.ink || pal.ink, { rot: o.rot || 0 }); };

  // ═════════════ board ═════════════
  let BOARD = null;
  FT.board = (c, t, o = {}) => {
    const col = o.col || pal.board;
    if (!BOARD || BOARD.col !== col) { const cv = mk(BW, BH), x = cv.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, BW, BH); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.55; x.fillStyle = x.createPattern(tex(), 'repeat'); x.fillRect(0, 0, BW, BH); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; BOARD = { col, cv }; }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(BOARD.cv, 0, 0);
    const v = c.createRadialGradient(540, 900, 380, 540, 960, 1250); v.addColorStop(0, 'rgba(255,255,255,0.06)'); v.addColorStop(1, 'rgba(20,20,40,0.32)'); c.fillStyle = v; c.fillRect(0, 0, BW, BH);
    if (o.border !== false) thread(c, dashes([[36, 36], [BW - 36, 36], [BW - 36, BH - 36], [36, BH - 36]], 22, 14, true), o.floss || pal.floss, 4.5);
    c.restore();
  };

  // ═════════════ transition: felt disc ═════════════
  FT.disc = (c, t, tc, o = {}) => {
    const tin = o.in ?? 0.4, tout = o.out ?? 0.45; if (t < tc - tin || t > tc + tout) return;
    const from = o.from || [540, 1000], to = o.to || from, before = t < tc, u = before ? ios((t - (tc - tin)) / tin) : 1 - ios((t - tc) / tout), ctr = before ? from : to;
    const R = u * Math.hypot(Math.max(ctr[0], BW - ctr[0]), Math.max(ctr[1], BH - ctr[1])) * 1.05; if (R < 2) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const pts = circlePts(ctr[0], ctr[1], R, R, Math.max(24, Math.round(R / 6)));
    FT.felt(c, pts, o.col || pal.yellow, { stitch: o.floss || pal.floss, style: 'blanket', inset: 16, depth: 6, lw: 4.5, fuzz: 1.4 });
    c.restore();
  };

  // ═════════════ captions: felt letters on a stitched strip ═════════════
  const CAPS = FT.capStyle = FT.capStyle || { y: 300, size: 88, maxW: 820, lead: 0.25, strip: '#f6ecd9', ink: null, em: null, space: 0.28 };
  FT.capHide = FT.capHide || (t => t > durEnd() - 0.25);
  FT.captions = (c, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || FT.capHide(t)) return;
    const L = capLayout('ft', WF, CAPS), it = capNow(L, t, CAPS.lead); if (!it) return;
    const t0 = Math.max(0, WORDS[it.idx[0]].s - CAPS.lead), ex = cl((t - (it.ph.end - 0.02)) / 0.12), inA = cl((t - t0) / 0.12);
    const inkC = CAPS.ink || pal.ink, emC = CAPS.em || (typeof THEME !== 'undefined' && THEME.accent) || pal.accent, size = it.size, lh = size * 1.16;
    let vw = 0, nL = 0; it.lines.forEach(Lk => { let w = 0, any = false; Lk.forEach((j, q) => { const ta = Math.max(0, WORDS[it.idx[j]].s - CAPS.lead), u = oc(cl((t - ta + 0.14) / 0.12)); if (u > 0) { any = true; w += (q ? it.sp : 0) + it.ws[j] * u; } }); if (any) { nL++; vw = Math.max(vw, w); } });
    nL = Math.max(1, nL); const Wf = Math.max(...it.lineW) + size * 0.95, W = Math.max(size * 2, vw + size * 0.95), Hh = nL * lh + size * 0.5, cy = (o.y ?? CAPS.y) - (it.lines.length - nL) * lh * 0.5;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = (1 - ex) * inA;
    const lx = 540 - Wf / 2;
    c.save(); c.translate(lx + W / 2, cy); c.rotate(-1 * D); FT.felt(c, rrPts(-W / 2, -Hh / 2, W, Hh, 22, 5), o.strip || CAPS.strip, { stitch: emC, inset: 12, depth: 5 }); c.restore();
    it.lines.forEach((Lk, li) => {
      if (li >= nL) return; let xx = lx + size * 0.475; const yy = cy - Hh / 2 + size * 0.25 + lh * (li + 0.5);
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(0, WORDS[wi_].s - CAPS.lead), st = FT.stick(t - ta, { dur: 0.2 }), em = it.em.has(wi_);
        if (st.a > 0) { c.save(); c.translate(xx + it.ws[j] / 2, yy + st.dy); c.scale(st.s * st.sx, st.s * st.sy); c.globalAlpha *= st.a; FT.word(c, capText(it, j), 0, 0, size, em ? emC : inkC); c.restore(); }
        xx += it.ws[j] + it.sp;
      });
    });
    c.restore();
  };
})();
