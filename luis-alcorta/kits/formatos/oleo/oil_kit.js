/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ oil_kit.js · format "oleo" · OIL PAINTING kit (window.OL) ═══════════════════════
// An oil painting painted live: thick impasto brush strokes (each with a lit ridge and a shadow edge) lay every scene on a toned linen
// canvas, following the forms; a real brush travels with the newest strokes; a slim gilded frame; the spoken line written on a band of
// dark paint. Original motifs only. Pure functions of t (stroke layouts are cached per picture); draw on K.
//
// ── THE CORE: any vector drawing becomes a painting ──
//    OL.picture(key, w, h, draw: g => {...}, o: {brush 24, detail true, order 'down'|'up'|'left'|'radial'|'random', dir -20 (deg, flow of
//      flat areas), seed}) draws your picture once on an offscreen canvas (use gradients for light and shade: they become colour shifts
//      between strokes) and turns it into brush strokes → a picture. Lazy: cut on first use. Make pictures at load time.
//    OL.paint(K, pic, x, y, p, o: {s 1, brush false, a}) paints it with its top-left at (x, y); p 0..1 = how much has been painted (a coarse
//      underpainting first, then the detail strokes along the edges). At p ≥ 1 it draws one cached bitmap. OL.lay(t, t0, dur 1.2) → p.
//      o.brush true draws a brush at the newest stroke.
//    OL.text(key, str, o: {size 200, col, font 'Playfair Display', italic, brush 10}) a word or number painted in strokes → picture.
//    OL.backdrop(key, stops: [[u, colour]...], o: {glow: [x, y, r, colour], draw: g => {...} extra shapes in scene coords, brush 28})
//      a full-frame painted sky/wall → picture. Paint it first with OL.paintBackdrop(K, pic, p): it covers the whole screen.
//    o.rot (deg) and o.pivot [x, y] on OL.paint turn a finished picture (a balance beam tipping, a sign swinging).
//
// ── READY MOTIFS ── OL.motif(name, o) → picture. sun (300×300), moon (260×260), cloud (420×220), hills (1080×520, o.cols), sea
//    (1080×520), tree (420×620), cypress (180×640), house (420×420), boat (480×380), person (240×560, o.coat, o.skin), vase (300×460,
//    o.flowers), fruit (520×340, a bowl of fruit), cup (300×300, steaming), heart (300×280), field (1080×420, wheat), bottle (180×460).
//    Each is a normal picture: OL.paint it. `k` scales a motif (default 1).
//
// ── COLOURS ── OL.pal: umber, sienna, ochre, cadmium, vermilion, crimson, ultramarine, cerulean, sap (green), viridian, olive, ivory,
//    white, grey, black, skin, sky, night. Warm earth tones carry it; cadmium/vermilion are the focus.
// ── BACKGROUND ── OL.bg.canvas(K, t, o: {tone 'sienna'|'grey'|'ochre'}) in back(): linen weave under a toned ground.
//    OL.frame(K, t) the gilded frame (OL.captions draws it).
// ── MOTION ── OL.pop(t, t0) spring · OL.sway(t, seed, amp) slow drift for painted layers.
// ── TRANSITION ── OL.swipeAt(tCut, o: {dur 0.32, out 0.38, cols}) at load time: three huge brush strokes sweep across before the cut and
//    are wiped off after it. Drawn by OL.captions. Cues its own sound.
// ── CAPTIONS ── OL.captions(K, t) in every scene's top(): the frame, then a band of dark umber paint brushed across the top (screen
//    y ≈ 220-440) with the spoken line in Playfair Display italic 700, ivory; the key word in cadmium yellow. Overrides: OL.capEm =
//    {wordIdx: true|false}, OL.capNoEm, OL.capBreak, OL.capCol, OL.capHide(t), OL.capStyle {size, y1, y2, maxW, lead, maxWords}.
//    OL.keyWord(i0, i1). reel.json "captions": false.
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
  const NS = window.OL = {};
  const pal = NS.pal = {
    umber: '#3b2618', sienna: '#9a4f2a', ochre: '#c9922f', cadmium: '#f2b630', vermilion: '#d9452b', crimson: '#9e1f2e', ultramarine: '#25358f',
    cerulean: '#3f86c0', sap: '#5d8a32', viridian: '#2f7563', olive: '#6f6a2c', ivory: '#f2e8cf', white: '#fbf6ea', grey: '#8b8780', black: '#1d1712',
    skin: '#e2a37f', sky: '#8fb4d8', night: '#1c2648',
  };
  hookFonts('__olfonts', ['italic 700 100px "Playfair Display"', '800 100px "Playfair Display"', 'italic 800 100px "Playfair Display"']);
  NS.draw = drawP; NS.keyWord = keyWord; NS.arcP = arcP; NS.bezP = bezP;
  NS.pop = (t, t0, f = 2.2, z = 0.45) => spr(t - t0, f, z);
  NS.lay = (t, t0, dur = 1.2) => t <= t0 ? 0 : t >= t0 + dur ? 1 : (t - t0) / dur;
  NS.sway = (t, seed = 1, amp = 6) => Math.sin(t * 0.9 + seed * 2.3) * amp;
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  // ── pictures → strokes ──
  const PICS = {};
  NS.picture = (key, w, h, draw, o = {}) => { if (PICS[key]) return PICS[key]; const pc = { key, w, h, o, strokes: null, bmp: null, make: () => cutStrokes(key, w, h, draw, o) }; PICS[key] = pc; return pc; };
  const need = pc => { if (!pc.strokes) pc.strokes = pc.make(); return pc; };
  function cutStrokes(key, w, h, draw, o) {
    const cv = mk(w, h), g = cv.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g, w, h);
    const W = cv.width, H = cv.height, d = g.getImageData(0, 0, W, H).data, R = prng((o.seed || 0) + key.length * 977 + w * 3 + h);
    const at = (x, y) => { x = cl(Math.round(x), 0, W - 1); y = cl(Math.round(y), 0, H - 1); const k = (y * W + x) * 4; return [d[k], d[k + 1], d[k + 2], d[k + 3]]; };
    const lum = (x, y) => { const c = at(x, y); return c[3] < 100 ? -1 : c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; };
    const B = o.brush || 24, out = [], flow = (o.dir ?? -20) * D, ord = o.order || 'down';
    const passes = [{ b: B, step: B * 0.6, len: o.len || 2.1, edges: false, th0: 0, th1: o.detail === false ? 1 : 0.62 }];
    if (o.detail !== false) passes.push({ b: B * 0.48, step: B * 0.36, len: 1.7, edges: true, th0: 0.5, th1: 1 });
    passes.forEach((ps, pi) => {
      for (let y = ps.step / 2; y < H; y += ps.step) for (let x = ps.step / 2; x < W; x += ps.step) {
        const jx = x + (R() - 0.5) * ps.step * 0.9, jy = y + (R() - 0.5) * ps.step * 0.9, c = at(jx, jy); if (c[3] < 110) continue;
        const l0 = lum(jx, jy), lx1 = lum(jx + 4, jy), lx0 = lum(jx - 4, jy), ly1 = lum(jx, jy + 4), ly0 = lum(jx, jy - 4);
        const gx = (lx1 < 0 || lx0 < 0) ? 0 : lx1 - lx0, gy = (ly1 < 0 || ly0 < 0) ? 0 : ly1 - ly0, mag = Math.hypot(gx, gy), edge = mag > 14 || lx1 < 0 || lx0 < 0 || ly1 < 0 || ly0 < 0;
        if (ps.edges && !edge && R() > 0.12) continue;
        const a = mag > 14 ? Math.atan2(gy, gx) + Math.PI / 2 : flow + nz(jx * 0.004 + jy * 0.003 + pi * 5) * (o.swirl || 0.7) + nz(jx * 0.013 - jy * 0.011 + 40) * (o.swirl || 0.7) * 0.5;
        const j = (R() - 0.5) * 26, hj = (R() - 0.5) * 18;
        const col = [cl(c[0] + j + hj, 0, 255), cl(c[1] + j, 0, 255), cl(c[2] + j - hj, 0, 255)];
        let dd; if (ord === 'up') dd = 1 - jy / H; else if (ord === 'left') dd = jx / W; else if (ord === 'radial') dd = Math.hypot(jx - W / 2, jy - H / 2) / (Math.hypot(W, H) / 2); else if (ord === 'random') dd = R(); else dd = jy / H;
        dd = cl(dd * 0.8 + R() * 0.2);
        const lenK = edge && ps.edges ? 0.8 : 1;
        out.push({ x: jx, y: jy, a, L: ps.b * ps.len * lenK * (0.6 + R() * 0.8), w: ps.b * (0.65 + R() * 0.6), col: `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`,
          lt: `rgba(${Math.min(255, col[0] + 60) | 0},${Math.min(255, col[1] + 55) | 0},${Math.min(255, col[2] + 45) | 0},0.55)`, dk: `rgba(${col[0] * 0.55 | 0},${col[1] * 0.5 | 0},${col[2] * 0.5 | 0},0.32)`,
          th: lp(ps.th0, ps.th1, dd), bend: (R() - 0.5) * 0.5 });
      }
    });
    out.sort((p, q) => p.th - q.th);
    return out;
  }
  function stroke(c, s, k = 1) {
    const ca = Math.cos(s.a), sa = Math.sin(s.a), L = s.L * k, x0 = s.x - ca * s.L / 2, y0 = s.y - sa * s.L / 2, x1 = x0 + ca * L, y1 = y0 + sa * L;
    const mx = (x0 + x1) / 2 - sa * s.bend * L * 0.3, my = (y0 + y1) / 2 + ca * s.bend * L * 0.3, nx = -sa, ny = ca, w = s.w;
    c.lineCap = 'round';
    c.strokeStyle = s.col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
    const side = (ny < 0 ? 1 : -1);   // light comes from the top
    c.strokeStyle = s.lt; c.lineWidth = w > 22 ? w * 0.12 : w * 0.22; c.beginPath(); c.moveTo(x0 + nx * w * 0.28 * side, y0 + ny * w * 0.28 * side); c.quadraticCurveTo(mx + nx * w * 0.28 * side, my + ny * w * 0.28 * side, x1 + nx * w * 0.26 * side, y1 + ny * w * 0.26 * side); c.stroke();
    c.strokeStyle = s.dk; c.lineWidth = w * 0.16; c.beginPath(); c.moveTo(x0 - nx * w * 0.36 * side, y0 - ny * w * 0.36 * side); c.quadraticCurveTo(mx - nx * w * 0.36 * side, my - ny * w * 0.36 * side, x1 - nx * w * 0.34 * side, y1 - ny * w * 0.34 * side); c.stroke();
    c.lineWidth = Math.max(1, w * 0.07); c.beginPath(); c.moveTo(x0 + nx * w * 0.05, y0 + ny * w * 0.05); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
    if (w > 22) {   // big strokes: bristle streaks instead of a tube
      const nb = 3; for (let b = 0; b < nb; b++) { const off = ((b + 0.5) / nb - 0.5) * w * 0.8, sh = (b % 2) ? s.lt : s.dk; c.strokeStyle = sh; c.lineWidth = Math.max(1.5, w * 0.05); c.beginPath(); c.moveTo(x0 + nx * off + ca * w * 0.2, y0 + ny * off + sa * w * 0.2); c.quadraticCurveTo(mx + nx * off, my + ny * off, x1 + nx * off - ca * w * 0.15, y1 + ny * off - sa * w * 0.15); c.stroke(); }
    }
  }
  function bake(pc) { need(pc); if (pc.bmp) return pc.bmp; const pad = 40, cv = mk(pc.w + pad * 2, pc.h + pad * 2), g = cv.getContext('2d'); g.translate(pad, pad); for (const s of pc.strokes) stroke(g, s, 1); pc.bmp = cv; return cv; }
  // the brush that travels with the newest strokes
  NS.brushAt = (c, x, y, ang = -0.6, o = {}) => {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(24, 30, 160, 14, 0.05, 0, TAU); c.fill();
    c.fillStyle = o.paint || pal.ochre; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(14, -16, 46, -14); c.lineTo(46, 14); c.quadraticCurveTo(14, 16, 0, 4); c.closePath(); c.fill();
    c.fillStyle = '#c9c4bb'; c.fillRect(46, -15, 46, 30); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(46, -12, 46, 6);
    const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#8a3a1e'); g.addColorStop(0.5, '#c0602e'); g.addColorStop(1, '#5e2410'); c.fillStyle = g;
    c.beginPath(); c.moveTo(92, -12); c.lineTo(330, -7); c.quadraticCurveTo(342, 0, 330, 7); c.lineTo(92, 12); c.closePath(); c.fill();
    c.restore();
  };
  NS.paint = (c, pc, x, y, p, o = {}) => {
    if (!pc || p <= 0) return; need(pc); const s = o.s ?? 1;
    c.save(); c.translate(x, y); if (o.rot) { const px = (o.pivot || [pc.w / 2, pc.h / 2]); c.translate(px[0] * s, px[1] * s); c.rotate(o.rot * D); c.translate(-px[0] * s, -px[1] * s); } c.scale(s, s); c.globalAlpha *= o.a ?? 1;
    if (p >= 1) { c.drawImage(bake(pc), -40, -40); c.restore(); return; }
    let tip = null;
    for (const st of pc.strokes) { if (st.th > p) break; const k = cl((p - st.th) / 0.06); stroke(c, st, k); if (k < 1) tip = st; }
    c.restore();
    if (o.brush && tip) { const ca = Math.cos(tip.a), sa = Math.sin(tip.a); NS.brushAt(c, x + (tip.x + ca * tip.L * 0.4) * s, y + (tip.y + sa * tip.L * 0.4) * s, -0.75 + Math.sin(p * 40) * 0.15, { paint: tip.col }); }
  };
  NS.text = (key, str, o = {}) => {
    const size = o.size || 200, f = fontStr(o.font || 'Playfair Display', size, o.weight || 800, !!o.italic), w = Math.ceil(measureFont(str, f) + size * 0.5), h = Math.ceil(size * 1.35);
    return NS.picture(key, w, h, g => { g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, o.col2 || pal.cadmium); gr.addColorStop(1, o.col || pal.vermilion); g.fillStyle = gr; g.fillText(str, w / 2, h / 2 + size * 0.05); }, { brush: o.brush || 11, order: o.order || 'left', detail: true });
  };
  // backdrops cover the whole screen: in scene space that is x -80..1160, y -270..1930 (the scene is drawn at 0.88 around the bottom centre)
  NS.backdrop = (key, stops, o = {}) => NS.picture(key, 1240, 2200, g => {
    g.translate(80, 270); const H = 1920, gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([u, col]) => gr.addColorStop(u, col)); g.fillStyle = gr; g.fillRect(-80, -270, 1240, 2200);
    if (o.glow) { const [gx, gy, r, col] = o.glow, rg = g.createRadialGradient(gx, gy, 0, gx, gy, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(-80, -270, 1240, 2200); }
    if (o.draw) o.draw(g);
  }, { brush: o.brush || 28, detail: false, len: 2.5, swirl: o.swirl || 1.2, order: o.order || 'down', dir: o.dir ?? -15 });
  NS.paintBackdrop = (c, pc, p, o = {}) => NS.paint(c, pc, -80, -270, p, o);
  // ── ready motifs (drawn with gradients for light and shade) ──
  const lg = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([u, c]) => gr.addColorStop(u, c)); return gr; };
  const rg = (g, x, y, r0, r1, st, ox = 0, oy = 0) => { const gr = g.createRadialGradient(x + ox, y + oy, r0, x, y, r1); st.forEach(([u, c]) => gr.addColorStop(u, c)); return gr; };
  const blob = (g, x, y, rx, ry, fill) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
  const MOTIFS = {
    sun: [300, 300, (g, o) => { blob(g, 150, 150, 148, 148, rg(g, 150, 150, 10, 150, [[0, '#fff3c0'], [0.45, pal.cadmium], [1, 'rgba(242,140,40,0)']])); blob(g, 150, 150, 80, 80, rg(g, 150, 150, 5, 80, [[0, '#fffbe6'], [1, pal.cadmium]])); }, { brush: 16 }],
    moon: [260, 260, (g, o) => { blob(g, 130, 130, 128, 128, rg(g, 130, 130, 10, 128, [[0, 'rgba(240,235,200,0.9)'], [1, 'rgba(240,235,200,0)']])); blob(g, 130, 130, 70, 70, rg(g, 130, 130, 5, 70, [[0, '#fbf6d8'], [1, '#d9cf9e']], -20, -20)); }, { brush: 14 }],
    cloud: [420, 220, (g, o) => { [[110, 140, 90, 60], [210, 100, 110, 80], [310, 140, 90, 60], [210, 160, 170, 50]].forEach(([x, y, rx, ry]) => blob(g, x, y, rx, ry, lg(g, 0, y - ry, 0, y + ry, [[0, o.col || '#fbf3e4'], [1, o.shade || '#c9b9b0']]))); }, { brush: 18 }],
    hills: [1080, 520, (g, o) => { const cols = o.cols || [pal.sap, pal.olive, pal.viridian]; cols.forEach((col, i) => { g.fillStyle = lg(g, 0, 60 + i * 140, 0, 520, [[0, col], [1, pal.umber]]); g.beginPath(); g.moveTo(0, 520); for (let x = 0; x <= 1080; x += 30) g.lineTo(x, 80 + i * 130 + Math.sin(x * 0.006 + i * 1.7) * 60 + Math.sin(x * 0.017 + i) * 20); g.lineTo(1080, 520); g.closePath(); g.fill(); }); }, { brush: 26, dir: 0 }],
    sea: [1080, 520, (g, o) => { g.fillStyle = lg(g, 0, 0, 0, 520, [[0, o.top || pal.cerulean], [1, o.bottom || pal.ultramarine]]); g.fillRect(0, 0, 1080, 520); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 8; for (let i = 0; i < 9; i++) { const y = 40 + i * 55; g.beginPath(); for (let x = 0; x <= 1080; x += 20) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 8); g.stroke(); } }, { brush: 22, dir: 0 }],
    tree: [420, 620, (g, o) => { g.fillStyle = lg(g, 180, 0, 240, 0, [[0, '#5a3a22'], [1, '#2c1a10']]); g.beginPath(); g.moveTo(185, 620); g.lineTo(195, 340); g.lineTo(225, 340); g.lineTo(240, 620); g.closePath(); g.fill(); [[210, 230, 190, 170], [120, 330, 110, 90], [300, 330, 110, 90]].forEach(([x, y, rx, ry]) => blob(g, x, y, rx, ry, rg(g, x, y, 10, Math.max(rx, ry), [[0, o.light || '#9cc34a'], [1, o.col || '#2f5a22']], -rx * 0.35, -ry * 0.4))); }, { brush: 18 }],
    cypress: [180, 640, (g, o) => { g.fillStyle = lg(g, 30, 0, 150, 0, [[0, '#3e6b2a'], [1, '#15301a']]); g.beginPath(); g.moveTo(90, 0); g.bezierCurveTo(170, 160, 170, 480, 110, 640); g.lineTo(70, 640); g.bezierCurveTo(10, 480, 10, 160, 90, 0); g.fill(); }, { brush: 14, dir: -80 }],
    house: [420, 420, (g, o) => { g.fillStyle = lg(g, 40, 0, 380, 0, [[0, o.wall || '#efd9a8'], [1, '#b98f5a']]); g.fillRect(50, 170, 320, 250); g.fillStyle = lg(g, 0, 40, 0, 190, [[0, o.roof || pal.vermilion], [1, '#7a2416']]); g.beginPath(); g.moveTo(20, 190); g.lineTo(210, 30); g.lineTo(400, 190); g.closePath(); g.fill(); g.fillStyle = '#3b2618'; g.fillRect(180, 300, 70, 120); g.fillStyle = o.win || '#f6c64a'; g.fillRect(90, 230, 60, 60); g.fillRect(280, 230, 60, 60); }, { brush: 16 }],
    boat: [480, 380, (g, o) => { g.fillStyle = lg(g, 0, 250, 0, 360, [[0, o.hull || '#8a4a2a'], [1, '#3a1d10']]); g.beginPath(); g.moveTo(10, 250); g.lineTo(470, 250); g.lineTo(400, 360); g.lineTo(70, 360); g.closePath(); g.fill(); g.fillStyle = '#3b2618'; g.fillRect(232, 20, 12, 232); g.fillStyle = lg(g, 100, 0, 400, 0, [[0, o.sail || '#fbf3e4'], [1, '#c9b49a']]); g.beginPath(); g.moveTo(248, 30); g.lineTo(420, 230); g.lineTo(248, 230); g.closePath(); g.fill(); g.beginPath(); g.moveTo(228, 50); g.lineTo(80, 230); g.lineTo(228, 230); g.closePath(); g.fillStyle = lg(g, 80, 0, 228, 0, [[0, o.sail2 || pal.vermilion], [1, '#8a2a18']]); g.fill(); }, { brush: 15 }],
    person: [240, 560, (g, o) => { g.fillStyle = lg(g, 30, 0, 210, 0, [[0, o.coat || pal.ultramarine], [1, '#10163c']]); g.beginPath(); g.moveTo(70, 160); g.lineTo(170, 160); g.lineTo(210, 540); g.lineTo(30, 540); g.closePath(); g.fill(); blob(g, 120, 100, 52, 62, rg(g, 120, 100, 4, 62, [[0, '#f4c9a4'], [1, o.skin || '#b97a54']], -18, -20)); g.fillStyle = o.hair || '#3b2618'; g.beginPath(); g.ellipse(120, 70, 56, 36, 0, Math.PI, TAU); g.fill(); g.fillStyle = o.hat || 'rgba(0,0,0,0)'; g.fillRect(52, 34, 136, 16); }, { brush: 13 }],
    vase: [300, 460, (g, o) => { g.fillStyle = lg(g, 60, 0, 240, 0, [[0, '#7fb0c8'], [0.4, '#d8ecf2'], [1, '#2f5a76']]); g.beginPath(); g.moveTo(110, 220); g.bezierCurveTo(30, 300, 50, 440, 150, 450); g.bezierCurveTo(250, 440, 270, 300, 190, 220); g.closePath(); g.fill();
      if (o.flowers !== false) { g.strokeStyle = '#3e6b2a'; g.lineWidth = 8; [[150, 40], [70, 80], [230, 70], [110, 120], [200, 140]].forEach(([x, y]) => { g.beginPath(); g.moveTo(150, 230); g.quadraticCurveTo((150 + x) / 2, 180, x, y); g.stroke(); }); [[150, 40, pal.cadmium], [70, 80, pal.vermilion], [230, 70, pal.cadmium], [110, 120, '#f2e8cf'], [200, 140, pal.vermilion]].forEach(([x, y, col]) => blob(g, x, y, 38, 34, rg(g, x, y, 2, 38, [[0, '#fff6d0'], [1, col]], -10, -10))); } }, { brush: 13 }],
    fruit: [520, 340, (g, o) => { g.fillStyle = lg(g, 0, 200, 0, 340, [[0, '#e8dcc4'], [1, '#7a6a52']]); g.beginPath(); g.ellipse(260, 250, 250, 80, 0, 0, Math.PI); g.fill(); [[150, 190, pal.vermilion], [270, 160, pal.cadmium], [380, 195, pal.sap], [210, 220, pal.crimson], [330, 225, pal.ochre]].forEach(([x, y, col]) => blob(g, x, y, 72, 66, rg(g, x, y, 3, 72, [[0, '#fff1d0'], [0.35, col], [1, pal.umber]], -24, -26))); }, { brush: 14 }],
    cup: [300, 300, (g, o) => { g.fillStyle = lg(g, 50, 0, 250, 0, [[0, '#f5efe2'], [1, '#a59c8c']]); g.beginPath(); g.moveTo(50, 120); g.lineTo(230, 120); g.bezierCurveTo(230, 260, 200, 290, 140, 290); g.bezierCurveTo(80, 290, 50, 260, 50, 120); g.fill(); g.strokeStyle = '#a59c8c'; g.lineWidth = 18; g.beginPath(); g.arc(240, 180, 40, -1.2, 1.2); g.stroke(); blob(g, 140, 124, 90, 16, '#4a2a16'); g.strokeStyle = 'rgba(240,235,225,0.8)'; g.lineWidth = 10; [100, 150, 190].forEach((x, i) => { g.beginPath(); g.moveTo(x, 100); g.bezierCurveTo(x - 30, 70, x + 30, 40, x, 10); g.stroke(); }); }, { brush: 12 }],
    heart: [300, 280, (g, o) => { g.fillStyle = rg(g, 150, 130, 5, 160, [[0, '#ff9a7a'], [0.5, o.col || pal.vermilion], [1, pal.crimson]], -40, -40); g.beginPath(); g.moveTo(150, 270); g.bezierCurveTo(-30, 140, 40, -20, 150, 70); g.bezierCurveTo(260, -20, 330, 140, 150, 270); g.fill(); }, { brush: 14 }],
    field: [1080, 420, (g, o) => { g.fillStyle = lg(g, 0, 0, 0, 420, [[0, '#f0c64a'], [1, '#9a6a1e']]); g.fillRect(0, 0, 1080, 420); g.strokeStyle = 'rgba(255,240,180,0.7)'; g.lineWidth = 6; for (let i = 0; i < 70; i++) { const x = hs(i) * 1080, y = 40 + hs(i + 3) * 380; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y - 40); g.stroke(); } }, { brush: 20, dir: -75 }],
    bottle: [180, 460, (g, o) => { g.fillStyle = lg(g, 20, 0, 160, 0, [[0, o.col || '#2f5a3a'], [0.35, '#8ab89a'], [1, '#0f2416']]); g.beginPath(); g.moveTo(70, 0); g.lineTo(110, 0); g.lineTo(110, 120); g.bezierCurveTo(170, 160, 170, 200, 170, 240); g.lineTo(170, 450); g.lineTo(10, 450); g.lineTo(10, 240); g.bezierCurveTo(10, 200, 10, 160, 70, 120); g.closePath(); g.fill(); g.fillStyle = '#efe2c4'; g.fillRect(14, 260, 152, 110); }, { brush: 12 }],
  };
  NS.motif = (name, o = {}) => { const m = MOTIFS[name]; if (!m) return null; const k = o.k ?? 1, key = 'm:' + name + ':' + JSON.stringify(o); return NS.picture(key, Math.round(m[0] * k), Math.round(m[1] * k), g => { g.scale(k, k); m[2](g, o); }, Object.assign({}, m[3], { brush: (o.brush || m[3].brush) * k, order: o.order })); };
  // ── background: linen + toned ground ──
  const BGS = {};
  function canvasBg(tone) {
    if (BGS[tone]) return BGS[tone]; const cv = mk(1080, 1920), g = cv.getContext('2d'), R = prng(4);
    const base = { sienna: '#a8714a', grey: '#8f877a', ochre: '#bf9a5a', light: '#e9dcc0' }[tone] || '#a8714a';
    g.fillStyle = base; g.fillRect(0, 0, 1080, 1920);
    for (let y = 0; y < 1920; y += 3) { g.fillStyle = `rgba(255,240,220,${0.04 + R() * 0.05})`; g.fillRect(0, y, 1080, 1); }
    for (let x = 0; x < 1080; x += 3) { g.fillStyle = `rgba(40,20,10,${0.04 + R() * 0.05})`; g.fillRect(x, 0, 1, 1920); }
    for (let i = 0; i < 160; i++) { const x = R() * 1080, y = R() * 1920, L = 60 + R() * 220, a = -0.4 + (R() - 0.5) * 0.5; g.strokeStyle = `rgba(${R() < 0.5 ? '60,30,15' : '240,215,180'},${0.05 + R() * 0.07})`; g.lineWidth = 20 + R() * 40; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    BGS[tone] = cv; return cv;
  }
  NS.bg = { canvas: (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(canvasBg(o.tone || 'sienna'), 0, 0); c.restore(); } };
  let FR = null;
  function frameCanvas() {
    if (FR) return FR; const cv = mk(1080, 1920), g = cv.getContext('2d'), m = 30;
    g.fillStyle = lg(g, 0, 0, 1080, 1920, [[0, '#e9c46a'], [0.3, '#9c6b22'], [0.55, '#f2d48a'], [0.8, '#7a4f16'], [1, '#d9ae52']]);
    g.beginPath(); g.rect(0, 0, 1080, 1920); g.rect(m, m, 1080 - 2 * m, 1920 - 2 * m); g.fill('evenodd');
    g.strokeStyle = 'rgba(60,35,10,0.9)'; g.lineWidth = 4; g.strokeRect(m, m, 1080 - 2 * m, 1920 - 2 * m); g.strokeStyle = 'rgba(255,240,190,0.7)'; g.lineWidth = 2; g.strokeRect(10, 10, 1060, 1900); g.strokeRect(m - 8, m - 8, 1080 - 2 * m + 16, 1920 - 2 * m + 16);
    const sh = g.createLinearGradient(0, m, 0, m + 40); sh.addColorStop(0, 'rgba(0,0,0,0.45)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(m, m, 1080 - 2 * m, 40);
    const sl = g.createLinearGradient(m, 0, m + 30, 0); sl.addColorStop(0, 'rgba(0,0,0,0.35)'); sl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sl; g.fillRect(m, m, 30, 1920 - 2 * m);
    FR = cv; return cv;
  }
  NS.frame = (c, t) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(frameCanvas(), 0, 0); c.restore(); };
  // ── transition: three huge brush strokes sweep across, then are wiped off ──
  const WIPES = [];
  NS.swipeAt = (tc, o = {}) => { WIPES.push({ tc, d: o.dur || 0.32, out: o.out || 0.38, cols: o.cols || [pal.ochre, pal.ultramarine, pal.vermilion] }); try { cue(tc - (o.dur || 0.32), 'swoosh', -4); } catch (e) {} };
  NS.overlay = (c, t) => {
    for (const w of WIPES) {
      if (t < w.tc - w.d || t > w.tc + w.out) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const u = t < w.tc ? cl(((t - (w.tc - w.d)) / w.d) * 1.5 - i * 0.22) : 1, v = t >= w.tc ? cl(((t - w.tc) / w.out) * 1.5 - i * 0.2) : 0; if (u <= 0 || v >= 1) continue;
        const y = 300 + i * 680, x0 = -300, x1 = 1380, xa = lp(x0, x1, v), xb = lp(x0, x1, eo(u)), col = hex(w.cols[i % w.cols.length]);
        for (let b = 0; b < 12; b++) { const off = (b - 5.5) * 64, jj = (hs(b + i * 13) - 0.5) * 40, ex = (hs(b * 7 + i) - 0.5) * 160, ya = y + off - 120 + (xa / 1080) * 240, yb = y + off - 120 + ((xb + ex) / 1080) * 240; c.strokeStyle = `rgb(${cl(col[0] + jj, 0, 255) | 0},${cl(col[1] + jj, 0, 255) | 0},${cl(col[2] + jj, 0, 255) | 0})`; c.lineWidth = 84; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb + ex, yb); c.stroke();
          for (let q = 0; q < 5; q++) { const o2 = (hs(b * 31 + q + i * 5) - 0.5) * 70, lt = q % 2; c.strokeStyle = lt ? 'rgba(255,245,220,0.22)' : 'rgba(30,15,5,0.2)'; c.lineWidth = 3 + hs(q + b) * 5; c.beginPath(); c.moveTo(xa, ya + o2); c.lineTo(xb + ex - hs(q * 3 + b) * 120, yb + o2); c.stroke(); } }
      }
      c.restore();
    }
  };
  // ── captions: a band of dark paint brushed across the top, the line written over it ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 82, maxW: 820, y1: 350, y2: [300, 396], lead: 0.2, col: pal.ivory, em: pal.cadmium, maxWords: 5, space: 0.26, band: [228, 448] };
  let PH = null;
  const capF = fs => fontStr('Playfair Display', fs, 700, true);
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs) => measureFont(s, capF(fs)) * 1.02));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.35);
  function band(c, p, t, lines) {
    const [y0, y1] = CAPS.band, n = 7, hgt = (y1 - y0) / n; c.save(); c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const y = y0 + hgt * (i + 0.5) + (hs(i + p.n * 7) - 0.5) * 8, xs = 70 + hs(i * 3 + p.n) * 50, xe = 1010 - hs(i * 5 + p.n) * 50, k = eo(cl((t - p.show) / 0.22 - i * 0.04)); if (k <= 0) continue;
      const v = (hs(i * 11 + p.n) - 0.5) * 14; c.strokeStyle = `rgba(${48 + v | 0},${31 + v | 0},${20 + v * 0.6 | 0},0.94)`; c.lineWidth = hgt * 1.45; c.beginPath(); c.moveTo(xs, y); c.lineTo(lp(xs, xe, k), y + Math.sin(i) * 4); c.stroke();
      c.strokeStyle = 'rgba(255,230,190,0.07)'; c.lineWidth = hgt * 0.25; c.beginPath(); c.moveTo(xs, y - hgt * 0.4); c.lineTo(lp(xs, xe, k), y - hgt * 0.4); c.stroke();
    }
    c.restore();
  }
  function drawPhrase(c, p, t) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2;
    band(c, p, t);
    const lw_ = p.lines.map(Ln => Ln.reduce((a, i) => a + measureFont(cleanCap(ws[i].w), capF(p.fs)) * 1.02, 0) + p.sp * (Ln.length - 1));
    p.lines.forEach((Ln, li) => {
      let xx = 540 - lw_[li] / 2; const y = ys[li];
      Ln.forEach(i => {
        const wd = measureFont(cleanCap(ws[i].w), capF(p.fs)) * 1.02, ta = Math.max(p.show + 0.1, ws[i].s - CAPS.lead), pr = ta <= 0.12 && p.show <= 0.001 ? 1 : cl((t - ta) / 0.18);
        if (pr > 0) { const em = p.em.includes(i), col = em ? (NS.capCol[i] || CAPS.em) : CAPS.col; c.save(); c.font = capF(p.fs); c.textBaseline = 'alphabetic';
          c.beginPath(); c.rect(xx - 10, y - p.fs * 1.1, (wd + 20) * eo(pr), p.fs * 1.5); c.clip(); c.fillStyle = col; c.fillText(cleanCap(ws[i].w), xx, y); c.restore(); }
        xx += wd + p.sp;
      });
    });
  }
  NS.captions = (c, t, o = {}) => {
    if (o.frame !== false) NS.frame(c, t);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length) for (const p of NS.phrases()) { if (t >= p.show && t < p.end) drawPhrase(c, p, t); }
    c.restore();
    if (o.overlay !== false) NS.overlay(c, t);
  };
})();
