/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ contador_kit.js · format "contador-cartoon" · FLAT CARTOON WITH A REPETITION COUNTER (window.CC) ═══════════════════════
// Soft-gradient flat cartoon: cosy rooms, a round-headed character, organs and objects with faces, and a counter pill top-left
// ("×1, ×2 … ×5") that ticks every time the script repeats its idea; each tick changes the scene. Everything is a pure function of t.
// Nothing here knows the reel's topic: rooms, a character, faces, props, a counter and captions.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, cam: t => ({ z: 1.02 }), back: (T, K, t) => CC.stage(K, t, { room: 'night' }, (K, t) => { ... }) };
//    CC.stage paints the room, applies the scene camera (sc.cam + kick()s) to your fn, then draws the top band, the captions and
//    the counter. reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { room: 'night'|'day'|'warm'|'clinic'|'party'|'deep'|'spot'|'sky'|'none', floor: 1390 (screen y of the wall/floor line),
//               wall: [top, bottom], floorCol: [near, far] (override colours), window: false | {x, y, w, h, night},
//               bed: false | {x, w, col}, lamp: false | {x, on}, captions: true, counter: true, band: 0.85 (top band strength), seed }
//
// ── COUNTER ── window.CC_COUNT = [[t, n], ...] in timeline.js (it runs before the kit; or CC.count = ... in a scene file), one entry
//    per repetition, times from words. The pill top-left shows
//    the latest n. On each change a big "×n" badge pops in the middle and flies into the pill (CC.countStyle.big = false: only the pill
//    ticks). CC.countAt(t) → n · CC.countStyle = { x: 64, y: 548, pre: '×', big: true, bigX: 540, bigY: 720, col: '#f6c544' }.
//    Cue a sound on each tick yourself: CC_COUNT.forEach(([t]) => cue(t, 'tick', -2)).
//
// ── CHARACTER ──
//    CC.kid(K, x, y, s, st)   round-headed person, feet at x, y, ~640 px tall at s = 1. Returns anchors { head, handL, handR, top }.
//         st: { pose: 'idle'|'cheer'|'wave'|'point'|'shrug'|'think'|'worried'|'hold'|'hips'|'yawn'|'facepalm'|'run',
//               poseFrom, mix 0..1 (cross-fade from poseFrom), mood (see faces), t (blinks, breathing), look: [-1..1, -1..1],
//               shirt '#hex', pants, skin, hair: 'tuft'|'bob'|'bun'|'cap'|'curly'|'bald', hairCol, coat: true (white coat), glasses,
//               flip: -1, lean deg, hop px, sweat: 0..1, blush, pj: true (pyjama stripes), zzz: true }
//    CC.pose(t, keys, blend = 0.22)  keys [[t0, 'pose'], ...] → { pose, poseFrom, mix } to spread into st.
//    CC.moodAt(t, keys)              keys [[t0, 'mood'], ...] → mood name.
//
// ── FACES AND BLOBS (organs, objects, feelings with a face) ──
//    CC.blob(K, x, y, s, st)  ~320 px at s = 1, centre x, y. st: { kind: 'brain'|'heart'|'drop'|'cube'|'bean'|'cell'|'cloud'|'star'|'pill'|'tooth',
//               col, mood, t, squash 0..1 (landing squash), look: [x, y], label: 'text' (under it), cheeks: true }
//    CC.face(K, cx, cy, sz, mood, t, o)  just the face (eyes + brows + mouth). o: { white: true (white eyes), look, ink }
//         moods: smile grin happy worried sad shock sleepy angry meh wink yawn love dizzy cool
//
// ── PROPS (all soft-gradient flat, ~ the size given) ──
//    CC.window(K, x, y, w, h, o)    framed window (centre x, y). o: { night: true (moon + stars), sun: true, t }
//    CC.bed(K, x, y, w, o) · CC.lamp(K, x, y, o) · CC.sofa(K, x, y, w, o) · CC.table(K, x, y, w, o)    furniture standing on y
//    CC.loading(K, x, y, w, p, label, o)  dark card with a filling bar (red → green with p) and "n %" under it. o: { t, pct: true }
//    CC.calendar(K, x, y, w, h, o)  white calendar card (top-left x, y). o: { title, ticks, cells: 35, cols: 7, t, t0, step: 0.07,
//                                   mark: 'check'|'cross'|'dot', col, today }
//    CC.clock(K, x, y, r, t, o)     wall clock (o.speed: hand speed, o.time: hours as float)
//    CC.battery(K, x, y, w, p, t)   battery that drains / fills with p, red when low
//    CC.stamp(K, x, y, str, dt, o)  tilted label slamming in. o: { col, rot, size, bg }
//    CC.bubble(K, x, y, str, dt, o) speech bubble popping in. o: { size, tail: 'bl'|'br'|'b', col, bg }
//    CC.doc(K, x, y, w, h, o)       sheet of paper with a title and lines (top-left x, y). o: { title, lines, col, rot, note }
//    CC.tag(K, x, y, str, o)        small rounded label pill (centre). o: { fill, col, size }
//    CC.scope(K, x, y, r, t, o)     round microscope view with things swimming in it. o: { n, kind: 'swim'|'cells'|'dots', col }
//    CC.crowd(K, x, y, w, h, t, o)  rows of small people (top-left x, y). o: { cols, rows, lit: 0..1 (spotlight), hi: [indices], seed }
//    CC.big(K, x, y, str, size, o)  big number/word with a soft shadow. o: { col, font, sub, subCol }
//    CC.share(K, x, y, w, o)        dark "send to" panel with round contact initials. o: { names, pick, t, t0, title, btn }
//    CC.phone(K, x, y, h, o, fn)    hand-held phone; fn(K, sx, sy, sw, sh) draws the screen.
//    CC.zzz(K, x, y, t) · CC.lines(K, x, y, t, o) (( )) motion marks · CC.sparkles(K, x, y, r, t) · CC.confetti(K, x, y, dt, o)
//    CC.beams(K, t, o) disco beams · CC.disco(K, x, y, r, t) mirror ball on a string · CC.glow(K, x, y, r, col, a)
//    CC.arrow(K, x0, y0, x1, y1, p, o)  curved hand-drawn arrow drawing itself
//
// ── TIME ── CC.pop(t, t0, f, z) spring 0 → 1 (overshoots) · CC.in(t, t0, d) eased 0 → 1 · CC.out(t, t1, d) 1 → 0 · CC.ring(t, t0) wobble
//    CC.win(t, t0, t1, a, b) on/off window · CC.ease.* · CC.lerp · CC.clamp · CC.hash(n) · CC.noise(x) · CC.fit(str, max, width, o)
//
// ── CAPTIONS ── automatic (stage o.captions !== false): white words at the top (screen y ≈ 360), each word lights as it is spoken,
//    upcoming words wait dimmed and soft; one key word per phrase gets a gold selection box with handles. Phrases never cross a cut.
//    Overrides: CC.capEm = { wordIdx: true }, CC.capNoEm = { phraseFirstWordIdx: true }, CC.capBreak = { wordIdx: true },
//    CC.capHide = t => bool, CC.capStyle = { size: 64, y1: 366, y2: [324, 410], maxW: 900, col, em, lead: 0.1, maxWords: 5, dim: 0.34 }.
//    CC.phrases() → [{i0, i1, show, end, em, lines}] · CC.capBottom(t) → screen y under the caption block.
//
// ── PALETTE ── CC.C = { gold, ink, navy, night, plum, wood, cream, red, green, blue, pink, teal, orange, sky, skin, skin2, skin3 }.
//    Zones: captions y 280-460 · counter pill y 548-640 (x 64-240) · hero y 600-1450 · floor line 1390 · feet ≈ 1560.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const CC = window.CC = {};
  const SW = 1080, SH = 1920, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, k) => a + (b - a) * k;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  const EZ = { out: k => 1 - Math.pow(1 - k, 3), inOut: k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, in: k => k * k * k,
    back: k => { const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); } };
  const spr = (dt, f = 2.6, z = 0.42) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  const shade = (h, k) => k < 0 ? mix(h, '#0d0f1c', -k) : mix(h, '#ffffff', k);
  Object.assign(CC, { lerp: lp, clamp: cl, hash: hs, noise: nz, mix, rgba, shade, ease: EZ });
  CC.pop = (t, t0, f = 2.6, z = 0.42) => spr(t - t0, f, z);
  CC.in = (t, t0, d = 0.35) => EZ.out(cl((t - t0) / d));
  CC.out = (t, t1, d = 0.3) => 1 - EZ.inOut(cl((t - t1) / d));
  CC.ring = (t, t0, f = 3, k = 6) => { const dt = t - t0; return dt < 0 ? 0 : Math.sin(dt * TAU * f) * Math.exp(-dt * k); };
  CC.win = (t, t0, t1, a = 0.3, b = 0.3) => Math.min(CC.in(t, t0, a), t1 == null ? 1 : CC.out(t, t1 - b, b));

  const C = CC.C = { gold: '#f6c544', ink: '#1b1d2b', navy: '#1d2556', night: '#141a40', plum: '#3a1f5c', wood: '#6b4630', cream: '#fbf3e4',
    red: '#e8475a', green: '#3cc46b', blue: '#3d7cf0', pink: '#f29ac0', teal: '#2fb5a6', orange: '#f28a3b', sky: '#9fd3f5',
    skin: '#f2bf96', skin2: '#c98a62', skin3: '#8d5a3c', white: '#ffffff' };
  const FONT = { ui: '"Figtree", "Fallback", sans-serif', round: '"Nunito", "Fallback", sans-serif' };
  CC.font = (w, s, fam = 'ui', it = '') => `${it}${w} ${s}px ${FONT[fam] || fam}`;

  // fonts: wait for them before the first frame
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__cc) {
      const wrapped = function (k, src) {
        if (k === '__ccfonts') return Promise.all(['600 80px Figtree', '700 80px Figtree', '800 80px Figtree', '900 80px Figtree', '800 80px Nunito', '900 80px Nunito', '1000 80px Nunito']
          .map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__cc = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__ccfonts')) ASSETS.push(['__ccfonts', '']);
  } catch (e) { console.warn('contador_kit fonts: ' + e.message); }

  // ═════════════ drawing helpers ═════════════
  function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rad = (c, x, y, r0, r1, stops, x1, y1) => { const g = c.createRadialGradient(x, y, r0, x1 ?? x, y1 ?? y, r1); stops.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  // soft body fill: lit from the top-left, darker bottom-right
  const body = (c, x, y, w, h, col) => lin(c, x, y, x + w * 0.5, y + h, [[0, shade(col, 0.16)], [0.55, col], [1, shade(col, -0.18)]]);
  const txt = (c, s, x, y, o = {}) => { c.font = CC.font(o.w || 800, o.size || 40, o.fam || 'ui'); c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle'; c.fillStyle = o.col || C.ink; if (o.ls != null) c.letterSpacing = o.ls + 'px'; c.fillText(s, x, y); if (o.ls != null) c.letterSpacing = '0px'; return c.measureText(s).width; };
  const meas = (c, s, o = {}) => { c.font = CC.font(o.w || 800, o.size || 40, o.fam || 'ui'); if (o.ls != null) c.letterSpacing = o.ls + 'px'; const w = c.measureText(s).width; if (o.ls != null) c.letterSpacing = '0px'; return w; };
  const MC = document.createElement('canvas').getContext('2d');
  CC.fit = (s, max, width, o = {}) => { const w = meas(MC, String(s), Object.assign({}, o, { size: 100 })); return Math.max(10, Math.min(max, Math.floor(100 * width / Math.max(1, w)))); };
  CC.text = txt; CC.measure = meas; CC.rr = rr;
  const shadowEll = (c, x, y, rx, ry, a = 0.28) => { c.save(); c.fillStyle = rad(c, x, y, 0, rx, [[0, `rgba(10,8,25,${a})`], [1, 'rgba(10,8,25,0)']]); c.translate(x, y); c.scale(1, ry / rx); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };
  CC.shadow = shadowEll;
  CC.glow = (c, x, y, r, col, a = 0.5) => { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, x, y, 0, r, [[0, rgba(col, a)], [1, rgba(col, 0)]]); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };

  // ═════════════ rooms ═════════════
  const ROOMS = {
    night: { wall: ['#161c46', '#2b3a7c'], floor: ['#5b3b2a', '#3a2419'], base: '#24304f', light: '#ffd27a' },
    day: { wall: ['#7fb3e6', '#cfe5f6'], floor: ['#c79a6c', '#a87a50'], base: '#e8f1f8', light: '#fff4c8' },
    warm: { wall: ['#5e3820', '#8a5733'], floor: ['#4a2c1a', '#2e1a0f'], base: '#3c2414', light: '#ffc27a' },
    clinic: { wall: ['#c5d4df', '#eef3f6'], floor: ['#d9dfe4', '#b9c3cb'], base: '#ffffff', light: '#ffffff' },
    party: { wall: ['#14082a', '#2c0f4e'], floor: ['#1a0a30', '#0d0518'], base: '#2a1048', light: '#ff7ad9' },
    deep: { wall: ['#0e2a52', '#1c4f86'], floor: null, base: null, light: '#9fd3f5' },
    spot: { wall: ['#07070d', '#14131f'], floor: ['#1a1926', '#0b0b12'], base: null, light: '#fff3d0' },
    sky: { wall: ['#4d8fe0', '#bfe0f7'], floor: ['#7cc36a', '#5aa24d'], base: null, light: '#fff8d8' },
  };
  CC.ROOMS = ROOMS;
  function room(K, t, o) {
    const R = ROOMS[o.room] || ROOMS.night, wall = o.wall || R.wall, fl = o.floorCol || R.floor, fy = o.floor ?? 1390;
    // wall: vertical gradient + a soft pool of light
    K.fillStyle = lin(K, 0, -300, 0, fy, [[0, wall[0]], [1, wall[1]]]); K.fillRect(-400, -400, SW + 800, fy + 400);
    if (o.room === 'deep') { K.fillStyle = rad(K, 540, 980, 60, 1100, [[0, '#2a6aa8'], [0.55, '#163f72'], [1, '#081a36']]); K.fillRect(-400, -400, SW + 800, SH + 800); }
    if (o.room === 'party') CC.beams(K, t, { n: 6 });
    if (o.room === 'spot') { K.save(); K.globalCompositeOperation = 'lighter'; K.fillStyle = lin(K, 0, 0, 0, fy + 200, [[0, 'rgba(255,240,200,0.22)'], [1, 'rgba(255,240,200,0.04)']]); K.beginPath(); K.moveTo(440, -100); K.lineTo(640, -100); K.lineTo(1000, fy + 160); K.lineTo(80, fy + 160); K.closePath(); K.fill(); K.restore(); }
    // subtle wall texture: big soft vertical panels
    if (o.room !== 'deep' && o.room !== 'sky' && o.room !== 'spot') { K.save(); K.globalAlpha = 0.05; for (let i = -1; i < 7; i++) { K.fillStyle = i % 2 ? '#ffffff' : '#000000'; K.fillRect(i * 190 - 40, -400, 95, fy + 400); } K.restore(); }
    if (o.room === 'sky') { for (let i = 0; i < 4; i++) cloud(K, ((hs(i + 3) * 1400 + t * (10 + i * 4)) % 1500) - 200, 520 + hs(i) * 520, 0.7 + hs(i * 7) * 0.6); }
    if (o.window) CC.window(K, o.window.x ?? 830, o.window.y ?? 780, o.window.w ?? 270, o.window.h ?? 330, Object.assign({ t, night: o.room === 'night' || o.room === 'party' }, o.window));
    if (fl) {
      // baseboard + floor
      if (R.base) { K.fillStyle = R.base; K.fillRect(-400, fy - 26, SW + 800, 26); K.fillStyle = 'rgba(0,0,0,0.18)'; K.fillRect(-400, fy - 4, SW + 800, 4); }
      K.fillStyle = lin(K, 0, fy, 0, SH + 200, [[0, fl[0]], [1, fl[1]]]); K.fillRect(-400, fy, SW + 800, SH + 600);
      if (o.room === 'night' || o.room === 'warm' || o.room === 'day') { K.save(); K.globalAlpha = 0.07; K.strokeStyle = '#000'; K.lineWidth = 3; for (let i = 1; i < 9; i++) { const y = fy + i * i * 9 + i * 18; K.beginPath(); K.moveTo(-400, y); K.lineTo(SW + 400, y); K.stroke(); } K.restore(); }
      if (o.room === 'clinic') { K.save(); K.globalAlpha = 0.12; K.strokeStyle = '#7d8a95'; K.lineWidth = 2; for (let i = -6; i < 14; i++) { K.beginPath(); K.moveTo(540 + i * 60, fy); K.lineTo(540 + i * 190, SH + 200); K.stroke(); } K.restore(); }
      K.fillStyle = lin(K, 0, fy, 0, fy + 90, [[0, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]); K.fillRect(-400, fy, SW + 800, 90);
    }
    if (o.bed) CC.bed(K, o.bed.x ?? 230, fy + 120, o.bed.w ?? 560, o.bed);
    if (o.lamp) CC.lamp(K, o.lamp.x ?? 860, fy + 60, Object.assign({ t }, o.lamp));
  }
  function cloud(K, x, y, s) { K.save(); K.translate(x, y); K.scale(s, s); K.fillStyle = 'rgba(255,255,255,0.85)'; K.beginPath(); [[0, 0, 60], [60, -22, 70], [130, 0, 55], [70, 18, 60]].forEach(([a, b, r]) => { K.moveTo(a + r, b); K.arc(a, b, r, 0, TAU); }); K.fill(); K.restore(); }

  // ═════════════ the stage ═════════════
  CC.stage = (K, t, o = {}, fn) => {
    const sc = typeof sceneAt === 'function' ? sceneAt(t) : null;
    const cam = sc && typeof camera === 'function' ? camera(t, sc) : { x: 0, y: 0, z: 1, r: 0 };
    const dr = o.drift ?? 1;   // the camera always breathes a little
    if (dr) { cam.x += Math.sin(t * 0.55) * 10 * dr; cam.y += Math.sin(t * 0.43 + 1) * 8 * dr; cam.z *= 1 + 0.012 * dr * Math.sin(t * 0.37); cam.r += 0.004 * dr * Math.sin(t * 0.31 + 2); }
    if (o.cam) { cam.x += o.cam.x || 0; cam.y += o.cam.y || 0; cam.z *= o.cam.z || 1; cam.r += o.cam.r || 0; }
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    K.fillStyle = '#10121e'; K.fillRect(0, 0, SW, SH);
    K.save();
    K.translate(SW / 2 + cam.x, SH / 2 + cam.y); K.rotate(cam.r || 0); K.scale(cam.z, cam.z); K.translate(-SW / 2, -SH / 2);
    if (o.room !== 'none') room(K, t, o);
    if (fn) { try { fn(K, t); } catch (e) { console.error('contador scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    K.restore();
    // soft vignette + top band for the captions
    K.fillStyle = rad(K, 540, 1000, 500, 1300, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(5,6,16,0.42)']]); K.fillRect(0, 0, SW, SH);
    const band = o.band ?? 0.85;
    if (band > 0) { K.fillStyle = lin(K, 0, 0, 0, 560, [[0, `rgba(8,10,24,${0.95 * band})`], [0.55, `rgba(8,10,24,${0.6 * band})`], [1, 'rgba(8,10,24,0)']]); K.fillRect(0, 0, SW, 560); }
    if (o.counter !== false) { try { counter(K, t); } catch (e) { console.error('contador counter: ' + e.message); } }
    if (o.captions !== false) { try { CC.captions(K, t); } catch (e) { console.error('contador captions: ' + e.message); } }
    K.restore();
  };

  // ═════════════ counter ═════════════
  CC.count = (typeof window.CC_COUNT !== 'undefined' && window.CC_COUNT) || CC.count || [];
  const CS = CC.countStyle = Object.assign({ x: 64, y: 548, pre: '×', big: true, bigX: 540, bigY: 720, col: '#f6c544', h: 92 }, CC.countStyle || {});
  CC.countAt = t => { let n = 0, t0 = -1; for (const [tt, v] of CC.count) if (t >= tt && tt >= t0) { n = v; t0 = tt; } return { n, t0 }; };
  const pillW = (K, h, s, n) => Math.max(h * 1.62, meas(K, s + n, { w: 1000, size: h * 0.56, fam: 'round' }) + h * 0.8);
  function pill(K, x, y, h, s, n, sc = 1, glow = 0) {
    const str = s + n, fs = h * 0.56, w = Math.max(h * 1.62, meas(K, str, { w: 1000, size: fs, fam: 'round' }) + h * 0.8);
    K.save(); K.translate(x + w / 2, y + h / 2); K.scale(sc, sc);
    if (glow > 0) CC.glow(K, 0, 0, w * 0.9, CS.col, 0.35 * glow);
    K.fillStyle = 'rgba(0,0,0,0.35)'; rr(K, -w / 2 + 3, -h / 2 + 8, w, h, h * 0.3); K.fill();
    K.fillStyle = lin(K, 0, -h / 2, 0, h / 2, [[0, '#23263a'], [1, '#0e1020']]); rr(K, -w / 2, -h / 2, w, h, h * 0.3); K.fill();
    K.strokeStyle = CS.col; K.lineWidth = Math.max(3, h * 0.055); rr(K, -w / 2, -h / 2, w, h, h * 0.3); K.stroke();
    txt(K, s, -w / 2 + h * 0.38 + fs * 0.25, 2, { w: 1000, size: fs * 0.82, fam: 'round', col: '#ffffff' });
    txt(K, String(n), -w / 2 + h * 0.38 + fs * 0.55, 2, { w: 1000, size: fs, fam: 'round', col: '#ffffff', align: 'left' });
    K.restore(); return w;
  }
  function counter(K, t) {
    if (!CC.count.length) return;
    const { n, t0 } = CC.countAt(t); if (!n) return;
    const prev = CC.count.filter(c => c[0] < t0).reduce((a, c) => c[0] >= a[0] ? c : a, [-1, 0])[1];
    const dt = t - t0, flyD = 0.32, hold = 0.5;
    const big = CS.big && dt < hold + flyD;
    const shown = big && dt < hold + flyD * 0.85 ? prev : n;
    const land = big ? hold + flyD : 0;
    const sc = 1 + CC.ring(t, t0 + land, 3.2, 7) * 0.16;
    if (shown) pill(K, CS.x, CS.y, CS.h, CS.pre, shown, sc, CC.win(t, t0 + land, t0 + land + 0.5, 0.05, 0.3));
    if (big) {
      const k = EZ.inOut(cl((dt - hold) / flyD));
      const pw = pillW(K, CS.h, CS.pre, n);
      const s = (dt < hold ? spr(dt, 2.4, 0.4) : 1) * lp(2.6, 1, k);
      const cx = lp(CS.bigX, CS.x + pw / 2, k), cy = lp(CS.bigY, CS.y + CS.h / 2, k);
      if (dt < hold) { K.save(); K.globalAlpha = 1 - dt / hold; K.strokeStyle = CS.col; K.lineWidth = 8; K.beginPath(); K.arc(CS.bigX, CS.bigY, 150 + dt * 600, 0, TAU); K.stroke(); K.restore(); }
      K.save(); K.translate(cx, cy); K.scale(s, s); pill(K, -pw / 2, -CS.h / 2, CS.h, CS.pre, n, 1, 1 - k); K.restore();
    }
  }

  // ═════════════ faces ═════════════
  CC.face = (K, cx, cy, sz, mood = 'smile', t = 0, o = {}) => {
    const ink = o.ink || '#1b1b26', look = o.look || [0, 0];
    const bl = (() => { const per = 3.3 + hs(Math.floor(sz)) * 1.2, ph = ((t + hs(cx * 0.01) * 3) % per); return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; })();
    const ex = sz * 0.36, ey = -sz * 0.06, er = o.white ? sz * 0.2 : sz * 0.11;
    K.save(); K.translate(cx, cy);
    const closed = mood === 'happy' || mood === 'sleepy' || mood === 'yawn' || mood === 'love';
    for (const side of [-1, 1]) {
      const x = side * ex, y = ey;
      if (mood === 'wink' && side === 1 || closed) {
        K.strokeStyle = ink; K.lineWidth = sz * 0.07; K.lineCap = 'round'; K.beginPath();
        if (mood === 'happy' || mood === 'wink') K.arc(x, y + er * 0.4, er * 0.9, Math.PI * 1.1, Math.PI * 1.9);
        else if (mood === 'love') { K.fillStyle = C.red; heartPath(K, x, y, er * 1.5); K.fill(); continue; }
        else { K.moveTo(x - er, y + er * 0.2); K.quadraticCurveTo(x, y + er * (mood === 'yawn' ? -0.3 : 0.9), x + er, y + er * 0.2); }
        K.stroke(); continue;
      }
      if (mood === 'dizzy') { K.strokeStyle = ink; K.lineWidth = sz * 0.06; K.beginPath(); for (let a = 0; a < 3 * TAU; a += 0.3) { const r = er * a / (3 * TAU) * 1.2; a ? K.lineTo(x + Math.cos(a + t * 6) * r, y + Math.sin(a + t * 6) * r) : K.moveTo(x, y); } K.stroke(); continue; }
      const sy = 1 - bl * 0.92;
      if (o.white) {
        K.fillStyle = '#ffffff'; K.beginPath(); K.ellipse(x, y, er, er * 1.12 * sy, 0, 0, TAU); K.fill();
        K.strokeStyle = 'rgba(0,0,0,0.25)'; K.lineWidth = 2.5; K.stroke();
        if (sy > 0.3) { const pr = er * (mood === 'shock' ? 0.36 : 0.52); K.fillStyle = ink; K.beginPath(); K.ellipse(x + look[0] * er * 0.38, y + look[1] * er * 0.35 + er * 0.08, pr, pr * sy, 0, 0, TAU); K.fill();
          K.fillStyle = '#fff'; K.beginPath(); K.arc(x + look[0] * er * 0.38 + pr * 0.35, y + look[1] * er * 0.35 - pr * 0.25, pr * 0.32, 0, TAU); K.fill(); }
      } else {
        K.fillStyle = ink; K.beginPath(); K.ellipse(x + look[0] * er * 0.5, y + look[1] * er * 0.4, er * (mood === 'shock' ? 1.15 : 1), er * 1.25 * sy, 0, 0, TAU); K.fill();
        if (sy > 0.4) { K.fillStyle = '#fff'; K.beginPath(); K.arc(x + look[0] * er * 0.5 + er * 0.35, y - er * 0.4, er * 0.36, 0, TAU); K.fill(); }
      }
      if (mood === 'cool') { K.fillStyle = ink; rr(K, x - er * 1.7, y - er * 1.1, er * 3.4, er * 1.9, er * 0.6); K.fill(); }
    }
    if (mood === 'cool') { K.strokeStyle = ink; K.lineWidth = sz * 0.05; K.beginPath(); K.moveTo(-ex + er, ey); K.lineTo(ex - er, ey); K.stroke(); }
    // brows
    const bt = { worried: [0.35, -1], sad: [0.25, -1], angry: [0.4, 1], shock: [-0.5, 0], meh: [0, 0.4], sleepy: [0.1, 0] }[mood];
    if (bt) { K.strokeStyle = ink; K.lineWidth = sz * 0.065; K.lineCap = 'round'; for (const side of [-1, 1]) { const x = side * ex, y = ey - er * (o.white ? 1.75 : 2.3) - bt[0] * sz * 0.05; const tilt = bt[1] * sz * 0.07; K.beginPath(); K.moveTo(x - side * er * 0.95, y + (bt[1] > 0 ? -tilt : tilt) * -1); K.lineTo(x + side * er * 0.95, y + (bt[1] > 0 ? tilt : -tilt) * -1); K.stroke(); } }
    // mouth
    const my = sz * 0.36; K.strokeStyle = ink; K.fillStyle = ink; K.lineWidth = sz * 0.07; K.lineCap = 'round'; K.lineJoin = 'round';
    K.beginPath();
    switch (mood) {
      case 'grin': case 'happy': case 'love': K.moveTo(-sz * 0.3, my - sz * 0.06); K.quadraticCurveTo(0, my + sz * 0.42, sz * 0.3, my - sz * 0.06); K.closePath(); K.fill();
        K.fillStyle = '#e8657a'; K.beginPath(); K.ellipse(0, my + sz * 0.13, sz * 0.13, sz * 0.06, 0, 0, TAU); K.fill(); break;
      case 'shock': case 'yawn': { const k = mood === 'yawn' ? 1.4 + 0.15 * Math.sin(t * 3) : 1; K.ellipse(0, my + sz * 0.06, sz * 0.12 * k, sz * 0.16 * k, 0, 0, TAU); K.fill(); K.fillStyle = '#e8657a'; K.beginPath(); K.ellipse(0, my + sz * 0.06 + sz * 0.09 * k, sz * 0.08 * k, sz * 0.05 * k, 0, 0, TAU); K.fill(); break; }
      case 'sad': case 'worried': K.moveTo(-sz * 0.2, my + sz * 0.12); K.quadraticCurveTo(0, my - sz * (mood === 'sad' ? 0.1 : 0.02), sz * 0.2, my + sz * 0.12); K.stroke(); break;
      case 'angry': K.moveTo(-sz * 0.2, my + sz * 0.1); K.quadraticCurveTo(0, my - sz * 0.06, sz * 0.2, my + sz * 0.1); K.stroke(); break;
      case 'meh': case 'sleepy': case 'cool': K.moveTo(-sz * 0.15, my + sz * 0.04); K.lineTo(sz * 0.15, my + sz * 0.02); K.stroke(); break;
      case 'dizzy': K.moveTo(-sz * 0.2, my + sz * 0.05); for (let i = 1; i <= 4; i++) K.lineTo(-sz * 0.2 + i * sz * 0.1, my + sz * (i % 2 ? -0.02 : 0.08)); K.stroke(); break;
      default: K.moveTo(-sz * 0.24, my - sz * 0.02); K.quadraticCurveTo(0, my + sz * 0.26, sz * 0.24, my - sz * 0.02); K.stroke();
    }
    if (o.cheeks !== false && ['smile', 'grin', 'happy', 'love', 'wink'].includes(mood)) { K.fillStyle = 'rgba(240,110,130,0.35)'; for (const s of [-1, 1]) { K.beginPath(); K.ellipse(s * ex * 1.25, my - sz * 0.05, sz * 0.13, sz * 0.08, 0, 0, TAU); K.fill(); } }
    K.restore();
  };
  function heartPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.35); c.bezierCurveTo(x - s * 0.9, y - s * 0.2, x - s * 0.45, y - s * 0.85, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.45, y - s * 0.85, x + s * 0.9, y - s * 0.2, x, y + s * 0.35); c.closePath(); }

  // ═════════════ blobs with faces ═════════════
  const BLOBCOL = { brain: '#f4a7c8', heart: '#ef5a6f', drop: '#5aa3f2', cube: '#f0a58a', bean: '#f7b27a', cell: '#8fdc9a', cloud: '#e7ecf7', star: '#ffd04a', pill: '#ffffff', tooth: '#fbfaf4' };
  function blobPath(c, kind, t) {
    const w = (a, k = 1) => 1 + Math.sin(t * 2.2 + a) * 0.012 * k;
    switch (kind) {
      case 'brain': { c.beginPath(); const n = 9; for (let i = 0; i <= n * 6; i++) { const a = i / (n * 6) * TAU; const bump = 1 + 0.06 * Math.pow(Math.abs(Math.sin(a * n / 2)), 0.6); const rx = 165 * bump * w(a), ry = 128 * bump * w(a + 1); const x = Math.cos(a) * rx, y = Math.sin(a) * ry * (Math.sin(a) > 0 ? 0.9 : 1.05); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); return; }
      case 'heart': c.beginPath(); c.moveTo(0, 150); c.bezierCurveTo(-200, 20, -190, -150, -85, -150); c.bezierCurveTo(-30, -150, 0, -110, 0, -80); c.bezierCurveTo(0, -110, 30, -150, 85, -150); c.bezierCurveTo(190, -150, 200, 20, 0, 150); c.closePath(); return;
      case 'drop': c.beginPath(); c.moveTo(0, -175); c.bezierCurveTo(40, -110, 125, -30, 125, 55); c.bezierCurveTo(125, 130, 70, 165, 0, 165); c.bezierCurveTo(-70, 165, -125, 130, -125, 55); c.bezierCurveTo(-125, -30, -40, -110, 0, -175); c.closePath(); return;
      case 'cube': rr(c, -150, -135, 300, 270, 60); return;
      case 'bean': c.beginPath(); c.moveTo(-60, -140); c.bezierCurveTo(60, -170, 170, -90, 150, 30); c.bezierCurveTo(135, 130, 40, 160, -20, 120); c.bezierCurveTo(-60, 95, -60, 50, -110, 40); c.bezierCurveTo(-190, 25, -170, -115, -60, -140); c.closePath(); return;
      case 'cell': c.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, r = 150 * (1 + 0.04 * Math.sin(a * 5 + t * 2)); i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); } c.closePath(); return;
      case 'cloud': c.beginPath(); [[-90, 20, 85], [0, -40, 105], [95, 15, 85], [0, 50, 90]].forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }); return;
      case 'star': c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 78 : 170; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); return;
      case 'pill': rr(c, -170, -80, 340, 160, 80); return;
      case 'tooth': c.beginPath(); c.moveTo(-120, -110); c.bezierCurveTo(-60, -160, -20, -120, 0, -125); c.bezierCurveTo(20, -120, 60, -160, 120, -110); c.bezierCurveTo(160, -60, 120, 20, 100, 60); c.bezierCurveTo(85, 120, 70, 170, 45, 165); c.bezierCurveTo(20, 160, 20, 80, 0, 80); c.bezierCurveTo(-20, 80, -20, 160, -45, 165); c.bezierCurveTo(-70, 170, -85, 120, -100, 60); c.bezierCurveTo(-120, 20, -160, -60, -120, -110); c.closePath(); return;
    }
    c.beginPath(); c.arc(0, 0, 150, 0, TAU);
  }
  CC.blob = (K, x, y, s, st = {}) => {
    const kind = st.kind || 'brain', col = st.col || BLOBCOL[kind] || '#f4a7c8', t = st.t || 0;
    const sq = st.squash || 0, bob = Math.sin(t * 2.4 + x * 0.01) * 14;
    K.save(); K.translate(x, y + bob);
    shadowEll(K, 0, 190 * s - bob, 150 * s, 24 * s, 0.25);
    K.scale(s * (1 + sq * 0.18), s * (1 - sq * 0.16)); K.translate(0, sq * 20);
    K.rotate(((st.rot || 0) + 3 * Math.sin(t * 1.6 + x * 0.02)) * DEG);
    // drop shadow + body
    K.save(); K.translate(6, 12); blobPath(K, kind, t); K.fillStyle = 'rgba(10,8,30,0.25)'; K.fill(); K.restore();
    blobPath(K, kind, t);
    K.fillStyle = rad(K, -60, -80, 10, 260, [[0, shade(col, 0.32)], [0.55, col], [1, shade(col, -0.22)]]); K.fill();
    K.lineWidth = 7; K.strokeStyle = shade(col, -0.45); K.stroke();
    if (kind === 'pill') { K.save(); blobPath(K, kind, t); K.clip(); K.fillStyle = st.col2 || C.red; K.fillRect(0, -100, 200, 200); K.restore(); blobPath(K, kind, t); K.stroke(); }
    if (kind === 'brain') { K.save(); blobPath(K, kind, t); K.clip(); K.strokeStyle = shade(col, -0.32); K.lineWidth = 7; K.lineCap = 'round';
      [[-130, -60, -70, -95, -30, -60], [10, -105, 60, -80, 80, -40], [-120, 40, -80, 10, -40, 30], [50, 30, 100, 0, 135, 25], [-40, -20, 0, -40, 30, -10], [-10, 85, 30, 70, 60, 92]].forEach(([a, b, c2, d, e, f]) => { K.beginPath(); K.moveTo(a, b); K.quadraticCurveTo(c2, d, e, f); K.stroke(); });
      K.restore(); }
    if (kind === 'cell') { K.fillStyle = rgba(shade(col, -0.35), 0.55); K.beginPath(); K.arc(55, -50, 40, 0, TAU); K.fill(); }
    if (kind === 'heart' || kind === 'drop' || kind === 'cube' || kind === 'bean') { K.fillStyle = 'rgba(255,255,255,0.35)'; K.beginPath(); K.ellipse(-70, -70, 34, 18, -0.6, 0, TAU); K.fill(); }
    if (st.mood !== false) CC.face(K, 0, kind === 'drop' ? 40 : kind === 'heart' ? -10 : kind === 'star' ? 10 : 6, kind === 'pill' ? 90 : 120, st.mood || 'smile', t, { look: st.look, cheeks: st.cheeks });
    K.restore();
    if (st.label) { const ls = st.labelSize || 44; txt(K, st.label, x, y + 215 * s + ls * 0.6, { w: 800, size: ls, col: st.labelCol || '#ffffff' }); }
  };

  // ═════════════ the character ═════════════
  // arm angles in degrees from straight down (+ = away from the body), [shoulder, elbow]; legs [hip spread]
  const POSES = {
    idle: { L: [8, 6], R: [8, 6] }, cheer: { L: [160, 20], R: [160, 20] }, wave: { L: [8, 6], R: [130, 60] },
    point: { L: [10, 5], R: [95, -5] }, shrug: { L: [55, -100], R: [55, -100] }, think: { L: [20, 10], R: [60, -200] },
    worried: { L: [25, -130], R: [25, -130] }, hold: { L: [35, -75], R: [35, -75] }, hips: { L: [40, -95], R: [40, -95] },
    yawn: { L: [10, 6], R: [150, 25] }, facepalm: { L: [8, 6], R: [150, 50] }, run: { L: [50, -80], R: [-30, -70] },
  };
  CC.POSES = POSES;
  CC.pose = (t, keys, blend = 0.22) => {
    let cur = keys[0][1], prev = keys[0][1], t0 = -9;
    for (const [tt, p] of keys) if (t >= tt) { prev = cur; cur = p; t0 = tt; }
    return { pose: cur, poseFrom: prev, mix: EZ.inOut(cl((t - t0) / blend)) };
  };
  CC.moodAt = (t, keys) => { let m = keys[0][1]; for (const [tt, v] of keys) if (t >= tt) m = v; return m; };
  const HAIR = { dark: '#2a1d18', brown: '#5a3622', black: '#151321', ginger: '#c2582c', blond: '#e2b04a', grey: '#b9b6bd' };
  CC.kid = (K, x, y, s = 1, st = {}) => {
    const t = st.t || 0, flip = st.flip || 1;
    const P0 = POSES[st.poseFrom || st.pose || 'idle'] || POSES.idle, P1 = POSES[st.pose || 'idle'] || POSES.idle, k = st.mix ?? 1;
    const idle = st.idle ?? 1, sw = (side, j) => idle * (j ? 6 : 4) * Math.sin(t * (2.2 + j * 0.7) + (side === 'L' ? 0 : 1.9) + x * 0.01);
    const ang = (side, j) => lp(P0[side][j], P1[side][j], k) + sw(side, j);
    const shirt = st.shirt || C.teal, pants = st.pants || '#2c3350', skin = st.skin || C.skin, hairC = HAIR[st.hairCol] || st.hairCol || HAIR.dark;
    const breath = Math.sin(t * 2.1 + x * 0.003) * 4, hop = st.hop || 0;
    const anchors = {};
    K.save(); K.translate(x, y); K.scale(s * flip, s);
    shadowEll(K, 0, 6, 120 + hop * 0.3, 20, 0.32);
    K.translate(0, -hop); K.rotate(((st.lean || 0) + idle * 1.6 * Math.sin(t * 1.7 + x * 0.02)) * DEG);
    // legs
    const legSw = st.pose === 'run' ? Math.sin(t * 12) * 18 : 0;
    for (const side of [-1, 1]) {
      K.save(); K.translate(side * 34, -200); K.rotate((side * 3 + side * legSw) * DEG);
      K.fillStyle = body(K, -24, 0, 48, 190, pants); rr(K, -25, 0, 50, 180, 22); K.fill();
      K.fillStyle = st.shoe || '#f4f4f6'; rr(K, -30 + side * 6, 168, 64, 34, 16); K.fill(); K.fillStyle = 'rgba(0,0,0,0.18)'; K.fillRect(-30 + side * 6, 192, 64, 8);
      K.restore();
    }
    // torso
    const tw = 210, th = 250, ty = -440 + breath;
    if (st.coat) { K.fillStyle = body(K, -tw / 2, ty, tw, th + 40, '#f3f5f8'); rr(K, -tw / 2 - 6, ty, tw + 12, th + 50, 64); K.fill(); K.fillStyle = shirt; K.beginPath(); K.moveTo(-36, ty + 4); K.lineTo(0, ty + 90); K.lineTo(36, ty + 4); K.fill(); K.strokeStyle = '#c9ced8'; K.lineWidth = 4; K.beginPath(); K.moveTo(0, ty + 90); K.lineTo(0, ty + th + 40); K.stroke(); }
    else {
      K.fillStyle = body(K, -tw / 2, ty, tw, th, shirt); rr(K, -tw / 2, ty, tw, th, 70); K.fill();
      K.fillStyle = shade(shirt, -0.2); rr(K, -tw / 2 + 6, ty + th - 34, tw - 12, 30, 14); K.fill();   // ribbed hem
      if (st.pj) { K.save(); rr(K, -tw / 2, ty, tw, th, 70); K.clip(); K.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = -3; i < 6; i++) K.fillRect(i * 50, ty, 22, th); K.restore(); }
      else { K.fillStyle = shade(shirt, -0.25); K.beginPath(); K.ellipse(0, ty + 6, 46, 20, 0, 0, Math.PI); K.fill(); }
    }
    // arms (behind-body shading handled by order: both after the torso)
    for (const side of [-1, 1]) {
      const sKey = side < 0 ? 'L' : 'R';
      const a1 = ang(sKey, 0) * DEG, a2 = ang(sKey, 1) * DEG, sx = side * (tw / 2 - 18), sy = ty + 44;
      const L1 = 118, L2 = 112;
      const ex = sx + Math.sin(a1) * L1 * side, ey = sy + Math.cos(a1) * L1;
      const a12 = a1 + a2; const hx = ex + Math.sin(a12) * L2 * side, hy = ey + Math.cos(a12) * L2;
      K.lineCap = 'round'; K.lineJoin = 'round'; K.strokeStyle = st.coat ? '#e9ecf2' : shade(shirt, -0.04); K.lineWidth = 50;
      K.beginPath(); K.moveTo(sx, sy); K.lineTo(ex, ey); K.lineTo(hx, hy); K.stroke();
      K.strokeStyle = 'rgba(0,0,0,0.08)'; K.lineWidth = 8; K.beginPath(); K.moveTo(sx + side * 14, sy + 10); K.lineTo(ex + side * 14, ey); K.stroke();
      K.fillStyle = skin; K.beginPath(); K.arc(hx, hy, 28, 0, TAU); K.fill(); K.strokeStyle = shade(skin, -0.2); K.lineWidth = 3; K.stroke();
      anchors['hand' + sKey] = { x: x + hx * s * flip, y: y + (hy - hop) * s };
    }
    // head
    const hx0 = 0, hy0 = ty - 108 + (st.pose === 'facepalm' ? 8 : 0), hr = 118;
    K.save(); K.translate(hx0, hy0); K.rotate(((st.tilt || 0) + idle * 3 * Math.sin(t * 1.3 + 0.7 + x * 0.013)) * DEG);
    K.fillStyle = skin; for (const side of [-1, 1]) { K.beginPath(); K.ellipse(side * hr * 0.97, 14, 24, 32, 0, 0, TAU); K.fill(); }
    K.fillStyle = rad(K, -40, -50, 10, hr * 1.3, [[0, shade(skin, 0.14)], [0.6, skin], [1, shade(skin, -0.16)]]); K.beginPath(); K.arc(0, 0, hr, 0, TAU); K.fill();
    K.strokeStyle = shade(skin, -0.25); K.lineWidth = 3; K.stroke();
    hairDraw(K, st.hair || 'tuft', hr, hairC, t);
    if (st.glasses) { K.strokeStyle = '#22222e'; K.lineWidth = 6; for (const sd of [-1, 1]) { K.beginPath(); K.arc(sd * 42, -6, 30, 0, TAU); K.stroke(); } K.beginPath(); K.moveTo(-12, -8); K.lineTo(12, -8); K.stroke(); }
    CC.face(K, 0, 6, 118, st.mood || 'smile', t, { white: true, look: st.look || [0, 0], cheeks: st.blush !== false });
    if (st.sweat) { K.globalAlpha = cl(st.sweat); K.fillStyle = '#9fd8ff'; K.beginPath(); K.moveTo(hr * 0.75, -hr * 0.55); K.quadraticCurveTo(hr * 0.95, -hr * 0.2, hr * 0.75, -hr * 0.18); K.quadraticCurveTo(hr * 0.55, -hr * 0.2, hr * 0.75, -hr * 0.55); K.fill(); K.globalAlpha = 1; }
    K.restore();
    K.restore();
    anchors.head = { x: x + hx0 * s * flip, y: y + (hy0 - hop) * s }; anchors.top = { x: x, y: y + (hy0 - hr - hop) * s };
    if (st.zzz) CC.zzz(K, anchors.head.x + 110 * s * flip, anchors.head.y - 120 * s, t);
    return anchors;
  };
  function hairDraw(K, kind, r, col, t) {
    K.fillStyle = col; K.strokeStyle = shade(col, -0.3); K.lineWidth = 3;
    switch (kind) {
      case 'bald': return;
      case 'cap': K.fillStyle = col; K.beginPath(); K.arc(0, -r * 0.18, r * 1.0, Math.PI * 1.02, Math.PI * 1.98); K.closePath(); K.fill(); K.fillStyle = shade(col, -0.15); rr(K, -r * 1.05, -r * 0.3, r * 1.75, r * 0.2, r * 0.1); K.fill(); return;
      case 'bob': K.beginPath(); K.moveTo(-r * 1.08, r * 0.45); K.quadraticCurveTo(-r * 1.25, -r * 1.1, 0, -r * 1.08); K.quadraticCurveTo(r * 1.25, -r * 1.1, r * 1.08, r * 0.45); K.lineTo(r * 0.82, r * 0.42); K.quadraticCurveTo(r * 0.9, -r * 0.35, r * 0.2, -r * 0.5); K.quadraticCurveTo(-r * 0.6, -r * 0.2, -r * 0.82, r * 0.42); K.closePath(); K.fill(); return;
      case 'bun': K.beginPath(); K.arc(0, -r * 1.05, r * 0.36, 0, TAU); K.fill(); K.beginPath(); K.arc(0, -r * 0.1, r * 1.03, Math.PI * 1.03, Math.PI * 1.97); K.quadraticCurveTo(r * 0.3, -r * 0.62, -r * 0.95, -r * 0.3); K.closePath(); K.fill(); return;
      case 'curly': for (let i = 0; i < 11; i++) { const a = Math.PI * (1.0 + i / 10), rr2 = r * 0.98; K.beginPath(); K.arc(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.92 - r * 0.05, r * 0.26, 0, TAU); K.fill(); } K.beginPath(); K.arc(0, -r * 0.4, r * 0.75, Math.PI, 0); K.fill(); return;
      default: // tuft: short cap of hair with a front swoosh and a cowlick
        K.beginPath(); K.moveTo(-r * 0.98, -r * 0.05); K.quadraticCurveTo(-r * 1.05, -r * 1.0, -r * 0.1, -r * 1.04); K.quadraticCurveTo(r * 0.95, -r * 1.02, r * 0.98, -r * 0.12);
        K.quadraticCurveTo(r * 0.7, -r * 0.55, r * 0.2, -r * 0.5); K.quadraticCurveTo(-r * 0.25, -r * 0.62, -r * 0.55, -r * 0.4); K.quadraticCurveTo(-r * 0.8, -r * 0.3, -r * 0.98, -r * 0.05); K.closePath(); K.fill();
        K.beginPath(); K.moveTo(-r * 0.05, -r * 1.02); K.quadraticCurveTo(r * 0.05 + Math.sin(t * 2) * 3, -r * 1.42, r * 0.32, -r * 1.3); K.quadraticCurveTo(r * 0.14, -r * 1.16, r * 0.16, -r * 1.0); K.closePath(); K.fill();
        K.fillStyle = 'rgba(255,255,255,0.12)'; K.beginPath(); K.ellipse(-r * 0.35, -r * 0.82, r * 0.28, r * 0.08, -0.3, 0, TAU); K.fill();
    }
  }

  // ═════════════ furniture ═════════════
  CC.window = (K, x, y, w, h, o = {}) => {
    const t = o.t || 0, fr = 16;
    K.save(); K.translate(x - w / 2, y - h / 2);
    K.fillStyle = 'rgba(0,0,0,0.25)'; rr(K, 8, 14, w, h, 10); K.fill();
    const sky = o.night ? lin(K, 0, 0, 0, h, [[0, '#0d1238'], [1, '#2a3577']]) : lin(K, 0, 0, 0, h, [[0, '#7cc2f2'], [1, '#d8eefb']]);
    K.fillStyle = sky; K.fillRect(0, 0, w, h);
    K.save(); K.beginPath(); K.rect(0, 0, w, h); K.clip();
    if (o.night) {
      for (let i = 0; i < 14; i++) { const a = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7)); K.fillStyle = `rgba(255,255,255,${a})`; K.beginPath(); K.arc(hs(i * 3.3) * w, hs(i * 5.1) * h * 0.8, 2 + hs(i) * 2.4, 0, TAU); K.fill(); }
      const mx = w * 0.68, my = h * 0.3, mr = Math.min(w, h) * 0.16;
      CC.glow(K, mx, my, mr * 3, '#cfd8ff', 0.25);
      K.fillStyle = '#f5f2dc'; K.beginPath(); K.arc(mx, my, mr, 0, TAU); K.fill(); K.fillStyle = o.night ? '#1a2150' : sky; K.beginPath(); K.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.88, 0, TAU); K.fill();
    } else if (o.sun !== false) {
      const sx = w * 0.62, sy = h * 0.32 + Math.sin(t * 0.4) * 4; CC.glow(K, sx, sy, 110, '#fff3b0', 0.6); K.fillStyle = '#ffd34d'; K.beginPath(); K.arc(sx, sy, 42, 0, TAU); K.fill();
      cloud(K, w * 0.15 + (t * 8) % (w * 0.6), h * 0.72, 0.45);
    }
    K.restore();
    K.strokeStyle = o.frame || '#e9edf5'; K.lineWidth = fr; rr(K, 0, 0, w, h, 6); K.stroke();
    K.lineWidth = fr * 0.6; K.beginPath(); K.moveTo(w / 2, 0); K.lineTo(w / 2, h); K.moveTo(0, h / 2); K.lineTo(w, h / 2); K.stroke();
    K.fillStyle = o.frame || '#e9edf5'; K.fillRect(-18, h + 4, w + 36, 16);
    K.restore();
  };
  CC.bed = (K, x, y, w, o = {}) => {
    const col = o.col || '#3e6fd8';
    K.save(); K.translate(x - w / 2, y);
    shadowEll(K, w / 2, 10, w * 0.6, 26, 0.3);
    K.fillStyle = body(K, 0, -150, w, 150, '#7a5034'); rr(K, -10, -250, 40, 260, 12); K.fill();   // headboard post
    K.fillStyle = body(K, 0, -110, w, 110, '#f1f1f6'); rr(K, 0, -150, w, 100, 30); K.fill();      // mattress
    K.fillStyle = body(K, 0, -170, w * 0.4, 70, '#ffffff'); rr(K, 34, -205, w * 0.3, 70, 32); K.fill();   // pillow
    K.fillStyle = body(K, w * 0.25, -175, w * 0.75, 140, col); K.beginPath(); K.moveTo(w * 0.28, -150); K.quadraticCurveTo(w * 0.5, -180, w + 4, -160); K.lineTo(w + 8, -40); K.quadraticCurveTo(w * 0.6, -24, w * 0.26, -46); K.closePath(); K.fill();
    K.strokeStyle = 'rgba(255,255,255,0.18)'; K.lineWidth = 4; for (let i = 1; i < 4; i++) { K.beginPath(); K.moveTo(w * (0.3 + i * 0.17), -160); K.quadraticCurveTo(w * (0.34 + i * 0.17), -100, w * (0.3 + i * 0.17), -46); K.stroke(); }
    K.fillStyle = body(K, 0, -50, w, 50, '#6b4630'); rr(K, -10, -56, w + 20, 46, 12); K.fill();
    K.restore();
  };
  CC.lamp = (K, x, y, o = {}) => {
    const on = o.on ?? 1;
    K.save(); K.translate(x, y);
    shadowEll(K, 0, 4, 110, 18, 0.3);
    K.fillStyle = body(K, -90, -150, 180, 150, '#8a5a3a'); rr(K, -90, -150, 180, 150, 14); K.fill();
    K.fillStyle = 'rgba(0,0,0,0.15)'; K.fillRect(-80, -80, 160, 4);
    K.fillStyle = '#3b2a20'; K.fillRect(-6, -210, 12, 60);
    if (on > 0) CC.glow(K, 0, -235, 200, '#ffd27a', 0.45 * on);
    K.fillStyle = mix('#a08a6a', '#fff2c4', on); K.beginPath(); K.arc(0, -235, 34, 0, TAU); K.fill();
    K.restore();
  };
  CC.sofa = (K, x, y, w, o = {}) => {
    const col = o.col || '#3f7be0';
    K.save(); K.translate(x - w / 2, y); shadowEll(K, w / 2, 6, w * 0.58, 22, 0.3);
    K.fillStyle = body(K, 0, -300, w, 220, col); rr(K, 30, -300, w - 60, 200, 50); K.fill();
    K.fillStyle = body(K, 0, -160, w, 120, shade(col, 0.05)); rr(K, 20, -170, w - 40, 110, 34); K.fill();
    for (const ax of [0, w - 80]) { K.fillStyle = body(K, ax, -230, 80, 200, shade(col, -0.05)); rr(K, ax, -230, 80, 190, 40); K.fill(); }
    K.fillStyle = '#5a3b26'; K.fillRect(40, -40, 18, 40); K.fillRect(w - 58, -40, 18, 40);
    K.restore();
  };
  CC.table = (K, x, y, w, o = {}) => {
    const col = o.col || '#9a6b45'; K.save(); K.translate(x - w / 2, y); shadowEll(K, w / 2, 4, w * 0.55, 18, 0.3);
    K.fillStyle = shade(col, -0.25); K.fillRect(30, -190, 26, 190); K.fillRect(w - 56, -190, 26, 190);
    K.fillStyle = body(K, 0, -215, w, 40, col); rr(K, 0, -215, w, 36, 12); K.fill(); K.restore();
  };

  // ═════════════ props ═════════════
  CC.loading = (K, x, y, w, p, label = 'LOADING...', o = {}) => {
    const h = o.h || 110; p = cl(p);
    K.save(); K.translate(x - w / 2, y - h / 2);
    K.fillStyle = 'rgba(0,0,0,0.3)'; rr(K, 4, 10, w, h, 18); K.fill();
    K.fillStyle = lin(K, 0, 0, 0, h, [[0, '#262838'], [1, '#121320']]); rr(K, 0, 0, w, h, 18); K.fill();
    const bw = w * 0.2, bx = 24, bh = h - 40;
    K.fillStyle = '#3a3d52'; rr(K, bx, 20, bw, bh, 10); K.fill();
    const bc = p < 0.35 ? C.red : p < 0.7 ? C.gold : C.green;
    K.fillStyle = bc; rr(K, bx, 20, Math.max(16, bw * p), bh, 10); K.fill();
    const fs = CC.fit(label, h * 0.36, w - bw - 70, { w: 900 });
    txt(K, label, bx + bw + 24, h / 2 + 2, { w: 900, size: fs, col: '#ffffff', align: 'left', ls: 1 });
    if (o.pct !== false) txt(K, Math.round(p * 100) + ' %', w / 2, h + 46, { w: 900, size: 44, col: '#ffffff' });
    K.restore();
  };
  CC.calendar = (K, x, y, w, h, o = {}) => {
    const t = o.t || 0, cols = o.cols || 7, cells = o.cells || 35, rows = Math.ceil(cells / cols), col = o.col || C.blue;
    K.save(); K.translate(x, y);
    K.fillStyle = 'rgba(10,10,30,0.28)'; rr(K, 8, 18, w, h, 26); K.fill();
    K.fillStyle = lin(K, 0, 0, 0, h, [[0, '#ffffff'], [1, '#e8ecf3']]); rr(K, 0, 0, w, h, 26); K.fill();
    const hh = Math.min(120, h * 0.17);
    K.save(); rr(K, 0, 0, w, h, 26); K.clip(); K.fillStyle = body(K, 0, 0, w, hh, col); K.fillRect(0, 0, w, hh); K.restore();
    for (let i = 0; i < 2; i++) { K.fillStyle = '#c9cfdb'; rr(K, w * (0.28 + i * 0.44) - 10, -22, 20, 48, 10); K.fill(); }
    if (o.title) txt(K, o.title, w / 2, hh / 2 + 4, { w: 900, size: CC.fit(o.title, hh * 0.46, w - 60, { w: 900 }), col: '#ffffff', ls: 1 });
    const pad = 26, gw = (w - pad * 2) / cols, gh = (h - hh - pad * 2) / rows, cs = Math.min(gw, gh) * 0.82;
    for (let i = 0; i < cells; i++) {
      const cx = pad + (i % cols + 0.5) * gw, cy = hh + pad + (Math.floor(i / cols) + 0.5) * gh;
      const tk = o.t0 != null ? CC.pop(t, o.t0 + i * (o.step || 0.07)) : 1;
      const marked = i < (o.ticks || 0) && tk > 0.01;
      K.fillStyle = i === o.today ? rgba(col, 0.25) : '#dfe4ed'; rr(K, cx - cs / 2, cy - cs / 2, cs, cs, 10); K.fill();
      if (marked) {
        K.save(); K.translate(cx, cy); K.scale(tk, tk);
        const m = o.mark || 'check';
        if (m === 'check') { K.strokeStyle = C.green; K.lineWidth = cs * 0.15; K.lineCap = 'round'; K.lineJoin = 'round'; K.beginPath(); K.moveTo(-cs * 0.3, 0); K.lineTo(-cs * 0.08, cs * 0.24); K.lineTo(cs * 0.34, -cs * 0.26); K.stroke(); }
        else if (m === 'cross') { K.strokeStyle = C.red; K.lineWidth = cs * 0.15; K.lineCap = 'round'; K.beginPath(); K.moveTo(-cs * 0.26, -cs * 0.26); K.lineTo(cs * 0.26, cs * 0.26); K.moveTo(cs * 0.26, -cs * 0.26); K.lineTo(-cs * 0.26, cs * 0.26); K.stroke(); }
        else { K.fillStyle = col; K.beginPath(); K.arc(0, 0, cs * 0.28, 0, TAU); K.fill(); }
        K.restore();
      }
    }
    K.restore();
  };
  CC.clock = (K, x, y, r, t, o = {}) => {
    const hrs = o.time != null ? o.time : t * (o.speed || 0.2);
    K.save(); K.translate(x, y);
    K.fillStyle = 'rgba(0,0,0,0.25)'; K.beginPath(); K.arc(6, 12, r, 0, TAU); K.fill();
    K.fillStyle = o.rim || '#e9475e'; K.beginPath(); K.arc(0, 0, r, 0, TAU); K.fill();
    K.fillStyle = rad(K, -r * 0.3, -r * 0.3, 0, r, [[0, '#ffffff'], [1, '#e7eaf0']]); K.beginPath(); K.arc(0, 0, r * 0.84, 0, TAU); K.fill();
    K.fillStyle = '#2a2c3c'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; K.beginPath(); K.arc(Math.sin(a) * r * 0.7, -Math.cos(a) * r * 0.7, i % 3 ? r * 0.025 : r * 0.05, 0, TAU); K.fill(); }
    K.lineCap = 'round'; K.strokeStyle = '#2a2c3c';
    const ha = hrs / 12 * TAU, ma = (hrs % 1) * TAU;
    K.lineWidth = r * 0.08; K.beginPath(); K.moveTo(0, 0); K.lineTo(Math.sin(ha) * r * 0.42, -Math.cos(ha) * r * 0.42); K.stroke();
    K.lineWidth = r * 0.05; K.beginPath(); K.moveTo(0, 0); K.lineTo(Math.sin(ma) * r * 0.62, -Math.cos(ma) * r * 0.62); K.stroke();
    K.fillStyle = o.rim || '#e9475e'; K.beginPath(); K.arc(0, 0, r * 0.07, 0, TAU); K.fill();
    K.restore();
  };
  CC.battery = (K, x, y, w, p, t = 0) => {
    p = cl(p); const h = w * 0.5, col = p < 0.25 ? C.red : p < 0.55 ? C.gold : C.green;
    K.save(); K.translate(x - w / 2, y - h / 2);
    K.fillStyle = 'rgba(0,0,0,0.3)'; rr(K, 6, 12, w, h, h * 0.22); K.fill();
    K.fillStyle = '#ffffff'; rr(K, 0, 0, w, h, h * 0.22); K.fill(); K.fillStyle = '#ffffff'; rr(K, w - 4, h * 0.3, w * 0.08, h * 0.4, 8); K.fill();
    K.fillStyle = '#2a2c3c'; rr(K, 12, 12, w - 24, h - 24, h * 0.14); K.fill();
    const blink = p < 0.25 ? 0.6 + 0.4 * Math.sin(t * 9) : 1;
    K.globalAlpha = blink; K.fillStyle = body(K, 18, 18, w - 36, h - 36, col); rr(K, 18, 18, Math.max(14, (w - 36) * p), h - 36, h * 0.1); K.fill(); K.globalAlpha = 1;
    K.restore();
  };
  CC.stamp = (K, x, y, str, dt, o = {}) => {
    if (dt < 0) return; const k = dt < 0.14 ? lp(2.2, 1, EZ.in(dt / 0.14)) : 1 + CC.ring(dt, 0.14, 3, 9) * 0.06;
    const col = o.col || C.red, fs = o.size || 64, w = meas(K, str, { w: 1000, size: fs, fam: 'round' }) + fs * 0.9, h = fs * 1.5;
    K.save(); K.translate(x, y); K.rotate((o.rot ?? -7) * DEG); K.scale(k, k); K.globalAlpha = cl(dt / 0.06);
    K.fillStyle = 'rgba(0,0,0,0.25)'; rr(K, -w / 2 + 5, -h / 2 + 10, w, h, 16); K.fill();
    K.fillStyle = o.bg || '#ffffff'; rr(K, -w / 2, -h / 2, w, h, 16); K.fill();
    K.strokeStyle = col; K.lineWidth = 7; rr(K, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 10); K.stroke();
    txt(K, str, 0, 4, { w: 1000, size: fs, fam: 'round', col });
    K.restore();
  };
  CC.bubble = (K, x, y, str, dt, o = {}) => {
    if (dt < 0) return; const k = spr(dt, 2.8, 0.45), fs = o.size || 48, w = meas(K, str, { w: 900, size: fs }) + fs * 1.1, h = fs * 1.7;
    K.save(); K.translate(x, y); K.scale(k, k);
    K.fillStyle = 'rgba(0,0,0,0.22)'; rr(K, -w / 2 + 4, -h / 2 + 8, w, h, h / 2); K.fill();
    K.fillStyle = o.bg || '#ffffff'; rr(K, -w / 2, -h / 2, w, h, h / 2); K.fill();
    const tl = o.tail || 'bl', tx = tl === 'br' ? w * 0.25 : tl === 'b' ? 0 : -w * 0.25;
    K.beginPath(); K.moveTo(tx - 18, h / 2 - 4); K.lineTo(tx + (tl === 'br' ? 26 : -26), h / 2 + 34); K.lineTo(tx + 18, h / 2 - 4); K.fill();
    txt(K, str, 0, 3, { w: 900, size: fs, col: o.col || C.ink });
    K.restore();
  };
  CC.doc = (K, x, y, w, h, o = {}) => {
    K.save(); K.translate(x + w / 2, y + h / 2); K.rotate((o.rot ?? 4) * DEG); K.translate(-w / 2, -h / 2);
    K.fillStyle = 'rgba(0,0,0,0.25)'; rr(K, 8, 14, w, h, 14); K.fill();
    K.fillStyle = lin(K, 0, 0, 0, h, [[0, '#ffffff'], [1, '#eef0f4']]); rr(K, 0, 0, w, h, 14); K.fill();
    if (o.title) txt(K, o.title, w / 2, 70, { w: 900, size: CC.fit(o.title, 52, w - 60, { w: 900 }), col: o.col || C.blue, ls: 1 });
    const n = o.lines ?? 6; K.fillStyle = '#c8cfdb'; for (let i = 0; i < n; i++) { rr(K, 40, 130 + i * 52, (w - 80) * (0.6 + 0.4 * hs(i * 2.7)), 14, 7); K.fill(); }
    if (o.note) txt(K, o.note, w - 40, h - 46, { w: 800, size: 30, col: C.ink, align: 'right' });
    K.restore();
  };
  CC.tag = (K, x, y, str, o = {}) => {
    const fs = o.size || 40, w = meas(K, str, { w: 900, size: fs }) + fs * 1.2, h = fs * 1.55;
    K.save(); K.translate(x, y); if (o.s != null) K.scale(o.s, o.s);
    K.fillStyle = 'rgba(0,0,0,0.25)'; rr(K, -w / 2 + 3, -h / 2 + 7, w, h, h / 2); K.fill();
    K.fillStyle = o.fill || C.blue; rr(K, -w / 2, -h / 2, w, h, h / 2); K.fill();
    if (o.border) { K.strokeStyle = o.border; K.lineWidth = 4; rr(K, -w / 2, -h / 2, w, h, h / 2); K.stroke(); }
    txt(K, str, 0, 2, { w: 900, size: fs, col: o.col || '#ffffff', ls: 1 }); K.restore();
  };
  CC.scope = (K, x, y, r, t, o = {}) => {
    const n = o.n ?? 9, col = o.col || '#ffffff';
    K.save(); K.translate(x, y);
    K.fillStyle = rad(K, -r * 0.3, -r * 0.4, 0, r * 1.1, [[0, '#2b5f9c'], [1, '#132f5a']]); K.beginPath(); K.arc(0, 0, r, 0, TAU); K.fill();
    K.save(); K.beginPath(); K.arc(0, 0, r - 4, 0, TAU); K.clip();
    for (let i = 0; i < n; i++) {
      const sp = 0.25 + hs(i * 3.1) * 0.35, a = hs(i * 7.7) * TAU + t * sp * (hs(i) > 0.5 ? 1 : -1), d = r * (0.2 + 0.6 * hs(i * 1.9));
      const px = Math.cos(a) * d + Math.sin(t * 1.3 + i) * 12, py = Math.sin(a) * d * 0.9;
      if ((o.kind || 'swim') === 'swim') {
        const hd = a + Math.PI / 2 * (hs(i) > 0.5 ? 1 : -1);
        K.strokeStyle = rgba(col, 0.85); K.lineWidth = 4; K.lineCap = 'round'; K.beginPath(); K.moveTo(px, py);
        for (let j = 1; j <= 8; j++) { const bx = px - Math.cos(hd) * j * 9 + Math.sin(t * 12 + j + i) * j * 1.1 * -Math.sin(hd), by = py - Math.sin(hd) * j * 9 + Math.sin(t * 12 + j + i) * j * 1.1 * Math.cos(hd); K.lineTo(bx, by); }
        K.stroke(); K.fillStyle = col; K.beginPath(); K.ellipse(px, py, 15, 12, hd, 0, TAU); K.fill();
        K.fillStyle = '#132f5a'; K.beginPath(); K.arc(px + Math.cos(hd) * 4, py + Math.sin(hd) * 4 - 3, 3, 0, TAU); K.fill();
      } else if (o.kind === 'cells') { K.fillStyle = rgba(o.cellCol || '#ff8aa0', 0.85); K.beginPath(); K.arc(px, py, 26, 0, TAU); K.fill(); K.fillStyle = rgba('#ffffff', 0.35); K.beginPath(); K.arc(px - 6, py - 6, 9, 0, TAU); K.fill(); }
      else { K.fillStyle = rgba(col, 0.8); K.beginPath(); K.arc(px, py, 8, 0, TAU); K.fill(); }
    }
    K.restore();
    K.strokeStyle = 'rgba(200,225,255,0.85)'; K.lineWidth = 6; K.beginPath(); K.arc(0, 0, r, 0, TAU); K.stroke();
    K.strokeStyle = 'rgba(255,255,255,0.12)'; K.lineWidth = 2; K.beginPath(); K.arc(0, 0, r * 0.66, 0, TAU); K.stroke();
    K.restore();
  };
  CC.crowd = (K, x, y, w, h, t, o = {}) => {
    const cols = o.cols || 7, rows = o.rows || 5, gw = w / cols, gh = h / rows, sh = ['#e8475a', '#3d7cf0', '#3cc46b', '#f6c544', '#a35be0', '#f28a3b'];
    if (o.lit) { K.save(); K.globalCompositeOperation = 'lighter'; K.fillStyle = lin(K, 0, y - 600, 0, y + h, [[0, `rgba(255,240,200,${0.18 * o.lit})`], [1, `rgba(255,240,200,${0.05 * o.lit})`]]); K.beginPath(); K.moveTo(x + w * 0.4, y - 700); K.lineTo(x + w * 0.6, y - 700); K.lineTo(x + w + 40, y + h + 30); K.lineTo(x - 40, y + h + 30); K.fill(); K.restore(); }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, px = x + (c + 0.5) * gw + (r % 2 ? gw * 0.12 : 0), py = y + (r + 0.8) * gh, s = gh / 120;
      const pin = o.count != null ? (i < o.count ? 1 : 0.18) : 1, hi = o.hi && o.hi.includes(i);
      K.save(); K.translate(px, py + Math.sin(t * 3 + i) * 2); K.scale(s, s); K.globalAlpha = pin;
      K.fillStyle = hi ? C.gold : sh[Math.floor(hs(i + (o.seed || 0)) * sh.length)]; rr(K, -24, -50, 48, 56, 16); K.fill();
      K.fillStyle = '#2c3350'; K.fillRect(-18, 4, 14, 24); K.fillRect(4, 4, 14, 24);
      const sk = [C.skin, C.skin2, C.skin3][Math.floor(hs(i * 3.7) * 3)]; K.fillStyle = sk; K.beginPath(); K.arc(0, -72, 24, 0, TAU); K.fill();
      K.fillStyle = Object.values(HAIR)[Math.floor(hs(i * 5.3) * 5)]; K.beginPath(); K.arc(0, -78, 24, Math.PI, 0); K.fill();
      K.fillStyle = '#1b1b26'; K.beginPath(); K.arc(-8, -70, 3, 0, TAU); K.arc(8, -70, 3, 0, TAU); K.fill();
      K.restore();
    }
  };
  CC.big = (K, x, y, str, size, o = {}) => {
    K.save(); K.shadowColor = 'rgba(0,0,0,0.35)'; K.shadowBlur = 18; K.shadowOffsetY = 8;
    txt(K, str, x, y, { w: o.w || 1000, size, fam: o.fam || 'round', col: o.col || C.gold }); K.restore();
    if (o.sub) txt(K, o.sub, x, y + size * 0.62, { w: 700, size: o.subSize || 30, col: o.subCol || 'rgba(255,255,255,0.85)' });
  };
  CC.share = (K, x, y, w, o = {}) => {
    const names = o.names || ['A', 'B', 'C', 'D'], t = o.t || 0, h = o.h || 330, n = names.length;
    K.save(); K.translate(x - w / 2, y);
    K.fillStyle = 'rgba(0,0,0,0.35)'; rr(K, 6, 14, w, h, 30); K.fill();
    K.fillStyle = lin(K, 0, 0, 0, h, [[0, '#262a4a'], [1, '#161834']]); rr(K, 0, 0, w, h, 30); K.fill();
    K.strokeStyle = 'rgba(255,255,255,0.1)'; K.lineWidth = 2; rr(K, 0, 0, w, h, 30); K.stroke();
    txt(K, o.title || '→', w / 2, 56, { w: 800, size: 40, col: '#ffffff' });
    const cols = [C.blue, '#4f8ff7', '#3f6fe0', '#5d9cf8'];
    names.forEach((nm, i) => {
      const cx = w * (i + 0.5) / n, cy = 150, picked = o.pick === i && t >= (o.t0 ?? 0), k = picked ? 1 + CC.ring(t, o.t0 ?? 0, 3, 7) * 0.15 : 1;
      K.save(); K.translate(cx, cy); K.scale(k, k);
      if (picked) { K.strokeStyle = C.green; K.lineWidth = 6; K.beginPath(); K.arc(0, 0, 58, 0, TAU); K.stroke(); }
      K.fillStyle = picked ? C.green : cols[i % 4]; K.beginPath(); K.arc(0, 0, 46, 0, TAU); K.fill();
      txt(K, nm.slice(0, 1).toUpperCase(), 0, 3, { w: 900, size: 44, col: '#ffffff' }); K.restore();
      txt(K, nm, cx, cy + 76, { w: 700, size: 26, col: 'rgba(255,255,255,0.8)' });
    });
    const pk = o.pick != null && t >= (o.t0 ?? 0);
    K.fillStyle = pk ? C.green : C.blue; rr(K, w * 0.2, h - 84, w * 0.6, 60, 30); K.fill();
    txt(K, o.btn || 'OK', w / 2, h - 52, { w: 800, size: 34, col: '#ffffff' });
    K.restore();
  };
  CC.phone = (K, x, y, h, o = {}, fn) => {
    const w = h * 0.5; K.save(); K.translate(x - w / 2, y - h / 2); K.rotate((o.rot || 0) * DEG);
    K.fillStyle = 'rgba(0,0,0,0.3)'; rr(K, 8, 14, w, h, w * 0.14); K.fill();
    K.fillStyle = '#1c1e2c'; rr(K, 0, 0, w, h, w * 0.14); K.fill();
    const sx = w * 0.06, sy = w * 0.1, sw = w - sx * 2, sh = h - sy * 2;
    K.fillStyle = o.screen || '#f4f6fb'; rr(K, sx, sy, sw, sh, w * 0.09); K.fill();
    if (fn) { K.save(); rr(K, sx, sy, sw, sh, w * 0.09); K.clip(); fn(K, sx, sy, sw, sh); K.restore(); }
    K.fillStyle = '#1c1e2c'; rr(K, w * 0.38, sy + 8, w * 0.24, 14, 7); K.fill();
    K.restore();
  };
  CC.zzz = (K, x, y, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; K.save(); K.globalAlpha = Math.sin(ph * Math.PI); txt(K, 'z', x + ph * 50 + i * 6, y - ph * 120, { w: 900, size: 40 + ph * 30, fam: 'round', col: '#dfe7ff' }); K.restore(); } };
  CC.lines = (K, x, y, t, o = {}) => { const r = o.r || 60; K.save(); K.strokeStyle = o.col || 'rgba(255,255,255,0.75)'; K.lineWidth = 6; K.lineCap = 'round'; const j = Math.sin(t * 14) * 4; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { K.beginPath(); K.arc(x + s * (r + i * 22 + j), y, 26 + i * 8, s < 0 ? Math.PI * 0.75 : -Math.PI * 0.25, s < 0 ? Math.PI * 1.25 : Math.PI * 0.25); K.stroke(); } K.restore(); };
  CC.sparkles = (K, x, y, r, t) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.6, k = 0.5 + 0.5 * Math.sin(t * 4 + i * 2), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.8, s = 10 + k * 12; K.fillStyle = `rgba(255,236,150,${0.4 + 0.6 * k})`; K.beginPath(); K.moveTo(px, py - s); K.quadraticCurveTo(px, py, px + s, py); K.quadraticCurveTo(px, py, px, py + s); K.quadraticCurveTo(px, py, px - s, py); K.quadraticCurveTo(px, py, px, py - s); K.fill(); } };
  CC.confetti = (K, x, y, dt, o = {}) => { if (dt < 0 || dt > 2.5) return; const n = o.n || 40, cs = [C.gold, C.pink, C.green, C.blue, C.red, '#ffffff']; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (hs(i + (o.seed || 0)) - 0.5) * 2.4, v = 500 + hs(i * 3.1) * 700; const px = x + Math.cos(a) * v * dt, py = y + Math.sin(a) * v * dt + 900 * dt * dt; K.save(); K.globalAlpha = cl(2.5 - dt); K.translate(px, py); K.rotate(dt * 8 + i); K.fillStyle = cs[i % cs.length]; K.fillRect(-8, -5, 16, 10); K.restore(); } };
  CC.beams = (K, t, o = {}) => { const n = o.n || 5, cs = ['#5e7bff', '#ff4fa8', '#7f5cff', '#3fd0ff', '#ff7a4f']; K.save(); K.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const ox = 100 + i * 880 / (n - 1), a = Math.sin(t * (0.6 + i * 0.13) + i * 2) * 0.5; K.save(); K.translate(ox, -80); K.rotate(a); K.fillStyle = lin(K, 0, 0, 0, 2000, [[0, rgba(cs[i % 5], 0.35)], [1, rgba(cs[i % 5], 0)]]); K.beginPath(); K.moveTo(-14, 0); K.lineTo(14, 0); K.lineTo(170, 2200); K.lineTo(-170, 2200); K.fill(); K.restore(); } K.restore(); };
  CC.disco = (K, x, y, r, t) => { K.strokeStyle = 'rgba(255,255,255,0.6)'; K.lineWidth = 3; K.beginPath(); K.moveTo(x, -50); K.lineTo(x, y - r); K.stroke(); K.save(); K.translate(x, y); K.beginPath(); K.arc(0, 0, r, 0, TAU); K.clip(); K.fillStyle = rad(K, -r * 0.3, -r * 0.3, 0, r, [[0, '#ffffff'], [1, '#8f95a8']]); K.fillRect(-r, -r, 2 * r, 2 * r); K.strokeStyle = 'rgba(80,85,110,0.6)'; K.lineWidth = 2; const off = (t * 20) % (r / 3); for (let i = -4; i <= 4; i++) { K.beginPath(); K.moveTo(i * r / 3 + off, -r); K.lineTo(i * r / 3 + off, r); K.moveTo(-r, i * r / 3); K.lineTo(r, i * r / 3); K.stroke(); } K.restore(); CC.glow(K, x + Math.sin(t * 3) * r * 0.3, y - r * 0.2, r * 0.6, '#ffffff', 0.6); };
  CC.arrow = (K, x0, y0, x1, y1, p, o = {}) => { if (p <= 0) return; const bend = o.bend ?? 60, mx = (x0 + x1) / 2 - (y1 - y0) * bend / 300, my = (y0 + y1) / 2 + (x1 - x0) * bend / 300; K.save(); K.strokeStyle = o.col || '#ffffff'; K.lineWidth = o.lw || 9; K.lineCap = 'round'; K.beginPath(); K.moveTo(x0, y0); let ex = x0, ey = y0, px = x0, py = y0; for (let i = 1; i <= 30 * p; i++) { const u = i / 30, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u; px = ex; py = ey; ex = a * x0 + b * mx + c * x1; ey = a * y0 + b * my + c * y1; K.lineTo(ex, ey); } K.stroke(); if (p > 0.95) { const an = Math.atan2(ey - py, ex - px), hl = o.head || 34; K.beginPath(); K.moveTo(ex - Math.cos(an - 0.5) * hl, ey - Math.sin(an - 0.5) * hl); K.lineTo(ex, ey); K.lineTo(ex - Math.cos(an + 0.5) * hl, ey - Math.sin(an + 0.5) * hl); K.stroke(); } K.restore(); };

  // ═════════════ captions ═════════════
  CC.capEm = CC.capEm || {}; CC.capNoEm = CC.capNoEm || {}; CC.capBreak = CC.capBreak || {};
  const CAP = CC.capStyle = Object.assign({ size: 66, maxW: 920, y1: 366, y2: [326, 408], col: '#ffffff', em: '#f6c544', lead: 0.1, maxWords: 5, dim: 0.34 }, CC.capStyle || {});
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const capWord = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || CC.capBreak[i]) { clauses.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) clauses.push(cur);
    const chunks = [];
    for (const c of clauses) { const n = c.length, mw = CAP.maxWords; if (n <= mw) { chunks.push(c); continue; } const k = Math.ceil(n / mw), sz = Math.ceil(n / k); for (let s = 0; s < n; s += sz) chunks.push(c.slice(s, s + sz)); }
    const out = [];
    chunks.forEach((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      const show = Math.max(segStart, ws[i0].s - CAP.lead - 0.05);
      let em = ix.filter(i => CC.capEm[i]);
      if (!em.length && !CC.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show, em, seg: sg });
    });
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.2) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = CAP.size; const sp = meas(MC, ' ', { w: 700, size: fs }) + fs * 0.08;
      const wd = p.ix.map(i => meas(MC, capWord(ws[i].w), { w: p.em.includes(i) ? 800 : 700, size: fs }) + (p.em.includes(i) ? fs * 0.4 : 0));
      const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines;
      if (tot <= CAP.maxW * 0.94 || p.ix.length < 3) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(Ln => Ln.reduce((a, i) => a + wd[p.ix.indexOf(i)], 0) + sp * (Ln.length - 1));
      const mxw = Math.max(...lw); if (mxw > CAP.maxW) fs = Math.floor(fs * CAP.maxW / mxw);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  CC.phrases = () => (PH || (PH = buildPhrases()));
  CC.capHide = CC.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.25; });
  CC.capBottom = t => { const p = CC.phrases().find(q => t >= q.show && t < q.end); if (!p) return 300; return (p.lines.length === 1 ? CAP.y1 : CAP.y2[1]) + p.fs * 0.6; };
  CC.captions = (K, t) => {
    if (CC.capHide(t)) return;
    const ph = CC.phrases(), ws = WORDS; const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, ys = p.lines.length === 1 ? [CAP.y1] : CAP.y2;
    const fade = cl((p.end - t) / 0.12), rise = (1 - EZ.out(cl((t - p.show) / 0.18))) * 16;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = fade;
    p.lines.forEach((Ln, li) => {
      const items = Ln.map(i => ({ i, s: capWord(ws[i].w), em: p.em.includes(i) }));
      const sp = meas(K, ' ', { w: 700, size: fs }) + fs * 0.08;
      const wds = items.map(it => meas(K, it.s, { w: it.em ? 800 : 700, size: fs }) + (it.em ? fs * 0.4 : 0));
      const tw = wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1);
      let x = 540 - tw / 2; const y = ys[li] + rise;
      items.forEach((it, k) => {
        const ta = ws[it.i].s - CAP.lead, said = t >= ta, cx = x + wds[k] / 2;
        if (it.em && said) {
          const kk = spr(t - ta, 3, 0.5), bw = wds[k], bh = fs * 1.18;
          K.save(); K.translate(cx, y); K.scale(lp(0.85, 1, kk), lp(0.85, 1, kk));
          K.fillStyle = rgba(CAP.em, 0.26); K.fillRect(-bw / 2, -bh / 2, bw, bh);
          K.strokeStyle = CAP.em; K.lineWidth = 3; K.strokeRect(-bw / 2, -bh / 2, bw, bh);
          for (const [hx, hy] of [[-bw / 2, -bh / 2], [bw / 2, bh / 2]]) { K.fillStyle = '#ffffff'; K.beginPath(); K.arc(hx, hy, 7, 0, TAU); K.fill(); K.strokeStyle = CAP.em; K.lineWidth = 3; K.stroke(); }
          K.restore();
        }
        K.save();
        if (!said) { K.globalAlpha = fade * CAP.dim; K.filter = 'blur(3px)'; }
        K.shadowColor = 'rgba(0,0,0,0.45)'; K.shadowBlur = 10; K.shadowOffsetY = 3;
        txt(K, it.s, cx, y, { w: it.em ? 800 : 700, size: fs, col: CAP.col });
        K.restore();
        x += wds[k] + sp;
      });
    });
    K.restore();
  };
})();
