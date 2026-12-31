/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ revista_kit.js · format "graficos-revista" · ECONOMICS MAGAZINE CHARTS kit (window.GR) ═══════════════════════
// The data page of a business magazine: a masthead rule, a kicker, a big serif headline, a dek, and ONE elegant chart that
// draws itself on the words (hairline grid, lines that ink in, bars that rise, a pie with leader labels, annotations in
// italic), with a source line at the foot. Cuts are page turns. Pure functions of t. Nothing random. Draw on K.
//
// ── LOOK ── warm paper (#faf7f0), ink black #16181d, ONE red (#d4312b) for the series that matters, a deep blue (#1d4e7a)
//    and greys for the rest. Hairlines 1.5-2 px, no boxes, no shadows, no icons. Type: Playfair Display 800 (headlines,
//    big figures), Instrument Serif italic (annotations, the emphasised caption word), Inter 600/700 (axis labels, kicker).
//    Captions: Playfair 800 in ink, left aligned at the top, the key word in red Instrument Serif italic with a red underline.
//
// ── PAGE (screen space, back(T, K, t)) ──
//    GR.page(K, t, o)             paper + masthead (double rule, section name, issue, page number) + footer rule.
//                                 o: { section: 'FINANÇAS', issue: 'EDIÇÃO 48', page: 12, on: t0 (rules draw in) }
//    GR.turn(K, t, tCut, o)       TRANSITION in the outgoing scene's top(): the page slides off to the left with a soft shadow
//                                 in the 0.4 s before tCut, revealing a fresh page. o: { dur: 0.4 }
//
// ── TEXT (scene space) ──
//    GR.kicker(K, str, x, y, p, o)    red small-caps label with a short red bar.   GR.headline(K, str, x, y, size, p, o) serif
//                                 headline, wraps at o.maxW (900), lines rise out of a mask one after another. Returns height.
//    GR.dek(K, str, x, y, p, o)       subtitle in Inter 500 grey, wraps.   GR.source(K, str, x, y, p) "Fonte: ..." footnote.
//    GR.figure(K, str, x, y, size, p, o)  big serif number that counts up when str is a number (o: { prefix, suffix, dec, col, align })
//    GR.note(K, str, x, y, p, o)      italic annotation (Instrument Serif), o: { size: 40, col, align, maxW }
//    GR.callout(K, tx, ty, x, y, str, p, o)  hairline leader from a data point to an italic note, dot on the point.
//
// ── CHARTS (box = { x, y, w, h } in scene space; p = draw progress) ──
//    GR.frame(box, xr, yr)            → a chart frame: maps data to px. xr = [x0, x1], yr = [y0, y1]. f.X(v), f.Y(v).
//    GR.axes(K, f, p, o)              hairline grid + baseline + tick labels. o: { xTicks: [..], yTicks: [..], fx, fy (formatters),
//                                 yLabel: 'R$ mil', yRight: false (labels sit left, above each line) }
//    GR.line(K, f, pts, p, o)         series [[x, y], ...] inks in left→right (smooth). o: { col, lw: 5, dot: true (end dot), area: 0..1
//                                 (soft fill under), label, labelSide, dash }. Returns the head point.
//    GR.bars(K, f, items, p, o)       vertical bars [{ x, v, v2 (stacked top part), label, col, col2 }]; p may be i => progress.
//                                 o: { bw: 90, fmt, values: true }
//    GR.pie(K, cx, cy, r, parts, p, o) pie / donut [{ v, col, label }] sweeping in, labels outside with hairline leaders.
//                                 o: { hole: 0 (donut 0..0.8), start: -90, explode: index }
//    GR.band(K, f, x0, x1, p, o)      shaded period across the chart (o: { label, col })
//    GR.marker(K, f, x, y, p, o)      a highlighted data point (ring + dot + value label)
//
// ── CAPTIONS ── GR.captions(K, t) in every scene's top(): engine phrases (PHRASES / captions.emphasize / swaps respected),
//    screen y 190-420, words fade up as spoken. GR.capStyle = { y, x, size, maxW }, GR.capHide(t).
//    GR.pal palette · GR.say(key) kit words in the reel's language · GR.num(v, dec) number with the reel's separators.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const GR = window.GR = {};
  const D = Math.PI / 180, TWO = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const io = x => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  const pal = GR.pal = { paper: '#faf7f0', ink: '#16181d', red: '#d4312b', blue: '#1d4e7a', blueL: '#9cb7cf', grey: '#8d8a84', greyL: '#d9d4c9', hair: 'rgba(22,24,29,0.16)', redL: 'rgba(212,49,43,0.12)' };
  const PF = (s, w = 800) => `${w} ${s}px "Playfair Display", "Fallback", serif`;
  const IS = (s, it = true) => `${it ? 'italic ' : ''}400 ${s}px "Instrument Serif", "Fallback", serif`;
  const IN = (s, w = 600) => `${w} ${s}px "Inter", "Fallback", sans-serif`;
  GR.fonts = { PF, IS, IN };
  const WORDS_ = { pt: { source: 'Fonte', chart: 'GRÁFICO', page: 'PÁG.', edition: 'EDIÇÃO' }, es: { source: 'Fuente', chart: 'GRÁFICO', page: 'PÁG.', edition: 'EDICIÓN' }, en: { source: 'Source', chart: 'CHART', page: 'P.', edition: 'ISSUE' } };
  const langNow = () => { try { const l = String((typeof REEL !== 'undefined' && REEL.language) || 'pt').slice(0, 2); return WORDS_[l] ? l : 'en'; } catch (e) { return 'pt'; } };
  GR.say = k => (WORDS_[langNow()] || WORDS_.en)[k] || k;
  GR.num = (v, dec = 0) => { const s = Math.abs(v).toFixed(dec); const [a, b] = s.split('.'); const en = langNow() === 'en'; return (v < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.') + (b ? (en ? '.' : ',') + b : ''); };
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__gr) { const w = function (k, src) { if (k === '__grfonts') return Promise.all(['800 100px "Playfair Display"', '700 100px "Playfair Display"', 'italic 400 100px "Instrument Serif"', '400 100px "Instrument Serif"', '600 100px "Inter"', '700 100px "Inter"', '500 100px "Inter"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; w.__gr = true; window.loadImg = w; }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__grfonts')) ASSETS.push(['__grfonts', '']);
  } catch (e) { console.warn('revista_kit fonts: ' + e.message); }
  GR.prog = (t, t0, dur = 0.6, e) => { const x = cl((t - t0) / dur); return e ? e(x) : oc(x); };

  // ═════════════ page ═════════════
  GR.page = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = pal.paper; c.fillRect(0, 0, 1080, 1920);
    const u = o.on !== undefined ? oc(cl((t - o.on) / 0.6)) : 1;
    c.fillStyle = pal.ink; c.fillRect(70, 60, 940 * u, 3); c.fillRect(70, 68, 940 * u, 1.2);
    c.font = IN(20, 700); c.textAlign = 'left'; c.globalAlpha = u; if ('letterSpacing' in c) c.letterSpacing = '3px';
    c.fillText(o.section || 'ECONOMIA', 70, 100); c.textAlign = 'right'; c.fillStyle = pal.grey; c.fillText(`${o.issue || (GR.say('edition') + ' 01')}  ·  ${GR.say('page')} ${o.page || 1}`, 1010, 100);
    c.fillStyle = pal.hair; c.fillRect(70, 1850, 940 * u, 1.2); c.restore();
  };
  GR.turn = (c, t, tCut, o = {}) => {
    const dur = o.dur || 0.4, u = cl((t - (tCut - dur)) / dur); if (u <= 0 || t >= tCut) return;
    const e = io(u); if (!GR._tmp) { GR._tmp = document.createElement('canvas'); GR._tmp.width = 1080; GR._tmp.height = 1920; }
    const g = GR._tmp.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); g.drawImage(c.canvas, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = pal.paper; c.fillRect(0, 0, 1080, 1920);
    c.fillStyle = pal.ink; c.fillRect(70, 60, 940, 3); c.fillRect(70, 68, 940, 1.2);
    const x = -1120 * e; const sh = c.createLinearGradient(x + 1080, 0, x + 1180, 0); sh.addColorStop(0, `rgba(0,0,0,${0.22 * (1 - e * 0.5)})`); sh.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sh; c.fillRect(x + 1080, 0, 100, 1920);
    c.translate(x, 0); c.drawImage(GR._tmp, 0, 0); c.restore();
  };

  // ═════════════ text ═════════════
  function wrap(c, str, maxW) { const out = []; let cur = ''; for (const w of String(str).split(' ')) { const tst = cur ? cur + ' ' + w : w; if (c.measureText(tst).width > maxW && cur) { out.push(cur); cur = w; } else cur = tst; } out.push(cur); return out; }
  GR.kicker = (c, str, x, y, p = 1, o = {}) => { if (p <= 0) return; c.save(); c.fillStyle = pal.red; c.fillRect(x, y - 22, 46 * oc(p), 6); c.font = IN(o.size || 24, 700); if ('letterSpacing' in c) c.letterSpacing = '4px'; c.globalAlpha *= cl(p * 2 - 0.4); c.fillText(String(str).toUpperCase(), x + 62, y - 12); c.restore(); };
  GR.headline = (c, str, x, y, size, p = 1, o = {}) => {
    c.save(); c.font = PF(size, o.weight || 800); const lines = wrap(c, str, o.maxW || 900), lh = size * (o.lh || 1.06);
    lines.forEach((L, i) => { const q = oc(cl(p * (lines.length + 1) - i)); if (q <= 0) return; c.save(); c.beginPath(); c.rect(x - 10, y + i * lh - size * 0.95, 1100, lh + size * 0.1); c.clip(); c.fillStyle = o.col || pal.ink; c.fillText(L, x, y + i * lh + (1 - q) * size * 1.1); c.restore(); });
    c.restore(); return lines.length * lh;
  };
  GR.dek = (c, str, x, y, p = 1, o = {}) => { c.save(); c.font = IN(o.size || 34, 500); const lines = wrap(c, str, o.maxW || 880), lh = (o.size || 34) * 1.32; c.fillStyle = o.col || '#55534e'; lines.forEach((L, i) => { c.globalAlpha = cl(p * (lines.length + 1) - i); c.fillText(L, x, y + i * lh); }); c.restore(); return lines.length * lh; };
  GR.source = (c, str, x, y, p = 1) => { if (p <= 0) return; c.save(); c.globalAlpha *= cl(p); c.fillStyle = pal.hair; c.fillRect(x, y - 34, 900, 1.2); c.font = IN(22, 500); c.fillStyle = pal.grey; c.fillText(str, x, y); c.restore(); };
  GR.note = (c, str, x, y, p = 1, o = {}) => { if (p <= 0) return; c.save(); c.font = IS(o.size || 40); c.fillStyle = o.col || pal.ink; c.textAlign = o.align || 'left'; c.globalAlpha *= cl(p * 1.5); const lines = o.maxW ? wrap(c, str, o.maxW) : [str]; lines.forEach((L, i) => c.fillText(L, x, y + i * (o.size || 40) * 1.1 + (1 - oc(p)) * 14)); c.restore(); };
  GR.figure = (c, str, x, y, size, p = 1, o = {}) => {
    if (p <= 0) return 0; const n = typeof str === 'number' ? str : null, s = n !== null ? (o.prefix || '') + GR.num(n * oc(cl(p)), o.dec || 0) + (o.suffix || '') : str;
    c.save(); c.font = PF(size, 800); c.textAlign = o.align || 'left'; c.fillStyle = o.col || pal.ink; c.globalAlpha *= cl(p * 2); c.fillText(s, x, y); const w = c.measureText(s).width; c.restore(); return w;
  };
  GR.callout = (c, tx, ty, x, y, str, p = 1, o = {}) => {
    if (p <= 0) return; const u = oc(cl(p / 0.5)); c.save(); c.strokeStyle = o.col || pal.ink; c.lineWidth = 1.6; c.beginPath(); c.moveTo(tx, ty); const mx = lp(tx, x, u), my = lp(ty, y, u); c.lineTo(mx, my); c.stroke(); c.fillStyle = o.col || pal.ink; c.beginPath(); c.arc(tx, ty, 6, 0, TWO); c.fill(); c.restore();
    GR.note(c, str, x + (x >= tx ? 12 : -12), y + 12, cl((p - 0.45) / 0.55), { size: o.size || 40, align: x >= tx ? 'left' : 'right', col: o.col, maxW: o.maxW });
  };

  // ═════════════ charts ═════════════
  GR.frame = (box, xr, yr) => ({ box, xr, yr, X: v => box.x + (v - xr[0]) / (xr[1] - xr[0]) * box.w, Y: v => box.y + box.h - (v - yr[0]) / (yr[1] - yr[0]) * box.h });
  GR.axes = (c, f, p = 1, o = {}) => {
    const b = f.box, fy = o.fy || (v => GR.num(v)), fx = o.fx || (v => String(v));
    c.save(); c.font = IN(o.size || 24, 600); c.fillStyle = pal.grey;
    (o.yTicks || []).forEach((v, i) => { const q = oc(cl(p * 1.6 - i * 0.12)); if (q <= 0) return; const y = f.Y(v); c.fillStyle = v === f.yr[0] ? pal.ink : pal.hair; c.fillRect(b.x, y, b.w * q, v === f.yr[0] ? 2.4 : 1.4); c.fillStyle = pal.grey; c.globalAlpha = q; c.textAlign = o.yRight ? 'right' : 'left'; c.fillText(fy(v), o.yRight ? b.x + b.w : b.x, y - 10); c.globalAlpha = 1; });
    c.textAlign = 'center'; (o.xTicks || []).forEach((v, i) => { const q = cl(p * 2 - 0.6 - i * 0.08); if (q <= 0) return; c.globalAlpha = q; c.fillStyle = pal.ink; c.fillRect(f.X(v) - 1, f.Y(f.yr[0]), 2, 10); c.fillStyle = pal.grey; c.fillText(fx(v), f.X(v), f.Y(f.yr[0]) + 40); });
    if (o.yLabel) { c.globalAlpha = cl(p * 2); c.textAlign = 'left'; c.fillStyle = pal.grey; c.fillText(o.yLabel, b.x, b.y - 18); }
    c.restore();
  };
  function smoothPts(P, f) { return P.map(([x, y]) => [f.X(x), f.Y(y)]); }
  GR.line = (c, f, pts, p = 1, o = {}) => {
    if (p <= 0 || pts.length < 2) return null; const S = smoothPts(pts, f), xEnd = lp(S[0][0], S[S.length - 1][0], oc(cl(p)));
    let head = S[0]; const vis = [S[0]];
    for (let i = 1; i < S.length; i++) { if (S[i][0] <= xEnd) { vis.push(S[i]); head = S[i]; continue; } const fr = (xEnd - S[i - 1][0]) / ((S[i][0] - S[i - 1][0]) || 1); head = [xEnd, lp(S[i - 1][1], S[i][1], fr)]; vis.push(head); break; }
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.area) { c.globalAlpha = o.area; c.fillStyle = o.col || pal.red; c.beginPath(); c.moveTo(vis[0][0], f.Y(f.yr[0])); vis.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(head[0], f.Y(f.yr[0])); c.closePath(); c.fill(); c.globalAlpha = 1; }
    c.strokeStyle = o.col || pal.red; c.lineWidth = o.lw || 5; if (o.dash) c.setLineDash(o.dash);
    c.beginPath(); vis.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
    if (o.dot !== false) { c.fillStyle = o.col || pal.red; c.beginPath(); c.arc(head[0], head[1], (o.lw || 5) * 1.6, 0, TWO); c.fill(); c.strokeStyle = pal.paper; c.lineWidth = 3; c.stroke(); }
    c.restore();
    if (o.label && p >= 0.98) { c.save(); c.font = IN(o.labelSize || 28, 700); c.fillStyle = o.col || pal.red; c.textAlign = o.labelSide === 'left' ? 'right' : 'left'; c.fillText(o.label, head[0] + (o.labelSide === 'left' ? -18 : 18), head[1] + (o.labelDy || 9)); c.restore(); }
    return head;
  };
  GR.bars = (c, f, items, p = 1, o = {}) => {
    const bw = o.bw || 90, base = f.Y(f.yr[0]);
    items.forEach((it, i) => { const q = typeof p === 'function' ? p(i) : cl((p - i * 0.15) / 0.6); if (q <= 0) return; const e = oc(q), x = f.X(it.x) - bw / 2;
      const y1 = lp(base, f.Y(it.v), e); c.fillStyle = it.col || pal.blue; c.fillRect(x, y1, bw, base - y1);
      if (it.v2) { const y2 = lp(y1, f.Y(it.v + it.v2), cl((q - 0.35) / 0.65)); c.fillStyle = it.col2 || pal.red; c.fillRect(x, y2, bw, y1 - y2); }
      if (o.values !== false && q > 0.6) { const top = it.v2 ? it.v + it.v2 : it.v; c.save(); c.globalAlpha = cl((q - 0.6) / 0.4); c.font = PF(o.valueSize || 40, 800); c.fillStyle = pal.ink; c.textAlign = 'center'; c.fillText((o.fmt || (v => GR.num(v)))(top * cl((q - 0.3) / 0.7)), x + bw / 2, f.Y(top) - 18); c.restore(); }
      if (it.label) { c.save(); c.font = IN(24, 600); c.fillStyle = pal.grey; c.textAlign = 'center'; c.globalAlpha = cl(q * 3); c.fillText(it.label, x + bw / 2, base + 40); c.restore(); }
    });
  };
  GR.pie = (c, cx, cy, r, parts, p = 1, o = {}) => {
    if (p <= 0) return; const tot = parts.reduce((a, q) => a + q.v, 0), hole = o.hole || 0; let a = (o.start ?? -90) * D; const end = a + TWO * io(cl(p));
    parts.forEach((q, i) => { const da = TWO * q.v / tot, a0 = a, a1 = Math.min(a + da, end); if (a1 > a0) { const ex = o.explode === i ? 14 : 0, am = (a0 + a1) / 2, ox = Math.cos(am) * ex, oy = Math.sin(am) * ex; c.save(); c.fillStyle = q.col; c.beginPath(); c.moveTo(cx + ox + Math.cos(a0) * r * hole, cy + oy + Math.sin(a0) * r * hole); c.arc(cx + ox, cy + oy, r, a0, a1); c.arc(cx + ox, cy + oy, r * hole, a1, a0, true); c.closePath(); c.fill(); c.strokeStyle = pal.paper; c.lineWidth = 3; c.stroke(); c.restore();
        if (q.label && p > 0.95) { const am2 = a + da / 2, q2 = cl((p - 0.95) / 0.05), lx = cx + Math.cos(am2) * (r + 60), ly = cy + Math.sin(am2) * (r + 60), side = Math.cos(am2) >= 0 ? 1 : -1; c.save(); c.globalAlpha = q2; c.strokeStyle = pal.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx + Math.cos(am2) * (r - 10), cy + Math.sin(am2) * (r - 10)); c.lineTo(lx, ly); c.lineTo(lx + side * 40, ly); c.stroke(); c.font = IN(o.labelSize || 34, 700); c.fillStyle = pal.ink; c.textAlign = side > 0 ? 'left' : 'right'; c.fillText(q.label, lx + side * 50, ly + 9); c.restore(); } }
      a += da; });
  };
  GR.band = (c, f, x0, x1, p = 1, o = {}) => { if (p <= 0) return; const X0 = f.X(x0), X1 = lp(X0, f.X(x1), oc(p)); c.save(); c.fillStyle = o.col || pal.redL; c.fillRect(X0, f.box.y, X1 - X0, f.box.h); c.restore(); if (o.label) GR.note(c, o.label, X0 + 14, f.box.y + 44, cl(p * 2 - 1), { size: 34, col: o.labelCol || pal.red }); };
  GR.marker = (c, f, x, y, p = 1, o = {}) => { if (p <= 0) return; const X = f.X(x), Y = f.Y(y), k = oc(p); c.save(); c.strokeStyle = o.col || pal.red; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, 22 * k + Math.sin((o.t || 0) * 4) * 2, 0, TWO); c.stroke(); c.fillStyle = o.col || pal.red; c.beginPath(); c.arc(X, Y, 8, 0, TWO); c.fill(); c.restore(); if (o.label) { c.save(); c.font = PF(o.size || 44, 800); c.fillStyle = o.col || pal.red; c.textAlign = o.align || 'right'; c.globalAlpha = cl(p * 2 - 0.6); c.fillText(o.label, X + (o.align === 'left' ? 34 : -34), Y + (o.dy ?? -26)); c.restore(); } };

  // ═════════════ captions ═════════════
  const CAPS = GR.capStyle = GR.capStyle || { y: 190, x: 90, size: 80, maxW: 900, lead: 0.12 };
  GR.capHide = GR.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/[—–]+$/, ''); };
  const mc = document.createElement('canvas').getContext('2d');
  const wordW = (w, size, em) => { mc.font = em ? IS(size * 1.18) : PF(size, 800); return mc.measureText(w).width; };
  let CL = null;
  function capLayout() {
    if (CL) return CL; CL = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW; const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { CL.push(null); continue; } const em = new Set(ph.em || []); let lines, ws, sp;
      for (let k = 0; k < 6; k++) { ws = idx.map(i => wordW(capWord(i, ph), size, em.has(i))); sp = size * 0.26; lines = [[]]; let lw = 0; idx.forEach((i, j) => { const add = (lines[lines.length - 1].length ? sp : 0) + ws[j]; if (lw + add > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(j); lw += (lines[lines.length - 1].length > 1 ? sp : 0) + ws[j]; }); if (lines.length <= 3) break; size = Math.round(size * 0.9); }
      CL.push({ ph, idx, ws, lines, size, sp, em });
    }
    return CL;
  }
  GR.captions = (c, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || GR.capHide(t)) return;
    const L = capLayout(); let k = -1; const lead = CAPS.lead ?? 0.12;
    for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - lead) && t < it.ph.end + 0.05) k = i; }
    if (k < 0) return; const it = L[k], size = it.size, lh = size * 1.16, x0 = o.x ?? CAPS.x, y0 = o.y ?? CAPS.y;
    const tIn = Math.max(0, WORDS[it.idx[0]].s - lead), exitP = cl((t - (it.ph.end - 0.08)) / 0.1);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= 1 - exitP;
    it.lines.forEach((Lk, li) => {
      let xx = x0; const by = y0 + lh * li + size * 0.82;
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(tIn, WORDS[wi_].s - lead), u = cl((t - ta) / 0.2), w = it.ws[j], em = it.em.has(wi_), word = capWord(wi_, it.ph);
        if (u > 0) {
          c.save(); c.globalAlpha *= oc(u); const dy = (1 - oc(u)) * 18;
          if (em) { c.font = IS(size * 1.18); c.fillStyle = pal.red; c.fillText(word, xx, by + dy); const q = cl((t - ta - 0.08) / 0.3); c.fillRect(xx, by + size * 0.14, w * oc(q), 4); }
          else { c.font = PF(size, 800); c.fillStyle = pal.ink; c.fillText(word, xx, by + dy); }
          c.restore();
        }
        xx += w + it.sp;
      });
    });
    c.restore();
  };
})();
