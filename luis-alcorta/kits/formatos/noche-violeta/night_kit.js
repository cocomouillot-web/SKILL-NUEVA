/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ night_kit.js · format "noche-violeta" · VIOLET NIGHT kit (window.NV) ═══════════════════════
// Flat vector objects floating in a soft circle of light over a violet night sky full of stars and drifting dust, a cute
// character at a desk, glowing pill labels and word-by-word captions with a selection box on the key word.
// Everything is a pure function of t. Nothing here knows the reel's topic: sky, halo, props, character, captions.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => NV.stage(K, t, { sky: 'violet', halo: { x: 540, y: 980, r: 420 } }, (K, t) => { ... }) };
//    NV.stage paints the sky, stars, dust and halo, runs fn(K, t) with the camera applied, then the vignette and the captions.
//    reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { sky: 'violet'|'indigo'|'teal'|'plum'|[top, mid, bottom], halo: {x, y, r, a: 1, col: '#hex'} | false,
//               cam: {x, y, z, r} (z 1 = identity, r radians), stars: 1 (density), dust: 1, floor: y | false (dark desk/floor band
//               from y down, scene space), grid: 0..1 (faint wall tiles, like a room), captions: true, seed }
//
// ── TIME ── NV.pop(t, t0, f = 2.6, z = 0.42) spring 0 → 1 (overshoots) · NV.ease(t, t0, dur) 0..1 smooth · NV.float(t, seed, amp = 8)
//    idle bob in px · NV.out(t, t1, dur = 0.25) 1 → 0 after t1 · NV.blink(t, seed) 0..1 eyelid · NV.count(t, t0, dur, a, b) eased number
//    NV.fmt(v, dec = 0, lang = 'pt') '1.250' style (lang 'en' → '1,250').
//
// ── SKY AND LIGHT ── NV.halo(K, x, y, r, o) concentric soft rings (o: {a, col, rings: 3}) · NV.glow(K, x, y, r, col, a) light blob
//    NV.sparkle(K, x, y, r, col, a) four-point star · NV.burst(K, x, y, dt, o) ring of sparkles for a reveal (o: {r: 160, n: 10, col})
//    NV.C palette: { ink, paper, cream, lilac, violet, deep, yellow, gold, pink, magenta, cyan, teal, mint, green, red, orange, blue, skin }
//
// ── LABELS AND TEXT ── NV.pill(K, str, x, y, o) dark plate with glowing letters, centred (o: {size: 46, col: 'yellow'|'pink'|'mint'|
//    'white'|'#hex', p: 0..1 (pop), t (shimmer)}) · NV.text(K, str, x, y, o) plain text (o: {size, weight, col, align, font: 'figtree'|
//    'nunito'|'mono', alpha, glow}) · NV.fit(str, max, width, o) font size that fits · NV.measure(str, size, o)
//
// ── PROPS (x, y = centre unless noted; s = scale, 1 ≈ the size in brackets) ──
//    NV.card(K, x, y, o)          tarot-like card [190 × 250]. o: { s, icon, col, num, flip: 0..1 (0 = purple back with a big number,
//                                 1 = cream face with the icon), back: '3' (number on the back), lift: 0..1 (glow + rise), rot deg }
//    NV.icon(K, name, x, y, s, col, o)  flat icon ~100 px at s = 1. names: moon clock question heart bolt star eye lock chat bulb check
//                                 cross sun cloud music gift coin key flame home user arrow bell search · NV.icons → the list.
//                                 Add your own: NV.ICON.mything = (K, col, o) => { ...draw in a box -50..50... }.
//    NV.brain(K, x, y, s, o)      constellation head in profile [420 × 470]: glowing outline, stars joined by lines inside.
//                                 o: { p: 0..1 (lines draw themselves), outline: 0..1 (head outline draws itself), t, col, star, seed, nodes: 18 }
//    NV.calendar(K, x, y, o)      tear-off calendar [300 × 330]. o: { s, value: '2029', prev: '2028' (shown before the flip), p: 0..1
//                                 (page flips over), ghost: next value faint under the number, head: '#hex' }
//    NV.phone(K, x, y, o)         phone with a settings screen [420 × 840]. o: { s, title, sub, rows: [{label, on: 0..1}], lines: 3 }
//    NV.finger(K, x, y, o)        cartoon hand coming from the right, fingertip at x, y. o: { s, ang deg, from: 'R'|'L', press 0..1 }
//    NV.chat(K, x, y, w, h, o)    chat window, top-left at x, y. o: { t, title: 'Chat', msgs: [{me: true, txt, t0} | {lines: 3, t0} |
//                                 {cards: ['moon','clock'], t0}], input: {txt, t0, cps: 18}, sent: t (input moves into a bubble) }
//    NV.screen(K, x, y, w, h, fn, o)   dark wall screen with a glass glare, centred; fn(K, x0, y0, w, h) draws inside (clipped).
//    NV.crowd(K, x, y, s, o)      person silhouette made of tiny chat bubbles, dashed outline [360 × 440]. o: { p: 0..1 fill, t, seed,
//                                 cols: [..] , gold: 0..1 (all bubbles turn gold) }
//    NV.button(K, x, y, r, o)     round glowing button with an icon (o: { icon: 'arrow', col, p, press })
//    NV.bars(K, x, y, s, o)       little bar chart on a shelf (o: { p, cols }) · NV.lamp(K, x, y, s, o) glowing floor lamp (o: { on })
//    NV.laptop(K, x, y, s, o)     laptop: o.face 'back' (we see its lid, for the character behind it) | 'front' (screen shows o.fn)
//    NV.mug(K, x, y, s, t) steaming mug · NV.frame(K, x, y, w, h, o) gold oval mirror / frame (o: { fn, oval: true })
//
// ── CHARACTER ── NV.kid(K, x, y, s, st)  original cute character, bust; (x, y) = bottom-centre of the chest, ~520 px tall at s = 1.
//    st: { t, mood: 'smile'|'grin'|'open'|'wow'|'sad'|'wink'|'sleepy'|'flat', look: [-1..1, -1..1], arms: 'down'|'wave'|'cheer'|
//          'think'|'point'|'type', blush: 0..1, hair: '#hex', top: '#hex', skin: '#hex', bob: true, glow: '#hex' (screen light) }
//    returns anchors { head: [x, y], hand: [x, y] }.
//    NV.desk(K, t, o) the room around him: desk top at o.y (1420), o: { lamp: true, shelf: true, mug: true, laptop: 'back'|false, kid: st }
//
// ── CAPTIONS ── automatic (stage o.captions !== false): screen y ≈ 330, Figtree; words appear as they are spoken, the newest word is
//    bold white, earlier ones soft lilac; one key word per phrase gets a selection box with corner handles. Phrases never cross a
//    scene cut. Overrides: NV.capEm = { wordIdx: true }, NV.capNoEm = { firstWordIdx: true }, NV.capBreak = { wordIdx: true },
//    NV.capHide = t => bool, NV.capStyle = { size: 66, y: 330, maxW: 900, lead: 0.06, box: '#7d8cff' }. NV.capBottom(t) → screen y
//    under the caption block (keep labels below it).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const NV = window.NV = {};
  const SW = 1080, SH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  const mixHex = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
  NV.rgba = rgba; NV.mix = mixHex; NV.hash = hs; NV.noise = nz; NV.clamp = cl; NV.lerp = lp;

  const C = NV.C = { ink: '#262447', paper: '#f7f4ff', cream: '#fbf3dc', lilac: '#cbb8ff', violet: '#7a4fe0', deep: '#1a1236',
    yellow: '#ffd95e', gold: '#e8b33c', pink: '#ff8fcf', magenta: '#d94fb5', cyan: '#67dcff', teal: '#3fc7c0', mint: '#9ff5d0',
    green: '#3fcf74', red: '#ff5d6c', orange: '#ff9a3c', blue: '#6c86ff', skin: '#f6d6bd' };
  const PILL = { yellow: ['#ffe9a0', '#ffb63d'], pink: ['#ffd0ec', '#ff5fbf'], mint: ['#d7ffef', '#3fe3a8'], white: ['#ffffff', '#b9a8ff'] };
  const FAM = { figtree: 'Figtree', nunito: 'Nunito', mono: '"JetBrains Mono"' };
  const fontOf = (size, wt = 800, fam = 'figtree') => `${wt} ${size}px ${FAM[fam] || fam}, Fallback, sans-serif`;
  NV.font = fontOf;

  // fonts before the first frame
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__nv) {
      const w = function (k, src) {
        if (k === '__nvfonts') return Promise.all(['500 60px Figtree', '600 60px Figtree', '800 60px Figtree', '900 60px Figtree', '800 60px Nunito', '900 60px Nunito', '700 30px "JetBrains Mono"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      w.__nv = true; window.loadImg = w;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__nvfonts')) ASSETS.push(['__nvfonts', '']);
  } catch (e) { console.warn('night_kit fonts: ' + e.message); }

  // ═════════════ time ═════════════
  NV.pop = (t, t0, f = 2.6, z = 0.42) => { const dt = t - t0; if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  NV.ease = (t, t0, dur = 0.5) => sm((t - t0) / dur);
  NV.out = (t, t1, dur = 0.25) => t1 == null ? 1 : 1 - sm((t - t1) / dur);
  NV.float = (t, seed = 0, amp = 8) => Math.sin(t * 1.6 + seed * 2.1) * amp + Math.sin(t * 0.7 + seed) * amp * 0.4;
  NV.blink = (t, seed = 0) => { const per = 2.8 + hs(seed) * 1.6, ph = ((t + hs(seed + 3) * per) % per); return ph < 0.13 ? Math.sin(ph / 0.13 * Math.PI) : 0; };
  NV.count = (t, t0, dur, a, b) => lp(a, b, 1 - Math.pow(1 - cl((t - t0) / dur), 3));
  NV.fmt = (v, dec = 0, lang = 'pt') => { const s = Math.abs(v).toFixed(dec).split('.'); const th = lang === 'en' ? ',' : '.', dc = lang === 'en' ? '.' : ','; s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, th); return (v < 0 ? '-' : '') + s.join(dc); };

  // ═════════════ basic drawing ═════════════
  function rr(K, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); K.beginPath(); K.moveTo(x + r, y); K.arcTo(x + w, y, x + w, y + h, r); K.arcTo(x + w, y + h, x, y + h, r); K.arcTo(x, y + h, x, y, r); K.arcTo(x, y, x + w, y, r); K.closePath(); }
  NV.rr = rr;
  const fillRR = (K, x, y, w, h, r, f) => { rr(K, x, y, w, h, r); K.fillStyle = f; K.fill(); };
  const strokeRR = (K, x, y, w, h, r, c, lw) => { rr(K, x, y, w, h, r); K.strokeStyle = c; K.lineWidth = lw; K.stroke(); };
  const circ = (K, x, y, r, f) => { K.beginPath(); K.arc(x, y, Math.max(0, r), 0, TWO); K.fillStyle = f; K.fill(); };
  const ring = (K, x, y, r, c, lw) => { K.beginPath(); K.arc(x, y, Math.max(0, r), 0, TWO); K.strokeStyle = c; K.lineWidth = lw; K.stroke(); };
  const line = (K, x0, y0, x1, y1, c, lw) => { K.beginPath(); K.moveTo(x0, y0); K.lineTo(x1, y1); K.strokeStyle = c; K.lineWidth = lw; K.lineCap = 'round'; K.stroke(); };
  const at = (K, x, y, s, r, fn) => { K.save(); K.translate(x, y); if (r) K.rotate(r * DEG); if (s !== 1) K.scale(s, s); fn(); K.restore(); };
  NV.fillRR = fillRR; NV.circle = circ; NV.at = at;
  const shadow = (K, x, y, w, h, r, a = 0.35) => { K.save(); K.filter = 'blur(14px)'; fillRR(K, x + 6, y + 22, w, h, r, `rgba(8,4,26,${a})`); K.restore(); };

  NV.measure = (str, size, o = {}) => { const c = NV._mc || (NV._mc = document.createElement('canvas').getContext('2d')); c.font = fontOf(size, o.weight ?? 800, o.font); return c.measureText(String(str)).width; };
  NV.fit = (str, max, width, o = {}) => Math.max(10, Math.min(max, Math.floor(100 * width / Math.max(1, NV.measure(str, 100, o)))));
  NV.text = (K, str, x, y, o = {}) => {
    K.save(); K.font = fontOf(o.size || 40, o.weight ?? 800, o.font); K.textAlign = o.align || 'center'; K.textBaseline = 'middle';
    K.globalAlpha *= o.alpha ?? 1;
    if (o.glow) { K.shadowColor = o.glow; K.shadowBlur = o.blur ?? 22; }
    K.fillStyle = o.col || C.ink; K.fillText(String(str), x, y);
    if (o.glow) { K.shadowBlur = (o.blur ?? 22) * 0.4; K.fillText(String(str), x, y); }
    K.restore();
  };

  // ═════════════ sky ═════════════
  const SKIES = { violet: ['#140d33', '#2b1a63', '#3b247c'], indigo: ['#0f1236', '#1f2468', '#2c3388'], teal: ['#0b2a33', '#14505a', '#1d6670'],
    plum: ['#1a0b2a', '#3a1655', '#52206e'], blue: ['#0d1a3a', '#1b3170', '#26449a'] };
  NV.skies = Object.keys(SKIES);
  const STARS = (() => { const r = []; for (let i = 0; i < 230; i++) r.push({ x: hs(i * 3.1) * SW, y: hs(i * 7.7 + 1) * SH, r: 1 + Math.pow(hs(i * 1.9 + 4), 3) * 3.2, f: 0.6 + hs(i + 9) * 2.4, ph: hs(i * 5.3) * TWO, k: hs(i * 2.3 + 7) }); return r; })();
  const DUST = (() => { const r = []; for (let i = 0; i < 120; i++) { const z = hs(i * 6.1); r.push({ x: hs(i * 4.7 + 2) * SW, y: hs(i * 9.1 + 3) * SH, r: 3 + z * 7, vx: (hs(i * 1.3) - 0.5) * 24, vy: 18 + z * 46, ph: hs(i) * TWO, a: 0.22 + hs(i * 3.9) * 0.38 }); } return r; })();

  NV.halo = (K, x, y, r, o = {}) => {
    const a = o.a ?? 1, col = o.col || '#b8a6ff', n = o.rings ?? 3;
    K.save();
    const g = K.createRadialGradient(x, y, r * 0.1, x, y, r * 1.5); g.addColorStop(0, rgba(col, 0.20 * a)); g.addColorStop(0.55, rgba(col, 0.08 * a)); g.addColorStop(1, rgba(col, 0));
    K.fillStyle = g; K.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
    for (let i = 0; i < n; i++) { const rr_ = r * (1 - i * 0.24); circ(K, x, y, rr_, rgba(col, 0.06 * a)); }
    ring(K, x, y, r * 1.08, rgba('#ffffff', 0.06 * a), 2);
    if (o.t != null && o.orbit !== false) for (let i = 0; i < 3; i++) { const ang = o.t * (0.35 + i * 0.12) + i * 2.1; const ox = x + Math.cos(ang) * r * 1.08, oy = y + Math.sin(ang) * r * 1.08; NV.glow(K, ox, oy, 26, '#e9e0ff', 0.35 * a); circ(K, ox, oy, 4.5, rgba('#ffffff', 0.8 * a)); }
    K.restore();
  };
  NV.glow = (K, x, y, r, col = '#ffd95e', a = 0.5) => { const g = K.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); K.fillStyle = g; K.fillRect(x - r, y - r, r * 2, r * 2); };
  NV.sparkle = (K, x, y, r, col = '#fff6c8', a = 1) => {
    K.save(); K.globalAlpha *= a; K.translate(x, y); K.beginPath();
    for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4, rad = i % 2 ? r * 0.28 : r; K.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
    K.closePath(); K.shadowColor = col; K.shadowBlur = r; K.fillStyle = col; K.fill(); K.restore();
  };
  NV.burst = (K, x, y, dt, o = {}) => {
    if (dt < 0 || dt > 0.9) return; const n = o.n ?? 10, R = o.r ?? 160, u = dt / 0.9, e = 1 - Math.pow(1 - u, 3);
    for (let i = 0; i < n; i++) { const a = i / n * TWO + (o.seed || 0); const rad = R * (0.5 + 0.6 * e) * (0.85 + hs(i + (o.seed || 0)) * 0.3); NV.sparkle(K, x + Math.cos(a) * rad, y + Math.sin(a) * rad, (o.size || 16) * (1 - u), o.col || '#fff3b0', 1 - u * u); }
    ring(K, x, y, R * 0.4 + R * 0.7 * e, rgba(o.col || '#fff3b0', 0.5 * (1 - u)), 4 * (1 - u) + 0.5);
  };

  function sky(K, t, o) {
    const cols = Array.isArray(o.sky) ? o.sky : SKIES[o.sky || 'violet'] || SKIES.violet;
    const g = K.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]);
    K.fillStyle = g; K.fillRect(0, 0, SW, SH);
    // big soft colour clouds
    const g2 = K.createRadialGradient(SW * 0.15, SH * 0.25, 10, SW * 0.15, SH * 0.25, 900); g2.addColorStop(0, rgba('#6a3fd0', 0.18)); g2.addColorStop(1, rgba('#6a3fd0', 0));
    K.fillStyle = g2; K.fillRect(0, 0, SW, SH);
    const g3 = K.createRadialGradient(SW * 0.9, SH * 0.75, 10, SW * 0.9, SH * 0.75, 900); g3.addColorStop(0, rgba('#3b5cff', 0.16)); g3.addColorStop(1, rgba('#3b5cff', 0));
    K.fillStyle = g3; K.fillRect(0, 0, SW, SH);
    if (o.grid) { K.save(); K.globalAlpha = 0.07 * o.grid; K.strokeStyle = '#000018'; K.lineWidth = 6; for (let x = -20; x < SW; x += 150) { K.beginPath(); K.moveTo(x, 0); K.lineTo(x, SH); K.stroke(); } for (let y = 40; y < SH; y += 150) { K.beginPath(); K.moveTo(0, y); K.lineTo(SW, y); K.stroke(); } K.restore(); }
    // stars (twinkle)
    const dens = o.stars ?? 1;
    for (let i = 0; i < STARS.length * dens && i < STARS.length; i++) {
      const s = STARS[i]; const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.f * 1.6 + s.ph));
      circ(K, s.x, s.y, s.r * (0.8 + 0.2 * tw), `rgba(225,215,255,${(0.25 + 0.55 * s.k) * tw})`);
      if (s.r > 3.2 && tw > 0.8) NV.sparkle(K, s.x, s.y, s.r * 3, '#efe8ff', (tw - 0.8) * 3);
    }
  }
  function dust(K, t, o) {
    const dn = o.dust ?? 1; if (!dn) return;
    for (let i = 0; i < DUST.length * dn && i < DUST.length; i++) {
      const d = DUST[i]; let x = (d.x + d.vx * t + Math.sin(t * 0.6 + d.ph) * 18) % SW; if (x < 0) x += SW;
      let y = (d.y + d.vy * t) % SH; if (y < 0) y += SH;
      circ(K, x, y, d.r, `rgba(214,200,255,${d.a})`);
      circ(K, x, y, d.r * 0.45, `rgba(255,255,255,${d.a * 0.6})`);
    }
  }

  // ═════════════ stage ═════════════
  NV.stage = (K, t, o = {}, fn) => {
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, o.cam || {});
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over'; K.filter = 'none';
    sky(K, t, o);
    K.save();
    K.translate(SW / 2 + cam.x, SH / 2 + cam.y); K.rotate(cam.r || 0); K.scale(cam.z, cam.z); K.translate(-SW / 2, -SH / 2);
    if (o.floor) {
      const fy = o.floor, g = K.createLinearGradient(0, fy, 0, SH + 200); g.addColorStop(0, '#2a1d4d'); g.addColorStop(1, '#120c26');
      K.fillStyle = g; K.fillRect(-400, fy, SW + 800, SH - fy + 600); K.fillStyle = 'rgba(255,255,255,0.06)'; K.fillRect(-400, fy, SW + 800, 4);
    }
    if (o.halo) { const h = o.halo, br = 1 + 0.025 * Math.sin(t * 1.7); NV.halo(K, h.x ?? 540, h.y ?? 980, (h.r ?? 420) * br, Object.assign({ t }, h)); }
    if (fn) { try { fn(K, t); } catch (e) { console.error('night scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    K.restore();
    // dust drifts in front of everything (screen space, no camera)
    dust(K, t, o);
    // vignette + top wash for the captions
    const v = K.createRadialGradient(540, 980, 500, 540, 980, 1250); v.addColorStop(0, 'rgba(6,3,20,0)'); v.addColorStop(1, 'rgba(6,3,20,0.55)');
    K.fillStyle = v; K.fillRect(0, 0, SW, SH);
    if (o.captions !== false) { const g = K.createLinearGradient(0, 120, 0, 560); g.addColorStop(0, 'rgba(10,6,30,0.35)'); g.addColorStop(1, 'rgba(10,6,30,0)'); K.fillStyle = g; K.fillRect(0, 0, SW, 560); try { NV.captions(K, t); } catch (e) { console.error('night captions: ' + e.message); } }
    K.restore();
  };

  // ═════════════ pill label ═════════════
  NV.pill = (K, str, x, y, o = {}) => {
    const p = o.p ?? 1; if (p <= 0.001) return;
    const size = o.size || 46, pc = PILL[o.col || 'yellow'] || [o.col, o.col];
    const w = NV.measure(str, size, { weight: 900 }) + size * 0.9, h = size * 1.55;
    at(K, x, y, Math.max(0.01, p), 0, () => {
      K.save(); K.globalAlpha *= cl(p * 1.5);
      shadow(K, -w / 2, -h / 2, w, h, h * 0.32, 0.4);
      fillRR(K, -w / 2, -h / 2, w, h, h * 0.32, 'rgba(22,14,42,0.92)');
      strokeRR(K, -w / 2, -h / 2, w, h, h * 0.32, rgba(pc[1], 0.35), 2);
      const sh = o.t != null ? 0.85 + 0.15 * Math.sin(o.t * 5 + x) : 1;
      NV.text(K, str, 0, 2, { size, weight: 900, col: pc[0], glow: rgba(pc[1], 0.9 * sh), blur: size * 0.55 });
      K.restore();
    });
    return { w, h };
  };

  // ═════════════ icons ═════════════
  const I = NV.ICON = {};
  const iconStroke = (K, col, lw = 9) => { K.strokeStyle = col; K.lineWidth = lw; K.lineCap = 'round'; K.lineJoin = 'round'; };
  I.moon = (K, col) => { K.save(); K.beginPath(); K.arc(0, 0, 40, 0, TWO); K.clip(); K.beginPath(); K.rect(-60, -60, 120, 120); K.arc(20, -14, 34, 0, TWO, true); K.fillStyle = col; K.fill(); K.restore(); };
  I.clock = (K, col) => { iconStroke(K, col, 9); K.beginPath(); K.arc(0, 0, 38, 0, TWO); K.stroke(); K.beginPath(); K.moveTo(0, -22); K.lineTo(0, 0); K.lineTo(16, 12); K.stroke(); };
  I.question = (K, col) => { iconStroke(K, col, 11); K.beginPath(); K.arc(0, -16, 22, Math.PI * 1.05, Math.PI * 2.35); K.quadraticCurveTo(0, 0, 0, 14); K.stroke(); circ(K, 0, 36, 7, col); };
  I.heart = (K, col) => { K.beginPath(); K.moveTo(0, 36); K.bezierCurveTo(-60, -4, -30, -48, 0, -20); K.bezierCurveTo(30, -48, 60, -4, 0, 36); K.fillStyle = col; K.fill(); };
  I.bolt = (K, col) => { K.beginPath(); K.moveTo(10, -46); K.lineTo(-24, 6); K.lineTo(-2, 6); K.lineTo(-10, 46); K.lineTo(26, -8); K.lineTo(4, -8); K.closePath(); K.fillStyle = col; K.fill(); };
  I.star = (K, col) => { K.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 42; K.lineTo(Math.cos(a) * r, Math.sin(a) * r); } K.closePath(); K.fillStyle = col; K.fill(); };
  I.eye = (K, col) => { iconStroke(K, col, 8); K.beginPath(); K.moveTo(-44, 0); K.quadraticCurveTo(0, -42, 44, 0); K.quadraticCurveTo(0, 42, -44, 0); K.stroke(); circ(K, 0, 0, 14, col); };
  I.lock = (K, col) => { iconStroke(K, col, 9); K.beginPath(); K.arc(0, -10, 20, Math.PI, 0); K.lineTo(20, 4); K.moveTo(-20, 4); K.lineTo(-20, -10); K.stroke(); fillRR(K, -32, 0, 64, 44, 10, col); };
  I.chat = (K, col) => { fillRR(K, -42, -34, 84, 58, 16, col); K.beginPath(); K.moveTo(-18, 22); K.lineTo(-26, 42); K.lineTo(2, 22); K.fill(); K.fillStyle = 'rgba(255,255,255,0.8)'; [-18, 0, 18].forEach(x => { K.beginPath(); K.arc(x, -5, 5, 0, TWO); K.fill(); }); };
  I.bulb = (K, col) => { K.beginPath(); K.arc(0, -10, 30, Math.PI * 0.8, Math.PI * 2.2); K.lineTo(12, 24); K.lineTo(-12, 24); K.closePath(); K.fillStyle = col; K.fill(); fillRR(K, -12, 28, 24, 8, 3, col); fillRR(K, -9, 39, 18, 7, 3, col); };
  I.check = (K, col) => { iconStroke(K, col, 13); K.beginPath(); K.moveTo(-32, 2); K.lineTo(-8, 26); K.lineTo(34, -24); K.stroke(); };
  I.cross = (K, col) => { iconStroke(K, col, 13); K.beginPath(); K.moveTo(-28, -28); K.lineTo(28, 28); K.moveTo(28, -28); K.lineTo(-28, 28); K.stroke(); };
  I.sun = (K, col) => { circ(K, 0, 0, 22, col); iconStroke(K, col, 8); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; K.beginPath(); K.moveTo(Math.cos(a) * 32, Math.sin(a) * 32); K.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); K.stroke(); } };
  I.cloud = (K, col) => { K.fillStyle = col; K.beginPath(); K.arc(-18, 6, 20, 0, TWO); K.arc(4, -8, 26, 0, TWO); K.arc(26, 8, 18, 0, TWO); K.fill(); fillRR(K, -38, 6, 82, 22, 11, col); };
  I.music = (K, col) => { iconStroke(K, col, 8); K.beginPath(); K.moveTo(-12, 22); K.lineTo(-12, -32); K.lineTo(28, -40); K.lineTo(28, 14); K.stroke(); circ(K, -22, 24, 13, col); circ(K, 18, 16, 13, col); };
  I.gift = (K, col) => { fillRR(K, -36, -8, 72, 46, 6, col); fillRR(K, -42, -24, 84, 18, 5, col); K.fillStyle = 'rgba(255,255,255,0.75)'; K.fillRect(-5, -24, 10, 62); iconStroke(K, col, 7); K.beginPath(); K.ellipse(-12, -32, 12, 8, 0, 0, TWO); K.ellipse(12, -32, 12, 8, 0, 0, TWO); K.stroke(); };
  I.coin = (K, col) => { circ(K, 0, 0, 40, col); ring(K, 0, 0, 30, 'rgba(255,255,255,0.55)', 5); NV.text(K, '$', 0, 3, { size: 44, weight: 900, col: 'rgba(255,255,255,0.9)' }); };
  I.key = (K, col) => { iconStroke(K, col, 10); K.beginPath(); K.arc(-18, 0, 18, 0, TWO); K.moveTo(0, 0); K.lineTo(42, 0); K.moveTo(30, 0); K.lineTo(30, 16); K.moveTo(40, 0); K.lineTo(40, 12); K.stroke(); };
  I.flame = (K, col) => { K.beginPath(); K.moveTo(0, -46); K.bezierCurveTo(30, -10, 34, 10, 30, 22); K.bezierCurveTo(24, 44, -24, 44, -30, 22); K.bezierCurveTo(-34, 4, -14, -6, -8, -24); K.bezierCurveTo(4, -10, 4, -24, 0, -46); K.fillStyle = col; K.fill(); };
  I.home = (K, col) => { K.beginPath(); K.moveTo(-42, -2); K.lineTo(0, -40); K.lineTo(42, -2); K.lineTo(32, -2); K.lineTo(32, 38); K.lineTo(-32, 38); K.lineTo(-32, -2); K.closePath(); K.fillStyle = col; K.fill(); fillRR(K, -10, 12, 20, 26, 4, 'rgba(255,255,255,0.75)'); };
  I.user = (K, col) => { circ(K, 0, -16, 20, col); K.beginPath(); K.arc(0, 40, 38, Math.PI, 0); K.fillStyle = col; K.fill(); };
  I.arrow = (K, col) => { iconStroke(K, col, 13); K.beginPath(); K.moveTo(0, 34); K.lineTo(0, -30); K.moveTo(-26, -6); K.lineTo(0, -32); K.lineTo(26, -6); K.stroke(); };
  I.bell = (K, col) => { K.beginPath(); K.moveTo(-32, 22); K.quadraticCurveTo(-26, 14, -26, -6); K.arc(0, -6, 26, Math.PI, 0); K.quadraticCurveTo(26, 14, 32, 22); K.closePath(); K.fillStyle = col; K.fill(); circ(K, 0, 32, 8, col); };
  I.search = (K, col) => { iconStroke(K, col, 10); K.beginPath(); K.arc(-8, -8, 24, 0, TWO); K.moveTo(10, 10); K.lineTo(34, 34); K.stroke(); };
  NV.icons = Object.keys(I);
  NV.icon = (K, name, x, y, s = 1, col = C.violet, o = {}) => { const f = I[name]; if (!f) return; at(K, x, y, s, o.rot || 0, () => { K.save(); if (o.glow) { K.shadowColor = o.glow; K.shadowBlur = 24; } f(K, col, o); K.restore(); }); };

  // ═════════════ card ═════════════
  NV.card = (K, x, y, o = {}) => {
    const s = o.s ?? 1, f = cl(o.flip ?? 1), lift = o.lift ?? 0, col = o.col || C.gold;
    const w = 190, h = 250, sx = Math.abs(Math.cos(f * Math.PI));
    at(K, x, y - lift * 24, s, o.rot || 0, () => {
      if (lift > 0) NV.glow(K, 0, 0, 220, col, 0.35 * lift);
      K.save(); K.scale(Math.max(0.02, sx), 1);
      shadow(K, -w / 2, -h / 2, w, h, 18, 0.45);
      if (f < 0.5) {
        fillRR(K, -w / 2, -h / 2, w, h, 18, '#5a33b4'); strokeRR(K, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 12, '#9a78ee', 4);
        [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]].forEach(([a, b]) => circ(K, a * (w / 2 - 28), b * (h / 2 - 28), 6, '#a88cf2'));
        if (o.back != null) NV.text(K, String(o.back), 0, 6, { size: 96, weight: 900, col: C.yellow, glow: 'rgba(255,200,80,0.35)', blur: 14 });
      } else {
        fillRR(K, -w / 2, -h / 2, w, h, 18, col); fillRR(K, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 13, C.cream);
        strokeRR(K, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 13, rgba(col, 0.5), 2);
        if (o.icon) NV.icon(K, o.icon, 0, -14, 1.15, col);
        if (o.num != null) NV.text(K, String(o.num), 0, h / 2 - 34, { size: 30, weight: 800, col: '#5e5873' });
        if (o.label) NV.text(K, o.label, 0, h / 2 - 34, { size: NV.fit(o.label, 30, w - 40), weight: 800, col: '#5e5873' });
      }
      K.restore();
    });
  };

  // ═════════════ constellation brain ═════════════
  const HEAD = [[-150, 230], [-150, 120], [-175, 40], [-195, -60], [-180, -150], [-130, -215], [-50, -250], [40, -245], [120, -205], [170, -140], [185, -60], [178, 0], [212, 70], [190, 86], [188, 130], [170, 150], [168, 182], [120, 196], [90, 196], [90, 230]];
  const NODES = {};
  function brainNodes(seed, n) {
    const k = seed + ':' + n; if (NODES[k]) return NODES[k];
    const pts = []; let i = 0, tries = 0;
    while (pts.length < n && tries++ < 4000) { const a = hs(seed * 13 + i * 3.7) * TWO, r = Math.sqrt(hs(seed * 7 + i * 5.1)); i++; const x = -10 + Math.cos(a) * r * 120, y = -95 + Math.sin(a) * r * 95; if (pts.every(p => Math.hypot(p[0] - x, p[1] - y) > 42)) pts.push([x, y]); }
    const edges = []; pts.forEach((p, a) => { const d = pts.map((q, b) => [Math.hypot(q[0] - p[0], q[1] - p[1]), b]).filter(z => z[1] !== a).sort((u, v) => u[0] - v[0]); d.slice(0, 2).forEach(([, b]) => { if (!edges.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) edges.push([a, b]); }); });
    edges.sort((e1, e2) => (pts[e1[0]][0] + pts[e1[1]][0]) - (pts[e2[0]][0] + pts[e2[1]][0]));
    return (NODES[k] = { pts, edges });
  }
  NV.brain = (K, x, y, s = 1, o = {}) => {
    const p = cl(o.p ?? 1), t = o.t || 0, col = o.col || C.cyan, star = o.star || C.yellow;
    const { pts, edges } = brainNodes(o.seed ?? 3, o.nodes ?? 18);
    at(K, x, y, s, 0, () => {
      K.save(); K.lineJoin = 'round'; K.lineCap = 'round';
      const ol = cl(o.outline ?? 1); let HL = 0; for (let i = 1; i < HEAD.length; i++) HL += Math.hypot(HEAD[i][0] - HEAD[i - 1][0], HEAD[i][1] - HEAD[i - 1][1]);
      if (ol < 1) K.setLineDash([HL * ol, HL]);
      K.beginPath(); HEAD.forEach(([a, b], i) => i ? K.lineTo(a, b) : K.moveTo(a, b));
      K.fillStyle = `rgba(70,170,255,${0.08 * ol})`; K.fill();
      K.shadowColor = col; K.shadowBlur = 26; K.strokeStyle = col; K.lineWidth = 7; K.stroke(); K.shadowBlur = 8; K.strokeStyle = '#d8f6ff'; K.lineWidth = 2.5; K.stroke();
      K.restore();
      const ne = edges.length;
      edges.forEach(([a, b], i) => {
        const u = cl(p * ne - i); if (u <= 0) return;
        const A = pts[a], B = pts[b], cx = lp(A[0], B[0], u), cy = lp(A[1], B[1], u);
        K.save(); K.shadowColor = i % 3 === 0 ? C.pink : star; K.shadowBlur = 10; line(K, A[0], A[1], cx, cy, i % 3 === 0 ? 'rgba(255,150,220,0.9)' : 'rgba(255,225,140,0.9)', 3.5); K.restore();
      });
      pts.forEach((q, i) => {
        const on = cl(p * ne * 1.1 - i * ne / pts.length + 1); if (on <= 0) return;
        const tw = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
        K.save(); K.shadowColor = star; K.shadowBlur = 18; circ(K, q[0], q[1], 9 * on * tw, star); K.restore(); circ(K, q[0], q[1], 4 * on, '#fffbe6');
      });
    });
  };

  // ═════════════ calendar ═════════════
  NV.calendar = (K, x, y, o = {}) => {
    const s = o.s ?? 1, w = 300, h = 330, p = cl(o.p ?? 1), head = o.head || '#7b5ad6';
    const big = v => NV.text(K, v, 0, o.ghost ? 6 : 30, { size: NV.fit(v, 120, w - 50, { weight: 900 }), weight: 900, col: '#2d2b57' });
    at(K, x, y, s, 0, () => {
      shadow(K, -w / 2, -h / 2, w, h, 22, 0.45);
      fillRR(K, -w / 2, -h / 2, w, h, 22, '#ece6d4');
      // page underneath = the new value
      fillRR(K, -w / 2 + 8, -h / 2 + 60, w - 16, h - 70, 14, C.cream);
      if (o.ghost) { K.save(); K.globalAlpha = 0.16; NV.text(K, o.ghost, 0, 122, { size: NV.fit(o.ghost, 64, w - 60, { weight: 900 }), weight: 900, col: '#2d2b57' }); K.restore(); }
      if (o.value != null) big(String(o.value));
      // flipping page = the old value, rotating up around the header
      if (o.prev != null && p < 1) {
        const k = Math.cos(p * Math.PI); K.save(); K.translate(0, -h / 2 + 60); K.scale(1, k);
        if (k > 0) { fillRR(K, -w / 2 + 8, 0, w - 16, h - 70, 14, '#fffaf0'); K.translate(0, h / 2 - 60); big(String(o.prev)); }
        else { fillRR(K, -w / 2 + 8, 0, w - 16, h - 70, 14, '#d9d1bd'); }
        K.restore();
      }
      fillRR(K, -w / 2, -h / 2, w, 62, 22, head); K.fillStyle = head; K.fillRect(-w / 2, -h / 2 + 40, w, 22);
      if (o.label) NV.text(K, o.label, 0, -h / 2 + 33, { size: 26, weight: 800, col: '#fff', font: 'mono' });
      for (let i = 0; i < 4; i++) { const rx = -w / 2 + 52 + i * (w - 104) / 3; fillRR(K, rx - 7, -h / 2 - 22, 14, 44, 7, '#3b3561'); circ(K, rx, -h / 2 + 18, 5, 'rgba(0,0,0,0.25)'); }
    });
  };

  // ═════════════ phone ═════════════
  const toggle = (K, x, y, on) => { const w = 92, h = 50; fillRR(K, x - w / 2, y - h / 2, w, h, h / 2, mixHex('#cfcbe0', C.green, on)); circ(K, lp(x - w / 2 + h / 2, x + w / 2 - h / 2, on), y, h / 2 - 6, '#fff'); };
  NV.toggle = toggle;
  NV.phone = (K, x, y, o = {}) => {
    const s = o.s ?? 1, w = 420, h = 840, anch = { toggles: [] };
    at(K, x, y, s, o.rot || 0, () => {
      shadow(K, -w / 2, -h / 2, w, h, 64, 0.5);
      fillRR(K, -w / 2, -h / 2, w, h, 64, '#3a3766'); strokeRR(K, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 61, '#6a66a6', 4);
      fillRR(K, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 48, C.paper);
      circ(K, 0, -h / 2 + 50, 10, '#1d1b33');
      const x0 = -w / 2 + 50; let yy = -h / 2 + 130;
      NV.text(K, o.title ?? 'Ajustes', x0, yy, { size: 46, weight: 800, col: C.ink, align: 'left' }); yy += 46;
      line(K, x0, yy, w / 2 - 50, yy, '#e1ddef', 3); yy += 50;
      if (o.sub) { NV.text(K, o.sub, x0, yy - 10, { size: 26, weight: 600, col: '#9993b3', align: 'left' }); yy += 40; }
      yy += 40;
      (o.rows || []).forEach((r, i) => {
        const rh = 110; anch.toggles.push([x + s * (w / 2 - 100), y + s * yy]); fillRR(K, x0 - 14, yy - rh / 2 + 6, w - 72, rh - 12, 18, '#ffffff'); strokeRR(K, x0 - 14, yy - rh / 2 + 6, w - 72, rh - 12, 18, r.hot ? C.green : '#e4e0f2', r.hot ? 4 : 2);
        NV.text(K, r.label, x0 + 6, yy, { size: NV.fit(r.label, 32, w - 210, { weight: 700 }), weight: 700, col: C.ink, align: 'left' });
        toggle(K, w / 2 - 100, yy, cl(r.on ?? 0)); yy += rh + 6;
      });
      for (let i = 0; i < (o.lines ?? 3); i++) { fillRR(K, x0, yy + 20, (i % 2 ? 200 : 260), 16, 8, '#e3dff0'); yy += 60; }
    });
    return anch;
  };
  NV.finger = (K, x, y, o = {}) => {
    const s = o.s ?? 1, side = o.from === 'L' ? -1 : 1, pr = o.press ?? 0;
    at(K, x, y, s, (o.ang || 0), () => {
      K.scale(side, 1); K.translate(pr * -8, 0);
      K.fillStyle = C.skin; K.strokeStyle = '#d9a985'; K.lineWidth = 3;
      rr(K, 0, -22, 150, 44, 22); K.fill(); K.stroke();                       // index finger
      rr(K, 110, -40, 260, 150, 60); K.fill(); K.stroke();                     // palm
      rr(K, 120, 40, 120, 40, 20); K.fill(); K.stroke();                       // folded finger
      K.fillStyle = 'rgba(255,255,255,0.35)'; rr(K, 14, -14, 26, 14, 7); K.fill();  // nail
      line(K, 120, -10, 140, -10, '#d9a985', 3);
    });
  };

  // ═════════════ chat window ═════════════
  NV.chat = (K, x, y, w, h, o = {}) => {
    const t = o.t ?? 0;
    shadow(K, x, y, w, h, 30, 0.45);
    fillRR(K, x, y, w, h, 30, '#f6f3ff');
    K.save(); rr(K, x, y, w, h, 30); K.clip();
    K.fillStyle = '#e6e0fa'; K.fillRect(x, y, w, 84);
    circ(K, x + 46, y + 42, 18, C.violet); circ(K, x + 46, y + 42, 7, '#fff');
    NV.text(K, o.title ?? 'Chat', x + 78, y + 43, { size: 32, weight: 700, col: C.ink, align: 'left' });
    [0, 1, 2].forEach(i => circ(K, x + w - 80 + i * 18, y + 42, 4.5, '#7d76a0'));
    let yy = y + 120;
    const M = o.msgs || [];
    M.forEach((m, i) => {
      if (m.t0 != null && t < m.t0) return;
      const k = m.t0 != null ? cl(NV.pop(t, m.t0, 3, 0.55)) : 1;
      K.save(); K.globalAlpha *= cl(k * 1.4); K.translate(0, (1 - k) * 30);
      if (m.txt) {
        const fs = m.size || 30, maxw = w * 0.66; const lines = wrap(m.txt, fs, maxw - 50, 600);
        const bw = Math.min(maxw, Math.max(...lines.map(l => NV.measure(l, fs, { weight: 600 }))) + 50), bh = lines.length * fs * 1.25 + 34;
        const bx = m.me === false ? x + 34 : x + w - 34 - bw;
        fillRR(K, bx, yy, bw, bh, 22, m.me === false ? '#e6e2f3' : '#d8cbff');
        lines.forEach((l, j) => NV.text(K, l, bx + 25, yy + 17 + fs * 0.62 + j * fs * 1.25, { size: fs, weight: 600, col: C.ink, align: 'left' }));
        yy += bh + 26;
      } else if (m.cards) {
        const n = m.cards.length, cw = 82, gap = 18, tw = n * cw + (n - 1) * gap + 40; const bx = x + 34;
        fillRR(K, bx, yy, tw, 140, 22, '#e6e2f3');
        m.cards.forEach((ic, j) => { const kk = cl(NV.pop(t, (m.t0 || 0) + j * 0.08, 3, 0.5)); const cx = bx + 20 + cw / 2 + j * (cw + gap), cc = [C.gold, C.teal, C.gold, C.magenta, C.violet][j % 5];
          at(K, cx, yy + 70, kk, 0, () => { fillRR(K, -cw / 2, -54, cw, 108, 10, cc); fillRR(K, -cw / 2 + 4, -50, cw - 8, 100, 8, C.cream); NV.icon(K, ic, 0, 0, 0.55, cc); }); });
        yy += 166;
      } else {
        const n = m.lines || 3, bw = w * 0.72, bh = n * 26 + 40, bx = m.me ? x + w - 34 - bw : x + 34;
        fillRR(K, bx, yy, bw, bh, 22, m.me ? '#d8cbff' : '#e6e2f3');
        for (let j = 0; j < n; j++) fillRR(K, bx + 24, yy + 26 + j * 26, (bw - 48) * (j === n - 1 ? 0.6 : 1), 10, 5, m.me ? '#b5a2f2' : '#c9c3dc');
        yy += bh + 26;
      }
      K.restore();
    });
    // input
    const iy = y + h - 110; fillRR(K, x + 24, iy, w - 48, 84, 24, '#ffffff'); strokeRR(K, x + 24, iy, w - 48, 84, 24, '#d9d3ee', 3);
    circ(K, x + w - 72, iy + 42, 22, '#b9b1d6'); NV.icon(K, 'arrow', x + w - 72, iy + 42, 0.36, '#ffffff');
    if (o.input && t >= o.input.t0 && !(o.sent != null && t >= o.sent)) {
      const n = Math.floor((t - o.input.t0) * (o.input.cps || 18)), str = o.input.txt.slice(0, n), fs = 32;
      let shown = str; while (NV.measure(shown, fs, { weight: 500 }) > w - 170 && shown.length > 1) shown = shown.slice(1);
      NV.text(K, shown, x + 50, iy + 43, { size: fs, weight: 500, col: C.ink, align: 'left' });
      if (Math.floor(t * 2.4) % 2 === 0 || n < o.input.txt.length) { const cx = x + 52 + NV.measure(shown, fs, { weight: 500 }); fillRR(K, cx, iy + 22, 3, 40, 1, C.ink); }
    }
    K.restore();
    strokeRR(K, x, y, w, h, 30, 'rgba(255,255,255,0.6)', 2);
  };
  function wrap(str, fs, maxw, wt) { const words = String(str).split(/\s+/), out = []; let cur = ''; for (const w of words) { const tryS = cur ? cur + ' ' + w : w; if (NV.measure(tryS, fs, { weight: wt }) > maxw && cur) { out.push(cur); cur = w; } else cur = tryS; } if (cur) out.push(cur); return out; }
  NV.wrap = wrap;

  // ═════════════ wall screen, crowd of bubbles, button, small props ═════════════
  NV.screen = (K, x, y, w, h, fn, o = {}) => {
    const x0 = x - w / 2, y0 = y - h / 2;
    shadow(K, x0, y0, w, h, 18, 0.5);
    fillRR(K, x0 - 12, y0 - 12, w + 24, h + 24, 22, '#2c2850');
    fillRR(K, x0, y0, w, h, 12, o.bg || '#101a30');
    K.save(); rr(K, x0, y0, w, h, 12); K.clip();
    const g = K.createRadialGradient(x, y, 20, x, y, w * 0.7); g.addColorStop(0, 'rgba(60,140,200,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = g; K.fillRect(x0, y0, w, h);
    if (fn) fn(K, x0, y0, w, h);
    K.globalCompositeOperation = 'lighter'; K.fillStyle = 'rgba(255,255,255,0.05)'; K.beginPath(); K.moveTo(x0 + w * 0.15, y0); K.lineTo(x0 + w * 0.5, y0); K.lineTo(x0 + w * 0.2, y0 + h); K.lineTo(x0 - w * 0.15, y0 + h); K.fill();
    K.restore();
  };
  const SIL = (() => { const r = []; for (let i = 0; i < 900 && r.length < 120; i++) { const x = (hs(i * 2.7) - 0.5) * 360, y = (hs(i * 6.1 + 2) - 0.5) * 440; const inHead = Math.hypot(x / 78, (y + 110) / 96) < 1; const inBody = y > 20 && Math.hypot(x / 180, (y - 220) / 190) < 1; if ((inHead || inBody) && r.every(q => Math.abs(q[0] - x) > 34 || Math.abs(q[1] - y) > 18)) r.push([x, y, hs(i * 9.3)]); } return r.sort((a, b) => b[1] - a[1]); })();
  NV.crowd = (K, x, y, s = 1, o = {}) => {
    const p = cl(o.p ?? 1), t = o.t || 0, cols = o.cols || [C.cyan, C.pink, C.yellow, C.lilac, '#ff9a6b'], gold = o.gold || 0;
    at(K, x, y, s, 0, () => {
      K.save(); K.setLineDash([10, 9]); K.lineWidth = 3; K.strokeStyle = 'rgba(160,220,255,0.55)';
      K.beginPath(); K.ellipse(0, -110, 84, 102, 0, 0, TWO); K.stroke();
      K.beginPath(); K.moveTo(-186, 220); K.bezierCurveTo(-186, 40, 186, 40, 186, 220); K.stroke(); K.restore();
      SIL.forEach((q, i) => {
        const k = cl(p * SIL.length * 1.2 - i * 1.0); if (k <= 0) return; const kk = cl(NV.pop(k * 0.5, 0, 3, 0.5));
        const c = mixHex(cols[i % cols.length], '#ffd34d', gold), bob = Math.sin(t * 2 + i) * 2;
        at(K, q[0], q[1] + bob, kk, 0, () => { fillRR(K, -16, -9, 32, 18, 6, c); K.beginPath(); K.moveTo(-8, 8); K.lineTo(-12, 14); K.lineTo(-2, 8); K.fillStyle = c; K.fill(); fillRR(K, -10, -3, 20, 4, 2, 'rgba(255,255,255,0.7)'); });
      });
    });
  };
  NV.button = (K, x, y, r = 90, o = {}) => {
    const p = o.p ?? 1, col = o.col || '#8a5be8', pr = o.press || 0;
    at(K, x, y, Math.max(0.01, p * (1 - pr * 0.08)), 0, () => {
      NV.halo(K, 0, 0, r * 2.1, { a: 0.8, col: '#a585ff' });
      K.save(); K.shadowColor = col; K.shadowBlur = 40; circ(K, 0, 0, r, col); K.restore();
      const g = K.createLinearGradient(0, -r, 0, r); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); circ(K, 0, 0, r, g);
      NV.icon(K, o.icon || 'arrow', 0, 0, r / 70, '#ffffff');
    });
  };
  NV.bars = (K, x, y, s = 1, o = {}) => {
    const p = o.p ?? 1, cols = o.cols || [C.orange, C.teal, C.yellow];
    at(K, x, y, s, 0, () => { fillRR(K, -60, 0, 120, 10, 4, '#6b5aa0'); [52, 74, 92].forEach((h, i) => fillRR(K, -46 + i * 32, -h * p, 24, h * p, 4, cols[i % cols.length])); });
  };
  NV.lamp = (K, x, y, s = 1, o = {}) => {
    const on = o.on ?? 1;
    at(K, x, y, s, 0, () => {
      if (on) { NV.glow(K, 0, -10, 150, '#ffb347', 0.35 * on); ring(K, 0, -10, 70, `rgba(255,190,110,${0.12 * on})`, 26); }
      line(K, 0, 20, 0, 420, '#3d3270', 7); fillRR(K, -40, 414, 80, 12, 6, '#3d3270');
      K.beginPath(); K.moveTo(-30, -42); K.lineTo(30, -42); K.lineTo(46, 18); K.lineTo(-46, 18); K.closePath(); K.fillStyle = mixHex('#8a6a3a', '#ffb347', on); K.fill();
      K.fillStyle = `rgba(255,236,170,${0.9 * on})`; K.fillRect(-44, 14, 88, 6);
    });
  };
  NV.mug = (K, x, y, s = 1, t = 0) => at(K, x, y, s, 0, () => {
    fillRR(K, -24, -40, 48, 56, 8, '#f3eefc'); ring(K, 28, -14, 13, '#f3eefc', 7);
    for (let i = 0; i < 2; i++) { K.beginPath(); for (let k = 0; k < 12; k++) { const yy = -50 - k * 6, xx = -6 + i * 12 + Math.sin(t * 3 + k * 0.7 + i * 2) * 5; k ? K.lineTo(xx, yy) : K.moveTo(xx, yy); } K.strokeStyle = 'rgba(230,220,255,0.45)'; K.lineWidth = 3; K.stroke(); }
  });
  NV.laptop = (K, x, y, s = 1, o = {}) => at(K, x, y, s, 0, () => {
    if (o.face === 'front') {
      fillRR(K, -230, -300, 460, 300, 18, '#24223f'); fillRR(K, -212, -284, 424, 268, 8, '#2f3270');
      if (o.fn) { K.save(); rr(K, -212, -284, 424, 268, 8); K.clip(); o.fn(K, -212, -284, 424, 268); K.restore(); }
      K.beginPath(); K.moveTo(-270, 0); K.lineTo(270, 0); K.lineTo(240, 24); K.lineTo(-240, 24); K.closePath(); K.fillStyle = '#a7a1c8'; K.fill();
    } else {
      fillRR(K, -170, -200, 340, 210, 14, '#2a2c58'); strokeRR(K, -170, -200, 340, 210, 14, '#4a4c8a', 3); circ(K, 0, -96, 16, 'rgba(160,170,255,0.35)');
      fillRR(K, -190, 6, 380, 14, 6, '#9b95c2');
    }
  });
  NV.frame = (K, x, y, w, h, o = {}) => at(K, x, y, 1, 0, () => {
    K.save(); K.beginPath(); if (o.oval !== false) K.ellipse(0, 0, w / 2, h / 2, 0, 0, TWO); else rr(K, -w / 2, -h / 2, w, h, 20);
    K.fillStyle = o.bg || '#2f6f78'; K.fill(); K.save(); K.clip(); if (o.fn) o.fn(K, w, h); K.restore();
    K.lineWidth = 16; K.strokeStyle = C.gold; K.stroke(); K.lineWidth = 4; K.strokeStyle = '#ffe39a'; K.stroke(); K.restore();
  });

  // ═════════════ character ═════════════
  NV.kid = (K, x, y, s = 1, st = {}) => {
    const t = st.t ?? 0, skin = st.skin || C.skin, hair = st.hair || '#5a3a2e', top = st.top || '#6f7dff', mood = st.mood || 'smile';
    const look = st.look || [0, 0], bob = st.bob === false ? 0 : Math.sin(t * 2.2) * 4, arms = st.arms || 'down';
    const hx = look[0] * 8, hy = -330 + bob;
    const out = {};
    at(K, x, y, s, 0, () => {
      if (st.glow) NV.glow(K, 0, -300, 300, st.glow, 0.28);
      // arms behind the body for cheer / wave
      const sleeve = mixHex(top, '#000000', 0.12);
      const arm = (side, ang, el) => { // shoulder at (side*120, -150); ang deg from down, + = outward/up
        const sx = side * 118, sy = -150 + bob * 0.5; const a = (ang * side) * DEG; const ex = sx + Math.sin(a) * 110, ey = sy + Math.cos(a) * 110;
        const b = a + el * side * DEG; const hx2 = ex + Math.sin(b) * 100, hy2 = ey + Math.cos(b) * 100;
        K.lineCap = 'round'; K.strokeStyle = sleeve; K.lineWidth = 66; K.beginPath(); K.moveTo(sx, sy); K.lineTo(ex, ey); K.lineTo(hx2, hy2); K.stroke();
        circ(K, hx2, hy2, 30, skin); return [x + hx2 * s, y + hy2 * s];
      };
      let wv = Math.sin(t * 9) * 18;
      if (arms === 'cheer') { out.hand = arm(-1, 160, 10); arm(1, 160, 10); }
      if (arms === 'wave') out.hand = arm(1, 150 + wv, 20);
      if (arms === 'point') out.hand = arm(1, 110, -10);
      // body (hoodie)
      K.beginPath(); K.moveTo(-200, 40); K.bezierCurveTo(-200, -120, -150, -175, 0, -178); K.bezierCurveTo(150, -175, 200, -120, 200, 40); K.closePath();
      K.fillStyle = top; K.fill();
      const g = K.createLinearGradient(0, -180, 0, 40); g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); K.fillStyle = g; K.fill();
      // hood collar + strings
      K.beginPath(); K.ellipse(0, -168, 92, 30, 0, 0, Math.PI); K.fillStyle = mixHex(top, '#000', 0.18); K.fill();
      line(K, -26, -150, -30, -80, '#f3f0ff', 6); line(K, 26, -150, 30, -80, '#f3f0ff', 6); circ(K, -30, -78, 6, '#f3f0ff'); circ(K, 30, -78, 6, '#f3f0ff');
      // neck
      fillRR(K, -30, -205 + bob, 60, 50, 14, mixHex(skin, '#c98f72', 0.35));
      if (arms === 'think') { out.hand = arm(-1, 168, 160); }
      // head
      at(K, hx, hy, 1, look[0] * 3, () => {
        // hair back
        K.beginPath(); K.ellipse(0, -10, 158, 150, 0, Math.PI * 0.95, Math.PI * 2.05); K.lineTo(150, 70); K.lineTo(-150, 70); K.closePath(); K.fillStyle = hair; K.fill();
        // face: soft rounded square
        fillRR(K, -128, -118, 256, 250, 96, skin);
        // ears
        circ(K, -128, 22, 24, skin); circ(K, 128, 22, 24, skin);
        // shading
        K.save(); rr(K, -128, -118, 256, 250, 96); K.clip(); const sg = K.createLinearGradient(-128, 0, 128, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(120,60,60,0.10)'); K.fillStyle = sg; K.fillRect(-140, -130, 280, 280); K.restore();
        // hair front: swoopy fringe + sprout
        K.beginPath(); K.moveTo(-150, 10); K.bezierCurveTo(-160, -150, -40, -190, 40, -168); K.bezierCurveTo(130, -150, 168, -80, 150, 10);
        K.bezierCurveTo(132, -50, 90, -78, 40, -72); K.bezierCurveTo(10, -100, -40, -60, -70, -76); K.bezierCurveTo(-100, -60, -126, -40, -150, 10); K.closePath(); K.fillStyle = hair; K.fill();
        K.beginPath(); K.moveTo(10, -172); K.quadraticCurveTo(26, -220, 62, -214); K.quadraticCurveTo(36, -200, 28, -168); K.fillStyle = hair; K.fill();
        K.fillStyle = 'rgba(255,255,255,0.12)'; K.beginPath(); K.ellipse(-40, -130, 46, 14, -0.3, 0, TWO); K.fill();
        // eyes
        const bl = NV.blink(t, 7), ex = look[0] * 10, ey = look[1] * 8;
        const eye = (sx, wink) => {
          const ox = sx + ex, oy = 6 + ey;
          if (wink || mood === 'sleepy' || bl > 0.6) { K.beginPath(); K.arc(ox, oy - (mood === 'sleepy' ? 0 : 6), 16, 0.15 * Math.PI, 0.85 * Math.PI); K.strokeStyle = '#2a2140'; K.lineWidth = 7; K.lineCap = 'round'; K.stroke(); return; }
          const r = mood === 'wow' ? 22 : 18, sy = 1 - bl;
          K.save(); K.translate(ox, oy); K.scale(1, sy); circ(K, 0, 0, r, '#2a2140'); circ(K, 6, -7, r * 0.34, '#fff'); circ(K, -6, 7, r * 0.15, 'rgba(255,255,255,0.7)'); K.restore();
        };
        eye(-52, false); eye(52, mood === 'wink');
        // brows
        const bw = mood === 'sad' ? -1 : mood === 'wow' ? 1 : 0;
        line(K, -74 + ex, -40 - bw * 10, -34 + ex, -44 - bw * 6 + (mood === 'sad' ? -6 : 0), mixHex(hair, '#000', 0.2), 7);
        line(K, 34 + ex, -44 - bw * 6 + (mood === 'sad' ? -6 : 0), 74 + ex, -40 - bw * 10, mixHex(hair, '#000', 0.2), 7);
        // cheeks
        const bl2 = 0.35 + 0.65 * (st.blush ?? 0.5); circ(K, -84, 52, 22, `rgba(255,120,150,${0.35 * bl2})`); circ(K, 84, 52, 22, `rgba(255,120,150,${0.35 * bl2})`);
        // mouth
        const mx = ex * 0.6, my = 66;
        K.lineCap = 'round'; K.strokeStyle = '#4a2338'; K.lineWidth = 7;
        if (mood === 'smile' || mood === 'wink') { K.beginPath(); K.arc(mx, my - 14, 24, 0.2 * Math.PI, 0.8 * Math.PI); K.stroke(); }
        else if (mood === 'grin') { K.beginPath(); K.moveTo(mx - 34, my - 6); K.quadraticCurveTo(mx, my + 44, mx + 34, my - 6); K.closePath(); K.fillStyle = '#5a2140'; K.fill(); K.beginPath(); K.moveTo(mx - 26, my - 2); K.lineTo(mx + 26, my - 2); K.lineTo(mx + 20, my + 8); K.lineTo(mx - 20, my + 8); K.fillStyle = '#fff'; K.fill(); }
        else if (mood === 'open' || mood === 'wow') { K.beginPath(); K.ellipse(mx, my, mood === 'wow' ? 16 : 13, mood === 'wow' ? 22 : 15, 0, 0, TWO); K.fillStyle = '#5a2140'; K.fill(); }
        else if (mood === 'sad') { K.beginPath(); K.arc(mx, my + 18, 20, 1.2 * Math.PI, 1.8 * Math.PI); K.stroke(); }
        else { line(K, mx - 18, my, mx + 18, my, '#4a2338', 7); }
      });
      out.head = [x + hx * s, y + hy * s];
      if (arms === 'type') { const k = Math.sin(t * 14) * 6; circ(K, -80, -20 + k, 30, skin); circ(K, 80, -20 - k, 30, skin); }
    });
    return out;
  };
  NV.desk = (K, t, o = {}) => {
    const y = o.y ?? 1420;
    if (o.shelf !== false) { fillRR(K, 40, y - 640, 150, 12, 5, '#5b4c92'); NV.bars(K, 115, y - 642, 1, { p: 1 }); }
    if (o.lamp !== false) NV.lamp(K, 930, y - 470, 1, { on: 1 });
    if (o.kid) NV.kid(K, o.kidX ?? 540, y + 20, o.kidS ?? 0.95, Object.assign({ t }, o.kid));
    // desk
    const g = K.createLinearGradient(0, y, 0, y + 500); g.addColorStop(0, '#6b4a6e'); g.addColorStop(0.06, '#5a3d62'); g.addColorStop(1, '#2b1d3d');
    K.fillStyle = g; K.fillRect(-300, y, SW + 600, 700); K.fillStyle = 'rgba(255,220,240,0.25)'; K.fillRect(-300, y, SW + 600, 6);
    if (o.laptop !== false) NV.laptop(K, o.kidX ?? 540, y + 10, 1, { face: o.laptop || 'back' });
    if (o.mug) NV.mug(K, 820, y - 4, 1, t);
  };

  // ═════════════ captions ═════════════
  NV.capEm = NV.capEm || {}; NV.capNoEm = NV.capNoEm || {}; NV.capBreak = NV.capBreak || {};
  const CAPC = NV.capStyle = Object.assign({ size: 66, y: 330, maxW: 900, lead: 0.06, box: '#7d8cff' }, NV.capStyle || {});
  let PH = null;
  const lerp_ = lp;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’»)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || NV.capBreak[i] || cur.length >= 4) { groups.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
    const out = groups.map((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1];
      let em = ix.filter(i => NV.capEm[i]);
      if (!em.length && !NV.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0 && ix.length > 1) em = [best]; }
      return { n, i0, i1, ix, em, show: ws[i0].s - CAPC.lead };
    });
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : 1e9; if (nx && nx.show - last > 1.6) p.end = last + 0.9; });
    out.forEach(p => {
      let fs = CAPC.size; const sp = NV.measure(' ', fs) + 4; const wd = p.ix.map(i => NV.measure(cleanCap(ws[i].w), fs));
      const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1); let lines;
      if (tot <= CAPC.maxW || p.ix.length < 3) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0), b = wd.slice(k).reduce((x, y) => x + y, 0); if (Math.max(a, b) < bw) { bw = Math.max(a, b); bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const mx = Math.max(...lines.map(L => L.reduce((a, i) => a + wd[p.ix.indexOf(i)], 0) + sp * (L.length - 1)));
      if (mx > CAPC.maxW) fs = Math.floor(fs * CAPC.maxW / mx);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  NV.phrases = () => (PH || (PH = buildPhrases()));
  NV.capHide = NV.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.25; });
  NV.capBottom = t => { const p = NV.phrases().find(q => t >= q.show && t < q.end); if (!p) return 260; return CAPC.y + (p.lines.length - 1) * p.fs * 1.18 + p.fs * 0.7; };
  NV.captions = (K, t) => {
    if (NV.capHide(t)) return;
    const ws = WORDS, p = NV.phrases().find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, fade = 1 - sm((t - (p.end - 0.12)) / 0.12);
    // newest spoken word in the phrase
    let cur = p.i0; for (const i of p.ix) if (ws[i].s - CAPC.lead <= t) cur = i;
    const y0 = CAPC.y - (p.lines.length - 1) * fs * 0.59;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.textBaseline = 'middle'; K.textAlign = 'left';
    p.lines.forEach((Ln, li) => {
      const yy = y0 + li * fs * 1.18;
      const sizes = Ln.map(i => NV.measure(cleanCap(ws[i].w), fs, { weight: 800 }));
      const sp = NV.measure(' ', fs) + 4;
      // the line grows from the centre as words are spoken (like the reference look): lay out the revealed words only
      let nv = 0; Ln.forEach(i => { if (ws[i].s - CAPC.lead <= t) nv++; }); nv = Math.max(1, nv);
      const wfull = (n) => sizes.slice(0, n).reduce((a, b) => a + b, 0) + sp * (n - 1);
      const lastTa = ws[Ln[nv - 1]].s - CAPC.lead, gk = sm((t - lastTa) / 0.12);
      const tw = lerp_(wfull(Math.max(1, nv - 1)), wfull(nv), nv > 1 ? gk : 1);
      let x = 540 - tw / 2;
      Ln.forEach((i, k) => {
        const ta = ws[i].s - CAPC.lead, a = cl((t - ta) / 0.08) * fade;
        if (a > 0.003) {
          const isEm = p.em.includes(i), isCur = i === cur, bold = isEm || isCur;
          const rise = (1 - sm((t - ta) / 0.16)) * 10;
          K.globalAlpha = a; K.font = fontOf(fs, bold ? 800 : 500);
          K.shadowColor = 'rgba(10,4,30,0.55)'; K.shadowBlur = 14; K.shadowOffsetY = 3;
          K.fillStyle = bold ? '#ffffff' : 'rgba(226,218,255,0.72)';
          K.fillText(cleanCap(ws[i].w), x, yy + rise);
          K.shadowBlur = 0; K.shadowOffsetY = 0;
          if (isEm) {
            const bk = cl(NV.pop(t, ta + 0.05, 3.2, 0.5)), bw = sizes[k] + 16, bh = fs * 1.12, bx = x - 8, by = yy - bh / 2 + 2;
            K.save(); K.globalAlpha = a * cl(bk); K.translate(bx + bw / 2, by + bh / 2); K.scale(0.9 + 0.1 * bk, 0.9 + 0.1 * bk);
            K.strokeStyle = CAPC.box; K.lineWidth = 3; K.strokeRect(-bw / 2, -bh / 2, bw, bh);
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([u, v]) => { K.fillStyle = '#ffffff'; K.fillRect(u * bw / 2 - 6, v * bh / 2 - 6, 12, 12); K.strokeRect(u * bw / 2 - 6, v * bh / 2 - 6, 12, 12); });
            K.restore();
          }
        }
        x += sizes[k] + sp;
      });
    });
    K.restore();
  };
})();
