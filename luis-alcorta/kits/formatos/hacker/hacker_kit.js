/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ hacker_kit.js · format "hacker" · GREEN TERMINAL ON A CRT kit (window.HK) ═══════════════════════════
// A black terminal with phosphor-green monospace text that types itself, ASCII-art drawings made from any shape, progress bars,
// "access granted" windows, node diagrams with travelling packets, code rain, and a real CRT pass (curved glass, scanlines,
// phosphor bloom, colour fringing, glitches). All generic: no real system, brand or product screen. Pure function of t.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => HK.stage(K, t, { rain: 0.3 }, (S, t) => { ...draw on S... }) };
//    HK.stage clears the screen, draws the background, runs your fn on S (camera applied), types the captions, then sends the
//    frame through the CRT shader onto K. reel.json: "presenter": false, "captions": false, "chrome": false, "theme": {"grain": 0}.
//    stage o: { theme: 'green'|'amber', cam: {x, y, z, r}, rain: 0..1 (code rain behind), grid: 0..1, glitch: 0..1 (this frame),
//               curve: 1 (CRT curvature), scan: 1 (scanlines), bloom: 1, header: true (top status line), label: 'tty1', captions: true }
//
// ── TEXT ── (S = the screen context; sizes in px; JetBrains Mono, one character = 0.6 × size wide)
//    HK.text(S, str, x, y, size, o)       o: { col, weight 700|500, align 'left'|'center'|'right', alpha, inverse (block behind,
//                                          black text), base 'middle' }  returns width.
//    HK.typed(str, t, t0, cps = 28)       the typed prefix at t.     HK.cursor(S, x, y, size, t, o) blinking block.
//    HK.type(S, str, x, y, size, t, t0, o)  types str (o.cps) with a cursor while typing; returns {w, done}.
//    HK.scramble(str, t, t0, dur, seed)   "decrypts": random glyphs that settle into str between t0 and t0 + dur.
//    HK.hex(seed, n) · HK.bin(seed, n)    deterministic hex / binary strings.   HK.cw(size) char width.
//
// ── WINDOWS AND WIDGETS ──
//    HK.window(S, x, y, w, h, t, o)       terminal window (x, y = top-left). Opens like a CRT line at o.t0 (0.25 s).
//                                         o: { t0, title, col, double, fill (bg alpha 0.75), close: t (collapses) }  returns inner {x, y, w, h, p}.
//    HK.lines(S, x, y, rows, t, o)        a terminal session: rows = [{ s, t0, cps, col, prompt: '$ ' }]. Each row types itself
//                                         from its t0; old rows scroll up past o.max (default 8). o: { size 34, lh 1.45, w }.
//    HK.progress(S, x, y, w, p, o)        segmented bar with a percentage. o: { label, col, cells 20, size 34, h 44, t }
//    HK.alert(S, cx, cy, w, h, title, t, t0, o)  big centred box ("ACCESS GRANTED" style, your own words). o: { kind: 'ok'|'deny'|
//                                         'warn', sub, size 84, blink: true }   pops in with a glitch at t0.
//    HK.node(S, cx, cy, label, t, o)      a box node "[ LABEL ]" (o: t0, size 38, col, hot (inverse), w) → rect {x, y, w, h, cx, cy}.
//    HK.link(S, a, b, t, o)               a dashed link between two node rects with packets travelling a → b.
//                                         o: { t0 (draws on), speed 1, packets 3, col, label, back: true (packets both ways) }
//    HK.log(S, x, y, w, rows, t, o)       scrolling system log, dim texture text (seeded, language-neutral). o: { size 22, speed 6, col, seed }
//    HK.meter(S, x, y, w, h, vals, t, o)  live waveform/bars meter (o: kind 'wave'|'bars', col).
//    HK.stamp(S, cx, cy, str, t, t0, o)   a word slammed in an inverse block with a glitch (o: size 96, col, rot).
//
// ── ASCII ART ──
//    HK.art(S, name, x, y, w, h, o)       a shape rendered as ASCII characters in the box (x, y = top-left).
//                                         o: { cell: 18 (row height px), col, t, reveal: 0..1 (prints top-down), ramp, scan: true,
//                                              alpha, invert }.  names: HK.shapes → lock unlock globe shield chip cloud server phone
//                                              laptop key eye robot user fingerprint wifi bug folder file brain warning check cross
//                                              mail bolt heart database rocket clock
//    HK.ascii(S, x, y, w, h, draw, o)     any drawing as ASCII: draw(c, w, h, t) paints white on black in box px; same o as art.
//    HK.SHAPE.mything = (c, w, h, t, o) => { ... }   add your own shape.
//
// ── BACKGROUND, TIME AND TRANSITIONS ──
//    HK.rain(S, t, o) code rain (stage o.rain does it). HK.grid(S, t, a).
//    HK.cut(t, cuts, o) → glitch amount around each cut (pass as stage o.glitch). HK.spike(t, t0, dur) one glitch spike.
//    HK.kick(t, [t0, t1...], amp) camera zoom punch on beats (add to cam.z) · HK.pop(t, t0) spring 0 → 1 · HK.ease(t, t0, dur) 0..1 out-cubic · HK.blink(t, rate) 0|1.
//
// ── CAPTIONS ── automatic (stage o.captions !== false): a command line at screen y 230-330: "> " + the phrase typed word by word
//    as it is spoken, one key word in inverse video, a block cursor. Phrases never cross a scene cut.
//    Overrides: HK.capEm, HK.capNoEm, HK.capBreak (= { wordIdx: true }), HK.capHide = t => bool, HK.capStyle = { size, y, x, maxChars }.
//    HK.capBottom(t) → screen y under the caption block.
//
// ── PALETTE ── HK.C = { g, gDim, gDeep, amber, red, cyan, white, black }. HK.ink = current theme colour (green or amber).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const HK = window.HK = {};
  const SW = 1080, SH = 1920, TWO = Math.PI * 2;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const spr = (dt, f = 2.4, z = 0.36) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  HK.rgba = rgba; HK.hash = hs;

  const C = HK.C = { g: '#45ff7d', gDim: '#1f8c45', gDeep: '#0b3a1d', amber: '#ffb43c', amberDim: '#8a5a14', red: '#ff4a5a', cyan: '#5ff2ff', white: '#e4ffec', black: '#010402' };
  const THEMES = { green: { ink: C.g, dim: C.gDim, deep: C.gDeep, bg: '#010703' }, amber: { ink: C.amber, dim: C.amberDim, deep: '#3a2306', bg: '#070401' } };
  let TH = THEMES.green; HK.ink = TH.ink; HK.dim = TH.dim;

  // ── fonts ──
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__hk) {
      const wrapped = function (k, src) { if (k === '__hkfonts') return Promise.all(['500 100px "JetBrains Mono"', '700 100px "JetBrains Mono"', '600 100px "IBM Plex Mono"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); };
      wrapped.__hk = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__hkfonts')) ASSETS.push(['__hkfonts', '']);
  } catch (e) { console.warn('hacker_kit fonts: ' + e.message); }
  const LANG = () => { try { return String((typeof REEL !== 'undefined' && REEL.language) || 'en').slice(0, 2); } catch (e) { return 'en'; } };
  const UI = k => ({ system: { pt: 'sistema', es: 'sistema' }, session: { pt: 'sessão', es: 'sesión' } }[k] || {})[LANG()] || k;
  HK.ui = UI;
  const FONT = (size, wt = 700) => `${wt} ${size}px "JetBrains Mono", Fallback, monospace`;
  HK.font = FONT; HK.cw = size => size * 0.6;

  // ═════════════ time helpers ═════════════
  HK.pop = (t, t0, f = 2.8, z = 0.45) => t < t0 ? 0 : spr(t - t0, f, z);
  HK.ease = (t, t0, dur) => { const u = cl01((t - t0) / dur); return 1 - Math.pow(1 - u, 3); };
  HK.blink = (t, rate = 2.2) => Math.floor(t * rate * 2) % 2 === 0 ? 1 : 0;
  HK.kick = (t, times, amp = 0.035, k = 6) => { let z = 0; for (const t0 of [].concat(times)) if (t >= t0) z += amp * Math.exp(-k * (t - t0)) * Math.cos((t - t0) * 9); return z; };
  HK.spike = (t, t0, dur = 0.22) => (t < t0 || t > t0 + dur) ? 0 : (1 - (t - t0) / dur) * (0.6 + 0.4 * hs(Math.floor(t * 40)));
  HK.cut = (t, cuts = [], o = {}) => { let g = 0; for (const c of cuts) { const pre = o.pre ?? 0.12, post = o.post ?? 0.2; if (t >= c - pre && t < c + post) { const k = t < c ? (t - (c - pre)) / pre : 1 - (t - c) / post; g = Math.max(g, k * (0.7 + 0.3 * hs(Math.floor(t * 30) + c))); } } return g; };

  // ═════════════ strings ═════════════
  const GLY = '0123456789ABCDEF#$%&*+=<>/\\|{}[]?!';
  HK.hex = (seed, n) => { let s = ''; for (let i = 0; i < n; i++) s += '0123456789abcdef'[Math.floor(hs(seed * 13.1 + i * 7.7) * 16)]; return s; };
  HK.bin = (seed, n) => { let s = ''; for (let i = 0; i < n; i++) s += hs(seed * 3.3 + i * 1.9) > 0.5 ? '1' : '0'; return s; };
  HK.typed = (str, t, t0, cps = 28) => str.slice(0, Math.max(0, Math.min(str.length, Math.floor((t - t0) * cps))));
  HK.scramble = (str, t, t0, dur = 0.6, seed = 1) => {
    if (t < t0) return ''; const u = cl01((t - t0) / dur), n = str.length; let out = '';
    for (let i = 0; i < n; i++) { const ch = str[i]; if (ch === ' ') { out += ' '; continue; } const settle = (i / Math.max(1, n - 1)) * 0.7 + 0.25; out += u >= settle ? ch : GLY[Math.floor(hs(seed * 7 + i * 3.1 + Math.floor(t * 24) * 0.37) * GLY.length)]; }
    return out;
  };

  // ═════════════ text ═════════════
  HK.text = (S, str, x, y, size, o = {}) => {
    str = String(str); S.save(); S.font = FONT(size, o.weight ?? 700); S.textBaseline = o.base || 'middle';
    const w = S.measureText(str).width; const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    S.globalAlpha *= o.alpha ?? 1;
    if (o.inverse) { S.fillStyle = o.col || TH.ink; S.fillRect(x0 - size * 0.18, y - size * 0.62, w + size * 0.36, size * 1.2); S.fillStyle = o.ink2 || '#020a04'; }
    else S.fillStyle = o.col || TH.ink;
    S.fillText(str, x0, y); S.restore(); return w;
  };
  HK.cursor = (S, x, y, size, t, o = {}) => { if (!o.solid && !HK.blink(t, o.rate ?? 2.2)) return; S.save(); S.fillStyle = o.col || TH.ink; S.fillRect(x + 2, y - size * 0.55, size * 0.56, size * 1.05); S.restore(); };
  HK.type = (S, str, x, y, size, t, t0, o = {}) => {
    if (t < t0) return { w: 0, done: false };
    const cps = o.cps ?? 28, vis = HK.typed(str, t, t0, cps), done = vis.length >= str.length;
    const w = HK.text(S, vis, x, y, size, o);
    if (!done || o.cursor === true) HK.cursor(S, x + w, y, size, t, { solid: !done, col: o.col });
    return { w, done };
  };

  // ═════════════ boxes ═════════════
  const LW = 3;
  function box(S, x, y, w, h, col, dbl) { S.fillStyle = col; S.fillRect(x, y, w, LW); S.fillRect(x, y + h - LW, w, LW); S.fillRect(x, y, LW, h); S.fillRect(x + w - LW, y, LW, h); if (dbl) { const g = 8; S.fillRect(x + g, y + g, w - 2 * g, LW); S.fillRect(x + g, y + h - g - LW, w - 2 * g, LW); S.fillRect(x + g, y + g, LW, h - 2 * g); S.fillRect(x + w - g - LW, y + g, LW, h - 2 * g); } }
  HK.box = (S, x, y, w, h, o = {}) => box(S, x, y, w, h, o.col || TH.ink, o.double);
  HK.window = (S, x, y, w, h, t, o = {}) => {
    const t0 = o.t0 ?? 0; if (t < t0) return { x, y, w, h, p: 0 };
    let p = cl01((t - t0) / 0.26); if (o.close != null && t > o.close) p = Math.min(p, 1 - cl01((t - o.close) / 0.18)); if (p <= 0) return { x, y, w, h, p: 0 };
    const px = cl01(p * 2), py = cl01(p * 2 - 1), cw_ = Math.max(6, w * px), ch_ = Math.max(LW * 2, h * py), cx = x + w / 2, cy = y + h / 2;
    const col = o.col || TH.ink;
    S.save();
    S.fillStyle = `rgba(1,8,3,${o.fill ?? 0.82})`; S.fillRect(cx - cw_ / 2, cy - ch_ / 2, cw_, ch_);
    box(S, cx - cw_ / 2, cy - ch_ / 2, cw_, ch_, col, o.double && p >= 1);
    if (p >= 1) {
      S.fillStyle = col; S.fillRect(x, y + 58, w, LW);
      const tl = o.title ?? UI('session');
      HK.text(S, `[ ${tl} ]`, x + 24, y + 30, 28, { col, weight: 700 });
      HK.text(S, '[-] [x]', x + w - 24, y + 30, 26, { col: o.dim || TH.dim, align: 'right', weight: 500 });
    }
    S.restore();
    return { x: x + 24, y: y + 82, w: w - 48, h: h - 106, p };
  };
  HK.lines = (S, x, y, rows, t, o = {}) => {
    const size = o.size ?? 34, lh = size * (o.lh ?? 1.45), max = o.max ?? 8;
    const vis = rows.filter(r => t >= r.t0);
    const shown = vis.slice(-max);
    shown.forEach((r, k) => {
      const yy = y + k * lh + size * 0.6, pre = r.prompt ?? '';
      let xx = x;
      if (pre) xx += HK.text(S, pre, x, yy, size, { col: o.promptCol || TH.dim, weight: 700 });
      const last = r === vis[vis.length - 1];
      const res = HK.type(S, r.s, xx, yy, size, t, r.t0, { cps: r.cps ?? 30, col: r.col || o.col, weight: r.weight ?? 500, cursor: last && o.cursor !== false, inverse: r.inverse });
      return res;
    });
    return { y: y + shown.length * lh };
  };
  HK.progress = (S, x, y, w, p, o = {}) => {
    const n = o.cells ?? 20, h = o.h ?? 44, size = o.size ?? 34, col = o.col || TH.ink, tt = o.t ?? 0;
    let top = y;
    if (o.label) { HK.text(S, o.label, x, y + size * 0.5, size, { col, weight: 700 }); top = y + size * 1.2; }
    const pct = Math.round(cl01(p) * 100) + '%';
    HK.text(S, pct, x + w, (o.label ? y + size * 0.5 : top + h / 2), size, { col, align: 'right', weight: 700 });
    const bw = o.label ? w : w - size * 2.6, gap = 5, cw_ = (bw - 12 - gap * (n - 1)) / n;
    box(S, x, top, bw, h, col);
    const f = cl01(p) * n;
    for (let i = 0; i < n; i++) {
      const cx = x + 6 + i * (cw_ + gap);
      if (i < Math.floor(f)) { S.fillStyle = col; S.fillRect(cx, top + 7, cw_, h - 14); }
      else if (i < f) { S.fillStyle = HK.blink(tt, 6) ? col : TH.dim; S.fillRect(cx, top + 7, cw_ * (f - i), h - 14); }
      else { S.fillStyle = rgba(TH.dim, 0.35); S.fillRect(cx, top + 7, cw_, h - 14); }
    }
    return top + h;
  };
  HK.alert = (S, cx, cy, w, h, title, t, t0, o = {}) => {
    if (t < t0) return;
    const kind = o.kind || 'ok', col = o.col || (kind === 'deny' ? C.red : kind === 'warn' ? C.amber : TH.ink);
    const s = 0.6 + 0.4 * HK.pop(t, t0, 3, 0.5), jit = t - t0 < 0.15 ? (hs(Math.floor(t * 60)) - 0.5) * 40 : 0;
    S.save(); S.translate(cx + jit, cy); S.scale(s, s);
    S.fillStyle = 'rgba(1,6,2,0.92)'; S.fillRect(-w / 2, -h / 2, w, h);
    const on = o.blink === false || t - t0 > 1.2 || HK.blink(t, 3) ? 1 : 0.45;
    S.globalAlpha = on; box(S, -w / 2, -h / 2, w, h, col, true); S.globalAlpha = 1;
    S.fillStyle = col; S.fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, 54);
    HK.text(S, o.head || (kind === 'deny' ? '!! ' : kind === 'warn' ? '/!\\ ' : '>> ') + (o.headText || UI('system')), -w / 2 + 28, -h / 2 + 36, 28, { col: '#020a04', weight: 700 });
    const size = o.size ?? 84;
    HK.text(S, HK.scramble(title, t, t0 + 0.05, 0.45, 9), 0, o.sub ? -4 : 22, size, { col, align: 'center', weight: 700 });
    if (o.sub) HK.text(S, HK.typed(o.sub, t, t0 + 0.4, 30), 0, size * 0.95, size * 0.4, { col: o.subCol || TH.dim, align: 'center', weight: 500 });
    S.restore();
  };
  HK.stamp = (S, cx, cy, str, t, t0, o = {}) => {
    if (t < t0) return; const size = o.size ?? 96, s = 1 + 0.5 * (1 - HK.pop(t, t0, 3.2, 0.5));
    S.save(); S.translate(cx, cy); S.rotate((o.rot ?? -4) * Math.PI / 180); S.scale(s, s);
    HK.text(S, str, 0, 0, size, { col: o.col || TH.ink, inverse: true, align: 'center' });
    S.restore();
  };
  HK.node = (S, cx, cy, label, t, o = {}) => {
    const size = o.size ?? 38, t0 = o.t0 ?? -1, col = o.col || TH.ink;
    S.save(); S.font = FONT(size, 700); const tw = S.measureText(label).width; S.restore();
    const w = o.w ?? tw + size * 1.6, h = size * 1.9, x = cx - w / 2, y = cy - h / 2, r = { x, y, w, h, cx, cy };
    if (t < t0) return r;
    const p = cl01((t - t0) / 0.2);
    S.save(); S.globalAlpha *= p;
    S.fillStyle = 'rgba(1,8,3,0.9)'; S.fillRect(x, y, w, h);
    if (o.hot) { S.fillStyle = col; S.fillRect(x, y, w, h); }
    box(S, x, y, w, h, col, o.double);
    const vis = t0 < 0 ? label : HK.scramble(label, t, t0, 0.35, label.length);
    HK.text(S, vis, cx, cy + 2, size, { col: o.hot ? '#020a04' : col, align: 'center' });
    S.restore();
    return r;
  };
  function edgePt(r, tx, ty) { const dx = tx - r.cx, dy = ty - r.cy; const sx = (r.w / 2) / Math.abs(dx || 1e-6), sy = (r.h / 2) / Math.abs(dy || 1e-6), k = Math.min(sx, sy); return [r.cx + dx * k, r.cy + dy * k]; }
  HK.link = (S, a, b, t, o = {}) => {
    const t0 = o.t0 ?? -1; if (t < t0) return;
    const [x0, y0] = edgePt(a, b.cx, b.cy), [x1, y1] = edgePt(b, a.cx, a.cy), col = o.col || TH.ink;
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, p = t0 < 0 ? 1 : cl01((t - t0) / 0.35);
    S.save(); S.strokeStyle = col; S.lineWidth = 3; S.setLineDash([14, 10]); S.lineDashOffset = -t * 40 * (o.speed ?? 1);
    S.beginPath(); S.moveTo(x0, y0); S.lineTo(x0 + ux * L * p, y0 + uy * L * p); S.stroke(); S.setLineDash([]);
    if (p >= 1) {
      const hd = 18; S.fillStyle = col; S.beginPath(); S.moveTo(x1, y1); S.lineTo(x1 - ux * hd * 1.6 - uy * hd, y1 - uy * hd * 1.6 + ux * hd); S.lineTo(x1 - ux * hd * 1.6 + uy * hd, y1 - uy * hd * 1.6 - ux * hd); S.closePath(); S.fill();
      const n = o.packets ?? 3, sp = o.speed ?? 1;
      for (let i = 0; i < n; i++) { const u = ((t - t0) * 0.7 * sp + i / n) % 1; const px = x0 + ux * L * u, py = y0 + uy * L * u; S.fillStyle = o.packetCol || C.white; S.fillRect(px - 9, py - 9, 18, 18); }
      if (o.back) for (let i = 0; i < n; i++) { const u = 1 - ((t - t0) * 0.6 * sp + i / n + 0.5) % 1; const px = x0 + ux * L * u, py = y0 + uy * L * u; S.fillStyle = o.backCol || C.amber; S.fillRect(px - 7, py - 7, 14, 14); }
      if (o.label) HK.text(S, o.label, (x0 + x1) / 2 + uy * 34, (y0 + y1) / 2 - ux * 34, o.labelSize ?? 26, { col: o.labelCol || TH.dim, align: 'center', weight: 500 });
    }
    S.restore();
  };
  const LOGW = ['ok', 'sync', 'load', 'scan', 'open', 'read', 'auth', 'pkt', 'hash', 'map', 'ping', 'init', 'diff', 'flush'];
  HK.log = (S, x, y, w, rows, t, o = {}) => {
    const size = o.size ?? 22, lh = size * 1.5, sp = o.speed ?? 6, seed = o.seed ?? 1, col = o.col || TH.dim;
    const base = Math.floor(t * sp);
    S.save(); S.beginPath(); S.rect(x, y, w, rows * lh); S.clip();
    const frac = (t * sp) % 1;
    for (let k = 0; k <= rows; k++) {
      const n = base + k, yy = y + (k - frac) * lh + size * 0.6;
      const ln = `[${(n * 0.137 + seed).toFixed(3).padStart(8, '0')}] ${LOGW[Math.floor(hs(n * 3.7 + seed) * LOGW.length)]} 0x${HK.hex(n + seed * 100, 6)} ${hs(n + seed) > 0.85 ? '!!' : '..'} ${HK.hex(n * 2 + seed, 4)}`;
      HK.text(S, ln, x, yy, size, { col, weight: 500, alpha: 0.85 });
    }
    S.restore();
  };
  HK.meter = (S, x, y, w, h, vals, t, o = {}) => {
    const col = o.col || TH.ink, n = o.n ?? 32; box(S, x, y, w, h, rgba(TH.dim, 0.9));
    S.save(); S.fillStyle = col; S.strokeStyle = col; S.lineWidth = 3;
    if (o.kind === 'bars') { const bw = (w - 20) / n; for (let i = 0; i < n; i++) { const v = 0.15 + 0.85 * Math.abs(Math.sin(t * (3 + hs(i) * 5) + i)) * (vals ? vals : 1); S.fillRect(x + 10 + i * bw, y + h - 10 - (h - 20) * v, bw - 4, (h - 20) * v); } }
    else { S.beginPath(); for (let i = 0; i <= 80; i++) { const u = i / 80, v = Math.sin(u * 18 + t * 7) * 0.5 + Math.sin(u * 41 - t * 11) * 0.25; const px = x + 10 + u * (w - 20), py = y + h / 2 + v * (h / 2 - 14) * (vals ?? 1); i ? S.lineTo(px, py) : S.moveTo(px, py); } S.stroke(); }
    S.restore();
  };

  // ═════════════ ASCII art ═════════════
  const RAMP = ' .:-=+*#%@';
  const POOL = {};
  HK.ascii = (S, x, y, w, h, draw, o = {}) => {
    const ch = o.cell ?? 18, cw_ = ch * 0.6, cols = Math.max(2, Math.floor(w / cw_)), rows = Math.max(2, Math.floor(h / ch));
    const key = cols + 'x' + rows; let cv = POOL[key]; if (!cv) { cv = POOL[key] = mk(cols, rows); cv._c = cv.getContext('2d', { willReadFrequently: true }); }
    const c = cv._c; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, cols, rows);
    c.setTransform(cols / w, 0, 0, rows / h, 0, 0); c.fillStyle = '#fff'; c.strokeStyle = '#fff';
    try { draw(c, w, h, o.t ?? 0); } catch (e) { console.warn('ascii draw: ' + e.message); }
    const px = c.getImageData(0, 0, cols, rows).data, ramp = o.ramp || RAMP, rev = o.reveal ?? 1, tt = o.t ?? 0;
    const lastRow = Math.floor(rows * cl01(rev));
    S.save(); S.font = FONT(ch, o.weight ?? 700); S.textBaseline = 'top'; S.fillStyle = o.col || TH.ink; S.globalAlpha *= o.alpha ?? 1;
    const ox = x + (w - cols * cw_) / 2;
    for (let r = 0; r < rows; r++) {
      if (r > lastRow) break;
      let line = '';
      for (let k = 0; k < cols; k++) {
        let v = px[(r * cols + k) * 4] / 255; if (o.invert) v = 1 - v;
        if (r === lastRow && rev < 1) { line += v > 0.05 || hs(k + r * 7 + Math.floor(tt * 30)) > 0.6 ? GLY[Math.floor(hs(k * 3 + Math.floor(tt * 30)) * GLY.length)] : ' '; continue; }
        line += ramp[Math.min(ramp.length - 1, Math.floor(v * (ramp.length - 0.01)))];
      }
      S.fillText(line, ox, y + r * ch);
    }
    if (o.scan) { const sy = y + ((tt * 0.6) % 1) * h; S.globalAlpha = 0.35; S.fillRect(x, sy, w, 4); S.globalAlpha = 0.12; S.fillRect(x, sy - 30, w, 30); }
    S.restore();
    return { cols, rows, cw: cw_, ch };
  };
  // shapes: draw white (or grey for shading) on black, in a w × h box
  const SH_ = HK.SHAPE = {};
  const shade = (c, x, y, r, a = 1) => { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, `rgba(255,255,255,${a * 0.45})`); return g; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  SH_.lock = (c, w, h, t, o = {}) => { const m = Math.min(w, h), cx = w / 2, bw = m * 0.7, bh = m * 0.5, by = h * 0.5; const lift = o.open ? m * 0.16 : 0; c.lineWidth = m * 0.1; c.beginPath(); c.arc(cx, by - lift, bw * 0.32, Math.PI, 0); c.lineTo(cx + bw * 0.32, by - lift + (o.open ? -m * 0.02 : m * 0.02)); c.moveTo(cx - bw * 0.32, by - lift); c.lineTo(cx - bw * 0.32, by - lift + m * 0.06); c.stroke(); c.fillStyle = shade(c, cx, by + bh / 2, bw / 2); rr(c, cx - bw / 2, by, bw, bh, m * 0.06); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(cx, by + bh * 0.42, m * 0.06, 0, TWO); c.fill(); c.fillRect(cx - m * 0.025, by + bh * 0.42, m * 0.05, bh * 0.32); };
  SH_.unlock = (c, w, h, t) => SH_.lock(c, w, h, t, { open: true });
  SH_.globe = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, cy = h / 2, r = m * 0.46; c.fillStyle = shade(c, cx, cy, r); c.beginPath(); c.arc(cx, cy, r, 0, TWO); c.fill(); c.strokeStyle = '#000'; c.lineWidth = m * 0.035; for (let k = 0; k < 6; k++) { const a = ((t || 0) * 0.5 + k / 6 * Math.PI) % Math.PI; const rx = Math.abs(Math.cos(a)) * r; c.beginPath(); c.ellipse(cx, cy, Math.max(0.5, rx), r, 0, 0, TWO); c.stroke(); } for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.ellipse(cx, cy + k * r, r * Math.sqrt(1 - k * k), r * 0.08, 0, 0, TWO); c.stroke(); } };
  SH_.shield = (c, w, h) => { const m = Math.min(w, h), cx = w / 2; c.fillStyle = shade(c, cx, h * 0.45, m * 0.45); c.beginPath(); c.moveTo(cx, h * 0.06); c.lineTo(cx + m * 0.4, h * 0.18); c.quadraticCurveTo(cx + m * 0.4, h * 0.7, cx, h * 0.94); c.quadraticCurveTo(cx - m * 0.4, h * 0.7, cx - m * 0.4, h * 0.18); c.closePath(); c.fill(); c.strokeStyle = '#000'; c.lineWidth = m * 0.07; c.beginPath(); c.moveTo(cx - m * 0.16, h * 0.48); c.lineTo(cx - m * 0.03, h * 0.62); c.lineTo(cx + m * 0.2, h * 0.34); c.stroke(); };
  SH_.chip = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, cy = h / 2, s = m * 0.5; c.fillStyle = shade(c, cx, cy, s * 0.7); rr(c, cx - s / 2, cy - s / 2, s, s, m * 0.04); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 5; i++) { const k = cx - s / 2 + s * (i + 0.5) / 5 - m * 0.02; c.fillRect(k, cy - s / 2 - m * 0.14, m * 0.04, m * 0.12); c.fillRect(k, cy + s / 2 + m * 0.02, m * 0.04, m * 0.12); c.fillRect(cx - s / 2 - m * 0.14, k - cx + cy, m * 0.12, m * 0.04); c.fillRect(cx + s / 2 + m * 0.02, k - cx + cy, m * 0.12, m * 0.04); } c.fillStyle = '#000'; rr(c, cx - s * 0.25, cy - s * 0.25, s * 0.5, s * 0.5, m * 0.02); c.fill(); };
  SH_.cloud = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, cy = h * 0.56; c.fillStyle = shade(c, cx, cy, m * 0.45); c.beginPath(); c.arc(cx - m * 0.2, cy, m * 0.18, 0, TWO); c.arc(cx + m * 0.02, cy - m * 0.12, m * 0.24, 0, TWO); c.arc(cx + m * 0.25, cy + m * 0.02, m * 0.16, 0, TWO); c.fill(); c.fillRect(cx - m * 0.2, cy, m * 0.45, m * 0.18); };
  SH_.server = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, bw = m * 0.66, bh = h * 0.24; for (let i = 0; i < 3; i++) { const y = h * 0.1 + i * (bh + h * 0.04); c.fillStyle = shade(c, cx, y + bh / 2, bw / 2); rr(c, cx - bw / 2, y, bw, bh, m * 0.03); c.fill(); c.fillStyle = '#000'; for (let k = 0; k < 4; k++) c.fillRect(cx - bw * 0.38 + k * bw * 0.1, y + bh * 0.3, bw * 0.05, bh * 0.4); c.fillStyle = (Math.floor((t || 0) * 4 + i * 1.7) % 3) ? '#000' : '#fff'; c.beginPath(); c.arc(cx + bw * 0.34, y + bh / 2, bh * 0.14, 0, TWO); c.fill(); } };
  SH_.phone = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, pw = m * 0.46, ph = h * 0.86; c.fillStyle = shade(c, cx, h / 2, pw); rr(c, cx - pw / 2, h * 0.07, pw, ph, m * 0.07); c.fill(); c.fillStyle = 'rgba(0,0,0,0.75)'; rr(c, cx - pw * 0.4, h * 0.13, pw * 0.8, ph * 0.78, m * 0.03); c.fill(); };
  SH_.laptop = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, sw = m * 0.74, sh = m * 0.46, sy = h * 0.2; c.fillStyle = shade(c, cx, sy + sh / 2, sw / 2); rr(c, cx - sw / 2, sy, sw, sh, m * 0.03); c.fill(); c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(cx - sw * 0.44, sy + sh * 0.08, sw * 0.88, sh * 0.82); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx - sw * 0.62, sy + sh + m * 0.1); c.lineTo(cx + sw * 0.62, sy + sh + m * 0.1); c.lineTo(cx + sw * 0.52, sy + sh + m * 0.02); c.lineTo(cx - sw * 0.52, sy + sh + m * 0.02); c.fill(); };
  SH_.key = (c, w, h) => { const m = Math.min(w, h), cy = h / 2; c.fillStyle = shade(c, w * 0.3, cy, m * 0.22); c.beginPath(); c.arc(w * 0.3, cy, m * 0.2, 0, TWO); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(w * 0.3, cy, m * 0.08, 0, TWO); c.fill(); c.fillStyle = '#fff'; c.fillRect(w * 0.45, cy - m * 0.045, w * 0.42, m * 0.09); c.fillRect(w * 0.72, cy, m * 0.07, m * 0.14); c.fillRect(w * 0.82, cy, m * 0.07, m * 0.1); };
  SH_.eye = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, cy = h / 2, bl = ((t || 0) % 3.3) > 3.15 ? 0.12 : 1; c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.moveTo(cx - m * 0.46, cy); c.quadraticCurveTo(cx, cy - m * 0.36 * bl, cx + m * 0.46, cy); c.quadraticCurveTo(cx, cy + m * 0.36 * bl, cx - m * 0.46, cy); c.fill(); if (bl > 0.5) { c.fillStyle = '#000'; c.beginPath(); c.arc(cx + Math.sin((t || 0) * 1.3) * m * 0.06, cy, m * 0.15, 0, TWO); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + Math.sin((t || 0) * 1.3) * m * 0.06, cy, m * 0.06, 0, TWO); c.fill(); } };
  SH_.robot = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, hw = m * 0.66, hh = m * 0.5, hy = h * 0.3; c.fillStyle = '#fff'; c.fillRect(cx - m * 0.02, hy - m * 0.16, m * 0.04, m * 0.16); c.beginPath(); c.arc(cx, hy - m * 0.18, m * 0.05, 0, TWO); c.fill(); c.fillStyle = shade(c, cx, hy + hh / 2, hw / 2); rr(c, cx - hw / 2, hy, hw, hh, m * 0.08); c.fill(); const bl = ((t || 0) % 2.9) > 2.75 ? 0.15 : 1; c.fillStyle = '#000'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * hw * 0.22, hy + hh * 0.42, m * 0.07, m * 0.08 * bl, 0, 0, TWO); c.fill(); } c.fillRect(cx - hw * 0.2, hy + hh * 0.72, hw * 0.4, m * 0.035); c.fillStyle = 'rgba(255,255,255,0.7)'; rr(c, cx - hw * 0.36, hy + hh + m * 0.04, hw * 0.72, h * 0.22, m * 0.05); c.fill(); };
  SH_.user = (c, w, h) => { const m = Math.min(w, h), cx = w / 2; c.fillStyle = shade(c, cx, h * 0.32, m * 0.2); c.beginPath(); c.arc(cx, h * 0.32, m * 0.19, 0, TWO); c.fill(); c.fillStyle = shade(c, cx, h * 0.85, m * 0.4); c.beginPath(); c.ellipse(cx, h * 0.92, m * 0.38, h * 0.32, 0, Math.PI, 0); c.fill(); };
  SH_.fingerprint = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, cy = h * 0.5; c.lineWidth = m * 0.032; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.beginPath(); c.ellipse(cx, cy - m * 0.02, m * 0.03, m * 0.06, 0, 0, TWO); c.stroke(); for (let i = 1; i < 9; i++) { const r = m * (0.02 + i * 0.052), g0 = hs(i * 3.3) * TWO, span = TWO * (0.72 + hs(i * 7.1) * 0.2); c.beginPath(); c.ellipse(cx, cy, r * 0.78, r, 0, g0, g0 + span); c.stroke(); } c.globalAlpha = 0.5; c.lineWidth = m * 0.02; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(cx - m * 0.3 + i * m * 0.28, cy + m * 0.44); c.quadraticCurveTo(cx - m * 0.2 + i * m * 0.2, cy + m * 0.2, cx - m * 0.1 + i * m * 0.1, cy + m * 0.08); c.stroke(); } c.globalAlpha = 1; };
  SH_.wifi = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, cy = h * 0.78; c.lineWidth = m * 0.07; c.lineCap = 'round'; const k = Math.floor((t || 0) * 3) % 4; c.beginPath(); c.arc(cx, cy, m * 0.05, 0, TWO); c.fill(); for (let i = 1; i <= 3; i++) { if (k && i > k) continue; c.beginPath(); c.arc(cx, cy, m * 0.15 * i, Math.PI * 1.25, Math.PI * 1.75); c.stroke(); } };
  SH_.bug = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, cy = h * 0.55, wg = Math.sin((t || 0) * 10) * m * 0.02; c.lineWidth = m * 0.04; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(cx, cy - m * 0.08 + i * m * 0.12); c.lineTo(cx + s * m * 0.36, cy - m * 0.16 + i * m * 0.16 + wg * s); c.stroke(); } c.fillStyle = shade(c, cx, cy, m * 0.24); c.beginPath(); c.ellipse(cx, cy, m * 0.2, m * 0.28, 0, 0, TWO); c.fill(); c.beginPath(); c.arc(cx, cy - m * 0.32, m * 0.11, 0, TWO); c.fill(); c.fillStyle = '#000'; c.fillRect(cx - m * 0.01, cy - m * 0.24, m * 0.02, m * 0.5); };
  SH_.folder = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, fw = m * 0.8, fh = m * 0.56, fy = h * 0.28; c.fillStyle = 'rgba(255,255,255,0.7)'; rr(c, cx - fw / 2, fy - m * 0.08, fw * 0.4, m * 0.12, m * 0.03); c.fill(); c.fillStyle = shade(c, cx, fy + fh / 2, fw / 2); rr(c, cx - fw / 2, fy, fw, fh, m * 0.04); c.fill(); };
  SH_.file = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, fw = m * 0.56, fh = h * 0.8, x = cx - fw / 2, y = h * 0.1, f = m * 0.16; c.fillStyle = shade(c, cx, h / 2, fw / 2); c.beginPath(); c.moveTo(x, y); c.lineTo(x + fw - f, y); c.lineTo(x + fw, y + f); c.lineTo(x + fw, y + fh); c.lineTo(x, y + fh); c.fill(); c.fillStyle = '#000'; for (let i = 0; i < 5; i++) c.fillRect(x + fw * 0.15, y + fh * (0.32 + i * 0.12), fw * (i % 2 ? 0.5 : 0.7), m * 0.03); };
  SH_.brain = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, cy = h / 2; c.fillStyle = shade(c, cx, cy, m * 0.45); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * m * 0.17, cy, m * 0.22, m * 0.3, 0, 0, TWO); c.fill(); } c.strokeStyle = '#000'; c.lineWidth = m * 0.03; c.beginPath(); c.moveTo(cx, cy - m * 0.3); c.lineTo(cx, cy + m * 0.3); c.stroke(); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, yy = cy - m * 0.2 + Math.floor(i / 2) * m * 0.17; c.beginPath(); c.moveTo(cx + s * m * 0.06, yy); c.quadraticCurveTo(cx + s * m * 0.2, yy - m * 0.08, cx + s * m * 0.32, yy + m * 0.03); c.stroke(); } };
  SH_.warning = (c, w, h) => { const m = Math.min(w, h), cx = w / 2; c.fillStyle = shade(c, cx, h * 0.55, m * 0.45); c.beginPath(); c.moveTo(cx, h * 0.08); c.lineTo(cx + m * 0.46, h * 0.88); c.lineTo(cx - m * 0.46, h * 0.88); c.closePath(); c.fill(); c.fillStyle = '#000'; c.fillRect(cx - m * 0.04, h * 0.32, m * 0.08, h * 0.3); c.fillRect(cx - m * 0.04, h * 0.68, m * 0.08, m * 0.08); };
  SH_.check = (c, w, h) => { const m = Math.min(w, h); c.lineWidth = m * 0.14; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(w / 2 - m * 0.32, h / 2); c.lineTo(w / 2 - m * 0.08, h / 2 + m * 0.24); c.lineTo(w / 2 + m * 0.34, h / 2 - m * 0.24); c.stroke(); };
  SH_.cross = (c, w, h) => { const m = Math.min(w, h), k = m * 0.3; c.lineWidth = m * 0.14; c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2 - k, h / 2 - k); c.lineTo(w / 2 + k, h / 2 + k); c.moveTo(w / 2 + k, h / 2 - k); c.lineTo(w / 2 - k, h / 2 + k); c.stroke(); };
  SH_.mail = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, mw = m * 0.84, mh = m * 0.56, y = h / 2 - mh / 2; c.fillStyle = shade(c, cx, h / 2, mw / 2); c.fillRect(cx - mw / 2, y, mw, mh); c.strokeStyle = '#000'; c.lineWidth = m * 0.04; c.beginPath(); c.moveTo(cx - mw / 2, y); c.lineTo(cx, y + mh * 0.55); c.lineTo(cx + mw / 2, y); c.stroke(); };
  SH_.bolt = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, cy = h / 2; c.fillStyle = shade(c, cx, cy, m * 0.4); c.beginPath(); [[0.06, -0.46], [-0.24, 0.04], [-0.02, 0.04], [-0.1, 0.46], [0.24, -0.08], [0.02, -0.08], [0.12, -0.46]].forEach(([a, b], i) => i ? c.lineTo(cx + a * m, cy + b * m) : c.moveTo(cx + a * m, cy + b * m)); c.fill(); };
  SH_.heart = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, cy = h / 2, s = m * 0.012 * (1 + 0.06 * Math.sin((t || 0) * 8)); c.fillStyle = shade(c, cx, cy, m * 0.42); c.beginPath(); c.moveTo(cx, cy + 34 * s); c.bezierCurveTo(cx - 40 * s, cy + 6 * s, cx - 44 * s, cy - 30 * s, cx - 20 * s, cy - 34 * s); c.bezierCurveTo(cx - 8 * s, cy - 36 * s, cx, cy - 26 * s, cx, cy - 18 * s); c.bezierCurveTo(cx, cy - 26 * s, cx + 8 * s, cy - 36 * s, cx + 20 * s, cy - 34 * s); c.bezierCurveTo(cx + 44 * s, cy - 30 * s, cx + 40 * s, cy + 6 * s, cx, cy + 34 * s); c.fill(); };
  SH_.database = (c, w, h) => { const m = Math.min(w, h), cx = w / 2, rx = m * 0.36, ry = m * 0.1; for (let i = 2; i >= 0; i--) { const y = h * 0.24 + i * h * 0.22; c.fillStyle = shade(c, cx, y + h * 0.1, rx); c.fillRect(cx - rx, y, rx * 2, h * 0.2); c.beginPath(); c.ellipse(cx, y + h * 0.2, rx, ry, 0, 0, Math.PI); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx, y, rx, ry, 0, 0, TWO); c.fill(); c.strokeStyle = '#000'; c.lineWidth = m * 0.02; c.beginPath(); c.ellipse(cx, y, rx, ry, 0, 0, Math.PI); c.stroke(); } };
  SH_.rocket = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2; c.fillStyle = shade(c, cx, h * 0.4, m * 0.3); c.beginPath(); c.moveTo(cx, h * 0.04); c.quadraticCurveTo(cx + m * 0.22, h * 0.25, cx + m * 0.14, h * 0.66); c.lineTo(cx - m * 0.14, h * 0.66); c.quadraticCurveTo(cx - m * 0.22, h * 0.25, cx, h * 0.04); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(cx, h * 0.32, m * 0.06, 0, TWO); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; const fl = 0.12 + 0.08 * Math.abs(Math.sin((t || 0) * 16)); c.beginPath(); c.moveTo(cx - m * 0.1, h * 0.68); c.lineTo(cx, h * (0.68 + fl * 1.6)); c.lineTo(cx + m * 0.1, h * 0.68); c.fill(); };
  SH_.clock = (c, w, h, t) => { const m = Math.min(w, h), cx = w / 2, cy = h / 2, r = m * 0.44; c.fillStyle = shade(c, cx, cy, r, 0.6); c.beginPath(); c.arc(cx, cy, r, 0, TWO); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = m * 0.05; c.beginPath(); c.arc(cx, cy, r, 0, TWO); c.stroke(); c.lineCap = 'round'; const a = (t || 0) * 2 - Math.PI / 2, b = (t || 0) * 0.2 - Math.PI / 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(b) * r * 0.5, cy + Math.sin(b) * r * 0.5); c.stroke(); };
  HK.shapes = Object.keys(SH_);
  HK.art = (S, name, x, y, w, h, o = {}) => { const f = SH_[name]; if (!f) { console.warn('hacker art? ' + name); return; } return HK.ascii(S, x, y, w, h, (c, ww, hh, t) => f(c, ww, hh, t, o), o); };

  // ═════════════ background ═════════════
  HK.rain = (S, t, o = {}) => {
    const size = o.size ?? 26, cw_ = size * 0.6, cols = Math.ceil(SW / (cw_ * 1.6)), a = o.alpha ?? 0.3;
    S.save(); S.font = FONT(size, 500); S.textBaseline = 'top';
    for (let i = 0; i < cols; i++) {
      if (hs(i * 9.1 + (o.seed || 0)) > (o.density ?? 0.55)) continue;
      const x = i * cw_ * 1.6, sp = 160 + hs(i * 3.7) * 360, len = 8 + Math.floor(hs(i * 5.3) * 18), head = ((t * sp + hs(i) * 3000) % (SH + len * size)) / size;
      for (let k = 0; k < len; k++) {
        const row = Math.floor(head) - k; if (row < 0) continue; const y = row * size; if (y > SH) continue;
        const g = GLY[Math.floor(hs(i * 31 + row * 7 + Math.floor(t * 10 + hs(row + i) * 10)) * 16)];
        S.globalAlpha = a * (k === 0 ? 1 : (1 - k / len) * 0.6); S.fillStyle = k === 0 ? C.white : TH.ink; S.fillText(g, x, y);
      }
    }
    S.restore();
  };
  HK.grid = (S, t, a = 0.08) => { S.save(); S.strokeStyle = rgba(TH.ink, a); S.lineWidth = 1; const g = 60, off = (t * 12) % g; S.beginPath(); for (let x = 0; x <= SW; x += g) { S.moveTo(x, 0); S.lineTo(x, SH); } for (let y = -g + off; y <= SH; y += g) { S.moveTo(0, y); S.lineTo(SW, y); } S.stroke(); S.restore(); };

  // ═════════════ CRT pass (WebGL) ═════════════
  const SC_ = mk(SW, SH), S0 = SC_.getContext('2d');
  const BL1 = mk(270, 480), bl1 = BL1.getContext('2d'), BL2 = mk(135, 240), bl2 = BL2.getContext('2d');
  HK.S = S0;
  let GL = null;
  function makeCRT() {
    const cv = mk(SW, SH), gl = cv.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false });
    if (!gl) return null;
    const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
    const FS = `precision highp float;
uniform sampler2D uS, uB1, uB2; uniform vec2 uRes; uniform float uT, uCurve, uScan, uBloom, uGl, uSeed; uniform vec3 uBg;
float h1(float n){ return fract(sin(n * 91.345 + 47.123) * 43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = px / uRes;
  vec2 c = uv * 2.0 - 1.0;
  vec2 q = c;
  q.x *= 1.0 + 0.045 * uCurve * c.y * c.y;
  q.y *= 1.0 + 0.030 * uCurve * c.x * c.x;
  vec2 s = q * 0.5 + 0.5;
  // glitch: shifted horizontal bands
  float band = floor(s.y * 34.0) + floor(uT * 24.0) * 7.0 + uSeed;
  if (h1(band) < uGl * 0.55) s.x += (h1(band + 3.1) - 0.5) * 0.14 * uGl;
  float ab = 0.0016 + 0.010 * uGl;
  vec2 dir = c * ab;
  vec3 col;
  col.r = texture2D(uS, s + dir).r;
  col.g = texture2D(uS, s).g;
  col.b = texture2D(uS, s - dir).b;
  vec3 bl = texture2D(uB1, s).rgb * 0.85 + texture2D(uB2, s).rgb * 0.75;
  col += bl * uBloom;
  // scanlines + faint aperture grille
  float sl = 0.5 + 0.5 * cos(px.y * 6.2831853 / 5.0);
  col *= mix(1.0, 0.70 + 0.30 * sl, uScan);
  float gr = 0.5 + 0.5 * cos(px.x * 6.2831853 / 3.0);
  col *= mix(1.0, 0.94 + 0.06 * gr, uScan);
  col = max(col, uBg);
  // the slow refresh band rolling down the tube
  float rb = fract(uv.y * 0.5 - uT * 0.23);
  col *= 1.0 + 0.10 * smoothstep(0.0, 0.08, rb) * smoothstep(0.2, 0.08, rb);
  // static + flicker
  col += (h2(px + fract(uT * 13.7) * 91.0) - 0.5) * (0.035 + 0.25 * uGl);
  col *= 0.975 + 0.025 * sin(uT * 47.0);
  // glass glare + vignette
  col += vec3(0.025, 0.045, 0.03) * smoothstep(0.9, 0.0, length((uv - vec2(0.25, 0.12)) * vec2(1.0, 1.6)));
  float vig = smoothstep(1.55, 0.55, length(c * vec2(0.92, 0.78)));
  col *= 0.35 + 0.65 * vig;
  // the curved screen edge (rounded) → dark bezel
  vec2 e = abs(q);
  float m = smoothstep(1.0, 0.985, max(e.x, e.y));
  vec2 cc = max(e - vec2(0.90, 0.94), 0.0);
  m *= smoothstep(0.075, 0.06, length(cc));
  col = mix(vec3(0.012, 0.016, 0.013), col, m);
  gl_FragColor = vec4(col, 1.0);
}`;
    const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n);
    const tex = unit => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const T0 = tex(0), T1 = tex(1), T2 = tex(2);
    gl.uniform1i(U('uS'), 0); gl.uniform1i(U('uB1'), 1); gl.uniform1i(U('uB2'), 2); gl.uniform2f(U('uRes'), SW, SH); gl.viewport(0, 0, SW, SH);
    return { cv, draw(o) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, SC_);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, BL1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, BL2);
      gl.uniform1f(U('uT'), o.t); gl.uniform1f(U('uCurve'), o.curve); gl.uniform1f(U('uScan'), o.scan); gl.uniform1f(U('uBloom'), o.bloom); gl.uniform1f(U('uGl'), o.glitch); gl.uniform1f(U('uSeed'), o.seed);
      const bg = hex2(o.bg).map(v => v / 255 * 0.22); gl.uniform3f(U('uBg'), bg[0], bg[1], bg[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } };
  }

  // ═════════════ the stage ═════════════
  HK.stage = (K, t, o = {}, fn) => {
    TH = THEMES[o.theme] || THEMES.green; HK.ink = TH.ink; HK.dim = TH.dim;
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, o.cam || {});
    const S = S0; S.setTransform(1, 0, 0, 1, 0, 0); S.globalAlpha = 1; S.globalCompositeOperation = 'source-over';
    S.fillStyle = TH.bg; S.fillRect(0, 0, SW, SH);
    if ((o.grid ?? 0.5) > 0) HK.grid(S, t, 0.045 * (o.grid ?? 0.5));
    if ((o.rain ?? 0) > 0) HK.rain(S, t, { alpha: 0.35 * o.rain, seed: o.seed || 0 });
    if (fn) { S.save(); const z = cam.z ?? 1; S.translate(SW / 2 + cam.x, SH / 2 + cam.y); S.rotate(cam.r || 0); S.scale(z, z); S.translate(-SW / 2, -SH / 2); try { fn(S, t); } catch (e) { console.error('hacker scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } S.restore(); }
    S.setTransform(1, 0, 0, 1, 0, 0); S.globalAlpha = 1;
    if (o.header !== false) header(S, t, o);
    if (o.captions !== false) { try { HK.captions(S, t); } catch (e) { console.error('hacker captions: ' + e.message); } }
    bl1.globalCompositeOperation = 'copy'; bl1.filter = 'blur(2.5px)'; bl1.drawImage(SC_, 0, 0, 270, 480); bl1.filter = 'none';
    bl2.globalCompositeOperation = 'copy'; bl2.filter = 'blur(4px)'; bl2.drawImage(BL1, 0, 0, 135, 240); bl2.filter = 'none';
    if (GL === null) { try { GL = makeCRT() || false; } catch (e) { console.error('CRT shader: ' + e.message); GL = false; } }
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    if (GL) { GL.draw({ t, curve: o.curve ?? 1, scan: o.scan ?? 1, bloom: o.bloom ?? 1, glitch: cl01(o.glitch ?? 0), seed: o.seed || 0, bg: TH.deep }); K.drawImage(GL.cv, 0, 0); }
    else { K.drawImage(SC_, 0, 0); K.globalCompositeOperation = 'lighter'; K.drawImage(BL1, 0, 0, SW, SH); K.globalCompositeOperation = 'source-over'; K.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < SH; y += 5) K.fillRect(0, y, SW, 2); }
    K.restore();
  };
  function header(S, t, o) {
    const y = 150, col = TH.dim;
    S.save(); S.fillStyle = col; S.fillRect(70, y + 26, SW - 140, 2);
    HK.text(S, `[ ${o.label || 'tty1'} ]`, 70, y, 24, { col, weight: 700 });
    const mm = Math.floor(t / 60), ss = (t % 60).toFixed(1).padStart(4, '0');
    HK.text(S, `${String(mm).padStart(2, '0')}:${ss}`, SW - 70, y, 24, { col, align: 'right', weight: 700 });
    const w = 120, x0 = SW / 2 - w / 2; for (let i = 0; i < 6; i++) { S.fillStyle = (Math.floor(t * 5) + i) % 6 < 3 ? col : rgba(col, 0.3); S.fillRect(x0 + i * 21, y - 9, 14, 18); }
    S.restore();
  }

  // ═════════════ captions ═════════════
  HK.capEm = HK.capEm || {}; HK.capNoEm = HK.capNoEm || {}; HK.capBreak = HK.capBreak || {};
  const CAPC = HK.capStyle = Object.assign({ size: 64, x: 80, y: 262, lh: 1.32, maxChars: 21, lead: 0.2, cps: 32 }, HK.capStyle || {});
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || HK.capBreak[i]) { clauses.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) clauses.push(cur);
    const chunks = [];
    for (const cl of clauses) { // ≤ 2 lines of maxChars
      let cur2 = [], len = 0, lines = 1;
      for (const i of cl) { const L = cleanCap(ws[i].w).length + 1; if (len + L > CAPC.maxChars + 1) { if (lines === 2) { chunks.push(cur2); cur2 = []; lines = 1; len = 0; } else { lines = 2; len = 0; } } cur2.push(i); len += L; }
      if (cur2.length) chunks.push(cur2);
    }
    const out = [];
    chunks.forEach((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      const show = Math.max(segStart, ws[i0].s - CAPC.lead);
      let em = ix.filter(i => HK.capEm[i]);
      if (!em.length && !HK.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      // lines
      const lines = [[]]; let len = 0; for (const i of ix) { const L = cleanCap(ws[i].w).length + 1; if (len + L > CAPC.maxChars + 1 && lines[lines.length - 1].length) { lines.push([]); len = 0; } lines[lines.length - 1].push(i); len += L; }
      out.push({ n, i0, i1, ix, show, em, seg: sg, lines });
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.2) p.end = last + 1.2; });
    return out;
  }
  HK.phrases = () => (PH || (PH = buildPhrases()));
  HK.capHide = HK.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.4; });
  HK.capBottom = t => { const p = HK.phrases().find(q => t >= q.show && t < q.end); const n = p ? p.lines.length : 1; return CAPC.y + (n - 1) * CAPC.size * CAPC.lh + CAPC.size * 0.7; };
  HK.captions = (S, t) => {
    const size = CAPC.size, cw_ = size * 0.6, x0 = CAPC.x;
    const ph = HK.phrases(), ws = WORDS;
    const p = HK.capHide(t) ? null : ph.find(q => t >= q.show && t < q.end);
    S.save(); S.setTransform(1, 0, 0, 1, 0, 0);
    HK.text(S, '>', x0, CAPC.y, size, { col: TH.dim });
    const tx = x0 + cw_ * 2;
    if (!p) { HK.cursor(S, tx, CAPC.y, size, t); S.restore(); return; }
    let cx = tx, cy = CAPC.y, lastX = tx, lastY = cy, typing = false;
    p.lines.forEach((Ln, li) => {
      cx = tx; cy = CAPC.y + li * size * CAPC.lh;
      Ln.forEach(i => {
        const w = cleanCap(ws[i].w), ta = Math.max(p.show, ws[i].s - CAPC.lead);
        if (t < ta) return;
        const n = ta <= 0.001 ? w.length : Math.min(w.length, Math.floor((t - ta) * CAPC.cps) + 1);
        const vis = w.slice(0, n), done = n >= w.length;
        if (!done) typing = true;
        const em = p.em.includes(i) && done;
        HK.text(S, vis, cx, cy, size, { col: TH.ink, inverse: em, weight: 700 });
        lastX = cx + vis.length * cw_ + (em ? size * 0.2 : 0); lastY = cy;
        cx += (w.length + 1) * cw_;
      });
    });
    HK.cursor(S, lastX + cw_ * 0.25, lastY, size, t, { solid: typing });
    S.restore();
  };
})();
