/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ cad_kit.js · format "plano-tecnico" · TECHNICAL DRAWING kit (window.PT) ═══════════════════════
// A clean engineering sheet: white lines on flat cobalt blue that draw themselves, a real 3D wireframe engine (parts turn in
// space with hidden lines dashed), orthographic views projected from the SAME model, true section cuts (the cutting plane
// slices the mesh and the cut face is hatched), dimensions whose numbers count up while they draw, and a drafting cursor.
// Everything is a pure function of t. Nothing random at render time. Draw on K.
//
// ── LOOK ── flat cobalt (#0d3fa6) with a fine line grid and a dot grid, crisp near-white lines, ONE accent: signal yellow
//    (the "selected" colour) on the newest part only. No paper texture, no drafting tools: this is the digital drafting
//    table. Captions are white grotesk on the blue, the key word sits inside a yellow selection box with corner grips.
// ── FONTS ── Space Grotesk 700 (captions, labels) + JetBrains Mono 500/700 (numbers, dimensions, tags). Awaited before frame 0.
//
// ── SHEET (screen space, in back(T, K, t)) ──
//    PT.bg(K, t, o)             o: { drawIn: t0 (grid sweeps in), title: 'FECHADURA', code: 'PT-01', sheet: '1/3', scale: '2:1',
//                               cursor: [x, y] | t => [x, y] (coordinate readout follows it), frame: true }
//    PT.wipeOut(K, t, tCut, o)  TRANSITION in the OUTGOING scene's top(): a clean sheet sweeps across in the 0.32 s before tCut
//                               with a white scan edge and coordinate ticks. o: { dur: 0.32, dir: 1 (left→right) | -1 }
//
// ── 2D LINES (scene space in draw()) ── p = draw progress 0..1 (PT.prog(t, t0, dur)). o: { lw: 3, col, accent, dash, alpha, tip }
//    PT.line(K, x0, y0, x1, y1, p, o) · PT.rect(K, x, y, w, h, p, o) · PT.circle(K, cx, cy, r, p, o) · PT.arc(K, cx, cy, r, a0, a1, p, o)
//    PT.poly(K, pts, p, o) (closed) · PT.stroke(K, pts, p, o) (open polyline) · PT.center(K, x0, y0, x1, y1, p) dash-dot axis
//    PT.hatch(K, pts | [loops], p, o)  45° section hatching clipped to the shape (even-odd: holes stay empty). o: { gap: 13, ang: 45, accent }
//    PT.prog(t, t0, dur, ease) · PT.stagger(t, t0, i, gap, dur)
//
// ── 3D WIREFRAME ── models are lists of parts; a part = { mesh, at: [x, y, z], rot: [rx, ry, rz] deg, accent, alpha, lw }.
//    PT.box(w, h, d) · PT.cyl(r, h, n = 40, axis = 'y') · PT.tube(r0, r1, h, n, axis) · PT.extrude(profile2D, depth, axis = 'z')
//    (profile = [[x, y], ...] closed, y up, any winding) · PT.cone(r0, r1, h, n, axis)    → meshes centred on the origin.
//    PT.cam({ yaw, pitch, roll, s, cx, cy, persp: 0..1, D }) → a camera (scene px per model unit = s, centre cx, cy).
//    PT.model(K, parts, cam, p, o)    draws every part: visible edges solid, hidden edges dashed and dim (o.hidden: true),
//                                     faint face fill (o.fill: 0.05), edges draw in with p. Returns the screen bbox.
//    PT.views(K, parts, o, p)         the same model as THREE orthographic views (front, top, right side, third-angle layout)
//                                     + projection lines + view names. o: { cx, cy, s, gap: 70, names: true, iso: false }
//    PT.turn(t, t0, dur, from, to)    camera tween: { yaw, pitch } from → to (turn the iso model to face the front view).
//    PT.cut(K, parts, cam, plane, p, o)  slices the model with a plane { axis: 'x'|'y'|'z', at } : draws the translucent cutting
//                                     plane in 3D (o.plane: true), and the cut faces hatched (accent) with their outline.
//    PT.explode(t, t0, dur, dist)     exploded-view offset (spring), use per part along an axis.
//
// ── ANNOTATION ──
//    PT.dim(K, x0, y0, x1, y1, value, p, o)  dimension line; the number COUNTS UP while the line draws. o: { off: 50, unit: 'mm',
//                                     dec: 0, size: 30, accent, label (fixed text instead of a number) }
//    PT.radius(K, cx, cy, r, ang, value, p, o) · PT.angle(K, cx, cy, r, a0, a1, p, o)
//    PT.leader(K, tx, ty, x, y, label, p, o)  leader with arrow at the target, label on a shelf. o: { n (balloon number), accent, size: 38 }
//    PT.tag(K, str, x, y, o)          boxed mono tag ("VISTA A", "CORTE B-B"). o: { size: 24, p, accent, align }
//    PT.viewName(K, str, x, y, p, o)  view title with the section letters underlined (o.sub: 'ESC 2:1')
//    PT.cutMark(K, x0, y0, x1, y1, letter, p)  section line (thick ends + arrows + letters) across a view
//    PT.detail(K, cx, cy, r, letter, p, o)     detail circle (dash-dot) with its letter
//    PT.cursor(K, x, y, t, o)         drafting crosshair with pick box; o: { press: dt (click pulse), label }
//    PT.select(K, x, y, w, h, p, o)   yellow selection box with corner grips (the "selected" state of a part)
//    PT.counter(K, value, x, y, size, o)  mono number (o: { dec, suffix, prefix, align, accent })
//    PT.text(K, str, x, y, size, o)   Space Grotesk label (o: { align, weight, col, accent, p (wipe), ls })
//    PT.mono(K, str, x, y, size, o)   mono text (o: { p (typed), align, col, accent, weight })
//
// ── CAPTIONS ── PT.captions(K, t) in every scene's top(): the engine's phrases (PHRASES / captions.emphasize / swaps respected),
//    white Space Grotesk, left aligned at x 90, words snap in as they are spoken, the key word in a yellow selection box with
//    grips and a small mono layer tag above the block. Screen y 190-430. PT.capStyle = { y, size, maxW, x }, PT.capHide(t).
//
//    PT.pal palette · PT.say(key) kit words in the reel's language (front, top, side, section, detail, scale, sheet, layer...)
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const PT = window.PT = {};
  const D = Math.PI / 180, TWO = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const io = x => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const spr = (dt, f = 2.4, z = 0.42) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };

  const pal = PT.pal = {
    paper: '#0d3fa6', paperLt: '#1650c4', paperDk: '#082c7a', line: '#f2f7ff', dim: 'rgba(225,236,255,0.62)', faint: 'rgba(225,236,255,0.30)',
    grid: 'rgba(205,224,255,', accent: '#ffd43a', accentDk: '#e8b400', accentFill: 'rgba(255,212,58,', fill: 'rgba(220,234,255,',
  };
  const GROT = (s, w = 700) => `${w} ${s}px "Space Grotesk", "Fallback", sans-serif`;
  const MONO = (s, w = 500) => `${w} ${s}px "JetBrains Mono", "Fallback", monospace`;
  PT.font = GROT; PT.monoFont = MONO;

  const WORDS_ = {
    pt: { front: 'VISTA FRONTAL', top: 'VISTA SUPERIOR', side: 'VISTA LATERAL', iso: 'PERSPECTIVA', section: 'CORTE', detail: 'DETALHE', scale: 'ESC', sheet: 'FOLHA', layer: 'CAMADA', part: 'PEÇA' },
    es: { front: 'VISTA FRONTAL', top: 'VISTA SUPERIOR', side: 'VISTA LATERAL', iso: 'PERSPECTIVA', section: 'CORTE', detail: 'DETALLE', scale: 'ESC', sheet: 'HOJA', layer: 'CAPA', part: 'PIEZA' },
    en: { front: 'FRONT VIEW', top: 'TOP VIEW', side: 'SIDE VIEW', iso: 'ISOMETRIC', section: 'SECTION', detail: 'DETAIL', scale: 'SCALE', sheet: 'SHEET', layer: 'LAYER', part: 'PART' },
  };
  const langNow = () => { try { const l = String((typeof REEL !== 'undefined' && REEL.language) || 'pt').slice(0, 2); return WORDS_[l] ? l : 'en'; } catch (e) { return 'pt'; } };
  PT.say = k => (WORDS_[langNow()] || WORDS_.en)[k] || k;
  const decSep = () => langNow() === 'en' ? '.' : ',';
  const fmtNum = (v, dec = 0) => { const s = Math.abs(v).toFixed(dec); const [a, b] = s.split('.'); const g = a.replace(/\B(?=(\d{3})+(?!\d))/g, decSep() === ',' ? '.' : ','); return (v < 0 ? '-' : '') + g + (b ? decSep() + b : ''); };
  PT.num = fmtNum;

  // fonts before the first frame
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__pt) {
      const wrapped = function (k, src) {
        if (k === '__ptfonts') return Promise.all(['700 100px "Space Grotesk"', '500 100px "Space Grotesk"', '500 100px "JetBrains Mono"', '700 100px "JetBrains Mono"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__pt = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__ptfonts')) ASSETS.push(['__ptfonts', '']);
  } catch (e) { console.warn('cad_kit fonts: ' + e.message); }

  PT.prog = (t, t0, dur = 0.6, e) => { const x = cl((t - t0) / dur); return e ? e(x) : oc(x); };
  PT.stagger = (t, t0, i, gap = 0.08, dur = 0.5) => PT.prog(t, t0 + i * gap, dur);
  PT.explode = (t, t0, dur = 0.7, dist = 100) => dist * cl(spr(t - t0, 1.3, 0.55), 0, 1.15);
  const tScale = c => { const m = c.getTransform(); return Math.max(0.05, Math.hypot(m.a, m.b)); };

  // ═════════════ polyline engine ═════════════
  function measure(p) { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); p.L = L; p.len = L[L.length - 1] || 0; return p; }
  function partial(p, u) {
    if (!p.L) measure(p); if (u >= 1) return p.slice(); const target = p.len * u, out = [p[0]];
    for (let i = 1; i < p.length; i++) { if (p.L[i] <= target) { out.push(p[i]); continue; } const seg = p.L[i] - p.L[i - 1] || 1, f = (target - p.L[i - 1]) / seg; out.push([lp(p[i - 1][0], p[i][0], f), lp(p[i - 1][1], p[i][1], f)]); break; }
    return out;
  }
  function colOf(o) { return o.col || (o.accent ? pal.accent : pal.line); }
  PT.stroke = (c, pts, p = 1, o = {}) => {
    if (p <= 0 || !pts || pts.length < 2) return null;
    let q = pts; if (pts.closed) { q = pts.slice(); q.push(pts[0]); q.closed = true; }
    const part = partial(q, cl(p)); if (part.length < 2) return null;
    c.save(); if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    c.strokeStyle = colOf(o); c.lineWidth = o.lw || 3; c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.dash) c.setLineDash(o.dash);
    c.beginPath(); c.moveTo(part[0][0], part[0][1]); for (let i = 1; i < part.length; i++) c.lineTo(part[i][0], part[i][1]); c.stroke();
    const h = part[part.length - 1];
    if (p < 1 && o.tip !== false) { c.setLineDash([]); c.fillStyle = o.accent ? pal.accent : '#ffffff'; c.shadowColor = o.accent ? pal.accent : 'rgba(190,220,255,0.95)'; c.shadowBlur = 14; c.beginPath(); c.arc(h[0], h[1], (o.lw || 3) * 1.5 + 1.5, 0, TWO); c.fill(); }
    c.restore(); return h;
  };
  const rectP = (x, y, w, h) => { const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; p.closed = true; return p; };
  const circP = (cx, cy, r, a0 = -90, a1 = 270, n) => { n = n || Math.max(24, Math.ceil(Math.abs(a1 - a0) / 4)); const p = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
  PT.rectP = rectP; PT.circP = circP;
  PT.line = (c, x0, y0, x1, y1, p = 1, o = {}) => PT.stroke(c, [[x0, y0], [x1, y1]], p, o);
  PT.rect = (c, x, y, w, h, p = 1, o = {}) => PT.stroke(c, rectP(x, y, w, h), p, o);
  PT.circle = (c, cx, cy, r, p = 1, o = {}) => PT.stroke(c, circP(cx, cy, r), p, o);
  PT.arc = (c, cx, cy, r, a0, a1, p = 1, o = {}) => PT.stroke(c, circP(cx, cy, r, a0, a1), p, o);
  PT.poly = (c, pts, p = 1, o = {}) => { const q = pts.slice(); q.closed = true; return PT.stroke(c, q, p, o); };
  PT.center = (c, x0, y0, x1, y1, p = 1, o = {}) => PT.stroke(c, [[x0, y0], [x1, y1]], p, Object.assign({ lw: 1.6, dash: [26, 7, 4, 7], col: pal.dim, tip: false }, o));
  PT.hatch = (c, shape, p = 1, o = {}) => {
    if (p <= 0) return; const loops = Array.isArray(shape[0][0]) ? shape : [shape];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const L of loops) for (const [x, y] of L) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const gap = o.gap || 13, ang = (o.ang ?? 45) * D, diag = Math.hypot(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const n = Math.ceil(diag / gap), sweep = (x0 - 20) + (x1 - x0 + 40) * oc(p);
    c.save(); c.beginPath(); for (const L of loops) { c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) c.lineTo(L[i][0], L[i][1]); c.closePath(); }
    c.globalAlpha *= cl(p * 3); c.fillStyle = o.accent ? pal.accentFill + (o.fa ?? 0.16) + ')' : pal.fill + (o.fa ?? 0.08) + ')'; c.fill('evenodd'); c.restore(); c.save();
    c.beginPath(); for (const L of loops) { c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) c.lineTo(L[i][0], L[i][1]); c.closePath(); } c.clip('evenodd');
    c.beginPath(); c.rect(x0 - 20, y0 - 20, sweep - x0 + 20, y1 - y0 + 40); c.clip();
    c.strokeStyle = colOf(o); c.lineWidth = o.lw || 1.6; c.globalAlpha *= o.alpha ?? 0.9; c.beginPath();
    for (let i = -n; i <= n; i++) { const d = i * gap, ux = Math.cos(ang), uy = Math.sin(ang), px = mx - uy * d, py = my + ux * d; c.moveTo(px - ux * diag, py - uy * diag); c.lineTo(px + ux * diag, py + uy * diag); }
    c.stroke(); c.restore();
  };

  // ═════════════ text ═════════════
  PT.text = (c, str, x, y, size, o = {}) => {
    c.save(); c.font = GROT(size, o.weight || 700); c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic';
    if (o.ls) c.letterSpacing = (o.ls * size).toFixed(1) + 'px';
    const w = c.measureText(str).width; c.fillStyle = colOf(o); if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    if (o.p !== undefined && o.p < 1) { const x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2; c.beginPath(); c.rect(x0 - 4, y - size * 1.2, (w + 8) * cl(o.p), size * 1.6); c.clip(); }
    c.fillText(str, x, y); c.restore(); return w;
  };
  PT.textW = (str, size, w = 700) => { const m = document.createElement('canvas').getContext('2d'); m.font = GROT(size, w); return m.measureText(str).width; };
  PT.mono = (c, str, x, y, size, o = {}) => {
    const s = o.p !== undefined ? str.slice(0, Math.round(str.length * cl(o.p))) : str;
    c.save(); c.font = MONO(size, o.weight || 500); c.textAlign = o.align || 'left'; c.fillStyle = colOf(o); if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    if (o.ls) c.letterSpacing = o.ls + 'px'; c.fillText(s, x, y); const w = c.measureText(str).width; c.restore(); return w;
  };
  PT.tag = (c, str, x, y, o = {}) => {
    const size = o.size || 24, p = o.p ?? 1; if (p <= 0) return;
    c.save(); c.font = MONO(size, 700); const w = c.measureText(str).width + size * 0.9, h = size * 1.55;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    c.globalAlpha *= cl(p * 2); c.strokeStyle = colOf(o); c.lineWidth = 2; c.strokeRect(x0, y - h / 2, w * oc(p), h);
    if (o.accent) { c.fillStyle = pal.accent; c.fillRect(x0, y - h / 2, w * oc(p), h); }
    c.fillStyle = o.accent ? pal.paperDk : colOf(o); c.textBaseline = 'middle'; c.fillText(str.slice(0, Math.round(str.length * cl(p * 1.4))), x0 + size * 0.45, y + 1); c.restore();
    return w;
  };
  PT.counter = (c, value, x, y, size, o = {}) => PT.mono(c, (o.prefix || '') + fmtNum(value, o.dec || 0) + (o.suffix || ''), x, y, size, Object.assign({ weight: 700 }, o));

  // ═════════════ annotation ═════════════
  function arrowHead(c, x, y, ang, s, col) { c.save(); c.fillStyle = col; c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.lineTo(-s, -s * 0.34); c.lineTo(-s, s * 0.34); c.closePath(); c.fill(); c.restore(); }
  PT.arrowHead = arrowHead;
  PT.dim = (c, x0, y0, x1, y1, value, p = 1, o = {}) => {
    if (p <= 0) return; const off = o.off ?? 50, ang = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(ang), ny = Math.cos(ang);
    const ax = x0 + nx * off, ay = y0 + ny * off, bx = x1 + nx * off, by = y1 + ny * off, col = colOf(o), s = tScale(c);
    if (o.ext !== false) { PT.stroke(c, [[x0 + nx * 8, y0 + ny * 8], [ax + nx * 14 * Math.sign(off || 1), ay + ny * 14 * Math.sign(off || 1)]], cl(p * 3), { lw: 1.6, col: o.accent ? pal.accent : pal.dim, tip: false }); PT.stroke(c, [[x1 + nx * 8, y1 + ny * 8], [bx + nx * 14 * Math.sign(off || 1), by + ny * 14 * Math.sign(off || 1)]], cl(p * 3), { lw: 1.6, col: o.accent ? pal.accent : pal.dim, tip: false }); }
    const u = oc(cl((p - 0.15) / 0.65)), mx = (ax + bx) / 2, my = (ay + by) / 2;
    PT.stroke(c, [[mx, my], [lp(mx, ax, u), lp(my, ay, u)]], u > 0 ? 1 : 0, { lw: 2, col, tip: false }); PT.stroke(c, [[mx, my], [lp(mx, bx, u), lp(my, by, u)]], u > 0 ? 1 : 0, { lw: 2, col, tip: false });
    if (u > 0.96) { arrowHead(c, ax, ay, ang + Math.PI, 18, col); arrowHead(c, bx, by, ang, 18, col); }
    const size = o.size || 30, v = o.label !== undefined ? o.label : (o.prefix || '') + fmtNum((value || 0) * oc(cl((p - 0.1) / 0.8)), o.dec || 0) + (o.unit !== undefined ? (o.unit ? ' ' + o.unit : '') : '');
    c.save(); c.translate(mx, my); let a = ang; if (a > Math.PI / 2 || a < -Math.PI / 2) a += Math.PI; c.rotate(a); c.font = MONO(size, 700);
    const tw = c.measureText(v).width; c.globalAlpha *= cl((p - 0.1) * 4);
    c.fillStyle = pal.paper; c.fillRect(-tw / 2 - 10, -size * 0.62, tw + 20, size * 1.1);
    c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v, 0, -1); c.restore();
  };
  PT.radius = (c, cx, cy, r, angDeg, value, p = 1, o = {}) => {
    if (p <= 0) return; const a = angDeg * D, ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r, u = oc(p), col = colOf(o);
    PT.stroke(c, [[cx, cy], [lp(cx, ex, u), lp(cy, ey, u)]], 1, { lw: 2, col, tip: false }); if (u > 0.95) arrowHead(c, ex, ey, a, 18, col);
    const lx = cx + Math.cos(a) * r * 0.5, ly = cy + Math.sin(a) * r * 0.5 - 18; PT.mono(c, (o.prefix ?? 'R') + fmtNum(value * u, o.dec || 0), lx, ly, o.size || 28, { align: 'center', weight: 700, col, alpha: cl(p * 3) });
  };
  PT.angle = (c, cx, cy, r, a0, a1, p = 1, o = {}) => { if (p <= 0) return; const col = colOf(o); PT.arc(c, cx, cy, r, a0, lp(a0, a1, oc(p)), 1, { lw: 2, col, tip: false }); const am = (a0 + a1) / 2 * D; PT.mono(c, Math.round(Math.abs(a1 - a0) * oc(p)) + '°', cx + Math.cos(am) * (r + 34), cy + Math.sin(am) * (r + 34) + 10, o.size || 28, { align: 'center', weight: 700, col }); };
  PT.leader = (c, tx, ty, x, y, label, p = 1, o = {}) => {
    if (p <= 0) return; const col = colOf(o), size = o.size || 38, side = x >= tx ? 1 : -1, u = oc(cl(p / 0.6));
    const ex = lp(tx, x, u), ey = lp(ty, y, u); PT.stroke(c, [[tx, ty], [ex, ey]], 1, { lw: 2, col, tip: false });
    c.save(); c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 6, 0, TWO); c.fill(); c.restore();
    if (u >= 1) {
      const q = cl((p - 0.6) / 0.4); c.save(); c.font = GROT(size, 700); const w = c.measureText(label).width; c.restore();
      let lx = x; if (o.n !== undefined) { const r = size * 0.62; c.save(); c.strokeStyle = col; c.lineWidth = 2.4; c.beginPath(); c.arc(x + side * r, y, r * oc(q), 0, TWO); c.stroke(); c.restore(); PT.mono(c, String(o.n), x + side * r, y + size * 0.3, size * 0.8, { align: 'center', weight: 700, col, alpha: q }); lx = x + side * r * 2; }
      PT.line(c, lx, y, lx + side * (w + 24), y, q, { lw: 2, col, tip: false });
      PT.text(c, label, lx + side * 12, y - 12, size, { align: side > 0 ? 'left' : 'right', col, p: q });
    }
  };
  PT.viewName = (c, str, x, y, p = 1, o = {}) => { if (p <= 0) return; const w = PT.text(c, str, x, y, o.size || 32, { p, align: o.align || 'center', col: colOf(o), ls: 0.06 }); const x0 = (o.align === 'left') ? x : x - w / 2; PT.line(c, x0, y + 12, x0 + w, y + 12, p, { lw: 2, col: colOf(o), tip: false }); if (o.sub) PT.mono(c, o.sub, x, y + 46, 22, { align: o.align || 'center', col: pal.dim, alpha: cl(p * 2 - 1) }); };
  PT.cutMark = (c, x0, y0, x1, y1, letter, p = 1, o = {}) => {
    if (p <= 0) return; const ang = Math.atan2(y1 - y0, x1 - x0), ux = Math.cos(ang), uy = Math.sin(ang), col = o.accent === false ? pal.line : pal.accent;
    PT.stroke(c, [[x0, y0], [x1, y1]], p, { lw: 1.8, dash: [30, 8, 5, 8], col, tip: false });
    for (const [x, y, s] of [[x0, y0, 1], [x1, y1, -1]]) { PT.stroke(c, [[x, y], [x + ux * 40 * s, y + uy * 40 * s]], cl(p * 2), { lw: 6, col, tip: false }); const nx = -uy, ny = ux, ax = x + ux * 20 * s, ay = y + uy * 20 * s; PT.stroke(c, [[ax, ay], [ax - nx * 46, ay - ny * 46]], cl(p * 2 - 0.5), { lw: 2.4, col, tip: false }); if (p > 0.6) arrowHead(c, ax - nx * 46, ay - ny * 46, Math.atan2(-ny, -nx), 18, col); PT.text(c, letter, ax - nx * 46 - ux * 26 * s, ay - ny * 46 - 14, 40, { col, alpha: cl(p * 3 - 1.5) }); }
  };
  PT.detail = (c, cx, cy, r, letter, p = 1, o = {}) => { PT.stroke(c, circP(cx, cy, r), p, { lw: 2.2, dash: [24, 7, 4, 7], col: o.accent ? pal.accent : pal.line, tip: false }); PT.text(c, letter, cx + r * 0.78, cy - r * 0.78 - 8, 40, { col: o.accent ? pal.accent : pal.line, alpha: cl(p * 2 - 1) }); };
  PT.cursor = (c, x, y, t, o = {}) => {
    const pr = o.press !== undefined ? Math.max(0, 1 - Math.abs(o.press) / 0.18) * (o.press >= 0 ? 1 : 0) : 0, s = 1 - pr * 0.25;
    c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.globalAlpha *= o.alpha ?? 1; c.beginPath(); c.moveTo(x - 70, y); c.lineTo(x - 14, y); c.moveTo(x + 14, y); c.lineTo(x + 70, y); c.moveTo(x, y - 70); c.lineTo(x, y - 14); c.moveTo(x, y + 14); c.lineTo(x, y + 70); c.stroke();
    c.strokeRect(x - 12 * s, y - 12 * s, 24 * s, 24 * s); if (pr > 0) { c.strokeStyle = pal.accent; c.lineWidth = 3; c.globalAlpha *= pr; c.beginPath(); c.arc(x, y, 24 + (1 - pr) * 40, 0, TWO); c.stroke(); }
    c.restore(); if (o.label) PT.mono(c, o.label, x + 24, y - 24, 22, { col: pal.line, alpha: o.alpha ?? 1 });
  };
  PT.select = (c, x, y, w, h, p = 1, o = {}) => {
    if (p <= 0) return; const a = oc(p); c.save(); c.globalAlpha *= cl(p * 3); c.strokeStyle = pal.accent; c.lineWidth = 2.4; c.setLineDash([12, 8]); c.lineDashOffset = -(o.t || 0) * 40;
    const cx = x + w / 2, cy = y + h / 2, ww = w * lp(1.12, 1, a), hh = h * lp(1.12, 1, a); c.strokeRect(cx - ww / 2, cy - hh / 2, ww, hh); c.setLineDash([]);
    c.fillStyle = pal.accent; for (const [gx, gy] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) c.fillRect(cx - ww / 2 + gx * ww - 7, cy - hh / 2 + gy * hh - 7, 14, 14);
    c.restore();
  };

  // ═════════════ 3D meshes ═════════════
  // mesh = { v: [[x,y,z]], f: [[i...]] (outward CCW seen from outside), smooth: Set of edge keys that are soft (cylinder sides) }
  const key = (a, b) => a < b ? a + '_' + b : b + '_' + a;
  PT.box = (w, h, d) => { const x = w / 2, y = h / 2, z = d / 2; return finish({ v: [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]], f: [[4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3], [5, 1, 2, 6], [7, 6, 2, 3], [0, 1, 5, 4]] }); };
  function axisMap(axis) { return axis === 'x' ? (a, b, c) => [c, a, b] : axis === 'z' ? (a, b, c) => [a, b, c] : (a, b, c) => [a, c, b]; }
  // revolve a profile: rings [[r, h], ...] around an axis, n segments
  function lathe(rings, n, axis, capBottom = true, capTop = true) {
    const m = axisMap(axis), v = [], f = [], smooth = new Set();
    rings.forEach(([r, h]) => { for (let i = 0; i < n; i++) { const a = i / n * TWO; v.push(axis === 'z' ? [Math.cos(a) * r, Math.sin(a) * r, h] : axis === 'x' ? [h, Math.cos(a) * r, Math.sin(a) * r] : [Math.cos(a) * r, h, -Math.sin(a) * r]); } });
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, c2 = (k + 1) * n + (i + 1) % n, d = (k + 1) * n + i; f.push([a, b, c2, d]); smooth.add(key(a, d)); }
    if (capBottom) f.push([...Array(n).keys()].reverse());
    if (capTop) f.push([...Array(n).keys()].map(i => (rings.length - 1) * n + i));
    return finish({ v, f, smooth });
  }
  PT.cyl = (r, h, n = 40, axis = 'y') => lathe([[r, -h / 2], [r, h / 2]], n, axis);
  PT.cone = (r0, r1, h, n = 40, axis = 'y') => lathe([[r0, -h / 2], [r1, h / 2]], n, axis);
  PT.lathe = (rings, n = 40, axis = 'y') => lathe(rings, n, axis);
  PT.tube = (r0, r1, h, n = 40, axis = 'y') => {   // hollow cylinder (outer r0, inner r1)
    const o = lathe([[r0, -h / 2], [r0, h / 2]], n, axis, false, false), i = lathe([[r1, h / 2], [r1, -h / 2]], n, axis, false, false), off = o.v.length;
    const v = o.v.concat(i.v), f = o.f.slice(), smooth = new Set(o.smooth); i.f.forEach(q => f.push(q.map(x => x + off))); i.smooth.forEach(k => { const [a, b] = k.split('_').map(Number); smooth.add(key(a + off, b + off)); });
    for (let s = 0; s < n; s++) { const s1 = (s + 1) % n; f.push([s1, s, off + n + s, off + n + s1]); f.push([n + s, n + s1, off + s1, off + s]); }
    return finish({ v, f, smooth });
  };
  PT.extrude = (prof, depth, axis = 'z') => {
    const n = prof.length, v = [], f = [], d = depth / 2;
    let area = 0; for (let i = 0; i < n; i++) { const [x0, y0] = prof[i], [x1, y1] = prof[(i + 1) % n]; area += x0 * y1 - x1 * y0; }
    const P = area < 0 ? prof.slice().reverse() : prof;
    const put = (x, y, z) => v.push(axis === 'x' ? [z, y, x] : axis === 'y' ? [x, z, y] : [x, y, z]);
    P.forEach(([x, y]) => put(x, y, d)); P.forEach(([x, y]) => put(x, y, -d));   // profile in y-up units
    f.push([...Array(n).keys()]); f.push([...Array(n).keys()].map(i => n + i).reverse());
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push([i, n + i, n + j, j]); }
    const smooth = new Set(); for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c2 = P[(i + 1) % n]; const a1 = Math.atan2(b[1] - a[1], b[0] - a[0]), a2 = Math.atan2(c2[1] - b[1], c2[0] - b[0]); let da = Math.abs(a2 - a1); if (da > Math.PI) da = TWO - da; if (da < 22 * D) smooth.add(key(i, n + i)); }
    return finish({ v, f, smooth });
  };
  function normalOf(v, face) { let x = 0, y = 0, z = 0; for (let i = 0; i < face.length; i++) { const a = v[face[i]], b = v[face[(i + 1) % face.length]]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); } const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }
  function finish(m) {
    m.smooth = m.smooth || new Set(); const E = new Map();
    m.f.forEach((face, fi) => { for (let i = 0; i < face.length; i++) { const a = face[i], b = face[(i + 1) % face.length], k = key(a, b); if (!E.has(k)) E.set(k, { a: Math.min(a, b), b: Math.max(a, b), f: [] }); E.get(k).f.push(fi); } });
    m.edges = [...E.values()]; const N = m.f.map(face => normalOf(m.v, face));
    m.edges.forEach(e => { e.soft = m.smooth.has(key(e.a, e.b)); if (e.f.length === 2) { const a = N[e.f[0]], b = N[e.f[1]]; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > 0.9995) e.flat = true; } });
    m.edges = m.edges.filter(e => !e.flat);
    // orientation fix: if the mesh is inside-out (normals pointing at the centroid), flip every face
    let cx = 0, cy = 0, cz = 0; m.v.forEach(p => { cx += p[0]; cy += p[1]; cz += p[2]; }); cx /= m.v.length; cy /= m.v.length; cz /= m.v.length;
    let s = 0; m.f.forEach(face => { const n = normalOf(m.v, face), p = m.v[face[0]]; s += n[0] * (p[0] - cx) + n[1] * (p[1] - cy) + n[2] * (p[2] - cz); });
    if (s < 0) m.f = m.f.map(face => face.slice().reverse());
    return m;
  }

  // ═════════════ camera + projection ═════════════
  PT.cam = (o = {}) => Object.assign({ yaw: -35, pitch: 28, roll: 0, s: 1, cx: 540, cy: 960, persp: 0, D: 1400 }, o);
  PT.turn = (t, t0, dur, from, to) => { const u = io(cl((t - t0) / dur)); return { yaw: lp(from.yaw, to.yaw, u), pitch: lp(from.pitch, to.pitch, u) }; };
  function xform(p, part) {   // part transform: rotate (deg) then translate
    let [x, y, z] = p; const r = part.rot;
    if (r) { const [ax, ay, az] = r.map(a => a * D);
      if (ax) { const c = Math.cos(ax), s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c]; }
      if (ay) { const c = Math.cos(ay), s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c]; }
      if (az) { const c = Math.cos(az), s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c]; } }
    const a = part.at || [0, 0, 0]; return [x + a[0], y + a[1], z + a[2]];
  }
  function view(p, cam) {   // world → camera space (x right, y up, z toward viewer)
    let [x, y, z] = p; const ya = cam.yaw * D, pa = cam.pitch * D;
    { const c = Math.cos(ya), s = Math.sin(ya); [x, z] = [x * c + z * s, -x * s + z * c]; }
    { const c = Math.cos(pa), s = Math.sin(pa); [y, z] = [y * c - z * s, y * s + z * c]; }
    if (cam.roll) { const c = Math.cos(cam.roll * D), s = Math.sin(cam.roll * D); [x, y] = [x * c - y * s, x * s + y * c]; }
    return [x, y, z];
  }
  function proj(q, cam) { const k = cam.persp ? lp(1, cam.D / Math.max(1, cam.D - q[2] * cam.s), cam.persp) : 1; return [cam.cx + q[0] * cam.s * k, cam.cy - q[1] * cam.s * k, q[2]]; }
  PT.project = (p, cam) => proj(view(p, cam), cam);
  function rotN(n, part, cam) { const o = xform(n, Object.assign({}, part, { at: [0, 0, 0] })); return view(o, cam); }

  function partGeom(part, cam) {
    const m = part.mesh, W = m.v.map(p => xform(p, part)), V = W.map(p => view(p, cam)), S = V.map(q => proj(q, cam));
    const front = m.f.map(face => {   // facing the viewer?
      const n = normalOf(V, face); if (!cam.persp) return n[2] > 1e-4;
      const p = V[face[0]], dz = cam.D / cam.s; return n[0] * (0 - p[0]) + n[1] * (0 - p[1]) + n[2] * (dz - p[2]) > 0;
    });
    return { W, V, S, front };
  }
  PT.model = (c, parts, cam, p = 1, o = {}) => {
    if (p <= 0) return null; let bb = [1e9, 1e9, -1e9, -1e9]; const s = tScale(c);
    const geoms = parts.map(pt => ({ pt, g: partGeom(pt, cam) }));
    // faint face fill (painter order)
    if ((o.fill ?? 0.05) > 0) {
      const faces = []; geoms.forEach(({ pt, g }) => pt.mesh.f.forEach((face, fi) => { if (g.front[fi]) faces.push({ pt, pts: face.map(i => g.S[i]), z: face.reduce((a, i) => a + g.V[i][2], 0) / face.length }); }));
      faces.sort((a, b) => a.z - b.z); c.save();
      for (const F of faces) { const fa = (F.pt.fill ?? o.fill ?? 0.05) * cl(p * 1.6 - 0.4) * (F.pt.alpha ?? 1); if (fa <= 0) continue; c.fillStyle = F.pt.accent ? pal.accentFill + (fa * 2.2) + ')' : pal.fill + fa + ')'; c.beginPath(); F.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
      c.restore();
    }
    let idx = 0; const total = geoms.reduce((a, { pt }) => a + pt.mesh.edges.length, 0) || 1;
    for (const { pt, g } of geoms) {
      const col = pt.accent ? pal.accent : (pt.col || pal.line), al = pt.alpha ?? 1, pp = pt.p ?? 1;
      c.save(); c.lineCap = 'round'; c.globalAlpha *= al;
      const vis = new Path2D(), hid = new Path2D(); let hasH = false;
      for (const e of pt.mesh.edges) {
        const fr = e.f.map(fi => g.front[fi]), anyF = fr.some(Boolean), allF = fr.every(Boolean);
        const sil = e.f.length < 2 || fr[0] !== fr[1];
        const k = idx++; const u = cl(((p * pp) * total * 1.25 - k) / Math.max(1, total * 0.25));
        if (e.soft && !sil) continue;
        if (u <= 0) continue;
        const A = g.S[e.a], B = g.S[e.b], bx = lp(A[0], B[0], cl(u)), by = lp(A[1], B[1], cl(u));
        bb = [Math.min(bb[0], A[0], B[0]), Math.min(bb[1], A[1], B[1]), Math.max(bb[2], A[0], B[0]), Math.max(bb[3], A[1], B[1])];
        if (anyF) { vis.moveTo(A[0], A[1]); vis.lineTo(bx, by); } else if (o.hidden !== false) { hid.moveTo(A[0], A[1]); hid.lineTo(bx, by); hasH = true; }
      }
      if (hasH) { c.save(); c.strokeStyle = pt.accent ? pal.accent : pal.dim; c.globalAlpha *= 0.55; c.lineWidth = (pt.lw || 3) * 0.55; c.setLineDash([10, 8]); c.stroke(hid); c.restore(); }
      c.shadowColor = pt.accent ? 'rgba(255,212,58,0.6)' : 'rgba(200,225,255,0.45)'; c.shadowBlur = 8; c.strokeStyle = col; c.lineWidth = pt.lw || 3; c.lineJoin = 'round'; c.stroke(vis); c.restore();
    }
    return { x: bb[0], y: bb[1], w: bb[2] - bb[0], h: bb[3] - bb[1], cx: (bb[0] + bb[2]) / 2, cy: (bb[1] + bb[3]) / 2 };
  };
  PT.views = (c, parts, o = {}, p = 1) => {
    const s = o.s || 1, gap = o.gap ?? 70, cx = o.cx ?? 400, cy = o.cy ?? 1080;
    let bx = [1e9, -1e9], by = [1e9, -1e9], bz = [1e9, -1e9];
    parts.forEach(pt => pt.mesh.v.forEach(v => { const w = xform(v, pt); bx = [Math.min(bx[0], w[0]), Math.max(bx[1], w[0])]; by = [Math.min(by[0], w[1]), Math.max(by[1], w[1])]; bz = [Math.min(bz[0], w[2]), Math.max(bz[1], w[2])]; }));
    const W_ = (bx[1] - bx[0]) * s, H_ = (by[1] - by[0]) * s, D_ = (bz[1] - bz[0]) * s, mx = (bx[0] + bx[1]) / 2, my = (by[0] + by[1]) / 2, mz = (bz[0] + bz[1]) / 2;
    const fC = PT.cam({ yaw: 0, pitch: 0, s, cx: cx - mx * s, cy: cy + my * s });
    const tC = PT.cam({ yaw: 0, pitch: 90, s, cx: cx - mx * s, cy: cy - H_ / 2 - gap - D_ / 2 - mz * s });
    const sC = PT.cam({ yaw: -90, pitch: 0, s, cx: cx + W_ / 2 + gap + D_ / 2 + mz * s, cy: cy + my * s });
    const pf = cl(p * 3), pt_ = cl(p * 3 - 1), ps = cl(p * 3 - 1.6);
    // projection lines
    const pl = cl(p * 2.2 - 0.3), L = { lw: 1.2, col: pal.faint, dash: [6, 8], tip: false };
    if (pl > 0) {
      [cx - W_ / 2, cx + W_ / 2].forEach(x => PT.line(c, x, cy - H_ / 2 - 8, x, cy - H_ / 2 - gap - D_ - 8, pl, L));
      [cy - H_ / 2, cy + H_ / 2].forEach(y => PT.line(c, cx + W_ / 2 + 8, y, cx + W_ / 2 + gap + D_ + 8, y, pl, L));
    }
    PT.model(c, parts, fC, pf, { hidden: true, fill: 0.04 });
    PT.model(c, parts, tC, pt_, { hidden: true, fill: 0.04 });
    PT.model(c, parts, sC, ps, { hidden: true, fill: 0.04 });
    if (o.names !== false) {
      PT.viewName(c, PT.say('front'), cx, cy + H_ / 2 + 64, cl(p * 3 - 0.6), { size: 28 });
      PT.viewName(c, PT.say('top'), cx, cy - H_ / 2 - gap - D_ - 30, cl(p * 3 - 1.3), { size: 28 });
      const fw = PT.textW(PT.say('front'), 28) / 2, sw_ = PT.textW(PT.say('side'), 28) / 2, crowd = cx + fw + 24 > cx + W_ / 2 + gap + D_ / 2 - sw_;
      PT.viewName(c, PT.say('side'), cx + W_ / 2 + gap + D_ / 2, cy + H_ / 2 + 64 + (crowd ? 58 : 0), cl(p * 3 - 1.9), { size: 28 });
    }
    return { front: { cx, cy, w: W_, h: H_ }, top: { cx, cy: cy - H_ / 2 - gap - D_ / 2, w: W_, h: D_ }, side: { cx: cx + W_ / 2 + gap + D_ / 2, cy, w: D_, h: H_ }, cams: { front: fC, top: tC, side: sC } };
  };

  // ── section: slice every part with a plane, chain the segments into loops ──
  function sliceLoops(part, plane) {
    const ax = { x: 0, y: 1, z: 2 }[plane.axis || 'x'], at = plane.at || 0, m = part.mesh, W = m.v.map(p => xform(p, part)), segs = [];
    for (const face of m.f) {
      const pts = []; for (let i = 0; i < face.length; i++) { const A = W[face[i]], B = W[face[(i + 1) % face.length]], da = A[ax] - at, db = B[ax] - at; if ((da <= 0 && db > 0) || (da > 0 && db <= 0)) { const f = da / (da - db); pts.push([lp(A[0], B[0], f), lp(A[1], B[1], f), lp(A[2], B[2], f)]); } }
      if (pts.length >= 2) segs.push([pts[0], pts[1]]);
    }
    const loops = [], used = new Array(segs.length).fill(false), eq = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-3;
    for (let i = 0; i < segs.length; i++) {
      if (used[i]) continue; used[i] = true; const L = [segs[i][0], segs[i][1]];
      for (let guard = 0; guard < segs.length; guard++) { const end = L[L.length - 1]; let found = false;
        for (let j = 0; j < segs.length; j++) { if (used[j]) continue; if (eq(segs[j][0], end)) { L.push(segs[j][1]); used[j] = true; found = true; break; } if (eq(segs[j][1], end)) { L.push(segs[j][0]); used[j] = true; found = true; break; } }
        if (!found || eq(L[L.length - 1], L[0])) break; }
      if (L.length > 2) loops.push(L);
    }
    return loops;
  }
  PT.slice = sliceLoops;
  PT.cut = (c, parts, cam, plane, p = 1, o = {}) => {
    if (p <= 0) return; const ax = plane.axis || 'x', at = plane.at || 0;
    if (o.plane !== false) {   // translucent plane in 3D, slides in
      const ext = o.ext || 220, u = oc(cl(p / 0.5)), corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const e = ext * (0.6 + 0.4 * u); return ax === 'x' ? [at, a * e, b * e] : ax === 'y' ? [a * e, at, b * e] : [a * e, b * e, at]; });
      const P2 = corners.map(q => PT.project(q, cam)); c.save(); c.globalAlpha *= 0.85 * cl(p * 3) * (o.planeAlpha ?? 1); c.fillStyle = pal.accentFill + '0.10)'; c.beginPath(); P2.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
      c.strokeStyle = pal.accent; c.lineWidth = 2; c.setLineDash([16, 8]); c.stroke(); c.restore();
      if (o.letter) PT.text(c, o.letter, P2[1][0] + 18, P2[1][1] - 6, 44, { accent: true, alpha: cl(p * 3 - 1), align: 'left' });
    }
    const q = cl((p - 0.35) / 0.65); if (q <= 0) return;
    const loops = []; parts.forEach(pt => { if (pt.noCut) return; sliceLoops(pt, plane).forEach(L => loops.push(L.map(v => PT.project(v, cam)))); });
    if (!loops.length) return; PT.hatch(c, loops, q, { accent: true, gap: 11, fa: 0.22 });
    loops.forEach(L => { const q2 = L.slice(); q2.closed = true; PT.stroke(c, q2, q, { lw: 3, accent: true, tip: false }); });
  };

  // ═════════════ sheet ═════════════
  let GRID = null;
  function gridCanvas() {
    if (GRID) return GRID; const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const g = cv.getContext('2d');
    const gr = g.createRadialGradient(540, 820, 100, 540, 960, 1250); gr.addColorStop(0, pal.paperLt); gr.addColorStop(0.55, pal.paper); gr.addColorStop(1, pal.paperDk); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    g.strokeStyle = pal.grid + '0.07)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= 1080; x += 30) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, 1920); } for (let y = 0; y <= 1920; y += 30) { g.moveTo(0, y + 0.5); g.lineTo(1080, y + 0.5); } g.stroke();
    g.strokeStyle = pal.grid + '0.14)'; g.beginPath(); for (let x = 0; x <= 1080; x += 150) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, 1920); } for (let y = 0; y <= 1920; y += 150) { g.moveTo(0, y + 0.5); g.lineTo(1080, y + 0.5); } g.stroke();
    g.fillStyle = pal.grid + '0.35)'; for (let x = 0; x <= 1080; x += 150) for (let y = 0; y <= 1920; y += 150) g.fillRect(x - 2, y - 2, 4, 4);
    GRID = cv; return cv;
  }
  PT.bg = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = pal.paper; c.fillRect(0, 0, 1080, 1920);
    const sw = o.drawIn !== undefined ? oc(cl((t - o.drawIn) / 0.8)) : 1;
    c.save(); c.beginPath(); c.rect(0, 0, 1080, 1920 * sw + 2); c.clip(); c.drawImage(gridCanvas(), 0, 0); c.restore();
    if (sw < 1) { c.save(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(0, 1920 * sw - 1, 1080, 2); c.restore(); }
    if (o.frame !== false) {
      c.strokeStyle = 'rgba(235,244,255,0.55)'; c.lineWidth = 2; c.strokeRect(36, 36, 1008, 1848);
      c.fillStyle = 'rgba(235,244,255,0.45)'; c.font = MONO(18, 500); c.textAlign = 'center';
      for (let i = 1; i < 7; i++) { const x = 36 + i * 1008 / 7; c.fillRect(x, 36, 1.5, 12); c.fillRect(x, 1872, 1.5, 12); }
      for (let i = 1; i < 12; i++) { const y = 36 + i * 1848 / 12; c.fillRect(36, y, 12, 1.5); c.fillRect(1032, y, 12, 1.5); }
      const cur = typeof o.cursor === 'function' ? o.cursor(t) : o.cursor;
      const X_ = cur ? cur[0] : 540 + Math.sin(t * 0.7) * 60, Y_ = cur ? cur[1] : 960 + Math.cos(t * 0.6) * 50;
      c.textAlign = 'left'; c.fillStyle = 'rgba(235,244,255,0.7)'; c.font = MONO(20, 500);
      c.fillText(`X ${fmtNum(X_ * 0.25, 2).padStart(7, ' ')}   Y ${fmtNum((1920 - Y_) * 0.25, 2).padStart(7, ' ')}`, 60, 74);
      c.textAlign = 'right'; c.fillText(`${o.code || 'PT-01'} · ${PT.say('sheet')} ${o.sheet || '1/1'} · ${PT.say('scale')} ${o.scale || '1:1'}`, 1020, 74);
      // axis triad, bottom-left (sits under the Instagram caption: texture only)
      c.save(); c.translate(84, 1820); c.strokeStyle = 'rgba(235,244,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(60, 0); c.moveTo(0, 0); c.lineTo(0, -60); c.stroke(); c.font = MONO(18, 700); c.fillStyle = 'rgba(235,244,255,0.75)'; c.textAlign = 'left'; c.fillText('X', 66, 6); c.fillText('Y', -6, -68); c.restore();
      if (o.title) { c.textAlign = 'right'; c.font = GROT(30, 700); c.fillStyle = 'rgba(240,247,255,0.8)'; c.fillText(o.title, 1020, 1836); c.font = MONO(18, 500); c.fillStyle = 'rgba(235,244,255,0.55)'; c.fillText(PT.say('part') + ' · ' + (o.code || 'PT-01'), 1020, 1862); }
    }
    c.restore();
  };
  PT.wipeOut = (c, t, tCut, o = {}) => {
    const dur = o.dur || 0.32, u = cl((t - (tCut - dur)) / dur); if (u <= 0 || t >= tCut) return;
    const dir = o.dir || 1, e = io(u), x = dir > 0 ? 1080 * e : 1080 * (1 - e);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); if (dir > 0) c.rect(0, 0, x, 1920); else c.rect(x, 0, 1080 - x, 1920); c.clip(); c.drawImage(gridCanvas(), 0, 0); c.restore();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(200,230,255,1)'; c.shadowBlur = 24; c.fillRect(x - 2, 0, 4, 1920); c.shadowBlur = 0;
    c.font = MONO(18, 700); c.fillStyle = '#ffffff'; for (let y = 120; y < 1900; y += 120) { c.fillRect(x - 16, y, 32, 2); c.fillText(String(Math.round(y * 0.25)), x + 10 * dir, y - 6); } c.restore();
  };

  // ═════════════ captions ═════════════
  const CAPS = PT.capStyle = PT.capStyle || { y: 210, x: 92, size: 74, maxW: 900, lead: 0.12 };
  PT.capHide = PT.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/[—–]+$/, ''); };
  let CL = null;
  function capLayout() {
    if (CL) return CL; CL = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW;
      const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { CL.push(null); continue; }
      let lines, ws, sp;
      for (let k = 0; k < 6; k++) {
        ws = idx.map(i => PT.textW(capWord(i, ph), size) + ((ph.em || []).includes(i) ? size * 0.4 : 0)); sp = size * 0.28; lines = [[]]; let lw = 0;
        idx.forEach((i, j) => { const add = (lines[lines.length - 1].length ? sp : 0) + ws[j]; if (lw + add > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(j); lw += (lines[lines.length - 1].length > 1 ? sp : 0) + ws[j]; });
        if (lines.length <= 3) break; size = Math.round(size * 0.9);
      }
      CL.push({ ph, idx, ws, lines, size, sp, em: new Set(ph.em || []) });
    }
    return CL;
  }
  PT.captions = (c, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || PT.capHide(t)) return;
    const L = capLayout(); let k = -1, lead = CAPS.lead ?? 0.12;
    for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - lead) && t < it.ph.end + 0.05) k = i; }
    if (k < 0) return; const it = L[k], size = it.size, lh = size * 1.18, x0 = o.x ?? CAPS.x, y0 = o.y ?? CAPS.y;
    const tIn = Math.max(0, WORDS[it.idx[0]].s - lead), exitP = cl((t - (it.ph.end - 0.08)) / 0.1);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= 1 - exitP;
    PT.mono(c, `${PT.say('layer')} ${String(k + 1).padStart(2, '0')}  ·  ${fmtNum(WORDS[it.idx[0]].s, 2)} s`, x0 + 2, y0 - 18, 21, { col: pal.dim, alpha: cl((t - tIn) / 0.2) });
    PT.line(c, x0, y0 - 6, x0 + 340, y0 - 6, cl((t - tIn) / 0.3), { lw: 1.4, col: pal.dim, tip: false });
    it.lines.forEach((Lk, li) => {
      let xx = x0; const by = y0 + 20 + lh * li + size * 0.82;
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(tIn, WORDS[wi_].s - lead), u = cl((t - ta) / 0.14), w = it.ws[j], em = it.em.has(wi_), word = capWord(wi_, it.ph);
        if (u > 0) {
          const dy = (1 - oc(u)) * 18;
          if (em) {
            const pad = size * 0.2, bw = w, bx = xx, byy = by - size * 0.86, bh = size * 1.12, sp = cl((t - ta) / 0.25);
            c.save(); c.fillStyle = pal.accent; c.globalAlpha *= sp; c.fillRect(bx, byy + (1 - oc(sp)) * bh * 0.5, bw * oc(sp), bh * oc(sp)); c.restore();
            PT.select(c, bx, byy, bw, bh, sp, { t });
            PT.text(c, word, bx + pad, by + dy, size, { align: 'left', col: pal.paperDk, alpha: oc(u) });
          } else PT.text(c, word, xx, by + dy, size, { align: 'left', col: pal.line, alpha: oc(u) });
        }
        xx += w + it.sp;
      });
    });
    c.restore();
  };
  PT.capBottom = t => { const L = capLayout(); for (const it of L) if (it && t >= WORDS[it.idx[0]].s - 0.2 && t < it.ph.end) return CAPS.y + 20 + it.lines.length * it.size * 1.18; return CAPS.y + 120; };
})();
