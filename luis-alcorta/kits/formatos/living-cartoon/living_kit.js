/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ living_kit.js · format "living-cartoon" · WARM LIVING-ROOM CARTOON kit (window.LV) ═══════════════════════
// A flat cartoon with soft gradients and a faint marbled texture: a cosy living room at dusk (brown wall, blue sofa, framed
// picture, TV, orange floor, lavender rug, lamp), round-headed characters who act every line, a GIANT cream word low in the
// frame on the key words, and a caption at the top whose words light up as they are spoken (the key word in a yellow
// selection box). The camera lives in the room: wide shots, push-ins on a face, reframes. Pure function of t, no topic inside.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space, through LV.stage:
//    SC.x = { noHeadline: () => true, back: (T, K, t) => LV.stage(K, t, { cam, big, set }, (A, t) => { ...actors on A... }) };
//    reel.json: "presenter": false, "captions": false, "chrome": false (the stage draws its own captions).
//    The ROOM is a world ~1880 px wide (x -400..1480), wall above y 1180 (LV.FLOOR), floor below. Camera {x, y, z}: the world
//    point shown at the screen centre (540, 960) and the zoom (1 = the default wide shot). Default {x: 540, y: 960, z: 1}.
//    stage o: { cam: {x, y, z, r}  (or use LV.shots), set: 'A'|'B'|'C'|false (the furnished room; false = bare walls),
//               room: (R, t) => {}  (draw extra furniture in world space, behind actors; gets the depth blur),
//               setOpt: { tv, frame, lamp, sofa, plant, clock, window, cabinet, rug, shelf: true|false, tvShow: 'sunset'|'night'|'static'|fn,
//                         frameShow: 'sunset'|'hills'|'sea'|fn, lampOn: 0..1, sofaCol: '#hex' },
//               night: 0..1 (dims the room, the lamp glows), dof: px | 'auto' (blur of the room behind the actors; auto grows
//               with zoom), big: [{ t, s, t1, y, size, col }] (giant words, see LV.big), captions: true, flash: 0..1,
//               wall: '#hex', floor: '#hex', rug: '#hex', dust: 1, seed }
//    fn(A, t) draws on the ACTOR layer in world space (camera applied). Draw characters and props there.
//
// ── CAMERA ──
//    LV.shots(t, [[t0, {x, y, z}, mode], ...])  camera at t: each entry starts at t0; mode 'cut' (default for the first),
//        'move' (0.55 s smooth glide from the previous shot), 'push' (slow 1.4 s push), 'snap' (0.22 s whip-zoom). Adds a gentle drift.
//    LV.face(x, y, z = 2.2) → a shot centred on a head at world (x, y) · LV.WIDE = { x: 540, y: 960, z: 1 }.
//    LV.kick(t, times, amp = 0.06) → zoom multiplier bump on each time (multiply cam.z by it).
//
// ── ROOM FURNITURE (world space; y = the floor contact unless noted) ──
//    LV.living(R, t, o)                 the furnished room for a layout ('A' sofa right + TV left, 'B' sofa centre, 'C' armchair + window).
//    LV.sofa(c, x, y, w, o)             blue fabric sofa centred at x. o: { col, seats: 3, h: 1 }  returns the seat top y.
//    LV.armchair(c, x, y, w, o) · LV.cabinet(c, x, y, w, h, o) · LV.coffeeTable(c, x, y, w, t, o: {mug})
//    LV.tv(c, x, y, w, h, t, o)         wall TV, top-left x, y. o: { show: 'sunset'|'night'|'static'|fn(c, x, y, w, h, t), on: 1 }
//    LV.frame(c, x, y, w, h, o)         framed picture, top-left x, y. o: { show: 'sunset'|'hills'|'sea'|fn }
//    LV.lamp(c, x, y, h, on) · LV.plant(c, x, y, s, t) · LV.clock(c, x, y, r, t, o: {speed, h, m}) · LV.window(c, x, y, w, h, t, o: {night})
//    LV.shelf(c, x, y, w, o) · LV.rug(c, x, y, rx, ry, col)
//
// ── CHARACTERS ──
//    LV.person(c, x, y, s, st)  round-headed figure, feet at x, y, ~640 px tall at s = 1. Returns anchors { head, handL, handR, top }.
//      st: { look: 'boy'|'girl'|'kid'|'old'|{skin, hair, hairCol, top, legs, shoe},  t (blinks, breathing),
//            pose: 'stand'|'wave'|'armsUp'|'shrug'|'point'|'think'|'hips'|'facepalm'|'phone'|'hold'|'cross'  (or explicit armL, armR,
//            elbowL, elbowR in degrees: 0 = down, + = out/up), point: 'L'|'R' side for 'point', walk: phase rad, sit: 0..1,
//            mood: 'smile'|'grin'|'o'|'wow'|'sad'|'sleep'|'worried'|'angry'|'laugh'|'meh'|'calm', talk: true (mouth moves with the voice),
//            lookX, lookY -1..1, lean deg, rot deg (whole body; 90 = lying), jump px, sq (squash 1), flip, blush 0..1, glow 0..1 }
//    LV.LOOKS: boy, girl, kid, old, pal.  LV.pose(name) → partial state.
//
// ── PROPS AND EFFECTS (world space, on A) ──
//    LV.icon(c, name, x, y, s, col)  flat icon ~100 px at s = 1: heart star check cross bolt question exclaim drop zzz clock phone moon
//                                     sun coin bell eye brain chat home music fire
//    LV.medal(c, x, y, r, icon, t, o)  gold-rimmed round badge with an icon and a pulsing halo (o: { col, t0 })
//    LV.calendar(c, x, y, s, label, t, t0)  tear-off calendar; the old page flips off at t0 to show label
//    LV.meter(c, x, y, h, p, o)       vertical glass gauge, fill p 0..1 (o: { label, col, t })
//    LV.bubble(c, x, y, w, h, t, t0, fn, o)  speech (o.think: thought) bubble that pops in at t0, tail toward o.to [x, y]
//    LV.rings(c, x, y, t, t0, o) · LV.puffs(c, x, y, t, t0, o) · LV.sparkles(c, x, y, t, o) · LV.zzz(c, x, y, t) · LV.sweat(c, x, y, t)
//    LV.tag(c, str, x, y, o)          small cream pill label (o: { size, col, bg })
//    LV.phone(c, x, y, s, t, o)       a handheld phone (o: { lit, buzz })
//    LV.arrow(c, x0, y0, x1, y1, p, o) curved chalky arrow drawing itself
//    LV.shadow(c, x, y, rx) contact shadow under anything.
//
// ── TEXT ──
//    LV.big(K, str, t, t0, t1, o)    giant cream word in screen space (default screen y 1270, fits 940 px). Prefer stage o.big.
//    Captions: automatic (stage o.captions !== false), top of the frame (screen y 300), words dim until spoken, then white;
//    one key word per phrase in a yellow selection box. Overrides: LV.capEm = { wordIdx: true }, LV.capNoEm = { phraseFirstIdx: true },
//    LV.capBreak = { wordIdx: true }, LV.capHide = t => bool, LV.capStyle = { size, y, maxW, lead, box, boxInk }. LV.capBottom(t).
//    LV.kw(t0, t1, n) → the n strongest spoken words in [t0, t1) as { i, t, s } (numbers first, then long words), for starter scenes.
//
// ── TIME ── LV.pop(t, t0) spring 0→1 · LV.ease(t, t0, dur) smooth 0→1 · LV.win(t, t0, t1, fi, fo) on/off · LV.wob(t, t0) wobble.
// ── PALETTE ── LV.C = { wall, wallD, floor, floorD, rug, sofa, sofaD, wood, cream, yellow, red, pink, green, sky, ink }.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const LV = window.LV = {};
  const SW = 1080, SH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const FLOOR = LV.FLOOR = 1180;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, k) => a + (b - a) * k;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.42) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ss = x => { x = cl01(x); return x * x * (3 - 2 * x); };
  const eo = x => 1 - Math.pow(1 - cl01(x), 3);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], cl01(k))).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  const lit = (h, k) => mix(h, '#ffffff', k), drk = (h, k) => mix(h, '#000000', k);
  LV.mix = mix; LV.rgba = rgba; LV.hash = hs; LV.noise = nz; LV.rng = prng; LV.lit = lit; LV.drk = drk;
  LV.pop = (t, t0, f = 2.6, z = 0.42) => spr(t - t0, f, z);
  LV.ease = (t, t0, dur = 0.5) => ss((t - t0) / dur);
  LV.win = (t, t0, t1, fi = 0.25, fo = 0.25) => Math.min(ss((t - t0) / fi), t1 == null ? 1 : ss((t1 - t) / fo));
  LV.wob = (t, t0, f = 3, k = 7) => { const d = t - t0; return d < 0 ? 0 : Math.sin(d * f * TWO) * Math.exp(-d * k); };

  const C = LV.C = { wall: '#5b3423', wallD: '#2e1810', floor: '#d8772f', floorD: '#a24f1a', rug: '#8f87bd', sofa: '#2a63e8', sofaD: '#1b45a8',
    wood: '#c8692a', cream: '#fff2dc', yellow: '#ffc93c', red: '#ef4a3c', pink: '#ff8fb1', green: '#4cc46a', sky: '#7a5cff', ink: '#2a1710' };
  const FF = '"Fallback", sans-serif';
  const font = (sz, w = 800, fam = 'Figtree') => `${w} ${sz}px "${fam}", ${FF}`;
  LV.font = font;

  // fonts: wait for the faces before the first frame
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__lv) {
      const wrapped = function (k, src) {
        if (k === '__lvfonts') return Promise.all(['900 100px Nunito', '800 100px Nunito', '700 100px Figtree', '800 100px Figtree', '900 100px Figtree'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__lv = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__lvfonts')) ASSETS.push(['__lvfonts', '']);
  } catch (e) { console.warn('living_kit fonts: ' + e.message); }

  // ═════════════ small drawing helpers ═════════════
  function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function vg(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function hg(c, x0, x1, a, b) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  // a soft "puffy" shape: vertical gradient + top sheen + bottom shade
  function puff(c, x, y, w, h, r, col, o = {}) {
    rr(c, x, y, w, h, r); c.fillStyle = vg(c, y, y + h, lit(col, o.top ?? 0.16), drk(col, o.bot ?? 0.22)); c.fill();
    if (o.sheen !== false) { c.save(); rr(c, x, y, w, h, r); c.clip(); const g = c.createRadialGradient(x + w * 0.35, y + h * 0.18, 0, x + w * 0.35, y + h * 0.18, Math.max(w, h) * 0.7); g.addColorStop(0, 'rgba(255,255,255,0.20)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore(); }
    if (o.pat) { c.save(); rr(c, x, y, w, h, r); c.clip(); c.globalAlpha = o.patA ?? 0.18; c.fillStyle = c.createPattern(o.pat, 'repeat'); c.translate(x * 0.3, y * 0.3); c.fillRect(-x * 0.3 + x - 10, -y * 0.3 + y - 10, w + 20, h + 20); c.restore(); }
  }
  LV.rr = rr; LV.puff = puff;
  function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TWO); if (fill) { c.fillStyle = fill; c.fill(); } }
  function ball(c, x, y, r, col, k = 0.25) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05); g.addColorStop(0, lit(col, k)); g.addColorStop(1, drk(col, k * 0.8)); circ(c, x, y, r, g); }
  LV.ball = ball;
  LV.shadow = (c, x, y, rx, a = 0.32) => { c.save(); c.translate(x, y); c.scale(1, 0.22); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(30,10,4,${a})`); g.addColorStop(1, 'rgba(30,10,4,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, 2 * rx, 2 * rx); c.restore(); };

  // ═════════════ textures (built once, deterministic) ═════════════
  // marbled contour lines: the faint organic pattern on the wall, rug and fabric
  function marble(w, h, base, line, seed, n = 46, alpha = 0.10, fillA = 0.05) {
    const cv = mk(w, h), c = cv.getContext('2d'), R = prng(seed);
    if (base) { c.fillStyle = base; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < n; i++) {
      const cx = R() * w, cy = R() * h, r0 = 30 + R() * 130, k = 5 + Math.floor(R() * 4), ph = R() * 9;
      const pts = []; for (let j = 0; j < 40; j++) { const a = j / 40 * TWO; const r = r0 * (1 + 0.32 * Math.sin(a * 2 + ph) + 0.18 * Math.sin(a * k + ph * 2)); pts.push([cx + Math.cos(a) * r * (1.2 + R() * 0.02), cy + Math.sin(a) * r * 0.8]); }
      for (let ring = 0; ring < 2; ring++) {
        const sc = ring ? 0.62 : 1;
        c.beginPath(); pts.forEach((p, j) => { const x = cx + (p[0] - cx) * sc, y = cy + (p[1] - cy) * sc; j ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
        if (!ring && fillA) { c.fillStyle = rgba(line, fillA * (0.4 + R())); c.fill(); }
        c.strokeStyle = rgba(line, alpha); c.lineWidth = 2.2; c.stroke();
      }
    }
    return cv;
  }
  let TX = null;
  function tex() {
    if (TX) return TX;
    TX = {};
    TX.wall = marble(900, 900, null, '#f0b48a', 11, 60, 0.07, 0.035);
    TX.wallDk = marble(700, 700, null, '#120602', 12, 40, 0.10, 0.05);
    TX.rug = marble(600, 300, null, '#5d5694', 13, 34, 0.32, 0.08);
    TX.fabric = marble(300, 300, null, '#a8c6ff', 14, 16, 0.35, 0.10);
    TX.fabricO = marble(300, 300, null, '#ffd0a0', 15, 16, 0.30, 0.08);
    // floor planks
    const fc = mk(600, 300), f = fc.getContext('2d'), R = prng(21);
    for (let row = 0; row < 10; row++) { const y = row * 30; for (let x = -R() * 200; x < 600; x += 140 + R() * 120) { f.fillStyle = `rgba(80,30,5,${0.05 + R() * 0.07})`; f.fillRect(x, y, 2, 30); } f.fillStyle = 'rgba(80,30,5,0.12)'; f.fillRect(0, y, 600, 1.5); for (let k = 0; k < 6; k++) { f.strokeStyle = `rgba(255,220,170,${0.04 + R() * 0.05})`; f.lineWidth = 1.2; f.beginPath(); const yy = y + 4 + R() * 22; f.moveTo(0, yy); for (let x = 0; x <= 600; x += 30) f.lineTo(x, yy + Math.sin(x * 0.02 + k) * 2); f.stroke(); } }
    TX.floor = fc;
    // speckle grain
    const gc = mk(256, 256), g = gc.getContext('2d'), R2 = prng(31);
    for (let i = 0; i < 2600; i++) { g.fillStyle = R2() < 0.5 ? `rgba(255,240,220,${R2() * 0.06})` : `rgba(0,0,0,${R2() * 0.07})`; g.fillRect(R2() * 256, R2() * 256, 1.5, 1.5); }
    TX.grain = gc;
    return TX;
  }
  LV.tex = tex;

  // ═════════════ camera ═════════════
  LV.WIDE = { x: 540, y: 960, z: 1 };
  LV.face = (x, y, z = 2.2) => ({ x, y: y + 70 / z * 1.6, z });
  LV.shots = (t, list) => {
    if (!list || !list.length) return Object.assign({}, LV.WIDE);
    let cur = list[0][1], k = 0;
    for (let i = 0; i < list.length; i++) if (t >= list[i][0]) k = i;
    const [t0, s, mode] = list[k]; const prev = k > 0 ? list[k - 1][1] : s;
    const dur = mode === 'push' ? 1.4 : mode === 'snap' ? 0.22 : mode === 'move' ? 0.55 : 0;
    const u = dur ? (mode === 'snap' ? eo((t - t0) / dur) : ss((t - t0) / dur)) : 1;
    // zoom interpolates in log space so a push feels even
    const z = Math.exp(lp(Math.log(prev.z || 1), Math.log(s.z || 1), u));
    cur = { x: lp(prev.x, s.x, u), y: lp(prev.y, s.y, u), z, r: lp(prev.r || 0, s.r || 0, u) };
    // gentle handheld drift
    cur.x += nz(t * 0.35 + 3) * 6 / cur.z; cur.y += nz(t * 0.3 + 9) * 5 / cur.z; cur.z *= 1 + 0.006 * Math.sin(t * 0.7);
    return cur;
  };
  LV.kick = (t, times, amp = 0.06) => { let m = 1; for (const k of times || []) { const d = t - k; if (d >= 0 && d < 0.6) m *= 1 + amp * Math.exp(-d * 9) * Math.cos(d * 18); } return m; };
  function camT(c, cam) { c.setTransform(1, 0, 0, 1, 0, 0); c.translate(540, 960); if (cam.r) c.rotate(cam.r * DEG); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); }
  LV.toScreen = (x, y, cam) => [540 + (x - cam.x) * cam.z, 960 + (y - cam.y) * cam.z];

  // ═════════════ room ═════════════
  function wall(R, o, night) {
    const T = tex();
    const wc = o.wall || C.wall;
    R.fillStyle = vg(R, -500, FLOOR, lit(wc, 0.05), drk(wc, 0.25)); R.fillRect(-700, -700, 2600, FLOOR + 700);
    // warm light pool on the wall (from the lamp / window)
    const lx = o.lightX ?? 760, g = R.createRadialGradient(lx, 520, 40, lx, 560, 900); g.addColorStop(0, `rgba(255,170,110,${0.20 * (1 - night * 0.3)})`); g.addColorStop(1, 'rgba(255,170,110,0)'); R.fillStyle = g; R.fillRect(-700, -700, 2600, FLOOR + 700);
    R.save(); R.globalAlpha = 1; R.fillStyle = R.createPattern(T.wall, 'repeat'); R.fillRect(-700, -700, 2600, FLOOR + 700);
    R.fillStyle = R.createPattern(T.wallDk, 'repeat'); R.translate(130, 70); R.fillRect(-830, -770, 2600, FLOOR + 700); R.restore();
    // baseboard
    R.fillStyle = vg(R, FLOOR - 34, FLOOR, drk(wc, 0.35), drk(wc, 0.55)); R.fillRect(-700, FLOOR - 34, 2600, 34);
    R.fillStyle = 'rgba(255,200,150,0.10)'; R.fillRect(-700, FLOOR - 34, 2600, 3);
  }
  function floor(R, o) {
    const T = tex(), fc = o.floor || C.floor;
    R.fillStyle = vg(R, FLOOR, FLOOR + 900, lit(fc, 0.04), drk(fc, 0.18)); R.fillRect(-700, FLOOR, 2600, 1500);
    R.save(); R.fillStyle = R.createPattern(T.floor, 'repeat'); R.translate(0, FLOOR); R.fillRect(-700, 0, 2600, 1500); R.restore();
    R.fillStyle = vg(R, FLOOR, FLOOR + 60, 'rgba(40,12,2,0.35)', 'rgba(40,12,2,0)'); R.fillRect(-700, FLOOR, 2600, 60);
  }
  LV.rug = (c, x, y, rx, ry, col = C.rug) => {
    const T = tex();
    c.save(); c.translate(x, y);
    LV.shadow(c, 0, 8, rx * 1.02, 0.25);
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TWO); c.fillStyle = vg(c, -ry, ry, lit(col, 0.06), drk(col, 0.14)); c.fill();
    c.clip(); c.scale(1, ry / rx * 2.2); c.fillStyle = c.createPattern(T.rug, 'repeat'); c.globalAlpha = 0.9; c.fillRect(-rx, -rx, 2 * rx, 2 * rx);
    c.restore();
    c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TWO); c.strokeStyle = rgba(drk(col, 0.25), 0.5); c.lineWidth = 3; c.stroke(); c.restore();
  };

  LV.sofa = (c, x, y, w, o = {}) => {
    const T = tex(), col = o.col || C.sofa, h = (o.h ?? 1);
    const H = 300 * h, seat = 150 * h, armW = Math.max(70, w * 0.11);
    const L = x - w / 2;
    LV.shadow(c, x, y + 4, w * 0.58, 0.4);
    // legs
    c.fillStyle = vg(c, y - 30, y, C.wood, drk(C.wood, 0.3));
    [L + armW * 0.5, L + w - armW * 0.5].forEach(lx => { rr(c, lx - 9, y - 34, 18, 34, 6); c.fill(); });
    const by = y - 34;
    // back
    puff(c, L + armW * 0.55, by - H, w - armW * 1.1, H * 0.62, 40, col, { pat: T.fabric, patA: 0.35, bot: 0.18 });
    // seat base
    puff(c, L + 10, by - seat, w - 20, seat, 30, drk(col, 0.08), { pat: T.fabric, patA: 0.3 });
    // cushions
    const n = o.seats || 3, cw = (w - armW * 2) / n;
    for (let i = 0; i < n; i++) puff(c, L + armW + i * cw + 4, by - seat - 26, cw - 8, 62, 26, lit(col, 0.03), { pat: T.fabric, patA: 0.35, top: 0.22 });
    // arms
    [L, L + w - armW].forEach(ax => puff(c, ax, by - seat - 80, armW, seat + 80, armW * 0.45, col, { pat: T.fabric, patA: 0.35 }));
    return by - seat - 26;
  };
  LV.armchair = (c, x, y, w, o = {}) => LV.sofa(c, x, y, w, Object.assign({ seats: 1, col: o.col || '#e2733a' }, o));

  LV.cabinet = (c, x, y, w, h = 190, o = {}) => {
    const col = o.col || '#d4732f';
    LV.shadow(c, x + w / 2, y + 2, w * 0.6, 0.35);
    puff(c, x, y - h, w, h - 16, 16, col, { pat: tex().fabricO, patA: 0.15 });
    c.fillStyle = drk(col, 0.4); [x + 18, x + w - 30].forEach(lx => c.fillRect(lx, y - 18, 12, 18));
    const dn = o.drawers ?? 2; for (let i = 0; i < dn; i++) { const dw = (w - 40) / dn; rr(c, x + 20 + i * dw + 6, y - h + 24, dw - 12, h - 70, 10); c.fillStyle = rgba(drk(col, 0.25), 0.35); c.fill(); circ(c, x + 20 + i * dw + dw / 2, y - h / 2 - 12, 7, lit(col, 0.4)); }
  };

  function showSunset(c, x, y, w, h, t) {
    c.fillStyle = vg(c, y, y + h * 0.62, '#7b3cff', '#ff6fa8'); c.fillRect(x, y, w, h);
    const sx = x + w * 0.3, sy = y + h * 0.6; const g = c.createRadialGradient(sx, sy, 0, sx, sy, w * 0.22); g.addColorStop(0, '#fff1a8'); g.addColorStop(0.5, '#ffb24a'); g.addColorStop(1, 'rgba(255,140,80,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = vg(c, y + h * 0.62, y + h, '#2fd0e8', '#1b8fd0'); c.fillRect(x, y + h * 0.62, w, h * 0.38);
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + w * (0.1 + 0.18 * i) + Math.sin(t * 1.5 + i) * 8, y + h * (0.7 + 0.05 * (i % 3)), w * 0.12, 3); }
    c.fillStyle = '#e8b06a'; c.beginPath(); c.ellipse(x + w * 0.8, y + h * 1.02, w * 0.4, h * 0.16, 0, 0, TWO); c.fill();
    // a small island tree, swaying
    const tx = x + w * 0.78, ty = y + h * 0.9, sw = Math.sin(t * 1.3) * 0.08;
    c.strokeStyle = '#8a5a2e'; c.lineWidth = w * 0.03; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx - w * 0.04, ty - h * 0.25, tx + w * 0.02, ty - h * 0.45); c.stroke();
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55 + sw; c.strokeStyle = k % 2 ? '#2fbf5b' : '#5fe07c'; c.lineWidth = w * 0.035; c.beginPath(); c.moveTo(tx + w * 0.02, ty - h * 0.45); c.quadraticCurveTo(tx + w * 0.02 + Math.cos(a) * w * 0.12, ty - h * 0.45 + Math.sin(a) * h * 0.12 - h * 0.05, tx + w * 0.02 + Math.cos(a) * w * 0.22, ty - h * 0.45 + Math.sin(a) * h * 0.2 + h * 0.06); c.stroke(); }
  }
  function showNight(c, x, y, w, h, t) {
    c.fillStyle = vg(c, y, y + h, '#141a4a', '#3b2a7a'); c.fillRect(x, y, w, h);
    const R = prng(5); for (let i = 0; i < 30; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); circ(c, x + R() * w, y + R() * h * 0.6, 1.5 + R() * 2, `rgba(255,250,220,${a})`); }
    circ(c, x + w * 0.75, y + h * 0.25, w * 0.08, '#fff3c4');
    for (let i = 0; i < 7; i++) { const bw = w * (0.08 + hs(i) * 0.08), bh = h * (0.2 + hs(i + 9) * 0.35), bx = x + i * w * 0.15; c.fillStyle = '#0d1030'; c.fillRect(bx, y + h - bh, bw, bh); for (let j = 0; j < 6; j++) if (hs(i * 7 + j) > 0.45) { c.fillStyle = '#ffd36a'; c.fillRect(bx + 6 + (j % 2) * bw * 0.45, y + h - bh + 10 + Math.floor(j / 2) * 22, bw * 0.2, 9); } }
  }
  function showStatic(c, x, y, w, h, t) { const f = Math.floor(t * 24); for (let i = 0; i < 260; i++) { const v = Math.floor(hs(i * 13.1 + f * 7.7) * 200 + 40); c.fillStyle = `rgb(${v},${v},${v + 10})`; c.fillRect(x + hs(i + f) * w, y + hs(i * 3 + f) * h, w * 0.12, h * 0.03); } }
  function showHills(c, x, y, w, h) { c.fillStyle = vg(c, y, y + h, '#ffb36b', '#ff7d7d'); c.fillRect(x, y, w, h); circ(c, x + w * 0.68, y + h * 0.38, w * 0.14, '#fff0b0'); c.fillStyle = '#6a3fa0'; c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + w * 0.3, y + h * 0.45, x + w * 0.6, y + h * 0.8); c.quadraticCurveTo(x + w * 0.85, y + h * 0.55, x + w, y + h * 0.7); c.lineTo(x + w, y + h); c.fill(); c.fillStyle = '#3e2878'; c.beginPath(); c.moveTo(x, y + h * 0.85); c.quadraticCurveTo(x + w * 0.5, y + h * 0.65, x + w, y + h * 0.95); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); }
  const SHOWS = { sunset: showSunset, night: showNight, static: showStatic, hills: showHills, sea: showSunset };

  LV.tv = (c, x, y, w, h, t, o = {}) => {
    c.save();
    c.fillStyle = 'rgba(20,6,2,0.35)'; rr(c, x + 10, y + 16, w, h, 26); c.fill();
    puff(c, x - 16, y - 16, w + 32, h + 32, 30, '#262433', { sheen: false, top: 0.1, bot: 0.3 });
    c.save(); rr(c, x, y, w, h, 16); c.clip();
    const on = o.on ?? 1;
    if (on > 0) { const sh = typeof o.show === 'function' ? o.show : SHOWS[o.show || 'sunset']; sh(c, x, y, w, h, t); }
    if (on < 1) { c.fillStyle = `rgba(14,14,22,${1 - on})`; c.fillRect(x, y, w, h); }
    const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.restore(); c.restore();
  };
  LV.frame = (c, x, y, w, h, o = {}) => {
    c.fillStyle = 'rgba(20,6,2,0.3)'; rr(c, x + 8, y + 14, w, h, 12); c.fill();
    puff(c, x, y, w, h, 12, o.col || '#d27a34', { top: 0.2 });
    const b = Math.max(14, w * 0.09);
    c.save(); rr(c, x + b, y + b, w - 2 * b, h - 2 * b, 6); c.clip();
    const sh = typeof o.show === 'function' ? o.show : SHOWS[o.show || 'sunset']; sh(c, x + b, y + b, w - 2 * b, h - 2 * b, o.t || 0);
    c.restore();
    c.strokeStyle = 'rgba(80,30,6,0.35)'; c.lineWidth = 3; rr(c, x + b, y + b, w - 2 * b, h - 2 * b, 6); c.stroke();
  };
  let LAMPS = [];
  LV.lamp = (c, x, y, h = 560, on = 1) => {
    LAMPS.push([x, y - h + 140, on]);
    LV.shadow(c, x, y + 2, 80, 0.35);
    c.fillStyle = vg(c, y - 26, y, '#3a2a28', '#1d1412'); c.beginPath(); c.ellipse(x, y - 10, 60, 16, 0, 0, TWO); c.fill();
    c.strokeStyle = '#2a1e1c'; c.lineWidth = 12; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y - h + 120); c.stroke();
    const sy = y - h, sw = 190, shh = 140;
    if (on > 0) { const g = c.createRadialGradient(x, sy + shh, 10, x, sy + shh, 420); g.addColorStop(0, `rgba(255,214,140,${0.45 * on})`); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(x - 420, sy - 280, 840, 840); }
    c.beginPath(); c.moveTo(x - sw * 0.32, sy); c.lineTo(x + sw * 0.32, sy); c.lineTo(x + sw * 0.5, sy + shh); c.lineTo(x - sw * 0.5, sy + shh); c.closePath();
    c.fillStyle = vg(c, sy, sy + shh, mix('#f2c48c', '#fff0c8', on), mix('#c98a4e', '#ffd894', on)); c.fill();
    c.fillStyle = `rgba(255,248,210,${0.6 * on})`; c.beginPath(); c.ellipse(x, sy + shh, sw * 0.5, 14, 0, 0, TWO); c.fill();
  };
  LV.plant = (c, x, y, s = 1, t = 0) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    LV.shadow(c, 0, 2, 90, 0.35);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k - 4) * 0.32 + Math.sin(t * 1.1 + k) * 0.05, L = 170 + hs(k) * 120;
      const ex = Math.cos(a) * L, ey = -110 + Math.sin(a) * L;
      c.fillStyle = k % 2 ? '#2f9a4e' : '#46c06a';
      c.beginPath(); c.moveTo(0, -110); c.quadraticCurveTo(ex * 0.5 - Math.sin(a) * 40, ey * 0.5 - 110 * 0.5 + Math.cos(a) * 40, ex, ey); c.quadraticCurveTo(ex * 0.5 + Math.sin(a) * 40, ey * 0.5 - 55 - Math.cos(a) * 40, 0, -110); c.fill();
    }
    puff(c, -70, -120, 140, 120, 22, '#e9e2d6', { top: 0.1, bot: 0.25 });
    c.restore();
  };
  LV.clock = (c, x, y, r, t, o = {}) => {
    c.fillStyle = 'rgba(20,6,2,0.3)'; circ(c, x + 6, y + 10, r + 6, 'rgba(20,6,2,0.3)');
    ball(c, x, y, r + 10, '#d27a34', 0.2); ball(c, x, y, r, '#fff6e8', 0.08);
    c.fillStyle = '#5b3423'; for (let i = 0; i < 12; i++) { const a = i / 12 * TWO; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, i % 3 ? 3 : 5, 0, TWO); c.fill(); }
    const sp = o.speed ?? 1, m = (o.m ?? 10) + t * sp / 60 * 60, hh = (o.h ?? 4) + m / 60;
    c.lineCap = 'round'; c.strokeStyle = '#2a1710';
    c.lineWidth = r * 0.09; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(hh / 12 * TWO) * r * 0.5, y - Math.cos(hh / 12 * TWO) * r * 0.5); c.stroke();
    c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(m / 60 * TWO) * r * 0.72, y - Math.cos(m / 60 * TWO) * r * 0.72); c.stroke();
    c.strokeStyle = C.red; c.lineWidth = 2.5; const sa = (t * sp * 6) % 60 / 60 * TWO; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(sa) * r * 0.8, y - Math.cos(sa) * r * 0.8); c.stroke();
    circ(c, x, y, r * 0.07, '#2a1710');
  };
  LV.window = (c, x, y, w, h, t, o = {}) => {
    puff(c, x - 18, y - 18, w + 36, h + 36, 14, '#e9dcc8', { top: 0.05, bot: 0.25 });
    c.save(); rr(c, x, y, w, h, 6); c.clip();
    if (o.night ?? 1) showNight(c, x, y, w, h, t); else { c.fillStyle = vg(c, y, y + h, '#7cc6ff', '#d8f0ff'); c.fillRect(x, y, w, h); circ(c, x + w * 0.7, y + h * 0.3, w * 0.1, '#fff3a0'); }
    c.restore();
    c.fillStyle = '#e9dcc8'; c.fillRect(x + w / 2 - 7, y, 14, h); c.fillRect(x, y + h / 2 - 7, w, 14);
    c.fillStyle = vg(c, y + h + 10, y + h + 40, '#f2e6d4', '#bfae96'); rr(c, x - 36, y + h + 12, w + 72, 26, 8); c.fill();
  };
  LV.shelf = (c, x, y, w, o = {}) => {
    c.fillStyle = 'rgba(20,6,2,0.3)'; c.fillRect(x + 6, y + 16, w, 20);
    puff(c, x, y, w, 22, 6, '#c8692a', { sheen: false });
    const cols = ['#ef4a3c', '#ffc93c', '#2f6ee8', '#4cc46a', '#ff8fb1', '#f2e6d4', '#7a5cff']; let bx = x + 20;
    for (let i = 0; bx < x + w - 40; i++) { const bw = 22 + hs(i * 3) * 18, bh = 70 + hs(i * 5) * 50, col = cols[i % cols.length]; const tilt = i === 4 ? 0.2 : 0; c.save(); c.translate(bx, y); c.rotate(tilt); puff(c, 0, -bh, bw, bh, 4, col, { sheen: false, top: 0.15, bot: 0.15 }); c.restore(); bx += bw + 4 + (i === 4 ? 16 : 0); }
  };
  LV.coffeeTable = (c, x, y, w, t = 0, o = {}) => {
    LV.shadow(c, x, y + 4, w * 0.6, 0.35);
    c.fillStyle = drk('#c8692a', 0.35); [x - w * 0.4, x + w * 0.4 - 14].forEach(lx => c.fillRect(lx, y - 70, 14, 70));
    puff(c, x - w / 2, y - 96, w, 34, 14, '#c8692a', { top: 0.25 });
    if (o.mug !== false) { const mx = x + w * 0.2, my = y - 96; puff(c, mx - 26, my - 56, 52, 56, 10, '#fff2dc', { sheen: false }); c.strokeStyle = '#fff2dc'; c.lineWidth = 8; c.beginPath(); c.arc(mx + 30, my - 30, 13, -1.3, 1.3); c.stroke(); for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; c.strokeStyle = `rgba(255,255,255,${0.35 * (1 - ph)})`; c.lineWidth = 6; c.beginPath(); c.moveTo(mx - 10 + k * 10, my - 66 - ph * 60); c.quadraticCurveTo(mx - 20 + k * 10 + Math.sin(t * 3 + k) * 10, my - 86 - ph * 60, mx - 8 + k * 10, my - 106 - ph * 60); c.stroke(); } }
  };

  // the furnished room for a layout
  LV.living = (R, t, o = {}) => {
    const s = Object.assign({ tv: true, frame: true, lamp: true, sofa: true, plant: true, clock: false, window: false, cabinet: true, rug: true, shelf: false }, o.setOpt || {});
    const L = o.set || 'A', lampOn = s.lampOn ?? (0.55 + 0.45 * (o.night || 0));
    if (L === 'A') {
      if (s.frame) LV.frame(R, 430, 340, 230, 190, { show: s.frameShow || 'sunset', t });
      if (s.clock) LV.clock(R, 900, 420, 70, t);
      if (s.shelf) LV.shelf(R, 760, 560, 330);
      if (s.tv) LV.tv(R, -210, 620, 420, 300, t, { show: s.tvShow });
      if (s.rug) LV.rug(R, 560, FLOOR + 190, 620, 120);
      if (s.cabinet) LV.cabinet(R, -230, FLOOR, 400, 200);
      if (s.lamp) LV.lamp(R, 1250, FLOOR, 640, lampOn);
      if (s.plant) LV.plant(R, 300, FLOOR + 20, 0.9, t);
      if (s.sofa) LV.sofa(R, 900, FLOOR + 40, 640, { col: s.sofaCol });
    } else if (L === 'B') {
      if (s.frame) { LV.frame(R, 300, 300, 200, 170, { show: s.frameShow || 'hills', t }); LV.frame(R, 560, 260, 230, 210, { show: 'sunset', t, col: '#c8692a' }); }
      if (s.clock) LV.clock(R, 920, 380, 66, t);
      if (s.window) LV.window(R, -260, 420, 330, 420, t, { night: o.night ?? 1 });
      if (s.rug) LV.rug(R, 540, FLOOR + 200, 660, 130);
      if (s.lamp) LV.lamp(R, 140, FLOOR, 620, lampOn);
      if (s.plant) LV.plant(R, 1150, FLOOR + 10, 1, t);
      if (s.sofa) LV.sofa(R, 560, FLOOR + 40, 720, { col: s.sofaCol });
      if (s.cabinet) LV.coffeeTable(R, 560, FLOOR + 260, 360, t);
    } else {
      if (s.window !== false) LV.window(R, 600, 330, 380, 470, t, { night: o.night ?? 1 });
      if (s.frame) LV.frame(R, 150, 380, 220, 260, { show: s.frameShow || 'hills', t });
      if (s.shelf) LV.shelf(R, 80, 740, 330);
      if (s.clock) LV.clock(R, 300, 260, 64, t);
      if (s.rug) LV.rug(R, 520, FLOOR + 190, 600, 120);
      if (s.lamp) LV.lamp(R, 40, FLOOR, 600, lampOn);
      if (s.plant) LV.plant(R, 1100, FLOOR + 10, 0.95, t);
      if (s.sofa) LV.armchair(R, 330, FLOOR + 40, 380, { col: s.sofaCol || '#e2733a' });
      if (s.cabinet) LV.coffeeTable(R, 760, FLOOR + 220, 300, t);
    }
  };

  // ═════════════ characters ═════════════
  const LOOKS = LV.LOOKS = {
    boy: { skin: '#e8955a', hair: 'swoop', hairCol: '#3a2014', top: '#ffb02e', legs: '#33345a', shoe: '#2a1e1c' },
    girl: { skin: '#f2b58a', hair: 'long', hairCol: '#5a2c18', top: '#ff6f91', legs: '#3d3566', shoe: '#2a1e1c' },
    kid: { skin: '#c97b4a', hair: 'curly', hairCol: '#1f120c', top: '#3fc6a0', legs: '#2b4a7a', shoe: '#ef4a3c' },
    old: { skin: '#eab08a', hair: 'bald', hairCol: '#e8e2da', top: '#8d6ad8', legs: '#4a3b2a', shoe: '#2a1e1c', specs: true },
    pal: { skin: '#9a5a36', hair: 'bun', hairCol: '#1a0e08', top: '#f2e6d4', legs: '#5a3a6a', shoe: '#2a1e1c' },
  };
  const POSES = {
    stand: { armL: 8, armR: 8, elbowL: 6, elbowR: 6 }, wave: { armL: 8, armR: 150, elbowL: 6, elbowR: 30, waveArm: 'R' },
    armsUp: { armL: 155, armR: 155, elbowL: 15, elbowR: 15 }, shrug: { armL: 55, armR: 55, elbowL: 95, elbowR: 95 },
    point: { armL: 8, armR: 88, elbowL: 6, elbowR: 0 }, think: { armL: 20, armR: 30, elbowL: 60, elbowR: 150 },
    hips: { armL: 40, armR: 40, elbowL: -110, elbowR: -110 }, facepalm: { armL: 8, armR: 25, elbowL: 6, elbowR: 160 },
    phone: { armL: 18, armR: 20, elbowL: 120, elbowR: 125 }, hold: { armL: 28, armR: 28, elbowL: 70, elbowR: 70 },
    cross: { armL: 22, armR: 22, elbowL: 140, elbowR: 140 },
  };
  LV.pose = n => Object.assign({}, POSES[n] || POSES.stand);
  function limb(c, x, y, a1, l1, a2, l2, w, col, side) {
    // a measured from straight down, + = outward (side -1 = screen left)
    const ex = x + side * Math.sin(a1 * DEG) * l1, ey = y + Math.cos(a1 * DEG) * l1;
    const a = a1 + a2, hx = ex + side * Math.sin(a * DEG) * l2, hy = ey + Math.cos(a * DEG) * l2;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = w * 0.3; c.beginPath(); c.moveTo(x - side * w * 0.15, y); c.lineTo(ex - side * w * 0.15, ey); c.stroke();
    return [hx, hy];
  }
  function hairBack(c, L, r) {
    if (L.hair === 'long') { c.fillStyle = vg(c, -r, r * 2, lit(L.hairCol, 0.1), drk(L.hairCol, 0.25)); c.beginPath(); c.moveTo(-r * 1.1, 0); c.bezierCurveTo(-r * 1.25, r * 1.2, -r * 1.2, r * 1.8, -r * 0.95, r * 1.95); c.lineTo(r * 0.95, r * 1.95); c.bezierCurveTo(r * 1.2, r * 1.8, r * 1.25, r * 1.2, r * 1.1, 0); c.arc(0, 0, r * 1.1, 0, Math.PI, true); c.fill(); }
    if (L.hair === 'bun') ball(c, 0, -r * 1.05, r * 0.42, L.hairCol, 0.2);
  }
  function hairFront(c, L, r) {
    const hc = L.hairCol;
    c.fillStyle = vg(c, -r, 0, lit(hc, 0.15), drk(hc, 0.1));
    if (L.hair === 'swoop') {
      c.beginPath(); c.moveTo(-r * 1.0, -r * 0.05); c.bezierCurveTo(-r * 1.1, -r * 1.25, r * 1.1, -r * 1.3, r * 1.0, -r * 0.1); c.bezierCurveTo(r * 0.7, -r * 0.55, r * 0.1, -r * 0.35, -r * 0.2, -r * 0.62); c.bezierCurveTo(-r * 0.45, -r * 0.4, -r * 0.8, -r * 0.4, -r * 1.0, -r * 0.05); c.fill();
    } else if (L.hair === 'long' || L.hair === 'bun') {
      c.beginPath(); c.moveTo(-r * 1.04, r * 0.15); c.bezierCurveTo(-r * 1.15, -r * 1.25, r * 1.15, -r * 1.25, r * 1.04, r * 0.15); c.bezierCurveTo(r * 0.85, -r * 0.4, r * 0.3, -r * 0.62, 0, -r * 0.5); c.bezierCurveTo(-r * 0.3, -r * 0.62, -r * 0.85, -r * 0.4, -r * 1.04, r * 0.15); c.fill();
    } else if (L.hair === 'curly') {
      for (let i = 0; i < 11; i++) { const a = Math.PI + i / 10 * Math.PI; ball(c, Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.82 - r * 0.08, r * 0.3, hc, 0.25); }
      ball(c, 0, -r * 0.62, r * 0.42, hc, 0.25);
    } else if (L.hair === 'bald') {
      c.fillStyle = hc; [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(sd * r * 0.92, -r * 0.05, r * 0.2, r * 0.35, 0, 0, TWO); c.fill(); });
    } else if (L.hair === 'cap') {
      c.fillStyle = vg(c, -r, 0, lit(hc, 0.2), drk(hc, 0.1)); c.beginPath(); c.arc(0, -r * 0.2, r * 1.0, Math.PI, 0); c.fill(); rr(c, -r * 0.2, -r * 0.32, r * 1.5, r * 0.2, r * 0.1); c.fill();
    }
  }
  function face(c, st, r, t) {
    const mood = st.mood || 'smile', lx = (st.lookX || 0) * r * 0.12, ly = (st.lookY || 0) * r * 0.1;
    // blink
    let blink = 0; const seed = st.seed || 0;
    for (let k = Math.floor(t / 2.9) - 1; k <= Math.floor(t / 2.9) + 1; k++) { const bt = k * 2.9 + hs(k + seed * 7) * 1.4; const d = Math.abs(t - bt); if (d < 0.09) blink = Math.max(blink, 1 - d / 0.09); }
    const closed = mood === 'sleep' || mood === 'laugh' || mood === 'calm';
    const ex = r * 0.36, ey = -r * 0.04 + ly;
    const browUp = mood === 'wow' || mood === 'o' ? 1 : mood === 'worried' || mood === 'sad' ? 0.4 : mood === 'angry' ? -0.6 : 0;
    // cheeks
    const bl = st.blush ?? (mood === 'grin' || mood === 'laugh' || mood === 'calm' ? 0.8 : 0.45);
    [-1, 1].forEach(sd => { const g = c.createRadialGradient(sd * r * 0.55, r * 0.28, 0, sd * r * 0.55, r * 0.28, r * 0.26); g.addColorStop(0, `rgba(255,110,120,${0.45 * bl})`); g.addColorStop(1, 'rgba(255,110,120,0)'); c.fillStyle = g; c.fillRect(sd * r * 0.55 - r * 0.3, r * 0.0, r * 0.6, r * 0.6); });
    c.fillStyle = '#26140c'; c.strokeStyle = '#26140c'; c.lineCap = 'round';
    [-1, 1].forEach(sd => {
      const x = sd * ex + lx; c.fillStyle = '#26140c'; c.strokeStyle = '#26140c';
      if (closed) { c.lineWidth = r * 0.07; c.beginPath(); if (mood === 'laugh') c.arc(x, ey + r * 0.06, r * 0.11, Math.PI * 1.1, Math.PI * 1.9); else c.arc(x, ey - r * 0.04, r * 0.11, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
      else {
        const sy = (mood === 'wow' ? 1.25 : 1) * (1 - blink * 0.9);
        c.beginPath(); c.ellipse(x, ey, r * 0.085 * (mood === 'wow' ? 1.15 : 1), r * 0.12 * sy, 0, 0, TWO); c.fill();
        if (sy > 0.4) circ(c, x + r * 0.025, ey - r * 0.04, r * 0.024, '#ffffff');
      }
      // brows
      const by = ey - r * 0.26 - browUp * r * 0.08, tk = mood === 'angry' ? 0.09 : mood === 'worried' || mood === 'sad' ? -0.08 : 0;
      c.lineWidth = r * 0.055; c.beginPath(); c.moveTo(x - sd * r * 0.11, by + tk * r); c.quadraticCurveTo(x, by - r * 0.03, x + sd * r * 0.11, by - tk * r * 0.3); c.stroke();
    });
    if (st.specs) { c.strokeStyle = '#3a2a24'; c.lineWidth = r * 0.04; [-1, 1].forEach(sd => { c.beginPath(); c.arc(sd * ex + lx, ey, r * 0.2, 0, TWO); c.stroke(); }); c.beginPath(); c.moveTo(-ex + r * 0.2 + lx, ey); c.lineTo(ex - r * 0.2 + lx, ey); c.stroke(); }
    // nose
    c.fillStyle = 'rgba(150,60,30,0.35)'; c.beginPath(); c.ellipse(lx * 0.6, r * 0.14 + ly, r * 0.07, r * 0.05, 0, 0, TWO); c.fill();
    // mouth
    const my = r * 0.42 + ly * 0.5, mx = lx * 0.5;
    let talk = 0; if (st.talk) { const e = typeof envAt === 'function' ? envAt(t) : 0.6; talk = cl01(e) * (0.5 + 0.5 * Math.abs(nz(t * 11 + seed))); }
    c.fillStyle = '#5a1a14'; c.strokeStyle = '#3a140c'; c.lineWidth = r * 0.06;
    if (mood === 'o' || mood === 'wow') { c.beginPath(); c.ellipse(mx, my, r * (mood === 'wow' ? 0.13 : 0.09), r * (mood === 'wow' ? 0.17 : 0.11) * (1 + talk * 0.3), 0, 0, TWO); c.fill(); }
    else if (mood === 'grin' || mood === 'laugh' || talk > 0.15) {
      const open = Math.max(mood === 'grin' || mood === 'laugh' ? 0.6 : 0, talk);
      c.beginPath(); c.moveTo(mx - r * 0.2, my - r * 0.03); c.quadraticCurveTo(mx, my + r * (0.06 + 0.3 * open), mx + r * 0.2, my - r * 0.03); c.closePath(); c.fill();
      if (open > 0.3) { c.fillStyle = '#ff7a8a'; c.beginPath(); c.ellipse(mx, my + r * 0.12 * open, r * 0.08, r * 0.04, 0, 0, TWO); c.fill(); }
    } else if (mood === 'sad') { c.beginPath(); c.arc(mx, my + r * 0.14, r * 0.13, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else if (mood === 'meh' || mood === 'angry') { c.beginPath(); c.moveTo(mx - r * 0.12, my); c.lineTo(mx + r * 0.12, my + (mood === 'angry' ? r * 0.02 : 0)); c.stroke(); }
    else if (mood === 'worried') { c.beginPath(); c.moveTo(mx - r * 0.14, my + r * 0.02); for (let i = 1; i <= 6; i++) c.lineTo(mx - r * 0.14 + i * r * 0.047, my + (i % 2 ? -1 : 1) * r * 0.025); c.stroke(); }
    else if (mood === 'sleep') { c.beginPath(); c.ellipse(mx, my, r * 0.05, r * 0.035, 0, 0, TWO); c.fill(); }
    else { c.beginPath(); c.arc(mx, my - r * 0.1, r * 0.15, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
  }
  LV.person = (c, x, y, s = 1, st = {}) => {
    const L = Object.assign({}, LOOKS.boy, typeof st.look === 'string' ? LOOKS[st.look] : (st.look || {}));
    const P = Object.assign({}, POSES[st.pose] || POSES.stand, st);
    if (st.pose === 'point' && st.point === 'L') { P.armL = 88; P.armR = 8; P.elbowL = 0; P.elbowR = 6; }
    const t = st.t || 0, seed = st.seed || 0, sit = cl01(st.sit || 0);
    const breathe = Math.sin(t * 2.3 + seed) * 3;
    const r = 88, hipY = lp(-250, -232, sit) - (st.jump || 0);
    const out = {};
    c.save(); c.translate(x, y); c.scale(s * (st.flip || 1), s);
    if (!st.rot) LV.shadow(c, 0, 0, sit ? 80 : 95, sit ? 0.2 : 0.35);
    if (st.rot) { c.translate(0, -150); c.rotate(st.rot * DEG); c.translate(0, 150); }
    c.scale(1 / (st.sq || 1) ** 0.5, st.sq || 1);
    c.rotate((st.lean || 0) * DEG * 0.5);
    // glow behind (highlight a character)
    if (st.glow) { const g = c.createRadialGradient(0, -380, 20, 0, -380, 380); g.addColorStop(0, `rgba(255,220,150,${0.45 * st.glow})`); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(-400, -780, 800, 800); }
    // legs
    const walk = st.walk;
    [-1, 1].forEach(sd => {
      const hx = sd * 42;
      c.lineCap = 'round'; c.strokeStyle = vg(c, hipY, 0, lit(L.legs, 0.08), drk(L.legs, 0.2)); c.lineWidth = 50;
      if (sit > 0.5) {
        // thighs toward camera (short, foreshortened), knee blob, shin straight down to the floor
        c.beginPath(); c.moveTo(hx, hipY); c.lineTo(hx * 1.2, hipY + 36); c.lineTo(hx * 1.2, -14); c.stroke();
        ball(c, hx * 1.2, hipY + 34, 33, L.legs, 0.22);
      } else {
        const a = walk != null ? Math.sin(walk + (sd > 0 ? Math.PI : 0)) * 22 : 0;
        const kx = hx + Math.sin(a * DEG) * (-hipY) * 0.5, ky = hipY * 0.5;
        const fx = hx + Math.sin(a * DEG) * (-hipY) * 0.9, fy = walk != null ? -Math.max(0, Math.sin(walk + (sd > 0 ? Math.PI : 0))) * 18 - 14 : -14;
        c.beginPath(); c.moveTo(hx, hipY); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
      }
      const fx2 = sit > 0.5 ? hx * 1.2 : hx + (walk != null ? Math.sin(Math.sin(walk + (sd > 0 ? Math.PI : 0)) * 22 * DEG) * (-hipY) * 0.9 : 0);
      const fy2 = sit > 0.5 ? -4 : (walk != null ? -Math.max(0, Math.sin(walk + (sd > 0 ? Math.PI : 0))) * 18 : 0);
      c.fillStyle = vg(c, fy2 - 30, fy2, lit(L.shoe, 0.2), L.shoe); c.beginPath(); c.ellipse(fx2 + sd * 14, fy2 - 12, 42, 20, 0, 0, TWO); c.fill();
    });
    // torso
    const ty = hipY + breathe * 0.4, top = ty - 225, hy = top - r * 0.95 + breathe * 0.25;
    if (L.hair === 'long') { c.save(); c.translate(0, hy); c.rotate(((st.tilt || 0) + Math.sin(t * 1.1 + seed) * 2) * DEG); hairBack(c, L, r); c.restore(); }
    const shoulder = [[-80, top + 26], [80, top + 26]];
    // back arm layer none (front view): draw arms after torso
    c.beginPath(); c.moveTo(-74, top + 6); c.bezierCurveTo(-112, top + 40, -104, ty + 10, -96, ty + 18); c.quadraticCurveTo(0, ty + 34, 96, ty + 18); c.bezierCurveTo(104, ty + 10, 112, top + 40, 74, top + 6); c.quadraticCurveTo(0, top - 18, -74, top + 6); c.closePath();
    c.fillStyle = vg(c, top, ty + 30, lit(L.top, 0.14), drk(L.top, 0.2)); c.fill();
    c.save(); c.clip(); c.globalAlpha = 0.25; c.fillStyle = c.createPattern(tex().fabricO, 'repeat'); c.fillRect(-130, top - 20, 260, 280); c.globalAlpha = 1;
    const sg = c.createRadialGradient(-30, top + 40, 10, -30, top + 40, 160); sg.addColorStop(0, 'rgba(255,255,255,0.18)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-130, top - 20, 260, 280);
    c.fillStyle = rgba(drk(L.top, 0.25), 0.6); c.fillRect(-130, ty - 8, 260, 40); c.restore();
    // collar
    c.fillStyle = drk(L.top, 0.18); c.beginPath(); c.ellipse(0, top + 2, 40, 14, 0, 0, TWO); c.fill();
    // arms
    const armCol = drk(L.top, 0.05);
    const wv = P.waveArm ? Math.sin(t * 9) * 18 : 0;
    const hL = limb(c, shoulder[0][0], shoulder[0][1], P.armL + (P.waveArm === 'L' ? wv : 0), 108, P.elbowL, 100, 40, armCol, -1);
    const hR = limb(c, shoulder[1][0], shoulder[1][1], P.armR + (P.waveArm === 'R' ? wv : 0), 108, P.elbowR, 100, 40, armCol, 1);
    ball(c, hL[0], hL[1], 24, L.skin, 0.2); ball(c, hR[0], hR[1], 24, L.skin, 0.2);
    // head
    c.save(); c.translate(0, hy); c.rotate(((st.tilt || 0) + Math.sin(t * 1.1 + seed) * 2) * DEG);
    if (L.hair !== 'long') hairBack(c, L, r);
    c.fillStyle = drk(L.skin, 0.15); c.fillRect(-20, r * 0.7, 40, r * 0.4);
    // ears
    [-1, 1].forEach(sd => ball(c, sd * r * 0.98, r * 0.06, r * 0.17, L.skin, 0.15));
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, lit(L.skin, 0.25)); g.addColorStop(1, drk(L.skin, 0.15));
    c.beginPath(); c.ellipse(0, 0, r, r * 0.96, 0, 0, TWO); c.fillStyle = g; c.fill();
    face(c, Object.assign({ specs: L.specs }, st), r, t);
    hairFront(c, L, r);
    c.restore();
    c.restore();
    // anchors (world space, no rotation)
    const fl = st.flip || 1, Y = v => y + v * s, X = v => x + v * s * fl;
    out.head = { x: X(0), y: Y(hy) }; out.top = { x: X(0), y: Y(hy - r * 1.1) };
    out.handL = { x: X(hL[0]), y: Y(hL[1]) }; out.handR = { x: X(hR[0]), y: Y(hR[1]) };
    return out;
  };

  // ═════════════ icons & props ═════════════
  const ICON = LV.ICON = {
    heart: (c, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 38); c.bezierCurveTo(-60, -2, -46, -52, 0, -22); c.bezierCurveTo(46, -52, 60, -2, 0, 38); c.fill(); },
    star: (c, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 48; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = 8; c.stroke(); c.fill(); },
    check: (c, col) => { c.strokeStyle = col; c.lineWidth = 16; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-34, 2); c.lineTo(-10, 28); c.lineTo(38, -26); c.stroke(); },
    cross: (c, col) => { c.strokeStyle = col; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-28, -28); c.lineTo(28, 28); c.moveTo(28, -28); c.lineTo(-28, 28); c.stroke(); },
    bolt: (c, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(10, -50); c.lineTo(-30, 8); c.lineTo(0, 8); c.lineTo(-10, 50); c.lineTo(32, -10); c.lineTo(2, -10); c.closePath(); c.fill(); },
    question: (c, col) => { c.fillStyle = col; c.font = font(110, 900, 'Nunito'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 4); },
    exclaim: (c, col) => { c.fillStyle = col; c.font = font(110, 900, 'Nunito'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 0, 4); },
    drop: (c, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(30, -10, 36, 10, 36, 18); c.arc(0, 18, 36, 0, Math.PI); c.bezierCurveTo(-36, 10, -30, -10, 0, -46); c.fill(); },
    zzz: (c, col) => { c.fillStyle = col; c.font = font(64, 900, 'Nunito'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', -14, 12); c.font = font(42, 900, 'Nunito'); c.fillText('z', 22, -20); },
    clock: (c, col) => { c.strokeStyle = col; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 40, 0, TWO); c.stroke(); c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -24); c.moveTo(0, 0); c.lineTo(18, 8); c.stroke(); },
    phone: (c, col) => { c.fillStyle = col; rr(c, -26, -46, 52, 92, 12); c.fill(); c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, -20, -36, 40, 66, 6); c.fill(); },
    moon: (c, col) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, 42, 0.5, TWO - 0.5); c.arc(18, -8, 32, TWO - 0.9, 0.9, true); c.fill(); },
    sun: (c, col) => { c.fillStyle = col; circ(c, 0, 0, 26, col); c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * TWO; c.beginPath(); c.moveTo(Math.cos(a) * 36, Math.sin(a) * 36); c.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); c.stroke(); } },
    coin: (c, col) => { ball(c, 0, 0, 44, col, 0.25); c.strokeStyle = rgba('#ffffff', 0.5); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 32, 0, TWO); c.stroke(); c.fillStyle = drk(col, 0.35); c.font = font(48, 900, 'Nunito'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, 3); },
    bell: (c, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-34, 24); c.quadraticCurveTo(-30, -36, 0, -38); c.quadraticCurveTo(30, -36, 34, 24); c.closePath(); c.fill(); circ(c, 0, 32, 9, col); },
    eye: (c, col) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 48, 28, 0, 0, TWO); c.fill(); circ(c, 0, 0, 18, col); circ(c, 0, 0, 8, '#1a0e08'); },
    brain: (c, col) => { for (const [x, y, r] of [[-20, -10, 26], [10, -18, 26], [28, 4, 22], [-28, 12, 20], [2, 12, 24]]) ball(c, x, y, r, col, 0.18); c.strokeStyle = drk(col, 0.3); c.lineWidth = 4; c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(-8, 0, 4, 34); c.stroke(); },
    chat: (c, col) => { c.fillStyle = col; rr(c, -46, -34, 92, 60, 22); c.fill(); c.beginPath(); c.moveTo(-18, 24); c.lineTo(-30, 44); c.lineTo(2, 24); c.fill(); c.fillStyle = 'rgba(0,0,0,0.25)'; [-20, 0, 20].forEach(dx => circ(c, dx, -4, 6, 'rgba(0,0,0,0.25)')); },
    home: (c, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-44, -4); c.lineTo(0, -44); c.lineTo(44, -4); c.closePath(); c.fill(); c.fillRect(-32, -6, 64, 46); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-10, 12, 20, 28); },
    music: (c, col) => { c.fillStyle = col; circ(c, -18, 26, 14, col); circ(c, 22, 18, 14, col); c.fillRect(-8, -36, 8, 62); c.fillRect(32, -44, 8, 62); c.beginPath(); c.moveTo(-8, -36); c.lineTo(40, -44); c.lineTo(40, -30); c.lineTo(-8, -22); c.fill(); },
    fire: (c, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -50); c.bezierCurveTo(30, -20, 40, 0, 34, 20); c.arc(0, 18, 34, 0, Math.PI); c.bezierCurveTo(-40, 0, -20, -10, 0, -50); c.fill(); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(0, 26, 16, 0, TWO); c.fill(); },
  };
  LV.icons = Object.keys(ICON);
  LV.icon = (c, name, x, y, s = 1, col = C.cream) => { const f = ICON[name]; if (!f) return; c.save(); c.translate(x, y); c.scale(s, s); f(c, col); c.restore(); };
  LV.medal = (c, x, y, r, icon, t, o = {}) => {
    const p = o.t0 != null ? cl01(LV.pop(t, o.t0)) * (1 + 0.15 * LV.wob(t, o.t0)) : 1;
    if (p <= 0.01) return;
    c.save(); c.translate(x, y); c.scale(p, p);
    for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; c.strokeStyle = `rgba(255,236,190,${0.35 * (1 - ph)})`; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, r * (1.1 + ph * 0.7), 0, TWO); c.stroke(); }
    const g = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 2); g.addColorStop(0, 'rgba(255,220,140,0.35)'); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(-r * 2, -r * 2, r * 4, r * 4);
    ball(c, 0, 0, r, '#ffc93c', 0.3); ball(c, 0, 0, r * 0.8, o.col || '#2f6ee8', 0.3);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(-r * 0.25, -r * 0.35, r * 0.35, r * 0.18, -0.5, 0, TWO); c.fill();
    LV.icon(c, icon, 0, 0, r / 70, o.iconCol || (icon === 'heart' ? C.red : C.cream));
    c.restore();
  };
  LV.calendar = (c, x, y, s, label, t, t0 = -1, prev = '') => {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(20,6,2,0.3)'; rr(c, -96, -86, 200, 210, 22); c.fill();
    puff(c, -100, -100, 200, 210, 22, '#fff6e8', { top: 0.04, bot: 0.12 });
    c.save(); rr(c, -100, -100, 200, 210, 22); c.clip(); c.fillStyle = vg(c, -100, -40, '#ff6a52', '#e2402e'); c.fillRect(-100, -100, 200, 58); c.restore();
    [-50, 50].forEach(dx => { c.fillStyle = '#5b3423'; rr(c, dx - 8, -118, 16, 40, 8); c.fill(); });
    const big = (str, a = 1) => { c.globalAlpha = a; c.fillStyle = '#3a1d10'; c.font = font(Math.min(110, 560 / Math.max(1, String(str).length)), 900, 'Nunito'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, 0, 36); c.globalAlpha = 1; };
    big(label);
    const u = t0 >= 0 ? cl01((t - t0) / 0.45) : 1;
    if (u < 1 && prev !== null) {
      // the old page lifts and flies off
      c.save(); c.translate(0, -42); c.rotate(-u * 0.9); c.translate(-u * 160, -u * 120 + u * u * 260); c.globalAlpha = 1 - u * 0.6;
      puff(c, -100, 0, 200, 152, 18, '#fff6e8', { top: 0.02, bot: 0.1 }); c.translate(0, 42); big(prev || '', 1); c.restore();
    }
    c.restore();
  };
  LV.meter = (c, x, y, h, p, o = {}) => {
    const w = 84, col = o.col || C.red;
    c.save(); c.translate(x, y);
    puff(c, -w / 2 - 12, -h - 12, w + 24, h + 24, (w + 24) / 2, '#e9dcc8', { top: 0.1, bot: 0.3 });
    rr(c, -w / 2, -h, w, h, w / 2); c.fillStyle = '#1c1430'; c.fill();
    const fh = (h - 16) * cl01(p);
    c.save(); rr(c, -w / 2 + 8, -h + 8, w - 16, h - 16, (w - 16) / 2); c.clip();
    c.fillStyle = vg(c, -fh, 0, lit(col, 0.25), drk(col, 0.1)); c.fillRect(-w / 2, -8 - fh, w, fh + 8);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(0, -8 - fh, w / 2 - 8, 6 + Math.sin((o.t || 0) * 5) * 2, 0, 0, TWO); c.fill();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, -w / 2 + 14, -h + 20, 12, h - 60, 6); c.fill();
    for (let i = 1; i < 5; i++) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(w / 2 - 22, -h * i / 5, 12, 4); }
    ball(c, 0, -h - 30, 30, col, 0.3);
    if (o.label) { c.fillStyle = C.cream; c.font = font(40, 900, 'Nunito'); c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(o.label, 0, 26); }
    c.restore();
  };
  LV.bubble = (c, x, y, w, h, t, t0, fn, o = {}) => {
    const p = cl01(LV.pop(t, t0, 2.8, 0.45)); if (p <= 0.01) return;
    const a = o.t1 != null ? 1 - ss((t - o.t1) / 0.2) : 1; if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(p, p);
    const to = o.to ? [o.to[0] - x, o.to[1] - y] : [-w * 0.3, h * 0.9];
    c.fillStyle = 'rgba(30,10,4,0.25)'; rr(c, -w / 2 + 8, -h / 2 + 12, w, h, Math.min(60, h / 2)); c.fill();
    c.fillStyle = '#fff8ee';
    if (o.think) { [[0.55, 18], [0.8, 11]].forEach(([k, r]) => circ(c, to[0] * k, to[1] * k, r, '#fff8ee')); }
    else { c.beginPath(); c.moveTo(-w * 0.12, h / 2 - 6); c.lineTo(to[0] * 0.75, to[1] * 0.75); c.lineTo(w * 0.08, h / 2 - 6); c.fill(); }
    rr(c, -w / 2, -h / 2, w, h, Math.min(60, h / 2)); c.fill();
    if (fn) fn(c, w, h);
    c.restore();
  };
  LV.rings = (c, x, y, t, t0, o = {}) => {
    if (t < t0) return; const n = o.n || 3, r = o.r || 90;
    for (let k = 0; k < n; k++) { const ph = ((t - t0) * (o.speed || 0.9) + k / n) % 1; c.strokeStyle = `rgba(255,255,255,${0.55 * (1 - ph) * Math.min(1, (t - t0) * 4)})`; c.lineWidth = 10 * (1 - ph) + 2; c.beginPath(); c.arc(x, y, r * (0.3 + ph), 0, TWO); c.stroke(); }
  };
  LV.puffs = (c, x, y, t, t0, o = {}) => {
    if (t < t0) return; const n = o.n || 5, dir = o.dir || [1, -0.6];
    for (let k = 0; k < n; k++) { const ph = ((t - t0) * 0.7 + k / n) % 1, a = Math.min(1, (t - t0) * 3) * (1 - ph); const px = x + dir[0] * ph * 160 + Math.sin(ph * 6 + k) * 10, py = y + dir[1] * ph * 160; const r = 12 + ph * 30; c.fillStyle = `rgba(210,210,225,${0.55 * a})`; circ(c, px, py, r, `rgba(210,210,225,${0.55 * a})`); circ(c, px - r * 0.3, py - r * 0.3, r * 0.4, `rgba(255,255,255,${0.4 * a})`); }
  };
  LV.sparkles = (c, x, y, t, o = {}) => {
    const n = o.n || 6, R = o.r || 140;
    for (let k = 0; k < n; k++) { const a = hs(k * 3 + (o.seed || 0)) * TWO, d = R * (0.5 + hs(k * 7) * 0.6), tw = Math.max(0, Math.sin(t * 3 + k * 1.7)); if (tw < 0.05) continue; c.save(); c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); c.scale(tw, tw); c.fillStyle = o.col || '#ffe9a8'; c.beginPath(); for (let i = 0; i < 8; i++) { const aa = i / 8 * TWO, rr2 = i % 2 ? 6 : 24; c.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } c.fill(); c.restore(); }
  };
  LV.zzz = (c, x, y, t) => { for (let k = 0; k < 3; k++) { const ph = (t * 0.5 + k / 3) % 1; c.save(); c.globalAlpha = Math.sin(ph * Math.PI); c.fillStyle = C.cream; c.font = font(40 + ph * 40, 900, 'Nunito'); c.textAlign = 'center'; c.fillText('z', x + ph * 70 + Math.sin(ph * 8) * 10, y - ph * 160); c.restore(); } };
  LV.sweat = (c, x, y, t) => { const ph = (t * 1.2) % 1; c.save(); c.globalAlpha = 1 - ph * 0.5; LV.icon(c, 'drop', x, y + ph * 50, 0.4, '#8fd8ff'); c.restore(); };
  LV.tag = (c, str, x, y, o = {}) => {
    const sz = o.size || 40; c.font = font(sz, 900, 'Nunito'); const w = c.measureText(str).width + sz * 1.1, h = sz * 1.5;
    c.fillStyle = 'rgba(30,10,4,0.25)'; rr(c, x - w / 2 + 4, y - h / 2 + 6, w, h, h / 2); c.fill();
    c.fillStyle = o.bg || C.cream; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.fillStyle = o.col || '#3a1d10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, x, y + sz * 0.05);
    return w;
  };
  LV.phone = (c, x, y, s, t, o = {}) => {
    const bz = o.buzz ? Math.sin(t * 60) * 3 : 0;
    c.save(); c.translate(x + bz, y); c.scale(s, s);
    puff(c, -60, -110, 120, 220, 22, '#2a2838', { sheen: false });
    rr(c, -50, -96, 100, 192, 14); c.fillStyle = o.lit === false ? '#141322' : vg(c, -96, 96, '#7b3cff', '#ff6fa8'); c.fill();
    if (o.lit !== false) { for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,0.75)'; rr(c, -36, -70 + i * 40, 72, 26, 8); c.fill(); } }
    c.restore();
    if (o.buzz) for (const sd of [-1, 1]) { c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 90 * s + (t * 3 % 1) * 20, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5); c.stroke(); }
  };
  LV.arrow = (c, x0, y0, x1, y1, p, o = {}) => {
    if (p <= 0) return; const mx = (x0 + x1) / 2 + (o.bend || 60), my = (y0 + y1) / 2 - (o.bend || 60);
    c.strokeStyle = o.col || C.cream; c.lineWidth = o.w || 12; c.lineCap = 'round'; c.setLineDash([]);
    const N = 30, n = Math.max(1, Math.round(N * cl01(p))); c.beginPath();
    let px = x0, py = y0; c.moveTo(x0, y0);
    for (let i = 1; i <= n; i++) { const u = i / N; px = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1; py = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1; c.lineTo(px, py); }
    c.stroke();
    if (p >= 0.98) { const a = Math.atan2(y1 - my, x1 - mx); c.beginPath(); c.moveTo(x1 - Math.cos(a - 0.5) * 36, y1 - Math.sin(a - 0.5) * 36); c.lineTo(x1, y1); c.lineTo(x1 - Math.cos(a + 0.5) * 36, y1 - Math.sin(a + 0.5) * 36); c.stroke(); }
  };

  // ═════════════ giant word ═════════════
  LV.big = (K, str, t, t0, t1, o = {}) => {
    if (t < t0 - 0.02 || (t1 != null && t > t1 + 0.18)) return;
    const pin = cl01(spr(t - t0, 3.0, 0.45)), out = t1 != null ? ss((t - t1) / 0.18) : 0;
    const sc = (0.55 + 0.45 * pin + 0.06 * LV.wob(t, t0, 2.5, 6)) * (1 - 0.25 * out), a = Math.min(1, (t - t0) / 0.06 + 0.001) * (1 - out);
    if (a <= 0) return;
    const S = String(str).toUpperCase();
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0);
    K.font = font(100, 900, 'Nunito'); const w100 = K.measureText(S).width + 100 * 0.02 * S.length;
    const size = Math.min(o.size || 200, Math.floor(100 * (o.maxW || 940) / Math.max(1, w100)));
    const y = o.y || 1270;
    K.translate(540, y - (1 - pin) * 40); K.scale(sc, sc); K.globalAlpha = a;
    K.font = font(size, 900, 'Nunito'); K.textAlign = 'center'; K.textBaseline = 'middle';
    if (K.letterSpacing !== undefined) K.letterSpacing = `${size * 0.02}px`;
    // glow + drop shadow + body + inner sheen
    K.shadowColor = 'rgba(255,190,120,0.55)'; K.shadowBlur = 50; K.fillStyle = 'rgba(255,200,140,0.01)'; K.fillText(S, 0, 0);
    K.shadowColor = 'rgba(40,12,4,0.65)'; K.shadowBlur = 22; K.shadowOffsetY = 12; K.fillStyle = o.col || C.cream; K.fillText(S, 0, 0);
    K.shadowColor = 'transparent'; K.shadowBlur = 0; K.shadowOffsetY = 0;
    const g = K.createLinearGradient(0, -size * 0.45, 0, size * 0.45); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, o.col || C.cream); g.addColorStop(1, mix(o.col || C.cream, '#e8b98a', 0.6)); K.fillStyle = g; K.fillText(S, 0, 0);
    if (K.letterSpacing !== undefined) K.letterSpacing = '0px';
    K.restore();
  };

  // ═════════════ captions ═════════════
  LV.capEm = LV.capEm || {}; LV.capNoEm = LV.capNoEm || {}; LV.capBreak = LV.capBreak || {};
  const CAPC = LV.capStyle = Object.assign({ size: 64, maxW: 880, y: 300, lead: 0.28, box: '#ffc93c', boxInk: '#3a1d10', dim: 'rgba(236,222,210,0.62)', on: '#ffffff' }, LV.capStyle || {});
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const q of cuts) if (ws[i].s >= q - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) { if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.!?;:…]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.4 || LV.capBreak[i] || cur.length >= 7) { clauses.push(cur); cur = []; } } cur.push(i); }
    if (cur.length) clauses.push(cur);
    const out = [];
    clauses.forEach((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => LV.capEm[i]);
      if (!em.length && !LV.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.4; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show: Math.max(segStart, ws[i0].s - CAPC.lead), em, seg: sg });
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.08, ws[pr.i1].e + 0.15)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - ws[p.i1].e > 2.2) p.end = ws[p.i1].e + 1.2; });
    const mc = mk(4, 4).getContext('2d');
    out.forEach(p => {
      let fs = CAPC.size; mc.font = font(fs, 800); const sp = mc.measureText(' ').width;
      const wd = p.ix.map(i => mc.measureText(cleanCap(ws[i].w)).width + (p.em.includes(i) ? fs * 0.4 : 0));
      const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines;
      if (tot <= CAPC.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(Ln => Ln.reduce((a, i) => a + wd[p.ix.indexOf(i)], 0) + sp * (Ln.length - 1));
      const mxw = Math.max(...lw); if (mxw > CAPC.maxW) fs = Math.floor(fs * CAPC.maxW / mxw);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  LV.phrases = () => (PH || (PH = buildPhrases()));
  LV.capHide = LV.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  LV.capBottom = t => { const p = LV.phrases().find(q => t >= q.show && t < q.end); if (!p) return 200; return CAPC.y + (p.lines.length - 1) * p.fs * 1.18 + p.fs * 0.6; };
  LV.captions = (K, t) => {
    if (LV.capHide(t)) return;
    const ph = LV.phrases(), ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, fin = ss((t - p.show) / 0.12), fout = ss((p.end - t) / 0.12);
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.textBaseline = 'middle'; K.textAlign = 'left';
    K.font = font(fs, 800); const sp = K.measureText(' ').width;
    p.lines.forEach((Ln, li) => {
      const y = CAPC.y + li * fs * 1.18 + (1 - fin) * 12 - (1 - fout) * 14;
      const items = Ln.map(i => ({ i, s: cleanCap(ws[i].w), em: p.em.includes(i) }));
      const wds = items.map(it => K.measureText(it.s).width + (it.em ? fs * 0.4 : 0));
      const tw = wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1);
      let x = 540 - tw / 2;
      items.forEach((it, k) => {
        const spoken = t >= ws[it.i].s - 0.04, u = ss((t - ws[it.i].s + 0.04) / 0.1);
        K.globalAlpha = fin * fout;
        if (it.em && spoken) {
          const bp = cl01(spr(t - ws[it.i].s, 3.2, 0.5)), bw = wds[k], bh = fs * 1.16;
          K.save(); K.translate(x + bw / 2, y); K.scale(lp(0.7, 1, bp), lp(0.7, 1, bp));
          K.fillStyle = 'rgba(30,10,4,0.35)'; rr(K, -bw / 2 + 3, -bh / 2 + 6, bw, bh, 12); K.fill();
          K.fillStyle = CAPC.box; rr(K, -bw / 2, -bh / 2, bw, bh, 12); K.fill();
          // selection handles
          [[-bw / 2, -bh / 2], [bw / 2, bh / 2]].forEach(([hx, hy]) => { K.fillStyle = '#fff8ee'; K.fillRect(hx - 2, hy - (hy < 0 ? 0 : 14), 4, 14); circ(K, hx, hy + (hy < 0 ? -4 : 4), 6, '#fff8ee'); });
          K.fillStyle = CAPC.boxInk; K.textAlign = 'center'; K.fillText(it.s, 0, fs * 0.04); K.textAlign = 'left';
          K.restore();
        } else {
          K.shadowColor = 'rgba(30,10,4,0.8)'; K.shadowBlur = 12; K.shadowOffsetY = 4;
          K.fillStyle = CAPC.dim; K.fillText(it.s, x + (it.em ? fs * 0.2 : 0), y);
          if (u > 0) { K.globalAlpha = fin * fout * u; K.fillStyle = CAPC.on; K.fillText(it.s, x + (it.em ? fs * 0.2 : 0), y); }
          K.shadowColor = 'transparent'; K.shadowBlur = 0; K.shadowOffsetY = 0;
        }
        x += wds[k] + sp;
      });
    });
    K.restore();
  };
  // the n strongest spoken words in [t0, t1) (numbers first, then long non-stop words), at least 0.35 s apart, in time order
  LV.kw = (t0, t1, n) => {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [], c = [];
    for (let i = 0; i < ws.length; i++) { const w = ws[i], k = cleanW(w.w); if (w.s < t0 || w.s >= t1 - 0.1 || isStop(k) || (k.length < 4 && !/\d/.test(k))) continue; c.push({ i, t: w.s, s: k, sc: (/\d/.test(k) ? 100 : 0) + k.length }); }
    c.sort((a, b) => b.sc - a.sc || a.t - b.t); const out = [];
    for (const q of c) { if (out.length >= n) break; if (out.every(o => Math.abs(o.t - q.t) > 0.35)) out.push(q); }
    return out.sort((a, b) => a.t - b.t);
  };

  // ═════════════ the stage ═════════════
  const RC = mk(SW, SH), R0 = RC.getContext('2d');     // room (behind actors, can blur)
  const AC = mk(SW, SH), A0 = AC.getContext('2d');     // actors and props
  LV.stage = (K, t, o = {}, fn) => {
    const cam = Object.assign({ x: 540, y: 960, z: 1, r: 0 }, o.cam || {});
    const night = cl01(o.night || 0);
    // ── room ──
    R0.setTransform(1, 0, 0, 1, 0, 0); R0.globalAlpha = 1; R0.globalCompositeOperation = 'source-over'; R0.filter = 'none';
    R0.fillStyle = C.wallD; R0.fillRect(0, 0, SW, SH);
    camT(R0, cam); LAMPS = [];
    try { wall(R0, o, night); floor(R0, o); if (o.set !== false) LV.living(R0, t, o); if (o.room) o.room(R0, t); } catch (e) { console.error('living room error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); }
    R0.setTransform(1, 0, 0, 1, 0, 0);
    // ── actors ──
    A0.setTransform(1, 0, 0, 1, 0, 0); A0.globalAlpha = 1; A0.globalCompositeOperation = 'source-over'; A0.filter = 'none'; A0.clearRect(0, 0, SW, SH);
    if (fn) { A0.save(); camT(A0, cam); try { fn(A0, t, cam); } catch (e) { console.error('living scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } A0.restore(); }
    // ── composite ──
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    const dof = o.dof === 'auto' || o.dof == null ? Math.max(0, Math.min(5, (cam.z - 1.4) * 3.5)) : o.dof;
    if (dof > 0.3) { K.filter = `blur(${dof.toFixed(1)}px)`; K.drawImage(RC, 0, 0); K.filter = 'none'; } else K.drawImage(RC, 0, 0);
    if (night > 0) { K.fillStyle = `rgba(14,8,40,${0.55 * night})`; K.fillRect(0, 0, SW, SH);
      K.globalCompositeOperation = 'lighter';
      for (const [lx, ly, on] of LAMPS) { const [sx, sy] = LV.toScreen(lx, ly, cam), r = 700 * cam.z; const g = K.createRadialGradient(sx, sy, 10, sx, sy, r); g.addColorStop(0, `rgba(255,180,100,${0.62 * night * on})`); g.addColorStop(0.35, `rgba(210,120,60,${0.22 * night * on})`); g.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = g; K.fillRect(sx - r, sy - r, 2 * r, 2 * r); }
      K.globalCompositeOperation = 'source-over'; }
    K.drawImage(AC, 0, 0);
    // warm light wash + floating dust
    K.globalCompositeOperation = 'soft-light'; const wg = K.createRadialGradient(760, 700, 50, 760, 760, 1300); wg.addColorStop(0, 'rgba(255,190,120,0.35)'); wg.addColorStop(1, 'rgba(60,20,80,0.25)'); K.fillStyle = wg; K.fillRect(0, 0, SW, SH);
    K.globalCompositeOperation = 'source-over';
    const dn = Math.round(26 * (o.dust ?? 1));
    for (let i = 0; i < dn; i++) { const x = ((hs(i) * 1300 + t * (6 + hs(i + 3) * 10)) % 1300) - 110, y = ((hs(i * 5) * 2100 - t * (8 + hs(i * 7) * 14)) % 2100 + 2100) % 2100 - 90; const a = 0.25 + 0.35 * Math.abs(Math.sin(t * 1.3 + i)); circ(K, x, y, 1.5 + hs(i * 9) * 2.5, `rgba(255,236,210,${a})`); }
    // grain + vignette
    K.globalAlpha = 0.6; K.fillStyle = K.createPattern(tex().grain, 'repeat'); K.fillRect(0, 0, SW, SH); K.globalAlpha = 1;
    const vgn = K.createRadialGradient(540, 980, 560, 540, 980, 1280); vgn.addColorStop(0, 'rgba(20,6,2,0)'); vgn.addColorStop(1, 'rgba(20,6,2,0.55)'); K.fillStyle = vgn; K.fillRect(0, 0, SW, SH);
    // top band so the caption reads
    if (o.captions !== false) { const g = K.createLinearGradient(0, 120, 0, 560); g.addColorStop(0, 'rgba(25,8,3,0.5)'); g.addColorStop(0.5, 'rgba(25,8,3,0.32)'); g.addColorStop(1, 'rgba(25,8,3,0)'); K.fillStyle = g; K.fillRect(0, 0, SW, 560); }
    // giant words
    for (const b of o.big || []) LV.big(K, b.s, t, b.t, b.t1, b);
    if (o.captions !== false) { try { LV.captions(K, t); } catch (e) { console.error('living captions: ' + e.message); } }
    if (o.flash) { K.fillStyle = `rgba(255,246,230,${cl01(o.flash)})`; K.fillRect(0, 0, SW, SH); }
    K.restore();
  };
})();
