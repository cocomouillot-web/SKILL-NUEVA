/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ kinetic_kit.js · format "texto-cinetico" · KINETIC TYPOGRAPHY kit (window.KT) ═══════════════════════
// Only words: the voiceover itself, set huge, moving to the voice. Words slam in, collide and stack into justified posters, fall into piles,
// shrink into a tunnel and swap size on the stressed word. Three strong colours (ink black, bone white, acid yellow) that flip from page to
// page; condensed Anton for the words, Playfair italic for the small linking words. No pictures. Pure functions of t; draw on K.
//
// ── ONE CALL PER SCENE ── SC.name = KT.scene(i0, i1, o) builds a whole scene from the words i0..i1 (inclusive; use SENTENCES[i].i0/.i1
//    or clauses()): o: {mode 'stack'|'slam'|'pile'|'tunnel', pal 'ink'|'bone'|'acid', key [word indexes] (default: one key word by
//    KT.keyWord), t0 scene start, n '01' page number, lead 0.06 s, sfx true}. Every word appears when it is spoken.
//    'stack'  justified poster: 1-3 words per line, every line scaled to the full width; lines slide in from alternate sides and knock the
//             stack (collision jolt); the stack scrolls up when it overflows. Key words get a line of their own on a colour block.
//    'slam'   one word at a time, as big as it fits; the next one slams in and knocks the last one out; the two before it stay as small
//             outlines above. On a key word the whole page flips colour.
//    'pile'   words drop from the top and pile up from the bottom like bricks, slightly tilted; each landing bumps the pile.
//    'tunnel' each word arrives from in front of the camera and the older ones recede up into the distance, smaller and dimmer.
//    KT.auto(o) → [[name, tStart], ...] one scene per sentence with modes and palettes cycling (o: {modes, pals, prefix 'k'}), ready for
//    TIMELINE; the scenes are registered in SC. The fastest way to use the format: TIMELINE = () => KT.auto().
// ── PIECES (for hand-made scenes) ── KT.word(K, text, x, y, o: {size, font 'anton'|'serif'|'mono', col, block, blockCol, align, rot, s})
//    one word in screen coords (y = baseline) · KT.fit(text, width, o: {font, max}) → font size that fills width · KT.screen(K) inside
//    draw(): switch to screen coordinates (keeps camera shake) · KT.bg(K, t, pal) · KT.pals {ink, bone, acid}: {bg, fg, kb, kt} (kb/kt: key
//    block and key text) · KT.colors({black, bone, acid}) swaps the three colours for a brand.
// ── TRANSITION ── KT.cutAt(tCut, o: {pal, dur 0.22, out 0.3}) at load time: three diagonal colour slabs sweep across and uncover the next
//    page. KT.auto() sets one per cut. Drawn by KT.top. Cues its own sound.
// ── TOP ── KT.top(K, t) in every scene's top(): the transition and a small page number. No separate captions (the words ARE the picture):
//    reel.json "captions": false. KT.keyWord(i0, i1). KT.capEm = {wordIdx: true|false} forces key words everywhere.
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
  const NS = window.KT = {};
  const COL = { black: '#0e0e0e', bone: '#f1ede2', acid: '#d9ff2b' };
  const mkPals = () => ({
    ink: { bg: COL.black, fg: COL.bone, kb: COL.acid, kt: COL.black, dim: 'rgba(241,237,226,0.22)' },
    bone: { bg: COL.bone, fg: COL.black, kb: COL.black, kt: COL.acid, dim: 'rgba(14,14,14,0.16)' },
    acid: { bg: COL.acid, fg: COL.black, kb: COL.black, kt: COL.bone, dim: 'rgba(14,14,14,0.2)' },
  });
  NS.pals = mkPals();
  NS.colors = o => { Object.assign(COL, o || {}); NS.pals = mkPals(); };
  hookFonts('__ktfonts', ['400 100px "Anton"', 'italic 400 100px "Playfair Display"', 'italic 700 100px "Playfair Display"', '600 100px "IBM Plex Mono"']);
  NS.keyWord = keyWord; NS.lp = lp; NS.cl = cl; NS.draw = drawP;
  NS.capEm = NS.capEm || {};
  const SS = typeof SAFE_S !== 'undefined' ? SAFE_S : 0.88;
  NS.screen = K => { K.translate(540, 1920); K.scale(1 / SS, 1 / SS); K.translate(-540, -1920); };
  const FONTS = { anton: s => fontStr('Anton', s, 400), serif: s => fontStr('Playfair Display', s, 700, true), mono: s => fontStr('IBM Plex Mono', s, 600) };
  const CAP = { anton: 0.735, serif: 0.62, mono: 0.62 };   // cap height / font size
  const up = s => s.toLocaleUpperCase('pt-BR');
  const txt = (i, font) => { let w = cleanCap(WORDS[i].w).replace(/[.,;:]+$/, ''); return font === 'serif' ? w.toLowerCase() : up(w); };
  NS.fit = (text, width, o = {}) => { const f = FONTS[o.font || 'anton']; return Math.min(o.max || 900, width / Math.max(1, measureFont(text, f(100))) * 100); };
  NS.word = (K, text, x, y, o = {}) => {
    const fn = o.font || 'anton', fs = o.size || 200, f = FONTS[fn](fs), w = measureFont(text, f), ch = fs * CAP[fn];
    K.save(); K.translate(x, y); if (o.rot) K.rotate(o.rot * D); if (o.s != null && o.s !== 1) { const sx = o.sx ?? o.s, sy = o.sy ?? o.s; K.translate(0, -ch / 2); K.scale(sx, sy); K.translate(0, ch / 2); }
    const ax = o.align === 'left' ? 0 : o.align === 'right' ? -w : -w / 2;
    if (o.block) { const px = fs * 0.08, pt = /[ÁÀÂÃÉÊÍÓÔÕÚÇÑÜ]/.test(text) ? fs * 0.24 : fs * 0.09, pb = fs * 0.09; K.fillStyle = o.blockCol; K.fillRect(ax - px, -ch - pt, w + px * 2, ch + pt + pb); }
    K.font = f; K.textBaseline = 'alphabetic';
    if (o.outline) { K.strokeStyle = o.col; K.lineWidth = Math.max(2, fs * 0.018); K.strokeText(text, ax, 0); }
    else { K.fillStyle = o.col; K.fillText(text, ax, 0); }
    K.restore(); return w;
  };
  // ── background: flat colour + fine grain ──
  let GR = null;
  const grain = () => { if (GR) return GR; GR = mk(256, 256); const g = GR.getContext('2d'), R = prng(13), im = g.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = R() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 14; } g.putImageData(im, 0, 0); return GR; };
  NS.bg = (K, t, pal) => { const P = typeof pal === 'string' ? NS.pals[pal] : pal; K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.fillStyle = P.bg; K.fillRect(0, 0, 1080, 1920); K.globalCompositeOperation = 'overlay'; K.fillStyle = K.createPattern(grain(), 'repeat'); K.translate((t * 37) % 256 | 0, (t * 53) % 256 | 0); K.fillRect(-256, -256, 1600, 2400); K.restore(); };
  // ── words of a range ──
  const isKey = (i, keys) => NS.capEm[i] === true || (NS.capEm[i] !== false && keys.includes(i));
  const weak = i => { const c = cleanW(WORDS[i].w).toLowerCase(); return c.length <= 3 && WEAKW.has(c); };
  const T0 = (i, lead) => Math.max(0, WORDS[i].s - lead);
  // ═════ stack: justified poster ═════
  function layoutStack(i0, i1, keys) {
    const lines = []; let cur = [];
    const push = () => { if (cur.length) lines.push(cur); cur = []; };
    for (let i = i0; i <= i1; i++) {
      if (isKey(i, keys)) { push(); lines.push([i]); continue; }
      cur.push(i); const chars = cur.reduce((a, j) => a + txt(j).length, 0) + cur.length - 1;
      const nextWeak = i < i1 && weak(i + 1);
      if ((weak(i) && cur.length < 3 && i < i1) || (nextWeak && cur.length === 1 && chars < 6)) continue;
      if (chars >= 7 || cur.length >= 2) push();
    }
    push();
    const W = 940, out = [];
    let y = 0;
    lines.forEach((L, li) => {
      const key = L.length === 1 && isKey(L[0], keys), allWeak = L.every(weak), font = allWeak ? 'serif' : 'anton';
      const words = L.map(j => txt(j, font)), gap = 0.22;
      const meas = words.map(s => measureFont(s, FONTS[font](100))), tot = meas.reduce((a, b) => a + b, 0) + gap * 100 * (L.length - 1);
      let fs = W / tot * 100; fs = Math.min(fs, key ? 430 : allWeak ? 150 : 330);
      const ch = fs * CAP[font], acc = words.some(w => /[ÁÀÂÃÉÊÍÓÔÕÚÇÑÜ]/.test(w)) ? fs * (key ? 0.16 : 0.08) : 0, lh = ch + acc + (key ? fs * 0.26 : fs * 0.2);
      y += lh; const xs = []; let x = 540 - (tot * fs / 100) / 2; meas.forEach((m, k) => { xs.push(x); x += m * fs / 100 + gap * fs; });
      out.push({ ix: L, words, font, fs, key, base: y - (key ? fs * 0.13 : fs * 0.1), xs, h: lh, side: li % 2 ? 1 : -1 });
    });
    return { lines: out, H: y };
  }
  function drawStack(K, t, st, P, lead) {
    if (!st.L) st.L = layoutStack(st.i0, st.i1, st.keys);
    const { lines } = st.L, top = 300, avail = 1480;
    // scroll: keep the newest line in view
    let scroll = 0; for (const ln of lines) { const ta = T0(ln.ix[0], lead); if (t < ta) break; const need = ln.base + 30 - avail; if (need > scroll) scroll = lp(scroll, need, eio(cl((t - ta) / 0.3))); }
    let visH = 0; for (const ln of lines) { const ta = T0(ln.ix[0], lead); if (t < ta) break; visH = lp(visH, Math.min(avail, ln.base + 30), eio(cl((t - ta) / 0.3))); }
    const yoff = top + (avail - visH) / 2 - scroll;
    lines.forEach((ln, li) => {
      const ta = T0(ln.ix[0], lead); if (t < ta) return;
      const e = spr(t - ta, 2.6, 0.5), dx = (1 - e) * ln.side * 1150;
      // jolt when the next line hits
      const nx = lines[li + 1]; let jx = 0, jy = 0; if (nx) { const tn = T0(nx.ix[0], lead), d = t - tn - 0.12; if (d > 0 && d < 0.4) { jx = -nx.side * 26 * Math.sin(d * 30) * (1 - d / 0.4); jy = -6 * Math.sin(d * 20) * (1 - d / 0.4); } }
      const y = yoff + ln.base + jy;
      if (y < 120 || y - ln.fs > 1900) return;
      ln.ix.forEach((j, k) => {
        const tw = T0(j, lead); if (t < tw) return; const ew = k ? spr(t - tw, 3, 0.5) : 1;
        const sq = ln.key ? 1 + 0.25 * Math.max(0, 1 - (t - tw) / 0.18) : 1;
        NS.word(K, ln.words[k], ln.xs[k] + dx + jx, y, { size: ln.fs, font: ln.font, col: ln.key ? P.kt : P.fg, block: ln.key, blockCol: P.kb, align: 'left', s: sq * (k ? lp(0.4, 1, ew) : 1) });
      });
    });
  }
  // ═════ slam: one word at a time ═════
  function drawSlam(K, t, st, P, lead) {
    let cur = -1; for (let i = st.i0; i <= st.i1; i++) if (t >= T0(i, lead)) cur = i;
    if (cur < 0) return;
    const keyOn = isKey(cur, st.keys), Pk = keyOn ? { fg: P.kt, bg: P.kb } : { fg: P.fg, bg: P.bg };
    if (keyOn) { K.save(); K.setTransform(1, 0, 0, 1, 0, 0); const k = cl((t - T0(cur, lead)) / 0.08); K.fillStyle = Pk.bg; K.fillRect(0, 960 - 960 * k, 1080, 1920 * k); K.restore(); }
    // ghosts: the two words before, small outlines above
    for (let g = 1; g <= 2; g++) { const j = cur - g; if (j < st.i0) break; const s = txt(j), fs = Math.min(150, NS.fit(s, 700)); NS.word(K, s, 540, 760 - (g - 1) * 170, { size: fs, col: keyOn ? Pk.fg : P.fg, outline: true }); }
    // the one before flies out
    const prev = cur - 1; if (prev >= st.i0) { const d = t - T0(cur, lead); if (d < 0.18) { const s = txt(prev), fs = Math.min(520, NS.fit(s, 960)), u = eo(d / 0.18); K.save(); K.globalAlpha = 1 - u; NS.word(K, s, 540 - u * 300, 1240 - u * 500, { size: fs, col: keyOn ? Pk.fg : P.fg, rot: -u * 18, s: 1 - u * 0.5 }); K.restore(); } }
    const s = txt(cur), fs = Math.min(keyOn ? 600 : 500, NS.fit(s, keyOn ? 1000 : 960)), d = t - T0(cur, lead), e = spr(d, 3.2, 0.42);
    const sc = lp(1.7, 1, e) * (1 + 0.012 * Math.sin(t * 5 + cur));
    NS.word(K, s, 540, 1240 + fs * CAP.anton / 2 - 140, { size: fs, col: Pk.fg, s: sc });
    // counter bar under the word: how far through the sentence
    const n = st.i1 - st.i0 + 1, k = cur - st.i0 + 1; K.save(); K.fillStyle = Pk.fg; for (let i = 0; i < n; i++) { K.globalAlpha = i < k ? 1 : 0.25; K.fillRect(540 - n * 22 + i * 44, 1560, 30, 10); } K.restore();
  }
  // ═════ pile: words fall and stack up ═════
  function layoutPile(i0, i1, keys) {
    const R = prng(i0 * 31 + 7), out = []; let y = 1780;
    const groups = layoutStack(i0, i1, keys).lines;
    groups.forEach(g => {
      const key = g.key, font = g.font, s = g.ix.map(j => txt(j, font)).join(' '), wf = key ? 0.98 : font === 'serif' ? 0.5 : 0.62 + R() * 0.33;
      const fs = Math.min(key ? 360 : font === 'serif' ? 140 : 300, NS.fit(s, 940 * wf, { font })), w = measureFont(s, FONTS[font](fs)), ch = fs * CAP[font];
      const x = key ? 540 : cl(540 + (R() - 0.5) * (940 - w), 70 + w / 2, 1010 - w / 2), rot = key ? (R() - 0.5) * 3 : (R() - 0.5) * 8;
      const acc = /[ÁÀÂÃÉÊÍÓÔÕÚÇÑÜ]/.test(s) ? fs * 0.16 : 0; out.push({ i: g.ix[0], ix: g.ix, s, font, fs, key, x, y, rot, h: ch + fs * 0.24 + acc }); y -= ch + acc + fs * (key ? 0.36 : 0.26);
    });
    return out;
  }
  function drawPile(K, t, st, P, lead) {
    if (!st.L) st.L = layoutPile(st.i0, st.i1, st.keys);
    const L = st.L; let shift = 0;
    for (const b of L) { const ta = T0(b.i, lead) + 0.22; if (t < ta) break; const need = 380 - (b.y - b.h); if (need > shift) shift = lp(shift, need, eio(cl((t - ta) / 0.35))); }
    L.forEach((b, k) => {
      const ta = T0(b.i, lead); if (t < ta) return; const d = t - ta, fall = 0.24;
      let y = b.y + shift; if (d < fall) y = lp(-200, y, (d / fall) * (d / fall)); else y += -Math.abs(Math.sin((d - fall) * 18)) * 22 * Math.exp(-(d - fall) * 9);
      // bump from later landings
      let bump = 0; for (let m = k + 1; m < L.length; m++) { const dl = t - T0(L[m].i, lead) - fall; if (dl > 0 && dl < 0.3) bump += 8 * Math.sin(dl * 25) * (1 - dl / 0.3); }
      const sq = d >= fall && d < fall + 0.12 ? 1 - 0.18 * Math.sin((d - fall) / 0.12 * Math.PI) : 1;
      NS.word(K, b.s, b.x, y + bump, { size: b.fs, font: b.font, col: b.key ? P.kt : P.fg, block: b.key, blockCol: P.kb, rot: b.rot, sx: 1 / Math.sqrt(sq), sy: sq, s: 1 });
    });
  }
  // ═════ tunnel: words recede into depth ═════
  function drawTunnel(K, t, st, P, lead) {
    let cur = -1; for (let i = st.i0; i <= st.i1; i++) if (t >= T0(i, lead)) cur = i;
    if (cur < 0) return;
    for (let j = Math.max(st.i0, cur - 6); j <= cur; j++) {
      const age = cur - j, tj = T0(j, lead), tn = j < cur ? T0(j + 1, lead) : 1e9, back = age + (j < cur ? 0 : 0) - (j < cur ? 1 - eo(cl((t - tn) / 0.25)) : 0);
      const key = isKey(j, st.keys), s = txt(j), fs0 = Math.min(key ? 560 : 440, NS.fit(s, key ? 980 : 920));
      const zin = j === cur ? lp(3.2, 1, eo(cl((t - tj) / 0.22))) : 1, sc = Math.pow(0.56, Math.max(0, back)) * zin;
      const y = 1300 - (1 - Math.pow(0.56, Math.max(0, back))) * 1000;
      K.save(); K.globalAlpha = (j === cur ? cl((t - tj) / 0.1) : 1) * Math.max(0.12, 1 - back * 0.2);
      NS.word(K, s, 540, y + fs0 * CAP.anton * sc / 2, { size: fs0 * sc, col: key ? P.kt : P.fg, block: key, blockCol: P.kb });
      K.restore();
    }
    // vanishing rails
    K.save(); K.strokeStyle = P.dim; K.lineWidth = 3; [[-40, 1920], [1120, 1920], [-40, 1500], [1120, 1500]].forEach(([x, y]) => { K.beginPath(); K.moveTo(x, y); K.lineTo(540, 330); K.stroke(); }); K.restore();
  }
  const DRAW = { stack: drawStack, slam: drawSlam, pile: drawPile, tunnel: drawTunnel };
  // ═════ scenes ═════
  NS.scene = (i0, i1, o = {}) => {
    i0 = Math.max(0, i0); i1 = Math.min(WORDS.length - 1, i1);
    const mode = o.mode || 'stack', P = () => NS.pals[o.pal || 'ink'], lead = o.lead ?? 0.06;
    let keys = o.key; if (!keys) { const k = keyWord(i0, i1, 0); keys = k >= 0 && i1 > i0 ? [k] : []; }
    const st = { i0, i1, keys, L: null };
    if (o.sfx !== false && WORDS.length) { for (let i = i0; i <= i1; i++) { const tk = T0(i, lead); if (isKey(i, keys)) { cue(tk, mode === 'pile' ? 'land' : 'slam', -3); kick(tk + 0.03, 0.9, 0.5); } else if (mode === 'slam' || mode === 'pile') cue(tk, mode === 'pile' ? 'plop' : 'click', -12); } if (mode === 'stack') cue(T0(i0, lead), 'swoosh', -10); }
    return {
      noHeadline: () => true,
      back: (T, K, t) => NS.bg(K, t, P()),
      cam: o.cam || (t => ({ x: 0, y: 0, z: 1 })),
      draw(T, K, t) { if (!WORDS.length) return; K.save(); NS.screen(K); DRAW[mode](K, t, st, P(), lead); K.restore(); },
      top: (T, K, t) => NS.top(K, t, o.n, P()),
    };
  };
  let AUTO = null;
  NS.auto = (o = {}) => {
    if (AUTO) return AUTO;
    const modes = o.modes || ['stack', 'slam', 'pile', 'tunnel'], pals = o.pals || ['ink', 'acid', 'bone', 'ink'], pre = o.prefix || 'k';
    const S = SENTENCES.length ? SENTENCES : [{ i0: 0, i1: Math.max(0, WORDS.length - 1), s: 0 }];
    AUTO = S.map((s, i) => { const name = pre + i, t0 = i ? s.s - 0.08 : 0; SC[name] = NS.scene(s.i0, s.i1, { mode: modes[i % modes.length], pal: pals[i % pals.length], n: String(i + 1).padStart(2, '0') + ' / ' + String(S.length).padStart(2, '0') }); if (i) NS.cutAt(t0, { pal: pals[i % pals.length] }); return [name, t0]; });
    return AUTO;
  };
  // ═════ transition: three diagonal slabs ═════
  const CUTS = [];
  NS.cutAt = (tc, o = {}) => { CUTS.push({ tc, d: o.dur || 0.22, out: o.out || 0.3, pal: o.pal || 'ink' }); try { cue(tc - (o.dur || 0.22), 'swish', -6); } catch (e) {} };
  function overlay(K, t) {
    for (const c of CUTS) {
      if (t < c.tc - c.d || t > c.tc + c.out) continue;
      const P = NS.pals[c.pal], cols = [COL.acid, COL.black, P.bg].filter((v, i, a) => a.indexOf(v) === i);
      while (cols.length < 3) cols.unshift(cols[0] === COL.black ? COL.bone : COL.black);
      K.save(); K.setTransform(1, 0, 0, 1, 0, 0);
      cols.forEach((col, k) => {
        const lag = k * 0.05, u = t < c.tc ? eio(cl((t - (c.tc - c.d) - lag) / (c.d - 0.1))) : 1, v = t < c.tc ? 0 : eio(cl((t - c.tc - (2 - k) * 0.05) / (c.out - 0.1)));
        if (u <= 0 || v >= 1) return;
        const a = lp(-3100, 0, u) + v * 3100; K.fillStyle = col; K.beginPath(); K.moveTo(a - 1000, 1920); K.lineTo(a + 2080, 1920); K.lineTo(a + 3080, 0); K.lineTo(a, 0); K.closePath();
        K.fill();
      });
      K.restore();
    }
  }
  NS.top = (K, t, n, P) => {
    if (n && P) { K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.fillStyle = P.fg; K.globalAlpha = 0.55; K.font = FONTS.mono(26); K.textAlign = 'left'; K.fillText(n, 140, 1790); K.fillRect(140, 1806, 120, 3); K.restore(); }
    overlay(K, t);
  };
})();
