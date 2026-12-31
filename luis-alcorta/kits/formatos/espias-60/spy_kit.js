/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ spy_kit.js · format "espias-60" · 1960s SPY-FILM TITLE SEQUENCE kit (window.SPY) ═══════════════════════
// An opening-titles look from 1960s spy films, as pure-of-t drawing functions: flat fields in four inks on cut paper, black paper
// silhouettes that move in stop-motion steps, concentric circles, big cut arrows, sliding bars and hand-cut lettering. No real film,
// character, logo or brand: every piece is generic. Draw everything on K in SCREEN space from back(T, K, t); captions from top().
// reel.json: "captions": false, "presenter": false.
//
// ── FONTS ── Barlow Condensed 800/700 (titles, credits, captions), Instrument Serif italic (small credit lines). Awaited before frame 0.
//    SPY.font(size, weight = 800) · SPY.serif(size)  (italic)
//
// ── PALETTE ── SPY.pal: ink, paper, paperD, cream, orange, teal, mustard, red, navy, olive. A scene uses ONE field colour + ink + one
//    accent ink (four inks in all). Change field colour per scene (orange → teal → mustard → ink).
//
// ── GROUNDS + PAPER ──
//    SPY.field(K, t, col, o)           full-bleed flat colour field on paper: fibres, speckles, a soft press vignette. o: { grain: 1 }
//    SPY.paper(K, pts, col, o)         any cut-paper shape: jagged edge, paper grain, thin drop shadow (thickness). pts = [[x,y]...]
//                                      o: { seed, amp: 2.5 (edge jitter), shadow: 0.22, boil: t (edges re-cut 8×/s: stop-motion life) }
//    SPY.rect(K, x, y, w, h, col, o)   cut-paper rectangle (o.rot deg around its centre, + paper options)
//    SPY.disc(K, x, y, r, col, o)      cut-paper circle
//    SPY.bars(K, t, o)                 sliding bars (title-sequence grid). o: { t0, n: 5, dir: 'v'|'h', cols: [...], x, y, w, h, gap: 18,
//                                      stagger: 0.07, from: -1|1, out: tOut } bars slide in one by one (stop-motion steps), slide out at out
//    SPY.rings(K, x, y, r, t, o)       concentric rings (lens / target / iris). o: { n: 6, cols: [a, b], spin: 0.3, t0 (grow in), pulse }
//    SPY.arrow(K, x0, y0, x1, y1, p, o) big cut-paper arrow growing from (x0,y0) to (x1,y1). o: { w: 70, head: 1.9, col, seed }
//    SPY.dash(K, x0, y0, x1, y1, p, o) dashed route line drawn on with p (o: { col, lw: 10, dash: 34 })
//    SPY.dots(K, x, y, n, t, o)        row of dots that switch on in steps (Morse / countdown). o: { t0, step: 0.12, r: 16, gap: 46, col, off }
//    SPY.spot(K, t, x, y, r, o)        dark frame with ONE round spotlight that glides (x, y may be functions of t). o: { col: ink, soft }
//
// ── CAST (black paper silhouettes in profile, ~600 px tall at s = 1, feet at x, y; facing right, o.flip = -1 faces left) ──
//    SPY.agent(K, x, y, s, st)         man: fedora, trench coat. st: { t, pose: 'stand'|'walk'|'run'|'sneak'|'peek'|'point'|'jump'|
//                                      'crouch'|'look', ph (cycle phase, e.g. t * 2), flip, col, back (far-limb tone), echo: col (misprint
//                                      ghost in a second ink), item: 'case'|'none', lean } returns anchors { head, hand, handB, top }
//    SPY.lady(K, x, y, s, st)          woman: bob hair, A-line dress, heels. Same st and poses.
//    SPY.walkX(t, t0, x0, speed)       stepped x for a walk/run across (stop-motion: moves in 12 fps steps)
//
// ── PROPS (cut paper; x, y = centre unless noted) ──
//    SPY.eye(K, x, y, s, t, o)         giant stylised eye; the iris looks around (o: { look: [lx, ly], blink: [t...], iris: col })
//    SPY.keyhole(K, x, y, s, o)        keyhole cut-out (o.col, o.glow: col inside)
//    SPY.case(K, x, y, s, o)           briefcase (x, y = handle)            SPY.envelope(K, x, y, s, o) letter (o.open 0..1, o.dot)
//    SPY.dossier(K, x, y, s, o)        file folder with a stamp (o.stamp text, o.stampT, o.t)    SPY.page(K, x, y, s, o) typed page
//    SPY.camera(K, x, y, s, o)         small spy camera (o.flash: dt)      SPY.clock(K, x, y, s, o) dial with stepping hand (o.t)
//    SPY.steps(K, pts, p, o)           footprints appearing along a path   SPY.border(K, x, y, h, o) striped border post + barrier
//
// ── LETTERING ──
//    SPY.title(K, str, x, y, o)        hand-cut title: letters drop in one by one in stop-motion steps, each slightly rotated and off the
//                                      baseline. o: { t, t0, size: 150, col, ls: 10, stagger: 0.05, align, plate: col (cut strip behind),
//                                      weight, seed }
//    SPY.credit(K, small, big, x, y, o) film credit: small serif italic line + big spaced condensed name. o: { t, t0, col, size }
//
// ── TRANSITIONS (call at the END of back() in BOTH scenes of a cut: before the cut it covers, after it uncovers) ──
//    SPY.barWipe(K, t, cut, o)         coloured bars sweep across. o: { n: 6, cols, dir: 1, dur: 0.26 }
//    SPY.iris(K, t, cut, o)            ink circle closes on (x, y) and opens again. o: { x, y, col, dur: 0.26 }
//
// ── CAPTIONS ── SPY.captions(K, t) in every scene's top(): the voice as opening credits on a black cut strip near the top (screen
//    y ≈ 150-420); letters pop in per word in stop-motion steps; the key word sits on a cut-paper plate in the accent ink.
//    SPY.capStyle = { y: 210, size: 74, maxW: 900, ink, strip, plate, plateInk, lead } · SPY.capEm / capNoEm / capBreak = { wordIdx: true }
//    SPY.capHide(t) → true hides (default: last 0.35 s) · SPY.phrases() · SPY.capPlate = t => col (accent per scene)
//
// SPY.step(t, fps) quantises time (stop-motion). Seeded randomness only (SPY.rng); nothing reads the clock.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const NS = window.SPY = {};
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

  // ═════════════ SPY: palette, fonts, paper ═════════════
  const SPY = NS;
  const pal = SPY.pal = {
    ink: '#17130f', ink2: '#3b3229', paper: '#efe4cc', paperD: '#ded0b0', cream: '#f5ecd6',
    orange: '#e0562c', teal: '#167780', mustard: '#e7aa2e', red: '#c4301f', navy: '#20395f', olive: '#7a7b3a',
  };
  SPY.font = (size, weight = 800) => `${weight} ${size}px "Barlow Condensed", Fallback, sans-serif`;
  SPY.serif = size => `italic ${size}px "Instrument Serif", Fallback, serif`;
  awaitFonts(['800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', '600 100px "Barlow Condensed"', 'italic 100px "Instrument Serif"', '100px "Instrument Serif"'], 'spy');

  // paper grain (small tile, used as a pattern on every shape) + fibres (full frame, cached)
  const grainTile = () => NS.noiseTex('spygrain', 256, 256, (r, x, y, R) => { const v = R(); if (v < 0.05) return [40, 30, 20, 34]; if (v > 0.965) return [255, 250, 235, 40]; return [0, 0, 0, 0]; });
  let GP = null;
  const grainPat = c => { if (!GP) GP = c.createPattern(grainTile(), 'repeat'); return GP; };
  const fibres = () => NS.cached('spyfib', 1080, 1920, (x) => {
    const r = NS.rng(42);
    for (let i = 0; i < 2600; i++) { const px = r() * 1080, py = r() * 1920, a = r() * TAU, L = 6 + r() * 26; x.strokeStyle = r() < 0.5 ? 'rgba(60,40,20,0.10)' : 'rgba(255,250,235,0.16)'; x.lineWidth = 0.8 + r() * 1.2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * L * 0.5 + (r() - 0.5) * 6, py + Math.sin(a) * L * 0.5 + (r() - 0.5) * 6, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(40,25,10,${0.04 + r() * 0.1})`; x.beginPath(); x.arc(r() * 1080, r() * 1920, 0.6 + r() * 1.8, 0, TAU); x.fill(); }
  });
  const boilSeed = (t, seed = 0) => seed * 31 + Math.floor((t || 0) * 8 + 1e-6);

  SPY.field = (c, t, col, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = col; c.fillRect(0, 0, 1080, 1920);
    c.globalAlpha = 0.9 * (o.grain ?? 1); c.drawImage(fibres(), 0, 0); c.globalAlpha = 1;
    c.fillStyle = grainPat(c); c.fillRect(0, 0, 1080, 1920);
    const g = c.createRadialGradient(540, 860, 300, 540, 960, 1250); g.addColorStop(0, 'rgba(255,245,220,0.10)'); g.addColorStop(1, 'rgba(30,15,0,0.30)');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  };
  // cut-paper shape
  SPY.paper = (c, pts, col, o = {}) => {
    const seed = o.boil !== undefined ? boilSeed(o.boil, o.seed || 1) : (o.seed || 1);
    const P = (o.amp ?? 2.5) > 0 ? NS.jag(pts, o.amp ?? 2.5, seed, o.seg || 22) : pts;
    const sh = o.shadow ?? 0.22;
    if (sh) { c.save(); c.translate(o.sx ?? 4, o.sy ?? 6); path(c, P); fillP(c, `rgba(20,10,0,${sh})`); c.restore(); }
    path(c, P); fillP(c, col);
    if (o.grain !== false) { c.save(); c.globalAlpha = 0.9; c.fillStyle = grainPat(c); c.fill(); c.restore(); }
    if (o.edge) { c.save(); path(c, P); strokeP(c, o.edge, o.edgeW || 2); c.restore(); }
  };
  const rectPts = (x, y, w, h, rot = 0) => { const cx = x + w / 2, cy = y + h / 2, a = rot * D, ca = Math.cos(a), sa = Math.sin(a); return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([px, py]) => [cx + px * ca - py * sa, cy + px * sa + py * ca]); };
  const circPts = (x, y, r, n) => { n = n || Math.max(18, Math.round(r / 7)); const out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return out; };
  SPY.rectPts = rectPts; SPY.circPts = circPts;
  SPY.rect = (c, x, y, w, h, col, o = {}) => SPY.paper(c, rectPts(x, y, w, h, o.rot || 0), col, o);
  SPY.disc = (c, x, y, r, col, o = {}) => SPY.paper(c, circPts(x, y, r, o.n), col, Object.assign({ amp: Math.min(3, r * 0.04), seg: 30 }, o));

  // ═════════════ graphic pieces ═════════════
  SPY.bars = (c, t, o = {}) => {
    const n = o.n || 5, dir = o.dir || 'v', cols = o.cols || [pal.ink, pal.orange, pal.cream], x = o.x ?? 0, y = o.y ?? 0, w = o.w ?? 1080, h = o.h ?? 1920, gap = o.gap ?? 18;
    const st = o.stagger ?? 0.07, from = o.from || -1, t0 = o.t0 ?? 0;
    for (let i = 0; i < n; i++) {
      const tin = t0 + i * st, u = eo(NS.step(t - tin, 12) / 0.25), uo = o.out !== undefined ? ei(NS.step(t - o.out - i * st * 0.6, 12) / 0.22) : 0;
      if (u <= 0 || uo >= 1) continue;
      const k = (1 - u) * from - uo * from * -1;
      if (dir === 'v') { const bw = (w - gap * (n - 1)) / n, bx = x + i * (bw + gap); SPY.rect(c, bx, y + k * (h + 60) * (i % 2 ? -1 : 1), bw, h, cols[i % cols.length], { seed: 50 + i, amp: 2 }); }
      else { const bh = (h - gap * (n - 1)) / n, by = y + i * (bh + gap); SPY.rect(c, x + k * (w + 60) * (i % 2 ? -1 : 1), by, w, bh, cols[i % cols.length], { seed: 70 + i, amp: 2 }); }
    }
  };
  SPY.rings = (c, x, y, r, t, o = {}) => {
    const n = o.n || 6, cols = o.cols || [pal.ink, pal.cream], g = o.t0 !== undefined ? spr(NS.step(t - o.t0, 12), 1.6, 0.5) : 1;
    if (g <= 0) return;
    const pulse = o.pulse !== undefined ? 1 + ring(t - o.pulse, 2.5, 5) * 0.06 : 1;
    for (let i = 0; i < n; i++) {
      const rr = r * g * pulse * (1 - i / n) * (1 + 0.012 * Math.sin(t * 3 + i));
      if (rr < 2) continue;
      c.save(); c.translate(x, y); c.rotate((o.spin ?? 0.3) * t * (i % 2 ? 1 : -1) + i); SPY.disc(c, 0, 0, rr, cols[i % cols.length], { seed: 90 + i, shadow: i ? 0.16 : 0.24, boil: t }); c.restore();
    }
  };
  SPY.arrow = (c, x0, y0, x1, y1, p, o = {}) => {
    if (p <= 0) return;
    const L = Math.hypot(x1 - x0, y1 - y0) * cl(p), a = Math.atan2(y1 - y0, x1 - x0), w = o.w || 70, hw = w * (o.head || 1.9), hl = Math.min(L, hw * 0.9);
    const pts = [[0, -w / 2], [L - hl, -w / 2], [L - hl, -hw / 2], [L, 0], [L - hl, hw / 2], [L - hl, w / 2], [0, w / 2]];
    const ca = Math.cos(a), sa = Math.sin(a);
    SPY.paper(c, pts.map(([px, py]) => [x0 + px * ca - py * sa, y0 + px * sa + py * ca]), o.col || pal.ink, { seed: o.seed || 7, amp: 2.5, boil: o.boil });
  };
  SPY.dash = (c, x0, y0, x1, y1, p, o = {}) => {
    if (p <= 0) return; c.save(); c.setLineDash([o.dash || 34, (o.dash || 34) * 0.7]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(lp(x0, x1, cl(p)), lp(y0, y1, cl(p))); strokeP(c, o.col || pal.ink, o.lw || 10); c.restore();
  };
  SPY.dots = (c, x, y, n, t, o = {}) => {
    const st = o.step || 0.12, r = o.r || 16, g = o.gap || 46;
    for (let i = 0; i < n; i++) { const on = t >= (o.t0 ?? 0) + i * st; SPY.disc(c, x + i * g, y, r * (on ? 1 : 0.55), on ? (o.col || pal.ink) : (o.off || 'rgba(0,0,0,0.18)'), { seed: 300 + i, shadow: on ? 0.2 : 0, amp: 1.2 }); }
  };
  SPY.spot = (c, t, x, y, r, o = {}) => {
    const X = typeof x === 'function' ? x(t) : x, Y = typeof y === 'function' ? y(t) : y, R = typeof r === 'function' ? r(t) : r;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.beginPath(); c.rect(-10, -10, 1100, 1940); const P = NS.jag(circPts(X, Y, R, 60), 3, boilSeed(t, 5), 30); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    c.fillStyle = o.col || pal.ink; c.fill('evenodd'); c.fillStyle = grainPat(c); c.fill('evenodd'); c.restore();
  };
  SPY.walkX = (t, t0, x0, speed) => x0 + Math.max(0, NS.step(t - t0, 12)) * speed;

  // ═════════════ cast: paper silhouettes ═════════════
  let RIM = null;   // when set, every cast fill is drawn fattened in the rim colour (a cut-paper edge that keeps black on black readable)
  const figFill = (c, col) => { if (RIM) { c.strokeStyle = RIM.col; c.lineWidth = RIM.w; c.lineJoin = 'round'; c.stroke(); c.fillStyle = RIM.col; c.fill(); } else { c.fillStyle = col; c.fill(); } };
  const POSES = {
    stand: ph => ({ lean: 2, th: [4, -7], kn: [3, 5], ua: [5, -6], el: [12, 8] }),
    walk: ph => { const s = Math.sin(ph * TAU), k = Math.cos(ph * TAU); return { lean: 4, th: [26 * s, -26 * s], kn: [8 + 34 * Math.max(0, k), 8 + 34 * Math.max(0, -k)], ua: [-24 * s, 24 * s], el: [18, 18], bob: Math.abs(k) * 7 }; },
    run: ph => { const s = Math.sin(ph * TAU), k = Math.cos(ph * TAU); return { lean: 14, th: [44 * s + 8, -44 * s + 8], kn: [20 + 70 * Math.max(0, k), 20 + 70 * Math.max(0, -k)], ua: [-55 * s, 55 * s], el: [85, 85], bob: Math.abs(k) * 16 }; },
    sneak: ph => { const s = Math.sin(ph * TAU); return { lean: 26, th: [30 * s + 18, -30 * s + 18], kn: [55 + 15 * s, 55 - 15 * s], ua: [42, 18], el: [75, 90] }; },
    peek: ph => ({ lean: 16, th: [-2, -12], kn: [2, 4], ua: [22, 2], el: [104, 12] }),
    point: ph => ({ lean: 0, th: [8, -8], kn: [2, 4], ua: [86, -4], el: [0, 10] }),
    jump: ph => ({ lean: 6, th: [55, 25], kn: [95, 105], ua: [155, 130], el: [10, 20], lift: 90 }),
    crouch: ph => ({ lean: 32, th: [72, 40], kn: [135, 120], ua: [46, 20], el: [40, 70] }),
    look: ph => ({ lean: 3, th: [5, -6], kn: [3, 5], ua: [58, -5], el: [118, 10] }),
  };
  const at = (p, a, L) => [p[0] + Math.sin(a * D) * L, p[1] + Math.cos(a * D) * L];
  const limb = (c, p0, p1, w0, w1, col) => {
    const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), nx = -Math.sin(a), ny = Math.cos(a);
    path(c, [[p0[0] + nx * w0 / 2, p0[1] + ny * w0 / 2], [p1[0] + nx * w1 / 2, p1[1] + ny * w1 / 2], [p1[0] - nx * w1 / 2, p1[1] - ny * w1 / 2], [p0[0] - nx * w0 / 2, p0[1] - ny * w0 / 2]]); figFill(c, col);
    ellP(c, p1[0], p1[1], w1 / 2, w1 / 2); figFill(c, col);
  };
  function rig(st, lady) {
    let ph = st.ph || 0; if (st.steps !== false) ph = Math.floor(ph * 8) / 8;
    const P = (POSES[st.pose] || POSES.stand)(ph), TH = lady ? 132 : 140, SH = lady ? 138 : 140;
    if (st.lean !== undefined) P.lean = st.lean;
    const ext = i => Math.cos(P.th[i] * D) * TH + Math.cos((P.th[i] - P.kn[i]) * D) * SH;
    const hip = [0, -Math.max(ext(0), ext(1)) - 12 + (P.bob || 0) - (P.lift || 0) - (st.lift || 0)];
    const neck = [hip[0] + Math.sin(P.lean * D) * (lady ? 172 : 182), hip[1] - Math.cos(P.lean * D) * (lady ? 172 : 182)];
    const sh = [neck[0] - Math.sin(P.lean * D) * 16, neck[1] + Math.cos(P.lean * D) * 16];
    const legs = [0, 1].map(i => { const k = at(hip, P.th[i], TH), a = at(k, P.th[i] - P.kn[i], SH); return { k, a, ang: P.th[i] - P.kn[i] }; });
    const arms = [0, 1].map(i => { const ua = (st.ua && st.ua[i] !== undefined) ? st.ua[i] : P.ua[i], el = (st.el && st.el[i] !== undefined) ? st.el[i] : P.el[i]; const e = at(sh, ua, 112), h = at(e, ua + el, 106); return { e, h }; });
    const head = [neck[0] + Math.sin(P.lean * D) * 46 + 4, neck[1] - Math.cos(P.lean * D) * 46];
    return { P, hip, neck, sh, legs, arms, head };
  }
  function shoe(c, a, ang, col, lady) {
    c.save(); c.translate(a[0], a[1]); c.rotate(-(ang) * D * 0.35);
    if (lady) { path(c, [[-8, -10], [10, -6], [40, 6], [40, 10], [-4, 10], [-6, 22], [-10, 22], [-12, 6]]); figFill(c, col); }
    else { path(c, [[-14, -12], [12, -10], [46, 4], [48, 14], [-16, 14]]); figFill(c, col); }
    c.restore();
  }
  function drawFig(c, J, st, lady, col, back) {
    const { P, hip, neck, sh, legs, arms, head } = J, lean = P.lean * D, nx = Math.cos(lean), ny = Math.sin(lean);
    // far limbs
    limb(c, sh, arms[1].e, lady ? 24 : 32, lady ? 20 : 26, back); limb(c, arms[1].e, arms[1].h, lady ? 20 : 26, lady ? 15 : 20, back);
    limb(c, hip, legs[1].k, lady ? 30 : 46, lady ? 22 : 34, back); limb(c, legs[1].k, legs[1].a, lady ? 22 : 34, lady ? 14 : 24, back); shoe(c, legs[1].a, legs[1].ang, back, lady);
    // near leg
    limb(c, hip, legs[0].k, lady ? 30 : 46, lady ? 22 : 34, col); limb(c, legs[0].k, legs[0].a, lady ? 22 : 34, lady ? 14 : 24, col); shoe(c, legs[0].a, legs[0].ang, col, lady);
    // body: trench coat (man) / A-line dress (lady)
    const T = (p, f, s) => [p[0] + nx * s + (f ? 0 : 0), p[1] + ny * s];
    if (!lady) {
      const k0 = legs[0].k, k1 = legs[1].k, hem0 = [lp(hip[0], k0[0], 1.15) + 34, lp(hip[1], k0[1], 1.15) + 8], hem1 = [lp(hip[0], k1[0], 1.15) - 40, lp(hip[1], k1[1], 1.15) + 8];
      const pts = [T(sh, 1, 44), [neck[0] + nx * 24, neck[1] + ny * 22 - 18], [neck[0] - nx * 6, neck[1] - ny * 6 - 22], T(sh, 0, -44), T(hip, 0, -48), hem1, [lp(hem0[0], hem1[0], 0.5), Math.max(hem0[1], hem1[1]) + 4], hem0, T(hip, 1, 48)];
      path(c, NS.jag(pts, 1.6, boilSeed(st.t, 11), 22)); figFill(c, col);
      c.save(); path(c, [T(hip, 0, -42), T(hip, 1, 42), [hip[0] + nx * 42 + ny * 14, hip[1] + ny * 42 - nx * 14 + 14], [hip[0] - nx * 42 + ny * 14, hip[1] - ny * 42 + 14]]); figFill(c, back); c.restore();   // belt
    } else {
      const k0 = legs[0].k, k1 = legs[1].k, hem0 = [lp(hip[0], k0[0], 0.72) + 30, lp(hip[1], k0[1], 0.72) + 14], hem1 = [lp(hip[0], k1[0], 0.72) - 34, lp(hip[1], k1[1], 0.72) + 14];
      const waist = [lp(hip[0], neck[0], 0.45), lp(hip[1], neck[1], 0.45)];
      const pts = [T(sh, 1, 26), [neck[0] + nx * 10, neck[1] + ny * 10 - 8], T(sh, 0, -26), T(waist, 0, -20), hem1, hem0, T(waist, 1, 20)];
      path(c, NS.jag(pts, 1.4, boilSeed(st.t, 12), 22)); figFill(c, col);
    }
    // head
    c.save(); c.translate(head[0], head[1]); c.rotate(lean * 0.5 + (st.tilt || 0) * D);
    ellP(c, 0, 0, lady ? 31 : 34, lady ? 36 : 38); figFill(c, col);
    path(c, [[24, -10], [44, 6], [28, 14]]); figFill(c, col);                  // nose
    path(c, [[-10, 26], [18, 30], [8, 52], [-14, 50]]); figFill(c, col);         // jaw + neck
    if (!lady) {
      path(c, NS.jag([[-62, -22], [74, -26], [70, -14], [-60, -10]], 1.2, 3)); figFill(c, col);   // brim
      path(c, NS.jag([[-36, -20], [-32, -66], [-6, -58], [14, -68], [40, -62], [44, -22]], 1.2, 4)); figFill(c, col);   // crown with pinch
      path(c, [[-35, -30], [43, -32], [43, -22], [-35, -21]]); figFill(c, st.band || pal.orange);   // hat band (second ink)
    } else {
      path(c, NS.jag([[-40, -18], [-30, -44], [0, -50], [30, -38], [36, -20], [12, -26], [-8, -14], [-14, 18], [-12, 44], [-44, 46], [-50, 10]], 1.2, 5)); figFill(c, col);   // bob
      ellP(c, 4, -44, 16, 8, -0.2); figFill(c, st.band || pal.orange);     // hair bow
    }
    c.restore();
    // near arm on top
    limb(c, sh, arms[0].e, lady ? 24 : 34, lady ? 20 : 28, col); limb(c, arms[0].e, arms[0].h, lady ? 20 : 28, lady ? 15 : 22, col);
    ellP(c, arms[0].h[0], arms[0].h[1], lady ? 10 : 14, lady ? 10 : 14); figFill(c, col);
  }
  function figure(c, x, y, s, st = {}, lady = false) {
    const J = rig(st, lady), col = st.col || pal.ink, back = st.back || pal.ink2, fl = st.flip || 1;
    const bt = Math.floor((st.t || 0) * 8), jx = (hs(bt * 1.3) - 0.5) * 2.5, jr = (hs(bt * 2.1) - 0.5) * 0.8;
    c.save(); c.translate(x + jx, y); c.scale(s * fl, s); c.rotate(jr * D);
    if (st.echo) { c.save(); c.translate(9, 4); drawFig(c, J, st, lady, st.echo, st.echo); c.restore(); }
    if (st.item === 'case') { const h = J.arms[1].h; SPY.case(c, h[0], h[1], 0.62, { col: back }); }
    if (st.rim !== false) { RIM = { col: st.rim || pal.cream, w: (st.rimW || 7) / s }; drawFig(c, J, st, lady, col, back); RIM = null; }
    drawFig(c, J, st, lady, col, back);
    c.restore();
    const W_ = p => [x + p[0] * s * fl, y + p[1] * s];
    return { head: W_(J.head), hand: W_(J.arms[0].h), handB: W_(J.arms[1].h), top: W_([J.head[0], J.head[1] - 70]), hip: W_(J.hip) };
  }
  SPY.agent = (c, x, y, s, st) => figure(c, x, y, s, st, false);
  SPY.lady = (c, x, y, s, st) => figure(c, x, y, s, st, true);

  // ═════════════ props ═════════════
  SPY.eye = (c, x, y, s, t, o = {}) => {
    let bl = 0; for (const b of (o.blink || [])) { const u = (t - b) / 0.22; if (u > 0 && u < 1) bl = Math.max(bl, Math.sin(u * Math.PI)); }
    bl = Math.floor(bl * 4) / 4;
    const lk = o.look || [Math.sin(t * 0.9) * 0.6, Math.sin(t * 1.3) * 0.2];
    c.save(); c.translate(x, y); c.scale(s, s);
    const alm = k => { const h = 150 * (1 - k); return [[-260, 0], [-170, -h * 0.75], [0, -h], [170, -h * 0.75], [260, 0], [170, h * 0.7], [0, h * 0.95], [-170, h * 0.7]]; };
    SPY.paper(c, alm(bl).map(([a, b]) => [a * 1.08, b * 1.16 + (b > 0 ? 6 : -6)]), pal.ink, { seed: 21, amp: 2, boil: t });
    if (bl < 0.95) {
      SPY.paper(c, alm(bl), o.white || pal.cream, { seed: 22, amp: 1.6, shadow: 0 });
      c.save(); path(c, alm(bl)); c.clip();
      const ix = lk[0] * 90, iy = lk[1] * 40; SPY.disc(c, ix, iy, 104, o.iris || pal.teal, { seed: 23, shadow: 0 });
      SPY.disc(c, ix, iy, 76, pal.cream, { seed: 24, shadow: 0, amp: 1.5 }); SPY.disc(c, ix, iy, 64, o.iris || pal.teal, { seed: 25, shadow: 0, amp: 1.5 });
      SPY.disc(c, ix, iy, 40, pal.ink, { seed: 26, shadow: 0 }); SPY.disc(c, ix + 26, iy - 28, 15, pal.cream, { seed: 27, shadow: 0 });
      c.restore();
    }
    for (let i = 0; i < 7; i++) { const a = -150 + i * 20, rr = 170 * (1 - bl) + 30; c.save(); c.rotate((a + 90) * D * 0.55); SPY.rect(c, -7, -rr - 50 - (i % 2) * 14, 14, 54, pal.ink, { seed: 30 + i, shadow: 0, amp: 1 }); c.restore(); }
    c.restore();
  };
  SPY.keyhole = (c, x, y, s, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    SPY.disc(c, 0, 0, 150, o.col || pal.ink, { seed: 41 }); SPY.disc(c, 0, -40, 52, o.glow || pal.mustard, { seed: 42, shadow: 0 });
    SPY.paper(c, [[-26, -10], [26, -10], [44, 92], [-44, 92]], o.glow || pal.mustard, { seed: 43, shadow: 0 });
    c.restore();
  };
  SPY.case = (c, x, y, s, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s); const col = o.col || pal.ink;
    c.beginPath(); c.arc(0, 8, 26, Math.PI, 0); strokeP(c, col, 12);
    SPY.paper(c, rectPts(-110, 22, 220, 150), col, { seed: 44, shadow: o.shadow ?? 0.15, amp: 1.5 });
    SPY.rect(c, -70, 34, 22, 16, o.clasp || pal.mustard, { seed: 45, shadow: 0, amp: 0.8 }); SPY.rect(c, 48, 34, 22, 16, o.clasp || pal.mustard, { seed: 46, shadow: 0, amp: 0.8 });
    c.restore();
  };
  SPY.envelope = (c, x, y, s, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) * D);
    SPY.rect(c, -260, -170, 520, 340, o.col || pal.cream, { seed: 51 });
    const op = cl(o.open || 0);
    c.beginPath(); c.moveTo(-258, -168); c.lineTo(0, -168 + 190 * (1 - op * 2)); c.lineTo(258, -168); strokeP(c, 'rgba(23,19,15,0.45)', 5);
    SPY.rect(c, 150, -140, 80, 96, o.stamp || pal.orange, { seed: 52, shadow: 0.1 }); SPY.disc(c, 190, -92, 26, pal.cream, { seed: 53, shadow: 0, amp: 1 });
    for (let i = 0; i < 3; i++) SPY.rect(c, -200, 30 + i * 46, [300, 240, 180][i], 14, 'rgba(23,19,15,0.75)', { seed: 54 + i, shadow: 0, amp: 1.2 });
    let dp = null;
    if (o.dot) { SPY.disc(c, 6, 130, 11 * (o.dotS || 1), o.dotCol || pal.ink, { seed: 58, shadow: 0, amp: 0.8 }); const m = c.getTransform().transformPoint(new DOMPoint(6, 130)); dp = [m.x, m.y]; }
    c.restore(); return dp;
  };
  SPY.page = (c, x, y, s, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) * D);
    SPY.rect(c, -200, -270, 400, 540, o.col || pal.cream, { seed: 61 });
    SPY.rect(c, -150, -220, 200, 26, pal.ink, { seed: 62, shadow: 0, amp: 1 });
    const r = NS.rng(63); for (let i = 0; i < 12; i++) SPY.rect(c, -150, -160 + i * 32, 200 + r() * 100, 9, 'rgba(23,19,15,0.6)', { seed: 64 + i, shadow: 0, amp: 0.8 });
    c.restore();
  };
  SPY.dossier = (c, x, y, s, o = {}) => {
    const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) * D);
    SPY.paper(c, [[-250, -190], [-90, -190], [-70, -160], [250, -160], [250, 190], [-250, 190]], o.col || pal.olive, { seed: 71 });
    SPY.rect(c, -220, -150, 420, 300, pal.cream, { seed: 72, shadow: 0.1 }); SPY.rect(c, -240, -130, 480, 320, o.col || pal.olive, { seed: 73, shadow: 0.16 });
    if (o.stamp && t >= (o.stampT ?? 0)) {
      const dt = t - (o.stampT ?? 0), k = dt < 0.08 ? 1.5 : 1 + ring(dt - 0.08, 4, 9) * 0.06;
      c.save(); c.rotate(-9 * D); c.scale(k, k); c.font = SPY.font(78); c.textAlign = 'center'; c.textBaseline = 'middle';
      const w = spacedW(c, o.stamp, 6) + 50; c.strokeStyle = pal.red; c.lineWidth = 8; c.strokeRect(-w / 2, -50, w, 100); c.fillStyle = pal.red; spaced(c, o.stamp, 0, 4, 6); c.restore();
    }
    c.restore();
  };
  SPY.camera = (c, x, y, s, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    SPY.rect(c, -150, -80, 300, 160, pal.ink, { seed: 81 }); SPY.rect(c, -120, -110, 80, 34, pal.ink, { seed: 82 });
    SPY.disc(c, 30, 0, 66, pal.cream, { seed: 83, shadow: 0 }); SPY.disc(c, 30, 0, 48, pal.ink2, { seed: 84, shadow: 0 }); SPY.disc(c, 30, 0, 26, pal.teal, { seed: 85, shadow: 0 });
    if (o.flash !== undefined && o.flash > 0 && o.flash < 0.3) { c.save(); c.globalAlpha = 1 - o.flash / 0.3; for (let i = 0; i < 10; i++) { c.save(); c.translate(-80, -94); c.rotate(i / 10 * TAU); SPY.rect(c, 30, -8, 70 + 80 * o.flash, 16, pal.mustard, { seed: 86 + i, shadow: 0 }); c.restore(); } c.restore(); }
    c.restore();
  };
  SPY.clock = (c, x, y, s, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s); SPY.disc(c, 0, 0, 120, pal.ink, { seed: 91 }); SPY.disc(c, 0, 0, 100, pal.cream, { seed: 92, shadow: 0 });
    for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); SPY.rect(c, -4, -92, 8, i % 3 ? 14 : 24, pal.ink, { seed: 93 + i, shadow: 0, amp: 0 }); c.restore(); }
    const sec = Math.floor((o.t || 0) * (o.rate || 1)); c.save(); c.rotate(sec / 60 * TAU * (o.k || 5)); SPY.rect(c, -5, -84, 10, 92, pal.orange, { seed: 99, shadow: 0, amp: 0 }); c.restore();
    c.save(); c.rotate((o.t || 0) * 0.2); SPY.rect(c, -7, -56, 14, 62, pal.ink, { seed: 100, shadow: 0, amp: 0 }); c.restore(); SPY.disc(c, 0, 0, 12, pal.ink, { seed: 101, shadow: 0 });
    c.restore();
  };
  SPY.steps = (c, pts, p, o = {}) => {
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    const n = Math.floor(L / (o.gap || 70)), shown = Math.floor(n * cl(p));
    for (let k = 0; k < shown; k++) {
      let d = (k + 0.5) * L / n, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const u = d / seg[i], a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]), px = lp(pts[i][0], pts[i + 1][0], u), py = lp(pts[i][1], pts[i + 1][1], u), side = k % 2 ? 1 : -1;
      c.save(); c.translate(px - Math.sin(a) * 16 * side, py + Math.cos(a) * 16 * side); c.rotate(a + Math.PI / 2);
      ellP(c, 0, -8, 11, 17); fillP(c, o.col || pal.ink); ellP(c, 0, 16, 9, 8); fillP(c, o.col || pal.ink); c.restore();
    }
  };
  SPY.border = (c, x, y, h, o = {}) => {
    c.save(); c.translate(x, y);
    SPY.rect(c, -22, -h, 44, h, pal.cream, { seed: 111 });
    c.save(); path(c, rectPts(-22, -h, 44, h)); c.clip(); for (let i = 0; i < h / 60 + 1; i++) SPY.paper(c, [[-30, -h + i * 70], [30, -h + i * 70 - 40], [30, -h + i * 70 - 6], [-30, -h + i * 70 + 34]], pal.red, { seed: 112 + i, shadow: 0, amp: 1 }); c.restore();
    const lift = cl(o.lift || 0); c.save(); c.translate(0, -h + 70); c.rotate(-lift * 70 * D);
    SPY.rect(c, 0, -16, o.arm || 420, 32, pal.cream, { seed: 130 }); c.save(); path(c, rectPts(0, -16, o.arm || 420, 32)); c.clip(); for (let i = 0; i < 8; i++) SPY.rect(c, 20 + i * 60, -20, 30, 40, pal.red, { seed: 131 + i, shadow: 0, amp: 0.8 }); c.restore();
    c.restore(); c.restore();
  };

  // ═════════════ lettering ═════════════
  SPY.title = (c, str, x, y, o = {}) => {
    const t = o.t ?? 99, t0 = o.t0 ?? 0, size = o.size || 150, ls = o.ls ?? size * 0.06, r = NS.rng(o.seed || 9), st = o.stagger ?? 0.05;
    c.save(); c.font = SPY.font(size, o.weight || 800); c.textBaseline = 'alphabetic';
    const W_ = spacedW(c, str, ls), x0 = (o.align || 'center') === 'center' ? x - W_ / 2 : o.align === 'right' ? x - W_ : x;
    if (o.plate) { const u = eo(NS.step(t - t0 + 0.08, 12) / 0.2); if (u > 0) SPY.rect(c, x0 - size * 0.22, y - size * 0.86, (W_ + size * 0.44) * u, size * 1.06, o.plate, { seed: (o.seed || 9) + 1, rot: o.plateRot ?? -1.5 }); }
    const jit = [...str].map(() => [(r() - 0.5) * (o.jr ?? 7), (r() - 0.5) * size * 0.07]);
    let i = 0; spaced(c, str, x0, y, ls, 'left', (ch, xx, yy, k, w) => {
      const dt = NS.step(t - t0 - k * st, 12); if (dt < 0) return;
      const sc = dt < 0.09 ? 1.3 : 1, bt = Math.floor(t * 8) + k, bj = (hs(bt) - 0.5) * 1.6;
      c.save(); c.translate(xx + w / 2, yy + jit[k][1] + bj); c.rotate(jit[k][0] * D); c.scale(sc, sc);
      if (o.shadow !== false) { c.fillStyle = 'rgba(20,10,0,0.25)'; c.textAlign = 'center'; c.fillText(ch, 4, 5); }
      c.fillStyle = o.col || pal.ink; c.textAlign = 'center'; c.fillText(ch, 0, 0); c.restore();
    });
    c.restore(); return W_;
  };
  SPY.credit = (c, small, big, x, y, o = {}) => {
    const t = o.t ?? 99, t0 = o.t0 ?? 0, size = o.size || 110;
    const u = eo(NS.step(t - t0, 12) / 0.25); if (u <= 0) return;
    c.save(); c.globalAlpha = cl(u * 1.5); c.font = SPY.serif(size * 0.42); c.textAlign = 'center'; c.fillStyle = o.col || pal.ink; c.fillText(small, x, y - size * 0.95); c.restore();
    SPY.title(c, big, x, y, { t, t0: t0 + 0.12, size, col: o.col || pal.ink, ls: size * 0.12, stagger: 0.035, seed: o.seed || 17, plate: o.plate, shadow: o.shadow });
  };

  // ═════════════ transitions ═════════════
  SPY.barWipe = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.26, n = o.n || 6, cols = o.cols || [pal.ink, pal.orange, pal.mustard, pal.teal, pal.cream, pal.red], st = 0.025;
    if (t < cut - dur - st * n || t > cut + dur + st * n) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const bw = 1080 / n;
    for (let i = 0; i < n; i++) {
      const k = (o.dir || 1) > 0 ? i : n - 1 - i;
      let y;
      if (t < cut) { const u = cl((t - (cut - dur) + st * (n - 1 - k)) / dur); y = (ei(u) - 1) * 1980; }
      else { const u = cl((t - cut - st * k) / dur); y = eo(u) * 1980; }
      SPY.rect(c, i * bw - 4, y - 20, bw + 8, 1960, cols[i % cols.length], { seed: 140 + i, shadow: 0.2 });
    }
    c.restore();
  };
  SPY.iris = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.26; if (t < cut - dur || t > cut + dur) return;
    const u = t < cut ? 1 - ei((t - (cut - dur)) / dur) : eo((t - cut) / dur), R = 1400 * u + 0.5;
    SPY.spot(c, t, o.x ?? 540, o.y ?? 900, R, { col: o.col || pal.ink });
  };

  // ═════════════ captions: opening credits on a black cut strip ═════════════
  const CS = SPY.capStyle = Object.assign({ y: 250, size: 92, maxW: 900, ink: pal.cream, strip: pal.ink, plate: pal.orange, plateInk: pal.ink, lead: 0.28, maxWords: 5, maxLines: 2, up: true, ls: 4, gap: 0.2,
    font: (f, em) => SPY.font(f, 800) }, SPY.capStyle || {});
  SPY.captions = (c, t) => {
    const p = NS.phraseAt(t); if (!p) return;
    const ws = WORDS, fs = p.fs, lh = fs * 1.06, nL = p.lines.length;
    const plate = SPY.capPlate ? SPY.capPlate(t) : CS.plate;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const inP = p.show <= 0.001 ? 1 : eo(NS.step(t - p.show, 12) / 0.18), outP = cl((t - (p.end - 0.12)) / 0.12);
    if (inP <= 0) { c.restore(); return; }
    const W_ = Math.max(...p.lw) + fs * 0.9, H_ = nL * lh + fs * 0.5, y0 = CS.y - H_ / 2 + (1 - inP) * -30;
    c.globalAlpha = 1 - outP;
    SPY.rect(c, 540 - W_ / 2, y0, W_ * inP, H_, CS.strip, { seed: 400 + p.n * 3, rot: p.n % 2 ? 1.2 : -1.2, boil: t, shadow: 0.3 });
    c.textBaseline = 'middle';
    p.lines.forEach((L, li) => {
      let x = 540 - p.lw[li] / 2; const y = y0 + fs * 0.25 + lh * li + lh / 2 + fs * 0.04;
      L.forEach(i => {
        const w = p.word(i), wd = p.mw(i), em = p.em.includes(i), ta = NS.wordT(p, i);
        const dt = ta <= 0.001 ? 9 : t - ta;
        if (dt >= 0) {
          c.font = CS.font(fs, em);
          if (em) { const u = eo(NS.step(dt, 12) / 0.15); SPY.rect(c, x - fs * 0.14, y - fs * 0.55, (wd + fs * 0.28) * u, fs * 1.08, plate, { seed: 450 + i, rot: -2, shadow: 0.25, boil: t }); }
          spaced(c, w, x, y, CS.ls, 'left', (ch, xx, yy, k, cw) => {
            const d2 = NS.step(dt - k * 0.018, 12); if (d2 < 0) return;
            const bj = (hs(Math.floor(t * 8) * 3 + i * 7 + k) - 0.5) * 2.2, sc = d2 < 0.08 ? 1.25 : 1;
            c.save(); c.translate(xx + cw / 2, yy + bj); c.rotate(((hs(i * 13 + k) - 0.5) * 5) * D); c.scale(sc, sc); c.textAlign = 'center';
            c.fillStyle = em ? CS.plateInk : CS.ink; c.fillText(ch, 0, 0); c.restore();
          });
        }
        x += wd + p.sp;
      });
    });
    c.restore();
  };
})();
