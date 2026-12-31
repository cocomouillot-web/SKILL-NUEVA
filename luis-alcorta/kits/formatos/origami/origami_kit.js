/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ origami_kit.js · format "origami" · FOLDED PAPER kit (window.OG) ═══════════════════════
// Origami as reusable, pure-of-t drawing functions. Draw on K. Every function draws in the ctx's CURRENT coordinates
// (scene space inside draw(), screen space inside back()/top()). Textures are built once from fixed seeds and cached.
//
// ── LOOK ── a soft studio backdrop (seamless sweep, light pool, vignette); figures made of FACETS of coloured paper
//    (two-tone: colour on the front, white on the back), each facet with its own light, crisp crease highlights and a soft
//    cast shadow. Figures FOLD THEMSELVES in front of the camera: every facet swings in around its hinge edge (showing the
//    white back while it turns), and unfold away the same way. Captions are folded paper ribbons that flip down from a
//    hinge. Transitions are two big paper flaps folding over the frame.
//
// ── TIME ── figures take `age` = t - t0 (nothing before 0; folds in over st.dur, default 1.0 s) and `out` = t - tExit
//    (unfolds away). OG.prog(t, t0, dur) gives an eased 0..1.
//
// ── BACKDROP (screen space, in back(T, K, t)) ──
//    OG.bg(K, t, o)                 o: { mood: 'sky'|'sand'|'mint'|'blush'|'night', cols: [top, mid, floor], floor: 1460 }
//    OG.paperTop(K, a = 0.35)       fine paper-fibre grain over everything (OG.captions does it for you)
//
// ── FIGURES (scene space, origin = the figure's base centre, ~300-500 px at s = 1) ──
//    OG.figure(K, name, x, y, s, st) names: crane fox boat house heart star fish butterfly tree plane sun moon cloud
//                                   mountain tulip person sheet.   st: { t, age, dur: 1.0, out, col, col2, cols: {a, b, d, ...},
//                                   rot (deg), flip (mirror), sx, sy, lift (px above its shadow), shadow: true, eyes: true,
//                                   flapT (t → wings flap: crane, butterfly), flapF: 1.6, fold (sheet: 0..1 diagonal fold),
//                                   person: armL / armR (deg, 90 = down, -90 = up) or arms: 'down'|'up'|'wave'|'hips'|'hold',
//                                   skin, hair, hairStyle: 'short'|'bob'|'bun' }  returns { top, mid, base } anchors in scene space.
//    OG.facets(K, F, x, y, s, st)   your OWN faceted prop: F = [{ p: [[x, y], ...], c: 'a'|'#hex', k: tone (0.7 dark … 1.2 light),
//                                   h: [i, j] hinge edge (default [0, 1]) or hp: [[x, y], [x, y]], flap: 0..1, o: 0..1 fold order }]
//    OG.auto(pts, c, o)             facets for ANY outline: fan from an apex, each facet lit by its angle to the light
//                                   (o: { apex: [x, y], k: 1 }) → F for OG.facets. Clouds, gems, rocks, blobs, letters' plates.
//    OG.toneFor(angRad)             facet tone for a surface facing that way (light from the top-left).
//    OG.drop(age, h = 420)          { dy, sx, sy } a figure dropped onto the table: falls, squashes, settles.
//    OG.idle(t, seed)               { dy, r } a slow paper float for anything that landed.
//
// ── PAPER BITS ──
//    OG.confetti(K, x, y, age, o)   paper squares that burst, flip and fall (o: { n: 26, r: 380, cols, seed, size: 1 })
//    OG.thread(K, x, y0, y1, t, o)  a hanging thread that sways (o: { col, sway: 1, seed })  returns the bottom point
//    OG.crease(K, x0, y0, x1, y1, p) a fold line drawn in (valley crease) on any paper
//
// ── TRANSITION ── OG.fold(K, t, tCut, o) two paper flaps fold over the frame by tCut and unfold after it. Call it in the
//    top() of BOTH scenes around the cut. o: { col, col2, in: 0.42, out: 0.5 }
//
// ── CAPTIONS ── OG.captions(K, t, o) in every scene's top(): the engine's phrases (PHRASES / captions.emphasize / swaps are
//    respected) on folded paper ribbons with swallowtail ends; each ribbon flips down from its top hinge, words appear as
//    they are spoken, the key word is printed in the accent with a crease under it.
//    Overrides: OG.capStyle = { y: 300, size: 92, maxW: 860, paper, ink, em }; OG.capHide(t) (default: last 0.25 s).
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const OG = window.OG = {};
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

  // ═════════════ palette ═════════════
  const pal = OG.pal = {
    ink: '#1f2638', accent: '#e4553f',
    red: '#e0483a', coral: '#f17b5d', orange: '#f29b38', yellow: '#f4c842', lime: '#a9c94a', green: '#4fa463', teal: '#2a9d94',
    blue: '#3b78d0', navy: '#2b3c72', purple: '#7a5bc2', pink: '#ee7ea5', white: '#f8f5ef', kraft: '#c99f74', brown: '#8a5a3c',
    grey: '#98a2ad', black: '#2b2e35', skin: '#f0c6a0', hair: '#3a2a26', glow: '#ffe6a3',
  };
  OG.shade = shade; OG.mix = mix; OG.prog = prog; OG.rgba = rgba;
  const LIGHT = -128 * D;
  const toneFor = OG.toneFor = a => 0.9 + 0.2 * Math.cos(a - LIGHT);

  // ═════════════ backdrop ═════════════
  const BGS = OG.backdrops = {
    sky: ['#86b2c4', '#e3eef0', '#c9dce1'], sand: ['#d4b083', '#f5e8d3', '#e2cdac'], mint: ['#84bfa2', '#e7f3ec', '#c9e2d4'],
    blush: ['#df9d93', '#fae9e3', '#ecccc3'], night: ['#16213a', '#35496f', '#24324f'],
  };
  OG.bg = (c, t, o = {}) => {
    const b = o.cols || BGS[o.mood || 'sky'] || BGS.sky, fy = (o.floor ?? 1460) / BH;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, BH);
    g.addColorStop(0, b[0]); g.addColorStop(fy * 0.86, b[1]); g.addColorStop(Math.min(1, fy + 0.015), mix(b[1], b[2], 0.6)); g.addColorStop(1, b[2]);
    c.fillStyle = g; c.fillRect(0, 0, BW, BH);
    const r = c.createRadialGradient(540, fy * BH - 380, 30, 540, fy * BH - 380, 820);
    r.addColorStop(0, 'rgba(255,255,255,0.32)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, BW, BH);
    const v = c.createRadialGradient(540, 980, 420, 540, 980, 1260);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,20,30,0.24)'); c.fillStyle = v; c.fillRect(0, 0, BW, BH);
    c.restore();
  };
  let GRAIN = null;
  OG.paperTop = (c, a = 0.35) => {
    if (!GRAIN) {
      GRAIN = mk(540, 960); const x = GRAIN.getContext('2d'), R = prng(77); x.fillStyle = '#fff'; x.fillRect(0, 0, 540, 960);
      for (let i = 0; i < 9000; i++) { const g = 200 + R() * 55; x.fillStyle = `rgba(${g},${g},${g - 4},${0.25 + R() * 0.4})`; x.fillRect(R() * 540, R() * 960, 1 + R() * 1.5, 1); }
      x.strokeStyle = 'rgba(170,165,155,0.18)'; x.lineWidth = 0.6;
      for (let i = 0; i < 420; i++) { const px = R() * 540, py = R() * 960, an = R() * TAU, l = 4 + R() * 10; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an + 1) * l * 0.5, py + Math.sin(an + 1) * l * 0.5, px + Math.cos(an) * l, py + Math.sin(an) * l); x.stroke(); }
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.drawImage(GRAIN, 0, 0, BW, BH); c.restore();
  };

  // ═════════════ facets ═════════════
  const foldPt = (p, a, b, k) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, u = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, fx = a[0] + u * dx, fy = a[1] + u * dy; return [fx + (p[0] - fx) * k, fy + (p[1] - fy) * k]; };
  OG.foldPt = foldPt;
  function resolve(F, st, cols) {
    const t = st.t || 0, age = st.age ?? 99, dur = st.dur ?? 1.0, n = F.length, out = [];
    const colOf = key => (key === 'back' ? (cols.back || pal.white) : (cols[key] || pal[key] || key));
    F.forEach((f, i) => {
      const ord = f.o ?? (n > 1 ? i / (n - 1) : 0);
      let u = 1;
      if (age < 99) u = cl((age - ord * dur * 0.6) / (dur * 0.4));
      if (st.out != null && st.out > 0) u = Math.min(u, 1 - cl((st.out - (1 - ord) * 0.3) / 0.28));
      if (u <= 0) return;
      let k = u < 1 ? Math.cos(Math.PI * (1 - ios(u))) : 1;
      if (f.flap && st.flapT != null) { const ph = Math.sin(st.flapT * TAU * (st.flapF || 1.6) + (f.ph || 0)) * 0.5 + 0.5; k *= lp(1, 0.22, ph * f.flap); }
      let pts = f.p;
      if (k !== 1) { const a = f.hp ? f.hp[0] : f.p[(f.h || [0, 1])[0]], b = f.hp ? f.hp[1] : f.p[(f.h || [0, 1])[1]]; pts = f.p.map(p => foldPt(p, a, b, k)); }
      const back = k < 0, base = back ? (cols.back || pal.white) : colOf(f.c || 'a');
      out.push({ pts, fill: shade(base, (back ? 0.96 : (f.k ?? 1)) * lp(0.86, 1, Math.abs(k))), a: f.a ?? 1 });
    });
    return out;
  }
  function paint(c, P, st) {
    if (!P.length) return;
    if (st.shadow !== false) {
      c.save(); c.shadowColor = `rgba(18,28,40,${st.shA ?? 0.26})`; c.shadowBlur = 24; c.shadowOffsetX = 12; c.shadowOffsetY = 18;
      for (const f of P) { pathPts(c, f.pts); c.fillStyle = f.fill; c.fill(); }
      c.restore();
    }
    c.lineJoin = 'round';
    for (const f of P) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of f.pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
      const g = c.createLinearGradient(x0, y0, x1 + 1, y1 + 1); g.addColorStop(0, shade(f.fill, 1.07)); g.addColorStop(1, shade(f.fill, 0.93));
      c.globalAlpha = f.a; pathPts(c, f.pts); c.fillStyle = g; c.fill(); c.strokeStyle = f.fill; c.lineWidth = 1.3; c.stroke(); c.globalAlpha = 1;
    }
    c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,0.28)';
    for (const f of P) { pathPts(c, f.pts); c.stroke(); }
  }
  OG.auto = (pts, col = 'a', o = {}) => {
    let cx = 0, cy = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(p => { cx += p[0]; cy += p[1]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    cx /= pts.length; cy /= pts.length; const ap = o.apex || [cx - (x1 - x0) * 0.1, cy - (y1 - y0) * 0.1], F = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ang = Math.atan2((a[1] + b[1]) / 2 - ap[1], (a[0] + b[0]) / 2 - ap[0]);
      F.push({ p: [ap, a, b], c: col, k: toneFor(ang) * (o.k || 1), h: [1, 2], o: i / pts.length });
    }
    return F;
  };
  const radial = (cx, cy, n, R, r, col, o = {}) => {   // a star/rays shape: n spikes, two facets each
    const F = [];
    for (let i = 0; i < n; i++) {
      const a = (o.a0 ?? -90) * D + i * TAU / n, h = TAU / n / 2, tip = [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
      const l = [cx + Math.cos(a - h) * r, cy + Math.sin(a - h) * r], rr = [cx + Math.cos(a + h) * r, cy + Math.sin(a + h) * r], c0 = o.center ? [cx, cy] : null;
      if (c0) { F.push({ p: [c0, l, tip], c: col, k: toneFor(a - h / 2), h: [0, 1] }); F.push({ p: [c0, tip, rr], c: col, k: toneFor(a + h / 2) * 0.92, h: [0, 2] }); }
      else F.push({ p: [l, tip, rr], c: col, k: toneFor(a) * (i % 2 ? 0.92 : 1.05), h: [0, 2] });
    }
    return F;
  };

  // ═════════════ the figure library (local coords, base centre at 0,0) ═════════════
  const FIG = OG.FIG = {};
  FIG.crane = { w: 500, def: { a: pal.red }, eye: [[236, -246]], top: [0, -350], f: [
    { p: [[-30, -132], [40, -128], [-75, -330]], k: 0.7, h: [0, 1], flap: 1, ph: 0.4 },
    { p: [[-100, -105], [-62, -120], [-238, -272]], k: 1.02 }, { p: [[-100, -105], [-238, -272], [-128, -112]], k: 0.78, h: [0, 2] },
    { p: [[96, -105], [60, -120], [226, -262]], k: 1.08 }, { p: [[96, -105], [226, -262], [128, -112]], k: 0.8, h: [0, 2] },
    { p: [[226, -262], [212, -250], [276, -226]], k: 0.92, h: [0, 1] },
    { p: [[-112, -100], [0, -40], [0, -100]], k: 0.74 }, { p: [[0, -100], [0, -40], [112, -100]], k: 0.86 },
    { p: [[-112, -100], [0, -100], [0, -146]], k: 1.0, h: [0, 1] }, { p: [[0, -100], [112, -100], [0, -146]], k: 1.12, h: [0, 1] },
    { p: [[-44, -126], [8, -124], [32, -352]], k: 1.16, h: [0, 1], flap: 1 }, { p: [[8, -124], [62, -120], [32, -352]], k: 0.95, h: [0, 1], flap: 1 },
  ] };
  FIG.fox = { w: 360, def: { a: pal.orange, b: pal.white, d: pal.black }, eye: [[-62, -178], [62, -178]], eyeSlit: true, top: [0, -430], f: [
    { p: [[-170, -290], [-70, -290], [-150, -432]], k: 1.12 }, { p: [[-140, -298], [-92, -298], [-138, -392]], c: 'd', k: 0.95 },
    { p: [[70, -290], [170, -290], [150, -432]], k: 0.84 }, { p: [[92, -298], [140, -298], [138, -392]], c: 'd', k: 0.8 },
    { p: [[-170, -290], [0, -290], [0, 0]], k: 1.05 }, { p: [[0, -290], [170, -290], [0, 0]], k: 0.8 },
    { p: [[-82, -140], [0, -140], [0, 0]], c: 'b', k: 1.0 }, { p: [[0, -140], [82, -140], [0, 0]], c: 'b', k: 0.84 },
    { p: [[-17, -30], [17, -30], [0, 0]], c: 'd', k: 1 },
  ] };
  FIG.boat = { w: 420, def: { a: pal.blue }, top: [0, -380], f: [
    { p: [[-120, -130], [0, -130], [0, -382]], k: 1.12 }, { p: [[0, -130], [120, -130], [0, -382]], k: 0.88 },
    { p: [[-212, -132], [0, -132], [0, 0], [-140, 0]], k: 0.98 }, { p: [[0, -132], [212, -132], [140, 0], [0, 0]], k: 0.8 },
    { p: [[-212, -132], [-150, -132], [-176, -176]], k: 1.1, h: [0, 1] }, { p: [[150, -132], [212, -132], [176, -176]], k: 0.86, h: [0, 1] },
  ] };
  FIG.house = { w: 380, def: { a: pal.yellow, b: pal.red, d: pal.navy, win: pal.glow }, top: [0, -420], f: [
    { p: [[-150, -250], [0, -250], [0, 0], [-150, 0]], k: 1.0 }, { p: [[0, -250], [150, -250], [150, 0], [0, 0]], k: 0.84 },
    { p: [[-36, -132], [36, -132], [36, 0], [-36, 0]], c: 'd', k: 0.95 },
    { p: [[-118, -205], [-60, -205], [-60, -147], [-118, -147]], c: 'win', k: 1 }, { p: [[60, -205], [118, -205], [118, -147], [60, -147]], c: 'win', k: 0.92 },
    { p: [[-186, -240], [0, -240], [0, -420]], c: 'b', k: 1.12 }, { p: [[0, -240], [186, -240], [0, -420]], c: 'b', k: 0.8 },
  ] };
  FIG.heart = { w: 400, def: { a: pal.red }, top: [0, -320], f: [
    { p: [[0, -250], [-110, -322], [-202, -232]], k: 1.16, h: [0, 2] }, { p: [[0, -250], [-202, -232], [0, 0]], k: 1.0, h: [0, 2] },
    { p: [[0, -250], [0, 0], [202, -232]], k: 0.8, h: [0, 1] }, { p: [[0, -250], [202, -232], [110, -322]], k: 0.92, h: [0, 1] },
  ] };
  FIG.star = { w: 420, def: { a: pal.yellow }, top: [0, -430], f: radial(0, -215, 5, 215, 88, 'a', { center: true }) };
  FIG.sun = { w: 440, def: { a: pal.yellow, b: pal.orange }, top: [0, -440], f: [...radial(0, -220, 12, 220, 140, 'b'), ...OG.auto(circlePts(0, -220, 128, 128, 10, -90 * D), 'a', { apex: [-20, -240] })] };
  FIG.moon = { w: 300, def: { a: '#f3e3a6' }, top: [0, -360], f: OG.auto((() => { const o = []; for (let i = 0; i <= 8; i++) { const a = (-110 + i * 27.5) * D; o.push([Math.cos(a) * 170, -180 + Math.sin(a) * 170]); } for (let i = 8; i >= 0; i--) { const a = (-100 + i * 25) * D; o.push([-60 + Math.cos(a) * 150, -180 + Math.sin(a) * 140]); } return o; })(), 'a', { apex: [70, -190] }) };
  FIG.cloud = { w: 420, def: { a: pal.white }, top: [0, -180], f: OG.auto([[-205, 0], [-214, -58], [-160, -108], [-96, -98], [-56, -168], [26, -182], [92, -124], [152, -134], [208, -72], [200, 0]], 'a', { apex: [-20, -80] }) };
  FIG.mountain = { w: 600, def: { a: pal.navy, b: pal.white, c2: pal.teal }, top: [-60, -380], f: [
    { p: [[40, 0], [200, -262], [200, 0]], c: 'c2', k: 1.0 }, { p: [[200, -262], [330, 0], [200, 0]], c: 'c2', k: 0.76 },
    { p: [[-262, 0], [-60, -380], [-40, 0]], k: 1.1 }, { p: [[-60, -380], [142, 0], [-40, 0]], k: 0.76 },
    { p: [[-60, -380], [-122, -262], [-58, -286]], c: 'b', k: 1.08, h: [0, 2] }, { p: [[-60, -380], [-58, -286], [0, -268]], c: 'b', k: 0.86, h: [0, 1] },
  ] };
  FIG.tree = { w: 300, def: { a: pal.green, d: pal.brown }, top: [0, -450], f: [
    { p: [[-18, -62], [18, -62], [18, 0], [-18, 0]], c: 'd', k: 0.9 },
    { p: [[-152, -60], [0, -262], [0, -60]], k: 1.05 }, { p: [[0, -262], [152, -60], [0, -60]], k: 0.78 },
    { p: [[-122, -180], [0, -362], [0, -180]], k: 1.1 }, { p: [[0, -362], [122, -180], [0, -180]], k: 0.82 },
    { p: [[-88, -298], [0, -452], [0, -298]], k: 1.15 }, { p: [[0, -452], [88, -298], [0, -298]], k: 0.86 },
  ] };
  FIG.tulip = { w: 240, def: { a: pal.pink, g: pal.green }, top: [0, -320], f: [
    { p: [[-7, -212], [7, -212], [7, 0], [-7, 0]], c: 'g', k: 0.9 },
    { p: [[-4, -60], [-110, -172], [-30, -104]], c: 'g', k: 1.08, h: [0, 2] }, { p: [[-4, -60], [-30, -104], [-4, -128]], c: 'g', k: 0.82, h: [0, 2] },
    { p: [[-70, -300], [-35, -265], [0, -205], [-55, -235]], k: 1.12, h: [2, 3] }, { p: [[-35, -265], [0, -322], [0, -205]], k: 1.0, h: [2, 0] },
    { p: [[0, -322], [35, -265], [0, -205]], k: 0.86, h: [0, 2] }, { p: [[35, -265], [70, -300], [55, -235], [0, -205]], k: 0.76, h: [3, 0] },
  ] };
  FIG.fish = { w: 420, def: { a: pal.teal, b: pal.orange }, eye: [[86, -158]], top: [0, -265], f: [
    { p: [[-140, -140], [-250, -226], [-214, -140]], k: 1.05 }, { p: [[-140, -140], [-214, -140], [-250, -54]], k: 0.8 },
    { p: [[-20, -205], [50, -214], [-62, -266]], c: 'b', k: 0.92 },
    { p: [[-140, -140], [10, -236], [10, -140]], k: 1.12 }, { p: [[10, -236], [152, -140], [10, -140]], k: 0.95 },
    { p: [[-140, -140], [10, -140], [10, -44]], k: 0.88 }, { p: [[10, -140], [152, -140], [10, -44]], k: 0.74 },
  ] };
  FIG.butterfly = { w: 480, def: { a: pal.purple, b: pal.pink, d: pal.black }, top: [0, -340], f: [
    { p: [[0, -205], [-236, -336], [-200, -186]], k: 1.12, hp: [[0, -270], [0, -80]], flap: 1 },
    { p: [[0, -195], [-196, -184], [-150, -60]], c: 'b', k: 0.92, hp: [[0, -270], [0, -80]], flap: 1 },
    { p: [[0, -205], [200, -186], [236, -336]], k: 0.9, hp: [[0, -270], [0, -80]], flap: 1 },
    { p: [[0, -195], [150, -60], [196, -184]], c: 'b', k: 0.74, hp: [[0, -270], [0, -80]], flap: 1 },
    { p: [[0, -262], [13, -200], [0, -88], [-13, -200]], c: 'd', k: 1 },
  ] };
  FIG.plane = { w: 460, def: { a: pal.white }, top: [0, -120], f: [
    { p: [[230, -70], [-150, -80], [-128, 6]], k: 0.7 },
    { p: [[230, -70], [-150, -80], [-216, -26]], k: 0.9 },
    { p: [[230, -70], [-212, -176], [-150, -80]], k: 1.14 },
  ] };
  FIG.sheet = { w: 340, def: { a: pal.red }, top: [0, -340], gen: st => {
    const f = cl(st.fold || 0), k = Math.cos(Math.PI * f), A = [-160, -330], B = [160, -330], C = [160, -10], Dd = [-160, -10];
    return [{ p: [B, C, Dd], k: 0.92 }, { p: [A, B, Dd].map(p => foldPt(p, B, Dd, k)), c: k < 0 ? 'back' : 'a', k: k < 0 ? 1.0 : 1.08, h: [1, 2] }];
  } };
  FIG.person = { w: 260, def: { a: pal.teal, b: pal.navy, skin: pal.skin, hair: pal.hair }, top: [0, -430], gen: st => {
    const P = { down: [104, 76], up: [-128, -52], wave: [104, -60 + Math.sin((st.t || 0) * 9) * 18], hips: [140, 40], hold: [150, 30], cheer: [-140, -40] };
    const ar = P[st.arms] || P.down, aL = (st.armL ?? ar[0]) * D, aR = (st.armR ?? ar[1]) * D, F = [];
    const arm = (sx, a, k) => { const len = 172, tip = [sx + Math.cos(a) * len, -282 + Math.sin(a) * len], nx = -Math.sin(a) * 15, ny = Math.cos(a) * 15, s0 = [sx, -282];
      F.push({ p: [[sx + nx, -282 + ny], tip, s0], c: 'a', k: k * 1.06, h: [0, 2] }, { p: [s0, tip, [sx - nx, -282 - ny]], c: 'a', k: k * 0.8, h: [0, 2] });
      F.push({ p: [[tip[0] - 12, tip[1]], [tip[0], tip[1] - 12], [tip[0] + 12, tip[1]], [tip[0], tip[1] + 12]], c: 'skin', k: 1 }); };
    F.push({ p: [[-40, -124], [-12, -124], [-16, 0], [-46, 0]], c: 'b', k: 0.82 }, { p: [[12, -124], [40, -124], [46, 0], [16, 0]], c: 'b', k: 0.96 });
    arm(-44, aL, 1.0);
    F.push({ p: [[-48, -292], [0, -292], [0, -94], [-120, -94]], c: 'a', k: 1.08 }, { p: [[0, -292], [48, -292], [120, -94], [0, -94]], c: 'a', k: 0.84 });
    F.push({ p: [[-30, -292], [30, -292], [0, -250]], c: 'b', k: 1.1 });
    arm(44, aR, 0.94);
    OG.auto(circlePts(0, -362, 60, 62, 6, -90 * D), 'skin', { apex: [-8, -370] }).forEach(f => F.push(f));
    const hst = st.hairStyle || 'short';
    if (hst === 'bun') OG.auto(circlePts(0, -440, 30, 28, 7), 'hair', { apex: [-6, -446] }).forEach(f => F.push(f));
    F.push({ p: [[-64, -362], [-54, -404], [-18, -428], [26, -426], [58, -402], [64, -362], [36, -392], [-30, -394]], c: 'hair', k: 1.0, h: [0, 5] });
    if (hst === 'bob') { F.push({ p: [[-66, -372], [-36, -392], [-46, -330], [-74, -304]], c: 'hair', k: 1.1, h: [0, 1] }, { p: [[66, -372], [74, -304], [46, -330], [36, -392]], c: 'hair', k: 0.82, h: [0, 3] }); }
    return F;
  }, eye: [[-21, -356], [21, -356]] };

  // ═════════════ drawing a figure ═════════════
  OG.facets = (c, F, x, y, s = 1, st = {}) => {
    if (st.age != null && st.age < 0) return null;
    const cols = Object.assign({}, st.def || {}, st.cols || {}); if (st.col) cols.a = st.col; if (st.col2) cols.b = st.col2;
    c.save(); c.translate(x, y - (st.lift || 0)); c.rotate((st.rot || 0) * D); c.scale(s * (st.flip ? -1 : 1) * (st.sx ?? 1), s * (st.sy ?? 1));
    paint(c, resolve(F, st, cols), st); c.restore(); return null;
  };
  OG.figure = (c, name, x, y, s = 1, st = {}) => {
    const fg = FIG[name]; if (!fg) return null;
    if (st.age != null && st.age < 0) return null;
    const vis = st.age == null ? 1 : cl(st.age / ((st.dur ?? 1) * 0.6)), gone = st.out ? cl(st.out / 0.5) : 0;
    if (st.ground !== false && st.shadow !== false) {
      const lift = st.lift || 0, w = fg.w * s * 0.42 * (1 - Math.min(0.5, lift / 900));
      c.save(); c.globalAlpha = 0.22 * vis * (1 - gone) * (1 - Math.min(0.7, lift / 700)); const g = c.createRadialGradient(x, y, 1, x, y, w);
      g.addColorStop(0, 'rgba(20,30,40,1)'); g.addColorStop(1, 'rgba(20,30,40,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w, w * 0.16, 0, 0, TAU); c.fill(); c.restore();
    }
    const cols = Object.assign({}, fg.def, st.cols || {}); if (st.col) cols.a = st.col; if (st.col2) cols.b = st.col2; if (st.skin) cols.skin = st.skin; if (st.hair) cols.hair = st.hair;
    const F = fg.gen ? fg.gen(st) : fg.f;
    c.save(); c.translate(x, y - (st.lift || 0)); c.rotate((st.rot || 0) * D); const fx = s * (st.flip ? -1 : 1) * (st.sx ?? 1), fy = s * (st.sy ?? 1); c.scale(fx, fy);
    paint(c, resolve(F, st, cols), st);
    if (fg.eye && st.eyes !== false && vis * (1 - gone) > 0.95) {
      const tt = st.t || 0, bl = (tt + (st.seed || 0)) % 3.7 < 0.12 ? 0.15 : 1;
      for (const e of fg.eye) { c.fillStyle = pal.black; c.beginPath(); if (fg.eyeSlit) c.ellipse(e[0], e[1], 15, 5 * bl, (e[0] < 0 ? 18 : -18) * D, 0, TAU); else c.ellipse(e[0], e[1], 7.5, 7.5 * bl, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(e[0] + 2.5, e[1] - 2.5, 2.2, 0, TAU); c.fill(); }
      if (name === 'person' && st.smile !== false) { c.strokeStyle = shade(cols.skin || pal.skin, 0.45); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(0, -342, 12, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    }
    c.restore();
    const lf = st.lift || 0, tp = fg.top || [0, -300];
    return { base: [x, y], top: [x + tp[0] * fx, y - lf + tp[1] * fy], mid: [x + tp[0] * fx * 0.5, y - lf + tp[1] * fy * 0.5] };
  };
  OG.drop = (age, h = 420) => {
    if (age < 0) return { dy: -h, sx: 1, sy: 1 };
    const fall = 0.32; if (age < fall) { const u = age / fall; return { dy: -h * (1 - u * u), sx: 0.96, sy: 1.05 }; }
    const a = age - fall, sq = wob(a, 2.6, 7) * 0.14; return { dy: 0, sx: 1 + sq, sy: 1 - sq };
  };
  OG.idle = (t, seed = 0) => ({ dy: Math.sin(t * 1.7 + seed * 2.1) * 6, r: Math.sin(t * 1.1 + seed) * 1.6 });

  // ═════════════ paper bits ═════════════
  OG.confetti = (c, x, y, age, o = {}) => {
    if (age < 0 || age > (o.dur || 2.2)) return; const R = prng(o.seed || 5), n = o.n || 26, cols = o.cols || [pal.red, pal.yellow, pal.teal, pal.blue, pal.pink, pal.orange];
    for (let i = 0; i < n; i++) {
      const an = R() * TAU, sp = (0.4 + R() * 0.6) * (o.r || 380), vx = Math.cos(an) * sp, vy = Math.sin(an) * sp - 420 * R(), sz = (14 + R() * 16) * (o.size || 1);
      const px = x + vx * age, py = y + vy * age + 620 * age * age, flip = Math.cos(age * (6 + R() * 8) + R() * 6), col = cols[i % cols.length];
      c.save(); c.globalAlpha = 1 - cl((age - (o.dur || 2.2) + 0.4) / 0.4); c.translate(px, py); c.rotate(R() * TAU + age * (R() - 0.5) * 8); c.scale(1, flip);
      c.fillStyle = flip < 0 ? pal.white : shade(col, 0.9 + 0.2 * Math.abs(flip)); c.fillRect(-sz / 2, -sz / 2, sz, sz); c.restore();
    }
  };
  OG.thread = (c, x, y0, y1, t, o = {}) => {
    const sw = Math.sin(t * 1.3 + (o.seed || 0)) * 10 * (o.sway ?? 1), bx = x + sw;
    c.save(); c.strokeStyle = o.col || 'rgba(60,60,70,0.55)'; c.lineWidth = o.lw || 2; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + sw * 0.3, (y0 + y1) / 2, bx, y1); c.stroke(); c.restore();
    return [bx, y1];
  };
  OG.crease = (c, x0, y0, x1, y1, p = 1) => {
    if (p <= 0) return; const x = lp(x0, x1, cl(p)), y = lp(y0, y1, cl(p));
    c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,0.13)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0 + 1.5, y0 + 1.5); c.lineTo(x + 1.5, y + 1.5); c.stroke(); c.restore();
  };

  // ═════════════ transition: two flaps fold over the frame ═════════════
  OG.fold = (c, t, tc, o = {}) => {
    const tin = o.in ?? 0.42, tout = o.out ?? 0.5; if (t < tc - tin || t > tc + tout) return;
    const u = t < tc ? ios((t - (tc - tin)) / tin) : 1 - ios((t - tc) / tout);
    if (u <= 0.002) return;
    const colA = o.col || pal.coral, colB = o.col2 || shade(colA, 0.84), TL = [0, 0], TR = [BW, 0], BL = [0, BH], BR = [BW, BH];
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const flap = (pts, hingeA, hingeB, col, lead) => {
      const P = pts.map(p => foldPt(p, hingeA, hingeB, u));
      c.save(); c.shadowColor = 'rgba(10,15,25,0.35)'; c.shadowBlur = 40; c.shadowOffsetY = lead * 12;
      const g = c.createLinearGradient(hingeA[0], hingeA[1], lead > 0 ? BL[0] : TR[0], lead > 0 ? BL[1] + 400 : TR[1] - 400);
      g.addColorStop(0, shade(col, lp(0.7, 1.04, u))); g.addColorStop(1, shade(col, lp(0.62, 0.92, u)));
      pathPts(c, P); c.fillStyle = g; c.fill(); c.restore();
      return P;
    };
    flap([TL, TR, BL], TL, TR, colA, 1);
    flap([TR, BR, BL], BL, BR, colB, -1);
    if (u > 0.96) { OG.crease(c, BW, 0, 0, BH, 1); }
    c.restore();
  };

  // ═════════════ captions: folded paper ribbons ═════════════
  const CAPS = OG.capStyle = OG.capStyle || { y: 300, size: 92, maxW: 820, lead: 0.25, paper: '#fbf8f2', ink: null, em: null, space: 0.27 };
  OG.capHide = OG.capHide || (t => t > durEnd() - 0.25);
  const FNT = sz => `800 ${sz}px Figtree, "Fallback", sans-serif`;
  OG.captions = (c, t, o = {}) => {
    if (o.grain !== false) OG.paperTop(c, o.grainA ?? 0.3);
    if (typeof WORDS === 'undefined' || !WORDS.length || OG.capHide(t)) return;
    const L = capLayout('og', FNT, CAPS), it = capNow(L, t, CAPS.lead); if (!it) return;
    const t0 = Math.max(0, WORDS[it.idx[0]].s - CAPS.lead), ex = cl((t - (it.ph.end - 0.02)) / 0.12);
    const inkC = CAPS.ink || pal.ink, emC = CAPS.em || (typeof THEME !== 'undefined' && THEME.accent) || pal.accent, paperC = o.paper || CAPS.paper;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const size = it.size, h = size * 1.2, lh = h + 18, y0 = (o.y ?? CAPS.y) - (it.lines.length - 1) * lh / 2 - h / 2;
    it.lines.forEach((Lk, li) => {
      const la = Math.max(0, WORDS[it.idx[Lk[0]]].s - CAPS.lead), fp = cl((t - la) / 0.3); if (fp <= 0) return;
      // the ribbon unrolls to the right as the words of its line are spoken
      let vis = 0; Lk.forEach((j, q) => { const ta = Math.max(0, WORDS[it.idx[j]].s - CAPS.lead); const u = oc(cl((t - ta + 0.05) / 0.22)); if (u > 0) vis += (q ? it.sp : 0) * Math.min(1, u * 3) + it.ws[j] * u; });
      const pad = size * 0.48, full = it.lineW[li] + pad * 2, w = Math.max(size * 1.3, Math.min(full, vis + pad * 2));
      const k = Math.cos(Math.PI * (1 - ios(fp))) * (1 - ex), rot = (li % 2 ? 1.1 : -1.3) * D, top = y0 + li * lh, left = 540 - full / 2 + (li % 2 ? 10 : -8);
      if (Math.abs(k) < 0.02) return;
      c.save(); c.translate(left + w / 2, top); c.rotate(rot);
      const tail = (sgn) => { const x0 = sgn * (w / 2 - 22), x1 = sgn * (w / 2 + 46), y0t = h * 0.3 * k, y1t = (h + 16) * k;
        pathPts(c, [[x0, y0t], [x1, y0t], [x1 - sgn * 22, (y0t + y1t) / 2], [x1, y1t], [x0, y1t]]); c.fillStyle = shade(paperC, 0.78); c.fill();
        pathPts(c, [[sgn * w / 2, h * k], [x0, h * k], [x0, y1t]]); c.fillStyle = shade(paperC, 0.6); c.fill(); };
      tail(-1); tail(1);
      c.save(); c.shadowColor = 'rgba(15,20,35,0.22)'; c.shadowBlur = 16; c.shadowOffsetY = 8 * Math.sign(k);
      const g = c.createLinearGradient(0, 0, 0, h * k); const face = k > 0 ? paperC : shade(paperC, 0.9);
      g.addColorStop(0, shade(face, 1.02)); g.addColorStop(1, shade(face, lp(0.8, 0.94, Math.abs(k))));
      c.fillStyle = g; c.fillRect(-w / 2, Math.min(0, h * k), w, Math.abs(h * k)); c.restore();
      if (k > 0) {
        if (w > size * 3) OG.crease(c, -w / 2 + w * 0.36, 0, -w / 2 + w * 0.39, h * k, 1);
        c.save(); c.scale(1, k); c.beginPath(); c.rect(-w / 2, -10, w, h + 20); c.clip(); let xx = -w / 2 + pad;
        Lk.forEach(j => {
          const wi_ = it.idx[j], ta = Math.max(0, WORDS[wi_].s - CAPS.lead), u = cl((t - ta) / 0.18), ww = it.ws[j], em = it.em.has(wi_);
          if (u > 0) {
            c.globalAlpha = oc(u); c.font = FNT(size); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = em ? emC : inkC;
            c.fillText(capText(it, j), xx, h * 0.53 + (1 - oc(u)) * 10);
            if (em) { const up = oc(cl((t - ta - 0.08) / 0.3)); c.globalAlpha = 1; c.fillStyle = emC; c.fillRect(xx, h * 0.53 + size * 0.38, ww * up, 5); }
          }
          xx += ww + it.sp;
        });
        c.restore();
      }
      c.restore();
    });
    c.restore();
  };
})();
