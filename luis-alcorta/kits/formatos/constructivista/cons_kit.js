/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ cons_kit.js · format "constructivista" · CONSTRUCTIVIST POSTER kit (window.CONS) ═══════════════════════
// A 1920s constructivist poster in red, black and cream, as pure-of-t drawing functions: aged poster paper, bold diagonals,
// circles and wedges that slam in along their own axis, block capitals set at an angle, halftone photomontage cut-outs (a shouting
// profile, a pointing hand, an eye...), lattice towers and megaphone sound lines. Purely graphic: no political symbol (no stars,
// no hammer and sickle, no flags, no slogans, no leaders), no real poster copied. Draw everything on K in SCREEN space from
// back(T, K, t); captions from top(). reel.json: "captions": false, "presenter": false.
//
// ── FONTS ── Anton (giant block words and numerals), Barlow Condensed 800 (captions, labels). Awaited before frame 0.
//    CONS.font(size) (Anton) · CONS.cond(size, weight = 800)
//
// ── PALETTE ── CONS.pal: cream, creamD, red, redD, black, grey. Three inks only: red, black and the cream paper.
//
// ── PAPER + GEOMETRY ── (every shape takes o.t0: it slides in along its axis / grows from that time, with a hard overshoot)
//    CONS.paper(K, t, o)                 aged poster paper: fibres, stains, fold creases, darker edges (o: { creases: true })
//    CONS.band(K, x, y, w, h, ang, col, o)  bar centred at x, y rotated ang (deg) that shoots in along its length
//                                        (o: { t0, from: -1|1, dur: 0.35, out: tOut })
//    CONS.disc(K, x, y, r, col, o)       solid circle (o: { t0, ring: width → ring only, a0, a1 (arc), spin })
//    CONS.wedge(K, pts, col, o)          any polygon (triangle, wedge) that scales in from its first point (o: { t0 })
//    CONS.rule(K, x0, y0, x1, y1, lw, col, p)  thick rule drawn on with p
//    CONS.arrow(K, x0, y0, x1, y1, p, o) heavy arrow (o: { w: 60, col })
//    CONS.lines(K, x, y, ang, t, o)      sound lines / speed lines fanning from x, y toward ang (o: { n: 5, len: 400, spread: 40, t0, col })
//    CONS.grid(K, x, y, w, h, t, o)      ruled grid of small squares (texture block, o: { n: 6, col })
//
// ── PHOTOMONTAGE ── CONS.photo(K, kind, x, y, s, rot, t, o): a halftone photo cut-out with a cream border and a shadow, slid in at
//    o.t0. kind: 'shout' (profile shouting into a cupped hand, facing left) · 'hand' (pointing hand, pointing right) · 'eye' (close
//    eye) · 'face' (head tilted up, 3/4, looking up-right) · 'back' (a person seen from behind, looking up-right) · 'crane' (lattice crane) · 'gear'. o: { t0, flip, red: true (print it in red),
//    dot: 9 (dot pitch) }. Your own subject: CONS.halftone(key, w, h, draw) → cached cut-out canvas, then CONS.place(K, img, x, y, s, rot, o).
//
// ── OBJECTS ──
//    CONS.lattice(K, x, y, t, o)         hyperboloid lattice tower (x, y = base centre): straight crossed bars that make curved
//                                        sections stacked up. o: { secs: [[h, rBottom, rTop], ...], rise: [0..1 per section] (telescoping
//                                        growth), n: 26 bars, twist: 0.95, col, back (far bars), rings: 3 }  returns { top: [x, y] }
//    CONS.megaphone(K, x, y, s, rot, t, o) megaphone (mouth at x, y) with red sound lines (o: { t0, loud: 0..1 })
//    CONS.crane(K, x, y, s, t, o)        tower crane in line art (o: { swing, cross: t → red X slams over it })
//    CONS.cross(K, x, y, s, t, t0, col)  heavy X that slams in (a "no")
//
// ── LETTERING ──
//    CONS.block(K, str, x, y, o)         block capitals at an angle that slam in letter by letter along the baseline.
//                                        o: { t, t0, size: 160, rot: -12, col, plate: col (bar behind), sx: 1 (horizontal stretch),
//                                        stagger: 0.03, align: 'left'|'center', font: 'anton'|'cond' } returns width
//    CONS.stack(K, lines, x, y, o)       several block lines stacked (o: same + lead: 0.92, cols: [...])
//
// ── TRANSITIONS (call at the END of back() in BOTH scenes around the cut) ──
//    CONS.slash(K, t, cut, o)            a giant red diagonal band sweeps across, then a black one uncovers (o: { ang: -28, dur: 0.26 })
//    CONS.split(K, t, cut, o)            red and black triangles close from opposite corners and open again (o: { dur: 0.26 })
//
// ── CAPTIONS ── CONS.captions(K, t) in every scene's top(): the voice as block words on a black band set at an angle near the top
//    (screen y ≈ 170-430); each word slams in along the band; the key word gets a red plate. CONS.capStyle = { y: 280, size: 86,
//    maxW: 880, rot: -6 } · CONS.capEm / capNoEm / capBreak = { wordIdx: true } · CONS.capHide(t)
//
// Seeded randomness only (CONS.rng); nothing reads the clock.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const NS = window.CONS = {};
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

  // ═════════════ CONS: palette, fonts, paper ═════════════
  const CONS = NS;
  const pal = CONS.pal = { cream: '#ebdfc2', creamD: '#d9cba7', red: '#cc2a1d', redD: '#9c1c12', black: '#161412', grey: '#6d665c' };
  CONS.font = size => `${size}px Anton, Fallback, sans-serif`;
  CONS.cond = (size, weight = 800) => `${weight} ${size}px "Barlow Condensed", Fallback, sans-serif`;
  awaitFonts(['100px Anton', '800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"'], 'cons');
  const slam = (t, t0, dur = 0.35) => t0 === undefined ? 1 : t < t0 ? 0 : spr(t - t0, 2.4 * 0.35 / dur, 0.5);

  const paperTex = () => NS.cached('consp', 1080, 1920, (x) => {
    x.fillStyle = pal.cream; x.fillRect(0, 0, 1080, 1920);
    const r = NS.rng(7);
    for (let i = 0; i < 26; i++) { const px = r() * 1080, py = r() * 1920, rr = 60 + r() * 260, g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, `rgba(150,110,50,${0.05 + r() * 0.07})`); g.addColorStop(1, 'rgba(150,110,50,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 3000; i++) { x.fillStyle = r() < 0.5 ? `rgba(90,60,20,${r() * 0.12})` : `rgba(255,250,235,${r() * 0.2})`; x.fillRect(r() * 1080, r() * 1920, 1 + r() * 2, 1 + r() * 2); }
    for (let i = 0; i < 900; i++) { const px = r() * 1080, py = r() * 1920, a = r() * TAU, L = 5 + r() * 18; x.strokeStyle = 'rgba(110,80,40,0.1)'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
    const e = x.createRadialGradient(540, 960, 700, 540, 960, 1250); e.addColorStop(0, 'rgba(120,80,30,0)'); e.addColorStop(1, 'rgba(120,80,30,0.32)'); x.fillStyle = e; x.fillRect(0, 0, 1080, 1920);
  });
  CONS.paper = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(paperTex(), 0, 0);
    if (o.creases !== false) { c.strokeStyle = 'rgba(255,250,235,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(540, 0); c.lineTo(546, 1920); c.moveTo(0, 960); c.lineTo(1080, 954); c.stroke(); c.strokeStyle = 'rgba(90,60,25,0.16)'; c.lineWidth = 2; c.beginPath(); c.moveTo(543, 0); c.lineTo(549, 1920); c.moveTo(0, 963); c.lineTo(1080, 957); c.stroke(); }
    c.restore();
  };
  // ink look: a faint paper texture printed over solid ink (worn letterpress)
  const wornTile = () => NS.noiseTex('consworn', 200, 200, (r, x, y, R) => R() < 0.08 ? [235, 223, 194, 70] : [0, 0, 0, 0]);
  let WP = null; const worn = c => { if (!WP) WP = c.createPattern(wornTile(), 'repeat'); return WP; };
  const ink = (c, col) => { c.fillStyle = col; c.fill(); c.fillStyle = worn(c); c.fill(); };

  // ═════════════ geometry ═════════════
  CONS.band = (c, x, y, w, h, ang, col, o = {}) => {
    const u = slam(o.t ?? 99, o.t0, o.dur || 0.35), uo = o.out !== undefined ? ei(cl(((o.t ?? 0) - o.out) / 0.25)) : 0; if (u <= 0 || uo >= 1) return;
    c.save(); c.translate(x, y); c.rotate(ang * D); const from = o.from || -1, off = (1 - u) * from * (w + 1200) - uo * from * (w + 1200);
    c.beginPath(); c.rect(-w / 2 + off, -h / 2, w, h); ink(c, col); c.restore();
  };
  CONS.disc = (c, x, y, r, col, o = {}) => {
    const u = slam(o.t ?? 99, o.t0, 0.4); if (u <= 0) return; const R = r * u, a0 = (o.a0 ?? 0) + (o.spin || 0) * (o.t || 0), a1 = (o.a1 ?? TAU) + (o.spin || 0) * (o.t || 0);
    c.beginPath(); if (o.ring) { c.arc(x, y, R, a0, a1); c.arc(x, y, Math.max(0, R - o.ring), a1, a0, true); c.closePath(); } else { if (o.a1 !== undefined) c.moveTo(x, y); c.arc(x, y, R, a0, a1); c.closePath(); }
    ink(c, col);
  };
  CONS.wedge = (c, pts, col, o = {}) => { const u = slam(o.t ?? 99, o.t0, 0.35); if (u <= 0) return; const [ox, oy] = pts[0]; path(c, pts.map(([x, y]) => [ox + (x - ox) * u, oy + (y - oy) * u])); ink(c, col); };
  CONS.rule = (c, x0, y0, x1, y1, lw, col, p = 1) => { if (p <= 0) return; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lp(x0, x1, cl(p)), lp(y0, y1, cl(p))); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'butt'; c.stroke(); };
  CONS.arrow = (c, x0, y0, x1, y1, p, o = {}) => {
    if (p <= 0) return; const L = Math.hypot(x1 - x0, y1 - y0) * cl(p), a = Math.atan2(y1 - y0, x1 - x0), w = o.w || 60, hw = w * 2.1, hl = Math.min(L, w * 1.8);
    c.save(); c.translate(x0, y0); c.rotate(a); path(c, [[0, -w / 2], [L - hl, -w / 2], [L - hl, -hw / 2], [L, 0], [L - hl, hw / 2], [L - hl, w / 2], [0, w / 2]]); ink(c, o.col || pal.black); c.restore();
  };
  CONS.lines = (c, x, y, ang, t, o = {}) => {
    const n = o.n || 5, len = o.len || 400, sp = (o.spread || 40) * D, u = o.t0 !== undefined ? eo((t - o.t0) / 0.3) : 1; if (u <= 0) return;
    for (let i = 0; i < n; i++) { const a = ang * D + (n > 1 ? (i / (n - 1) - 0.5) * sp : 0), pulse = 0.85 + 0.15 * Math.sin(t * 12 - i); const r0 = 30, r1 = r0 + len * u * pulse; c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.strokeStyle = o.col || pal.red; c.lineWidth = o.lw || 16; c.lineCap = 'butt'; c.stroke(); }
  };
  CONS.grid = (c, x, y, w, h, t, o = {}) => { const n = o.n || 6; c.strokeStyle = o.col || pal.black; c.lineWidth = 3; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(x + w * i / n, y); c.lineTo(x + w * i / n, y + h); c.moveTo(x, y + h * i / n); c.lineTo(x + w, y + h * i / n); c.stroke(); } };

  // ═════════════ photomontage: halftone cut-outs ═════════════
  CONS.halftone = (key, w, h, draw, o = {}) => NS.cached('ht_' + key + (o.red ? 'r' : '') + (o.dot || 9), w + 40, h + 40, (out) => {
    const src = document.createElement('canvas'); src.width = w; src.height = h; const sx = src.getContext('2d'); draw(sx, w, h);
    const d = sx.getImageData(0, 0, w, h).data, g = o.dot || 9, A = 15 * D, ca = Math.cos(A), sa = Math.sin(A);
    // cut-out border: the silhouette, fattened, in cream
    const mask = document.createElement('canvas'); mask.width = w; mask.height = h; const mx = mask.getContext('2d'); mx.drawImage(src, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = '#f2e9d2'; mx.fillRect(0, 0, w, h);
    out.save(); out.translate(20, 20); out.globalAlpha = 0.35; out.filter = 'blur(4px)'; out.drawImage(mask, 8, 10); out.filter = 'none'; out.globalAlpha = 1;
    out.globalCompositeOperation = 'source-over'; const sh = out.globalAlpha; out.fillStyle = 'rgba(0,0,0,0)';
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; out.drawImage(mask, Math.cos(a) * 9, Math.sin(a) * 9); }
    out.drawImage(mask, 0, 0);
    // dots on a rotated screen
    out.fillStyle = o.red ? pal.red : pal.black;
    const R = Math.hypot(w, h);
    for (let gy = -R; gy < R; gy += g) for (let gx = -R; gx < R; gx += g) {
      const px = w / 2 + gx * ca - gy * sa, py = h / 2 + gx * sa + gy * ca; if (px < 0 || py < 0 || px >= w || py >= h) continue;
      const i = ((py | 0) * w + (px | 0)) * 4; if (d[i + 3] < 128) continue;
      const lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, rr = (1 - lum) * g * 0.66; if (rr < 0.5) continue;
      out.beginPath(); out.arc(px, py, rr, 0, TAU); out.fill();
    }
    out.restore(); void sh;
  });
  CONS.place = (c, img, x, y, s, rot, o = {}) => {
    const u = slam(o.t ?? 99, o.t0, 0.4); if (u <= 0) return; const from = o.from || [-1, 0.4];
    c.save(); c.translate(x + (1 - u) * from[0] * 900, y + (1 - u) * from[1] * 900); c.rotate(rot * D); c.scale(s * (o.flip || 1), s);
    c.drawImage(img, -img.width / 2, -img.height / 2); c.restore();
  };
  const G = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, v]) => g.addColorStop(p, `rgb(${v},${v},${v})`)); return g; };
  const R_ = (c, x, y, r0, r1, stops) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([p, v]) => g.addColorStop(p, `rgb(${v},${v},${v})`)); return g; };
  const SUBJ = {
    shout: [620, 660, (c) => {   // profile facing left, chin up, mouth wide open (shouting), flat cap
      c.fillStyle = G(c, 0, 0, 620, 0, [[0, 150], [0.5, 95], [1, 35]]); path(c, [[230, 520], [470, 490], [610, 660], [100, 660]]); c.fill();   // coat
      c.fillStyle = G(c, 0, 0, 0, 660, [[0, 245], [1, 200]]); path(c, [[240, 520], [320, 480], [350, 580], [280, 620]]); c.fill();   // collar
      c.fillStyle = G(c, 280, 0, 460, 0, [[0, 175], [0.6, 95], [1, 45]]); path(c, [[280, 330], [440, 320], [460, 510], [280, 530]]); c.fill();   // neck
      c.save(); c.translate(360, 260); c.rotate(-0.16); c.translate(-360, -260);
      c.beginPath(); c.moveTo(372, 92); c.bezierCurveTo(468, 86, 520, 150, 524, 240); c.bezierCurveTo(528, 330, 488, 392, 420, 410); c.lineTo(318, 432);
      c.bezierCurveTo(286, 424, 262, 404, 252, 380); c.lineTo(232, 372); c.lineTo(230, 336); c.lineTo(246, 330); c.lineTo(222, 304); c.lineTo(236, 280); c.lineTo(222, 246); c.bezierCurveTo(228, 222, 240, 204, 246, 178); c.bezierCurveTo(258, 126, 310, 94, 372, 92); c.closePath();
      c.save(); c.clip();
      c.fillStyle = G(c, 220, 0, 530, 0, [[0, 205], [0.35, 175], [0.7, 120], [1, 70]]); c.fillRect(150, 50, 420, 420);
      const sp = (x, y, rx, ry, v, a = 0) => { const g = c.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); g.addColorStop(0, `rgba(${v},${v},${v},0.9)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; ellP(c, x, y, rx, ry, a); c.fill(); };
      sp(262, 196, 40, 26, 250); sp(236, 268, 18, 30, 245); sp(296, 300, 46, 34, 230);   // highlights: brow, nose ridge, cheek
      sp(290, 236, 34, 22, 70); sp(400, 380, 120, 60, 55); sp(330, 360, 60, 30, 110);   // shadows: eye socket, under the jaw, cheek hollow
      c.restore();
      c.fillStyle = 'rgb(18,18,18)'; path(c, [[248, 330], [212, 312], [218, 356], [250, 372]]); c.fill();   // open mouth
      c.fillStyle = 'rgb(235,235,235)'; path(c, [[244, 332], [218, 318], [220, 324], [244, 338]]); c.fill();   // teeth
      c.fillStyle = 'rgb(35,35,35)'; c.beginPath(); c.moveTo(236, 172); c.bezierCurveTo(252, 84, 420, 44, 522, 122); c.lineTo(540, 176); c.bezierCurveTo(470, 146, 330, 136, 236, 172); c.fill();   // cap
      c.fillStyle = 'rgb(90,90,90)'; c.beginPath(); c.moveTo(270, 140); c.bezierCurveTo(320, 100, 420, 90, 500, 130); c.lineTo(504, 140); c.bezierCurveTo(420, 104, 330, 112, 272, 152); c.fill();   // cap highlight
      c.fillStyle = 'rgb(15,15,15)'; path(c, [[236, 172], [178, 186], [192, 200], [256, 184]]); c.fill();   // peak
      c.fillStyle = 'rgb(40,40,40)'; c.beginPath(); c.moveTo(254, 218); c.quadraticCurveTo(276, 204, 300, 216); c.lineTo(296, 224); c.quadraticCurveTo(276, 214, 256, 226); c.fill();   // brow
      c.fillStyle = 'rgb(30,30,30)'; ellP(c, 280, 240, 12, 6, -0.15); c.fill();   // eye
      c.fillStyle = R_(c, 424, 262, 4, 46, [[0, 150], [1, 60]]); ellP(c, 428, 264, 24, 38); c.fill(); c.fillStyle = 'rgb(50,50,50)'; ellP(c, 424, 266, 9, 18); c.fill();   // ear
      c.fillStyle = 'rgb(45,45,45)'; c.beginPath(); c.moveTo(470, 170); c.bezierCurveTo(520, 200, 530, 280, 510, 330); c.lineTo(500, 250); c.bezierCurveTo(490, 210, 470, 190, 458, 180); c.fill();   // hair at the back
      c.restore();
    }],
    back: [600, 620, (c) => {   // a person seen from behind, looking up and to the right
      c.fillStyle = G(c, 0, 0, 600, 0, [[0, 60], [0.45, 130], [0.75, 95], [1, 40]]); c.beginPath(); c.moveTo(20, 620); c.bezierCurveTo(30, 470, 140, 420, 300, 410); c.bezierCurveTo(460, 420, 570, 470, 580, 620); c.closePath(); c.fill();   // coat
      c.fillStyle = 'rgb(50,50,50)'; path(c, [[220, 420], [300, 470], [380, 420], [360, 400], [300, 440], [240, 400]]); c.fill();   // collar fold
      c.fillStyle = G(c, 230, 0, 370, 0, [[0, 110], [0.5, 190], [1, 90]]); path(c, [[240, 300], [360, 300], [370, 430], [230, 430]]); c.fill();   // neck
      c.save(); c.translate(300, 230); c.rotate(0.22); c.translate(-300, -230);
      c.fillStyle = R_(c, 320, 200, 20, 160, [[0, 70], [0.7, 45], [1, 25]]); ellP(c, 300, 200, 128, 150); c.fill();   // back of the head (hair)
      c.fillStyle = R_(c, 172, 220, 2, 34, [[0, 180], [1, 90]]); ellP(c, 172, 222, 22, 36); c.fill(); c.fillStyle = R_(c, 428, 222, 2, 34, [[0, 170], [1, 80]]); ellP(c, 428, 222, 22, 36); c.fill();   // ears
      c.fillStyle = 'rgba(160,160,160,0.6)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(220 + i * 18, 80); c.quadraticCurveTo(230 + i * 18, 200, 214 + i * 20, 330); c.lineTo(218 + i * 20, 330); c.quadraticCurveTo(234 + i * 18, 200, 224 + i * 18, 80); c.fill(); }   // hair strands
      c.fillStyle = G(c, 230, 0, 370, 0, [[0, 100], [0.5, 175], [1, 90]]); c.beginPath(); c.moveTo(220, 320); c.quadraticCurveTo(300, 350, 380, 320); c.lineTo(370, 352); c.quadraticCurveTo(300, 372, 230, 352); c.fill();   // nape
      c.restore();
    }],
    hand: [700, 330, (c) => {
      c.fillStyle = G(c, 0, 0, 0, 330, [[0, 225], [1, 120]]);
      rrP(c, 0, 120, 260, 150, 30); c.fill(); rrP(c, 220, 90, 230, 200, 60); c.fill();   // cuff + palm
      rrP(c, 400, 110, 290, 64, 32); c.fill();   // index finger
      [[150, 64], [182, 60], [214, 56]].forEach(([yy, hh], i) => { rrP(c, 380 - i * 10, yy, 120 - i * 14, hh, 30); c.fill(); });
      c.fillStyle = G(c, 0, 0, 0, 330, [[0, 200], [1, 150]]); rrP(c, 300, 44, 150, 70, 34); c.fill();   // thumb
      c.fillStyle = 'rgb(60,60,60)'; c.fillRect(0, 120, 70, 150); c.strokeStyle = 'rgb(110,110,110)'; c.lineWidth = 5; c.beginPath(); c.moveTo(560, 125); c.lineTo(600, 125); c.stroke();
    }],
    eye: [700, 380, (c) => {
      c.fillStyle = G(c, 0, 0, 0, 380, [[0, 190], [1, 140]]); ellP(c, 350, 200, 340, 170); c.fill();
      c.fillStyle = 'rgb(240,240,240)'; path(c, [[60, 210], [200, 120], [350, 95], [520, 130], [640, 210], [500, 280], [350, 300], [200, 280]]); c.fill();
      c.fillStyle = R_(c, 350, 200, 20, 110, [[0, 60], [0.7, 120], [1, 50]]); ellP(c, 350, 200, 100, 100); c.fill(); c.fillStyle = 'rgb(10,10,10)'; ellP(c, 350, 200, 42, 42); c.fill(); c.fillStyle = 'rgb(255,255,255)'; ellP(c, 380, 170, 18, 18); c.fill();
      c.fillStyle = 'rgb(40,40,40)'; path(c, [[40, 200], [200, 100], [350, 74], [530, 110], [660, 200], [520, 120], [350, 92], [200, 116]]); c.fill();   // upper lid line
      c.fillStyle = 'rgb(50,50,50)'; path(c, [[80, 60], [300, 10], [600, 40], [620, 64], [300, 36], [90, 84]]); c.fill();   // brow
    }],
    face: [560, 680, (c) => {
      c.fillStyle = G(c, 0, 0, 560, 0, [[0, 120], [0.5, 200], [1, 110]]); path(c, [[100, 560], [460, 560], [560, 680], [0, 680]]); c.fill();
      c.fillStyle = G(c, 200, 0, 380, 0, [[0, 200], [1, 120]]); path(c, [[210, 420], [360, 420], [380, 580], [200, 580]]); c.fill();
      c.beginPath(); ellP(c, 290, 280, 170, 210, 0.25); c.fillStyle = R_(c, 330, 230, 20, 260, [[0, 240], [0.6, 175], [1, 90]]); c.fill();
      c.fillStyle = 'rgb(35,35,35)'; c.beginPath(); c.moveTo(140, 230); c.bezierCurveTo(130, 80, 330, 20, 440, 120); c.bezierCurveTo(470, 160, 470, 200, 450, 220); c.bezierCurveTo(400, 140, 260, 120, 160, 260); c.fill();
      c.fillStyle = 'rgb(30,30,30)'; ellP(c, 300, 240, 26, 12, -0.3); c.fill(); ellP(c, 400, 210, 24, 11, -0.3); c.fill();
      c.fillStyle = 'rgb(120,120,120)'; path(c, [[350, 250], [380, 330], [344, 336]]); c.fill(); c.fillStyle = 'rgb(70,70,70)'; ellP(c, 360, 392, 40, 12, -0.3); c.fill();
    }],
    crane: [520, 700, (c) => {
      c.strokeStyle = 'rgb(30,30,30)'; c.lineWidth = 8; c.strokeRect(220, 120, 60, 580); for (let y = 120; y < 700; y += 60) { c.beginPath(); c.moveTo(220, y); c.lineTo(280, y + 60); c.moveTo(280, y); c.lineTo(220, y + 60); c.stroke(); }
      c.strokeRect(0, 80, 520, 40); for (let x = 0; x < 520; x += 40) { c.beginPath(); c.moveTo(x, 80); c.lineTo(x + 40, 120); c.stroke(); }
      c.beginPath(); c.moveTo(250, 0); c.lineTo(0, 80); c.moveTo(250, 0); c.lineTo(520, 80); c.stroke(); c.beginPath(); c.moveTo(470, 120); c.lineTo(470, 360); c.stroke(); c.fillStyle = 'rgb(60,60,60)'; c.fillRect(440, 360, 60, 60);
    }],
    gear: [420, 420, (c) => {
      c.fillStyle = R_(c, 180, 160, 20, 220, [[0, 230], [0.7, 140], [1, 70]]); c.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, r = i % 4 < 2 ? 200 : 168; c.lineTo(210 + Math.cos(a) * r, 210 + Math.sin(a) * r); } c.closePath(); c.fill();
      c.fillStyle = 'rgb(60,60,60)'; ellP(c, 210, 210, 60, 60); c.fill(); c.fillStyle = 'rgb(250,250,250)'; ellP(c, 210, 210, 28, 28); c.fill();
    }],
  };
  CONS.photo = (c, kind, x, y, s, rot, t, o = {}) => { const S = SUBJ[kind]; if (!S) return; const img = CONS.halftone(kind, S[0], S[1], S[2], Object.assign({ dot: 8 }, o)); CONS.place(c, img, x, y, s, rot, Object.assign({ t }, o)); };

  // ═════════════ objects ═════════════
  CONS.lattice = (c, x, y, t, o = {}) => {
    const secs = o.secs || [[300, 170, 120], [260, 120, 86], [220, 86, 62], [180, 62, 44]], n = o.n || 26, tw = o.twist ?? 0.95, col = o.col || pal.black, back = o.back || 'rgba(22,20,18,0.38)';
    let base = y, topPt = [x, y];
    secs.forEach(([h, rb, rt], si) => {
      const rise = o.rise ? cl(o.rise[si] ?? 1) : 1; if (rise <= 0) return;
      const hh = h * eo(rise), yb = base, ytp = base - hh, ry = 0.2;
      const P = (a, r, yy) => [x + Math.cos(a) * r, yy + Math.sin(a) * r * ry];
      for (const pass of [0, 1]) {   // 0 = far bars, 1 = near bars
        for (const dir of [1, -1]) for (let i = 0; i < n; i++) {
          const a0 = i / n * TAU + (o.spin || 0) * t, a1 = a0 + tw * dir, mid = (a0 + a1) / 2, near = Math.sin(mid) > 0;
          if ((pass === 1) !== near) continue;
          const p0 = P(a0, rb, yb), p1 = P(a1, rt, ytp); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.strokeStyle = pass ? col : back; c.lineWidth = pass ? 4.5 : 2.5; c.stroke();
        }
        if (pass === 1) for (let k = 0; k <= (o.rings || 3); k++) { const u = k / (o.rings || 3), yy = lp(yb, ytp, u), rr = lp(rb, rt, u) * (1 - 0.18 * Math.sin(u * Math.PI)); c.beginPath(); c.ellipse(x, yy, rr, rr * ry, 0, 0, TAU); c.strokeStyle = col; c.lineWidth = k === 0 || k === (o.rings || 3) ? 7 : 3; c.stroke(); }
      }
      base = ytp; topPt = [x, ytp];
    });
    if (o.mast !== false && (!o.rise || (o.rise[secs.length - 1] ?? 1) >= 1)) { c.fillStyle = col; c.fillRect(x - 4, base - 90, 8, 90); }
    return { top: topPt };
  };
  CONS.megaphone = (c, x, y, s, rot, t, o = {}) => {
    const u = slam(t, o.t0, 0.35); if (u <= 0) return;
    c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(s * u, s * u);
    path(c, [[0, -110], [0, 110], [-300, 40], [-300, -40]]); ink(c, o.col || pal.black); c.fillStyle = pal.red; c.fillRect(-360, -46, 70, 92); c.fillStyle = pal.black; c.fillRect(-250, 40, 40, 110);
    c.restore();
    if ((o.loud ?? 1) > 0) CONS.lines(c, x, y, rot, t, { t0: o.t0 + 0.1, n: 5, len: 300 * s * (o.loud ?? 1), spread: 50, lw: 14 * s });
  };
  CONS.cross = (c, x, y, s, t, t0, col) => { const u = slam(t, t0, 0.25); if (u <= 0) return; c.save(); c.translate(x, y); c.scale(u * s, u * s); c.rotate(-8 * D); [45, -45].forEach(a => { c.save(); c.rotate(a * D); c.beginPath(); c.rect(-240, -34, 480, 68); ink(c, col || pal.red); c.restore(); }); c.restore(); };
  CONS.crane = (c, x, y, s, t, o = {}) => { CONS.photo(c, 'crane', x, y, s, o.swing ? Math.sin(t * 0.8) * o.swing : 0, t, o); if (o.cross !== undefined) CONS.cross(c, x, y - 40 * s, s * 0.9, t, o.cross); };

  // ═════════════ lettering ═════════════
  CONS.block = (c, str, x, y, o = {}) => {
    const t = o.t ?? 99, t0 = o.t0 ?? 0, size = o.size || 160, rot = o.rot ?? -12, st = o.stagger ?? 0.03, sx = o.sx || 1;
    c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(sx, 1); c.font = o.font === 'cond' ? CONS.cond(size) : CONS.font(size); c.textBaseline = 'alphabetic';
    const ls = o.ls ?? size * 0.02, W_ = spacedW(c, str, ls), x0 = (o.align || 'left') === 'center' ? -W_ / 2 : o.align === 'right' ? -W_ : 0;
    if (o.plate) { const u = slam(t, t0 - 0.05, 0.3); if (u > 0) { c.beginPath(); c.rect(x0 - size * 0.18, -size * (o.font === 'cond' ? 0.86 : 1.0), (W_ + size * 0.36) * u, size * (o.font === 'cond' ? 1.08 : 1.22)); ink(c, o.plate); } }
    spaced(c, str, x0, 0, ls, 'left', (ch, xx, yy, k, w) => { const u = slam(t, t0 + k * st, 0.3); if (u <= 0) return; c.save(); c.translate(xx + w / 2 + (1 - u) * 260, yy); c.fillStyle = o.col || pal.black; c.textAlign = 'center'; c.fillText(ch, 0, 0); c.restore(); });
    c.restore(); return W_ * sx;
  };
  CONS.stack = (c, lines, x, y, o = {}) => { const size = o.size || 160, lead = o.lead ?? 0.92, r = (o.rot ?? -12) * D; lines.forEach((L, i) => CONS.block(c, L, x - Math.sin(r) * size * lead * i, y + Math.cos(r) * size * lead * i, Object.assign({}, o, { col: (o.cols && o.cols[i % o.cols.length]) || o.col, t0: (o.t0 ?? 0) + i * (o.lineStagger ?? 0.12) }))); };

  // ═════════════ transitions ═════════════
  CONS.slash = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.26; if (t < cut - dur || t > cut + dur) return;
    const ang = (o.ang ?? -28) * D; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(540, 960); c.rotate(ang);
    if (t < cut) { const u = eio((t - (cut - dur)) / dur); c.beginPath(); c.rect(-1400, -1400, 2800 * u, 2800); ink(c, pal.red); c.beginPath(); c.rect(-1400, -1400, 2800 * eio(u * 1.4 - 0.4), 2800); ink(c, pal.black); }
    else { const u = eio((t - cut) / dur); c.beginPath(); c.rect(-1400 + 2800 * u, -1400, 2800 * (1 - u), 2800); ink(c, pal.black); }
    c.restore();
  };
  CONS.split = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.26; if (t < cut - dur || t > cut + dur) return;
    const u = t < cut ? eio((t - (cut - dur)) / dur) : 1 - eio((t - cut) / dur);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    path(c, [[0, 0], [2200 * u, 0], [0, 3900 * u]]); ink(c, pal.red); path(c, [[1080, 1920], [1080 - 2200 * u, 1920], [1080, 1920 - 3900 * u]]); ink(c, pal.black);
    c.restore();
  };

  // ═════════════ captions: block words on an angled band ═════════════
  const CS = CONS.capStyle = Object.assign({ y: 280, size: 84, maxW: 780, rot: -6, lead: 0.28, maxWords: 5, maxLines: 2, up: true, ls: 2, gap: 0.22,
    font: (f, em) => CONS.cond(f, 800) }, CONS.capStyle || {});
  CONS.captions = (c, t) => {
    const p = NS.phraseAt(t); if (!p) return;
    const ws = WORDS, fs = p.fs, lh = fs * 1.02, nL = p.lines.length;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const outP = cl((t - (p.end - 0.12)) / 0.12); c.globalAlpha = 1 - outP;
    c.translate(540, CS.y); c.rotate((p.n % 2 ? CS.rot : CS.rot * 0.6) * D);
    const W_ = Math.max(...p.lw), H_ = nL * lh;
    const inP = p.show <= 0.001 ? 1 : slam(t, p.show, 0.3);
    c.beginPath(); c.rect(-W_ / 2 - fs * 0.4 - (1 - inP) * 1400, -H_ / 2 - fs * 0.16, W_ + fs * 0.8, H_ + fs * 0.3); ink(c, pal.black);
    c.textBaseline = 'middle';
    p.lines.forEach((L, li) => {
      let x = -p.lw[li] / 2; const y = -H_ / 2 + lh * li + lh / 2 + fs * 0.03;
      L.forEach(i => {
        const w = p.word(i), wd = p.mw(i), em = p.em.includes(i), ta = NS.wordT(p, i), dt = ta <= 0.001 ? 9 : t - ta;
        if (dt >= 0) {
          const u = slam(t, ta, 0.25); c.font = CS.font(fs, em);
          if (em) { c.beginPath(); c.rect(x - fs * 0.12, y - fs * 0.56, (wd + fs * 0.24) * cl(u), fs * 1.1); ink(c, pal.red); }
          c.save(); c.translate((1 - u) * 120, 0); c.fillStyle = pal.cream; spaced(c, w, x, y, CS.ls, 'left'); c.restore();
        }
        x += wd + p.sp;
      });
    });
    c.restore();
  };
})();
