/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ race_kit.js · format "carrera-carriles" · THREE-LANE RACE kit (window.CR) ═══════════════════════
// Two or three stacked lane panels on black. Each lane has one white stick runner with a coloured headband, a label chip,
// its own scrolling landscape (track, city, bridge, forest, desert, stadium at sunset) and its own ending (finishes, gives up,
// falls, crawls over the line). A big distance counter rides on top. Made to COMPARE 2-3 options over the same "race".
// Everything is a pure function of t (distances are integrated from the lane's keys every frame, no state).
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    const RACE = { lanes: [...], km: t => CR.ramp(t, [[0, 0], [VO_END, 42]]) };
//    SC.corrida = { noHeadline: () => true, back: (T, K, t) => CR.race(K, t, RACE) };
//    reel.json: "presenter": false, "captions": false, "chrome": false (the kit draws its own captions).
//    Keep ONE race object for the whole reel and reuse it in every scene, so the runners never jump at a cut.
//
// ── RACE OBJECT R ──
//    lanes   [lane, lane, (lane)]  1 to 3 (2-3 reads best)
//    km      t => number shown in the counter (CR.ramp helps). unit: 'KM' (any short word: 'DIA', 'ANO', 'MÊS', 'H')
//    kicker  ['LINE 1', 'LINE 2'] small two-line label left of the counter (default: localized "distance covered")
//    max     the counter's last value (draws the progress strip under the counter; false hides it)
//    y0, y1  screen band of the lanes (default 440, 1560) · x0, x1 (40, 1040) · gap 16
//    weights t => [w0, w1, w2] relative lane heights (animate one lane growing for the verdict). Default equal.
//    focus   t => lane index or -1: the other lanes dim (one focus at a time)
//    sun     t => 0..1 time of day of every sky: 0 pale afternoon, 1 deep sunset (default: follows km / max)
//    enter   time the lanes slide in (staggered). Default -9 (already there).
//    plate   [{ t0, t1, lines: ['Line one.', 'Line two.'], y }]  closing text plate (dark band, amber bold), y default = middle
//    captions true · capStyle { size: 64, y: 340, col, em, maxW: 960 } · capEm { wordIdx: true } · capHide t => bool
//    shake   t => px (whole frame jolt on a big moment, e.g. CR.jolt(t, T_FALL))
//
// ── LANE ──
//    label   'MOTIVATION' chip text (the script's own word, uppercase, short) · col headband + chip dot colour (CR.C.*)
//    keys    [[t, mode, speed], ...] what the runner does from time t. speed 0..1.8 (1 = steady run). modes:
//              'run' 'sprint' 'tired' (hunched jog, sweat) 'walk' 'kneel' (hands on knees, stopped) 'stand' 'cheer' (arms up)
//              'fall' (trips forward and lands flat; give speed 0) 'down' (lying) 'crawl' (on hands and knees, slow)
//              'sit' (sitting on the ground, gave up). Speed and pose blend over ~0.35 s.
//    biomes  ['track', 'city', 'bridge', 'forest', 'desert', 'stadium'] the course in order (any order, repeats ok)
//    seg     course length of each biome in px (default 2600; lower = scenery changes faster)
//    finish  time the finish line reaches the runner (optional). The gantry and checkered line appear before it.
//    tape    true: a tape across the line snaps when the runner crosses (default true)
//    bubble  [[t0, t1, '...']] speech bubble over the head (short: '...', '?!', 'ufa', a number)
//    result  { t0, text, col } verdict tag slapped on the lane (e.g. 'DESISTIU' in CR.C.red, '1º' in CR.C.amber)
//    rx      runner x as a fraction of the lane width (default 0.42) · scale (1) figure size
//    tint    '#hex' wash over this lane's sky (optional)
//
// ── HELPERS ──
//    CR.ramp(t, [[t0, v0], [t1, v1], ...], ease)  piecewise eased value (counter, weights, sun)
//    CR.dist(lane, t) course px covered · CR.modeAt(lane, t) → { mode, since, speed } · CR.laneBox(R, i, t) → {x, y, w, h, s}
//    CR.anchor(R, i, t) → screen { head, feet } of runner i (point arrows, tags or your own props at it)
//    CR.jolt(t, t0, amp = 14) decaying shake · CR.pop(t, t0) spring 0→1 · CR.fmt(v) number with the reel's separators
//    CR.tag(K, x, y, text, col, o) chip in screen space · CR.chip(K, x, y, label, col, s) lane label chip
//    CR.text(K, str, x, y, size, col, o) Figtree text (o: weight, align, font: 'cond'|'mono'|'sans', ls)
//    CR.drawRunner(K, x, y, s, pose, col) draw a runner anywhere (pose from CR.pose(mode, phase, k))
//    CR.phrases() caption phrases · CR.capBottom(t) screen y under the caption block
//
// ── PALETTE ── CR.C = { cyan, amber, red, green, violet, pink, white, ink, panel }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const CR = window.CR = {};
  const SW = 1080, SH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, k) => a + (b - a) * k;
  const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  const hex2 = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], cl(k))).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  CR.mix = mix; CR.rgba = rgba; CR.hash = hs; CR.noise = nz;

  const C = CR.C = { cyan: '#38c6f4', amber: '#f6a623', red: '#e8363d', green: '#46c46a', violet: '#9a6cff', pink: '#ff5fa2',
    white: '#f6f1e7', ink: '#0b0907', panel: '#17141a' };
  const FONT = { sans: 'Figtree, Fallback, sans-serif', cond: '"Barlow Condensed", Fallback, sans-serif', mono: '"JetBrains Mono", Fallback, monospace' };
  const lang = () => { try { return (typeof reelLang === 'function' ? reelLang() : 'pt') || 'pt'; } catch (e) { return 'pt'; } };
  const TXT = {
    kicker: { pt: ['DISTÂNCIA', 'PERCORRIDA'], es: ['DISTANCIA', 'RECORRIDA'], en: ['DISTANCE', 'COVERED'] },
    finish: { pt: 'CHEGADA', es: 'META', en: 'FINISH' },
  };
  const tx = k => TXT[k][lang()] || TXT[k].en;
  CR.fmt = (v, dec = 0) => { const s = Number(v).toFixed(dec); const [a, b] = s.split('.'); const sep = lang() === 'en' ? ',' : '.', ds = lang() === 'en' ? '.' : ','; return a.replace(/\B(?=(\d{3})+(?!\d))/g, sep) + (b ? ds + b : ''); };

  // fonts: wait for the faces before the first frame (same hook the other kits use)
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__cr) {
      const wrapped = function (k, src) {
        if (k === '__crfonts') return Promise.all(['800 100px Figtree', '900 100px Figtree', '600 100px Figtree', '800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', '700 100px "JetBrains Mono"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__cr = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__crfonts')) ASSETS.push(['__crfonts', '']);
  } catch (e) { console.warn('race_kit fonts: ' + e.message); }

  // ═════════════ time helpers ═════════════
  CR.ramp = (t, keys, ease = sm) => { if (!keys.length) return 0; if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; if (t < b) return lp(va, vb, ease((t - a) / Math.max(1e-6, b - a))); } return keys[keys.length - 1][1]; };
  CR.pop = (t, t0, f = 2.6, z = 0.42) => { const dt = t - t0; if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  CR.jolt = (t, t0, amp = 14) => { const dt = t - t0; if (dt < 0 || dt > 0.6) return 0; return amp * Math.exp(-dt * 7) * Math.sin(dt * 55); };

  // ═════════════ lane motion (integrated, deterministic) ═════════════
  const MODES = { run: 1, sprint: 1, tired: 1, walk: 1, crawl: 1, kneel: 0, stand: 0, cheer: 0, fall: 0, down: 0, sit: 0 };
  function keysOf(L) { const k = (L.keys || [[0, 'run', 1]]).slice().sort((a, b) => a[0] - b[0]); if (k[0][0] > -50) k.unshift([-50, k[0][1], k[0][2] ?? 1]); return k; }
  CR.modeAt = (L, t) => { const k = keysOf(L); let i = 0; for (let j = 0; j < k.length; j++) if (t >= k[j][0]) i = j; return { mode: k[i][1], since: k[i][0], speed: k[i][2] ?? (MODES[k[i][1]] ? 1 : 0), prev: i > 0 ? k[i - 1][1] : k[i][1], i }; };
  const BASE = 1150;                       // course px per second at speed 1 (lane units)
  function speedAt(k, t) { let i = 0; for (let j = 0; j < k.length; j++) if (t >= k[j][0]) i = j; const v = k[i][2] ?? (MODES[k[i][1]] ? 1 : 0); if (i === 0) return v; const pv = k[i - 1][2] ?? (MODES[k[i - 1][1]] ? 1 : 0); return lp(pv, v, sm((t - k[i][0]) / 0.45)); }
  const CACHE = new Map();
  function integ(L, t) {
    // distance and stride phase at time t (fixed 1/120 s steps from -0.5 s: same result in any frame order)
    let key = CACHE.get(L); if (!key || key.ref !== L.keys) { key = { ref: L.keys, k: keysOf(L), pts: [] }; CACHE.set(L, key); }
    const k = key.k, dt = 1 / 120, n = Math.max(0, Math.floor((t + 0.5) / dt));
    const P = key.pts; let i0 = Math.min(P.length - 1, n), d = 0, ph = 0;
    if (P.length) { d = P[i0][0]; ph = P[i0][1]; } else { P.push([0, 0]); i0 = 0; }
    for (let i = P.length; i <= n; i++) { const tt = -0.5 + i * dt, v = speedAt(k, tt); d += v * BASE * dt; ph += TWO * (0.9 + 1.25 * Math.min(1.6, v)) * dt * (v > 0.02 ? 1 : 0); P.push([d, ph]); }
    const p = P[Math.min(P.length - 1, n)], rem = (t + 0.5) - n * dt, v = speedAt(k, t);
    return [p[0] + v * BASE * rem, p[1] + TWO * (0.9 + 1.25 * Math.min(1.6, v)) * rem * (v > 0.02 ? 1 : 0)];
  }
  CR.dist = (L, t) => integ(L, t)[0];

  // ═════════════ poses ═════════════
  // angles in degrees from straight down, + = forward (the runner faces right). knee/elbow = bend.
  CR.pose = (mode, ph, k = 1, age = 1) => {
    const s = Math.sin(ph), c = Math.cos(ph), s2 = Math.sin(ph + Math.PI), c2 = Math.cos(ph + Math.PI);
    const leg = (sn, cs, amp, kneeA) => ({ th: amp * sn + 6, kn: 12 + kneeA * Math.max(0, Math.sin(Math.atan2(sn, cs) + 2.2)) ** 1.4 + 18 * Math.max(0, cs) });
    const P = { lean: 12, hip: 0, bob: 0, head: 0, rot: 0, lift: 0 };
    if (mode === 'run' || mode === 'sprint') {
      const a = mode === 'sprint' ? 50 : 42, kA = mode === 'sprint' ? 105 : 90;
      Object.assign(P, { lean: mode === 'sprint' ? 18 : 13, bob: -9 * Math.abs(c), legF: leg(s, c, a, kA), legB: leg(s2, c2, a, kA),
        armF: { sh: -40 * s + 8, el: 88 }, armB: { sh: -40 * s2 + 8, el: 88 }, head: -4 });
    } else if (mode === 'tired') {
      Object.assign(P, { lean: 27, bob: -4 * Math.abs(c), hip: 6, legF: leg(s, c, 24, 40), legB: leg(s2, c2, 24, 40),
        armF: { sh: -10 * s - 4, el: 22 }, armB: { sh: -10 * s2 - 4, el: 22 }, head: 26 });
    } else if (mode === 'walk') {
      Object.assign(P, { lean: 4, bob: -3 * Math.abs(c), legF: { th: 22 * s + 2, kn: 10 + 20 * Math.max(0, -c) }, legB: { th: 22 * s2 + 2, kn: 10 + 20 * Math.max(0, -c2) },
        armF: { sh: -18 * s, el: 18 }, armB: { sh: -18 * s2, el: 18 }, head: 6 });
    } else if (mode === 'crawl') {
      Object.assign(P, { lean: 82, hip: 58, bob: -2 * Math.abs(c), legF: { th: 70 + 14 * s, kn: 105 }, legB: { th: 70 + 14 * s2, kn: 105 },
        armF: { sh: 70 + 16 * s2, el: -10 }, armB: { sh: 70 + 16 * s, el: -10 }, head: -30 });
    } else if (mode === 'kneel') {
      const br = Math.sin(age * 4) * 2.5;
      Object.assign(P, { lean: 58 + br, hip: 26, legF: { th: 36, kn: 62 }, legB: { th: -4, kn: 40 }, armF: { sh: 48, el: -8 }, armB: { sh: 38, el: -4 }, head: 10 });
    } else if (mode === 'stand') {
      const br = Math.sin(age * 2.6) * 1.5;
      Object.assign(P, { lean: 2 + br, legF: { th: 6, kn: 4 }, legB: { th: -6, kn: 4 }, armF: { sh: 12, el: 14 }, armB: { sh: -10, el: 14 }, head: 0 });
    } else if (mode === 'cheer') {
      const hop = Math.max(0, Math.sin(age * 9)) * 12 * Math.max(0.45, Math.exp(-age * 0.4));
      Object.assign(P, { lean: -4, bob: -hop, legF: { th: 8, kn: 6 + hop }, legB: { th: -8, kn: 6 + hop }, armF: { sh: 160 + Math.sin(age * 9) * 8, el: 10 }, armB: { sh: 200 - Math.sin(age * 9) * 8, el: -10 }, head: -12 });
    } else if (mode === 'sit') {
      const br = Math.sin(age * 2.2) * 2;
      Object.assign(P, { lean: 14 + br, hip: 98, legF: { th: 84, kn: 2 }, legB: { th: 70, kn: -12 }, armF: { sh: 28, el: 50 }, armB: { sh: -38, el: -6 }, head: 30 });
    } else if (mode === 'fall' || mode === 'down') {
      // trips forward: the body rotates over the feet and lands flat (k = 0..1 progress of the fall)
      const f = mode === 'down' ? 1 : k, g = f < 0.78 ? (f / 0.78) ** 2 : 1, bounce = f > 0.78 ? Math.sin((f - 0.78) / 0.22 * Math.PI) * 0.07 * (1 - f) * 4 : 0;
      const br = mode === 'down' ? Math.sin(age * 2) * 1.5 : 0;
      Object.assign(P, { lean: lp(18, 6, g), rot: lp(0, 84, g) - bounce * 40, legF: { th: lp(30, 8, g), kn: lp(40, 12, g) }, legB: { th: lp(-40, -14, g), kn: lp(70, 30, g) + br },
        armF: { sh: lp(70, 165, g), el: lp(20, 10, g) }, armB: { sh: lp(50, 140, g) + br * 2, el: lp(30, 30, g) }, head: lp(-20, -50, g) });
    }
    return P;
  };
  const lerpPose = (A, B, k) => {
    if (k >= 1) return B; if (k <= 0) return A;
    const o = {}; for (const key of Object.keys(B)) { const a = A[key], b = B[key]; if (typeof b === 'number') o[key] = lp(a ?? b, b, k); else if (b && typeof b === 'object') { o[key] = {}; for (const kk of Object.keys(b)) o[key][kk] = lp((a && a[kk]) ?? b[kk], b[kk], k); } }
    return o;
  };
  function poseOf(L, t) {
    const m = CR.modeAt(L, t), [, ph] = integ(L, t), age = t - m.since;
    const fallK = m.mode === 'fall' ? cl(age / 0.75) : 1;
    let P = CR.pose(m.mode, ph, fallK, age);
    if (m.i > 0 && m.mode !== 'fall' && age < 0.38) { const pm = keysOf(L)[m.i - 1]; P = lerpPose(CR.pose(pm[1], ph, 1, age + 1), P, sm(age / 0.38)); }
    P.mode = m.mode; P.age = age; P.ph = ph; return P;
  }

  // ═════════════ the runner ═════════════
  const LEN = { th: 54, sh: 54, torso: 74, ua: 40, fa: 38, head: 22, neck: 6 };
  // returns joints in local units: feet on y = 0, runner faces right. W = limb width.
  function joints(P) {
    const d = a => a * DEG;
    const pt = (x, y, a, l) => [x + Math.sin(d(a)) * l, y + Math.cos(d(a)) * l];
    const legH = LEN.th + LEN.sh;
    const hip = [0, -legH + (P.hip || 0) + (P.bob || 0)];
    const lean = P.lean || 0;
    const neck = [hip[0] + Math.sin(d(lean)) * LEN.torso, hip[1] - Math.cos(d(lean)) * LEN.torso];
    const sh = [lp(hip[0], neck[0], 0.9), lp(hip[1], neck[1], 0.9)];
    const leg = L => { const k = pt(hip[0], hip[1], L.th, LEN.th); const f = pt(k[0], k[1], L.th - L.kn, LEN.sh); return [hip, k, f]; };
    const arm = A => { const e = pt(sh[0], sh[1], A.sh + lean * 0.3, LEN.ua); const h = pt(e[0], e[1], A.sh + lean * 0.3 + A.el, LEN.fa); return [sh, e, h]; };
    const hd = [neck[0] + Math.sin(d(lean + (P.head || 0))) * (LEN.neck + LEN.head), neck[1] - Math.cos(d(lean + (P.head || 0))) * (LEN.neck + LEN.head)];
    return { hip, neck, sh, legF: leg(P.legF), legB: leg(P.legB), armF: arm(P.armF), armB: arm(P.armB), head: hd, ang: lean + (P.head || 0) };
  }
  function limb(K, pts, col, w) { K.strokeStyle = col; K.lineWidth = w; K.lineCap = 'round'; K.lineJoin = 'round'; K.beginPath(); K.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) K.lineTo(pts[i][0], pts[i][1]); K.stroke(); }
  CR.drawRunner = (K, x, y, s, P, col, o = {}) => {
    const J = joints(P), W = 17, body = o.body || C.white, back = mix(body, '#8d8578', 0.28);
    K.save(); K.translate(x, y); K.scale(s, s);
    if (P.rot) { K.rotate(P.rot * DEG); }
    // far limbs (darker), then torso, then near limbs
    limb(K, J.armB, back, W); limb(K, J.legB, back, W + 1);
    // headband tails flutter behind the head (drawn before the head)
    const hx = J.head[0], hy = J.head[1], a = J.ang * DEG, t = o.t || 0, spd = o.speed ?? 1;
    const bx = hx - Math.cos(a) * LEN.head * 0.92, by = hy - Math.sin(a) * LEN.head * 0.92 - 2;
    K.fillStyle = col; K.strokeStyle = col; K.lineCap = 'round';
    for (let j = 0; j < 2; j++) {
      const L = 46 + 10 * spd, wav = (k) => Math.sin(t * (11 + 5 * spd) + k * 3.2 + j * 1.7) * (4 + 7 * k) * (0.4 + 0.6 * Math.min(1, spd));
      K.beginPath(); K.moveTo(bx, by - 3 + j * 6);
      const n = 8; for (let i = 1; i <= n; i++) { const k = i / n; const droop = (1 - Math.min(1, spd)) * 26 * k * k; K.lineTo(bx - L * k * (0.6 + 0.4 * Math.min(1, spd)) + (j ? 6 : 0) * k, by - 3 + j * 6 + wav(k) + droop - (j ? -8 : 6) * k); }
      K.lineWidth = 7 - j * 1.5; K.stroke();
    }
    limb(K, [J.hip, J.neck], body, W + 4);
    // head
    K.fillStyle = body; K.beginPath(); K.arc(hx, hy, LEN.head, 0, TWO); K.fill();
    // headband across the head
    K.save(); K.translate(hx, hy); K.rotate(a); K.beginPath(); K.arc(0, 0, LEN.head + 0.6, 0, TWO); K.clip(); K.fillStyle = col; K.fillRect(-LEN.head - 2, -LEN.head * 0.5, LEN.head * 2 + 4, LEN.head * 0.42);
    K.fillStyle = 'rgba(255,255,255,0.28)'; K.fillRect(-LEN.head - 2, -LEN.head * 0.5, LEN.head * 2 + 4, 2.4); K.restore();
    // soft shading on the head (a little volume)
    const g = K.createRadialGradient(hx + 6, hy - 8, 2, hx, hy, LEN.head * 1.1); g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(1, 'rgba(120,100,80,0.18)'); K.fillStyle = g; K.beginPath(); K.arc(hx, hy, LEN.head, 0, TWO); K.fill();
    limb(K, J.legF, body, W + 1); limb(K, J.armF, body, W);
    K.restore();
    return J;
  };

  // ═════════════ scenery ═════════════
  const BIO = {
    track:   { ground: '#b35a40', groundD: '#9a4a34', far: 'hills', mid: 'blocks', poles: 'flood', wall: 'pads', marks: 'lanes' },
    city:    { ground: '#6d6c6a', groundD: '#5a5958', far: 'hills', mid: 'buildings', poles: 'lamp', wall: 'curb', marks: 'dash', tree: 'round' },
    bridge:  { ground: '#a9a59b', groundD: '#918d84', far: 'hills', mid: 'bridge', poles: 'none', wall: 'rail', marks: 'joints' },
    forest:  { ground: '#77736a', groundD: '#646058', far: 'mountains', mid: 'pines', poles: 'none', wall: 'none', marks: 'dash', tree: 'pine' },
    desert:  { ground: '#d8b37c', groundD: '#c39d68', far: 'mesas', mid: 'cactus', poles: 'post', wall: 'none', marks: 'dash' },
    stadium: { ground: '#b35a40', groundD: '#9a4a34', far: 'mountains', mid: 'flags', poles: 'flood', wall: 'pads', marks: 'lanes' },
  };
  CR.biomes = Object.keys(BIO);
  const HOR = 182, FEET = 292, LH = 320;    // lane units: horizon, runner feet, lane height
  const biomeAt = (L, g) => { const b = L.biomes && L.biomes.length ? L.biomes : ['track']; const seg = L.seg || 2600; const i = Math.max(0, Math.floor(g / seg)); return b[Math.min(b.length - 1, i)]; };
  const biomeMix = (L, g) => { const seg = L.seg || 2600, b = L.biomes && L.biomes.length ? L.biomes : ['track']; const i = Math.floor(g / seg), f = g / seg - i; const A = b[cl(i, 0, b.length - 1)], B = b[cl(i + 1, 0, b.length - 1)]; const k = sm((f - 0.82) / 0.18); return [A, B, k]; };

  function skyCols(sun, tint) {
    const top = mix(mix('#7f8fc2', '#5b4f92', sun), '#3b2f66', sun * sun * 0.4);
    const mid = mix('#b7aed0', '#c99ab0', sun);
    const bot = mix('#e6cfc6', '#f6b57c', sun);
    return tint ? [mix(top, tint, 0.3), mix(mid, tint, 0.25), mix(bot, tint, 0.15)] : [top, mid, bot];
  }
  const hazeOf = sun => mix('#cfc3d6', '#e9b393', sun);

  // each draw* receives (K, sx0 = left edge in that layer's coordinates, w, sun, biome getter)
  function drawFar(K, off, w, sun, L, d) {
    const hz = hazeOf(sun);
    for (const layer of [{ f: 0.05, amp: 52, base: HOR - 4, col: mix('#8a86b4', hz, 0.55), sc: 0.004 }, { f: 0.11, amp: 34, base: HOR + 2, col: mix('#7a7aa6', hz, 0.38), sc: 0.008 }]) {
      const o = d * layer.f; K.fillStyle = layer.col; K.beginPath(); K.moveTo(0, HOR + 20);
      for (let x = 0; x <= w + 8; x += 8) {
        const gx = (x + o), b = biomeAt(L, d + x), kind = BIO[b].far;
        let h = layer.amp * (0.55 + 0.45 * nz(gx * layer.sc)) * (kind === 'hills' ? 0.55 : 1);
        if (kind === 'mesas') { const q = nz(gx * 0.005 + 9), e = sm((q - 0.05) / 0.12); h = layer.amp * lp(0.2, 1.25 + 0.25 * nz(gx * 0.02), e); }
        if (kind === 'mountains') h = layer.amp * (0.5 + 0.7 * Math.abs(nz(gx * layer.sc * 1.6)));
        K.lineTo(x, layer.base - h);
      }
      K.lineTo(w + 8, HOR + 20); K.closePath(); K.fill();
    }
  }
  function rect(K, x, y, w, h, c) { K.fillStyle = c; K.fillRect(x, y, w, h); }
  function drawMid(K, w, sun, L, d) {
    const f = 0.38, off = d * f, sp = 150, hz = hazeOf(sun);
    const i0 = Math.floor((off - 300) / sp), i1 = Math.ceil((off + w + 300) / sp);
    for (let i = i0; i <= i1; i++) {
      const X = i * sp + hs(i * 3.7) * 60, x = X - off, g = d + x, b = biomeAt(L, X / f), kind = BIO[b].mid, r = hs(i * 9.1 + 2);
      if (kind === 'buildings' || kind === 'blocks') {
        if (kind === 'blocks' && r < 0.45) continue;
        const bw = 70 + r * 90, bh = (kind === 'blocks' ? 34 : 46) + hs(i * 5.3) * (kind === 'blocks' ? 30 : 64), col = mix(['#9d8f8a', '#b09a88', '#8e8798', '#a89c90'][i & 3], hz, 0.35);
        rect(K, x, HOR - bh, bw, bh + 4, col);
        const wc = mix('#6d6274', hz, 0.3); for (let yy = HOR - bh + 9; yy < HOR - 10; yy += 15) for (let xx = x + 8; xx < x + bw - 12; xx += 17) if (hs(i * 13 + xx * 0.7 + yy) > 0.25) rect(K, xx, yy, 9, 8, wc);
        rect(K, x, HOR - bh, bw, 3, mix(col, '#ffffff', 0.18));
      } else if (kind === 'pines') {
        for (let j = 0; j < 2; j++) { const px = x + j * 70 + r * 30, ph = 60 + hs(i * 7 + j) * 60; pine(K, px, HOR + 2, ph, mix(j ? '#2f6b4a' : '#3d7d55', hz, 0.18 + 0.1 * j)); }
      } else if (kind === 'cactus') {
        if (r < 0.5) { cactus(K, x, HOR + 4, 34 + r * 34, mix('#5c8a4a', hz, 0.2)); if (r < 0.25) cactus(K, x + 70, HOR + 2, 22 + r * 20, mix('#6a9656', hz, 0.3)); } else if (r < 0.75) { K.fillStyle = mix('#b8835e', hz, 0.3); K.beginPath(); K.ellipse(x, HOR + 2, 26 + r * 14, 16 + r * 10, 0, Math.PI, 0); K.fill(); }
      } else if (kind === 'flags') {
        if (r < 0.5) { K.strokeStyle = '#3a3330'; K.lineWidth = 3; K.beginPath(); K.moveTo(x, HOR); K.lineTo(x, HOR - 70); K.stroke(); K.fillStyle = [C.red, C.amber, '#e9e1d2'][i % 3]; const wv = Math.sin(d * 0.004 + i) * 4; K.beginPath(); K.moveTo(x, HOR - 70); K.lineTo(x + 26, HOR - 62 + wv); K.lineTo(x, HOR - 54); K.fill(); }
      } else if (kind === 'bridge') {
        // suspension bridge: towers every 4 slots with cables sagging between them
        if (((i % 4) + 4) % 4 === 0) {
          const tc = mix('#8a6a58', hz, 0.25); rect(K, x - 5, HOR - 128, 10, 130, tc); rect(K, x + 22, HOR - 128, 10, 130, tc); rect(K, x - 5, HOR - 118, 37, 7, tc); rect(K, x - 5, HOR - 70, 37, 6, tc);
          const nx = x + sp * 4; K.strokeStyle = mix('#5b4a44', hz, 0.2); K.lineWidth = 2.5; K.beginPath(); K.moveTo(x + 13, HOR - 126); K.quadraticCurveTo(x + 13 + sp * 2, HOR - 10, nx + 13, HOR - 126); K.stroke();
          K.lineWidth = 1.2; for (let k = 1; k < 16; k++) { const u = k / 16, cx = lp(x + 13, nx + 13, u), cy = lp(HOR - 126, HOR - 126, u) + (HOR - 10 - (HOR - 126)) * 2 * u * (1 - u) * 1.0; K.beginPath(); K.moveTo(cx, cy); K.lineTo(cx, HOR - 6); K.stroke(); }
        }
      }
      if (BIO[b].tree === 'round' && r > 0.62) { K.fillStyle = mix('#5d4a3a', hz, 0.2); K.fillRect(x + 40, HOR - 30, 5, 30); K.fillStyle = mix('#4f8e4e', hz, 0.15); K.beginPath(); K.arc(x + 42, HOR - 40, 18, 0, TWO); K.fill(); K.fillStyle = 'rgba(255,255,255,0.12)'; K.beginPath(); K.arc(x + 37, HOR - 46, 8, 0, TWO); K.fill(); }
    }
  }
  function pine(K, x, y, h, col) { K.fillStyle = mix(col, '#2a1f18', 0.5); K.fillRect(x - 3, y - h * 0.18, 6, h * 0.2); K.fillStyle = col; for (let k = 0; k < 3; k++) { const yy = y - h * 0.15 - k * h * 0.27, ww = h * (0.42 - k * 0.1); K.beginPath(); K.moveTo(x - ww, yy); K.lineTo(x, yy - h * 0.42); K.lineTo(x + ww, yy); K.closePath(); K.fill(); } K.fillStyle = 'rgba(255,255,255,0.10)'; K.beginPath(); K.moveTo(x, y - h * 0.96); K.lineTo(x + h * 0.2, y - h * 0.5); K.lineTo(x, y - h * 0.55); K.fill(); }
  function cactus(K, x, y, h, col) { K.strokeStyle = col; K.lineCap = 'round'; K.lineWidth = h * 0.22; K.beginPath(); K.moveTo(x, y); K.lineTo(x, y - h); K.moveTo(x, y - h * 0.45); K.lineTo(x - h * 0.3, y - h * 0.45); K.lineTo(x - h * 0.3, y - h * 0.75); K.moveTo(x, y - h * 0.6); K.lineTo(x + h * 0.28, y - h * 0.6); K.lineTo(x + h * 0.28, y - h * 0.85); K.stroke(); }
  function drawPoles(K, w, sun, L, d) {
    const f = 0.62, off = d * f, sp = 210;
    const i0 = Math.floor((off - 100) / sp), i1 = Math.ceil((off + w + 100) / sp);
    for (let i = i0; i <= i1; i++) {
      const X = i * sp, x = X - off, b = biomeAt(L, X / f), kind = BIO[b].poles;
      if (kind === 'flood') { rect(K, x - 2, HOR - 128, 4, 130, '#4a4650'); rect(K, x - 16, HOR - 140, 32, 14, '#3c3842'); for (let k = 0; k < 4; k++) rect(K, x - 13 + k * 7, HOR - 137, 5, 8, mix('#f4ecd8', '#ffd58a', sun)); }
      else if (kind === 'lamp') { K.strokeStyle = '#3e3b40'; K.lineWidth = 4; K.beginPath(); K.moveTo(x, HOR + 6); K.lineTo(x, HOR - 104); K.quadraticCurveTo(x, HOR - 112, x + 16, HOR - 110); K.stroke(); rect(K, x + 12, HOR - 112, 16, 6, '#2e2b30'); K.fillStyle = rgba('#ffe2a6', 0.25 + 0.5 * sun); K.beginPath(); K.arc(x + 20, HOR - 105, 6, 0, TWO); K.fill(); }
      else if (kind === 'post' && hs(i) > 0.4) { rect(K, x - 2, HOR - 14, 4, 22, '#f2ece2'); rect(K, x - 2, HOR - 14, 4, 6, C.red); }
    }
  }
  function drawWall(K, w, sun, L, d) {
    const f = 0.85, off = d * f, sp = 88;
    const i0 = Math.floor((off - 100) / sp), i1 = Math.ceil((off + w + 100) / sp);
    for (let i = i0; i <= i1; i++) {
      const X = i * sp, x = X - off, b = biomeAt(L, X / f), kind = BIO[b].wall;
      if (kind === 'pads') { rect(K, x + 2, HOR - 30, sp - 6, 26, '#2f57a8'); rect(K, x + 2, HOR - 30, sp - 6, 4, '#5c86d6'); rect(K, x + 2, HOR - 7, sp - 6, 3, '#1f3b78'); rect(K, x - 4, HOR - 34, 4, 34, '#d8d4cc'); }
      else if (kind === 'rail') { rect(K, x, HOR - 34, sp, 4, '#d9d1c4'); rect(K, x, HOR - 14, sp, 3, '#b8afa2'); for (let k = 0; k < 6; k++) rect(K, x + k * sp / 6, HOR - 34, 3, 34, '#c8bfb2'); }
      else if (kind === 'curb') { rect(K, x, HOR - 8, sp, 10, '#a39d94'); rect(K, x, HOR - 8, sp, 2, '#c4beb4'); }
    }
  }
  function drawGround(K, w, sun, L, d, tint) {
    // ground fill: per-column biome colour with a soft seam
    const step = 24;
    for (let x = 0; x < w + step; x += step) {
      const [A, B, k] = biomeMix(L, d + x), gc = mix(BIO[A].ground, BIO[B].ground, k), gd = mix(BIO[A].groundD, BIO[B].groundD, k);
      const g = K.createLinearGradient(0, HOR, 0, LH); g.addColorStop(0, mix(gc, hazeOf(sun), 0.18)); g.addColorStop(0.35, gc); g.addColorStop(1, gd);
      K.fillStyle = g; K.fillRect(x, HOR, step + 1, LH - HOR);
    }
    // warm light on the ground at sunset
    if (sun > 0.05) { const g = K.createLinearGradient(w, HOR, w * 0.2, LH); g.addColorStop(0, rgba('#ffb26b', 0.32 * sun)); g.addColorStop(1, 'rgba(255,178,107,0)'); K.fillStyle = g; K.fillRect(0, HOR, w, LH - HOR); }
    // markings
    const sp = 120;
    for (let i = Math.floor((d - 200) / sp); i <= Math.ceil((d + w + 200) / sp); i++) {
      const x = i * sp - d, b = biomeAt(L, i * sp), kind = BIO[b].marks;
      if (kind === 'lanes') { rect(K, x, HOR + 30, sp + 1, 3, 'rgba(255,236,224,0.45)'); rect(K, x, HOR + 78, sp + 1, 3, 'rgba(255,236,224,0.35)'); }
      else if (kind === 'dash') { rect(K, x + 20, FEET + 16, 46, 5, b === 'desert' ? 'rgba(255,248,232,0.7)' : 'rgba(240,232,212,0.75)'); }
      else if (kind === 'joints') { rect(K, x, HOR + 4, 2, LH - HOR, 'rgba(60,55,50,0.18)'); rect(K, x, HOR + 56, sp, 2, 'rgba(255,255,255,0.12)'); }
    }
    // specks (texture) scrolling with the ground
    K.fillStyle = 'rgba(255,255,255,0.10)';
    for (let i = Math.floor(d / 37) - 2; i <= Math.ceil((d + w) / 37) + 2; i++) { const x = i * 37 + hs(i) * 30 - d, y = HOR + 10 + hs(i * 2.3) * (LH - HOR - 14); K.fillRect(x, y, 3 + hs(i * 4) * 3, 2); }
    K.fillStyle = 'rgba(0,0,0,0.10)';
    for (let i = Math.floor(d / 53) - 2; i <= Math.ceil((d + w) / 53) + 2; i++) { const x = i * 53 + hs(i * 7) * 40 - d, y = HOR + 14 + hs(i * 3.1) * (LH - HOR - 18); K.fillRect(x, y, 4, 2); }
    // horizon shade line
    const hg = K.createLinearGradient(0, HOR, 0, HOR + 16); hg.addColorStop(0, 'rgba(0,0,0,0.18)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = hg; K.fillRect(0, HOR, w, 16);
  }
  function drawFinish(K, x, sun, label) {
    // gantry: two posts, a dark sign, flags, checkered line on the ground
    rect(K, x - 4, HOR - 110, 6, FEET - HOR + 112, '#222026');
    K.fillStyle = '#16141a'; const sw = 112; K.fillRect(x - 6, HOR - 132, sw, 26);
    K.fillStyle = '#f6f1e7'; K.font = `800 17px ${FONT.mono}`; K.textAlign = 'left'; K.textBaseline = 'middle'; K.fillText(label, x + 4, HOR - 118.5);
    // checkered column on the ground
    const cw = 9; for (let y = HOR + 6, j = 0; y < LH; y += cw, j++) for (let k = 0; k < 2; k++) rect(K, x - cw + k * cw, y, cw, cw, (j + k) % 2 ? '#111' : '#f4f0e8');
  }

  // ═════════════ layout ═════════════
  function layout(R, t) {
    const n = R.lanes.length, y0 = R.y0 ?? 440, y1 = R.y1 ?? 1560, gap = R.gap ?? 16, x0 = R.x0 ?? 40, x1 = R.x1 ?? 1040;
    let w = (R.weights ? R.weights(t) : null) || R.lanes.map(() => 1); w = w.slice(0, n); while (w.length < n) w.push(1);
    const sw = w.reduce((a, b) => a + b, 0), avail = y1 - y0 - gap * (n - 1);
    let y = y0; return R.lanes.map((L, i) => { const h = avail * w[i] / sw; const b = { x: x0, y, w: x1 - x0, h, s: h / LH }; y += h + gap; return b; });
  }
  CR.laneBox = (R, i, t) => layout(R, t)[i];
  CR.anchor = (R, i, t) => {
    const b = layout(R, t)[i], L = R.lanes[i], s = b.s * (L.scale || 1), P = poseOf(L, t), J = joints(P), rx = b.x + b.w * (L.rx ?? 0.42), fy = b.y + FEET * b.s;
    const rot = (P.rot || 0) * DEG, tr = p => [rx + (p[0] * Math.cos(rot) - p[1] * Math.sin(rot)) * s, fy + (p[0] * Math.sin(rot) + p[1] * Math.cos(rot)) * s];
    const h = tr(J.head); return { head: { x: h[0], y: h[1] }, feet: { x: rx, y: fy } };
  };

  // ═════════════ chips, tags, text ═════════════
  CR.text = (K, str, x, y, size, col, o = {}) => {
    K.save(); K.font = `${o.weight || 800} ${size}px ${FONT[o.font || 'sans']}`; K.textAlign = o.align || 'center'; K.textBaseline = o.base || 'alphabetic';
    if (o.ls) { try { K.letterSpacing = o.ls + 'px'; } catch (e) {} }
    if (o.shadow) { K.shadowColor = o.shadow; K.shadowBlur = o.blur ?? 18; }
    K.fillStyle = col; K.fillText(str, x, y); const wd = K.measureText(str).width; K.restore(); return wd;
  };
  CR.chip = (K, x, y, label, col, s = 1) => {
    K.save(); K.translate(x, y); K.scale(s, s);
    K.font = `700 19px ${FONT.mono}`; try { K.letterSpacing = '2.5px'; } catch (e) {}
    const w = K.measureText(label).width + 44;
    K.fillStyle = 'rgba(18,16,22,0.84)'; rr(K, 0, 0, w, 34, 8); K.fill();
    K.fillStyle = col; rr(K, 12, 11, 12, 12, 3); K.fill();
    K.fillStyle = '#f2eee6'; K.textBaseline = 'middle'; K.textAlign = 'left'; K.fillText(label, 32, 18);
    K.restore(); return w * s;
  };
  function rr(K, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); K.beginPath(); K.moveTo(x + r, y); K.arcTo(x + w, y, x + w, y + h, r); K.arcTo(x + w, y + h, x, y + h, r); K.arcTo(x, y + h, x, y, r); K.arcTo(x, y, x + w, y, r); K.closePath(); }
  CR.rr = rr;
  CR.tag = (K, x, y, text, col, o = {}) => {
    const size = o.size || 44, k = o.k ?? 1; if (k <= 0) return;
    K.save(); K.translate(x, y); K.rotate((o.rot ?? -6) * DEG); K.scale(lp(1.8, 1, k), lp(1.8, 1, k)); K.globalAlpha = cl(k * 3);
    K.font = `900 ${size}px ${FONT.sans}`; const w = K.measureText(text).width + size * 0.9, h = size * 1.35;
    K.fillStyle = 'rgba(0,0,0,0.35)'; rr(K, -w / 2 + 5, -h / 2 + 7, w, h, 10); K.fill();
    K.fillStyle = col; rr(K, -w / 2, -h / 2, w, h, 10); K.fill();
    K.strokeStyle = 'rgba(255,255,255,0.85)'; K.lineWidth = 3; rr(K, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 7); K.stroke();
    K.fillStyle = o.ink || '#fff'; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillText(text, 0, size * 0.04);
    K.restore();
  };

  // ═════════════ one lane ═════════════
  function drawLane(K, R, i, b, t, sunV) {
    const L = R.lanes[i], s = b.s, w = b.w / s;
    const rx = w * (L.rx ?? 0.42);
    const d = CR.dist(L, t), dL = d - rx;      // course position at the lane's left edge
    const sun = sunV;
    K.save(); K.translate(b.x, b.y);
    rr(K, 0, 0, b.w, b.h, 16 * Math.min(1, s * 1.2)); K.save(); K.clip(); K.scale(s, s);
    // sky
    const [st, sm2, sb] = skyCols(sun, L.tint); const g = K.createLinearGradient(0, 0, 0, HOR); g.addColorStop(0, st); g.addColorStop(0.55, sm2); g.addColorStop(1, sb); K.fillStyle = g; K.fillRect(0, 0, w, HOR + 2);
    // sun disc + glow (sinks as the race goes on)
    const sx = w * 0.82, sy = lp(40, HOR - 18, sun);
    const sg = K.createRadialGradient(sx, sy, 4, sx, sy, 150); sg.addColorStop(0, rgba('#fff2d0', 0.75)); sg.addColorStop(0.2, rgba('#ffd9a0', 0.35)); sg.addColorStop(1, 'rgba(255,200,140,0)'); K.fillStyle = sg; K.fillRect(sx - 160, sy - 160, 320, 320);
    K.fillStyle = mix('#fff6e2', '#ffe1a8', sun); K.beginPath(); K.arc(sx, sy, 17, 0, TWO); K.fill();
    // soft clouds
    K.fillStyle = rgba('#ffffff', 0.10 + 0.05 * (1 - sun)); for (let k = 0; k < 4; k++) { const cx = ((k * 330 - d * 0.02 + 2000) % (w + 300)) - 150, cy = 40 + k * 17; K.beginPath(); K.ellipse(cx, cy, 80, 9, 0, 0, TWO); K.fill(); }
    drawFar(K, 0, w, sun, L, dL);
    drawMid(K, w, sun, L, dL);
    drawPoles(K, w, sun, L, dL);
    drawWall(K, w, sun, L, dL);
    drawGround(K, w, sun, L, dL, L.tint);
    // finish line
    const m = CR.modeAt(L, t);
    let F = null; if (L.finish != null) F = CR.dist(L, L.finish) + 0;   // course position of the line = runner position at that time
    if (F != null) { const fx = F - dL; if (fx > -60 && fx < w + 140) drawFinish(K, fx, sun, L.finishLabel || tx('finish')); }
    // runner
    const P = poseOf(L, t), sc = L.scale || 1, sp = speedAt(keysOf(L), t);
    // shadow
    const shw = P.rot > 40 ? 120 : 64 + 10 * Math.abs(Math.sin(P.ph || 0));
    K.fillStyle = 'rgba(30,10,0,0.22)'; K.beginPath(); K.ellipse(rx + (P.rot > 40 ? 60 * sc : 6), FEET + 2, shw * sc, 7 * sc, 0, 0, TWO); K.fill();
    // speed lines behind a fast runner
    if (sp > 1.05) { K.strokeStyle = 'rgba(255,255,255,0.35)'; K.lineWidth = 2.5; for (let k = 0; k < 4; k++) { const y = FEET - 150 + k * 34 + Math.sin(t * 20 + k) * 3, ln = 60 + 50 * hs(k + Math.floor(t * 12)); K.beginPath(); K.moveTo(rx - 90 - k * 8, y); K.lineTo(rx - 90 - ln - k * 8, y); K.stroke(); } }
    // tape snapping
    if (F != null && L.tape !== false) {
      const tt = t - L.finish, fx = F - dL;
      if (tt < 0 && fx > -40 && fx < w + 40) { K.strokeStyle = C.white; K.lineWidth = 3; K.beginPath(); K.moveTo(fx, FEET - 110); K.lineTo(fx + 8, FEET + 6); K.stroke(); }
      else if (tt >= 0 && tt < 1.2) { K.strokeStyle = C.white; K.lineWidth = 3; const a = Math.min(1, tt * 3); for (const sgn of [-1, 1]) { K.beginPath(); K.moveTo(fx, sgn < 0 ? FEET - 110 : FEET + 6); K.quadraticCurveTo(fx - 30 * a, lp(FEET - 52, sgn < 0 ? FEET - 80 : FEET - 10, a), fx - 70 * a, sgn < 0 ? FEET - 64 + 40 * a : FEET - 40 + 30 * a); K.stroke(); }
        // burst of confetti
        for (let k = 0; k < 26; k++) { const ang = hs(k * 3.3) * Math.PI - Math.PI, v = 140 + hs(k) * 220, px = fx + Math.cos(ang) * v * tt, py = FEET - 90 + Math.sin(ang) * v * tt + 380 * tt * tt; K.fillStyle = [C.amber, C.white, L.col || C.cyan, C.pink][k % 4]; K.save(); K.translate(px, py); K.rotate(tt * 9 + k); K.fillRect(-4, -2, 8, 4); K.restore(); }
      }
    }
    // dust when falling
    if (m.mode === 'fall') { const a = t - m.since - 0.55; if (a > 0 && a < 0.9) for (let k = 0; k < 9; k++) { const r = (12 + k * 3) * (0.4 + a * 1.4); K.fillStyle = `rgba(235,220,200,${0.35 * (1 - a / 0.9)})`; K.beginPath(); K.arc(rx + 40 + (k - 4) * 22 * (0.5 + a), FEET - 6 - hs(k) * 20 * a, r * 0.6, 0, TWO); K.fill(); } }
    CR.drawRunner(K, rx, FEET, sc, P, L.col || C.cyan, { t, speed: Math.max(0.15, sp) });
    // sweat when tired / kneeling
    if (m.mode === 'tired' || m.mode === 'kneel' || m.mode === 'crawl') { const J = joints(P); for (let k = 0; k < 3; k++) { const a = ((t * 1.6 + k * 0.33) % 1); const hx = rx + (J.head[0] + 20 + k * 6) * sc, hy = FEET + (J.head[1] - 12) * sc + a * 50; K.fillStyle = `rgba(160,215,255,${0.9 * (1 - a)})`; K.beginPath(); K.ellipse(hx + a * 14, hy, 4, 6, 0, 0, TWO); K.fill(); } }
    // dizzy stars over a runner that fell (the first 3 s on the ground)
    if (m.mode === 'down' || (m.mode === 'fall' && t - m.since > 0.7)) {
      const k0 = keysOf(L).slice(0, m.i + 1).reverse().find(q => q[1] === 'fall'), age = k0 ? t - k0[0] - 0.7 : 9;
      if (age > 0 && age < 3.2) { const J = joints(P), rot = (P.rot || 0) * DEG, hx = rx + (J.head[0] * Math.cos(rot) - J.head[1] * Math.sin(rot)) * sc, hy = FEET + (J.head[0] * Math.sin(rot) + J.head[1] * Math.cos(rot)) * sc - 34 * sc;
        const fade = cl(age / 0.2) * cl((3.2 - age) / 0.4);
        for (let k = 0; k < 3; k++) { const a = t * 5 + k * TWO / 3, sx = hx + Math.cos(a) * 44 * sc, sy = hy + Math.sin(a) * 12 * sc; K.save(); K.translate(sx, sy); K.rotate(t * 4 + k); K.globalAlpha = fade * (0.6 + 0.4 * Math.sin(a)); K.fillStyle = C.amber; K.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 6 : 15, aa = j * Math.PI / 5; K.lineTo(Math.cos(aa) * r * sc, Math.sin(aa) * r * sc); } K.closePath(); K.fill(); K.restore(); }
      }
    }
    // speech bubble
    for (const [b0, b1, str] of L.bubble || []) {
      if (t < b0 || t > b1) continue; const k = Math.min(CR.pop(t, b0), cl((b1 - t) / 0.15)); if (k <= 0) continue;
      const J = joints(P), rot = (P.rot || 0) * DEG; const hx0 = J.head[0] * Math.cos(rot) - J.head[1] * Math.sin(rot), hy0 = J.head[0] * Math.sin(rot) + J.head[1] * Math.cos(rot);
      const bx = rx + hx0 * sc + 20, by = FEET + hy0 * sc - 56;
      K.save(); K.translate(bx, by); K.scale(k, k);
      K.font = `800 22px ${FONT.sans}`; const bw = Math.max(46, K.measureText(str).width + 26);
      K.fillStyle = '#fbf8f2'; rr(K, -bw / 2, -17, bw, 34, 12); K.fill(); K.beginPath(); K.moveTo(-8, 15); K.lineTo(-14, 28); K.lineTo(4, 15); K.fill();
      if (str === '...') { K.fillStyle = '#2a2730'; for (let j = 0; j < 3; j++) { const up = Math.sin(t * 8 - j) * 2; K.beginPath(); K.arc(-11 + j * 11, up, 3.6, 0, TWO); K.fill(); } }
      else { K.fillStyle = '#1d1a22'; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillText(str, 0, 1); }
      K.restore();
    }
    // lane vignette (depth) and gloss
    const vg = K.createLinearGradient(0, 0, w, 0); vg.addColorStop(0, 'rgba(0,0,0,0.16)'); vg.addColorStop(0.12, 'rgba(0,0,0,0)'); vg.addColorStop(0.88, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.2)'); K.fillStyle = vg; K.fillRect(0, 0, w, LH);
    K.restore(); // scale + clip
    // focus dim
    const foc = R.focus ? R.focus(t) : -1; if (foc >= 0 && foc !== i) { K.fillStyle = 'rgba(6,5,8,0.34)'; rr(K, 0, 0, b.w, b.h, 16); K.fill(); }
    // frame line
    K.strokeStyle = 'rgba(255,255,255,0.10)'; K.lineWidth = 2; rr(K, 1, 1, b.w - 2, b.h - 2, 16); K.stroke();
    // chip (stays the same size whatever the lane height)
    CR.chip(K, 14, 14, L.label || '', L.col || C.cyan, Math.min(1.25, Math.max(0.9, s * 1.05)));
    // verdict tag
    if (L.result && t >= L.result.t0) { const k = cl(CR.pop(t, L.result.t0, 3, 0.5), 0, 1.15); CR.tag(K, b.w * 0.78, b.h * 0.5, L.result.text, L.result.col || C.amber, { k, size: Math.max(34, 46 * Math.min(1.2, s)) }); }
    K.restore();
  }

  // ═════════════ header (counter) ═════════════
  function drawHeader(K, R, t) {
    const v = R.km ? R.km(t) : 0, unit = R.unit || 'KM', kick = R.kicker || tx('kicker');
    const num = CR.fmt(Math.floor(v + 1e-6)), cy = 212;
    K.save();
    K.font = `800 150px ${FONT.cond}`; const nw = K.measureText(num).width;
    K.font = `700 54px ${FONT.cond}`; const uw = K.measureText(unit).width;
    K.font = `800 28px ${FONT.sans}`; try { K.letterSpacing = '4px'; } catch (e) {} const kw = Math.max(K.measureText(kick[0]).width, K.measureText(kick[1] || '').width); try { K.letterSpacing = '0px'; } catch (e) {}
    const total = kw + 28 + 34 + 22 + uw + 16 + nw, x0 = 540 - total / 2;
    const amb = C.amber;
    // kicker
    K.font = `800 28px ${FONT.sans}`; try { K.letterSpacing = '4px'; } catch (e) {} K.fillStyle = amb; K.textAlign = 'right'; K.textBaseline = 'alphabetic';
    K.fillText(kick[0], x0 + kw, cy - 22); if (kick[1]) K.fillText(kick[1], x0 + kw, cy + 8); try { K.letterSpacing = '0px'; } catch (e) {}
    // chevrons (flicker forward)
    const chx = x0 + kw + 28; for (let k = 0; k < 2; k++) { const on = 0.35 + 0.65 * (Math.floor(t * 6 + k) % 2); K.fillStyle = rgba(amb, on * 0.9); K.beginPath(); K.moveTo(chx + k * 15, cy - 26); K.lineTo(chx + k * 15 + 14, cy - 14); K.lineTo(chx + k * 15, cy - 2); K.closePath(); K.fill(); }
    // unit + number (the number bumps every time it changes)
    const ux = chx + 34 + 22; K.textAlign = 'left'; K.fillStyle = amb; K.font = `700 54px ${FONT.cond}`; K.fillText(unit, ux, cy);
    const fl = v - Math.floor(v + 1e-6), bump = 1 + 0.08 * Math.max(0, 1 - fl * 6) * (v > 0.5 ? 1 : 0);
    K.save(); K.translate(ux + uw + 16, cy); K.scale(bump, bump);
    K.shadowColor = rgba(amb, 0.55); K.shadowBlur = 26; K.font = `800 150px ${FONT.cond}`; K.fillStyle = amb; K.fillText(num, 0, 0); K.shadowBlur = 0;
    K.fillStyle = 'rgba(255,255,255,0.18)'; K.fillText(num, 0, -2); K.fillStyle = amb; K.fillText(num, 0, 0);
    K.restore();
    // progress strip with one dot per lane
    if (R.max) {
      const px0 = 300, px1 = 780, py = 254;
      K.fillStyle = 'rgba(246,166,35,0.18)'; rr(K, px0, py - 3, px1 - px0, 6, 3); K.fill();
      K.fillStyle = amb; rr(K, px0, py - 3, (px1 - px0) * cl(v / R.max), 6, 3); K.fill();
      const ds = R.lanes.map(L => CR.dist(L, t)), mx = Math.max(1, ...R.lanes.map(L => L.finish != null ? CR.dist(L, L.finish) : 0), ...ds);
      R.lanes.forEach((L, i) => { const x = px0 + (px1 - px0) * cl(ds[i] / mx); K.fillStyle = '#0b0907'; K.beginPath(); K.arc(x, py, 9, 0, TWO); K.fill(); K.fillStyle = L.col || C.cyan; K.beginPath(); K.arc(x, py, 6.5, 0, TWO); K.fill(); });
      K.fillStyle = '#f2eee6'; for (let k = 0; k < 4; k++) rect(K, px1 + 8 + (k % 2) * 6, py - 9 + Math.floor(k / 2) * 6, 6, 6, k % 3 ? '#f2eee6' : '#111');
    }
    K.restore();
  }

  // ═════════════ closing plate ═════════════
  function drawPlate(K, R, t) {
    for (const p of R.plate || []) {
      if (t < p.t0 || (p.t1 != null && t > p.t1)) continue;
      const k = cl(CR.pop(t, p.t0, 2.2, 0.6), 0, 1.1), out = p.t1 != null ? cl((p.t1 - t) / 0.2) : 1, a = Math.min(cl((t - p.t0) / 0.15), out);
      const lines = p.lines || [], fs = p.size || 62, lh = fs * 1.08, h = lines.length * lh + fs * 0.9, y = p.y ?? 1000;
      K.save(); K.globalAlpha = a;
      const g = K.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, 'rgba(14,11,9,0.0)'); g.addColorStop(0.18, 'rgba(14,11,9,0.86)'); g.addColorStop(0.82, 'rgba(14,11,9,0.86)'); g.addColorStop(1, 'rgba(14,11,9,0.0)');
      K.fillStyle = g; K.fillRect(lp(540, 40, k), y - h / 2 - 20, lp(0, 1000, k), h + 40);
      lines.forEach((s, j) => {
        const ly = y - (lines.length - 1) * lh / 2 + j * lh + fs * 0.34, kk = cl(CR.pop(t, p.t0 + 0.1 + j * (p.stagger ?? 0.35), 2.6, 0.5), 0, 1.2);
        K.save(); K.translate(540, ly); K.scale(kk, kk);
        CR.text(K, s, 0, 0, fs, j === (p.hot ?? lines.length - 1) ? C.amber : '#f6d79a', { weight: 900, shadow: 'rgba(246,166,35,0.35)', blur: 20 });
        K.restore();
      });
      K.restore();
    }
  }

  // ═════════════ captions (own style: white bold, key word amber, appear as spoken) ═════════════
  CR.capEm = CR.capEm || {}; CR.capBreak = CR.capBreak || {};
  const CAPC = CR.capStyle = Object.assign({ size: 64, y: 340, lh: 1.12, col: '#f6f1e7', em: '#f6a623', maxW: 960, lead: 0.25, maxWords: 5 }, CR.capStyle || {});
  let PH = null;
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}%$€£-]/gu, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0) : [];
    const seg = i => cuts.filter(c => ws[i].s >= c - 1e-3).length;
    const cls = []; let cur = [];
    for (let i = 0; i < ws.length; i++) { if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || CR.capBreak[i]) { cls.push(cur); cur = []; } } cur.push(i); }
    if (cur.length) cls.push(cur);
    const ch = []; for (const c of cls) { const n = c.length, mw = CAPC.maxWords; if (n <= mw) { ch.push(c); continue; } const k = Math.ceil(n / mw), sz = Math.ceil(n / k); for (let s = 0; s < n; s += sz) ch.push(c.slice(s, s + sz)); }
    const mc = document.createElement('canvas').getContext('2d');
    const out = ch.map((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts.slice().sort((a, b) => a - b)[sg - 1] : 0;
      let em = ix.filter(i => CR.capEm[i]);
      if (!em.length) { let best = -1, bs = 0; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : (isStop(w) || w.length < 4) ? -1 : w.length; if (sc > bs) { bs = sc; best = i; } } if (best >= 0) em = [best]; }
      let fs = CAPC.size; mc.font = `800 ${fs}px ${FONT.sans}`;
      const sp = mc.measureText(' ').width, wd = ix.map(i => mc.measureText(cleanCap(ws[i].w)).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (ix.length - 1);
      let lines = [ix];
      if (tot > CAPC.maxW && ix.length > 1) { let bk = 1, bw = 1e9; for (let k = 1; k < ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (ix.length - k - 1); if (Math.max(a, b) < bw) { bw = Math.max(a, b); bk = k; } } lines = [ix.slice(0, bk), ix.slice(bk)]; if (bw > CAPC.maxW) fs = Math.floor(fs * CAPC.maxW / bw); }
      return { n, i0, i1, ix, em, lines, fs, seg: sg, show: Math.max(segStart, ws[i0].s - CAPC.lead) };
    });
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2) p.end = last + 1.0; });
    return out;
  }
  CR.phrases = () => (PH || (PH = buildPhrases()));
  CR.capHide = CR.capHide || (() => false);
  CR.capBottom = t => { const p = CR.phrases().find(q => t >= q.show && t < q.end); if (!p) return CAPC.y; return CAPC.y + (p.lines.length - 1) * p.fs * CAPC.lh + p.fs * 0.3; };
  function drawCaptions(K, R, t) {
    if (R.captions === false || CR.capHide(t)) return;
    const ws = WORDS, p = CR.phrases().find(q => t >= q.show && t < q.end); if (!p) return;
    const out = cl((p.end - t) / 0.12);
    K.save(); K.textBaseline = 'alphabetic'; K.textAlign = 'left';
    const fs = p.fs; K.font = `800 ${fs}px ${FONT.sans}`; const sp = K.measureText(' ').width;
    const y0 = CAPC.y - (p.lines.length - 1) * fs * CAPC.lh * 0.5 + fs * 0.32;
    p.lines.forEach((Ln, li) => {
      const wds = Ln.map(i => K.measureText(cleanCap(ws[i].w)).width), tw = wds.reduce((a, b) => a + b, 0) + sp * (Ln.length - 1);
      let x = 540 - tw / 2; const y = y0 + li * fs * CAPC.lh;
      Ln.forEach((i, k) => {
        const ta = Math.max(p.show, ws[i].s - CAPC.lead), a = cl((t - ta) / 0.08) * out, em = p.em.includes(i);
        if (a > 0.002) {
          const rise = (1 - sm((t - ta) / 0.14)) * 14, sc = em ? 1 + 0.12 * Math.max(0, 1 - (t - ws[i].s) / 0.25) * (t > ws[i].s ? 1 : 0) : 1;
          K.save(); K.globalAlpha = a; K.translate(x + wds[k] / 2, y + rise); K.scale(sc, sc);
          K.fillStyle = 'rgba(0,0,0,0.55)'; K.fillText(cleanCap(ws[i].w), -wds[k] / 2 + 3, 4);
          K.fillStyle = em ? CAPC.em : CAPC.col; K.fillText(cleanCap(ws[i].w), -wds[k] / 2, 0);
          K.restore();
        }
        x += wds[k] + sp;
      });
    });
    K.restore();
  }

  // ═════════════ the whole frame ═════════════
  CR.race = (K, t, R) => {
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    K.fillStyle = '#0b0807'; K.fillRect(0, 0, SW, SH);
    const vg = K.createRadialGradient(540, 980, 200, 540, 980, 1200); vg.addColorStop(0, '#191311'); vg.addColorStop(1, '#060404'); K.fillStyle = vg; K.fillRect(0, 0, SW, SH);
    const sh = R.shake ? R.shake(t) : 0; if (sh) K.translate(sh * 0.6, sh * 0.35);
    const max = R.max || 1, kmv = R.km ? R.km(t) : 0;
    const sun = R.sun ? R.sun(t) : cl(kmv / max) * 0.95;
    const boxes = layout(R, t);
    boxes.forEach((b, i) => {
      let bb = b;
      if (R.enter != null && R.enter > -5) { const k = cl(CR.pop(t, R.enter + i * 0.12, 2.2, 0.62), 0, 1.08); if (k <= 0.001) return; bb = Object.assign({}, b, { x: b.x + (1 - k) * 1100 }); }
      try { drawLane(K, R, i, bb, t, sun); } catch (e) { console.error('race lane ' + i + ' @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); }
    });
    try { drawHeader(K, R, t); } catch (e) { console.error('race header: ' + e.message); }
    try { drawCaptions(K, R, t); } catch (e) { console.error('race captions: ' + e.message); }
    try { drawPlate(K, R, t); } catch (e) { console.error('race plate: ' + e.message); }
    K.restore();
  };
})();
