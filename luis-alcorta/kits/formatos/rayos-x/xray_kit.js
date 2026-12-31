/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ xray_kit.js · format "rayos-x" · X-RAY CUTAWAY kit (window.XR) ═══════════════════════
// An everyday object drawn twice: the SOLID look (flat illustrated plastic and metal) and its X-RAY (glowing cyan, denser
// parts brighter, edges enhanced like a radiograph). A scanner lens (band, circle, wipe or full frame) decides where you see
// which: the object turns transparent where the scanner passes and shows how it works inside, with labels.
// Everything is a pure function of t. Nothing random at render time. Draw on K.
//
// ── LOOK ── deep blue-black light box (#050e19) with a film frame, exam readouts and a faint scan raster; X-ray in cyan
//    (rgb 150,215,255) that adds up where parts overlap; ONE accent, warm amber, for the part that matters now (the motor that
//    spins, the coil that charges). Captions: white Inter ExtraBold on a dark strip, the key word in glowing cyan with a
//    scan bracket, words sliding in as they are spoken.
// ── FONTS ── Inter 800/600 (captions, labels) + IBM Plex Mono 500/600 (readouts, numbers). Awaited before frame 0.
//
// ── LIGHT BOX (screen space, back(T, K, t)) ──
//    XR.bg(K, t, o)               o: { title: 'ESCOVA', code: 'RX-0042', kv: 120, view: 'AP', on: t0 (box powers on) }
//    XR.flash(K, t, tCut, o)      TRANSITION in the outgoing scene's top(): an exposure flash that peaks on the cut
//                                 (0.18 s up, 0.25 s down into the next scene: call it in BOTH scenes' top()).
//
// ── THE DUAL RENDER (scene space, in draw()) ──
//    XR.scan(K, t, lens, solid, xray, o)  solid(K) = the object as it looks (drawn outside the lens);
//                                 xray(X) = what is inside, drawn with the XR.* primitives on the X-ray layer (inside the lens).
//                                 lens: { type: 'band', y0, y1 } | { type: 'circle', x, y, r } | { type: 'wipe', x, dir }
//                                       | { type: 'full' } | { type: 'none' }      o: { edge: true (lit scanner edges), dim: 0.85 }
//    XR.band(t, t0, dur, y0, y1, h)  a band that sweeps from y0 to y1 (eased) → lens.   XR.full(t, t0, dur) → a wipe that ends full.
//
// ── X-RAY PRIMITIVES (draw on the X layer that scan() hands you; d = density 0..1, brighter = denser) ──
//    o (all optional): { acc: 0..1 (amber accent mix), edge: 1 (edge brightness), lw: 2.5 }
//    XR.part(X, path, d, o)        any closed shape: path = Path2D | (ctx) => { ctx.moveTo ... } | [[x, y], ...]
//    XR.rr(X, x, y, w, h, r, d, o) · XR.disc(X, cx, cy, r, d, o) · XR.ring(X, cx, cy, r0, r1, d, o)
//    XR.wire(X, pts, d, o)         a wire / trace (o.lw 4).   XR.coil(X, cx, cy, rx, ry, turns, d, o) copper coil (flat spiral)
//    XR.helix(X, x0, y0, x1, y1, turns, r, d, o) spring / winding along a line.  XR.screw(X, x, y, len, w, ang, d)
//    XR.board(X, x, y, w, h, seed, d, o)  circuit board with chips, pads and traces (deterministic from seed)
//    XR.cell(X, x, y, w, h, d, o)  battery cell (can, cap, terminal, inner roll lines).  XR.gearX(X, cx, cy, r, teeth, rot, d, o)
//    XR.flow(X, pts, t, o)         glowing particles travelling along a path (current, air, water). o: { speed: 260, gap: 46, r: 6, acc }
//
// ── ANNOTATION (K, scene space) ──
//    XR.label(K, tx, ty, x, y, str, p, o)  ring on the target, thin leader, label pill. o: { acc, size: 34, n (number), side }
//    XR.tag(K, str, x, y, o)       small mono pill.  XR.counter(K, value, x, y, size, o) mono number (o: { suffix, acc, align })
//    XR.waves(K, x, y, t, o)       pulsing field arcs (wireless energy, sound). o: { dir: -90 (deg), n: 4, r0: 30, gap: 34, acc, spread: 70 }
//    XR.vibe(K, x, y, t, o)        vibration marks on both sides of a point. o: { amp, len, acc }
//    XR.reticle(K, x, y, r, t, p, o)  scanner reticle closing on a target (corner brackets + rotating ticks)
//    XR.text(K, str, x, y, size, o) · XR.mono(K, str, x, y, size, o)
//
// ── CAPTIONS ── XR.captions(K, t) in every scene's top(): engine phrases (PHRASES / captions.emphasize / swaps respected),
//    centred white Inter on a dark strip at screen y ≈ 300, the key word in cyan with a soft glow and a scan bracket.
//    XR.capStyle = { y, size, maxW }, XR.capHide(t).
//    XR.pal palette · XR.say(key) kit words in the reel's language.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const XR = window.XR = {};
  const D = Math.PI / 180, TWO = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const io = x => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  const pal = XR.pal = { bg: '#050e19', bgLt: '#0d2236', ray: '150,215,255', rayHi: '225,246,255', acc: '255,179,71', accHex: '#ffb347', line: '#dff3ff', dim: 'rgba(170,215,240,0.55)', cyan: '#7fdcff' };
  const INTER = (s, w = 800) => `${w} ${s}px "Inter", "Fallback", sans-serif`;
  const MONO = (s, w = 500) => `${w} ${s}px "IBM Plex Mono", "Fallback", monospace`;
  XR.font = INTER; XR.monoFont = MONO;
  const WORDS_ = {
    pt: { exam: 'EXAME', view: 'VISTA', layer: 'CAMADA', scan: 'VARREDURA', inside: 'POR DENTRO' },
    es: { exam: 'EXAMEN', view: 'VISTA', layer: 'CAPA', scan: 'ESCANEO', inside: 'POR DENTRO' },
    en: { exam: 'EXAM', view: 'VIEW', layer: 'LAYER', scan: 'SCAN', inside: 'INSIDE' },
  };
  const langNow = () => { try { const l = String((typeof REEL !== 'undefined' && REEL.language) || 'pt').slice(0, 2); return WORDS_[l] ? l : 'en'; } catch (e) { return 'pt'; } };
  XR.say = k => (WORDS_[langNow()] || WORDS_.en)[k] || k;
  const fmtNum = (v, dec = 0) => { const s = Math.abs(v).toFixed(dec); const [a, b] = s.split('.'); const en = langNow() === 'en'; return (v < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.') + (b ? (en ? '.' : ',') + b : ''); };
  XR.num = fmtNum;
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__xr) {
      const wrapped = function (k, src) { if (k === '__xrfonts') return Promise.all(['800 100px "Inter"', '600 100px "Inter"', '500 100px "IBM Plex Mono"', '600 100px "IBM Plex Mono"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); };
      wrapped.__xr = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__xrfonts')) ASSETS.push(['__xrfonts', '']);
  } catch (e) { console.warn('xray_kit fonts: ' + e.message); }

  XR.prog = (t, t0, dur = 0.5, e) => { const x = cl((t - t0) / dur); return e ? e(x) : oc(x); };

  // ═════════════ light box ═════════════
  let BG = null;
  function bgCanvas() {
    if (BG) return BG; const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const g = cv.getContext('2d');
    const gr = g.createRadialGradient(540, 900, 60, 540, 960, 1150); gr.addColorStop(0, '#11304a'); gr.addColorStop(0.5, '#081a2b'); gr.addColorStop(1, '#03080f'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    const R = prng(42); for (let i = 0; i < 9000; i++) { const x = R() * 1080, y = R() * 1920, a = R() * 0.05; g.fillStyle = `rgba(160,210,240,${a})`; g.fillRect(x, y, 1.4, 1.4); }
    g.fillStyle = 'rgba(140,200,240,0.025)'; for (let y = 0; y < 1920; y += 4) g.fillRect(0, y, 1080, 1);
    BG = cv; return cv;
  }
  XR.bg = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bgCanvas(), 0, 0);
    const on = o.on !== undefined ? oc(cl((t - o.on) / 0.5)) : 1;
    c.globalAlpha = on; c.strokeStyle = 'rgba(160,215,245,0.35)'; c.lineWidth = 2; c.beginPath(); c.roundRect(34, 34, 1012, 1852, 26); c.stroke();
    // corner brackets
    c.strokeStyle = 'rgba(190,232,255,0.8)'; c.lineWidth = 4; for (const [x, y, sx, sy] of [[60, 120, 1, 1], [1020, 120, -1, 1], [60, 1600, 1, -1], [1020, 1600, -1, -1]]) { c.beginPath(); c.moveTo(x, y + sy * 50); c.lineTo(x, y); c.lineTo(x + sx * 50, y); c.stroke(); }
    c.font = MONO(20, 600); c.fillStyle = 'rgba(190,232,255,0.75)'; c.textAlign = 'left';
    c.fillText(`${XR.say('exam')} ${o.code || 'RX-0042'}  ·  ${o.kv || 120} kV  ·  ${fmtNum(3.2 + Math.sin(t * 0.9) * 0.15, 1)} mA`, 64, 82);
    c.textAlign = 'right'; c.fillText(`${XR.say('view')} ${o.view || 'AP'}  ·  ${String(Math.floor(t / 60)).padStart(2, '0')}:${fmtNum(t % 60, 2).padStart(5, '0')}`, 1016, 82);
    // orientation marker
    c.strokeStyle = 'rgba(190,232,255,0.8)'; c.lineWidth = 2; c.strokeRect(964, 108, 44, 44); c.font = MONO(28, 600); c.textAlign = 'center'; c.fillText('R', 986, 141);
    // left scale
    c.fillStyle = 'rgba(160,215,245,0.45)'; for (let i = 0; i <= 40; i++) { const y = 220 + i * 34, L = i % 5 ? 10 : 22; c.fillRect(46, y, L, 2); }
    if (o.title) { c.font = INTER(28, 800); c.textAlign = 'right'; c.fillStyle = 'rgba(220,242,255,0.8)'; c.fillText(o.title, 1016, 1650); c.font = MONO(18, 500); c.fillStyle = 'rgba(170,215,240,0.6)'; c.fillText(XR.say('scan') + ' ' + (o.code || 'RX-0042'), 1016, 1676); }
    c.restore();
  };
  XR.flash = (c, t, tCut, o = {}) => {
    const up = o.up || 0.18, dn = o.down || 0.25; let a = 0;
    if (t >= tCut - up && t < tCut) a = Math.pow((t - (tCut - up)) / up, 2); else if (t >= tCut && t < tCut + dn) a = 1 - oc((t - tCut) / dn);
    if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(540, 960, 50, 540, 960, 1200); g.addColorStop(0, `rgba(210,240,255,${0.95 * a})`); g.addColorStop(1, `rgba(90,170,230,${0.55 * a})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  };

  // ═════════════ X-ray layer ═════════════
  let XC = null, XCtx = null;
  function xLayer(K) { if (!XC) { XC = document.createElement('canvas'); XC.width = 1080; XC.height = 1920; XCtx = XC.getContext('2d'); } const m = K.getTransform(); XCtx.setTransform(1, 0, 0, 1, 0, 0); XCtx.globalCompositeOperation = 'source-over'; XCtx.clearRect(0, 0, 1080, 1920); XCtx.setTransform(m); XCtx.globalCompositeOperation = 'lighter'; XCtx.lineJoin = 'round'; XCtx.lineCap = 'round'; return XCtx; }
  const rayCol = (a, acc = 0) => { const r = lp(150, 255, acc), g = lp(215, 179, acc), b = lp(255, 71, acc); return `rgba(${r | 0},${g | 0},${b | 0},${cl(a)})`; };
  XR.rayCol = rayCol;
  function lensShape(c, lens) {
    if (!lens || lens.type === 'full') c.rect(-2000, -2000, 6000, 6000);
    else if (lens.type === 'band') c.rect(-2000, lens.y0, 6000, lens.y1 - lens.y0);
    else if (lens.type === 'circle') { c.moveTo(lens.x + lens.r, lens.y); c.arc(lens.x, lens.y, lens.r, 0, TWO); }
    else if (lens.type === 'wipe') { if ((lens.dir || 1) > 0) c.rect(-2000, -2000, 2000 + lens.x, 6000); else c.rect(lens.x, -2000, 6000, 6000); }
    else if (lens.type === 'path' && lens.fn) lens.fn(c);
  }
  function lensPath(c, lens) { c.beginPath(); lensShape(c, lens); }
  XR.band = (t, t0, dur, y0, y1, h = 260) => { const u = io(cl((t - t0) / dur)); const yc = lp(y0, y1, u); return { type: 'band', y0: yc - h / 2, y1: yc + h / 2, u }; };
  XR.full = (t, t0, dur = 0.6) => { const u = io(cl((t - t0) / dur)); return u >= 1 ? { type: 'full' } : u <= 0 ? { type: 'none' } : { type: 'wipe', x: lp(-60, 1140, u), dir: 1 }; };
  XR.scan = (K, t, lens, solid, xray, o = {}) => {
    const type = lens ? lens.type : 'none';
    if (type !== 'full' && solid) { K.save(); if (type !== 'none') { K.beginPath(); K.rect(-4000, -4000, 9000, 9000); lensShape(K, lens); K.clip('evenodd'); } solid(K); K.restore(); }
    if (type === 'none' || !xray) return;
    const X = xLayer(K); xray(X, t);
    K.save(); lensPath(K, lens); K.clip();
    const m = K.getTransform(); K.setTransform(1, 0, 0, 1, 0, 0);
    // darken what is under the lens (the solid object turns transparent)
    K.fillStyle = `rgba(3,10,20,${o.dim ?? (type === 'full' ? 0.4 : 0.82)})`; K.fillRect(0, 0, 1080, 1920);
    K.globalCompositeOperation = 'lighter'; K.filter = 'blur(9px)'; K.globalAlpha = 0.75; K.drawImage(XC, 0, 0);
    K.filter = 'blur(2px)'; K.globalAlpha = 0.6; K.drawImage(XC, 0, 0); K.filter = 'none'; K.globalAlpha = 1; K.drawImage(XC, 0, 0);
    K.restore();
    if (o.edge !== false && (type === 'band' || type === 'circle' || type === 'wipe')) {   // lit scanner edges
      K.save(); K.strokeStyle = 'rgba(200,240,255,0.95)'; K.lineWidth = 3; K.shadowColor = 'rgba(120,210,255,1)'; K.shadowBlur = 22;
      if (type === 'band') { for (const y of [lens.y0, lens.y1]) { K.beginPath(); K.moveTo(-200, y); K.lineTo(1280, y); K.stroke(); } K.shadowBlur = 0; K.fillStyle = 'rgba(200,240,255,0.8)'; for (let x = 0; x <= 1080; x += 54) { K.fillRect(x, lens.y0 - 8, 2, 16); K.fillRect(x, lens.y1 - 8, 2, 16); } }
      else if (type === 'circle') { K.beginPath(); K.arc(lens.x, lens.y, lens.r, 0, TWO); K.stroke(); K.shadowBlur = 0; for (let i = 0; i < 48; i++) { const a = i / 48 * TWO + t * 0.5, r0 = lens.r + 6, r1 = lens.r + (i % 4 ? 14 : 26); K.beginPath(); K.moveTo(lens.x + Math.cos(a) * r0, lens.y + Math.sin(a) * r0); K.lineTo(lens.x + Math.cos(a) * r1, lens.y + Math.sin(a) * r1); K.stroke(); } }
      else { K.beginPath(); K.moveTo(lens.x, -400); K.lineTo(lens.x, 2400); K.stroke(); }
      K.restore();
    }
  };

  // ═════════════ X-ray primitives ═════════════
  function toPath(path) { if (path instanceof Path2D) return path; const P = new Path2D(); if (typeof path === 'function') { path(P); return P; } path.forEach(([x, y], i) => i ? P.lineTo(x, y) : P.moveTo(x, y)); P.closePath(); return P; }
  XR.part = (X, path, d = 0.5, o = {}) => {
    const P = toPath(path), acc = o.acc || 0;
    X.fillStyle = rayCol(d * 0.42, acc); X.fill(P, o.rule || 'nonzero');
    X.strokeStyle = rayCol(Math.min(1, d * (o.edge ?? 1) * 1.1 + 0.15), acc); X.lineWidth = o.lw || 2.5; X.stroke(P);
  };
  XR.rr = (X, x, y, w, h, r, d, o) => XR.part(X, P => P.roundRect(x, y, w, h, r), d, o);
  XR.disc = (X, cx, cy, r, d, o) => XR.part(X, P => P.arc(cx, cy, r, 0, TWO), d, o);
  XR.ring = (X, cx, cy, r0, r1, d, o = {}) => XR.part(X, P => { P.arc(cx, cy, r0, 0, TWO); P.moveTo(cx + r1, cy); P.arc(cx, cy, r1, 0, TWO, true); }, d, o);
  XR.wire = (X, pts, d = 0.6, o = {}) => { X.strokeStyle = rayCol(d, o.acc || 0); X.lineWidth = o.lw || 4; X.beginPath(); pts.forEach(([x, y], i) => i ? X.lineTo(x, y) : X.moveTo(x, y)); X.stroke(); };
  XR.coil = (X, cx, cy, rx, ry, turns = 8, d = 0.6, o = {}) => { X.strokeStyle = rayCol(d, o.acc || 0); X.lineWidth = o.lw || 3; X.beginPath(); const n = turns * 40; for (let i = 0; i <= n; i++) { const a = i / 40 * TWO, k = 0.35 + 0.65 * i / n; const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k; i ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke(); };
  XR.helix = (X, x0, y0, x1, y1, turns = 8, r = 20, d = 0.6, o = {}) => { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L; X.strokeStyle = rayCol(d, o.acc || 0); X.lineWidth = o.lw || 3; X.beginPath(); const n = turns * 24; for (let i = 0; i <= n; i++) { const s = i / n, a = s * turns * TWO, off = Math.sin(a) * r; const x = x0 + ux * L * s - uy * off, y = y0 + uy * L * s + ux * off; i ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke(); };
  XR.screw = (X, x, y, len, w, ang = 90, d = 0.85) => { X.save(); X.translate(x, y); X.rotate((ang - 90) * D); XR.rr(X, -w, -w * 0.5, w * 2, w * 0.7, 3, d); XR.rr(X, -w * 0.45, 0, w * 0.9, len, 2, d); X.strokeStyle = rayCol(d * 0.8); X.lineWidth = 1.6; X.beginPath(); for (let k = 8; k < len; k += 9) { X.moveTo(-w * 0.45, k); X.lineTo(w * 0.45, k + 5); } X.stroke(); X.restore(); };
  XR.cell = (X, x, y, w, h, d = 0.7, o = {}) => { XR.rr(X, x, y, w, h, w * 0.18, d * 0.75, o); XR.rr(X, x + w * 0.3, y - h * 0.04, w * 0.4, h * 0.05, 3, d, o); X.strokeStyle = rayCol(d * 0.45, o.acc || 0); X.lineWidth = 1.5; X.beginPath(); for (let k = 1; k < 7; k++) { const xx = x + w * k / 7; X.moveTo(xx, y + h * 0.06); X.lineTo(xx, y + h * 0.94); } X.stroke(); XR.rr(X, x + 3, y + h * 0.12, w - 6, h * 0.04, 2, d, o); };
  XR.board = (X, x, y, w, h, seed = 1, d = 0.55, o = {}) => {
    const R = prng(seed * 977 + 13); XR.rr(X, x, y, w, h, 8, d * 0.5, o);
    X.strokeStyle = rayCol(d * 0.75, o.acc || 0); X.lineWidth = 2; X.beginPath();
    for (let i = 0; i < Math.round(w * h / 3800); i++) { let px = x + 10 + R() * (w - 20), py = y + 10 + R() * (h - 20); X.moveTo(px, py); for (let k = 0; k < 3; k++) { if (R() < 0.5) px = cl(px + (R() - 0.5) * w * 0.6, x + 8, x + w - 8); else py = cl(py + (R() - 0.5) * h * 0.6, y + 8, y + h - 8); X.lineTo(px, py); } }
    X.stroke();
    for (let i = 0; i < Math.max(2, Math.round(w * h / 9000)); i++) { const cw = 18 + R() * Math.min(60, w * 0.4), ch = 14 + R() * Math.min(50, h * 0.35), cx = x + 6 + R() * (w - cw - 12), cy = y + 6 + R() * (h - ch - 12); XR.rr(X, cx, cy, cw, ch, 3, d * 1.2, o); }
    X.fillStyle = rayCol(d, o.acc || 0); for (let i = 0; i < 26; i++) { X.beginPath(); X.arc(x + 8 + R() * (w - 16), y + 8 + R() * (h - 16), 2.5, 0, TWO); X.fill(); }
  };
  XR.gearX = (X, cx, cy, r, teeth = 12, rot = 0, d = 0.7, o = {}) => XR.part(X, P => { const n = teeth * 4; for (let i = 0; i <= n; i++) { const a = (i / n) * TWO + rot * D, k = i % 4, rr = k === 1 || k === 2 ? r : r * 0.82; i ? P.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : P.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } P.closePath(); P.moveTo(cx + r * 0.22, cy); P.arc(cx, cy, r * 0.22, 0, TWO, true); }, d, o);
  function measure(p) { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return L; }
  XR.flow = (X, pts, t, o = {}) => {
    const L = measure(pts), len = L[L.length - 1], gap = o.gap || 46, sp = o.speed || 260, r = o.r || 6, off = (t * sp) % gap;
    for (let s = off; s < len; s += gap) { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), x = lp(pts[i - 1][0], pts[i][0], f), y = lp(pts[i - 1][1], pts[i][1], f);
      const g = X.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, rayCol(o.a ?? 0.95, o.acc || 0)); g.addColorStop(1, rayCol(0, o.acc || 0)); X.fillStyle = g; X.beginPath(); X.arc(x, y, r * 2.6, 0, TWO); X.fill(); }
  };

  // ═════════════ annotation ═════════════
  XR.text = (c, str, x, y, size, o = {}) => { c.save(); c.font = INTER(size, o.weight || 800); c.textAlign = o.align || 'center'; c.fillStyle = o.col || (o.acc ? pal.accHex : pal.line); if (o.alpha !== undefined) c.globalAlpha *= o.alpha; if (o.glow) { c.shadowColor = o.acc ? 'rgba(255,179,71,0.9)' : 'rgba(120,210,255,0.9)'; c.shadowBlur = o.glow; } if (o.ls) c.letterSpacing = o.ls + 'px'; c.fillText(str, x, y); const w = c.measureText(str).width; c.restore(); return w; };
  XR.textW = (str, size, w = 800) => { const m = document.createElement('canvas').getContext('2d'); m.font = INTER(size, w); return m.measureText(str).width; };
  XR.mono = (c, str, x, y, size, o = {}) => { const s = o.p !== undefined ? str.slice(0, Math.round(str.length * cl(o.p))) : str; c.save(); c.font = MONO(size, o.weight || 600); c.textAlign = o.align || 'left'; c.fillStyle = o.col || (o.acc ? pal.accHex : pal.line); if (o.alpha !== undefined) c.globalAlpha *= o.alpha; c.fillText(s, x, y); c.restore(); };
  XR.tag = (c, str, x, y, o = {}) => { const size = o.size || 26, p = o.p ?? 1; if (p <= 0) return; c.save(); c.font = MONO(size, 600); const w = c.measureText(str).width + size, h = size * 1.6, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; c.globalAlpha *= cl(p * 2); c.fillStyle = o.acc ? 'rgba(255,179,71,0.18)' : 'rgba(10,30,50,0.75)'; c.strokeStyle = o.acc ? pal.accHex : 'rgba(150,215,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x0, y - h / 2, w * oc(p), h, h / 2); c.fill(); c.stroke(); c.fillStyle = o.acc ? pal.accHex : pal.line; c.textBaseline = 'middle'; c.fillText(str.slice(0, Math.round(str.length * cl(p * 1.3))), x0 + size / 2, y + 1); c.restore(); return w; };
  XR.counter = (c, v, x, y, size, o = {}) => XR.mono(c, (o.prefix || '') + fmtNum(v, o.dec || 0) + (o.suffix || ''), x, y, size, Object.assign({ weight: 600 }, o));
  XR.label = (c, tx, ty, x, y, str, p = 1, o = {}) => {
    if (p <= 0) return; const acc = o.acc, col = acc ? pal.accHex : pal.cyan, size = o.size || 34, side = o.side || (x >= tx ? 1 : -1), u = oc(cl(p / 0.55));
    c.save(); c.strokeStyle = col; c.lineWidth = 2.4; c.shadowColor = acc ? 'rgba(255,179,71,0.8)' : 'rgba(120,210,255,0.8)'; c.shadowBlur = 10;
    const pr = 1 + Math.sin((o.t || 0) * 5) * 0.08; c.beginPath(); c.arc(tx, ty, 13 * oc(cl(p * 3)) * pr, 0, TWO); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 4, 0, TWO); c.fill();
    const mx = lp(tx, x, u), my = lp(ty, y, u); c.beginPath(); c.moveTo(tx + (x - tx) * 0.04, ty + (y - ty) * 0.04); c.lineTo(mx, my); c.stroke(); c.restore();
    const q = cl((p - 0.5) / 0.5); if (q <= 0) return;
    c.save(); c.font = INTER(size, 800); const label = (o.n !== undefined ? String(o.n).padStart(2, '0') + '  ' : '') + str, w = c.measureText(label).width + size * 0.9, h = size * 1.5, x0 = side > 0 ? x : x - w * oc(q);
    c.globalAlpha *= q; c.fillStyle = acc ? 'rgba(60,35,5,0.82)' : 'rgba(6,24,40,0.84)'; c.strokeStyle = col; c.lineWidth = 2.4; c.beginPath(); c.roundRect(x0, y - h / 2, w * oc(q), h, 10); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(x0, y - h / 2, w * oc(q), h, 10); c.clip(); c.fillStyle = acc ? '#ffd9a0' : '#ffffff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(label, x0 + size * 0.45, y + 2); c.restore();
  };
  XR.waves = (c, x, y, t, o = {}) => {
    const n = o.n || 4, r0 = o.r0 || 30, gap = o.gap || 34, dir = (o.dir ?? -90) * D, spread = (o.spread || 70) * D, a = o.a ?? 1, col = o.acc ? '255,179,71' : pal.ray;
    c.save(); c.lineCap = 'round'; c.shadowColor = `rgba(${col},0.9)`; c.shadowBlur = 14;
    for (let i = 0; i < n + 1; i++) { const ph = ((t * (o.speed || 1.4)) + i / n) % 1, r = r0 + ph * gap * n, al = a * Math.sin(ph * Math.PI); c.strokeStyle = `rgba(${col},${al})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, dir - spread / 2, dir + spread / 2); c.stroke(); }
    c.restore();
  };
  XR.vibe = (c, x, y, t, o = {}) => { const amp = o.amp ?? 1, L = o.len || 40, col = o.acc ? pal.accHex : pal.cyan; c.save(); c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round'; c.globalAlpha *= amp; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const ph = Math.sin(t * 40 + k) * 4, ox = x + s * (o.gap || 60) + s * k * 18; c.beginPath(); c.moveTo(ox + ph, y - L / 2 + k * 6); c.lineTo(ox - ph, y + L / 2 - k * 6); c.stroke(); } c.restore(); };
  XR.reticle = (c, x, y, r, t, p = 1, o = {}) => { if (p <= 0) return; const k = lp(1.8, 1, oc(p)), R = r * k, col = o.acc ? pal.accHex : pal.cyan; c.save(); c.globalAlpha *= cl(p * 2); c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 10; const L = R * 0.35; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.moveTo(x + sx * R, y + sy * (R - L)); c.lineTo(x + sx * R, y + sy * R); c.lineTo(x + sx * (R - L), y + sy * R); c.stroke(); } c.lineWidth = 2; c.beginPath(); c.arc(x, y, R * 0.6, t * 2, t * 2 + 1.2); c.stroke(); c.beginPath(); c.arc(x, y, R * 0.6, t * 2 + Math.PI, t * 2 + Math.PI + 1.2); c.stroke(); c.restore(); };

  // ═════════════ captions ═════════════
  const CAPS = XR.capStyle = XR.capStyle || { y: 300, size: 76, maxW: 900, lead: 0.12 };
  XR.capHide = XR.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/[—–]+$/, ''); };
  let CL = null;
  function capLayout() {
    if (CL) return CL; CL = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW; const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { CL.push(null); continue; } let lines, ws, sp;
      for (let k = 0; k < 6; k++) { ws = idx.map(i => XR.textW(capWord(i, ph), size)); sp = size * 0.26; lines = [[]]; let lw = 0; idx.forEach((i, j) => { const add = (lines[lines.length - 1].length ? sp : 0) + ws[j]; if (lw + add > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(j); lw += (lines[lines.length - 1].length > 1 ? sp : 0) + ws[j]; }); if (lines.length <= 2) break; size = Math.round(size * 0.9); }
      CL.push({ ph, idx, ws, lines, size, sp, lineW: lines.map(L => L.reduce((a, j, k) => a + ws[j] + (k ? sp : 0), 0)), em: new Set(ph.em || []) });
    }
    return CL;
  }
  XR.captions = (c, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || XR.capHide(t)) return;
    const L = capLayout(); let k = -1; const lead = CAPS.lead ?? 0.12;
    for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - lead) && t < it.ph.end + 0.05) k = i; }
    if (k < 0) return; const it = L[k], size = it.size, lh = size * 1.2, nL = it.lines.length, cy = o.y ?? CAPS.y;
    const tIn = Math.max(0, WORDS[it.idx[0]].s - lead), ab = oc(cl((t - tIn) / 0.2)), exitP = cl((t - (it.ph.end - 0.08)) / 0.1);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= 1 - exitP;
    const bw = Math.max(...it.lineW) + 70, bh = nL * lh + 34, y0 = cy - bh / 2;
    c.save(); c.globalAlpha *= ab; c.fillStyle = 'rgba(2,10,20,0.62)'; c.beginPath(); c.roundRect(540 - bw / 2, y0, bw, bh, 18); c.fill();
    const sx = 540 - bw / 2 + bw * ((t * 0.5) % 1); c.fillStyle = 'rgba(150,215,255,0.35)'; c.shadowColor = 'rgba(120,210,255,0.9)'; c.shadowBlur = 10; c.fillRect(sx - 1.5, y0 + 6, 3, bh - 12); c.restore();
    it.lines.forEach((Lk, li) => {
      let xx = 540 - it.lineW[li] / 2; const by = y0 + 17 + lh * li + size * 0.9;
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(tIn, WORDS[wi_].s - lead), u = cl((t - ta) / 0.16), w = it.ws[j], em = it.em.has(wi_), word = capWord(wi_, it.ph);
        if (u > 0) {
          c.save(); c.globalAlpha *= oc(u); const dx = (1 - oc(u)) * -16;
          if (em) {
            XR.text(c, word, xx + dx, by, size, { align: 'left', col: '#8fe3ff', glow: 22 });
            const q = cl((t - ta - 0.06) / 0.25), bx0 = xx - 10, bx1 = xx + w + 10, yT = by - size * 0.86, yB = by + size * 0.18;
            c.strokeStyle = pal.cyan; c.lineWidth = 3; c.shadowColor = 'rgba(120,210,255,1)'; c.shadowBlur = 12; c.globalAlpha *= q;
            const L2 = 16; c.beginPath(); c.moveTo(bx0 + L2, yT); c.lineTo(bx0, yT); c.lineTo(bx0, yB); c.lineTo(bx0 + L2, yB); c.moveTo(bx1 - L2, yT); c.lineTo(bx1, yT); c.lineTo(bx1, yB); c.lineTo(bx1 - L2, yB); c.stroke();
            const sy = lp(yT, yB, (t * 1.8) % 1); c.globalAlpha *= 0.7; c.beginPath(); c.moveTo(bx0 + 4, sy); c.lineTo(bx1 - 4, sy); c.stroke();
          } else XR.text(c, word, xx + dx, by, size, { align: 'left', col: '#ffffff' });
          c.restore();
        }
        xx += w + it.sp;
      });
    });
    c.restore();
  };
})();
