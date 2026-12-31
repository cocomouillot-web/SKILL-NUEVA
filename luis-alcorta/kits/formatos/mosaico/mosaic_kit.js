/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ mosaic_kit.js · format "mosaico" · ROMAN MOSAIC kit (window.MO) ═══════════════════════
// A Roman floor mosaic that builds itself: every figure is made of small stone tesserae that fly in and click into place, on a cream
// limestone floor with grout lines, framed by a black-and-white meander border. The spoken line is set on a tabula ansata (a plaque with
// dovetail handles) in red tiles. Original motifs only. Pure functions of t (tile layouts are cached per shape); draw on K.
//
// ── THE CORE: any vector drawing becomes a mosaic ──
//    MO.shape(key, w, h, draw: g => {...}, o: {tile 18, gold [colours that glint], outline}) draws your picture once on an offscreen canvas
//      (plain canvas 2D calls in a w × h box) and turns it into tesserae → a shape. Cached by key: call it at load time.
//    MO.place(K, shape, x, y, p, o: {s 1, order 'up'|'down'|'radial'|'left'|'random', spread 0.75, from 'above'|'scatter'|'below', t, a})
//      draws the shape with its top-left at (x, y); p 0..1 = how much of it has been laid (each tile flies in, rotates and clicks into place).
//      At p ≥ 1 it draws one cached bitmap (cheap). MO.lay(t, t0, dur 0.9) → p eased. MO.clickAt(t0) cues the clicks.
//    MO.text(key, str, o: {size 160, font 'Playfair Display', weight 800, col, outline, tile 14}) a word or number made of tiles → shape.
//
// ── READY MOTIFS (shapes, w × h noted; o.col etc.) ── MO.motif(name, o) → shape. Names: person (300×560, o.tunic, o.cloak, o.skin),
//    column (180×620), amphora (260×420), fish (360×200, o.col), bird (300×220), boat (520×360), sun (360×360), tree (380×520),
//    volcano (620×460), arches (900×420, a harbour pier), block (360×300, a stone block), wreath (360×360), wave (1000×120, the running
//    wave band), sack (300×360), star (200×200), heart (220×200). Each is a normal shape: MO.place it.
//
// ── COLOURS ── MO.pal: black, white, cream, stone, grey, red, terracotta, ochre, gold, green, olive, blue, teal, sky, pink, brown, skin.
//    The cream floor carries everything; red and gold are the focus colours (gold tiles glint).
// ── BACKGROUND ── MO.bg.floor(K, t, o: {col 'cream'|'dark'}) in back(): limestone tesserae in rows with grout.
//    MO.frame(K, t) the meander border round the frame (MO.captions draws it).
// ── MOTION ── MO.pop(t, t0) spring · MO.glint(t) makes gold tiles shimmer (automatic) · MO.flipAt(...) not needed: re-lay a new shape.
// ── TRANSITION ── MO.tilesAt(tCut, o: {dur 0.34, out 0.4, col}) at load time: big terracotta tiles drop in rows over the frame before the cut
//    and fly off after it. Drawn by MO.captions. Cues its own sound.
// ── CAPTIONS ── MO.captions(K, t) in every scene's top(): the meander frame, then the plaque (screen y ≈ 205-425) with the spoken line in
//    Playfair Display 800, cream, cut by grout lines so the letters read as tiles; the key word in gold. Overrides: MO.capEm = {wordIdx:
//    true|false}, MO.capNoEm, MO.capBreak, MO.capCol, MO.capHide(t), MO.capStyle {size, y1, y2, maxW, lead, maxWords}. MO.keyWord(i0, i1).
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
  const NS = window.MO = {};
  const pal = NS.pal = {
    black: '#1f1b18', white: '#f3eee2', cream: '#e6dcc6', stone: '#cfc3a8', grey: '#8d877c', red: '#9b2c22', terracotta: '#b9572f', ochre: '#c8963a',
    gold: '#d9b24c', green: '#5f7d45', olive: '#8a8a4a', blue: '#2f5f82', teal: '#3f8a86', sky: '#8fb7c9', pink: '#d69a86', brown: '#6a4128', skin: '#d9a07a',
  };
  hookFonts('__mofonts', ['800 100px "Playfair Display"', '700 100px "Playfair Display"']);
  NS.draw = drawP; NS.keyWord = keyWord; NS.arcP = arcP; NS.bezP = bezP;
  NS.pop = (t, t0, f = 2.2, z = 0.45) => spr(t - t0, f, z);
  NS.lay = (t, t0, dur = 0.9) => t <= t0 ? 0 : t >= t0 + dur ? 1 : (t - t0) / dur;
  NS.clickAt = (t0, gain = -8) => { try { cue(t0, 'click', gain); cue(t0 + 0.3, 'tick', gain - 2); } catch (e) {} };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const GOLDS = [hex(pal.gold), hex(pal.ochre)];
  // ── shapes → tesserae ──
  const SHAPES = {};
  NS.shape = (key, w, h, draw, o = {}) => {   // lazy: the tiles are cut on first use (after the fonts have loaded)
    if (SHAPES[key]) return SHAPES[key];
    const sh = { key, w, h, ts: o.tile || 18, tiles: null, bmp: null, make: () => cut(key, w, h, draw, o) };
    SHAPES[key] = sh; return sh;
  };
  const need = sh => { if (!sh.tiles) sh.tiles = sh.make(); return sh; };
  function cut(key, w, h, draw, o) {
    const cv = mk(w, h), g = cv.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g, w, h);
    const data = g.getImageData(0, 0, cv.width, cv.height).data, ts = o.tile || 18, R = prng(key.length * 131 + w * 7 + h), tiles = [];
    const gold = (o.gold || [pal.gold]).map(hex);
    for (let row = 0, y = ts / 2; y < h; row++, y += ts) {
      const off = row % 2 ? ts * 0.5 : 0;
      for (let x = ts / 2 - off; x < w + ts / 2; x += ts) {
        const sx = Math.round(cl(x, 0, w - 1)), sy = Math.round(cl(y, 0, h - 1)), k = (sy * cv.width + sx) * 4;
        if (data[k + 3] < 110) continue;
        let r = data[k], gg = data[k + 1], b = data[k + 2];
        const isGold = gold.some(c => Math.abs(c[0] - r) + Math.abs(c[1] - gg) + Math.abs(c[2] - b) < 40);
        const j = (R() - 0.5) * 26; r = cl(r + j, 0, 255); gg = cl(gg + j, 0, 255); b = cl(b + j * 0.9, 0, 255);
        const s = ts - 3 - R() * 2.5, rot = (R() - 0.5) * 0.22, q = [];
        for (let c = 0; c < 4; c++) { const a = c * Math.PI / 2 + Math.PI / 4 + rot, rr = s * 0.707 + (R() - 0.5) * 2.4; q.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
        tiles.push({ x, y, q, col: `rgb(${r | 0},${gg | 0},${b | 0})`, rgb: [r, gg, b], gold: isGold, h: R(), h2: R() });
      }
    }
    return tiles;
  }
  function tilePath(c, tl, x, y, s = 1, rot = 0) {
    const cs = Math.cos(rot), sn = Math.sin(rot); c.beginPath();
    tl.q.forEach(([u, v], i) => { const X = x + (u * cs - v * sn) * s, Y = y + (u * sn + v * cs) * s; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath();
  }
  function drawTile(c, tl, x, y, s = 1, rot = 0, t = 0) {
    tilePath(c, tl, x, y, s, rot); let col = tl.col;
    if (tl.gold) { const gl = Math.max(0, Math.sin(t * 2.2 + tl.h * 40)) ** 12; if (gl > 0.02) col = `rgb(${Math.min(255, tl.rgb[0] + 90 * gl) | 0},${Math.min(255, tl.rgb[1] + 80 * gl) | 0},${Math.min(255, tl.rgb[2] + 50 * gl) | 0})`; }
    c.fillStyle = col; c.fill();
  }
  function bake(sh) {   // the finished mosaic as one bitmap (no gold glint: glints are drawn on top)
    need(sh); if (sh.bmp) return sh.bmp; const cv = mk(sh.w + 8, sh.h + 8), g = cv.getContext('2d'); g.translate(4, 4);
    for (const tl of sh.tiles) { drawTile(g, tl, tl.x, tl.y); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(tl.x - sh.ts, tl.y - sh.ts, sh.ts * 2, sh.ts * 0.55); g.restore(); }
    sh.bmp = cv; sh.golds = sh.tiles.filter(q => q.gold); return cv;
  }
  NS.place = (c, sh, x, y, p, o = {}) => {
    if (!sh || p <= 0) return; need(sh); const s = o.s ?? 1, t = o.t || 0, sp = o.spread ?? 0.75, ord = o.order || 'up', from = o.from || 'above';
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= o.a ?? 1;
    if (p >= 1) { const b = bake(sh); c.drawImage(b, -4, -4); for (const tl of sh.golds) { const gl = Math.max(0, Math.sin(t * 2.2 + tl.h * 40)) ** 12; if (gl > 0.05) { tilePath(c, tl, tl.x, tl.y); c.fillStyle = `rgba(255,248,210,${gl * 0.7})`; c.fill(); } } c.restore(); return; }
    const W = sh.w, H = sh.h;
    for (const tl of sh.tiles) {
      let d;
      if (ord === 'down') d = tl.y / H; else if (ord === 'left') d = tl.x / W; else if (ord === 'radial') d = Math.hypot(tl.x - W / 2, tl.y - H / 2) / (Math.hypot(W, H) / 2); else if (ord === 'random') d = tl.h; else d = 1 - tl.y / H;
      d = cl(d * 0.85 + tl.h2 * 0.15);
      const q = cl((p * (1 + sp) - d * sp) / 1); if (q <= 0) continue;
      const e = q >= 1 ? 1 : 1 - Math.pow(1 - q, 3), over = q < 1 ? Math.sin(q * Math.PI) * 0.25 : 0;
      let ox, oy; if (from === 'scatter') { ox = (tl.h - 0.5) * 900; oy = (tl.h2 - 0.5) * 900; } else if (from === 'below') { ox = (tl.h - 0.5) * 200; oy = 500 + tl.h2 * 300; } else { ox = (tl.h - 0.5) * 220; oy = -420 - tl.h2 * 360; }
      const tx = tl.x + ox * (1 - e), ty = tl.y + oy * (1 - e), rot = (1 - e) * (tl.h - 0.5) * 6;
      drawTile(c, tl, tx, ty, 1 + over, rot, t);
    }
    c.restore();
  };
  NS.text = (key, str, o = {}) => {
    const size = o.size || 160, f = fontStr(o.font || 'Playfair Display', size, o.weight || 800), w = Math.ceil(measureFont(str, f) + size * 0.4), h = Math.ceil(size * 1.3);
    return NS.shape(key, w, h, g => { g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; if (o.outline !== false) { g.lineWidth = size * 0.11; g.strokeStyle = o.outline || pal.black; g.strokeText(str, w / 2, h / 2 + size * 0.04); } g.fillStyle = o.col || pal.red; g.fillText(str, w / 2, h / 2 + size * 0.04); }, { tile: o.tile || 11, gold: o.gold });
  };
  // ── ready motifs (drawn as plain vector, then tiled) ──
  const OUT = pal.black;
  const fillStroke = (g, col, lw = 10) => { g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = OUT; g.stroke(); };
  const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
  const MOTIFS = {
    person: [300, 560, (g, o) => { // standing figure in a tunic, profile-ish
      g.beginPath(); g.moveTo(90, 210); g.lineTo(210, 210); g.lineTo(250, 520); g.lineTo(50, 520); g.closePath(); fillStroke(g, o.tunic || pal.white);
      g.beginPath(); g.moveTo(90, 215); g.lineTo(150, 215); g.lineTo(80, 470); g.lineTo(52, 470); g.closePath(); fillStroke(g, o.cloak || pal.red, 8);
      g.beginPath(); g.moveTo(205, 230); g.lineTo(262, 330); g.lineTo(240, 342); g.lineTo(190, 260); g.closePath(); fillStroke(g, o.skin || pal.skin, 8);
      g.fillStyle = OUT; g.fillRect(70, 520, 60, 26); g.fillRect(170, 520, 60, 26);
      ell(g, 150, 140, 58, 70); fillStroke(g, o.skin || pal.skin, 9);
      g.beginPath(); g.moveTo(92, 120); g.quadraticCurveTo(150, 40, 210, 112); g.quadraticCurveTo(170, 92, 150, 104); g.quadraticCurveTo(120, 90, 92, 120); fillStroke(g, o.hair || pal.brown, 7);
      g.fillStyle = OUT; ell(g, 178, 138, 7, 8); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(206, 140); g.lineTo(214, 168); g.lineTo(200, 170); g.stroke(); g.beginPath(); g.moveTo(178, 190); g.lineTo(198, 186); g.stroke();
      if (o.wreath !== false) { g.strokeStyle = pal.green; g.lineWidth = 12; g.beginPath(); g.arc(150, 130, 62, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
    }],
    column: [180, 620, (g, o) => { g.fillStyle = o.col || pal.white; g.strokeStyle = OUT; g.lineWidth = 9;
      g.beginPath(); g.rect(10, 10, 160, 50); fillStroke(g, o.col || pal.white); g.beginPath(); g.rect(30, 60, 120, 30); fillStroke(g, pal.stone);
      g.beginPath(); g.rect(40, 90, 100, 470); fillStroke(g, o.col || pal.white); g.lineWidth = 6; [65, 90, 115].forEach(x => { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 550); g.stroke(); });
      g.lineWidth = 9; g.beginPath(); g.rect(20, 560, 140, 50); fillStroke(g, pal.stone); }],
    amphora: [260, 420, (g, o) => { g.beginPath(); g.moveTo(100, 30); g.lineTo(160, 30); g.lineTo(150, 90); g.bezierCurveTo(260, 140, 250, 300, 130, 400); g.bezierCurveTo(10, 300, 0, 140, 110, 90); g.closePath(); fillStroke(g, o.col || pal.terracotta);
      g.lineWidth = 10; g.strokeStyle = OUT; g.beginPath(); g.moveTo(108, 70); g.bezierCurveTo(40, 60, 40, 150, 80, 160); g.stroke(); g.beginPath(); g.moveTo(152, 70); g.bezierCurveTo(220, 60, 220, 150, 180, 160); g.stroke();
      g.strokeStyle = o.band || pal.black; g.lineWidth = 14; g.beginPath(); g.moveTo(40, 220); g.quadraticCurveTo(130, 250, 220, 220); g.stroke(); }],
    fish: [360, 200, (g, o) => { g.beginPath(); g.moveTo(20, 100); g.bezierCurveTo(90, 10, 230, 10, 290, 100); g.bezierCurveTo(230, 190, 90, 190, 20, 100); fillStroke(g, o.col || pal.blue);
      g.beginPath(); g.moveTo(280, 100); g.lineTo(350, 40); g.lineTo(340, 100); g.lineTo(350, 160); g.closePath(); fillStroke(g, o.col2 || pal.teal, 8);
      g.fillStyle = o.belly || pal.sky; g.beginPath(); g.moveTo(60, 110); g.bezierCurveTo(120, 160, 220, 160, 270, 112); g.closePath(); g.fill();
      g.fillStyle = pal.white; ell(g, 75, 88, 14, 14); g.fill(); g.fillStyle = OUT; ell(g, 78, 88, 7, 7); g.fill(); }],
    bird: [300, 220, (g, o) => { g.beginPath(); g.moveTo(30, 140); g.bezierCurveTo(80, 70, 200, 70, 250, 120); g.lineTo(290, 110); g.lineTo(255, 140); g.bezierCurveTo(200, 190, 90, 190, 30, 140); fillStroke(g, o.col || pal.white);
      g.beginPath(); g.moveTo(110, 110); g.bezierCurveTo(140, 20, 200, 10, 230, 30); g.bezierCurveTo(200, 70, 170, 100, 150, 120); fillStroke(g, o.col2 || pal.grey, 8); g.fillStyle = OUT; ell(g, 225, 112, 6, 6); g.fill(); }],
    boat: [520, 360, (g, o) => { g.beginPath(); g.moveTo(20, 230); g.lineTo(500, 230); g.lineTo(430, 320); g.lineTo(80, 320); g.closePath(); fillStroke(g, o.col || pal.brown);
      g.lineWidth = 10; g.beginPath(); g.moveTo(260, 230); g.lineTo(260, 20); g.stroke(); g.beginPath(); g.moveTo(130, 50); g.lineTo(390, 50); g.lineTo(370, 200); g.lineTo(150, 200); g.closePath(); fillStroke(g, o.sail || pal.white, 9);
      g.strokeStyle = o.stripe || pal.red; g.lineWidth = 16; g.beginPath(); g.moveTo(140, 125); g.lineTo(380, 125); g.stroke(); g.fillStyle = pal.white; [120, 200, 280, 360].forEach(x => { ell(g, x, 270, 12, 12); g.fill(); }); }],
    sun: [360, 360, (g, o) => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(180 + Math.cos(a - 0.12) * 110, 180 + Math.sin(a - 0.12) * 110); g.lineTo(180 + Math.cos(a) * (i % 2 ? 150 : 175), 180 + Math.sin(a) * (i % 2 ? 150 : 175)); g.lineTo(180 + Math.cos(a + 0.12) * 110, 180 + Math.sin(a + 0.12) * 110); g.closePath(); fillStroke(g, i % 2 ? pal.ochre : pal.terracotta, 7); }
      ell(g, 180, 180, 112, 112); fillStroke(g, pal.gold); }],
    tree: [380, 520, (g, o) => { g.beginPath(); g.moveTo(170, 520); g.lineTo(165, 300); g.lineTo(215, 300); g.lineTo(210, 520); g.closePath(); fillStroke(g, pal.brown);
      [[190, 160, 150, 120], [110, 250, 100, 80], [270, 250, 100, 80]].forEach(([x, y, rx, ry]) => { ell(g, x, y, rx, ry); fillStroke(g, o.col || pal.green); });
      g.fillStyle = o.fruit || pal.olive; for (let i = 0; i < 14; i++) { ell(g, 90 + hs(i) * 200, 110 + hs(i + 5) * 190, 12, 16); g.fill(); } }],
    volcano: [620, 460, (g, o) => { g.beginPath(); g.moveTo(10, 450); g.lineTo(240, 120); g.lineTo(380, 120); g.lineTo(610, 450); g.closePath(); fillStroke(g, o.col || pal.brown);
      g.beginPath(); g.moveTo(240, 120); g.lineTo(380, 120); g.lineTo(350, 160); g.lineTo(330, 140); g.lineTo(300, 180); g.lineTo(280, 140); g.closePath(); fillStroke(g, pal.red, 7);
      g.fillStyle = pal.terracotta; g.beginPath(); g.moveTo(300, 175); g.lineTo(270, 300); g.lineTo(290, 300); g.lineTo(260, 430); g.lineTo(320, 280); g.lineTo(300, 280); g.lineTo(330, 175); g.closePath(); g.fill();
      g.fillStyle = pal.grey; [[250, 70, 50], [320, 40, 60], [390, 70, 46]].forEach(([x, y, r]) => { ell(g, x, y, r, r * 0.7); g.fill(); }); }],
    arches: [900, 420, (g, o) => { g.beginPath(); g.rect(0, 0, 900, 420); g.fillStyle = o.col || pal.stone; g.fill(); g.lineWidth = 10; g.strokeStyle = OUT; g.strokeRect(5, 5, 890, 410);
      for (let i = 0; i < 4; i++) { const x = 40 + i * 215; g.beginPath(); g.moveTo(x, 420); g.lineTo(x, 200); g.arc(x + 80, 200, 80, Math.PI, 0); g.lineTo(x + 160, 420); g.closePath(); g.fillStyle = o.hole || pal.blue; g.fill(); g.stroke(); }
      g.fillStyle = pal.grey; for (let r = 0; r < 3; r++) g.fillRect(0, 40 + r * 40, 900, 6); }],
    block: [360, 300, (g, o) => { g.beginPath(); g.moveTo(20, 90); g.lineTo(110, 20); g.lineTo(340, 20); g.lineTo(340, 210); g.lineTo(250, 280); g.lineTo(20, 280); g.closePath(); fillStroke(g, o.col || pal.stone);
      g.beginPath(); g.moveTo(20, 90); g.lineTo(250, 90); g.lineTo(340, 20); g.moveTo(250, 90); g.lineTo(250, 280); g.lineWidth = 8; g.stroke(); g.fillStyle = pal.grey; g.beginPath(); g.moveTo(250, 90); g.lineTo(340, 20); g.lineTo(340, 210); g.lineTo(250, 280); g.closePath(); g.fill(); g.stroke();
      if (o.crystals) { g.fillStyle = pal.gold; [[80, 150], [150, 200], [190, 130], [110, 230], [210, 240]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x + 14, y); g.lineTo(x, y + 22); g.lineTo(x - 14, y); g.closePath(); g.fill(); }); } }],
    wreath: [360, 360, (g, o) => { for (let i = 0; i < 26; i++) { const a = Math.PI * 0.62 + i / 26 * Math.PI * 1.76, x = 180 + Math.cos(a) * 140, y = 180 + Math.sin(a) * 140; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (i % 2 ? 0.5 : -0.5)); ell(g, 0, 0, 16, 34); fillStroke(g, i % 3 ? pal.green : pal.olive, 6); g.restore(); } }],
    wave: [1000, 120, (g, o) => { g.fillStyle = o.bg || pal.white; g.fillRect(0, 0, 1000, 120); g.fillStyle = o.col || pal.blue; g.beginPath(); g.moveTo(0, 120);
      for (let i = 0; i < 6; i++) { const x = i * 170; g.lineTo(x, 70); g.bezierCurveTo(x + 40, 0, x + 140, 0, x + 150, 50); g.bezierCurveTo(x + 150, 80, x + 110, 90, x + 100, 60); g.bezierCurveTo(x + 95, 40, x + 115, 40, x + 120, 52); g.lineTo(x + 170, 70); } g.lineTo(1000, 120); g.closePath(); g.fill(); }],
    sack: [300, 360, (g, o) => { g.beginPath(); g.moveTo(80, 60); g.lineTo(220, 60); g.bezierCurveTo(300, 140, 300, 330, 220, 350); g.lineTo(80, 350); g.bezierCurveTo(0, 330, 0, 140, 80, 60); fillStroke(g, o.col || pal.stone);
      g.beginPath(); g.moveTo(90, 60); g.lineTo(110, 20); g.lineTo(190, 20); g.lineTo(210, 60); fillStroke(g, o.col || pal.stone, 8); g.strokeStyle = OUT; g.lineWidth = 10; g.beginPath(); g.moveTo(85, 70); g.lineTo(215, 70); g.stroke(); }],
    star: [200, 200, (g, o) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 40 : 95; g.lineTo(100 + Math.cos(a) * r, 104 + Math.sin(a) * r); } g.closePath(); fillStroke(g, o.col || pal.gold, 8); }],
    heart: [220, 200, (g, o) => { g.beginPath(); g.moveTo(110, 190); g.bezierCurveTo(-20, 100, 20, -10, 110, 50); g.bezierCurveTo(200, -10, 240, 100, 110, 190); fillStroke(g, o.col || pal.red, 9); }],
  };
  NS.motif = (name, o = {}) => { const m = MOTIFS[name]; if (!m) return null; const k = o.k ?? 1.5, key = 'm:' + name + ':' + JSON.stringify(o); return NS.shape(key, Math.round(m[0] * k), Math.round(m[1] * k), g => { g.scale(k, k); m[2](g, o); }, { tile: o.tile || 15, gold: o.gold }); };
  NS.motifSize = (name, k = 1.5) => MOTIFS[name] ? [Math.round(MOTIFS[name][0] * k), Math.round(MOTIFS[name][1] * k)] : [0, 0];
  // ── background: limestone tesserae in rows ──
  const FLOORS = {};
  function floorCanvas(kind) {
    if (FLOORS[kind]) return FLOORS[kind]; const cv = mk(1080, 1920), g = cv.getContext('2d'), R = prng(kind === 'dark' ? 77 : 55);
    const base = kind === 'dark' ? [42, 38, 34] : [228, 218, 196], grout = kind === 'dark' ? '#15120f' : '#a99f8a', ts = 16;
    g.fillStyle = grout; g.fillRect(0, 0, 1080, 1920);
    for (let row = 0, y = ts / 2; y < 1920 + ts; row++, y += ts) { const off = (row * 7.3) % ts; for (let x = -off; x < 1080 + ts; x += ts * (0.95 + R() * 0.12)) { const j = (R() - 0.5) * 22, s = ts - 3 - R() * 2; g.fillStyle = `rgb(${base[0] + j | 0},${base[1] + j | 0},${base[2] + j * 0.8 | 0})`; g.save(); g.translate(x, y); g.rotate((R() - 0.5) * 0.12); g.fillRect(-s / 2, -s / 2, s * (0.92 + R() * 0.1), s); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(-s / 2, -s / 2, s, s * 0.3); g.restore(); } }
    const vg2 = g.createRadialGradient(540, 960, 500, 540, 960, 1300); vg2.addColorStop(0, 'rgba(0,0,0,0)'); vg2.addColorStop(1, 'rgba(60,40,20,0.22)'); g.fillStyle = vg2; g.fillRect(0, 0, 1080, 1920);
    FLOORS[kind] = cv; return cv;
  }
  // meander border, drawn once
  let FRAME = null;
  function frameCanvas() {
    if (FRAME) return FRAME; const cv = mk(1080, 1920), g = cv.getContext('2d'), ts = 11, R = prng(9), bw = 6;  // band = 6 tiles of 15 px
    const tile = (x, y, col) => { const j = (R() - 0.5) * 18, c = hex(col); g.fillStyle = `rgb(${cl(c[0] + j, 0, 255) | 0},${cl(c[1] + j, 0, 255) | 0},${cl(c[2] + j, 0, 255) | 0})`; g.fillRect(x + 1.5, y + 1.5, ts - 3 - R() * 1.5, ts - 3 - R() * 1.5); };
    const meander = (i, j) => { const u = ((i % 6) + 6) % 6, v = j; const P = ['XXXXXX', 'X....X', 'X.XX.X', 'X.X..X', 'X.XXXX', 'X.....']; return P[v][u] === 'X'; };
    const N = Math.ceil(1080 / ts), M = Math.ceil(1920 / ts); g.fillStyle = '#5a5246';
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const dx = Math.min(i, N - 1 - i), dy = Math.min(j, M - 1 - j), d = Math.min(dx, dy); if (d > bw + 2) continue;
      g.fillStyle = '#6e6556'; g.fillRect(i * ts, j * ts, ts, ts);
      let col;
      if (d === 0 || d === bw + 1) col = pal.black; else if (d === bw + 2) col = pal.red; else { const along = dy <= dx ? i : j, k = d - 1; col = meander(along, cl(k, 0, 5)) ? pal.black : pal.white; }
      tile(i * ts, j * ts, col);
    }
    FRAME = cv; return cv;
  }
  NS.bg = {
    floor: (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(floorCanvas(o.col || 'cream'), 0, 0); c.restore(); },
  };
  NS.frame = (c, t) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(frameCanvas(), 0, 0); c.restore(); };
  // ── transition: big terracotta tiles drop in rows, then fly off ──
  const WIPES = [];
  NS.tilesAt = (tc, o = {}) => { WIPES.push({ tc, d: o.dur || 0.34, out: o.out || 0.4, col: o.col || pal.terracotta }); try { cue(tc - (o.dur || 0.34), 'whoosh', -6); cue(tc - 0.05, 'thud', -6); } catch (e) {} };
  NS.overlay = (c, t) => {
    for (const w of WIPES) {
      if (t < w.tc - w.d || t > w.tc + w.out) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const ts = 90, base = hex(w.col);
      for (let j = 0; j < 22; j++) for (let i = 0; i < 12; i++) {
        const h1 = hs(i * 31 + j * 17), x = i * ts, y = j * ts;
        let e;
        if (t < w.tc) { const q = cl(((t - (w.tc - w.d)) / w.d) * 1.6 - (j / 22) * 0.6 - h1 * 0.2); e = q; }
        else { const q = cl(((t - w.tc) / w.out) * 1.6 - (1 - j / 22) * 0.4 - h1 * 0.3); e = 1 - q; }
        if (e <= 0) continue; const ee = e >= 1 ? 1 : 1 - Math.pow(1 - e, 3), oy = (1 - ee) * -300, s = ts - 6, jj = (h1 - 0.5) * 30;
        c.fillStyle = `rgb(${cl(base[0] + jj, 0, 255) | 0},${cl(base[1] + jj, 0, 255) | 0},${cl(base[2] + jj, 0, 255) | 0})`; c.save(); c.translate(x + ts / 2, y + ts / 2 + oy); c.rotate((1 - ee) * (h1 - 0.5) * 2); c.fillRect(-s / 2, -s / 2, s, s); c.restore();
      }
      c.restore();
    }
  };
  // ── captions: tabula ansata with tiled lettering ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 80, maxW: 700, y1: 346, y2: [300, 392], lead: 0.2, col: '#f6efdc', em: pal.gold, maxWords: 5, space: 0.28, box: [140, 205, 800, 220] };
  let PH = null, PLAQ = null;
  const capF = fs => fontStr('Playfair Display', fs, 800, false);
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs) => measureFont(s, capF(fs)) * 1.02));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function plaque() {
    if (PLAQ) return PLAQ; const [x, y, w, h] = CAPS.box;
    PLAQ = NS.shape('__plaque', w + 160, h, g => {
      const X = 80; g.fillStyle = pal.black; g.beginPath(); g.moveTo(0, 20); g.lineTo(X, h / 2 - 10); g.lineTo(X, 0); g.lineTo(X + w, 0); g.lineTo(X + w, h / 2 - 10); g.lineTo(w + 160, 20); g.lineTo(w + 160, h - 20); g.lineTo(X + w, h / 2 + 10); g.lineTo(X + w, h); g.lineTo(X, h); g.lineTo(X, h / 2 + 10); g.lineTo(0, h - 20); g.closePath(); g.fill();
      g.fillStyle = pal.white; g.fillRect(X + 12, 12, w - 24, h - 24); g.fillStyle = pal.red; g.fillRect(X + 28, 28, w - 56, h - 56);
      g.fillStyle = pal.ochre; g.beginPath(); g.moveTo(14, 30); g.lineTo(X - 6, h / 2); g.lineTo(14, h - 30); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w + 146, 30); g.lineTo(X + w + 6, h / 2); g.lineTo(w + 146, h - 30); g.closePath(); g.fill();
    }, { tile: 14, gold: [pal.ochre] });
    return PLAQ;
  }
  function drawPhrase(c, p, t) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2, [bx, by, bw, bh] = CAPS.box;
    const lw_ = p.lines.map(Ln => Ln.reduce((a, i) => a + measureFont(cleanCap(ws[i].w), capF(p.fs)) * 1.02, 0) + p.sp * (Ln.length - 1));
    c.save(); c.beginPath(); c.rect(bx + 28, by + 28, bw - 56, bh - 56); c.clip();
    p.lines.forEach((Ln, li) => {
      let xx = 540 - lw_[li] / 2; const y = ys[li];
      Ln.forEach(i => {
        const wd = measureFont(cleanCap(ws[i].w), capF(p.fs)) * 1.02, ta = Math.max(p.show + 0.04, ws[i].s - CAPS.lead), pr = ta <= 0.07 && p.show <= 0.001 ? 1 : cl((t - ta) / 0.14);
        if (pr > 0) { const em = p.em.includes(i), col = em ? (NS.capCol[i] || CAPS.em) : CAPS.col; c.save(); c.font = capF(p.fs); c.textBaseline = 'alphabetic';
          const drop = (1 - eo(pr)) * -40; c.globalAlpha *= cl(pr * 2); c.lineWidth = 7; c.strokeStyle = 'rgba(60,12,8,0.85)'; c.lineJoin = 'round'; c.strokeText(cleanCap(ws[i].w), xx, y + drop); c.fillStyle = col; c.fillText(cleanCap(ws[i].w), xx, y + drop); c.restore(); }
        xx += wd + p.sp;
      });
    });
    // grout lines over the letters: they read as tesserae
    c.strokeStyle = 'rgba(110,30,20,0.55)'; c.lineWidth = 1.6; c.beginPath(); for (let yy = by + 28; yy < by + bh; yy += 13) { c.moveTo(bx, yy); c.lineTo(bx + bw, yy); } c.stroke();
    c.beginPath(); for (let row = 0, yy = by + 28; yy < by + bh; row++, yy += 13) for (let xx = bx + (row % 2 ? 6.5 : 0); xx < bx + bw; xx += 13) { c.moveTo(xx, yy); c.lineTo(xx, yy + 13); } c.lineWidth = 1.2; c.stroke();
    c.restore();
  }
  NS.captions = (c, t, o = {}) => {
    if (o.frame !== false) NS.frame(c, t);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const show = !NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length;
    if (show && o.plaque !== false) { const [bx, by] = CAPS.box; NS.place(c, plaque(), bx - 80, by, cl(t / 0.5 + 0.35), { t, order: 'radial', from: 'scatter' }); }
    if (show) for (const p of NS.phrases()) { if (t >= p.show && t < p.end) drawPhrase(c, p, t); }
    c.restore();
    if (o.overlay !== false) NS.overlay(c, t);
  };
})();
