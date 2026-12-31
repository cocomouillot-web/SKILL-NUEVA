/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ blueprint_kit.js · format "planta" · BLUEPRINT kit (window.BP) ═══════════════════════
// The technical-drawing look as reusable, pure-of-t drawing functions. Draw on K. Every function draws in the ctx's CURRENT
// coordinates (scene space inside draw(), screen space inside back()/top()). Line widths scale with the transform.
// Nothing here is random at render time: every texture is built once from a fixed seed and cached.
//
// ── LOOK ── deep blueprint blue paper (mottled print, fibre, fold creases), white grid, a border with zone marks and a
//    title block. Everything is line art in near-white that DRAWS ITSELF (a glowing pen tip runs along each line). One accent
//    (orange, "correction pencil") marks the focus only. Solids are pale translucent blue; cut faces get 45° hatching.
//
// ── FONTS ── Barlow Condensed 700/800 (stencil labels, captions) + IBM Plex Mono 500/600 (numbers, dimensions, tags),
//    awaited before the first frame. BP.font(size, weight = 800, fam = 'Barlow Condensed').
//
// ── PAPER (screen space, call in back(T, K, t)) ──
//    BP.bg(K, t, o)            the sheet. o: { drawIn: t0 (grid sweeps in from t0, 0.7 s), title: 'MOTOR 4T' (title block),
//                              sheet: '1/3', scale: '1:5', grid: true, frame: true, block: true, tint: 0 (0..1 darker sheet) }
//    BP.sheetIn(K, t, tCut, o) TRANSITION, call in the OUTGOING scene's top(): a fresh sheet slides up over the frame in the
//                              0.34 s before tCut (o.dur), so the hard cut lands on a clean sheet. o: { from: 'bottom'|'right' }
//    BP.scan(K, t, t0, o)      a copier light bar sweeping down the frame from t0 (o.dur 0.6, o.y0, o.y1): a reveal accent.
//
// ── LINES THAT DRAW THEMSELVES ── p = progress 0..1 (P(t, t0, dur) or BP.prog(t, t0, dur)). o (all optional):
//    { col: BP.pal.line, lw: 3, glow: true, tip: true (pen tip while drawing), dash: [a, b], alpha, accent: true (orange) }
//    BP.stroke(K, pts, p, o)          any polyline [[x, y], ...] (pts.closed = true closes it). Returns the head point.
//    BP.line(K, x0, y0, x1, y1, p, o) · BP.rect(K, x, y, w, h, p, o) · BP.circle(K, cx, cy, r, p, o)
//    BP.arc(K, cx, cy, r, a0, a1, p, o) (degrees, 0 = right, clockwise) · BP.poly(K, pts, p, o) (closed polygon)
//    BP.path(cmds, closed) → pts from [['M', x, y], ['L', x, y], ['Q', cx, cy, x, y], ['C', ...], ['A', cx, cy, r, a0, a1]]
//    BP.fill(K, pts, a)               pale blue solid fill (a 0..1, fade it in after the outline)
//    BP.hatch(K, pts, p, o)           section hatching clipped to pts, sweeps in with p. o: { gap: 14, ang: 45, col, lw, accent }
//    BP.center(K, x0, y0, x1, y1, p)  dash-dot centre line · BP.hidden(...) dashed hidden line · BP.construct(...) faint long guide
//    BP.prog(t, t0, dur, ease)        eased progress (default out-cubic).  BP.stagger(t, t0, i, gap, dur) for the i-th of a list.
//
// ── ANNOTATION ──
//    BP.dim(K, x0, y0, x1, y1, label, p, o)   dimension line: extension lines, arrowheads, mono label. o: { off: 46 (offset,
//                              sign picks the side), size: 30, accent, ext: true }
//    BP.callout(K, tx, ty, bx, by, n, label, p, o)  numbered balloon at (bx, by), leader to the target (tx, ty) with a dot,
//                              label beside it (Barlow 40). o: { accent, r: 30, size: 40, side: 1|-1 (label right/left) }
//    BP.text(K, str, x, y, size, o)   stencil lettering (horizontal stencil cut). o: { col, align: 'center', ls: 0.08 (em),
//                              weight: 800, p: 1 (reveal wipe 0..1), cut: true, accent }   returns width.
//    BP.mono(K, str, x, y, size, o)   technical mono text. o: { col, align, weight: 600, p (typed reveal), ls }
//    BP.tag(K, str, x, y, o)          boxed mono tag ("FIG. 2", "CORTE A-A"). o: { size: 26, p, accent, align }
//    BP.cloudMark(K, cx, cy, w, h, p, o)  revision cloud (scalloped loop) in accent around the focus.
//    BP.stamp(K, str, x, y, dt, o)    approval stamp slam (double frame, accent ink). o: { size: 64, rot: -8, sub }
//    BP.counter(K, value, x, y, size, o)  odometer-like mono number (o: { prefix, suffix, col, align, digits })
//
// ── DRAFTING TOOLS (physical objects lying on the sheet; draw after the lines) ──
//    BP.compass(K, cx, cy, r, a0, a1, p, o)   draws the arc AND shows the compass drawing it (needle at the centre, pencil on
//                              the arc). o: { alpha (fade the tool in/out), lw, accent, tool: true }. Returns the pencil point.
//    BP.ruler(K, x, y, len, ang, o)  translucent ruler (ticks every 10, numbers every 50). o: { w: 90, alpha }
//    BP.setSquare(K, x, y, s, ang, o) translucent 45° set square.   BP.pencil(K, x, y, ang, s) drafting pencil (tip at x, y).
//
// ── PARTS & FIGURES (all with p = draw-in progress, all line art) ──
//    BP.gear(K, cx, cy, r, teeth, rotDeg, p, o)   spur gear (o: { hub: 0.3, bore: 0.12, spokes: 5, accent })
//    BP.screw(K, x, y, len, d, p, o)  hex-head screw pointing down from (x, y).   BP.spring(K, x0, y0, x1, y1, coils, r, p, o)
//    BP.wheel(K, cx, cy, r, rotDeg, p, o)  wheel with tyre, rim and spokes.   BP.bearing(K, cx, cy, r, rotDeg, p, o)
//    BP.pipe(K, pts, w, p, o)         double-line pipe along a polyline.  BP.flow(K, pts, t, o) chevrons travelling along it
//                                     (o: { speed: 160, gap: 70, size: 16, accent, a })
//    BP.figure(K, x, y, h, p, o)      scale human figure (feet at x, y, height h) with optional height dim (o.dim label)
//    BP.house(K, x, y, w, h, p, o)    building section: hatched walls, roof, floor slabs, door/window openings (o.floors 2)
//    BP.explode(t, t0, dur, dist)     exploded-view offset (outBack spring to dist from t0); use it per part along an axis.
//
// ── CAPTIONS ── BP.captions(K, t, o) in every scene's top(): the engine's phrases (reel.json captions.emphasize / PHRASES /
//    swaps are respected) set as white stencil lettering in a framed label with corner ticks and a "NOTA 0N" tag; words spray
//    in left to right as they are spoken; the key word turns orange with a dimension-line underline. Screen y 200-430.
//    Overrides: BP.capStyle = { y, size, maxW, tag: true, box: true }; BP.capHide(t) (default: hide in the last 0.35 s).
//
//    BP.pal  palette (paper, line, grid, fill, accent, metal...).  BP.lang  'pt' | 'es' | 'en' (from reel.json language).
//    BP.say(key)  kit words in the reel's language (sheet, scale, drawing, note, approved, section, detail, fig).
// Preview sheet: none needed; the template scenes (scenes/inicio.js) exercise every primitive.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const BP = window.BP = {};
  const D = Math.PI / 180, TWO = Math.PI * 2, BW = 1080, BH = 1920;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const ob = x => { x = cl(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const spr = (dt, f = 2.4, z = 0.4) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };

  const pal = BP.pal = {
    paper: '#14487f', paperLt: '#1d5c9b', paperDk: '#0b2f5e', line: '#eef7ff', lineDim: 'rgba(225,240,255,0.55)',
    grid: 'rgba(214,234,255,', fill: 'rgba(196,226,255,', accent: '#ffa23a', accentLt: '#ffc77a', accentDk: '#e2741a',
    glow: 'rgba(200,232,255,', metal: '#cfd8e0', metalDk: '#8e9aa6', metalLt: '#f3f6f8', handle: '#26303b', lead: '#3a3f46',
    plastic: 'rgba(235,245,255,0.16)', plasticEdge: 'rgba(240,248,255,0.55)', wood: '#d9a35f', woodDk: '#a8743a',
  };
  BP.font = (size, weight = 800, fam = 'Barlow Condensed') => `${weight} ${size}px "${fam}", "Fallback", sans-serif`;
  const MONO = (size, weight = 600) => `${weight} ${size}px "IBM Plex Mono", "Fallback", monospace`;

  // ── language (kit words only; scenes write their own words in the reel's language) ──
  const WORDS_ = {
    pt: { sheet: 'FOLHA', scale: 'ESCALA', drawing: 'DESENHO Nº', note: 'NOTA', approved: 'APROVADO', section: 'CORTE', detail: 'DETALHE', fig: 'FIG.', rev: 'REV.', date: 'DATA', checked: 'VERIF.' },
    es: { sheet: 'HOJA', scale: 'ESCALA', drawing: 'PLANO Nº', note: 'NOTA', approved: 'APROBADO', section: 'CORTE', detail: 'DETALLE', fig: 'FIG.', rev: 'REV.', date: 'FECHA', checked: 'REVISÓ' },
    en: { sheet: 'SHEET', scale: 'SCALE', drawing: 'DRAWING NO.', note: 'NOTE', approved: 'APPROVED', section: 'SECTION', detail: 'DETAIL', fig: 'FIG.', rev: 'REV.', date: 'DATE', checked: 'CHECKED' },
  };
  BP.lang = 'pt';
  const langNow = () => { try { const l = String((typeof REEL !== 'undefined' && REEL.language) || 'pt').slice(0, 2); return WORDS_[l] ? l : 'en'; } catch (e) { return 'pt'; } };
  BP.say = k => { const l = langNow(); BP.lang = l; return (WORDS_[l] && WORDS_[l][k]) || WORDS_.en[k] || k; };

  // ── fonts: wait for Barlow Condensed + IBM Plex Mono before the first frame ──
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__bp) {
      const wrapped = function (k, src) {
        if (k === '__bpfonts') return Promise.all(['800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', '600 100px "Barlow Condensed"', '600 100px "IBM Plex Mono"', '500 100px "IBM Plex Mono"']
          .map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__bp = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__bpfonts')) ASSETS.push(['__bpfonts', '']);
  } catch (e) { console.warn('blueprint_kit fonts: ' + e.message); }

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const tScale = c => { const m = c.getTransform(); return Math.max(0.05, Math.hypot(m.a, m.b)); };

  // ═════════════ geometry ═════════════
  function measureP(p) { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); p.L = L; p.len = L[L.length - 1] || 0; return p; }
  function closeP(p) { if (p.closed && p.length && (p[0][0] !== p[p.length - 1][0] || p[0][1] !== p[p.length - 1][1])) { const q = p.slice(); q.push(p[0]); q.closed = true; return q; } return p; }
  function path(cmds, closed = false, step = 5) {
    const p = []; let cx = 0, cy = 0;
    for (const c of cmds) {
      const k = c[0];
      if (k === 'M') { cx = c[1]; cy = c[2]; p.push([cx, cy]); }
      else if (k === 'L') { p.push([c[1], c[2]]); cx = c[1]; cy = c[2]; }
      else if (k === 'Q') { const [, x1, y1, x, y] = c; const n = Math.max(4, Math.ceil((Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x - x1, y - y1)) / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * cx + 2 * u * s * x1 + s * s * x, u * u * cy + 2 * u * s * y1 + s * s * y]); } cx = x; cy = y; }
      else if (k === 'C') { const [, x1, y1, x2, y2, x, y] = c; const n = Math.max(6, Math.ceil((Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2)) / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * u * cx + 3 * u * u * s * x1 + 3 * u * s * s * x2 + s * s * s * x, u * u * u * cy + 3 * u * u * s * y1 + 3 * u * s * s * y2 + s * s * s * y]); } cx = x; cy = y; }
      else if (k === 'A') { const [, ax, ay, r, a0, a1] = c; const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * D * r / step)); for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D; p.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r]); } const q = p[p.length - 1]; cx = q[0]; cy = q[1]; }
    }
    p.closed = closed; return p;
  }
  const circleP = (cx, cy, r, a0 = -90, a1 = 270) => path([['A', cx, cy, r, a0, a1]], Math.abs(a1 - a0) >= 360);
  const rectP = (x, y, w, h) => { const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; p.closed = true; return p; };
  BP.path = path; BP.geo = { circle: circleP, rect: rectP, measure: measureP };
  BP.prog = (t, t0, dur = 0.6, e = oc) => e(cl((t - t0) / Math.max(1e-4, dur)));
  BP.stagger = (t, t0, i, gap = 0.12, dur = 0.5) => oc(cl((t - t0 - i * gap) / dur));
  BP.explode = (t, t0, dur = 0.7, dist = 100) => dist * ob(cl((t - t0) / dur));

  // ═════════════ the stroke engine ═════════════
  function partial(p, u) {   // points up to fraction u of the length, plus the interpolated head
    const q = p.L ? p : measureP(p); const target = q.len * cl(u); const out = [q[0]];
    for (let i = 1; i < q.length; i++) {
      if (q.L[i] <= target) out.push(q[i]);
      else { const a = q[i - 1], b = q[i], seg = q.L[i] - q.L[i - 1] || 1, f = (target - q.L[i - 1]) / seg; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); break; }
    }
    return out;
  }
  function traceO(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); }
  function tip(c, x, y, lw, col) {
    c.save(); const r = Math.max(6, lw * 5);
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col === pal.accent ? 'rgba(255,200,120,0.9)' : 'rgba(235,248,255,0.95)'); g.addColorStop(0.35, col === pal.accent ? 'rgba(255,160,60,0.35)' : 'rgba(170,215,255,0.35)'); g.addColorStop(1, 'rgba(160,210,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TWO); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, Math.max(1.6, lw * 0.9), 0, TWO); c.fill(); c.restore();
  }
  function stroke(c, pts, p = 1, o = {}) {
    if (!pts || pts.length < 2 || p <= 0) return null;
    const q = measureP(closeP(pts)); const sub = p >= 1 ? q : partial(q, p);
    if (sub.length < 2) return sub[0];
    const col = o.col || (o.accent ? pal.accent : pal.line), lw = o.lw ?? 3;
    c.save(); if (o.alpha != null) c.globalAlpha *= cl(o.alpha);
    c.lineJoin = 'round'; c.lineCap = o.cap || 'round';
    if (o.dash) c.setLineDash(o.dash);
    if (o.glow !== false) { traceO(c, sub); c.strokeStyle = o.accent ? 'rgba(255,170,80,0.22)' : pal.glow + '0.16)'; c.lineWidth = lw * 3.4; c.stroke(); }
    traceO(c, sub); c.strokeStyle = col; c.lineWidth = lw; c.stroke();
    c.restore();
    const head = sub[sub.length - 1];
    if (o.tip !== false && p > 0.001 && p < 0.999) { c.save(); if (o.alpha != null) c.globalAlpha *= cl(o.alpha); tip(c, head[0], head[1], lw, col); c.restore(); }
    return head;
  }
  BP.stroke = stroke;
  BP.line = (c, x0, y0, x1, y1, p = 1, o = {}) => stroke(c, [[x0, y0], [x1, y1]], p, o);
  BP.rect = (c, x, y, w, h, p = 1, o = {}) => stroke(c, rectP(x, y, w, h), p, o);
  BP.circle = (c, cx, cy, r, p = 1, o = {}) => stroke(c, circleP(cx, cy, r, o.a0 ?? -90, (o.a0 ?? -90) + 360), p, o);
  BP.arc = (c, cx, cy, r, a0, a1, p = 1, o = {}) => stroke(c, circleP(cx, cy, r, a0, a1), p, o);
  BP.poly = (c, pts, p = 1, o = {}) => { const q = pts.slice(); q.closed = pts.closed ?? true; return stroke(c, q, p, o); };
  BP.fill = (c, pts, a = 1, o = {}) => { if (a <= 0 || !pts || pts.length < 3) return; c.save(); traceO(c, pts); c.closePath(); c.fillStyle = o.col || (o.accent ? `rgba(255,162,58,${0.2 * a})` : pal.fill + (0.13 * cl(a)) + ')'); c.fill(); c.restore(); };
  BP.center = (c, x0, y0, x1, y1, p = 1, o = {}) => stroke(c, [[x0, y0], [x1, y1]], p, Object.assign({ lw: 1.8, dash: [30, 8, 4, 8], glow: false, alpha: 0.75 }, o));
  BP.hidden = (c, x0, y0, x1, y1, p = 1, o = {}) => stroke(c, [[x0, y0], [x1, y1]], p, Object.assign({ lw: 2, dash: [12, 9], alpha: 0.7 }, o));
  BP.construct = (c, x0, y0, x1, y1, p = 1, o = {}) => stroke(c, [[x0, y0], [x1, y1]], p, Object.assign({ lw: 1.1, glow: false, tip: false, alpha: 0.32 }, o));
  BP.hatch = (c, pts, p = 1, o = {}) => {
    if (p <= 0 || !pts || pts.length < 3) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const gap = o.gap ?? 14, ang = (o.ang ?? 45) * D, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    c.save(); traceO(c, pts); c.closePath(); c.clip();
    c.strokeStyle = o.col || (o.accent ? pal.accent : pal.lineDim); c.lineWidth = o.lw ?? 1.6; c.globalAlpha *= o.alpha ?? 0.9;
    const n = Math.ceil(2 * R / gap), shown = n * cl(p);
    c.beginPath();
    for (let i = 0; i < shown; i++) { const d = -R + i * gap, f = cl(shown - i); const px = cx + nx * d, py = cy + ny * d; c.moveTo(px - ux * R, py - uy * R); c.lineTo(px - ux * R + ux * 2 * R * f, py - uy * R + uy * 2 * R * f); }
    c.stroke(); c.restore();
  };

  // ═════════════ text ═════════════
  const TXC = new Map();
  function stencilImg(str, size, weight, col, ls, cut) {
    const key = [str, size, weight, col, ls, cut].join('|'); let im = TXC.get(key); if (im) return im;
    const m = mk(4, 4).getContext('2d'); m.font = BP.font(size, weight); const lsPx = ls * size;
    const chars = [...str]; const ws = chars.map(ch => m.measureText(ch).width); const w = ws.reduce((a, b) => a + b, 0) + lsPx * Math.max(0, chars.length - 1);
    const pad = Math.ceil(size * 0.2), cv = mk(w + pad * 2, size * 1.5), x = cv.getContext('2d');
    x.font = BP.font(size, weight); x.fillStyle = col; x.textBaseline = 'alphabetic';
    let xx = pad; chars.forEach((ch, i) => { x.fillText(ch, xx, size * 1.12); xx += ws[i] + lsPx; });
    if (cut) {   // stencil: a horizontal bridge cut through every letter + small vertical bridges on round letters
      x.globalCompositeOperation = 'destination-out';
      x.fillRect(0, size * 1.12 - size * 0.40, cv.width, Math.max(2, size * 0.055));
      xx = pad; chars.forEach((ch, i) => { if (/[OQCGDUØÓÕÔÖ0689@]/i.test(ch)) x.fillRect(xx + ws[i] * 0.47, size * 1.12 - size * 0.74, Math.max(2, size * 0.05), size * 0.14); xx += ws[i] + lsPx; });
    }
    im = { cv, w, pad, size }; if (TXC.size > 400) TXC.clear(); TXC.set(key, im); return im;
  }
  BP.text = (c, str, x, y, size = 60, o = {}) => {
    str = String(str); if (!str) return 0;
    const col = o.col || (o.accent ? pal.accent : pal.line), im = stencilImg(str, size, o.weight ?? 800, col, o.ls ?? 0.08, o.cut !== false);
    const al = o.align || 'center', x0 = al === 'center' ? x - im.w / 2 : al === 'right' ? x - im.w : x;
    const p = cl(o.p ?? 1); if (p <= 0) return im.w;
    c.save(); if (o.alpha != null) c.globalAlpha *= cl(o.alpha);
    if (p < 1) { c.beginPath(); c.rect(x0 - im.pad, y - size * 1.4, im.pad + im.w * p, size * 2); c.clip(); }
    if (o.glow !== false) { c.globalAlpha *= 0.28; c.drawImage(im.cv, x0 - im.pad - 1.5, y - size * 1.12 - 1.5, im.cv.width + 3, im.cv.height + 3); c.globalAlpha /= 0.28; }
    c.drawImage(im.cv, x0 - im.pad, y - size * 1.12);
    c.restore();
    if (p < 1 && p > 0.02 && o.tip !== false) tip(c, x0 + im.w * p, y - size * 0.35, 2, col);
    return im.w;
  };
  BP.textW = (str, size = 60, o = {}) => stencilImg(String(str), size, o.weight ?? 800, '#fff', o.ls ?? 0.08, false).w;
  BP.mono = (c, str, x, y, size = 26, o = {}) => {
    str = String(str); const p = o.p ?? 1; if (p <= 0) return 0;
    const n = Math.ceil([...str].length * cl(p)), s = [...str].slice(0, n).join('');
    c.save(); if (o.alpha != null) c.globalAlpha *= cl(o.alpha);
    c.font = MONO(size, o.weight ?? 600); c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    if (o.ls) c.letterSpacing = o.ls + 'px';
    c.fillStyle = o.col || (o.accent ? pal.accent : pal.line); c.fillText(s, x, y);
    const w = c.measureText(str).width; c.restore(); return w;
  };
  BP.tag = (c, str, x, y, o = {}) => {
    const size = o.size ?? 26, p = o.p ?? 1; if (p <= 0) return;
    c.save(); c.font = MONO(size, 600); const w = c.measureText(str).width + size * 1.1, h = size * 1.6; c.restore();
    const al = o.align || 'left', x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
    const col = o.accent ? pal.accent : (o.col || pal.line);
    stroke(c, rectP(x0, y - h / 2, w, h), oc(p * 1.4), { lw: 2, col, glow: false, tip: false });
    BP.mono(c, str, x0 + size * 0.55, y + size * 0.36, size, { col, p: cl(p * 1.6 - 0.4) });
    return w;
  };
  BP.counter = (c, value, x, y, size = 80, o = {}) => {
    const v = Math.round(value), digits = o.digits || 0; let s = String(Math.abs(v)); while (s.length < digits) s = '0' + s;
    s = s.replace(/\B(?=(\d{3})+(?!\d))/g, BP.lang === 'en' ? ',' : '.');
    return BP.mono(c, (o.prefix || '') + (v < 0 ? '-' : '') + s + (o.suffix || ''), x, y, size, { col: o.col, accent: o.accent, align: o.align || 'center', weight: 600 });
  };

  // ═════════════ annotation ═════════════
  function arrowHead(c, x, y, ang, s, col) { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.lineTo(-s, -s * 0.32); c.lineTo(-s * 0.8, 0); c.lineTo(-s, s * 0.32); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); }
  BP.arrowHead = arrowHead;
  BP.dim = (c, x0, y0, x1, y1, label, p = 1, o = {}) => {
    if (p <= 0) return;
    const off = o.off ?? 46, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const col = o.accent ? pal.accent : (o.col || pal.line), size = o.size ?? 30;
    const a0 = [x0 + nx * off, y0 + ny * off], a1 = [x1 + nx * off, y1 + ny * off], sg = Math.sign(off) || 1;
    const pe = oc(p * 2);
    if (o.ext !== false) { stroke(c, [[x0 + nx * 8 * sg, y0 + ny * 8 * sg], [a0[0] + nx * 14 * sg, a0[1] + ny * 14 * sg]], pe, { lw: 1.4, col, glow: false, tip: false, alpha: 0.8 }); stroke(c, [[x1 + nx * 8 * sg, y1 + ny * 8 * sg], [a1[0] + nx * 14 * sg, a1[1] + ny * 14 * sg]], pe, { lw: 1.4, col, glow: false, tip: false, alpha: 0.8 }); }
    const pl = oc(cl((p - 0.15) / 0.6)); if (pl <= 0) return;
    const mx = (a0[0] + a1[0]) / 2, my = (a0[1] + a1[1]) / 2;
    c.save(); c.font = MONO(size, 600); const tw = (label ? c.measureText(label).width : 0) + size * 0.7; c.restore();
    const gapH = Math.min(L * 0.45, tw / 2) * (label ? 1 : 0), half = L / 2 * pl;
    stroke(c, [[mx - ux * gapH, my - uy * gapH], [mx - ux * Math.max(gapH, half), my - uy * Math.max(gapH, half)]], 1, { lw: 1.8, col, tip: false, glow: false });
    stroke(c, [[mx + ux * gapH, my + uy * gapH], [mx + ux * Math.max(gapH, half), my + uy * Math.max(gapH, half)]], 1, { lw: 1.8, col, tip: false, glow: false });
    if (pl > 0.96) { const ang = Math.atan2(uy, ux); arrowHead(c, a1[0], a1[1], ang, 18, col); arrowHead(c, a0[0], a0[1], ang + Math.PI, 18, col); }
    if (label) {
      const lp_ = cl((p - 0.45) / 0.4); if (lp_ <= 0) return;
      let ang = Math.atan2(uy, ux); if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
      c.save(); c.translate(mx, my); c.rotate(ang); BP.mono(c, label, 0, size * 0.36, size, { col, align: 'center', p: lp_ }); c.restore();
    }
  };
  BP.callout = (c, tx, ty, bx, by, n, label, p = 1, o = {}) => {
    if (p <= 0) return;
    const col = o.accent ? pal.accent : (o.col || pal.line), r = o.r ?? 30, side = o.side ?? (bx >= tx ? 1 : -1);
    const pd = oc(cl(p / 0.25)); c.save(); c.globalAlpha *= pd; c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 6 * (0.6 + 0.4 * pd), 0, TWO); c.fill(); c.restore();
    const ang = Math.atan2(by - ty, bx - tx), ex = bx - Math.cos(ang) * r, ey = by - Math.sin(ang) * r;
    stroke(c, [[tx, ty], [ex, ey]], oc(cl((p - 0.05) / 0.4)), { lw: 2, col });
    const pb = cl((p - 0.35) / 0.3); if (pb <= 0) return;
    const sc = 0.5 + 0.5 * spr(pb * 0.6, 2.6, 0.45);
    c.save(); c.translate(bx, by); c.scale(sc, sc);
    BP.circle(c, 0, 0, r, oc(pb * 1.3), { lw: 2.6, col, a0: Math.atan2(ty - by, tx - bx) / D });
    if (o.accent) { c.save(); c.globalAlpha *= 0.18 * pb; c.fillStyle = pal.accent; c.beginPath(); c.arc(0, 0, r, 0, TWO); c.fill(); c.restore(); }
    BP.mono(c, String(n), 0, r * 0.4, r * 1.1, { col, align: 'center', alpha: pb });
    c.restore();
    if (label) { const pt = cl((p - 0.55) / 0.4); if (pt > 0) BP.text(c, label, bx + side * (r + 16), by + (o.size ?? 40) * 0.36, o.size ?? 40, { col, align: side > 0 ? 'left' : 'right', p: pt }); }
  };
  BP.cloudMark = (c, cx, cy, w, h, p = 1, o = {}) => {
    const pts = []; const per = 2 * (w + h), n = Math.max(10, Math.round(per / (o.bump ?? 46)));
    for (let i = 0; i < n; i++) {
      const a0 = i / n * TWO, a1 = (i + 1) / n * TWO, p0 = [cx + Math.cos(a0) * w / 2, cy + Math.sin(a0) * h / 2], p1 = [cx + Math.cos(a1) * w / 2, cy + Math.sin(a1) * h / 2];
      const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const am = Math.atan2(my - cy, mx - cx), bx = mx + Math.cos(am) * d * 0.42, by = my + Math.sin(am) * d * 0.42;
      for (let k = 0; k <= 6; k++) { const s = k / 6, u = 1 - s; pts.push([u * u * p0[0] + 2 * u * s * bx + s * s * p1[0], u * u * p0[1] + 2 * u * s * by + s * s * p1[1]]); }
    }
    pts.closed = true; return stroke(c, pts, p, Object.assign({ accent: true, lw: 3.4 }, o));
  };
  BP.stamp = (c, str, x, y, dt, o = {}) => {
    if (dt < 0) return;
    const size = o.size ?? 64, col = o.col || pal.accent, rot = (o.rot ?? -8) * D;
    const sl = dt < 0.14 ? 2.2 - 1.2 * (dt / 0.14) : 1 + Math.exp(-9 * (dt - 0.14)) * Math.cos(30 * (dt - 0.14)) * 0.06;
    const w = BP.textW(str, size, { ls: 0.1 }) + size * 0.9, h = size * (o.sub ? 1.9 : 1.45);
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sl, sl); c.globalAlpha *= cl(dt / 0.08);
    c.strokeStyle = col; c.lineWidth = 5; c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = 2; c.strokeRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18);
    BP.text(c, str, 0, (o.sub ? -size * 0.1 : size * 0.36), size, { col, ls: 0.1, glow: false });
    if (o.sub) BP.mono(c, o.sub, 0, size * 0.62, size * 0.36, { col, align: 'center' });
    c.restore();
  };

  // ═════════════ paper ═════════════
  let PAPER = null, PAPER_BASE = null, PAPER_KEY = '';
  function buildPaper(o) {
    const key = [o.title, o.sheet, o.scale, o.grid !== false, o.frame !== false, o.block !== false, o.tint || 0, langNow()].join('|');
    if (PAPER && PAPER_KEY === key) return;
    PAPER_KEY = key;
    const r = prng(4242);
    const base = mk(BW, BH), x = base.getContext('2d');
    const g = x.createRadialGradient(540, 820, 120, 540, 960, 1250); g.addColorStop(0, pal.paperLt); g.addColorStop(0.55, pal.paper); g.addColorStop(1, pal.paperDk);
    x.fillStyle = g; x.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 70; i++) {   // uneven print: soft light and dark blotches
      const bx = r() * BW, by = r() * BH, br = 80 + r() * 380, light = r() < 0.5;
      const gg = x.createRadialGradient(bx, by, 0, bx, by, br); gg.addColorStop(0, light ? 'rgba(120,180,240,0.07)' : 'rgba(5,25,60,0.09)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gg; x.fillRect(bx - br, by - br, br * 2, br * 2);
    }
    if (o.tint) { x.fillStyle = `rgba(4,18,45,${0.35 * o.tint})`; x.fillRect(0, 0, BW, BH); }
    // fibre + tooth noise
    const id = x.getImageData(0, 0, BW, BH), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n * 1.1; }
    x.putImageData(id, 0, 0);
    x.save(); x.globalAlpha = 0.05; x.strokeStyle = '#cfe6ff'; x.lineWidth = 0.8;
    for (let i = 0; i < 900; i++) { const fx = r() * BW, fy = r() * BH, a = r() * TWO, l = 6 + r() * 22; x.beginPath(); x.moveTo(fx, fy); x.quadraticCurveTo(fx + Math.cos(a + 1) * l * 0.5, fy + Math.sin(a + 1) * l * 0.5, fx + Math.cos(a) * l, fy + Math.sin(a) * l); x.stroke(); }
    x.restore();
    // fold creases (the sheet was folded in thirds and halves)
    for (const fxp of [360, 720]) { x.fillStyle = 'rgba(160,205,255,0.06)'; x.fillRect(fxp, 0, 2, BH); x.fillStyle = 'rgba(0,15,40,0.10)'; x.fillRect(fxp + 2, 0, 3, BH); }
    for (const fyp of [640, 1280]) { x.fillStyle = 'rgba(160,205,255,0.06)'; x.fillRect(0, fyp, BW, 2); x.fillStyle = 'rgba(0,15,40,0.10)'; x.fillRect(0, fyp + 2, BW, 3); }
    // vignette
    const vg = x.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,30,0.32)'); x.fillStyle = vg; x.fillRect(0, 0, BW, BH);
    PAPER_BASE = base;
    const full = mk(BW, BH), y = full.getContext('2d'); y.drawImage(base, 0, 0);
    if (o.grid !== false) {
      y.lineWidth = 1;
      for (let gx = 0; gx <= BW; gx += 30) { y.strokeStyle = pal.grid + (gx % 150 === 0 ? 0.20 : 0.075) + ')'; y.lineWidth = gx % 150 === 0 ? 1.6 : 1; y.beginPath(); y.moveTo(gx + 0.5, 0); y.lineTo(gx + 0.5, BH); y.stroke(); }
      for (let gy = 0; gy <= BH; gy += 30) { y.strokeStyle = pal.grid + (gy % 150 === 0 ? 0.20 : 0.075) + ')'; y.lineWidth = gy % 150 === 0 ? 1.6 : 1; y.beginPath(); y.moveTo(0, gy + 0.5); y.lineTo(BW, gy + 0.5); y.stroke(); }
    }
    if (o.frame !== false) {
      y.strokeStyle = 'rgba(235,246,255,0.62)'; y.lineWidth = 3; y.strokeRect(34, 34, BW - 68, BH - 68);
      y.strokeStyle = 'rgba(235,246,255,0.38)'; y.lineWidth = 1.2; y.strokeRect(50, 50, BW - 100, BH - 100);
      y.font = MONO(18, 600); y.fillStyle = 'rgba(235,246,255,0.5)'; y.textAlign = 'center';
      const L = 'ABCDEFGH';
      for (let i = 0; i < 4; i++) { const cx = 50 + (BW - 100) * (i + 0.5) / 4; y.fillText(String(i + 1), cx, 46); y.fillText(String(i + 1), cx, BH - 36); if (i) { y.fillRect(50 + (BW - 100) * i / 4, 34, 1.4, 16); y.fillRect(50 + (BW - 100) * i / 4, BH - 50, 1.4, 16); } }
      for (let i = 0; i < 8; i++) { const cy = 50 + (BH - 100) * (i + 0.5) / 8; y.fillText(L[i], 42, cy + 6); y.fillText(L[i], BW - 42, cy + 6); if (i) { y.fillRect(34, 50 + (BH - 100) * i / 8, 16, 1.4); y.fillRect(BW - 50, 50 + (BH - 100) * i / 8, 16, 1.4); } }
    }
    if (o.block !== false) {   // title block, bottom right (texture: the Instagram UI covers this zone)
      const bx = 560, by = 1690, bw = BW - 50 - bx, bh = BH - 50 - by;
      y.fillStyle = 'rgba(8,30,62,0.35)'; y.fillRect(bx, by, bw, bh);
      y.strokeStyle = 'rgba(235,246,255,0.6)'; y.lineWidth = 2; y.strokeRect(bx, by, bw, bh);
      y.lineWidth = 1; y.beginPath(); y.moveTo(bx, by + 64); y.lineTo(bx + bw, by + 64); y.moveTo(bx, by + 122); y.lineTo(bx + bw, by + 122); y.moveTo(bx + bw * 0.5, by + 64); y.lineTo(bx + bw * 0.5, by + bh); y.moveTo(bx + bw * 0.75, by + 122); y.lineTo(bx + bw * 0.75, by + bh); y.stroke();
      y.textAlign = 'left'; y.fillStyle = 'rgba(235,246,255,0.55)'; y.font = MONO(15, 500);
      y.fillText(BP.say('drawing'), bx + 12, by + 20); y.fillText(BP.say('scale'), bx + 12, by + 82); y.fillText(BP.say('sheet'), bx + bw * 0.5 + 12, by + 82);
      y.fillText(BP.say('checked'), bx + 12, by + 140); y.fillText(BP.say('rev'), bx + bw * 0.5 + 12, by + 140); y.fillText(BP.say('date'), bx + bw * 0.75 + 12, by + 140);
      y.fillStyle = 'rgba(240,248,255,0.85)'; y.font = BP.font(40, 800); y.letterSpacing = '3px'; y.fillText(String(o.title || 'PROJETO').toUpperCase().slice(0, 18), bx + 12, by + 56); y.letterSpacing = '0px';
      y.font = MONO(24, 600); y.fillText(o.scale || '1:10', bx + 12, by + 112); y.fillText(o.sheet || '1/1', bx + bw * 0.5 + 12, by + 112);
      y.fillText('A', bx + bw * 0.5 + 12, by + 172); y.fillText('—', bx + 12, by + 172); y.fillText('01', bx + bw * 0.75 + 12, by + 172);
    }
    PAPER = full;
  }
  BP.bg = (c, t, o = {}) => {
    buildPaper(o);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (o.drawIn != null && t < o.drawIn + 0.75) {
      c.drawImage(PAPER_BASE, 0, 0);
      const u = oc(cl((t - o.drawIn) / 0.7)); if (u > 0) { c.save(); c.beginPath(); c.rect(0, 0, BW, BH * u); c.clip(); c.drawImage(PAPER, 0, 0); c.restore(); tipBar(c, BH * u, 1 - u); }
    } else c.drawImage(PAPER, 0, 0);
    c.restore();
  };
  function tipBar(c, y, a) { if (a <= 0.01) return; const g = c.createLinearGradient(0, y - 60, 0, y + 6); g.addColorStop(0, 'rgba(200,235,255,0)'); g.addColorStop(1, `rgba(220,242,255,${0.35 * a})`); c.fillStyle = g; c.fillRect(0, y - 60, BW, 66); c.fillStyle = `rgba(255,255,255,${0.7 * a})`; c.fillRect(0, y - 1, BW, 2); }
  BP.sheetIn = (c, t, tCut, o = {}) => {
    const dur = o.dur ?? 0.34, u = cl((t - (tCut - dur)) / dur); if (u <= 0 || t >= tCut) return;
    if (!PAPER) buildPaper({});
    const e = u * u * (3 - 2 * u);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (o.from === 'right') {
      const x0 = BW * (1 - e); c.fillStyle = 'rgba(0,8,25,0.45)'; c.fillRect(x0 - 26, 0, 26, BH);
      c.beginPath(); c.rect(x0, 0, BW - x0, BH); c.clip(); c.drawImage(PAPER, 0, 0);
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x0, 0, 2, BH);
    } else {
      const y0 = BH * (1 - e); const sg = c.createLinearGradient(0, y0 - 40, 0, y0); sg.addColorStop(0, 'rgba(0,8,25,0)'); sg.addColorStop(1, 'rgba(0,8,25,0.5)'); c.fillStyle = sg; c.fillRect(0, y0 - 40, BW, 40);
      c.save(); c.beginPath(); c.rect(0, y0, BW, BH - y0); c.clip(); c.drawImage(PAPER, 0, 0); c.restore();
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(0, y0, BW, 2);
    }
    c.restore();
  };
  BP.scan = (c, t, t0, o = {}) => {
    const dur = o.dur ?? 0.6, u = (t - t0) / dur; if (u <= 0 || u >= 1) return;
    const y0 = o.y0 ?? 0, y1 = o.y1 ?? BH, y = lp(y0, y1, oc(u)), a = Math.sin(u * Math.PI);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(0, y - 140, 0, y + 24); g.addColorStop(0, 'rgba(120,190,255,0)'); g.addColorStop(0.85, `rgba(150,210,255,${0.22 * a})`); g.addColorStop(1, `rgba(230,246,255,${0.5 * a})`);
    c.fillStyle = g; c.fillRect(0, y - 140, BW, 164); c.restore();
  };

  // ═════════════ drafting tools ═════════════
  BP.compass = (c, cx, cy, r, a0, a1, p = 1, o = {}) => {
    const a = (a0 + (a1 - a0) * cl(p)) * D;
    if (p > 0) BP.arc(c, cx, cy, r, a0, a1, p, Object.assign({ lw: o.lw ?? 3 }, o, { tip: false }));
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    const al = o.alpha ?? 1; if (o.tool === false || al <= 0) return [px, py];
    const leg = Math.max(r * 0.62, 150) + 40, mx = (cx + px) / 2, my = (cy + py) / 2, half = r / 2;
    const hgt = Math.sqrt(Math.max(400, leg * leg - half * half));
    let nx = -(py - cy) / (r || 1), ny = (px - cx) / (r || 1); if (ny > 0) { nx = -nx; ny = -ny; }   // hinge always above
    const hx = mx + nx * hgt, hy = my + ny * hgt;
    c.save(); c.globalAlpha *= al; c.lineCap = 'round';
    // soft shadow of the tool on the sheet
    c.strokeStyle = 'rgba(0,10,30,0.28)'; c.lineWidth = 16; c.beginPath(); c.moveTo(cx + 14, cy + 18); c.lineTo(hx + 22, hy + 26); c.lineTo(px + 14, py + 18); c.stroke();
    const legDraw = (x0, y0, x1, y1) => { c.strokeStyle = pal.metalDk; c.lineWidth = 13; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = pal.metal; c.lineWidth = 9; c.stroke(); c.strokeStyle = pal.metalLt; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0 - 2, y0 - 2); c.lineTo(x1 - 2, y1 - 2); c.stroke(); };
    legDraw(hx, hy, cx, cy); legDraw(hx, hy, px, py);
    c.strokeStyle = pal.lead; c.lineWidth = 5; const ux = (cx - hx) / leg, uy = (cy - hy) / leg; c.beginPath(); c.moveTo(cx - ux * 18, cy - uy * 18); c.lineTo(cx, cy); c.stroke();   // needle
    const vx = (px - hx) / leg, vy = (py - hy) / leg; c.strokeStyle = pal.wood; c.lineWidth = 9; c.beginPath(); c.moveTo(px - vx * 40, py - vy * 40); c.lineTo(px - vx * 10, py - vy * 10); c.stroke(); c.strokeStyle = pal.lead; c.lineWidth = 4; c.beginPath(); c.moveTo(px - vx * 12, py - vy * 12); c.lineTo(px, py); c.stroke();
    c.fillStyle = pal.metalDk; c.beginPath(); c.arc(hx, hy, 15, 0, TWO); c.fill(); c.fillStyle = pal.metal; c.beginPath(); c.arc(hx, hy, 11, 0, TWO); c.fill();
    c.fillStyle = pal.handle; const hl = 44; c.save(); c.translate(hx, hy); c.rotate(Math.atan2(ny, nx) + Math.PI / 2); c.fillRect(-7, -hl - 8, 14, hl); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(-7, -hl - 4 + k * 7); c.lineTo(7, -hl - 4 + k * 7); c.stroke(); } c.restore();
    c.restore();
    if (p > 0 && p < 1) tip(c, px, py, 3, o.accent ? pal.accent : pal.line);
    return [px, py];
  };
  BP.ruler = (c, x, y, len, ang = 0, o = {}) => {
    const w = o.w ?? 90; c.save(); c.translate(x, y); c.rotate(ang * D); c.globalAlpha *= o.alpha ?? 1;
    c.fillStyle = 'rgba(0,10,30,0.22)'; c.fillRect(8, 12, len, w);
    c.fillStyle = pal.plastic; c.fillRect(0, 0, len, w); c.strokeStyle = pal.plasticEdge; c.lineWidth = 2; c.strokeRect(0, 0, len, w);
    c.strokeStyle = 'rgba(245,250,255,0.75)'; c.lineWidth = 1.4; c.beginPath();
    for (let i = 0, k = 0; i <= len - 4; i += 10, k++) { const h = k % 5 === 0 ? (k % 10 === 0 ? 30 : 22) : 13; c.moveTo(i + 2, 0); c.lineTo(i + 2, h); }
    c.stroke(); c.font = MONO(16, 600); c.fillStyle = 'rgba(245,250,255,0.8)'; c.textAlign = 'center';
    for (let i = 0, k = 0; i <= len - 30; i += 50, k++) c.fillText(String(k * 5), i + 2, 50);
    c.restore();
  };
  BP.setSquare = (c, x, y, s = 300, ang = 0, o = {}) => {
    c.save(); c.translate(x, y); c.rotate(ang * D); c.globalAlpha *= o.alpha ?? 1;
    const tri = (k, dx, dy) => { c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx + s * k, dy); c.lineTo(dx, dy - s * k); c.closePath(); };
    c.fillStyle = 'rgba(0,10,30,0.2)'; tri(1, 10, 14); c.fill();
    tri(1, 0, 0); tri(0.5, s * 0.14, -s * 0.14); c.fillStyle = pal.plastic; c.fill('evenodd');
    c.strokeStyle = pal.plasticEdge; c.lineWidth = 2; tri(1, 0, 0); c.stroke(); tri(0.5, s * 0.14, -s * 0.14); c.stroke();
    c.restore();
  };
  BP.pencil = (c, x, y, ang = -60, s = 1) => {
    c.save(); c.translate(x, y); c.rotate(ang * D); c.scale(s, s);
    c.fillStyle = 'rgba(0,10,30,0.25)'; c.fillRect(12, 6, 300, 22);
    c.fillStyle = '#e8c27a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(40, -11); c.lineTo(40, 11); c.closePath(); c.fill();
    c.fillStyle = pal.lead; c.beginPath(); c.moveTo(0, 0); c.lineTo(12, -3.3); c.lineTo(12, 3.3); c.closePath(); c.fill();
    c.fillStyle = '#3a6a52'; c.fillRect(40, -11, 230, 22); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(40, -11, 230, 6);
    c.fillStyle = pal.metal; c.fillRect(270, -11, 24, 22); c.fillStyle = '#d98b8b'; c.fillRect(294, -11, 22, 22);
    c.restore();
  };

  // ═════════════ parts & figures ═════════════
  function gearPts(cx, cy, r, teeth, rot) {
    const pts = [], rr = r * 0.86, th = TWO / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = rot * D + i * th;
      const seq = [[rr, -0.5], [rr, -0.30], [r, -0.18], [r, 0.18], [rr, 0.30]];
      for (const [R, f] of seq) pts.push([cx + Math.cos(a + f * th) * R, cy + Math.sin(a + f * th) * R]);
    }
    pts.closed = true; return pts;
  }
  BP.gear = (c, cx, cy, r, teeth = 14, rot = 0, p = 1, o = {}) => {
    const g = gearPts(cx, cy, r, teeth, rot);
    BP.fill(c, g, cl((p - 0.6) / 0.4), o);
    stroke(c, g, oc(cl(p / 0.7)), o);
    const pi = cl((p - 0.35) / 0.5), hub = o.hub ?? 0.3, bore = o.bore ?? 0.12;
    BP.circle(c, cx, cy, r * hub, pi, Object.assign({}, o, { lw: (o.lw ?? 3) * 0.8, a0: rot }));
    BP.circle(c, cx, cy, r * bore, pi, Object.assign({}, o, { lw: (o.lw ?? 3) * 0.8, a0: rot }));
    BP.circle(c, cx, cy, r * 0.7, pi, Object.assign({}, o, { lw: 1.2, dash: [10, 7], glow: false, alpha: 0.6 }));
    const sp = o.spokes ?? 5; if (sp && r > 60) for (let i = 0; i < sp; i++) { const a = rot * D + i * TWO / sp; stroke(c, [[cx + Math.cos(a) * r * hub, cy + Math.sin(a) * r * hub], [cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7]], cl((p - 0.5) / 0.4), Object.assign({}, o, { lw: (o.lw ?? 3) * 0.7 })); }
    BP.center(c, cx - r * 1.15, cy, cx + r * 1.15, cy, cl((p - 0.2) / 0.5)); BP.center(c, cx, cy - r * 1.15, cx, cy + r * 1.15, cl((p - 0.25) / 0.5));
  };
  BP.screw = (c, x, y, len = 220, d = 50, p = 1, o = {}) => {
    const hh = d * 0.7, hw = d * 1.7;
    const head = rectP(x - hw / 2, y, hw, hh); BP.fill(c, head, cl((p - 0.5) / 0.4), o); stroke(c, head, oc(cl(p / 0.35)), o);
    stroke(c, [[x - hw / 6, y], [x - hw / 6, y + hh]], oc(cl((p - 0.2) / 0.3)), Object.assign({}, o, { lw: 1.6 })); stroke(c, [[x + hw / 6, y], [x + hw / 6, y + hh]], oc(cl((p - 0.2) / 0.3)), Object.assign({}, o, { lw: 1.6 }));
    const sh = [[x - d / 2, y + hh], [x - d / 2, y + hh + len - d * 0.5], [x, y + hh + len], [x + d / 2, y + hh + len - d * 0.5], [x + d / 2, y + hh]];
    BP.fill(c, sh, cl((p - 0.5) / 0.4), o); stroke(c, sh, oc(cl((p - 0.15) / 0.45)), o);
    const th = [], n = Math.floor((len - d * 0.6) / (d * 0.32));
    for (let i = 0; i < n; i++) { const yy = y + hh + 14 + i * d * 0.32; th.push([[x - d / 2, yy], [x + d / 2, yy + d * 0.16]]); }
    th.forEach((s, i) => stroke(c, s, cl((p - 0.45 - i * 0.02) / 0.15), Object.assign({}, o, { lw: 1.5, tip: false, glow: false })));
    BP.center(c, x, y - 20, x, y + hh + len + 24, cl((p - 0.3) / 0.5));
  };
  BP.spring = (c, x0, y0, x1, y1, coils = 8, r = 30, p = 1, o = {}) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, pts = [[x0, y0]];
    const N = coils * 2; for (let i = 0; i <= N; i++) { const f = (i + 0.5) / (N + 1), s = i % 2 ? -1 : 1; pts.push([x0 + ux * L * f + nx * r * s, y0 + uy * L * f + ny * r * s]); }
    pts.push([x1, y1]); return stroke(c, pts, p, o);
  };
  BP.wheel = (c, cx, cy, r, rot = 0, p = 1, o = {}) => {
    BP.circle(c, cx, cy, r, oc(cl(p / 0.5)), Object.assign({}, o, { a0: rot }));
    BP.circle(c, cx, cy, r * 0.78, oc(cl((p - 0.1) / 0.5)), Object.assign({}, o, { a0: rot + 90 }));
    BP.circle(c, cx, cy, r * 0.62, oc(cl((p - 0.2) / 0.5)), Object.assign({}, o, { lw: (o.lw ?? 3) * 0.7, a0: rot }));
    BP.circle(c, cx, cy, r * 0.14, oc(cl((p - 0.3) / 0.4)), o);
    const n = o.spokes ?? 6; for (let i = 0; i < n; i++) { const a = rot * D + i * TWO / n; stroke(c, [[cx + Math.cos(a) * r * 0.14, cy + Math.sin(a) * r * 0.14], [cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62]], cl((p - 0.4) / 0.4), Object.assign({}, o, { lw: (o.lw ?? 3) * 0.8, tip: false })); }
    for (let i = 0; i < 24; i++) { const a = rot * D + i * TWO / 24; stroke(c, [[cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8], [cx + Math.cos(a) * r * 0.97, cy + Math.sin(a) * r * 0.97]], cl((p - 0.6) / 0.3), { lw: 1.4, glow: false, tip: false, alpha: 0.6, col: o.col, accent: o.accent }); }
    BP.center(c, cx - r * 1.12, cy, cx + r * 1.12, cy, cl((p - 0.3) / 0.5)); BP.center(c, cx, cy - r * 1.12, cx, cy + r * 1.12, cl((p - 0.35) / 0.5));
  };
  BP.bearing = (c, cx, cy, r, rot = 0, p = 1, o = {}) => {
    BP.circle(c, cx, cy, r, p, o); BP.circle(c, cx, cy, r * 0.5, p, o);
    const n = 9, br = r * 0.18; for (let i = 0; i < n; i++) { const a = rot * D + i * TWO / n; BP.circle(c, cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75, br, cl((p - 0.3 - i * 0.04) / 0.3), Object.assign({}, o, { lw: 2, tip: false })); }
  };
  BP.pipe = (c, pts, w = 40, p = 1, o = {}) => {
    const q = measureP(pts.slice()), A = [], B = [];
    for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; A.push([q[i][0] - dy / d * w / 2, q[i][1] + dx / d * w / 2]); B.push([q[i][0] + dy / d * w / 2, q[i][1] - dx / d * w / 2]); }
    if (o.fill !== false) { const poly = A.concat(B.slice().reverse()); BP.fill(c, poly, cl((p - 0.5) / 0.5), o); }
    stroke(c, A, p, o); stroke(c, B, p, o);
    BP.center && stroke(c, q, p, Object.assign({}, o, { lw: 1.2, dash: [26, 7, 4, 7], glow: false, tip: false, alpha: 0.5 }));
  };
  BP.flow = (c, pts, t, o = {}) => {
    const q = measureP(pts.slice()); if (q.len <= 0) return;
    const sp = o.speed ?? 160, gap = o.gap ?? 70, s = o.size ?? 16, col = o.accent ? pal.accent : (o.col || pal.line), a = o.a ?? 1;
    const off = ((t * sp) % gap + gap) % gap;
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = o.lw ?? 3.2; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let d = off; d < q.len; d += gap) {
      let i = 1; while (i < q.length - 1 && q.L[i] < d) i++;
      const p0 = q[i - 1], p1 = q[i], f = (d - q.L[i - 1]) / ((q.L[i] - q.L[i - 1]) || 1), x = p0[0] + (p1[0] - p0[0]) * f, y = p0[1] + (p1[1] - p0[1]) * f, ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      const fade = Math.min(1, d / 40, (q.len - d) / 40);
      c.save(); c.globalAlpha *= cl(fade); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(-s * 0.6, -s * 0.7); c.lineTo(s * 0.4, 0); c.lineTo(-s * 0.6, s * 0.7); c.stroke(); c.restore();
    }
    c.restore();
  };
  BP.figure = (c, x, y, h = 360, p = 1, o = {}) => {
    const s = h / 360, P_ = (cmds, cl_ = false) => path(cmds.map(cm => cm.map((v, i) => i === 0 ? v : (i % 2 ? x + v * s : y + v * s))), cl_);
    const parts = [
      P_([['A', 0, -322, 30, -90, 270]], true),
      P_([['M', -38, -280], ['Q', 0, -296, 38, -280], ['L', 52, -180], ['L', 40, -172], ['L', 26, -240], ['L', 24, -150], ['L', 34, 0], ['L', 12, 0], ['L', 0, -140], ['L', -12, 0], ['L', -34, 0], ['L', -24, -150], ['L', -26, -240], ['L', -40, -172], ['L', -52, -180], ['Z']], true),
    ];
    parts[1].push(parts[1][0]);
    parts.forEach((pt, i) => { BP.fill(c, pt, cl((p - 0.6) / 0.4), o); stroke(c, pt, oc(cl((p - i * 0.15) / 0.6)), o); });
    if (o.dim) BP.dim(c, x + 70 * s, y, x + 70 * s, y - h, o.dim, cl((p - 0.5) / 0.5), { off: -40, size: 26 });
  };
  BP.house = (c, x, y, w = 520, h = 520, p = 1, o = {}) => {
    const fl = o.floors ?? 2, wt = 26, roofH = h * 0.32, bodyH = h - roofH, fh = bodyH / fl;
    const wallL = rectP(x, y - bodyH, wt, bodyH), wallR = rectP(x + w - wt, y - bodyH, wt, bodyH);
    for (const wl of [wallL, wallR]) { BP.hatch(c, wl, cl((p - 0.45) / 0.4), { gap: 10 }); stroke(c, wl, oc(cl(p / 0.5)), o); }
    for (let i = 0; i <= fl; i++) { const sy = y - i * fh; const slab = rectP(x - (i === 0 ? 30 : 0), sy - (i === 0 ? 0 : 18), w + (i === 0 ? 60 : 0), 18); BP.hatch(c, slab, cl((p - 0.5 - i * 0.05) / 0.35), { gap: 9 }); stroke(c, slab, oc(cl((p - 0.1 - i * 0.06) / 0.5)), o); }
    const roof = [[x - 40, y - bodyH], [x + w / 2, y - h], [x + w + 40, y - bodyH]]; roof.closed = false; stroke(c, roof, oc(cl((p - 0.25) / 0.5)), o);
    stroke(c, [[x - 10, y - bodyH + 26], [x + w / 2, y - h + 34], [x + w + 10, y - bodyH + 26]], oc(cl((p - 0.35) / 0.5)), Object.assign({}, o, { lw: 1.6 }));
    const door = rectP(x + w * 0.62, y - fh * 0.78, w * 0.18, fh * 0.78); stroke(c, door, oc(cl((p - 0.55) / 0.35)), o);
    for (let i = 0; i < fl; i++) { const win = rectP(x + w * 0.16, y - (i + 1) * fh + fh * 0.32, w * 0.28, fh * 0.38); stroke(c, win, oc(cl((p - 0.6 - i * 0.05) / 0.3)), o); BP.line(c, win[0][0] + w * 0.14, win[0][1], win[0][0] + w * 0.14, win[2][1], cl((p - 0.7) / 0.25), { lw: 1.4, tip: false }); }
  };

  // ═════════════ captions ═════════════
  const CAPS = BP.capStyle = BP.capStyle || { y: 300, size: 88, maxW: 900, tag: true, box: true, lead: 0.12 };
  BP.capHide = BP.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.35; });
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); const w = s !== undefined ? s : WORDS[i].w; return String(w).replace(/[—–]+$/, '').toUpperCase(); };
  let CL = null;
  function capLayout() {
    if (CL) return CL;
    const m = mk(4, 4).getContext('2d'); CL = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW;
      const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { CL.push(null); continue; }
      let lines, ws;
      for (let tries = 0; tries < 6; tries++) {
        ws = idx.map(i => BP.textW(capWord(i, ph), size, { ls: 0.06 })); const sp = size * 0.32;
        lines = [[]]; let lw = 0;
        idx.forEach((i, k) => { const add = (lines[lines.length - 1].length ? sp : 0) + ws[k]; if (lw + add > maxW - 60 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(k); lw += (lines[lines.length - 1].length > 1 ? sp : 0) + ws[k]; });
        if (lines.length <= 2) break; size = Math.round(size * 0.88);
      }
      const sp = size * 0.32; const lineW = lines.map(L => L.reduce((a, k, j) => a + ws[k] + (j ? sp : 0), 0));
      CL.push({ ph, idx, ws, lines, lineW, size, sp, em: new Set(ph.em || []) });
    }
    return CL;
  }
  BP.captions = (c, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || BP.capHide(t)) return;
    const L = capLayout(); let k = -1;
    for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; const s = WORDS[it.idx[0]].s - (CAPS.lead ?? 0.12); if (t >= Math.max(0, s) && t < it.ph.end + 0.05) k = i; }
    if (k < 0) return; const it = L[k];
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const size = it.size, lh = size * 1.16, nL = it.lines.length, boxW = Math.max(...it.lineW) + 80, boxH = nL * lh + 46;
    const cy = (o.y ?? CAPS.y), y0 = cy - boxH / 2, x0 = 540 - boxW / 2;
    const tIn = Math.max(0, WORDS[it.idx[0]].s - (CAPS.lead ?? 0.12)), ab = oc(cl((t - tIn) / 0.22));
    const exitP = cl((t - (it.ph.end - 0.1)) / 0.1);
    c.globalAlpha *= 1 - exitP;
    if (CAPS.box !== false) {
      c.save(); c.globalAlpha *= 0.55 * ab; c.fillStyle = 'rgba(6,26,56,0.62)'; c.fillRect(x0, y0, boxW, boxH); c.restore();
      const tick = 22; c.save(); c.globalAlpha *= ab; c.strokeStyle = pal.line; c.lineWidth = 2.4; c.beginPath();
      for (const [cx_, cy_, sx, sy] of [[x0, y0, 1, 1], [x0 + boxW, y0, -1, 1], [x0, y0 + boxH, 1, -1], [x0 + boxW, y0 + boxH, -1, -1]]) { c.moveTo(cx_ + sx * tick, cy_); c.lineTo(cx_, cy_); c.lineTo(cx_, cy_ + sy * tick); }
      c.stroke(); c.globalAlpha *= 0.45; c.lineWidth = 1; c.strokeRect(x0 + 0.5, y0 + 0.5, boxW * oc(cl((t - tIn) / 0.3)), boxH); c.restore();
      if (CAPS.tag !== false) { c.save(); c.globalAlpha *= ab; BP.mono(c, `${BP.say('note')} ${String(k + 1).padStart(2, '0')}`, x0 + 4, y0 - 12, 22, { col: pal.lineDim }); c.restore(); }
    }
    it.lines.forEach((Lk, li) => {
      let xx = 540 - it.lineW[li] / 2; const by = y0 + 23 + lh * li + size * 0.86;
      Lk.forEach(kk => {
        const wi_ = it.idx[kk], ta = Math.max(tIn, WORDS[wi_].s - (CAPS.lead ?? 0.12)), u = cl((t - ta) / 0.16), w = it.ws[kk];
        if (u > 0) {
          const em = it.em.has(wi_);
          BP.text(c, capWord(wi_, it.ph), xx, by, size, { align: 'left', ls: 0.06, accent: em, p: oc(u), tip: false });
          if (em) { const ud = cl((t - ta - 0.1) / 0.3); if (ud > 0) { const uy = by + size * 0.16; const half = w / 2 * oc(ud); c.save(); c.strokeStyle = pal.accent; c.lineWidth = 2.4; c.beginPath(); c.moveTo(xx + w / 2 - half, uy); c.lineTo(xx + w / 2 + half, uy); c.stroke(); if (ud > 0.95) { arrowHead(c, xx + w, uy, 0, 14, pal.accent); arrowHead(c, xx, uy, Math.PI, 14, pal.accent); c.fillRect(xx - 1, uy - 12, 2, 24); c.fillRect(xx + w - 1, uy - 12, 2, 24); } c.restore(); } }
        }
        xx += w + it.sp;
      });
    });
    c.restore();
  };
  BP.capBottom = t => { const L = capLayout(); for (const it of L) if (it && t >= WORDS[it.idx[0]].s - 0.2 && t < it.ph.end) return (CAPS.y + (it.lines.length * it.size * 1.16 + 46) / 2); return CAPS.y + 80; };
})();
