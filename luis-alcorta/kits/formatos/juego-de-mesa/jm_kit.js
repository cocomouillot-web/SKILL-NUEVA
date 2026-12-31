/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ jm_kit.js · format "juego-de-mesa" · BOARD GAME kit (window.JM) ═══════════════════════
// The story is a board game on a wooden table: a printed board with a path of raised coloured squares, glossy plastic pawns that
// hop square by square, dice that tumble and land on a number, cards that slide off a deck and flip, coins and chips that stack.
// The camera is a player leaning over the table: it travels along the path, pushes in on a square, pulls back to the whole board.
// Pure functions of t. Draw on K in SCREEN space from back(); captions from top() with JM.captions(K, t), then JM.sweeps(K, t).
// reel.json: "captions": false, "presenter": false, "chrome": false.
//
// ── FONTS ── Nunito 900 (captions, card text), Barlow Condensed 800 (square labels, card titles), Anton (big numbers).
//    JM.font(size, weight, family)
//
// ── WORLD + CAMERA ── everything on the table lives in WORLD coordinates (the board is centred on 0,0, about 1040 x 1600).
//    JM.view(K, cam, fn)              draws fn() in world space through the camera. cam = { x, y, z (zoom, 1 = whole board), r (deg),
//                                     tilt (0.88: the table seen at an angle) } — screen point (540, 1010) looks at world (x, y)
//    JM.cam(t, keys, o)               camera from keys [[t0, dur, x, y, z, r?], ...] (each key eases from the previous one), plus a
//                                     slow hand-held drift (o.drift 1) and JM.kick() punches. Returns a cam object for JM.view
//    JM.kick(t0, amp)                 register a zoom punch (call at load time)
//    JM.follow(t, pos, z)             a cam that keeps a moving point (a pawn) in frame
//    JM.up(K, x, y, fn)               inside the view: draw an UPRIGHT thing standing at world x, y (undoes the tilt). Pieces use it
//    JM.layer(K, items)               draw [{ y, draw }] sorted by y (back to front)
//
// ── TABLE + BOARD ──
//    JM.table(K, o)                   wooden table (planks, grain) covering the world; o: { tone: 1 }
//    JM.snake(o)                      a serpentine path of squares: o { cols 4, rows 6, step 232, size 196, x0, y0, from: 'bl' } →
//                                     [{ i, x, y }] in play order (square 0 = start)
//    JM.board(spec)                   build a board: spec { path (from JM.snake or your own [{x, y}]), tiles: [{ col, icon, label,
//                                     kind: 'start'|'end'|'good'|'bad'|'card' }] (by index, gaps allowed), w, h, rim, title } → B
//    JM.drawBoard(K, B, t, o)         the board on the table: cardboard with a coloured rim and a printed pattern, the dotted track,
//                                     raised squares with number, icon and label. o: { lit: { index: t0 or [t0, t1] } (a square
//                                     lights up and lifts, until t1) }
//    JM.tile(B, i)                    centre of square i { x, y }
//    JM.tileCols                      the printed square colours (red orange yellow green teal blue purple pink)
//
// ── PIECES ──
//    JM.pawn(K, x, y, o)              glossy plastic pawn standing at world x, y. o: { col, s 1, lift 0 (px in the air), squash 0,
//                                     lean deg, face true (dot eyes that blink), mood 'happy'|'sad'|'shock'|null, t, seed }
//    JM.walk(t, B, moves, o)          where a pawn is: moves = [[t0, fromSquare, toSquare], ...] hops one square at a time (o.hop
//                                     0.3 s per square, backwards too). Returns { x, y, lift, squash, sq, hopping, dir }
//    JM.die(K, x, y, o)               a die (rounded ivory cube with pips). o: { t, t0 (thrown), dur 0.75, v 1..6 (final face), s 1,
//                                     from: [x, y] (where it is thrown from), col, pip, seed }. Lands, bounces, settles on v
//    JM.card(K, x, y, o)              a playing card. o: { t, t0 (slides in), flip (time it turns face up), w 440, h 620, rot, s,
//                                     from: [x, y], col (frame colour), title, text, icon (fn(c, s) or JM.icon name), back: colour,
//                                     out: t1 (flies off) }
//    JM.deck(K, x, y, o)              a stack of face-down cards (o: { n 12, col, w, h, rot })
//    JM.coins(K, x, y, o)             a stack of coins that grows: o { n, t, times: [t...] (one coin drops at each), s }
//    JM.chip(K, x, y, o)              a round token with a number or icon: o { col, txt, icon, s, t, t0 }
//    JM.hourglass(K, x, y, o)         sand timer that flips at o.t0 and pours: o { t, t0, s, col }
//
// ── MARKS ──
//    JM.pop(K, str, x, y, o)          floating score chip that rises from a square ("+5", "VOLTE 3"): o { t, t0, col, size 64 }
//    JM.stamp(K, str, x, y, o)        a rubber-stamp slam ("PERDE A VEZ"): o { t, t0, col, size 90, rot }
//    JM.arrow(K, x0, y0, x1, y1, o)   a painted arrow that draws itself (o: { t, t0, dur, col, w, bend })
//    JM.confetti(K, t, t0, o)         a burst of paper confetti over the board (screen space; o: { n, y })
//    JM.icon.<name>(c, s, col)        flat icons for squares, chips and cards (white by default): star coin heart bolt fwd back
//                                     question clock home trophy flag moon cup phone card cart gift book dumbbell leaf x check
//                                     play lock sun drop fire zzz pause die — list: JM.iconNames
//
// ── TRANSITION ── JM.sweeps(K, t, cuts) in top(): at each cut a giant card back sweeps across the screen (it covers the cut).
//    cuts = [t, ...] (default: every scene start). Call it LAST in top().
//
// ── CAPTIONS ── JM.captions(K, t): the spoken phrase on a cream score-card plate at the top with a coloured tab, words rising in as
//    they are spoken, the key word on a coloured game square. JM.capStyle = { y: 128, size: 62, maxW: 900, lead: 0.26, maxWords: 6 }
//    · JM.capEm / JM.capNoEm / JM.capBreak = { wordIdx: true } · JM.capHide(t)
//
// ── UI WORDS ── JM.ui(key): start / end / again / skip in the reel's language (pt, es, en). Override: JM.UI.pt.start = '...'.
// Seeded randomness only (JM.rng); nothing reads the clock. No brands, no real games, no known characters.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const JM = window.JM = {};
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  JM.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ring = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const eob = u => { u = cl(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  JM.spr = spr; JM.ring = ring; JM.nz = nz; JM.hs = hs; JM.eo = eo; JM.eio = eio; JM.eob = eob; JM.cl = cl; JM.lp = lp;

  const pal = JM.pal = { ink: '#2a2233', cream: '#fff7e6', paper: '#f6ecd4', rim: '#26365e', rim2: '#f2b632', wood: '#b0743f', woodD: '#7a4a24', woodL: '#cf9a62',
    red: '#e84a3c', orange: '#f28a26', yellow: '#f5c33d', green: '#3aa75a', teal: '#1fa3a0', blue: '#3a6fd6', purple: '#8650cc', pink: '#e8609c', gold: '#f2b632', white: '#ffffff' };
  JM.tileCols = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'].map(k => pal[k]);
  JM.font = (size, weight = 900, fam = 'Nunito') => `${weight} ${size}px "${fam}", Fallback, sans-serif`;
  JM.UI = { pt: { start: 'INÍCIO', end: 'CHEGADA', again: 'JOGUE DE NOVO', skip: 'PERDE A VEZ', back: 'VOLTE', go: 'AVANCE' },
            es: { start: 'SALIDA', end: 'META', again: 'TIRA OTRA VEZ', skip: 'PIERDES EL TURNO', back: 'RETROCEDE', go: 'AVANZA' },
            en: { start: 'START', end: 'FINISH', again: 'ROLL AGAIN', skip: 'MISS A TURN', back: 'GO BACK', go: 'MOVE' } };
  JM.ui = k => { const L = (typeof REEL !== 'undefined' && REEL && REEL.language) || 'pt'; return (JM.UI[L] || JM.UI.en)[k] || JM.UI.en[k] || k; };
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__jm) {
      const wrapped = function (k, src) {
        if (k === '__jmfonts') return Promise.all(['900 100px Nunito', '800 100px Nunito', '800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', '100px Anton'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__jm = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__jmfonts')) ASSETS.push(['__jmfonts', '']);
  } catch (e) { console.warn('jm_kit fonts: ' + e.message); }

  // ── small drawing helpers ──
  const ell = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, Math.abs(rx)), Math.max(0.1, Math.abs(ry)), r, 0, TAU); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); const m = Math.min(Math.abs(w) / 2, Math.abs(h) / 2); c.roundRect(x, y, w, h, Array.isArray(r) ? r.map(q => Math.max(0, Math.min(q, m))) : Math.max(0, Math.min(r, m))); };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (k < 1) { r *= k; g *= k; b *= k; } else { r += (255 - r) * (k - 1); g += (255 - g) * (k - 1); b += (255 - b) * (k - 1); } return `rgb(${r | 0},${g | 0},${b | 0})`; };
  const txt = (c, s, x, y, size, o = {}) => { c.font = JM.font(size, o.w || 900, o.fam || 'Nunito'); c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.sc || pal.ink; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = o.col || pal.ink; c.fillText(s, x, y); };
  const fitSize = (c, s, size, maxW, w, fam) => { c.font = JM.font(size, w, fam); const m = c.measureText(s).width; return m > maxW ? Math.floor(size * maxW / m) : size; };
  JM.ell = ell; JM.rr = rr; JM.shade = shade; JM.text = txt; JM.fit = fitSize;
  const wrap = (c, s, maxW, size, w, fam) => { c.font = JM.font(size, w, fam); const out = []; let cur = ''; for (const word of String(s).split(/\s+/)) { const tr = cur ? cur + ' ' + word : word; if (c.measureText(tr).width > maxW && cur) { out.push(cur); cur = word; } else cur = tr; } if (cur) out.push(cur); return out; };
  JM.wrap = wrap;
  const CACHE = {};
  JM.cache = (key, w, h, fn) => { if (!CACHE[key]) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); fn(cv.getContext('2d')); CACHE[key] = cv; } return CACHE[key]; };

  // ═════════════ CAMERA ═════════════
  const KICKS = [];
  JM.kick = (t0, amp = 1) => KICKS.push([t0, amp]);
  const kickAt = t => { let z = 0, r = 0; for (const [t0, a] of KICKS) { const d = t - t0; if (d < 0 || d > 0.7) continue; z += Math.sin(Math.min(d / 0.09, 1) * Math.PI / 2) * Math.exp(-d * 6) * 0.06 * a; r += ring(d, 7, 9) * 0.6 * a; } return { z, r }; };
  JM.cam = (t, keys, o = {}) => {
    let x = keys[0][2], y = keys[0][3], z = keys[0][4], r = keys[0][5] || 0;
    for (const k of keys) { const [t0, dur, kx, ky, kz, kr = 0] = k; const u = dur > 0 ? eio((t - t0) / dur) : (t >= t0 ? 1 : 0); if (t < t0) break; x = lp(x, kx, u); y = lp(y, ky, u); z = lp(z, kz, u); r = lp(r, kr, u); }
    const dr = o.drift == null ? 1 : o.drift, kk = kickAt(t);
    return { x: x + nz(t * 0.35 + 3) * 10 * dr, y: y + nz(t * 0.3 + 11) * 8 * dr, z: z * (1 + kk.z) * (1 + nz(t * 0.25 + 7) * 0.006 * dr), r: r + kk.r + nz(t * 0.22 + 5) * 0.35 * dr, tilt: o.tilt || 0.88 };
  };
  JM.follow = (t, pos, z = 1.6, o = {}) => { const kk = kickAt(t); return { x: pos.x + (o.dx || 0), y: pos.y + (o.dy || -60), z: z * (1 + kk.z), r: (o.r || 0) + kk.r, tilt: o.tilt || 0.88 }; };
  let TILT = 0.88;
  JM.view = (c, cam, fn) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); TILT = cam.tilt || 0.88; c.translate(540, cam.cy || 1010); c.rotate((cam.r || 0) * D); c.scale(cam.z, cam.z * TILT); c.translate(-cam.x, -cam.y); fn(); c.restore(); };
  JM.up = (c, x, y, fn) => { c.save(); c.translate(x, y); c.scale(1, 1 / TILT); fn(); c.restore(); };
  JM.layer = (c, items) => { items.filter(Boolean).sort((a, b) => a.y - b.y).forEach(it => it.draw()); };
  // world → screen (for anchoring screen-space marks to world things)
  JM.toScreen = (cam, x, y) => { const dx = (x - cam.x) * cam.z, dy = (y - cam.y) * cam.z * (cam.tilt || 0.88), a = (cam.r || 0) * D; return { x: 540 + dx * Math.cos(a) - dy * Math.sin(a), y: (cam.cy || 1010) + dx * Math.sin(a) + dy * Math.cos(a) }; };

  // ═════════════ TABLE ═════════════
  const woodTex = () => JM.cache('wood', 640, 640, c => {
    const R = JM.rng(41);
    c.fillStyle = pal.wood; c.fillRect(0, 0, 640, 640);
    for (let p = 0; p < 4; p++) {                       // 4 planks of 160 px
      const x0 = p * 160, tone = 0.9 + R() * 0.22; c.fillStyle = shade(pal.wood, tone); c.fillRect(x0, 0, 160, 640);
      for (let k = 0; k < 26; k++) { const gx = x0 + 6 + R() * 148, amp = 3 + R() * 8, ph = R() * 10, fr = 0.006 + R() * 0.01; c.beginPath(); for (let y = 0; y <= 640; y += 16) { const xx = gx + Math.sin(y * fr * TAU / 6 + ph) * amp; y ? c.lineTo(xx, y) : c.moveTo(xx, y); } c.strokeStyle = `rgba(${R() < 0.5 ? '90,50,20' : '230,180,120'},${0.08 + R() * 0.12})`; c.lineWidth = 1 + R() * 3; c.stroke(); }
      if (R() < 0.8) { const kx = x0 + 30 + R() * 100, ky = R() * 640; for (let q = 0; q < 5; q++) { ell(c, kx, ky, 14 - q * 2.4 + 6, 30 - q * 5 + 8); c.strokeStyle = 'rgba(80,42,16,0.18)'; c.lineWidth = 2; c.stroke(); } }
      c.fillStyle = 'rgba(60,30,10,0.55)'; c.fillRect(x0, 0, 3, 640); c.fillStyle = 'rgba(255,220,170,0.18)'; c.fillRect(x0 + 3, 0, 2, 640);
    }
  });
  JM.table = (c, o = {}) => { const p = c.createPattern(woodTex(), 'repeat'); c.save(); c.fillStyle = p; c.fillRect(-3000, -3600, 6000, 7200); c.restore(); };
  // warm lamp light + vignette (screen space, after the view)
  JM.light = (c, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(540, o.y || 900, 200, 540, o.y || 900, 1350); g.addColorStop(0, 'rgba(255,236,190,0.10)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,12,0,' + (o.v == null ? 0.55 : o.v) + ')'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); };

  // ═════════════ BOARD ═════════════
  JM.snake = (o = {}) => {
    const cols = o.cols || 4, rows = o.rows || 6, st = o.step || 232, out = [];
    const x0 = o.x0 != null ? o.x0 : -(cols - 1) * st / 2, y0 = o.y0 != null ? o.y0 : (rows - 1) * st / 2;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const col = r % 2 ? cols - 1 - k : k; out.push({ i: out.length, x: x0 + col * st, y: y0 - r * st }); }
    return out;
  };
  JM.board = (spec = {}) => {
    const path = spec.path || JM.snake(), size = spec.size || 196;
    const xs = path.map(p => p.x), ys = path.map(p => p.y);
    const pad = spec.pad || 70, bx0 = Math.min(...xs) - size / 2 - pad, bx1 = Math.max(...xs) + size / 2 + pad, by0 = Math.min(...ys) - size / 2 - pad, by1 = Math.max(...ys) + size / 2 + pad;
    const tiles = path.map((p, i) => { const s = (spec.tiles || [])[i] || {}; return { i, x: p.x, y: p.y, col: s.col || JM.tileCols[i % JM.tileCols.length], icon: s.icon || null, label: s.label || '', kind: s.kind || null, num: s.num != null ? s.num : i }; });
    if (!(spec.tiles && spec.tiles[0] && spec.tiles[0].kind)) Object.assign(tiles[0], { kind: 'start', icon: tiles[0].icon || 'play', label: tiles[0].label || JM.ui('start'), col: (spec.tiles && spec.tiles[0] && spec.tiles[0].col) || pal.green });
    const L = tiles.length - 1; if (!(spec.tiles && spec.tiles[L] && spec.tiles[L].kind)) Object.assign(tiles[L], { kind: 'end', icon: tiles[L].icon || 'trophy', label: tiles[L].label || JM.ui('end'), col: (spec.tiles && spec.tiles[L] && spec.tiles[L].col) || pal.gold });
    return { id: spec.id || 'b' + Math.round(hs(path.length + xs[0]) * 1e6), path, tiles, size, x0: bx0, y0: by0, w: bx1 - bx0, h: by1 - by0, rim: spec.rim || pal.rim, rim2: spec.rim2 || pal.rim2, paper: spec.paper || pal.paper, title: spec.title || '', deco: spec.deco !== false };
  };
  JM.tile = (B, i) => { const T = B.tiles[Math.max(0, Math.min(B.tiles.length - 1, Math.round(i)))]; return { x: T.x, y: T.y }; };
  const BS = 1.5;   // board cache resolution
  const boardBase = B => JM.cache('board_' + B.id, (B.w + 80) * BS, (B.h + 80) * BS, c => {
    c.scale(BS, BS); c.translate(40 - B.x0, 40 - B.y0);
    const x = B.x0, y = B.y0, w = B.w, h = B.h;
    // cardboard edge (thickness) + rim
    rr(c, x, y + 14, w, h, 44); c.fillStyle = shade(B.rim, 0.55); c.fill();
    rr(c, x, y, w, h, 44); c.fillStyle = B.rim; c.fill();
    rr(c, x + 10, y + 10, w - 20, h - 20, 36); c.strokeStyle = B.rim2; c.lineWidth = 5; c.stroke();
    rr(c, x + 30, y + 30, w - 60, h - 60, 24); c.fillStyle = B.paper; c.fill();
    // printed pattern: soft diagonal stripes + stars
    c.save(); rr(c, x + 30, y + 30, w - 60, h - 60, 24); c.clip();
    c.strokeStyle = 'rgba(160,110,60,0.07)'; c.lineWidth = 26; for (let k = -h; k < w + h; k += 74) { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + k - h, y + h); c.stroke(); }
    if (B.deco) { const R = JM.rng(7); for (let k = 0; k < 26; k++) { const sx = x + 50 + R() * (w - 100), sy = y + 50 + R() * (h - 100); c.save(); c.translate(sx, sy); c.rotate(R() * TAU); starPath(c, 0, 0, 16 + R() * 14, 7); c.fillStyle = `rgba(${R() < 0.5 ? '232,74,60' : '58,111,214'},0.12)`; c.fill(); c.restore(); } }
    const g = c.createRadialGradient(x + w / 2, y + h / 2, 100, x + w / 2, y + h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(1, 'rgba(120,70,20,0.16)'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.restore();
    // corner studs
    for (const [cx, cy] of [[x + 30, y + 30], [x + w - 30, y + 30], [x + 30, y + h - 30], [x + w - 30, y + h - 30]]) { ell(c, cx, cy, 13, 13); c.fillStyle = B.rim2; c.fill(); ell(c, cx - 3, cy - 3, 4, 4); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill(); }
    // track: a dotted road under the squares
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); B.tiles.forEach((T, i) => i ? c.lineTo(T.x, T.y) : c.moveTo(T.x, T.y)); c.strokeStyle = 'rgba(80,50,25,0.18)'; c.lineWidth = 64; c.stroke();
    c.strokeStyle = '#fffaf0'; c.lineWidth = 50; c.stroke();
    c.setLineDash([2, 26]); c.strokeStyle = 'rgba(42,34,51,0.35)'; c.lineWidth = 12; c.stroke(); c.restore();
    if (B.title) { /* optional printed title along the bottom rim */ c.font = JM.font(30, 800, 'Barlow Condensed'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = B.rim2; c.fillText(B.title.toUpperCase(), x + w / 2, y + h - 15 + 1); }
  });
  function starPath(c, x, y, r, n = 5, k = 0.48) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr2 = i % 2 ? r * k : r; i ? c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2) : c.moveTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); }
  JM.star = starPath;
  JM.drawBoard = (c, B, t, o = {}) => {
    const img = boardBase(B);
    c.save(); c.globalAlpha = 0.35; rr(c, B.x0 + 18, B.y0 + 40, B.w, B.h, 50); c.fillStyle = '#1c0d03'; c.filter = 'blur(18px)'; c.fill(); c.filter = 'none'; c.restore();
    c.drawImage(img, B.x0 - 40, B.y0 - 40, img.width / BS, img.height / BS);
    const lit = o.lit || {};
    for (const T of B.tiles) drawTile(c, B, T, t, lit[T.i]);
  };
  function drawTile(c, B, T, t, litT) {
    const s = B.size, h = 16, LT = litT == null ? null : Array.isArray(litT) ? litT : [litT, 1e9], on = LT != null && t >= LT[0] && t < LT[1] + 0.25, fade = LT ? cl((LT[1] + 0.25 - t) / 0.25) : 1; litT = LT ? LT[0] : null; const dt = on ? t - litT : -1;
    const lift = on ? (10 * spr(dt, 2.6, 0.45) + Math.sin(t * 6) * 1.5) * fade : 0, puls = on ? 0.5 + 0.5 * Math.sin((t - litT) * 7) : 0;
    const x = T.x - s / 2, y = T.y - s / 2 - lift, col = T.col;
    rr(c, x, y + h + lift, s, s, 26); c.fillStyle = 'rgba(60,35,15,0.22)'; c.fill();
    rr(c, x, y + h, s, s, 26); c.fillStyle = shade(col, 0.62); c.fill();
    rr(c, x, y, s, s, 26); c.fillStyle = col; c.fill();
    const g = c.createLinearGradient(x, y, x, y + s); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.08)'); c.fillStyle = g; rr(c, x, y, s, s, 26); c.fill();
    rr(c, x + 10, y + 10, s - 20, s - 20, 18); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 4; c.stroke();
    const hasL = !!T.label, plain = !T.icon && !hasL;
    if (plain) txt(c, String(T.num), T.x, y + s / 2 + 4, 92, { w: 800, fam: 'Barlow Condensed', col: 'rgba(255,255,255,0.42)' });
    else if (T.kind !== 'start' && T.kind !== 'end') txt(c, String(T.num), x + 30, y + 34, 28, { w: 800, fam: 'Barlow Condensed', col: 'rgba(255,255,255,0.85)' });
    const icy = hasL ? y + s * 0.42 : y + s * 0.5;
    if (T.icon && JM.icon[T.icon]) { c.save(); c.translate(T.x, icy); JM.icon[T.icon](c, hasL ? 0.78 : 1.05, '#ffffff'); c.restore(); }
    if (hasL) { const L = String(T.label).toUpperCase(), fs = fitSize(c, L, 38, s - 26, 800, 'Barlow Condensed'); txt(c, L, T.x, y + s - 34, fs, { w: 800, fam: 'Barlow Condensed', col: '#ffffff', stroke: 6, sc: shade(col, 0.6) }); }
    if (on) { c.save(); c.globalAlpha = (0.5 + puls * 0.5) * fade; rr(c, x - 9, y - 9, s + 18, s + 18, 32); c.strokeStyle = '#fffbe8'; c.lineWidth = 8; c.stroke(); c.restore();
      if (dt < 0.45) { const u = dt / 0.45; c.save(); c.globalAlpha = 1 - u; rr(c, x - 9 - u * 40, y - 9 - u * 40, s + 18 + u * 80, s + 18 + u * 80, 32 + u * 20); c.strokeStyle = '#ffffff'; c.lineWidth = 10 * (1 - u); c.stroke(); c.restore(); } }
  }

  // ═════════════ PIECES ═════════════
  JM.pawn = (c, x, y, o = {}) => {
    const col = o.col || pal.red, s = o.s || 1, lift = o.lift || 0, sq = o.squash || 0, t = o.t || 0, seed = o.seed || 1;
    // shadow on the board plane
    const sh = 1 / (1 + lift / 160); c.save(); c.globalAlpha = 0.32 * sh; ell(c, x + 6, y + 4, 52 * s * sh, 26 * s * sh); c.fillStyle = '#1e0f05'; c.fill(); c.restore();
    JM.up(c, x, y, () => {
      c.translate(0, -lift); c.rotate((o.lean || 0) * D); c.scale(s * (1 + sq * 0.25), s * (1 - sq * 0.25));
      const dk = shade(col, 0.62), lt = shade(col, 1.35), ol = shade(col, 0.45);
      c.lineWidth = 3; c.strokeStyle = ol;
      // base
      ell(c, 0, 0, 50, 19); c.fillStyle = dk; c.fill(); c.stroke(); c.fillStyle = dk; c.fillRect(-50, -16, 100, 16); c.beginPath(); c.moveTo(-50, -16); c.lineTo(-50, 0); c.moveTo(50, -16); c.lineTo(50, 0); c.stroke();
      ell(c, 0, -16, 50, 19); let g = c.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, lt); g.addColorStop(0.45, col); g.addColorStop(1, dk); c.fillStyle = g; c.fill(); c.stroke();
      // body
      c.beginPath(); c.moveTo(-40, -18); c.bezierCurveTo(-36, -50, -16, -70, -15, -96); c.lineTo(15, -96); c.bezierCurveTo(16, -70, 36, -50, 40, -18); c.closePath(); c.fillStyle = g; c.fill(); c.stroke();
      // collar
      ell(c, 0, -98, 27, 10); g = c.createLinearGradient(-27, 0, 27, 0); g.addColorStop(0, lt); g.addColorStop(0.5, col); g.addColorStop(1, dk); c.fillStyle = g; c.fill(); c.stroke();
      // head
      ell(c, 0, -132, 33, 33); g = c.createRadialGradient(-11, -144, 3, 0, -132, 38); g.addColorStop(0, shade(col, 1.6)); g.addColorStop(0.35, col); g.addColorStop(1, dk); c.fillStyle = g; c.fill(); c.stroke();
      // gloss
      c.save(); c.globalAlpha = 0.7; ell(c, -12, -146, 9, 6, -0.6); c.fillStyle = '#ffffff'; c.fill(); c.globalAlpha = 0.35; c.beginPath(); c.moveTo(-24, -26); c.bezierCurveTo(-22, -46, -12, -62, -9, -86); c.lineTo(-4, -86); c.bezierCurveTo(-6, -60, -14, -44, -15, -26); c.closePath(); c.fill(); c.restore();
      // face
      if (o.face !== false) {
        const bl = (() => { const ph = (t + hs(seed) * 3) % 3.1; return ph < 0.12 ? 1 - Math.abs(ph - 0.06) / 0.06 : 0; })();
        const m = o.mood || 'happy', ex = (o.look || 0) * 4;
        for (const sx of [-1, 1]) { if (m === 'shock') { ell(c, sx * 11 + ex, -134, 6, 8 * (1 - bl * 0.9)); } else ell(c, sx * 11 + ex, -134, 4.6, 6.5 * (1 - bl * 0.9)); c.fillStyle = pal.ink; c.fill(); }
        c.lineCap = 'round'; c.lineWidth = 3.4; c.strokeStyle = pal.ink; c.beginPath();
        if (m === 'happy') c.arc(ex, -124, 8, 0.15 * Math.PI, 0.85 * Math.PI); else if (m === 'sad') c.arc(ex, -114, 7, 1.2 * Math.PI, 1.8 * Math.PI); else if (m === 'shock') { ell(c, ex, -119, 5, 6); c.fillStyle = pal.ink; c.fill(); } else { c.moveTo(ex - 6, -121); c.lineTo(ex + 6, -121); }
        if (m !== 'shock') c.stroke();
        if (m === 'sad' || m === 'shock') { c.lineWidth = 2.6; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 6 + ex, -146 + (m === 'sad' ? 0 : -2)); c.lineTo(sx * 17 + ex, -149 + (m === 'sad' ? 4 : -2)); c.stroke(); } }
        ell(c, -20, -124, 5, 3); c.fillStyle = 'rgba(255,160,160,0.45)'; c.fill(); ell(c, 20, -124, 5, 3); c.fill();
      }
    });
  };
  JM.walk = (t, B, moves, o = {}) => {
    const hop = o.hop || 0.3;
    let sq = moves.length ? moves[0][1] : 0, res = null;
    for (const [t0, a, b] of moves) {
      const n = Math.abs(b - a), dir = Math.sign(b - a) || 1;
      if (t < t0) break;
      const k = (t - t0) / hop;
      if (k >= n) { sq = b; continue; }
      const i = Math.floor(k), u = k - i, p0 = JM.tile(B, a + dir * i), p1 = JM.tile(B, a + dir * (i + 1)), e = eio(u);
      res = { x: lp(p0.x, p1.x, e), y: lp(p0.y, p1.y, e), lift: Math.sin(u * Math.PI) * (o.height || 90), squash: u < 0.12 ? (0.12 - u) * 3 : 0, sq: a + dir * i, hopping: true, dir };
      return res;
    }
    // landed: small squash after the last landing
    let last = -9; for (const [t0, a, b] of moves) { const e = t0 + Math.abs(b - a) * hop; if (t >= e) last = e; }
    const p = JM.tile(B, sq), d = t - last;
    return { x: p.x, y: p.y, lift: 0, squash: d >= 0 && d < 0.35 ? ring(d, 3, 9) * 0.5 : 0, sq, hopping: false, dir: 0 };
  };
  // die faces: pip layouts on a unit square
  const PIPS = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.27, .23], [.73, .23], [.27, .5], [.73, .5], [.27, .77], [.73, .77]] };
  const sideFaces = v => { const opts = [1, 2, 3, 4, 5, 6].filter(n => n !== v && n !== 7 - v); const a = opts[0], b = opts.filter(n => n !== a && n !== 7 - a)[0]; return [a, b]; };
  function face(c, o, u, v, n, fill, pip, shadeK) {
    c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(o[0] + u[0], o[1] + u[1]); c.lineTo(o[0] + u[0] + v[0], o[1] + u[1] + v[1]); c.lineTo(o[0] + v[0], o[1] + v[1]); c.closePath();
    c.fillStyle = shade(fill, shadeK); c.fill(); c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = shade(fill, shadeK); c.stroke();
    c.save(); c.transform(u[0], u[1], v[0], v[1], o[0], o[1]);
    for (const [px, py] of PIPS[n]) { c.beginPath(); c.arc(px, py, n === 1 ? 0.13 : 0.095, 0, TAU); c.fillStyle = n === 1 && pip === pal.ink ? pal.red : pip; c.fill(); }
    c.restore();
  }
  JM.drawDie = (c, s, v, a, fill, pip) => {
    const k = 64 * s, cx = Math.cos(30 * D) * k, sy = 0.5 * k;
    c.save(); c.rotate(a);
    const top = [0, -k], [l, r] = sideFaces(v);
    face(c, [-cx, -sy], [cx, -sy], [cx, sy], v, fill, pip, 1.0);
    face(c, [-cx, -sy], [cx, sy], [0, k], l, fill, pip, 0.82);
    face(c, [0, 0], [cx, -sy], [0, k], r, fill, pip, 0.68);
    c.beginPath(); c.moveTo(0, -k - 8); c.lineTo(cx + 8, -sy); c.lineTo(cx + 8, sy + 4); c.lineTo(0, k + 8); c.lineTo(-cx - 8, sy + 4); c.lineTo(-cx - 8, -sy); c.closePath(); c.lineWidth = 3; c.strokeStyle = 'rgba(70,50,30,0.55)'; c.stroke();
    c.save(); c.globalAlpha = 0.55; ell(c, -cx * 0.35, -k * 0.62, 10 * s, 5 * s, -0.5); c.fillStyle = '#fff'; c.fill(); c.restore();
    c.restore();
  };
  JM.die = (c, x, y, o = {}) => {
    const t = o.t || 0, t0 = o.t0 || 0, dur = o.dur || 0.75, s = o.s || 1, v = o.v || 6, seed = o.seed || 3;
    if (t < t0) return;
    const fill = o.col || '#fbf5e8', pip = o.pip || pal.ink, from = o.from || [x + 500, y + 300];
    const u = cl((t - t0) / dur), R = JM.rng(seed * 31 + 7);
    const spins = 2 + R() * 1.5, dir = R() < 0.5 ? -1 : 1;
    let px, py, lift, a, n, sq = 0;
    if (u < 1) {
      const e = eo(u); px = lp(from[0], x, e); py = lp(from[1], y, e);
      const b = u < 0.55 ? Math.sin(u / 0.55 * Math.PI) * 170 : u < 0.82 ? Math.sin((u - 0.55) / 0.27 * Math.PI) * 55 : Math.sin((u - 0.82) / 0.18 * Math.PI) * 14;
      lift = b * s; a = dir * (1 - e) * spins * TAU; n = 1 + Math.floor(hs(Math.floor((t - t0) / 0.07) + seed * 13) * 6);
      if (u > 0.82) n = v;
    } else { px = x; py = y; lift = 0; a = 0; n = v; const d = t - t0 - dur; sq = d < 0.3 ? ring(d, 4, 10) * 0.12 : 0; }
    c.save(); c.globalAlpha = 0.3 / (1 + lift / 120); ell(c, px + 8, py + 10, 70 * s, 36 * s); c.fillStyle = '#1e0f05'; c.fill(); c.restore();
    JM.up(c, px, py, () => { c.translate(0, -lift - 52 * s); c.scale(1 + sq, 1 - sq); JM.drawDie(c, s, n, a, fill, pip); });
  };
  // cards
  const iconFn = ic => typeof ic === 'function' ? ic : (JM.icon[ic] || null);
  JM.cardFace = (c, w, h, o = {}) => {
    const col = o.col || pal.red;
    rr(c, -w / 2, -h / 2, w, h, 30); c.fillStyle = '#fffdf6'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(60,40,20,0.35)'; c.stroke();
    rr(c, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 20); c.lineWidth = 8; c.strokeStyle = col; c.stroke();
    const hb = h * 0.17; rr(c, -w / 2 + 16, -h / 2 + 16, w - 32, hb, [20, 20, 0, 0]); c.fillStyle = col; c.fill();
    if (o.title) { const T = String(o.title).toUpperCase(), fs = fitSize(c, T, Math.round(h * 0.085), w - 80, 800, 'Barlow Condensed'); txt(c, T, 0, -h / 2 + 16 + hb / 2 + 2, fs, { w: 800, fam: 'Barlow Condensed', col: '#fff' }); }
    const ic = iconFn(o.icon), iy = o.text ? -h * 0.05 : h * 0.06;
    ell(c, 0, iy, w * 0.27, w * 0.27); c.fillStyle = shade(col, 1.75); c.fill();
    if (ic) { c.save(); c.translate(0, iy); ic(c, w / 300 * 1.2, col); c.restore(); }
    if (o.text) { const fs0 = Math.round(h * 0.07); const lines = wrap(c, o.text, w - 90, fs0, 900); const fs = lines.length > 3 ? Math.round(fs0 * 0.82) : fs0; const L2 = lines.length > 3 ? wrap(c, o.text, w - 90, fs, 900) : lines; L2.forEach((ln, i) => txt(c, ln, 0, h * 0.27 + (i - (L2.length - 1) / 2) * fs * 1.12, fs, { w: 900, col: pal.ink })); }
  };
  JM.cardBack = (c, w, h, col = pal.rim) => {
    rr(c, -w / 2, -h / 2, w, h, 30); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = shade(col, 0.6); c.stroke();
    c.save(); rr(c, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 18); c.clip(); c.strokeStyle = shade(col, 1.25); c.lineWidth = 4;
    const st = Math.max(30, w / 9); for (let k = -h; k < w + h; k += st) { c.beginPath(); c.moveTo(-w / 2 + k, -h / 2); c.lineTo(-w / 2 + k - h, h / 2); c.stroke(); c.beginPath(); c.moveTo(-w / 2 + k - h, -h / 2); c.lineTo(-w / 2 + k, h / 2); c.stroke(); }
    c.restore(); rr(c, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 18); c.strokeStyle = pal.gold; c.lineWidth = 6; c.stroke();
    ell(c, 0, 0, w * 0.22, w * 0.22); c.fillStyle = pal.gold; c.fill(); c.lineWidth = 6; c.strokeStyle = shade(col, 0.7); c.stroke();
    txt(c, '?', 0, w * 0.01, Math.round(w * 0.3), { w: 900, col: col });
  };
  JM.card = (c, x, y, o = {}) => {
    const t = o.t || 0, t0 = o.t0 == null ? -1 : o.t0; if (t < t0) return;
    const w = o.w || 440, h = o.h || 620, s = o.s || 1, from = o.from || [x + 700, y - 200];
    const u = eo((t - t0) / 0.42), flipT = o.flip == null ? t0 + 0.45 : o.flip, fu = cl((t - flipT) / 0.38);
    let px = lp(from[0], x, u), py = lp(from[1], y, u), rot = (o.rot || 0) + (1 - u) * 25, lift = Math.sin(u * Math.PI) * 60 + (fu > 0 && fu < 1 ? Math.sin(fu * Math.PI) * 120 : 0);
    if (o.out != null && t > o.out) { const v = eio((t - o.out) / 0.45); px = lp(px, (o.outTo || [x - 900, y - 300])[0], v); py = lp(py, (o.outTo || [x - 900, y - 300])[1], v); rot += v * -30; lift += Math.sin(v * Math.PI) * 80; if (v >= 1) return; }
    const flat = o.upright ? 0 : 1;
    c.save(); c.globalAlpha = 0.28 / (1 + lift / 200); c.translate(px + 14, py + 20); c.rotate(rot * D); rr(c, -w / 2 * s, -h / 2 * s * (flat ? 1 : 0.2), w * s, h * s * (flat ? 1 : 0.2), 30); c.fillStyle = '#1e0f05'; c.filter = 'blur(6px)'; c.fill(); c.filter = 'none'; c.restore();
    c.save(); c.translate(px, py - lift); if (o.upright) c.scale(1, 1 / TILT); c.rotate(rot * D); const sx = Math.cos(fu * Math.PI); c.scale(s * Math.abs(sx) * (1 + Math.sin(fu * Math.PI) * 0.08), s * (1 + Math.sin(fu * Math.PI) * 0.08));
    if (sx > 0) JM.cardBack(c, w, h, o.back || pal.rim); else JM.cardFace(c, w, h, o);
    c.restore();
  };
  JM.deck = (c, x, y, o = {}) => { const n = o.n || 12, w = o.w || 300, h = o.h || 420, col = o.col || pal.rim; c.save(); c.translate(x, y); c.rotate((o.rot || 0) * D);
    c.save(); c.globalAlpha = 0.3; rr(c, -w / 2 + 12, -h / 2 + 18, w, h, 24); c.fillStyle = '#1e0f05'; c.filter = 'blur(6px)'; c.fill(); c.filter = 'none'; c.restore();
    for (let i = 0; i < n; i++) { rr(c, -w / 2, -h / 2 - i * 2.4 + n * 1.2, w, h, 24); c.fillStyle = i % 2 ? '#f3ead6' : '#e7dcc4'; c.fill(); }
    c.translate(0, -n * 1.2); JM.cardBack(c, w, h, col); c.restore(); };
  JM.coins = (c, x, y, o = {}) => {
    const s = o.s || 1, t = o.t || 0, times = o.times || [], n = o.n != null ? o.n : times.filter(q => t >= q).length;
    c.save(); c.globalAlpha = 0.3; ell(c, x + 6, y + 8, 64 * s, 30 * s); c.fillStyle = '#1e0f05'; c.fill(); c.restore();
    JM.up(c, x, y, () => { c.scale(s, s);
      for (let i = 0; i < n; i++) { const tt = times[i], dt = tt == null ? 9 : t - tt, drop = dt < 0.25 ? (1 - eo(dt / 0.25)) * 260 : 0, b = dt >= 0.25 && dt < 0.6 ? ring(dt - 0.25, 4, 10) * 6 : 0, wob = (hs(i * 3.1) - 0.5) * 8;
        const yy = -i * 16 - drop - b; c.fillStyle = '#b8811c'; ell(c, wob, yy, 56, 22); c.fill(); c.fillRect(wob - 56, yy - 14, 112, 14); ell(c, wob, yy - 14, 56, 22); const g = c.createLinearGradient(-56, 0, 56, 0); g.addColorStop(0, '#ffe08a'); g.addColorStop(0.5, '#f5bd32'); g.addColorStop(1, '#d4921e'); c.fillStyle = g; c.fill();
        ell(c, wob, yy - 14, 40, 15); c.lineWidth = 3; c.strokeStyle = 'rgba(160,100,10,0.6)'; c.stroke(); c.font = JM.font(22, 900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(160,100,10,0.75)'; c.save(); c.translate(wob, yy - 14); c.scale(1, 0.42); c.fillText('$', 0, 2); c.restore(); }
      if (n > 0) { const sp = (t * 1.3) % 1; c.save(); c.globalAlpha = Math.sin(sp * Math.PI); c.translate(-30, -(n - 1) * 16 - 26); c.rotate(sp); starPath(c, 0, 0, 14, 4, 0.3); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    });
  };
  JM.chip = (c, x, y, o = {}) => { const t = o.t || 0, t0 = o.t0 == null ? -1 : o.t0; if (t < t0) return; const s = (o.s || 1) * (t0 < 0 ? 1 : spr(t - t0, 2.6, 0.45)), col = o.col || pal.red;
    c.save(); c.globalAlpha = 0.3; ell(c, x + 6, y + 8, 64 * s, 32 * s); c.fillStyle = '#1e0f05'; c.fill(); c.restore();
    JM.up(c, x, y, () => { c.scale(s, s); ell(c, 0, 0, 64, 26); c.fillStyle = shade(col, 0.6); c.fill(); c.fillRect(-64, -16, 128, 16); ell(c, 0, -16, 64, 26); c.fillStyle = col; c.fill();
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.save(); c.translate(Math.cos(a) * 54, -16 + Math.sin(a) * 22); c.rotate(a); c.fillStyle = '#fff'; c.fillRect(-5, -4, 10, 8); c.restore(); }
      ell(c, 0, -16, 42, 17); c.fillStyle = shade(col, 1.25); c.fill(); c.save(); c.translate(0, -16); c.scale(1, 0.42); if (o.icon && JM.icon[o.icon]) JM.icon[o.icon](c, 0.5, '#fff'); else txt(c, o.txt || '', 0, 2, 50, { w: 900, fam: 'Anton', col: '#fff' }); c.restore(); }); };
  JM.hourglass = (c, x, y, o = {}) => { const t = o.t || 0, t0 = o.t0 || 0, s = o.s || 1, col = o.col || pal.woodD; const fl = cl((t - t0) / 0.5), rot = eob(fl) * 180, sand = cl((t - t0 - 0.5) / 3);
    c.save(); c.globalAlpha = 0.3; ell(c, x + 6, y + 8, 70 * s, 30 * s); c.fillStyle = '#1e0f05'; c.fill(); c.restore();
    JM.up(c, x, y, () => { c.scale(s, s); c.translate(0, -110); c.rotate(rot * D);
      const top = fl < 1 ? 1 - 0 : 1 - sand, bot = fl < 1 ? 0 : sand; const up = rot > 90 ? -1 : 1;
      rr(c, -78, -112, 156, 22, 8); c.fillStyle = col; c.fill(); rr(c, -78, 90, 156, 22, 8); c.fill(); c.fillStyle = shade(col, 0.8); c.fillRect(-70, -92, 10, 182); c.fillRect(60, -92, 10, 182);
      c.beginPath(); c.moveTo(-54, -90); c.lineTo(54, -90); c.quadraticCurveTo(50, -20, 8, 0); c.quadraticCurveTo(50, 20, 54, 90); c.lineTo(-54, 90); c.quadraticCurveTo(-50, 20, -8, 0); c.quadraticCurveTo(-50, -20, -54, -90); c.closePath(); c.fillStyle = 'rgba(220,240,255,0.55)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(90,120,140,0.7)'; c.stroke();
      c.fillStyle = '#f2b632'; const A = up > 0 ? top : bot, Bq = up > 0 ? bot : top;
      if (A > 0.02) { c.beginPath(); const hy = -88 + (1 - A) * 80; c.moveTo(-44 * A - 8, hy); c.lineTo(44 * A + 8, hy); c.lineTo(6, -6); c.lineTo(-6, -6); c.closePath(); c.fill(); }
      if (Bq > 0.02) { c.beginPath(); c.moveTo(-50, 88); c.quadraticCurveTo(0, 88 - Bq * 140, 50, 88); c.closePath(); c.fill(); }
      if (fl >= 1 && sand < 1) { c.fillRect(-2, 0, 4, 86); } }); };

  // ═════════════ MARKS ═════════════
  JM.pop = (c, str, x, y, o = {}) => { const t = o.t || 0, t0 = o.t0 || 0, d = t - t0, life = o.life || 1.2; if (d < 0 || d > life) return;
    const a = d > life - 0.25 ? (life - d) / 0.25 : 1, s = spr(d, 3, 0.4), size = o.size || 64, col = o.col || pal.green;
    JM.up(c, x, y, () => { c.globalAlpha = a; c.translate(0, -150 - eo(d / life) * 90); c.scale(s, s); c.rotate((o.rot || -4) * D);
      c.font = JM.font(size, 400, 'Anton'); const w = c.measureText(str).width + size * 0.8, h = size * 1.35;
      rr(c, -w / 2 + 6, -h / 2 + 8, w, h, h / 2); c.fillStyle = 'rgba(30,15,5,0.35)'; c.fill(); rr(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
      txt(c, str, 0, 3, size, { w: 400, fam: 'Anton', col: '#fff' }); }); };
  JM.stamp = (c, str, x, y, o = {}) => { const t = o.t || 0, t0 = o.t0 || 0, d = t - t0; if (d < 0) return; const size = o.size || 90, col = o.col || pal.red;
    const s = d < 0.12 ? lp(2.2, 1, eo(d / 0.12)) : 1 + ring(d - 0.12, 4, 9) * 0.05, a = d < 0.12 ? d / 0.12 : 1;
    JM.up(c, x, y, () => { c.globalAlpha = a; c.rotate((o.rot == null ? -10 : o.rot) * D); c.scale(s, s); c.font = JM.font(size, 400, 'Anton'); const w = c.measureText(str).width + size * 0.7, h = size * 1.4;
      rr(c, -w / 2, -h / 2, w, h, 16); c.lineWidth = 10; c.strokeStyle = col; c.stroke(); rr(c, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 10); c.lineWidth = 3; c.stroke(); txt(c, str, 0, 4, size, { w: 400, fam: 'Anton', col });
      c.globalCompositeOperation = 'destination-out'; const R = JM.rng(str.length * 7 + 3); for (let k = 0; k < 40; k++) { ell(c, (R() - 0.5) * w, (R() - 0.5) * h, 2 + R() * 5, 1 + R() * 3); c.fill(); } }); };
  JM.arrow = (c, x0, y0, x1, y1, o = {}) => { const t = o.t || 0, u = eo((t - (o.t0 || 0)) / (o.dur || 0.4)); if (u <= 0) return; const col = o.col || pal.red, w = o.w || 22, bend = o.bend || 0;
    const mx = (x0 + x1) / 2 - (y1 - y0) / Math.hypot(x1 - x0, y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) / Math.hypot(x1 - x0, y1 - y0) * bend;
    const Q = k => [(1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * mx + k * k * x1, (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * my + k * k * y1];
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [lw, cc] of [[w + 12, '#ffffff'], [w, col]]) { c.beginPath(); for (let k = 0; k <= 30; k++) { const [px, py] = Q(k / 30 * u * 0.94); k ? c.lineTo(px, py) : c.moveTo(px, py); } c.lineWidth = lw; c.strokeStyle = cc; c.stroke(); }
    const [ax, ay] = Q(u), [bx, by] = Q(Math.max(0, u - 0.06)), a = Math.atan2(ay - by, ax - bx); c.translate(ax, ay); c.rotate(a);
    for (const [g, cc] of [[10, '#ffffff'], [0, col]]) { c.beginPath(); c.moveTo(w * 1.6 + g, 0); c.lineTo(-w * 0.9 - g * 0.6, -w * 1.5 - g); c.lineTo(-w * 0.9 - g * 0.6, w * 1.5 + g); c.closePath(); c.fillStyle = cc; c.fill(); } c.restore(); };
  JM.confetti = (c, t, t0, o = {}) => { const d = t - t0; if (d < 0 || d > 2.6) return; const n = o.n || 70, R = JM.rng(o.seed || 9); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < n; i++) { const vx = (R() - 0.5) * 1500, vy = -900 - R() * 900, x = 540 + vx * d, y = (o.y || 1000) + vy * d + 1500 * d * d, col = JM.tileCols[i % 8], sp = R() * 12;
      if (y > 2000) continue; c.save(); c.globalAlpha = cl((2.6 - d) / 0.6); c.translate(x, y); c.rotate(sp * d); c.scale(1, Math.cos(sp * d * 2)); c.fillStyle = col; c.fillRect(-10, -6, 20, 12); c.restore(); }
    c.restore(); };

  // ═════════════ ICONS (flat, centred, ~100 px at s = 1) ═════════════
  const I = JM.icon = {};
  const ip = (c, s, col, fn) => { c.save(); c.scale(s, s); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 12; c.lineCap = 'round'; c.lineJoin = 'round'; fn(); c.restore(); };
  I.star = (c, s = 1, col = '#fff') => ip(c, s, col, () => { starPath(c, 0, 4, 52); c.fill(); });
  I.coin = (c, s = 1, col = '#fff') => ip(c, s, col, () => { ell(c, 0, 0, 44, 44); c.lineWidth = 10; c.stroke(); txt(c, '$', 0, 3, 56, { w: 900, col }); });
  I.heart = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-70, -5, -40, -60, 0, -26); c.bezierCurveTo(40, -60, 70, -5, 0, 40); c.fill(); });
  I.bolt = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(12, -50); c.lineTo(-30, 8); c.lineTo(-2, 8); c.lineTo(-12, 50); c.lineTo(30, -8); c.lineTo(2, -8); c.closePath(); c.fill(); });
  I.fwd = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(-40, 0); c.lineTo(30, 0); c.stroke(); c.beginPath(); c.moveTo(10, -26); c.lineTo(40, 0); c.lineTo(10, 26); c.stroke(); });
  I.back = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(40, 0); c.lineTo(-30, 0); c.stroke(); c.beginPath(); c.moveTo(-10, -26); c.lineTo(-40, 0); c.lineTo(-10, 26); c.stroke(); });
  I.question = (c, s = 1, col = '#fff') => ip(c, s, col, () => { txt(c, '?', 0, 4, 100, { w: 900, col }); });
  I.clock = (c, s = 1, col = '#fff') => ip(c, s, col, () => { ell(c, 0, 0, 44, 44); c.lineWidth = 10; c.stroke(); c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 0); c.lineTo(18, 12); c.stroke(); });
  I.home = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(-46, -4); c.lineTo(0, -44); c.lineTo(46, -4); c.lineTo(34, -4); c.lineTo(34, 40); c.lineTo(10, 40); c.lineTo(10, 14); c.lineTo(-10, 14); c.lineTo(-10, 40); c.lineTo(-34, 40); c.lineTo(-34, -4); c.closePath(); c.fill(); });
  I.trophy = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(-34, -44); c.lineTo(34, -44); c.quadraticCurveTo(34, 10, 0, 16); c.quadraticCurveTo(-34, 10, -34, -44); c.fill(); c.lineWidth = 9; c.beginPath(); c.arc(-34, -24, 16, 0.5 * Math.PI, 1.5 * Math.PI); c.stroke(); c.beginPath(); c.arc(34, -24, 16, 1.5 * Math.PI, 0.5 * Math.PI); c.stroke(); c.fillRect(-7, 14, 14, 18); rr(c, -28, 30, 56, 14, 4); c.fill(); });
  I.flag = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.lineWidth = 9; c.beginPath(); c.moveTo(-30, 46); c.lineTo(-30, -46); c.stroke(); c.beginPath(); c.moveTo(-30, -44); c.quadraticCurveTo(0, -56, 10, -36); c.quadraticCurveTo(24, -18, 44, -30); c.lineTo(44, 4); c.quadraticCurveTo(22, 16, 10, -2); c.quadraticCurveTo(0, -20, -30, -8); c.closePath(); c.fill(); });
  I.moon = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.arc(0, 0, 44, 0.3 * Math.PI, 1.7 * Math.PI); c.arc(-18, -12, 34, 1.55 * Math.PI, 0.45 * Math.PI, true); c.closePath(); c.fill(); });
  I.cup = (c, s = 1, col = '#fff') => ip(c, s, col, () => { rr(c, -36, -30, 58, 64, 12); c.fill(); c.lineWidth = 9; c.beginPath(); c.arc(26, 0, 16, -0.5 * Math.PI, 0.5 * Math.PI); c.stroke(); c.lineWidth = 6; for (const dx of [-20, 0]) { c.beginPath(); c.moveTo(dx, -40); c.quadraticCurveTo(dx + 8, -50, dx, -60); c.stroke(); } });
  I.phone = (c, s = 1, col = '#fff') => ip(c, s, col, () => { rr(c, -26, -46, 52, 92, 12); c.lineWidth = 9; c.stroke(); ell(c, 0, 32, 5, 5); c.fill(); });
  I.card = (c, s = 1, col = '#fff') => ip(c, s, col, () => { rr(c, -50, -32, 100, 64, 10); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(-50, -16, 100, 12); rr(c, -38, 10, 26, 12, 3); c.fill(); c.globalCompositeOperation = 'source-over'; });
  I.cart = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.lineWidth = 9; c.beginPath(); c.moveTo(-50, -36); c.lineTo(-34, -36); c.lineTo(-22, 16); c.lineTo(34, 16); c.lineTo(44, -20); c.lineTo(-28, -20); c.stroke(); ell(c, -16, 34, 8, 8); c.fill(); ell(c, 28, 34, 8, 8); c.fill(); });
  I.gift = (c, s = 1, col = '#fff') => ip(c, s, col, () => { rr(c, -40, -14, 80, 56, 6); c.fill(); rr(c, -46, -30, 92, 18, 5); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(-6, -30, 12, 72); c.globalCompositeOperation = 'source-over'; c.lineWidth = 7; c.beginPath(); c.ellipse(-14, -38, 14, 8, 0.4, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(14, -38, 14, 8, -0.4, 0, TAU); c.stroke(); });
  I.book = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(-26, -42, -50, -34); c.lineTo(-50, 34); c.quadraticCurveTo(-26, 26, 0, 38); c.quadraticCurveTo(26, 26, 50, 34); c.lineTo(50, -34); c.quadraticCurveTo(26, -42, 0, -30); c.closePath(); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(-3, -30, 6, 66); c.globalCompositeOperation = 'source-over'; });
  I.dumbbell = (c, s = 1, col = '#fff') => ip(c, s, col, () => { rr(c, -50, -24, 16, 48, 5); c.fill(); rr(c, 34, -24, 16, 48, 5); c.fill(); rr(c, -36, -16, 12, 32, 4); c.fill(); rr(c, 24, -16, 12, 32, 4); c.fill(); c.fillRect(-26, -5, 52, 10); });
  I.leaf = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(-36, 40); c.quadraticCurveTo(-46, -36, 40, -44); c.quadraticCurveTo(40, 34, -36, 40); c.fill(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 6; c.beginPath(); c.moveTo(-30, 34); c.quadraticCurveTo(0, 0, 28, -32); c.stroke(); c.globalCompositeOperation = 'source-over'; });
  I.x = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.lineWidth = 16; c.beginPath(); c.moveTo(-34, -34); c.lineTo(34, 34); c.moveTo(34, -34); c.lineTo(-34, 34); c.stroke(); });
  I.check = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.lineWidth = 16; c.beginPath(); c.moveTo(-38, 2); c.lineTo(-10, 30); c.lineTo(40, -30); c.stroke(); });
  I.play = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(-26, -40); c.lineTo(42, 0); c.lineTo(-26, 40); c.closePath(); c.fill(); });
  I.lock = (c, s = 1, col = '#fff') => ip(c, s, col, () => { rr(c, -38, -6, 76, 54, 10); c.fill(); c.lineWidth = 11; c.beginPath(); c.arc(0, -10, 24, Math.PI, 0); c.lineTo(24, -6); c.moveTo(-24, -6); c.lineTo(-24, -10); c.stroke(); });
  I.sun = (c, s = 1, col = '#fff') => ip(c, s, col, () => { ell(c, 0, 0, 24, 24); c.fill(); c.lineWidth = 8; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineTo(Math.cos(a) * 48, Math.sin(a) * 48); c.stroke(); } });
  I.drop = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(0, -48); c.bezierCurveTo(10, -28, 38, 0, 38, 16); c.arc(0, 16, 38, 0, Math.PI); c.bezierCurveTo(-38, 0, -10, -28, 0, -48); c.fill(); });
  I.fire = (c, s = 1, col = '#fff') => ip(c, s, col, () => { c.beginPath(); c.moveTo(0, 46); c.bezierCurveTo(-46, 40, -40, -6, -14, -24); c.quadraticCurveTo(-10, -2, 0, 0); c.quadraticCurveTo(-6, -30, 14, -48); c.quadraticCurveTo(16, -18, 30, -6); c.bezierCurveTo(48, 14, 34, 44, 0, 46); c.fill(); });
  I.zzz = (c, s = 1, col = '#fff') => ip(c, s, col, () => { txt(c, 'Z', -14, 14, 64, { w: 900, col }); txt(c, 'z', 22, -16, 42, { w: 900, col }); });
  I.pause = (c, s = 1, col = '#fff') => ip(c, s, col, () => { rr(c, -30, -38, 20, 76, 6); c.fill(); rr(c, 10, -38, 20, 76, 6); c.fill(); });
  I.die = (c, s = 1, col = '#fff') => ip(c, s, col, () => { rr(c, -40, -40, 80, 80, 16); c.lineWidth = 9; c.stroke(); for (const [x, y] of [[-18, -18], [18, 18], [0, 0], [18, -18], [-18, 18]]) { ell(c, x, y, 7, 7); c.fill(); } });
  JM.iconNames = Object.keys(I);

  // ═════════════ TRANSITION: a giant card sweeps across ═════════════
  JM.sweeps = (c, t, cuts) => {
    const list = cuts || (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []);
    for (const t0 of list) { const d = t - t0; if (Math.abs(d) > 0.3) continue; const u = d / 0.3;
      const x = 540 - u * 1560, y = 960 + u * 120, rot = -8 + u * 6;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.rotate(rot * D);
      c.save(); c.globalAlpha = 0.35; rr(c, -660 + 30, -1140 + 40, 1320, 2280, 70); c.fillStyle = '#1e0f05'; c.filter = 'blur(20px)'; c.fill(); c.filter = 'none'; c.restore();
      JM.cardBack(c, 1320, 2280, pal.rim); c.restore(); }
  };

  // ═════════════ CAPTIONS: a score-card plate ═════════════
  JM.capEm = JM.capEm || {}; JM.capNoEm = JM.capNoEm || {}; JM.capBreak = JM.capBreak || {};
  const CAPS = JM.capStyle = { y: 128, size: 62, maxW: 880, lead: 0.26, maxWords: 6, ink: pal.ink, plate: '#fff8ea', emScale: 1.12 };
  const MC = document.createElement('canvas').getContext('2d');
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const capW = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w, (typeof REEL !== 'undefined' && REEL.language) || 'pt') : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []).concat(JM.cuts || []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || JM.capBreak[i] || cur.length >= CAPS.maxWords) { groups.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
    for (let k = 1; k < groups.length; k++) if (groups[k].length === 1 && groups[k - 1].length > 3 && seg(groups[k][0]) === seg(groups[k - 1][0]) && !/[.,!?;:…—]["'”’)]*$/.test(ws[groups[k - 1][groups[k - 1].length - 1]].w)) groups[k].unshift(groups[k - 1].pop());
    const out = groups.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => JM.capEm[i]);
      if (!em.length && !JM.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], seg: sg, show: Math.max(segStart, ws[i0].s - CAPS.lead), em, col: JM.tileCols[[0, 5, 3, 6, 1, 4, 7, 2][n % 8]] };
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = CAPS.size; const gap = fs * 0.3;
      const W_ = (i, f) => { const em = p.em.includes(i), s = capW(ws[i].w); if (em) { const sz = f * CAPS.emScale; MC.font = JM.font(sz, 800, 'Barlow Condensed'); return MC.measureText(s.toUpperCase()).width + sz * 0.62 + gap; } MC.font = JM.font(f, 900); return MC.measureText(s).width + gap; };
      const fit = f => { const wd = p.ix.map(i => W_(i, f)), tot = wd.reduce((a, b) => a + b, 0);
        if (tot <= CAPS.maxW) return [[p.ix.slice()], tot];
        let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0), b = wd.slice(k).reduce((x, y) => x + y, 0); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } }
        return [[p.ix.slice(0, bk), p.ix.slice(bk)], bw]; };
      let [rows, mw] = fit(fs); if (mw > CAPS.maxW) { fs = Math.floor(fs * CAPS.maxW / mw); [rows, mw] = fit(fs); }
      p.fs = fs; p.rows = rows; p.pos = {}; const lh = fs * 1.42; p.pw = mw + 70; p.ph = rows.length * lh + 50;
      p.x0 = 540 - p.pw / 2; p.right = {};
      rows.forEach((R, ri) => { const wd = R.map(i => W_(i, fs)); let x = p.x0 + 38; R.forEach((i, k) => { p.pos[i] = [x + (wd[k] - gap) / 2, CAPS.y + 25 + lh * (ri + 0.5)]; p.right[i] = x + wd[k] - gap + 38; p.row = p.row || {}; p.row[i] = ri; x += wd[k]; }); }); p.lh = lh;
    });
    return out;
  }
  JM.phrases = () => (PH || (PH = buildPhrases()));
  JM.capHide = JM.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.25; });
  JM.captions = (c, t) => {
    if (JM.capHide(t)) return;
    const ph = JM.phrases(), ws = WORDS, p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const din = p.show <= 0.001 ? 1 : spr(t - p.show, 2.8, 0.5), dout = cl((p.end - t) / 0.12);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const cx = 540, cy = CAPS.y + p.ph / 2, rot = (hs(p.n * 5.3) - 0.5) * 2.4;
    c.translate(cx, cy); c.rotate(rot * D); c.scale(0.6 + 0.4 * din, 0.6 + 0.4 * din); c.globalAlpha = cl(din * 1.6) * dout; c.translate(-cx, -cy);
    const x0 = p.x0, y0 = CAPS.y;
    let vis = x0 + 200; for (const i of p.ix) { const ta = Math.max(p.show, ws[i].s - CAPS.lead); if (t >= ta || p.show <= 0.001) vis = Math.max(vis, x0 + (p.right[i] - x0) * (p.show <= 0.001 ? 1 : lp(0.6, 1, eo((t - ta) / 0.16)))); }
    const pw = Math.min(p.pw, vis - x0); let nr = 1; for (const i of p.ix) { const ta = Math.max(p.show, ws[i].s - CAPS.lead); if ((t >= ta || p.show <= 0.001) && p.row[i] > 0) nr = 2; } const phh = p.rows.length > 1 && nr < 2 ? p.ph - p.lh : p.ph;
    rr(c, x0 + 8, y0 + 12, pw, phh, 26); c.fillStyle = 'rgba(30,14,4,0.38)'; c.fill();
    rr(c, x0, y0, pw, phh, 26); c.fillStyle = CAPS.plate; c.fill(); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
    c.save(); rr(c, x0, y0, pw, phh, 26); c.clip(); c.fillStyle = p.col; c.fillRect(x0, y0, 22, phh); c.restore();
    for (const i of p.ix) {
      const ta = Math.max(p.show, ws[i].s - CAPS.lead); if (t < ta && p.show > 0.001) continue;
      const em = p.em.includes(i), [x, y] = p.pos[i], d = p.show <= 0.001 ? 9 : t - ta, u = eo(d / 0.14), s = capW(ws[i].w);
      c.save(); c.globalAlpha *= cl(d / 0.08); c.translate(x, y + (1 - u) * 16);
      if (em) { const sz = p.fs * CAPS.emScale; c.font = JM.font(sz, 800, 'Barlow Condensed'); const w = c.measureText(s.toUpperCase()).width + sz * 0.5, h = sz * 1.12, sp = spr(d, 3, 0.4);
        c.rotate((-3 + ring(d, 4, 7) * 5) * D); c.scale(sp, sp);
        rr(c, -w / 2, -h / 2 + 8, w, h, 14); c.fillStyle = shade(p.col, 0.6); c.fill(); rr(c, -w / 2, -h / 2, w, h, 14); c.fillStyle = p.col; c.fill();
        rr(c, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 9); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.stroke();
        txt(c, s.toUpperCase(), 0, 3, sz, { w: 800, fam: 'Barlow Condensed', col: '#fff' }); }
      else txt(c, s, 0, 2, p.fs, { w: 900, col: CAPS.ink });
      c.restore();
    }
    c.restore();
  };
})();
