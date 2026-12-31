/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ cm_kit.js · format "casa-munecas" · DOLLHOUSE CROSS-SECTION kit (window.CM) ═══════════════════════
// A wooden dollhouse opened at the front: three floors of two rooms plus an attic, each with wallpaper, floor, depth walls,
// a lamp that lights up and furniture; wooden peg dolls hop from place to place as if moved by a hand; the camera travels from
// room to room. Pure functions of t. Draw on K in SCREEN space from back(); captions from top() with CM.captions(K, t).
// reel.json: "captions": false, "presenter": false, "chrome": false.
//
// ── FONTS ── Nunito 900/800 (labels, captions), Playfair Display 800 italic (signs). CM.font(size, w, fam)
//
// ── HOUSE (world space = screen space when the camera is at rest) ──
//    CM.house(K, t, o)                the whole house + the nursery behind it. o: { rooms: { id: room }, roof, wood, bg, night }
//        room ids: 'L0' 'R0' (ground floor, left/right) · 'L1' 'R1' · 'L2' 'R2' · 'A' (attic). A room:
//        { wall: 'stripes'|'dots'|'flowers'|'check'|'plain'|'tiles', col: '#hex', col2, floor: 'wood'|'tiles'|'carpet'|'check',
//          floorCol, lit: 0..1 | t => 0..1 (lamp glow; unlit rooms sit in shade), lamp: 'ceiling'|'none', label: 'COZINHA',
//          draw(K, r, t) your furniture + dolls (r = room rect, see CM.room) }
//    CM.room(id) → { x, y, w, h, floorY (front edge of the floor), backY (back edge), cx, cy, inset } the room's interior rect
//    CM.view(id, z) → [cx, cy, z] a framing that fills the screen with that room (z ≈ 2.2); CM.view('all') = whole house
//    CM.cam(K, t, keys, fn)           keys [[t, cx, cy, z, dur?], ...] (use CM.view): springy dolly between framings (or an eased
//                                     move over dur s), plus a gentle handheld drift (CM.drift = 0 turns it off); fn draws inside
//    CM.tour(list) → keys             [[t, 'R0'], [t, 'L1', z, dur], [t, 'all']] → camera keys
//
// ── DOLLS (wooden pegs; x, y = base; ~250 px tall at s = 1, fits a room at s 0.9-1.1) ──
//    CM.doll(K, x, y, s, o)           o: { t, body: '#hex', body2 (stripe/skirt), hair: 'bob'|'bun'|'short'|'curls'|'cap'|'bald'|
//                                     'pigtails', hairCol, skin, expr: 'happy'|'smile'|'wow'|'sad'|'sleep'|'wink', talk 0..1,
//                                     arms: true, wave 0..1, hop (px up), squash, rot (deg), flip }   returns { head, top }
//    CM.hop(t, keys) → { x, y, rot, sq } keys [[t, x, y], ...]: hops (0.38 s arcs) between spots, squash on landing
//    CM.talk(t, i0, i1)               jaw 0..1 from the voice words
//
// ── FURNITURE (front view with a little depth; x, y = floor point under the centre; s = scale) ── CM.f.<name>(K, x, y, s, o)
//    bed sofa armchair table chair lamp shelf fridge stove sink tub shower toilet tv desk plant rug frame clock window stairs
//    crib piano wardrobe   (o: { t, col, on: 0..1 (tv / stove / lamp / shower), open: 0..1 (fridge / wardrobe), ... })
//
// ── MARKS ──
//    CM.badge(K, txt, x, y, o)        round sticker label on a pin (o: { t, t0, col, size })
//    CM.bolt(K, x, y, s, o)           energy bolt that pulses (o: { t, col })      CM.meter(K, x, y, w, v, o) little dial 0..1
//    CM.sparkle(K, x, y, s, t)        twinkle                                      CM.dust(K, r, t)  dust motes in a light beam
//    CM.zzz(K, x, y, s, t) · CM.heart(K, x, y, s, t) · CM.steam(K, x, y, s, t) · CM.notes(K, x, y, s, t)
//    CM.lightsOut(K, t, t0, t1)       the whole frame dims to night between t0 and t1 (o: alpha)
//
// ── CAPTIONS ── CM.captions(K, t) in every scene's top(): the voice on a hand-stitched fabric label at the top, cream cloth
//    with a dashed stitch border; words appear one by one, the key word in red thread with a wavy stitched underline.
//    CM.capStyle = { y: 100, size: 64, maxW: 860 } · CM.capEm / CM.capNoEm / CM.capBreak = { wordIdx: true } · CM.capHide(t)
//
// Seeded randomness only (CM.rng); nothing reads the clock.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const CM = window.CM = {};
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  CM.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ring = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  CM.spr = spr; CM.ring = ring; CM.nz = nz;
  const pal = CM.pal = {
    ink: '#3b2a20', wood: '#c98d55', woodD: '#9a6235', woodL: '#e2b07a', roof: '#c8564a', roofD: '#9d3d33', cream: '#fbf3e2',
    pink: '#f4a7b2', mint: '#a8dcc6', sky: '#a9cfe8', butter: '#f6d77d', lilac: '#c4b0e3', peach: '#f7bf96', sage: '#b9c99a',
    red: '#d9473f', blue: '#4f7fc9', green: '#5fa86b', yellow: '#f2c14e', white: '#fffaf0', grey: '#a89f96', dark: '#2b2230',
    skin: { a: '#f7d5b5', b: '#e8b48c', c: '#c98c62', d: '#8f5d3e' },
  };
  CM.font = (size, weight = 900, fam = 'Nunito') => `${weight} ${size}px ${fam}, Fallback, sans-serif`;
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__cm) {
      const wrapped = function (k, src) {
        if (k === '__cmfonts') return Promise.all(['900 100px Nunito', '800 100px Nunito', 'italic 800 100px "Playfair Display"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__cm = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__cmfonts')) ASSETS.push(['__cmfonts', '']);
  } catch (e) { console.warn('cm_kit fonts: ' + e.message); }

  const ell = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, TAU); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); };
  const ink = (c, fill, lw = 4, col = pal.ink) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (k < 1) { r *= k; g *= k; b *= k; } else { r += (255 - r) * (k - 1); g += (255 - g) * (k - 1); b += (255 - b) * (k - 1); } return `rgb(${r | 0},${g | 0},${b | 0})`; };
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const txt = (c, s, x, y, size, o = {}) => { c.font = CM.font(size, o.w || 900, o.fam); c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.sc || pal.white; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = o.col || pal.ink; c.fillText(s, x, y); };
  CM.ell = ell; CM.rr = rr; CM.ink = ink; CM.shade = shade; CM.poly = poly; CM.text = txt;

  // ═════════════ GEOMETRY ═════════════
  const HX0 = 70, HX1 = 1010, WALL = 26, MID = 540, PART = 22;
  const FLOORS = [[1404, 1780], [1004, 1378], [604, 978]]; // [top, bottom] of each storey's interior
  const APEX = 250;
  CM.room = id => {
    if (id === 'A') return { x: 300, y: 380, w: 480, h: 220, floorY: 598, backY: 560, cx: 540, cy: 500, inset: 30, attic: true };
    const fl = +id[1], [y0, y1] = FLOORS[fl], left = id[0] === 'L';
    const x = left ? HX0 + WALL : MID + PART / 2, w = left ? MID - PART / 2 - (HX0 + WALL) : HX1 - WALL - (MID + PART / 2);
    return { x, y: y0, w, h: y1 - y0, floorY: y1, backY: y1 - 64, cx: x + w / 2, cy: (y0 + y1) / 2, inset: 38 };
  };
  CM.view = (id, z) => {
    if (id === 'all') return [540, 1010, 1];
    const r = CM.room(id), zz = z || (r.attic ? 1.9 : 2.25);
    return [r.cx, r.cy + (r.attic ? -10 : 70 / zz), zz];
  };
  CM.cam = (c, t, keys, fn) => {
    let cx = 540, cy = 1010, z = 1;
    if (keys && keys.length) {
      [, cx, cy, z] = keys[0];
      for (let i = 1; i < keys.length; i++) { const k = keys[i]; if (t < k[0]) break; const u = k[4] ? eio((t - k[0]) / k[4]) : cl(spr(t - k[0], 1.25, 0.82), 0, 1.03); cx = lp(cx, k[1], u); cy = lp(cy, k[2], u); z = Math.exp(lp(Math.log(z), Math.log(k[3]), u)); }
    }
    // handheld drift: the camera never sits dead still (CM.drift = 0 turns it off)
    const dr = CM.drift === undefined ? 1 : CM.drift;
    z *= 1 + dr * 0.022 * Math.sin(t * 0.9); cx += dr * 14 * Math.sin(t * 0.63) / z; cy += dr * 10 * Math.sin(t * 0.81 + 1) / z;
    c.save(); c.translate(540, 1010); c.scale(z, z); c.translate(-cx, -cy); fn(z); c.restore();
  };
  CM.tour = list => list.map(([t, id, z, dur]) => [t, ...CM.view(id, z), dur || 0]);

  // ═════════════ WALLPAPERS + FLOORS ═════════════
  function wallpaper(c, r, kind, col, col2, t) {
    c.fillStyle = col; c.fillRect(r.x, r.y, r.w, r.h);
    const c2 = col2 || shade(col, 0.88);
    c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); c.fillStyle = c2; c.strokeStyle = c2;
    if (kind === 'stripes') { for (let x = r.x; x < r.x + r.w; x += 44) c.fillRect(x, r.y, 18, r.h); }
    else if (kind === 'dots') { for (let y = r.y + 20, k = 0; y < r.y + r.h; y += 40, k++) for (let x = r.x + 16 + (k % 2) * 20; x < r.x + r.w; x += 40) { ell(c, x, y, 6, 6); c.fill(); } }
    else if (kind === 'check') { for (let y = r.y, k = 0; y < r.y + r.h; y += 36, k++) for (let x = r.x + (k % 2) * 36; x < r.x + r.w; x += 72) c.fillRect(x, y, 36, 36); }
    else if (kind === 'tiles') { c.lineWidth = 3; for (let y = r.y; y < r.y + r.h; y += 46) { c.beginPath(); c.moveTo(r.x, y); c.lineTo(r.x + r.w, y); c.stroke(); } for (let x = r.x; x < r.x + r.w; x += 46) { c.beginPath(); c.moveTo(x, r.y); c.lineTo(x, r.y + r.h); c.stroke(); } }
    else if (kind === 'flowers') { for (let y = r.y + 30, k = 0; y < r.y + r.h; y += 70, k++) for (let x = r.x + 30 + (k % 2) * 35; x < r.x + r.w; x += 70) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ell(c, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 7); c.fill(); } ell(c, x, y, 5, 5); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill(); c.fillStyle = c2; } }
    c.restore();
    // a dado rail
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(r.x, r.backY - 120, r.w, 8); c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(r.x, r.backY - 112, r.w, 4);
  }
  function floorPlane(c, r, kind, col) {
    const i = r.inset, pts = [[r.x, r.floorY], [r.x + r.w, r.floorY], [r.x + r.w - i, r.backY], [r.x + i, r.backY]];
    poly(c, pts); c.fillStyle = col; c.fill();
    c.save(); poly(c, pts); c.clip(); c.strokeStyle = 'rgba(59,42,32,0.22)'; c.lineWidth = 3;
    if (kind === 'wood') { for (let k = 1; k < 5; k++) { const y = lp(r.backY, r.floorY, k / 5); c.beginPath(); c.moveTo(r.x, y); c.lineTo(r.x + r.w, y); c.stroke(); for (let j = 0; j < 6; j++) { const x = r.x + ((j + k * 0.5) % 6) * r.w / 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - (r.floorY - r.backY) / 5); c.stroke(); } } }
    else if (kind === 'tiles' || kind === 'check') { for (let k = 0; k < 4; k++) for (let j = 0; j < 10; j++) { if (kind === 'check' && (j + k) % 2) continue; const y0 = lp(r.backY, r.floorY, k / 4), y1 = lp(r.backY, r.floorY, (k + 1) / 4); const xi0 = lp(i, 0, k / 4), xi1 = lp(i, 0, (k + 1) / 4); const ax = q => lp(r.x + xi0, r.x + r.w - xi0, q), bx = q => lp(r.x + xi1, r.x + r.w - xi1, q);
      poly(c, [[ax(j / 10), y0], [ax((j + 1) / 10), y0], [bx((j + 1) / 10), y1], [bx(j / 10), y1]]); if (kind === 'check') { c.fillStyle = 'rgba(59,42,32,0.18)'; c.fill(); } else c.stroke(); } }
    else if (kind === 'carpet') { c.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 40; k++) { const R = CM.rng(k); c.fillRect(r.x + R() * r.w, lp(r.backY, r.floorY, R()), 3, 3); } }
    c.restore();
  }
  function depthWalls(c, r, col) {
    const i = r.inset, top = 26;
    // side walls (darker) + ceiling strip
    poly(c, [[r.x, r.y], [r.x + i, r.y + top], [r.x + i, r.backY], [r.x, r.floorY]]); c.fillStyle = shade(col, 0.8); c.fill();
    poly(c, [[r.x + r.w, r.y], [r.x + r.w - i, r.y + top], [r.x + r.w - i, r.backY], [r.x + r.w, r.floorY]]); c.fillStyle = shade(col, 0.86); c.fill();
    poly(c, [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w - i, r.y + top], [r.x + i, r.y + top]]); c.fillStyle = shade(col, 0.74); c.fill();
    // skirting along the back
    c.fillStyle = pal.white; c.fillRect(r.x + i, r.backY - 14, r.w - 2 * i, 14); c.fillStyle = 'rgba(59,42,32,0.15)'; c.fillRect(r.x + i, r.backY - 2, r.w - 2 * i, 2);
  }
  function lampGlow(c, r, lit, t) {
    // ceiling lamp + warm pool; shade if unlit
    const lx = r.cx, ly = r.y + 26;
    c.strokeStyle = pal.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, r.y); c.lineTo(lx, ly + 30); c.stroke();
    c.beginPath(); c.moveTo(lx - 40, ly + 60); c.quadraticCurveTo(lx, ly + 10, lx + 40, ly + 60); c.closePath(); ink(c, lit > 0.5 ? '#ffe8a8' : '#e9dcc6', 3);
    if (lit > 0.01) {
      const g = c.createRadialGradient(lx, ly + 70, 10, lx, ly + 120, r.w * 0.75); g.addColorStop(0, `rgba(255,236,170,${0.55 * lit})`); g.addColorStop(1, 'rgba(255,236,170,0)');
      c.fillStyle = g; c.fillRect(r.x, r.y, r.w, r.h);
      // light cone
      c.save(); c.globalAlpha = 0.12 * lit; poly(c, [[lx - 34, ly + 60], [lx + 34, ly + 60], [lx + r.w * 0.38, r.floorY], [lx - r.w * 0.38, r.floorY]]); c.fillStyle = '#fff3c4'; c.fill(); c.restore();
      ell(c, lx, ly + 62, 14, 7); c.fillStyle = '#fffbe8'; c.fill();
    }
  }

  // ═════════════ HOUSE ═════════════
  CM.house = (c, t, o = {}) => {
    const rooms = o.rooms || {}, wood = o.wood || pal.wood, night = o.night || 0;
    c.save();
    // nursery behind
    const bg = o.bg || '#f3e3d3';
    c.fillStyle = bg; c.fillRect(-1200, -1200, 3480, 4320);
    c.fillStyle = shade(bg, 0.94); for (let y = -1200; y < 3000; y += 120) for (let x = -1200 + (y / 120 % 2) * 60; x < 2400; x += 120) { ell(c, x, y, 16, 16); c.fill(); }
    c.fillStyle = shade(bg, 0.82); c.fillRect(-1200, 1830, 3480, 2000); c.fillStyle = shade(bg, 0.7); c.fillRect(-1200, 1826, 3480, 10);
    // shadow of the house on the wall + floor
    c.fillStyle = 'rgba(59,42,32,0.18)'; poly(c, [[HX0 + 30, 1830], [HX1 + 50, 1830], [HX1 + 50, 640], [540 + 30, APEX + 40], [HX0 + 30, 640]]); c.fill();
    ell(c, 540, 1840, 560, 40); c.fillStyle = 'rgba(59,42,32,0.2)'; c.fill();
    // base plinth
    rr(c, HX0 - 30, 1780, HX1 - HX0 + 60, 56, 10); ink(c, pal.woodD, 4);
    // outer frame (wood) with grain
    c.beginPath(); c.moveTo(HX0, 1780); c.lineTo(HX0, 604); c.lineTo(HX1, 604); c.lineTo(HX1, 1780); c.closePath(); c.fillStyle = wood; c.fill();
    // rooms
    for (const id of ['L0', 'R0', 'L1', 'R1', 'L2', 'R2']) {
      const r = CM.room(id), R = rooms[id] || {};
      const col = R.col || [pal.mint, pal.pink, pal.butter, pal.sky, pal.lilac, pal.peach][['L0', 'R0', 'L1', 'R1', 'L2', 'R2'].indexOf(id)];
      wallpaper(c, r, R.wall || 'stripes', col, R.col2, t);
      depthWalls(c, r, col);
      floorPlane(c, r, R.floor || 'wood', R.floorCol || (R.floor === 'tiles' || R.floor === 'check' ? '#efe9de' : R.floor === 'carpet' ? '#b98fb8' : '#d7a473'));
      const lit = typeof R.lit === 'function' ? R.lit(t) : (R.lit === undefined ? 0.6 : R.lit);
      if (R.label) { c.save(); txt(c, R.label, r.x + r.inset + 14, r.y + 62, 26, { w: 900, col: shade(col, 0.55), align: 'left' }); c.restore(); }
      if (R.lamp !== 'none') lampGlow(c, r, lit, t);
      if (R.draw) { c.save(); c.beginPath(); c.rect(r.x - 4, r.y, r.w + 8, r.h + 4); c.clip(); R.draw(c, r, t); c.restore(); }
      // shade for unlit rooms + night
      const dark = cl((1 - lit) * 0.38 + night * 0.25);
      if (dark > 0.01) { c.fillStyle = `rgba(43,34,48,${dark})`; c.fillRect(r.x, r.y, r.w, r.h); }
    }
    // floors / partitions with cut-wood ends
    for (const [y0] of FLOORS) { rr(c, HX0 - 8, y0 - 26, HX1 - HX0 + 16, 26, 4); ink(c, pal.woodL, 3); c.fillStyle = 'rgba(154,98,53,0.5)'; for (let x = HX0; x < HX1; x += 70) c.fillRect(x, y0 - 18, 40, 3); }
    rr(c, HX0 - 8, 1774, HX1 - HX0 + 16, 22, 4); ink(c, pal.woodL, 3);
    for (const [y0, y1] of FLOORS) { rr(c, MID - PART / 2, y0, PART, y1 - y0, 3); ink(c, pal.woodL, 3); }
    // outer posts
    for (const x of [HX0 - 10, HX1 - WALL + 10]) { rr(c, x, 600, WALL, 1180, 6); ink(c, pal.woodL, 3); c.fillStyle = 'rgba(154,98,53,0.35)'; for (let y = 640; y < 1760; y += 90) c.fillRect(x + 6, y, 3, 50); }
    // attic + roof
    const A = rooms.A || {}, ar = CM.room('A');
    c.save(); poly(c, [[HX0 + 40, 604], [540, APEX + 60], [HX1 - 40, 604]]); c.clip();
    wallpaper(c, { x: 0, y: 0, w: 1080, h: 610, backY: 600 }, A.wall || 'plain', A.col || '#efd9b7', A.col2, t);
    floorPlane(c, { x: HX0 + 40, w: HX1 - HX0 - 80, floorY: 604, backY: 570, inset: 30 }, 'wood', '#d7a473');
    const litA = typeof A.lit === 'function' ? A.lit(t) : (A.lit === undefined ? 0.5 : A.lit);
    if (A.draw) A.draw(c, ar, t);
    if (litA > 0.01) { const g = c.createRadialGradient(540, 420, 10, 540, 460, 400); g.addColorStop(0, `rgba(255,236,170,${0.5 * litA})`); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 610); }
    const dk = cl((1 - litA) * 0.38 + night * 0.25); if (dk > 0.01) { c.fillStyle = `rgba(43,34,48,${dk})`; c.fillRect(0, 0, 1080, 610); }
    c.restore();
    // roof slabs with shingles
    const roofCol = o.roof || pal.roof;
    for (const sd of [-1, 1]) {
      const ox = sd < 0 ? HX0 - 60 : HX1 + 60, pts = [[540, APEX - 30], [ox, 640], [ox + (sd < 0 ? 46 : -46), 662], [540, APEX + 34]];
      poly(c, pts); ink(c, roofCol, 4);
      c.save(); poly(c, pts); c.clip(); c.strokeStyle = shade(roofCol, 0.8); c.lineWidth = 3;
      for (let k = 0; k < 9; k++) { const u = k / 9; c.beginPath(); c.moveTo(lp(540, ox, u), lp(APEX - 30, 640, u)); c.lineTo(lp(540, ox, u) + (sd < 0 ? 40 : -40), lp(APEX + 34, 662, u) + 10); c.stroke(); for (let j = 0; j < 4; j++) { const v = (j + (k % 2) * 0.5) / 4; ell(c, lp(lp(540, ox, u), lp(540, ox, u) + (sd < 0 ? 40 : -40), v), lp(lp(APEX - 30, 640, u), lp(APEX + 34, 662, u) + 10, v), 6, 4); c.fillStyle = shade(roofCol, 1.12); c.fill(); } }
      c.restore();
    }
    // chimney with smoke
    rr(c, 760, 330, 70, 150, 6); ink(c, pal.roofD, 4); rr(c, 748, 316, 94, 28, 6); ink(c, shade(pal.roofD, 0.85), 4);
    for (let i = 0; i < 4; i++) { const ph = (t * 0.35 + i / 4) % 1; c.save(); c.globalAlpha = 0.7 * (1 - ph); ell(c, 795 + Math.sin(ph * 6 + i) * 18, 300 - ph * 240, 22 + ph * 30, 18 + ph * 24); ink(c, '#ffffff', 0); c.restore(); }
    c.restore();
  };

  // ═════════════ DOLLS ═════════════
  CM.talk = (t, i0 = 0, i1 = 1e9) => {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    for (let i = Math.max(0, i0); i <= Math.min(ws.length - 1, i1); i++) {
      const w = ws[i]; if (t < w.s - 0.02) break; if (t > w.e + 0.02) continue;
      const syl = Math.max(1, (String(w.w).match(/[aeiouáéíóúâêôãõày]+/gi) || []).length), u = cl((t - w.s) / Math.max(0.08, w.e - w.s));
      return 0.3 + 0.7 * Math.abs(Math.sin(u * Math.PI * syl));
    }
    return 0;
  };
  CM.hop = (t, keys) => {
    if (!keys || !keys.length) return { x: 0, y: 0, rot: 0, sq: 1, hop: 0 };
    let x = keys[0][1], y = keys[0][2], hop = 0, rot = 0, sq = 1;
    for (let i = 1; i < keys.length; i++) {
      const [tk, kx, ky] = keys[i]; if (t < tk) break;
      const u = (t - tk) / 0.38;
      if (u < 1) { const e = eio(u); const px = x, py = y; x = lp(px, kx, e); y = lp(py, ky, e); hop = Math.sin(u * Math.PI) * (80 + Math.abs(kx - px) * 0.12); rot = (kx > px ? 1 : -1) * Math.sin(u * Math.PI) * 12; sq = 1 + Math.sin(u * Math.PI) * 0.06; }
      else { x = kx; y = ky; const d = (t - tk - 0.38); sq = 1 - ring(d, 4, 7) * 0.12; }
    }
    return { x, y: y, rot, sq, hop };
  };
  CM.doll = (c, x, y, s = 1, o = {}) => {
    const t = o.t || 0, skin = pal.skin[o.skin] || o.skin || pal.skin.a, body = o.body || pal.red, body2 = o.body2 || shade(body, 0.8);
    const hop = o.hop || 0, sq = o.squash || 1, fl = o.flip ? -1 : 1;
    c.save(); c.translate(x, y);
    ell(c, 0, 0, 52 * s * (1 - hop / 600), 12 * s * (1 - hop / 600)); c.fillStyle = 'rgba(59,42,32,0.25)'; c.fill();
    c.translate(0, -hop); c.scale(s * fl / Math.sqrt(sq), s * sq); c.rotate((o.rot || 0) * D);
    // body: rounded peg
    c.beginPath(); c.moveTo(-44, 0); c.bezierCurveTo(-50, -60, -42, -120, -30, -150); c.lineTo(30, -150); c.bezierCurveTo(42, -120, 50, -60, 44, 0); c.closePath(); ink(c, body, 4);
    c.save(); c.clip(); c.fillStyle = body2; c.fillRect(-60, -50, 120, 14); c.fillRect(-60, -24, 120, 6); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(-28, -150, 12, 150); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(22, -150, 30, 150); c.restore();
    ell(c, 0, -2, 44, 8); c.fillStyle = pal.woodD; c.fill();
    // buttons / collar
    ell(c, 0, -110, 5, 5); c.fillStyle = pal.white; c.fill(); ell(c, 0, -88, 5, 5); c.fill();
    // arms (little pegs)
    if (o.arms !== false) {
      const wv = o.wave ? Math.sin(t * 14) * 25 * o.wave : 0;
      for (const sd of [-1, 1]) { c.save(); c.translate(sd * 36, -136); c.rotate((sd * 18 + (sd > 0 ? -wv - (o.wave ? 120 : 0) : 0)) * D); rr(c, -11, 0, 22, 70, 11); ink(c, body, 4); ell(c, 0, 72, 12, 12); ink(c, skin, 3.5); c.restore(); }
    }
    // head
    const hb = Math.sin(t * 2.2 + x * 0.01) * 2;
    c.translate(0, hb);
    ell(c, 0, -196, 50, 52); ink(c, skin, 4);
    ell(c, -14, -214, 12, 8); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fill();
    // hair
    const hc = o.hairCol || '#5b3a24', hair = o.hair || 'bob';
    c.fillStyle = hc;
    if (hair === 'bob') { c.beginPath(); c.arc(0, -200, 54, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(54, -178); c.quadraticCurveTo(40, -230, 0, -232); c.quadraticCurveTo(-40, -230, -54, -178); c.closePath(); ink(c, hc, 4); }
    else if (hair === 'bun') { ell(c, 0, -258, 22, 20); ink(c, hc, 4); c.beginPath(); c.arc(0, -198, 52, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(0, -222, -50, -212); c.closePath(); ink(c, hc, 4); }
    else if (hair === 'short') { c.beginPath(); c.arc(0, -198, 52, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(20, -218, -10, -214); c.quadraticCurveTo(-40, -212, -52, -200); c.closePath(); ink(c, hc, 4); }
    else if (hair === 'curls') { for (let i = 0; i < 8; i++) { const a = Math.PI * 1.0 + i / 7 * Math.PI; ell(c, Math.cos(a) * 46, -198 + Math.sin(a) * 46, 18, 18); ink(c, hc, 3.5); } }
    else if (hair === 'pigtails') { for (const sd of [-1, 1]) { ell(c, sd * 62, -180, 16, 24); ink(c, hc, 4); } c.beginPath(); c.arc(0, -198, 52, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); ink(c, hc, 4); }
    else if (hair === 'cap') { c.beginPath(); c.arc(0, -206, 52, Math.PI, 0); c.closePath(); ink(c, o.capCol || pal.blue, 4); rr(c, 0, -212, 76, 14, 7); ink(c, o.capCol || pal.blue, 4); }
    // face
    const ex = o.expr || 'smile', talk = cl(o.talk || 0);
    const blink = ((t + hs(Math.floor(t / 3.1 + x)) * 1.3) % 3.1) < 0.12;
    for (const sd of [-1, 1]) {
      if (ex === 'sleep' || blink || (ex === 'wink' && sd > 0)) { c.beginPath(); c.arc(sd * 18, -196, 8, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = 3.5; c.strokeStyle = pal.ink; c.stroke(); }
      else { ell(c, sd * 18, -196, ex === 'wow' ? 8 : 6, ex === 'wow' ? 9 : 7); c.fillStyle = pal.ink; c.fill(); ell(c, sd * 18 + 2, -199, 2, 2); c.fillStyle = '#fff'; c.fill(); }
      ell(c, sd * 30, -178, 9, 6); c.fillStyle = 'rgba(232,110,110,0.45)'; c.fill();
    }
    if (ex === 'wow' || talk > 0.15) { ell(c, 0, -170, 7 + talk * 3, 5 + talk * 7 + (ex === 'wow' ? 4 : 0)); c.fillStyle = '#7a2b2b'; c.fill(); }
    else if (ex === 'sad') { c.beginPath(); c.arc(0, -162, 10, 1.15 * Math.PI, 1.85 * Math.PI); c.lineWidth = 3.5; c.strokeStyle = pal.ink; c.stroke(); }
    else { c.beginPath(); c.arc(0, -178, ex === 'happy' ? 13 : 10, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 3.5; c.strokeStyle = pal.ink; c.stroke(); }
    c.restore();
    return { head: [x, y - (196 - hb) * s - hop], top: [x, y - 260 * s - hop] };
  };

  // ═════════════ FURNITURE ═════════════
  const box = (c, x, y, w, h, d, col, lw = 4) => { // front face x..x+w, y..y+h with a top face of depth d (going up-in)
    poly(c, [[x, y], [x + w, y], [x + w - d * 0.4, y - d], [x + d * 0.4, y - d]]); ink(c, shade(col, 1.12), lw);
    rr(c, x, y, w, h, 6); ink(c, col, lw);
  };
  CM.box = box;
  const F = CM.f = {};
  F.bed = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -150, -190, 24, 190, 8); ink(c, pal.woodD); rr(c, 126, -120, 24, 120, 8); ink(c, pal.woodD); box(c, -140, -100, 280, 60, 40, pal.white); rr(c, -130, -132, 90, 40, 18); ink(c, pal.white); c.beginPath(); c.moveTo(-60, -104); c.quadraticCurveTo(0, -150, 140, -110); c.lineTo(140, -50); c.lineTo(-60, -50); c.closePath(); ink(c, o.col || pal.blue); c.restore(); };
  F.sofa = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); const col = o.col || pal.green; rr(c, -150, -130, 300, 80, 22); ink(c, shade(col, 0.88)); box(c, -150, -70, 300, 50, 26, col); rr(c, -170, -100, 40, 90, 16); ink(c, col); rr(c, 130, -100, 40, 90, 16); ink(c, col); for (const lx of [-130, 120]) { rr(c, lx, -20, 12, 20, 4); ink(c, pal.woodD); } rr(c, -40, -122, 70, 48, 14); ink(c, o.col2 || pal.yellow); c.restore(); };
  F.armchair = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); const col = o.col || pal.red; rr(c, -70, -150, 140, 100, 30); ink(c, shade(col, 0.88)); box(c, -70, -70, 140, 50, 20, col); rr(c, -90, -100, 34, 90, 14); ink(c, col); rr(c, 56, -100, 34, 90, 14); ink(c, col); c.restore(); };
  F.table = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); for (const lx of [-100, 88]) { rr(c, lx, -100, 12, 100, 4); ink(c, pal.woodD); } box(c, -120, -116, 240, 18, 40, o.col || pal.woodL); if (o.cloth) { c.beginPath(); c.moveTo(-124, -118); c.lineTo(124, -118); c.lineTo(112, -70); c.quadraticCurveTo(0, -60, -112, -70); c.closePath(); ink(c, o.cloth); } c.restore(); };
  F.chair = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); rr(c, -40, -150, 12, 150, 4); ink(c, pal.woodD); rr(c, -40, -150, 60, 14, 5); ink(c, o.col || pal.woodL); box(c, -40, -70, 80, 12, 20, o.col || pal.woodL); rr(c, 26, -60, 10, 60, 4); ink(c, pal.woodD); c.restore(); };
  F.lamp = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); const on = o.on === undefined ? 1 : o.on; ell(c, 0, -4, 34, 8); ink(c, pal.ink, 0); rr(c, -4, -200, 8, 196, 4); ink(c, pal.ink, 0); c.beginPath(); c.moveTo(-50, -190); c.lineTo(50, -190); c.lineTo(30, -250); c.lineTo(-30, -250); c.closePath(); ink(c, on > 0.5 ? '#ffe8a8' : (o.col || pal.cream)); if (on > 0.01) { const g = c.createRadialGradient(0, -200, 5, 0, -200, 160); g.addColorStop(0, `rgba(255,236,170,${0.6 * on})`); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(-160, -360, 320, 320); } c.restore(); };
  F.shelf = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -80, -260, 160, 260, 8); ink(c, pal.woodD); const cols = [pal.red, pal.blue, pal.yellow, pal.green, pal.lilac, pal.peach]; for (let r = 0; r < 3; r++) { rr(c, -72, -250 + r * 84, 144, 76, 4); ink(c, shade(pal.wood, 0.85), 3); for (let i = 0; i < 6; i++) { if ((i + r) % 4 === 3) continue; const h = 50 + ((i * 7 + r * 3) % 4) * 6; rr(c, -66 + i * 22, -176 + r * 84 - h, 18, h, 3); ink(c, cols[(i + r) % 6], 2.5); } } c.restore(); };
  F.fridge = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); const op = cl(o.open || 0); rr(c, -70, -300, 140, 300, 18); ink(c, o.col || '#eef3f4'); c.beginPath(); c.moveTo(-70, -200); c.lineTo(70, -200); c.lineWidth = 4; c.strokeStyle = pal.ink; c.stroke(); rr(c, 46, -280, 10, 60, 5); ink(c, pal.grey, 3); rr(c, 46, -180, 10, 80, 5); ink(c, pal.grey, 3);
    if (op > 0) { rr(c, -64, -194, 128, 188, 10); ink(c, '#fffbe6', 3); c.fillStyle = 'rgba(255,248,200,0.6)'; c.fill(); for (let i = 0; i < 3; i++) { rr(c, -50 + i * 36, -90, 26, 40, 6); ink(c, [pal.red, pal.green, pal.yellow][i], 3); } c.save(); c.translate(70, -100); c.scale(1 - op * 0.8, 1); rr(c, 0, -100, -140 * (1 - op * 0.2), 200, 10); ink(c, '#e4ecee'); c.restore(); }
    if (o.t !== undefined) { const p = 0.5 + 0.5 * Math.sin(o.t * 6); ell(c, -40, -250, 10, 10); c.fillStyle = `rgba(95,168,107,${0.4 + 0.6 * p})`; c.fill(); } c.restore(); };
  F.stove = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -80, -150, 160, 150, 30, o.col || '#f0ece4'); rr(c, -60, -110, 120, 80, 8); ink(c, pal.dark, 3); for (const bx of [-40, 40]) { ell(c, bx, -164, 26, 7); ink(c, pal.dark, 3); if (o.on) { ell(c, bx, -168, 20, 5); c.fillStyle = `rgba(80,140,255,${0.5 + 0.5 * Math.sin((o.t || 0) * 20 + bx)})`; c.fill(); } } c.restore(); };
  F.sink = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -70, -120, 140, 120, 26, o.col || '#f3efe7'); ell(c, 0, -134, 50, 10); ink(c, '#cfe6f0', 3); rr(c, -4, -180, 8, 44, 4); ink(c, pal.grey, 3); rr(c, -4, -184, 30, 8, 4); ink(c, pal.grey, 3); c.restore(); };
  F.tub = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-150, -110); c.lineTo(150, -110); c.quadraticCurveTo(150, -10, 100, -10); c.lineTo(-100, -10); c.quadraticCurveTo(-150, -10, -150, -110); c.closePath(); ink(c, '#fbfbfb'); for (const lx of [-110, 100]) { ell(c, lx, -4, 12, 10); ink(c, pal.yellow, 3); }
    if (o.bubbles) for (let i = 0; i < 9; i++) { const R = CM.rng(i + 3); ell(c, -130 + R() * 260, -116 - R() * 30 + Math.sin((o.t || 0) * 3 + i) * 4, 14 + R() * 12, 14 + R() * 12); ink(c, 'rgba(255,255,255,0.9)', 2.5); } c.restore(); };
  F.shower = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -6, -330, 12, 330, 4); ink(c, pal.grey, 3); rr(c, -6, -330, 80, 12, 6); ink(c, pal.grey, 3); c.beginPath(); c.moveTo(56, -318); c.lineTo(100, -318); c.lineTo(110, -296); c.lineTo(46, -296); c.closePath(); ink(c, pal.grey, 3);
    const on = cl(o.on || 0); if (on > 0) { c.strokeStyle = 'rgba(90,160,225,0.95)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const ph = ((o.t || 0) * 2.6 + hs(i) ) % 1, lx = 50 + (i % 7) * 9 + ph * (i % 7 - 3) * 6; c.globalAlpha = on * (1 - ph * 0.6); c.beginPath(); c.moveTo(lx, -290 + ph * 260); c.lineTo(lx + (i % 7 - 3) * 1.5, -262 + ph * 260); c.stroke(); } c.globalAlpha = 1; CM.steam(c, 80, -200, 0.8 * on, o.t || 0); } c.restore(); };
  F.toilet = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -40, -170, 80, 70, 10); ink(c, '#fbfbfb'); ell(c, 0, -90, 60, 18); ink(c, '#fbfbfb'); c.beginPath(); c.moveTo(-50, -86); c.quadraticCurveTo(-40, 0, 0, 0); c.quadraticCurveTo(40, 0, 50, -86); ink(c, '#fbfbfb'); c.restore(); };
  F.tv = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -90, -70, 180, 70, 24, pal.woodD); rr(c, -100, -230, 200, 140, 14); ink(c, pal.dark); const on = cl(o.on === undefined ? 1 : o.on);
    rr(c, -86, -218, 172, 116, 8); c.fillStyle = on > 0.5 ? (o.screen || '#7fc6e8') : '#3a3540'; c.fill(); if (on > 0.5) { c.save(); rr(c, -86, -218, 172, 116, 8); c.clip(); const k = Math.floor((o.t || 0) * 1.5) % 3; c.fillStyle = [pal.yellow, pal.pink, pal.green][k]; ell(c, -20 + k * 20, -160, 34, 34); c.fill(); c.restore(); }
    if (o.standby) { ell(c, 80, -98, 6, 6); c.fillStyle = (Math.sin((o.t || 0) * 5) > 0) ? '#ff4040' : '#802020'; c.fill(); } c.restore(); };
  F.desk = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); for (const lx of [-110, 96]) { rr(c, lx, -100, 14, 100, 4); ink(c, pal.woodD); } box(c, -120, -116, 240, 18, 34, pal.woodL); rr(c, -60, -230, 120, 90, 10); ink(c, pal.dark); rr(c, -50, -222, 100, 70, 6); c.fillStyle = o.screen || '#9fd8ff'; c.fill(); rr(c, -10, -140, 20, 26, 4); ink(c, pal.dark); c.restore(); };
  F.plant = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-34, -60); c.lineTo(34, -60); c.lineTo(26, 0); c.lineTo(-26, 0); c.closePath(); ink(c, o.col || pal.roof); const sw = Math.sin((o.t || 0) * 1.5) * 4; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.38; c.save(); c.translate(0, -60); c.rotate(a + Math.PI / 2 + sw * D); ell(c, 0, -50, 18, 50); ink(c, i % 2 ? pal.green : shade(pal.green, 0.85), 3); c.restore(); } c.restore(); };
  F.rug = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); ell(c, 0, -20, 150, 26); ink(c, o.col || pal.lilac, 3); ell(c, 0, -20, 116, 18); c.lineWidth = 3; c.setLineDash([8, 7]); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke(); c.setLineDash([]); c.restore(); };
  F.frame = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -50, -40, 100, 80, 6); ink(c, pal.yellow); rr(c, -40, -30, 80, 60, 3); c.fillStyle = o.col || '#a9cfe8'; c.fill(); c.beginPath(); c.moveTo(-40, 30); c.lineTo(-10, -4); c.lineTo(10, 14); c.lineTo(24, 2); c.lineTo(40, 30); c.closePath(); c.fillStyle = pal.green; c.fill(); c.restore(); };
  F.clock = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); ell(c, 0, 0, 36, 36); ink(c, pal.white); const tt = o.t || 0; for (const [L, a] of [[22, Math.floor(tt) * TAU / 60], [16, tt * 0.05]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * L, -Math.cos(a) * L); c.lineWidth = 3; c.strokeStyle = pal.ink; c.stroke(); } c.restore(); };
  F.window = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -60, -70, 120, 140, 8); ink(c, pal.white); rr(c, -50, -60, 100, 120, 4); c.fillStyle = o.night ? '#36406b' : '#a9cfe8'; c.fill(); if (o.night) { ell(c, 20, -30, 12, 12); c.fillStyle = '#fff6c8'; c.fill(); } c.beginPath(); c.moveTo(0, -60); c.lineTo(0, 60); c.moveTo(-50, 0); c.lineTo(50, 0); c.lineWidth = 5; c.strokeStyle = pal.white; c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 62, -78); c.quadraticCurveTo(sd * 40, 0, sd * 70, 78); c.lineTo(sd * 84, 78); c.lineTo(sd * 84, -78); c.closePath(); ink(c, o.col || pal.pink, 3); } c.restore(); };
  F.stairs = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); for (let i = 0; i < 6; i++) { rr(c, -120 + i * 40, -40 - i * 40, 240 - i * 40, 40, 3); ink(c, shade(pal.wood, 1 - i * 0.03), 3); } c.restore(); };
  F.crib = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -110, -80, 220, 60, 26, pal.white); for (let i = 0; i < 9; i++) { rr(c, -104 + i * 26, -170, 6, 90, 3); ink(c, pal.woodL, 2.5); } rr(c, -110, -176, 220, 12, 6); ink(c, pal.woodL, 3); c.restore(); };
  F.piano = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -120, -200, 240, 200, 30, pal.dark); rr(c, -110, -120, 220, 26, 3); ink(c, pal.white, 3); for (let i = 0; i < 14; i++) { if (i % 7 === 2 || i % 7 === 6) continue; rr(c, -104 + i * 15.5, -120, 9, 15, 2); c.fillStyle = pal.dark; c.fill(); } c.restore(); };
  F.wardrobe = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -90, -300, 180, 300, 30, o.col || pal.woodL); c.beginPath(); c.moveTo(0, -300); c.lineTo(0, 0); c.lineWidth = 4; c.strokeStyle = pal.ink; c.stroke(); for (const sd of [-1, 1]) { ell(c, sd * 14, -150, 6, 6); ink(c, pal.yellow, 3); } c.restore(); };

  // ═════════════ MARKS ═════════════
  CM.badge = (c, s, x, y, o = {}) => {
    const lt = (o.t || 0) - (o.t0 || 0); if (lt < 0) return; const p = spr(lt, 3, 0.45), size = o.size || 40;
    c.save(); c.translate(x, y); c.scale(p, p); c.rotate((o.rot || -4) * D + Math.sin((o.t || 0) * 2) * 2 * D);
    c.font = CM.font(size, 900); const w = c.measureText(s).width + size * 1.1, h = size * 1.6;
    c.strokeStyle = pal.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -h / 2 - 30); c.lineTo(0, -h / 2); c.stroke(); ell(c, 0, -h / 2 - 34, 9, 9); ink(c, pal.red, 3);
    rr(c, -w / 2 + 5, -h / 2 + 7, w, h, h / 2); c.fillStyle = 'rgba(59,42,32,0.25)'; c.fill();
    rr(c, -w / 2, -h / 2, w, h, h / 2); ink(c, o.col || pal.white, 4);
    rr(c, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, h / 2 - 8); c.setLineDash([7, 6]); c.lineWidth = 2.5; c.strokeStyle = o.stitch || shade(o.col || pal.white, 0.6); c.stroke(); c.setLineDash([]);
    txt(c, s, 0, 2, size, { col: o.ink || pal.ink }); c.restore();
  };
  CM.bolt = (c, x, y, s, o = {}) => { const p = 1 + 0.08 * Math.sin((o.t || 0) * 10); c.save(); c.translate(x, y); c.scale(s * p, s * p); poly(c, [[10, -60], [-30, 8], [-2, 8], [-14, 60], [30, -12], [2, -12]]); ink(c, o.col || pal.yellow, 4); c.restore(); };
  CM.meter = (c, x, y, w, v, o = {}) => { c.save(); c.translate(x, y); const h = w * 0.62; c.beginPath(); c.arc(0, 0, w / 2, Math.PI, 0); c.closePath(); ink(c, pal.white, 4);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, w / 2 - 12, Math.PI + i * Math.PI / 3, Math.PI + (i + 1) * Math.PI / 3); c.lineWidth = 10; c.strokeStyle = [pal.green, pal.yellow, pal.red][i]; c.stroke(); }
    const a = Math.PI + cl(v) * Math.PI + Math.sin((o.t || 0) * 30) * 0.03 * cl(v); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * (w / 2 - 18), Math.sin(a) * (w / 2 - 18)); c.lineWidth = 5; c.strokeStyle = pal.ink; c.stroke(); ell(c, 0, 0, 7, 7); ink(c, pal.ink, 0); void h; c.restore(); };
  CM.sparkle = (c, x, y, s, t) => { const p = 0.5 + 0.5 * Math.sin(t * 8 + x); c.save(); c.translate(x, y); c.scale(s * p, s * p); c.rotate(t); poly(c, [[0, -30], [7, -7], [30, 0], [7, 7], [0, 30], [-7, 7], [-30, 0], [-7, -7]]); ink(c, '#fff6c8', 2.5); c.restore(); };
  CM.dust = (c, r, t) => { const R = CM.rng(Math.floor(r.x)); c.save(); for (let i = 0; i < 14; i++) { const bx = r.cx - r.w * 0.3 + R() * r.w * 0.6, by = r.y + 100 + R() * (r.h - 140); const x = bx + Math.sin(t * 0.7 + i) * 14, y = by + Math.cos(t * 0.5 + i * 2) * 10; ell(c, x, y, 2.5, 2.5); c.fillStyle = `rgba(255,250,220,${0.4 + 0.4 * Math.sin(t * 2 + i)})`; c.fill(); } c.restore(); };
  CM.zzz = (c, x, y, s, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; c.save(); c.translate(x + ph * 40 * s, y - ph * 100 * s); c.globalAlpha = 1 - ph; txt(c, 'z', 0, 0, (28 + i * 8) * s, { col: pal.blue, stroke: 5 }); c.restore(); } };
  CM.heart = (c, x, y, s, t) => { const p = 1 + 0.1 * Math.sin(t * 8); c.save(); c.translate(x, y); c.scale(s * p, s * p); c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-40, -8, -22, -40, 0, -20); c.bezierCurveTo(22, -40, 40, -8, 0, 18); ink(c, pal.red, 3); c.restore(); };
  CM.steam = (c, x, y, s, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; c.save(); c.globalAlpha = 0.7 * (1 - ph); c.beginPath(); c.moveTo(x - 20 + i * 20, y - ph * 80 * s); c.bezierCurveTo(x - 30 + i * 20, y - 20 - ph * 80 * s, x - 10 + i * 20, y - 40 - ph * 80 * s, x - 20 + i * 20, y - 60 - ph * 80 * s); c.lineWidth = 5 * s; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.stroke(); c.restore(); } };
  CM.notes = (c, x, y, s, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; c.save(); c.translate(x + Math.sin(ph * 6 + i) * 20, y - ph * 120 * s); c.globalAlpha = 1 - ph; txt(c, '♪', 0, 0, 40 * s, { col: pal.ink }); c.restore(); } };
  CM.lightsOut = (c, t, t0, t1, a = 0.55) => { const u = t < t0 ? 0 : t < t1 ? eio((t - t0) / Math.max(0.01, t1 - t0)) : 1; if (u <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(30,24,44,${a * u})`; c.fillRect(0, 0, 1080, 1920); c.restore(); };

  // ═════════════ CAPTIONS: stitched fabric label ═════════════
  CM.capEm = CM.capEm || {}; CM.capNoEm = CM.capNoEm || {}; CM.capBreak = CM.capBreak || {};
  const CAPS = CM.capStyle = { y: 100, size: 64, maxW: 840, lead: 0.28, maxWords: 6 };
  const MC = document.createElement('canvas').getContext('2d');
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const capW = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w, (typeof REEL !== 'undefined' && REEL.language) || 'pt') : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []).concat(CM.cuts || []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || CM.capBreak[i] || cur.length >= CAPS.maxWords) { groups.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
    for (let k = 1; k < groups.length; k++) if (groups[k].length === 1 && groups[k - 1].length > 3 && seg(groups[k][0]) === seg(groups[k - 1][0]) && !/[.,!?;:…—]["'”’)]*$/.test(ws[groups[k - 1][groups[k - 1].length - 1]].w)) groups[k].unshift(groups[k - 1].pop());
    const out = groups.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => CM.capEm[i]);
      if (!em.length && !CM.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], seg: sg, show: Math.max(segStart, ws[i0].s - CAPS.lead), em };
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = CAPS.size; MC.font = CM.font(fs, 900); const sp = MC.measureText(' ').width;
      const wd = p.ix.map(i => MC.measureText(capW(ws[i].w)).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines;
      if (tot <= CAPS.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + MC.measureText(capW(ws[i].w)).width, 0) + sp * (L.length - 1)), mx = Math.max(...lw);
      if (mx > CAPS.maxW) fs = Math.floor(fs * CAPS.maxW / mx);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  CM.phrases = () => (PH || (PH = buildPhrases()));
  CM.capHide = CM.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  CM.captions = (c, t) => {
    if (CM.capHide(t)) return;
    const ph = CM.phrases(), ws = WORDS, p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = CM.font(fs, 900);
    const sp = c.measureText(' ').width, lh = fs * 1.16;
    const lw = p.lines.map(L => L.reduce((a, i) => a + c.measureText(capW(ws[i].w)).width, 0) + sp * (L.length - 1));
    const bw = Math.max(...lw) + fs * 1.4, bh = p.lines.length * lh + fs * 0.9, bx = 540 - bw / 2, by = CAPS.y;
    const lt = t - p.show, inP = p.show <= 0.001 ? 1 : spr(lt, 4, 0.6), outP = cl((t - (p.end - 0.1)) / 0.1);
    c.globalAlpha = 1 - outP; c.translate(540, by); c.rotate((p.n % 2 ? 0.8 : -0.8) * D); c.scale(1, 0.3 + 0.7 * cl(inP, 0, 1.1)); c.translate(-540, -by);
    // cloth with notched ends
    const notch = 22;
    const cloth = () => { c.beginPath(); c.moveTo(bx - notch, by); c.lineTo(bx + bw + notch, by); c.lineTo(bx + bw, by + bh / 2); c.lineTo(bx + bw + notch, by + bh); c.lineTo(bx - notch, by + bh); c.lineTo(bx, by + bh / 2); c.closePath(); };
    c.save(); c.translate(6, 8); cloth(); c.fillStyle = 'rgba(59,42,32,0.28)'; c.fill(); c.restore();
    cloth(); c.fillStyle = '#fbf1dc'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c9a77c'; c.stroke();
    // weave texture
    c.save(); cloth(); c.clip(); c.fillStyle = 'rgba(160,120,80,0.08)'; for (let y = by; y < by + bh; y += 6) c.fillRect(bx - notch, y, bw + 2 * notch, 2); for (let x = bx - notch; x < bx + bw + notch; x += 6) c.fillRect(x, by, 2, bh); c.restore();
    c.beginPath(); c.rect(bx + 10, by + 10, bw - 20, bh - 20); c.setLineDash([12, 9]); c.lineWidth = 3.5; c.strokeStyle = pal.red; c.stroke(); c.setLineDash([]);
    c.textBaseline = 'middle'; c.textAlign = 'left';
    p.lines.forEach((L, li) => {
      let xx = 540 - lw[li] / 2; const yy = by + fs * 0.45 + lh * li + lh / 2;
      L.forEach(i => {
        const w = capW(ws[i].w), wd = c.measureText(w).width, ta = Math.max(p.show, ws[i].s - CAPS.lead), dt = t - ta;
        if (dt >= 0) {
          const em = p.em.includes(i), u = ta <= 0.001 ? 1 : cl(dt / 0.12), s = 0.8 + 0.2 * spr(dt, 4, 0.5);
          c.save(); c.globalAlpha *= u; c.translate(xx + wd / 2, yy); c.scale(s, s); c.textAlign = 'center';
          c.fillStyle = em ? pal.red : '#4a3426'; c.fillText(w, 0, 0); c.restore();
          if (em) { const su = eo((dt - 0.05) / 0.3); c.save(); c.beginPath(); for (let k = 0; k <= 24 * su; k++) { const xk = xx + wd * k / 24, yk = yy + fs * 0.5 + Math.sin(k * 1.3) * 4; k ? c.lineTo(xk, yk) : c.moveTo(xk, yk); } c.setLineDash([8, 5]); c.lineWidth = 4; c.strokeStyle = pal.red; c.stroke(); c.restore(); }
        }
        xx += wd + sp;
      });
    });
    c.restore();
  };
})();
