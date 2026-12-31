/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ manga_kit.js · format "manga" · BLACK-AND-WHITE MANGA kit (window.MA) ═══════════════════════
// A black-and-white manga page that acts the script out: angled panels with white gutters, dot screentones, speed lines and focus lines,
// big hand-lettered sound effects, speech balloons and narration boxes, and an original manga cast (big glossy eyes, spiky or bob hair) with
// sharp expressions (shock, sweat, gloom). Ink and paper only, no colour. Original characters only. Pure functions of t; draw on K.
//
// ── PAGE ── MA.layout(name) → panels as quads [[x, y]×4] in scene space (the page spans x 40-1040, y 280-1880): 'full', 'two' (top/bottom, slanted), 'three' (tiered), 'split'
//    (diagonal halves), 'inset' (a full panel + a small one on top). MA.panel(K, quad, o: {p 0..1 entrance, from 'left'|'right'|'up'|'down'|
//    'zoom', draw: K => {...} panel content (clipped), tone 0..1 background screentone, focus [x, y] focus lines, speed angle, border 9, t})
//    draws a panel. Content is drawn in scene space and clipped to the quad.
// ── INK EFFECTS ── MA.tone(K, path|pts, level 0..1, o: {dot 9, ang 45, grad: [y0, y1] fade}) screentone dots · MA.focus(K, cx, cy, r, o: {n 90,
//    t, len, col}) radial focus lines · MA.speed(K, x, y, w, h, ang, o: {n 40, t}) parallel speed lines · MA.burst(K, x, y, r, o: {spikes 14,
//    p, t}) white impact burst with ink edge · MA.gloom(K, x, y, w, h, o: {t}) vertical gloom lines · MA.sweat(K, x, y, s) · MA.sparkle(K, x, y, s, t)
//    · MA.shock(K, x, y, r, t) shock marks around a head.
// ── CAST ── MA.face(K, x, y, s, o: {hair 'spiky'|'bob'|'long'|'cap', hairCol 'black'|'white', expr 'calm'|'smile'|'shock'|'angry'|'sleep'|
//    'tired'|'grin'|'cry', look [-1..1, -1..1], blush, flip, t, body true, outfit 'jacket'|'tee'}) a manga bust (~620 px tall at s = 1,
//    x, y = chin). Blinks and breathes by itself with o.t. MA.hand(K, x, y, s, o: {rot, pose 'point'|'fist'|'open'|'slam'}) an inked hand.
// ── PROPS ── MA.clock(K, x, y, r, o: {t, ring}) alarm clock (rings when o.ring) · MA.phone(K, x, y, s, o) · MA.city(K, y, o: {t}) a toned
//    skyline · MA.wave(K, pts, p, o) a hand-inked line drawn on (graphs, paths).
// ── LETTERING ── MA.sfx(K, x, y, text, o: {size 170, rot, p, t, shake}) a big sound effect, white letters with a thick ink edge ·
//    MA.bubble(K, x, y, w, h, text, o: {tail [x, y], kind 'speech'|'shout'|'think', p, size 52}) a balloon with lettering.
// ── BACKGROUND ── MA.bg.page(K, t) in back(): manga paper (slightly warm white) with a faint print grain and the page gutter.
// ── TRANSITION ── MA.flipAt(tCut, o: {dur 0.28, out 0.34}) at load time: a page turns over the old page before the cut and lifts after it.
//    Drawn by MA.captions. Cues its own sound.
// ── CAPTIONS ── MA.captions(K, t) in every scene's top(): a narration box at the top (screen y ≈ 205-440, white with a thin double ink border)
//    with the spoken line in Anton/Inter hand-lettering capitals; the key word set white on a black slash. Overrides: MA.capEm = {wordIdx:
//    true|false}, MA.capNoEm, MA.capBreak, MA.capHide(t), MA.capStyle {size, y1, y2, maxW, lead, maxWords}. MA.keyWord(i0, i1).
//    reel.json "captions": false.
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
  const NS = window.MA = {};
  const INK = '#111111', PAPER = '#fbfaf6', GREY = '#9a9a9a';
  NS.pal = { ink: INK, paper: PAPER, grey: GREY };
  hookFonts('__mafonts', ['400 100px "Anton"', '800 100px "Inter"', '800 100px "Barlow Condensed"']);
  NS.draw = drawP; NS.keyWord = keyWord; NS.arcP = arcP; NS.bezP = bezP; NS.lp = lp; NS.cl = cl; NS.font = fontStr;
  NS.pop = (t, t0, f = 2.4, z = 0.42) => spr(t - t0, f, z);
  NS.slam = (t, t0) => t <= t0 ? 0 : spr(t - t0, 3.4, 0.55);
  const P2 = pts => { const P = new Path2D(); pts.forEach((q, i) => i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath(); return P; };
  const ink = (c, w = 5) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; };
  // ── screentone (45° dot grid, cached per level) ──
  const TONES = {};
  function tonePat(c, lvl, dot) { const k = Math.round(cl(lvl) * 12) + '|' + dot; if (!TONES[k]) { const cv = mk(dot, dot), g = cv.getContext('2d'), r = Math.sqrt(cl(lvl)) * dot * 0.5; g.fillStyle = INK; [[0, 0], [dot, 0], [0, dot], [dot, dot], [dot / 2, dot / 2]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); TONES[k] = cv; } return c.createPattern(TONES[k], 'repeat'); }
  NS.tone = (c, shape, lvl, o = {}) => {
    const P = shape instanceof Path2D ? shape : P2(shape), dot = o.dot || 9;
    c.save(); c.clip(P);
    if (o.grad) { const [y0, y1] = o.grad, n = 28; for (let i = 0; i < n; i++) { const u = i / n, ya = lp(y0, y1, u), yb = lp(y0, y1, (i + 1) / n); c.fillStyle = tonePat(c, lvl * (1 - u), dot); c.fillRect(-2000, Math.min(ya, yb), 5000, Math.abs(yb - ya) + 1); } }
    else { c.fillStyle = tonePat(c, lvl, dot); c.fillRect(-2000, -2000, 5000, 6000); }
    c.restore();
  };
  // ── ink effects ──
  NS.focus = (c, cx, cy, r, o = {}) => {
    const n = o.n || 90, t = o.t || 0, R = prng(o.seed || 7); c.save(); c.fillStyle = o.col || INK;
    for (let i = 0; i < n; i++) { const a = R() * TAU + Math.sin(t * 6 + i) * 0.01, r0 = r * (0.9 + R() * 0.6) + Math.sin(t * 9 + i * 3) * 10, w = (0.006 + R() * 0.014); c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a - w) * 1800, cy + Math.sin(a - w) * 1800); c.lineTo(cx + Math.cos(a + w) * 1800, cy + Math.sin(a + w) * 1800); c.closePath(); c.fill(); }
    c.restore();
  };
  NS.speed = (c, x, y, w, h, ang = 0, o = {}) => {
    const n = o.n || 40, t = o.t || 0, R = prng(o.seed || 3), ca = Math.cos(ang * D), sa = Math.sin(ang * D); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); ink(c, 3);
    const cx = x + w / 2, cy = y + h / 2, L = Math.hypot(w, h);
    for (let i = 0; i < n; i++) { const off = (R() - 0.5) * L, len = 120 + R() * 420, sp = ((R() * L + t * (900 + R() * 600)) % (L * 1.6)) - L * 0.8; c.lineWidth = 1.5 + R() * 4; const px = cx - sa * off + ca * sp, py = cy + ca * off + sa * sp; c.beginPath(); c.moveTo(px, py); c.lineTo(px - ca * len, py - sa * len); c.stroke(); }
    c.restore();
  };
  NS.burst = (c, x, y, r, o = {}) => { const p = o.p ?? 1; if (p <= 0) return; const n = o.spikes || 14, t = o.t || 0, R = prng(o.seed || 11), pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + (o.rot || 0), rr = (i % 2 ? r * 0.62 : r * (0.95 + R() * 0.3)) * (1 + Math.sin(t * 12 + i) * 0.02); pts.push([x + Math.cos(a) * rr * p, y + Math.sin(a) * rr * p]); } const P = P2(pts); c.save(); c.fillStyle = o.fill || PAPER; c.fill(P); ink(c, 7); c.stroke(P); c.restore(); };
  NS.gloom = (c, x, y, w, h, o = {}) => { const R = prng(o.seed || 5), t = o.t || 0; c.save(); ink(c, 3); for (let i = 0; i < (o.n || 26); i++) { const xx = x + R() * w, len = h * (0.3 + R() * 0.7) * (1 + Math.sin(t * 2 + i) * 0.04); c.lineWidth = 2 + R() * 3; c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + len); c.stroke(); } c.restore(); };
  NS.sweat = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -34); c.bezierCurveTo(14, -10, 20, 4, 20, 14); c.arc(0, 14, 20, 0, Math.PI); c.bezierCurveTo(-20, 4, -14, -10, 0, -34); c.fillStyle = PAPER; c.fill(); ink(c, 4); c.stroke(); c.beginPath(); c.arc(-6, 12, 5, 0, TAU); c.fillStyle = INK; c.fill(); c.restore(); };
  NS.sparkle = (c, x, y, s = 1, t = 0) => { const k = 0.7 + 0.3 * Math.sin(t * 8 + x); c.save(); c.translate(x, y); c.scale(s * k, s * k); c.fillStyle = PAPER; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 10 : 40; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); ink(c, 3); c.stroke(); c.restore(); };
  NS.shock = (c, x, y, r, t = 0) => { c.save(); ink(c, 6); [-60, -35, -10, 15].forEach((a, i) => { const aa = (a - 90) * D, j = Math.sin(t * 20 + i) * 4; c.beginPath(); c.moveTo(x + Math.cos(aa) * (r + j), y + Math.sin(aa) * (r + j)); c.lineTo(x + Math.cos(aa) * (r + 60 + j), y + Math.sin(aa) * (r + 60 + j)); c.stroke(); c.beginPath(); c.moveTo(x - Math.cos(aa) * (r + j), y + Math.sin(aa) * (r + j)); c.lineTo(x - Math.cos(aa) * (r + 60 + j), y + Math.sin(aa) * (r + 60 + j)); c.stroke(); }); c.restore(); };
  // ── the cast ──
  function eye(c, ex, ey, side, o, t) {   // side -1 left, 1 right
    const expr = o.expr || 'calm', lk = o.look || [0, 0];
    const blink = (['calm', 'smile', 'angry', 'grin'].includes(expr) && o.t != null) ? (((o.t + (o.seed || 0)) % 3.4) < 0.12 ? 1 : 0) : 0;
    ink(c, 6);
    if (expr === 'sleep' || blink || expr === 'smile' && o.closed) { c.beginPath(); if (expr === 'smile') { c.arc(ex, ey + 6, 30, Math.PI * 1.15, Math.PI * 1.85); } else { c.arc(ex, ey - 14, 32, Math.PI * 0.2, Math.PI * 0.8); } c.stroke(); if (expr === 'sleep') { c.lineWidth = 3; c.beginPath(); c.moveTo(ex - side * 30, ey + 4); c.lineTo(ex - side * 40, ey + 10); c.stroke(); } return; }
    const half = expr === 'tired' ? 0.5 : expr === 'angry' ? 0.75 : 1;
    // white of the eye
    c.save(); const W = 40, H = 46; c.beginPath(); c.ellipse(ex, ey, W, H, 0, 0, TAU); c.fillStyle = PAPER; c.fill();
    c.clip(); const ix = ex + lk[0] * 10, iy = ey + 6 + lk[1] * 8;
    if (expr === 'shock') { c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, 11, 0, TAU); c.fill(); }
    else { c.fillStyle = INK; c.beginPath(); c.ellipse(ix, iy, 26, 36, 0, 0, TAU); c.fill(); c.fillStyle = '#5a5a5a'; c.beginPath(); c.ellipse(ix, iy + 10, 18, 20, 0, 0, TAU); c.fill(); NS.tone(c, (() => { const P = new Path2D(); P.ellipse(ix, iy + 14, 20, 18, 0, 0, TAU); return P; })(), 0.25, { dot: 6 });
      c.fillStyle = PAPER; c.beginPath(); c.ellipse(ix - 9, iy - 16, 10, 12, -0.4, 0, TAU); c.fill(); c.beginPath(); c.arc(ix + 10, iy + 16, 5, 0, TAU); c.fill(); }
    if (half < 1) { c.fillStyle = PAPER; c.fillRect(ex - W - 4, ey - H - 4, W * 2 + 8, H * 2 * (1 - half) + 4); }
    c.restore();
    if (expr === 'shock') { c.beginPath(); c.ellipse(ex, ey, W, H, 0, 0, TAU); ink(c, 5); c.stroke(); }
    // lashes / lids
    ink(c, 8); const top = ey - H + H * 2 * (1 - half);
    c.beginPath(); c.moveTo(ex - side * 46, top + (half < 1 ? 0 : 14)); c.quadraticCurveTo(ex, top - (half < 1 ? 2 : 12), ex + side * 42, top + 8); c.stroke();
    c.lineWidth = 9; c.beginPath(); c.moveTo(ex - side * 46, top + (half < 1 ? 0 : 14)); c.lineTo(ex - side * 58, top + (half < 1 ? -4 : 4)); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(ex - side * 30, ey + H - 2); c.quadraticCurveTo(ex, ey + H + 4, ex + side * 28, ey + H - 4); c.stroke();
    if (expr === 'tired') { c.lineWidth = 2.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(ex - 26 + i * 14, ey + H + 10); c.lineTo(ex - 34 + i * 14, ey + H + 22); c.stroke(); } }
    if (expr === 'cry') { c.lineWidth = 3; c.beginPath(); c.moveTo(ex + side * 10, ey + H); c.lineTo(ex + side * 14, ey + H + 120); c.moveTo(ex + side * 26, ey + H - 4); c.lineTo(ex + side * 32, ey + H + 100); c.stroke(); }
  }
  NS.face = (c, x, y, s, o = {}) => {
    const t = o.t || 0, expr = o.expr || 'calm', br = Math.sin(t * 2.2 + (o.seed || 0)) * 3, sh = expr === 'shock' ? Math.sin(t * 40) * 3 : 0;
    c.save(); c.translate(x + sh, y + br); c.scale(s * (o.flip ? -1 : 1), s);
    // body
    if (o.body !== false) {
      const out = o.outfit || 'jacket';
      const body = [[-270, 300], [-240, 150], [-120, 92], [-40, 70], [40, 70], [120, 92], [240, 150], [270, 300]];
      const P = P2(body); c.fillStyle = out === 'jacket' ? INK : PAPER; c.fill(P); ink(c, 6); c.stroke(P);
      if (out === 'jacket') { c.fillStyle = PAPER; c.beginPath(); c.moveTo(-60, 72); c.lineTo(0, 170); c.lineTo(60, 72); c.closePath(); c.fill(); ink(c, 4); c.stroke(); c.strokeStyle = '#555'; c.lineWidth = 3; c.beginPath(); c.moveTo(-150, 130); c.lineTo(-190, 300); c.moveTo(150, 130); c.lineTo(190, 300); c.stroke(); }
      else { NS.tone(c, P2([[-270, 300], [-240, 150], [-170, 115], [-210, 300]]), 0.35); c.beginPath(); c.moveTo(-50, 74); c.quadraticCurveTo(0, 120, 50, 74); ink(c, 4); c.stroke(); }
      const neck = P2([[-38, -10], [38, -10], [42, 80], [-42, 80]]); c.fillStyle = PAPER; c.fill(neck); NS.tone(c, P2([[-38, -10], [38, -10], [40, 22], [-40, 22]]), 0.22, { dot: 7 }); ink(c, 5); c.stroke(neck);
    }
    // back hair (long)
    const hair = o.hair || 'spiky', hc = o.hairCol === 'white' ? PAPER : INK;
    if (hair === 'long') { const P = P2([[-170, -260], [-200, -60], [-190, 150], [-90, 120], [90, 120], [190, 150], [200, -60], [170, -260]]); c.fillStyle = hc; c.fill(P); ink(c, 6); c.stroke(P); }
    // head
    const head = new Path2D(); head.moveTo(-148, -230); head.bezierCurveTo(-150, -150, -132, -90, -96, -52); head.quadraticCurveTo(-40, -6, 0, 0); head.quadraticCurveTo(40, -6, 96, -52); head.bezierCurveTo(132, -90, 150, -150, 148, -230); head.arc(0, -240, 148, -0.07, Math.PI + 0.07, true); head.closePath();
    c.fillStyle = PAPER; c.fill(head); ink(c, 6); c.stroke(head);
    // ears
    [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(sd * 150, -170, 16, 30, 0, 0, TAU); c.fillStyle = PAPER; c.fill(); ink(c, 5); c.stroke(); });
    c.fillStyle = PAPER; c.fill(head); ink(c, 6); c.stroke(head);
    // face
    const ey = -150; eye(c, -62, ey, -1, o, t); eye(c, 62, ey, 1, o, t);
    c.lineWidth = 4; c.beginPath(); c.moveTo(4, -100); c.lineTo(-6, -78); c.lineTo(6, -76); c.stroke();
    // mouth
    c.lineWidth = 5;
    if (expr === 'shock') { c.beginPath(); c.ellipse(0, -36, 26, 34, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.fillStyle = '#555'; c.beginPath(); c.ellipse(0, -22, 14, 10, 0, 0, TAU); c.fill(); }
    else if (expr === 'smile' || expr === 'grin') { c.beginPath(); c.moveTo(-34, -48); c.quadraticCurveTo(0, expr === 'grin' ? -36 : -8, 34, expr === 'grin' ? -56 : -48); if (expr === 'smile') { c.closePath(); c.fillStyle = INK; c.fill(); } c.stroke(); }
    else if (expr === 'angry') { c.beginPath(); c.rect(-34, -50, 68, 22); c.fillStyle = PAPER; c.fill(); c.stroke(); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-34 + i * 17, -50); c.lineTo(-34 + i * 17, -28); c.stroke(); } c.beginPath(); c.moveTo(-34, -39); c.lineTo(34, -39); c.stroke(); }
    else if (expr === 'sleep') { c.beginPath(); c.ellipse(0, -40, 10, 12, 0, 0, TAU); c.fillStyle = INK; c.fill(); }
    else if (expr === 'tired' || expr === 'cry') { c.beginPath(); c.moveTo(-26, -40); c.quadraticCurveTo(-12, -48, 0, -40); c.quadraticCurveTo(12, -32, 26, -40); c.stroke(); }
    else { c.beginPath(); c.moveTo(-18, -42); c.quadraticCurveTo(0, -38, 18, -42); c.stroke(); }
    if (o.blush) { c.lineWidth = 3; [-1, 1].forEach(sd => { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sd * 92 + i * 9 - 14, -92); c.lineTo(sd * 92 + i * 9 - 22, -76); c.stroke(); } }); }
    if (expr === 'tired') { ink(c, 2.5); for (let i = 0; i < 9; i++) { const xx = -110 + i * 27; c.beginPath(); c.moveTo(xx, -214); c.lineTo(xx, -214 + 26 + (i % 3) * 10); c.stroke(); } }
    // front hair
    if (hair === 'spiky') {
      const pts = []; const n = 13; for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI, r = i % 2 ? 175 : 235 + (i % 4 === 0 ? 20 : 0); pts.push([Math.cos(a) * r * 1.02, -250 + Math.sin(a) * r * 0.95]); }
      const bangs = [[150, -244], [128, -214], [96, -250], [62, -218], [30, -252], [-6, -214], [-40, -250], [-74, -220], [-104, -250], [-134, -214], [-154, -244]];
      const P = P2([[-170, -200], ...pts, [170, -200], ...bangs]); c.fillStyle = hc; c.fill(P); ink(c, 6); c.stroke(P);
      if (hc === INK) { c.strokeStyle = PAPER; c.lineWidth = 5; for (let i = 0; i < 7; i++) { const a = Math.PI * 1.15 + i * 0.12; c.beginPath(); c.moveTo(Math.cos(a) * 120, -275 + Math.sin(a) * 100); c.lineTo(Math.cos(a) * 160, -265 + Math.sin(a) * 135); c.stroke(); } }
      else { ink(c, 3); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-100 + i * 40, -330); c.quadraticCurveTo(-90 + i * 40, -260, -110 + i * 44, -190); c.stroke(); } }
    } else if (hair === 'bob' || hair === 'long') {
      const P = new Path2D(); P.moveTo(-168, -40); P.bezierCurveTo(-190, -200, -150, -400, 0, -400); P.bezierCurveTo(150, -400, 190, -200, 168, -40); P.lineTo(130, -60); P.lineTo(140, -214); P.lineTo(-140, -214); P.lineTo(-130, -60); P.closePath();
      c.fillStyle = hc; c.fill(P); ink(c, 6); c.stroke(P);
      
      if (hc === INK) { c.strokeStyle = PAPER; c.lineWidth = 5; c.beginPath(); c.arc(0, -250, 120, Math.PI * 1.2, Math.PI * 1.45); c.stroke(); c.beginPath(); c.arc(0, -250, 105, Math.PI * 1.2, Math.PI * 1.4); c.stroke(); }
    } else { // short
      const P = new Path2D(); P.moveTo(-156, -180); P.bezierCurveTo(-170, -330, -60, -400, 30, -392); P.bezierCurveTo(140, -380, 175, -290, 156, -180); P.lineTo(120, -240); P.lineTo(60, -210); P.lineTo(0, -250); P.lineTo(-70, -215); P.lineTo(-120, -245); P.closePath(); c.fillStyle = hc; c.fill(P); ink(c, 6); c.stroke(P);
    }
    // brows over the bangs (ink with a paper halo, as in print)
    { const bAng = { angry: 0.45, shock: -0.3, tired: -0.15, cry: -0.35, sleep: 0 }[expr] ?? -0.08, bY = expr === 'shock' ? ey - 70 : ey - 58;
      [-1, 1].forEach(sd => { c.save(); c.translate(sd * 62, bY); c.rotate(sd * bAng); c.lineCap = 'round'; c.beginPath(); c.moveTo(-36, 4); c.quadraticCurveTo(0, -8, 36, 0); c.strokeStyle = PAPER; c.lineWidth = 16; c.stroke(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.restore(); }); }
    c.restore();
    if (expr === 'sleep' && o.t != null) { c.save(); c.fillStyle = INK; c.font = fontStr('Anton', 60 * s, 400); for (let i = 0; i < 3; i++) { const u = ((t * 0.6 + i / 3) % 1); c.globalAlpha = Math.sin(u * Math.PI); c.fillText('Z', x + (170 + u * 120 + i * 10) * s, y - (330 + u * 220) * s); } c.restore(); }
    if (expr === 'shock') { NS.shock(c, x, y - 260 * s, 210 * s, t); NS.sweat(c, x + 175 * s, y - 250 * s, 1.1 * s); }
    if (expr === 'tired') NS.sweat(c, x - 170 * s, y - 230 * s, 0.9 * s);
  };
  NS.hand = (c, x, y, s = 1, o = {}) => {
    const pose = o.pose || 'point'; c.save(); c.translate(x, y); c.rotate((o.rot || 0) * D); c.scale(s, s); ink(c, 6);
    const sleeve = P2([[-260, -50], [-90, -50], [-90, 50], [-260, 50]]); c.fillStyle = INK; c.fill(sleeve); c.stroke(sleeve);
    const palm = new Path2D(); palm.roundRect(-95, -55, 120, 110, 30); c.fillStyle = PAPER; c.fill(palm); c.stroke(palm);
    if (pose === 'point') { const f = new Path2D(); f.roundRect(10, -52, 150, 36, 18); c.fill(f); c.stroke(f); for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(10, -12 + i * 22, 40, 22, 10); c.fill(); c.stroke(); } }
    else if (pose === 'fist') { for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(10, -52 + i * 26, 46, 26, 12); c.fill(); c.stroke(); } }
    else { for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(14, -54 + i * 27, 120 - Math.abs(i - 1.5) * 18, 24, 12); c.fill(); c.stroke(); } }
    c.beginPath(); c.roundRect(-40, -88, 36, 70, 16); c.fill(); c.stroke(); NS.tone(c, P2([[-95, 20], [25, 20], [25, 55], [-95, 55]]), 0.35, { dot: 7 });
    c.restore();
  };
  // ── props ──
  NS.clock = (c, x, y, r, o = {}) => {
    const t = o.t || 0, ring = o.ring, sh = ring ? Math.sin(t * 60) * 6 : 0, rr = ring ? Math.sin(t * 50) * 0.08 : 0;
    c.save(); c.translate(x + sh, y); c.rotate(rr); ink(c, 7);
    [-1, 1].forEach(sd => { c.beginPath(); c.arc(sd * r * 0.62, -r * 0.86, r * 0.32, Math.PI, 0); c.closePath(); c.fillStyle = PAPER; c.fill(); c.stroke(); NS.tone(c, (() => { const P = new Path2D(); P.arc(sd * r * 0.62, -r * 0.86, r * 0.32, Math.PI, 0); P.closePath(); return P; })(), 0.4); });
    c.beginPath(); c.moveTo(-r * 0.6, r * 0.8); c.lineTo(-r * 0.8, r * 1.1); c.moveTo(r * 0.6, r * 0.8); c.lineTo(r * 0.8, r * 1.1); c.stroke();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = PAPER; c.fill(); c.lineWidth = 10; c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.84, 0, TAU); ink(c, 4); c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.lineWidth = i % 3 ? 3 : 7; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); c.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); c.stroke(); }
    const hA = (o.h ?? 6.9) / 12 * TAU - Math.PI / 2, mA = (o.m ?? 55) / 60 * TAU - Math.PI / 2; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(hA) * r * 0.45, Math.sin(hA) * r * 0.45); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(mA) * r * 0.68, Math.sin(mA) * r * 0.68); c.stroke();
    c.restore();
    if (ring) { c.save(); ink(c, 6); for (let i = 0; i < 3; i++) { const k = ((t * 3 + i / 3) % 1); [-1, 1].forEach(sd => { c.globalAlpha = 1 - k; c.beginPath(); c.arc(x, y, r * (1.25 + k * 0.6), sd > 0 ? -0.6 : Math.PI - 0.6 + 0.0, sd > 0 ? 0.3 : Math.PI + 0.3); c.stroke(); }); } c.restore(); }
  };
  NS.phone = (c, x, y, s = 1, o = {}) => { c.save(); c.translate(x, y); c.rotate((o.rot || 0) * D); c.scale(s, s); ink(c, 7); c.beginPath(); c.roundRect(-110, -210, 220, 420, 30); c.fillStyle = INK; c.fill(); c.stroke(); c.fillStyle = PAPER; c.fillRect(-92, -180, 184, 340); NS.tone(c, P2([[-92, -180], [92, -180], [92, 160], [-92, 160]]), 0.18, { grad: [-180, 160] }); if (o.text) { c.fillStyle = INK; c.font = fontStr('Inter', 40, 800); c.textAlign = 'center'; c.fillText(o.text, 0, 0); } c.restore(); };
  NS.city = (c, y, o = {}) => { const R = prng(o.seed || 21); c.save(); let x = -60; while (x < 1140) { const w = 90 + R() * 120, h = 160 + R() * 360, P = P2([[x, y], [x, y - h], [x + w, y - h], [x + w, y]]); c.fillStyle = PAPER; c.fill(P); NS.tone(c, P, 0.2 + R() * 0.35, { dot: 8 }); ink(c, 4); c.stroke(P); c.fillStyle = INK; for (let wy = y - h + 24; wy < y - 20; wy += 40) for (let wx = x + 14; wx < x + w - 20; wx += 30) if (R() < 0.55) c.fillRect(wx, wy, 14, 18); x += w + 6; } c.restore(); };
  NS.wave = (c, pts, p = 1, o = {}) => { const s_ = sub(densify(pts, 6), p).pts; if (s_.length < 2) return; c.save(); ink(c, o.lw || 8); c.beginPath(); s_.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.restore(); };
  // ── lettering ──
  NS.sfx = (c, x, y, text, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const size = o.size || 170, t = o.t || 0, chars = [...text], f = fontStr('Anton', size, 400);
    c.save(); c.translate(x, y); c.rotate((o.rot ?? -8) * D); c.font = f; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const ws = chars.map(ch => measureFont(ch, f) * 1.1), tot = ws.reduce((a, b) => a + b, 0); let xx = -tot / 2;
    chars.forEach((ch, i) => { const k = cl(p * 1.6 - i * 0.12); if (k > 0) { const sc = lp(1.8, 1, eo(k)) * (1 + (i % 2 ? 0.05 : -0.03)), jy = (i % 2 ? -1 : 1) * size * 0.06 + (o.shake ? Math.sin(t * 40 + i) * 4 : 0); c.save(); c.translate(xx + ws[i] / 2, jy); c.rotate((i % 2 ? 6 : -5) * D); c.scale(sc, sc * 1.08); c.strokeStyle = PAPER; c.lineWidth = size * 0.24; c.strokeText(ch, -ws[i] / 2, 0); c.strokeStyle = INK; c.lineWidth = size * 0.085; c.strokeText(ch, -ws[i] / 2, 0); c.fillStyle = o.fill || INK; c.fillText(ch, -ws[i] / 2, 0); if (!o.fill) { c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeText(ch, -ws[i] / 2, 0); } c.restore(); } xx += ws[i]; });
    c.restore();
  };
  NS.bubble = (c, x, y, w, h, text, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const kind = o.kind || 'speech', sc = lp(0.3, 1, eo(cl(p))) + Math.sin(cl(p) * Math.PI) * 0.06;
    c.save(); c.translate(x, y); c.scale(sc, sc); ink(c, 5); c.fillStyle = PAPER;
    const tl = o.tail ? [o.tail[0] - x, o.tail[1] - y] : null;
    if (tl) { const a = Math.atan2(tl[1], tl[0]); c.beginPath(); c.moveTo(Math.cos(a + 0.35) * w * 0.3, Math.sin(a + 0.35) * h * 0.3); c.lineTo(tl[0], tl[1]); c.lineTo(Math.cos(a - 0.35) * w * 0.3, Math.sin(a - 0.35) * h * 0.3); c.closePath(); c.fill(); c.stroke(); }
    let P = new Path2D();
    if (kind === 'shout') { const n = 22; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? 0.86 : 1.1; const px = Math.cos(a) * w / 2 * rr, py = Math.sin(a) * h / 2 * rr; i ? P.lineTo(px, py) : P.moveTo(px, py); } P.closePath(); }
    else if (kind === 'think') { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P.moveTo(Math.cos(a) * w * 0.42 + w * 0.12, Math.sin(a) * h * 0.38); P.arc(Math.cos(a) * w * 0.42, Math.sin(a) * h * 0.38, w * 0.12, 0, TAU); } P.ellipse(0, 0, w * 0.42, h * 0.38, 0, 0, TAU); }
    else P.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU);
    c.fill(P); c.stroke(P); c.fill(P);
    if (tl && kind !== 'think') { const a = Math.atan2(tl[1], tl[0]); c.beginPath(); c.moveTo(Math.cos(a + 0.33) * w * 0.3, Math.sin(a + 0.33) * h * 0.3); c.lineTo(tl[0] * 0.5, tl[1] * 0.5); c.lineTo(Math.cos(a - 0.33) * w * 0.3, Math.sin(a - 0.33) * h * 0.3); c.closePath(); c.fill(); }
    c.fillStyle = INK; const fs = o.size || 52; c.font = fontStr('Inter', fs, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; const L = String(text).split('\n'); L.forEach((ln, i) => c.fillText(ln, 0, (i - (L.length - 1) / 2) * fs * 1.12));
    c.restore();
  };
  // ── panels and layouts ──
  const LAY = {
    full: [[[40, 470], [1040, 470], [1040, 1860], [40, 1860]]],
    two: [[[40, 470], [1040, 470], [1040, 1080], [40, 1180]], [[40, 1210], [1040, 1110], [1040, 1860], [40, 1860]]],
    three: [[[40, 470], [1040, 470], [1040, 900], [40, 960]], [[40, 990], [640, 952], [520, 1860], [40, 1860]], [[670, 950], [1040, 927], [1040, 1860], [550, 1860]]],
    split: [[[40, 470], [1040, 470], [1040, 1040], [40, 1300]], [[40, 1330], [1040, 1070], [1040, 1860], [40, 1860]]],
    inset: [[[40, 470], [1040, 470], [1040, 1860], [40, 1860]], [[590, 520], [1000, 500], [1010, 900], [610, 930]]],
  };
  NS.layout = name => (LAY[name] || LAY.full).map(q => q.map(([x, y]) => [x, Math.round(280 + (y - 470) * 1600 / 1390)]));
  NS.panel = (c, quad, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const e = cl(p) >= 1 ? 1 : eo(cl(p)), from = o.from || 'zoom', t = o.t || 0;
    let dx = 0, dy = 0, sc = 1; if (from === 'left') dx = (1 - e) * -1150; else if (from === 'right') dx = (1 - e) * 1150; else if (from === 'up') dy = (1 - e) * -1400; else if (from === 'down') dy = (1 - e) * 1400; else sc = lp(1.25, 1, e) + Math.sin(cl(p) * Math.PI) * 0.02;
    const ctr = quad.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]);
    c.save(); c.translate(ctr[0] + dx, ctr[1] + dy); c.scale(sc, sc); c.translate(-ctr[0], -ctr[1]); if (from === 'zoom') c.globalAlpha *= cl(p * 3);
    const P = P2(quad); c.save(); c.fillStyle = PAPER; c.fill(P); c.clip(P);
    if (o.tone) NS.tone(c, P, o.tone, { grad: o.toneGrad });
    if (o.focus) NS.focus(c, o.focus[0], o.focus[1], o.focusR || 260, { t, n: o.focusN || 100, seed: o.seed });
    if (o.speed != null) { const xs = quad.map(q => q[0]), ys = quad.map(q => q[1]); NS.speed(c, Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), o.speed, { t, n: o.speedN || 46 }); }
    if (o.draw) o.draw(c);
    c.restore(); ink(c, o.border || 9); c.stroke(P); c.restore();
  };
  // ── background: manga paper ──
  let BGC = null;
  function pageBg() { if (BGC) return BGC; const cv = mk(1080, 1920), g = cv.getContext('2d'), R = prng(8); g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, 1080, 1920); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${R() * 0.05})`; g.fillRect(R() * 1080, R() * 1920, 1.5, 1.5); } BGC = cv; return cv; }
  NS.bg = { page: (c, t) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pageBg(), 0, 0); c.restore(); } };
  // ── transition: a page turns over ──
  const WIPES = [];
  NS.flipAt = (tc, o = {}) => { WIPES.push({ tc, d: o.dur || 0.28, out: o.out || 0.34 }); try { cue(tc - (o.dur || 0.28), 'swoosh', -4); } catch (e) {} };
  NS.overlay = (c, t) => {
    for (const w of WIPES) {
      if (t < w.tc - w.d || t > w.tc + w.out) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const x = t < w.tc ? lp(1200, -60, eio((t - (w.tc - w.d)) / w.d)) : lp(-60, -1300, eio((t - w.tc) / w.out));
      const g = c.createLinearGradient(x - 120, 0, x, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = g; c.fillRect(x - 120, 0, 120, 1920);
      c.drawImage(pageBg(), x, 0); ink(c, 6); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1920); c.stroke();
      const g2 = c.createLinearGradient(x, 0, x + 160, 0); g2.addColorStop(0, 'rgba(0,0,0,0.18)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(x, 0, 160, 1920);
      c.save(); c.translate(x, 0); NS.tone(c, P2([[60, 600], [1020, 600], [1020, 1300], [60, 1300]]), 0.08, { grad: [600, 1300] }); c.restore();
      c.restore();
    }
  };
  // ── captions: a narration box ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 70, maxW: 820, y1: 345, y2: [298, 392], lead: 0.2, maxWords: 5, space: 0.3, box: [80, 212, 920, 228] };
  let PH = null;
  const capF = fs => fontStr('Inter', fs, 800);
  const up = s => s.toLocaleUpperCase('pt-BR');
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs) => measureFont(up(s), capF(fs)) * 1.04 + fs * 0.2));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function drawPhrase(c, p, t) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2, [bx, by, bw, bh] = CAPS.box, open = eo(cl((t - p.show) / 0.15));
    c.save(); c.translate(540, by + bh / 2); c.scale(lp(0.85, 1, open), lp(0.4, 1, open)); c.translate(-540, -(by + bh / 2));
    c.fillStyle = PAPER; c.fillRect(bx, by, bw, bh); ink(c, 6); c.strokeRect(bx, by, bw, bh); c.lineWidth = 2; c.strokeRect(bx + 10, by + 10, bw - 20, bh - 20); c.restore();
    const wd = i => measureFont(up(cleanCap(ws[i].w)), capF(p.fs)) * 1.04 + p.fs * 0.2;
    p.lines.forEach((Ln, li) => {
      const tot = Ln.reduce((a, i) => a + wd(i), 0) + p.sp * (Ln.length - 1); let xx = 540 - tot / 2; const y = ys[li];
      Ln.forEach(i => {
        const w_ = wd(i), ta = Math.max(p.show + 0.05, ws[i].s - CAPS.lead), pr = ta <= 0.07 && p.show <= 0.001 ? 1 : cl((t - ta) / 0.1), em = p.em.includes(i);
        if (pr > 0) { c.save(); c.globalAlpha *= pr; c.font = capF(p.fs); c.textBaseline = 'alphabetic';
          if (em) { const k = NS.slam(t, ta); c.fillStyle = INK; c.beginPath(); c.moveTo(xx - 6, y + p.fs * 0.22); c.lineTo(xx + 14, y - p.fs * 0.92); c.lineTo(xx + (w_ + 10) * Math.min(1, k), y - p.fs * 0.92); c.lineTo(xx - 10 + (w_ + 10) * Math.min(1, k), y + p.fs * 0.22); c.closePath(); c.fill(); c.fillStyle = PAPER; }
          else c.fillStyle = INK;
          c.fillText(up(cleanCap(ws[i].w)), xx + p.fs * 0.1, y); c.restore(); }
        xx += w_ + p.sp;
      });
    });
  }
  NS.captions = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length) for (const p of NS.phrases()) { if (t >= p.show && t < p.end) drawPhrase(c, p, t); }
    c.restore();
    if (o.overlay !== false) NS.overlay(c, t);
  };
})();
