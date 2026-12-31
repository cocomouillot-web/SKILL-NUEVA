/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ sketch_kit.js · format "lapiz-boceto" · PENCIL SKETCHBOOK kit (window.LB) ═══════════════════════
// A drawing pad on heavy paper with a wire binding: every drawing starts as light blue construction lines (overshooting the ends,
// like an animator's rough), then graphite goes over them in two grainy passes; shading is hatching and rubbed tone; a red pencil
// marks the key thing; a pink eraser rubs the page clean between sections and leaves crumbs. Pure functions of t; draw on K.
//
// ── COMMON OPTIONS (o) ── p 0..1 draw-on (the blue construction pass takes the first 45 %, graphite the rest) · col (graphite) · lw (3.4)
//    · a (0.85) · passes (2) · seed · wob · guide false (no construction pass) · guideCol / guideA · tip (the pencil at the point).
//    LB.draw(t, t0, dur) → eased 0..1 for p.
//
// ── COLOURS ── LB.pal: graphite, soft, light (greys), blue (construction pencil), red (red pencil, the ONE accent), paper, tape, pink.
//
// ── BACKGROUND (screen space, back(T, K, t)) ── LB.bg.page(K, t): sketchbook page with paper tooth, wire binding at the top, shade
//    toward the binding, the next pages at the edge, faint ghosts of an older erased study.
//
// ── PENCIL PRIMITIVES ──
//    LB.stroke(K, pts, o) · LB.strokes(K, [pts...], o) · LB.line(K, x0, y0, x1, y1, o) · LB.ellipse(K, cx, cy, rx, ry, o) (two loops) ·
//    LB.box(K, x, y, w, h, o) (corners overshoot) · LB.arrow(K, x0, y0, x1, y1, o: {bend, head}) · LB.underline(K, x, y, w, o) (red, double) ·
//    LB.hatch(K, poly, o: {ang, gap, cross, dark 0..1, p, col}) shading clipped to a polygon · LB.tone(K, x, y, rx, ry, o: {p, a}) rubbed
//    graphite shadow · LB.icon(K, name, x, y, s, o: {shade, cross, ang}) doodles (~200 px at s = 1): bulb gear clock heart star house
//    phone coin rocket target chart brain cup cloud battery person check cross bolt eye magnifier sun moon globe drop leaf book money
//    arrow question (LB.ICONS).
//    Studies: LB.cube(K, x, y, s, o) box in perspective with hatched side and cast shadow · LB.sphere(K, x, y, r, o) shaded ball.
//    LB.mannequin(K, x, y, s, st) wooden drawing mannequin (feet at x, y; ~470 px tall at s = 1). st: t, p (all parts in order) OR
//      pp: {head, torso, arms, legs} (each part's own progress), armL/armR (deg from hanging, + = outward/up), elbowL/elbowR, legL/legR,
//      kneeL/kneeR, lean, walk (phase), flip, shade 0..1, shadow 0..1, guide false, guideA (fade the blue construction), mark '!'|'?'.
//      Returns { head, handL, handR, top }.
//    LB.tape(K, x, y, w, rot) masking tape · LB.pencil(K, x, y, o: {col, ang}) the pencil itself.
//
// ── LETTERING ── LB.write(K, str, x, y, size, o: {align, p, col, seed, lower, tip}) pencil capitals (Barlow Condensed, per-letter jitter,
//    grainy), written left to right; LB.note(K, str, x, y, size, o) lowercase margin note in soft graphite · LB.measure(str, size).
//
// ── MOTION AND TRANSITIONS ── LB.pop(t, t0) · LB.bob(t, seed, amp) · LB.shake(t, t0, amp).
//    LB.eraseAt(tCut, o) at load time: the pink eraser rubs the page clean below the captions in the o.dur s (0.6) before the cut,
//    leaving crumbs. Drawn by LB.captions. Cues its own sound.
//
// ── CAPTIONS ── LB.captions(K, t) in every scene's top(): pencil capitals on faint blue guide lines at the top of the page (screen y
//    ≈ 210-430), written word by word; the key word in red pencil with a sketchy box. Overrides: LB.capEm = {wordIdx: true|false},
//    LB.capNoEm, LB.capBreak, LB.capCol, LB.capHide(t), LB.capStyle {size, y1, y2, maxW, lead, maxWords}. LB.keyWord(i0, i1).
//    reel.json "captions": false (the kit draws its own).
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
  const NS = window.LB = {};
  const pal = NS.pal = { graphite: '#2e2f33', soft: '#55565c', light: '#8d8e92', blue: '#5b84c4', red: '#b4513a', paper: '#f2efe7', tape: '#e9dcb4', pink: '#e8a0a0' };
  hookFonts('__lbfonts', ['600 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', 'italic 400 100px "Instrument Serif"']);
  NS.draw = drawP; NS.keyWord = keyWord; NS.ICONS = Object.keys(ICONS);
  NS.pop = (t, t0, f = 2.4, z = 0.45) => spr(t - t0, f, z);
  NS.bob = (t, seed = 1, amp = 5) => Math.sin(t * 1.5 + seed * 2.1) * amp;
  NS.shake = (t, t0, amp = 10) => rng0(t - t0, 5, 8) * amp;
  // graphite grain: a pattern per colour, so every line breaks up like pencil on paper tooth
  const GRAIN = {};
  function grain(c, col) {
    if (GRAIN[col]) return GRAIN[col];
    const cv = mk(256, 256), g = cv.getContext('2d'), R = prng(col.length * 97 + col.charCodeAt(1)); const n = parseInt(col.slice(1), 16), r = n >> 16 & 255, gg = n >> 8 & 255, b = n & 255;
    const im = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const x = i % 256, y = (i / 256) | 0, tooth = 0.5 + 0.5 * Math.sin(x * 1.7 + Math.sin(y * 0.9) * 2) * Math.sin(y * 1.3 + x * 0.2); const a = cl(0.7 + 0.3 * R() - 0.3 * tooth * R()); im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = Math.round(a * 255); }
    g.putImageData(im, 0, 0); GRAIN[col] = c.createPattern(cv, 'repeat'); return GRAIN[col];
  }
  function path(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); }
  function lead(c, pts, col, lw, a) { if (pts.length < 2) return; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha *= a; c.strokeStyle = grain(c, col); c.lineWidth = lw; path(c, pts); c.stroke(); c.restore(); }
  // the pencil drawing at the tip (tip at x, y; body up-right)
  NS.pencil = (c, x, y, o = {}) => {
    c.save(); c.translate(x, y); c.rotate((o.ang ?? -50) * D);
    c.save(); c.translate(16, 26); c.globalAlpha *= 0.14; c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, 0); c.lineTo(46, -14); c.lineTo(330, -14); c.lineTo(330, 14); c.lineTo(46, 14); c.closePath(); c.fill(); c.restore();
    c.fillStyle = o.col === pal.red ? pal.red : o.col === pal.blue ? pal.blue : '#2b2b2e'; c.beginPath(); c.moveTo(0, 0); c.lineTo(12, -4); c.lineTo(12, 4); c.closePath(); c.fill();
    c.fillStyle = '#e6c89a'; c.beginPath(); c.moveTo(12, -4); c.lineTo(46, -15); c.lineTo(46, 15); c.lineTo(12, 4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120,80,40,0.35)'; c.lineWidth = 1.5; for (const yy of [-9, 0, 9]) { c.beginPath(); c.moveTo(40, yy); c.lineTo(46, yy * 1.4); c.stroke(); }
    const body = o.body || (o.col === pal.red ? '#7a2f22' : o.col === pal.blue ? '#2c4f86' : '#2f3a36');
    c.fillStyle = body; c.beginPath(); c.moveTo(44, -15); c.quadraticCurveTo(48, 0, 44, 15); c.lineTo(330, 15); c.lineTo(330, -15); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(48, -11, 282, 5); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(48, 7, 282, 6);
    c.fillStyle = 'rgba(255,240,200,0.75)'; c.font = fontStr('Barlow Condensed', 16, 700); c.fillText('2B', 260, 5);
    c.fillStyle = '#d9d4c8'; c.fillRect(326, -15, 6, 30);
    c.restore();
  };
  // a sketched line: o.p progress, col, lw (3.2), a (0.85), passes (2), seed, wob, guide (light construction pass first), tip (pencil)
  NS.stroke = (c, pts, o = {}) => NS.strokes(c, [pts], o);
  NS.strokes = (c, strokes, o = {}) => {
    const p = o.p ?? 1, col = o.col || pal.graphite, lw = o.lw || 4.2, a = o.a ?? 0.95, passes = o.passes ?? 2, seed = o.seed || 1, wob = o.wob ?? 1.8;
    const D_ = strokes.map(s => densify(s, 5));
    let tip = null;
    if (o.guide !== false) {   // construction pass in light blue pencil: overshoots the ends, drawn first
      const gp = cl(p / 0.45), G = D_.map((s, i) => { const L = s.length; if (L < 2) return s; const a0 = s[0], a1 = s[1], b0 = s[L - 2], b1 = s[L - 1]; const e0 = [a0[0] + (a0[0] - a1[0]) * 4, a0[1] + (a0[1] - a1[1]) * 4], e1 = [b1[0] + (b1[0] - b0[0]) * 4, b1[1] + (b1[1] - b0[1]) * 4]; return jit([e0, ...s, e1], wob * 2.5, seed + i * 5 + 77, 0.008); });
      for (const q of partStrokes(G, gp)) { lead(c, q.pts, o.guideCol || pal.blue, lw * 0.7, 0.5 * (o.guideA ?? 1)); if (q.tip) tip = q.tip; }
    }
    const fp = o.guide === false ? p : cl((p - 0.3) / 0.7);
    for (let k = 0; k < passes; k++) {
      const J = D_.map((s, i) => jit(s, wob * (1 + k * 0.6), seed + i * 3 + k * 31, 0.014));
      for (const q of partStrokes(J, fp)) { lead(c, q.pts, col, lw * (k ? 0.7 : 1), a * (k ? 0.6 : 1)); if (q.tip && k === 0) tip = q.tip; }
    }
    if (tip && o.tip !== false && p < 1) NS.pencil(c, tip[0], tip[1], { col: fp > 0 ? col : (o.guideCol || pal.blue) });
    return tip;
  };
  NS.line = (c, x0, y0, x1, y1, o = {}) => NS.strokes(c, [[[x0, y0], [x1, y1]]], o);
  NS.ellipse = (c, cx, cy, rx, ry = rx, o = {}) => NS.strokes(c, [arcP(cx, cy, rx, ry, (o.a0 ?? -110), (o.a0 ?? -110) + 400, 44).map((q, i) => [q[0] + Math.sin(i * 0.3) * 1.5, q[1]])], Object.assign({ guide: false }, o));
  NS.box = (c, x, y, w, h, o = {}) => NS.strokes(c, [[[x - 10, y], [x + w + 12, y]], [[x + w, y - 8], [x + w, y + h + 10]], [[x + w + 10, y + h], [x - 12, y + h]], [[x, y + h + 8], [x, y - 12]]], Object.assign({ guide: false }, o));
  NS.arrow = (c, x0, y0, x1, y1, o = {}) => {
    const b = o.bend || 0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, cx = mx - dy / L * b, cy = my + dx / L * b;
    const shaft = Array.from({ length: 21 }, (_, i) => { const u = i / 20, v = 1 - u; return [v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1]; });
    const ang = Math.atan2(y1 - cy, x1 - cx), hl = o.head || 34;
    return NS.strokes(c, [shaft, [[x1 + Math.cos(ang + 2.6) * hl, y1 + Math.sin(ang + 2.6) * hl], [x1, y1], [x1 + Math.cos(ang - 2.6) * hl, y1 + Math.sin(ang - 2.6) * hl]]], Object.assign({ guide: false }, o));
  };
  NS.underline = (c, x, y, w, o = {}) => NS.strokes(c, [[[x - 6, y], [x + w + 10, y + 3]], [[x + 4, y + 9], [x + w - 6, y + 11]]], Object.assign({ guide: false, col: pal.red, lw: 3.6 }, o));
  // shading: parallel hatching clipped to a polygon (o.ang, o.gap, o.cross adds a second layer, o.p grows it, o.dark 0..1)
  NS.hatch = (c, poly, o = {}) => {
    const p = o.p ?? 1; if (p <= 0 || poly.length < 3) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of poly) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    c.save(); path(c, poly); c.closePath(); c.clip();
    const layers = o.cross ? [o.ang ?? -40, (o.ang ?? -40) + 70] : [o.ang ?? -40], gap = o.gap || 11, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10;
    layers.forEach((ang, li) => {
      const a = ang * D, n = Math.ceil(2 * R / gap), shown = Math.floor(n * cl(p * layers.length - li));
      c.save(); c.globalAlpha *= (o.dark ?? 0.5) * (li ? 0.8 : 1); c.strokeStyle = grain(c, o.col || pal.graphite); c.lineWidth = o.lw || 2.4; c.lineCap = 'round';
      for (let i = 0; i < shown; i++) { const u = -R + i * gap + (hs(i * 3 + li) - 0.5) * 3, l = R * (0.85 + hs(i + li * 7) * 0.3); c.beginPath(); c.moveTo(cx + Math.cos(a) * -l - Math.sin(a) * u, cy + Math.sin(a) * -l + Math.cos(a) * u); c.lineTo(cx + Math.cos(a) * l - Math.sin(a) * u + 2, cy + Math.sin(a) * l + Math.cos(a) * u); c.stroke(); }
      c.restore();
    });
    c.restore();
  };
  NS.tone = (c, x, y, rx, ry, o = {}) => {   // a soft rubbed graphite shadow (cast shadows, depth)
    const k = o.p ?? 1; if (k <= 0) return; c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx); g.addColorStop(0, `rgba(50,50,56,${0.32 * k * (o.a ?? 1)})`); g.addColorStop(1, 'rgba(50,50,56,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
  };
  NS.icon = (c, name, x, y, s = 1, o = {}) => {
    const st = iconStrokes(name, o).map(q => xf(q, x, y, s, o.rot || 0)), p = o.p ?? 1;
    if (o.shade && p > 0.6) NS.hatch(c, st[0], { p: cl((p - 0.6) / 0.4), ang: o.ang ?? -40, gap: o.gap || 12, cross: o.cross, dark: o.dark ?? 0.45, col: o.shadeCol });
    return NS.strokes(c, st, Object.assign({ lw: 3.6 * Math.max(0.7, Math.min(1.4, s)), seed: 3 }, o, { p }));
  };
  // standard sketchbook studies: a box in two-point perspective, a cylinder, a shaded sphere (all with construction lines)
  NS.cube = (c, x, y, s = 1, o = {}) => {
    const h = 150 * s, w = 120 * s, d = 90 * s, A = [x, y], B = [x - w, y - 30 * s], C2 = [x + d * 1.3, y - 34 * s];
    const up = q => [q[0], q[1] - h], Bf = [B[0] + d * 1.3, B[1] - 64 * s];
    const st = [[A, B], [A, C2], [A, up(A)], [B, up(B)], [C2, up(C2)], [up(A), up(B)], [up(A), up(C2)], [up(B), up(Bf)], [up(C2), up(Bf)]];
    if (o.shade !== false && (o.p ?? 1) > 0.6) NS.hatch(c, [A, C2, up(C2), up(A)], { p: cl(((o.p ?? 1) - 0.6) / 0.4), ang: 70, gap: 10, dark: 0.55 });
    if ((o.p ?? 1) > 0.5) NS.tone(c, x + 40 * s, y + 10 * s, 190 * s, 40 * s, { p: cl(((o.p ?? 1) - 0.5) * 2) });
    return NS.strokes(c, st, Object.assign({ lw: 3.4, seed: 11 }, o));
  };
  NS.sphere = (c, x, y, r, o = {}) => {
    const p = o.p ?? 1;
    if (p > 0.5) { NS.tone(c, x + r * 0.5, y + r * 1.02, r * 1.2, r * 0.28, { p: cl((p - 0.5) * 2) }); NS.hatch(c, [...arcP(x, y, r, r, -20, 160, 24), ...arcP(x - r * 0.25, y - r * 0.25, r * 0.9, r * 0.9, 160, -20, 24)], { p: cl((p - 0.55) / 0.45), ang: -50, gap: 9, dark: 0.55, cross: o.cross }); }
    return NS.strokes(c, [arcP(x, y, r, r, -100, 300, 48), arcP(x, y, r * 1.02, r * 0.98, 60, 200, 16)], Object.assign({ lw: 3.4, seed: 13, guide: false }, o));
  };
  // wooden drawing mannequin (feet at x, y; ~470 px tall at s = 1): the artist's gesture figure.
  // st: t, p, col, armL/armR (deg from hanging, + = outward/up), elbowL/elbowR, legL/legR, kneeL/kneeR, lean, head (tilt deg), walk (phase),
  //     flip, shade. Returns { head, handL, handR, top }.
  NS.mannequin = (c, x, y, s = 1, st = {}) => {
    const t = st.t || 0, p = st.p ?? 1, br = Math.sin(t * 2.1 + (st.seed || 1)) * 2.5, wk = st.walk != null ? Math.sin(st.walk) : 0, fl = st.flip ? -1 : 1;
    const hip = [0, -215], chest = [0, -330 + br], neck = [0, -395 + br], head = [0, -440 + br];
    const seg = (o0, ang, len) => [o0[0] + Math.cos(ang * D) * len, o0[1] + Math.sin(ang * D) * len];
    const limb = (root, a1, bend, l1, l2, side) => { const g1 = 90 - side * a1, j = seg(root, g1, l1), e = seg(j, g1 - side * bend, l2); return [root, j, e]; };
    const shL = [-54, -365 + br], shR = [54, -365 + br], hpL = [-26, -205], hpR = [26, -205];
    const aL = limb(shL, st.armL ?? 12, st.elbowL ?? 10, 100, 95, -1), aR = limb(shR, st.armR ?? 12, st.elbowR ?? 10, 100, 95, 1);
    const lL = limb(hpL, (st.legL ?? 4) + wk * 20, -(st.kneeL ?? 4) - Math.max(0, wk) * 25, 110, 105, -1), lR = limb(hpR, (st.legR ?? 4) - wk * 20, -(st.kneeR ?? 4) - Math.max(0, -wk) * 25, 110, 105, 1);
    const tube = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * r, ny = dx / L * r; return [[[a[0] + nx, a[1] + ny], [b[0] + nx * 0.8, b[1] + ny * 0.8]], [[a[0] - nx, a[1] - ny], [b[0] - nx * 0.8, b[1] - ny * 0.8]]]; };
    const J = q => arcP(q[0], q[1], 12, 12, 0, 360, 14);
    const G = {
      head: [arcP(head[0], head[1], 34, 44, -100, 262, 30), [[neck[0], neck[1] + 8], [neck[0], neck[1] - 6]]],
      torso: [arcP(chest[0], chest[1] - 4, 50, 68, 0, 360, 34), [[chest[0] - 22, chest[1] + 58], [hip[0] - 26, hip[1] - 14]], [[chest[0] + 22, chest[1] + 58], [hip[0] + 26, hip[1] - 14]], arcP(hip[0], hip[1] + 4, 46, 30, 0, 360, 28), J(shL), J(shR)],
      arms: [...tube(aL[0], aL[1], 13), J(aL[1]), ...tube(aL[1], aL[2], 11), arcP(aL[2][0], aL[2][1] + 8, 13, 17, 0, 360, 14), ...tube(aR[0], aR[1], 13), J(aR[1]), ...tube(aR[1], aR[2], 11), arcP(aR[2][0], aR[2][1] + 8, 13, 17, 0, 360, 14)],
      legs: [...tube(lL[0], lL[1], 16), J(lL[1]), ...tube(lL[1], lL[2], 13), [[lL[2][0] - 12, lL[2][1] - 4], [lL[2][0] - 30, lL[2][1] + 2], [lL[2][0] - 12, lL[2][1] + 6]], ...tube(lR[0], lR[1], 16), J(lR[1]), ...tube(lR[1], lR[2], 13), [[lR[2][0] - 12, lR[2][1] - 4], [lR[2][0] + 30, lR[2][1] + 2], [lR[2][0] - 12, lR[2][1] + 6]]],
    };
    const pp = st.pp || null, pg = g => pp ? (pp[g] ?? 0) : p, sh = st.shade === false ? 0 : (st.shade ?? 1);
    c.save(); c.translate(x, y); c.scale(s * fl, s); c.rotate((st.lean || 0) * D);
    const ground = pp ? Math.max(pg('legs'), pg('torso')) : p;
    if (ground > 0.4) NS.tone(c, 10, 6, 150, 26, { p: cl((ground - 0.4) * 2) * (st.shadow ?? 1) });
    if (sh > 0) { const ht = pp ? pg('torso') * sh : cl((p - 0.7) / 0.3) * sh, hh = pp ? pg('head') * sh : ht; if (ht > 0) NS.hatch(c, arcP(chest[0] + 8, chest[1], 56, 72, -60, 90, 16).concat([[chest[0] + 20, chest[1] + 40]]), { p: ht, ang: 60, gap: 9, dark: 0.45 }); if (hh > 0) NS.hatch(c, arcP(head[0], head[1], 34, 44, -70, 80, 14), { p: hh, ang: 60, gap: 8, dark: 0.45 }); }
    const so = { col: st.col || pal.graphite, lw: 3.2, seed: st.seed || 5, tip: false, wob: 1.2, guideA: st.guideA ?? 0.8, guide: st.guide };
    if (pp) for (const g of ['head', 'torso', 'arms', 'legs']) { if (pg(g) > 0) NS.strokes(c, G[g], Object.assign({}, so, { p: pg(g), seed: so.seed + g.length })); }
    else NS.strokes(c, [...G.head, ...G.torso, ...G.arms, ...G.legs], Object.assign({}, so, { p }));
    if (st.mark && p > 0.9) NS.write(c, st.mark, fl * 70, head[1] - 60, 90, { col: pal.red, align: 'center', seed: 4 });
    c.restore();
    const W_ = q => [x + q[0] * s * fl, y + q[1] * s];
    return { head: W_(head), handL: W_(aL[2]), handR: W_(aR[2]), top: W_([0, -500]) };
  };
  // masking tape and a taped card (for a "reference" pinned in the sketchbook)
  NS.tape = (c, x, y, w = 150, rot = -8, o = {}) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.globalAlpha *= o.a ?? 0.85; c.fillStyle = pal.tape; c.beginPath(); c.moveTo(-w / 2, -20); for (let i = 0; i <= 6; i++) c.lineTo(-w / 2 + (i % 2) * 4, -20 + i * 40 / 6); for (let i = 0; i <= 6; i++) c.lineTo(w / 2 - (i % 2) * 4, 20 - i * 40 / 6); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-w / 2 + 6, -14, w - 12, 6); c.restore(); };
  // ── lettering (pencil caps: Barlow Condensed with per-letter jitter, written left to right, grainy) ──
  function glyphs(str, size, seed) { const f = fontStr('Barlow Condensed', size, 600), out = []; let x = 0; Array.from(String(str)).forEach((g, i) => { const w = measureFont(g, f); out.push({ g, x, w, r: (hs(seed * 13 + i) - 0.5) * 4, dy: (hs(seed * 7 + i * 3) - 0.5) * size * 0.04 }); x += w * 1.04; }); return { out, w: x, f }; }
  NS.measure = (str, size, seed = 1) => glyphs(String(str).toUpperCase(), size, seed).w;
  NS.write = (c, str, x, y, size, o = {}) => {
    const s = o.lower ? String(str) : String(str).toUpperCase(), G = glyphs(s, size, o.seed || 1), p = o.p ?? 1, n = G.out.length, x0 = o.align === 'center' ? x - G.w / 2 : o.align === 'right' ? x - G.w : x, k = p * n;
    if (p <= 0) return { w: G.w };
    c.save(); c.font = G.f; c.textBaseline = 'alphabetic'; c.globalAlpha *= o.a ?? 0.92; const pat = grain(c, o.col || pal.graphite); c.fillStyle = pat; c.strokeStyle = pat; c.lineWidth = size * 0.018; let tip = null;
    G.out.forEach((g, i) => { if (i >= k) return; const part = Math.min(1, k - i); c.save(); c.translate(x0 + g.x + g.w / 2, y + g.dy); c.rotate(g.r * D); if (part < 1) { c.beginPath(); c.rect(-g.w / 2 - 3, -size, (g.w + 6) * part, size * 1.4); c.clip(); tip = [x0 + g.x + g.w * part, y - size * 0.4]; } c.fillText(g.g, -g.w / 2, 0); c.strokeText(g.g, -g.w / 2, 0); c.restore(); });
    c.restore();
    if (tip && o.tip) NS.pencil(c, tip[0], tip[1], { col: o.col });
    return { w: G.w, tip };
  };
  NS.note = (c, str, x, y, size = 46, o = {}) => NS.write(c, str, x, y, size, Object.assign({ lower: true, col: pal.soft }, o));
  // ── background: a sketchbook page (heavy paper tooth, wire binding at the top, the next pages at the edge) ──
  let PAGE = null;
  function pageCanvas() {
    if (PAGE) return PAGE;
    const cv = mk(1080, 1920), c = cv.getContext('2d'), R = prng(19);
    c.fillStyle = '#5b5148'; c.fillRect(0, 0, 1080, 1920);
    c.fillStyle = '#e4dfd3'; c.fillRect(30, 70, 1050, 1850); c.fillStyle = '#ebe7dc'; c.fillRect(22, 62, 1050, 1858);
    const g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#f6f3ec'); g.addColorStop(1, '#ece7dc'); c.fillStyle = g; c.fillRect(14, 54, 1052, 1866);
    const im = c.getImageData(0, 0, 1080, 1920), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const x = (i / 4) % 1080, y = (i / 4 / 1080) | 0; if (x < 14 || y < 54) continue; const n = (R() - 0.5) * 9 + Math.sin(x * 0.9 + Math.sin(y * 0.7) * 3) * Math.sin(y * 1.1) * 3; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9; }
    c.putImageData(im, 0, 0);
    // faint ghosts of an older, erased study
    c.strokeStyle = 'rgba(60,60,70,0.018)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(220 + R() * 640, 700 + R() * 900, 60 + R() * 120, 40 + R() * 90, R() * 3, 0, TAU); c.stroke(); }
    for (let i = 0; i < 10; i++) { c.beginPath(); const x0 = 100 + R() * 800, y0 = 600 + R() * 1100; c.moveTo(x0, y0); c.lineTo(x0 + (R() - 0.5) * 400, y0 + (R() - 0.5) * 300); c.stroke(); }
    // shading toward the binding and the edges
    const v = c.createLinearGradient(0, 54, 0, 260); v.addColorStop(0, 'rgba(60,45,30,0.16)'); v.addColorStop(1, 'rgba(60,45,30,0)'); c.fillStyle = v; c.fillRect(14, 54, 1052, 206);
    const e = c.createLinearGradient(1066, 0, 980, 0); e.addColorStop(0, 'rgba(60,45,30,0.10)'); e.addColorStop(1, 'rgba(60,45,30,0)'); c.fillStyle = e; c.fillRect(980, 54, 86, 1866);
    // wire-o binding
    for (let i = 0; i < 17; i++) { const x = 60 + i * 60; c.fillStyle = '#3a332d'; c.beginPath(); c.ellipse(x, 88, 9, 11, 0, 0, TAU); c.fill(); c.strokeStyle = '#2b2b2e'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 6, 92); c.bezierCurveTo(x - 10, 40, x + 12, 22, x + 14, 60); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 7, 82); c.bezierCurveTo(x - 9, 46, x + 8, 32, x + 11, 56); c.stroke(); }
    PAGE = cv; return cv;
  }
  NS.pageCanvas = pageCanvas;
  NS.bg = { page: (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pageCanvas(), 0, 0); c.restore(); } };
  // ── eraser transition: a pink rubber block rubs out the drawing, leaving ghost lines and crumbs ──
  const ERASES = [];
  NS.eraseAt = (tc, o = {}) => { const dur = o.dur || 0.6; ERASES.push({ tc, dur, top: o.top ?? 470 }); try { cue(tc - dur + 0.03, 'swoosh', -8); cue(tc - dur * 0.5, 'swoosh', -12); } catch (e) {} };
  function rubber(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = 'rgba(0,0,0,0.16)'; c.beginPath(); c.roundRect(-104, -26, 220, 84, 14); c.fill(); c.fillStyle = '#e48f8f'; c.beginPath(); c.roundRect(-110, -40, 220, 80, 16); c.fill(); c.fillStyle = '#d27474'; c.beginPath(); c.roundRect(-110, 14, 220, 26, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.roundRect(-96, -32, 192, 12, 6); c.fill(); c.restore(); }
  NS.overlay = (c, t) => {
    for (const e of ERASES) {
      const t0 = e.tc - e.dur; if (t < t0 || t > e.tc + 0.2) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const u = cl((t - t0) / e.dur), rows = 5, Y0 = e.top, bh = (1920 - Y0) / rows, k = Math.min(rows - 1, Math.floor(u * rows)), f = u * rows - k;
      if (t < e.tc) {
        c.save(); c.beginPath(); for (let j = 0; j < k; j++) c.rect(0, Y0 + j * bh - 20, 1080, bh + 40); const dirR = k % 2 === 0, ex = dirR ? lp(-120, 1200, f) : lp(1200, -120, f); if (dirR) c.rect(0, Y0 + k * bh - 20, ex, bh + 40); else c.rect(ex, Y0 + k * bh - 20, 1080 - ex, bh + 40); c.clip();
        c.drawImage(pageCanvas(), 0, 0); c.restore();
        for (let i = 0; i < 26; i++) { const yy = Y0 + hs(i * 3.1) * (k + f) * bh, xx = hs(i * 7.7) * 1080; if (yy > Y0 + k * bh + bh) continue; c.fillStyle = i % 3 ? 'rgba(80,70,70,0.35)' : 'rgba(220,140,140,0.6)'; c.beginPath(); c.ellipse(xx, yy, 6 + hs(i) * 6, 2.5, hs(i * 2) * 3, 0, TAU); c.fill(); }
        rubber(c, ex, Y0 + k * bh + bh / 2 + Math.sin(f * TAU * 3) * 30, (dirR ? 0.15 : -0.15) + Math.sin(f * 14) * 0.08);
      } else { const v = (t - e.tc) / 0.2; rubber(c, lp(900, 1400, v), 1700, 0.2); }
      c.restore();
    }
  };
  // ── captions: pencil lettering on faint guide lines; key word in red pencil, framed by a sketchy box ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 112, maxW: 880, y1: 330, y2: [270, 400], lead: 0.18, col: pal.graphite, em: pal.red, maxWords: 4, space: 0.3 };
  let PH = null;
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs, i) => NS.measure(s, fs, i)));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function drawPhrase(c, p, t, alpha) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2;
    p.lines.forEach((L, li) => {
      const wd = L.map(i => NS.measure(cleanCap(ws[i].w), p.fs, i)), tw = wd.reduce((a, b) => a + b, 0) + p.sp * (L.length - 1); let xx = 540 - tw / 2; const y = ys[li];
      const gl = cl((t - p.show) / 0.25); c.save(); c.globalAlpha *= alpha; NS.strokes(c, [[[540 - tw / 2 - 40, y + 4], [540 + tw / 2 + 40, y + 6]], [[540 - tw / 2 - 30, y - p.fs * 0.72], [540 + tw / 2 + 50, y - p.fs * 0.71]]], { p: gl, col: pal.blue, lw: 2, a: 0.3, guide: false, passes: 1, tip: false, seed: p.n * 5 + li }); c.restore();
      L.forEach((i, k) => {
        const ta = Math.max(p.show, ws[i].s - CAPS.lead), dur = Math.min(0.34, Math.max(0.14, cleanCap(ws[i].w).length * 0.035 + 0.05)), pr = ta <= 0.001 && p.show <= 0.001 ? 1 : cl((t - ta) / dur);
        if (pr > 0) {
          const em = p.em.includes(i), col = em ? (NS.capCol[i] || CAPS.em) : CAPS.col;
          c.save(); c.globalAlpha *= alpha; NS.write(c, cleanCap(ws[i].w), xx, y, p.fs, { p: pr, col, seed: i });
          if (em && pr >= 0.5) { const up = cl((t - ta - dur * 0.5) / 0.25); if (up > 0) NS.box(c, xx - 16, y - p.fs * 0.86, wd[k] + 30, p.fs * 1.04, { p: up, col, lw: 3.4, seed: i + 5, tip: false, passes: 2 }); }
          c.restore();
        }
        xx += wd[k] + p.sp;
      });
    });
  }
  NS.captions = (c, t, o = {}) => {
    if (o.overlay !== false) NS.overlay(c, t);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length) for (const p of NS.phrases()) { if (t >= p.show && t < p.end) drawPhrase(c, p, t, 1); else if (t >= p.end && t < p.end + 0.14) drawPhrase(c, p, 99, 0.4 * (1 - (t - p.end) / 0.14)); }
    c.restore();
  };
})();
