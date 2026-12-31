/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ pueblo_kit.js · format "acertijo-pueblo" · LOGIC RIDDLE IN A VILLAGE SQUARE kit (window.AP) ═══════════════════════
// A sunny cartoon village square (pastel houses, terracotta roofs, a clock tower with a patina dome, bunting, pigeons) with a two-tier
// stone fountain in the middle. Two original characters stand behind it; clay jugs sit on the rim. Over it a game HUD: numbered rule
// chips at the top, a gauge per container ("2 / 7 L"), a "Steps" counter, a think countdown, cards and stamps. Pure function of t.
// Nothing here knows the reel's riddle: you give capacities and moves, the kit animates them.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => AP.stage(K, t, { cam, mid: (L, t) => {...}, hud: (K, t) => {...} }, (L, t) => {...}) };
//    Draw order: sky → clouds → town (houses, tower, bunting, pigeons) → o.mid(L, t) (characters, BEHIND the fountain) → fountain water,
//    pillar and streams → fountain front wall → fn(L, t) (jugs, gauges, things ON the rim / in front) → o.dim overlay → o.hud(K, t)
//    (screen space) → captions. reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { cam: {cx, cy, z} (world point shown at screen (540, 1000); default AP.WIDE = 540, 1030, 1.1), sky: 'day'|'tarde', fountain: true,
//               dim: 0..1 (darkens the world for a "think" pause), captions: true, puzzle: P (its streams are drawn by the fountain) }
//    World layout (cam at identity = screen): horizon / house fronts end at y 1010 · fountain centre (540, 1150), rim front y 1240,
//    front wall y 1240-1350 (gauges live there) · characters' feet hidden behind the basin, use y 1218 · steps panel at SCREEN y 1580.
//
// ── CAMERA ── AP.shot(t, [[t0, {cx, cy, z}], ...]) glides 0.55 s into each key (holds in between, with a slow drift) ·
//    AP.kick(t, [t0, ...], amp) a short zoom bump on big moments (add to z) · AP.WIDE / AP.RIM / AP.JUGS / AP.TOP presets.
//
// ── THE RIDDLE ENGINE ── P = AP.puzzle({ caps: [7, 3], start: [0, 0], steps: [[t, 'fill', a], [t, 'pour', a, b], [t, 'empty', a]],
//                                         dur: 0.95, xs: [370, 700], kinds: ['jug', 'jug'], sfx: true })
//    Levels flow sequentially (a pour moves min(level a, room in b)). P.at(t) → { lv: [floats], n: steps counted so far, act: {op, a, b, p}
//    | null, last: label of the latest step }. P.label(k) → "ENCHE 7" / "7 → 3" / "ESVAZIA 3" in the reel's language. P.steps (resolved).
//    AP.jugs(L, t, P, o)   draws every container with its move (lift, tilt, pour stream into the other, dump into the basin, filled by an
//                          arcing stream from the fountain bowl) and its gauge on the wall. o: { gauges: true, hot: [i] | t => [i],
//                          hide: { i: [t0, t1] } (gauge shows "?"), hop: [[i, t0], ...] (a jug jumps on a word), y: 1238, xs, labels }. Returns the jugs' handle points.
//    AP.jug(L, x, y, h, o) one clay jug, base centre at x, y, height h. o: { label, rot (deg, around the base), col, kind: 'jug'|'glass'|'bucket',
//                          level 0..1 (shown in 'glass'), hot }   AP.gauge(L, x, y, lv, cap, o) the dark level chip (o.hidden → "?", o.hot)
//
// ── CHARACTERS (original, flat, outlined) ── feet at x, y; ~560 px tall at s = 1. Pass t for blinks / idle.
//    AP.kid(L, x, y, s, st)   girl with two hair puffs, mustard shirt, teal overalls.
//    AP.elder(L, x, y, s, st) old man with a flat cap, white moustache, round glasses, olive vest; st.watch: true holds a pocket watch.
//    st: { t, mood: 'smile'|'grin'|'think'|'wow'|'sad'|'worry'|'proud'|'sleepy', look: [x, y] (-1..1), talk: 0..1 (mouth open),
//          pose: 'idle'|'wave'|'cheer'|'think'|'hips'|'shrug'|'point', point: [x, y] (world target for 'point'),
//          handL / handR: [x, y] world targets (override, e.g. a jug handle from AP.jugs), flip, bob }
//    AP.talk(t, i0, i1) mouth from the voice clock (words i0..i1 only) · AP.bubble(L, x, y, txt, o) speech bubble ('...', '?', '!' or words)
//    AP.cat(L, x, y, s, t) a ginger cat asleep on the cobbles (tail swish, z's) · AP.pigeon(L, x, y, s, t, seed)
//
// ── HUD (screen space, draw in o.hud) ── dark navy chips, mono type, mint numbers.
//    AP.rules(K, t, rules, o)  numbered chips in two columns, y 150 / 216. rules: [{ t0, txt, wide }] (wide spans both columns) where txt may be an array of parts
//                              [{ s, t0 }] that light one by one. o: { hot: index (mint border), dim: t => bool }.
//    AP.steps(K, t, n, o)      the "Steps" panel (rolling number, "+1" on change). o: { y: 1580, chip: 'text', t0 (pop in) } · AP.stepsAuto(K, t, P, o) wires it to a puzzle
//    AP.headline(K, t, t0, t1, title, sub, o)   centred card (coral title + mono sub). o: { y: 480, size, col }
//    AP.known(K, t, t0, t1, title, items, question, o)   "what you know" card with numbered lines and a yellow question.
//    AP.think(K, t, t0, secs, o)  countdown ring (secs → 1) + "think, you can pause" pill. o: { x, y, label }
//    AP.badge(K, t, t0, txt, o)   rotated mint stamp that slams in (o.t1 hides it). AP.chip(K, x, y, txt, o) pill (o.col, o.fg, o.size)
//    AP.meter(K, x, y, label, v, o)  "PATIENCE ▮▮▮▮" pill, v 0..1 (green → red). AP.history(K, t, P, o) row of the moves done so far.
//    AP.card(K, x, y, w, h, o) bare navy card (centred) · AP.mono(K, str, x, y, size, col, o) · AP.T(key) HUD word in the reel's language.
//
// ── CAPTIONS ── automatic (stage o.captions !== false): words appear as spoken on a navy plate at screen y ≈ 330, key word in mint.
//    AP.capEm = { wordIdx: true } · AP.capNoEm = { firstWordIdx: true } · AP.capBreak = { wordIdx: true } · AP.capHide = t => bool ·
//    AP.capStyle = { y, size, maxW }. Phrases never cross a scene cut.
//
// ── TIME ── AP.pop(t, t0) spring 0 → 1 · AP.ease(t, t0, dur) 0..1 smooth · AP.win(t, t0, t1, fin, fout) · AP.roll(t, t0, a, b, dur)
// ── PALETTE ── AP.C = { navy, navy2, mint, coral, yellow, water, waterD, clay, clayD, cream, ink, stone, white }
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const AP = window.AP = {};
  const SW = 1080, SH = 1920, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, k) => a + (b - a) * k;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  const smooth = k => { k = cl(k); return k * k * (3 - 2 * k); };
  const ioc = k => { k = cl(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const spr = (dt, f = 2.4, z = 0.4) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  AP.mix = mix; AP.rgba = rgba; AP.hash = hs; AP.noise = nz; AP.clamp = cl; AP.lerp = lp;
  AP.pop = (t, t0, f = 2.6, z = 0.42) => spr(t - t0, f, z);
  AP.ease = (t, t0, dur = 0.5) => ioc((t - t0) / dur);
  AP.win = (t, t0, t1, fin = 0.25, fout = 0.25) => Math.min(smooth((t - t0) / fin), t1 == null ? 1 : smooth((t1 - t) / fout));
  AP.roll = (t, t0, a, b, dur = 0.6) => lp(a, b, 1 - Math.pow(1 - cl((t - t0) / dur), 3));

  const C = AP.C = { navy: '#141c2e', navy2: '#222d45', mint: '#43e3a4', coral: '#ff6f86', yellow: '#ffd25a', water: '#7fd0f4', waterD: '#3fa3d6',
    clay: '#c8693b', clayD: '#93441f', cream: '#f6ead2', ink: '#3a2a24', stone: '#d9d1c4', white: '#f7f8fb', sky: '#5fb3ea' };
  const OUT = C.ink, LW = 4.5;
  const FIG = '"Figtree", "Fallback", sans-serif', MONO = '"JetBrains Mono", "Fallback", monospace', NUN = '"Nunito", "Fallback", sans-serif';

  // ── fonts: wait for the faces before the first frame ──
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__ap) {
      const wrapped = function (k, src) {
        if (k === '__apfonts') return Promise.all(['800 100px Figtree', '900 100px Figtree', '600 100px Figtree', '700 100px "JetBrains Mono"', '500 100px "JetBrains Mono"',
          '800 100px "JetBrains Mono"', '900 100px Nunito', '800 100px Nunito'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__ap = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__apfonts')) ASSETS.push(['__apfonts', '']);
  } catch (e) { console.warn('pueblo_kit fonts: ' + e.message); }

  // ── language ──
  const L10N = {
    pt: { steps: 'Passos', think: 'Pense · pode pausar', fill: 'ENCHE', empty: 'ESVAZIA', min: 'MÍNIMO', known: 'O QUE VOCÊ SABE', patience: 'PACIÊNCIA', bakery: 'PADARIA', best: 'RECORDE', L: 'L' },
    es: { steps: 'Pasos', think: 'Piensa · puedes pausar', fill: 'LLENA', empty: 'VACÍA', min: 'MÍNIMO', known: 'LO QUE SABES', patience: 'PACIENCIA', bakery: 'PANADERÍA', best: 'RÉCORD', L: 'L' },
    en: { steps: 'Steps', think: 'Think · you can pause', fill: 'FILL', empty: 'EMPTY', min: 'MINIMUM', known: 'WHAT YOU KNOW', patience: 'PATIENCE', bakery: 'BAKERY', best: 'BEST', L: 'L' },
  };
  const lang = () => { const l = (typeof REEL !== 'undefined' && REEL && REEL.language) || 'pt'; return L10N[l.slice(0, 2)] ? l.slice(0, 2) : 'en'; };
  AP.T = k => { const u = (typeof REEL !== 'undefined' && REEL && REEL.ui && REEL.ui[k]); return u || L10N[lang()][k] || L10N.en[k] || k; };

  // ── drawing helpers ──
  function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); }
  function fillStroke(c, fill, stroke = OUT, lw = LW) { if (fill) { c.fillStyle = fill; c.fill(); } if (stroke && lw) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }
  function vgrad(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function hgrad(c, x0, x1, a, b) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function txt(c, s, x, y, o = {}) {
    c.save(); c.font = `${o.italic ? 'italic ' : ''}${o.weight || 800} ${o.size || 40}px ${o.font || FIG}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
    if ('letterSpacing' in c) c.letterSpacing = (o.ls || 0) + 'px';
    if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.slw || 8; c.lineJoin = 'round'; c.strokeText(s, x, y); }
    c.fillStyle = o.color || '#fff'; c.fillText(s, x, y); c.restore();
  }
  function tw(c, s, size, weight = 800, font = FIG, ls = 0) { c.save(); c.font = `${weight} ${size}px ${font}`; if ('letterSpacing' in c) c.letterSpacing = ls + 'px'; const w = c.measureText(s).width; c.restore(); return w; }
  AP.rr = rr; AP.ell = ell; AP.text = txt; AP.measure = tw;
  AP.mono = (K, s, x, y, size = 26, col = '#e8ecf5', o = {}) => txt(K, s, x, y, Object.assign({ font: MONO, weight: 700, size, color: col, ls: 1 }, o));
  AP.fit = (K, s, max, width, weight = 800, font = FIG) => Math.max(12, Math.min(max, Math.floor(max * width / Math.max(1, tw(K, s, max, weight, font)))));

  // ═════════════ static caches (sky, town, fountain front) at 1.25× for camera zooms ═════════════
  const RS = 1.25;
  const cache = {};
  function getCache(key, w, h, draw) { if (cache[key]) return cache[key]; const c = mk(Math.round(w * RS), Math.round(h * RS)); const x = c.getContext('2d'); x.scale(RS, RS); draw(x); return (cache[key] = c); }

  function skyDraw(c, kind) {
    const tarde = kind === 'tarde';
    c.fillStyle = vgrad(c, 0, 1010, tarde ? '#6f9fe0' : '#4fa8e8', tarde ? '#ffd9a8' : '#c9ecfb'); c.fillRect(-200, -200, SW + 400, 1260);
    const sx = tarde ? 820 : 210, sy = tarde ? 760 : 300;
    const g = c.createRadialGradient(sx, sy, 10, sx, sy, 380); g.addColorStop(0, tarde ? 'rgba(255,214,150,0.95)' : 'rgba(255,253,225,0.95)'); g.addColorStop(0.25, tarde ? 'rgba(255,190,120,0.45)' : 'rgba(255,250,210,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-200, -200, SW + 400, 1260);
    ell(c, sx, sy, 62, 62); c.fillStyle = tarde ? '#ffe2a8' : '#fffbe0'; c.fill();
  }
  function cloud(c, x, y, s, a = 1) {
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
    const blobs = [[-70, 6, 42], [-28, -18, 52], [26, -26, 58], [76, -4, 44], [104, 12, 30], [-104, 16, 28]];
    c.fillStyle = '#d7ecf8'; c.beginPath(); for (const [bx, by, r] of blobs) { c.moveTo(bx + r, by + 8); c.arc(bx, by + 8, r, 0, TAU); } c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); for (const [bx, by, r] of blobs) { c.moveTo(bx + r, by); c.arc(bx, by, r, 0, TAU); } c.fill();
    c.fillStyle = '#d7ecf8'; rr(c, -130, 20, 260, 26, 13); c.fill();
    c.restore();
  }
  // ── town pieces ──
  function roofTiles(c, x, y, w, h, col) {   // a terracotta roof: slab with tile rows (front view, slight slope)
    c.save();
    c.beginPath(); c.moveTo(x - 14, y + h); c.lineTo(x + 18, y); c.lineTo(x + w - 18, y); c.lineTo(x + w + 14, y + h); c.closePath();
    fillStroke(c, vgrad(c, y, y + h, mix(col, '#ffffff', 0.12), mix(col, '#000000', 0.12)), OUT, 3.5);
    c.clip();
    c.strokeStyle = rgba(mix(col, '#000000', 0.45), 0.5); c.lineWidth = 2.5;
    for (let ry = y + 12; ry < y + h; ry += 14) { c.beginPath(); for (let rx = x - 20; rx < x + w + 20; rx += 22) { c.moveTo(rx, ry); c.quadraticCurveTo(rx + 11, ry + 9, rx + 22, ry); } c.stroke(); }
    c.restore();
  }
  function windowBox(c, x, y, w, h, shut, flowers, seed) {   // window centred at x, top y, with shutters and an optional flower box
    rr(c, x - w / 2, y, w, h, 6); fillStroke(c, vgrad(c, y, y + h, '#2f4a63', '#4f7896'), OUT, 3.5);
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y + h - 4); c.moveTo(x - w / 2 + 4, y + h * 0.45); c.lineTo(x + w / 2 - 4, y + h * 0.45); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(x - w / 2 + 6, y + 6); c.lineTo(x - 6, y + 6); c.lineTo(x - w / 2 + 6, y + h * 0.4); c.fill();
    if (shut) for (const sd of [-1, 1]) {
      const sx = sd < 0 ? x - w / 2 - w * 0.42 : x + w / 2;
      rr(c, sx, y - 2, w * 0.42, h + 4, 4); fillStroke(c, shut, OUT, 3);
      c.strokeStyle = rgba(mix(shut, '#000000', 0.5), 0.45); c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(sx + 5, y + k * (h / 6)); c.lineTo(sx + w * 0.42 - 5, y + k * (h / 6)); c.stroke(); }
    }
    if (flowers) {
      rr(c, x - w / 2 - 8, y + h - 4, w + 16, 18, 4); fillStroke(c, '#a5552e', OUT, 3);
      for (let k = 0; k < 7; k++) { const fx = x - w / 2 - 2 + k * (w + 4) / 6, fy = y + h - 10 - hs(seed + k) * 8; ell(c, fx, fy + 6, 9, 7); c.fillStyle = '#4f9a4a'; c.fill(); ell(c, fx, fy, 6.5, 6.5); c.fillStyle = [flowers, '#ffffff', flowers, '#ffd25a'][k % 4]; c.fill(); }
    }
  }
  function house(c, x, w, top, wall, roof, shut, o = {}) {   // a house from x to x + w, front wall top at `top`, base at 1010
    const base = 1012;
    c.fillStyle = vgrad(c, top, base, mix(wall, '#ffffff', 0.08), mix(wall, '#000000', 0.06)); c.strokeStyle = OUT; c.lineWidth = 3.5;
    c.beginPath(); c.rect(x, top, w, base - top); c.fill(); c.stroke();
    c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(x + w - 16, top, 16, base - top);   // corner shade
    // plaster texture
    for (let k = 0; k < 18; k++) { const px = x + 10 + hs(k * 3.1 + x) * (w - 20), py = top + 20 + hs(k * 7.7 + x) * (base - top - 40); ell(c, px, py, 10 + hs(k) * 14, 5 + hs(k + 1) * 6); c.fillStyle = 'rgba(120,90,60,0.05)'; c.fill(); }
    roofTiles(c, x - 6, top - (o.roofH || 46), w + 12, o.roofH || 46, roof);
    // cornice
    rr(c, x - 8, top - 4, w + 16, 12, 3); fillStroke(c, mix(wall, '#ffffff', 0.35), OUT, 3);
    (o.windows || []).forEach(([wx, wy, ww, wh, fl], k) => windowBox(c, x + wx, wy, ww, wh, shut, fl, x + k * 9));
    if (o.door) { const [dx, dw, dh, dcol] = o.door; c.beginPath(); c.moveTo(x + dx - dw / 2, base); c.lineTo(x + dx - dw / 2, base - dh + dw / 2); c.arc(x + dx, base - dh + dw / 2, dw / 2, Math.PI, 0); c.lineTo(x + dx + dw / 2, base); c.closePath(); fillStroke(c, vgrad(c, base - dh, base, mix(dcol, '#ffffff', 0.1), mix(dcol, '#000000', 0.2)), OUT, 3.5); c.strokeStyle = rgba('#000000', 0.25); c.lineWidth = 2; c.beginPath(); c.moveTo(x + dx, base - dh + 8); c.lineTo(x + dx, base); c.stroke(); ell(c, x + dx + dw * 0.28, base - dh * 0.45, 4, 4); c.fillStyle = '#e6c25a'; c.fill(); }
  }
  function awning(c, x, y, w, h, a, b) {   // striped shop awning, scalloped edge
    const n = Math.round(w / 34);
    for (let k = 0; k < n; k++) { const x0 = x + k * w / n, x1 = x + (k + 1) * w / n; c.beginPath(); c.moveTo(x0 + 6, y); c.lineTo(x1 + 6, y); c.lineTo(x1, y + h); c.arc((x0 + x1) / 2, y + h, (x1 - x0) / 2, 0, Math.PI); c.closePath(); c.fillStyle = k % 2 ? a : b; c.fill(); }
    c.strokeStyle = OUT; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x + 6, y); c.lineTo(x + w + 6, y); c.lineTo(x + w, y + h); for (let k = n - 1; k >= 0; k--) { const x0 = x + k * w / n, x1 = x + (k + 1) * w / n; c.arc((x0 + x1) / 2, y + h, (x1 - x0) / 2, 0, Math.PI); } c.closePath(); c.stroke();
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x, y + h + 10, w, 10);
  }
  function tower(c) {   // clock tower with a patina dome; clock face centre (800, 470)
    const x0 = 712, x1 = 888;
    c.fillStyle = vgrad(c, 300, 1012, '#efd9a8', '#d8bf87'); c.strokeStyle = OUT; c.lineWidth = 3.5; c.beginPath(); c.rect(x0, 330, x1 - x0, 682); c.fill(); c.stroke();
    c.fillStyle = 'rgba(0,0,0,0.07)'; c.fillRect(x1 - 18, 330, 18, 682);
    for (let ry = 360; ry < 1000; ry += 34) { c.strokeStyle = 'rgba(140,100,50,0.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 4, ry); c.lineTo(x1 - 4, ry); c.stroke(); for (let rx = x0 + ((ry / 34) % 2 ? 22 : 44); rx < x1; rx += 44) { c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx, ry + 34); c.stroke(); } }
    // belfry
    rr(c, x0 - 10, 318, x1 - x0 + 20, 22, 4); fillStroke(c, '#f6e6c0', OUT, 3.5);
    c.beginPath(); c.moveTo(758, 412); c.lineTo(758, 372); c.arc(800, 372, 42, Math.PI, 0); c.lineTo(842, 412); c.closePath(); fillStroke(c, '#3b2c2a', OUT, 3.5);
    // dome
    c.beginPath(); c.moveTo(x0 - 6, 320); c.bezierCurveTo(x0 - 4, 230, 770, 196, 800, 192); c.bezierCurveTo(830, 196, x1 + 4, 230, x1 + 6, 320); c.closePath();
    fillStroke(c, hgrad(c, x0, x1, '#7cc9b0', '#3f9580'), OUT, 3.5);
    c.strokeStyle = 'rgba(20,70,60,0.35)'; c.lineWidth = 2.5; for (const k of [-0.55, -0.2, 0.2, 0.55]) { c.beginPath(); c.moveTo(800 + k * 94, 318); c.quadraticCurveTo(800 + k * 70, 230, 800, 194); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + 16, 300); c.quadraticCurveTo(x0 + 20, 240, 776, 208); c.stroke();
    ell(c, 800, 186, 12, 12); fillStroke(c, '#e7c04e', OUT, 3);
    c.strokeStyle = OUT; c.lineWidth = 4; c.beginPath(); c.moveTo(800, 174); c.lineTo(800, 128); c.stroke();
    // clock rim
    ell(c, 800, 500, 62, 62); fillStroke(c, '#f6e6c0', OUT, 4); ell(c, 800, 500, 50, 50); fillStroke(c, '#fffaf0', OUT, 3);
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12; c.strokeStyle = OUT; c.lineWidth = k % 3 ? 2 : 4; c.beginPath(); c.moveTo(800 + Math.cos(a) * 42, 500 + Math.sin(a) * 42); c.lineTo(800 + Math.cos(a) * 48, 500 + Math.sin(a) * 48); c.stroke(); }
    // windows and door
    windowBox(c, 800, 640, 44, 74, null, null, 3);
    c.beginPath(); c.moveTo(770, 1012); c.lineTo(770, 900); c.arc(800, 900, 30, Math.PI, 0); c.lineTo(830, 1012); c.closePath(); fillStroke(c, '#6b4128', OUT, 3.5);
  }
  function tree(c, x, y, s, col) {   // round olive tree
    c.strokeStyle = OUT; c.lineWidth = 3.5; c.fillStyle = '#7a5434'; c.beginPath(); c.moveTo(x - 7 * s, y); c.lineTo(x - 4 * s, y - 60 * s); c.lineTo(x + 5 * s, y - 60 * s); c.lineTo(x + 8 * s, y); c.closePath(); c.fill(); c.stroke();
    const bl = [[-30, -80, 38], [10, -100, 44], [38, -72, 34], [-6, -64, 36]];
    c.beginPath(); for (const [bx, by, r] of bl) { c.moveTo(x + (bx + r) * s, y + by * s); c.arc(x + bx * s, y + by * s, r * s, 0, TAU); } fillStroke(c, col, OUT, 3.5);
    c.beginPath(); for (const [bx, by, r] of bl) { c.moveTo(x + (bx + r * 0.6) * s, y + (by - r * 0.25) * s); c.arc(x + (bx - r * 0.1) * s, y + (by - r * 0.25) * s, r * 0.55 * s, 0, TAU); } c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
  }
  function cypress(c, x, y, h) { c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + h * 0.22, y - h * 0.6, x + h * 0.16, y - h * 0.05, x, y); c.bezierCurveTo(x - h * 0.16, y - h * 0.05, x - h * 0.22, y - h * 0.6, x, y - h); fillStroke(c, '#4f8a55', OUT, 3); }
  function cart(c, x, y) {   // flower cart in front of the bakery
    c.strokeStyle = OUT; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 150, y - 60); c.lineTo(x + 220, y - 30); c.stroke();
    rr(c, x, y - 110, 160, 60, 6); fillStroke(c, vgrad(c, y - 110, y - 50, '#a8703f', '#7f5129'), OUT, 3.5);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + 4, y - 110 + k * 15); c.lineTo(x + 156, y - 110 + k * 15); c.stroke(); }
    for (let k = 0; k < 4; k++) { const px = x + 24 + k * 38; rr(c, px - 15, y - 140, 30, 32, 5); fillStroke(c, '#c8693b', OUT, 3); for (let f = 0; f < 3; f++) { ell(c, px - 9 + f * 9, y - 148 - hs(k * 3 + f) * 8, 8, 8); c.fillStyle = ['#ff6f86', '#ffd25a', '#ffffff', '#b07cff'][(k + f) % 4]; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); } }
    for (const wx of [x + 34, x + 126]) { ell(c, wx, y - 40, 34, 34); fillStroke(c, '#8a5a31', OUT, 4); ell(c, wx, y - 40, 7, 7); c.fillStyle = OUT; c.fill(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); c.moveTo(wx, y - 40); c.lineTo(wx + Math.cos(a) * 30, y - 40 + Math.sin(a) * 30); c.stroke(); } }
  }
  function cobbles(c) {   // the plaza: perspective rows of rounded stones from y 1010 to 1920+
    c.fillStyle = '#b39a76'; c.fillRect(-200, 1008, SW + 400, 1100);
    let y = 1010, row = 0;
    while (y < 2120) {
      const h = 13 + (y - 1010) * 0.052, w = h * 2.15, off = (row % 2) * w * 0.5;
      for (let x = -220 - off; x < SW + 220; x += w) {
        const k = hs(row * 91.3 + Math.floor(x / w) * 7.7);
        const col = mix('#e6d3ae', '#cdb48b', k);
        rr(c, x + 2.5, y + 2, w - 5, h - 4, h * 0.32); c.fillStyle = col; c.fill();
        rr(c, x + 5, y + 3, w - 12, h * 0.38, h * 0.2); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
        rr(c, x + 2.5, y + h * 0.66, w - 5, h * 0.3, h * 0.2); c.fillStyle = 'rgba(110,80,50,0.16)'; c.fill();
      }
      y += h; row++;
    }
    const g = c.createLinearGradient(0, 1010, 0, 1100); g.addColorStop(0, 'rgba(90,70,50,0.25)'); g.addColorStop(1, 'rgba(90,70,50,0)'); c.fillStyle = g; c.fillRect(-200, 1010, SW + 400, 90);
  }
  function townDraw(c) {
    // far hills
    c.fillStyle = '#b8dcc0'; c.beginPath(); c.moveTo(-200, 1012); c.lineTo(-200, 900); c.quadraticCurveTo(200, 830, 520, 900); c.quadraticCurveTo(820, 840, 1280, 880); c.lineTo(1280, 1012); c.fill();
    c.fillStyle = '#93c79c'; c.beginPath(); c.moveTo(-200, 1012); c.lineTo(-200, 950); c.quadraticCurveTo(300, 905, 640, 955); c.quadraticCurveTo(900, 920, 1280, 945); c.lineTo(1280, 1012); c.fill();
    for (const [x, h] of [[452, 120], [480, 90], [655, 110], [960, 100], [990, 130]]) cypress(c, x, 985, h);
    tree(c, 600, 990, 1.0, '#7fae5c');
    // houses (back to front)
    house(c, 268, 250, 560, '#fbf6ec', '#c25f3b', '#4b86c7', { windows: [[62, 600, 64, 86, '#ff6f86'], [188, 600, 64, 86, '#ff6f86'], [62, 760, 64, 86], [188, 770, 64, 86, null]], door: [188, 70, 150, '#3f6f9e'] });
    house(c, 505, 210, 700, '#f6d4cf', '#b8553a', '#6f9c5b', { windows: [[64, 760, 58, 80, '#ffd25a'], [150, 760, 58, 80, '#ffd25a']], door: [105, 90, 170, '#7a4a2b'], roofH: 40 });
    house(c, 870, 260, 600, '#bfe0ef', '#c96841', '#f1c24c', { windows: [[70, 650, 62, 86, '#ff6f86'], [180, 650, 62, 86, null], [70, 820, 62, 86, '#ffffff']], door: [175, 76, 160, '#a5552e'] });
    tower(c);
    house(c, -30, 312, 590, '#f2c56b', '#bf5a36', '#3f8a5f', { windows: [[90, 640, 66, 90, '#ff6f86'], [230, 640, 66, 90, '#ffffff']], door: [250, 80, 150, '#6b4128'] });
    // bakery front
    awning(c, -20, 820, 290, 52, '#3f8a5f', '#f6ead2');
    rr(c, 30, 892, 170, 112, 6); fillStroke(c, vgrad(c, 892, 1004, '#4f7896', '#2f4a63'), OUT, 3.5);
    for (let k = 0; k < 3; k++) { ell(c, 70 + k * 46, 980, 18, 10); fillStroke(c, '#d99a4e', OUT, 2.5); }
    rr(c, 20, 760, 220, 50, 10); fillStroke(c, '#f6ead2', OUT, 3.5);
    txt(c, AP.T('bakery'), 130, 786, { size: 30, weight: 900, color: '#8a3f22', font: NUN, ls: 2 });
    cart(c, 70, 1060);
    // lamp post
    c.strokeStyle = '#2d3138'; c.lineWidth = 8; c.beginPath(); c.moveTo(1010, 1090); c.lineTo(1010, 830); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(1010, 840); c.quadraticCurveTo(1010, 806, 976, 806); c.stroke();
    rr(c, 960, 806, 32, 44, 6); fillStroke(c, '#fff4c4', '#2d3138', 4); rr(c, 996, 1082, 28, 16, 3); c.fillStyle = '#2d3138'; c.fill();
    cobbles(c);
  }
  // ═════════════ fountain (centre 540, 1150) ═════════════
  const FX = 540, FY = 1150, FRX = 405, FRY = 92;
  function fountainFront(c) {   // the front wall + rim (cached), drawn over the characters' legs and under the jugs
    // wall face
    c.beginPath(); c.moveTo(FX - FRX, FY); c.lineTo(FX - FRX, FY + 105); c.ellipse(FX, FY + 105, FRX, FRY, 0, Math.PI, 0, true); c.lineTo(FX + FRX, FY); c.ellipse(FX, FY, FRX, FRY, 0, 0, Math.PI, false); c.closePath();
    fillStroke(c, hgrad(c, FX - FRX, FX + FRX, '#cfc5b5', '#bdb2a1'), OUT, LW);
    c.save(); c.clip(); const g = c.createLinearGradient(0, FY, 0, FY + 200); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(60,40,20,0.18)'); c.fillStyle = g; c.fillRect(FX - FRX, FY, 2 * FRX, 220);
    // stone blocks
    c.strokeStyle = 'rgba(80,60,40,0.28)'; c.lineWidth = 2.5;
    for (let k = -6; k <= 6; k++) { const a = Math.PI / 2 - k * 0.24, x = FX + Math.cos(a) * FRX, yy = FY + Math.sin(a) * FRY; c.beginPath(); c.moveTo(x, yy + 8); c.lineTo(x, yy + 103); c.stroke(); }
    c.beginPath(); c.ellipse(FX, FY + 55, FRX, FRY, 0, 0, Math.PI); c.stroke();
    c.restore();
    // rim top (front half of the ring)
    c.beginPath(); c.ellipse(FX, FY, FRX, FRY, 0, 0, Math.PI, false); c.ellipse(FX, FY - 2, FRX - 30, FRY - 22, 0, Math.PI, 0, true); c.closePath();
    fillStroke(c, '#ece6da', OUT, LW);
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4; c.beginPath(); c.ellipse(FX, FY - 3, FRX - 16, FRY - 12, 0, 0.15, Math.PI - 0.15); c.stroke();
  }
  function fountainBack(c) {   // back half of the rim + basin floor (cached)
    ell(c, FX, FY + 120, FRX + 40, FRY + 22); c.fillStyle = 'rgba(70,50,30,0.25)'; c.fill();   // ground shadow
    c.beginPath(); c.ellipse(FX, FY, FRX, FRY, 0, Math.PI, TAU, false); c.ellipse(FX, FY - 2, FRX - 30, FRY - 22, 0, TAU, Math.PI, true); c.closePath();
    fillStroke(c, '#e2dbcd', OUT, LW);
    ell(c, FX, FY - 2, FRX - 30, FRY - 22); c.fillStyle = vgrad(c, FY - 70, FY + 70, '#2f8fc4', '#7fd0f4'); c.fill(); c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
  }
  function waterLive(c, t) {   // ripples + shimmer on the basin
    c.save(); ell(c, FX, FY - 2, FRX - 32, FRY - 24); c.clip();
    for (let k = 0; k < 4; k++) { const ph = ((t * 0.45 + k / 4) % 1); ell(c, FX, FY + 4, 60 + ph * 300, (60 + ph * 300) * 0.2); c.strokeStyle = `rgba(255,255,255,${0.35 * (1 - ph)})`; c.lineWidth = 3; c.stroke(); }
    for (let k = 0; k < 14; k++) { const x = FX - 330 + hs(k * 3.3) * 660, y = FY - 50 + hs(k * 5.1) * 100, a = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.7); c.strokeStyle = `rgba(255,255,255,${0.5 * a})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x, y - 5, x + 14, y); c.stroke(); }
    c.restore();
  }
  function pillar(c, t) {   // central column with an upper bowl overflowing
    const top = 980;
    rr(c, FX - 30, top + 30, 60, FY - top - 22, 10); fillStroke(c, hgrad(c, FX - 30, FX + 30, '#e9e2d4', '#c1b6a3'), OUT, LW);
    ell(c, FX, FY - 6, 56, 14); fillStroke(c, '#d8d0c2', OUT, 3.5);
    // bowl
    c.beginPath(); c.ellipse(FX, top, 132, 26, 0, 0, Math.PI); c.quadraticCurveTo(FX - 80, top + 64, FX, top + 64); c.quadraticCurveTo(FX + 80, top + 64, FX + 132, top); c.closePath();
    fillStroke(c, hgrad(c, FX - 132, FX + 132, '#efe9de', '#c8bdab'), OUT, LW);
    ell(c, FX, top, 132, 26); fillStroke(c, '#e8e1d4', OUT, LW); ell(c, FX, top + 1, 112, 18); c.fillStyle = vgrad(c, top - 18, top + 18, '#3a9bd0', '#86d5f6'); c.fill();
    // overflow curtains
    c.save(); c.globalAlpha = 0.85;
    for (let k = 0; k < 9; k++) { const x = FX - 118 + k * 29.5; const len = 34 + 10 * Math.sin(t * 5 + k); c.strokeStyle = 'rgba(160,220,248,0.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, top + 18 + Math.abs(k - 4) * -1.5); c.lineTo(x + (k - 4) * 1.5, top + 18 + len); c.stroke(); }
    c.restore();
    // finial + spout jet
    ell(c, FX, top - 20, 22, 22); fillStroke(c, '#efe9de', OUT, 4); ell(c, FX - 7, top - 27, 7, 5); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill();
    const jh = 70 + 8 * Math.sin(t * 7);
    c.strokeStyle = 'rgba(175,228,250,0.95)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(FX, top - 42); c.lineTo(FX, top - 42 - jh); c.stroke();
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.45, ph = (t * 1.6 + k / 6) % 1; const x = FX + Math.cos(a) * 60 * ph, y = top - 42 - jh + Math.sin(a) * 20 * ph + 160 * ph * ph; ell(c, x, y, 5, 5); c.fillStyle = `rgba(200,238,252,${1 - ph})`; c.fill(); }
    c.lineCap = 'butt';
  }
  function stream(c, x0, y0, x1, y1, t, w = 12, lift = 120) {   // an arcing water stream with moving highlights
    const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - lift;
    c.save(); c.lineCap = 'round';
    c.strokeStyle = 'rgba(63,163,214,0.95)'; c.lineWidth = w + 6; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke();
    c.strokeStyle = '#9fe0fa'; c.lineWidth = w; c.stroke();
    c.setLineDash([18, 26]); c.lineDashOffset = -t * 260; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = w * 0.35; c.stroke(); c.setLineDash([]);
    for (let k = 0; k < 5; k++) { const ph = (t * 2.2 + k / 5) % 1, a = -Math.PI / 2 + (hs(k + Math.floor(t * 2.2 + k / 5)) - 0.5) * 2.4; ell(c, x1 + Math.cos(a) * 34 * ph, y1 + Math.sin(a) * 26 * ph + 30 * ph * ph, 4.5, 4.5); c.fillStyle = `rgba(190,236,252,${1 - ph})`; c.fill(); }
    c.restore();
  }
  AP.stream = stream;

  // ═════════════ live town details ═════════════
  function bunting(c, x0, y0, x1, y1, sag, t, seed) {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 46);
    const pt = u => [lp(x0, x1, u), lp(y0, y1, u) + sag * 4 * u * (1 - u) + Math.sin(t * 1.5 + seed) * 4 * Math.sin(u * Math.PI)];
    c.strokeStyle = '#5a4a40'; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k <= 30; k++) { const [x, y] = pt(k / 30); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    const cols = ['#ff6f86', '#ffd25a', '#43c6e3', '#43e3a4', '#ffffff', '#b07cff'];
    for (let k = 0; k < n; k++) {
      const u0 = (k + 0.15) / n, u1 = (k + 0.85) / n, [ax, ay] = pt(u0), [bx, by] = pt(u1);
      const fl = Math.sin(t * 4 + k * 0.9 + seed) * 7;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo((ax + bx) / 2 + fl, (ay + by) / 2 + 34); c.closePath(); fillStroke(c, cols[(k + seed) % cols.length], OUT, 2.5);
    }
  }
  function laundry(c, t) {   // a line between the white house windows
    const x0 = 330, x1 = 456, y = 718;
    c.strokeStyle = '#5a4a40'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + 16, x1, y); c.stroke();
    [['#ff6f86', 352, 30, 40], ['#ffffff', 392, 26, 46], ['#43c6e3', 430, 28, 36]].forEach(([col, x, w, h], k) => {
      const sw = Math.sin(t * 2.4 + k * 1.3) * 4;
      c.beginPath(); c.moveTo(x - w / 2, y + 9); c.lineTo(x + w / 2, y + 9); c.lineTo(x + w / 2 + sw, y + 9 + h); c.lineTo(x - w / 2 + sw, y + 9 + h); c.closePath(); fillStroke(c, col, OUT, 2.5);
    });
  }
  AP.pigeon = (c, x, y, s, t, seed = 0) => {
    const peck = Math.max(0, Math.sin(t * 1.3 + seed * 2.1)) > 0.92 ? 1 : 0, bob = Math.sin(t * 6 + seed) * 1.5;
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, -14, 22, 14); fillStroke(c, '#a9b3c2', OUT, 3);
    c.beginPath(); c.moveTo(-18, -16); c.lineTo(-34, -24); c.lineTo(-30, -10); c.closePath(); fillStroke(c, '#7f8a9c', OUT, 3);
    const hx = 18, hy = -28 + bob + peck * 12;
    ell(c, hx, hy, 11, 11); fillStroke(c, '#8e9aae', OUT, 3); ell(c, hx + 3, hy - 2, 2.2, 2.2); c.fillStyle = OUT; c.fill();
    c.beginPath(); c.moveTo(hx + 10, hy); c.lineTo(hx + 18, hy + 3); c.lineTo(hx + 10, hy + 5); c.closePath(); c.fillStyle = '#e8a33c'; c.fill();
    c.strokeStyle = '#d87a5a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, -2); c.lineTo(-4, 4); c.moveTo(6, -2); c.lineTo(6, 4); c.stroke();
    c.restore();
  };
  function clockHands(c, t) {
    const m = (t * 0.1) % TAU, h = -Math.PI / 2 + 0.4 + t * 0.008;
    c.strokeStyle = OUT; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(800, 500); c.lineTo(800 + Math.cos(h) * 26, 500 + Math.sin(h) * 26); c.stroke();
    c.lineWidth = 3.5; c.beginPath(); c.moveTo(800, 500); c.lineTo(800 + Math.cos(-Math.PI / 2 + m) * 40, 500 + Math.sin(-Math.PI / 2 + m) * 40); c.stroke(); c.lineCap = 'butt';
    ell(c, 800, 500, 5, 5); c.fillStyle = OUT; c.fill();
    const sw = Math.sin(t * 2.2) * 0.22;   // bell
    c.save(); c.translate(800, 340); c.rotate(sw); c.beginPath(); c.moveTo(-20, 58); c.quadraticCurveTo(-18, 18, 0, 16); c.quadraticCurveTo(18, 18, 20, 58); c.lineTo(26, 66); c.lineTo(-26, 66); c.closePath(); fillStroke(c, '#e2b246', OUT, 3.5); ell(c, 0, 70, 6, 6); fillStroke(c, '#b3862d', OUT, 2.5); c.restore();
  }
  AP.cat = (c, x, y, s = 1, t = 0) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, 6, 90, 14); c.fillStyle = 'rgba(60,40,20,0.25)'; c.fill();
    const sw = Math.sin(t * 1.8) * 18;
    c.strokeStyle = OUT; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, -10); c.quadraticCurveTo(110, -8 + sw * 0.3, 104 + sw * 0.4, -46 - sw); c.stroke();
    c.strokeStyle = '#f0a050'; c.lineWidth = 15; c.stroke(); c.lineCap = 'butt';
    ell(c, 10, -26, 74, 34); fillStroke(c, vgrad(c, -60, 8, '#f6b867', '#e0893d'), OUT, 4);
    c.strokeStyle = 'rgba(150,70,20,0.45)'; c.lineWidth = 5; for (const k of [-10, 14, 38]) { c.beginPath(); c.moveTo(k, -58); c.quadraticCurveTo(k + 6, -40, k - 2, -24); c.stroke(); }
    const breath = Math.sin(t * 2.4) * 1.5;
    ell(c, -62, -34 + breath, 34, 30); fillStroke(c, '#f2a95a', OUT, 4);
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(-62 + sd * 10, -58 + breath); c.lineTo(-62 + sd * 28, -78 + breath); c.lineTo(-62 + sd * 30, -48 + breath); c.closePath(); fillStroke(c, '#f2a95a', OUT, 3.5); }
    c.strokeStyle = OUT; c.lineWidth = 3; for (const sd of [-1, 1]) { c.beginPath(); c.arc(-62 + sd * 13, -36 + breath, 7, 0.2, Math.PI - 0.2); c.stroke(); }
    ell(c, -62, -27 + breath, 4, 3); c.fillStyle = '#d0606a'; c.fill();
    ell(c, -30, -4, 18, 10); fillStroke(c, '#f6c07a', OUT, 3);
    const zp = (t * 0.6) % 1; txt(c, 'z', -30 + zp * 30, -90 - zp * 50, { size: 26 + zp * 10, weight: 900, color: rgba('#ffffff', 1 - zp), stroke: rgba(OUT, (1 - zp) * 0.8), slw: 5, font: NUN });
    c.restore();
  };

  // ═════════════ characters ═════════════
  function limb(c, sx, sy, tx, ty, a, b, bend, colU, colL, wU, wL) {   // two-bone arm from shoulder to target, returns hand point
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const dd = cl(d, Math.abs(a - b) + 2, a + b - 2); if (d < 1e-3) { dx = 0; dy = 1; d = 1; }
    const base = Math.atan2(dy, dx), cosA = (a * a + dd * dd - b * b) / (2 * a * dd), ang = Math.acos(cl(cosA, -1, 1)) * bend;
    const ex = sx + Math.cos(base + ang) * a, ey = sy + Math.sin(base + ang) * a;
    const hx = sx + Math.cos(base) * dd, hy = sy + Math.sin(base) * dd;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [col, w, x0, y0, x1, y1] of [[colU, wU, sx, sy, ex, ey], [colL, wL, ex, ey, hx, hy]]) { c.strokeStyle = OUT; c.lineWidth = w + LW * 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    for (const [col, w, x0, y0, x1, y1] of [[colU, wU, sx, sy, ex, ey], [colL, wL, ex, ey, hx, hy]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    c.lineCap = 'butt';
    return [hx, hy];
  }
  function hand(c, x, y, r, col) { ell(c, x, y, r, r); fillStroke(c, col, OUT, 3.5); }
  function poseTargets(st, sx, sy, side, x, y, s, t) {   // where a hand goes for a pose (side -1 = screen left)
    const p = st.pose || 'idle', sw = Math.sin(t * 9) * 26 * s;
    if (side < 0 && st.handL) return st.handL; if (side > 0 && st.handR) return st.handR;
    if (p === 'cheer') return [sx + side * 118 * s, sy - 150 * s + Math.sin(t * 8 + side) * 10 * s];
    if (p === 'wave' && side > 0) return [sx + 90 * s + sw, sy - 140 * s];
    if (p === 'think' && side > 0) return [x + 18 * s, sy - 78 * s];
    if (p === 'hips') return [sx + side * 52 * s, sy + 120 * s];
    if (p === 'shrug') return [sx + side * 110 * s, sy + 20 * s - Math.abs(Math.sin(t * 3)) * 10 * s];
    if (p === 'point' && side > 0 && st.point) { const dx = st.point[0] - sx, dy = st.point[1] - sy, d = Math.hypot(dx, dy) || 1; return [sx + dx / d * 175 * s, sy + dy / d * 175 * s]; }
    return [sx + side * 34 * s, sy + 172 * s + Math.sin(t * 1.6 + side) * 3 * s];
  }
  function eyes(c, x, y, s, st, t, sp = 30) {
    const mood = st.mood || 'smile', [lx, ly] = st.look || [0, 0];
    const blink = (((t + (st.seed || 0)) % 3.7) < 0.12) || mood === 'sleepy' ? 1 : 0;
    for (const sd of [-1, 1]) {
      const ex = x + sd * sp * s, ey = y;
      if (blink || mood === 'grin' || mood === 'proud') { c.strokeStyle = OUT; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.beginPath(); if (blink) { c.moveTo(ex - 11 * s, ey); c.lineTo(ex + 11 * s, ey); } else c.arc(ex, ey + 6 * s, 11 * s, Math.PI + 0.3, -0.3); c.stroke(); c.lineCap = 'butt'; continue; }
      const big = mood === 'wow' ? 1.25 : 1;
      ell(c, ex, ey, 13 * s * big, 16 * s * big); fillStroke(c, '#ffffff', OUT, 3.5 * s);
      ell(c, ex + lx * 4 * s, ey + ly * 5 * s + (mood === 'think' ? -6 * s : 0), 7 * s, 8.5 * s); c.fillStyle = '#2a1d18'; c.fill();
      ell(c, ex + lx * 4 * s + 2.5 * s, ey + ly * 5 * s - 3 * s + (mood === 'think' ? -6 * s : 0), 2.4 * s, 2.4 * s); c.fillStyle = '#fff'; c.fill();
    }
    // brows
    c.strokeStyle = OUT; c.lineWidth = 5 * s; c.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const bx = x + sd * sp * s, by = y - 26 * s - (mood === 'wow' ? 8 * s : 0);
      const tilt = mood === 'worry' || mood === 'sad' ? -sd * 5 : mood === 'think' ? (sd > 0 ? -6 : 3) : 0;
      c.beginPath(); c.moveTo(bx - 11 * s, by + tilt * s); c.lineTo(bx + 11 * s, by - tilt * s); c.stroke();
    }
    c.lineCap = 'butt';
  }
  function mouth(c, x, y, s, st) {
    const mood = st.mood || 'smile', tk = cl(st.talk || 0);
    c.strokeStyle = OUT; c.lineWidth = 4.5 * s; c.lineCap = 'round';
    if (tk > 0.05 || mood === 'wow') { const o = mood === 'wow' ? 1 : tk; ell(c, x, y + 2 * s, (9 + 5 * o) * s, (4 + 12 * o) * s); fillStroke(c, '#7a2f32', OUT, 3.5 * s); ell(c, x, y + (6 + 6 * o) * s, 6 * s * o, 3 * s * o); c.fillStyle = '#e8737a'; c.fill(); }
    else if (mood === 'grin' || mood === 'proud') { c.beginPath(); c.moveTo(x - 18 * s, y - 3 * s); c.quadraticCurveTo(x, y + 22 * s, x + 18 * s, y - 3 * s); c.closePath(); fillStroke(c, '#7a2f32', OUT, 3.5 * s); c.beginPath(); c.moveTo(x - 13 * s, y); c.lineTo(x + 13 * s, y); c.lineTo(x + 10 * s, y + 5 * s); c.lineTo(x - 10 * s, y + 5 * s); c.fillStyle = '#fff'; c.fill(); }
    else if (mood === 'sad' || mood === 'worry') { c.beginPath(); c.arc(x, y + 12 * s, 12 * s, Math.PI + 0.5, -0.5); c.stroke(); }
    else if (mood === 'think') { c.beginPath(); c.moveTo(x - 10 * s, y + 2 * s); c.quadraticCurveTo(x + 2 * s, y - 2 * s, x + 12 * s, y + 4 * s); c.stroke(); }
    else if (mood === 'sleepy') { ell(c, x, y + 2 * s, 6 * s, 5 * s); c.stroke(); }
    else { c.beginPath(); c.arc(x, y - 6 * s, 14 * s, 0.35, Math.PI - 0.35); c.stroke(); }
    c.lineCap = 'butt';
  }
  AP.kid = (c, x, y, s = 1, st = {}) => {
    const t = st.t || 0, bob = (st.bob ?? 1) * Math.sin(t * 2.2 + (st.seed || 0)) * 3 * s + (st.pose === 'cheer' ? -Math.abs(Math.sin(t * 8)) * 14 * s : 0);
    const skin = '#b97a50', shirt = '#f2b632', over = '#2f9c97', hair = '#2b1b16';
    c.save(); if (st.flip) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
    const by = y + bob;
    // legs
    for (const sd of [-1, 1]) { rr(c, x + sd * 30 * s - 20 * s, by - 250 * s, 40 * s, 230 * s, 14 * s); fillStroke(c, mix(over, '#000000', 0.15), OUT, LW); rr(c, x + sd * 30 * s - 28 * s, by - 34 * s, 56 * s, 34 * s, 14 * s); fillStroke(c, '#f4f1ea', OUT, LW); }
    const sy = by - 420 * s;
    // torso: shirt then overalls
    rr(c, x - 82 * s, sy - 18 * s, 164 * s, 200 * s, 48 * s); fillStroke(c, shirt, OUT, LW);
    c.beginPath(); c.moveTo(x - 70 * s, sy + 70 * s); c.lineTo(x + 70 * s, sy + 70 * s); c.lineTo(x + 78 * s, by - 210 * s); c.quadraticCurveTo(x, by - 180 * s, x - 78 * s, by - 210 * s); c.closePath(); fillStroke(c, over, OUT, LW);
    rr(c, x - 44 * s, sy + 40 * s, 88 * s, 70 * s, 12 * s); fillStroke(c, over, OUT, LW);
    for (const sd of [-1, 1]) { c.strokeStyle = OUT; c.lineWidth = 12 * s + LW * 2; c.beginPath(); c.moveTo(x + sd * 40 * s, sy + 46 * s); c.lineTo(x + sd * 58 * s, sy - 12 * s); c.stroke(); c.strokeStyle = over; c.lineWidth = 12 * s; c.stroke(); ell(c, x + sd * 40 * s, sy + 50 * s, 7 * s, 7 * s); fillStroke(c, '#ffd25a', OUT, 2.5 * s); }
    rr(c, x - 22 * s, sy + 62 * s, 44 * s, 30 * s, 6 * s); fillStroke(c, mix(over, '#ffffff', 0.15), OUT, 3 * s);
    // arms
    const hands = [];
    for (const sd of [-1, 1]) { const shx = x + sd * 76 * s, shy = sy + 18 * s; const [tx, ty] = poseTargets(st, shx, shy, sd, x, by, s, t); hands.push(limb(c, shx, shy, tx, ty, 95 * s, 92 * s, -sd * (st.flip ? -1 : 1), shirt, skin, 40 * s, 30 * s)); }
    // neck + head
    rr(c, x - 18 * s, sy - 50 * s, 36 * s, 44 * s, 10 * s); fillStroke(c, mix(skin, '#000000', 0.1), OUT, LW);
    const hx = x + (st.pose === 'think' ? 4 * s : 0), hy = sy - 120 * s;
    for (const sd of [-1, 1]) { ell(c, hx + sd * 62 * s, hy - 74 * s, 40 * s, 40 * s); fillStroke(c, hair, OUT, LW); ell(c, hx + sd * 60 * s - 10 * s, hy - 84 * s, 12 * s, 8 * s); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fill(); }
    ell(c, hx, hy - 6 * s, 84 * s, 80 * s); fillStroke(c, hair, OUT, LW);
    for (const sd of [-1, 1]) { ell(c, hx + sd * 74 * s, hy + 8 * s, 14 * s, 18 * s); fillStroke(c, skin, OUT, LW); }
    ell(c, hx, hy + 8 * s, 74 * s, 72 * s); fillStroke(c, skin, OUT, LW);
    c.beginPath(); c.moveTo(hx - 76 * s, hy - 8 * s); c.quadraticCurveTo(hx - 70 * s, hy - 80 * s, hx, hy - 76 * s); c.quadraticCurveTo(hx + 72 * s, hy - 80 * s, hx + 76 * s, hy - 8 * s); c.quadraticCurveTo(hx + 40 * s, hy - 46 * s, hx + 6 * s, hy - 36 * s); c.quadraticCurveTo(hx - 30 * s, hy - 52 * s, hx - 76 * s, hy - 8 * s); c.closePath(); c.fillStyle = hair; c.fill();
    ell(c, hx - 36 * s, hy + 30 * s, 12 * s, 7 * s); c.fillStyle = 'rgba(232,110,110,0.45)'; c.fill(); ell(c, hx + 36 * s, hy + 30 * s, 12 * s, 7 * s); c.fill();
    for (let k = 0; k < 5; k++) { ell(c, hx - 40 * s + (k % 2) * 8 * s + (k > 2 ? 72 * s : 0), hy + 20 * s + (k % 3) * 5 * s, 2 * s, 2 * s); c.fillStyle = 'rgba(110,60,30,0.5)'; c.fill(); }
    eyes(c, hx, hy + 4 * s, s, st, t, 28);
    c.beginPath(); c.moveTo(hx - 4 * s, hy + 18 * s); c.quadraticCurveTo(hx + 4 * s, hy + 26 * s, hx - 2 * s, hy + 28 * s); c.strokeStyle = rgba(OUT, 0.6); c.lineWidth = 3 * s; c.stroke();
    mouth(c, hx, hy + 44 * s, s, st);
    for (const [hX, hY] of hands) hand(c, hX, hY, 17 * s, skin);
    c.restore();
    return { head: [x, hy], handL: st.flip ? [2 * x - hands[1][0], hands[1][1]] : hands[0], handR: st.flip ? [2 * x - hands[0][0], hands[0][1]] : hands[1] };
  };
  AP.elder = (c, x, y, s = 1, st = {}) => {
    const t = st.t || 0, bob = (st.bob ?? 1) * Math.sin(t * 1.7 + 1.3) * 2.5 * s + (st.pose === 'cheer' ? -Math.abs(Math.sin(t * 7)) * 8 * s : 0);
    const skin = '#f0c29b', shirt = '#f4f1e8', vest = '#6f7d3c', pants = '#5b4a3f';
    c.save(); if (st.flip) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
    const by = y + bob;
    for (const sd of [-1, 1]) { rr(c, x + sd * 32 * s - 22 * s, by - 260 * s, 44 * s, 240 * s, 12 * s); fillStroke(c, pants, OUT, LW); rr(c, x + sd * 32 * s - 30 * s, by - 30 * s, 62 * s, 30 * s, 12 * s); fillStroke(c, '#3b2c26', OUT, LW); }
    const sy = by - 440 * s;
    rr(c, x - 88 * s, sy - 16 * s, 176 * s, 222 * s, 40 * s); fillStroke(c, shirt, OUT, LW);
    c.beginPath(); c.moveTo(x - 86 * s, sy + 10 * s); c.quadraticCurveTo(x - 90 * s, by - 200 * s, x - 70 * s, by - 222 * s); c.lineTo(x - 10 * s, by - 222 * s); c.lineTo(x - 22 * s, sy + 10 * s); c.closePath(); fillStroke(c, vest, OUT, LW);
    c.beginPath(); c.moveTo(x + 86 * s, sy + 10 * s); c.quadraticCurveTo(x + 90 * s, by - 200 * s, x + 70 * s, by - 222 * s); c.lineTo(x + 10 * s, by - 222 * s); c.lineTo(x + 22 * s, sy + 10 * s); c.closePath(); fillStroke(c, vest, OUT, LW);
    for (let k = 0; k < 3; k++) { ell(c, x + 18 * s, sy + 70 * s + k * 40 * s, 5 * s, 5 * s); c.fillStyle = '#e2b246'; c.fill(); }
    c.strokeStyle = '#d9a640'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x + 22 * s, sy + 110 * s); c.quadraticCurveTo(x + 46 * s, sy + 132 * s, x + 66 * s, sy + 112 * s); c.stroke();
    // bow tie
    c.beginPath(); c.moveTo(x, sy - 6 * s); c.lineTo(x - 22 * s, sy - 18 * s); c.lineTo(x - 22 * s, sy + 8 * s); c.closePath(); c.moveTo(x, sy - 6 * s); c.lineTo(x + 22 * s, sy - 18 * s); c.lineTo(x + 22 * s, sy + 8 * s); c.closePath(); fillStroke(c, '#c2413f', OUT, 3 * s);
    const hands = [];
    for (const sd of [-1, 1]) { const shx = x + sd * 80 * s, shy = sy + 20 * s; let [tx, ty] = poseTargets(st, shx, shy, sd, x, by, s, t); if (st.watch && sd > 0 && !st.handR && (st.pose || 'idle') === 'idle') { tx = shx - 40 * s; ty = shy + 110 * s; } hands.push(limb(c, shx, shy, tx, ty, 100 * s, 96 * s, -sd * (st.flip ? -1 : 1), shirt, skin, 40 * s, 30 * s)); }
    rr(c, x - 18 * s, sy - 48 * s, 36 * s, 40 * s, 10 * s); fillStroke(c, mix(skin, '#000000', 0.08), OUT, LW);
    const hx = x, hy = sy - 118 * s;
    for (const sd of [-1, 1]) { ell(c, hx + sd * 72 * s, hy + 10 * s, 15 * s, 20 * s); fillStroke(c, skin, OUT, LW); }
    ell(c, hx, hy + 6 * s, 74 * s, 78 * s); fillStroke(c, skin, OUT, LW);
    for (const sd of [-1, 1]) { ell(c, hx + sd * 66 * s, hy - 18 * s, 18 * s, 22 * s); fillStroke(c, '#f2f2f0', OUT, 3.5 * s); }
    // flat cap
    c.beginPath(); c.moveTo(hx - 82 * s, hy - 24 * s); c.quadraticCurveTo(hx - 80 * s, hy - 92 * s, hx, hy - 92 * s); c.quadraticCurveTo(hx + 84 * s, hy - 90 * s, hx + 88 * s, hy - 30 * s); c.quadraticCurveTo(hx, hy - 46 * s, hx - 82 * s, hy - 24 * s); c.closePath(); fillStroke(c, '#7c8794', OUT, LW);
    c.beginPath(); c.moveTo(hx - 70 * s, hy - 28 * s); c.quadraticCurveTo(hx + 6 * s, hy - 50 * s, hx + 104 * s, hy - 24 * s); c.quadraticCurveTo(hx + 30 * s, hy - 16 * s, hx - 70 * s, hy - 28 * s); fillStroke(c, '#5f6975', OUT, LW);
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(hx - 50 * s, hy - 70 * s); c.quadraticCurveTo(hx, hy - 84 * s, hx + 50 * s, hy - 70 * s); c.stroke();
    eyes(c, hx, hy + 2 * s, s, Object.assign({ seed: 1.4 }, st), t, 30);
    for (const sd of [-1, 1]) { ell(c, hx + sd * 30 * s, hy + 2 * s, 22 * s, 22 * s); c.strokeStyle = '#6b4a32'; c.lineWidth = 4 * s; c.stroke(); }
    c.beginPath(); c.moveTo(hx - 8 * s, hy + 2 * s); c.lineTo(hx + 8 * s, hy + 2 * s); c.stroke();
    ell(c, hx, hy + 30 * s, 16 * s, 14 * s); fillStroke(c, mix(skin, '#d96f5a', 0.35), OUT, 3.5 * s);
    mouth(c, hx, hy + 56 * s, s * 0.9, st);
    // moustache
    c.beginPath(); c.moveTo(hx, hy + 40 * s); c.quadraticCurveTo(hx - 30 * s, hy + 34 * s, hx - 46 * s, hy + 54 * s); c.quadraticCurveTo(hx - 24 * s, hy + 50 * s, hx, hy + 48 * s); c.quadraticCurveTo(hx + 24 * s, hy + 50 * s, hx + 46 * s, hy + 54 * s); c.quadraticCurveTo(hx + 30 * s, hy + 34 * s, hx, hy + 40 * s); fillStroke(c, '#f7f7f4', OUT, 3.5 * s);
    for (const [hX, hY] of hands) hand(c, hX, hY, 17 * s, skin);
    if (st.watch) { const [wx, wy] = hands[1]; ell(c, wx - 8 * s, wy - 18 * s, 24 * s, 24 * s); fillStroke(c, '#e2b246', OUT, 3.5 * s); ell(c, wx - 8 * s, wy - 18 * s, 18 * s, 18 * s); c.fillStyle = '#fffaf0'; c.fill(); const a = -Math.PI / 2 + t * 2; c.strokeStyle = OUT; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(wx - 8 * s, wy - 18 * s); c.lineTo(wx - 8 * s + Math.cos(a) * 14 * s, wy - 18 * s + Math.sin(a) * 14 * s); c.stroke(); }
    c.restore();
    return { head: [x, hy], handL: hands[0], handR: hands[1] };
  };
  AP.talk = (t, i0 = 0, i1 = 1e9) => {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    for (let i = Math.max(0, i0); i <= Math.min(ws.length - 1, i1); i++) { const w = ws[i]; if (t >= w.s && t < w.e) return 0.35 + 0.65 * Math.abs(Math.sin((t - w.s) * 17)); }
    return 0;
  };
  AP.bubble = (c, x, y, s, o = {}) => {   // speech bubble, tail pointing down-left to (x, y)
    const size = o.size || 46, w = Math.max(90, tw(c, s, size, 900, NUN) + 50), h = size + 40, bx = x + (o.dx ?? 20), byy = y - h - (o.dy ?? 40), k = o.k ?? 1;
    if (k <= 0.01) return; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
    c.beginPath(); rr(c, bx, byy, w, h, h / 2); c.moveTo(bx + 24, byy + h - 4); c.lineTo(x, y); c.lineTo(bx + 54, byy + h - 4);
    c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 4; c.stroke(); rr(c, bx + 2, byy + 2, w - 4, h - 4, h / 2); c.fillStyle = '#fff'; c.fill();
    txt(c, s, bx + w / 2, byy + h / 2 + 2, { size, weight: 900, color: o.col || OUT, font: NUN }); c.restore();
  };

  // ═════════════ containers ═════════════
  function jugPath(c, h) {   // clay jug centred on x 0, base at y 0, height h (spout on the left)
    const w = h * 0.62;
    c.beginPath(); c.moveTo(-w * 0.3, 0);
    c.bezierCurveTo(-w * 0.62, -h * 0.05, -w * 0.62, -h * 0.55, -w * 0.2, -h * 0.76);
    c.lineTo(-w * 0.2, -h * 0.9); c.quadraticCurveTo(-w * 0.34, -h * 0.97, -w * 0.38, -h * 1.0); c.lineTo(w * 0.26, -h * 1.0); c.quadraticCurveTo(w * 0.24, -h * 0.95, w * 0.2, -h * 0.9);
    c.lineTo(w * 0.2, -h * 0.76); c.bezierCurveTo(w * 0.62, -h * 0.55, w * 0.62, -h * 0.05, w * 0.3, 0); c.closePath();
  }
  AP.jug = (c, x, y, h, o = {}) => {
    const col = o.col || C.clay, kind = o.kind || 'jug', w = h * 0.62;
    c.save(); c.translate(x, y); c.rotate((o.rot || 0) * DEG); if (o.mirror) c.scale(-1, 1);
    if (!o.noShadow && !(o.rot)) { ell(c, 0, 4, w * 0.42, 9); c.fillStyle = 'rgba(40,30,20,0.25)'; c.fill(); }
    if (kind === 'bucket') {
      c.beginPath(); c.moveTo(-w * 0.42, -h * 0.82); c.lineTo(w * 0.42, -h * 0.82); c.lineTo(w * 0.34, 0); c.lineTo(-w * 0.34, 0); c.closePath();
      fillStroke(c, hgrad(c, -w * 0.4, w * 0.4, '#c49058', '#8a5a31'), OUT, LW);
      for (const k of [0.18, 0.62]) { c.beginPath(); c.moveTo(-w * (0.42 - 0.08 * k), -h * 0.82 * (1 - k) - 6); c.lineTo(w * (0.42 - 0.08 * k), -h * 0.82 * (1 - k) - 6); c.lineTo(w * (0.42 - 0.08 * k), -h * 0.82 * (1 - k) + 8); c.lineTo(-w * (0.42 - 0.08 * k), -h * 0.82 * (1 - k) + 8); c.closePath(); fillStroke(c, '#8f9aa6', OUT, 3); }
      c.strokeStyle = OUT; c.lineWidth = 5; c.beginPath(); c.arc(0, -h * 0.82, w * 0.4, Math.PI, 0); c.stroke();
      ell(c, 0, -h * 0.82, w * 0.42, 10); fillStroke(c, (o.level || 0) > 0.05 ? C.water : '#5b3b22', OUT, 3.5);
    } else if (kind === 'glass') {
      c.beginPath(); rr(c, -w * 0.36, -h, w * 0.72, h, 18); c.fillStyle = 'rgba(220,240,250,0.35)'; c.fill();
      const lv = cl(o.level || 0); if (lv > 0.003) { c.save(); rr(c, -w * 0.36, -h, w * 0.72, h, 18); c.clip(); c.fillStyle = vgrad(c, -h * lv, 0, '#8fdaf7', '#3fa3d6'); c.fillRect(-w, -h * lv, 2 * w, h * lv + 2); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-w, -h * lv, 2 * w, 4); c.restore(); }
      rr(c, -w * 0.36, -h, w * 0.72, h, 18); c.strokeStyle = OUT; c.lineWidth = LW; c.stroke();
      for (let k = 1; k < (o.marks || 0); k++) { c.strokeStyle = rgba(OUT, 0.5); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-w * 0.36, -h * k / o.marks); c.lineTo(-w * 0.2, -h * k / o.marks); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-w * 0.24, -h * 0.85); c.lineTo(-w * 0.24, -h * 0.25); c.stroke();
    } else {
      // handle
      c.strokeStyle = OUT; c.lineWidth = h * 0.07 + LW * 2; c.beginPath(); c.moveTo(w * 0.18, -h * 0.84); c.bezierCurveTo(w * 0.7, -h * 0.9, w * 0.72, -h * 0.5, w * 0.42, -h * 0.4); c.stroke();
      c.strokeStyle = mix(col, '#000000', 0.12); c.lineWidth = h * 0.07; c.stroke();
      jugPath(c, h); fillStroke(c, hgrad(c, -w * 0.5, w * 0.5, mix(col, '#ffffff', 0.18), mix(col, '#000000', 0.22)), OUT, LW);
      c.save(); jugPath(c, h); c.clip();
      c.fillStyle = 'rgba(255,255,255,0.22)'; ell(c, -w * 0.26, -h * 0.42, w * 0.08, h * 0.22); c.fill();
      c.strokeStyle = rgba(mix(col, '#000000', 0.5), 0.35); c.lineWidth = 3; c.beginPath(); c.moveTo(-w, -h * 0.68); c.quadraticCurveTo(0, -h * 0.64, w, -h * 0.68); c.stroke();
      c.restore();
      ell(c, -w * 0.06, -h * 1.0, w * 0.3, h * 0.035); fillStroke(c, (o.level || 0) > 0.85 ? C.water : '#4a2414', OUT, 3);
    }
    if (o.mirror) c.scale(-1, 1);
    if (o.label != null) {   // number badge
      const br = Math.max(20, h * 0.15), by = kind === 'bucket' ? -h * 0.42 : -h * 0.4;
      ell(c, 0, by, br, br); fillStroke(c, C.cream, OUT, 4);
      txt(c, String(o.label), 0, by + br * 0.06, { size: br * 1.2, weight: 900, color: '#6b2e14', font: NUN });
    }
    if (o.hot) { c.save(); c.globalAlpha = o.hot; c.shadowColor = C.coral; c.shadowBlur = 24; c.strokeStyle = C.coral; c.lineWidth = 5; if (kind === 'jug') jugPath(c, h); else { c.beginPath(); rr(c, -w * 0.45, -h, w * 0.9, h, 16); } c.stroke(); c.restore(); }
    c.restore();
  };
  AP.gauge = (c, x, y, lv, cap, o = {}) => {   // centred at x, y
    const segW = Math.min(30, 150 / cap), w = Math.max(190, cap * (segW + 6) + 50), h = 88;
    c.save(); c.translate(x, y); const k = o.k ?? 1; c.scale(k, k);
    if (o.hot) { c.shadowColor = C.coral; c.shadowBlur = 22; }
    rr(c, -w / 2, -h / 2, w, h, 16); c.fillStyle = 'rgba(16,22,38,0.94)'; c.fill(); c.shadowBlur = 0;
    c.strokeStyle = o.hot ? C.coral : 'rgba(255,255,255,0.12)'; c.lineWidth = o.hot ? 4 : 2; c.stroke();
    const x0 = -(cap * (segW + 6) - 6) / 2;
    for (let i = 0; i < cap; i++) {
      const f = o.hidden ? (i < Math.floor(lv) ? 0.5 : 0) : cl(lv - i);
      rr(c, x0 + i * (segW + 6), -h / 2 + 12, segW, 18, 4); c.fillStyle = '#2b3550'; c.fill();
      if (f > 0) { c.save(); rr(c, x0 + i * (segW + 6), -h / 2 + 12, segW, 18, 4); c.clip(); c.fillStyle = o.hidden ? '#4a6b88' : '#7fd0f4'; c.fillRect(x0 + i * (segW + 6), -h / 2 + 12, segW * f, 18); if (o.hidden) { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; for (let q = -20; q < segW + 20; q += 9) { c.beginPath(); c.moveTo(x0 + i * (segW + 6) + q, -h / 2 + 32); c.lineTo(x0 + i * (segW + 6) + q + 14, -h / 2 + 10); c.stroke(); } } c.restore(); }
    }
    const val = o.hidden ? '?' : String(Math.round(lv * 10) / 10).replace('.', lang() === 'en' ? '.' : ',');
    const rest = ` / ${cap} ${AP.T('L')}`, w1 = tw(c, val, 38, 800, MONO), w2 = tw(c, rest, 28, 700, MONO), gx = -(w1 + w2) / 2;
    txt(c, val, gx, h / 2 - 24, { size: 38, weight: 800, font: MONO, color: '#ffffff', align: 'left' });
    txt(c, rest, gx + w1, h / 2 - 22, { size: 28, weight: 700, font: MONO, color: '#c9d2e3', align: 'left' });
    c.restore();
  };

  // ═════════════ the riddle engine ═════════════
  AP.puzzle = (o) => {
    const caps = o.caps, n = caps.length, dur = o.dur || 0.95;
    const names = o.names || caps.map(String);
    const steps = []; let lv = (o.start || caps.map(() => 0)).slice();
    for (const s of (o.steps || [])) {
      const [t, op, a, b] = s; const before = lv.slice(), after = lv.slice();
      if (op === 'fill') after[a] = caps[a];
      else if (op === 'empty') after[a] = 0;
      else if (op === 'pour') { const m = Math.min(before[a], caps[b] - before[b]); after[a] -= m; after[b] += m; }
      steps.push({ t, op, a, b, before, after, dur: s[4] || dur }); lv = after;
    }
    const label = k => { const s = steps[k]; if (!s) return ''; return s.op === 'fill' ? `${AP.T('fill')} ${names[s.a]}` : s.op === 'empty' ? `${AP.T('empty')} ${names[s.a]}` : `${names[s.a]} → ${names[s.b]}`; };
    if (o.sfx !== false && typeof cue === 'function') steps.forEach(s => { cue(s.t, s.op === 'pour' ? 'swoosh' : s.op === 'fill' ? 'shimmer' : 'whoosh', -6); cue(s.t + s.dur * 0.55, 'tick', -4); });
    const P = {
      caps, n, names, steps, label, xs: o.xs || (n === 2 ? [380, 700] : caps.map((_, i) => 230 + i * 620 / Math.max(1, n - 1))), kinds: o.kinds || caps.map(() => 'jug'),
      heights: o.heights || caps.map(c => 120 + Math.min(10, c) * 16), start: (o.start || caps.map(() => 0)).slice(), y: o.y || 1238,
      at(t) {
        let cur = P.start.slice(), cnt = 0, act = null, last = '';
        for (let k = 0; k < steps.length; k++) {
          const s = steps[k]; if (t < s.t) break;
          const p = (t - s.t) / s.dur;
          if (p >= 0.55) { cnt = k + 1; last = label(k); }
          if (p >= 1) { cur = s.after.slice(); continue; }
          const f = smooth((p - 0.3) / 0.5);
          cur = s.before.map((v, i) => lp(v, s.after[i], f)); act = { op: s.op, a: s.a, b: s.b, p, k }; break;
        }
        return { lv: cur, n: cnt, act, last };
      },
    };
    return P;
  };
  AP.jugs = (L, t, P, o = {}) => {
    const S = P.at(t), xs = o.xs || P.xs, y = o.y || P.y, out = [];
    const hot = typeof o.hot === 'function' ? o.hot(t) : (o.hot || []);
    const pos = xs.map((x, i) => ({ x, y, rot: 0, z: 0 }));
    for (const [i, t0] of (o.hop || [])) { const dt = t - t0; if (dt > 0 && dt < 0.7 && pos[i]) { pos[i].y -= Math.max(0, Math.sin(Math.min(1, dt / 0.32) * Math.PI)) * 46; pos[i].wob = Math.exp(-dt * 6) * Math.sin(dt * 28) * 7; } }
    const a = S.act;
    if (a) {
      const p = a.p, up = smooth(p / 0.22) * smooth((1 - p) / 0.2);
      const J = pos[a.a], hA = P.heights[a.a];
      if (a.op === 'pour') {
        const B = pos[a.b], dir = B.x > J.x ? 1 : -1, hB = P.heights[a.b];
        const tx = B.x - dir * (hA * 0.5 + 30), ty = y - hB - 40;
        J.x = lp(J.x, tx, up); J.y = lp(y, ty, up); J.rot = (dir > 0 ? 1 : -1) * 105 * smooth((p - 0.15) / 0.2) * smooth((0.9 - p) / 0.12); J.z = 1;
        // spout is on the jug's left: mirror the tilt so the spout faces B
        J.flip = dir > 0;
        const flowing = p > 0.3 && p < 0.82 && S.lv[a.a] > 0.02;
        if (flowing) { const ang = J.rot * DEG; const sxp = (J.flip ? 1 : -1) * hA * 0.62 * 0.36, syp = -hA; const sx0 = J.x + (sxp * Math.cos(ang) - syp * Math.sin(ang)), sy0 = J.y + (sxp * Math.sin(ang) + syp * Math.cos(ang)); J.stream = [sx0, sy0, B.x, y - hB + 6]; }
      } else if (a.op === 'empty') {
        J.y = lp(y, y - 70, up); J.x = lp(J.x, J.x + (J.x < FX ? 40 : -40), up); J.flip = J.x < FX; J.rot = (J.flip ? 1 : -1) * 110 * smooth((p - 0.15) / 0.2) * smooth((0.9 - p) / 0.12); J.z = 1;
        if (p > 0.3 && p < 0.82) { const ang = J.rot * DEG, sxp = (J.flip ? 1 : -1) * hA * 0.62 * 0.36, syp = -hA; J.stream = [J.x + (sxp * Math.cos(ang) - syp * Math.sin(ang)), J.y + (sxp * Math.sin(ang) + syp * Math.cos(ang)), J.x + (J.flip ? 170 : -170), FY - 30]; J.drop = true; }
      } else if (a.op === 'fill') {
        J.y = y - 10 * up; J.wob = Math.sin(t * 30) * 1.5 * up;
        if (p > 0.22 && p < 0.84) J.stream = [FX + (J.x < FX ? -112 : 112), 990, J.x - hA * 0.04, y - hA - 4], J.fillS = true;
      }
    }
    const order = pos.map((_, i) => i).sort((i, j) => (pos[i].z || 0) - (pos[j].z || 0));
    for (const i of order) {
      const J = pos[i], h = P.heights[i];
      L.save();
      AP.jug(L, J.x, J.y, h, { label: (o.labels || P.names)[i], rot: J.rot + (J.wob || 0), mirror: !!J.flip, kind: P.kinds[i], level: S.lv[i] / P.caps[i], hot: hot.includes(i) ? 0.6 + 0.4 * Math.sin(t * 8) : 0, noShadow: J.z > 0 });
      L.restore();
      if (J.stream) { const [x0, y0, x1, y1] = J.stream; if (J.fillS) stream(L, x0, y0, x1, y1, t, 11, 90); else stream(L, x0, y0, x1, y1, t, 12, J.drop ? 10 : 40); }
      out[i] = { x: J.x, y: J.y, handle: [J.x + (J.flip ? -1 : 1) * h * 0.36, J.y - h * 0.62], top: [J.x, J.y - h] };
    }
    if (o.gauges !== false) xs.forEach((x, i) => {
      const hd = o.hide && o.hide[i] && t >= o.hide[i][0] && t < o.hide[i][1];
      const prev = i === (a && a.b) || i === (a && a.a);
      AP.gauge(L, x, o.gy || 1300, S.lv[i], P.caps[i], { hidden: hd, hot: hot.includes(i) || (prev && a.p > 0.3 && a.p < 0.9), k: o.gk ?? 1 });
    });
    return out;
  };

  // ═════════════ HUD ═════════════
  AP.card = (K, x, y, w, h, o = {}) => { K.save(); K.shadowColor = 'rgba(10,15,30,0.35)'; K.shadowBlur = 24; K.shadowOffsetY = 8; rr(K, x - w / 2, y - h / 2, w, h, o.r ?? 22); K.fillStyle = o.fill || 'rgba(16,22,38,0.94)'; K.fill(); K.restore(); K.save(); rr(K, x - w / 2, y - h / 2, w, h, o.r ?? 22); K.strokeStyle = o.stroke || 'rgba(255,255,255,0.14)'; K.lineWidth = o.lw || 2; K.stroke(); K.restore(); };
  const popScale = (t, t0) => t < t0 ? 0 : 0.55 + 0.45 * spr(t - t0, 2.8, 0.45);
  function numDot(K, x, y, n, r = 17, col = C.mint) { ell(K, x, y, r, r); K.fillStyle = col; K.fill(); txt(K, String(n), x, y + 1, { size: r * 1.25, weight: 900, color: C.navy, font: NUN }); }
  AP.rules = (K, t, rules, o = {}) => {
    const y0 = o.y || 150, gap = 66, colX = [55, 550], h = 54;
    let slot = 0; const place = rules.map(r => { if (r.wide && slot % 2) slot++; const p = { col: slot % 2, row: Math.floor(slot / 2), wide: !!r.wide }; slot += r.wide ? 2 : 1; return p; });
    rules.forEach((r, i) => {
      if (t < r.t0) return; const k = popScale(t, r.t0), a = cl((t - r.t0) / 0.15);
      const w = place[i].wide ? 970 : 475, x = place[i].wide ? 55 : colX[place[i].col], y = y0 + place[i].row * gap + (1 - cl((t - r.t0) / 0.3)) * -20;
      K.save(); K.globalAlpha = a * (o.dim && o.dim(t) ? 0.45 : 1); K.translate(x + w / 2, y); K.scale(k, k); K.translate(-(x + w / 2), -y);
      const hot = o.hot === i || (Array.isArray(o.hot) && o.hot.includes(i));
      AP.card(K, x + w / 2, y, w, h, { r: 14, stroke: hot ? C.mint : 'rgba(255,255,255,0.14)', lw: hot ? 3 : 2 });
      numDot(K, x + 30, y, i + 1);
      if (Array.isArray(r.txt)) {
        let cx = x + 60; const sz = r.size || 25;
        r.txt.forEach((p, j) => { const on = t >= (p.t0 ?? 0), cur = on && !(r.txt[j + 1] && t >= r.txt[j + 1].t0); const s = (j ? ' · ' : '') ; if (j) { txt(K, '·', cx + 10, y, { size: sz, font: MONO, weight: 700, color: '#6c7790', align: 'center' }); cx += 22; } txt(K, p.s, cx, y + 1, { size: sz, font: MONO, weight: 800, color: cur ? C.yellow : on ? '#ffffff' : '#5d6782', align: 'left', ls: 1 }); cx += tw(K, p.s, sz, 800, MONO, 1) + 8; });
      } else {
        const sz = Math.min(r.size || 25, AP.fit(K, r.txt, 25, w - 80, 800, MONO));
        txt(K, r.txt, x + 60, y + 1, { size: sz, font: MONO, weight: 800, color: '#ffffff', align: 'left', ls: 1 });
      }
      K.restore();
    });
  };
  AP.steps = (K, t, n, o = {}) => {
    const y = o.y || 1580, w = o.w || 600, h = 104, t0 = o.t0 ?? -1;
    if (t < t0) return; const k = popScale(t, t0);
    K.save(); K.translate(540, y); K.scale(k, k); K.translate(-540, -y);
    AP.card(K, 540, y, w, h, { r: 22 });
    txt(K, AP.T('steps'), 540 - w / 2 + 34, y + 2, { size: 36, weight: 600, color: '#c9d2e3', align: 'left' });
    const lab = tw(K, AP.T('steps'), 36, 600);
    // rolling number: the change time is found from the puzzle (o.P) or o.tc
    const nx = 540 - w / 2 + 34 + lab + 30;
    const ch = o.tc != null ? cl((t - o.tc) / 0.3) : 1;
    K.save(); rr(K, nx - 6, y - 42, 90, 84, 10); K.clip();
    if (ch < 1 && n > 0) { txt(K, String(n - 1), nx, y + 2 - ch * 70, { size: 70, weight: 900, color: '#ffffff', align: 'left' }); txt(K, String(n), nx, y + 2 + (1 - ch) * 70, { size: 70, weight: 900, color: C.mint, align: 'left' }); }
    else txt(K, String(n), nx, y + 2, { size: 70, weight: 900, color: n && o.tc != null && t - o.tc < 0.6 ? C.mint : '#ffffff', align: 'left' });
    K.restore();
    if (o.chip) { const cw = Math.max(140, tw(K, o.chip, 24, 800, MONO) + 40), cx = 540 + w / 2 - 26 - cw / 2; rr(K, cx - cw / 2, y - 24, cw, 48, 12); K.fillStyle = '#26324f'; K.fill(); txt(K, o.chip, cx, y + 1, { size: 24, weight: 800, font: MONO, color: '#9fdcff' }); }
    if (o.tc != null && t > o.tc && t < o.tc + 0.8) { const u = (t - o.tc) / 0.8; txt(K, '+1', nx + 70, y - 40 - u * 50, { size: 34, weight: 900, color: rgba(C.mint, 1 - u) }); }
    K.restore();
  };
  AP.stepsAuto = (K, t, P, o = {}) => {   // steps panel wired to a puzzle (number, change time, latest move chip)
    const S = P.at(t); let tc = null; if (S.n > 0) { const s = P.steps[S.n - 1]; tc = s.t + s.dur * 0.55; }
    AP.steps(K, t, S.n, Object.assign({ tc, chip: S.last || o.chip0 }, o));
  };
  AP.headline = (K, t, t0, t1, title, sub, o = {}) => {
    if (t < t0 || (t1 != null && t > t1 + 0.25)) return;
    const y = o.y || 480, k = popScale(t, t0) * (t1 != null ? smooth((t1 + 0.25 - t) / 0.25) : 1);
    const ts = o.size || 66, w = Math.max(tw(K, title, ts, 900), sub ? tw(K, sub, 24, 700, MONO) : 0) + 90, h = sub ? ts + 70 : ts + 40;
    K.save(); K.translate(540, y); K.scale(k, k); K.translate(-540, -y);
    AP.card(K, 540, y, w, h, { r: 22 });
    txt(K, title, 540, y - (sub ? 16 : 0), { size: ts, weight: 900, color: o.col || C.coral });
    if (sub) txt(K, sub, 540, y + ts / 2 + 10, { size: 24, weight: 700, font: MONO, color: '#c9d2e3' });
    K.restore();
  };
  AP.known = (K, t, t0, t1, title, items, question, o = {}) => {
    if (t < t0 || (t1 != null && t > t1 + 0.25)) return;
    const y = o.y || 600, w = o.w || 800, rowH = 54, h = 90 + items.length * rowH + (question ? 70 : 10);
    const k = popScale(t, t0) * (t1 != null ? smooth((t1 + 0.25 - t) / 0.25) : 1);
    K.save(); K.translate(540, y); K.scale(k, k); K.translate(-540, -y);
    AP.card(K, 540, y, w, h, { r: 24 });
    const top = y - h / 2;
    txt(K, title || AP.T('known'), 540, top + 46, { size: 30, weight: 800, font: MONO, color: C.mint, ls: 2 });
    items.forEach((s, i) => { const ti = t0 + 0.15 + i * 0.12, a = cl((t - ti) / 0.2); K.globalAlpha = a; numDot(K, 540 - w / 2 + 50, top + 100 + i * rowH, i + 1, 16); txt(K, s, 540 - w / 2 + 82, top + 101 + i * rowH, { size: Math.min(30, AP.fit(K, s, 30, w - 130, 600, FIG)), weight: 600, color: '#ffffff', align: 'left' }); K.globalAlpha = 1; });
    if (question) txt(K, question, 540, top + h - 44, { size: 36, weight: 900, color: C.yellow });
    K.restore();
  };
  AP.think = (K, t, t0, secs = 3, o = {}) => {
    const dur = o.dur ?? secs; if (t < t0 || t > t0 + dur + 0.3) return;
    const x = o.x || 540, y = o.y || 900, r = 70, u = (t - t0) / dur, k = popScale(t, t0) * smooth((t0 + dur + 0.3 - t) / 0.3);
    const left = Math.max(1, Math.ceil(secs * (1 - u)));
    K.save(); K.translate(x, y); K.scale(k, k);
    ell(K, 0, 0, r + 14, r + 14); K.fillStyle = 'rgba(16,22,38,0.94)'; K.fill();
    K.strokeStyle = '#2b3550'; K.lineWidth = 12; ell(K, 0, 0, r, r); K.stroke();
    const fr = (secs * (1 - u)) % 1 || 1;
    K.strokeStyle = C.mint; K.lineCap = 'round'; K.beginPath(); K.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * fr); K.stroke(); K.lineCap = 'butt';
    const pu = 1 + 0.12 * Math.max(0, 1 - ((secs * (1 - u)) % 1) * 4) * 0;
    txt(K, String(left), 0, 4, { size: 74 * pu, weight: 900, color: '#ffffff' });
    const lab = o.label || AP.T('think'), lw = tw(K, lab.toUpperCase(), 24, 800, MONO, 1) + 46;
    rr(K, -lw / 2, r + 34, lw, 50, 25); K.fillStyle = 'rgba(16,22,38,0.94)'; K.fill(); K.strokeStyle = C.mint; K.lineWidth = 2.5; K.stroke();
    txt(K, lab.toUpperCase(), 0, r + 60, { size: 24, weight: 800, font: MONO, color: '#ffffff', ls: 1 });
    K.restore();
  };
  AP.badge = (K, t, t0, s, o = {}) => {
    if (t < t0 || (o.t1 != null && t > o.t1 + 0.2)) return;
    const x = o.x || 540, y = o.y || 620, size = o.size || 76, dt = t - t0;
    const k = dt < 0.12 ? lp(2.2, 1, dt / 0.12) : 1 + Math.exp(-dt * 7) * Math.sin(dt * 30) * 0.06;
    const w = tw(K, s, size, 900, FIG) + 70, h = size + 40;
    K.save(); K.translate(x, y); K.rotate((o.rot ?? -6) * DEG); K.scale(k, k); K.globalAlpha = cl(dt / 0.08) * (o.t1 != null ? smooth((o.t1 + 0.2 - t) / 0.2) : 1);
    K.shadowColor = 'rgba(10,15,30,0.35)'; K.shadowBlur = 20; K.shadowOffsetY = 10;
    rr(K, -w / 2, -h / 2, w, h, 18); K.fillStyle = o.col || C.mint; K.fill(); K.shadowBlur = 0; K.shadowOffsetY = 0;
    K.strokeStyle = C.navy; K.lineWidth = 6; K.stroke(); rr(K, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 12); K.strokeStyle = rgba(C.navy, 0.35); K.lineWidth = 3; K.stroke();
    txt(K, s, 0, 4, { size, weight: 900, italic: true, color: C.navy });
    K.restore();
    if (dt < 0.6) { const u = dt / 0.6; K.save(); K.strokeStyle = rgba(o.col || C.mint, 1 - u); K.lineWidth = 8 * (1 - u); ell(K, x, y, w * 0.5 + u * 160, h * 0.5 + u * 120); K.stroke(); K.restore(); }
  };
  AP.chip = (K, x, y, s, o = {}) => {
    const size = o.size || 28, w = tw(K, s, size, 800, MONO, 1) + 48, h = size + 30, k = o.k ?? 1; if (k <= 0) return;
    K.save(); K.translate(x, y); K.scale(k, k);
    rr(K, -w / 2, -h / 2, w, h, h / 2); K.fillStyle = o.col || C.mint; K.fill(); if (o.glow) { K.shadowColor = o.col || C.mint; K.shadowBlur = 24; K.fill(); }
    txt(K, s, 0, 2, { size, weight: 800, font: MONO, color: o.fg || C.navy, ls: 1 }); K.restore();
  };
  AP.meter = (K, x, y, label, v, o = {}) => {
    const w = 270, h = 52; AP.card(K, x, y, w, h, { r: 14 });
    txt(K, label || AP.T('patience'), x - w / 2 + 20, y + 1, { size: 20, weight: 800, font: MONO, color: '#e8ecf5', align: 'left', ls: 1 });
    const col = v > 0.6 ? '#43e37a' : v > 0.3 ? C.yellow : C.coral;
    for (let i = 0; i < 4; i++) { rr(K, x + w / 2 - 124 + i * 26, y - 14, 18, 28, 4); K.fillStyle = (i + 1) / 4 <= v + 0.01 ? col : '#2b3550'; K.fill(); }
  };
  AP.history = (K, t, P, o = {}) => {
    const S = P.at(t), y = o.y || 470, items = []; for (let k = 0; k < S.n; k++) items.push(P.label(k));
    const ws = items.map(s => tw(K, s, 20, 800, MONO) + 50), total = ws.reduce((a, b) => a + b, 0) + 10 * (ws.length - 1);
    let x = 540 - total / 2;
    items.forEach((s, k) => { const st = P.steps[k], kk = popScale(t, st.t + st.dur * 0.55); K.save(); K.translate(x + ws[k] / 2, y); K.scale(kk, kk); AP.card(K, 0, 0, ws[k], 46, { r: 12 }); numDot(K, -ws[k] / 2 + 18, 0, k + 1, 11); txt(K, s, 10, 1, { size: 20, weight: 800, font: MONO, color: '#ffffff' }); K.restore(); x += ws[k] + 10; });
  };

  // ═════════════ camera ═════════════
  AP.WIDE = { cx: 540, cy: 1030, z: 1.1 }; AP.RIM = { cx: 540, cy: 1090, z: 1.22 }; AP.JUGS = { cx: 540, cy: 1150, z: 1.34 }; AP.TOP = { cx: 540, cy: 930, z: 1.1 };
  AP.shot = (t, keys) => {
    if (!keys || !keys.length) return Object.assign({}, AP.WIDE);
    let cur = Object.assign({}, AP.WIDE, keys[0][1]);
    for (let i = 1; i < keys.length; i++) { const [tk, v] = keys[i]; if (t < tk) break; const u = ioc((t - tk) / (v.glide ?? 0.55)); const nv = Object.assign({}, cur, v); cur = { cx: lp(cur.cx, nv.cx, u), cy: lp(cur.cy, nv.cy, u), z: lp(cur.z, nv.z, u) }; }
    cur.z *= 1 + 0.006 * Math.sin(t * 0.7); cur.cx += Math.sin(t * 0.43) * 4;
    return cur;
  };
  AP.kick = (t, times, amp = 0.04) => { let k = 0; for (const t0 of times) { const dt = t - t0; if (dt >= 0 && dt < 0.6) k += amp * Math.exp(-dt * 7) * Math.cos(dt * 18); } return k; };

  // ═════════════ captions ═════════════
  AP.capEm = AP.capEm || {}; AP.capNoEm = AP.capNoEm || {}; AP.capBreak = AP.capBreak || {};
  AP.capStyle = Object.assign({ y: 330, size: 58, maxW: 800, lead: 0.12 }, AP.capStyle || {});
  const cleanW = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}%]/gu, '');
  const cleanCap = s => String(s).replace(/^[«"“'(]+|[»"”')]+$/g, '');
  const isStop = w => (typeof isStopWord === 'function' ? isStopWord(w) : false);
  let PH = null;
  function buildPhrases(K) {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const out = []; let cur = [];
    const flush = () => { if (cur.length) out.push(cur); cur = []; };
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || AP.capBreak[i] || cur.length >= 5) flush(); }
      cur.push(i);
    }
    flush();
    const S = AP.capStyle;
    return out.map((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => AP.capEm[i]);
      if (!em.length && !AP.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      const words = ix.map(i => cleanCap(ws[i].w));
      let fs = S.size; const width = () => words.reduce((a, w) => a + tw(K, w, fs, 800) , 0) + (words.length - 1) * fs * 0.28;
      let lines = [ix];
      if (width() > S.maxW && ix.length > 1) { let bk = 1, bw = 1e9; for (let k = 1; k < ix.length; k++) { const a = words.slice(0, k).reduce((q, w) => q + tw(K, w, fs, 800), 0), b = words.slice(k).reduce((q, w) => q + tw(K, w, fs, 800), 0); if (Math.max(a, b) < bw) { bw = Math.max(a, b); bk = k; } } lines = [ix.slice(0, bk), ix.slice(bk)]; }
      return { n, i0, i1, ix, em, lines, fs, show: Math.max(segStart, ws[i0].s - S.lead), seg: sg };
    }).map((p, k, arr) => { const nx = arr[k + 1]; p.end = nx ? nx.show : 1e9; if (nx && nx.show - ws[p.i1].e > 1.6) p.end = ws[p.i1].e + 0.9; return p; });
  }
  AP.phrases = K => (PH || (PH = buildPhrases(K)));
  AP.capHide = AP.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.25; });
  AP.captions = (K, t) => {
    if (AP.capHide(t)) return;
    const ws = WORDS, S = AP.capStyle; const p = AP.phrases(K).find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, lh = fs * 1.18, sp = fs * 0.28;
    const lineW = Ln => Ln.reduce((a, i) => a + tw(K, cleanCap(ws[i].w), fs, 800), 0) + sp * (Ln.length - 1);
    const maxw = Math.max(...p.lines.map(lineW));
    const h = p.lines.length * lh + 30, y0 = S.y - h / 2;
    const fade = cl((p.end - t) / 0.12) * cl((t - p.show) / 0.1);
    K.save(); K.globalAlpha = fade;
    AP.card(K, 540, S.y, maxw + 60, h, { r: 20, fill: 'rgba(16,22,38,0.82)', stroke: 'rgba(255,255,255,0.08)' });
    p.lines.forEach((Ln, li) => {
      let x = 540 - lineW(Ln) / 2; const y = y0 + 15 + lh * (li + 0.5);
      Ln.forEach(i => {
        const s = cleanCap(ws[i].w), w = tw(K, s, fs, 800), ta = ws[i].s - S.lead;
        const a = cl((t - ta) / 0.08); const rise = (1 - cl((t - ta) / 0.15)) * 10;
        const em = p.em.includes(i);
        if (a > 0) { K.globalAlpha = fade * a; txt(K, s, x + w / 2, y + rise, { size: fs, weight: 800, color: em ? C.mint : '#ffffff' }); }
        else { K.globalAlpha = fade * 0.22; txt(K, s, x + w / 2, y, { size: fs, weight: 800, color: '#ffffff' }); }
        x += w + sp;
      });
    });
    K.restore();
  };

  // ═════════════ stage ═════════════
  AP.stage = (K, t, o = {}, fn) => {
    const cam = Object.assign({}, AP.WIDE, o.cam || {});
    const sky = o.sky || 'day';
    const SK = getCache('sky_' + sky, SW, 1100, c => skyDraw(c, sky));
    const TN = getCache('town', SW, 2200, townDraw);
    const FB = getCache('fback', SW, 1500, fountainBack), FF = getCache('ffront', SW, 1500, fountainFront);
    const world = (c) => { c.translate(540, 1000); c.scale(cam.z, cam.z); c.translate(-cam.cx, -cam.cy); };
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    K.fillStyle = '#9fd6f5'; K.fillRect(0, 0, SW, SH);
    // sky (parallax: moves at 40 %)
    K.save(); const pz = 1 + (cam.z - 1) * 0.4; K.translate(540, 1000); K.scale(pz, pz); K.translate(-(540 + (cam.cx - 540) * 0.4), -(1000 + (cam.cy - 1000) * 0.4));
    K.drawImage(SK, 0, 0, SW, 1100);
    for (let k = 0; k < 4; k++) { const sp = 6 + k * 3, x = ((k * 330 + t * sp) % 1500) - 210, y = [190, 560, 420, 700][k]; cloud(K, x, y, [1, 0.8, 0.65, 0.55][k], k > 1 ? 0.9 : 1); }
    K.restore();
    K.save(); world(K);
    K.drawImage(TN, 0, 0, SW, 2200);
    // live town
    bunting(K, 300, 630, 712, 600, 70, t, 0); bunting(K, 888, 600, 1100, 640, 40, t, 3); bunting(K, -20, 680, 268, 620, 50, t, 1);
    laundry(K, t); clockHands(K, t);
    AP.pigeon(K, 360, 512, 0.9, t, 1); AP.pigeon(K, 610, 655, 0.8, t, 2.4); AP.pigeon(K, 960, 554, 0.85, t, 4.1);
    if (sky === 'tarde') { K.fillStyle = 'rgba(255,170,90,0.12)'; K.fillRect(-300, 0, SW + 600, 2200); }
    if (o.mid) { try { o.mid(K, t); } catch (e) { console.error('pueblo mid @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    if (o.fountain !== false) {
      K.drawImage(FB, 0, 0, SW, 1500); waterLive(K, t); pillar(K, t); K.drawImage(FF, 0, 0, SW, 1500);
    }
    if (fn) { try { fn(K, t); } catch (e) { console.error('pueblo scene @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    K.restore();
    if (o.dim) { K.fillStyle = `rgba(14,20,36,${0.42 * cl(o.dim)})`; K.fillRect(0, 0, SW, SH); }
    // soft vignette
    const vg = K.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,20,10,0.22)'); K.fillStyle = vg; K.fillRect(0, 0, SW, SH);
    if (o.hud) { try { o.hud(K, t); } catch (e) { console.error('pueblo hud @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    if (o.captions !== false) { try { AP.captions(K, t); } catch (e) { console.error('pueblo captions: ' + e.message); } }
    K.restore();
  };
})();
