/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ pop_kit.js · format "pop-art" · POP ART CANVAS kit (window.POP) ═══════════════════════
// A 1960s pop-art canvas, as pure-of-t drawing functions: one full-bleed painting per beat (not a comic page: no panels, no
// narration boxes), giant Ben-Day dots, flat primaries, thick black contours with the colour plate printed slightly off register,
// dramatic close-up faces, silkscreen grids that repeat one object in different colourways, POW! bursts, rays and objects drawn as
// icons. Generic pieces only: no existing painting, comic, character, brand or product is copied.
// Draw everything on K in SCREEN space from back(T, K, t); captions from top(). reel.json: "captions": false, "presenter": false.
//
// ── FONTS ── Anton (POW words, giant titles), Barlow Condensed 800 (captions, balloons). Awaited before frame 0.
//    POP.font(size) (Anton) · POP.cond(size, weight = 800)
//
// ── PALETTE ── POP.pal: red, yellow, blue, sky, pink, skin, white, black. Primaries + black + white; skin only in faces.
//
// ── GROUNDS ──
//    POP.canvas(K, t, col, o)          full-bleed flat colour with canvas weave. o: { dots: col (Ben-Day field), size: 22, gap: 34,
//                                      drift: 1 (dots slide), rays: [colA, colB] (spinning sunburst instead of dots), cx, cy }
//    POP.dots(K, x, y, w, h, t, o)     a Ben-Day dot field in a rectangle (o: { col, bg, size, gap, drift, grow: 'down' })
//    POP.rays(K, cx, cy, t, o)         sunburst of two colours (o: { a, b, n: 20, spin: 0.15, r: 2200 })
//
// ── FIGURES ──
//    POP.face(K, x, y, s, st)          dramatic close-up face (centre of the face at x, y; ~620 px tall at s = 1). st: { t, who:
//                                      'him'|'her', expr: 'calm'|'shock'|'smile'|'worry'|'wink', look: [lx, ly], tear: 0..1, sweat,
//                                      glasses, hair: col, shirt: col, tilt: deg, blink: [times], talk: 0..1 } returns { mouth, eyeL, eyeR, top }
//
// ── OBJECTS (icons with a thick contour; x, y = centre; st.col overrides the main colour) ──
//    POP.microwave(K, x, y, s, t, o)   oven box with a window, turntable, dial (o: { on: 0..1 (window glows, plate turns, waves), col })
//    POP.radar(K, x, y, s, t, o)       radar dish on a mast sending waves (o: { on, col, wave: col })
//    POP.chocolate(K, x, y, s, t, o)   chocolate bar in a plain wrapper (o: { melt: 0..1 → drips run down, rot })
//    POP.corn(K, x, y, s, t, o)        corn cob with husk (o: { heat: 0..1 shakes it }) · POP.popcorn(K, x, y, s, seed, o) one popped kernel
//    POP.box(K, x, y, s, t, o)         striped snack box overflowing with popcorn (o: { fill: 0..1, col })
//    POP.can(K, x, y, s, t, o)         generic soda can with a blank label band (o: { col, label })
//    POP.bulb(K, x, y, s, t, o)        light bulb (o: { on })            POP.zap(K, x0, y0, x1, y1, t, o) zigzag lightning bolt
//    POP.fly(K, t, t0, x, y, o)        a burst of flying things with gravity (o: { n: 24, kind: 'popcorn'|'star'|'drop', speed, seed })
//
// ── LETTERING ──
//    POP.pow(K, word, x, y, o)         explosion burst with an extruded word that slams and shakes. o: { t, t0, size: 190, rot: -10,
//                                      fill, burst, burst2 (outer burst), side (extrusion colour), spikes, r (burst radius), hold: s → it pops away }
//    POP.burst(K, x, y, r, o)          the explosion shape alone (o: { spikes: 16, fill, seed, inner: 0.68 })
//    POP.balloon(K, str, x, y, o)      speech balloon (rounded, thick line) with a tail to o.tail [x, y]. o: { t, t0, size: 54, maxW: 520,
//                                      fill, kind: 'speech'|'thought'|'shout' }
//    POP.title(K, str, x, y, o)        giant block letters with a solid offset shadow that pop in one by one (o: { t, t0, size: 220,
//                                      fill, shadow: col, rot, stagger })
//
// ── SILKSCREEN GRID ──
//    POP.grid(K, cols, rows, t, draw, o)  repeats one image in cells, each in its own colourway, popping in one by one with the
//                                      colour plate off register. draw(K, cx, cy, s = cell/600, colourway, i, t). o: { t0, stagger: 0.12, x: 0,
//                                      y: 0, w: 1080, h: 1920, gap: 14, gapCol, ways: [[bg, main, accent], ...] }
//
// ── TRANSITIONS (call at the END of back() in BOTH scenes around the cut) ──
//    POP.dotWipe(K, t, cut, o)         huge dots grow until they cover, then shrink on the new canvas (o: { col, gap: 120, dur: 0.26 })
//    POP.flash(K, t, cut, o)           white flash with a burst outline on the cut (o: { col })
//
// ── CAPTIONS ── POP.captions(K, t) in every scene's top(): the voice as big slanted capitals with a black contour and a hard blue
//    shadow, straight on the canvas near the top (screen y ≈ 170-420; no box); the key word in yellow with a red shadow, wobbling.
//    POP.capStyle = { y: 270, size: 92, maxW: 880 } · POP.capEm / capNoEm / capBreak = { wordIdx: true } · POP.capHide(t)
//
// POP.mis(t, seed) → [dx, dy] off-register offset of the colour plate. Seeded randomness only (POP.rng); nothing reads the clock.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const NS = window.POP = {};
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

  // ═════════════ POP: palette, fonts, ink ═════════════
  const POP = NS;
  const pal = POP.pal = { red: '#e8222c', yellow: '#ffd60a', blue: '#1f56d6', sky: '#4cb8f2', pink: '#ff83b6', skin: '#ffd9bd', white: '#fffcf2', black: '#121212', brown: '#6e3a1e', green: '#2fae4a' };
  POP.font = size => `${size}px Anton, Fallback, sans-serif`;
  POP.cond = (size, weight = 800) => `${weight} ${size}px "Barlow Condensed", Fallback, sans-serif`;
  awaitFonts(['100px Anton', '800 100px "Barlow Condensed"'], 'pop');
  const LW = 12;
  const slam = (t, t0, f = 2.6, z = 0.42) => t0 === undefined ? 1 : t < t0 ? 0 : spr(t - t0, f, z);
  // off-register colour plate: a fixed offset per seed plus a small boil at 8 fps
  POP.mis = (t, seed = 1, amp = 5) => { const q = NS.step(t, 8); return [(hs(seed) * 2 - 1) * amp + (hs(seed * 3 + q * 17) - 0.5) * 1.6, (hs(seed + 7) * 2 - 1) * amp * 0.8 + (hs(seed * 5 + q * 13) - 0.5) * 1.6]; };
  // fill (shifted by the plate offset) + black contour on top
  const ink = (c, mk, fill, lw = LW, m = [0, 0], after) => {
    if (fill) { c.save(); c.translate(m[0], m[1]); mk(c); c.fillStyle = fill; c.fill(); if (after) after(c); c.restore(); }
    if (lw) { mk(c); strokeP(c, pal.black, lw); }
  };
  // Ben-Day dots: staggered dot tile → pattern
  const dotTile = (col, size, gap) => NS.cached(`dot_${col}_${size}_${gap}`, gap, gap, (x, w) => { x.fillStyle = col; const r = size / 2; [[w / 2, w / 2], [0, 0], [w, 0], [0, w], [w, w]].forEach(([px, py]) => { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }); });
  const dotPat = (c, col, size = 22, gap = 34, dx = 0, dy = 0) => { const p = c.createPattern(dotTile(col, size, gap), 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix().translateSelf(dx, dy)); return p; };
  const dotsIn = (c, col, size, gap, alpha = 1, dx = 0, dy = 0) => { c.save(); c.globalAlpha *= alpha; c.fillStyle = dotPat(c, col, size, gap, dx, dy); c.fill(); c.restore(); };
  POP.dots = (c, x, y, w, h, t, o = {}) => {
    const g = o.gap || 34, dr = (o.drift || 0) * (t || 0) * 24;
    c.save(); c.beginPath(); c.rect(x, y, w, h); if (o.bg) { c.fillStyle = o.bg; c.fill(); }
    if (o.grow === 'down') { const sizeAt = yy => (o.size || 22) * cl((yy - y) / h * 1.4); for (let yy = y; yy < y + h + g; yy += g / 2) { const r = sizeAt(yy) / 2, row = Math.round((yy - y) / (g / 2)); for (let xx = x + (row % 2 ? g / 2 : 0); xx < x + w + g; xx += g) { c.beginPath(); c.arc(xx, yy, r, 0, TAU); c.fillStyle = o.col || pal.red; c.fill(); } } }
    else { c.fillStyle = dotPat(c, o.col || pal.red, o.size || 22, g, dr % g, dr * 0.5 % g); c.fillRect(x, y, w, h); }
    c.restore();
  };
  // canvas weave texture
  const weave = () => NS.noiseTex('popweave', 240, 240, (r, x, y) => { const v = ((x >> 1) + (y >> 1)) % 2 ? 255 : 0; return [v, v, v, 6 + r * 10]; });
  POP.canvas = (c, t, col, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = col || pal.yellow; c.fillRect(0, 0, 1080, 1920);
    if (o.rays) POP.rays(c, o.cx ?? 540, o.cy ?? 960, t, { a: o.rays[0], b: o.rays[1], n: o.n, spin: o.spin });
    if (o.dots) { const g = o.gap || 34, dr = (o.drift ?? 1) * t * 22; c.fillStyle = dotPat(c, o.dots, o.size || 20, g, dr % g, (dr * 0.6) % g); c.fillRect(0, 0, 1080, 1920); }
    c.fillStyle = c.createPattern(weave(), 'repeat'); c.fillRect(0, 0, 1080, 1920);
    c.restore();
  };
  POP.rays = (c, cx, cy, t, o = {}) => {
    const n = o.n || 20, r = o.r || 2400, a0 = (o.spin ?? 0.15) * t;
    c.save(); c.fillStyle = o.a || pal.yellow; c.fillRect(-2000, -2000, 5000, 6000);
    c.fillStyle = o.b || pal.white;
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, b = a + TAU / n / 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); c.closePath(); c.fill(); }
    c.restore();
  };

  // ═════════════ the close-up face ═════════════
  const halfFace = (him) => [[0, -300, 140, -300, 228, -200, 228, -60], him ? [228, 80, 214, 200, 132, 266] : [228, 70, 190, 190, 110, 262], him ? [80, 300, 40, 306, 0, 306] : [70, 296, 30, 305, 0, 305]];
  const facePath = (c, him) => {
    const H = halfFace(him); c.beginPath(); c.moveTo(0, -300);
    c.bezierCurveTo(H[0][2], H[0][3], H[0][4], H[0][5], H[0][6], H[0][7]); c.bezierCurveTo(...H[1]); c.bezierCurveTo(...H[2]);
    // mirror back up the left side
    c.bezierCurveTo(-H[2][2], H[2][3], -H[2][0], H[2][1], -H[1][4], H[1][5]); c.bezierCurveTo(-H[1][2], H[1][3], -H[1][0], H[1][1], -H[0][6], H[0][7]); c.bezierCurveTo(-H[0][4], H[0][5], -H[0][2], H[0][3], 0, -300); c.closePath();
  };
  POP.face = (c, x, y, s, st = {}) => {
    const t = st.t ?? 0, him = st.who === 'him', ex = st.expr || 'calm', look = st.look || [0, 0];
    const blink = (st.blink || []).some(b => t > b && t < b + 0.13);
    const m = POP.mis(t, him ? 21 : 23, 4);
    const sk = st.skin || pal.skin, hair = st.hair || (him ? pal.black : pal.yellow), shirt = st.shirt || (him ? pal.sky : pal.blue);
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate((Math.sin(t * 1.3) * 1.2 + (st.tilt || 0)) * D);
    const out = { top: [x, y - 300 * s] };
    // hair behind (her)
    if (!him) ink(c, cc => { cc.beginPath(); cc.moveTo(-262, 330); cc.bezierCurveTo(-345, 110, -340, -250, -165, -362); cc.bezierCurveTo(-60, -430, 120, -425, 222, -335); cc.bezierCurveTo(338, -225, 330, 90, 268, 330); cc.closePath(); }, hair, LW, m);
    // neck + shoulders
    ink(c, cc => { cc.beginPath(); cc.moveTo(-82, 200); cc.lineTo(-82, 372); cc.lineTo(82, 372); cc.lineTo(82, 200); cc.closePath(); }, sk, LW, m, cc => { cc.save(); cc.clip(); cc.fillStyle = 'rgba(232,34,44,0.28)'; cc.fillRect(-82, 200, 164, 120); cc.restore(); });
    ink(c, cc => { cc.beginPath(); cc.moveTo(-82, 350); cc.bezierCurveTo(-210, 372, -370, 410, -420, 640); cc.lineTo(420, 640); cc.bezierCurveTo(370, 410, 210, 372, 82, 350); cc.bezierCurveTo(40, 395, -40, 395, -82, 350); cc.closePath(); }, shirt, LW, m, cc => { cc.save(); cc.clip(); cc.beginPath(); cc.rect(-420, 350, 840, 300); dotsIn(cc, pal.black, 9, 24, 0.22); cc.restore(); });
    // ears (him)
    if (him) [-1, 1].forEach(sd => ink(c, cc => ellP(cc, sd * 226, -10, 30, 52), sk, LW * 0.8, m));
    // face: flat skin with red Ben-Day dots
    ink(c, cc => facePath(cc, him), sk, LW, m, cc => { cc.save(); cc.clip(); facePath(cc, him); dotsIn(cc, pal.red, 9, 22, 0.42); cc.beginPath(); cc.moveTo(150, -320); cc.bezierCurveTo(200, -120, 190, 140, 60, 330); cc.lineTo(320, 330); cc.lineTo(320, -320); cc.closePath(); dotsIn(cc, pal.red, 14, 22, 0.5); cc.restore(); });
    // eyes
    const open = blink ? 0.06 : ({ calm: 1, shock: 1.35, smile: 0.62, worry: 1.05, wink: 1 })[ex] || 1;
    [-1, 1].forEach(sd => {
      const cx = sd * 96, cy = -40, op = ex === 'wink' && sd < 0 ? 0.06 : open, up = 52 * op, dn = 34 * op;
      if (!him) ink(c, cc => { cc.beginPath(); cc.moveTo(cx - 74, cy - 4); cc.quadraticCurveTo(cx, cy - up - 34, cx + 74, cy - 4); cc.quadraticCurveTo(cx, cy - up - 4, cx - 74, cy - 4); cc.closePath(); }, pal.sky, 0, m);
      const eye = cc => { cc.beginPath(); cc.moveTo(cx - 72, cy); cc.quadraticCurveTo(cx, cy - up, cx + 72, cy); cc.quadraticCurveTo(cx, cy + dn, cx - 72, cy); cc.closePath(); };
      if (op > 0.1) {
        eye(c); c.fillStyle = pal.white; c.fill();
        c.save(); eye(c); c.clip();
        const ir = ex === 'shock' ? 24 : 31, ix = cx + look[0] * 22, iy = cy + look[1] * 10 - 2;
        ellP(c, ix, iy, ir, ir); c.fillStyle = him ? '#5a3a20' : pal.blue; c.fill(); c.lineWidth = 4; c.strokeStyle = pal.black; c.stroke();
        ellP(c, ix, iy, ir * 0.45, ir * 0.45); c.fillStyle = pal.black; c.fill();
        ellP(c, ix - ir * 0.32, iy - ir * 0.34, ir * 0.24, ir * 0.24); c.fillStyle = pal.white; c.fill();
        c.restore();
        eye(c); strokeP(c, pal.black, 5);
      }
      // upper lid, thick
      c.beginPath(); c.moveTo(cx - 76, cy + 2); c.quadraticCurveTo(cx, cy - up - (op < 0.1 ? -14 : 0), cx + 76, cy + 2); strokeP(c, pal.black, op < 0.1 ? 9 : 13);
      if (!him && op > 0.1) for (let k = 0; k < 3; k++) { const u = 0.62 + k * 0.17, px = lp(cx - 72, cx + 72, sd > 0 ? u : 1 - u), py = cy - up * 4 * u * (1 - u) * 0.95; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sd * (14 + k * 8), py - 22 - k * 4); strokeP(c, pal.black, 6); }
      // brow
      const bl = ex === 'shock' ? -36 : ex === 'smile' ? 6 : 0, inner = ex === 'worry' ? -26 : ex === 'calm' && him ? 8 : 0;
      c.beginPath(); c.moveTo(cx - sd * 66, cy - 92 + bl + inner); c.quadraticCurveTo(cx, cy - 124 + bl, cx + sd * 72, cy - 96 + bl); strokeP(c, him ? pal.black : '#8a5a10', him ? 20 : 12);
      out[sd < 0 ? 'eyeL' : 'eyeR'] = [x + cx * s, y + cy * s];
      if (st.glasses) { ellP(c, cx, cy - 4, 92, 80); strokeP(c, pal.black, 14); }
    });
    if (st.glasses) { c.beginPath(); c.moveTo(-8, -50); c.quadraticCurveTo(0, -62, 8, -50); strokeP(c, pal.black, 12); }
    // nose
    c.beginPath(); c.moveTo(6, -8); c.quadraticCurveTo(34, 62, 12, 78); strokeP(c, pal.black, 6);
    c.beginPath(); c.moveTo(-18, 74); c.quadraticCurveTo(-4, 86, 10, 78); strokeP(c, pal.black, 5);
    // mouth
    const my = 168, talk = cl(st.talk || 0), lip = him ? sk : pal.red;
    if (ex === 'shock' || talk > 0.05) {
      const ry = ex === 'shock' ? 58 : 16 + talk * 34, rx = ex === 'shock' ? 46 : 58;
      ellP(c, 0, my + 6, rx, ry); c.fillStyle = '#6a0c12'; c.fill();
      c.save(); ellP(c, 0, my + 6, rx, ry); c.clip(); c.fillStyle = pal.white; c.fillRect(-rx, my + 6 - ry, rx * 2, ry * 0.42); c.fillStyle = '#e45a6a'; ellP(c, 0, my + 6 + ry * 0.8, rx * 0.7, ry * 0.45); c.fill(); c.restore();
      if (!him) { ellP(c, 0, my + 6, rx + 7, ry + 7); strokeP(c, pal.red, 14); }
      ellP(c, 0, my + 6, rx + (him ? 0 : 14), ry + (him ? 0 : 14)); strokeP(c, pal.black, 6);
    } else if (him) {
      c.beginPath(); c.moveTo(-62, my + (ex === 'worry' ? 8 : 0)); c.quadraticCurveTo(0, my + (ex === 'smile' ? 40 : ex === 'worry' ? -14 : 10), 62, my + (ex === 'worry' ? 8 : 0)); strokeP(c, pal.black, 9);
    } else {
      const sm = ex === 'smile' ? 22 : ex === 'worry' ? -10 : 0;
      ink(c, cc => { cc.beginPath(); cc.moveTo(-78, my - sm); cc.bezierCurveTo(-42, my - 32, -16, my - 26, 0, my - 16); cc.bezierCurveTo(16, my - 26, 42, my - 32, 78, my - sm); cc.bezierCurveTo(30, my + 8, -30, my + 8, -78, my - sm); cc.closePath(); }, lip, 6, m);
      ink(c, cc => { cc.beginPath(); cc.moveTo(-78, my - sm); cc.bezierCurveTo(-36, my + 10, 36, my + 10, 78, my - sm); cc.bezierCurveTo(52, my + 52, -52, my + 52, -78, my - sm); cc.closePath(); }, lip, 6, m);
      ellP(c, 22 + m[0], my + 26 + m[1], 18, 7, -0.2); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
    }
    out.mouth = [x, y + (my + 6) * s];
    // hair front
    if (him) ink(c, cc => { cc.beginPath(); cc.moveTo(-234, -50); cc.bezierCurveTo(-256, -262, -120, -345, 0, -338); cc.bezierCurveTo(140, -345, 258, -262, 234, -50); cc.bezierCurveTo(218, -150, 172, -198, 110, -206); cc.bezierCurveTo(40, -216, -60, -186, -130, -198); cc.bezierCurveTo(-192, -200, -224, -140, -234, -50); cc.closePath(); }, hair, LW, m, cc => { [[-150, -250, -40, -300, 60, -300], [-30, -235, 70, -280, 170, -250]].forEach(([a, b, c1, d, e, f]) => { cc.beginPath(); cc.moveTo(a, b); cc.quadraticCurveTo(c1, d, e, f); strokeP(cc, pal.sky, 12); }); });
    else ink(c, cc => { cc.beginPath(); cc.moveTo(-240, -100); cc.bezierCurveTo(-210, -340, 120, -390, 240, -150); cc.bezierCurveTo(150, -255, 10, -250, -60, -196); cc.bezierCurveTo(-130, -150, -190, -122, -240, -100); cc.closePath(); }, hair, LW, m, cc => { [[-200, -150, -120, -300, 40, -330], [-120, -190, -20, -290, 140, -300], [40, -235, 140, -260, 210, -190]].forEach(([a, b, c1, d, e, f]) => { cc.beginPath(); cc.moveTo(a, b); cc.quadraticCurveTo(c1, d, e, f); strokeP(cc, pal.black, 6); }); });
    // tear, sweat
    if (st.tear > 0) { const ty = -40 + 44 + st.tear * 120, tx = 70; ink(c, cc => { cc.beginPath(); cc.moveTo(tx, ty - 46); cc.bezierCurveTo(tx + 34, ty - 6, tx + 30, ty + 30, tx, ty + 30); cc.bezierCurveTo(tx - 30, ty + 30, tx - 34, ty - 6, tx, ty - 46); cc.closePath(); }, pal.sky, 6, [0, 0]); ellP(c, tx - 9, ty + 4, 7, 11); c.fillStyle = pal.white; c.fill(); }
    if (st.sweat > 0) { const u = st.sweat; [[-1, -150, 0], [1, -170, 0.3], [1, -60, 0.6]].forEach(([sd, yy, ph]) => { const q = ((t * 1.6 + ph) % 1), dx = sd * (250 + q * 70), dy = yy + q * 40; c.save(); c.globalAlpha = u * (1 - q * 0.6); ink(c, cc => { cc.beginPath(); cc.moveTo(dx, dy - 26); cc.bezierCurveTo(dx + 20, dy, dx + 16, dy + 20, dx, dy + 20); cc.bezierCurveTo(dx - 16, dy + 20, dx - 20, dy, dx, dy - 26); cc.closePath(); }, pal.sky, 5); c.restore(); }); }
    c.restore();
    return out;
  };

  // ═════════════ objects ═════════════
  POP.microwave = (c, x, y, s, t, o = {}) => {
    const on = cl(o.on ?? 0), m = POP.mis(t, 31);
    c.save(); c.translate(x, y); c.scale(s, s);
    if (on > 0) for (let k = 0; k < 4; k++) { const q = (t * 1.1 + k / 4) % 1, r = 210 + q * 300; c.save(); c.globalAlpha = on * (1 - q); c.beginPath(); c.arc(0, -120, r, -150 * D, -30 * D); strokeP(c, pal.black, 22); c.beginPath(); c.arc(0, -120, r, -150 * D, -30 * D); strokeP(c, pal.red, 11); c.restore(); }
    [-200, 160].forEach(fx => ink(c, cc => rrP(cc, fx, 170, 50, 36, 8), pal.black, 0));
    ink(c, cc => rrP(cc, -285, -185, 570, 370, 34), o.col || pal.white, LW, m, cc => { cc.save(); cc.clip(); cc.beginPath(); cc.rect(-285, 90, 570, 100); dotsIn(cc, pal.black, 8, 22, 0.25); cc.restore(); });
    const glass = on > 0 ? `rgb(${lp(31, 255, on) | 0},${lp(86, 214, on) | 0},${lp(214, 10, on) | 0})` : pal.blue;
    ink(c, cc => rrP(cc, -248, -146, 340, 290, 20), glass, 9, m, cc => {
      cc.save(); cc.clip();
      ellP(cc, -78, 92, 130, 28); cc.fillStyle = 'rgba(255,255,255,0.55)'; cc.fill();
      const a = t * 2.4 * on; ellP(cc, -78 + Math.cos(a) * 60, 88 + Math.sin(a) * 10, 34, 14); cc.fillStyle = on > 0 ? pal.red : 'rgba(255,255,255,0.4)'; cc.fill();
      cc.fillStyle = 'rgba(255,255,255,0.35)'; cc.beginPath(); cc.moveTo(-200, -146); cc.lineTo(-130, -146); cc.lineTo(-250, 20); cc.lineTo(-250, -80); cc.closePath(); cc.fill();
      cc.beginPath(); cc.moveTo(-90, -146); cc.lineTo(-60, -146); cc.lineTo(-250, 120); cc.lineTo(-250, 80); cc.closePath(); cc.fill();
      cc.restore();
    });
    ink(c, cc => ellP(cc, 192, -70, 48, 48), pal.red, 9, m);
    const da = -90 * D + on * t * 3; c.beginPath(); c.moveTo(192, -70); c.lineTo(192 + Math.cos(da) * 36, -70 + Math.sin(da) * 36); strokeP(c, pal.black, 9);
    ink(c, cc => rrP(cc, 148, 10, 88, 36, 10), pal.yellow, 7, m); ink(c, cc => rrP(cc, 148, 66, 88, 36, 10), pal.sky, 7, m);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(150 + i * 26, -160); c.lineTo(150 + i * 26, -132); strokeP(c, pal.black, 6); }
    c.restore();
  };
  POP.radar = (c, x, y, s, t, o = {}) => {
    const on = cl(o.on ?? 0), m = POP.mis(t, 41);
    c.save(); c.translate(x, y); c.scale(s, s);
    // lattice mast
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-30, -360); c.moveTo(100, 0); c.lineTo(30, -360);
    for (let k = 0; k < 5; k++) { const y0 = -k * 72, y1 = -(k + 1) * 72, w0 = lp(100, 30, k / 5), w1 = lp(100, 30, (k + 1) / 5); c.moveTo(-w0, y0); c.lineTo(w1, y1); c.moveTo(w0, y0); c.lineTo(-w1, y1); }
    strokeP(c, pal.black, 12);
    ink(c, cc => rrP(cc, -80, -392, 160, 36, 6), pal.red, 10, m);
    const ang = (-24 + Math.sin(t * 0.7) * 6) * D, fx = 0, fy = -420;
    c.save(); c.translate(fx, fy); c.rotate(ang);
    // waves from the feed, along the dish axis (up)
    if (on > 0) for (let k = 0; k < 4; k++) { const q = (t * 1.3 + k / 4) % 1, r = 120 + q * 520; c.save(); c.globalAlpha = on * (1 - q); c.beginPath(); c.arc(0, -150, r, -125 * D, -55 * D); strokeP(c, pal.black, 24); c.beginPath(); c.arc(0, -150, r, -125 * D, -55 * D); strokeP(c, o.wave || pal.white, 12); c.restore(); }
    ink(c, cc => { cc.beginPath(); cc.moveTo(-230, -30); cc.quadraticCurveTo(0, 170, 230, -30); cc.closePath(); }, o.col || pal.red, LW, m);
    ink(c, cc => ellP(cc, 0, -30, 230, 62), pal.white, LW, m, cc => { cc.save(); cc.clip(); ellP(cc, 0, -30, 230, 62); dotsIn(cc, pal.sky, 12, 26, 0.9); cc.restore(); });
    c.beginPath(); c.moveTo(-120, -10); c.lineTo(0, -150); c.lineTo(120, -10); strokeP(c, pal.black, 9);
    ink(c, cc => ellP(cc, 0, -156, 22, 22), pal.yellow, 8, m);
    c.restore();
    c.restore();
  };
  POP.chocolate = (c, x, y, s, t, o = {}) => {
    const mlt = cl(o.melt || 0), m = POP.mis(t, 51);
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot ?? -8) * D);
    // puddle
    if (mlt > 0) ink(c, cc => ellP(cc, 70, 118 + mlt * 150, 60 + mlt * 190, 12 + mlt * 26), pal.brown, 8, m);
    // the bar
    const sag = mlt * 26;
    ink(c, cc => { cc.beginPath(); cc.moveTo(-10, -100); cc.lineTo(290, -100); cc.quadraticCurveTo(300 + sag * 0.5, 0, 290, 100); cc.quadraticCurveTo(140, 100 + sag, -10, 100); cc.closePath(); }, pal.brown, LW, m, cc => {
      cc.save(); cc.globalAlpha = 1 - mlt; cc.strokeStyle = '#3c1d0c'; cc.lineWidth = 7;
      for (let i = 1; i < 3; i++) { cc.beginPath(); cc.moveTo(-10 + i * 100, -100); cc.lineTo(-10 + i * 100, 100); cc.stroke(); }
      cc.beginPath(); cc.moveTo(-10, 0); cc.lineTo(290, 0); cc.stroke();
      cc.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) cc.fillRect(4 + i * 100, -86 + j * 100, 70, 12);
      cc.restore();
      if (mlt > 0) { cc.save(); cc.globalAlpha = mlt; cc.beginPath(); cc.moveTo(40, -60); cc.quadraticCurveTo(140, -80, 240, -50); strokeP(cc, 'rgba(255,255,255,0.3)', 12); cc.restore(); }
    });
    // drips run out of the bar's lower edge (filled into the bar, outlined on the sides only)
    for (let i = 0; i < 4; i++) { const dx = 40 + i * 70 + hs(i * 3) * 20, L = mlt * (50 + hs(i + 3) * 170), w = 34 + hs(i) * 18, y0 = 86 + sag * (1 - Math.abs(dx - 140) / 160); if (L < 4) continue;
      c.save(); c.translate(m[0], m[1]); c.beginPath(); c.moveTo(dx - w / 2 - 10, y0 - 14); c.quadraticCurveTo(dx - w / 2, y0, dx - w / 2, y0 + 8); c.lineTo(dx - w / 2, y0 + L); c.arc(dx, y0 + L, w / 2, Math.PI, 0, true); c.lineTo(dx + w / 2, y0 + 8); c.quadraticCurveTo(dx + w / 2, y0, dx + w / 2 + 10, y0 - 14); c.closePath(); c.fillStyle = pal.brown; c.fill(); c.restore();
      c.beginPath(); c.moveTo(dx - w / 2 - 10, y0 + 2); c.quadraticCurveTo(dx - w / 2, y0 + 4, dx - w / 2, y0 + 14); c.lineTo(dx - w / 2, y0 + L); c.arc(dx, y0 + L, w / 2, Math.PI, 0, true); c.lineTo(dx + w / 2, y0 + 14); c.quadraticCurveTo(dx + w / 2, y0 + 4, dx + w / 2 + 10, y0 + 2); strokeP(c, pal.black, 8);
      ellP(c, dx - w * 0.2, y0 + L * 0.6, w * 0.1, Math.max(4, L * 0.22)); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fill(); }
    // wrapper (no brand)
    ink(c, cc => { cc.beginPath(); cc.moveTo(-250, -112); cc.lineTo(10, -112); for (let k = 0; k <= 8; k++) cc.lineTo(k % 2 ? 30 : 6, -112 + k * 28); cc.lineTo(-250, 112); cc.closePath(); }, pal.red, LW, m, cc => { cc.beginPath(); cc.moveTo(-170, -112); cc.lineTo(-110, -112); cc.lineTo(-170, 112); cc.lineTo(-230, 112); cc.closePath(); cc.fillStyle = pal.white; cc.fill(); });
    c.restore();
  };
  POP.corn = (c, x, y, s, t, o = {}) => {
    const m = POP.mis(t, 61), heat = cl(o.heat || 0), jit = heat * 6;
    c.save(); c.translate(x + Math.sin(t * 40) * jit, y); c.scale(s, s); c.rotate((o.rot ?? 0) * D);
    [-1, 1].forEach(sd => ink(c, cc => { cc.beginPath(); cc.moveTo(0, 250); cc.bezierCurveTo(sd * 170, 180, sd * 170, -40, sd * 70, -150); cc.bezierCurveTo(sd * 110, 0, sd * 80, 150, 0, 250); cc.closePath(); }, pal.green, LW, m));
    const cob = cc => ellP(cc, 0, 0, 96, 236);
    ink(c, cob, pal.yellow, LW, m, cc => {
      cc.save(); cob(cc); cc.clip();
      for (let r = -220; r < 230; r += 30) { const half = 96 * Math.sqrt(Math.max(0, 1 - (r / 236) ** 2)); for (let k = -2; k <= 2; k++) { const kx = k * half * 0.4 + (r / 30 % 2 ? half * 0.2 : 0); rrP(cc, kx - 16, r - 12, 32, 26, 9); cc.fillStyle = '#ffe866'; cc.fill(); cc.strokeStyle = '#c99400'; cc.lineWidth = 3; cc.stroke(); } }
      cc.beginPath(); cc.rect(30, -240, 80, 480); dotsIn(cc, '#d08a00', 9, 20, 0.6);
      cc.restore();
    });
    c.restore();
  };
  POP.popcorn = (c, x, y, s, seed = 1, o = {}) => {
    const r = NS.rng(seed * 131 + 7), puffs = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * 0.6, d = i ? 26 + r() * 10 : 0; puffs.push([Math.cos(a) * d, Math.sin(a) * d * 0.85, 24 + r() * 12]); }
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) + seed);
    puffs.forEach(([px, py, pr_]) => { ellP(c, px, py, pr_, pr_); c.strokeStyle = pal.black; c.lineWidth = 12; c.stroke(); });
    puffs.forEach(([px, py, pr_]) => { ellP(c, px, py, pr_, pr_); c.fillStyle = pal.white; c.fill(); });
    ellP(c, 14, 22, 14, 10); c.fillStyle = pal.yellow; c.fill();
    c.beginPath(); c.arc(-6, -4, 18, 0.3, 1.6); strokeP(c, pal.black, 4);
    c.restore();
  };
  POP.box = (c, x, y, s, t, o = {}) => {
    const fill = cl(o.fill ?? 1), m = POP.mis(t, 71);
    c.save(); c.translate(x, y); c.scale(s, s);
    const n = Math.round(fill * 16), r = NS.rng(9);
    for (let i = 0; i < n; i++) { const px = -130 + r() * 260, py = -200 - r() * 40 - (i / 16) * 110; POP.popcorn(c, px, py, 0.9, i + 2); }
    const bx = cc => { cc.beginPath(); cc.moveTo(-160, -200); cc.lineTo(160, -200); cc.lineTo(120, 200); cc.lineTo(-120, 200); cc.closePath(); };
    ink(c, bx, pal.white, LW, m, cc => { cc.save(); bx(cc); cc.clip(); cc.fillStyle = o.col || pal.red; for (let k = -3; k < 3; k += 1) if ((k + 10) % 2 === 0) { cc.beginPath(); cc.moveTo(k * 54, -200); cc.lineTo(k * 54 + 54, -200); cc.lineTo(k * 40 + 40, 200); cc.lineTo(k * 40, 200); cc.closePath(); cc.fill(); } cc.restore(); });
    c.restore();
  };
  POP.can = (c, x, y, s, t, o = {}) => {
    const m = POP.mis(t, 81);
    c.save(); c.translate(x, y); c.scale(s, s);
    ink(c, cc => { cc.beginPath(); cc.moveTo(-110, -200); cc.lineTo(-110, 200); cc.ellipse(0, 200, 110, 30, 0, Math.PI, 0, true); cc.lineTo(110, -200); cc.closePath(); }, o.col || pal.red, LW, m, cc => { cc.fillStyle = pal.white; cc.fillRect(-110, -60, 220, 110); cc.fillStyle = pal.black; cc.font = POP.font(64); cc.textAlign = 'center'; cc.textBaseline = 'middle'; if (o.label) cc.fillText(o.label, 0, -4); });
    ink(c, cc => ellP(cc, 0, -200, 110, 30), '#d8d8d8', LW, m); ink(c, cc => rrP(cc, -20, -214, 40, 18, 8), '#b0b0b0', 5);
    c.restore();
  };
  POP.bulb = (c, x, y, s, t, o = {}) => {
    const on = cl(o.on ?? 0), m = POP.mis(t, 91);
    c.save(); c.translate(x, y); c.scale(s, s);
    if (on > 0) for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + t * 0.4, r0 = 160, r1 = 230 + Math.sin(t * 9 + k) * 18; c.save(); c.globalAlpha = on; c.beginPath(); c.moveTo(Math.cos(a) * r0, -60 + Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, -60 + Math.sin(a) * r1); strokeP(c, pal.black, 16); c.restore(); }
    ink(c, cc => { cc.beginPath(); cc.arc(0, -60, 125, 140 * D, 40 * D); cc.lineTo(50, 100); cc.lineTo(-50, 100); cc.closePath(); }, on > 0.5 ? pal.yellow : pal.white, LW, m, cc => { ellP(cc, -50, -110, 26, 40, 0.5); cc.fillStyle = 'rgba(255,255,255,0.8)'; cc.fill(); });
    ink(c, cc => rrP(cc, -56, 100, 112, 80, 10), '#bdbdbd', LW, m, cc => { cc.strokeStyle = pal.black; cc.lineWidth = 6; [124, 148].forEach(yy => { cc.beginPath(); cc.moveTo(-56, yy); cc.lineTo(56, yy); cc.stroke(); }); });
    c.restore();
  };
  POP.zap = (c, x0, y0, x1, y1, t, o = {}) => {
    if (o.t0 !== undefined && (t < o.t0 || t > o.t0 + (o.dur || 0.5))) return;
    const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), w = o.w || 46;
    c.save(); c.translate(x0, y0); c.rotate(a);
    ink(c, cc => path(cc, [[0, -w * 0.2], [L * 0.45, -w], [L * 0.42, -w * 0.15], [L, 0], [L * 0.55, w], [L * 0.58, w * 0.15]]), o.col || pal.yellow, 9);
    c.restore();
  };
  const star = (c, r) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; k ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); };
  POP.fly = (c, t, t0, x, y, o = {}) => {
    const dt = t - t0; if (dt <= 0) return;
    const n = o.n || 24, r = NS.rng((o.seed || 1) * 977), sp = o.speed || 1, g = 2300;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * (o.spread || 2.4), v = (900 + r() * 1300) * sp, rot = (r() - 0.5) * 12, sc = 0.7 + r() * 0.8, delay = r() * (o.stagger ?? 0.25);
      const d = dt - delay; if (d <= 0) continue;
      const px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + 0.5 * g * d * d;
      if (py > 2100 || px < -150 || px > 1230) continue;
      if ((o.kind || 'popcorn') === 'popcorn') POP.popcorn(c, px, py, sc * (o.size || 1), i + 3, { rot: rot * d });
      else { c.save(); c.translate(px, py); c.rotate(rot * d); c.scale(sc * (o.size || 1), sc * (o.size || 1)); if (o.kind === 'star') { star(c, 40); c.fillStyle = o.col || pal.yellow; c.fill(); strokeP(c, pal.black, 8); } else { c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(22, 0, 18, 22, 0, 22); c.bezierCurveTo(-18, 22, -22, 0, 0, -30); c.closePath(); c.fillStyle = o.col || pal.sky; c.fill(); strokeP(c, pal.black, 6); } c.restore(); }
    }
  };

  // ═════════════ lettering ═════════════
  const burstPath = (c, r, o = {}) => { const n = o.spikes || 16, rr = NS.rng((o.seed || 3) * 31), inner = o.inner || 0.68; c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * TAU, R = k % 2 ? r * inner * (0.9 + rr() * 0.2) : r * (0.85 + rr() * 0.3); k ? c.lineTo(Math.cos(a) * R, Math.sin(a) * R) : c.moveTo(Math.cos(a) * R, Math.sin(a) * R); } c.closePath(); };
  POP.burst = (c, x, y, r, o = {}) => { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * D); burstPath(c, r, o); c.fillStyle = o.fill || pal.yellow; c.fill(); strokeP(c, pal.black, o.lw || LW); c.restore(); };
  // extruded word (centred at 0,0)
  const extruded = (c, word, size, fill, side, depth) => {
    c.font = POP.font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (let k = depth; k >= 0; k -= 2) { c.strokeStyle = pal.black; c.lineWidth = size * 0.11; c.strokeText(word, k, k); }
    c.fillStyle = side; for (let k = depth; k >= 1; k -= 1.5) c.fillText(word, k, k);
    c.fillStyle = fill; c.fillText(word, 0, 0); c.strokeStyle = pal.black; c.lineWidth = size * 0.035; c.strokeText(word, 0, 0);
  };
  POP.pow = (c, word, x, y, o = {}) => {
    const t = o.t ?? 99, t0 = o.t0 ?? 0; if (t < t0) return;
    const u = slam(t, t0, 2.4, 0.4), out = o.hold !== undefined ? ei(cl((t - t0 - o.hold) / 0.2)) : 0; if (out >= 1) return;
    const size = o.size || 190, sc = (1 + (1 - u) * 1.3) * (1 - out), sh = ring(t - t0, 9, 7) * 16;
    c.save(); c.translate(x + sh, y - sh * 0.5); c.rotate((o.rot ?? -10) * D); c.scale(sc, sc);
    c.font = POP.font(size); const w = c.measureText(word).width, r = o.r || Math.max(size * 1.15, w * 0.72);
    burstPath(c, r * 1.12, { spikes: o.spikes || 18, seed: 5, inner: 0.74 }); c.fillStyle = o.burst2 || pal.red; c.fill(); strokeP(c, pal.black, LW);
    burstPath(c, r * 0.92, { spikes: o.spikes || 16, seed: 9, inner: 0.72 }); c.fillStyle = o.burst || pal.yellow; c.fill(); strokeP(c, pal.black, LW);
    extruded(c, word, size, o.fill || pal.white, o.side || pal.blue, size * 0.09);
    c.restore();
  };
  POP.balloon = (c, str, x, y, o = {}) => {
    const t = o.t ?? 99, t0 = o.t0 ?? 0; if (t < t0) return;
    const u = slam(t, t0, 2.8, 0.45), size = o.size || 54, f = POP.cond(size), lines = wrap(String(str).toUpperCase(), f, o.maxW || 520);
    c.font = f; const W_ = Math.max(...lines.map(L => c.measureText(L).width)), H_ = lines.length * size * 1.02, rx = W_ / 2 + size * 0.9, ry = H_ / 2 + size * 0.75;
    const tail = o.tail || [x - rx * 0.4, y + ry * 1.6], kind = o.kind || 'speech';
    c.save(); c.translate(x, y); c.scale(u, u); const tx = tail[0] - x, ty = tail[1] - y;
    const shape = cc => { if (kind === 'shout') { cc.save(); cc.scale(rx / ry, 1); burstPath(cc, ry * 1.25, { spikes: 14, seed: 4, inner: 0.82 }); cc.restore(); } else { ellP(cc, 0, 0, rx, ry); } };
    const tailP = cc => { const a = Math.atan2(ty, tx), pa = a + Math.PI / 2, bw = Math.min(rx, ry) * 0.35; cc.beginPath(); cc.moveTo(Math.cos(a) * rx * 0.6 + Math.cos(pa) * bw, Math.sin(a) * ry * 0.6 + Math.sin(pa) * bw); cc.lineTo(tx, ty); cc.lineTo(Math.cos(a) * rx * 0.6 - Math.cos(pa) * bw, Math.sin(a) * ry * 0.6 - Math.sin(pa) * bw); cc.closePath(); };
    if (kind === 'thought') { [0.55, 0.78, 0.95].forEach((q, k) => { ellP(c, tx * q, ty * q, 14 + (2 - k) * 9, 14 + (2 - k) * 9); c.fillStyle = pal.white; c.fill(); strokeP(c, pal.black, 8); }); }
    else { tailP(c); strokeP(c, pal.black, 18); }
    shape(c); strokeP(c, pal.black, 18); shape(c); c.fillStyle = o.fill || pal.white; c.fill(); if (kind !== 'thought') { tailP(c); c.fill(); }
    c.fillStyle = pal.black; c.font = f; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((L, i) => c.fillText(L, 0, -H_ / 2 + size * 1.02 * (i + 0.5) + size * 0.04));
    c.restore();
  };
  POP.title = (c, str, x, y, o = {}) => {
    const t = o.t ?? 99, t0 = o.t0 ?? 0, size = o.size || 220, st = o.stagger ?? 0.06, sh = o.shadow || pal.blue, off = size * 0.07;
    c.save(); c.translate(x, y); c.rotate((o.rot ?? -6) * D); c.font = POP.font(size); c.textBaseline = 'middle'; c.lineJoin = 'round';
    spaced(c, str, 0, 0, o.ls ?? size * 0.03, 'center', (ch, xx, yy, k, w) => {
      const u = slam(t, t0 + k * st, 2.8, 0.42); if (u <= 0) return;
      c.save(); c.translate(xx + w / 2, yy); c.scale(u, u); c.textAlign = 'center';
      c.strokeStyle = pal.black; c.lineWidth = size * 0.1; c.strokeText(ch, off, off); c.fillStyle = sh; c.fillText(ch, off, off);
      c.strokeText(ch, 0, 0); c.fillStyle = o.fill || pal.yellow; c.fillText(ch, 0, 0);
      c.restore();
    });
    c.restore();
  };

  // ═════════════ silkscreen grid ═════════════
  const WAYS = [[pal.yellow, pal.pink, pal.blue], [pal.sky, pal.red, pal.yellow], [pal.pink, pal.blue, pal.yellow], [pal.red, pal.yellow, pal.sky], [pal.blue, pal.yellow, pal.pink], [pal.green, pal.pink, pal.yellow]];
  POP.grid = (c, cols, rows, t, draw, o = {}) => {
    const X = o.x ?? 0, Y = o.y ?? 0, W_ = o.w ?? 1080, H_ = o.h ?? 1920, gp = o.gap ?? 14, ways = o.ways || WAYS, t0 = o.t0 ?? 0, stg = o.stagger ?? 0.12;
    const cw = (W_ - gp * (cols + 1)) / cols, ch = (H_ - gp * (rows + 1)) / rows;
    c.save(); c.fillStyle = o.gapCol || pal.black; c.fillRect(X, Y, W_, H_);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, u = slam(t, t0 + k * stg, 3, 0.5); if (u <= 0) continue;
      const x0 = X + gp + i * (cw + gp), y0 = Y + gp + j * (ch + gp), way = ways[k % ways.length];
      c.save(); c.beginPath(); c.rect(x0, y0, cw, ch); c.clip();
      c.fillStyle = way[0]; c.fillRect(x0, y0, cw, ch);
      c.beginPath(); c.rect(x0, y0, cw, ch); dotsIn(c, 'rgba(0,0,0,0.12)', 12, 30, 1, k * 9, k * 5);
      c.translate(x0 + cw / 2, y0 + ch / 2); const sc = 0.55 + 0.45 * u; c.scale(sc, sc); c.translate(-(x0 + cw / 2), -(y0 + ch / 2));
      draw(c, x0 + cw / 2, y0 + ch / 2, Math.min(cw, ch) / 600, way, k, t);
      const fl = 1 - cl((t - t0 - k * stg) / 0.12); if (fl > 0) { c.fillStyle = `rgba(255,252,242,${fl})`; c.fillRect(x0 - 50, y0 - 50, cw + 100, ch + 100); }
      c.restore();
    }
    c.restore();
  };

  // ═════════════ transitions ═════════════
  POP.dotWipe = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.26; if (t < cut - dur || t > cut + dur) return;
    const u = t < cut ? eio((t - (cut - dur)) / dur) : 1 - eio((t - cut) / dur), g = o.gap || 120;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = o.col || pal.red;
    for (let yy = 0; yy <= 1920 + g; yy += g) for (let xx = 0; xx <= 1080 + g; xx += g) {
      const d = Math.hypot(xx - 540, yy - 960) / 1100, q = cl(u * 1.6 - d * 0.6); if (q <= 0) continue;
      c.beginPath(); c.arc(xx, yy, g * 0.75 * q, 0, TAU); c.fill();
    }
    c.restore();
  };
  POP.flash = (c, t, cut, o = {}) => {
    if (t < cut - 0.05 || t > cut + 0.16) return;
    const u = cl((t - cut + 0.05) / 0.21);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - u; c.fillStyle = o.col || pal.white; c.fillRect(0, 0, 1080, 1920);
    c.globalAlpha = 1 - u; c.translate(540, 960); burstPath(c, 300 + u * 1400, { spikes: 22, seed: 2, inner: 0.7 }); strokeP(c, pal.black, 22);
    c.restore();
  };

  // ═════════════ captions: slanted capitals, black contour, hard shadow ═════════════
  const CS = POP.capStyle = Object.assign({ y: 280, size: 108, maxW: 920, lead: 0.24, maxWords: 4, maxLines: 2, up: true, ls: 2, gap: 0.3,
    font: (f, em) => POP.font(f) }, POP.capStyle || {});
  POP.captions = (c, t) => {
    const p = NS.phraseAt(t); if (!p) return;
    const fs = p.fs, lh = fs * 1.12, nL = p.lines.length;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const outP = cl((t - (p.end - 0.1)) / 0.1); c.globalAlpha = 1 - outP;
    c.translate(540, CS.y); c.rotate((p.n % 2 ? -4 : -2) * D); c.transform(1, 0, -0.14, 1, 0, 0);
    c.textBaseline = 'middle'; c.lineJoin = 'round';
    const H_ = nL * lh;
    p.lines.forEach((L, li) => {
      const y = -H_ / 2 + lh * li + lh / 2; let x = -p.lw[li] / 2 + 0.14 * y;
      L.forEach(i => {
        const w = p.word(i), wd = p.mw(i), em = p.em.includes(i), ta = NS.wordT(p, i), dt = ta <= 0.001 ? 9 : t - ta;
        if (dt >= 0) {
          const u = ta <= 0.001 ? 1 : slam(t, ta, 3, 0.45); c.font = CS.font(fs, em);
          c.save(); c.translate(x + wd / 2, y); c.scale(u, u); if (em) c.rotate(Math.sin(t * 8 + i) * 0.035);
          const off = fs * 0.12;
          c.lineWidth = fs * 0.15; c.strokeStyle = pal.black;
          spaced(c, w, off, off, CS.ls, 'center', (ch, xx, yy) => { c.strokeText(ch, xx, yy); });
          c.fillStyle = em ? pal.red : pal.blue; spaced(c, w, off, off, CS.ls, 'center');
          spaced(c, w, 0, 0, CS.ls, 'center', (ch, xx, yy) => { c.strokeText(ch, xx, yy); });
          c.fillStyle = em ? pal.yellow : pal.white; spaced(c, w, 0, 0, CS.ls, 'center');
          c.restore();
        }
        x += wd + p.sp;
      });
    });
    c.restore();
  };
})();
