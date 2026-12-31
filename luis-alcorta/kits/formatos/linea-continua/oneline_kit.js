/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ oneline_kit.js · format "linea-continua" · ONE-LINE DRAWING kit (window.LC) ═══════════════════════
// The whole reel is ONE ink line that never lifts: it enters from the edge of the frame, draws a shape, and then flows into the
// next shape without a cut. Warm paper, one ink, a few flat colour blobs behind the line, quiet serif captions. Pure functions of t.
// Draw on K, in scene coordinates (the line's tails run past the frame edges: x -220 … 1300).
//
// ── THE LINE ──
//    Define the reel's line ONCE (timeline.js, a global const) and call it from EVERY scene, so it continues across cuts:
//      const LINE = [{ t: 0, shape: 'drop', x: 540, y: 900, s: 2.2 }, { t: wordAt('broto'), shape: 'sprout', s: 3.4 }, ...];
//      draw: (T, K, t) => { ...blobs...; LC.line(K, t, LINE); ...labels... }
//    Key: { t, shape (name) | parts: [[name, x, y, s, rot], ...] (several shapes in one line) | pts (your own polyline),
//           x, y, s (scale, ~200 px per unit), r (deg), dur (draw-on 1.2 s for key 0, morph 0.9 s after), tails: {x0, y0, x1, y1} }.
//    LC.line(K, t, KEYS, o: {lw 9, col, ripple 0.55, wiggle 1.6, a}) → { pts, tip, i, u }: key 0 draws on from the left edge with an
//      ink nib at the tip; every next key morphs the SAME line into its shape, rippling from the start of the line to its end.
//    LC.path(shape, x, y, s, rot) / LC.multi(parts) → the continuous polyline (strokes joined in one pass, tails to the edges).
//    LC.trace(K, pts, o: {p, lw, col, nib}) draws any polyline on progressively (an extra flourish, an arrow, a signature).
//    LC.SHAPES lists every shape: the doodles (bulb gear clock heart star house phone coin rocket target chart brain cup cloud battery
//      person check cross bolt eye magnifier sun moon globe drop leaf book money arrow question) + face (profile) faces (two profiles and
//      a heart) sprout tree mountain hourglass bird infinity spiral wave plane envelope stairs horizon.
//
// ── COLOUR (behind the line) ──
//    LC.pal: ink, paper, terra, mustard, sage, blue, rose, grey. One or two flat colours per frame, never gradients.
//    LC.blob(K, x, y, rx, ry, o: {col, p (scale-in 0..1), t (slow breathing), seed, rot, a}) organic flat colour patch, slightly off the
//      shape, like a screen print out of register. LC.dot(K, x, y, r, o) a flat accent dot.
//    LC.label(K, str, x, y, size, o: {p, col, italic, align}) small serif label that fades and rises in.
//
// ── BACKGROUND (screen space, call in back(T, K, t)) ── LC.bg.paper(K, t, { variant: 'cream'|'white'|'sand'|'sage'|'night' }).
//    With 'night' pass col: LC.pal.paper to LC.line so the line is cream on dark.
//
// ── MOTION ── LC.draw(t, t0, dur) eased 0..1 · LC.pop(t, t0, f, z) soft spring · LC.bob(t, seed, amp).
//
// ── CAPTIONS ── LC.captions(K, t) in every scene's top(): Instrument Serif, ink, centred at the top (screen y ≈ 220-400); words fade
//    up as they are said; the key word in italic terracotta with a small one-line flourish drawn under it. Overrides: LC.capEm =
//    {wordIdx: true|false}, LC.capNoEm, LC.capBreak, LC.capCol = {wordIdx: colour}, LC.capHide(t), LC.capStyle {size, y1, y2, maxW,
//    lead, maxWords}. LC.keyWord(i0, i1). reel.json "captions": false (the kit draws its own).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  // ───────────── shared helpers (pure, deterministic) ─────────────
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const rng0 = (dt, f = 3.5, k = 7) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const drawP = (t, t0, dur = 0.6) => t <= t0 ? 0 : t >= t0 + dur ? 1 : eio((t - t0) / dur);
  // polylines
  function cum(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; }
  function resample(pts, n) {
    if (pts.length < 2) return Array.from({ length: n }, () => (pts[0] || [0, 0]).slice());
    const L = cum(pts), tot = L[L.length - 1] || 1, out = []; let j = 0;
    for (let k = 0; k < n; k++) { const d = tot * k / (n - 1); while (j < L.length - 2 && L[j + 1] < d) j++; const seg = (L[j + 1] - L[j]) || 1, u = cl((d - L[j]) / seg); out.push([lp(pts[j][0], pts[j + 1][0], u), lp(pts[j][1], pts[j + 1][1], u)]); }
    return out;
  }
  function sub(pts, p) {          // the first p (0..1) of a polyline by length + the tip
    if (p >= 1) return { pts, tip: null }; if (p <= 0 || pts.length < 2) return { pts: [], tip: null };
    const L = cum(pts), d = L[L.length - 1] * p, out = [pts[0]];
    for (let i = 1; i < pts.length; i++) { if (L[i] <= d) { out.push(pts[i]); continue; } const u = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); const q = [lp(pts[i - 1][0], pts[i][0], u), lp(pts[i - 1][1], pts[i][1], u)]; out.push(q); return { pts: out, tip: q }; }
    return { pts: out, tip: null };
  }
  function jit(pts, amp, seed, freq = 0.012) {   // hand wobble along a polyline (deterministic)
    if (!amp) return pts; const L = cum(pts);
    return pts.map((q, i) => [q[0] + nz(L[i] * freq + seed * 7.3) * amp, q[1] + nz(L[i] * freq + seed * 3.1 + 50) * amp]);
  }
  function densify(pts, step = 8) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) out.push([lp(a[0], b[0], k / n), lp(a[1], b[1], k / n)]); } if (pts.length) out.push(pts[pts.length - 1].slice()); return out; }
  const arcP = (cx, cy, rx, ry, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = lp(a0, a1, i / n) * D; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const bezP = (p0, p1, p2, p3, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; });
  const xf = (pts, x, y, s = 1, r = 0) => { const c = Math.cos(r * D), sn = Math.sin(r * D); return pts.map(q => [x + (q[0] * c - q[1] * sn) * s, y + (q[0] * sn + q[1] * c) * s]); };
  const totLen = strokes => strokes.reduce((a, s) => { const L = cum(s); return a + L[L.length - 1]; }, 0);
  function partStrokes(strokes, p) {   // split a draw-on progress over several strokes by length → [{pts, tip}]
    const lens = strokes.map(s => { const L = cum(s); return L[L.length - 1]; }), tot = lens.reduce((a, b) => a + b, 0) || 1; let acc = 0; const out = [];
    strokes.forEach((s, i) => { const a = acc / tot, b = (acc + lens[i]) / tot; acc += lens[i]; const q = p >= b ? 1 : p <= a ? 0 : (p - a) / ((b - a) || 1); if (q > 0) out.push(Object.assign(sub(s, q), { i })); });
    return out;
  }
  // ───────────── doodle library: strokes in a -100..100 box (y down) ─────────────
  const ICONS = {
    bulb: o => [[[-28, 44], ...arcP(0, -28, 64, 64, 128, 412, 36), [28, 44]], [[-28, 44], [-28, 56], [28, 56], [28, 44]], [[-24, 70], [24, 70]], [[-14, 84], [14, 84]], [[-12, 40], [-12, 4], ...Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU * 3; return [-12 + i, -6 + Math.sin(a) * 9]; }), [12, 4], [12, 40]]],
    gear: o => { const n = 9, out = []; for (let i = 0; i <= n * 4; i++) { const a = (i / (n * 4)) * 360 + (o.rot || 0), r = (i % 4 < 2) ? 88 : 66; out.push([Math.cos(a * D) * r, Math.sin(a * D) * r]); } return [out, arcP(0, 0, 26, 26, 0, 360, 24)]; },
    clock: o => { const h = o.h ?? 2, m = o.m ?? (o.t ? o.t * 120 : 50); return [arcP(0, 0, 86, 86, -90, 270, 44), [[0, -86], [0, -70]], [[86, 0], [70, 0]], [[0, 86], [0, 70]], [[-86, 0], [-70, 0]], [[0, 0], [Math.cos((h * 30 - 90) * D) * 40, Math.sin((h * 30 - 90) * D) * 40]], [[0, 0], [Math.cos((m * 6 - 90) * D) * 64, Math.sin((m * 6 - 90) * D) * 64]]]; },
    heart: o => [Array.from({ length: 49 }, (_, i) => { const a = i / 48 * TAU; return [16 * Math.pow(Math.sin(a), 3) * 5.6, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 5.6 - 8]; })],
    star: o => [Array.from({ length: 11 }, (_, i) => { const a = -90 + i * 36, r = i % 2 ? 40 : 92; return [Math.cos(a * D) * r, Math.sin(a * D) * r + 6]; })],
    house: o => [[[-80, 90], [-80, -8], [0, -86], [80, -8], [80, 90], [-80, 90]], [[-22, 90], [-22, 28], [22, 28], [22, 90]], [[38, 10], [62, 10], [62, 34], [38, 34], [38, 10]]],
    phone: o => [[[-52, -88], [52, -88], [58, -82], [58, 88], [52, 94], [-52, 94], [-58, 88], [-58, -82], [-52, -88]], [[-18, -72], [18, -72]], arcP(0, 76, 9, 9, 0, 360, 14), [[-44, -58], [44, -58], [44, 58], [-44, 58], [-44, -58]]],
    coin: o => [arcP(0, 0, 84, 84, -90, 270, 44), arcP(0, 0, 64, 64, -90, 270, 36), [[22, -26], ...bezP([22, -26], [12, -42], [-26, -40], [-24, -16]), ...bezP([-24, -16], [-22, 4], [24, 0], [24, 22]).slice(1), ...bezP([24, 22], [24, 44], [-14, 46], [-24, 28]).slice(1)], [[0, -54], [0, 54]]],
    rocket: o => [[[0, -96], [26, -60], [34, -4], [30, 50], [-30, 50], [-34, -4], [-26, -60], [0, -96]], arcP(0, -18, 15, 15, 0, 360, 18), [[-31, 18], [-58, 70], [-30, 50]], [[31, 18], [58, 70], [30, 50]], [[-15, 58], [0, 96 + (o.t ? Math.sin(o.t * 30) * 8 : 0)], [15, 58]]],
    target: o => [arcP(0, 0, 86, 86, 0, 360, 44), arcP(0, 0, 56, 56, 0, 360, 32), arcP(0, 0, 24, 24, 0, 360, 18), [[0, 0], [80, -80]], [[80, -80], [80, -56]], [[80, -80], [56, -80]]],
    chart: o => [[[-86, -86], [-86, 86], [90, 86]], [[-70, 58], [-32, 16], [0, 34], [62, -52]], [[36, -54], [62, -52], [60, -26]]],
    brain: o => { const out = [[-80, 22], ...bezP([-80, 22], [-96, -30], [-62, -84], [-18, -80]).slice(1), ...bezP([-18, -80], [12, -104], [56, -92], [64, -62]).slice(1), ...bezP([64, -62], [98, -54], [102, 2], [82, 22]).slice(1), ...bezP([82, 22], [92, 48], [62, 66], [40, 52]).slice(1), ...bezP([40, 52], [18, 64], [-14, 58], [-24, 42]).slice(1), ...bezP([-24, 42], [-50, 54], [-78, 46], [-80, 22]).slice(1)];
      return [out, [[4, 54], [10, 94], [26, 94], [22, 56]], bezP([-58, -30], [-40, -52], [-16, -24], [8, -46]), bezP([-60, 8], [-34, -6], [-8, 20], [22, 2]), bezP([22, 2], [36, -8], [52, 12], [70, 4]), bezP([28, -66], [26, -42], [48, -36], [64, -30]), bezP([-24, -76], [-30, -60], [-14, -52], [-18, -40]), bezP([46, 30], [56, 18], [68, 30], [78, 22])]; },
    cup: o => [[[-62, -36], [-50, 82], [50, 82], [62, -36], [-62, -36]], arcP(66, 18, 26, 30, -90, 90, 16), [[-22, -56], ...bezP([-22, -56], [-36, -72], [-8, -82], [-22, -100]).slice(1)], [[18, -56], ...bezP([18, -56], [4, -72], [32, -82], [18, -100]).slice(1)]],
    cloud: o => [Array.from({ length: 61 }, (_, i) => { const a = i / 60 * TAU, r = 62 + 22 * Math.abs(Math.sin(a * 2.5)); return [Math.cos(a) * r * 1.15, Math.min(36, Math.sin(a) * r * 0.72)]; })],
    battery: o => { const v = cl(o.v ?? 0.7), out = [[[-82, -40], [68, -40], [68, 40], [-82, 40], [-82, -40]], [[68, -16], [84, -16], [84, 16], [68, 16]]]; for (let i = 0; i < Math.round(v * 5); i++) out.push([[-68 + i * 26, -26], [-68 + i * 26, 26]]); return out; },
    person: o => [arcP(0, -52, 30, 30, -90, 270, 24), arcP(0, 90, 64, 70, 180, 360, 24)],
    check: o => [[[-62, 0], [-16, 50], [72, -62]]],
    cross: o => [[[-60, -60], [60, 60]], [[60, -60], [-60, 60]]],
    bolt: o => [[[22, -96], [-46, 10], [0, 10], [-22, 96], [46, -10], [0, -10], [22, -96]]],
    eye: o => [[[-92, 0], ...bezP([-92, 0], [-40, -64], [40, -64], [92, 0]).slice(1), ...bezP([92, 0], [40, 64], [-40, 64], [-92, 0]).slice(1)], arcP((o.lx || 0) * 20, 0, 34, 34, 0, 360, 22), arcP((o.lx || 0) * 20, 0, 12, 12, 0, 360, 12)],
    magnifier: o => [arcP(-18, -18, 54, 54, 0, 360, 32), [[22, 22], [86, 86]]],
    sun: o => { const out = [arcP(0, 0, 44, 44, 0, 360, 28)], r = o.rot || (o.t ? o.t * 20 : 0); for (let i = 0; i < 10; i++) { const a = (i * 36 + r) * D; out.push([[Math.cos(a) * 62, Math.sin(a) * 62], [Math.cos(a) * 90, Math.sin(a) * 90]]); } return out; },
    moon: o => [[...arcP(0, 0, 80, 80, -60, 240, 30), ...arcP(34, -20, 66, 66, 205, -30, 26).slice(1)]],
    globe: o => [arcP(0, 0, 86, 86, 0, 360, 44), arcP(0, 0, 36, 86, -90, 270, 30), [[-86, 0], [86, 0]], arcP(0, -44, 74, 14, 0, 180, 14), arcP(0, 44, 74, 14, 180, 360, 14)],
    drop: o => [[[0, -92], ...bezP([0, -92], [30, -40], [66, 4], [60, 36]).slice(1), ...arcP(0, 36, 60, 56, 0, 180, 20).slice(1), ...bezP([-60, 36], [-66, 4], [-30, -40], [0, -92]).slice(1)]],
    leaf: o => [[[-70, 70], ...bezP([-70, 70], [-80, -20], [10, -90], [80, -80]).slice(1), ...bezP([80, -80], [70, 10], [0, 80], [-70, 70]).slice(1)], [[-70, 70], [30, -30]], [[-90, 90], [-70, 70]]],
    book: o => [[[0, -60], ...bezP([0, -60], [-40, -80], [-70, -70], [-90, -60]).slice(1), [-90, 70], ...bezP([-90, 70], [-60, 60], [-30, 60], [0, 80]).slice(1)], [[0, -60], ...bezP([0, -60], [40, -80], [70, -70], [90, -60]).slice(1), [90, 70], ...bezP([90, 70], [60, 60], [30, 60], [0, 80]).slice(1)], [[0, -60], [0, 80]]],
    money: o => [[[-92, -50], [92, -50], [92, 50], [-92, 50], [-92, -50]], arcP(0, 0, 30, 30, 0, 360, 20), [[-72, -30], [-56, -30]], [[56, 30], [72, 30]]],
    arrow: o => [[[-86, 0], [80, 0]], [[48, -34], [86, 0], [48, 34]]],
    question: o => [[[-40, -40], ...bezP([-40, -40], [-40, -92], [48, -96], [44, -42]).slice(1), ...bezP([44, -42], [40, -10], [0, -4], [0, 30]).slice(1)], arcP(0, 70, 8, 8, 0, 360, 10)],
  };
  const iconStrokes = (name, o = {}) => (ICONS[name] || ICONS.star)(o);
  // ───────────── caption phrases: from the engine's phrase list, split to short chunks ─────────────
  const cleanCap = w => String(w).replace(/[—–]+$/, '').replace(/^["“'‘(]+|["”'’)]+$/g, '');
  const WEAKW = new Set(['por', 'que', 'de', 'a', 'o', 'e', 'um', 'uma', 'os', 'as', 'do', 'da', 'dos', 'das', 'no', 'na', 'em', 'pra', 'para', 'com', 'se', 'mas', 'isso', 'eso', 'esto', 'the', 'of', 'and', 'to', 'in', 'is', 'it', 'that', 'this', 'el', 'la', 'los', 'las', 'un', 'una', 'y', 'en', 'del', 'con', 'es', 'lo', 'su', 'seu', 'sua', 'muito', 'mais', 'very', 'so', 'você', 'voce', 'ele', 'ela', 'tem', 'são', 'sao', 'está', 'esta', 'como', 'quando', 'cada', 'tudo', 'nada', 'isso']);
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}%$-]/gu, '');
  const isWeak = w => { const c = cleanW(w).toLowerCase(); let st = false; try { st = typeof isStopWord === 'function' && isStopWord(c); } catch (e) {} return c.length < 3 || WEAKW.has(c) || st; };
  function keyWord(i0, i1, ahead = 4) {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [], end = Math.min(ws.length - 1, i1 + ahead); let best = -1, bs = -1;
    for (let i = Math.max(0, i0); i <= end; i++) { if (i > i1 && best >= 0) break; const w = cleanW(ws[i].w); if (isWeak(w)) continue; const sc = /\d/.test(w) ? 100 : w.length + (i - i0) * 0.5; if (sc > bs) { bs = sc; best = i; } }
    return best;
  }
  function buildCaps(st, measure) {   // st: {maxWords, lead, maxW, size, emMap, noEm, breaks}  measure(str, size) → px
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [], PL = (typeof PHRASE_LIST !== 'undefined' && PHRASE_LIST) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.map(s => s.start).filter(v => v > 0) : []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 0.03) n++; return n; };
    let base = PL.length ? PL.map(p => ({ i0: p.i0, i1: p.i1, em: p.em || [] })) : [{ i0: 0, i1: ws.length - 1, em: [] }];
    const chunks = [];
    for (const b of base) {
      const ix = []; for (let i = b.i0; i <= b.i1; i++) ix.push(i);
      const parts = []; let cur = [];
      ix.forEach((i, k) => { if (cur.length && (st.breaks[i] || seg(i) !== seg(cur[0]))) { parts.push(cur); cur = []; } cur.push(i); });
      if (cur.length) parts.push(cur);
      for (const pt of parts) { const n = Math.ceil(pt.length / st.maxWords), sz = Math.ceil(pt.length / n); for (let k = 0; k < pt.length; k += sz) chunks.push(pt.slice(k, k + sz)); }
    }
    const out = chunks.map((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => st.emMap[i] === true);
      if (!em.length && !st.noEm[i0]) { const k = keyWord(i0, i1, 0); if (k >= 0 && ix.length >= 2) em = [k]; }
      em = em.filter(i => st.emMap[i] !== false);
      return { n, ix, i0, i1, sg, em, show: Math.max(segStart, ws[i0].s - st.lead) };
    });
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1], last = ws[p.i1].e; p.end = nx ? Math.max(p.show + 0.3, nx.show) : DE + 1; if (nx && nx.show - last > 2.2) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = st.size; const sp = fs * (st.space || 0.3), wd = i => measure(cleanCap(ws[i].w), fs, i);
      const W_ = p.ix.map(wd), tot = W_.reduce((a, b) => a + b, 0) + sp * (W_.length - 1); let lines;
      if (tot <= st.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = W_.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = W_.slice(k).reduce((x, y) => x + y, 0) + sp * (W_.length - k - 1); const m = Math.max(a, b) + (a > b ? 0 : 4); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + W_[p.ix.indexOf(i)], 0) + sp * (L.length - 1)), mx = Math.max(...lw);
      if (mx > st.maxW) fs = Math.floor(fs * st.maxW / mx);
      p.fs = fs; p.lines = lines; p.sp = fs * (st.space || 0.3);
    });
    return out;
  }
  function hookFonts(key, list) {    // make READY wait for this kit's fonts (the engine awaits ASSETS through loadImg)
    try { if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === key)) { const _li = window.loadImg; if (typeof _li === 'function') { const w = function (k, src) { if (k === key) return Promise.all(list.map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; window.loadImg = w; } ASSETS.push([key, '']); } } catch (e) { console.warn('kit fonts: ' + e.message); }
  }
  const fontStr = (fam, size, weight = 400, italic = false) => `${italic ? 'italic ' : ''}${weight} ${size}px "${fam}", "Fallback", sans-serif`;
  const MC = mk(4, 4).getContext('2d');
  const measureFont = (str, f) => { MC.font = f; return MC.measureText(str).width; };
  const NS = window.LC = {};
  const pal = NS.pal = { ink: '#1f1b17', paper: '#f4eee2', terra: '#e07a5f', mustard: '#e9b949', sage: '#9cb69b', blue: '#8fb3cf', rose: '#eaa6a0', grey: '#b9b0a2' };
  hookFonts('__lcfonts', ['400 100px "Instrument Serif"', 'italic 400 100px "Instrument Serif"', '600 100px Figtree']);
  NS.draw = drawP; NS.keyWord = keyWord;
  NS.pop = (t, t0, f = 1.8, z = 0.55) => spr(t - t0, f, z);
  NS.bob = (t, seed = 1, amp = 6) => Math.sin(t * 1.3 + seed * 2.1) * amp;
  // ── extra one-line shapes (same -100..100 box) ──
  const faceR = () => [[-46, -96], ...bezP([-46, -96], [4, -108], [40, -84], [42, -52]).slice(1), ...bezP([42, -52], [44, -38], [58, -22], [70, -8]).slice(1), ...bezP([70, -8], [62, -2], [54, -2], [50, 2]).slice(1), ...bezP([50, 2], [58, 8], [52, 14], [54, 20]).slice(1), ...bezP([54, 20], [60, 26], [52, 32], [50, 36]).slice(1), ...bezP([50, 36], [52, 52], [36, 62], [16, 62]).slice(1), ...bezP([16, 62], [8, 76], [6, 90], [8, 104]).slice(1)];
  const SH = {
    face: o => [faceR(), arcP(18, -42, 9, 5, 200, 340, 8), bezP([-40, -40], [-58, -30], [-58, -6], [-40, 0])],
    faces: o => [xf(faceR(), -64, 0, 0.9), xf(faceR().map(q => [-q[0], q[1]]), 64, 0, 0.9), xf(ICONS.heart({})[0], 0, -70, 0.18)],
    sprout: o => [[[0, 96], ...bezP([0, 96], [-6, 50], [10, 20], [0, -20]).slice(1)], [[0, 10], ...bezP([0, 10], [-30, -10], [-70, -10], [-86, -40]).slice(1), ...bezP([-86, -40], [-50, -54], [-14, -40], [0, 10]).slice(1)], [[0, -20], ...bezP([0, -20], [20, -50], [56, -60], [76, -90]).slice(1), ...bezP([76, -90], [80, -50], [40, -20], [0, -20]).slice(1)], [[-50, 96], [50, 96]]],
    tree: o => [[[-16, 96], ...bezP([-16, 96], [-10, 60], [-14, 30], [-8, 6]).slice(1)], Array.from({ length: 73 }, (_, i) => { const a = (90 + 18 + i / 72 * 324) * D, r = 62 + 12 * Math.abs(Math.sin(a * 3)); return [Math.cos(a) * r * 1.2, -40 + Math.sin(a) * r]; }), [[8, 6], ...bezP([8, 6], [12, 30], [10, 60], [16, 96]).slice(1)], [[-70, 96], [70, 96]]],
    mountain: o => [[[-100, 70], [-46, -40], [-18, 4], [26, -78], [100, 70], [-100, 70]], arcP(-56, -70, 18, 18, 0, 360, 18)],
    hourglass: o => [[[-52, -92], [52, -92], [8, 0], [52, 92], [-52, 92], [-8, 0], [-52, -92]], [[-24, 70], [0, 46], [24, 70]]],
    bird: o => [[[-90, 0], ...bezP([-90, 0], [-60, -40], [-20, -30], [0, 10]).slice(1), ...bezP([0, 10], [20, -30], [60, -40], [90, 0]).slice(1)]],
    infinity: o => [Array.from({ length: 81 }, (_, i) => { const a = i / 80 * TAU, d = 1 + Math.sin(a) ** 2; return [90 * Math.cos(a) / d, 90 * Math.sin(a) * Math.cos(a) / d]; })],
    spiral: o => [Array.from({ length: 121 }, (_, i) => { const a = i / 120 * TAU * 3.2, r = 6 + i / 120 * 88; return [Math.cos(a) * r, Math.sin(a) * r]; })],
    wave: o => [Array.from({ length: 61 }, (_, i) => [-100 + i * 200 / 60, Math.sin(i / 60 * TAU * 2 + (o.ph || 0)) * 30])],
    plane: o => [[[-92, 10], [92, -62], [-18, 42], [-92, 10]], [[-18, 42], [2, 84], [14, 18]]],
    envelope: o => [[[-90, -56], [90, -56], [90, 56], [-90, 56], [-90, -56], [0, 12], [90, -56]]],
    stairs: o => [[[-96, 80], [-56, 80], [-56, 40], [-16, 40], [-16, 0], [24, 0], [24, -40], [64, -40], [64, -80], [96, -80]]],
    horizon: o => [[[-100, 0], [100, 0]]],
  };
  const shapeStrokes = (name, o = {}) => (SH[name] || ICONS[name] || ICONS.star)(o);
  NS.SHAPES = [...Object.keys(ICONS), ...Object.keys(SH)];
  // one continuous path through every stroke (greedy order, a stroke flips if its end is nearer), with tails from/to the frame edges
  function chain(strokes, tails) {
    const left = strokes.map(s => s.slice()), out = []; let cur = null;
    if (!left.length) return [[-200, 960], [1280, 960]];
    let first = left.shift(); out.push(...first); cur = first[first.length - 1];
    while (left.length) {
      let bi = 0, rev = false, bd = 1e9;
      left.forEach((s, i) => { const a = Math.hypot(s[0][0] - cur[0], s[0][1] - cur[1]), b = Math.hypot(s[s.length - 1][0] - cur[0], s[s.length - 1][1] - cur[1]); if (a < bd) { bd = a; bi = i; rev = false; } if (b < bd) { bd = b; bi = i; rev = true; } });
      let s = left.splice(bi, 1)[0]; if (rev) s = s.slice().reverse();
      const a = cur, b = s[0], m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.18, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.18];
      out.push(...bezP(a, [lp(a[0], m[0], 0.7), lp(a[1], m[1], 0.7)], [lp(b[0], m[0], 0.7), lp(b[1], m[1], 0.7)], b, 10).slice(1, -1), ...s); cur = s[s.length - 1];
    }
    if (!tails) return out;
    const p0 = out[0], pn = out[out.length - 1], e0 = [tails.x0 ?? -220, tails.y0 ?? p0[1] + 60], e1 = [tails.x1 ?? 1300, tails.y1 ?? pn[1] + 60];
    return [...bezP(e0, [lp(e0[0], p0[0], 0.5), e0[1]], [lp(e0[0], p0[0], 0.75), p0[1] + 40], p0, 18).slice(0, -1), ...out, ...bezP(pn, [lp(pn[0], e1[0], 0.25), pn[1] + 40], [lp(pn[0], e1[0], 0.5), e1[1]], e1, 18).slice(1)];
  }
  // a shape (name or strokes) placed in scene coords, as one continuous line
  NS.path = (shape, x = 540, y = 900, s = 3, r = 0, o = {}) => {
    const st = (typeof shape === 'string' ? shapeStrokes(shape, o) : shape).map(q => xf(densify(q, 4 / Math.max(0.5, s)), x, y, s, r));
    return chain(st, o.tails === false ? null : (o.tails || {}));
  };
  NS.multi = (parts, o = {}) => {   // several shapes in ONE line: [[name, x, y, s, r], ...]
    const st = []; for (const [nm, x, y, s, r] of parts) st.push(...shapeStrokes(nm, o).map(q => xf(densify(q, 4 / Math.max(0.5, s)), x, y, s, r || 0)));
    return chain(st, o.tails === false ? null : (o.tails || {}));
  };
  // ── the line ──
  function smoothPath(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const L = pts[pts.length - 1]; c.lineTo(L[0], L[1]); }
  NS.ink = (c, pts, o = {}) => {
    if (!pts || pts.length < 2) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha *= o.a ?? 1;
    c.strokeStyle = o.col || pal.ink; c.lineWidth = o.lw || 9; smoothPath(c, pts); c.stroke();
    c.restore();
  };
  NS.nib = (c, x, y, o = {}) => { c.save(); c.fillStyle = o.col || pal.ink; c.beginPath(); c.arc(x, y, (o.lw || 9) * 0.95, 0, TAU); c.fill(); c.globalAlpha *= 0.25; c.beginPath(); c.arc(x, y, (o.lw || 9) * 2.2, 0, TAU); c.fill(); c.restore(); };
  NS.trace = (c, pts, o = {}) => { const s = sub(pts, o.p ?? 1); NS.ink(c, s.pts, o); if (s.tip && o.nib !== false) NS.nib(c, s.tip[0], s.tip[1], o); return s.tip; };
  const N = 900, CACHE = new WeakMap();
  function prep(keys) {
    let pk = CACHE.get(keys); if (pk) return pk;
    pk = keys.map(k => { const raw = k.pts || (k.parts ? NS.multi(k.parts, k) : NS.path(k.shape, k.x ?? 540, k.y ?? 900, k.s ?? 3, k.r ?? 0, k)); return resample(raw, N); });
    CACHE.set(keys, pk); return pk;
  }
  // LC.line(K, t, KEYS, o): THE line of the reel. KEYS = [{t, shape, x, y, s, r, dur, tails}, ...] (or {t, parts: [[name, x, y, s, r]...]},
  // or {t, pts}) sorted by t. Key 0 draws on from the left edge (dur, default 1.2 s); every next key MORPHS the same line into its
  // shape (dur 0.9 s), rippling from the start of the line to its end, so it never lifts. o: lw, col, ripple (0.55), wiggle (1.6 px), a.
  // Returns {pts, tip, i, u}: the drawn points (scene coords) for attaching things.
  NS.line = (c, t, keys, o = {}) => {
    if (!keys.length || t < keys[0].t) return { pts: [], tip: null, i: -1, u: 0 };
    const P = prep(keys); let i = 0; while (i < keys.length - 1 && t >= keys[i + 1].t) i++;
    let pts, tip = null, u = 1;
    if (i === 0) { u = drawP(t, keys[0].t, keys[0].dur || 1.2); const s = sub(P[0], u); pts = s.pts; tip = s.tip; }
    else {
      u = cl((t - keys[i].t) / (keys[i].dur || 0.9)); const A = P[i - 1], B = P[i], st = o.ripple ?? 0.55;
      pts = u >= 1 ? B : A.map((a, j) => { const v = eio(cl(u * (1 + st) - (j / N) * st)); return [lp(a[0], B[j][0], v), lp(a[1], B[j][1], v)]; });
    }
    const wg = o.wiggle ?? 1.6;
    if (wg && pts.length) pts = pts.map((q, j) => [q[0] + nz(j * 0.03 + t * 0.7) * wg, q[1] + nz(j * 0.03 + t * 0.7 + 40) * wg]);
    NS.ink(c, pts, o); if (tip) NS.nib(c, tip[0] + nz(t * 0.7) * wg, tip[1], o);
    return { pts, tip, i, u };
  };
  // ── colour: flat organic blobs behind the line (a one-line poster) ──
  NS.blob = (c, x, y, rx, ry = rx, o = {}) => {
    const k = o.p ?? 1; if (k <= 0.001) return; const t = o.t || 0, sd = o.seed || 1, n = 64, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, w = 1 + 0.09 * Math.sin(a * 2 + sd) + 0.06 * Math.sin(a * 3 + sd * 2 + t * 0.6) + 0.03 * Math.sin(a * 5 + t * 0.9); pts.push([x + Math.cos(a + (o.rot || 0) * D) * rx * w * k, y + Math.sin(a + (o.rot || 0) * D) * ry * w * k]); }
    c.save(); c.globalAlpha *= o.a ?? 1; c.fillStyle = o.col || pal.terra; smoothPath(c, [...pts, pts[0], pts[1]]); c.closePath(); c.fill(); c.restore();
  };
  NS.dot = (c, x, y, r, o = {}) => { const k = o.p ?? 1; if (k <= 0) return; c.save(); c.fillStyle = o.col || pal.terra; c.beginPath(); c.arc(x, y, r * k, 0, TAU); c.fill(); c.restore(); };
  // small serif label (fades and rises in with p)
  NS.label = (c, str, x, y, size = 54, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; c.save(); c.globalAlpha *= eo(p) * (o.a ?? 1); c.fillStyle = o.col || pal.ink; c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic';
    c.font = fontStr('Instrument Serif', size, 400, o.italic ?? true); c.fillText(str, x, y + (1 - eo(p)) * 16); c.restore();
  };
  // ── background: warm paper with a fine tooth and a soft vignette ──
  const PAPERS = {};
  function paperCanvas(v) {
    if (PAPERS[v]) return PAPERS[v];
    const base = { cream: '#f4eee2', white: '#f8f6f1', sand: '#efe2cc', sage: '#e3e8dc', night: '#1d2230' }[v] || v;
    const cv = mk(1080, 1920), c = cv.getContext('2d'), R = prng(31); c.fillStyle = base; c.fillRect(0, 0, 1080, 1920);
    const dark = v === 'night';
    for (let i = 0; i < 9000; i++) { c.fillStyle = dark ? `rgba(255,255,255,${R() * 0.035})` : `rgba(90,70,40,${R() * 0.05})`; c.fillRect(R() * 1080, R() * 1920, 1 + R() * 2, 1 + R() * 2); }
    for (let i = 0; i < 160; i++) { c.strokeStyle = dark ? 'rgba(255,255,255,0.03)' : 'rgba(120,95,60,0.05)'; c.lineWidth = 1; const x = R() * 1080, y = R() * 1920, a = R() * TAU, l = 10 + R() * 30; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    const g = c.createRadialGradient(540, 860, 300, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, dark ? 'rgba(0,0,0,0.35)' : 'rgba(90,60,30,0.14)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    PAPERS[v] = cv; return cv;
  }
  NS.bg = { paper: (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(paperCanvas(o.variant || 'cream'), 0, 0); c.restore(); } };
  // ── captions: quiet serif lines; the key word in italic accent with a one-line flourish under it ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 100, maxW: 880, y1: 318, y2: [262, 378], lead: 0.2, col: pal.ink, em: pal.terra, maxWords: 5, space: 0.26 };
  let PH = null;
  const capF = (fs, em) => fontStr('Instrument Serif', fs, 400, !!em);
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs, i) => measureFont(s, capF(fs, false)) * 1.02));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function flourish(c, x, y, w, p, col) {
    const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([x + u * w, y + Math.sin(u * Math.PI) * 6]); }
    const lx = x + w, ly = y; pts.push(...arcP(lx + 14, ly - 10, 16, 14, 120, 470, 20)); pts.push([lx + 60, ly + 4]);
    NS.trace(c, pts, { p, col, lw: 4.5, nib: false });
  }
  function drawPhrase(c, p, t, alpha, dy) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2;
    p.lines.forEach((L, li) => {
      const wd = L.map(i => measureFont(cleanCap(ws[i].w), capF(p.fs, p.em.includes(i))) * 1.02), tw = wd.reduce((a, b) => a + b, 0) + p.sp * (L.length - 1); let xx = 540 - tw / 2; const y = ys[li] + dy;
      L.forEach((i, k) => {
        const ta = Math.max(p.show, ws[i].s - CAPS.lead), pr = ta <= 0.001 && p.show <= 0.001 ? 1 : cl((t - ta) / 0.28);
        if (pr > 0) {
          const em = p.em.includes(i), col = em ? (NS.capCol[i] || CAPS.em) : CAPS.col;
          c.save(); c.globalAlpha *= alpha * eo(pr); c.fillStyle = col; c.font = capF(p.fs, em); c.textBaseline = 'alphabetic';
          c.fillText(cleanCap(ws[i].w), xx, y + (1 - eo(pr)) * 18); c.restore();
          if (em) { const up = cl((t - ta - 0.1) / 0.45); if (up > 0) { c.save(); c.globalAlpha *= alpha; flourish(c, xx, y + p.fs * 0.2, wd[k], up, col); c.restore(); } }
        }
        xx += wd[k] + p.sp;
      });
    });
  }
  NS.captions = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length) {
      for (const p of NS.phrases()) {
        if (t >= p.show && t < p.end) drawPhrase(c, p, t, 1, 0);
        else if (t >= p.end && t < p.end + 0.18) { const u = (t - p.end) / 0.18; drawPhrase(c, p, 99, 1 - u, -u * 20); }
      }
    }
    c.restore();
  };
})();
