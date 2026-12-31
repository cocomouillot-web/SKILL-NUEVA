/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════ d30_kit.js · format "dibujos-30" · 1930s RUBBER-HOSE CARTOON kit (window.D30) ═══════════════════
// Black-and-white cartoon of the early sound era, all original: rubber-hose characters (noodle limbs, white gloves, pie-cut eyes,
// big shoes), everything breathes on one beat, animation "on twos" (12 drawings/s), old film (grain, flicker, scratches, dust,
// gate weave, vignette), iris transitions and intertitle captions. Pure functions of t. Draw on K in SCREEN space from back();
// captions + film from top(): top: (T, K, t) => D30.top(K, t). reel.json: "captions": false, "presenter": false, "chrome": false.
//
// ── FONTS ── Playfair Display 800/900 (intertitles, signs), Anton (big words): awaited before frame 0. D30.font(size, w, fam)
//
// ── TIME ── D30.bpm = 120 · D30.tq(t) time quantised to 12 fps (use it for character motion: the "on twos" look)
//    D30.beat(t) 0..1 squash phase on the beat · D30.breath(t, k) → [sx, sy] squash-stretch for anything that "breathes"
//
// ── BACKGROUNDS ── (K, t, o)
//    D30.bg.hills(K, t, o)            sky + rolling striped hills + a dotted path, bouncing on the beat. o: { sky, night, sun: true }
//    D30.bg.street(K, t, o)           cobbled street at night/day, lamp posts that sway, row of breathing houses. o: { night }
//    D30.bg.room(K, t, o)             wallpaper (dots/stripes), a window with curtains, floorboards. o: { wall, window: true, night }
//    D30.bg.stage(K, t, o)            theatre curtains + spotlight circle (title moments)
//    D30.titleCard(K, lines, t, o)    opening card: rotating sunburst, ornate frame, big serif lines dropping in. o: { t0, sub }
//
// ── CAST (original; x, y = feet; ~720 px tall at s = 1) ── D30.char(K, kind, x, y, s, st) returns anchors { head, mouth, handL, handR, top }
//    kinds: 'bean' (jellybean fellow, bowler hat) · 'kettle' (teapot lady, lid hat) · 'clock' (alarm clock with bells) ·
//           'cloud' (puffy, can rain) · 'flower' (dancing daisy in a pot)
//    st: { t, pose: 'idle'|'wave'|'point'|'cheer'|'shrug'|'hips'|'hold'|'shock'|'sad'|'walk'|'run'|'dance', at: [x, y],
//          expr: 'happy'|'shock'|'sad'|'angry'|'sleep'|'wink'|'sly', talk 0..1, look: [-1..1, -1..1], walk: phase, flip,
//          arms: { L: { a, bend }, R: { a, bend } } (override; a = deg from hanging, + outward), hat: false, cap: 'night' (nightcap),
//          ring 0..1 (clock bells shaking), rain 0..1 (cloud) }
//    D30.talk(t, i0, i1)              jaw 0..1 from the voice words
//    D30.glove(K, x, y, ang, s, o)    a white 4-finger glove (o: { shape: 'open'|'point'|'fist'|'thumb' })
//    D30.face(K, x, y, s, st)         pie-cut eyes + nose + mouth on any prop you draw (give a house, a moon, a cup a face)
//
// ── PROPS + MARKS ──
//    D30.sun(K, x, y, r, t, o) / D30.moon(K, x, y, r, t, o)   with faces (o: { expr })
//    D30.house(K, x, y, s, t, o)      wobbly cottage that breathes; o: { win: 0..1 (shutters open), lit, face: true, smoke }
//    D30.tree(K, x, y, s, t)          swaying tree with a face          D30.sign(K, str, x, y, o)  wooden sign on a post (o: { t, t0, w })
//    D30.marks.notes(K, x, y, t, n)   music notes floating up          D30.marks.zzz(K, x, y, s, t)   sleeping Zs
//    D30.marks.shock(K, x, y, r, t)   radiating strokes                D30.marks.stars(K, x, y, r, t)  stars orbiting a head
//    D30.marks.sweat(K, x, y, s, t)   drops flying                     D30.marks.puff(K, x, y, s, dt)  dust puff
//    D30.marks.lines(K, x0, y0, x1, y1, n) speed lines                 D30.marks.bang(K, word, x, y, o) jagged burst with a word
//
// ── TRANSITIONS + FILM ──
//    D30.iris(K, t, tCut, x, y, o)    iris-out to black around (x, y) just before tCut, iris-in after it. Call at the END of both
//                                     scenes' back(). o: { dur: 0.4, x2, y2 (where the next scene opens) }
//    D30.film(K, t, o)                grain, flicker, scratches, dust, weave, vignette (D30.top calls it; o: { amt: 1 })
//    D30.weave(t) → [dx, dy]          the gate-weave offset; wrap your drawing in K.translate(...D30.weave(t)) for the jitter
//
// ── CAPTIONS ── D30.top(K, t) = D30.captions(K, t) + D30.film(K, t). The voice as an intertitle: a black card with a white
//    double rule and art-deco corners at the top, serif white words fading in, the key word in italic with a swash underline.
//    D30.capStyle = { y: 96, size: 62, maxW: 860 } · D30.capEm / D30.capNoEm / D30.capBreak = { wordIdx: true } · D30.capHide(t)
//
// Grey scale only: D30.pal. Seeded randomness only (D30.rng); nothing reads the clock.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const D30 = window.D30 = {};
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  D30.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ring = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  D30.spr = spr; D30.ring = ring; D30.nz = nz; D30.hs = hs;
  const pal = D30.pal = { ink: '#141312', paper: '#efeae0', white: '#f7f4ec', g1: '#d9d4c8', g2: '#b8b2a5', g3: '#8d877c', g4: '#5e5a53', g5: '#36332f' };
  D30.font = (size, weight = 800, fam = '"Playfair Display"') => `${weight} ${size}px ${fam}, Fallback, serif`;
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__d30) {
      const wrapped = function (k, src) {
        if (k === '__d30fonts') return Promise.all(['800 100px "Playfair Display"', '900 100px "Playfair Display"', 'italic 800 100px "Playfair Display"', '100px Anton'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__d30 = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__d30fonts')) ASSETS.push(['__d30fonts', '']);
  } catch (e) { console.warn('d30_kit fonts: ' + e.message); }

  // ── time ──
  D30.bpm = 120;
  D30.tq = t => Math.floor(t * 12 + 1e-6) / 12;
  D30.beat = t => { const ph = (D30.tq(t) * D30.bpm / 60) % 1; return ph; };
  D30.breath = (t, k = 1, ph = 0) => { const b = Math.sin((D30.tq(t) * D30.bpm / 60 + ph) * TAU); return [1 - b * 0.035 * k, 1 + b * 0.05 * k]; };

  // ── helpers ──
  const ell = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, TAU); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
  const ink = (c, fill, lw = 7, col = pal.ink) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
  const txt = (c, s, x, y, size, o = {}) => { c.font = D30.font(size, o.w || 800, o.fam); c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.sc || pal.ink; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = o.col || pal.ink; c.fillText(s, x, y); };
  D30.ell = ell; D30.rr = rr; D30.ink = ink; D30.text = txt;
  const wobble = (t, i, a = 3) => nz(D30.tq(t) * 3 + i * 7.3) * a; // hand-drawn boil

  // ═════════════ BACKGROUNDS ═════════════
  D30.bg = {};
  D30.bg.hills = (c, t, o = {}) => {
    const night = o.night, [bx, by] = D30.breath(t, 0.6);
    c.save();
    const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, night ? pal.g5 : pal.g1); g.addColorStop(1, night ? pal.g4 : pal.white);
    c.fillStyle = g; c.fillRect(-60, -60, 1200, 2040);
    if (o.sun !== false) { if (night) D30.moon(c, 800, 420, 110, t, { expr: o.moonExpr || 'sleep' }); else D30.sun(c, 820, 430, 120, t, { expr: 'happy' }); }
    // clouds
    for (const [cx, cy, s, ph] of [[180, 300, 0.8, 0], [560, 220, 0.6, 2]]) { const dx = Math.sin(t * 0.3 + ph) * 30; D30.cloudShape(c, cx + dx, cy, s, t, night ? pal.g4 : pal.white); }
    // three bands of hills, each breathing with a phase
    const bands = [[1050, pal.g2, 0.0, 160], [1250, pal.g3, 0.33, 140], [1480, pal.g4, 0.66, 120]];
    bands.forEach(([y0, col, ph, amp], k) => {
      const [, sy] = D30.breath(t, 0.8, ph);
      c.beginPath(); c.moveTo(-60, 2000);
      for (let x = -60; x <= 1140; x += 30) { const y = y0 - Math.sin(x * 0.006 + k * 1.7) * amp * sy - Math.sin(x * 0.013 + k) * 30; c.lineTo(x, y); }
      c.lineTo(1140, 2000); c.closePath(); ink(c, night ? pal.g5 : col, 7);
      // stripes on the hills
      c.save(); c.clip(); c.strokeStyle = 'rgba(20,19,18,0.18)'; c.lineWidth = 5;
      for (let i = 0; i < 14; i++) { c.beginPath(); const x0 = -100 + i * 90 + k * 30; c.moveTo(x0, y0 + 300); c.quadraticCurveTo(x0 + 60, y0 - 40, x0 + 140, y0 - 200); c.stroke(); }
      c.restore();
    });
    // dotted path
    c.save(); c.setLineDash([22, 26]); c.lineWidth = 9; c.strokeStyle = night ? pal.g2 : pal.white; c.beginPath(); c.moveTo(-40, 1880); c.bezierCurveTo(300, 1640, 700, 1700, 1120, 1480); c.stroke(); c.restore();
    void bx; void by;
    c.restore();
  };
  D30.bg.street = (c, t, o = {}) => {
    const night = o.night !== false;
    c.save();
    c.fillStyle = night ? pal.g5 : pal.g1; c.fillRect(-60, -60, 1200, 2040);
    // stars
    if (night) { const R = D30.rng(11); for (let i = 0; i < 40; i++) { const x = R() * 1080, y = R() * 900, tw = 0.5 + 0.5 * Math.sin(D30.tq(t) * 4 + i); c.fillStyle = `rgba(240,236,226,${0.4 + 0.6 * tw})`; c.fillRect(x, y, 5, 5); } }
    if (o.moon !== false) D30.moon(c, 830, 360, 100, t, { expr: o.moonExpr || 'sleep' });
    // far rooftops
    c.fillStyle = night ? '#2a2826' : pal.g2; c.beginPath(); c.moveTo(-60, 1100);
    for (let i = 0; i < 9; i++) { const x = -60 + i * 150; c.lineTo(x, 1000 - (i % 3) * 60); c.lineTo(x + 75, 940 - (i % 2) * 80); c.lineTo(x + 150, 1000 - ((i + 1) % 3) * 60); }
    c.lineTo(1140, 1100); c.lineTo(1140, 1400); c.lineTo(-60, 1400); c.closePath(); c.fill();
    // street
    c.fillStyle = night ? pal.g4 : pal.g3; c.fillRect(-60, 1380, 1200, 700);
    c.strokeStyle = 'rgba(20,19,18,0.35)'; c.lineWidth = 4;
    for (let r = 0; r < 8; r++) { const y = 1400 + r * r * 9 + r * 40; for (let i = 0; i < 16; i++) { const w = 70 + r * 14, x = -60 + i * w + (r % 2) * w / 2; c.beginPath(); c.ellipse(x, y, w * 0.42, 10 + r * 2.5, 0, 0, TAU); c.stroke(); } }
    c.fillStyle = pal.ink; c.fillRect(-60, 1372, 1200, 14);
    // lamp posts
    for (const [lx, ph] of [[120, 0], [960, 1]]) {
      const [sx, sy] = D30.breath(t, 1.2, ph * 0.5); c.save(); c.translate(lx, 1390); c.scale(sx, sy);
      rr(c, -12, -640, 24, 640, 8); ink(c, pal.g5, 6);
      c.beginPath(); c.moveTo(-60, -640); c.lineTo(60, -640); c.lineTo(36, -760); c.lineTo(-36, -760); c.closePath(); ink(c, night ? pal.white : pal.g2, 7);
      if (night) { const gl = c.createRadialGradient(0, -700, 10, 0, -700, 260); gl.addColorStop(0, 'rgba(247,244,236,0.45)'); gl.addColorStop(1, 'rgba(247,244,236,0)'); c.fillStyle = gl; c.fillRect(-260, -960, 520, 520); }
      c.restore();
    }
    c.restore();
  };
  D30.bg.room = (c, t, o = {}) => {
    const night = o.night;
    c.save();
    c.fillStyle = o.wall || (night ? pal.g4 : pal.g1); c.fillRect(-60, -60, 1200, 2040);
    // wallpaper: little diamonds
    c.fillStyle = night ? 'rgba(20,19,18,0.25)' : 'rgba(20,19,18,0.12)';
    for (let y = 40; y < 1350; y += 80) for (let x = (y / 80 % 2) * 40; x < 1100; x += 80) { c.save(); c.translate(x, y); c.rotate(45 * D); c.fillRect(-9, -9, 18, 18); c.restore(); }
    if (o.window !== false) {
      const wx = o.winX || 760, wy = 620, [sx, sy] = D30.breath(t, 0.8, 0.3);
      c.save(); c.translate(wx, wy); c.scale(sx, sy);
      rr(c, -170, -210, 340, 420, 20); ink(c, night ? pal.g5 : pal.white, 9);
      if (night) D30.moon(c, 40, -60, 60, t, { expr: 'sleep' });
      c.beginPath(); c.moveTo(0, -210); c.lineTo(0, 210); c.moveTo(-170, 0); c.lineTo(170, 0); c.lineWidth = 9; c.strokeStyle = pal.ink; c.stroke();
      for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 170, -240); c.quadraticCurveTo(sd * 120, 0, sd * 200, 240); c.lineTo(sd * 250, 240); c.lineTo(sd * 250, -240); c.closePath(); ink(c, pal.g2, 7); }
      rr(c, -280, -260, 560, 30, 10); ink(c, pal.g4, 6);
      c.restore();
    }
    // floor
    c.fillStyle = night ? pal.g5 : pal.g3; c.fillRect(-60, 1380, 1200, 700); c.fillStyle = pal.ink; c.fillRect(-60, 1370, 1200, 14);
    c.strokeStyle = 'rgba(20,19,18,0.4)'; c.lineWidth = 5; for (let i = -6; i < 10; i++) { c.beginPath(); c.moveTo(540 + i * 120, 1384); c.lineTo(540 + i * 300, 1980); c.stroke(); }
    c.restore();
  };
  D30.bg.stage = (c, t) => {
    c.save(); c.fillStyle = pal.g5; c.fillRect(-60, -60, 1200, 2040);
    const g = c.createRadialGradient(540, 1000, 50, 540, 1000, 560); g.addColorStop(0, 'rgba(247,244,236,0.85)'); g.addColorStop(1, 'rgba(247,244,236,0)'); c.fillStyle = g; c.fillRect(-60, 300, 1200, 1400);
    for (const sd of [-1, 1]) { const sw = Math.sin(D30.tq(t) * 2 + sd) * 10; c.beginPath(); c.moveTo(540 + sd * 600, -60); c.lineTo(540 + sd * 330 + sw, -60); c.bezierCurveTo(540 + sd * 360 + sw, 700, 540 + sd * 240, 1300, 540 + sd * 380, 2000); c.lineTo(540 + sd * 600, 2000); c.closePath(); ink(c, pal.g4, 8);
      c.save(); c.clip(); c.strokeStyle = 'rgba(20,19,18,0.35)'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(540 + sd * (360 + i * 40), -60); c.quadraticCurveTo(540 + sd * (300 + i * 40), 900, 540 + sd * (400 + i * 40), 2000); c.stroke(); } c.restore(); }
    c.fillStyle = pal.g3; c.fillRect(-60, 1500, 1200, 600); c.fillStyle = pal.ink; c.fillRect(-60, 1490, 1200, 14);
    c.restore();
  };
  D30.titleCard = (c, lines, t, o = {}) => {
    const lt = t - (o.t0 || 0);
    c.save(); c.fillStyle = pal.g2; c.fillRect(-60, -60, 1200, 2040);
    c.translate(540, 980); c.rotate(D30.tq(t) * 0.25);
    for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1600, i / 24 * TAU, (i + 0.5) / 24 * TAU); c.closePath(); c.fillStyle = i % 2 ? pal.g1 : pal.g3; c.fill(); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    const fw = 860, fh = 640, fx = 540 - fw / 2, fy = 660;
    rr(c, fx, fy, fw, fh, 40); ink(c, pal.white, 12); rr(c, fx + 24, fy + 24, fw - 48, fh - 48, 26); c.lineWidth = 5; c.stroke();
    lines.forEach((L, i) => { const u = spr(lt - 0.12 - i * 0.12, 2.4, 0.45); if (u <= 0) return; c.save(); c.translate(540, fy + 210 + i * 180 - (1 - u) * 80); c.globalAlpha = cl(u * 2);
      const fs = Math.min(150, Math.floor(150 * 700 / Math.max(1, (c.font = D30.font(150, 900), c.measureText(L).width))));
      txt(c, L, 0, 0, fs, { w: 900, col: pal.ink }); c.restore(); });
    if (o.sub) txt(c, o.sub, 540, fy + fh - 80, 44, { w: 800, fam: '"Playfair Display"', col: pal.g4 });
    c.restore();
  };

  // ═════════════ FACE + GLOVE ═════════════
  D30.talk = (t, i0 = 0, i1 = 1e9) => {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [], tq = D30.tq(t);
    for (let i = Math.max(0, i0); i <= Math.min(ws.length - 1, i1); i++) {
      const w = ws[i]; if (tq < w.s - 0.02) break; if (tq > w.e + 0.02) continue;
      const syl = Math.max(1, (String(w.w).match(/[aeiouáéíóúâêôãõày]+/gi) || []).length), u = cl((tq - w.s) / Math.max(0.08, w.e - w.s));
      return 0.3 + 0.7 * Math.abs(Math.sin(u * Math.PI * syl));
    }
    return 0;
  };
  D30.face = (c, x, y, s = 1, st = {}) => {
    const ex = st.expr || 'happy', t = st.t || 0, lx = (st.look || [0, 0])[0], ly = (st.look || [0, 0])[1];
    const blink = (() => { const ph = (D30.tq(t) + hs(Math.floor(t / 2.9 + (st.seed || 0))) * 1.3) % 2.9; return ph < 0.17 ? 1 : 0; })();
    c.save(); c.translate(x, y); c.scale(s, s);
    // eyes: tall whites, pie-cut pupils
    for (const sd of [-1, 1]) {
      const eX = sd * 34, eY = -30, big = ex === 'shock' ? 1.3 : 1;
      if (ex === 'sleep' || blink) { c.beginPath(); c.arc(eX, eY + 6, 24, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = 7; c.strokeStyle = pal.ink; c.stroke(); continue; }
      if (ex === 'wink' && sd > 0) { c.beginPath(); c.moveTo(eX - 22, eY + 4); c.quadraticCurveTo(eX, eY - 16, eX + 22, eY + 4); c.lineWidth = 7; c.strokeStyle = pal.ink; c.stroke(); continue; }
      ell(c, eX, eY, 26 * big, 44 * big); ink(c, pal.white, 6);
      const px = eX + lx * 8, py = eY + 6 + ly * 12 + (ex === 'sad' ? 10 : 0);
      c.save(); ell(c, px, py, 15 * big, 27 * big); c.fillStyle = pal.ink; c.fill();
      c.beginPath(); c.moveTo(px, py - 2); c.arc(px, py - 2, 30, -0.35 * Math.PI, -0.18 * Math.PI); c.closePath(); c.fillStyle = pal.white; c.fill(); c.restore();
      if (ex === 'angry') { c.beginPath(); c.moveTo(eX - 30, eY - 54 + (sd < 0 ? -10 : 10)); c.lineTo(eX + 30, eY - 54 + (sd < 0 ? 10 : -10)); c.lineWidth = 9; c.strokeStyle = pal.ink; c.stroke(); }
      if (ex === 'sad') { c.beginPath(); c.moveTo(eX - 26, eY - 52 + (sd < 0 ? 8 : -8)); c.lineTo(eX + 26, eY - 52 + (sd < 0 ? -8 : 8)); c.lineWidth = 7; c.strokeStyle = pal.ink; c.stroke(); }
    }
    // nose
    ell(c, 0, 18, 22, 16); c.fillStyle = pal.ink; c.fill(); ell(c, -6, 13, 6, 4); c.fillStyle = pal.g2; c.fill();
    // mouth
    const talk = cl(st.talk || 0);
    if (ex === 'shock') { ell(c, 0, 72, 26, 34 + talk * 8); ink(c, pal.ink, 0); }
    else if (ex === 'sad' || ex === 'angry') { c.beginPath(); c.arc(0, 92 + talk * 4, 34, 1.15 * Math.PI, 1.85 * Math.PI); c.lineWidth = 8; c.strokeStyle = pal.ink; c.stroke(); if (talk > 0.1) { ell(c, 0, 76, 18, 10 * talk + 3); c.fillStyle = pal.ink; c.fill(); } }
    else if (ex === 'sleep') { ell(c, 4, 64, 12, 8 + Math.sin(D30.tq(t) * 3) * 3); c.fillStyle = pal.ink; c.fill(); }
    else {
      const op = talk * 34 + (ex === 'happy' ? 10 : 4);
      c.beginPath(); c.moveTo(-50, 40); c.quadraticCurveTo(0, 62 + op * 1.6, 50, 40); c.quadraticCurveTo(0, 54, -50, 40); c.closePath(); ink(c, pal.ink, 6);
      c.save(); c.clip(); ell(c, 0, 58 + op * 1.4, 24, 14 + op * 0.3); c.fillStyle = pal.g3; c.fill(); c.restore();
      c.beginPath(); c.moveTo(-58, 34); c.quadraticCurveTo(-50, 44, -48, 50); c.moveTo(58, 34); c.quadraticCurveTo(50, 44, 48, 50); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
    }
    c.restore();
  };
  D30.glove = (c, x, y, ang, s = 1, o = {}) => {
    const sh = o.shape || 'open';
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); // local +x = along the arm
    // cuff
    c.beginPath(); c.moveTo(-6, -28); c.lineTo(14, -34); c.lineTo(14, 34); c.lineTo(-6, 28); c.closePath(); ink(c, pal.white, 6);
    c.beginPath(); c.moveTo(4, -30); c.lineTo(4, 30); c.lineWidth = 5; c.stroke();
    const fing = (fx, fy, len, a, w = 20) => { c.save(); c.translate(fx, fy); c.rotate(a); rr(c, -4, -w / 2, len, w, w / 2); ink(c, pal.white, 6); c.restore(); };
    if (sh === 'point') { ell(c, 40, 0, 30, 28); ink(c, pal.white, 6); fing(52, -8, 64, 0, 22); ell(c, 36, 24, 14, 10); ink(c, pal.white, 5); }
    else if (sh === 'fist') { ell(c, 40, 0, 32, 30); ink(c, pal.white, 6); c.beginPath(); for (const k of [-10, 6]) { c.moveTo(56, k); c.lineTo(68, k); } c.lineWidth = 5; c.stroke(); }
    else if (sh === 'thumb') { ell(c, 40, 0, 32, 30); ink(c, pal.white, 6); c.save(); c.rotate(-ang); fing(0, -28, 52, -Math.PI / 2, 22); c.restore(); }
    else { // open: 4 fat fingers fanned + thumb
      for (let i = 0; i < 4; i++) fing(44, -18 + i * 13, 50 - Math.abs(i - 1.5) * 6, (i - 1.5) * 0.22, 19);
      ell(c, 40, 0, 32, 32); ink(c, pal.white, 6); fing(34, -26, 40, -1.1, 19);
      c.beginPath(); for (const k of [-10, 2, 14]) { c.moveTo(26, k); c.lineTo(44, k * 0.8); } c.lineWidth = 4; c.stroke();
    }
    c.restore();
  };
  // a noodle limb from (x0, y0) toward angle a (deg from straight down, + = to the right in local space) with sag
  function hose(c, x0, y0, len, aDeg, bend, w = 15) {
    const a = aDeg * D, x1 = x0 + Math.sin(a) * len, y1 = y0 + Math.cos(a) * len;
    const mx = (x0 + x1) / 2 + Math.cos(a) * bend * len * 0.45, my = (y0 + y1) / 2 - Math.sin(a) * bend * len * 0.45;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.lineWidth = w; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke();
    return { x: x1, y: y1, ang: Math.atan2(y1 - my, x1 - mx) };
  }
  D30.hose = hose;

  // ═════════════ CAST ═════════════
  const POSES = {
    idle: { L: { a: -24, bend: 0.3 }, R: { a: 24, bend: -0.3 }, gl: 'open', gr: 'open' },
    wave: { L: { a: -24, bend: 0.3 }, R: { a: 150, bend: -0.3, wave: 1 }, gl: 'open', gr: 'open' },
    cheer: { L: { a: -155, bend: 0.25 }, R: { a: 155, bend: -0.25 }, gl: 'open', gr: 'open' },
    shrug: { L: { a: -70, bend: -0.8 }, R: { a: 70, bend: 0.8 }, gl: 'open', gr: 'open' },
    hips: { L: { a: -40, bend: -1.4 }, R: { a: 40, bend: 1.4 }, gl: 'fist', gr: 'fist' },
    hold: { L: { a: -24, bend: 0.3 }, R: { a: 75, bend: -0.2 }, gl: 'open', gr: 'fist' },
    shock: { L: { a: -140, bend: 0.5 }, R: { a: 140, bend: -0.5 }, gl: 'open', gr: 'open' },
    sad: { L: { a: -8, bend: 0.1 }, R: { a: 8, bend: -0.1 }, gl: 'open', gr: 'open' },
    dance: { L: { a: -120, bend: 0.4 }, R: { a: 60, bend: -0.6 }, gl: 'open', gr: 'open' },
  };
  function armsFor(st, sx, sy, x, y, s) {
    const p = st.pose || 'idle', tq = D30.tq(st.t || 0);
    let A = JSON.parse(JSON.stringify(POSES[p] || POSES.idle));
    if (p === 'point' && st.at) {
      const lx = (st.at[0] - x) / s * (st.flip ? -1 : 1), ly = (st.at[1] - y) / s, side = lx < 0 ? 'L' : 'R';
      const ang = Math.atan2(lx - (side === 'L' ? -sx : sx), ly - sy) / D;
      A = { L: { a: -24, bend: 0.3 }, R: { a: 24, bend: -0.3 }, gl: 'open', gr: 'open' }; A[side] = { a: ang, bend: side === 'L' ? 0.15 : -0.15 }; A[side === 'L' ? 'gl' : 'gr'] = 'point';
    }
    if (p === 'walk' || p === 'run') { const ph = (st.walk !== undefined ? st.walk : tq * (p === 'run' ? 9 : 6)); A.L = { a: -20 + Math.sin(ph) * (p === 'run' ? 50 : 30), bend: 0.4 }; A.R = { a: 20 + Math.sin(ph) * (p === 'run' ? 50 : 30), bend: -0.4 }; }
    if (p === 'dance') { const ph = Math.sin(tq * D30.bpm / 60 * Math.PI); A.L.a = -120 + ph * 40; A.R.a = 60 - ph * 40; }
    if (A.R.wave) A.R.a += Math.sin(tq * 14) * 20;
    if (p === 'idle') { const b = Math.sin(tq * D30.bpm / 60 * TAU); A.L.a -= b * 6; A.R.a += b * 6; }
    if (p === 'shock') { A.L.a += Math.sin(tq * 30) * 10; A.R.a -= Math.sin(tq * 30 + 1) * 10; }
    if (st.arms) { if (st.arms.L) Object.assign(A.L, st.arms.L); if (st.arms.R) Object.assign(A.R, st.arms.R); if (st.arms.gl) A.gl = st.arms.gl; if (st.arms.gr) A.gr = st.arms.gr; }
    return A;
  }
  function legs(c, st, hipY, spread, len, shoe = 1) {
    const p = st.pose || 'idle', tq = D30.tq(st.t || 0);
    const walking = p === 'walk' || p === 'run', ph = st.walk !== undefined ? st.walk : tq * (p === 'run' ? 9 : 6);
    for (const sd of [-1, 1]) {
      let fx = sd * spread * 1.4, fy = 0, lift = 0;
      if (walking) { const q = Math.sin(ph + (sd > 0 ? Math.PI : 0)); fx += q * (p === 'run' ? 90 : 60); lift = Math.max(0, Math.cos(ph + (sd > 0 ? Math.PI : 0))) * (p === 'run' ? 60 : 30); }
      if (p === 'dance') { const q = Math.sin(tq * D30.bpm / 60 * Math.PI + (sd > 0 ? Math.PI : 0)); lift = Math.max(0, q) * 50; fx += q * 20; }
      fy = -lift;
      c.beginPath(); c.moveTo(sd * spread, hipY); c.quadraticCurveTo(sd * spread * 1.6 + (fx - sd * spread) * 0.3, (hipY + fy) / 2, fx, fy - 30); c.lineWidth = 15; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke();
      // big shoe
      c.save(); c.translate(fx + sd * 26 * shoe, fy - 20); c.rotate(lift ? -sd * 0.15 : 0);
      ell(c, 0, 0, 64 * shoe, 34 * shoe); ink(c, pal.ink, 0); ell(c, -10 * sd + 18 * sd, -12, 22 * shoe, 9 * shoe, -0.2 * sd); c.fillStyle = pal.g2; c.fill();
      c.restore();
    }
  }
  D30.char = (c, kind, x, y, s = 1, st = {}) => {
    const t = st.t || 0, tq = D30.tq(t), fl = st.flip ? -1 : 1;
    const [bsx, bsy] = D30.breath(t, st.p === 'sad' ? 0.4 : 1, st.seed || 0);
    const anc = {};
    const p = st.pose || 'idle', hop = (p === 'cheer' || p === 'dance') ? Math.abs(Math.sin(tq * D30.bpm / 60 * Math.PI)) * 40 : p === 'shock' ? 30 + Math.abs(Math.sin(tq * 20)) * 10 : 0;
    c.save(); c.translate(x, y); c.scale(s * fl, s);
    ell(c, 0, 6, 150, 22); c.fillStyle = 'rgba(20,19,18,0.25)'; c.fill();
    c.translate(0, -hop);
    let sx = 120, sy = -380, hd = [0, -470], top = -620, hipY = -170, legSpread = 46, faceS = 1, armLen = 240;
    const lean = (st.lean || 0) + (p === 'walk' ? 4 : p === 'run' ? 10 : 0) + (p === 'sad' ? 6 : 0);
    if (kind === 'bean') {
      legs(c, st, hipY + 10, legSpread, 170);
      c.save(); c.translate(0, hipY); c.rotate(lean * D); c.scale(bsx, bsy); c.translate(0, -hipY);
      // body: jellybean
      c.beginPath(); c.moveTo(0, -630); c.bezierCurveTo(150, -640, 175, -460, 150, -330); c.bezierCurveTo(130, -200, 90, -150, 0, -150); c.bezierCurveTo(-110, -150, -150, -230, -150, -360); c.bezierCurveTo(-150, -520, -130, -625, 0, -630); c.closePath();
      ink(c, pal.ink, 6);
      // buttons + white face mask
      ell(c, -30, -250, 14, 14); c.fillStyle = pal.white; c.fill(); ell(c, 30, -250, 14, 14); c.fill();
      c.beginPath(); c.moveTo(-112, -470); c.bezierCurveTo(-120, -560, -60, -585, -30, -560); c.quadraticCurveTo(0, -540, 30, -560); c.bezierCurveTo(60, -585, 120, -560, 112, -470); c.bezierCurveTo(105, -390, 60, -350, 0, -350); c.bezierCurveTo(-60, -350, -105, -390, -112, -470); c.closePath(); ink(c, pal.white, 6);
      hd = [0, -470]; top = -660;
      D30.face(c, 0, -470, 1, { expr: st.expr || 'happy', t, talk: st.talk, look: st.look, seed: st.seed });
      if (st.hat !== false) { c.save(); c.translate(0, -628); c.rotate((st.hatTip || 0) * D + Math.sin(tq * 4) * 0.04); ell(c, 0, 0, 110, 20); ink(c, pal.ink, 6); c.beginPath(); c.moveTo(-62, 0); c.bezierCurveTo(-70, -110, 70, -110, 62, 0); c.closePath(); ink(c, pal.ink, 6); c.fillStyle = pal.g4; c.fillRect(-64, -26, 128, 14); c.restore(); }
      if (st.cap === 'night') { c.save(); c.translate(0, -610); c.beginPath(); c.moveTo(-120, 10); c.quadraticCurveTo(-60, -160, 120, -150); c.quadraticCurveTo(160, -140, 150, -100); c.quadraticCurveTo(60, -90, 120, 10); c.closePath(); ink(c, pal.g1, 6); ell(c, 160, -110, 24, 24); ink(c, pal.white, 5); c.restore(); }
      sx = 132; sy = -390; c.restore();
    } else if (kind === 'kettle') {
      legs(c, st, -110, 52, 120);
      c.save(); c.translate(0, -110); c.rotate(lean * D); c.scale(bsx, bsy); c.translate(0, 110);
      // handle (left) + spout (right)
      c.beginPath(); c.moveTo(-150, -440); c.bezierCurveTo(-290, -440, -290, -220, -150, -230); c.lineWidth = 34; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke(); c.lineWidth = 18; c.strokeStyle = pal.g2; c.stroke();
      c.beginPath(); c.moveTo(140, -300); c.quadraticCurveTo(240, -320, 270, -440); c.lineTo(300, -446); c.quadraticCurveTo(290, -280, 150, -230); c.closePath(); ink(c, pal.white, 7);
      // body
      c.beginPath(); c.moveTo(-150, -110); c.bezierCurveTo(-230, -200, -230, -470, -110, -510); c.lineTo(110, -510); c.bezierCurveTo(230, -470, 230, -200, 150, -110); c.closePath(); ink(c, pal.white, 7);
      c.save(); c.clip(); c.fillStyle = pal.g1; c.fillRect(60, -520, 200, 420); c.restore();
      c.beginPath(); c.moveTo(-205, -200); c.quadraticCurveTo(0, -150, 205, -200); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
      // polka band
      for (let i = -3; i <= 3; i++) { ell(c, i * 52, -178 + Math.abs(i) * -4, 9, 9); c.fillStyle = pal.g3; c.fill(); }
      // lid hat
      c.save(); c.translate(0, -510); c.rotate(Math.sin(tq * 5) * 0.05); ell(c, 0, 0, 120, 22); ink(c, pal.g2, 6); c.beginPath(); c.moveTo(-90, -4); c.quadraticCurveTo(0, -90, 90, -4); c.closePath(); ink(c, pal.white, 6); ell(c, 0, -74, 24, 20); ink(c, pal.ink, 0); c.restore();
      if (st.cap === 'night') { c.save(); c.translate(0, -520); c.beginPath(); c.moveTo(-130, 10); c.quadraticCurveTo(-60, -170, 120, -150); c.quadraticCurveTo(160, -140, 150, -100); c.quadraticCurveTo(60, -90, 130, 10); c.closePath(); ink(c, pal.g1, 6); ell(c, 160, -110, 24, 24); ink(c, pal.white, 5); c.restore(); }
      // lashes
      hd = [0, -340]; top = -620; faceS = 1.05;
      D30.face(c, 0, -340, faceS, { expr: st.expr || 'happy', t, talk: st.talk, look: st.look, seed: (st.seed || 0) + 3 });
      c.beginPath(); for (const sd of [-1, 1]) { c.moveTo(sd * 58, -398); c.lineTo(sd * 76, -414); c.moveTo(sd * 44, -406); c.lineTo(sd * 52, -426); } c.lineWidth = 5; c.strokeStyle = pal.ink; c.stroke();
      sx = 180; sy = -300; armLen = 220; c.restore();
    } else if (kind === 'clock') {
      legs(c, st, -150, 40, 150);
      c.save(); c.translate(0, -150); c.rotate(lean * D); c.scale(bsx, bsy); c.translate(0, 150);
      const shake = (st.ring || 0) * Math.sin(tq * 60) * 8;
      // bells + hammer
      for (const sd of [-1, 1]) { c.save(); c.translate(sd * 110, -560); c.rotate(sd * 0.5 + shake * 0.02 * sd); ell(c, 0, 0, 62, 48); ink(c, pal.g2, 7); c.beginPath(); c.moveTo(-58, 8); c.lineTo(58, 8); c.lineWidth = 6; c.stroke(); c.restore(); }
      c.save(); c.translate(0, -600); c.rotate(shake * 0.06); rr(c, -6, -60, 12, 60, 6); ink(c, pal.ink, 0); ell(c, 0, -64, 18, 18); ink(c, pal.ink, 0); c.restore();
      // body ring
      c.save(); c.translate(shake, 0); ell(c, 0, -370, 175, 175); ink(c, pal.g3, 8); ell(c, 0, -370, 145, 145); ink(c, pal.white, 6);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.sin(a) * 126, -370 - Math.cos(a) * 126); c.lineTo(Math.sin(a) * (i % 3 ? 116 : 106), -370 - Math.cos(a) * (i % 3 ? 116 : 106)); c.lineWidth = i % 3 ? 5 : 9; c.strokeStyle = pal.ink; c.stroke(); }
      // hands as a moustache-ish pair that tick
      const ha = Math.floor(tq * 2) / 2 * 0.5; c.save(); c.translate(0, -320); c.rotate(ha); rr(c, -4, -70, 8, 70, 4); c.fillStyle = pal.g4; c.fill(); c.restore();
      hd = [0, -380]; top = -680; faceS = 0.9;
      D30.face(c, 0, -390, faceS, { expr: st.expr || 'happy', t, talk: st.talk, look: st.look, seed: (st.seed || 0) + 5 });
      c.restore();
      sx = 172; sy = -330; armLen = 210; c.restore();
    } else if (kind === 'cloud') {
      const [csx, csy] = D30.breath(t, 1.2, st.seed || 0);
      c.save(); c.translate(0, -260); c.scale(csx, csy);
      D30.cloudShape(c, 0, 0, 1.4, t, st.dark ? pal.g3 : pal.white);
      D30.face(c, 0, 10, 0.8, { expr: st.expr || 'happy', t, talk: st.talk, look: st.look, seed: (st.seed || 0) + 7 });
      c.restore();
      if (st.rain) { c.strokeStyle = pal.g4; c.lineWidth = 6; for (let i = 0; i < 12; i++) { const ph = (tq * 2.4 + hs(i) ) % 1, rx = -150 + i * 28; c.globalAlpha = cl(st.rain); c.beginPath(); c.moveTo(rx, -150 + ph * 400); c.lineTo(rx - 8, -110 + ph * 400); c.stroke(); } c.globalAlpha = 1; }
      hd = [0, -250]; top = -400; sx = 190; sy = -230; armLen = 0;
    } else if (kind === 'flower') {
      // pot
      c.beginPath(); c.moveTo(-110, -200); c.lineTo(110, -200); c.lineTo(80, 0); c.lineTo(-80, 0); c.closePath(); ink(c, pal.g3, 7); rr(c, -125, -230, 250, 40, 10); ink(c, pal.g2, 7);
      const sw = Math.sin(tq * D30.bpm / 60 * Math.PI) * 14;
      c.save(); c.translate(0, -230); c.rotate(sw * D);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-30, -160, 0, -330); c.lineWidth = 16; c.strokeStyle = pal.ink; c.stroke();
      ell(c, -50, -150, 50, 22, -0.5); ink(c, pal.g2, 6);
      c.translate(0, -400); c.scale(bsx, bsy);
      for (let i = 0; i < 10; i++) { c.save(); c.rotate(i / 10 * TAU + tq * 0.5); ell(c, 0, -120, 34, 70); ink(c, pal.white, 6); c.restore(); }
      ell(c, 0, 0, 92, 92); ink(c, pal.g1, 7);
      D30.face(c, 0, 4, 0.75, { expr: st.expr || 'happy', t, talk: st.talk, look: st.look, seed: 9 });
      c.restore();
      hd = [0, -630]; top = -760; sx = 0; sy = 0; armLen = 0;
    }
    // arms (rubber hose) + gloves
    if (armLen) {
      const A = armsFor(st, sx, sy, x, y, s);
      c.save(); c.translate(0, kind === 'bean' ? -170 : kind === 'kettle' ? -110 : -150); c.rotate(lean * D); c.translate(0, kind === 'bean' ? 170 : kind === 'kettle' ? 110 : 150);
      const hl = hose(c, -sx, sy, armLen, A.L.a, A.L.bend);
      const hr = hose(c, sx, sy, armLen, A.R.a, A.R.bend);
      D30.glove(c, hl.x, hl.y, hl.ang, 1, { shape: A.gl }); D30.glove(c, hr.x, hr.y, hr.ang, 1, { shape: A.gr });
      anc.handL = [hl.x, hl.y]; anc.handR = [hr.x, hr.y]; anc.angR = hr.ang; anc.angL = hl.ang;
      c.restore();
    }
    c.restore();
    const toS = ([lx, ly]) => [x + lx * s * fl, y + (ly - hop) * s];
    return { head: toS(hd), mouth: toS([hd[0], hd[1] + 70]), top: toS([0, top]), handL: anc.handL ? toS(anc.handL) : null, handR: anc.handR ? toS(anc.handR) : null, angR: anc.angR, angL: anc.angL };
  };

  // ═════════════ PROPS + MARKS ═════════════
  D30.cloudShape = (c, x, y, s, t, fill) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
    const bumps = [[-110, 10, 60], [-55, -35, 70], [20, -50, 78], [90, -20, 62], [120, 30, 48], [-130, 50, 44]];
    for (const [bx, by, r] of bumps) { c.moveTo(bx + r, by); c.arc(bx, by, r, 0, TAU); }
    c.rect(-130, 10, 250, 70);
    c.fillStyle = pal.ink; c.save(); c.translate(0, 0); c.lineWidth = 14; c.strokeStyle = pal.ink; c.stroke(); c.restore();
    c.fillStyle = fill; c.fill();
    c.restore();
  };
  D30.sun = (c, x, y, r, t, o = {}) => {
    const tq = D30.tq(t), [sx, sy] = D30.breath(t, 1.4, 0.2);
    c.save(); c.translate(x, y); c.scale(sx, sy);
    c.save(); c.rotate(tq * 0.4); for (let i = 0; i < 14; i++) { c.save(); c.rotate(i / 14 * TAU); c.beginPath(); c.moveTo(-14, -r - 14); c.lineTo(0, -r - 64 - (i % 2) * 26); c.lineTo(14, -r - 14); c.closePath(); ink(c, pal.white, 5); c.restore(); } c.restore();
    ell(c, 0, 0, r, r); ink(c, pal.white, 7);
    D30.face(c, 0, 8, r / 120, { expr: o.expr || 'happy', t, talk: o.talk, seed: 2 });
    c.restore();
  };
  D30.moon = (c, x, y, r, t, o = {}) => {
    const [sx, sy] = D30.breath(t, 1.2, 0.5);
    c.save(); c.translate(x, y); c.scale(sx, sy); c.rotate(Math.sin(D30.tq(t) * 1.5) * 0.06);
    ell(c, 0, 0, r, r); ink(c, pal.white, 7);
    for (const [cx, cy, cr] of [[-0.45, -0.5, 0.16], [0.55, -0.35, 0.12], [0.5, 0.5, 0.1], [-0.6, 0.45, 0.09]]) { ell(c, cx * r, cy * r, cr * r, cr * r); c.fillStyle = pal.g1; c.fill(); }
    D30.face(c, 0, 4, r / 140, { expr: o.expr || 'sleep', t, seed: 4 });
    if ((o.expr || 'sleep') === 'sleep') D30.marks.zzz(c, r * 0.8, -r * 0.9, 0.8, t);
    c.restore();
  };
  D30.house = (c, x, y, s, t, o = {}) => {
    const [sx, sy] = D30.breath(t, 1, o.ph || 0);
    c.save(); c.translate(x, y); c.scale(s * sx, s * sy);
    // walls (wobbly)
    c.beginPath(); c.moveTo(-210, 0); c.quadraticCurveTo(-230, -200, -200, -380); c.lineTo(200, -380); c.quadraticCurveTo(230, -200, 210, 0); c.closePath(); ink(c, o.wall || pal.g1, 8);
    c.save(); c.clip(); c.strokeStyle = 'rgba(20,19,18,0.18)'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-240, -30 - i * 42); c.lineTo(240, -30 - i * 42); c.stroke(); } c.restore();
    // roof
    c.beginPath(); c.moveTo(-270, -360); c.quadraticCurveTo(-40, -660, 0, -680); c.quadraticCurveTo(40, -660, 270, -360); c.closePath(); ink(c, pal.g4, 8);
    // chimney + smoke
    rr(c, 110, -620, 60, 160, 8); ink(c, pal.g3, 7);
    if (o.smoke !== false) for (let i = 0; i < 4; i++) { const ph = (D30.tq(t) * 0.6 + i / 4) % 1; c.save(); c.globalAlpha = 1 - ph; ell(c, 140 + Math.sin(ph * 6 + i) * 20, -650 - ph * 260, 24 + ph * 30, 20 + ph * 24); ink(c, pal.white, 5); c.restore(); }
    // window with shutters (the "eyes" when face) + door (mouth)
    const win = cl(o.win === undefined ? 1 : o.win);
    rr(c, -70, -320, 140, 120, 14); ink(c, o.lit ? pal.white : pal.g5, 7);
    if (o.lit) { const gl = c.createRadialGradient(0, -260, 10, 0, -260, 160); gl.addColorStop(0, 'rgba(247,244,236,0.6)'); gl.addColorStop(1, 'rgba(247,244,236,0)'); c.fillStyle = gl; c.fillRect(-160, -420, 320, 320); }
    if (o.inside) { c.save(); rr(c, -70, -320, 140, 120, 14); c.clip(); o.inside(c); c.restore(); }
    for (const sd of [-1, 1]) { const w = 70 * (1 - win * 0.85); c.save(); c.translate(sd * 70, -320); rr(c, sd > 0 ? -w : 0, 0, w, 120, 6); ink(c, pal.g2, 6); c.restore(); if (win > 0.5) { rr(c, sd > 0 ? 70 : -110, -320, 40, 120, 6); ink(c, pal.g2, 6); } }
    c.beginPath(); c.moveTo(-60, 0); c.lineTo(-60, -130); c.quadraticCurveTo(0, -190, 60, -130); c.lineTo(60, 0); c.closePath(); ink(c, pal.g3, 7); ell(c, 36, -60, 8, 8); c.fillStyle = pal.ink; c.fill();
    c.restore();
  };
  D30.tree = (c, x, y, s, t) => {
    const sw = Math.sin(D30.tq(t) * D30.bpm / 60 * Math.PI) * 6, [sx, sy] = D30.breath(t, 1.2, 0.7);
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-30, -200, -20, -330); c.lineTo(20, -330); c.quadraticCurveTo(30, -200, 40, 0); c.closePath(); ink(c, pal.g4, 7);
    c.translate(0, -420); c.rotate(sw * D); c.scale(sx, sy);
    D30.cloudShape(c, 0, 0, 1.5, t, pal.g3);
    D30.face(c, 0, 10, 0.7, { expr: 'happy', t, seed: 6 });
    c.restore();
  };
  D30.sign = (c, str, x, y, o = {}) => {
    const lt = (o.t || 0) - (o.t0 || 0); if (lt < 0) return;
    const p = spr(lt, 2.6, 0.4), w = o.w || 420;
    c.save(); c.translate(x, y); c.scale(1, cl(p, 0, 1.2)); c.rotate(Math.sin(D30.tq(o.t || 0) * 3) * 0.03);
    rr(c, -14, -10, 28, 300, 6); ink(c, pal.g4, 6);
    rr(c, -w / 2, -150, w, 140, 16); ink(c, pal.g1, 8);
    c.font = D30.font(70, 900); const fs = Math.min(70, Math.floor(70 * (w - 50) / c.measureText(str).width));
    txt(c, str, 0, -80, fs, { w: 900 });
    c.restore();
  };
  D30.marks = {
    notes(c, x, y, t, n = 4) { for (let i = 0; i < n; i++) { const ph = (D30.tq(t) * 0.6 + i / n) % 1; c.save(); c.translate(x + Math.sin(ph * 7 + i) * 40 + i * 30, y - ph * 300); c.globalAlpha = 1 - ph * ph; c.rotate(Math.sin(ph * 5) * 0.3);
      ell(c, 0, 0, 22, 16, -0.4); c.fillStyle = pal.ink; c.fill(); c.fillRect(16, -70, 8, 70); if (i % 2) { c.beginPath(); c.moveTo(24, -70); c.quadraticCurveTo(50, -50, 40, -24); c.lineWidth = 8; c.strokeStyle = pal.ink; c.stroke(); } c.restore(); } },
    zzz(c, x, y, s, t) { for (let i = 0; i < 3; i++) { const ph = (D30.tq(t) * 0.5 + i / 3) % 1; c.save(); c.translate(x + ph * 60 * s, y - ph * 140 * s); c.globalAlpha = 1 - ph; txt(c, 'z', 0, 0, (40 + i * 10) * s, { w: 900, col: pal.white, stroke: 8 }); c.restore(); } },
    shock(c, x, y, r, t) { c.save(); c.lineCap = 'round'; c.strokeStyle = pal.ink; c.lineWidth = 9; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.2, k = Math.floor(D30.tq(t) * 12 + i) % 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 40 + k * 24), y + Math.sin(a) * (r + 40 + k * 24)); c.stroke(); } c.restore(); },
    stars(c, x, y, r, t) { for (let i = 0; i < 4; i++) { const a = D30.tq(t) * 4 + i / 4 * TAU; D30.star(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.35, 22); } },
    sweat(c, x, y, s, t) { for (let i = 0; i < 3; i++) { const ph = (D30.tq(t) * 1.5 + i / 3) % 1; c.save(); c.translate(x + (i - 1) * 50 * s * ph * 2, y - Math.sin(ph * Math.PI) * 60 * s); c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(0, -20 * s); c.quadraticCurveTo(16 * s, 6 * s, 0, 14 * s); c.quadraticCurveTo(-16 * s, 6 * s, 0, -20 * s); ink(c, pal.white, 5); c.restore(); } },
    puff(c, x, y, s, dt) { if (dt < 0 || dt > 0.6) return; const u = dt / 0.6; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.save(); c.globalAlpha = 1 - u; ell(c, x + Math.cos(a) * 80 * s * u, y + Math.sin(a) * 40 * s * u, 40 * s * (1 - u * 0.5), 34 * s * (1 - u * 0.5)); ink(c, pal.white, 6); c.restore(); } },
    lines(c, x0, y0, x1, y1, n = 4) { c.save(); c.strokeStyle = pal.ink; c.lineWidth = 8; c.lineCap = 'round'; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 40; c.beginPath(); c.moveTo(x0 + nx * o, y0 + ny * o); c.lineTo(x1 + nx * o - dx * (i % 2) * 0.2, y1 + ny * o - dy * (i % 2) * 0.2); c.stroke(); } c.restore(); },
    bang(c, word, x, y, o = {}) { const lt = (o.t || 0) - (o.t0 || 0); if (lt < 0 || lt > (o.hold || 0.9)) return; const p = spr(lt, 3, 0.4), r = o.r || 170, R = D30.rng(o.seed || 3);
      c.save(); c.translate(x, y); c.scale(p, p); c.rotate((o.rot || -8) * D + Math.floor(D30.tq(o.t || 0) * 12) % 2 * 0.04); c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr2 = i % 2 ? r * (0.62 + R() * 0.1) : r * (1 + R() * 0.15); c.lineTo(Math.cos(a) * rr2 * 1.3, Math.sin(a) * rr2); } c.closePath(); ink(c, pal.white, 9);
      c.font = D30.font(100, 900, 'Anton'); const fs = Math.min(110, Math.floor(110 * r * 1.6 / c.measureText(word).width)); txt(c, word, 0, 6, fs, { w: 400, fam: 'Anton', col: pal.ink }); c.restore(); },
  };
  D30.star = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr2 = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); ink(c, pal.white, 5); };

  // ═════════════ IRIS + FILM ═════════════
  D30.iris = (c, t, tCut, x = 540, y = 960, o = {}) => {
    const dur = o.dur || 0.4; let r;
    if (t >= tCut - dur && t < tCut) r = lp(1300, 0, eio((t - (tCut - dur)) / dur));
    else if (t >= tCut && t < tCut + dur) { r = lp(0, 1300, eio((t - tCut) / dur)); x = o.x2 !== undefined ? o.x2 : x; y = o.y2 !== undefined ? o.y2 : y; }
    else return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(-10, -10, 1100, 1940); c.arc(x, y, Math.max(0.5, r), 0, TAU, true); c.fillStyle = pal.ink; c.fill('evenodd'); c.restore();
  };
  D30.weave = t => { const f = Math.floor(t * 24); return [(hs(f * 1.3) - 0.5) * 3, (hs(f * 2.7 + 5) - 0.5) * 4]; };
  const GRAIN = [];
  function grainTile(i) {
    if (!GRAIN[i]) { const cv = document.createElement('canvas'); cv.width = 360; cv.height = 640; const x = cv.getContext('2d'), im = x.createImageData(360, 640), R = D30.rng(100 + i);
      for (let k = 0; k < im.data.length; k += 4) { const v = R() * 255; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); GRAIN[i] = cv; }
    return GRAIN[i];
  }
  D30.film = (c, t, o = {}) => {
    const amt = o.amt === undefined ? 1 : o.amt, f = Math.floor(t * 24);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    // grain (overlay)
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.22 * amt; c.imageSmoothingEnabled = true;
    c.drawImage(grainTile(f % 6), -(f * 37 % 60), -(f * 53 % 60), 1200, 2134);
    // flicker
    c.globalCompositeOperation = 'source-over'; const fl = (hs(f * 0.77) - 0.5) * 0.09 * amt; c.globalAlpha = Math.abs(fl); c.fillStyle = fl > 0 ? '#ffffff' : '#000000'; c.fillRect(0, 0, 1080, 1920);
    // scratches
    c.globalAlpha = 0.5 * amt; c.strokeStyle = '#f7f4ec'; c.lineWidth = 2;
    const seg = Math.floor(t * 3); for (let k = 0; k < 2; k++) { if (hs(seg * 3.1 + k) < 0.55) { const sx = hs(seg * 5.3 + k * 9) * 1080 + Math.sin(t * 6 + k) * 6; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx + (hs(k + seg) - 0.5) * 30, 1920); c.stroke(); } }
    // dust + hairs
    c.globalAlpha = 0.75 * amt; const R = D30.rng(f * 7 + 1);
    for (let k = 0; k < 7; k++) { const dx = R() * 1080, dy = R() * 1920, sz = 2 + R() * 6; c.fillStyle = R() < 0.5 ? '#111' : '#f7f4ec'; c.beginPath(); c.arc(dx, dy, sz, 0, TAU); c.fill(); }
    if (R() < 0.25) { const hx = R() * 1080, hy = R() * 1920; c.beginPath(); c.moveTo(hx, hy); c.bezierCurveTo(hx + 30, hy - 40, hx + 60, hy + 30, hx + 90, hy - 10); c.lineWidth = 2.5; c.strokeStyle = '#111'; c.stroke(); }
    // vignette
    c.globalAlpha = 1; const v = c.createRadialGradient(540, 960, 520, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${0.55 * amt})`); c.fillStyle = v; c.fillRect(0, 0, 1080, 1920);
    c.restore();
  };

  // ═════════════ CAPTIONS: intertitle ═════════════
  D30.capEm = D30.capEm || {}; D30.capNoEm = D30.capNoEm || {}; D30.capBreak = D30.capBreak || {};
  const CAPS = D30.capStyle = { y: 96, size: 70, maxW: 820, lead: 0.28, maxWords: 6 };
  const MC = document.createElement('canvas').getContext('2d');
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const capW = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w, (typeof REEL !== 'undefined' && REEL.language) || 'pt') : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []).concat(D30.cuts || []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || D30.capBreak[i] || cur.length >= CAPS.maxWords) { groups.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
    for (let k = 1; k < groups.length; k++) if (groups[k].length === 1 && groups[k - 1].length > 3 && seg(groups[k][0]) === seg(groups[k - 1][0]) && !/[.,!?;:…—]["'”’)]*$/.test(ws[groups[k - 1][groups[k - 1].length - 1]].w)) groups[k].unshift(groups[k - 1].pop());
    const out = groups.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => D30.capEm[i]);
      if (!em.length && !D30.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], seg: sg, show: Math.max(segStart, ws[i0].s - CAPS.lead), em };
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = CAPS.size; const F = (i, f) => (p.em.includes(i) ? D30.font(f, 800, '"Playfair Display"').replace('800', 'italic 800') : D30.font(f, 800));
      const meas = (i, f) => { MC.font = F(i, f); return MC.measureText(capW(ws[i].w)).width; };
      MC.font = D30.font(fs); const sp = MC.measureText(' ').width;
      const wd = p.ix.map(i => meas(i, fs)), tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines;
      if (tot <= CAPS.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + meas(i, fs), 0) + sp * (L.length - 1)), mx = Math.max(...lw);
      if (mx > CAPS.maxW) fs = Math.floor(fs * CAPS.maxW / mx);
      p.fs = fs; p.lines = lines; p.F = F;
    });
    return out;
  }
  D30.phrases = () => (PH || (PH = buildPhrases()));
  D30.capHide = D30.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  D30.captions = (c, t) => {
    if (D30.capHide(t)) return;
    const ph = D30.phrases(), ws = WORDS, p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const [wx, wy] = D30.weave(t); c.translate(wx, wy);
    c.font = D30.font(fs); const sp = c.measureText(' ').width, lh = fs * 1.22;
    const meas = i => { c.font = p.F(i, fs); return c.measureText(capW(ws[i].w)).width; };
    const lw = p.lines.map(L => L.reduce((a, i) => a + meas(i), 0) + sp * (L.length - 1));
    const bw = 940, bh = p.lines.length * lh + fs * 1.3, bx = 70, by = CAPS.y;
    const lt = t - p.show, a = p.show <= 0.001 ? 1 : cl(lt / 0.12);
    c.globalAlpha = a;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(bx + 10, by + 12, bw, bh);
    c.fillStyle = '#121110'; c.fillRect(bx, by, bw, bh);
    c.strokeStyle = pal.white; c.lineWidth = 5; c.strokeRect(bx + 16, by + 16, bw - 32, bh - 32); c.lineWidth = 2; c.strokeRect(bx + 28, by + 28, bw - 56, bh - 56);
    // art-deco corners
    for (const [cx, cy, sx, sy] of [[bx + 16, by + 16, 1, 1], [bx + bw - 16, by + 16, -1, 1], [bx + 16, by + bh - 16, 1, -1], [bx + bw - 16, by + bh - 16, -1, -1]]) {
      c.save(); c.translate(cx, cy); c.scale(sx, sy); c.fillStyle = pal.white; c.beginPath(); c.moveTo(0, 0); c.lineTo(34, 0); c.lineTo(0, 34); c.closePath(); c.fill();
      c.beginPath(); c.arc(30, 30, 9, 0, TAU); c.fillStyle = '#121110'; c.fill(); c.lineWidth = 3; c.strokeStyle = pal.white; c.stroke(); c.restore();
    }
    c.textBaseline = 'middle'; c.textAlign = 'left';
    p.lines.forEach((L, li) => {
      let xx = 540 - lw[li] / 2; const yy = by + fs * 0.65 + lh * li + lh / 2;
      L.forEach(i => {
        const w = capW(ws[i].w), wd = meas(i), ta = Math.max(p.show, ws[i].s - CAPS.lead), dt = t - ta;
        if (dt >= 0) {
          const em = p.em.includes(i), u = ta <= 0.001 ? 1 : cl(dt / 0.14);
          c.save(); c.globalAlpha = a * u; c.font = p.F(i, fs); c.fillStyle = pal.white; c.fillText(w, xx, yy + (1 - u) * 6);
          if (em) { const su = eo((dt - 0.08) / 0.25); c.beginPath(); c.moveTo(xx, yy + fs * 0.52); c.bezierCurveTo(xx + wd * 0.3 * su, yy + fs * 0.66, xx + wd * 0.7 * su, yy + fs * 0.42, xx + wd * su, yy + fs * 0.56); c.lineWidth = 4; c.strokeStyle = pal.white; c.stroke(); }
          c.restore();
        }
        xx += wd + sp;
      });
    });
    c.restore();
  };
  D30.top = (c, t, o = {}) => { D30.captions(c, t); D30.film(c, t, o); };
})();
