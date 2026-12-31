/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ glass_kit.js · format "vidriera" · MEDIEVAL STAINED GLASS kit (window.VI) ═══════════════════════
// A stained-glass window that tells the story: jewel-coloured panes (ruby, cobalt, emerald, amber, violet) held by black lead came,
// painted grisaille lines for faces and folds, a round-arched window in a stone wall, a border of small coloured squares, light beams.
// Panes sit dim until the light reaches them, then glow. Original motifs only (no copy of any existing window). Pure functions of t; draw on K.
//
// ── GLASS ── VI.pane(K, pts, col, o: {lit 0..1, glow 0..1, lead 9, paint: K => {...} grisaille inside, seed, path Path2D, cx, cy})
//    the base of everything: coloured glass + mottled texture + a dim/lit state + the lead line. Sweeps (VI.sweepAt) add light by position.
//    VI.paint(K, pts, o: {lw 3.5, col, a}) a grisaille line (use inside o.paint or over a pane). VI.lit(t, t0, dur 0.35) 0..1 light-up.
//    Shapes: VI.poly.circle(cx, cy, r, n) · VI.poly.ring(cx, cy, r0, r1, a0, a1, n) · VI.poly.rect(x, y, w, h) · VI.poly.star(cx, cy, r0, r1, n)
//
// ── MOTIFS (scene coords; o.lit, o.t everywhere) ──
//    VI.figure(K, x, y, s, o: {robe, mantle, skin, hair, halo false, arm 'down'|'up'|'point'|'hold', face 'calm'|'shock'|'smile', hold 'book'|'lamp'|null, flip})
//      a robed figure (~640 px tall at s = 1, x = centre, y = feet) · VI.sun(K, x, y, r, o: {rays 12}) · VI.moon · VI.star(K, x, y, r, o)
//    VI.rose(K, x, y, r, o: {p 0..1 lights ring by ring, cols}) a rose window · VI.medallion(K, x, y, r, o: {col, inner: K => {}}) a round panel
//    VI.tree(K, x, y, s, o: {fruit}) · VI.tower(K, x, y, s, o: {flag}) · VI.hills(K, y, o) · VI.water(K, y, o) rows of blue waves ·
//    VI.boat(K, x, y, s, o) · VI.bird(K, x, y, s, o) · VI.flame(K, x, y, s, o) · VI.book(K, x, y, s, o: {open}) · VI.crack(K, x, y, r, p)
//    VI.label(K, x, y, text, o: {size 54, w, col}) a little glass scroll with painted lettering (numbers, names).
//
// ── COLOURS ── VI.pal: lead, ruby, cobalt, azure, emerald, leaf, amber, gold, violet, rose, flesh, white, sky, stone. One ruby or gold focus per beat.
// ── BACKGROUND ── VI.bg.window(K, t, o: {tint 'blue'|'green'|'amber', lit 1}) in back(): the stone wall and a lattice of diamond quarries inside the arch.
// ── LIGHT ── VI.sweepAt(t0, o: {dur 0.9, dir 'down'|'right'|'diag'}) at load time: a band of sunlight crosses the window and lights each pane
//    as it passes (panes keep their light after). VI.rays(K, t, o: {a 1}) soft beams + floating dust (call at the end of draw()).
// ── TRANSITION ── VI.leadAt(tCut, o: {dur 0.32, out 0.36}) at load time: a lattice of lead diamonds closes over the window before the cut and
//    opens after it. Drawn by VI.captions. Cues its own sound.
// ── CAPTIONS ── VI.captions(K, t) in every scene's top(): draws the stone frame and its border, then the spoken line on a pale glass banner in
//    the top of the arch (screen y ≈ 250-460), Playfair Display 800 painted in brown; the key word in ruby with a glow. Overrides:
//    VI.capEm = {wordIdx: true|false}, VI.capNoEm, VI.capBreak, VI.capCol, VI.capHide(t), VI.capStyle {size, y1, y2, maxW, lead, maxWords}.
//    VI.keyWord(i0, i1). reel.json "captions": false.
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
  const NS = window.VI = {};
  const pal = NS.pal = {
    lead: '#141210', ruby: '#b8172e', cobalt: '#1b3a9a', azure: '#3d7fd1', emerald: '#1d8a4e', leaf: '#4fa83d', amber: '#e39a17', gold: '#f3c742',
    violet: '#6a2c8e', rose: '#d65b7c', flesh: '#efc8a0', white: '#ece6cf', sky: '#9cc3e6', stone: '#4a433c', brown: '#2b1a10',
  };
  hookFonts('__vifonts', ['800 100px "Playfair Display"', 'italic 700 100px "Playfair Display"']);
  NS.draw = drawP; NS.keyWord = keyWord; NS.arcP = arcP; NS.bezP = bezP;
  NS.pop = (t, t0, f = 2.2, z = 0.45) => spr(t - t0, f, z);
  NS.lit = (t, t0, dur = 0.35) => t <= t0 ? 0 : t >= t0 + dur ? 1 : eo((t - t0) / dur);
  NS.bob = (t, seed = 1, amp = 6) => Math.sin(t * 1.5 + seed * 2.1) * amp;
  // ── shapes ──
  const poly = NS.poly = {
    circle: (cx, cy, r, n = 40) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * r]),
    ell: (cx, cy, rx, ry, n = 40) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry]),
    ring: (cx, cy, r0, r1, a0, a1, n = 10) => { const o = []; for (let i = 0; i <= n; i++) { const a = lp(a0, a1, i / n) * D; o.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); } for (let i = n; i >= 0; i--) { const a = lp(a0, a1, i / n) * D; o.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); } return o; },
    rect: (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]],
    star: (cx, cy, r0, r1, n = 5, rot = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (rot + i * 180 / n) * D, r = i % 2 ? r0 : r1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }),
  };
  const pathOf = (pts, close = true) => { const P = new Path2D(); if (!pts || !pts.length) return P; P.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) P.lineTo(pts[i][0], pts[i][1]); if (close) P.closePath(); return P; };
  const centroid = pts => { let x = 0, y = 0; for (const q of pts) { x += q[0]; y += q[1]; } return [x / pts.length, y / pts.length]; };
  // ── glass texture: soft mottling + seeds + streaks (one canvas, shifted per pane) ──
  let TEX = null;
  function texCanvas() {
    if (TEX) return TEX; const cv = mk(512, 512), g = cv.getContext('2d'), R = prng(17);
    g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { const x = R() * 512, y = R() * 512, r = 20 + R() * 70, v = R() < 0.5 ? 255 : 0, a = 0.05 + R() * 0.1; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, `rgba(${v},${v},${v},${a})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } }
    for (let i = 0; i < 260; i++) { const x = R() * 512, y = R() * 512, r = 1 + R() * 2.4; g.fillStyle = `rgba(255,255,255,${0.12 + R() * 0.2})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    for (let i = 0; i < 40; i++) { const x = R() * 512, y = R() * 512, L = 40 + R() * 120, a = R() * TAU; g.strokeStyle = `rgba(255,255,255,${0.05 + R() * 0.08})`; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.4) * L * 0.5, y + Math.sin(a + 0.4) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    TEX = cv; return cv;
  }
  // ── light sweeps: a band of sun that crosses the window; a pane is lit once the band has passed its centre ──
  const SWEEPS = [];
  NS.sweepAt = (t0, o = {}) => { SWEEPS.push({ t0, dur: o.dur || 0.9, dir: o.dir || 'diag' }); try { cue(t0, 'shimmer', -6); } catch (e) {} };
  const sweepPos = (s, x, y) => s.dir === 'down' ? y / 1920 : s.dir === 'right' ? x / 1080 : (x / 1080 * 0.45 + y / 1920 * 0.55);
  function sweepLight(t, x, y) {   // → [lit gained 0..1, glow at the band 0..1]
    let lit = 0, glow = 0;
    for (const s of SWEEPS) { if (s.end == null) { const st = (typeof SCENES !== 'undefined' ? SCENES.map(q => q.start) : []).filter(v => v > s.t0 + 0.01); s.end = st.length ? Math.min(...st) : 1e9; } if (t < s.t0 - s.dur || t >= s.end) continue; const u = (t - s.t0) / s.dur, d = u * 1.3 - 0.15 - sweepPos(s, x, y); if (d > 0) lit = Math.max(lit, cl(d * 6)); glow = Math.max(glow, Math.exp(-Math.pow(d / 0.08, 2)) * (u > -0.2 && u < 1.4 ? 1 : 0)); }
    return [lit, glow];
  }
  NS.sweepLit = (t, x, y) => sweepLight(t, x, y)[0];
  let CUR_T = 0; NS.time = t => { CUR_T = t; };
  // ── the pane ──
  NS.pane = (c, pts, col, o = {}) => {
    const P = o.path || pathOf(pts), ctr = o.cx != null ? [o.cx, o.cy] : (pts && pts.length ? centroid(pts) : [540, 960]);
    const sw = SWEEPS.length && o.sweep !== false ? sweepLight(o.t ?? CUR_T, ctr[0], ctr[1]) : [0, 0];
    const lit = cl(Math.max(o.lit ?? 1, sw[0])), glow = cl((o.glow || 0) + sw[1] * 0.9);
    c.save(); c.fillStyle = col; c.fill(P); c.clip(P);
    const sd = o.seed ?? (Math.round(ctr[0] * 3 + ctr[1] * 7) % 997);
    c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha *= 0.85; c.translate(-(hs(sd) * 512) | 0, -(hs(sd + 3) * 512) | 0); c.fillStyle = c.createPattern(texCanvas(), 'repeat'); c.fillRect(-600, -600, 2400, 3200); c.restore();
    // light through the glass: brighter at the top-left of each pane
    const bb = o.r || 160, g = c.createRadialGradient(ctr[0] - bb * 0.35, ctr[1] - bb * 0.45, 0, ctr[0], ctr[1], bb * 1.4);
    g.addColorStop(0, 'rgba(255,250,225,0.32)'); g.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = g; c.fill(P);
    const jv = hs(sd + 11) - 0.5; c.fillStyle = jv > 0 ? `rgba(255,255,240,${jv * 0.22})` : `rgba(0,0,20,${-jv * 0.3})`; c.fill(P);
    c.save(); c.strokeStyle = 'rgba(10,5,20,0.28)'; c.lineWidth = o.edge ?? 20; c.lineJoin = 'round'; c.stroke(P); c.restore();
    if (o.paint) { c.save(); o.paint(c); c.restore(); }
    if (lit < 1) { c.fillStyle = `rgba(12,8,22,${(1 - lit) * 0.66})`; c.fill(P); }
    if (glow > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,236,190,${glow * 0.42})`; c.fill(P); }
    c.restore();
    const lw = o.lead ?? 9; if (lw > 0) { c.save(); c.strokeStyle = pal.lead; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(P); c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1.4; c.translate(-1.2, -1.2); c.stroke(P); c.restore(); }
    return P;
  };
  NS.paint = (c, pts, o = {}) => { c.save(); c.strokeStyle = o.col || 'rgba(43,22,12,0.85)'; c.lineWidth = o.lw || 3.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha *= o.a ?? 1; c.stroke(pathOf(sub(densify(pts, 6), o.p ?? 1).pts, false)); c.restore(); };
  NS.leadLine = (c, pts, lw = 9) => { c.save(); c.strokeStyle = pal.lead; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(pathOf(pts, false)); c.restore(); };
  const L = (o, k) => cl(o.lit ?? 1) * (k ?? 1);
  // ── motifs ──
  NS.sun = (c, x, y, r, o = {}) => {
    const n = o.rays || 12, rot = (o.t || 0) * 8, s = o.p ?? 1; if (s <= 0) return; r *= s;
    for (let i = 0; i < n; i++) { const a = (rot + i * 360 / n) * D, a1 = a - Math.PI / n * 0.8, a2 = a + Math.PI / n * 0.8, R2 = r * (i % 2 ? 1.75 : 2.05);
      NS.pane(c, [[x + Math.cos(a1) * r * 1.08, y + Math.sin(a1) * r * 1.08], [x + Math.cos(a) * R2, y + Math.sin(a) * R2], [x + Math.cos(a2) * r * 1.08, y + Math.sin(a2) * r * 1.08]], i % 2 ? pal.amber : (o.ray2 || pal.ruby), { lit: o.lit, t: o.t, glow: o.glow, r: r }); }
    NS.pane(c, poly.circle(x, y, r * 1.08, 36), pal.gold, { lit: o.lit, t: o.t, glow: o.glow, r: r, paint: k => { if (o.face !== false) { NS.paint(k, arcP(x - r * 0.32, y - r * 0.12, r * 0.14, r * 0.09, 200, 340, 8)); NS.paint(k, arcP(x + r * 0.32, y - r * 0.12, r * 0.14, r * 0.09, 200, 340, 8)); NS.paint(k, arcP(x, y + r * 0.18, r * 0.34, r * 0.24, 20, 160, 12)); } } });
  };
  NS.moon = (c, x, y, r, o = {}) => { const pts = [...arcP(x, y, r, r, -70, 250, 30), ...arcP(x + r * 0.42, y - r * 0.2, r * 0.82, r * 0.82, 215, -40, 24).slice(1)]; NS.pane(c, pts, pal.white, { lit: o.lit, t: o.t, glow: o.glow }); };
  NS.star = (c, x, y, r, o = {}) => NS.pane(c, poly.star(x, y, r * 0.45, r, o.n || 8, -90 + (o.t || 0) * 10), o.col || pal.gold, { lit: o.lit, t: o.t, glow: o.glow, lead: 6 });
  NS.rose = (c, x, y, r, o = {}) => {   // rose window: centre, petals, outer ring; o.p lights it ring by ring
    const p = o.p ?? 1, t = o.t || 0, cols = o.cols || [pal.ruby, pal.cobalt, pal.amber, pal.emerald], rot = t * 4;
    const ringLit = k => cl((p * 4 - k) * 1.2) * (o.lit ?? 1);
    for (let i = 0; i < 16; i++) NS.pane(c, poly.ring(x, y, r * 0.78, r, rot + i * 22.5, rot + (i + 1) * 22.5, 4), cols[(i % 2) ? 1 : 3], { lit: ringLit(3), t, r: r * 0.2 });
    for (let i = 0; i < 8; i++) { const a = (rot + i * 45 + 22.5) * D, px = x + Math.cos(a) * r * 0.55, py = y + Math.sin(a) * r * 0.55; NS.pane(c, poly.circle(px, py, r * 0.2, 22), cols[2], { lit: ringLit(2), t, r: r * 0.2 }); }
    for (let i = 0; i < 8; i++) NS.pane(c, poly.ring(x, y, r * 0.3, r * 0.78, rot + i * 45 - 10, rot + i * 45 + 10, 3), cols[0], { lit: ringLit(1), t, r: r * 0.2 });
    NS.pane(c, poly.circle(x, y, r * 0.3, 30), o.centre || pal.gold, { lit: ringLit(0), t, r: r * 0.3, paint: o.inner });
  };
  NS.medallion = (c, x, y, r, o = {}) => { NS.pane(c, poly.circle(x, y, r * 1.12, 44), o.ring || pal.ruby, { lit: o.lit, t: o.t, lead: 10 }); NS.pane(c, poly.circle(x, y, r, 44), o.col || pal.azure, { lit: o.lit, t: o.t, glow: o.glow, r }); if (o.inner) { c.save(); c.clip(pathOf(poly.circle(x, y, r - 4, 44))); o.inner(c); c.restore(); NS.leadLine(c, [...poly.circle(x, y, r, 44), poly.circle(x, y, r, 44)[0]], 10); } };
  NS.figure = (c, x, y, s, o = {}) => {
    const t = o.t || 0, f = o.flip ? -1 : 1, lit = o.lit ?? 1, sw = Math.sin(t * 1.4 + (o.seed || 0)) * 2.5, gl = o.glow;
    c.save(); c.translate(x, y); c.scale(s * f, s);
    const P = (pts, col, extra = {}) => NS.pane(c, pts, col, Object.assign({ lit, t, glow: gl, r: 120 }, extra));
    const robe = o.robe || pal.cobalt, mantle = o.mantle || pal.ruby, skin = o.skin || pal.flesh, hair = o.hair || pal.amber;
    if (o.halo) P(poly.circle(0, -545, 92, 32), pal.gold);
    // robe in three panes with painted folds
    P([[-70, -400], [70, -400], [150, 0], [-150, 0]], robe, { paint: k => { NS.paint(k, [[-30, -360], [-60, -10]]); NS.paint(k, [[20, -350], [50, -10]]); NS.paint(k, [[-5, -300], [-8, -20]], { lw: 2.5 }); } });
    P([[-150, 0], [150, 0], [158, 24], [-158, 24]], o.hem || pal.gold, { lead: 7 });
    P([[-78, -405], [-20, -405], [-60, -150], [-150, -60], [-118, -260]], mantle, { paint: k => NS.paint(k, [[-70, -330], [-110, -110]]) });
    P([[78, -405], [20, -405], [60, -150], [150, -60], [118, -260]], mantle, { paint: k => NS.paint(k, [[70, -330], [110, -110]]) });
    // arms
    const arm = o.arm || 'down';
    const armPts = { down: [[66, -390], [104, -380], [120, -200], [92, -196]], up: [[66, -392], [96, -404], [176, -560], [150, -574]], point: [[66, -392], [92, -404], [250, -380], [248, -350]], hold: [[66, -390], [100, -390], [60, -250], [30, -262]] }[arm];
    P(armPts, mantle, { lead: 8 });
    const hand = { down: [106, -186], up: [168, -584], point: [268, -366], hold: [26, -262] }[arm];
    P(poly.circle(hand[0], hand[1], 20, 14), skin, { lead: 6 });
    if (o.hold === 'book') { P([[-40, -300], [40, -300], [48, -230], [-48, -230]], pal.ruby, { lead: 7, paint: k => NS.paint(k, [[0, -298], [0, -232]], { lw: 3 }) }); }
    if (o.hold === 'lamp') { NS.flame(c, hand[0], hand[1] - 30, 0.32, { t, lit }); }
    // neck, head, hair
    P([[-18, -420], [18, -420], [16, -398], [-16, -398]], skin, { lead: 6 });
    P([[-64, -470], ...arcP(0, -480, 64, 66, 180, 360, 14).slice(1), [64, -470], [70, -420], [40, -440], [-40, -440], [-70, -420]], hair, { lead: 8 });
    P(poly.ell(0 + sw * 0.3, -478, 50, 60, 28), skin, { lead: 8, paint: k => {
      const fx = sw * 0.3, face = o.face || 'calm';
      NS.paint(k, [[fx - 30, -500], [fx - 12, -503]], { lw: 3 }); NS.paint(k, [[fx + 12, -503], [fx + 30, -500]], { lw: 3 });
      if (face === 'shock') { NS.paint(k, poly.circle(fx - 20, -486, 6, 10).concat([poly.circle(fx - 20, -486, 6, 10)[0]]), { lw: 3 }); NS.paint(k, poly.circle(fx + 20, -486, 6, 10).concat([poly.circle(fx + 20, -486, 6, 10)[0]]), { lw: 3 }); NS.paint(k, poly.ell(fx, -448, 9, 12, 12).concat([[fx + 9, -448]]), { lw: 3 }); }
      else { NS.paint(k, arcP(fx - 20, -488, 9, 5, 200, 340, 6), { lw: 3 }); NS.paint(k, arcP(fx + 20, -488, 9, 5, 200, 340, 6), { lw: 3 }); NS.paint(k, face === 'smile' ? arcP(fx, -460, 16, 10, 20, 160, 8) : [[fx - 12, -452], [fx + 12, -452]], { lw: 3 }); }
      NS.paint(k, [[fx + 2, -488], [fx - 4, -466], [fx + 4, -464]], { lw: 2.5 });
    } });
    c.restore();
  };
  NS.tree = (c, x, y, s, o = {}) => {
    const t = o.t || 0, sw = Math.sin(t * 1.2 + x * 0.01) * 4; c.save(); c.translate(x, y); c.scale(s, s);
    NS.pane(c, [[-28, 0], [28, 0], [22, -220], [-22, -220]], '#7a4a22', { lit: o.lit, t, lead: 8 });
    const lobes = [[0, -420, 120], [-110, -330, 95], [110, -330, 95], [-60, -230, 80], [70, -230, 80], [0, -300, 90]];
    lobes.forEach(([lx, ly, r], i) => NS.pane(c, poly.circle(lx + sw * (1 - ly / -500), ly, r, 26), i % 2 ? pal.emerald : pal.leaf, { lit: o.lit, t, r }));
    if (o.fruit) [[-70, -360], [60, -400], [20, -260], [-20, -440], [100, -300]].forEach(([fx, fy]) => NS.pane(c, poly.circle(fx + sw, fy, 18, 14), o.fruit === true ? pal.ruby : o.fruit, { lit: o.lit, t, lead: 6 }));
    c.restore();
  };
  NS.tower = (c, x, y, s, o = {}) => {
    const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s); const st = o.col || '#b9ae96';
    NS.pane(c, [[-90, 0], [90, 0], [80, -380], [-80, -380]], st, { lit: o.lit, t, paint: k => { for (let r = 1; r < 7; r++) NS.paint(k, [[-86, -r * 54], [86, -r * 54]], { lw: 2.5, a: 0.6 }); } });
    for (let i = 0; i < 4; i++) NS.pane(c, poly.rect(-92 + i * 50, -430, 36, 52), st, { lit: o.lit, t, lead: 7 });
    NS.pane(c, [[-26, -230], [26, -230], [26, -150], [-26, -150]], pal.amber, { lit: o.lit, t, glow: o.glow, lead: 7 });
    NS.pane(c, [[-34, 0], [34, 0], [34, -70], ...arcP(0, -70, 34, 34, 0, -180, 10).slice(1), [-34, -70]], pal.lead, { lit: o.lit, t, lead: 6 });
    if (o.flag !== false) { const w = Math.sin(t * 4) * 8; NS.leadLine(c, [[0, -430], [0, -560]], 7); NS.pane(c, [[0, -560], [90, -540 + w], [0, -500]], o.flag || pal.ruby, { lit: o.lit, t, lead: 6 }); }
    c.restore();
  };
  NS.hills = (c, y, o = {}) => { const t = o.t || 0; [[0, pal.emerald], [70, pal.leaf]].forEach(([dy, col], k) => { const pts = [[-80, 2000]]; for (let x = -80; x <= 1160; x += 40) pts.push([x, y + dy + Math.sin(x * 0.006 + k * 2) * 50]); pts.push([1160, 2000]); NS.pane(c, pts, col, { lit: o.lit, t, cx: 540, cy: y + dy + 100, r: 600 }); }); };
  NS.water = (c, y, o = {}) => {
    const t = o.t || 0, rows = o.rows || 4, h = o.h || 70;
    for (let r = 0; r < rows; r++) { const yy = y + r * h, ph = t * 1.4 + r * 1.3, pts = [[-80, yy + h + 4]]; for (let x = -80; x <= 1160; x += 24) pts.push([x, yy + Math.sin(x * 0.02 + ph) * 12]); pts.push([1160, yy + h + 4]); NS.pane(c, pts, r % 2 ? pal.azure : pal.cobalt, { lit: o.lit, t, cx: 540, cy: yy + h / 2, r: 400 }); }
  };
  NS.boat = (c, x, y, s, o = {}) => { const t = o.t || 0, b = Math.sin(t * 1.6) * 6, rk = Math.sin(t * 1.3) * 3; c.save(); c.translate(x, y + b); c.rotate(rk * D); c.scale(s, s);
    NS.pane(c, [[-170, -60], [170, -60], [120, 10], [-120, 10]], '#8a5428', { lit: o.lit, t });
    NS.leadLine(c, [[0, -60], [0, -330]], 8);
    NS.pane(c, [[8, -320], [150, -100], [8, -90]], o.sail || pal.white, { lit: o.lit, t, glow: o.glow }); NS.pane(c, [[-8, -300], [-120, -100], [-8, -96]], pal.ruby, { lit: o.lit, t });
    c.restore(); };
  NS.bird = (c, x, y, s, o = {}) => { const t = o.t || 0, fl = Math.sin(t * 7 + x) * 26; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
    NS.pane(c, poly.ell(0, 0, 70, 30, 20), pal.white, { lit: o.lit, t, lead: 7 }); NS.pane(c, [[-10, -10], [-60, -90 - fl], [30, -20]], pal.white, { lit: o.lit, t, lead: 7 }); NS.pane(c, [[66, -6], [92, 4], [66, 12]], pal.amber, { lit: o.lit, t, lead: 5 }); c.restore(); };
  NS.flame = (c, x, y, s, o = {}) => { const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s);
    const fl = k => Math.sin(t * 9 + k) * 12;
    NS.pane(c, [[-90, 0], ...bezP([-90, 0], [-120, -120], [-20, -160 + fl(1)], [0, -300 + fl(2)]).slice(1), ...bezP([0, -300 + fl(2)], [30, -180], [130, -140 + fl(3)], [90, 0]).slice(1)], pal.ruby, { lit: o.lit, t, glow: o.glow });
    NS.pane(c, [[-50, 0], ...bezP([-50, 0], [-70, -80], [-10, -110 + fl(4)], [0, -200 + fl(5)]).slice(1), ...bezP([0, -200 + fl(5)], [20, -110], [70, -90], [50, 0]).slice(1)], pal.amber, { lit: o.lit, t, glow: o.glow });
    NS.pane(c, [[-22, 0], [0, -100 + fl(6) * 0.6], [22, 0]], pal.gold, { lit: o.lit, t, glow: o.glow, lead: 6 }); c.restore(); };
  NS.book = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s);
    if (o.open === false) { NS.pane(c, poly.rect(-120, -160, 240, 320), pal.ruby, { lit: o.lit, t: o.t, paint: k => { NS.paint(k, [[-80, -110], [80, -110]], { lw: 4 }); NS.paint(k, [[-80, 110], [80, 110]], { lw: 4 }); } }); NS.pane(c, poly.star(0, 0, 26, 56, 4, 0), pal.gold, { lit: o.lit, t: o.t, lead: 6 }); }
    else { [-1, 1].forEach(sd => NS.pane(c, [[0, -120], [sd * 200, -140], [sd * 200, 110], [0, 130]], pal.white, { lit: o.lit, t: o.t, glow: o.glow, paint: k => { for (let i = 0; i < 6; i++) NS.paint(k, [[sd * 30, -90 + i * 36], [sd * 170, -100 + i * 36]], { lw: 3, a: 0.7 }); } })); NS.pane(c, [[-210, 110], [0, 130], [210, 110], [210, 140], [0, 160], [-210, 140]], pal.ruby, { lit: o.lit, t: o.t, lead: 7 }); }
    c.restore(); };
  NS.crack = (c, x, y, r, p = 1) => { if (p <= 0) return; const R = prng(Math.round(x * 13 + y)); c.save(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const a = R() * TAU, pts = [[x, y]]; let px = x, py = y; for (let k = 0; k < 4; k++) { px += Math.cos(a + (R() - 0.5) * 0.8) * r / 4; py += Math.sin(a + (R() - 0.5) * 0.8) * r / 4; pts.push([px, py]); } const s_ = sub(pts, cl(p * 1.4 - i * 0.04)).pts; if (s_.length > 1) { c.beginPath(); s_.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); } }
    c.restore(); };
  NS.label = (c, x, y, text, o = {}) => {   // a small glass scroll with painted lettering
    const sz = o.size || 54, f = fontStr('Playfair Display', sz, 800), w = o.w || measureFont(text, f) + 90, h = sz * 1.5, k = o.p ?? 1; if (k <= 0) return;
    c.save(); c.translate(x, y); c.scale(lp(0.2, 1, k), 1);
    NS.pane(c, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 + 26, -h / 2 + 14], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2 - 26, -h / 2 + 14]], o.bg || pal.white, { lit: o.lit, t: o.t, glow: o.glow, lead: 8, r: w * 0.4 });
    c.fillStyle = o.col || pal.brown; c.font = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 4); c.restore();
  };
  // ── light beams + dust (end of draw) ──
  NS.rays = (c, t, o = {}) => {
    const a = o.a ?? 1; if (a <= 0) return; c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 4; i++) { const x0 = 120 + i * 260 + Math.sin(t * 0.3 + i) * 30, w = 90 + 50 * hs(i + 2); const g = c.createLinearGradient(x0, -200, x0 + 520, 2100); g.addColorStop(0, `rgba(255,236,190,${0.16 * a})`); g.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - w, -200); c.lineTo(x0 + w, -200); c.lineTo(x0 + w + 700, 2100); c.lineTo(x0 - w + 600, 2100); c.closePath(); c.fill(); }
    for (let i = 0; i < 36; i++) { const px = (hs(i) * 1080 + t * (8 + hs(i + 9) * 14)) % 1080, py = (hs(i + 4) * 1900 + Math.sin(t * 0.7 + i) * 30 - t * 12 * hs(i + 1)) % 1900; c.fillStyle = `rgba(255,240,210,${(0.25 + 0.3 * hs(i + 7)) * a})`; c.beginPath(); c.arc(px, (py + 1900) % 1900, 1.5 + hs(i + 3) * 2.5, 0, TAU); c.fill(); }
    c.restore();
  };
  // ── background: stone wall + the arched window filled with diamond quarries ──
  const ARCH = { l: 70, r: 1010, cy: 540, rad: 470, b: 1880 };
  const archPath = (m = 0) => { const P = new Path2D(); P.moveTo(ARCH.l + m, ARCH.b - m); P.lineTo(ARCH.l + m, ARCH.cy); P.arc(540, ARCH.cy, ARCH.rad - m, Math.PI, 0); P.lineTo(ARCH.r - m, ARCH.b - m); P.closePath(); return P; };
  NS.archPath = archPath;
  let STONE = null;
  function stoneCanvas() { if (STONE) return STONE; const cv = mk(1080, 1920), g = cv.getContext('2d'), R = prng(33); g.fillStyle = '#2a2420'; g.fillRect(0, 0, 1080, 1920);
    for (let row = 0; row < 24; row++) { const h = 84, off = row % 2 ? 0 : 70; for (let x = -off; x < 1080; x += 150) { const v = 38 + R() * 16; g.fillStyle = `rgb(${v + 6},${v},${v - 6})`; g.fillRect(x + 3, row * h + 3, 144, h - 6); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 3, row * h + h - 12, 144, 9); } }
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${R() < 0.5 ? 255 : 0},${R() < 0.5 ? 255 : 0},0,${R() * 0.05})`; g.fillRect(R() * 1080, R() * 1920, 2, 2); }
    STONE = cv; return cv; }
  const QCACHE = {};
  const TINTS = { blue: ['#7fa6d6', '#a9c6e4'], green: ['#8fb87e', '#b4cf9e'], amber: ['#e0b85a', '#ecd08a'], violet: ['#9a84c4', '#bba9d6'], night: ['#2c3f7a', '#3f5596'] };
  NS.bg = {
    window: (c, t, o = {}) => {
      CUR_T = t; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(stoneCanvas(), 0, 0);
      const key = (o.tint || 'blue') + '|' + Math.round((o.lit ?? 0.85) * 20) + '|' + (o.quarry || 96);
      if (!QCACHE[key]) { const cv = mk(1080, 1920), g = cv.getContext('2d'), tc = TINTS[o.tint || 'blue'] || TINTS.blue, q = o.quarry || 96, sv = SWEEPS.splice(0);
        g.save(); g.clip(archPath(0)); g.fillStyle = '#20202a'; g.fillRect(0, 0, 1080, 1920);
        for (let j = -1; j < 1920 / (q * 0.7) + 2; j++) for (let i = -1; i < 1080 / q + 2; i++) { const cx = i * q + (j % 2 ? q / 2 : 0), cy = j * q * 0.7; const pts = [[cx, cy - q * 0.7], [cx + q / 2, cy], [cx, cy + q * 0.7], [cx - q / 2, cy]];
          NS.pane(g, pts, tc[(i + j) % 2 ? 0 : 1], { lit: o.lit ?? 0.85, t: 0, lead: 5, cx, cy, r: q, seed: i * 7 + j * 13 }); }
        g.restore(); SWEEPS.push(...sv); QCACHE[key] = cv; }
      c.drawImage(QCACHE[key], 0, 0);
      // a passing sweep brightens the quarries too
      for (const s of SWEEPS) { const u = (t - s.t0) / s.dur; if (u < -0.2 || u > 1.5 || (s.end != null && t >= s.end)) continue; const pos = u * 1.3 - 0.15; c.save(); c.clip(archPath(0)); c.globalCompositeOperation = 'lighter';
        const g = s.dir === 'down' ? c.createLinearGradient(0, 0, 0, 1920) : s.dir === 'right' ? c.createLinearGradient(0, 0, 1080, 0) : c.createLinearGradient(0, 0, 1080 * 0.45 * 2.2, 1920 * 0.55 * 2.2);
        const a = cl(pos - 0.1), b = cl(pos), e = cl(pos + 0.1); g.addColorStop(0, 'rgba(255,236,190,0)'); if (b > a) { g.addColorStop(a, 'rgba(255,236,190,0)'); g.addColorStop(b, 'rgba(255,236,190,0.35)'); } if (e > b) g.addColorStop(e, 'rgba(255,236,190,0)'); g.addColorStop(1, 'rgba(255,236,190,0)');
        c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); }
      c.restore();
    },
    frame: (c, t, o = {}) => {   // stone surround, a border of small coloured squares inside the arch, the outer lead
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      c.save(); const P = new Path2D(); P.rect(0, 0, 1080, 1920); P.addPath(archPath(0)); c.clip(P, 'evenodd'); c.drawImage(stoneCanvas(), 0, 0);
      const g = c.createRadialGradient(540, 900, 400, 540, 900, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
      c.save(); c.clip(archPath(0)); const vg2 = c.createRadialGradient(540, 1000, 300, 540, 1000, 1100); vg2.addColorStop(0, 'rgba(0,0,0,0)'); vg2.addColorStop(1, 'rgba(10,5,20,0.42)'); c.fillStyle = vg2; c.fillRect(0, 0, 1080, 1920); c.restore();
      // border band: small squares along the arch edge
      const bw = 34, cols = [pal.ruby, pal.cobalt, pal.gold, pal.cobalt];
      const sq = (x, y, a, k) => { const s = bw / 2, ca = Math.cos(a), sa = Math.sin(a), pts = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([u, v]) => [x + u * ca - v * sa, y + u * sa + v * ca]); NS.pane(c, pts, cols[k % 4], { lit: 0.95, t, lead: 5, cx: x, cy: y, r: 40, seed: k, sweep: false }); };
      let k = 0; for (let y = ARCH.b - bw / 2 - 4; y > ARCH.cy; y -= bw) { sq(ARCH.l + bw / 2 + 4, y, 0, k); sq(ARCH.r - bw / 2 - 4, y, 0, k + 1); k++; }
      const rr = ARCH.rad - bw / 2 - 4, nA = Math.floor(Math.PI * rr / bw); for (let i = 0; i <= nA; i++) { const a = Math.PI + i / nA * Math.PI; sq(540 + Math.cos(a) * rr, ARCH.cy + Math.sin(a) * rr, a, k + i); }
      c.strokeStyle = pal.lead; c.lineWidth = 14; c.stroke(archPath(0)); c.lineWidth = 8; c.stroke(archPath(bw + 8));
      c.restore();
    },
  };
  // ── transition: a lattice of lead diamonds closes and opens ──
  const WIPES = [];
  NS.leadAt = (tc, o = {}) => { WIPES.push({ tc, d: o.dur || 0.32, out: o.out || 0.36 }); try { cue(tc - (o.dur || 0.32), 'whoosh', -6); } catch (e) {} };
  NS.overlay = (c, t) => {
    for (const w of WIPES) {
      if (t < w.tc - w.d || t > w.tc + w.out) continue;
      const u = t < w.tc ? (t - (w.tc - w.d)) / w.d : 1 - (t - w.tc) / w.out;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = pal.lead; const q = 120;
      for (let j = -1; j < 1920 / (q * 0.7) + 2; j++) for (let i = -1; i < 1080 / q + 2; i++) { const cx = i * q + (j % 2 ? q / 2 : 0), cy = j * q * 0.7, del = (cx / 1080 * 0.4 + cy / 1920 * 0.6) * 0.5, k = eio(cl((u - del * (t < w.tc ? 1 : 0.6)) / 0.5)) * 1.08; if (k <= 0) continue;
        c.beginPath(); c.moveTo(cx, cy - q * 0.7 * k); c.lineTo(cx + q / 2 * k, cy); c.lineTo(cx, cy + q * 0.7 * k); c.lineTo(cx - q / 2 * k, cy); c.closePath(); c.fill(); }
      c.restore();
    }
  };
  // ── captions: a pale glass banner in the top of the arch, the spoken line painted in brown ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 76, maxW: 640, y1: 380, y2: [334, 424], lead: 0.2, col: pal.brown, em: pal.ruby, maxWords: 5, space: 0.28, band: [262, 470] };
  let PH = null;
  const capF = fs => fontStr('Playfair Display', fs, 800, false);
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs) => measureFont(s, capF(fs)) * 1.02));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function drawBand(c, t, on) {
    const [y0, y1] = CAPS.band, ap = archPath(42); c.save(); c.clip(ap);
    const k = eo(on), cols = ['#ebdfb2', '#f3eacb', '#ebdfb2'], xs = [40, 205, 875, 1040];
    for (let i = 0; i < 3; i++) { const xa = lp(540, xs[i], k), xb = lp(540, xs[i + 1], k); NS.pane(c, [[xa, y0], [xb, y0], [xb, y1], [xa, y1]], cols[i % 3], { lit: 1, t, lead: 7, cx: (xa + xb) / 2, cy: (y0 + y1) / 2, r: 300, seed: i * 31, edge: 10, sweep: false }); }
    c.restore();
    c.save(); c.strokeStyle = pal.lead; c.lineWidth = 11; c.beginPath(); c.moveTo(0, y0); c.lineTo(1080, y0); c.moveTo(0, y1); c.lineTo(1080, y1); c.clip(ap); c.stroke(); c.restore();
  }
  function drawPhrase(c, p, t) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2;
    const lw_ = p.lines.map(Ln => Ln.reduce((a, i) => a + measureFont(cleanCap(ws[i].w), capF(p.fs)) * 1.02, 0) + p.sp * (Ln.length - 1));
    p.lines.forEach((Ln, li) => {
      let xx = 540 - lw_[li] / 2; const y = ys[li];
      Ln.forEach(i => {
        const wd = measureFont(cleanCap(ws[i].w), capF(p.fs)) * 1.02, ta = Math.max(p.show + 0.04, ws[i].s - CAPS.lead), pr = ta <= 0.07 && p.show <= 0.001 ? 1 : cl((t - ta) / 0.16);
        if (pr > 0) { const em = p.em.includes(i), col = em ? (NS.capCol[i] || CAPS.em) : CAPS.col; c.save(); c.globalAlpha *= pr; c.font = capF(p.fs); c.textBaseline = 'alphabetic';
          if (em) { c.shadowColor = 'rgba(255,190,120,0.9)'; c.shadowBlur = 22; }
          c.fillStyle = col; c.fillText(cleanCap(ws[i].w), xx, y + (1 - pr) * 6); c.restore(); }
        xx += wd + p.sp;
      });
    });
  }
  NS.captions = (c, t, o = {}) => {
    if (o.frame !== false) NS.bg.frame(c, t);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const show = !NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length;
    if (show && o.band !== false) drawBand(c, t, cl(t / 0.3 + 0.2));
    if (show) for (const p of NS.phrases()) { if (t >= p.show && t < p.end) drawPhrase(c, p, t); }
    c.restore();
    if (o.overlay !== false) NS.overlay(c, t);
  };
})();
