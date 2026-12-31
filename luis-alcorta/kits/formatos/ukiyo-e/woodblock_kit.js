/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ woodblock_kit.js · format "ukiyo-e" · JAPANESE WOODBLOCK PRINT kit (window.UK) ═══════════════════════
// A woodblock print on washi: thick key-block outlines, flat colours printed a hair off register with the wood grain showing through,
// bokashi gradients (indigo skies and seas), curling waves with foam claws, snow-capped cones, kasumi cloud bands, pines, boats,
// cranes, travellers in straw hats. The spoken line is set in a cartouche at the top. Original motifs only: no reproduction of any
// existing print or artist. Pure functions of t; draw on K.
//
// ── PRINTING ── UK.print(K, pts, fill, o: {line colour|false, lw 5, mis [dx, dy] off-register, grain, a, path Path2D}) the base of every
//    shape: flat fill + wood grain + outline. UK.line(K, pts, o: {lw, col, p}) a key-block line (p draws it on). UK.bokashi(K, y0, y1,
//    [[u, colour]...]) a vertical gradient to fill with.
//
// ── MOTIFS (scene coords) ──
//    UK.wave(K, x, y, w, h, o: {p rises 0..1, t rolls, seed, foam, col, dark, light}) the great curling wave (x, y = base left) → {crest, lip}
//    UK.sea(K, y, o: {t, r, bottom, drift}) rows of small stylised waves (seigaiha) · UK.swell(K, y, o: {t, bump: {x, h, w}}) open sea with
//      long wave lines and an optional passing swell → surf(x) height function (float a boat on it).
//    UK.mountain(K, x, y, w, h, o: {p, snow, col}) snow-capped cone (x = centre, y = base) · UK.sun(K, x, y, r, o) vermilion disc ·
//    UK.cloudBand(K, x, y, w, h, o: {col, steps}) · UK.clouds(K, y, o: {t, bands: [[x, dy, w, h]...], cols}) drifting kasumi bands ·
//    UK.pine(K, x, y, s, o: {t, p, flip}) windswept pine (~420 px at s = 1) · UK.house(K, x, y, s, o: {roof}) thatched house ·
//    UK.boat(K, x, y, s, o: {t, flip}) boat with two rowers · UK.crane(K, x, y, s, o: {t, flip}) flying crane ·
//    UK.traveler(K, x, y, s, o: {t, walk, robe, flip}) traveller in a straw hat with a staff (~360 px at s = 1) ·
//    UK.rain(K, t, o: {n, col, lw}) woodblock rain lines over the whole frame.
//
// ── COLOURS ── UK.pal: ink (key block), indigo, blue, sky, pale, red (vermilion), ochre, sand, green, pine, wood, cream, pink, snow, grey,
//    paper. Indigo and vermilion carry the print; one vermilion thing per beat.
// ── BACKGROUND ── UK.bg.print(K, t, o: {sky true, skyH 760, skyCol}) in back(): washi paper with fibres + a bokashi sky band.
//    UK.bg.frame(K, t) the print's margin and double border; UK.captions draws it for you (o.frame false to skip).
// ── MOTION AND TRANSITIONS ── UK.pop(t, t0) spring · UK.bob(t, seed, amp) · UK.shake(t, t0, amp).
//    UK.cloudsAt(tCut, o: {dur 0.42, out 0.42}) at load time: kasumi bands slide in from both sides, cover the print before the cut and
//    slide away after it. Drawn by UK.captions. Cues its own sound.
//
// ── CAPTIONS ── UK.captions(K, t) in every scene's top(): a cream cartouche with a double border opens at the top (screen y ≈ 210-420)
//    and the spoken line is set inside it in Playfair Display 800, word by word; the key word in vermilion, and a small red seal is
//    stamped on the cartouche's corner when it is said. Overrides: UK.capEm = {wordIdx: true|false}, UK.capNoEm, UK.capBreak, UK.capCol,
//    UK.capHide(t), UK.capStyle {size, y1, y2, maxW, lead, maxWords, box}. UK.keyWord(i0, i1). reel.json "captions": false.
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
  const NS = window.UK = {};
  const pal = NS.pal = {
    ink: '#24201f', indigo: '#1f3a66', blue: '#2e5f8f', sky: '#8db3cf', pale: '#d6e2e4', red: '#cf4a2f', ochre: '#d7a443', sand: '#e6cf9b',
    green: '#6f8d5c', pine: '#45603f', wood: '#7a5236', cream: '#f4e9cf', pink: '#e9b1a2', snow: '#f7f1e3', grey: '#9a978c', paper: '#efe3c6',
  };
  hookFonts('__ukfonts', ['800 100px "Playfair Display"', '700 100px "Playfair Display"', 'italic 700 100px "Playfair Display"', '700 100px "Barlow Condensed"']);
  NS.draw = drawP; NS.keyWord = keyWord;
  NS.pop = (t, t0, f = 2.2, z = 0.45) => spr(t - t0, f, z);
  NS.bob = (t, seed = 1, amp = 6) => Math.sin(t * 1.6 + seed * 2.1) * amp;
  NS.shake = (t, t0, amp = 14) => rng0(t - t0, 6, 6) * amp;
  // ── printing: flat colour (a hair off register) + wood grain inside it + a thick key-block outline ──
  let GR = null;
  function grainCanvas() { if (GR) return GR; const cv = mk(512, 512), g = cv.getContext('2d'), R = prng(91); for (let i = 0; i < 260; i++) { const y = R() * 512, a = 0.03 + R() * 0.06; g.strokeStyle = R() < 0.5 ? `rgba(255,250,235,${a})` : `rgba(40,25,10,${a * 0.8})`; g.lineWidth = 0.8 + R() * 2.2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * TAU / 256 + i) * 3 + Math.sin(x * TAU / 102.4 + i * 1.3) * 2); g.stroke(); } for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(30,20,10,${R() * 0.05})`; g.fillRect(R() * 512, R() * 512, 1.5, 1.5); } GR = cv; return cv; }
  function smoothPath(pts, close = true) { const P = new Path2D(); if (!pts.length) return P; P.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) P.lineTo(pts[i][0], pts[i][1]); if (close) P.closePath(); return P; }
  NS.print = (c, pts, fill, o = {}) => {   // pts polygon (or Path2D in o.path); fill colour or CanvasGradient; o.line colour|false, o.lw (5), o.mis [dx, dy], o.grain
    const P = o.path || smoothPath(pts), mis = o.mis || [3, 2];
    if (fill) { c.save(); c.translate(mis[0], mis[1]); c.fillStyle = fill; c.globalAlpha *= o.a ?? 1; c.fill(P); if (o.grain !== false) { c.clip(P); c.globalAlpha *= 0.9; const g = c.createPattern(grainCanvas(), 'repeat'); c.fillStyle = g; c.fill(P); } c.restore(); }
    if (o.line !== false) { c.save(); c.strokeStyle = o.line || pal.ink; c.lineWidth = o.lw || 5; c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha *= o.la ?? 1; c.stroke(P); c.restore(); }
    return P;
  };
  NS.line = (c, pts, o = {}) => { c.save(); c.strokeStyle = o.col || pal.ink; c.lineWidth = o.lw || 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha *= o.a ?? 1; const P = smoothPath(sub(densify(pts, 6), o.p ?? 1).pts, false); c.stroke(P); c.restore(); };
  const vg = (c, y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([u, col]) => g.addColorStop(u, col)); return g; };
  NS.bokashi = vg;
  // ── the great curling wave (x, y = base left; w, h). o: t (rolls), p (rises 0..1), seed, foam (true), col, dark ──
  NS.wave = (c, x, y, w, h, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const t = o.t || 0, sw = Math.sin(t * 1.3 + (o.seed || 0)) * 0.015, H = h * eo(p);
    const X = u => x + u * w, Y = v => y - (1 - v) * H;
    const cr = (u, v) => [X(u + sw * (1 - v)), Y(v)];
    const body = [cr(0, 1), ...bezP(cr(0, 1), cr(0.3, 0.95), cr(0.35, 0.3), cr(0.58, 0.12)).slice(1), ...bezP(cr(0.58, 0.12), cr(0.72, 0.0), cr(0.92, 0.06), cr(0.94, 0.22)).slice(1), ...bezP(cr(0.94, 0.22), cr(0.95, 0.34), cr(0.82, 0.38), cr(0.76, 0.3)).slice(1), ...bezP(cr(0.76, 0.3), cr(0.74, 0.26), cr(0.79, 0.22), cr(0.83, 0.26)).slice(1), ...bezP(cr(0.83, 0.26), cr(0.84, 0.5), cr(0.9, 0.8), cr(1.02, 1)).slice(1)];
    const grd = vg(c, Y(0), Y(1), [[0, o.light || pal.sky], [0.35, o.col || pal.blue], [1, o.dark || pal.indigo]]);
    const P = NS.print(c, body, grd, { lw: 6 });
    // inner stripes following the back of the wave
    c.save(); c.clip(P); c.strokeStyle = 'rgba(214,226,228,0.75)'; c.lineWidth = 4; c.lineCap = 'round';
    for (let k = 1; k <= 6; k++) { const d = k * 0.055; const S = bezP(cr(0.05 + d, 1), cr(0.32 + d, 0.92), cr(0.38 + d * 0.7, 0.34 + d), cr(0.6 + d * 0.3, 0.16 + d * 0.9), 26); c.beginPath(); S.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
    c.restore();
    // foam claws along the crest and the curl
    if (o.foam !== false && p > 0.4) {
      const crest = [...bezP(cr(0.5, 0.17), cr(0.68, 0.0), cr(0.92, 0.06), cr(0.94, 0.22), 30), ...bezP(cr(0.94, 0.22), cr(0.95, 0.34), cr(0.82, 0.38), cr(0.77, 0.31), 12).slice(1)], n = 15, fp = cl((p - 0.4) / 0.6);
      for (let i = 0; i < n * fp; i++) {
        const q = crest[Math.floor(i / n * (crest.length - 1))], q2 = crest[Math.min(crest.length - 1, Math.floor(i / n * (crest.length - 1)) + 2)], a = Math.atan2(q2[1] - q[1], q2[0] - q[0]) - Math.PI / 2, L = w * (0.05 + 0.03 * hs(i + (o.seed || 0))) * (1 + 0.15 * Math.sin(t * 5 + i)), cw = w * 0.025;
        const tipx = q[0] + Math.cos(a) * L, tipy = q[1] + Math.sin(a) * L;
        const claw = [[q[0] - Math.cos(a + Math.PI / 2) * cw, q[1] - Math.sin(a + Math.PI / 2) * cw], [q[0] + Math.cos(a) * L * 0.6 - Math.cos(a + Math.PI / 2) * cw * 0.9, q[1] + Math.sin(a) * L * 0.6 - Math.sin(a + Math.PI / 2) * cw * 0.9], [tipx + Math.cos(a + 1.9) * cw * 0.8, tipy + Math.sin(a + 1.9) * cw * 0.8], [tipx, tipy], [q[0] + Math.cos(a) * L * 0.5 + Math.cos(a + Math.PI / 2) * cw * 0.6, q[1] + Math.sin(a) * L * 0.5 + Math.sin(a + Math.PI / 2) * cw * 0.6], [q[0] + Math.cos(a + Math.PI / 2) * cw, q[1] + Math.sin(a + Math.PI / 2) * cw]];
        NS.print(c, claw, pal.snow, { lw: 3.5, mis: [0, 0], grain: false });
      }
      for (let i = 0; i < 26 * fp; i++) { const u = hs(i * 3.7 + (o.seed || 0)), q = crest[Math.floor(u * (crest.length - 1))], dd = ((t * 0.6 + hs(i)) % 1); c.save(); c.fillStyle = pal.snow; c.strokeStyle = pal.ink; c.lineWidth = 2; c.beginPath(); c.arc(q[0] + (hs(i * 2) - 0.3) * w * 0.12 * (1 + dd), q[1] - w * 0.04 - dd * w * 0.08, 5 + hs(i) * 6, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    }
    return { crest: cr(0.8, 0.0), lip: cr(0.94, 0.22) };
  };
  // rows of small stylised waves (seigaiha), bobbing; x0..x1 from y down to yb
  NS.sea = (c, y, o = {}) => {
    const t = o.t || 0, yb = o.bottom ?? 1960, r = o.r || 46, cols = o.cols || [pal.blue, pal.indigo];
    c.save(); c.fillStyle = vg(c, y, yb, [[0, o.top || pal.blue], [1, pal.indigo]]); c.fillRect(-80, y, 1240, yb - y); c.restore();
    const rows = Math.ceil((yb - y) / (r * 0.55));
    for (let j = 0; j < rows; j++) { const yy = y + j * r * 0.55, off = (j % 2) * r + NS.bob(t, j, 6) + (o.drift ? t * o.drift : 0); for (let i = -2; i < 1100 / (r * 2) + 2; i++) { const cx = -40 + i * r * 2 + (off % (r * 2)); for (let k = 3; k >= 1; k--) { c.save(); c.beginPath(); c.arc(cx, yy, r * k / 3, Math.PI, 0); c.closePath(); c.fillStyle = k === 3 ? cols[(i + j) % 2] : k === 2 ? pal.sky : cols[(i + j + 1) % 2]; c.globalAlpha *= 0.95; c.fill(); c.strokeStyle = pal.pale; c.lineWidth = 2.4; c.beginPath(); c.arc(cx, yy, r * k / 3, Math.PI, 0); c.stroke(); c.restore(); } } }
  };
  NS.swell = (c, y, o = {}) => {   // open sea: a calm band with long thin wave lines; o.bump {x, h, w} a passing swell
    const t = o.t || 0, b = o.bump;
    const surf = x => y + Math.sin(x * 0.012 + t * 1.2) * 6 + (b ? -b.h * Math.exp(-Math.pow((x - b.x) / b.w, 2)) : 0);
    const pts = []; for (let x = -60; x <= 1140; x += 20) pts.push([x, surf(x)]); pts.push([1140, 2000], [-60, 2000]);
    NS.print(c, pts, vg(c, y - 40, 1900, [[0, pal.blue], [1, pal.indigo]]), { lw: 5 });
    c.save(); c.strokeStyle = 'rgba(214,226,228,0.7)'; c.lineWidth = 3; for (let j = 1; j < 9; j++) { const yy = y + j * 55; c.beginPath(); for (let x = -60; x <= 1140; x += 20) { const v = yy + Math.sin(x * 0.02 + j * 1.7 + t * 1.5) * 5 + (surf(x) - y) * Math.exp(-j * 0.4); x === -60 ? c.moveTo(x, v) : c.lineTo(x, v); } c.stroke(); } c.restore();
    return surf;
  };
  NS.mountain = (c, x, y, w, h, o = {}) => {   // a snow-capped cone (x = centre, y = base)
    const p = o.p ?? 1; if (p <= 0) return; const H = h * eo(p), peak = [x, y - H];
    const body = [[x - w / 2, y], ...bezP([x - w / 2, y], [x - w * 0.3, y - H * 0.3], [x - w * 0.12, y - H * 0.85], [x - w * 0.06, y - H]).slice(1), [x + w * 0.06, y - H], ...bezP([x + w * 0.06, y - H], [x + w * 0.12, y - H * 0.85], [x + w * 0.3, y - H * 0.3], [x + w / 2, y]).slice(1)];
    NS.print(c, body, vg(c, y - H, y, [[0, o.col || pal.indigo], [0.6, o.col2 || pal.blue], [1, o.base || pal.sky]]), { lw: 5 });
    if (o.snow !== false) { const sn = [[x - w * 0.06, y - H], [x + w * 0.06, y - H]]; const sy = y - H * 0.7; const snow = [[x - w * 0.065, y - H], [x + w * 0.065, y - H], [x + w * 0.105, y - H * 0.86], [x + w * 0.09, sy + 10], [x + w * 0.05, sy - 14], [x + w * 0.02, sy + 18], [x - w * 0.02, sy - 6], [x - w * 0.06, sy + 22], [x - w * 0.09, sy - 4], [x - w * 0.105, y - H * 0.86]]; NS.print(c, snow, pal.snow, { lw: 4, mis: [1, 1] }); }
    return peak;
  };
  NS.sun = (c, x, y, r, o = {}) => { const k = o.p ?? 1; if (k <= 0) return; NS.print(c, arcP(x, y, r * eo(k), r * eo(k), 0, 360, 48), o.col || pal.red, { lw: 4 }); };
  // kasumi: long rounded cloud bands that drift (y, list of [x, w] or o.n bands)
  NS.cloudBand = (c, x, y, w, h = 70, o = {}) => {
    const r = h / 2, steps = o.steps ?? 2, pts = [];
    pts.push(...arcP(x + r, y + r, r, r, 90, 270, 12)); pts.push([x + w * 0.4, y]); if (steps) { pts.push([x + w * 0.45, y - h * 0.35], [x + w * 0.7, y - h * 0.35]); pts.push(...arcP(x + w * 0.7, y - h * 0.35 + r * 0.6, r * 0.6, r * 0.6, 270, 360, 6)); }
    pts.push([x + w - r, y]); pts.push(...arcP(x + w - r, y + r, r, r, -90, 90, 12)); pts.push([x + r, y + h]);
    NS.print(c, pts, o.col || pal.cream, { lw: 3.5, line: o.line ?? pal.ink, la: 0.75 });
  };
  NS.clouds = (c, y, o = {}) => { const t = o.t || 0, list = o.bands || [[-120, 0, 520, 66], [560, 46, 600, 58], [120, 110, 700, 62]]; list.forEach(([x, dy, w, h], i) => NS.cloudBand(c, x + ((t * (12 + i * 5) + i * 200) % 1500) - (o.loop === false ? 0 : 0), y + dy, w, h, { col: (o.cols || [pal.cream, pal.pink, pal.sand])[i % 3] })); };
  NS.pine = (c, x, y, s = 1, o = {}) => {   // a windswept pine (feet at x, y; ~420 px at s = 1)
    const t = o.t || 0, sw = Math.sin(t * 0.9 + x) * 4, p = o.p ?? 1; if (p <= 0) return;
    c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s * eo(p));
    NS.print(c, [[-16, 0], ...bezP([-16, 0], [-30, -120], [30, -220], [-10, -380]).slice(1), [12, -380], ...bezP([12, -380], [50, -220], [-8, -120], [18, 0]).slice(1)], pal.wood, { lw: 5 });
    [[-110 + sw, -340, 120, 40], [70 + sw, -300, 110, 36], [-20 + sw * 1.4, -420, 100, 38], [-150 + sw, -230, 90, 32], [110 + sw, -200, 80, 30]].forEach(([cx, cy, rw, rh], i) => {
      const pts = [...arcP(cx, cy, rw, rh, 180, 360, 20), [cx + rw, cy + rh * 0.35], [cx - rw, cy + rh * 0.35]];
      NS.print(c, pts, i % 2 ? pal.green : pal.pine, { lw: 4 });
      c.save(); c.strokeStyle = pal.ink; c.lineWidth = 2.2; for (let k = -6; k <= 6; k++) { const xx = cx + k * rw / 7; c.beginPath(); c.moveTo(xx, cy - rh * 0.75 * Math.sqrt(1 - Math.pow(k / 7, 2))); c.lineTo(xx + 6, cy + rh * 0.2); c.stroke(); } c.restore();
    });
    c.restore();
  };
  NS.house = (c, x, y, s = 1, o = {}) => {   // a coastal house with a thick thatched roof
    c.save(); c.translate(x, y); c.scale(s, s);
    NS.print(c, [[-70, 0], [-70, -70], [70, -70], [70, 0]], pal.cream, { lw: 4 });
    NS.print(c, [[-20, 0], [-20, -44], [20, -44], [20, 0]], pal.wood, { lw: 3 });
    NS.print(c, [[-100, -64], [-40, -150], [40, -150], [100, -64]], o.roof || pal.sand, { lw: 4 });
    c.save(); c.strokeStyle = pal.ink; c.lineWidth = 2; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(-90 + k * 22, -70); c.lineTo(-40 + k * 10, -146); c.stroke(); } c.restore();
    c.restore();
  };
  NS.boat = (c, x, y, s = 1, o = {}) => {   // a small boat with two rowers (o.t bobs and rows)
    const t = o.t || 0, r = Math.sin(t * 3) * 6;
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.6) * 0.04); c.scale(s * (o.flip ? -1 : 1), s);
    for (const [px, k] of [[-40, 0], [40, 1]]) { NS.line(c, [[px + 10, -40], [px + 60 + r, 30]], { lw: 5, col: pal.wood }); NS.print(c, [[px - 16, -10], [px - 12, -54], [px + 12, -54], [px + 16, -10]], k ? pal.indigo : pal.blue, { lw: 3.5 }); NS.print(c, arcP(px, -64, 11, 12, 0, 360, 14), pal.cream, { lw: 3 }); NS.print(c, [[px - 22, -70], [px, -88], [px + 22, -70]], pal.ochre, { lw: 3 }); }
    NS.print(c, [[-150, -16], [150, -24], ...bezP([150, -24], [120, 20], [-110, 22], [-150, -16]).slice(1)], pal.wood, { lw: 4 });
    NS.line(c, [[-140, -14], [140, -20]], { lw: 2.5, col: pal.sand });
    c.restore();
  };
  NS.crane = (c, x, y, s = 1, o = {}) => {   // a flying crane (o.t flaps)
    const f = Math.sin((o.t || 0) * 5 + (o.seed || 0)), wy = -60 * f;
    c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
    NS.print(c, [[-20, 0], [-90, wy - 20], [-150, wy - 10], [-60, 10]], pal.snow, { lw: 3.5 }); NS.print(c, [[-130, wy - 14], [-150, wy - 10], [-120, wy + 4]], pal.ink, { lw: 2 });
    NS.print(c, [[20, 0], [90, wy - 20], [150, wy - 10], [60, 10]], pal.snow, { lw: 3.5 });
    NS.print(c, [[-60, 0], [0, -12], [60, 0], [0, 14]], pal.snow, { lw: 3.5 });
    NS.line(c, [[60, 0], [110, -16], [130, -14]], { lw: 5 }); NS.print(c, arcP(118, -18, 6, 5, 0, 360, 10), pal.red, { lw: 0, line: false });
    NS.line(c, [[-60, 2], [-130, 10]], { lw: 3 });
    c.restore();
  };
  NS.traveler = (c, x, y, s = 1, o = {}) => {   // a traveller in a straw hat with a staff (feet at x, y; ~360 px at s = 1)
    const t = o.t || 0, wk = o.walk != null ? Math.sin(o.walk) * 14 : 0;
    c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
    NS.line(c, [[-14, -150], [-20 - wk, 0]], { lw: 9 }); NS.line(c, [[14, -150], [20 + wk, 0]], { lw: 9 });
    NS.line(c, [[70, -300], [64, 6]], { lw: 6, col: pal.wood });
    NS.print(c, [[-50, -150], [-40, -270], [40, -270], [56, -150]], o.robe || pal.indigo, { lw: 4 });
    c.save(); c.fillStyle = pal.pale; for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(-30 + (k % 3) * 28, -250 + Math.floor(k / 3) * 36, 5, 0, TAU); c.fill(); } c.restore();
    NS.print(c, [[40, -250], [74, -200], [62, -190]], o.robe || pal.indigo, { lw: 3.5 });
    NS.print(c, arcP(0, -292, 20, 22, 0, 360, 16), pal.cream, { lw: 3 });
    NS.print(c, [[-80, -296], [0, -350], [80, -296], [0, -306]], pal.ochre, { lw: 4 });
    c.restore();
  };
  NS.rain = (c, t, o = {}) => { const R = prng(o.seed || 4), n = o.n || 70; c.save(); c.strokeStyle = o.col || 'rgba(36,32,31,0.55)'; c.lineWidth = o.lw || 2.2; for (let i = 0; i < n; i++) { const x = R() * 1300 - 100, y = ((R() * 2200 + t * (900 + R() * 400)) % 2200) - 140, l = 60 + R() * 70; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * 0.25, y + l); c.stroke(); } c.restore(); };
  // ── background: washi paper, a printed image area with a double border, an optional bokashi sky band ──
  let PAPER = null;
  function paperCanvas() {
    if (PAPER) return PAPER;
    const cv = mk(1080, 1920), c = cv.getContext('2d'), R = prng(61); c.fillStyle = pal.paper; c.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 60; i++) { c.save(); c.translate(R() * 1080, R() * 1920); c.scale(150 + R() * 260, 100 + R() * 220); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(160,120,60,${0.03 + R() * 0.05})`); g.addColorStop(1, 'rgba(160,120,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); }
    for (let i = 0; i < 500; i++) { const x = R() * 1080, y = R() * 1920, a = R() * TAU, l = 15 + R() * 50; c.strokeStyle = `rgba(110,85,50,${0.05 + R() * 0.07})`; c.lineWidth = 0.7 + R(); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(90,60,30,${R() * 0.06})`; c.fillRect(R() * 1080, R() * 1920, 1.5, 1.5); }
    PAPER = cv; return cv;
  }
  NS.bg = {
    print: (c, t, o = {}) => {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(paperCanvas(), 0, 0);
      if (o.sky !== false) { const g = vg(c, 0, o.skyH || 760, [[0, o.skyCol || 'rgba(31,58,102,0.85)'], [0.45, 'rgba(46,95,143,0.35)'], [1, 'rgba(46,95,143,0)']]); c.fillStyle = g; c.fillRect(0, 0, 1080, o.skyH || 760); }
      c.restore();
    },
    frame: (c, t, o = {}) => {   // the print's margin and double border (draw it LAST, in top(), before the captions)
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const m = o.m ?? 34, pc = paperCanvas();
      c.save(); c.beginPath(); c.rect(0, 0, 1080, 1920); c.rect(m, m, 1080 - 2 * m, 1920 - 2 * m); c.clip('evenodd'); c.drawImage(pc, 0, 0); c.restore();
      c.strokeStyle = pal.ink; c.lineWidth = 5; c.strokeRect(m, m, 1080 - 2 * m, 1920 - 2 * m); c.lineWidth = 2; c.strokeRect(m - 10, m - 10, 1080 - 2 * m + 20, 1920 - 2 * m + 20);
      c.restore();
    },
  };
  // ── transition: kasumi bands slide in from both sides, cover the print, and slide away after the cut ──
  const WIPES = [];
  NS.cloudsAt = (tc, o = {}) => { WIPES.push({ tc, d: o.dur || 0.42, out: o.out || 0.42 }); try { cue(tc - (o.dur || 0.42), 'whoosh', -6); } catch (e) {} };
  NS.overlay = (c, t) => {
    for (const w of WIPES) {
      if (t < w.tc - w.d || t > w.tc + w.out) continue;
      const u = t < w.tc ? eio((t - (w.tc - w.d)) / w.d) : 1 - eio((t - w.tc) / w.out);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const bands = 12, h = 1920 / bands;
      for (let i = 0; i < bands; i++) { const fromL = i % 2 === 0, wdt = 1500, x = fromL ? lp(-wdt - 100, -200, u) : lp(1180, -220, u), col = [pal.cream, pal.pink, pal.sand][i % 3]; NS.cloudBand(c, x + (hs(i) - 0.5) * 120, i * h - 12, wdt, h + 24, { col, steps: 2 }); }
      c.restore();
    }
  };
  // ── captions: a cartouche at the top of the print, the spoken line set inside it; key word in vermilion with a small seal ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 84, maxW: 820, y1: 318, y2: [272, 372], lead: 0.2, col: pal.ink, em: pal.red, maxWords: 5, space: 0.28, box: pal.cream };
  let PH = null;
  const capF = (fs, em) => fontStr('Playfair Display', fs, 800, false);
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs, i) => measureFont(s, capF(fs)) * 1.02));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function drawPhrase(c, p, t, alpha) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2;
    const lw_ = p.lines.map(L => L.reduce((a, i) => a + measureFont(cleanCap(ws[i].w), capF(p.fs)) * 1.02, 0) + p.sp * (L.length - 1)), bw = Math.max(...lw_) + 100, bh = p.lines.length === 1 ? p.fs * 1.55 : p.fs * 2.6, by = (p.lines.length === 1 ? CAPS.y1 - p.fs * 1.02 : CAPS.y2[0] - p.fs * 1.0);
    const open = cl((t - p.show) / 0.18);
    c.save(); c.globalAlpha *= alpha; c.translate(540, by + bh / 2); c.scale(lp(0.92, 1, eo(open)), lp(0.6, 1, eo(open))); c.translate(-540, -(by + bh / 2));
    NS.print(c, [[540 - bw / 2, by], [540 + bw / 2, by], [540 + bw / 2, by + bh], [540 - bw / 2, by + bh]], CAPS.box, { lw: 4.5, mis: [3, 3] });
    c.save(); c.strokeStyle = pal.ink; c.lineWidth = 1.6; c.strokeRect(540 - bw / 2 + 10, by + 10, bw - 20, bh - 20); c.restore();
    c.restore();
    p.lines.forEach((L, li) => {
      let xx = 540 - lw_[li] / 2; const y = ys[li];
      L.forEach(i => {
        const wd = measureFont(cleanCap(ws[i].w), capF(p.fs)) * 1.02, ta = Math.max(p.show + 0.06, ws[i].s - CAPS.lead), pr = ta <= 0.07 && p.show <= 0.001 ? 1 : cl((t - ta) / 0.16);
        if (pr > 0) { const em = p.em.includes(i), col = em ? (NS.capCol[i] || CAPS.em) : CAPS.col; c.save(); c.globalAlpha *= alpha * pr; c.fillStyle = col; c.font = capF(p.fs); c.textBaseline = 'alphabetic'; c.fillText(cleanCap(ws[i].w), xx, y + (1 - pr) * 6); c.restore(); }
        xx += wd + p.sp;
      });
    });
    // the little seal at the right end of the cartouche, stamped when the key word is said
    const ke = p.em[0]; if (ke != null) { const k = cl((t - ws[ke].s) / 0.2); if (k > 0) { c.save(); c.globalAlpha *= alpha; const sx = 540 + bw / 2 - 6, sy = by + bh - 4, sz = 44 * (1 + (1 - eo(k)) * 0.4); NS.print(c, [[sx - sz / 2, sy - sz / 2], [sx + sz / 2, sy - sz / 2], [sx + sz / 2, sy + sz / 2], [sx - sz / 2, sy + sz / 2]], pal.red, { lw: 0, line: false, mis: [0, 0] }); c.strokeStyle = pal.cream; c.lineWidth = 3; c.beginPath(); c.moveTo(sx - sz * 0.25, sy - sz * 0.2); c.lineTo(sx + sz * 0.25, sy - sz * 0.2); c.moveTo(sx, sy - sz * 0.2); c.lineTo(sx, sy + sz * 0.28); c.moveTo(sx - sz * 0.22, sy + sz * 0.1); c.lineTo(sx + sz * 0.22, sy + sz * 0.1); c.stroke(); c.restore(); } }
  }
  NS.captions = (c, t, o = {}) => {
    if (o.frame !== false) NS.bg.frame(c, t);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length) for (const p of NS.phrases()) { if (t >= p.show && t < p.end) drawPhrase(c, p, t, 1); }
    c.restore();
    if (o.overlay !== false) NS.overlay(c, t);
  };
})();
