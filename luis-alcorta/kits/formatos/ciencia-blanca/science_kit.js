/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ science_kit.js · format "ciencia-blanca" · WHITE LAB-NOTEBOOK SCIENCE kit (window.CB) ═══════════════════════
// A clean white page with a soft grid, a dark navy "study" header with the captions in it, two flat outlined sporty characters and
// study data cards (rep counters, stopwatches, staircase bars, battery, A-vs-B). Everything is a pure function of t. Nothing here
// knows the reel's topic: the scenes bring the study, the numbers and the words (in the reel's language).
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => CB.stage(K, t, { tag: 'BÍCEPS' }, (K, t) => { ...characters + cards... }) };
//    CB.stage paints the grid page, runs fn on K with the camera applied (content is clipped below the header), then draws the
//    header (kicker, study line, topic tag) and the captions. reel.json: "presenter": false, "captions": false, "chrome": false.
//    Set the header once per reel in a scene file:  CB.head = { kicker: ['CORPO', 'EM DADOS'], study: 'Estudo · 2019 · 12 semanas' }
//    stage o: { tag: 'TEXT' (pill at top right; it pops when it changes), tagT: time the tag changed (for the pop),
//               cam: {x, y, z} (z 1 = identity, pivot = o.pivot [540, 1050]), floor: 1430 (screen y of the floor line, false = none),
//               captions: true, shift: x px (slides the whole content: use CB.push for slide cuts),
//               drift: 1 (slow handheld camera drift always on top of cam; 0 = locked) }
//    Zones: header y 0-540 (captions at y 380 / 462). Content y 580-1430. The floor line is at y 1430; below it only grid
//    (Instagram's buttons and caption live there). Keep key content inside x 60..1020.
//
// ── CHARACTERS ── CB.athlete(K, x, y, s, st)  flat outlined athlete, feet on (x, y), ~780 px tall at s = 1, faces right.
//    st: { who: 'A' | 'B' (A: teal tank top, curly hair, sweatband · B: coral tee, bun) or a look object (CB.LOOK.A to copy),
//          pose: 'stand' | 'curl' | 'curl2' | 'press' | 'rest' | 'sit' | 'cheer' | 'flex' | 'point' | 'walk' | 'squat' | 'hands',
//          p: 0..1 (pose progress: curl height, press height, squat depth), phase: rad (walk cycle),
//          mix: { pose, k } (blend toward another pose), face: 'smile' | 'grin' | 'wow' | 'tired' | 'happy' | 'sleep' | 'focus' | 'sad',
//          hold: 'N' | 'F' | 'both' | null (dumbbell in the near / far hand), sweat: 0..1, glow: 0..1 (warm glow on the working arm),
//          effort: 0..1 (effort ticks at the hand), flip: true (faces left), t (blinks, breathing, idle sway), idle: false (no sway), look: -1..1 }
//    Returns anchors { head: [x, y], handN, handF, top } in the current transform (for tags and dotted lines).
//    CB.pose(name, p, phase) → the joint angles; tune any angle directly: st.ang = { uaN, faN, uaF, faF, thN, shN, thF, shF, lean }
//    (degrees from straight down, + = toward the way the athlete faces).
//
// ── PROPS ── CB.bench(K, x, y, w)  workout bench, seat top at y - 200 (sit an athlete with feet at y and x ≈ bench x + 30)
//    CB.dumbbell(K, x, y, s, rot) · CB.rack(K, x, y, w, n, o) shelf of dumbbells · CB.zz(K, x, y, t) sleeping Zs
//    CB.ticks(K, x, y, t, s, rot) effort ticks · CB.sweatDrop(K, x, y, s) · CB.burst(K, x, y, dt, o) little star burst
//
// ── DATA CARDS (white cards, soft shadow; every one takes o.a 0..1 = pop-in scale, and is centred on x, y unless noted) ──
//    CB.card(K, x, y, w, h, o, fn)        plain card, fn(K) draws inside in card coordinates (0,0 = centre). o: { r, a, fill }
//    CB.counter(K, x, y, n, of, label, o) big number + "label" + a row of dots (filled up to n of `of`). o: { col, a, w }
//    CB.timer(K, x, y, sec, label, o)     ring + m:ss. o: { p (ring 0..1), col, a, w, red: true (red digits) }
//    CB.stairs(K, x, y, vals, o)          staircase of numbered bars, bottom-left at x, y. o: { w: 66, gap: 10, unit: 52, base: 60,
//                                         fill: 0..n (bars filled orange, fractional = rising), hot: index (glow), tag: 'TEXT' on
//                                         the hot bar, tagA, a }  returns [{x, y, w, h}] per bar.
//    CB.battery(K, x, y, level, o)        battery 0..1 with a bolt. o: { w: 260, col, a }
//    CB.versus(K, x, y, a, b, o)          "50 UNIT  [mid]  48 UNIT". o: { unit: 'REPES', mid: '≈', colA, colB, a, pa, pb (count 0..1) }
//    CB.stat(K, x, y, str, label, o)      big figure card ("+9,6 %"). o: { col, a, size: 96 }
//    CB.pill(K, str, x, y, o)             solid rounded label. o: { col, size: 40, a }
//    CB.tag(K, str, x, y, o)              red speech tag pointing down at (x, y). o: { col, a }
//    CB.stamp(K, str, x, y, dt, o)        outlined stamp that slams in (×2). o: { col, rot: -8, size: 90 }
//    CB.badge(K, str, x, y, t, o)         study dial: big ticked circle that turns + a dark pill label. o: { r: 150, a }
//    CB.clocks(K, x, y, n, on, o)         a row of n small clocks (left at x), the first `on` lit. o: { col, r: 15 }
//    CB.boxes(K, x, y, vals, o)           a row of small number boxes (left at x). o: { on, col }
//    CB.dots(K, x0, y0, x1, y1, p, t)     dotted line travelling from a to b (p 0..1)
//    CB.minibars(K, x, y, n, o)           tiny bar-chart icon
//
// ── TIME ── CB.pop(t, t0, f = 2.6, z = 0.42) spring 0 → 1 with overshoot (0 before t0) · CB.ease(t, t0, d) eased 0..1 ·
//    CB.win(t, t0, t1, fi, fo) on/off window · CB.count(t, t0, d, a, b) eased number · CB.fmt(v, dec) '1.250' / '9,6' (reel language)
//    CB.push(t, tCut, dist = 1080, d = 0.42) content shift for a slide cut (pass it as stage o.shift; 0 after the slide)
//    CB.kick(t, times, amp = 0.035) zoom bump to add to cam.z on big words · CB.blink(t, seed)
//
// ── CAPTIONS ── automatic (stage o.captions !== false): Figtree in the header, centred, words appear as spoken, the words being
//    said are white and bold, older words of the phrase turn grey, the key word gets a blue selection box with corner handles.
//    Phrases never cross a scene cut, at most 2 lines. Overrides: CB.capEm = { wordIdx: true }, CB.capNoEm = { firstWordIdx: true },
//    CB.capBreak = { wordIdx: true }, CB.capHide = t => bool, CB.capStyle = { size, y1, y2, maxW, lead, maxWords }.
//
// ── PALETTE ── CB.C = { ink, navy, navy2, blue, sky, orange, yellow, red, green, purple, teal, coral, grey, line, card, page }
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const CB = window.CB = window.CB || {};
  const SW = 1080, SH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, k) => a + (b - a) * k;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  const eo = k => 1 - Math.pow(1 - cl01(k), 3);
  const C = CB.C = { ink: '#1b2232', navy: '#071224', navy2: '#0d1d38', blue: '#3a8dff', sky: '#6db6ff', orange: '#ff9a1f', yellow: '#ffc93c',
    red: '#ef4444', green: '#1fb866', purple: '#8b5cf6', teal: '#14b8a6', coral: '#ff6b5b', grey: '#8b97aa', line: '#dfe5ee', card: '#ffffff', page: '#f5f7fa' };
  const HEAD = 540, FLOOR = 1430;
  CB.HEAD = HEAD; CB.FLOOR = FLOOR;
  const FIG = '"Figtree", "Fallback", sans-serif', MONO = '"JetBrains Mono", "Fallback", monospace';
  const font = (w, s, f = FIG) => `${w} ${s}px ${f}`;

  // ── fonts: wait for the faces before the first frame ──
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__cb) {
      const wrapped = function (k, src) {
        if (k === '__cbfonts') return Promise.all(['500 100px Figtree', '600 100px Figtree', '700 100px Figtree', '800 100px Figtree', '900 100px Figtree',
          '500 100px "JetBrains Mono"', '700 100px "JetBrains Mono"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__cb = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__cbfonts')) ASSETS.push(['__cbfonts', '']);
  } catch (e) { console.warn('science_kit fonts: ' + e.message); }

  // ═════════════ time ═════════════
  CB.pop = (t, t0, f = 2.6, z = 0.42) => { const dt = t - t0; if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  CB.ease = (t, t0, d = 0.4) => eo((t - t0) / d);
  CB.win = (t, t0, t1, fi = 0.25, fo = 0.25) => Math.min(cl01((t - t0) / fi), t1 == null ? 1 : cl01((t1 - t) / fo));
  CB.count = (t, t0, d, a, b) => lp(a, b, eo((t - t0) / d));
  CB.push = (t, tCut, dist = 1080, d = 0.42) => { if (t < tCut) return 0; const k = (t - tCut) / d; if (k >= 1) return 0; return dist * Math.pow(1 - k, 3); };
  CB.kick = (t, times, amp = 0.035) => { let z = 0; for (const t0 of times || []) { const dt = t - t0; if (dt > 0 && dt < 1) z += amp * Math.exp(-7 * dt) * Math.sin(Math.min(Math.PI / 2, dt * 18)); } return z; };
  CB.blink = (t, seed = 0) => { const per = 3.1 + hs(seed) * 1.7, ph = ((t + hs(seed + 4) * per) % per); return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; };
  const lang = () => { try { return typeof reelLang === 'function' ? reelLang() : 'pt'; } catch (e) { return 'pt'; } };
  CB.fmt = (v, dec = 0, L) => { L = L || lang(); const en = L === 'en'; const s = Math.abs(v).toFixed(dec); let [a, b] = s.split('.'); a = a.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.'); return (v < 0 ? '-' : '') + a + (b ? (en ? '.' : ',') + b : ''); };
  CB.hash = hs; CB.noise = nz;

  // ═════════════ drawing helpers ═════════════
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
  CB.rr = rr;
  const txt = (c, s, x, y, o = {}) => {
    c.font = font(o.w || 700, o.size || 40, o.f || FIG); c.fillStyle = o.col || C.ink; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    if (o.ls != null) c.letterSpacing = o.ls + 'px'; c.fillText(s, x, y); if (o.ls != null) c.letterSpacing = '0px';
  };
  CB.text = txt;
  const meas = (c, s, w, size, f = FIG, ls = 0) => { c.font = font(w, size, f); c.letterSpacing = ls + 'px'; const m = c.measureText(s).width; c.letterSpacing = '0px'; return m; };
  CB.measure = meas;
  CB.at = (K, x, y, s, rot, fn) => { K.save(); K.translate(x, y); if (rot) K.rotate(rot * DEG); if (s !== 1) K.scale(s, s); fn(K); K.restore(); };
  function shadowCard(K, x, y, w, h, r, fill = C.card, border = C.line) {
    K.save(); K.shadowColor = 'rgba(25,45,85,0.13)'; K.shadowBlur = 30; K.shadowOffsetY = 12; rr(K, x, y, w, h, r); K.fillStyle = fill; K.fill(); K.restore();
    rr(K, x, y, w, h, r); K.lineWidth = 3; K.strokeStyle = border; K.stroke();
  }
  CB.shadowCard = shadowCard;
  const popT = (K, x, y, a, fn) => { if (a <= 0.001) return; K.save(); K.translate(x, y); const s = Math.max(0.001, a); K.scale(s, s); K.globalAlpha *= cl01(a * 2.5); fn(K); K.restore(); };

  // ═════════════ the stage ═════════════
  CB.head = Object.assign({ kicker: ['ESTUDO', 'EM DADOS'], study: 'Estudo · 2019 · 12 semanas' }, CB.head || {});
  function grid(K, cam) {
    K.fillStyle = C.page; K.fillRect(-2000, -2000, 5000, 6000);
    const g0 = -1200, g1 = 2400;
    K.lineWidth = 1.5; K.strokeStyle = 'rgba(40,70,120,0.055)'; K.beginPath();
    for (let x = -1104; x < 2200; x += 48) { K.moveTo(x, g0); K.lineTo(x, g1 + 900); }
    for (let y = g0; y < g1 + 900; y += 48) { K.moveTo(-1200, y); K.lineTo(2300, y); }
    K.stroke();
    K.lineWidth = 2; K.strokeStyle = 'rgba(40,70,120,0.075)'; K.beginPath();
    for (let x = -1104; x < 2200; x += 192) { K.moveTo(x, g0); K.lineTo(x, g1 + 900); }
    for (let y = g0 + 0; y < g1 + 900; y += 192) { K.moveTo(-1200, y); K.lineTo(2300, y); }
    K.stroke();
  }
  function camT(K, cam, o) {
    const pv = o.pivot || [540, 1050];
    K.translate(pv[0] + (cam.x || 0) + (o.shift || 0), pv[1] + (cam.y || 0)); K.scale(cam.z ?? 1, cam.z ?? 1); if (cam.r) K.rotate(cam.r); K.translate(-pv[0], -pv[1]);
  }
  CB.stage = (K, t, o = {}, fn) => {
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, o.cam || {});
    const dr = o.drift ?? 1;   // the camera never stops: a slow handheld drift on top of the scene's camera
    if (dr) { cam.x += dr * (Math.sin(t * 0.63) * 9 + Math.sin(t * 1.7) * 2); cam.y += dr * Math.cos(t * 0.51) * 7; cam.z += dr * 0.012 * Math.sin(t * 0.42 + 1); }
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    // page + grid (moves with the camera, so pushes and pans read)
    K.save(); camT(K, cam, o); grid(K, cam); K.restore();
    // content
    K.save(); K.beginPath(); K.rect(0, HEAD, SW, SH - HEAD); K.clip();
    K.save(); camT(K, cam, o);
    const fy = o.floor === false ? null : (o.floor ?? FLOOR);
    if (fy != null) { K.fillStyle = '#cdd5e0'; rr(K, -2600, fy - 2, 6300, 5, 2.5); K.fill(); }
    if (fn) { try { fn(K, t); } catch (e) { console.error('ciencia-blanca scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    K.restore();
    // soft fade of the page under the header edge
    const sg = K.createLinearGradient(0, HEAD, 0, HEAD + 40); sg.addColorStop(0, 'rgba(10,25,50,0.16)'); sg.addColorStop(1, 'rgba(10,25,50,0)'); K.fillStyle = sg; K.fillRect(0, HEAD, SW, 40);
    K.restore();
    header(K, t, o);
    if (o.captions !== false) { try { CB.captions(K, t); } catch (e) { console.error('ciencia-blanca captions: ' + e.message); } }
    K.restore();
  };

  function docIcon(K, x, y) { K.strokeStyle = '#a7b4c8'; K.lineWidth = 2.2; rr(K, x, y - 13, 18, 24, 3); K.stroke(); K.beginPath(); K.moveTo(x + 4, y - 4); K.lineTo(x + 14, y - 4); K.moveTo(x + 4, y + 2); K.lineTo(x + 14, y + 2); K.moveTo(x + 4, y + 8); K.lineTo(x + 11, y + 8); K.stroke(); }
  let TAGMEM = { s: '', t: -9 };
  function header(K, t, o) {
    const g = K.createLinearGradient(0, 0, 0, HEAD); g.addColorStop(0, '#050d1b'); g.addColorStop(0.55, C.navy); g.addColorStop(1, C.navy2);
    K.fillStyle = g; K.fillRect(0, 0, SW, HEAD);
    K.lineWidth = 1.5; K.strokeStyle = 'rgba(110,170,255,0.06)'; K.beginPath();
    for (let x = 12; x < SW; x += 48) { K.moveTo(x, 0); K.lineTo(x, HEAD); } for (let y = 12; y < HEAD; y += 48) { K.moveTo(0, y); K.lineTo(SW, y); } K.stroke();
    const vg = K.createRadialGradient(540, 420, 60, 540, 420, 700); vg.addColorStop(0, 'rgba(40,90,170,0.16)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = vg; K.fillRect(0, 0, SW, HEAD);
    // bottom edge: bright blue line with a glow
    K.save(); K.shadowColor = 'rgba(70,160,255,0.9)'; K.shadowBlur = 18; K.fillStyle = '#4aa8ff'; K.fillRect(0, HEAD - 4, SW, 4); K.restore();
    const H = CB.head, kx = 70, ky = 214;
    const k0 = (H.kicker && H.kicker[0]) || '', k1 = (H.kicker && H.kicker[1]) || '';
    txt(K, k0, kx, ky, { w: 700, size: 25, f: MONO, col: '#ffffff', align: 'left', ls: 1.5 });
    const w0 = meas(K, k0 + ' ', 700, 25, MONO, 1.5);
    txt(K, k1, kx + w0, ky, { w: 700, size: 25, f: MONO, col: '#4aa8ff', align: 'left', ls: 1.5 });
    if (H.study) { docIcon(K, kx, ky + 46); txt(K, H.study, kx + 30, ky + 47, { w: 500, size: 21, f: MONO, col: '#a7b4c8', align: 'left' }); }
    // topic tag (pops when it changes)
    const tag = o.tag || '';
    if (tag) {
      const a = o.tagT != null ? CB.pop(t, o.tagT, 3, 0.45) : 1;
      const tw = meas(K, tag, 700, 24, MONO, 1) + 44, tx = 1010 - tw, tyy = ky - 2;
      popT(K, tx + tw / 2, tyy, a, K => {
        rr(K, -tw / 2, -25, tw, 50, 25); K.fillStyle = 'rgba(58,141,255,0.10)'; K.fill(); K.lineWidth = 3; K.strokeStyle = '#4aa8ff'; K.stroke();
        txt(K, tag, 0, 1, { w: 700, size: 24, f: MONO, col: '#7cc0ff', ls: 1 });
      });
    }
  }

  // ═════════════ characters ═════════════
  CB.LOOK = {
    A: { skin: '#c68a5f', skinD: '#a96f47', hair: '#231a17', style: 'curly', top: '#14b8a6', topD: '#0e9384', stripe: '#ffffff', shorts: '#1f2937', shoe: '#ffffff', sole: '#14b8a6', band: true, sock: '#ffffff' },
    B: { skin: '#f0c39d', skinD: '#d9a27a', hair: '#5a3220', style: 'bun', top: '#ff6b5b', topD: '#e2523f', stripe: null, shorts: '#2b2f45', shoe: '#ffffff', sole: '#ff6b5b', band: false, sock: '#ffffff' },
  };
  const POSES = {
    stand: { thN: -4, shN: -1, thF: 5, shF: 3, uaN: 7, faN: 12, uaF: -6, faF: -2, lean: 0 },
    curl: p => ({ thN: -3, shN: -1, thF: 4, shF: 2, uaN: 4 + 8 * p, faN: lp(14, 150, p), uaF: -6, faF: -2, lean: -2 * p }),
    curl2: p => ({ thN: -3, shN: -1, thF: 4, shF: 2, uaN: 4 + 8 * p, faN: lp(14, 150, p), uaF: 2 + 8 * p, faF: lp(10, 146, p), lean: -2 * p }),
    press: p => ({ thN: -4, shN: -2, thF: 5, shF: 3, uaN: lp(95, 172, p), faN: lp(175, 178, p), uaF: lp(85, 165, p), faF: lp(170, 175, p), lean: -2 }),
    rest: { thN: -2, shN: -2, thF: 5, shF: 3, uaN: 2, faN: 3, uaF: -2, faF: -1, lean: 7 },
    sit: { thN: 86, shN: 14, thF: 80, shF: 8, uaN: 22, faN: 72, uaF: 14, faF: 66, lean: -4 },
    cheer: { thN: -5, shN: -3, thF: 6, shF: 4, uaN: 150, faN: 172, uaF: 140, faF: 160, lean: -3 },
    flex: { thN: -4, shN: -2, thF: 5, shF: 3, uaN: 88, faN: 172, uaF: -86, faF: -172, lean: -1 },
    point: { thN: -3, shN: -1, thF: 4, shF: 2, uaN: 72, faN: 82, uaF: -6, faF: -2, lean: -1 },
    hands: { thN: -3, shN: -1, thF: 4, shF: 2, uaN: 30, faN: 118, uaF: 22, faF: 112, lean: 0 },
    squat: p => ({ thN: lp(-3, 78, p), shN: lp(-1, -38, p), thF: lp(4, 72, p), shF: lp(2, -42, p), uaN: lp(7, 85, p), faN: lp(12, 88, p), uaF: lp(-6, 80, p), faF: lp(-2, 84, p), lean: lp(0, 22, p) }),
    walk: (p, ph) => { const s = Math.sin(ph), c2 = Math.cos(ph); return { thN: 24 * s, shN: 24 * s - 10 - 16 * Math.max(0, -c2), thF: -24 * s, shF: -24 * s - 10 - 16 * Math.max(0, c2), uaN: -20 * s, faN: -20 * s + 22, uaF: 20 * s, faF: 20 * s + 22, lean: 3 }; },
  };
  CB.POSES = POSES;
  CB.pose = (name, p = 1, ph = 0) => { const v = POSES[name] || POSES.stand; return Object.assign({}, typeof v === 'function' ? v(cl01(p), ph) : v); };
  const mixA = (a, b, k) => { const o = {}; for (const key in a) o[key] = lp(a[key], b[key] ?? a[key], k); return o; };
  CB.mixPose = mixA;

  const dir = a => [Math.sin(a * DEG), Math.cos(a * DEG)];
  function limb(K, pts, w, col, ol) {   // outlined thick polyline (round caps)
    K.lineCap = 'round'; K.lineJoin = 'round';
    K.beginPath(); K.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) K.lineTo(pts[i][0], pts[i][1]);
    K.strokeStyle = C.ink; K.lineWidth = w + ol * 2; K.stroke(); K.strokeStyle = col; K.lineWidth = w; K.stroke();
  }
  function seg(K, a, b, w, col) { K.lineCap = 'round'; K.beginPath(); K.moveTo(a[0], a[1]); K.lineTo(b[0], b[1]); K.strokeStyle = col; K.lineWidth = w; K.stroke(); }
  CB.dumbbell = (K, x, y, s = 1, rot = 0) => {
    K.save(); K.translate(x, y); K.rotate(rot * DEG); K.scale(s, s);
    K.fillStyle = '#3a4253'; K.strokeStyle = C.ink; K.lineWidth = 6;
    K.beginPath(); K.arc(0, 0, 40, 0, TWO); K.fill(); K.stroke();
    K.fillStyle = '#4c5568'; K.beginPath(); K.arc(0, 0, 27, 0, TWO); K.fill();
    K.strokeStyle = '#626c82'; K.lineWidth = 3; K.beginPath(); K.arc(0, 0, 33, -2.4, -0.9); K.stroke();
    K.fillStyle = '#e8edf4'; K.strokeStyle = C.ink; K.lineWidth = 4; K.beginPath(); K.arc(0, 0, 10, 0, TWO); K.fill(); K.stroke();
    K.restore();
  };
  CB.ticks = (K, x, y, t, s = 1, rot = -30) => {
    K.save(); K.translate(x, y); K.rotate(rot * DEG); K.scale(s, s); K.strokeStyle = C.ink; K.lineWidth = 5; K.lineCap = 'round';
    const j = 1 + 0.15 * Math.sin(t * 30);
    [[-28, 0], [0, -6], [28, 0]].forEach(([ax, ay], i) => { const a = (-40 + i * 40) * DEG; K.beginPath(); K.moveTo(ax + Math.sin(a) * 12 * j, ay - Math.cos(a) * 12 * j); K.lineTo(ax + Math.sin(a) * 36 * j, ay - Math.cos(a) * 36 * j); K.stroke(); });
    K.restore();
  };
  CB.sweatDrop = (K, x, y, s = 1) => {
    K.save(); K.translate(x, y); K.scale(s, s); K.beginPath(); K.moveTo(0, -18); K.bezierCurveTo(10, -4, 12, 4, 0, 10); K.bezierCurveTo(-12, 4, -10, -4, 0, -18);
    K.fillStyle = '#5fb8ff'; K.fill(); K.strokeStyle = C.ink; K.lineWidth = 3; K.stroke(); K.fillStyle = 'rgba(255,255,255,0.8)'; K.beginPath(); K.arc(-3, 2, 3, 0, TWO); K.fill(); K.restore();
  };
  function glowAt(K, x, y, r, a, col = '255,170,40') {
    if (a <= 0.01) return; const g = K.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${0.5 * a})`); g.addColorStop(0.5, `rgba(${col},${0.2 * a})`); g.addColorStop(1, `rgba(${col},0)`);
    K.fillStyle = g; K.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  CB.glow = glowAt;

  function headDraw(K, hx, hy, R, L, st, t, seed) {
    const ol = 6, face = st.face || 'smile', bl = st.face === 'sleep' || st.face === 'happy' ? 1 : CB.blink(t, seed);
    const look = st.look || 0;
    // back hair (bun / curls behind)
    K.fillStyle = L.hair; K.strokeStyle = C.ink; K.lineWidth = ol;
    if (L.style === 'bun') { K.beginPath(); K.arc(hx - R * 0.62, hy - R * 0.72, R * 0.42, 0, TWO); K.fill(); K.stroke(); }
    // ear + head
    K.fillStyle = L.skin; K.beginPath(); K.ellipse(hx, hy, R, R * 1.04, 0, 0, TWO); K.fill(); K.stroke();
    // hair cap
    K.save(); K.beginPath(); K.ellipse(hx, hy, R - 1, R * 1.04 - 1, 0, 0, TWO); K.clip();
    K.fillStyle = L.hair;
    if (L.style === 'curly') {
      K.beginPath(); K.ellipse(hx - R * 0.25, hy - R * 0.72, R * 1.05, R * 0.62, -0.18, 0, TWO); K.fill();
      K.beginPath(); K.ellipse(hx - R * 0.78, hy - R * 0.1, R * 0.42, R * 0.7, 0, 0, TWO); K.fill();
    } else {
      K.beginPath(); K.moveTo(hx - R * 1.1, hy + R * 0.3); K.quadraticCurveTo(hx - R * 1.1, hy - R * 1.25, hx + R * 0.2, hy - R * 1.08);
      K.quadraticCurveTo(hx + R * 0.95, hy - R * 0.9, hx + R * 0.9, hy - R * 0.38); K.quadraticCurveTo(hx + R * 0.2, hy - R * 0.62, hx - R * 0.35, hy - R * 0.45);
      K.quadraticCurveTo(hx - R * 0.55, hy - R * 0.05, hx - R * 0.6, hy + R * 0.4); K.closePath(); K.fill();
    }
    K.restore();
    // curls outline bumps on top
    if (L.style === 'curly') {
      K.fillStyle = L.hair; K.lineWidth = ol;
      for (let i = 0; i < 6; i++) { const a = (-160 + i * 26) * DEG, cx = hx - R * 0.1 + Math.cos(a) * R * 0.98, cy = hy - R * 0.05 + Math.sin(a) * R * 0.98; K.beginPath(); K.arc(cx, cy, R * 0.26, 0, TWO); K.fill(); K.stroke(); }
      K.beginPath(); K.ellipse(hx, hy, R - 1, R * 1.04 - 1, 0, -0.95, 0.2); K.strokeStyle = C.ink; K.stroke();
    }
    if (L.band) {   // sweatband
      K.save(); K.beginPath(); K.ellipse(hx, hy, R + 2, R * 1.04 + 2, 0, 0, TWO); K.clip();
      K.fillStyle = '#ffffff'; K.beginPath(); K.moveTo(hx - R * 1.2, hy - R * 0.5); K.lineTo(hx + R * 1.2, hy - R * 0.74); K.lineTo(hx + R * 1.2, hy - R * 0.46); K.lineTo(hx - R * 1.2, hy - R * 0.2); K.closePath(); K.fill();
      K.strokeStyle = L.top; K.lineWidth = 5; K.beginPath(); K.moveTo(hx - R * 1.2, hy - R * 0.35); K.lineTo(hx + R * 1.2, hy - R * 0.6); K.stroke();
      K.restore();
      K.strokeStyle = C.ink; K.lineWidth = 4; K.beginPath(); K.moveTo(hx - R * 0.98, hy - R * 0.46); K.lineTo(hx + R * 0.98, hy - R * 0.69); K.moveTo(hx - R * 0.99, hy - R * 0.17); K.lineTo(hx + R * 0.99, hy - R * 0.43); K.stroke();
    }
    // head outline again on top of hair
    K.strokeStyle = C.ink; K.lineWidth = ol; K.beginPath(); K.ellipse(hx, hy, R, R * 1.04, 0, 0, TWO); K.stroke();
    // ear (back side of the face)
    K.fillStyle = L.skin; K.lineWidth = 5; K.beginPath(); K.ellipse(hx - R * 0.42, hy + R * 0.12, R * 0.2, R * 0.26, 0, 0, TWO); K.fill(); K.stroke();
    K.strokeStyle = L.skinD; K.lineWidth = 3.5; K.beginPath(); K.arc(hx - R * 0.42, hy + R * 0.14, R * 0.09, -1.4, 1.6); K.stroke();
    // eyes (3/4: near eye bigger)
    const ex1 = hx + R * 0.12 + look * 6, ex2 = hx + R * 0.62 + look * 5, ey = hy + R * 0.02;
    const eye = (x, r) => {
      if (face === 'sleep' || face === 'happy' || face === 'tired' && false) { K.strokeStyle = C.ink; K.lineWidth = 5; K.beginPath(); if (face === 'happy') K.arc(x, ey + r * 0.3, r * 0.8, Math.PI * 1.15, Math.PI * 1.85); else K.arc(x, ey - r * 0.2, r * 0.8, 0.2, Math.PI - 0.2); K.stroke(); return; }
      const open = 1 - bl * 0.92, wide = face === 'wow' ? 1.25 : 1;
      K.fillStyle = '#ffffff'; K.strokeStyle = C.ink; K.lineWidth = 4.5;
      K.beginPath(); K.ellipse(x, ey, r * wide, r * 1.18 * wide * Math.max(0.12, open), 0, 0, TWO); K.fill(); K.stroke();
      if (open > 0.3) { K.fillStyle = C.ink; K.beginPath(); K.arc(x + r * 0.28 + look * 3, ey + r * 0.05, r * 0.5, 0, TWO); K.fill(); K.fillStyle = '#fff'; K.beginPath(); K.arc(x + r * 0.42, ey - r * 0.22, r * 0.17, 0, TWO); K.fill(); }
      if (face === 'tired' || face === 'grin' || face === 'focus') { K.fillStyle = L.skin; K.fillRect(x - r * 1.4, ey - r * 1.6, r * 2.8, r * (face === 'tired' ? 1.45 : 1.15)); K.strokeStyle = C.ink; K.lineWidth = 4.5; K.beginPath(); K.moveTo(x - r * 1.05, ey - r * (face === 'tired' ? 0.15 : 0.45)); K.lineTo(x + r * 1.05, ey - r * (face === 'tired' ? 0.15 : 0.45) - (face === 'grin' ? -6 : 3)); K.stroke(); }
    };
    eye(ex1, R * 0.2); eye(ex2, R * 0.16);
    // brows
    K.strokeStyle = C.ink; K.lineWidth = 5; K.lineCap = 'round';
    const bt = face === 'wow' ? -10 : face === 'grin' || face === 'focus' ? 6 : face === 'sad' || face === 'tired' ? -3 : 0;
    K.beginPath(); K.moveTo(ex1 - R * 0.2, ey - R * 0.36 - (face === 'wow' ? 8 : 0)); K.lineTo(ex1 + R * 0.18, ey - R * 0.38 + bt - (face === 'wow' ? 8 : 0)); K.stroke();
    K.beginPath(); K.moveTo(ex2 - R * 0.14, ey - R * 0.36 + bt - (face === 'wow' ? 8 : 0)); K.lineTo(ex2 + R * 0.16, ey - R * 0.34 - (face === 'wow' ? 8 : 0)); K.stroke();
    // nose
    K.strokeStyle = L.skinD; K.lineWidth = 4; K.beginPath(); K.moveTo(hx + R * 0.86, hy + R * 0.12); K.quadraticCurveTo(hx + R * 1.05, hy + R * 0.3, hx + R * 0.84, hy + R * 0.36); K.stroke();
    // cheek
    K.fillStyle = 'rgba(255,110,110,0.28)'; K.beginPath(); K.ellipse(hx + R * 0.05, hy + R * 0.42, R * 0.16, R * 0.1, 0, 0, TWO); K.fill();
    // mouth
    const mx = hx + R * 0.48, my = hy + R * 0.56;
    K.strokeStyle = C.ink; K.lineWidth = 5;
    if (face === 'grin') { rr(K, mx - R * 0.3, my - R * 0.12, R * 0.6, R * 0.26, 8); K.fillStyle = '#fff'; K.fill(); K.stroke(); K.lineWidth = 3; K.beginPath(); K.moveTo(mx - R * 0.3, my + 1); K.lineTo(mx + R * 0.3, my + 1); for (let i = 1; i < 4; i++) { K.moveTo(mx - R * 0.3 + i * R * 0.15, my - R * 0.12); K.lineTo(mx - R * 0.3 + i * R * 0.15, my + R * 0.14); } K.stroke(); }
    else if (face === 'wow') { K.fillStyle = '#5a1f22'; K.beginPath(); K.ellipse(mx, my + 2, R * 0.13, R * 0.17, 0, 0, TWO); K.fill(); K.stroke(); }
    else if (face === 'happy') { K.fillStyle = '#5a1f22'; K.beginPath(); K.moveTo(mx - R * 0.28, my - R * 0.06); K.quadraticCurveTo(mx, my + R * 0.42, mx + R * 0.28, my - R * 0.1); K.closePath(); K.fill(); K.stroke(); K.fillStyle = '#ff8a8a'; K.beginPath(); K.ellipse(mx, my + R * 0.13, R * 0.1, R * 0.06, 0, 0, TWO); K.fill(); }
    else if (face === 'sad' || face === 'tired') { K.beginPath(); K.arc(mx, my + R * 0.18, R * 0.16, Math.PI * 1.2, Math.PI * 1.8); K.stroke(); if (face === 'tired') { K.fillStyle = '#5a1f22'; K.beginPath(); K.ellipse(mx + 2, my + R * 0.06, R * 0.07, R * 0.09, 0, 0, TWO); K.fill(); } }
    else if (face === 'sleep') { K.beginPath(); K.ellipse(mx, my + 2, R * 0.08, R * 0.1, 0, 0, TWO); K.stroke(); }
    else if (face === 'focus') { K.beginPath(); K.moveTo(mx - R * 0.16, my + 2); K.lineTo(mx + R * 0.18, my - 2); K.stroke(); }
    else { K.beginPath(); K.arc(mx, my - R * 0.08, R * 0.22, 0.35, Math.PI - 0.5); K.stroke(); }
    if ((st.sweat || 0) > 0.05) CB.sweatDrop(K, hx + R * 0.15, hy - R * 0.62 + 4 * Math.sin(t * 5), 0.9 * cl01(st.sweat * 2));
  }

  CB.athlete = (K, x, y, s = 1, st = {}) => {
    const t = st.t ?? 0, L = typeof st.who === 'object' ? st.who : (CB.LOOK[st.who || 'A'] || CB.LOOK.A), seed = st.who === 'B' ? 7 : 3;
    let A = st.ang ? Object.assign(CB.pose(st.pose || 'stand', st.p ?? 1, st.phase || 0), st.ang) : CB.pose(st.pose || 'stand', st.p ?? 1, st.phase || 0);
    if (st.mix && st.mix.k > 0) A = mixA(A, CB.pose(st.mix.pose, st.mix.p ?? 1, st.phase || 0), cl01(st.mix.k));
    const TH = 178, SHN = 172, UA = 118, FA = 112, TOR = 212, R = 78, ol = 6;
    const breath = Math.sin(t * 2.4 + seed) * 4;
    if (st.idle !== false) { x += Math.sin(t * 1.3 + seed) * 5 * s; A.lean += Math.sin(t * 1.1 + seed * 2) * 1.6; A.uaN += Math.sin(t * 1.9 + seed) * 3; A.uaF += Math.sin(t * 1.7 + seed + 1) * 3; }
    // hip height from the lower foot
    const drop = (th, sh) => TH * Math.cos(th * DEG) + SHN * Math.cos(sh * DEG);
    const hipY = -Math.max(drop(A.thN, A.shN), drop(A.thF, A.shF)) - 30;
    K.save(); K.translate(x, y); if (st.flip) K.scale(-1, 1); K.scale(s, s);
    const anchors = {};
    const hip = [0, hipY], ln = A.lean * DEG;
    const sh = [hip[0] + Math.sin(ln) * TOR, hip[1] - Math.cos(ln) * TOR + breath];
    const neck = [sh[0] + Math.sin(ln) * 30, sh[1] - Math.cos(ln) * 30];
    const head = [neck[0] + 14 + Math.sin(ln) * R * 0.8, neck[1] - R * 0.86];
    const legPts = (th, shA, dx) => { const h = [hip[0] + dx, hip[1]]; const [a, b] = dir(th); const k = [h[0] + a * TH, h[1] + b * TH]; const [c, d] = dir(shA); const f = [k[0] + c * SHN, k[1] + d * SHN]; return [h, k, f]; };
    const armPts = (ua, fa, dx) => { const s0 = [sh[0] + dx, sh[1] + 22]; const [a, b] = dir(ua); const e = [s0[0] + a * UA, s0[1] + b * UA]; const [c, d] = dir(fa); const h = [e[0] + c * FA, e[1] + d * FA]; return [s0, e, h]; };
    const LF = legPts(A.thF, A.shF, -22), LN = legPts(A.thN, A.shN, 20);
    const AF = armPts(A.uaF, A.faF, -16), AN = armPts(A.uaN, A.faN, 4);
    // floor shadow
    K.fillStyle = 'rgba(30,50,90,0.10)'; K.beginPath(); K.ellipse(18, -2, 150, 16, 0, 0, TWO); K.fill();
    // warm glow behind the working arm
    if ((st.glow || 0) > 0.01) { const gp = st.hold === 'F' ? AF[1] : AN[1]; glowAt(K, gp[0] + 10, gp[1] - 10, 230, st.glow); }
    const shoe = (f, th, shA, col) => {
      const fx = f[0], fy = f[1];
      K.save(); K.translate(fx, fy); const flat = Math.abs(shA) < 60 ? 0 : 0; K.rotate(flat);
      K.fillStyle = L.sock; K.strokeStyle = C.ink; K.lineWidth = ol; rr(K, -16, -36, 34, 30, 8); K.fill(); K.stroke();
      K.beginPath(); K.moveTo(-26, 0); K.quadraticCurveTo(-28, -32, 0, -30); K.lineTo(22, -26); K.quadraticCurveTo(58, -20, 62, 2); K.lineTo(62, 12); K.lineTo(-26, 12); K.closePath();
      K.fillStyle = L.shoe; K.fill(); K.stroke();
      K.fillStyle = col; rr(K, -24, 4, 84, 10, 4); K.fill();
      K.strokeStyle = C.ink; K.lineWidth = 3.5; K.beginPath(); K.moveTo(6, -24); K.lineTo(14, -12); K.moveTo(16, -22); K.lineTo(24, -11); K.stroke();
      K.restore();
    };
    const leg = (P, near) => {
      const skin = near ? L.skin : L.skinD;
      limb(K, [P[0], P[1], [P[2][0], P[2][1] - 30]], 54, skin, ol);
      // shorts over the thigh
      const sk = [lp(P[0][0], P[1][0], 0.5), lp(P[0][1], P[1][1], 0.5)];
      limb(K, [P[0], sk], 66, near ? L.shorts : '#141a26', ol);
      if (near) { K.strokeStyle = 'rgba(255,255,255,0.18)'; K.lineWidth = 5; K.lineCap = 'butt'; const ang = Math.atan2(sk[1] - P[0][1], sk[0] - P[0][0]) + Math.PI / 2; K.beginPath(); K.moveTo(sk[0] - Math.cos(ang) * 24 - Math.cos(ang - Math.PI / 2) * 14, sk[1] - Math.sin(ang) * 24 - Math.sin(ang - Math.PI / 2) * 14); K.lineTo(sk[0] + Math.cos(ang) * 24 - Math.cos(ang - Math.PI / 2) * 14, sk[1] + Math.sin(ang) * 24 - Math.sin(ang - Math.PI / 2) * 14); K.stroke(); K.lineCap = 'round'; }
      // knee line
      K.strokeStyle = near ? L.skinD : 'rgba(0,0,0,0.25)'; K.lineWidth = 3.5; K.beginPath(); K.arc(P[1][0] + 4, P[1][1], 10, -0.8, 0.9); K.stroke();
      shoe(P[2], 0, 0, L.sole);
    };
    const arm = (P, near, holds) => {
      const skin = near ? L.skin : L.skinD;
      limb(K, [P[0], P[1], P[2]], 42, skin, ol);
      // sleeve / tank top edge
      const sl = [lp(P[0][0], P[1][0], L.style === 'curly' ? 0.12 : 0.42), lp(P[0][1], P[1][1], L.style === 'curly' ? 0.12 : 0.42)];
      if (L.style !== 'curly') limb(K, [P[0], sl], 58, near ? L.top : L.topD, ol);
      // bicep bulge when the elbow bends
      const bend = Math.abs(((near ? A.faN - A.uaN : A.faF - A.uaF) + 540) % 360 - 180);
      if (bend < 110) { const m = [lp(P[0][0], P[1][0], 0.55), lp(P[0][1], P[1][1], 0.55)]; const ang = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]); K.save(); K.translate(m[0], m[1]); K.rotate(ang); K.fillStyle = skin; K.strokeStyle = C.ink; K.lineWidth = ol; K.beginPath(); K.ellipse(0, (st.flip ? 1 : 1) * -12, 40, 26 * (1 - bend / 140), 0, Math.PI, TWO); K.fill(); K.stroke(); K.restore(); }
      if (holds) CB.dumbbell(K, P[2][0], P[2][1], 0.95, 0);
      K.fillStyle = skin; K.strokeStyle = C.ink; K.lineWidth = ol; K.beginPath(); K.arc(P[2][0], P[2][1], 24, 0, TWO); K.fill(); K.stroke();
    };
    const hF = st.hold === 'F' || st.hold === 'both', hN = st.hold === 'N' || st.hold === 'both';
    arm(AF, false, hF);
    leg(LF, false);
    // torso
    K.save(); K.translate(hip[0], hip[1]); K.rotate(ln);
    const tw = 128;
    K.fillStyle = L.top; K.strokeStyle = C.ink; K.lineWidth = ol;
    K.beginPath(); K.moveTo(-tw / 2 + 6, 0); K.lineTo(-tw / 2 - 4, -TOR + 54); K.quadraticCurveTo(-tw / 2 - 2, -TOR - 6 + breath, -8, -TOR - 10 + breath); K.quadraticCurveTo(tw / 2 + 14, -TOR + breath, tw / 2 + 4, -TOR + 70); K.lineTo(tw / 2 - 2, 0); K.closePath(); K.fill(); K.stroke();
    K.fillStyle = L.topD; K.beginPath(); K.moveTo(-tw / 2 + 8, -6); K.lineTo(-tw / 2 - 1, -TOR + 60); K.lineTo(-tw / 2 + 22, -TOR + 50); K.lineTo(-tw / 2 + 28, -6); K.closePath(); K.fill();
    if (L.stripe) { K.fillStyle = L.stripe; K.fillRect(-tw / 2 + 2, -TOR * 0.52, tw - 4, 14); K.strokeStyle = C.ink; K.lineWidth = 3; K.strokeRect(-tw / 2 + 2, -TOR * 0.52, tw - 4, 14); }
    // shorts band
    K.fillStyle = L.shorts; K.strokeStyle = C.ink; K.lineWidth = ol; rr(K, -tw / 2 + 2, -16, tw, 46, 12); K.fill(); K.stroke();
    K.restore();
    // neck + head
    seg(K, [neck[0], neck[1] + 24], [head[0] - 10, head[1] + R * 0.7], 52, C.ink); seg(K, [neck[0], neck[1] + 24], [head[0] - 10, head[1] + R * 0.7], 40, L.skinD);
    leg(LN, true);
    headDraw(K, head[0], head[1], R, L, st, t, seed);
    arm(AN, true, hN);
    if ((st.effort || 0) > 0.05) { const hp = hN || !hF ? AN[2] : AF[2]; K.save(); K.globalAlpha *= cl01(st.effort); CB.ticks(K, hp[0] + 46, hp[1] - 40, t, 0.9, 40); K.restore(); }
    // anchors back in the caller's frame
    const m = K.getTransform(), K0 = st.flip ? -1 : 1;
    const back = p => [x + K0 * p[0] * s, y + p[1] * s];
    anchors.head = back(head); anchors.top = back([head[0], head[1] - R * 1.25]); anchors.handN = back(AN[2]); anchors.handF = back(AF[2]); anchors.elbowN = back(AN[1]);
    K.restore();
    return anchors;
  };

  // ═════════════ props ═════════════
  CB.bench = (K, x, y, w = 330) => {
    const top = y - 200;
    K.fillStyle = 'rgba(30,50,90,0.10)'; K.beginPath(); K.ellipse(x, y - 2, w * 0.55, 14, 0, 0, TWO); K.fill();
    K.strokeStyle = C.ink; K.lineWidth = 6; K.fillStyle = '#30384a';
    rr(K, x + w * 0.3 - 16, top + 30, 32, 170, 6); K.fill(); K.stroke();
    rr(K, x - w * 0.36 - 14, top + 30, 28, 170, 6); K.fill(); K.stroke();
    rr(K, x + w * 0.3 - 60, y - 22, 120, 22, 8); K.fill(); K.stroke(); rr(K, x - w * 0.36 - 50, y - 22, 100, 22, 8); K.fill(); K.stroke();
    K.fillStyle = '#2a3142'; rr(K, x - w / 2, top - 6, w, 46, 18); K.fill(); K.stroke();
    K.fillStyle = 'rgba(255,255,255,0.14)'; rr(K, x - w / 2 + 16, top + 2, w - 32, 9, 4); K.fill();
    return top;
  };
  CB.rack = (K, x, y, w, n = 5, o = {}) => {
    K.strokeStyle = C.ink; K.lineWidth = 6; K.fillStyle = o.wood || '#8a5a34';
    rr(K, x - w / 2, y, w, 24, 6); K.fill(); K.stroke();
    rr(K, x - w / 2 + 20, y + 20, 22, 120, 4); K.fill(); K.stroke(); rr(K, x + w / 2 - 42, y + 20, 22, 120, 4); K.fill(); K.stroke();
    for (let i = 0; i < n; i++) { const cx = x - w / 2 + 70 + i * (w - 140) / Math.max(1, n - 1), sz = 0.55 + i * 0.12; const hw = 40 * sz, hh = 34 * sz;
      K.fillStyle = '#3a4253'; rr(K, cx - hw - 14 * sz, y - hh * 2, 22 * sz, hh * 2, 5); K.fill(); K.stroke(); rr(K, cx + hw - 8 * sz, y - hh * 2, 22 * sz, hh * 2, 5); K.fill(); K.stroke();
      K.fillStyle = '#9aa3b5'; K.fillRect(cx - hw + 8 * sz, y - hh - 5, hw * 2 - 16 * sz, 10); K.strokeRect(cx - hw + 8 * sz, y - hh - 5, hw * 2 - 16 * sz, 10); }
  };
  CB.zz = (K, x, y, t) => { for (let i = 0; i < 3; i++) { const ph = ((t * 0.7 + i / 3) % 1); txt(K, 'Z', x + ph * 40 + i * 8, y - ph * 120, { w: 900, size: 40 + ph * 24, col: `rgba(58,141,255,${Math.sin(ph * Math.PI)})` }); } };
  CB.burst = (K, x, y, dt, o = {}) => { if (dt < 0 || dt > 0.6) return; const k = dt / 0.6, n = o.n || 8, col = o.col || C.orange; K.strokeStyle = col; K.lineCap = 'round'; K.lineWidth = 7 * (1 - k); for (let i = 0; i < n; i++) { const a = i / n * TWO + 0.3, r0 = (o.r || 70) * (0.5 + k * 0.9), r1 = r0 + 34 * (1 - k); K.beginPath(); K.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); K.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); K.stroke(); } };

  // ═════════════ data cards ═════════════
  CB.card = (K, x, y, w, h, o = {}, fn) => popT(K, x, y, o.a ?? 1, K => { shadowCard(K, -w / 2, -h / 2, w, h, o.r ?? 22, o.fill || C.card); if (fn) fn(K); });
  CB.counter = (K, x, y, n, of, label, o = {}) => {
    const w = o.w || 380, h = 150, col = o.col || C.orange;
    CB.card(K, x, y, w, h, o, K => {
      txt(K, String(n), -w / 2 + 70, 2, { w: 800, size: 92, col });
      txt(K, label || '', -w / 2 + 140, -26, { w: 700, size: 22, f: MONO, col: '#5b6678', align: 'left', ls: 1 });
      for (let i = 0; i < (of || 0); i++) { const on = i < n; K.fillStyle = on ? col : '#e6eaf0'; K.beginPath(); K.arc(-w / 2 + 152 + i * 30, 30, 10, 0, TWO); K.fill(); }
    });
  };
  CB.timer = (K, x, y, sec, label, o = {}) => {
    const w = o.w || 330, h = 140, col = o.red ? C.red : C.ink, p = o.p ?? (sec % 60) / 60;
    CB.card(K, x, y, w, h, o, K => {
      const cx = -w / 2 + 70;
      K.lineWidth = 9; K.strokeStyle = '#e6eaf0'; K.beginPath(); K.arc(cx, 0, 38, 0, TWO); K.stroke();
      K.strokeStyle = o.col || (o.red ? C.red : C.green); K.lineCap = 'round'; K.beginPath(); K.arc(cx, 0, 38, -Math.PI / 2, -Math.PI / 2 + TWO * cl01(p)); K.stroke();
      const m = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      txt(K, `${m}:${String(ss).padStart(2, '0')}`, cx + 60, -6, { w: 800, size: 64, col, align: 'left' });
      if (label) txt(K, label, cx + 64, 44, { w: 700, size: 18, f: MONO, col: '#5b6678', align: 'left', ls: 1 });
    });
  };
  CB.stairs = (K, x, y, vals, o = {}) => {
    const bw = o.w || 66, gap = o.gap ?? 10, unit = o.unit || 52, base = o.base ?? 60, fill = o.fill ?? 0, a = o.a ?? 1, out = [];
    vals.forEach((v, i) => {
      const k = cl01(a * 1.6 - i * 0.12), h = (base + v * unit) * eo(k), bx = x + i * (bw + gap), by = y - h;
      out.push({ x: bx, y: by, w: bw, h });
      if (h < 2) return;
      const f = cl01(fill - i);
      K.save();
      if (o.hot === i) glowAt(K, bx + bw / 2, by + h / 2, 160, 0.8);
      rr(K, bx, by, bw, h, 9); K.fillStyle = '#ffffff'; K.fill();
      if (f > 0) { K.save(); rr(K, bx, by, bw, h, 9); K.clip(); const fh = h * f; const g = K.createLinearGradient(0, y - fh, 0, y); g.addColorStop(0, C.yellow); g.addColorStop(1, C.orange); K.fillStyle = g; K.fillRect(bx, y - fh, bw, fh); K.restore(); }
      K.fillStyle = f >= 1 ? '#e07b00' : '#3a8dff'; K.save(); rr(K, bx, by, bw, h, 9); K.clip(); K.fillRect(bx, by, bw, 10); K.restore();
      rr(K, bx, by, bw, h, 9); K.strokeStyle = C.ink; K.lineWidth = 5; K.stroke();
      txt(K, String(v), bx + bw / 2, by + 40, { w: 800, size: Math.min(44, bw * 0.62), col: f >= 0.85 ? '#ffffff' : C.ink });
      K.restore();
    });
    if (o.tag && o.hot != null && out[o.hot]) { const b = out[o.hot]; CB.tag(K, o.tag, b.x + b.w / 2, b.y - 26, { a: o.tagA ?? 1 }); }
    return out;
  };
  CB.battery = (K, x, y, level, o = {}) => {
    const w = o.w || 260, h = w * 0.46, a = o.a ?? 1, col = o.col || (level < 0.3 ? C.red : level < 0.6 ? C.yellow : C.green);
    popT(K, x, y, a, K => {
      K.fillStyle = '#fff'; K.strokeStyle = C.ink; K.lineWidth = 9; rr(K, -w / 2, -h / 2, w, h, 20); K.fill(); K.stroke();
      K.fillStyle = C.ink; rr(K, w / 2 + 4, -h * 0.2, 18, h * 0.4, 5); K.fill();
      const iw = (w - 30) * cl01(level); if (iw > 2) { K.fillStyle = col; rr(K, -w / 2 + 15, -h / 2 + 15, iw, h - 30, 9); K.fill(); }
      K.fillStyle = C.ink; K.beginPath(); const s = h / 120; K.moveTo(8 * s, -48 * s); K.lineTo(-22 * s, 8 * s); K.lineTo(0, 8 * s); K.lineTo(-10 * s, 50 * s); K.lineTo(24 * s, -10 * s); K.lineTo(2 * s, -10 * s); K.closePath(); K.fill();
      K.strokeStyle = '#fff'; K.lineWidth = 3; K.stroke();
    });
  };
  CB.versus = (K, x, y, a, b, o = {}) => {
    const unit = o.unit || '', mid = o.mid || '≈', ca = o.colA || C.orange, cb = o.colB || C.purple, al = o.a ?? 1;
    const va = o.pa == null ? a : Math.round(a * eo(o.pa)), vb = o.pb == null ? b : Math.round(b * eo(o.pb));
    popT(K, x, y, al, K => {
      const cw = 270, h = 120;
      [[-cw / 2 - 95, va, ca], [cw / 2 + 95, vb, cb]].forEach(([cx, v, col]) => {
        shadowCard(K, cx - cw / 2, -h / 2, cw, h, 20);
        txt(K, String(v), cx - cw / 2 + 28, 4, { w: 800, size: 78, col, align: 'left' });
        txt(K, unit, cx + cw / 2 - 26, 6, { w: 700, size: 20, f: MONO, col: '#5b6678', align: 'right', ls: 1 });
      });
      const mw = meas(K, mid, 800, 34) + 44; rr(K, -mw / 2, -32, mw, 64, 18); K.fillStyle = C.ink; K.fill(); txt(K, mid, 0, 2, { w: 800, size: 34, col: '#fff' });
    });
  };
  CB.stat = (K, x, y, str, label, o = {}) => {
    const size = o.size || 96; K.font = font(800, size); const tw = Math.max(K.measureText(str).width, meas(K, label || '', 700, 20, MONO, 1)) + 90;
    CB.card(K, x, y, tw, size + 92, o, K => { txt(K, str, 0, -16, { w: 800, size, col: o.col || C.green }); if (label) txt(K, label, 0, size * 0.5 + 12, { w: 700, size: 20, f: MONO, col: '#5b6678', ls: 1 }); });
  };
  CB.pill = (K, str, x, y, o = {}) => {
    const size = o.size || 40; const w = meas(K, str, 800, size) + size * 1.1, h = size * 1.6;
    popT(K, x, y, o.a ?? 1, K => { K.save(); K.shadowColor = 'rgba(0,0,0,0.12)'; K.shadowBlur = 14; K.shadowOffsetY = 6; rr(K, -w / 2, -h / 2, w, h, h / 2); K.fillStyle = o.col || C.orange; K.fill(); K.restore(); txt(K, str, 0, 2, { w: 800, size, col: o.ink || '#fff' }); });
  };
  CB.tag = (K, str, x, y, o = {}) => {
    const size = o.size || 34, w = meas(K, str, 800, size) + 36, h = size * 1.55;
    popT(K, x, y, o.a ?? 1, K => {
      K.fillStyle = o.col || C.red; rr(K, -w / 2, -h - 14, w, h, 16); K.fill();
      K.beginPath(); K.moveTo(-12, -16); K.lineTo(0, 0); K.lineTo(12, -16); K.fill();
      txt(K, str, 0, -h / 2 - 12, { w: 800, size, col: '#fff' });
    });
  };
  CB.stamp = (K, str, x, y, dt, o = {}) => {
    if (dt < 0) return; const size = o.size || 90, k = cl01(dt / 0.16), s = k < 1 ? lp(2.2, 1, eo(k)) : 1 + 0.06 * Math.exp(-8 * (dt - 0.16)) * Math.sin((dt - 0.16) * 40);
    K.save(); K.translate(x, y); K.rotate((o.rot ?? -8) * DEG); K.scale(s, s); K.globalAlpha *= cl01(dt / 0.08);
    const w = meas(K, str, 900, size) + 70, h = size * 1.45, col = o.col || C.red;
    K.fillStyle = '#ffffff'; rr(K, -w / 2, -h / 2, w, h, 14); K.fill(); K.lineWidth = 8; K.strokeStyle = col; K.stroke(); K.lineWidth = 3; rr(K, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8); K.stroke();
    txt(K, str, 0, 4, { w: 900, size, col }); K.restore();
  };
  CB.badge = (K, str, x, y, t, o = {}) => {
    const r = o.r || 150, a = o.a ?? 1;
    popT(K, x, y, a, K => {
      K.strokeStyle = 'rgba(58,141,255,0.55)'; K.lineWidth = 4; K.beginPath(); K.arc(0, 0, r, 0, TWO); K.stroke();
      K.save(); K.rotate(t * 0.25); for (let i = 0; i < 6; i++) { K.rotate(TWO / 6); K.beginPath(); K.moveTo(r - 14, 0); K.lineTo(r + 14, 0); K.lineWidth = 5; K.stroke(); } K.restore();
      K.strokeStyle = 'rgba(58,141,255,0.25)'; K.lineWidth = 2; K.setLineDash([6, 10]); K.beginPath(); K.arc(0, 0, r * 0.78, 0, TWO); K.stroke(); K.setLineDash([]);
      if (str) { const w = meas(K, str, 700, 24, MONO, 1) + 40; rr(K, -w / 2, -24, w, 48, 14); K.fillStyle = C.ink; K.fill(); txt(K, str, 0, 1, { w: 700, size: 24, f: MONO, col: '#fff', ls: 1 }); }
    });
  };
  CB.clocks = (K, x, y, n, on, o = {}) => {
    const r = o.r || 15, col = o.col || C.red;
    for (let i = 0; i < n; i++) { const cx = x + i * r * 2.7, lit = i < on; K.strokeStyle = lit ? col : '#cfd6e1'; K.lineWidth = 4; K.beginPath(); K.arc(cx, y, r, 0, TWO); K.stroke(); K.beginPath(); K.moveTo(cx, y); K.lineTo(cx, y - r * 0.6); K.moveTo(cx, y); K.lineTo(cx + r * 0.5, y); K.stroke(); }
  };
  CB.boxes = (K, x, y, vals, o = {}) => {
    const on = o.on ?? vals.length, col = o.col || C.purple;
    vals.forEach((v, i) => { const bx = x + i * 46; const lit = i < on; rr(K, bx, y - 22, 40, 44, 7); K.fillStyle = lit ? '#fff' : '#eef1f6'; K.fill(); K.lineWidth = 4; K.strokeStyle = lit ? C.ink : '#cfd6e1'; K.stroke(); K.fillStyle = col; K.fillRect(bx + 3, y - 19, 34, 5); if (lit) txt(K, String(v), bx + 20, y + 3, { w: 800, size: 24, col: C.ink }); });
  };
  CB.dots = (K, x0, y0, x1, y1, p, t) => {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(d / 22);
    for (let i = 0; i <= n; i++) { const u = i / Math.max(1, n); if (u > p) break; const wob = 0.6 + 0.4 * Math.sin(t * 8 - i * 0.7); K.fillStyle = `rgba(27,34,50,${0.35 + 0.4 * wob})`; K.beginPath(); K.arc(lp(x0, x1, u), lp(y0, y1, u), 4.5, 0, TWO); K.fill(); }
  };
  CB.minibars = (K, x, y, n = 5, o = {}) => { for (let i = 0; i < n; i++) { const h = 24 + i * 22, bx = x + i * 24; rr(K, bx, y - h, 20, h, 4); K.fillStyle = o.col || C.orange; K.fill(); K.lineWidth = 3.5; K.strokeStyle = C.ink; K.stroke(); } };

  // ═════════════ captions ═════════════
  CB.capEm = CB.capEm || {}; CB.capNoEm = CB.capNoEm || {}; CB.capBreak = CB.capBreak || {};
  const CAPC = CB.capStyle = Object.assign({ size: 74, maxW: 900, y1: 410, y2: [372, 458], lead: 0.1, maxWords: 6 }, CB.capStyle || {});
  let PH = null;
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const segOf = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (segOf(i) !== segOf(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || CB.capBreak[i]) { clauses.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) clauses.push(cur);
    const chunks = [], mw = CAPC.maxWords;
    for (const c of clauses) { const n = c.length; if (n <= mw) { chunks.push(c); continue; } const k = Math.ceil(n / mw), sz = Math.ceil(n / k); for (let s = 0; s < n; s += sz) chunks.push(c.slice(s, s + sz)); }
    const out = [];
    chunks.forEach((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = segOf(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      const show = Math.max(segStart, ws[i0].s - CAPC.lead);
      let em = ix.filter(i => CB.capEm[i]);
      if (!em.length && !CB.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show, em, seg: sg });
    });
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.2) p.end = last + 1.2; });
    const mc = document.createElement('canvas').getContext('2d');
    out.forEach(p => {
      let fs = CAPC.size; mc.font = font(800, fs); const sp = mc.measureText(' ').width;
      const wd = p.ix.map(i => mc.measureText(cleanCap(ws[i].w)).width + (p.em.includes(i) ? fs * 0.36 : 0));
      const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines;
      if (tot <= CAPC.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b) + (b > a ? 0 : 1); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(Ln => Ln.reduce((a, i) => a + wd[p.ix.indexOf(i)], 0) + sp * (Ln.length - 1));
      const mx = Math.max(...lw); if (mx > CAPC.maxW) fs = Math.floor(fs * CAPC.maxW / mx);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  CB.phrases = () => (PH || (PH = buildPhrases()));
  CB.capHide = CB.capHide || (t => false);
  CB.captions = (K, t) => {
    if (CB.capHide(t)) return;
    const ph = CB.phrases(), ws = WORDS; const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, out = cl01((p.end - t) / 0.12), ys = p.lines.length === 1 ? [CAPC.y1] : CAPC.y2;
    // the newest spoken word and the one before stay white; older words of the phrase go grey
    let newest = -1; for (const i of p.ix) if (ws[i].s - CAPC.lead <= t) newest = i;
    K.save(); K.textBaseline = 'middle';
    p.lines.forEach((Ln, li) => {
      K.font = font(800, fs); const sp = K.measureText(' ').width;
      const items = Ln.map(i => ({ i, s: cleanCap(ws[i].w), em: p.em.includes(i) }));
      const wds = items.map(it => { K.font = font(800, fs); return K.measureText(it.s).width + (it.em ? fs * 0.36 : 0); });
      const tw = wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1);
      let x = 540 - tw / 2;
      items.forEach((it, k) => {
        const ta = Math.max(p.show, ws[it.i].s - CAPC.lead), a = cl01((t - ta) / 0.08) * out;
        if (a > 0.003) {
          const fresh = it.i >= newest - 1 || it.em || t < ws[p.i0].s + 0.05;
          const cx = x + wds[k] / 2, rise = (1 - cl01((t - ta) / 0.12)) * 10;
          K.globalAlpha = a;
          if (it.em) {
            const bk = CB.pop(t, ta, 3.2, 0.5), bw = wds[k] - fs * 0.12, bh = fs * 1.14;
            K.save(); K.translate(cx, ys[li]); K.scale(0.85 + 0.15 * bk, 0.85 + 0.15 * bk);
            rr(K, -bw / 2, -bh / 2, bw, bh, 4); K.fillStyle = 'rgba(58,141,255,0.16)'; K.fill(); K.lineWidth = 4; K.strokeStyle = '#4aa8ff'; K.stroke();
            for (const [hx, hy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { K.fillStyle = '#ffffff'; K.beginPath(); K.arc(hx * bw / 2, hy * bh / 2, 7, 0, TWO); K.fill(); K.lineWidth = 3.5; K.strokeStyle = '#4aa8ff'; K.stroke(); }
            K.restore();
          }
          K.font = font(fresh ? 800 : 500, fs); K.fillStyle = fresh ? '#ffffff' : '#8d9ab0'; K.textAlign = 'center';
          K.fillText(it.s, cx, ys[li] + rise + 2);
          K.globalAlpha = 1;
        }
        x += wds[k] + sp;
      });
    });
    K.restore();
  };
})();
