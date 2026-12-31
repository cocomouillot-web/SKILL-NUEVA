/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ challenge_kit.js · format "reto-neon" · NEON CHALLENGE kit (window.RN) ═══════════════════════
// A game the viewer plays with their eyes: a glowing silhouette on a deep night-blue field, glossy balls that swap places
// faster and faster, a DIFFICULTY bar that climbs from green to red, a countdown, numbered spots and the reveal sticker.
// Everything is a pure function of t. Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => RN.stage(K, t, { heat: 0.2 }, (L, t) => { ...on L... }) };
//    RN.stage paints the field, runs your fn on the LIGHT layer L (camera applied), adds bloom, the vignette and the captions.
//    reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { cam: {x, y, z, r} (z 1 = identity), heat: 0..1 (the field warms to red: use the difficulty level),
//               halo: 1 (violet light behind the figure), haloY: 1050, stars: 1, bloom: 1, flash: t0 (white-lime flash at t0),
//               shake: 0..1 (this frame's shake amount), captions: true, seed }
//
// ── FIGURES (glowing silhouettes; the arena the balls move on) ──
//    RN.figure(L, kind, x, y, s, o) → anchors {name: [x, y]} in the CURRENT transform's space (screen space when cam is identity).
//         kind 'person' (feet at x, y; ~1000 px tall at s = 1) · 'bust' (head and shoulders, bottom-centre at x, y; ~760 px)
//              'phone' (centred; 520 × 1000) · 'ring' (centred circle, r 400) · 'hand' (open palm, wrist at x, y; ~760 px)
//         o: { on 0..1 (fades/draws in), col '#9b7bff' (edge), fill '#16133f', w 7 (edge width), fade: [y0, y1] (screen y range
//              where the figure fades out downward, default for person: last 30 %), armL, armR (deg out from the body, person),
//              breathe: t (tiny idle breathing), dim 0..1 (darkens it for the answer phase), pulse 0..1 (edge flash) }
//         person anchors: head chest belly hip shoulderL shoulderR elbowL elbowR handL handR kneeL kneeR footL footR neck top
//         bust: head eyeL eyeR mouth chin shoulderL shoulderR chest · phone: top mid bottom a b c d (corners) · ring: n e s w c
//         hand: palm thumb index middle ring pinky wrist
//
// ── BALLS, CUPS, TRAILS ──
//    RN.ball(L, x, y, r, col, o)    glossy glowing ball. o: { a alpha, glow 1, mark: 0..1 (target ring + arrow above), trail:
//                                   [[x, y], ...] (older positions, oldest first), squash 0..1, dim 0..1 }
//    RN.cup(L, x, y, s, o)          neon shell-game cup standing over (x, y) (the ball spot). o: { lift 0..1, col, on, tilt deg }
//    RN.C = { lime, red, green, yellow, cyan, blue, violet, orange, pink, white, ink } · RN.mix(a, b, k) · RN.rgba(hex, a)
//
// ── THE SHUFFLE (deterministic choreography) ──
//    const SH = RN.shuffle({ spots: [[x, y], ...], t0, t1, seed: 1, rate: [0.8, 3.2] (swaps/s at start → end),
//                            dur: [0.75, 0.32] (swap length at start → end), double: 0.5 (chance of two swaps at once, grows with time),
//                            arc: 0.42 (how far the pair curves apart), want: { ball: 0, spot: 2 } (search seeds until ball 0 ends
//                            on spot 2), path: null (optional fn(i, j, u) → [x, y] for your own swap paths) })
//    SH.at(t) → [{x, y, moving 0..1, spot}] per ball id (ball b starts on spot b) · SH.final() → spot → ball id
//    SH.spotOf(ball, t) · SH.swaps → [{t, d, i, j}] (cue sounds on them) · SH.level(t) 0..1 (how hard it is right now)
//    RN.trail(SH, b, t, n = 9, dt = 0.02) → positions for RN.ball o.trail.
//
// ── HUD ──
//    RN.difficulty(L, t, x, y, w, level, o)  label + 5-segment bar, green → yellow → red, glowing edge. o: { on, label, t0 (pop-in) }
//    RN.pill(L, segs, x, y, o)       instruction pill: segs = [['FOLLOW THE ', 'white'], ['RED', '#ff3355']] or a string. o: { on, size 30, t0 }
//    RN.countdown(L, t, t0, x, y, o) ring countdown n … 1 (each number for o.step 0.7 s), then o.end text (default RN.say('go')).
//                                    o: { n 3, r 92, col lime, endHold 0.6 } → returns the current number (0 = finished)
//    RN.badge(L, str, x, y, t0, o)   big number/letter in a glowing ring that pops on (the "guess" mark). o: { r 86, col }
//    RN.slots(L, t, spots, o)        numbered spots with glowing platforms. o: { labels ['1','2','3'], t0, hot: idx (lime, bigger),
//                                    hotT, dim: idx → dims every other one, size 70, dy -90 (label above the spot) }
//    RN.tag(L, str, x, y, t0, o)     lime sticker with a tail, pops in tilted (RN.say('itWas') = "IT WAS THIS ONE!" per language).
//                                    o: { rot -6, size 40, col lime, tail: 'down' | 'none' }
//    RN.burst(L, x, y, dt, o)        reveal burst: ring + sparks. o: { col, n 16, r 220, seed }
//    RN.timerBar(L, t, t0, t1, x, y, w, o)   thin draining bar (time to answer). o: { col }
//    RN.say(key) 'difficulty' | 'itWas' | 'go' | 'follow' | 'where' in the reel's language (pt, es, en; en fallback).
//
// ── TIME ── RN.pop(t, t0, f = 2.6, z = 0.42) spring 0 → 1 · RN.ease(u) in-out · RN.p(t, t0, d) 0..1 · RN.win(t, a, b, fi, fo)
//    RN.shakeAt(t, times, amp) camera shake to add to cam.x/y on the given times.
//
// ── CAPTIONS ── automatic (stage o.captions !== false): words appear as spoken at the top (screen y 230-330), key word on a
//    lime plate (dark text), others white. Phrases never cross a scene cut. Overrides: RN.capEm = { wordIdx: true },
//    RN.capNoEm = { phraseFirstWordIdx: true }, RN.capBreak = { wordIdx: true }, RN.capHide = t => bool,
//    RN.capStyle = { size, y1, y2, col, plate, plateInk, lead, maxW }. RN.capBottom(t) → screen y under the caption block.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const RN = window.RN = {};
  const SW = 1080, SH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixHex = (a, b, k) => { const A = hex2(a), B = hex2(b); k = cl01(k); return '#' + A.map((v, i) => Math.round(lp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  RN.mix = mixHex; RN.rgba = rgba; RN.hash = hs; RN.noise = nz; RN.rng = prng; RN.lerp = lp; RN.clamp = cl01;

  const C = RN.C = { lime: '#c6ff3a', red: '#ff3358', green: '#3dff8b', yellow: '#ffd23a', cyan: '#3fe6ff', blue: '#4f8bff',
    violet: '#9b7bff', orange: '#ff9a3a', pink: '#ff5fc8', white: '#f4f2ff', ink: '#0c0b26' };

  // ── language ──
  const SAY = {
    difficulty: { pt: 'DIFICULDADE', es: 'DIFICULTAD', en: 'DIFFICULTY' },
    itWas: { pt: 'ERA ESTA!', es: '¡ERA ESTA!', en: 'THIS ONE!' },
    go: { pt: 'JÁ!', es: '¡YA!', en: 'GO!' },
    follow: { pt: 'SIGA A BOLA', es: 'SIGUE LA BOLA', en: 'FOLLOW THE BALL' },
    where: { pt: 'ONDE ESTÁ?', es: '¿DÓNDE ESTÁ?', en: 'WHERE IS IT?' },
  };
  const lang = () => { try { return typeof reelLang === 'function' ? reelLang() : 'en'; } catch (e) { return 'en'; } };
  RN.say = k => { const d = SAY[k]; if (!d) return k; return d[lang()] || d.en; };

  // ── fonts: wait for the faces before the first frame ──
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__rn) {
      const wrapped = function (k, src) {
        if (k === '__rnfonts') return Promise.all(['500 100px Figtree', '600 100px Figtree', '700 100px Figtree', '800 100px Figtree', '900 100px Figtree',
          '700 100px "Space Grotesk"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__rn = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__rnfonts')) ASSETS.push(['__rnfonts', '']);
  } catch (e) { console.warn('challenge_kit fonts: ' + e.message); }
  const FONT = (w, s, fam = 'Figtree') => `${w} ${s}px ${fam === 'grot' ? '"Space Grotesk"' : fam}, Fallback, sans-serif`;
  RN.font = FONT;

  // ═════════════ time ═════════════
  RN.pop = (t, t0, f = 2.6, z = 0.42) => { const dt = t - t0; if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  RN.ease = u => { u = cl01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  RN.p = (t, t0, d) => cl01((t - t0) / Math.max(1e-4, d));
  RN.win = (t, a, b, fi = 0.2, fo = 0.2) => Math.min(cl01((t - a) / fi), cl01((b - t) / fo));
  RN.shakeAt = (t, times, amp = 14) => { let x = 0, y = 0; for (const t0 of times || []) { const dt = t - t0; if (dt < 0 || dt > 0.5) continue; const k = Math.exp(-dt * 9) * amp; x += Math.sin(dt * 71) * k; y += Math.cos(dt * 53) * k; } return [x, y]; };

  // ═════════════ layers ═════════════
  const LC = mk(SW, SH), L0 = LC.getContext('2d');            // light layer (figures, balls, HUD)
  const FG = mk(SW, SH), fg = FG.getContext('2d');            // one figure at a time (for the downward fade)
  const B1 = mk(270, 480), b1 = B1.getContext('2d');
  const B2 = mk(135, 240), b2 = B2.getContext('2d');
  const B3 = mk(68, 120), b3 = B3.getContext('2d');
  RN.L = L0;
  let FIELD = null;
  function field() {
    if (FIELD) return FIELD;
    FIELD = mk(SW, SH); const c = FIELD.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#07071c'); g.addColorStop(0.45, '#0d0b2e'); g.addColorStop(1, '#05051a');
    c.fillStyle = g; c.fillRect(0, 0, SW, SH);
    // fine noise so the gradient never bands
    const id = c.getImageData(0, 0, SW, SH), d = id.data, r = prng(77);
    for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n * 1.3; }
    c.putImageData(id, 0, 0);
    return FIELD;
  }
  const STARS = (() => { const r = prng(901), a = []; for (let i = 0; i < 140; i++) a.push([r() * SW, r() * SH, 0.6 + r() * 1.8, r() * 10, r()]); return a; })();

  function camT(c, cam) {
    c.translate(SW / 2 + (cam.x || 0), SH / 2 + (cam.y || 0));
    c.rotate(cam.r || 0); c.scale(cam.z ?? 1, cam.z ?? 1);
    c.translate(-SW / 2, -SH / 2);
  }

  // ═════════════ stage ═════════════
  RN.stage = (K, t, o = {}, fn) => {
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, o.cam || {});
    const sk = o.shake || 0; if (sk) { cam.x += Math.sin(t * 61) * 16 * sk; cam.y += Math.cos(t * 47) * 12 * sk; }
    const heat = cl01(o.heat || 0);
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    K.drawImage(field(), 0, 0);
    // halo behind the figure: violet, warming to red with heat
    const hy = (o.haloY ?? 1050), hx = SW / 2 + cam.x * 0.3;
    const hcol = mixHex('#5b3fd8', '#d0204e', heat), hcol2 = mixHex('#2a1d78', '#5a0d2a', heat);
    const ha = (o.halo ?? 1) * (0.92 + 0.08 * Math.sin(t * 1.7));
    let g = K.createRadialGradient(hx, hy, 40, hx, hy, 820);
    g.addColorStop(0, rgba(hcol, 0.55 * ha)); g.addColorStop(0.45, rgba(hcol2, 0.42 * ha)); g.addColorStop(1, 'rgba(0,0,0,0)');
    K.fillStyle = g; K.fillRect(0, 0, SW, SH);
    if (heat > 0.01) { // side heat glow, like a warning light
      for (const sx of [0, SW]) { const gg = K.createRadialGradient(sx, 1000, 50, sx, 1000, 700); gg.addColorStop(0, rgba('#ff2a55', 0.32 * heat * (0.8 + 0.2 * Math.sin(t * 6)))); gg.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = gg; K.fillRect(0, 0, SW, SH); }
    }
    // stars and slow dust
    const st = o.stars ?? 1;
    if (st > 0) {
      for (const [x, y, r, ph, k] of STARS) { const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1 + k * 2) + ph)); const yy = (y - t * (6 + k * 10)) % SH; K.fillStyle = `rgba(200,200,255,${0.32 * tw * st})`; K.beginPath(); K.arc((x + cam.x * 0.15 * k) % SW, yy < 0 ? yy + SH : yy, r, 0, TWO); K.fill(); }
    }
    // ── light layer ──
    L0.setTransform(1, 0, 0, 1, 0, 0); L0.globalAlpha = 1; L0.globalCompositeOperation = 'source-over'; L0.clearRect(0, 0, SW, SH);
    if (fn) { L0.save(); camT(L0, cam); try { fn(L0, t); } catch (e) { console.error('reto-neon scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } L0.restore(); }
    L0.setTransform(1, 0, 0, 1, 0, 0);
    // bloom
    b1.globalCompositeOperation = 'copy'; b1.filter = 'blur(3px)'; b1.drawImage(LC, 0, 0, 270, 480); b1.filter = 'none';
    b2.globalCompositeOperation = 'copy'; b2.filter = 'blur(4px)'; b2.drawImage(B1, 0, 0, 135, 240); b2.filter = 'none';
    b3.globalCompositeOperation = 'copy'; b3.filter = 'blur(5px)'; b3.drawImage(B2, 0, 0, 68, 120); b3.filter = 'none';
    const bl = o.bloom ?? 1;
    K.globalCompositeOperation = 'lighter';
    K.globalAlpha = 0.55 * bl; K.drawImage(B3, 0, 0, SW, SH);
    K.globalAlpha = 0.7 * bl; K.drawImage(B2, 0, 0, SW, SH);
    K.globalCompositeOperation = 'source-over'; K.globalAlpha = 1; K.drawImage(LC, 0, 0);
    K.globalCompositeOperation = 'lighter'; K.globalAlpha = 0.45 * bl; K.drawImage(B1, 0, 0, SW, SH);
    K.globalCompositeOperation = 'source-over'; K.globalAlpha = 1;
    // flash
    if (o.flash != null && t >= o.flash && t < o.flash + 0.45) { const a = Math.pow(1 - (t - o.flash) / 0.45, 2) * 0.55; K.fillStyle = rgba('#e9ffd0', a); K.fillRect(0, 0, SW, SH); }
    // vignette
    const vg = K.createRadialGradient(540, 980, 560, 540, 980, 1280); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,2,10,0.7)'); K.fillStyle = vg; K.fillRect(0, 0, SW, SH);
    // top band so the captions read
    if (o.captions !== false) { const tg = K.createLinearGradient(0, 0, 0, 520); tg.addColorStop(0, 'rgba(3,3,14,0.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); K.fillStyle = tg; K.fillRect(0, 0, SW, 520); try { RN.captions(K, t); } catch (e) { console.error('reto-neon captions: ' + e.message); } }
    K.restore();
  };

  // ═════════════ figures ═════════════
  function rrPath(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // each part: fn(c) builds a closed sub-path in local units
  function personParts(o) {
    const aL = (o.armL ?? 10) * DEG, aR = (o.armR ?? 10) * DEG, br = o.breathe != null ? Math.sin(o.breathe * 2.1) * 4 : 0;
    const parts = [];
    parts.push(c => { c.moveTo(82, -905 - br); c.arc(0, -905 - br, 82, 0, TWO); });
    parts.push(c => rrPath(c, -24, -850 - br, 48, 90, 10));
    parts.push(c => { // torso: soft shoulders, slightly narrower at the waist, hips round
      c.moveTo(-90, -778 - br); c.lineTo(90, -778 - br);
      c.quadraticCurveTo(158, -776 - br, 160, -705); c.lineTo(146, -520); c.quadraticCurveTo(150, -452, 128, -430);
      c.lineTo(-128, -430); c.quadraticCurveTo(-150, -452, -146, -520); c.lineTo(-160, -705);
      c.quadraticCurveTo(-158, -776 - br, -90, -778 - br); c.closePath();
    });
    const armP = (sx, a, side) => c => {
      const px = sx, py = -730 - br;   // capsule from the shoulder along (side * sin a, cos a)
      const dx = side * Math.sin(a), dy = Math.cos(a), nx = -dy, ny = dx, L = 380, R = 29;
      const x0 = px, y0 = py, x1 = px + dx * L, y1 = py + dy * L;
      c.moveTo(x0 + nx * R, y0 + ny * R); c.lineTo(x1 + nx * R, y1 + ny * R);
      c.arc(x1, y1, R, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
      c.lineTo(x0 - nx * R, y0 - ny * R); c.arc(x0, y0, R, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); c.closePath();
    };
    parts.push(armP(-150, aL, -1)); parts.push(armP(150, aR, 1));
    parts.push(c => rrPath(c, -101, -470, 78, 470, 39));
    parts.push(c => rrPath(c, 23, -470, 78, 470, 39));
    const hand = (sx, a, side) => [sx + side * Math.sin(a) * 380, -730 - br + Math.cos(a) * 380];
    const elb = (sx, a, side) => [sx + side * Math.sin(a) * 190, -730 - br + Math.cos(a) * 190];
    const anchors = { top: [0, -990 - br], head: [0, -905 - br], neck: [0, -800 - br], chest: [0, -650], belly: [0, -520], hip: [0, -440],
      shoulderL: [-150, -735 - br], shoulderR: [150, -735 - br], elbowL: elb(-150, aL, -1), elbowR: elb(150, aR, 1), handL: hand(-150, aL, -1), handR: hand(150, aR, 1),
      kneeL: [-62, -235], kneeR: [62, -235], footL: [-62, -40], footR: [62, -40] };
    return { parts, anchors, h: 1000, fadeFrom: 0.62 };
  }
  function bustParts() {
    const parts = [];
    parts.push(c => { c.moveTo(150, -580); c.ellipse(0, -580, 150, 170, 0, 0, TWO); });
    parts.push(c => rrPath(c, -60, -450, 120, 120, 30));
    parts.push(c => { c.moveTo(-340, 0); c.lineTo(-330, -170); c.bezierCurveTo(-320, -300, -200, -350, -90, -360); c.lineTo(90, -360); c.bezierCurveTo(200, -350, 320, -300, 330, -170); c.lineTo(340, 0); c.closePath(); });
    return { parts, anchors: { top: [0, -750], head: [0, -590], eyeL: [-55, -600], eyeR: [55, -600], mouth: [0, -510], chin: [0, -420], shoulderL: [-250, -270], shoulderR: [250, -270], chest: [0, -170] }, h: 760, fadeFrom: 0.8 };
  }
  function phoneParts() {
    const parts = [c => rrPath(c, -260, -500, 520, 1000, 76)];
    return { parts, anchors: { top: [0, -420], mid: [0, 0], bottom: [0, 420], a: [-170, -330], b: [170, -330], c: [-170, 330], d: [170, 330] }, h: 1000, centred: true, screen: true };
  }
  function ringParts() {
    const parts = [c => { c.moveTo(400, 0); c.arc(0, 0, 400, 0, TWO); }];
    return { parts, anchors: { n: [0, -400], e: [400, 0], s: [0, 400], w: [-400, 0], c: [0, 0] }, h: 800, centred: true, ring: true };
  }
  function handParts() {
    const parts = [];
    parts.push(c => rrPath(c, -170, -420, 340, 420, 90));
    const fing = (x, len, w, rot) => c => { const s = Math.sin(rot * DEG), co = Math.cos(rot * DEG); const bx = x, by = -380; const tx = bx + s * len, ty = by - co * len; const nx = co * w / 2, ny = s * w / 2; c.moveTo(bx + nx, by + ny); c.lineTo(tx + nx, ty + ny); c.arc(tx, ty, w / 2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); c.lineTo(bx - nx, by - ny); c.closePath(); };
    parts.push(fing(-120, 230, 70, -8)); parts.push(fing(-40, 300, 74, -2)); parts.push(fing(42, 290, 74, 3)); parts.push(fing(118, 240, 68, 9));
    parts.push(c => { const bx = -150, by = -200; c.moveTo(bx, by - 40); c.lineTo(bx - 170, by - 170); c.arc(bx - 190, by - 140, 36, -2.2, 1.2, true); c.lineTo(bx + 10, by + 60); c.closePath(); });
    parts.push(c => rrPath(c, -120, -30, 240, 160, 30));
    return { parts, anchors: { palm: [0, -230], thumb: [-330, -330], index: [-150, -620], middle: [-45, -690], ring: [55, -680], pinky: [150, -600], wrist: [0, 60] }, h: 760, fadeFrom: 0.85 };
  }
  const KINDS = { person: personParts, bust: bustParts, phone: phoneParts, ring: ringParts, hand: handParts };

  RN.figure = (L, kind, x, y, s = 1, o = {}) => {
    const def = (KINDS[kind] || personParts)(o);
    const on = cl01(o.on ?? 1); const col = o.col || C.violet, fill = o.fill || '#14123c', w = (o.w ?? 7);
    const tr = L.getTransform();
    const toScr = (px, py) => { const X = x + px * s, Y = y + py * s; return [tr.a * X + tr.c * Y + tr.e, tr.b * X + tr.d * Y + tr.f]; };
    const anchors = {}; for (const k in def.anchors) anchors[k] = [x + def.anchors[k][0] * s, y + def.anchors[k][1] * s];
    if (on <= 0.001) return anchors;
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = 1; fg.clearRect(0, 0, SW, SH);
    fg.setTransform(tr.a * s, tr.b * s, tr.c * s, tr.d * s, tr.a * x + tr.c * y + tr.e, tr.b * x + tr.d * y + tr.f);
    const sc = Math.hypot(tr.a, tr.b) * s;
    const edge = mixHex(col, '#ffffff', 0.25 + 0.5 * (o.pulse || 0));
    // 1) wide soft edge, 2) bright edge, 3) fill on top hides the inner joints
    fg.lineJoin = 'round';
    fg.strokeStyle = edge; fg.lineWidth = w * 2 / sc; fg.shadowColor = rgba(col, 0.9); fg.shadowBlur = 34 * Math.min(1.5, sc);
    for (const p of def.parts) { fg.beginPath(); p(fg); fg.stroke(); }
    fg.shadowBlur = 0; fg.shadowColor = 'rgba(0,0,0,0)'; fg.globalAlpha = 1;
    const top = -def.h * (def.centred ? 0.5 : 1), bot = def.centred ? def.h * 0.5 : 0;
    const fgr = fg.createLinearGradient(0, top, 0, bot); fgr.addColorStop(0, mixHex(fill, '#2e2a80', 0.35)); fgr.addColorStop(0.5, fill); fgr.addColorStop(1, mixHex(fill, '#000000', 0.3));
    fg.fillStyle = fgr;
    for (const p of def.parts) { fg.beginPath(); p(fg); fg.fill(); }
    // inner rim light (thin, inside the edge)
    fg.save(); fg.globalCompositeOperation = 'source-atop';
    const ig = fg.createRadialGradient(0, top + def.h * 0.35, 10, 0, top + def.h * 0.35, def.h * 0.7); ig.addColorStop(0, rgba(col, 0.16)); ig.addColorStop(1, 'rgba(0,0,0,0)'); fg.fillStyle = ig; fg.fillRect(-600, top - 100, 1200, def.h + 200);
    fg.globalCompositeOperation = 'source-over';
    if (def.screen) { // phone: dark screen glass + notch
      fg.fillStyle = 'rgba(5,5,20,0.65)'; fg.beginPath(); rrPath(fg, -236, -476, 472, 952, 58); fg.fill();
      fg.fillStyle = rgba(col, 0.5); fg.beginPath(); rrPath(fg, -60, -462, 120, 26, 13); fg.fill();
    }
    if (def.ring) { fg.strokeStyle = rgba(col, 0.25); fg.lineWidth = 3 / sc; for (const r of [130, 260]) { fg.beginPath(); fg.arc(0, 0, r, 0, TWO); fg.stroke(); } }
    fg.restore();
    if (o.dim) { fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'source-atop'; fg.fillStyle = `rgba(8,8,30,${0.45 * o.dim})`; fg.fillRect(0, 0, SW, SH); fg.globalCompositeOperation = 'source-over'; }
    // downward fade (screen space)
    let fade = o.fade;
    if (fade === undefined && def.fadeFrom) { const [, y0] = toScr(0, top + def.h * def.fadeFrom), [, y1] = toScr(0, bot); fade = [y0, y1 - 4]; }
    fg.setTransform(1, 0, 0, 1, 0, 0);
    if (fade) { fg.globalCompositeOperation = 'destination-in'; const mg = fg.createLinearGradient(0, fade[0], 0, fade[1]); mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); fg.fillStyle = mg; fg.fillRect(0, 0, SW, SH); fg.globalCompositeOperation = 'source-over'; }
    L.save(); L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = on; L.drawImage(FG, 0, 0); L.restore();
    return anchors;
  };

  // ═════════════ balls / cups ═════════════
  RN.ball = (L, x, y, r, col, o = {}) => {
    const a = (o.a ?? 1) * (1 - 0.65 * (o.dim || 0)); if (a <= 0.003) return;
    const glow = (o.glow ?? 1) * (1 - 0.7 * (o.dim || 0));
    L.save(); L.globalAlpha = a;
    // trail
    if (o.trail && o.trail.length) {
      const pts = o.trail.concat([[x, y]]);
      L.lineCap = 'round';
      for (let i = 1; i < pts.length; i++) { const k = i / pts.length; L.strokeStyle = rgba(col, 0.42 * k * glow); L.lineWidth = r * 2 * (0.3 + 0.62 * k); L.beginPath(); L.moveTo(pts[i - 1][0], pts[i - 1][1]); L.lineTo(pts[i][0], pts[i][1]); L.stroke(); }
    }
    // halo
    let g = L.createRadialGradient(x, y, r * 0.6, x, y, r * 2.8); g.addColorStop(0, rgba(col, 0.55 * glow)); g.addColorStop(1, rgba(col, 0));
    L.fillStyle = g; L.beginPath(); L.arc(x, y, r * 2.8, 0, TWO); L.fill();
    // body
    const sq = o.squash || 0;
    L.save(); L.translate(x, y); L.scale(1 + sq * 0.18, 1 - sq * 0.18);
    g = L.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
    g.addColorStop(0, mixHex(col, '#ffffff', 0.75)); g.addColorStop(0.35, mixHex(col, '#ffffff', 0.2)); g.addColorStop(0.8, col); g.addColorStop(1, mixHex(col, '#000000', 0.45));
    L.fillStyle = g; L.beginPath(); L.arc(0, 0, r, 0, TWO); L.fill();
    L.fillStyle = 'rgba(255,255,255,0.85)'; L.beginPath(); L.ellipse(-r * 0.33, -r * 0.42, r * 0.26, r * 0.16, -0.6, 0, TWO); L.fill();
    L.strokeStyle = rgba(mixHex(col, '#ffffff', 0.5), 0.6); L.lineWidth = 2; L.beginPath(); L.arc(0, 0, r - 1, 0.2, 1.4); L.stroke();
    L.restore();
    // target mark
    const m = o.mark || 0;
    if (m > 0.01) {
      L.globalAlpha = a * m;
      const pr = r * (1.55 + 0.08 * Math.sin((o.t || 0) * 7));
      L.strokeStyle = rgba(col, 0.9); L.lineWidth = 4; L.beginPath(); L.arc(x, y, pr, 0, TWO); L.stroke();
      L.strokeStyle = rgba(col, 0.35); L.lineWidth = 10; L.beginPath(); L.arc(x, y, pr + 6, 0, TWO); L.stroke();
      const ay = y - pr - 24 - 6 * Math.abs(Math.sin((o.t || 0) * 4));
      L.fillStyle = '#ffffff'; L.beginPath(); L.moveTo(x - 13, ay - 14); L.lineTo(x + 13, ay - 14); L.lineTo(x, ay + 2); L.closePath(); L.fill();
    }
    L.restore();
  };
  RN.cup = (L, x, y, s = 1, o = {}) => {
    const on = o.on ?? 1; if (on <= 0.003) return;
    const col = o.col || C.violet, lift = cl01(o.lift || 0);
    L.save(); L.globalAlpha = on; L.translate(x, y + 30 * s - lift * 220 * s); L.rotate((o.tilt || 0) * DEG + lift * -0.12); L.scale(s, s);
    // body (open end down): wide bottom, narrow top
    const body = () => { L.beginPath(); L.moveTo(-105, 0); L.lineTo(-70, -230); L.quadraticCurveTo(0, -250, 70, -230); L.lineTo(105, 0); L.ellipse(0, 0, 105, 26, 0, 0, Math.PI, false); L.closePath(); };
    body(); const g = L.createLinearGradient(-105, 0, 105, 0); g.addColorStop(0, '#120f3a'); g.addColorStop(0.4, '#25206a'); g.addColorStop(1, '#0d0b2c'); L.fillStyle = g; L.fill();
    L.lineJoin = 'round'; L.strokeStyle = rgba(col, 0.35); L.lineWidth = 16; L.stroke(); L.strokeStyle = mixHex(col, '#ffffff', 0.3); L.lineWidth = 5; L.stroke();
    L.strokeStyle = rgba(col, 0.7); L.lineWidth = 4;
    for (const yy of [-70, -160]) { const k = -yy / 230, hw = lp(105, 70, k) - 6; L.beginPath(); L.ellipse(0, yy, hw, 14, 0, 0, Math.PI); L.stroke(); }
    L.fillStyle = 'rgba(255,255,255,0.18)'; L.beginPath(); L.moveTo(-52, -205); L.lineTo(-38, -205); L.lineTo(-62, -30); L.lineTo(-78, -30); L.closePath(); L.fill();
    L.restore();
  };

  // ═════════════ shuffle ═════════════
  RN.shuffle = (cfg) => {
    const spots = cfg.spots, n = spots.length, t0 = cfg.t0, t1 = cfg.t1;
    const rate = cfg.rate || [0.8, 3.2], durs = cfg.dur || [0.75, 0.32], dbl = cfg.double ?? 0.5, arcK = cfg.arc ?? 0.42;
    function build(seed) {
      const r = prng(seed * 7919 + 13), sw = []; let tau = t0 + 0.05;
      const busy = new Array(n).fill(-1);
      while (tau < t1 - 0.05) {
        const k = cl01((tau - t0) / Math.max(0.01, t1 - t0)), d = Math.min(lp(durs[0], durs[1], k), t1 - tau);
        const free = []; for (let i = 0; i < n; i++) if (busy[i] <= tau) free.push(i);
        const pick = () => { if (free.length < 2) return null; const a = free.splice(Math.floor(r() * free.length), 1)[0]; const b = free.splice(Math.floor(r() * free.length), 1)[0]; return [a, b]; };
        let pr = pick(); if (pr) { sw.push({ t: tau, d, i: pr[0], j: pr[1], dir: r() < 0.5 ? 1 : -1 }); busy[pr[0]] = busy[pr[1]] = tau + d; }
        if (r() < dbl * k) { pr = pick(); if (pr) { sw.push({ t: tau, d, i: pr[0], j: pr[1], dir: r() < 0.5 ? 1 : -1 }); busy[pr[0]] = busy[pr[1]] = tau + d; } }
        tau += 1 / lp(rate[0], rate[1], k) * (0.8 + 0.4 * r());
      }
      return sw;
    }
    const finalOf = sw => { const perm = spots.map((_, i) => i); for (const s of sw) { const a = perm[s.i]; perm[s.i] = perm[s.j]; perm[s.j] = a; } return perm; };
    let seed = cfg.seed ?? 1, swaps = build(seed);
    if (cfg.want) { for (let k = 0; k < 400; k++) { const p = finalOf(swaps); if (p[cfg.want.spot] === cfg.want.ball) break; seed++; swaps = build(seed); } }
    const ease = RN.ease;
    const pathF = cfg.path || ((i, j, u, dir) => {
      const [x0, y0] = spots[i], [x1, y1] = spots[j], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
      const off = Math.sin(u * Math.PI) * L * arcK * dir; return [lp(x0, x1, u) - dy / L * off, lp(y0, y1, u) + dx / L * off];
    });
    const SHo = {
      swaps, seed,
      at(t) {
        const perm = spots.map((_, i) => i); const pos = new Array(n);
        const moving = [];
        for (const s of swaps) {
          if (s.t > t) break;
          const a = perm[s.i], b = perm[s.j];
          if (t < s.t + s.d) { const u = ease((t - s.t) / s.d); moving.push([a, s.i, s.j, u, s.dir], [b, s.j, s.i, u, s.dir]); }
          perm[s.i] = b; perm[s.j] = a;
        }
        perm.forEach((b, sp) => { pos[b] = { x: spots[sp][0], y: spots[sp][1], moving: 0, spot: sp }; });
        for (const [b, i, j, u, dir] of moving) { const [x, y] = pathF(i, j, u, dir); pos[b] = { x, y, moving: Math.sin(u * Math.PI), spot: j }; }
        return pos;
      },
      final() { return finalOf(swaps); },
      spotOf(b, t) { return this.at(t)[b].spot; },
      level(t) { return cl01((t - t0) / Math.max(0.01, t1 - t0)); },
    };
    return SHo;
  };
  RN.trail = (S, b, t, n = 9, dt = 0.02) => { const a = []; for (let k = n; k >= 1; k--) { const p = S.at(t - k * dt)[b]; a.push([p.x, p.y]); } return a; };

  // ═════════════ HUD ═════════════
  const levelCol = lv => lv < 0.5 ? mixHex('#5dff5a', '#ffd23a', lv / 0.5) : mixHex('#ffd23a', '#ff3358', (lv - 0.5) / 0.5);
  RN.levelCol = levelCol;
  RN.difficulty = (L, t, x, y, w, level, o = {}) => {
    const on = cl01(o.on ?? 1) * (o.t0 != null ? cl01(RN.pop(t, o.t0, 3, 0.6)) : 1); if (on <= 0.003) return;
    const lv = cl01(level), col = levelCol(lv), segs = 5, gap = 8, h = 16, sw = (w - gap * (segs - 1)) / segs;
    L.save(); L.globalAlpha = on; L.translate(x, y); const k = o.t0 != null ? lp(0.8, 1, cl01(RN.pop(t, o.t0, 3, 0.5))) : 1; L.scale(k, k);
    L.font = FONT(700, 25, "grot"); L.textAlign = "center"; L.textBaseline = "alphabetic"; L.fillStyle = "#c3c0ee";
    const lab = (o.label || RN.say('difficulty')).split('').join(String.fromCharCode(8202) + String.fromCharCode(8202));
    L.fillText(lab, 0, -24);
    for (let i = 0; i < segs; i++) {
      const sx = -w / 2 + i * (sw + gap), f = cl01(lv * segs - i);
      L.fillStyle = 'rgba(70,64,140,0.45)'; L.beginPath(); rrPath(L, sx, -h / 2, sw, h, h / 2); L.fill();
      if (f > 0) { L.fillStyle = col; L.beginPath(); rrPath(L, sx, -h / 2, Math.max(h, sw * f), h, h / 2); L.fill(); L.fillStyle = 'rgba(255,255,255,0.45)'; L.fillRect(sx + 6, -h / 2 + 3, Math.max(0, sw * f - 12), 3); }
    }
    // glowing tip
    const tipX = -w / 2 + Math.min(segs - 1e-6, lv * segs) * (sw + gap) - gap * (lv * segs % 1 === 0 && lv > 0 ? 1 : 0);
    if (lv > 0.01) { const g = L.createRadialGradient(tipX, 0, 2, tipX, 0, 34); g.addColorStop(0, rgba(col, 0.8)); g.addColorStop(1, rgba(col, 0)); L.fillStyle = g; L.fillRect(tipX - 40, -40, 80, 80); }
    L.restore();
  };
  RN.pill = (L, segs, x, y, o = {}) => {
    const on = cl01(o.on ?? 1) * (o.t0 != null ? cl01(RN.pop(o.t ?? 0, o.t0, 3, 0.55) * 1.2) : 1); if (on <= 0.003) return;
    if (typeof segs === 'string') segs = [[segs, C.white]];
    const fs = o.size || 30; L.save(); L.font = FONT(800, fs);
    const ws = segs.map(s => L.measureText(s[0]).width); const tw = ws.reduce((a, b) => a + b, 0), pw = tw + fs * 1.6, ph = fs * 1.9;
    const k = o.t0 != null ? lp(0.7, 1, cl01(RN.pop(o.t ?? 0, o.t0, 3, 0.5))) : 1;
    L.globalAlpha = on; L.translate(x, y); L.scale(k, k);
    L.fillStyle = 'rgba(10,9,32,0.88)'; L.beginPath(); rrPath(L, -pw / 2, -ph / 2, pw, ph, ph / 2); L.fill();
    L.strokeStyle = 'rgba(160,150,255,0.55)'; L.lineWidth = 2.5; L.stroke();
    let cx = -tw / 2; L.textBaseline = 'middle'; L.textAlign = 'left';
    segs.forEach((s, i) => { L.fillStyle = s[1] === 'white' ? C.white : (s[1] || C.white); L.fillText(s[0], cx, 1); cx += ws[i]; });
    L.restore();
  };
  RN.countdown = (L, t, t0, x, y, o = {}) => {
    const n = o.n || 3, step = o.step || 0.7, r = o.r || 92, col = o.col || C.lime, hold = o.endHold ?? 0.6;
    if (t < t0) return n; const dt = t - t0, k = Math.floor(dt / step);
    L.save(); L.translate(x, y);
    if (k < n) {
      const u = (dt % step) / step, num = n - k, pk = RN.pop(dt - k * step, 0, 3.2, 0.45);
      L.strokeStyle = 'rgba(120,110,220,0.35)'; L.lineWidth = 12; L.beginPath(); L.arc(0, 0, r, 0, TWO); L.stroke();
      L.strokeStyle = col; L.lineWidth = 12; L.lineCap = 'round'; L.beginPath(); L.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TWO * (1 - u)); L.stroke();
      L.fillStyle = 'rgba(10,9,32,0.85)'; L.beginPath(); L.arc(0, 0, r - 12, 0, TWO); L.fill();
      L.scale(lp(1.6, 1, cl01(pk)), lp(1.6, 1, cl01(pk))); L.globalAlpha = cl01(pk * 1.5);
      L.font = FONT(900, r * 1.15); L.textAlign = 'center'; L.textBaseline = 'middle'; L.fillStyle = '#ffffff'; L.fillText(String(num), 0, r * 0.06);
      L.restore(); return num;
    }
    const de = dt - n * step; if (de < hold) { const pk = RN.pop(de, 0, 3, 0.4); L.globalAlpha = cl01(pk) * cl01((hold - de) / 0.2); L.scale(lp(0.6, 1, cl01(pk)), lp(0.6, 1, cl01(pk))); const s = o.end ?? RN.say('go'); L.font = FONT(900, r * 0.9); L.textAlign = 'center'; L.textBaseline = 'middle'; const tw = L.measureText(s).width; L.fillStyle = col; L.beginPath(); rrPath(L, -tw / 2 - 26, -r * 0.55, tw + 52, r * 1.1, 22); L.fill(); L.fillStyle = C.ink; L.fillText(s, 0, r * 0.05); }
    L.restore(); return 0;
  };
  RN.badge = (L, str, x, y, t0, o = {}) => {
    const t = o.t ?? 0; if (t < t0) return; const pk = RN.pop(t, t0, 2.8, 0.42), r = o.r || 86, col = o.col || C.lime;
    L.save(); L.translate(x, y); const s = lp(0.3, 1, cl01(pk)) + (pk > 1 ? (pk - 1) * 0.5 : 0); L.scale(s, s); L.globalAlpha = cl01(pk * 2);
    L.fillStyle = 'rgba(10,9,32,0.9)'; L.beginPath(); L.arc(0, 0, r, 0, TWO); L.fill();
    L.strokeStyle = rgba(col, 0.35); L.lineWidth = 22; L.beginPath(); L.arc(0, 0, r, 0, TWO); L.stroke();
    L.strokeStyle = col; L.lineWidth = 9; L.beginPath(); L.arc(0, 0, r, 0, TWO); L.stroke();
    L.font = FONT(900, r * 1.1); L.textAlign = 'center'; L.textBaseline = 'middle'; L.fillStyle = '#ffffff'; L.fillText(str, 0, r * 0.06);
    L.restore();
  };
  RN.slots = (L, t, spots, o = {}) => {
    const labels = o.labels || spots.map((_, i) => String(i + 1)), size = o.size || 64, dy = o.dy ?? -86;
    spots.forEach(([x, y], i) => {
      const t0 = (o.t0 ?? -1) + i * 0.08, pk = cl01(RN.pop(t, t0, 3, 0.55) * 1.1); if (pk <= 0.003) return;
      const hot = o.hot === i && t >= (o.hotT ?? -1), dim = o.dim != null && o.dim !== i && t >= (o.dimT ?? -1);
      const hk = hot ? cl01(RN.pop(t, o.hotT ?? -1, 3, 0.4)) : 0;
      L.save(); L.globalAlpha = pk * (dim ? 0.35 : 1);
      // platform
      L.strokeStyle = rgba(hot ? C.lime : '#b8b0ff', 0.55); L.lineWidth = 3; L.beginPath(); L.ellipse(x, y + 34, 58, 14, 0, 0, TWO); L.stroke();
      const g = L.createRadialGradient(x, y + 34, 2, x, y + 34, 62); g.addColorStop(0, rgba(hot ? C.lime : '#8f86ff', 0.35)); g.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = g; L.beginPath(); L.ellipse(x, y + 34, 62, 16, 0, 0, TWO); L.fill();
      // number
      const fs = size * (1 + 0.25 * hk); L.font = FONT(900, fs); L.textAlign = 'center'; L.textBaseline = 'alphabetic';
      L.fillStyle = hot ? C.lime : '#ffffff'; L.fillText(labels[i], x, y + dy - (1 - pk) * 30);
      L.restore();
    });
  };
  RN.tag = (L, str, x, y, t0, o = {}) => {
    const t = o.t ?? 0; if (t < t0) return; const pk = RN.pop(t, t0, 2.6, 0.38);
    const fs = o.size || 40, col = o.col || C.lime, rot = (o.rot ?? -6) * DEG;
    L.save(); L.translate(x, y); L.rotate(rot + (1 - cl01(pk)) * 0.4); const s = lp(0.2, 1, cl01(pk)) + Math.max(0, pk - 1) * 0.6; L.scale(s, s); L.globalAlpha = cl01(pk * 2);
    L.font = FONT(900, fs); const tw = L.measureText(str).width, pw = tw + fs * 1.0, ph = fs * 1.55;
    L.fillStyle = 'rgba(0,0,0,0.35)'; L.beginPath(); rrPath(L, -pw / 2 + 5, -ph + 7, pw, ph, 12); L.fill();
    L.fillStyle = col; L.beginPath(); rrPath(L, -pw / 2, -ph, pw, ph, 12); L.fill();
    if ((o.tail ?? 'down') === 'down') { L.beginPath(); L.moveTo(-16, -2); L.lineTo(16, -2); L.lineTo(0, 22); L.closePath(); L.fill(); }
    L.fillStyle = C.ink; L.textAlign = 'center'; L.textBaseline = 'middle'; L.fillText(str, 0, -ph / 2 + fs * 0.05);
    L.restore();
  };
  RN.burst = (L, x, y, dt, o = {}) => {
    if (dt < 0 || dt > 0.9) return; const col = o.col || C.lime, n = o.n || 16, R = o.r || 220, u = dt / 0.9;
    L.save(); L.globalAlpha = 1 - u;
    L.strokeStyle = col; L.lineWidth = 14 * (1 - u); L.beginPath(); L.arc(x, y, R * RN.ease(Math.min(1, u * 1.6)), 0, TWO); L.stroke();
    L.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = i / n * TWO + hs(i + (o.seed || 0)) * 0.3, r0 = R * 0.3 + R * 0.8 * RN.ease(Math.min(1, u * 1.4)), r1 = r0 + 70 * (1 - u); L.strokeStyle = i % 3 ? col : '#ffffff'; L.lineWidth = 9 * (1 - u * 0.6); L.beginPath(); L.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); L.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); L.stroke(); }
    L.restore();
  };
  RN.timerBar = (L, t, t0, t1, x, y, w, o = {}) => {
    if (t < t0 - 0.2) return; const u = cl01((t - t0) / (t1 - t0)), col = o.col || mixHex(C.lime, C.red, u);
    L.save(); L.globalAlpha = cl01((t - t0 + 0.2) / 0.2);
    L.fillStyle = 'rgba(70,64,140,0.45)'; L.beginPath(); rrPath(L, x - w / 2, y - 5, w, 10, 5); L.fill();
    L.fillStyle = col; L.beginPath(); rrPath(L, x - w / 2, y - 5, Math.max(10, w * (1 - u)), 10, 5); L.fill();
    L.restore();
  };

  // ═════════════ captions ═════════════
  RN.capEm = RN.capEm || {}; RN.capNoEm = RN.capNoEm || {}; RN.capBreak = RN.capBreak || {};
  const CAPC = RN.capStyle = Object.assign({ size: 64, maxW: 880, y1: 262, y2: [232, 312], col: '#e6e4ff', strong: '#ffffff', plate: C.lime, plateInk: C.ink, lead: 0.12 }, RN.capStyle || {});
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  const mc = mk(4, 4).getContext('2d');
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || RN.capBreak[i]) { clauses.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) clauses.push(cur);
    const chunks = [];
    for (const cl of clauses) { const n = cl.length; if (n <= 6) { chunks.push(cl); continue; } const k = Math.ceil(n / 6), sz = Math.ceil(n / k); for (let s = 0; s < n; s += sz) chunks.push(cl.slice(s, s + sz)); }
    const out = [];
    chunks.forEach((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      const show = Math.max(segStart, ws[i0].s - CAPC.lead);
      let em = ix.filter(i => RN.capEm[i]);
      if (!em.length && !RN.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show, em, seg: sg });
    });
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.0; });
    out.forEach(p => {
      let fs = CAPC.size; mc.font = FONT(800, fs); const sp = mc.measureText(' ').width;
      const wd = p.ix.map(i => mc.measureText(cleanCap(ws[i].w)).width + (p.em.includes(i) ? fs * 0.5 : 0));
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
  RN.phrases = () => (PH || (PH = buildPhrases()));
  RN.capHide = RN.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  RN.capBottom = t => { const p = RN.phrases().find(q => t >= q.show && t < q.end); if (!p) return 160; return (p.lines.length === 1 ? CAPC.y1 : CAPC.y2[1]) + p.fs * 0.45; };
  RN.captions = (K, t) => {
    if (RN.capHide(t)) return;
    const ph = RN.phrases(), ws = WORDS;
    const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, outK = cl01((p.end - t) / 0.1);
    const ys = p.lines.length === 1 ? [CAPC.y1] : CAPC.y2;
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.textBaseline = 'middle'; K.textAlign = 'left';
    p.lines.forEach((Ln, li) => {
      const items = Ln.map(i => ({ i, s: cleanCap(ws[i].w), em: p.em.includes(i) }));
      const wds = items.map(it => { K.font = FONT(it.em ? 800 : 600, fs); return K.measureText(it.s).width + (it.em ? fs * 0.5 : 0); });
      K.font = FONT(600, fs); const sp = K.measureText(' ').width;
      const tw = wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1);
      let x = 540 - tw / 2;
      items.forEach((it, k) => {
        const ta = Math.max(p.show, ws[it.i].s - CAPC.lead);
        const a = cl01((t - ta) / 0.08) * outK;
        if (a > 0.003) {
          const pk = ta <= 0.001 ? 1 : cl01(RN.pop(t, ta, 3.4, 0.5)), sc = lp(0.86, 1, pk), y = ys[li] + (1 - pk) * 10;
          K.save(); K.globalAlpha = a; K.translate(x + wds[k] / 2, y); K.scale(sc, sc);
          if (it.em) {
            const pw = wds[k], ph2 = fs * 1.16;
            K.fillStyle = CAPC.plate; K.beginPath(); rrPath(K, -pw / 2, -ph2 / 2, pw, ph2, fs * 0.2); K.fill();
            K.font = FONT(800, fs); K.fillStyle = CAPC.plateInk; K.textAlign = 'center'; K.fillText(it.s, 0, fs * 0.04);
          } else {
            K.font = FONT(600, fs); K.textAlign = 'center';
            K.shadowColor = 'rgba(0,0,0,0.6)'; K.shadowBlur = 14; K.fillStyle = CAPC.col; K.fillText(it.s, 0, 0);
          }
          K.restore();
        }
        x += wds[k] + sp;
      });
    });
    K.restore();
  };
})();
