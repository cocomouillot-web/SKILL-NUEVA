/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ deco_kit.js · format "art-deco" · 1930s ART DECO POSTER kit (window.DECO) ═══════════════════════
// A 1930s poster in black lacquer and gold, as pure-of-t drawing functions: polished lacquer grounds, gold that catches a moving
// light, stepped frames traced by thin double rules, sunbursts and fans, stepped towers with lit windows, marquee bulbs that switch
// on one by one, tall spaced capitals. Generic pieces only: no real building, brand, film or poster is copied.
// Draw everything on K in SCREEN space from back(T, K, t); captions from top(). reel.json: "captions": false, "presenter": false.
//
// ── FONTS ── Barlow Condensed 600/700 (tall spaced capitals: titles, captions), Playfair Display 700/900 (numerals, serif accents).
//    DECO.font(size, weight = 600) · DECO.serif(size, weight = 800)
//
// ── PALETTE ── DECO.pal: lacquer, lacquer2, gold, goldL, goldD, ivory, jade, cinnabar, bulb. Gold on black is the base; ivory for the
//    one thing that must read first; jade or cinnabar lacquer only as a second ground for a contrasting card.
//
// ── MATERIALS ──
//    DECO.gold(c, x0, y0, x1, y1, t, o)  gold gradient along a line with a light band sweeping across it (o: { speed: 0.35, dark })
//    DECO.goldFill(c, t, box)            the same, sized to a box [x, y, w, h]: use as fillStyle / strokeStyle
//    DECO.bg(K, t, o)                    full-bleed lacquer: polished gradient, moving reflection, faint embossed pattern.
//                                        o: { pattern: 'rays'|'fan'|'chevron'|'grid'|'none', tint: 'black'|'jade'|'cinnabar', cx, cy }
//
// ── ORNAMENT ──
//    DECO.frame(K, x, y, w, h, t, o)     stepped-corner double frame that traces on. o: { t0, dur: 0.7, step: 40, gap: 14, lw: 4,
//                                        bulbs: 0 (spacing px, 0 = none), bulbT0, bulbStep: 0.035, chase: true, fill: col (inside) }
//    DECO.bulbs(K, pts, t, o)            marquee bulbs on points that light one by one from o.t0 (o: { step: 0.04, r: 9, chase, order })
//    DECO.sunburst(K, cx, cy, r, t, o)   alternating gold / lacquer rays. o: { n: 36, p (0..1 grow), spin: 0.03, half: false, r0: 0 }
//    DECO.fan(K, cx, cy, r, p, t, o)     scalloped fan opening upward with p. o: { ribs: 9, rings: 3, rot }
//    DECO.chevrons(K, x, y, w, n, t, o)  stacked chevrons (o: { gap: 26, lw: 6, p, dir: 1 up / -1 down })
//    DECO.rule(K, x, y, w, p, t, o)      double rule with a diamond in the middle, drawn out from the centre with p
//    DECO.zigzag(K, x, y, w, t, o)       zigzag band (o: { h: 30, n: 18, lw: 4 })
//    DECO.glint(K, x, y, s, t, t0)       four-point sparkle that flashes at t0
//    DECO.speed(K, x, y, w, t, o)        three streamline speed bands (o: { p, gap: 22, lw: 10, dir: 1 })
//    DECO.beams(K, t, o)                 searchlight beams sweeping the night sky (o: { n: 3, y: 1500, xs: [...], p, speed: 0.55, a })
//
// ── OBJECTS (x, y = bottom centre unless noted) ──
//    DECO.tower(K, x, y, w, h, t, o)     stepped skyscraper: setbacks, gold piers, windows lighting with t, arched crown, spire.
//                                        o: { p (0..1 rise), tiers: 4, crown: 'arch'|'step'|'flat', spire: 0..1 (how far the spire is up),
//                                        spireH: 0.32 (of h), lit: 0..1, seed, ghost: false (spire drawn dashed inside the crown) }
//    DECO.column(K, x, y, w, h, t, o)    fluted column with a stepped capital
//    DECO.clock(K, x, y, r, t, o)        sunburst clock face (centre). o: { min (minutes shown), roman: true }
//    DECO.medallion(K, x, y, r, str, t, o) round gold plaque with text (centre). o: { t0, size, sub }
//    DECO.plaque(K, x, y, w, h, str, t, o) rectangular engraved plate (centre). o: { t0, size, bulbs: true }
//    DECO.profile(K, x, y, s, t, o)      geometric profile portrait (finger-wave bob), gold line on lacquer (centre). o: { look }
//    DECO.ruler(K, x, y0, y1, t, o)      vertical height ruler with ticks and a sliding marker (o: { marks: [[y, label]], at: y })
//
// ── LETTERING ──
//    DECO.title(K, str, x, y, o)         tall spaced gold capitals that light up letter by letter with a glint. o: { t, t0, size: 120,
//                                        ls: 0.18 (em), weight, serif: false, col: 'gold'|'ivory'|css, stagger: 0.04, align }
//
// ── CAMERA ── DECO.cam(K, t, keys, fn): keys [[t, cx, cy, z], ...] spring between framings (z 1 = whole frame); DECO.shake(t, times, amp)
//
// ── TRANSITIONS (call at the END of back() in BOTH scenes around the cut) ──
//    DECO.doors(K, t, cut, o)            two lacquer doors with gold inlay slide shut before the cut and open after (o: { dur: 0.28 })
//    DECO.fanWipe(K, t, cut, o)          a gold-ribbed fan sweeps over the frame and folds away (o: { dur: 0.3, x: 540, y: 1920 })
//
// ── CAPTIONS ── DECO.captions(K, t) in every scene's top(): the voice as a marquee line near the top (screen y ≈ 170-400): tall
//    spaced gold capitals between double rules; each word lights up as it is spoken, the key word in ivory with a sunburst flare.
//    DECO.capStyle = { y: 270, size: 82, maxW: 900, lead } · DECO.capEm / capNoEm / capBreak = { wordIdx: true } · DECO.capHide(t)
//
// Seeded randomness only (DECO.rng); nothing reads the clock.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const NS = window.DECO = {};
  // ═════════════ shared base: math, fonts, paths, camera, snapshots, caption phrases ═════════════
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ring = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3);
  const eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const ei = u => { u = cl(u); return u * u * u; };
  const pr = (t, t0, d) => cl((t - t0) / d);
  NS.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  Object.assign(NS, { spr, ring, nz, hs, cl, lp, eo, eio, ei, pr });
  // stop-motion clock: time quantised to fps steps (paper cut-outs, film)
  NS.step = (t, fps = 12) => Math.floor(t * fps + 1e-6) / fps;

  // fonts awaited before frame 0 (hooks the engine's asset loader)
  function awaitFonts(list, tag) {
    try {
      const _li = window.loadImg;
      if (typeof _li === 'function' && !_li['__' + tag]) {
        const wrapped = function (k, src) {
          if (k === '__' + tag + 'fonts') return Promise.all(list.map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
          return wrapped.prev(k, src);
        };
        wrapped.prev = _li; wrapped['__' + tag] = true; window.loadImg = wrapped;
      }
      if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__' + tag + 'fonts')) ASSETS.push(['__' + tag + 'fonts', '']);
    } catch (e) { console.warn(tag + ' fonts: ' + e.message); }
  }

  // path helpers
  const path = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); };
  const ellP = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, TAU); };
  const rrP = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const fillP = (c, col) => { c.fillStyle = col; c.fill(); };
  const strokeP = (c, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  NS.path = path; NS.ell = ellP;
  const MC = document.createElement('canvas').getContext('2d');
  const wrap = (str, font, maxW) => { MC.font = font; const out = []; let line = ''; for (const w of String(str).split(/\s+/)) { const tst = line ? line + ' ' + w : w; if (MC.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; } if (line) out.push(line); return out; };
  NS.wrap = wrap;
  const tw = (str, font) => { MC.font = font; return MC.measureText(str).width; };
  // spaced text (letter-spacing by hand, so it works everywhere). align: 'left' | 'center' | 'right'
  function spaced(c, str, x, y, ls, align = 'center', each) {
    const ch = [...String(str)], ws = ch.map(k => c.measureText(k).width), tot = ws.reduce((a, b) => a + b, 0) + ls * Math.max(0, ch.length - 1);
    let xx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
    const sa = c.textAlign; c.textAlign = 'left';
    ch.forEach((k, i) => { if (each) each(k, xx, y, i, ws[i]); else c.fillText(k, xx, y); xx += ws[i] + ls; });
    c.textAlign = sa; return tot;
  }
  const spacedW = (c, str, ls) => { const ch = [...String(str)]; return ch.reduce((a, k) => a + c.measureText(k).width, 0) + ls * Math.max(0, ch.length - 1); };
  NS.spaced = spaced; NS.spacedW = spacedW;

  // camera: keys [[t, cx, cy, z, rot?], ...] spring between framings (z 1 = whole frame), fn runs inside the transform
  NS.camAt = (t, keys, f = 1.3, z = 0.75) => {
    let cx = 540, cy = 960, zz = 1, r = 0;
    if (keys && keys.length) {
      [, cx, cy, zz, r = 0] = keys[0];
      for (let i = 1; i < keys.length; i++) { const [kt, kx, ky, kz, kr = 0] = keys[i]; if (t >= kt) { const u = spr(t - kt, f, z); cx = lp(cx, kx, u); cy = lp(cy, ky, u); zz = lp(zz, kz, u); r = lp(r, kr, u); } }
    }
    return { cx, cy, z: zz, r };
  };
  NS.cam = (c, t, keys, fn) => { const k = NS.camAt(t, keys); c.save(); c.translate(540, 960); c.rotate(k.r * D); c.scale(k.z, k.z); c.translate(-k.cx, -k.cy); fn(); c.restore(); };
  NS.shake = (t, times = [], amp = 14) => { let dx = 0, dy = 0; for (const tt of times) { dx += ring(t - tt, 11, 9) * amp; dy += ring(t - tt - 0.02, 13, 9) * amp * 0.6; } return [dx, dy]; };
  const SNAPS = {};
  NS.snap = (key, fn) => { if (!SNAPS[key]) { const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; fn(cv.getContext('2d')); SNAPS[key] = cv; } return SNAPS[key]; };
  const CACHE = {};
  NS.cached = (key, w, h, fn) => { if (!CACHE[key]) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h); CACHE[key] = cv; } return CACHE[key]; };
  // noise texture (cached): grain / paper fibres
  NS.noiseTex = (key, w, h, fn) => NS.cached('nz_' + key, w, h, (x, W_, H_) => { const id = x.createImageData(W_, H_), r = NS.rng(key.length * 977 + w); for (let i = 0; i < W_ * H_; i++) { const v = fn(r(), i % W_, (i / W_) | 0, r); id.data[i * 4] = v[0]; id.data[i * 4 + 1] = v[1]; id.data[i * 4 + 2] = v[2]; id.data[i * 4 + 3] = v[3]; } x.putImageData(id, 0, 0); });
  // jittered polygon (cut-paper / hand-cut edges): subdivide each edge and push points sideways
  NS.jag = (pts, amp = 3, seed = 1, seg = 26) => {
    const out = [], r = NS.rng(seed * 7919 + 13);
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / seg));
      const nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);
      for (let k = 0; k < n; k++) { const u = k / n, j = k === 0 ? 0 : (r() - 0.5) * 2 * amp; out.push([lp(x0, x1, u) + nx * j, lp(y0, y1, u) + ny * j]); }
    }
    return out;
  };

  // ═════════════ caption phrases (shared logic; each format draws them its own way) ═════════════
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {};
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  const endsP = w => /[.,!?;:…—]["'”’)]*$/.test(w);
  function buildPhrases() {
    const CS = NS.capStyle, ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []).concat(NS.cuts || []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || endsP(p.w) || ws[i].s - p.e > 0.35 || NS.capBreak[i] || cur.length >= CS.maxWords) { groups.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
    for (let k = 1; k < groups.length; k++) if (groups[k].length === 1 && groups[k - 1].length > 2 && seg(groups[k][0]) === seg(groups[k - 1][0]) && !endsP(ws[groups[k - 1][groups[k - 1].length - 1]].w)) groups[k].unshift(groups[k - 1].pop());
    const out = groups.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => NS.capEm[i]);
      if (!em.length && !NS.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], seg: sg, show: Math.max(segStart, ws[i0].s - CS.lead), em };
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], q = out[k - 1]; if (p.seg !== q.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[q.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.2; });
    // line breaking with the format's font (balanced 1-3 lines)
    out.forEach(p => {
      let fs = CS.size; const word = i => CS.up ? cleanCap(ws[i].w).toUpperCase() : cleanCap(ws[i].w);
      const mw = (i, f) => tw(word(i), CS.font(f, p.em.includes(i))) + (CS.ls || 0) * [...word(i)].length;
      const sp = f => tw(' ', CS.font(f)) + f * (CS.gap ?? 0.12);
      const W_ = (L, f) => L.reduce((a, i) => a + mw(i, f), 0) + sp(f) * (L.length - 1);
      const split = (L, n, f) => { if (n === 1 || L.length < 2) return [L]; let best = null, bw = 1e9; for (let k = 1; k < L.length; k++) { const a = [L.slice(0, k)], b = split(L.slice(k), n - 1, f), m = Math.max(...a.concat(b).map(x => W_(x, f))); if (m < bw) { bw = m; best = a.concat(b); } } return best; };
      let lines = [p.ix.slice()];
      if (W_(lines[0], fs) > CS.maxW) { lines = split(p.ix, 2, fs); if (Math.max(...lines.map(L => W_(L, fs))) > CS.maxW && (CS.maxLines || 3) > 2 && p.ix.length > 2) lines = split(p.ix, 3, fs); }
      const mx = Math.max(...lines.map(L => W_(L, fs)));
      if (mx > CS.maxW) fs = Math.floor(fs * CS.maxW / mx);
      p.fs = fs; p.lines = lines; p.word = word; p.mw = i => mw(i, fs); p.sp = sp(fs); p.lw = lines.map(L => W_(L, fs));
    });
    return out;
  }
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  NS.phrases = () => (PH || (PH = buildPhrases()));
  NS.capHide = NS.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.35; });
  NS.phraseAt = t => { if (NS.capHide(t)) return null; return NS.phrases().find(q => t >= q.show && t < q.end) || null; };
  // word appear time inside a phrase (0.001 for words already up at a scene start)
  NS.wordT = (p, i) => Math.max(p.show, WORDS[i].s - NS.capStyle.lead);

  // ═════════════ DECO: palette, fonts, gold ═════════════
  const DECO = NS;
  const pal = DECO.pal = {
    lacquer: '#0c0b0a', lacquer2: '#1b1814', lacquer3: '#2a251e', gold: '#c9a24a', goldL: '#f4dc93', goldD: '#6e4f1d',
    ivory: '#f2e8cf', jade: '#173f37', cinnabar: '#5e1512', bulb: '#ffeec0', amber: '#ffb347',
  };
  DECO.font = (size, weight = 600) => `${weight} ${size}px "Barlow Condensed", Fallback, sans-serif`;
  DECO.serif = (size, weight = 800) => `${weight} ${size}px "Playfair Display", Fallback, serif`;
  awaitFonts(['600 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', '800 100px "Barlow Condensed"', '700 100px "Playfair Display"', '900 100px "Playfair Display"', '500 100px "Playfair Display"'], 'deco');

  const GOLD = [[0, '#5a3d13'], [0.18, '#a47a2c'], [0.36, '#e9c874'], [0.5, '#c79d45'], [0.68, '#f2d58a'], [0.84, '#9b712a'], [1, '#56390f']];
  DECO.gold = (c, x0, y0, x1, y1, t = 0, o = {}) => {
    const g = c.createLinearGradient(x0, y0, x1, y1), s = ((t * (o.speed ?? 0.35) + (o.phase || 0)) % 1.6) - 0.3, k = o.dark || 0;
    const stops = GOLD.map(([p, col]) => [p, col]);
    [[s - 0.09, null], [s, '#fff6d6'], [s + 0.09, null]].forEach(([p, col]) => { if (p > 0 && p < 1) stops.push([p, col || '#e3c06c']); });
    stops.sort((a, b) => a[0] - b[0]).forEach(([p, col]) => g.addColorStop(cl(p), k ? mix(col, '#000000', k) : col));
    return g;
  };
  DECO.goldFill = (c, t, box, o) => { const [x, y, w, h] = box; return DECO.gold(c, x, y, x + w, y + h, t, o); };
  function mix(a, b, f) { const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lp(v, B[i], f))).join(',')})`; }
  DECO.mix = mix;

  // ═════════════ grounds ═════════════
  const patternTex = (kind, tint) => NS.cached('decopat_' + kind + tint, 1080, 1920, (x) => {
    x.strokeStyle = 'rgba(201,162,74,0.10)'; x.lineWidth = 2;
    if (kind === 'rays') { for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; x.beginPath(); x.moveTo(540, 1180); x.lineTo(540 + Math.cos(a) * 2400, 1180 + Math.sin(a) * 2400); x.stroke(); } for (let r = 160; r < 2200; r += 160) { x.beginPath(); x.arc(540, 1180, r, 0, TAU); x.stroke(); } }
    if (kind === 'fan') { for (let row = 0; row < 26; row++) for (let col = -1; col < 10; col++) { const cx = col * 120 + (row % 2) * 60, cy = row * 80; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx, cy, 60 - k * 18, Math.PI, 0); x.stroke(); } } }
    if (kind === 'chevron') { for (let row = -2; row < 40; row++) { x.beginPath(); for (let col = 0; col <= 18; col++) x.lineTo(col * 60, row * 60 + (col % 2 ? 30 : 0)); x.stroke(); } }
    if (kind === 'grid') { for (let i = 0; i < 1080; i += 90) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1920); x.stroke(); } for (let j = 0; j < 1920; j += 90) { x.beginPath(); x.moveTo(0, j); x.lineTo(1080, j); x.stroke(); } }
  });
  DECO.bg = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const base = o.tint === 'jade' ? ['#0b1f1b', '#173f37', '#08140f'] : o.tint === 'cinnabar' ? ['#250807', '#5e1512', '#160403'] : ['#070605', '#1d1915', '#050404'];
    const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, base[0]); g.addColorStop(0.45, base[1]); g.addColorStop(1, base[2]);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const r = c.createRadialGradient(o.cx ?? 540, o.cy ?? 820, 50, o.cx ?? 540, o.cy ?? 820, 1100); r.addColorStop(0, 'rgba(255,220,150,0.10)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = r; c.fillRect(0, 0, 1080, 1920);
    if ((o.pattern || 'rays') !== 'none') c.drawImage(patternTex(o.pattern || 'rays', o.tint || ''), 0, 0);
    // a slow reflection streak across the lacquer
    const sx = ((t * 0.12) % 1.8 - 0.4) * 1080, rg = c.createLinearGradient(sx - 260, 0, sx + 260, 400);
    rg.addColorStop(0, 'rgba(255,240,210,0)'); rg.addColorStop(0.5, 'rgba(255,240,210,0.05)'); rg.addColorStop(1, 'rgba(255,240,210,0)');
    c.fillStyle = rg; c.fillRect(0, 0, 1080, 1920);
    const v = c.createRadialGradient(540, 960, 600, 540, 960, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
    c.fillStyle = v; c.fillRect(0, 0, 1080, 1920); c.restore();
  };

  // ═════════════ ornament ═════════════
  const stepRect = (x, y, w, h, s) => [[x + s, y], [x + w - s, y], [x + w - s, y + s], [x + w, y + s], [x + w, y + h - s], [x + w - s, y + h - s], [x + w - s, y + h], [x + s, y + h], [x + s, y + h - s], [x, y + h - s], [x, y + s], [x + s, y + s]];
  const perim = pts => pts.reduce((a, p, i) => a + Math.hypot(pts[(i + 1) % pts.length][0] - p[0], pts[(i + 1) % pts.length][1] - p[1]), 0);
  const along = (pts, sp) => { const out = []; const L = perim(pts), n = Math.max(1, Math.floor(L / sp)); let k = 0, acc = 0; for (let i = 0; i < pts.length && k < n; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (k < n && k * L / n <= acc + d) { const u = (k * L / n - acc) / (d || 1); out.push([lp(a[0], b[0], u), lp(a[1], b[1], u)]); k++; } acc += d; } return out; };
  DECO.stepRect = stepRect;
  const traced = (c, pts, p, style, lw) => { if (p <= 0) return; const L = perim(pts); c.save(); path(c, pts); c.setLineDash([L * cl(p), L + 10]); c.lineDashOffset = 0; c.strokeStyle = style; c.lineWidth = lw; c.lineJoin = 'miter'; c.stroke(); c.restore(); };
  DECO.frame = (c, x, y, w, h, t, o = {}) => {
    const p = o.t0 !== undefined ? eio((t - o.t0) / (o.dur || 0.7)) : 1, s = o.step ?? 40, g = o.gap ?? 14, gs = DECO.gold(c, x, y, x + w, y + h, t);
    if (o.fill && p > 0) { c.save(); c.globalAlpha = cl(p * 2); path(c, stepRect(x, y, w, h, s)); fillP(c, o.fill); c.restore(); }
    traced(c, stepRect(x, y, w, h, s), p, gs, o.lw || 4);
    traced(c, stepRect(x + g, y + g, w - 2 * g, h - 2 * g, Math.max(4, s - g * 0.6)), p, gs, (o.lw || 4) * 0.55);
    if (o.bulbs) DECO.bulbs(c, along(stepRect(x - g * 0.9, y - g * 0.9, w + g * 1.8, h + g * 1.8, s + g * 0.6), o.bulbs), t, { t0: o.bulbT0 ?? (o.t0 ?? 0) + 0.3, step: o.bulbStep || 0.035, r: o.bulbR || 8, chase: o.chase !== false, order: 'top' });
  };
  DECO.bulbs = (c, pts, t, o = {}) => {
    const n = pts.length, step = o.step || 0.04, r = o.r || 9;
    let ord = pts.map((p, i) => i);
    if (o.order === 'top') { const cx = pts.reduce((a, p) => a + p[0], 0) / n; ord = pts.map((p, i) => i).sort((a, b) => (pts[a][1] - pts[b][1]) * 0.4 + Math.abs(pts[a][0] - cx) - Math.abs(pts[b][0] - cx) * 1); const rank = []; ord.forEach((i, k) => rank[i] = k); ord = rank; }
    pts.forEach(([x, y], i) => {
      const k = ord[i], dt = t - ((o.t0 ?? 0) + k * step);
      let on = dt < 0 ? 0 : cl(dt / 0.06) * (dt < 0.25 ? 0.75 + 0.25 * Math.cos(dt * 60) : 1);
      if (on > 0 && o.chase && dt > 0.4) on *= 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(t * 7 - i * 0.9));
      ellP(c, x, y, r + 2.5, r + 2.5); fillP(c, '#3b2b10');
      if (on > 0) { const g = c.createRadialGradient(x, y, 0, x, y, r * 3.4); g.addColorStop(0, `rgba(255,236,170,${0.55 * on})`); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8); }
      ellP(c, x, y, r, r); fillP(c, on > 0 ? mix('#5a4318', '#fff4cf', on) : '#4a3714');
      if (on > 0.5) { ellP(c, x - r * 0.3, y - r * 0.35, r * 0.32, r * 0.25); fillP(c, `rgba(255,255,255,${0.8 * on})`); }
    });
  };
  DECO.sunburst = (c, cx, cy, r, t, o = {}) => {
    const n = o.n || 36, p = o.p ?? 1, r0 = o.r0 || 0; if (p <= 0) return;
    const R = r * eo(p), a0 = (o.spin ?? 0.03) * t, g = DECO.gold(c, cx - R, cy - R, cx + R, cy + R, t);
    c.save(); c.globalAlpha = o.alpha ?? 0.9;
    for (let i = 0; i < n; i++) {
      if (i % 2) continue; const a = a0 + i / n * TAU, b = a + TAU / n;
      if (o.half && (Math.sin(a) > 0.02 || Math.sin(b) > 0.02)) continue;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(b) * R, cy + Math.sin(b) * R); c.lineTo(cx + Math.cos(b) * r0, cy + Math.sin(b) * r0); c.closePath(); c.fillStyle = g; c.fill();
    }
    c.restore();
    const f = c.createRadialGradient(cx, cy, R * 0.3, cx, cy, R); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(8,7,6,0.85)'); c.fillStyle = f; c.beginPath(); c.arc(cx, cy, R + 1, 0, TAU); c.fill();
  };
  DECO.fan = (c, cx, cy, r, p, t, o = {}) => {
    if (p <= 0) return; const ribs = o.ribs || 9, half = Math.PI * eo(p), a0 = -Math.PI / 2 - half / 2 + (o.rot || 0) * D, g = DECO.gold(c, cx - r, cy - r, cx + r, cy, t);
    c.save();
    c.beginPath(); c.moveTo(cx, cy); for (let i = 0; i <= ribs * 6; i++) { const a = a0 + half * i / (ribs * 6), bump = Math.abs(Math.sin(i / 6 * Math.PI)) * r * 0.05; c.lineTo(cx + Math.cos(a) * (r - bump), cy + Math.sin(a) * (r - bump)); } c.closePath();
    c.fillStyle = o.fill || pal.lacquer2; c.fill(); c.strokeStyle = g; c.lineWidth = 4; c.stroke();
    for (let i = 0; i <= ribs; i++) { const a = a0 + half * i / ribs; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95); c.strokeStyle = g; c.lineWidth = 3; c.stroke(); }
    for (let k = 1; k <= (o.rings || 3); k++) { c.beginPath(); c.arc(cx, cy, r * k / ((o.rings || 3) + 1), a0, a0 + half); c.strokeStyle = g; c.lineWidth = 3; c.stroke(); }
    c.beginPath(); c.arc(cx, cy, r * 0.12, a0, a0 + half); c.lineTo(cx, cy); c.fillStyle = g; c.fill();
    c.restore();
  };
  DECO.chevrons = (c, x, y, w, n, t, o = {}) => {
    const gap = o.gap || 26, dir = o.dir || 1, g = DECO.gold(c, x - w / 2, y, x + w / 2, y + n * gap, t);
    for (let i = 0; i < n; i++) { const u = o.t0 !== undefined ? eo((t - o.t0 - i * 0.05) / 0.3) : 1; if (u <= 0) continue; const yy = y + i * gap * dir; c.save(); c.globalAlpha = u; c.beginPath(); c.moveTo(x - w / 2, yy + w * 0.25 * dir); c.lineTo(x, yy); c.lineTo(x + w / 2, yy + w * 0.25 * dir); c.strokeStyle = g; c.lineWidth = o.lw || 6; c.lineJoin = 'miter'; c.stroke(); c.restore(); }
  };
  DECO.rule = (c, x, y, w, p, t, o = {}) => {
    if (p <= 0) return; const hw = w / 2 * eio(p), g = DECO.gold(c, x - w / 2, y, x + w / 2, y, t);
    c.fillStyle = g; c.fillRect(x - hw, y - 6, hw * 2, 3); c.fillRect(x - hw, y + 3, hw * 2, 3);
    path(c, [[x, y - 16], [x + 16, y], [x, y + 16], [x - 16, y]]); c.fill(); path(c, [[x, y - 8], [x + 8, y], [x, y + 8], [x - 8, y]]); fillP(c, pal.lacquer);
    if (o.ends !== false) [-1, 1].forEach(sg => { path(c, [[x + sg * hw, y - 9], [x + sg * (hw + 9), y], [x + sg * hw, y + 9], [x + sg * (hw - 9), y]]); c.fillStyle = g; c.fill(); });
  };
  DECO.zigzag = (c, x, y, w, t, o = {}) => { const n = o.n || 18, h = o.h || 30; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x + w * i / n, y + (i % 2 ? h : 0)); c.strokeStyle = DECO.gold(c, x, y, x + w, y + h, t); c.lineWidth = o.lw || 4; c.lineJoin = 'miter'; c.stroke(); };
  DECO.glint = (c, x, y, s, t, t0) => {
    const dt = t - t0; if (dt < 0 || dt > 0.7) return; const k = Math.sin(cl(dt / 0.7) * Math.PI) * s;
    c.save(); c.translate(x, y); c.rotate(dt * 1.5); c.fillStyle = '#fff8e0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? 6 * k / 30 : 30 * k / 30 * 1.6; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill();
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 40 * k / 30); g.addColorStop(0, 'rgba(255,240,200,0.6)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.restore();
  };
  DECO.beams = (c, t, o = {}) => {
    const n = o.n || 3, y = o.y ?? 1500, p = o.p ?? 1; if (p <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const x = (o.xs && o.xs[i]) ?? lp(180, 900, n > 1 ? i / (n - 1) : 0.5), a = -Math.PI / 2 + Math.sin(t * (o.speed ?? 0.55) + i * 2.1) * 0.42, L = 2200 * eo(p), wd = 0.055;
      const g = c.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L); g.addColorStop(0, `rgba(255,236,180,${0.22 * (o.a ?? 1)})`); g.addColorStop(1, 'rgba(255,236,180,0)');
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - wd) * L, y + Math.sin(a - wd) * L); c.lineTo(x + Math.cos(a + wd) * L, y + Math.sin(a + wd) * L); c.closePath(); c.fillStyle = g; c.fill();
    }
    c.restore();
  };
  DECO.speed = (c, x, y, w, t, o = {}) => {
    const p = o.p ?? 1, gap = o.gap || 22, lw = o.lw || 10, g = DECO.gold(c, x, y, x + w, y, t);
    for (let i = 0; i < 3; i++) { const u = eo(cl(p * 1.4 - i * 0.2)); if (u <= 0) continue; const ww = w * u * (1 - i * 0.12); c.beginPath(); c.moveTo(x, y + i * gap); c.lineTo(x + ww * (o.dir || 1), y + i * gap); c.strokeStyle = g; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }
  };

  // ═════════════ objects ═════════════
  DECO.tower = (c, x, y, w, h, t, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return { top: [x, y], tip: null };
    const tiers = o.tiers || 4, seed = o.seed || 1, lit = o.lit ?? 1, gx = DECO.gold(c, x - w / 2, y - h, x + w / 2, y, t, { phase: seed * 0.3 });
    const fr = [0.4, 0.2, 0.13, 0.08, 0.06].slice(0, tiers), wf = [1, 0.8, 0.62, 0.47, 0.36];
    c.save(); c.beginPath(); c.rect(x - w, -4000, w * 2, y + 4000 - 0); c.clip(); c.translate(0, (1 - eo(p)) * h * 1.05);
    let yy = y, blocks = [];
    fr.forEach((f, i) => { const bh = h * f, bw = w * wf[i]; blocks.push([x - bw / 2, yy - bh, bw, bh]); yy -= bh; });
    const crownH = h * 0.1, crownW = w * wf[tiers] * 1.0, top = yy;
    // body blocks
    blocks.forEach(([bx, by, bw, bh], i) => {
      const bg = c.createLinearGradient(bx, 0, bx + bw, 0); bg.addColorStop(0, '#2a241b'); bg.addColorStop(0.5, '#3a3226'); bg.addColorStop(1, '#16130f');
      c.fillStyle = bg; c.fillRect(bx, by, bw, bh);
      // windows
      const cols = Math.max(3, Math.round(bw / 26)), rows = Math.max(2, Math.round(bh / 30)), cw = bw / cols;
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        const id = seed * 1000 + i * 300 + r * 17 + k, on = hs(id) < lit * 0.7 && hs(id + Math.floor(t * 0.5 + hs(id) * 9)) > 0.15;
        c.fillStyle = on ? (hs(id * 3) > 0.5 ? '#ffd98a' : '#f6c36a') : '#0d0b09'; c.fillRect(bx + k * cw + cw * 0.3, by + 10 + r * (bh - 14) / rows, cw * 0.4, (bh - 14) / rows * 0.55);
      }
      // gold piers + ledge
      c.fillStyle = gx; for (let k = 0; k <= cols; k += 2) c.fillRect(bx + k * cw - 1.5, by, 3, bh);
      c.fillRect(bx - 6, by - 5, bw + 12, 8); c.strokeStyle = gx; c.lineWidth = 3; c.strokeRect(bx, by, bw, bh);
    });
    // crown
    const kind = o.crown || 'arch';
    if (kind === 'arch') {
      for (let k = 0; k < 4; k++) {
        const aw = crownW * (1 - k * 0.2), ay = top - k * crownH * 0.32, ar = aw / 2;
        c.beginPath(); c.moveTo(x - ar, ay); c.arc(x, ay, ar, Math.PI, 0); c.closePath(); c.fillStyle = '#211c15'; c.fill(); c.strokeStyle = gx; c.lineWidth = 4; c.stroke();
        for (let j = 0; j < 7; j++) { const a = Math.PI + (j + 0.5) / 7 * Math.PI, rx = x + Math.cos(a) * ar * 0.78, ry = ay + Math.sin(a) * ar * 0.78; path(c, [[rx, ry - 9], [rx + 5, ry + 6], [rx - 5, ry + 6]]); fillP(c, hs(j + k * 7 + seed) < lit ? '#ffe3a0' : '#0d0b09'); }
      }
    } else if (kind === 'step') {
      for (let k = 0; k < 4; k++) { const sw = crownW * (1 - k * 0.22), sh = crownH * 0.3; c.fillStyle = '#2a241b'; c.fillRect(x - sw / 2, top - (k + 1) * sh, sw, sh); c.strokeStyle = gx; c.lineWidth = 3; c.strokeRect(x - sw / 2, top - (k + 1) * sh, sw, sh); }
    }
    const crownTop = kind === 'arch' ? top - crownH * 0.32 * 3 - crownW * 0.4 * 0.5 : kind === 'step' ? top - crownH * 1.2 : top;
    // spire: hidden (ghost) or rising out of the crown
    const sH = h * (o.spireH ?? 0.32), sp = cl(o.spire ?? 1), baseY = top - crownH * 0.2;
    if (o.ghost) { c.save(); c.setLineDash([12, 9]); path(c, [[x - 12, baseY], [x, baseY - sH * 0.95], [x + 12, baseY]]); c.strokeStyle = pal.ivory; c.lineWidth = 4; c.stroke(); c.restore(); }
    if (sp > 0) {
      c.save(); c.beginPath(); c.rect(x - 60, crownTop - sH - 10, 120, sH + 12 + (crownTop - baseY) + 4000); c.rect(x - 60, -4000, 120, 4000 + crownTop + 1); c.restore();
      const tipY = lp(baseY, crownTop - sH * 0.95 + (baseY - crownTop), sp) - (baseY - crownTop) * sp;
      c.save(); c.beginPath(); c.rect(x - 80, -4000, 160, 4000 + crownTop + 2); c.clip();
      path(c, [[x - 11, tipY + sH], [x, tipY], [x + 11, tipY + sH]]); c.fillStyle = DECO.gold(c, x - 11, tipY, x + 11, tipY + sH, t); c.fill(); c.restore();
      o._tip = [x, tipY];
    }
    c.restore();
    return { top: [x, crownTop + (1 - eo(p)) * h * 1.05], tip: o._tip ? [x, o._tip[1] + (1 - eo(p)) * h * 1.05] : null };
  };
  DECO.column = (c, x, y, w, h, t, o = {}) => {
    const g = DECO.gold(c, x - w / 2, y - h, x + w / 2, y, t, { phase: 0.4 });
    const bg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); bg.addColorStop(0, '#15120e'); bg.addColorStop(0.5, '#342d22'); bg.addColorStop(1, '#100e0b');
    c.fillStyle = bg; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = g;
    for (let k = 1; k < 6; k++) c.fillRect(x - w / 2 + k * w / 6 - 1.5, y - h + 40, 3, h - 80);
    for (let k = 0; k < 3; k++) { c.fillRect(x - w / 2 - 10 - k * 8, y - h + k * 12 - 36, w + 20 + k * 16, 10); c.fillRect(x - w / 2 - 10 - k * 8, y - k * 12 + 26, w + 20 + k * 16, 10); }
  };
  DECO.clock = (c, x, y, r, t, o = {}) => {
    const g = DECO.gold(c, x - r, y - r, x + r, y + r, t);
    ellP(c, x, y, r + 14, r + 14); fillP(c, '#0a0908'); c.lineWidth = 8; c.strokeStyle = g; c.stroke();
    DECO.sunburst(c, x, y, r, t, { n: 24, spin: 0, alpha: 0.35 });
    ellP(c, x, y, r, r); c.lineWidth = 3; c.strokeStyle = g; c.stroke();
    c.font = DECO.serif(r * 0.26, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = g;
    [['XII', 0], ['III', 3], ['VI', 6], ['IX', 9]].forEach(([s, k]) => { const a = k / 12 * TAU - Math.PI / 2; c.fillText(s, x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74); });
    for (let k = 0; k < 60; k++) { const a = k / 60 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93); c.lineTo(x + Math.cos(a) * r * (k % 5 ? 0.97 : 0.88), y + Math.sin(a) * r * (k % 5 ? 0.97 : 0.88)); c.lineWidth = k % 5 ? 2 : 5; c.strokeStyle = g; c.stroke(); }
    const min = o.min ?? t * 2, mA = min / 60 * TAU - Math.PI / 2, hA = (o.hour ?? 3 + min / 60) / 12 * TAU - Math.PI / 2;
    const hand = (a, L, wd) => { c.save(); c.translate(x, y); c.rotate(a); path(c, [[-L * 0.15, 0], [0, -wd], [L, 0], [0, wd]]); c.fillStyle = pal.ivory; c.fill(); c.restore(); };
    hand(hA, r * 0.5, 12); hand(mA, r * 0.8, 9); ellP(c, x, y, 12, 12); c.fillStyle = g; c.fill();
  };
  DECO.medallion = (c, x, y, r, str, t, o = {}) => {
    const u = o.t0 !== undefined ? eo((t - o.t0) / 0.5) : 1; if (u <= 0) return;
    c.save(); c.translate(x, y); c.scale(lp(0.85, 1, u), lp(0.85, 1, u)); c.globalAlpha = u;
    const g = DECO.gold(c, -r, -r, r, r, t);
    ellP(c, 0, 0, r, r); c.fillStyle = g; c.fill(); ellP(c, 0, 0, r * 0.86, r * 0.86); fillP(c, '#0d0b09');
    for (let k = 0; k < 48; k++) { const a = k / 48 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); c.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); c.strokeStyle = g; c.lineWidth = 3; c.stroke(); }
    ellP(c, 0, 0, r * 0.76, r * 0.76); c.strokeStyle = g; c.lineWidth = 3; c.stroke();
    let fsz = o.size || r * 0.62; c.font = DECO.serif(fsz, 900); const mw = c.measureText(str).width; if (mw > r * 1.36) { fsz *= r * 1.36 / mw; c.font = DECO.serif(fsz, 900); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = g; c.fillText(str, 0, o.sub ? -r * 0.06 : r * 0.04);
    if (o.sub) { c.font = DECO.font(r * 0.17, 700); spaced(c, o.sub.toUpperCase(), 0, r * 0.42, r * 0.04); }
    c.restore();
  };
  DECO.plaque = (c, x, y, w, h, str, t, o = {}) => {
    const u = o.t0 !== undefined ? eo((t - o.t0) / 0.45) : 1; if (u <= 0) return;
    c.save(); c.globalAlpha = cl(u * 1.4); c.translate(x, y); c.scale(1, lp(0.4, 1, u));
    const s = Math.min(h * 0.28, 34), g = DECO.gold(c, -w / 2, -h / 2, w / 2, h / 2, t);
    path(c, stepRect(-w / 2, -h / 2, w, h, s)); c.fillStyle = g; c.fill();
    path(c, stepRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, s * 0.7)); c.strokeStyle = 'rgba(60,40,10,0.7)'; c.lineWidth = 3; c.stroke();
    c.font = o.serif ? DECO.serif(o.size || h * 0.5, 900) : DECO.font(o.size || h * 0.55, 700); c.textAlign = 'center'; c.textBaseline = 'middle';
    const ls = o.serif ? 2 : (o.size || h * 0.55) * 0.14;
    c.fillStyle = 'rgba(255,245,210,0.55)'; spaced(c, str, 0, 3, ls); c.fillStyle = '#1c1307'; spaced(c, str, 0, 0, ls);
    c.restore();
    if (o.bulbs) DECO.bulbs(c, along(stepRect(x - w / 2 - 26, y - h / 2 - 26, w + 52, h + 52, s + 18), o.bulbs === true ? 48 : o.bulbs), t, { t0: (o.t0 ?? 0) + 0.2, step: 0.03, r: 8, chase: true, order: 'top' });
  };
  DECO.profile = (c, x, y, s, t, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s); const g = DECO.gold(c, -200, -260, 200, 260, t);
    c.lineJoin = 'round'; c.lineCap = 'round';
    // neck + shoulder sweep
    c.beginPath(); c.moveTo(-40, 120); c.quadraticCurveTo(-30, 200, -140, 260); c.moveTo(40, 110); c.quadraticCurveTo(50, 190, 190, 250); c.strokeStyle = g; c.lineWidth = 6; c.stroke();
    // face (ivory) in profile, facing right
    c.beginPath(); c.moveTo(-20, -170); c.bezierCurveTo(60, -180, 100, -120, 98, -60); c.lineTo(122, -10); c.lineTo(100, 4); c.quadraticCurveTo(108, 30, 96, 44); c.quadraticCurveTo(104, 60, 88, 72); c.quadraticCurveTo(70, 116, 30, 120); c.lineTo(-40, 120); c.closePath();
    fillP(c, pal.ivory); c.strokeStyle = g; c.lineWidth = 5; c.stroke();
    // eye (closed, long lash), brow, lips
    c.beginPath(); c.moveTo(40, -62); c.quadraticCurveTo(58, -50, 74, -60); strokeP(c, '#3b2a10', 5); c.beginPath(); c.moveTo(34, -88); c.quadraticCurveTo(60, -100, 84, -86); strokeP(c, '#3b2a10', 4);
    path(c, [[96, 40], [112, 36], [100, 50]]); fillP(c, '#8e1b1b');
    // finger-wave bob: black lacquer with gold waves
    c.beginPath(); c.moveTo(-30, -176); c.bezierCurveTo(70, -210, 116, -150, 96, -96); c.bezierCurveTo(60, -120, 20, -120, 0, -96); c.bezierCurveTo(-10, -40, 20, 10, -6, 70); c.bezierCurveTo(-50, 90, -120, 60, -140, 0); c.bezierCurveTo(-170, -90, -120, -170, -30, -176); c.closePath();
    fillP(c, '#120f0c'); c.strokeStyle = g; c.lineWidth = 5; c.stroke();
    c.save(); c.clip(); for (let k = 0; k < 6; k++) { c.beginPath(); for (let i = 0; i <= 20; i++) { const xx = -170 + i * 15, yy = -150 + k * 38 + Math.sin(i * 0.9 + k) * 12 + Math.sin(t * 1.4 + k) * 2; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.strokeStyle = g; c.lineWidth = 3; c.stroke(); } c.restore();
    ellP(c, -6, 30, 10, 14); c.fillStyle = g; c.fill(); c.beginPath(); c.moveTo(-6, 44); c.lineTo(-6, 74); c.strokeStyle = g; c.lineWidth = 3; c.stroke(); ellP(c, -6, 82, 8, 10); c.fill();   // earring
    c.restore();
  };
  DECO.ruler = (c, x, y0, y1, t, o = {}) => {
    const g = DECO.gold(c, x, y0, x, y1, t); c.fillStyle = g; c.fillRect(x - 2, y1, 4, y0 - y1);
    for (let yy = y0; yy >= y1; yy -= 20) c.fillRect(x - ((y0 - yy) % 100 === 0 ? 18 : 8), yy - 1.5, (y0 - yy) % 100 === 0 ? 36 : 16, 3);
    (o.marks || []).forEach(([yy, s]) => { c.font = DECO.font(30, 700); c.textAlign = 'left'; c.textBaseline = 'middle'; spaced(c, s, x + 26, yy, 3, 'left'); });
    if (o.at !== undefined) { path(c, [[x - 26, o.at], [x - 8, o.at - 12], [x - 8, o.at + 12]]); fillP(c, pal.ivory); }
  };

  // ═════════════ lettering ═════════════
  DECO.title = (c, str, x, y, o = {}) => {
    const t = o.t ?? 99, t0 = o.t0 ?? 0, size = o.size || 120, ls = (o.ls ?? 0.18) * size, st = o.stagger ?? 0.04;
    c.save(); c.font = o.serif ? DECO.serif(size, o.weight || 900) : DECO.font(size, o.weight || 600); c.textBaseline = 'alphabetic';
    const W_ = spacedW(c, str, ls), x0 = (o.align || 'center') === 'center' ? x - W_ / 2 : o.align === 'right' ? x - W_ : x;
    const g = o.col === 'ivory' ? pal.ivory : (o.col && o.col !== 'gold') ? o.col : DECO.gold(c, x0, y - size, x0 + W_, y, t, { speed: 0.5 });
    spaced(c, str, x0, y, ls, 'left', (ch, xx, yy, k, w) => {
      const u = eo((t - t0 - k * st) / 0.35); if (u <= 0) return;
      c.save(); c.globalAlpha = u; c.translate(0, (1 - u) * size * 0.12);
      c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillText(ch, xx + 3, yy + 4);
      c.fillStyle = g; c.fillText(ch, xx, yy); c.restore();
    });
    // glint running across the word once
    const gx = (t - t0 - 0.2) / 0.6; if (gx > 0 && gx < 1) DECO.glint(c, x0 + W_ * gx, y - size * 0.7, size * 0.3, t, t0 + 0.2 + gx * 0.6 - 0.35);
    c.restore(); return W_;
  };

  // ═════════════ transitions ═════════════
  DECO.doors = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.28; if (t < cut - dur || t > cut + dur) return;
    const u = t < cut ? eio((t - (cut - dur)) / dur) : 1 - eio((t - cut) / dur);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    [-1, 1].forEach(sg => {
      const w = 545, x = sg < 0 ? -w + w * u : 1080 - w * u;
      const bg = c.createLinearGradient(x, 0, x + w, 0); bg.addColorStop(0, '#0b0a09'); bg.addColorStop(0.5, '#221d17'); bg.addColorStop(1, '#0b0a09');
      c.fillStyle = bg; c.fillRect(x, 0, w, 1920);
      const g = DECO.gold(c, x, 0, x + w, 1920, t); c.strokeStyle = g;
      c.lineWidth = 4; path(c, stepRect(x + 40, 120, w - 80, 1680, 50)); c.stroke(); c.lineWidth = 2; path(c, stepRect(x + 58, 138, w - 116, 1644, 40)); c.stroke();
      const ex = sg < 0 ? x + w : x; c.save(); c.beginPath(); c.rect(x, 0, w, 1920); c.clip(); DECO.sunburst(c, ex, 960, 320, t, { n: 30, spin: 0, alpha: 0.8 }); c.restore();
      c.fillStyle = g; c.fillRect(ex - 3, 0, 6, 1920);
    });
    c.restore();
  };
  DECO.fanWipe = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.3; if (t < cut - dur || t > cut + dur) return;
    const px = o.x ?? 540, py = o.y ?? 1960, R = 2300;
    let a0, a1; if (t < cut) { const u = eio((t - (cut - dur)) / dur); a0 = Math.PI; a1 = Math.PI + Math.PI * u; } else { const u = eio((t - cut) / dur); a0 = Math.PI + Math.PI * u; a1 = TAU; }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.beginPath(); c.moveTo(px, py); c.arc(px, py, R, a0, a1); c.closePath(); fillP(c, '#120f0c');
    const g = DECO.gold(c, 0, 0, 1080, 1920, t); c.strokeStyle = g;
    for (let k = 0; k <= 14; k++) { const a = Math.PI + k / 14 * Math.PI; if (a < a0 - 1e-3 || a > a1 + 1e-3) continue; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * R, py + Math.sin(a) * R); c.lineWidth = 4; c.stroke(); }
    for (let r = 300; r < R; r += 300) { c.beginPath(); c.arc(px, py, r, a0, a1); c.lineWidth = 3; c.stroke(); }
    c.restore();
  };

  // ═════════════ captions: marquee line between double rules ═════════════
  const CS = DECO.capStyle = Object.assign({ y: 270, size: 82, maxW: 900, lead: 0.3, maxWords: 5, maxLines: 2, up: true, ls: 8, gap: 0.25,
    font: (f, em) => DECO.font(f, 700) }, DECO.capStyle || {});
  DECO.captions = (c, t) => {
    const p = NS.phraseAt(t); if (!p) return;
    const ws = WORDS, fs = p.fs, lh = fs * 1.08, nL = p.lines.length;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const inP = p.show <= 0.001 ? 1 : eio((t - p.show) / 0.3), outP = cl((t - (p.end - 0.15)) / 0.15);
    const H_ = nL * lh, y0 = CS.y - H_ / 2, W_ = Math.max(...p.lw) + fs * 1.2;
    c.globalAlpha = 1 - outP;
    const pl = c.createLinearGradient(0, y0 - 40, 0, y0 + H_ + 40); pl.addColorStop(0, 'rgba(5,4,3,0)'); pl.addColorStop(0.2, 'rgba(5,4,3,0.78)'); pl.addColorStop(0.8, 'rgba(5,4,3,0.78)'); pl.addColorStop(1, 'rgba(5,4,3,0)');
    c.fillStyle = pl; c.fillRect(540 - W_ / 2 - 40, y0 - 40, W_ + 80, H_ + 80);
    DECO.rule(c, 540, y0 - 22, W_, inP, t); DECO.rule(c, 540, y0 + H_ + 22, W_, inP, t);
    c.textBaseline = 'middle';
    p.lines.forEach((L, li) => {
      let x = 540 - p.lw[li] / 2; const y = y0 + lh * li + lh / 2 + fs * 0.04;
      L.forEach(i => {
        const w = p.word(i), wd = p.mw(i), em = p.em.includes(i), ta = NS.wordT(p, i), dt = ta <= 0.001 ? 9 : t - ta;
        if (dt >= 0) {
          const u = eo(dt / 0.28); c.font = CS.font(fs, em);
          if (em) { c.save(); ellP(c, x + wd / 2, y, wd * 0.62 + 20, fs * 0.95); c.clip(); DECO.sunburst(c, x + wd / 2, y, wd * 0.7 * u + 10, t, { n: 28, alpha: 0.3 }); c.restore(); }
          c.save(); c.globalAlpha *= u; c.translate(0, (1 - u) * 10);
          c.fillStyle = 'rgba(0,0,0,0.7)'; spaced(c, w, x + 2, y + 3, CS.ls, 'left');
          c.fillStyle = em ? pal.ivory : DECO.gold(c, x, y - fs / 2, x + wd, y + fs / 2, t, { speed: 0.5, phase: i * 0.13 }); spaced(c, w, x, y, CS.ls, 'left');
          c.restore();
          if (em) DECO.glint(c, x + wd - 6, y - fs * 0.42, fs * 0.32, t, ta + 0.1);
        }
        x += wd + p.sp;
      });
    });
    c.restore();
  };
})();
