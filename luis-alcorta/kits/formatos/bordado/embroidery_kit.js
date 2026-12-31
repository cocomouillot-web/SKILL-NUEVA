/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ embroidery_kit.js · format "bordado" · EMBROIDERY kit (window.BD) ═══════════════════════
// Embroidery as reusable, pure-of-t drawing functions. Draw on K. Every function draws in the ctx's CURRENT coordinates
// (scene space inside draw(), screen space inside back()/top()). Textures (wood, linen weave) are built once and cached.
//
// ── LOOK ── a wooden table; a round embroidery hoop with stretched linen (visible weave, soft tension shading, brass screw);
//    everything inside the hoop is THREAD: satin-stitch fills (parallel stitches with sheen), running / back / chain stitch
//    lines, french knots, lazy-daisy petals, cross-stitch pixels. Lines SEW THEMSELVES: stitches appear one after another
//    with the needle travelling at the tip, its thread trailing. Captions are embroidered words on a pinked-edge linen
//    label. Transitions: a fabric panel with a stitched hem slides over the frame.
//
// ── TIME ── shapes take `p` = 0..1 sewing progress (BD.sew(t, t0, dur) gives an eased one; nothing before 0). Needles show
//    while 0 < p < 1 (o.needle: false hides it).
//
// ── TABLE & HOOP ──
//    BD.bg(K, t, o)                 the table (screen space, in back()). o: { wood: '#b98a5e', deco: true (spools, scissors) }
//    BD.hoop(K, t, o)               the stretched linen inside the hoop (scene space, FIRST in draw()). o: { fabric, cx, cy, r }
//    BD.rim(K, t, o)                the wooden rings + brass screw (scene space, LAST in draw()). Same o.
//    BD.HOOP                        { cx: 540, cy: 960, r: 520 } the default hoop in scene space (keep stitches inside r - 30)
//
// ── STITCHES (scene space) ──
//    BD.run(K, pts, col, p, o)      a line along a polyline. o: { style: 'run'|'back'|'chain'|'stem', len: 22, gap: 12, lw: 6, needle }
//    BD.satin(K, pts, col, p, o)    satin-stitch fill of ANY shape [[x, y], ...]. o: { ang: 45 (deg), gap: 7, outline: col|null,
//                                   key (cache id for static shapes), needle }
//    BD.fishbone(K, pts, axis, col, p, o) leaf-style satin: two halves with opposing slants along axis [[x0, y0], [x1, y1]]
//    BD.knot(K, x, y, r, col, age)  french knot (pops in at age 0) · BD.cross(K, x, y, sz, col, age) one cross stitch
//    BD.pixels(K, rows, x, y, cell, pal, p)  cross-stitch picture: rows = ['..rr.rr..', ...], pal = { r: '#c8323c', ... }
//    BD.daisy(K, x, y, len, ang, col, p) one lazy-daisy loop petal
//    BD.text(K, str, x, y, size, col, p, o)  embroidered lettering (satin-filled, stitched outline), sewn left to right
//    BD.patch(K, x, y, w, h, col, age, o) an appliqué fabric patch with pinked edges and a running-stitch border (o: { rot, r })
//    BD.needle(K, x, y, ang, t, o)  a needle with its thread tail (o: { col })
//    BD.sew(t, t0, dur)             eased progress 0..1
//
// ── MOTIFS (scene space, p = sewing progress, t for life) ──
//    BD.flower(K, x, y, s, col, p, o)  daisy petals + knot centre + stem + leaves (o: { stem: true, petals: 6, center })
//    BD.leaf(K, x, y, s, rot, col, p)  · BD.heart(K, x, y, s, col, p) · BD.star(K, x, y, s, col, p) · BD.sun(K, x, y, r, col, p, t)
//    BD.cloud(K, x, y, s, p) · BD.house(K, x, y, s, p, o) · BD.tree(K, x, y, s, p, o) · BD.bird(K, x, y, s, p, t, o)
//    BD.wave(K, x0, x1, y, col, p, t, o)  wavy running-stitch water · BD.mountain(K, x, y, s, p, o)
//    BD.person(K, x, y, s, st)      an embroidered person, feet at x, y, ~560 px tall at s = 1. st: { t, p (sew 0..1), arms:
//                                   'down'|'up'|'wave'|'hips'|'hold' or armL / armR (deg, 90 = down), shirt, trousers, skin,
//                                   hair, hairStyle: 'short'|'long'|'bun', mouth: 'smile'|'o'|'flat' }  returns { head, handL, handR }
//
// ── TRANSITION ── BD.swap(K, t, tCut, o) a fabric panel with a stitched hem slides down over the frame by tCut and on out
//    after it. Call it in the top() of BOTH scenes around the cut. o: { col, in: 0.4, out: 0.45 }
//
// ── CAPTIONS ── BD.captions(K, t, o) in every scene's top(): the engine's phrases (PHRASES / captions.emphasize / swaps are
//    respected), embroidered word by word on a linen label with pinked edges; the key word in the accent thread.
//    Overrides: BD.capStyle = { y: 300, size: 86, maxW: 840, ink, em, label }; BD.capHide(t) (default: last 0.25 s).
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const BD = window.BD = {};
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

  // ═════════════ palette (thread colours) ═════════════
  const pal = BD.pal = {
    fabric: '#efe6d4', ink: '#3a2a22', accent: '#c8323c',
    red: '#c8323c', coral: '#e8705a', mustard: '#e0a53a', yellow: '#f0c84b', sage: '#86a77c', green: '#3f7a52', teal: '#3a8f8a',
    sky: '#6aa3c8', navy: '#2d4a7a', plum: '#7b4b8a', pink: '#e48aa6', brown: '#8b5a3c', cream: '#f8f1e3', black: '#2a2622',
    grey: '#9a948a', skin: '#f0c19c', hair: '#4a2e22', white: '#fbf7ee', wood: '#c49565',
  };
  BD.shade = shade; BD.mix = mix; BD.rgba = rgba;
  BD.sew = (t, t0, dur = 1) => ios((t - t0) / Math.max(1e-4, dur));
  const HOOP = BD.HOOP = { cx: 540, cy: 960, r: 520 };

  // ═════════════ thread rendering (batched) ═════════════
  function batch(c, segs, dx = 0, dy = 0, cut = 0) {
    c.beginPath();
    for (const s of segs) { const ex = (s[2] - s[0]) * cut, ey = (s[3] - s[1]) * cut; c.moveTo(s[0] + ex + dx, s[1] + ey + dy); c.lineTo(s[2] - ex + dx, s[3] - ey + dy); }
    c.stroke();
  }
  function threads(c, segs, col, lw = 6, o = {}) {
    if (!segs.length) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.shadow !== false) { c.strokeStyle = 'rgba(50,30,15,0.26)'; c.lineWidth = lw * 1.1; batch(c, segs, lw * 0.22, lw * 0.32); }
    c.strokeStyle = shade(col, 0.7); c.lineWidth = lw; batch(c, segs);
    if (o.uniform) { c.strokeStyle = col; c.lineWidth = lw * 0.7; batch(c, segs); }
    else for (let v = 0; v < 3; v++) { c.strokeStyle = shade(col, [0.95, 1.0, 1.06][v]); c.lineWidth = lw * 0.7; batch(c, segs.filter((_, i) => i % 3 === v)); }
    c.strokeStyle = rgba(shade(col, 1.5), 0.55); c.lineWidth = Math.max(1, lw * 0.22); batch(c, segs, -lw * 0.12, -lw * 0.14, 0.18);
    c.restore();
  }
  BD.threads = threads;
  // points along a polyline at arc length
  function sampler(pts) {
    const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = acc[acc.length - 1];
    const at = s => { s = cl(s, 0, L); let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const d = acc[i] - acc[i - 1] || 1, f = (s - acc[i - 1]) / d; const a = pts[i - 1], b = pts[i]; return [lp(a[0], b[0], f), lp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    return { L, at };
  }
  BD.needle = (c, x, y, ang, t, o = {}) => {
    c.save(); c.translate(x, y); c.rotate(ang);
    const sw = Math.sin(t * 2.3) * 14;
    c.strokeStyle = o.col || pal.red; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-58, 0); c.bezierCurveTo(-100, 20 + sw, -140, -30 - sw, -190, 10 + sw * 0.6); c.stroke();
    c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 6; c.shadowOffsetY = 5;
    const g = c.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, '#f4f6f8'); g.addColorStop(0.5, '#a9b0b8'); g.addColorStop(1, '#5d646c');
    c.fillStyle = g; c.beginPath(); c.moveTo(-66, -3.5); c.lineTo(10, -3); c.lineTo(34, 0); c.lineTo(10, 3); c.lineTo(-66, 3.5); c.arc(-66, 0, 3.5, Math.PI / 2, -Math.PI / 2); c.fill();
    c.shadowColor = 'transparent'; c.fillStyle = 'rgba(60,50,40,0.9)'; c.beginPath(); c.ellipse(-56, 0, 6, 1.3, 0, 0, TAU); c.fill();
    c.restore();
  };

  // ═════════════ stitch lines ═════════════
  BD.run = (c, pts, col, p = 1, o = {}) => {
    if (p <= 0 || pts.length < 2) return null;
    const S = sampler(pts), style = o.style || 'run', lw = o.lw || 6, len = o.len || (style === 'back' ? 16 : style === 'chain' ? 20 : style === 'stem' ? 18 : 22), gap = o.gap ?? (style === 'back' ? 2.5 : style === 'run' ? 12 : 0);
    const end = S.L * cl(p), segs = []; let tip = null;
    if (style === 'chain') {
      c.save(); c.lineWidth = lw * 0.6; c.lineCap = 'round';
      for (let s = 0; s < end; s += len * 0.82) {
        const a = S.at(s + len / 2), k = cl((end - s) / len);
        c.save(); c.translate(a[0], a[1]); c.rotate(a[2]);
        c.strokeStyle = 'rgba(50,30,15,0.25)'; c.beginPath(); c.ellipse(1.5, 2, len * 0.5 * k, len * 0.24, 0, 0, TAU); c.stroke();
        c.strokeStyle = shade(col, 0.75); c.beginPath(); c.ellipse(0, 0, len * 0.5 * k, len * 0.24, 0, 0, TAU); c.stroke();
        c.strokeStyle = shade(col, 1.12); c.lineWidth = lw * 0.3; c.beginPath(); c.ellipse(0, 0, len * 0.5 * k, len * 0.24, 0, Math.PI * 1.1, Math.PI * 1.7); c.stroke(); c.lineWidth = lw * 0.6;
        c.restore(); tip = a;
      }
      c.restore();
    } else if (style === 'stem') {
      for (let s = 0; s < end; s += len * 0.5) { const a = S.at(s), b = S.at(Math.min(end, s + len)), n = [-Math.sin(a[2]) * lw * 0.35, Math.cos(a[2]) * lw * 0.35]; segs.push([a[0] + n[0], a[1] + n[1], b[0] - n[0], b[1] - n[1]]); tip = b; }
    } else {
      for (let s = 0; s < end; s += len + gap) { const a = S.at(s), b = S.at(Math.min(end, s + len)); segs.push([a[0], a[1], b[0], b[1]]); tip = b; }
    }
    if (segs.length) threads(c, segs, col, lw, o);
    if (tip && p < 1 && o.needle !== false) BD.needle(c, tip[0], tip[1], tip[2], o.t || 0, { col });
    return tip;
  };
  // satin: parallel stitches across a polygon
  const satCache = new Map();
  function satinSegs(pts, ang, gap, key) {
    const k = key || (pts.length + ':' + pts.map(p => (p[0] | 0) + ',' + (p[1] | 0)).join(';') + ':' + ang + ':' + gap);
    if (satCache.has(k)) return satCache.get(k);
    const ca = Math.cos(-ang), sa = Math.sin(-ang), R = pts.map(p => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]);
    let x0 = 1e9, x1 = -1e9; R.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); });
    const out = [], cb = Math.cos(ang), sb = Math.sin(ang), back = (x, y) => [x * cb - y * sb, x * sb + y * cb];
    for (let x = x0 + gap / 2; x < x1; x += gap) {
      const ys = [];
      for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; if ((a[0] <= x && b[0] > x) || (b[0] <= x && a[0] > x)) ys.push(a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0])); }
      ys.sort((m, n) => m - n);
      for (let i = 0; i + 1 < ys.length; i += 2) { if (ys[i + 1] - ys[i] < 2) continue; const A = back(x, ys[i] + 1.2), B = back(x, ys[i + 1] - 1.2); out.push([A[0], A[1], B[0], B[1]]); }
    }
    if (satCache.size > 4000) satCache.clear();
    satCache.set(k, out); return out;
  }
  BD.satin = (c, pts, col, p = 1, o = {}) => {
    if (p <= 0 || pts.length < 3) return null;
    const gap = o.gap || 7, segs = satinSegs(pts, (o.ang ?? 45) * D, gap, o.key), n = segs.length, m = n * cl(p), full = Math.floor(m);
    const vis = segs.slice(0, full);
    if (full < n && m > full) { const s = segs[full], f = m - full; vis.push([s[0], s[1], lp(s[0], s[2], f), lp(s[1], s[3], f)]); }
    threads(c, vis, col, gap * 1.32, o);
    if (o.outline && p > 0.6) BD.run(c, [...pts, pts[0]], o.outline, (p - 0.6) / 0.4, { style: 'back', lw: o.olw || 3.6, len: 12, needle: false });
    const last = vis[vis.length - 1];
    if (last && p < 1 && o.needle !== false) BD.needle(c, last[2], last[3], -0.6, o.t || 0, { col });
    return last;
  };
  BD.fishbone = (c, pts, axis, col, p = 1, o = {}) => {
    const [a, b] = axis, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / D, side = q => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
    const L = [a], R = [a]; pts.forEach(q => (side(q) < 0 ? L : R).push(q)); L.push(b); R.push(b);
    BD.satin(c, L, col, p, Object.assign({}, o, { ang: ang - 55, key: o.key && o.key + 'L' }));
    BD.satin(c, R, shade(col, 0.9), p, Object.assign({}, o, { ang: ang + 55, key: o.key && o.key + 'R', needle: false }));
    if (p > 0.5) BD.run(c, [a, b], shade(col, 0.7), (p - 0.5) * 2, { style: 'back', lw: 3, len: 10, needle: false });
  };
  BD.knot = (c, x, y, r, col, age = 1) => {
    if (age < 0) return; const s = age < 0.25 ? ob(age / 0.25) : 1; r *= s;
    c.save(); c.fillStyle = 'rgba(50,30,15,0.3)'; c.beginPath(); c.arc(x + r * 0.25, y + r * 0.35, r * 1.05, 0, TAU); c.fill();
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, shade(col, 1.3)); g.addColorStop(1, shade(col, 0.68));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = shade(col, 0.6); c.lineWidth = Math.max(1, r * 0.18); c.beginPath(); c.arc(x, y, r * 0.55, 0.3, 2.4); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.55, 3.4, 5.4); c.stroke();
    c.restore();
  };
  BD.cross = (c, x, y, sz, col, age = 1) => { if (age < 0) return; const h = sz / 2 * (age < 0.2 ? ob(age / 0.2) : 1); threads(c, [[x - h, y - h, x + h, y + h], [x + h, y - h, x - h, y + h]], col, sz * 0.26); };
  BD.pixels = (c, rows, x, y, cell, pl, p = 1) => {
    const cells = []; rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && ch !== ' ') cells.push([i, j, ch]); }));
    const n = Math.floor(cells.length * cl(p)), by = {}, h = cell * 0.42;
    cells.slice(0, n).forEach(([i, j, ch]) => { const cx = x + i * cell + cell / 2, cy = y + j * cell + cell / 2; (by[ch] = by[ch] || []).push([cx - h, cy - h, cx + h, cy + h], [cx + h, cy - h, cx - h, cy + h]); });
    for (const ch in by) threads(c, by[ch], pl[ch] || pal[ch] || pal.ink, cell * 0.24);
  };
  BD.daisy = (c, x, y, len, ang, col, p = 1, o = {}) => {
    if (p <= 0) return; const w = len * 0.3, pts = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18, a = u * TAU; pts.push([Math.sin(a / 2) * len * (1 - 0.1 * Math.cos(a)), Math.sin(a) * w * Math.sin(a / 2)]); }
    const cs = Math.cos(ang), sn = Math.sin(ang), P = partial(pts.map(q => [x + q[0] * cs - q[1] * sn, y + q[0] * sn + q[1] * cs]), p), segs = [];
    for (let i = 1; i < P.length; i++) segs.push([P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]]);
    threads(c, segs, col, o.lw || 6, { uniform: true });
    if (p >= 1) threads(c, [[x + cs * len * 0.98, y + sn * len * 0.98, x + cs * len * 1.08, y + sn * len * 1.08]], col, o.lw || 6, { uniform: true });
  };

  // ═════════════ embroidered lettering (cached) ═════════════
  const txtCache = new Map();
  const TF = (sz, w = 900) => `${w} ${sz}px Nunito, "Fallback", sans-serif`;
  function textBitmap(str, size, col) {
    const key = str + '|' + size + '|' + col; if (txtCache.has(key)) return txtCache.get(key);
    const m = mk(4, 4).getContext('2d'); m.font = TF(size); const tw = m.measureText(str).width, W = tw + size * 0.5, H = size * 1.5;
    const cv = mk(W, H), x = cv.getContext('2d'), gap = Math.max(3.2, size * 0.055), segs = [];
    const ang = 62 * D, cs = Math.cos(ang), sn = Math.sin(ang);
    for (let k = -H; k < W + H; k += gap) segs.push([k, 0, k + cs / sn * -H, H]);
    threads(x, segs.map(s => [s[0], s[1], s[2] + 0, s[3]]), col, gap * 1.2, { shadow: false });
    x.globalCompositeOperation = 'destination-in'; x.font = TF(size); x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(str, size * 0.25, H * 0.52);
    x.globalCompositeOperation = 'source-over'; x.setLineDash([size * 0.08, size * 0.03]); x.lineWidth = Math.max(1.6, size * 0.03); x.strokeStyle = shade(col, 0.62); x.lineJoin = 'round'; x.strokeText(str, size * 0.25, H * 0.52);
    const out = { cv, W, H, tw, pad: size * 0.25 };
    if (txtCache.size > 600) txtCache.clear(); txtCache.set(key, out); return out;
  }
  BD.textWidth = (str, size) => textBitmap(str, size, '#000000').tw;
  BD.text = (c, str, x, y, size, col, p = 1, o = {}) => {
    if (p <= 0) return; const b = textBitmap(str, size, col), ax = o.align === 'left' ? 0 : o.align === 'right' ? 1 : 0.5;
    const X = x - b.pad - b.tw * ax, Y = y - b.H * 0.52, w = b.W * cl(p);
    c.save(); c.shadowColor = 'rgba(50,30,15,0.35)'; c.shadowBlur = 3; c.shadowOffsetX = 1.5; c.shadowOffsetY = 2.5;
    c.drawImage(b.cv, 0, 0, w, b.H, X, Y, w, b.H); c.restore();
    if (p < 1 && o.needle) BD.needle(c, X + w, y, -0.5, o.t || 0, { col });
  };

  // ═════════════ fabric, wood, hoop ═════════════
  let LINEN = null, WOOD = null;
  function linen(col) {
    if (LINEN && LINEN.col === col) return LINEN.cv;
    const S = 1100, cv = mk(S, S), x = cv.getContext('2d'), R = prng(11);
    x.fillStyle = col; x.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 3) { x.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '90,70,40'},${0.05 + R() * 0.07})`; x.fillRect(0, y, S, 1.4); }
    for (let xx = 0; xx < S; xx += 3) { x.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '90,70,40'},${0.04 + R() * 0.06})`; x.fillRect(xx, 0, 1.4, S); }
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(110,85,50,${0.05 + R() * 0.12})`; x.fillRect(R() * S, R() * S, 1 + R() * 3, 1); }
    for (let i = 0; i < 80; i++) { x.fillStyle = 'rgba(100,80,50,0.07)'; const yy = R() * S; x.fillRect(0, yy, S, 1 + R() * 2); }
    LINEN = { col, cv }; return cv;
  }
  function wood(col) {
    if (WOOD && WOOD.col === col) return WOOD.cv;
    const cv = mk(BW, BH), x = cv.getContext('2d'), R = prng(23), PH = 240;
    for (let k = 0; k * PH < BH; k++) {
      const base = shade(col, 0.9 + R() * 0.18), y0 = k * PH; x.fillStyle = base; x.fillRect(0, y0, BW, PH);
      for (let i = 0; i < 46; i++) {
        const yy = y0 + R() * PH, amp = 2 + R() * 6, ph = R() * 10, fq = 0.004 + R() * 0.006; x.strokeStyle = `rgba(${R() < 0.6 ? '90,55,25' : '255,230,190'},${0.06 + R() * 0.12})`; x.lineWidth = 0.8 + R() * 2.2;
        x.beginPath(); for (let xx = -10; xx <= BW + 10; xx += 20) { const yv = yy + Math.sin(xx * fq + ph) * amp + nz(xx * 0.01 + i) * 3; xx < 0 ? x.moveTo(xx, yv) : x.lineTo(xx, yv); } x.stroke();
      }
      if (R() < 0.7) { const kx = R() * BW, ky = y0 + 40 + R() * (PH - 80); x.strokeStyle = 'rgba(80,45,20,0.25)'; for (let j = 0; j < 4; j++) { x.lineWidth = 1.5; x.beginPath(); x.ellipse(kx, ky, 18 + j * 9, 7 + j * 4, 0, 0, TAU); x.stroke(); } }
      x.fillStyle = 'rgba(50,28,12,0.55)'; x.fillRect(0, y0, BW, 3); x.fillStyle = 'rgba(255,230,190,0.18)'; x.fillRect(0, y0 + 3, BW, 2);
    }
    WOOD = { col, cv }; return cv;
  }
  function spool(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 20; c.shadowOffsetY = 14;
    c.fillStyle = '#d9b38a'; rrect(c, -70, -110, 140, 26, 8); c.fill(); rrect(c, -70, 84, 140, 26, 8); c.fill(); c.shadowColor = 'transparent';
    const g = c.createLinearGradient(-58, 0, 58, 0); g.addColorStop(0, shade(col, 0.7)); g.addColorStop(0.4, shade(col, 1.15)); g.addColorStop(1, shade(col, 0.65));
    c.fillStyle = g; c.fillRect(-58, -84, 116, 168);
    c.strokeStyle = rgba(shade(col, 0.6), 0.5); c.lineWidth = 1.5; for (let yy = -80; yy < 84; yy += 5) { c.beginPath(); c.moveTo(-58, yy); c.lineTo(58, yy + 3); c.stroke(); }
    c.restore();
  }
  function scissors(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 16; c.shadowOffsetY = 12;
    const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#eef1f4'); g.addColorStop(1, '#7c838b');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -6); c.lineTo(230, -2); c.lineTo(0, 10); c.fill(); c.beginPath(); c.moveTo(0, 6); c.lineTo(225, 14); c.lineTo(0, -8); c.fill();
    c.strokeStyle = '#c8323c'; c.lineWidth = 16; c.beginPath(); c.ellipse(-60, -26, 44, 28, -0.3, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(-60, 30, 44, 28, 0.3, 0, TAU); c.stroke();
    c.fillStyle = '#5d646c'; c.beginPath(); c.arc(0, 2, 7, 0, TAU); c.fill(); c.restore();
  }
  BD.bg = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(wood(o.wood || pal.wood), 0, 0);
    const v = c.createRadialGradient(540, 1000, 500, 540, 1000, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,15,5,0.42)'); c.fillStyle = v; c.fillRect(0, 0, BW, BH);
    if (o.deco !== false) { spool(c, 120, 1760, 0.9, o.spool || pal.red); spool(c, 290, 1820, 0.75, o.spool2 || pal.sky); scissors(c, 790, 1760, 0.95, -0.35); }
    c.restore();
  };
  BD.hoop = (c, t, o = {}) => {
    const cx = o.cx ?? HOOP.cx, cy = o.cy ?? HOOP.cy, r = o.r ?? HOOP.r;
    c.save(); c.shadowColor = 'rgba(30,15,5,0.5)'; c.shadowBlur = 40; c.shadowOffsetX = 10; c.shadowOffsetY = 24; c.fillStyle = '#7a5a3a'; c.beginPath(); c.arc(cx, cy, r + 30, 0, TAU); c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(cx, cy, r + 4, 0, TAU); c.clip();
    c.drawImage(linen(o.fabric || pal.fabric), cx - r - 20, cy - r - 20, 2 * r + 40, 2 * r + 40);
    const lg = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); lg.addColorStop(0, 'rgba(255,255,255,0.16)'); lg.addColorStop(1, 'rgba(60,40,15,0.1)'); c.fillStyle = lg; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    const rg = c.createRadialGradient(cx, cy, r * 0.75, cx, cy, r + 4); rg.addColorStop(0, 'rgba(60,40,15,0)'); rg.addColorStop(1, 'rgba(60,40,15,0.28)'); c.fillStyle = rg; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    c.restore();
  };
  BD.rim = (c, t, o = {}) => {
    const cx = o.cx ?? HOOP.cx, cy = o.cy ?? HOOP.cy, r = o.r ?? HOOP.r;
    c.save();
    const ring = (rad, lw, col) => { const g = c.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad); g.addColorStop(0, shade(col, 1.18)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, 0.72)); c.strokeStyle = g; c.lineWidth = lw; c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.stroke(); };
    ring(r + 6, 14, '#b88a5c'); ring(r + 24, 26, '#d4a776');
    c.strokeStyle = 'rgba(255,240,215,0.45)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r + 30, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
    c.strokeStyle = 'rgba(70,40,15,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, r + 12, 0, TAU); c.stroke();
    // brass screw clamp at the top
    const sy = cy - r - 30; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 10; c.shadowOffsetY = 6;
    const bg = c.createLinearGradient(0, sy - 30, 0, sy + 22); bg.addColorStop(0, '#f3dc8e'); bg.addColorStop(0.5, '#c9a24a'); bg.addColorStop(1, '#8a6a24');
    c.fillStyle = bg; rrect(c, cx - 46, sy - 26, 92, 46, 8); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#b08a3a'; c.fillRect(cx - 8, sy - 60, 16, 36);
    const hg = c.createRadialGradient(cx - 6, sy - 72, 2, cx, sy - 66, 26); hg.addColorStop(0, '#fff2c0'); hg.addColorStop(1, '#9a7a30'); c.fillStyle = hg; c.beginPath(); c.ellipse(cx, sy - 66, 30, 16, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(90,60,15,0.6)'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(cx + i * 10, sy - 78); c.lineTo(cx + i * 10, sy - 56); c.stroke(); }
    c.restore();
  };

  // ═════════════ patches ═════════════
  function pinked(x, y, w, h, z = 9) { const o = []; for (let i = 0; i <= w; i += z) o.push([x + i, y + ((i / z) % 2 ? z * 0.7 : 0)]); for (let j = 0; j <= h; j += z) o.push([x + w - ((j / z) % 2 ? z * 0.7 : 0), y + j]); for (let i = w; i >= 0; i -= z) o.push([x + i, y + h - ((i / z) % 2 ? z * 0.7 : 0)]); for (let j = h; j >= 0; j -= z) o.push([x + ((j / z) % 2 ? z * 0.7 : 0), y + j]); return o; }
  BD.patch = (c, x, y, w, h, col, age = 1, o = {}) => {
    if (age < 0) return; const s = age < 0.3 ? lp(0.85, 1, ob(age / 0.3)) : 1, a = cl(age / 0.12);
    c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate((o.rot || 0) * D); c.scale(s, s);
    const P = pinked(-w / 2, -h / 2, w, h);
    c.save(); c.shadowColor = 'rgba(40,20,5,0.35)'; c.shadowBlur = 10; c.shadowOffsetX = 3; c.shadowOffsetY = 6; pathPts(c, P); c.fillStyle = col; c.fill(); c.restore();
    c.save(); pathPts(c, P); c.clip(); c.globalAlpha = 0.5 * a; c.drawImage(linen(pal.fabric), 0, 0, 400, 400, -w / 2, -h / 2, w, h); c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
    if (o.pattern === 'gingham') { c.save(); pathPts(c, P); c.clip(); c.fillStyle = 'rgba(255,255,255,0.28)'; for (let i = -w / 2; i < w / 2; i += 40) c.fillRect(i, -h / 2, 20, h); for (let j = -h / 2; j < h / 2; j += 40) c.fillRect(-w / 2, j, w, 20); c.restore(); }
    if (o.border !== false) { const m = 16; BD.run(c, [[-w / 2 + m, -h / 2 + m], [w / 2 - m, -h / 2 + m], [w / 2 - m, h / 2 - m], [-w / 2 + m, h / 2 - m], [-w / 2 + m, -h / 2 + m]], o.thread || pal.cream, o.sew ?? 1, { lw: 4, len: 14, gap: 9, needle: false }); }
    c.restore();
  };

  // ═════════════ motifs ═════════════
  const tr = (pts, x, y, s, rot = 0) => { const cs = Math.cos(rot * D), sn = Math.sin(rot * D); return pts.map(p => [x + (p[0] * cs - p[1] * sn) * s, y + (p[0] * sn + p[1] * cs) * s]); };
  const seg = (p, a, b) => cl((p - a) / (b - a));
  BD.leaf = (c, x, y, s, rot, col, p = 1, o = {}) => {
    const pts = tr([[0, 0], [30, -40], [34, -90], [0, -140], [-34, -90], [-30, -40]], x, y, s, rot), ax = tr([[0, 0], [0, -140]], x, y, s, rot);
    BD.fishbone(c, pts, ax, col, p, Object.assign({ gap: 6 }, o));
  };
  BD.flower = (c, x, y, s, col, p = 1, o = {}) => {
    const h = (o.h ?? 230) * s, cx = x, cy = y - h, n = o.petals || 6;
    if (o.stem !== false) {
      BD.run(c, [[x, y], [x + 10 * s, y - h * 0.5], [cx, cy]], o.stemCol || pal.green, seg(p, 0, 0.3), { style: 'stem', lw: 6 * Math.max(0.7, s), needle: false });
      BD.leaf(c, x + 4 * s, y - h * 0.32, s * 0.6, 50, o.leafCol || pal.sage, seg(p, 0.2, 0.45), { needle: false, key: o.key && o.key + 'l1' });
      BD.leaf(c, x + 2 * s, y - h * 0.5, s * 0.5, -55, o.leafCol || pal.sage, seg(p, 0.3, 0.5), { needle: false, key: o.key && o.key + 'l2' });
    }
    for (let i = 0; i < n; i++) BD.daisy(c, cx, cy, 70 * s, i / n * TAU + (o.rot || 0), col, seg(p, 0.35 + i * 0.06, 0.45 + i * 0.06), { lw: 7 * Math.max(0.7, s) });
    const ctr = o.center || pal.yellow; if (p > 0.8) { const R = prng(n + 3); for (let k = 0; k < 7; k++) BD.knot(c, cx + (R() - 0.5) * 30 * s, cy + (R() - 0.5) * 30 * s, 8 * s, ctr, (p - 0.8) * 5 - k * 0.1); }
    return [cx, cy];
  };
  BD.heart = (c, x, y, s, col, p = 1, o = {}) => {
    const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; pts.push([16 * Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]); }
    BD.satin(c, tr(pts, x, y, s * 7), col, p, Object.assign({ ang: 35, outline: shade(col, 0.6), key: o.key }, o));
  };
  BD.star = (c, x, y, s, col, p = 1, o = {}) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 42 : 100; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } BD.satin(c, tr(pts, x, y, s), col, p, Object.assign({ ang: 70, outline: shade(col, 0.65) }, o)); };
  BD.sun = (c, x, y, r, col, p = 1, t = 0, o = {}) => {
    BD.satin(c, circlePts(x, y, r, r, 36), col, seg(p, 0, 0.6), Object.assign({ ang: 20, gap: 7 }, o));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.13; BD.run(c, [[x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]], o.ray || pal.mustard, seg(p, 0.55 + i * 0.03, 0.62 + i * 0.03), { style: 'back', lw: 6, len: 14, needle: false }); }
  };
  BD.cloud = (c, x, y, s, p = 1, o = {}) => {
    const pts = pathOf([['M', -150, 0], ['Q', -190, -10, -160, -60], ['Q', -150, -110, -90, -95], ['Q', -60, -160, 10, -140], ['Q', 70, -150, 90, -90], ['Q', 160, -100, 165, -40], ['Q', 175, 0, 140, 0], ['L', -150, 0]], 16);
    const P = tr(pts, x, y, s);
    BD.satin(c, P, o.col || '#dfe9f0', seg(p, 0, 0.7), { ang: 0, gap: 7, needle: false, key: o.key });
    BD.run(c, P, o.line || pal.sky, seg(p, 0.3, 1), { style: 'back', lw: 4.5, len: 14, t: o.t });
  };
  BD.mountain = (c, x, y, s, p = 1, o = {}) => {
    const A = tr([[-260, 0], [-40, -360], [180, 0]], x, y, s), B = tr([[40, 0], [210, -250], [360, 0]], x, y, s), C = tr([[-40, -360], [-108, -250], [-70, -268], [-40, -240], [-6, -270], [24, -254]], x, y, s);
    BD.satin(c, B, o.col2 || pal.teal, seg(p, 0, 0.5), { ang: -30, needle: false });
    BD.satin(c, A, o.col || pal.navy, seg(p, 0.15, 0.75), { ang: 30, needle: false });
    BD.satin(c, C, pal.white, seg(p, 0.7, 1), { ang: -30, gap: 6, t: o.t });
  };
  BD.wave = (c, x0, x1, y, col, p = 1, t = 0, o = {}) => {
    const rows = o.rows || 3;
    for (let r = 0; r < rows; r++) { const pts = []; for (let x = x0; x <= x1; x += 14) pts.push([x, y + r * 40 + Math.sin(x * 0.03 + r * 1.7 + t * (o.flow ?? 1.5)) * 12]); BD.run(c, pts, r % 2 ? shade(col, 1.2) : col, seg(p, r * 0.15, 0.6 + r * 0.15), { style: 'run', lw: 5, len: 20, gap: 10, needle: false }); }
  };
  BD.house = (c, x, y, s, p = 1, o = {}) => {
    const wall = tr([[-150, 0], [-150, -230], [150, -230], [150, 0]], x, y, s), roof = tr([[-185, -220], [0, -400], [185, -220]], x, y, s), door = tr([[-34, 0], [-34, -120], [34, -120], [34, 0]], x, y, s);
    BD.satin(c, wall, o.wall || pal.mustard, seg(p, 0, 0.45), { ang: 0, needle: false, key: o.key && o.key + 'w' });
    BD.satin(c, roof, o.roof || pal.red, seg(p, 0.3, 0.7), { ang: 90, needle: false, key: o.key && o.key + 'r' });
    BD.satin(c, door, o.door || pal.brown, seg(p, 0.6, 0.85), { ang: 90, gap: 6, needle: false, key: o.key && o.key + 'd' });
    const wp = seg(p, 0.75, 1); [[-95, -165], [95, -165]].forEach(([wx, wy], k) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) BD.cross(c, x + (wx + (i - 1) * 18) * s, y + (wy + (j - 1) * 18) * s, 15 * s, o.win || pal.sky, wp * 9 - (i * 3 + j) * 0.5 - k); });
  };
  BD.tree = (c, x, y, s, p = 1, o = {}) => {
    BD.satin(c, tr([[-20, 0], [-16, -170], [16, -170], [20, 0]], x, y, s), o.trunk || pal.brown, seg(p, 0, 0.3), { ang: 90, gap: 6, needle: false });
    const crown = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, rr = 125 + Math.sin(a * 5) * 12; crown.push([Math.cos(a) * rr, -260 + Math.sin(a) * rr * 0.92]); }
    BD.satin(c, tr(crown, x, y, s), o.col || pal.green, seg(p, 0.2, 0.85), { ang: 60, needle: false, key: o.key });
    if (o.fruit !== false) { const R = prng(7); for (let k = 0; k < 6; k++) BD.knot(c, x + (R() - 0.5) * 170 * s, y + (-260 + (R() - 0.5) * 170) * s, 11 * s, o.fruit || pal.red, (p - 0.85) * 6 - k * 0.15); }
  };
  BD.bird = (c, x, y, s, p = 1, t = 0, o = {}) => {
    const fl = Math.sin(t * 7 + (o.ph || 0)) * 0.5 + 0.5, col = o.col || pal.navy, f = o.flip ? -1 : 1, T = q => tr(q.map(v => [v[0] * f, v[1]]), x, y, s);
    BD.satin(c, T([[-40, -30], [-84, -54], [-78, -12]]), shade(col, 0.8), seg(p, 0, 0.3), { ang: 0, gap: 5, needle: false });
    BD.satin(c, T(circlePts(0, -28, 48, 27, 20)), col, seg(p, 0.1, 0.5), { ang: 0, gap: 6, needle: false });
    BD.satin(c, T(circlePts(42, -50, 21, 20, 14)), col, seg(p, 0.3, 0.6), { ang: 30, gap: 5, needle: false });
    BD.satin(c, T([[58, -55], [80, -47], [58, -41]]), pal.mustard, seg(p, 0.55, 0.7), { ang: 0, gap: 4, needle: false });
    BD.satin(c, T([[-16, -36], [26, -36], [2, -36 - 62 * (0.25 + fl * 0.75)]]), shade(col, 1.35), seg(p, 0.5, 1), { ang: 80, gap: 5, needle: false });
    if (p > 0.6) BD.knot(c, x + 48 * s * f, y - 54 * s, 4.5 * s, pal.white, 1);
  };
  BD.person = (c, x, y, s, st = {}) => {
    const p = st.p ?? 1, t = st.t || 0; if (p <= 0) return null;
    const shirt = st.shirt || pal.coral, trousers = st.trousers || pal.navy, skin = st.skin || pal.skin, hair = st.hair || pal.hair, out = shade(hair, 0.8);
    const P = { down: [102, 78], up: [-125, -55], wave: [102, -60 + Math.sin(t * 8) * 16], hips: [140, 40], hold: [30, 150], cheer: [-140, -40] };
    const ar = P[st.arms] || P.down, aL = (st.armL ?? ar[0]) * D, aR = (st.armR ?? ar[1]) * D, T = (pts) => tr(pts, x, y, s);
    BD.satin(c, T([[-58, -230], [58, -230], [62, -12], [12, -12], [0, -150], [-12, -12], [-62, -12]]), trousers, seg(p, 0, 0.3), { ang: 90, gap: 6, needle: false, key: st.key && st.key + 'tr' });
    BD.satin(c, T([[-66, -14], [-8, -14], [-8, 4], [-66, 4]]), pal.black, seg(p, 0.2, 0.32), { ang: 0, gap: 5, needle: false });
    BD.satin(c, T([[8, -14], [66, -14], [66, 4], [8, 4]]), pal.black, seg(p, 0.2, 0.32), { ang: 0, gap: 5, needle: false });
    const arm = (sx, a, k) => { const len = 165, sh = [sx, -385], tip = [sh[0] + Math.cos(a) * len, sh[1] + Math.sin(a) * len], n = [-Math.sin(a) * 19, Math.cos(a) * 19];
      BD.satin(c, T([[sh[0] + n[0], sh[1] + n[1]], [tip[0] + n[0] * 0.8, tip[1] + n[1] * 0.8], [tip[0] - n[0] * 0.8, tip[1] - n[1] * 0.8], [sh[0] - n[0], sh[1] - n[1]]]), shade(shirt, 0.92), seg(p, 0.5 + k, 0.7 + k), { ang: a / D + 90, gap: 6, needle: false });
      BD.satin(c, T(circlePts(tip[0], tip[1], 20, 20, 14)), skin, seg(p, 0.65 + k, 0.78 + k), { ang: 30, gap: 5, needle: false }); return tip; };
    const hL = arm(-84, aL, 0);
    BD.satin(c, T([[-58, -412], [58, -412], [88, -388], [98, -222], [-98, -222], [-88, -388]]), shirt, seg(p, 0.12, 0.5), { ang: 75, needle: false, key: st.key && st.key + 'sh' });
    const hR = arm(84, aR, 0.04);
    BD.satin(c, T([[-16, -440], [16, -440], [16, -408], [-16, -408]]), shade(skin, 0.9), seg(p, 0.35, 0.45), { ang: 0, gap: 5, needle: false });
    const hst = st.hairStyle || 'short';
    if (hst === 'long') BD.satin(c, T([[-80, -500], [80, -500], [92, -380], [-92, -380]]), shade(hair, 0.9), seg(p, 0.4, 0.55), { ang: 90, gap: 6, needle: false, key: st.key && st.key + 'hl' });
    if (hst === 'bun') BD.satin(c, T(circlePts(0, -578, 30, 28, 16)), hair, seg(p, 0.55, 0.65), { ang: -40, gap: 6, needle: false });
    BD.satin(c, T(circlePts(0, -490, 70, 72, 32)), skin, seg(p, 0.4, 0.62), { ang: 25, needle: false, key: st.key && st.key + 'hd' });
    const cap = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.02 + i / 16 * 0.96); cap.push([Math.cos(a) * 77, -490 + Math.sin(a) * 79]); } for (let i = 16; i >= 0; i--) { const a = Math.PI * (1.12 + i / 16 * 0.76); cap.push([Math.cos(a) * 60, -506 + Math.sin(a) * 46]); }
    BD.satin(c, T(cap), hair, seg(p, 0.55, 0.75), { ang: -35, gap: 6, needle: false, key: st.key && st.key + 'hc' });
    const fp = seg(p, 0.78, 1);
    if (fp > 0) {
      BD.run(c, T(circlePts(0, -490, 72, 74, 36).concat([[72, -490]])), out, fp, { style: 'back', lw: 3.4, len: 11, needle: false });
      const bl = (t + (st.seed || 0)) % 3.3 < 0.12;
      if (bl) { threads(c, [T([[-32, -492], [-16, -492]]).flat(), T([[16, -492], [32, -492]]).flat()], pal.black, 4); }
      else { BD.knot(c, x - 24 * s, y - 492 * s, 7.5 * s, pal.black, (fp - 0.2) * 5); BD.knot(c, x + 24 * s, y - 492 * s, 7.5 * s, pal.black, (fp - 0.25) * 5); }
      BD.knot(c, x - 44 * s, y - 466 * s, 9 * s, pal.pink, (fp - 0.4) * 4); BD.knot(c, x + 44 * s, y - 466 * s, 9 * s, pal.pink, (fp - 0.4) * 4);
      const m = st.mouth || 'smile';
      if (m === 'o') BD.knot(c, x, y - 458 * s, 9 * s, pal.red, (fp - 0.5) * 4);
      else { const mp = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.15 + i / 8 * 0.7); mp.push([Math.cos(a) * 20, -470 + Math.sin(a) * (m === 'flat' ? 4 : 14)]); } BD.run(c, T(mp), pal.red, seg(fp, 0.5, 1), { style: 'back', lw: 4, len: 8, needle: false }); }
    }
    if (p < 1 && st.needle !== false) { const q = T([[110, -300 + Math.sin(t * 3) * 40]])[0]; BD.needle(c, q[0], q[1], -0.7 + Math.sin(t * 4) * 0.3, t, { col: shirt }); }
    const H = T([[0, -560]])[0]; return { head: H, handL: T([hL])[0], handR: T([hR])[0] };
  };

  // ═════════════ transition: fabric panel with stitched hems ═════════════
  BD.swap = (c, t, tc, o = {}) => {
    const tin = o.in ?? 0.4, tout = o.out ?? 0.45; if (t < tc - tin || t > tc + tout) return;
    const col = o.col || pal.mustard;
    const yb = t < tc ? lp(-40, BH + 50, ios((t - (tc - tin)) / tin)) : lp(BH + 50, 2 * BH + 140, ios((t - tc) / tout)), ytop = yb - BH - 90;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const zig = []; const z = 18; for (let x = 0; x <= BW; x += z) zig.push([x, ytop - ((x / z) % 2 ? 0 : z * 0.7)]); for (let x = BW; x >= 0; x -= z) zig.push([x, yb + ((x / z) % 2 ? 0 : z * 0.7)]);
    c.save(); c.shadowColor = 'rgba(30,15,5,0.45)'; c.shadowBlur = 30; c.shadowOffsetY = 16; pathPts(c, zig); c.fillStyle = col; c.fill(); c.restore();
    c.save(); pathPts(c, zig); c.clip(); c.fillStyle = 'rgba(255,255,255,0.22)'; for (let x = 0; x < BW; x += 72) c.fillRect(x, ytop - 30, 36, BH + 200); for (let y = Math.floor(ytop / 72) * 72; y < yb + 40; y += 72) c.fillRect(0, y, BW, 36);
    c.globalAlpha = 0.35; c.globalCompositeOperation = 'multiply'; c.drawImage(linen(pal.fabric), 0, 0, 1100, 1100, 0, ytop, BW, BH + 120); c.restore();
    BD.run(c, [[20, yb - 34], [BW - 20, yb - 34]], pal.cream, 1, { lw: 6, len: 24, gap: 14, needle: false });
    BD.run(c, [[20, ytop + 34], [BW - 20, ytop + 34]], pal.cream, 1, { lw: 6, len: 24, gap: 14, needle: false });
    c.restore();
  };

  // ═════════════ captions: embroidered words on a linen label ═════════════
  const CAPS = BD.capStyle = BD.capStyle || { y: 300, size: 86, maxW: 820, lead: 0.25, ink: null, em: null, label: '#f6efe0', space: 0.3 };
  BD.capHide = BD.capHide || (t => t > durEnd() - 0.25);
  BD.captions = (c, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || BD.capHide(t)) return;
    const L = capLayout('bd', sz => TF(sz), CAPS), it = capNow(L, t, CAPS.lead); if (!it) return;
    const t0 = Math.max(0, WORDS[it.idx[0]].s - CAPS.lead), ex = cl((t - (it.ph.end - 0.02)) / 0.12), inA = cl((t - t0) / 0.14);
    const inkC = CAPS.ink || pal.ink, emC = CAPS.em || (typeof THEME !== 'undefined' && THEME.accent) || pal.accent;
    const size = it.size, lh = size * 1.18;
    // the label grows with the words: width of the longest visible line, one more row when the next line starts
    let vw = 0, nL = 0; it.lines.forEach(Lk => { let w = 0, any = false; Lk.forEach((j, q) => { const ta = Math.max(0, WORDS[it.idx[j]].s - CAPS.lead), u = oc(cl((t - ta + 0.06) / 0.2)); if (u > 0) { any = true; w += (q ? it.sp : 0) + it.ws[j] * u; } }); if (any) { nL++; vw = Math.max(vw, w); } });
    nL = Math.max(1, nL); const W = Math.max(size * 2.2, vw + size * 0.95), Wf = Math.max(...it.lineW) + size * 0.95, Hh = nL * lh + size * 0.55, cy = (o.y ?? CAPS.y) - (it.lines.length - nL) * lh * 0.5;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = (1 - ex) * inA; c.translate(540 - Wf / 2 + W / 2, cy + (1 - oc(inA)) * -16); c.rotate(-0.8 * D);
    const P = pinked(-W / 2, -Hh / 2, W, Hh, 10);
    c.save(); c.shadowColor = 'rgba(30,15,5,0.4)'; c.shadowBlur = 14; c.shadowOffsetY = 8; pathPts(c, P); c.fillStyle = o.label || CAPS.label; c.fill(); c.restore();
    c.save(); pathPts(c, P); c.clip(); c.globalAlpha *= 0.6; c.globalCompositeOperation = 'multiply'; c.drawImage(linen(pal.fabric), 0, 0, 500, 300, -W / 2, -Hh / 2, W, Hh); c.restore();
    const m = 14; BD.run(c, [[-W / 2 + m, -Hh / 2 + m], [W / 2 - m, -Hh / 2 + m], [W / 2 - m, Hh / 2 - m], [-W / 2 + m, Hh / 2 - m], [-W / 2 + m, -Hh / 2 + m]], emC, 1, { lw: 4, len: 14, gap: 9, needle: false, shadow: false });
    it.lines.forEach((Lk, li) => {
      if (li >= nL) return; let xx = -W / 2 + size * 0.475; const yy = -Hh / 2 + size * 0.28 + lh * (li + 0.5);
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(0, WORDS[wi_].s - CAPS.lead), u = cl((t - ta) / 0.24), em = it.em.has(wi_);
        if (u > 0) BD.text(c, capText(it, j), xx, yy, size, em ? emC : inkC, u, { align: 'left' });
        xx += it.ws[j] + it.sp;
      });
    });
    c.restore();
  };
})();
