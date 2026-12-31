/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ sumi_kit.js · format "tinta-china" · INK AND BRUSH (sumi-e) kit (window.TC) ═══════════════════════
// Rice paper with long fibres; black ink laid with a brush whose width follows the pressure (a swell where it lands, a taper where it
// lifts, a dry-brush tail that breaks into bristles), diluted washes for mist and distance, ink splatters, and ONE red: the seal and
// a few blossoms. Calm, sparse, every stroke drawn on its word. Pure functions of t; draw on K (filters: blur for the washes).
//
// ── THE BRUSH ── TC.brush(K, pts, o) → tip [x, y] while drawing. o: p (draw-on 0..1) · w (max width, 26) · col · a (0.94) ·
//    taper [start, end] fractions (0.12, 0.3) · press (swell at the start, 1.15) · end (width left at the end, 0.12) · dry 0..1 (the last
//    part breaks into bristles) · bristles (9) · bleed (soft halo, 0.12) · seed · wob · prof (u => width 0..1, your own profile).
//    TC.strokes(K, [[pts, opts], ...], o) several strokes sharing one progress (a figure, a character, a branch and its twigs).
//    TC.draw(t, t0, dur) → eased 0..1 for p.
// ── INK ── TC.wash(K, poly, o: {tone 0..1, p, soft px, col}) diluted ink area · TC.splat(K, x, y, o: {n, r, size, p, seed}) splatter.
//
// ── MOTIFS (scene coords) ──
//    TC.enso(K, cx, cy, r, o: {p, a0, sweep 330, w, dry}) the brush circle · TC.mountains(K, y, o: {p, layers}) misty ridges in washes ·
//    TC.bamboo(K, x, yBottom, yTop, o: {p grows it, t sways it, segs, w, leaves: [[segment, angle, length], ...]}) → node points ·
//    TC.leaf(K, x, y, len, angle, o) · TC.branch(K, pts, o: {blossoms: [[u, size]...], bloomP, flower colour}) plum branch ·
//    TC.blossom(K, x, y, r, o: {p, col}) · TC.bird(K, x, y, s, o: {t flaps, p, flip}) · TC.moon(K, x, y, r, o: {p, tone}) soft wash disc · TC.sun(K, x, y, r, o: {p}) flat vermilion
//      disc ·
//    TC.sage(K, x, y, s, o: {p, t, walk, flip}) a wandering figure in five strokes (feet at x, y, ~420 px at s = 1) ·
//    TC.fish(K, x, y, s, o: {t swims, p, rot, col}) koi in red wash and ink.
//    TC.seal(K, x, y, size, o: {p (stamp-in), text (optional letters, '\n' for lines), rot, seed}) the red carved seal; by default an
//      abstract carved pattern (no real characters). Stamp it on the key word of a beat, once or twice per reel.
//
// ── COLOURS ── TC.pal: ink, grey, wash, paper, red (vermilion, the ONE accent), pink, ochre, jade. Ink for everything; red only for the
//    seal, blossoms, a koi or the caption's key word.
// ── BACKGROUND (screen space, back(T, K, t)) ── TC.bg.paper(K, t): rice paper with fibres, mottling and a faint vignette.
// ── MOTION AND TRANSITIONS ── TC.pop(t, t0) soft spring · TC.bob(t, seed, amp) · TC.sway(t, seed, amp) slow drift (bamboo, robes).
//    TC.inkAt(tCut, o: {x, y, in 0.38, out 0.45}) at load time: an ink drop blooms over the frame before the cut and dissolves after it.
//    Drawn by TC.captions. Use it 1-2 times per reel, between sections; other cuts are hard cuts or a slow camera move.
//
// ── CAPTIONS ── TC.captions(K, t) in every scene's top(): Playfair Display in ink at the top (screen y ≈ 220-400); each word bleeds into
//    the paper (blur → sharp) as it is said; the key word in vermilion italic with a dry brush underline. Overrides: TC.capEm =
//    {wordIdx: true|false}, TC.capNoEm, TC.capBreak, TC.capCol, TC.capHide(t), TC.capStyle {size, y1, y2, maxW, lead, maxWords}.
//    TC.keyWord(i0, i1). reel.json "captions": false (the kit draws its own).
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
  const NS = window.TC = {};
  const pal = NS.pal = { ink: '#151311', grey: '#4a4642', wash: '#8c8780', paper: '#efe8d9', red: '#c23a2b', pink: '#e07a6c', ochre: '#c9a35a', jade: '#6f8f7a' };
  hookFonts('__tcfonts', ['600 100px "Playfair Display"', '700 100px "Playfair Display"', 'italic 600 100px "Playfair Display"', 'italic 400 100px "Instrument Serif"']);
  NS.draw = drawP; NS.keyWord = keyWord;
  NS.pop = (t, t0, f = 2.2, z = 0.5) => spr(t - t0, f, z);
  NS.bob = (t, seed = 1, amp = 5) => Math.sin(t * 1.2 + seed * 2.1) * amp;
  NS.sway = (t, seed = 1, amp = 2) => nz(t * 0.6 + seed * 9) * amp;
  const rgbA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  // ── the brush: a filled stroke whose width follows a pressure profile, with a soft bleed and a dry-brush tail ──
  // o: p (draw-on), w (max width, 26), col, a (0.94), taper [start, end] fractions (0.12, 0.3), press (swell at the start, 1.15),
  //    dry 0..1 (how much of the end breaks into bristles), bristles (9), bleed (0.12), seed, wob, prof (u => 0..1 custom width).
  function profile(u, o) {
    if (o.prof) return o.prof(u);
    const a = o.taper ? o.taper[0] : 0.12, b = o.taper ? o.taper[1] : 0.3, pr = o.press ?? 1.15;
    let k = u < a ? lp(0.35, pr, eo(u / a)) : u < a * 2 ? lp(pr, 1, (u - a) / a) : 1;
    if (u > 1 - b) k *= lp(1, o.end ?? 0.12, eio((u - (1 - b)) / b));
    return k * (1 + nz(u * 9 + (o.seed || 1) * 3) * 0.08);
  }
  function outline(pts, wAt) {
    const L = [], R = [], n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = wAt(i) / 2; L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
    return L.concat(R.reverse());
  }
  function fillPoly(c, poly) { c.beginPath(); c.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) c.lineTo(poly[i][0], poly[i][1]); c.closePath(); c.fill(); }
  NS.brush = (c, pts, o = {}) => {
    const P = jit(densify(pts, 4), o.wob ?? 1.2, o.seed || 1, 0.01), Lc = cum(P), tot = Lc[Lc.length - 1] || 1, p = o.p ?? 1, W = o.w || 26, col = o.col || pal.ink, a = o.a ?? 0.94, dry = o.dry ?? 0;
    if (p <= 0 || P.length < 2) return null;
    let n = P.length; if (p < 1) { n = 1; while (n < P.length && Lc[n] <= tot * p) n++; }
    const dryStart = 1 - dry, wAt = i => W * profile(Lc[i] / tot, o);
    const solidN = dry > 0 ? Math.min(n, Math.max(2, Lc.findIndex(v => v / tot > dryStart + 0.04) + 1 || n)) : n;
    c.save(); c.globalAlpha *= a;
    const S_ = P.slice(0, solidN);
    if (S_.length > 1) {
      c.fillStyle = rgbA(col, o.bleed ?? 0.1); fillPoly(c, outline(S_, i => wAt(i) * 1.07 + 2.5));
      c.fillStyle = col; fillPoly(c, outline(S_, wAt));
    }
    if (dry > 0 && n > solidN - 1) {   // bristles: thin parallel strands that break up toward the end
      const nb = o.bristles || 9; c.strokeStyle = col; c.lineCap = 'round';
      for (let b = 0; b < nb; b++) {
        const f = -0.85 + 1.7 * (b + 0.5) / nb; c.lineWidth = Math.max(1.2, W / nb * 0.9); let on = false; c.beginPath();
        for (let i = Math.max(0, solidN - 3); i < n; i++) {
          const u = Lc[i] / tot, thr = -0.6 + 1.5 * cl((u - dryStart) / Math.max(0.01, dry)) + Math.abs(f) * 0.25, keep = nz(Lc[i] * 0.045 + b * 17.3 + (o.seed || 1)) > thr;
          const q = P[Math.max(0, i - 1)], r = P[Math.min(P.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1, w = wAt(i) / 2 * f, x = P[i][0] - dy / l * w, y = P[i][1] + dx / l * w;
          if (keep) { if (!on) { c.moveTo(x, y); on = true; } else c.lineTo(x, y); } else on = false;
        }
        c.stroke();
      }
    }
    const tip = p < 1 ? P[n - 1] : null;
    if (tip) { c.fillStyle = col; c.beginPath(); c.arc(tip[0], tip[1], wAt(n - 1) * 0.5, 0, TAU); c.fill(); }
    c.restore();
    return tip;
  };
  NS.strokes = (c, list, o = {}) => {   // several brush strokes sharing one progress: list = [[pts, {opts}], ...]
    const lens = list.map(([pts]) => totLen([densify(pts, 6)])), T = lens.reduce((x, y) => x + y, 0) || 1; let acc = 0, tip = null;
    list.forEach(([pts, so], i) => { const a0 = acc / T, a1 = (acc + lens[i]) / T; acc += lens[i]; const q = cl(((o.p ?? 1) - a0) / ((a1 - a0) || 1)); if (q > 0) { const tp = NS.brush(c, pts, Object.assign({}, o, so, { p: q, seed: (o.seed || 1) + i * 7 })); if (tp) tip = tp; } });
    return tip;
  };
  // ink wash: a diluted, soft-edged area (o.tone 0..1 darkness, o.p reveal, o.soft edge px)
  NS.wash = (c, poly, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return;
    c.save(); c.globalAlpha *= (o.tone ?? 0.25) * p; c.fillStyle = o.col || pal.ink;
    c.filter = `blur(${o.soft ?? 10}px)`; fillPoly(c, poly); c.filter = 'none'; c.restore();
  };
  NS.splat = (c, x, y, o = {}) => {   // ink splatter: o.n, o.r (spread), o.size, o.p, o.col, o.seed
    const p = o.p ?? 1; if (p <= 0) return; const R = prng(o.seed || 7), n = o.n || 18, sp = o.r || 120, sz = o.size || 14;
    c.save(); c.fillStyle = o.col || pal.ink; c.globalAlpha *= 0.9;
    for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.pow(R(), 0.6) * sp * eo(p), r = sz * (0.25 + R() * (i < 3 ? 1.6 : 0.8)) * cl(p * 3 - R()); if (r <= 0.3) continue; const ex = x + Math.cos(a) * d, ey = y + Math.sin(a) * d; c.beginPath(); c.ellipse(ex, ey, r * (1 + R() * 0.6), r, a, 0, TAU); c.fill(); if (R() < 0.25) { c.beginPath(); c.ellipse(ex + Math.cos(a) * r * 2.4, ey + Math.sin(a) * r * 2.4, r * 0.4, r * 0.3, a, 0, TAU); c.fill(); } }
    c.restore();
  };
  // ── motifs ──
  NS.enso = (c, cx, cy, r, o = {}) => NS.brush(c, arcP(cx, cy, r, r * (o.sq ?? 0.97), o.a0 ?? 100, (o.a0 ?? 100) + (o.sweep ?? 330), 60), Object.assign({ w: r * 0.2, dry: 0.35, taper: [0.08, 0.25], end: 0.35, bristles: 11 }, o));
  NS.mountains = (c, y, o = {}) => {   // misty ridges: o.layers [{dy, tone, amp, peaks, seed}], o.p reveal (far layers first)
    const layers = o.layers || [{ dy: -150, tone: 0.16, amp: 260, peaks: 1.6, seed: 3 }, { dy: -20, tone: 0.28, amp: 230, peaks: 2.3, seed: 5 }, { dy: 110, tone: 0.45, amp: 160, peaks: 1.2, seed: 9 }];
    layers.forEach((L, i) => {
      const pr = cl((o.p ?? 1) * layers.length - i); if (pr <= 0) return;
      const yy = y + (L.dy || 0), pts = [];
      for (let k = 0; k <= 120; k++) { const u = k / 120, tri = 1 - Math.abs(((u * (L.peaks || 1.5) + L.seed * 0.37) % 1) * 2 - 1), pk = Math.pow(tri, 1.6); pts.push([-60 + u * 1200, yy - L.amp * (0.6 * pk + 0.28 * (nz(u * 7 + L.seed) * 0.5 + 0.5) + 0.12 * nz(u * 23 + L.seed))]); }
      c.save(); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.forEach(q => c.lineTo(q[0], q[1])); c.lineTo(1140, yy + 360); c.lineTo(-60, yy + 360); c.closePath();
      const g = c.createLinearGradient(0, yy - L.amp, 0, yy + 260); g.addColorStop(0, rgbA(pal.ink, L.tone * pr)); g.addColorStop(0.35, rgbA(pal.ink, L.tone * 0.55 * pr)); g.addColorStop(1, rgbA(pal.ink, 0));
      c.fillStyle = g; c.filter = 'blur(2.5px)'; c.fill(); c.filter = 'none'; c.restore();
      NS.brush(c, pts.slice(10, 110), { w: 5 + L.tone * 8, p: pr, a: Math.min(0.9, L.tone * 1.8), dry: 0.55, seed: L.seed, taper: [0.08, 0.4], bleed: 0.05 });
    });
  };
  NS.leaf = (c, x, y, len, ang, o = {}) => NS.brush(c, [[x, y], [x + Math.cos((ang + (o.bend || 8)) * D) * len * 0.5, y + Math.sin((ang + (o.bend || 8)) * D) * len * 0.5], [x + Math.cos(ang * D) * len, y + Math.sin(ang * D) * len]], Object.assign({ w: len * 0.22, prof: u => Math.sin(Math.pow(u, 0.7) * Math.PI) * (u < 0.1 ? 0.6 + u * 4 : 1), seed: Math.round(x + y) }, o));
  NS.bamboo = (c, x, y0, y1, o = {}) => {   // a stalk from y0 (bottom) up to y1, segments with nodes, o.p grows it, o.t sways it, o.leaves
    const p = o.p ?? 1, segs = o.segs || 5, h = (y0 - y1) / segs, sw = (o.t != null ? NS.sway(o.t, x, 6) : 0), W = o.w || 30, out = [];
    for (let i = 0; i < segs; i++) {
      const q = cl(p * segs - i); if (q <= 0) break; const ya = y0 - i * h - 6, yb = y0 - (i + 1) * h + 8, xa = x + sw * i / segs, xb = x + sw * (i + 1) / segs;
      NS.brush(c, [[xa, ya], [lp(xa, xb, 0.5) + 3, lp(ya, yb, 0.5)], [xb, yb]], { w: W, p: q, a: o.a ?? 0.85, prof: u => 0.92 + 0.08 * Math.sin(u * Math.PI) + (u < 0.06 || u > 0.94 ? 0.12 : 0), seed: i + x, dry: 0.15, bristles: 6, col: o.col });
      if (q >= 1) NS.brush(c, [[xb - W * 0.55, yb - 4], [xb + W * 0.55, yb - 6]], { w: 8, a: 0.95, seed: i + 3, col: o.col });
      out.push([xb, yb]);
    }
    if (o.leaves && p > 0.6) o.leaves.forEach(([si, ang, len], j) => { const nd = out[si]; if (!nd) return; NS.leaf(c, nd[0], nd[1], len, ang + (o.t != null ? NS.sway(o.t, j + 5, 4) : 0), { p: cl((p - 0.6) / 0.4 * 1.5 - j * 0.1), a: 0.9, col: o.col }); });
    return out;
  };
  NS.blossom = (c, x, y, r = 22, o = {}) => {
    const k = o.p ?? 1; if (k <= 0) return; c.save(); c.translate(x, y); c.scale(eo(k), eo(k)); c.rotate((o.rot || 0) * D);
    c.fillStyle = rgbA(o.col || pal.red, 0.82); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.ellipse(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.52, r * 0.46, a, 0, TAU); c.fill(); }
    c.fillStyle = pal.ink; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; c.beginPath(); c.arc(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, r * 0.07, 0, TAU); c.fill(); }
    c.restore();
  };
  NS.branch = (c, pts, o = {}) => {   // a plum branch with blossoms opening along it (o.blossoms [[u, size]], o.bloomP)
    const tip = NS.brush(c, pts, Object.assign({ w: 22, dry: 0.45, taper: [0.05, 0.5], seed: 31 }, o));
    if (o.blossoms) { const P = resample(pts, 50); o.blossoms.forEach(([u, s], i) => { const q = P[Math.round(u * 49)]; NS.blossom(c, q[0] + (i % 2 ? 14 : -12), q[1] - 10, s, { p: cl(((o.bloomP ?? o.p ?? 1) * o.blossoms.length) - i), col: o.flower, rot: i * 37 }); }); }
    return tip;
  };
  NS.bird = (c, x, y, s = 1, o = {}) => {   // a swallow in flight (o.t flaps)
    const f = o.t != null ? Math.sin(o.t * 9 + (o.seed || 0)) : 0, wy = -30 - f * 26;
    c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
    NS.brush(c, [[-8, 0], [30, -6], [70, 2]], { w: 18, p: o.p, seed: 5, taper: [0.2, 0.5] });
    NS.brush(c, [[22, -4], [0, wy * 0.6], [-40, wy]], { w: 14, p: o.p, seed: 6, taper: [0.1, 0.6] });
    NS.brush(c, [[30, -2], [44, wy * 0.5], [70, wy * 0.9]], { w: 12, p: o.p, seed: 7, taper: [0.1, 0.6] });
    NS.brush(c, [[-8, 0], [-36, 10], [-50, 24]], { w: 7, p: o.p, seed: 8, taper: [0.1, 0.7] }); NS.brush(c, [[-8, 0], [-38, 2], [-56, 6]], { w: 6, p: o.p, seed: 9 });
    c.restore();
  };
  NS.moon = (c, x, y, r, o = {}) => { const k = o.p ?? 1; if (k <= 0) return; c.save(); c.globalAlpha *= (o.tone ?? 0.13) * k; c.fillStyle = o.col || pal.ink; c.filter = 'blur(4px)'; c.beginPath(); c.arc(x, y, r * (0.9 + 0.1 * eo(k)), 0, TAU); c.fill(); c.filter = 'none'; c.restore(); };
  NS.sun = (c, x, y, r, o = {}) => {   // the flat vermilion disc of a print (o.p scales it in)
    const k = o.p ?? 1; if (k <= 0) return; const R = prng(o.seed || 5); c.save(); c.globalAlpha *= 0.9; c.fillStyle = o.col || pal.red; c.beginPath();
    for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, rr = r * eo(k) * (1 + nz(a * 3 + (o.seed || 5)) * 0.015); i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill();
    c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 120; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,240,220,0.12)' : 'rgba(120,20,10,0.10)'; c.fillRect(x - r + R() * 2 * r, y - r + R() * 2 * r, 2 + R() * 8, 1.5); } c.restore();
  };
  // a wandering sage: hat, robe in three strokes, a staff (feet at x, y; ~420 px at s = 1). o.t sways the robe, o.walk phase.
  NS.sage = (c, x, y, s = 1, o = {}) => {
    const p = o.p ?? 1, t = o.t || 0, wk = o.walk != null ? Math.sin(o.walk) * 6 : 0, sw = Math.sin(t * 1.6) * 3;
    c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
    NS.strokes(c, [
      [[[-110, -300], [0, -350], [110, -300]], { w: 26, taper: [0.15, 0.3], end: 0.3 }],                   // hat
      [[[-20, -280], [-60, -160 + sw], [-70 + wk, 0]], { w: 70, dry: 0.4, taper: [0.1, 0.5] }],           // robe back
      [[[10, -280], [40, -160], [50 - wk, -6]], { w: 46, dry: 0.5, taper: [0.1, 0.5], a: 0.7 }],           // robe front
      [[[-30, -250], [20, -200], [70, -170]], { w: 24, taper: [0.1, 0.4] }],                              // sleeve
      [[[90, -380], [86, -150], [80, 10]], { w: 9, dry: 0.3, taper: [0.05, 0.3], end: 0.5 }],             // staff
    ], { p, col: o.col });
    if (p > 0.15) { c.fillStyle = pal.ink; c.beginPath(); c.ellipse(4, -300, 18, 20, 0, 0, TAU); c.globalAlpha *= cl((p - 0.15) * 4) * 0.85; c.fill(); }
    c.restore();
  };
  NS.fish = (c, x, y, s = 1, o = {}) => {   // a koi: red body wash + ink fins (o.t swims)
    const t = o.t || 0, wv = Math.sin(t * 4 + (o.seed || 0)) * 12, p = o.p ?? 1;
    c.save(); c.translate(x, y); c.rotate((o.rot || 0) * D); c.scale(s, s);
    const body = [[-110, 0], [-60, -30], [20, -34], [80, -10 + wv * 0.3], [130, wv]];
    NS.brush(c, body, { w: 70, col: o.col || pal.red, a: 0.85, p, prof: u => Math.sin(Math.pow(u, 0.6) * Math.PI) * 0.9 + 0.1, seed: 2 });
    NS.brush(c, [[120, wv], [170, -40 + wv * 1.6], [160, wv], [175, 40 + wv * 1.6]], { w: 16, p: cl(p * 1.5 - 0.5), seed: 3, dry: 0.5 });
    NS.brush(c, [[-20, 20], [10, 60], [40, 40]], { w: 12, p: cl(p * 1.5 - 0.4), seed: 4 });
    if (p > 0.6) { c.fillStyle = pal.ink; c.beginPath(); c.arc(-80, -8, 6, 0, TAU); c.fill(); }
    c.restore();
  };
  // ── the red seal: carved square (abstract strokes by default, o.text for letters), stamped on a word ──
  NS.seal = (c, x, y, size = 110, o = {}) => {
    const k = o.p ?? 1; if (k <= 0) return; const sc = 1 + (1 - eo(cl(k * 1.6))) * 0.35;
    c.save(); c.translate(x, y); c.rotate((o.rot ?? -3) * D); c.scale(sc, sc); c.globalAlpha *= cl(k * 3);
    const h = size / 2, R = prng(o.seed || 11), edge = []; for (let i = 0; i < 48; i++) { const s_ = i / 12 | 0, u = (i % 12) / 12, j = (R() - 0.5) * 4; const pt = [[-h + u * size, -h + j], [h + j, -h + u * size], [h - u * size, h + j], [-h + j, h - u * size]][s_]; edge.push(pt); }
    c.fillStyle = o.col || pal.red; fillPoly(c, edge);
    c.strokeStyle = pal.paper; c.lineCap = 'square'; c.lineWidth = size * 0.07;
    if (o.text) { c.fillStyle = pal.paper; c.font = fontStr('Playfair Display', size * 0.42, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; const L = String(o.text).split('\n'); L.forEach((s_, i) => c.fillText(s_, 0, (i - (L.length - 1) / 2) * size * 0.42)); }
    else { const g = h * 0.72; for (let qx = 0; qx < 2; qx++) for (let qy = 0; qy < 2; qy++) { const ox = -g / 2 + qx * g - g / 2 + g * 0.5, oy = -g / 2 + qy * g - g / 2 + g * 0.5, m = R(); c.beginPath(); if (m < 0.33) { c.moveTo(ox - g * 0.38, oy - g * 0.25); c.lineTo(ox + g * 0.38, oy - g * 0.25); c.moveTo(ox, oy - g * 0.25); c.lineTo(ox, oy + g * 0.38); c.moveTo(ox - g * 0.3, oy + g * 0.12); c.lineTo(ox + g * 0.3, oy + g * 0.12); } else if (m < 0.66) { c.moveTo(ox - g * 0.35, oy - g * 0.38); c.lineTo(ox - g * 0.35, oy + g * 0.38); c.lineTo(ox + g * 0.38, oy + g * 0.38); c.moveTo(ox - g * 0.1, oy - g * 0.15); c.lineTo(ox + g * 0.35, oy - g * 0.15); } else { c.rect(ox - g * 0.32, oy - g * 0.32, g * 0.64, g * 0.64); c.moveTo(ox - g * 0.32, oy); c.lineTo(ox + g * 0.32, oy); } c.stroke(); } }
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.5; c.beginPath(); c.arc((R() - 0.5) * size, (R() - 0.5) * size, R() * size * 0.03 + 0.6, 0, TAU); c.fill(); }
    c.restore();
  };
  // ── background: rice paper with long fibres, soft mottling and a faint vignette ──
  let PAPER = null;
  function paperCanvas() {
    if (PAPER) return PAPER;
    const cv = mk(1080, 1920), c = cv.getContext('2d'), R = prng(53);
    c.fillStyle = pal.paper; c.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 70; i++) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); c.save(); c.translate(R() * 1080, R() * 1920); c.scale(120 + R() * 240, 80 + R() * 200); g.addColorStop(0, `rgba(170,140,90,${0.03 + R() * 0.04})`); g.addColorStop(1, 'rgba(170,140,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); }
    c.lineCap = 'round';
    for (let i = 0; i < 900; i++) { const x = R() * 1080, y = R() * 1920, a = R() * TAU, l = 20 + R() * 90; c.strokeStyle = R() < 0.5 ? `rgba(120,100,70,${0.06 + R() * 0.08})` : `rgba(255,255,250,${0.25 + R() * 0.3})`; c.lineWidth = 0.6 + R() * 1.2; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + Math.cos(a) * l * 0.3 + (R() - 0.5) * 20, y + Math.sin(a) * l * 0.3 + (R() - 0.5) * 20, x + Math.cos(a) * l * 0.7 + (R() - 0.5) * 20, y + Math.sin(a) * l * 0.7, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(100,80,50,${R() * 0.06})`; c.fillRect(R() * 1080, R() * 1920, 1.5, 1.5); }
    const v = c.createRadialGradient(540, 900, 500, 540, 960, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(90,60,30,0.16)'); c.fillStyle = v; c.fillRect(0, 0, 1080, 1920);
    PAPER = cv; return cv;
  }
  NS.bg = { paper: (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(paperCanvas(), 0, 0); c.restore(); } };
  // ── transition: an ink drop blooms over the frame before the cut and dissolves after it ──
  const BLOOMS = [];
  NS.inkAt = (tc, o = {}) => { BLOOMS.push({ tc, x: o.x ?? 540, y: o.y ?? 1000, inD: o.in || 0.38, outD: o.out || 0.45, seed: o.seed || BLOOMS.length + 3 }); try { cue(tc - (o.in || 0.38), 'swoosh', -6); cue(tc, 'thud', -8); } catch (e) {} };
  function bloomPath(c, cx, cy, r, seed) { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, k = 1 + 0.16 * nz(a * 2.2 + seed) + 0.08 * nz(a * 7 + seed * 3); const x = cx + Math.cos(a) * r * k, y = cy + Math.sin(a) * r * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); }
  NS.overlay = (c, t) => {
    for (const b of BLOOMS) {
      if (t < b.tc - b.inD || t > b.tc + b.outD) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = pal.ink;
      if (t < b.tc) { const u = eio((t - (b.tc - b.inD)) / b.inD), r = 30 + u * 1500; c.globalAlpha = 0.96; bloomPath(c, b.x, b.y, r, b.seed); c.fill(); c.globalAlpha = 0.25; bloomPath(c, b.x, b.y, r * 1.08 + 20, b.seed + 1); c.fill(); NS.splat(c, b.x, b.y, { n: 26, r: r * 1.15, size: 22, seed: b.seed }); }
      else { const u = (t - b.tc) / b.outD; c.globalAlpha = 0.96 * (1 - eio(u)); c.fillRect(0, 0, 1080, 1920); }
      c.restore();
    }
  };
  // ── captions: serif lines that bleed into the paper as they are said; the key word in vermilion with a brush underline ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 92, maxW: 880, y1: 316, y2: [262, 372], lead: 0.2, col: pal.ink, em: pal.red, maxWords: 5, space: 0.28 };
  let PH = null;
  const capF = (fs, em) => fontStr('Playfair Display', fs, em ? 700 : 600, !!em);
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs, i) => measureFont(s, capF(fs, false)) * 1.04));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function drawPhrase(c, p, t, alpha, dy) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2;
    p.lines.forEach((L, li) => {
      const wd = L.map(i => measureFont(cleanCap(ws[i].w), capF(p.fs, p.em.includes(i))) * 1.02), tw = wd.reduce((a, b) => a + b, 0) + p.sp * (L.length - 1); let xx = 540 - tw / 2; const y = ys[li] + dy;
      L.forEach((i, k) => {
        const ta = Math.max(p.show, ws[i].s - CAPS.lead), pr = ta <= 0.001 && p.show <= 0.001 ? 1 : cl((t - ta) / 0.3);
        if (pr > 0) {
          const em = p.em.includes(i), col = em ? (NS.capCol[i] || CAPS.em) : CAPS.col, bl = (1 - eo(pr)) * 7;
          c.save(); c.globalAlpha *= alpha * eo(pr); c.fillStyle = col; c.font = capF(p.fs, em); c.textBaseline = 'alphabetic'; if (bl > 0.3) c.filter = `blur(${bl.toFixed(1)}px)`;
          c.fillText(cleanCap(ws[i].w), xx, y); c.filter = 'none'; c.restore();
          if (em) { const up = cl((t - ta - 0.12) / 0.35); if (up > 0) { c.save(); c.globalAlpha *= alpha; NS.brush(c, [[xx - 8, y + p.fs * 0.22], [xx + wd[k] * 0.5, y + p.fs * 0.17], [xx + wd[k] + 12, y + p.fs * 0.24]], { p: up, w: p.fs * 0.13, col, dry: 0.5, seed: i, taper: [0.08, 0.4] }); c.restore(); } }
        }
        xx += wd[k] + p.sp;
      });
    });
  }
  NS.captions = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length) for (const p of NS.phrases()) { if (t >= p.show && t < p.end) drawPhrase(c, p, t, 1, 0); else if (t >= p.end && t < p.end + 0.1) { const u = (t - p.end) / 0.1; drawPhrase(c, p, 99, 1 - u, -u * 14); } }
    c.restore();
    if (o.overlay !== false) NS.overlay(c, t);
  };
})();
