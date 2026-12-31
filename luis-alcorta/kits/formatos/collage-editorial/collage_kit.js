/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ collage_kit.js · format "collage-editorial" · EDITORIAL COLLAGE kit (window.CE) ═══════════════════════
// A magazine-style collage that explains where something comes from or why it happens: halftone cut-out "photos" with a white cut edge,
// solid blocks of coloured paper, typed documents, masking tape, rubber stamps and marker scribbles (circles, arrows, underlines, crossings)
// on off-white paper. The spoken line is set as cut-out words, each on its own label in a different type. Original motifs only. Pure
// functions of t (cut-outs are cached per picture); draw on K.
//
// ── CUT-OUTS ── CE.photo(key, w, h, draw: g => {...}, o: {dot 8, ink '#161616', fill null (paper) | colour (duotone), border 14, rough})
//      draws your picture once in greys (shade it with gradients: the shade becomes halftone dots), prints it in dots and cuts it out with
//      a white edge → cut-out. Lazy: cut on first use. CE.motif(name, o) → ready cut-outs: cup (380×420), plant (360×520), bust (360×420),
//      hand (420×300, pointing), building (360×560), globe (380×380), phone (260×480), coins (380×300), car (520×260), bulb (260×400),
//      beans (420×260), sun (340×340), house (380×380), bag (320×380, a sack). o.k scales.
//    CE.place(K, cut, x, y, o: {p 0..1 entrance, rot, s, from 'slap'|'drop'|'slide'|'left'|'right', shadow true, flip}) x, y = centre.
//    CE.slap(t, t0) → p (a fast entrance with overshoot) · CE.pop(t, t0) spring.
// ── PAPER AND INK ── CE.block(K, x, y, w, h, col, o: {rot, p, torn}) a sheet of coloured paper · CE.doc(K, x, y, w, h, o: {title, lines 8,
//      kind 'typed'|'chart'|'receipt'|'form', p, rot, stamp, data [..] for chart, hi: row to highlight}) a document ·
//    CE.label(K, x, y, text, o: {bg, col, font, size, rot, p, pad}) a cut-out word · CE.note(K, x, y, text, o) a sticky note ·
//    CE.tape(K, x, y, w, rot, o: {col}) masking tape · CE.clip(K, x, y, rot) a paper clip ·
//    CE.stamp(K, x, y, text, dt, o: {col, size, rot, round}) rubber stamp slammed at dt = t - t0 ·
//    CE.marker(K, pts, p, o: {col, lw 9, seed}) a marker line drawn on · CE.circle(K, x, y, rx, ry, p, o) a scribbled loop ·
//    CE.arrow(K, x0, y0, x1, y1, p, o: {bend}) · CE.cross(K, x, y, r, p, o) · CE.underline(K, x0, x1, y, p, o).
// ── COLOURS ── CE.pal: paper, ink, cobalt, tomato, lemon, mint, pink, grey, kraft, white, marker (red), blue. Cobalt and tomato blocks carry
//    the page; marker red is the focus.
// ── BACKGROUND ── CE.bg.paper(K, t, o: {col, grid false}) in back(): off-white paper with fibres (o.grid adds a faint layout grid).
// ── TRANSITION ── CE.sheetAt(tCut, o: {dur 0.3, out 0.36, col}) at load time: a big torn sheet of paper slaps over the page before the cut
//    and is pulled off after it. Drawn by CE.captions. Cues its own sound.
// ── CAPTIONS ── CE.captions(K, t) in every scene's top(): the spoken line as cut-out words at the top (screen y ≈ 220-450), each word on its
//    own label (Anton, Playfair, Barlow, Inter; black, white, lemon, cobalt) slapped on when it is said; the key word bigger on tomato red.
//    Overrides: CE.capEm = {wordIdx: true|false}, CE.capNoEm, CE.capBreak, CE.capHide(t), CE.capStyle {size, y1, y2, maxW, lead, maxWords}.
//    CE.keyWord(i0, i1). reel.json "captions": false.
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
  const NS = window.CE = {};
  const pal = NS.pal = {
    paper: '#efe9dd', ink: '#161616', cobalt: '#2443d6', tomato: '#ff4b2b', lemon: '#ffd23f', mint: '#5fc8a0', pink: '#f6a6b8', grey: '#a8a49b',
    kraft: '#c49a6c', white: '#fbf8f1', marker: '#e8232a', blue: '#1b3bd1',
  };
  hookFonts('__cefonts', ['400 100px "Anton"', '800 100px "Playfair Display"', 'italic 800 100px "Playfair Display"', '800 100px "Barlow Condensed"', '800 100px "Inter"', '500 100px "IBM Plex Mono"']);
  NS.draw = drawP; NS.keyWord = keyWord; NS.arcP = arcP; NS.bezP = bezP;
  NS.pop = (t, t0, f = 2.2, z = 0.45) => spr(t - t0, f, z);
  NS.slap = (t, t0) => t <= t0 ? 0 : spr(t - t0, 3.2, 0.5);
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  // ── cut-outs: grey picture → halftone dots → white cut edge ──
  const CUTS = {};
  NS.photo = (key, w, h, draw, o = {}) => { if (CUTS[key]) return CUTS[key]; const ct = { key, w, h, o, bmp: null, make: () => cutPhoto(w, h, draw, o) }; CUTS[key] = ct; return ct; };
  function cutPhoto(w, h, draw, o) {
    const B = o.border ?? 14, pad = B + 10, W = w + pad * 2, H = h + pad * 2;
    const src = mk(W, H), g = src.getContext('2d'); g.translate(pad, pad); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g, w, h);
    const sd = g.getImageData(0, 0, W, H).data;
    // halftone print, clipped to the picture
    const pr = mk(W, H), p = pr.getContext('2d'), dot = o.dot || 8, ink = o.ink || pal.ink;
    p.fillStyle = o.fill || '#f4efe4'; p.fillRect(0, 0, W, H);
    p.fillStyle = ink; const ang = 0.38, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let v = -H; v < W + H; v += dot) for (let u = -H; u < W + H; u += dot) {
      const x = u * ca - v * sa, y = u * sa + v * ca; if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const k = ((y | 0) * W + (x | 0)) * 4; if (sd[k + 3] < 60) continue;
      const lum = (sd[k] * 0.3 + sd[k + 1] * 0.59 + sd[k + 2] * 0.11) / 255, r = Math.sqrt(1 - lum) * dot * 0.62; if (r < 0.5) continue;
      p.beginPath(); p.arc(x, y, r, 0, TAU); p.fill();
    }
    p.globalCompositeOperation = 'destination-in'; p.drawImage(src, 0, 0);
    // the white cut edge: the silhouette spread outwards, a little rough
    const out = mk(W, H), q = out.getContext('2d'), mask = mk(W, H), m = mask.getContext('2d');
    m.drawImage(src, 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = pal.white; m.fillRect(0, 0, W, H);
    const R = prng(w * 3 + h); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr = B * (0.85 + R() * 0.3); q.drawImage(mask, Math.cos(a) * rr, Math.sin(a) * rr); }
    q.drawImage(mask, 0, 0); q.drawImage(pr, 0, 0);
    return { cv: out, pad };
  }
  NS.place = (c, ct, x, y, o = {}) => {
    if (!ct) return; const p = o.p ?? 1; if (p <= 0) return; if (!ct.bmp) ct.bmp = ct.make();
    const { cv, pad } = ct.bmp, from = o.from || 'slap', s = (o.s ?? 1), rot = (o.rot || 0) * D;
    let dx = 0, dy = 0, sc = 1, rr = 0, al = 1;
    if (from === 'slap') { sc = lp(1.35, 1, cl(p)) + (p > 1 ? 0 : 0); rr = (1 - cl(p)) * 0.25; al = cl(p * 3); }
    else if (from === 'drop') { dy = (1 - p) * -900; }
    else if (from === 'left') { dx = (1 - p) * -1200; rr = (1 - p) * -0.3; }
    else if (from === 'right') { dx = (1 - p) * 1200; rr = (1 - p) * 0.3; }
    else { dy = (1 - p) * 1200; }
    c.save(); c.translate(x + dx, y + dy); c.rotate(rot + rr); c.scale(s * sc * (o.flip ? -1 : 1), s * sc); c.globalAlpha *= al;
    if (o.shadow !== false) { c.shadowColor = 'rgba(40,30,20,0.35)'; c.shadowBlur = 18; c.shadowOffsetX = 6; c.shadowOffsetY = 12; }
    c.drawImage(cv, -cv.width / 2, -cv.height / 2); c.restore();
  };
  // ── ready cut-outs (grey pictures; light from the top-left) ──
  const gl = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([u, cc]) => q.addColorStop(u, cc)); return q; };
  const gr = (g, x, y, r, st, ox = 0, oy = 0) => { const q = g.createRadialGradient(x + ox, y + oy, 2, x, y, r); st.forEach(([u, cc]) => q.addColorStop(u, cc)); return q; };
  const G = (v) => `rgb(${v},${v},${v})`;
  const MOT = {
    cup: [380, 420, g => { g.fillStyle = gl(g, 40, 0, 320, 0, [[0, G(235)], [0.5, G(170)], [1, G(60)]]); g.beginPath(); g.moveTo(40, 120); g.lineTo(300, 120); g.bezierCurveTo(300, 330, 260, 380, 170, 380); g.bezierCurveTo(80, 380, 40, 330, 40, 120); g.fill(); g.strokeStyle = G(120); g.lineWidth = 26; g.beginPath(); g.arc(310, 220, 52, -1.3, 1.3); g.stroke(); g.fillStyle = G(30); g.beginPath(); g.ellipse(170, 124, 128, 22, 0, 0, TAU); g.fill(); g.fillStyle = gl(g, 0, 380, 0, 420, [[0, G(200)], [1, G(110)]]); g.beginPath(); g.ellipse(180, 395, 175, 24, 0, 0, TAU); g.fill(); g.strokeStyle = G(200); g.lineWidth = 12; [120, 175, 230].forEach(x => { g.beginPath(); g.moveTo(x, 100); g.bezierCurveTo(x - 30, 70, x + 30, 40, x, 0); g.stroke(); }); }],
    plant: [360, 520, g => { g.fillStyle = gl(g, 80, 0, 280, 0, [[0, G(190)], [1, G(70)]]); g.beginPath(); g.moveTo(90, 380); g.lineTo(270, 380); g.lineTo(240, 520); g.lineTo(120, 520); g.closePath(); g.fill(); g.strokeStyle = G(70); g.lineWidth = 10; g.beginPath(); g.moveTo(180, 380); g.lineTo(180, 90); g.stroke(); [[180, 110, -1], [180, 180, 1], [180, 250, -1], [180, 310, 1]].forEach(([x, y, sd]) => { g.fillStyle = gr(g, x + sd * 70, y, 90, [[0, G(230)], [1, G(60)]], -20, -20); g.beginPath(); g.ellipse(x + sd * 70, y, 76, 30, sd * -0.5, 0, TAU); g.fill(); }); }],
    bust: [360, 420, g => { g.fillStyle = gl(g, 0, 250, 360, 420, [[0, G(110)], [1, G(30)]]); g.beginPath(); g.moveTo(20, 420); g.bezierCurveTo(20, 300, 90, 260, 180, 260); g.bezierCurveTo(270, 260, 340, 300, 340, 420); g.fill(); g.fillStyle = gr(g, 180, 150, 120, [[0, G(235)], [0.6, G(170)], [1, G(90)]], -30, -40); g.beginPath(); g.ellipse(180, 150, 92, 112, 0, 0, TAU); g.fill(); g.fillStyle = G(40); g.beginPath(); g.ellipse(180, 70, 96, 50, 0, Math.PI, TAU); g.fill(); g.fillRect(84, 60, 30, 70); }],
    hand: [420, 300, g => { g.fillStyle = gl(g, 0, 60, 0, 300, [[0, G(230)], [1, G(110)]]); g.beginPath(); g.moveTo(0, 130); g.lineTo(160, 120); g.lineTo(400, 110); g.quadraticCurveTo(420, 130, 400, 150); g.lineTo(220, 160); g.quadraticCurveTo(250, 200, 220, 230); g.quadraticCurveTo(240, 260, 200, 280); g.lineTo(80, 290); g.lineTo(0, 260); g.closePath(); g.fill(); g.fillStyle = G(60); g.fillRect(0, 120, 40, 175); }],
    building: [360, 560, g => { g.fillStyle = gl(g, 0, 0, 360, 0, [[0, G(210)], [1, G(90)]]); g.fillRect(40, 60, 280, 500); g.fillStyle = G(50); for (let r = 0; r < 9; r++) for (let cc = 0; cc < 4; cc++) g.fillRect(70 + cc * 64, 90 + r * 52, 36, 30); g.fillStyle = G(120); g.fillRect(20, 40, 320, 30); }],
    globe: [380, 380, g => { g.fillStyle = gr(g, 190, 190, 180, [[0, G(230)], [1, G(80)]], -50, -60); g.beginPath(); g.arc(190, 190, 180, 0, TAU); g.fill(); g.fillStyle = G(70); [[120, 120, 70, 50], [250, 160, 60, 90], [150, 270, 80, 40]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0.4, 0, TAU); g.fill(); }); }],
    phone: [260, 480, g => { g.fillStyle = G(40); g.beginPath(); g.roundRect(10, 10, 240, 460, 36); g.fill(); g.fillStyle = gl(g, 0, 40, 0, 440, [[0, G(230)], [1, G(150)]]); g.fillRect(30, 50, 200, 380); g.fillStyle = G(80); for (let i = 0; i < 5; i++) g.fillRect(50, 80 + i * 60, 160 - (i % 2) * 40, 26); }],
    coins: [380, 300, g => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const x = 70 + i * 82 + r * 41, y = 250 - r * 64; g.fillStyle = gl(g, x - 50, y - 20, x + 50, y + 20, [[0, G(240)], [0.5, G(150)], [1, G(60)]]); g.beginPath(); g.ellipse(x, y, 58, 28, 0, 0, TAU); g.fill(); g.fillStyle = G(90); g.fillRect(x - 58, y, 116, 18); } }],
    car: [520, 260, g => { g.fillStyle = gl(g, 0, 60, 0, 220, [[0, G(220)], [1, G(80)]]); g.beginPath(); g.moveTo(20, 200); g.lineTo(30, 130); g.lineTo(140, 110); g.lineTo(200, 50); g.lineTo(360, 50); g.lineTo(430, 110); g.lineTo(500, 130); g.lineTo(505, 200); g.closePath(); g.fill(); g.fillStyle = G(60); g.fillRect(210, 64, 70, 46); g.fillRect(295, 64, 70, 46); [130, 400].forEach(x => { g.fillStyle = G(30); g.beginPath(); g.arc(x, 205, 48, 0, TAU); g.fill(); g.fillStyle = G(170); g.beginPath(); g.arc(x, 205, 20, 0, TAU); g.fill(); }); }],
    bulb: [260, 400, g => { g.fillStyle = gr(g, 130, 140, 130, [[0, G(250)], [1, G(120)]], -30, -40); g.beginPath(); g.arc(130, 140, 120, 0, TAU); g.fill(); g.fillStyle = gl(g, 70, 0, 190, 0, [[0, G(180)], [1, G(60)]]); g.fillRect(80, 250, 100, 110); g.fillStyle = G(50); g.fillRect(100, 360, 60, 30); }],
    beans: [420, 260, g => { const R = prng(5); for (let i = 0; i < 26; i++) { const x = 40 + R() * 340, y = 60 + R() * 170 + Math.abs(x - 210) * 0.25, a = R() * 3; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = gr(g, 0, 0, 34, [[0, G(170)], [1, G(30)]], -10, -10); g.beginPath(); g.ellipse(0, 0, 32, 22, 0, 0, TAU); g.fill(); g.strokeStyle = G(220); g.lineWidth = 4; g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(0, 8, 24, 0); g.stroke(); g.restore(); } }],
    sun: [340, 340, g => { g.fillStyle = G(120); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(170 + Math.cos(a - 0.15) * 110, 170 + Math.sin(a - 0.15) * 110); g.lineTo(170 + Math.cos(a) * 168, 170 + Math.sin(a) * 168); g.lineTo(170 + Math.cos(a + 0.15) * 110, 170 + Math.sin(a + 0.15) * 110); g.fill(); } g.fillStyle = gr(g, 170, 170, 115, [[0, G(250)], [1, G(140)]], -30, -30); g.beginPath(); g.arc(170, 170, 110, 0, TAU); g.fill(); }],
    house: [380, 380, g => { g.fillStyle = gl(g, 0, 0, 380, 0, [[0, G(225)], [1, G(110)]]); g.fillRect(50, 160, 280, 220); g.fillStyle = G(50); g.beginPath(); g.moveTo(20, 180); g.lineTo(190, 30); g.lineTo(360, 180); g.closePath(); g.fill(); g.fillStyle = G(70); g.fillRect(160, 270, 64, 110); g.fillRect(80, 210, 56, 50); g.fillRect(244, 210, 56, 50); }],
    bag: [320, 380, g => { g.fillStyle = gl(g, 0, 0, 320, 0, [[0, G(220)], [1, G(100)]]); g.beginPath(); g.moveTo(70, 60); g.lineTo(250, 60); g.bezierCurveTo(330, 140, 330, 340, 250, 370); g.lineTo(70, 370); g.bezierCurveTo(-10, 340, -10, 140, 70, 60); g.fill(); g.fillStyle = G(140); g.beginPath(); g.moveTo(80, 60); g.lineTo(110, 10); g.lineTo(210, 10); g.lineTo(240, 60); g.fill(); g.fillStyle = G(60); g.fillRect(70, 180, 180, 70); }],
  };
  NS.motif = (name, o = {}) => { const m = MOT[name]; if (!m) return null; const k = o.k ?? 1, key = 'm:' + name + ':' + JSON.stringify(o); return NS.photo(key, Math.round(m[0] * k), Math.round(m[1] * k), g => { g.scale(k, k); m[2](g, o); }, o); };
  // ── paper and ink ──
  const tornPath = (c, x, y, w, h, seed, torn) => { c.beginPath(); if (!torn) { c.rect(x, y, w, h); return; } const R = prng(seed), st = 14; c.moveTo(x, y + R() * 6); for (let u = st; u <= w; u += st) c.lineTo(x + u, y + R() * 8); for (let v = st; v <= h; v += st) c.lineTo(x + w - R() * 8, y + v); for (let u = w - st; u >= 0; u -= st) c.lineTo(x + u, y + h - R() * 8); for (let v = h - st; v >= 0; v -= st) c.lineTo(x + R() * 8, y + v); c.closePath(); };
  const enter = (c, x, y, p, rot, sc0 = 1.25) => { const k = cl(p); c.translate(x, y); c.rotate((rot || 0) * D + (1 - k) * 0.2); const s = lp(sc0, 1, k); c.scale(s, s); c.globalAlpha *= cl(p * 3); };
  NS.block = (c, x, y, w, h, col, o = {}) => { const p = o.p ?? 1; if (p <= 0) return; c.save(); enter(c, x + w / 2, y + h / 2, p, o.rot); c.shadowColor = 'rgba(40,30,20,0.25)'; c.shadowBlur = 10; c.shadowOffsetY = 6; c.fillStyle = col; tornPath(c, -w / 2, -h / 2, w, h, Math.round(x + y), o.torn !== false); c.fill(); c.restore(); };
  NS.tape = (c, x, y, w, rot = 0, o = {}) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.fillStyle = o.col || 'rgba(236,224,188,0.86)'; c.beginPath(); c.moveTo(-w / 2, -22); for (let i = 0; i <= 6; i++) c.lineTo(-w / 2 + (i % 2) * 5, -22 + i * 7.3); c.lineTo(w / 2, 22); for (let i = 0; i <= 6; i++) c.lineTo(w / 2 - (i % 2) * 5, 22 - i * 7.3); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-w / 2 + 6, -18, w - 12, 8); c.restore(); };
  NS.clip = (c, x, y, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.strokeStyle = '#8d9097'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 60); c.lineTo(0, -40); c.arc(18, -40, 18, Math.PI, 0); c.lineTo(36, 80); c.arc(12, 80, 24, 0, Math.PI); c.lineTo(-12, -20); c.stroke(); c.restore(); };
  const MONO = (s, w = 500) => fontStr('IBM Plex Mono', s, w);
  NS.doc = (c, x, y, w, h, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const kind = o.kind || 'typed', R = prng(Math.round(w * 7 + h + (o.seed || 0)));
    c.save(); enter(c, x + w / 2, y + h / 2, p, o.rot); c.translate(-w / 2, -h / 2);
    c.shadowColor = 'rgba(40,30,20,0.3)'; c.shadowBlur = 16; c.shadowOffsetY = 10; c.fillStyle = kind === 'receipt' ? '#fbfaf5' : pal.white; c.fillRect(0, 0, w, h); c.shadowColor = 'transparent';
    if (kind === 'chart') { c.strokeStyle = 'rgba(70,110,180,0.25)'; c.lineWidth = 1.5; for (let gx = 30; gx < w; gx += 30) { c.beginPath(); c.moveTo(gx, 70); c.lineTo(gx, h - 20); c.stroke(); } for (let gy = 70; gy < h - 10; gy += 30) { c.beginPath(); c.moveTo(10, gy); c.lineTo(w - 10, gy); c.stroke(); } }
    c.fillStyle = pal.ink; c.font = MONO(30, 600); c.textBaseline = 'top'; if (o.title) c.fillText(o.title, 28, 24);
    c.fillStyle = 'rgba(22,22,22,0.12)'; c.fillRect(28, 64, w - 56, 3);
    if (kind === 'typed' || kind === 'form' || kind === 'receipt') {
      const n = o.lines || 8, lh = (h - 110) / n;
      for (let i = 0; i < n; i++) { const yy = 90 + i * lh, lw = (w - 56) * (0.55 + R() * 0.45); if (o.hi === i) { c.fillStyle = 'rgba(255,210,63,0.75)'; c.fillRect(22, yy - 6, lw + 12, lh * 0.62); }
        if (o.text && o.text[i]) { c.fillStyle = pal.ink; c.font = MONO(Math.min(26, lh * 0.55)); c.fillText(o.text[i], 28, yy); }
        else { c.fillStyle = 'rgba(22,22,22,0.55)'; for (let xx = 28; xx < 28 + lw;) { const ww = 14 + R() * 60; c.fillRect(xx, yy + lh * 0.18, Math.min(ww, 28 + lw - xx), lh * 0.22); xx += ww + 10; } }
        if (kind === 'form') { c.strokeStyle = 'rgba(22,22,22,0.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(28, yy + lh * 0.6); c.lineTo(w - 28, yy + lh * 0.6); c.stroke(); } }
    }
    if (kind === 'chart' && o.data) { const d = o.data, mx = Math.max(...d), pk = o.chartP ?? 1, pts = d.map((v, i) => [40 + i * (w - 80) / (d.length - 1), h - 40 - (v / mx) * (h - 140)]); NS.marker(c, pts, pk, { col: o.lineCol || pal.marker, lw: 10, seed: 3 }); }
    c.restore();
  };
  NS.label = (c, x, y, text, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const size = o.size || 64, f = o.font || fontStr('Anton', size, 400), pad = o.pad ?? size * 0.28;
    c.save(); c.font = f; const tw = measureFont(text, f), w = tw + pad * 2, h = size * 1.28;
    enter(c, x, y, p, o.rot ?? 0, 1.4); c.shadowColor = 'rgba(40,30,20,0.3)'; c.shadowBlur = 8; c.shadowOffsetY = 5; c.fillStyle = o.bg || pal.white; tornPath(c, -w / 2, -h / 2, w, h, Math.round(tw + size), o.torn !== false); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = o.col || pal.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, size * 0.06); c.restore();
    return w;
  };
  NS.note = (c, x, y, text, o = {}) => { const p = o.p ?? 1; if (p <= 0) return; const w = o.w || 300; c.save(); enter(c, x, y, p, o.rot ?? -4); c.shadowColor = 'rgba(40,30,20,0.3)'; c.shadowBlur = 14; c.shadowOffsetY = 10; c.fillStyle = o.bg || pal.lemon; c.fillRect(-w / 2, -w / 2, w, w); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(-w / 2, -w / 2, w, 40); c.fillStyle = o.col || pal.ink; c.font = fontStr('Barlow Condensed', o.size || 64, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; String(text).split('\n').forEach((ln, i, a) => c.fillText(ln, 0, (i - (a.length - 1) / 2) * (o.size || 64) * 1.05 + 10)); c.restore(); };
  NS.stamp = (c, x, y, text, dt, o = {}) => {
    if (dt < 0) return; const size = o.size || 90, k = dt < 0.12 ? dt / 0.12 : 1, sc = dt < 0.12 ? lp(2.2, 1, eo(k)) : 1 + rng0(dt - 0.12, 4, 9) * 0.06, col = o.col || pal.marker;
    c.save(); c.translate(x, y); c.rotate((o.rot ?? -12) * D); c.scale(sc, sc); c.globalAlpha *= cl(k * 1.4) * 0.9; c.strokeStyle = col; c.fillStyle = col; c.font = fontStr('Anton', size, 400); c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = measureFont(text, c.font); if (o.round) { c.lineWidth = 8; c.beginPath(); c.arc(0, 0, tw * 0.62 + 30, 0, TAU); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, tw * 0.62 + 16, 0, TAU); c.stroke(); } else { c.lineWidth = 9; c.strokeRect(-tw / 2 - 26, -size * 0.66, tw + 52, size * 1.32); }
    c.fillText(text, 0, size * 0.04);
    // ink grain: knock out specks
    c.globalCompositeOperation = 'destination-out'; const R = prng(Math.round(x + y)); for (let i = 0; i < 90; i++) { c.beginPath(); c.arc((R() - 0.5) * (tw + 80), (R() - 0.5) * size * 1.6, 1 + R() * 3.5, 0, TAU); c.fill(); }
    c.restore();
  };
  NS.marker = (c, pts, p = 1, o = {}) => {
    if (p <= 0 || pts.length < 2) return; const d = jit(densify(pts, 8), o.jit ?? 3, o.seed || 1, 0.02), s = sub(d, p).pts; if (s.length < 2) return;
    c.save(); c.strokeStyle = o.col || pal.marker; c.lineWidth = o.lw || 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha *= o.a ?? 0.92; c.beginPath(); s.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.restore();
  };
  NS.circle = (c, x, y, rx, ry, p, o = {}) => NS.marker(c, Array.from({ length: 60 }, (_, i) => { const a = -2.2 + i / 59 * (TAU + 0.6); return [x + Math.cos(a) * rx * (1 + i / 400), y + Math.sin(a) * ry * (1 + i / 300)]; }), p, o);
  NS.arrow = (c, x0, y0, x1, y1, p, o = {}) => { const b = o.bend ?? 0.2, mx = (x0 + x1) / 2 - (y1 - y0) * b, my = (y0 + y1) / 2 + (x1 - x0) * b, pts = bezP([x0, y0], [mx, my], [mx, my], [x1, y1], 24); NS.marker(c, pts, cl(p * 1.25), o); if (p > 0.8) { const a = Math.atan2(y1 - my, x1 - mx), L = 40, k = cl((p - 0.8) / 0.2); NS.marker(c, [[x1 - Math.cos(a - 0.5) * L * k, y1 - Math.sin(a - 0.5) * L * k], [x1, y1], [x1 - Math.cos(a + 0.5) * L * k, y1 - Math.sin(a + 0.5) * L * k]], 1, o); } };
  NS.cross = (c, x, y, r, p, o = {}) => { NS.marker(c, [[x - r, y - r], [x + r, y + r]], cl(p * 2), o); NS.marker(c, [[x + r, y - r], [x - r, y + r]], cl(p * 2 - 1), Object.assign({ seed: 7 }, o)); };
  NS.underline = (c, x0, x1, y, p, o = {}) => NS.marker(c, [[x0, y], [x1, y + 6], [x0 + 30, y + 18], [x1 - 20, y + 20]], p, o);
  // ── background ──
  const BG = {};
  function paperBg(col, grid) {
    const key = col + grid; if (BG[key]) return BG[key]; const cv = mk(1080, 1920), g = cv.getContext('2d'), R = prng(12);
    g.fillStyle = col; g.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '120,100,70' : '255,255,255'},${R() * 0.12})`; g.fillRect(R() * 1080, R() * 1920, 1 + R() * 3, 1); }
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(120,100,70,${0.04 + R() * 0.05})`; g.lineWidth = 1; g.beginPath(); const x = R() * 1080, y = R() * 1920; g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + 10, x + 40 + R() * 40, y + R() * 20); g.stroke(); }
    if (grid) { g.strokeStyle = 'rgba(36,67,214,0.07)'; g.lineWidth = 2; for (let x = 60; x < 1080; x += 120) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1920); g.stroke(); } }
    const vg = g.createRadialGradient(540, 960, 600, 540, 960, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(80,60,30,0.12)'); g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
    BG[key] = cv; return cv;
  }
  NS.bg = { paper: (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(paperBg(o.col || pal.paper, !!o.grid), 0, 0); c.restore(); } };
  // ── transition: a torn sheet slaps over the page, then is pulled off ──
  const WIPES = [];
  NS.sheetAt = (tc, o = {}) => { WIPES.push({ tc, d: o.dur || 0.3, out: o.out || 0.36, col: o.col || pal.cobalt }); try { cue(tc - (o.dur || 0.3), 'swoosh', -4); cue(tc - 0.04, 'thud', -6); } catch (e) {} };
  NS.overlay = (c, t) => {
    for (const w of WIPES) {
      if (t < w.tc - w.d || t > w.tc + w.out) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      let x; if (t < w.tc) x = lp(-1400, -60, eo((t - (w.tc - w.d)) / w.d)); else x = lp(-60, 1500, eio((t - w.tc) / w.out));
      c.translate(x, 0); c.rotate(-0.04); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 30; c.fillStyle = w.col; tornPath(c, 0, -120, 1220, 2200, 99, true); c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) c.fillRect(80 + i * 190, -100, 60, 2200);
      c.restore();
    }
  };
  // ── captions: cut-out words, each its own label ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 96, maxW: 900, y1: 345, y2: [280, 420], lead: 0.18, maxWords: 4, space: 0.42 };
  const STY = [
    { f: s => fontStr('Anton', s, 400), bg: pal.ink, col: pal.white },
    { f: s => fontStr('Playfair Display', s, 800, true), bg: pal.white, col: pal.ink },
    { f: s => fontStr('Barlow Condensed', s * 1.1, 800), bg: pal.lemon, col: pal.ink },
    { f: s => fontStr('Inter', s * 0.9, 800), bg: pal.white, col: pal.cobalt },
    { f: s => fontStr('Anton', s, 400), bg: pal.cobalt, col: pal.white },
    { f: s => fontStr('Playfair Display', s, 800), bg: '#e9e1cf', col: pal.ink },
  ];
  const styOf = i => STY[Math.floor(hs(i * 7.7 + 3) * STY.length)];
  const EMF = s => fontStr('Anton', s * 1.18, 400);
  let PH = null;
  const wW = (s, fs, i, em) => measureFont(s, em ? EMF(fs) : styOf(i).f(fs)) + fs * 0.5;
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: 0.12 }, (s, fs, i) => wW(s, fs, i, false) * 1.08));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function drawPhrase(c, p, t) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2, gap = p.fs * 0.12;
    p.lines.forEach((Ln, li) => {
      const wd = Ln.map(i => wW(cleanCap(ws[i].w), p.fs, i, p.em.includes(i))), tot = wd.reduce((a, b) => a + b, 0) + gap * (Ln.length - 1);
      let xx = 540 - tot / 2;
      Ln.forEach((i, k) => {
        const em = p.em.includes(i), ta = Math.max(p.show + 0.03, ws[i].s - CAPS.lead), pr = ta <= 0.07 && p.show <= 0.001 ? 1 : NS.slap(t, ta), st = styOf(i);
        if (pr > 0) NS.label(c, xx + wd[k] / 2, ys[li] - p.fs * 0.32 + (hs(i) - 0.5) * 10, cleanCap(ws[i].w), { p: pr, font: em ? EMF(p.fs) : st.f(p.fs), size: p.fs, bg: em ? pal.tomato : st.bg, col: em ? pal.white : st.col, rot: (hs(i * 3.1) - 0.5) * 7, pad: p.fs * 0.22 });
        xx += wd[k] + gap;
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
