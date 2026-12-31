/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ noir_kit.js · format "noir" · FILM NOIR kit (window.NOIR) ═══════════════════════
// A 1940s crime film in hard black and white, as pure-of-t drawing functions: light through venetian blinds, rain, wet streets
// that mirror a lone lamp, fog and steam, a detective in fedora and trench coat lit from the side, evidence on a desk under a
// lamp, silent-film title cards, and a film gate that flickers, scratches and breathes grain. Generic pieces only: no real film,
// actor, character or studio card. Draw everything on K in SCREEN space from back(T, K, t); captions from top().
// reel.json: "captions": false, "presenter": false. Everything is grey: colour would break the look.
//
// ── FONTS ── Playfair Display 700/900 (titles, captions), Instrument Serif (title-card lines), IBM Plex Mono (typed notes).
//    NOIR.font(size, weight = 800) · NOIR.serif(size, italic) · NOIR.mono(size)
//
// ── GROUNDS ──
//    NOIR.wall(K, t, o)               full-bleed plaster wall in the dark with a slatted window light thrown on it.
//                                     o: { x: 160, y: 420, w: 760, h: 900 (light patch), slats: 9, skew: 0.35, sway: 1, power: 1,
//                                     shadow(ctx) (draw a shape that blocks the light, e.g. a silhouette) }
//    NOIR.street(K, t, o)             night street in one-point perspective: brick walls, wet cobbles, a lamp pool, fog.
//                                     o: { vx: 540, vy: 900 (vanishing point), lampX: 760, wet: 1, windows: 0..1 lit }
//    NOIR.office(K, t, o)             office at night: wall with blinds light, desk edge in the foreground, lamp pool (o: { lamp: 1 })
//    NOIR.blinds(K, t, o)             just the slatted light (same options as wall), drawn additively over anything
//
// ── WEATHER + AIR ──
//    NOIR.rain(K, t, o)               rain streaks in two depths + splashes on o.ground (o: { n: 140, ang: 0.18, speed: 1, ground: 1500, a })
//    NOIR.fog(K, t, o)                drifting fog banks (o: { y: 1300, h: 500, a: 0.35 })
//    NOIR.smoke(K, x, y, t, o)        curling steam / smoke ribbon rising from x, y (o: { h: 380, w: 1, a: 0.5, seed })
//    NOIR.lightning(K, t, times, o)   white flash + a bolt behind everything at each time (o: { x }) → returns flash 0..1
//
// ── CAST (x, y = feet, ~640 px tall at s = 1, profile facing right; st.flip = -1 faces left) ──
//    NOIR.detective(K, x, y, s, st)   fedora, trench coat, collar up. st: { t, pose: 'stand'|'walk'|'lean'|'look'|'point'|'crouch'|
//                                     'hands' (hands in pockets), ph, flip, light: 'rim'|'key'|'black', side: -1|1 (light from left /
//                                     right), tilt } returns { head, hand, top }
//    NOIR.dame(K, x, y, s, st)        woman in a long coat and wide hat, same options
//    NOIR.shadowOf(fn)                wraps a cast call so it draws as a flat shadow (for NOIR.wall o.shadow)
//
// ── PROPS (cut from greys; x, y = centre unless noted) ──
//    NOIR.lamp(K, x, y, h, t, o)      street lamp (x, y = foot) with a light cone and a hum flicker (o: { cone: 1, flicker: 1 })
//    NOIR.door(K, x, y, w, h, t, o)   office door (top-left x, y) with frosted glass and painted lettering (o: { text, light: 1, open })
//    NOIR.window(K, x, y, w, h, t, o) rainy window (top-left) with drops running down the glass and a sign blinking outside
//    NOIR.desk(K, t, o)               desk top in the foreground (y from o.y = 1250), a lamp with a pool of light, a phone, a cup
//    NOIR.phone(K, x, y, s, t, o)     rotary telephone (o.ring: time it rings → shakes)   NOIR.cup(K, x, y, s, t) steaming cup
//    NOIR.print(K, x, y, s, t, o)     fingerprint: whorl ridges drawn on with o.p, o.glow, o.seed (same seed = same print)
//    NOIR.photo(K, x, y, w, h, t, o)  evidence print with a deckled white border, a paper clip, content(ctx, w, h) (o: { rot, label })
//    NOIR.flashlight(K, t, x, y, r, o) dark overlay with one moving torch circle (x, y may be functions of t)
//    NOIR.car(K, x, y, s, t, o)       1940s sedan in profile with headlight beams (o: { lights: 1, flip })
//
// ── LETTERING ──
//    NOIR.title(K, str, x, y, o)      big serif capitals that slam in with a light flicker (o: { t, t0, size: 130, col, shadow, ls })
//    NOIR.card(K, lines, t, o)        silent-film title card: black field, white double border with corner ornaments, centred serif
//                                     lines. o: { t0, size: 70, sub, y: 960, w: 860, h: 640 }
//    NOIR.typed(K, str, x, y, t, o)   typewriter line typing on (o: { t0, cps: 18, size: 34, col, caret: true })
//
// ── FILM + CAMERA ──
//    NOIR.film(K, t, o)               gate effects over the whole frame: grain, flicker, scratches, dust, vignette, gate weave.
//                                     Call it LAST in back(). o: { grain: 1, flicker: 1, scratches: 1, vignette: 1 }
//    NOIR.cam(K, t, keys, fn) · NOIR.shake(t, times, amp) · NOIR.weave(t) → [dx, dy] gate weave for K.translate
//
// ── TRANSITIONS (call at the END of back(), before NOIR.film, in BOTH scenes around the cut) ──
//    NOIR.iris(K, t, cut, o)          black iris closes on (x, y) and opens again (o: { x, y, dur: 0.3 })
//    NOIR.blindsWipe(K, t, cut, o)    horizontal slats close over the frame and open on the new shot (o: { n: 12, dur: 0.28 })
//
// ── CAPTIONS ── NOIR.captions(K, t) in every scene's top(): white serif subtitles near the top (screen y ≈ 170-420) with a hard black
//    shadow; each word flickers on; the key word is inverted (black on a white bar). NOIR.capStyle = { y: 270, size: 80, maxW: 900 }
//    NOIR.capEm / capNoEm / capBreak = { wordIdx: true } · NOIR.capHide(t)
//
// Seeded randomness only (NOIR.rng); nothing reads the clock.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const NS = window.NOIR = {};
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

  // ═════════════ NOIR: greys, fonts ═════════════
  const NOIR = NS;
  const pal = NOIR.pal = { black: '#070707', ink: '#0d0d0d', d1: '#161616', d2: '#232323', d3: '#383838', m1: '#5a5a5a', m2: '#8a8a8a', l1: '#bdbdbd', l2: '#e2e2e2', white: '#f6f6f2' };
  NOIR.font = (size, weight = 800) => `${weight} ${size}px "Playfair Display", Fallback, serif`;
  NOIR.serif = (size, it = false) => `${it ? 'italic ' : ''}${size}px "Instrument Serif", Fallback, serif`;
  NOIR.mono = size => `600 ${size}px "IBM Plex Mono", Fallback, monospace`;
  awaitFonts(['700 100px "Playfair Display"', '800 100px "Playfair Display"', '900 100px "Playfair Display"', '100px "Instrument Serif"', 'italic 100px "Instrument Serif"', '600 100px "IBM Plex Mono"'], 'noir');
  const off = (key, w, h) => NS.cached(key, w, h, () => {});
  const frameN = t => Math.floor(t * 24 + 1e-6);

  // ═════════════ grounds ═════════════
  const plaster = () => NS.noiseTex('noirplaster', 360, 640, (r, x, y, R) => { const v = 18 + R() * 16 + (R() < 0.02 ? 30 : 0); return [v, v, v, 255]; });
  const blindsLayer = (t, o) => {
    const cv = off('noirblinds', 540, 960), x = cv.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 540, 960); x.scale(0.5, 0.5);
    const X = o.x ?? 160, Y = o.y ?? 420, Wd = o.w ?? 760, Hh = o.h ?? 900, n = o.slats || 9, sk = o.skew ?? 0.35, sway = (o.sway ?? 1) * Math.sin(t * 0.7) * 6, pw = o.power ?? 1;
    x.filter = 'blur(5px)';
    for (let i = 0; i < n; i++) {
      const y0 = Y + i * Hh / n + sway, y1 = y0 + Hh / n * 0.62;
      x.beginPath(); x.moveTo(X + sk * (y0 - Y), y0); x.lineTo(X + Wd + sk * (y0 - Y), y0); x.lineTo(X + Wd + sk * (y1 - Y), y1); x.lineTo(X + sk * (y1 - Y), y1); x.closePath();
      const g = x.createLinearGradient(X, 0, X + Wd, 0); g.addColorStop(0, `rgba(235,235,225,${0.55 * pw})`); g.addColorStop(0.5, `rgba(250,250,240,${0.85 * pw})`); g.addColorStop(1, `rgba(235,235,225,${0.45 * pw})`);
      x.fillStyle = g; x.fill();
    }
    x.filter = 'none';
    if (o.shadow) { x.save(); x.globalCompositeOperation = 'destination-out'; x.filter = 'blur(3px)'; o.shadow(x); x.restore(); x.filter = 'none'; }
    return cv;
  };
  NOIR.blinds = (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'screen'; c.drawImage(blindsLayer(t, o), 0, 0, 1080, 1920); c.restore(); };
  NOIR.wall = (c, t, o = {}) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(plaster(), 0, 0, 1080, 1920);
    const g = c.createRadialGradient(540, 760, 100, 540, 900, 1200); g.addColorStop(0, 'rgba(60,60,60,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore(); NOIR.blinds(c, t, o);
  };
  NOIR.street = (c, t, o = {}) => {
    const vx = o.vx ?? 540, vy = o.vy ?? 900, lx = o.lampX ?? 760;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const sky = c.createLinearGradient(0, 0, 0, vy); sky.addColorStop(0, '#050505'); sky.addColorStop(1, '#2a2a2a'); c.fillStyle = sky; c.fillRect(0, 0, 1080, vy + 2);
    // walls (left and right planes towards the vanishing point)
    const wallL = [[0, -50], [vx - 150, vy - 260], [vx - 150, vy + 40], [0, 1500]], wallR = [[1080, -50], [vx + 150, vy - 260], [vx + 150, vy + 40], [1080, 1500]];
    [wallL, wallR].forEach((P, side) => {
      path(c, P); const g = c.createLinearGradient(side ? 1080 : 0, 0, vx, 0); g.addColorStop(0, '#1b1b1b'); g.addColorStop(1, '#0c0c0c'); c.fillStyle = g; c.fill();
      // bricks: rows converging
      c.save(); path(c, P); c.clip(); c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 2;
      for (let k = 0; k < 40; k++) { const u = k / 40, ex = side ? 1080 : 0; c.beginPath(); c.moveTo(ex, lp(-50, 1500, u)); c.lineTo(side ? vx + 150 : vx - 150, lp(vy - 260, vy + 40, u)); c.stroke(); }
      // windows
      for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) {
        const u0 = 0.12 + j * 0.25, u1 = u0 + 0.13, ex = side ? 1080 : 0, wx0 = lp(ex, side ? vx + 150 : vx - 150, u0), wx1 = lp(ex, side ? vx + 150 : vx - 150, u1);
        const top = (u, k) => lp(lp(-50, vy - 260, u), lp(1500, vy + 40, u), k);
        const q = [[wx0, top(u0, 0.12 + i * 0.32)], [wx1, top(u1, 0.12 + i * 0.32)], [wx1, top(u1, 0.32 + i * 0.32)], [wx0, top(u0, 0.32 + i * 0.32)]];
        const on = hs(side * 9 + j * 3 + i + 1) < (o.windows ?? 0.35) && hs(side * 9 + j * 3 + i + frameN(t * 0.02)) > 0.08;
        path(c, q); fillP(c, on ? 'rgba(220,220,205,0.75)' : '#070707');
        if (on) { c.save(); path(c, q); c.clip(); c.fillStyle = 'rgba(0,0,0,0.6)'; for (let s = 0; s < 4; s++) c.fillRect(Math.min(wx0, wx1), q[0][1] + s * (q[3][1] - q[0][1]) / 4, Math.abs(wx1 - wx0), (q[3][1] - q[0][1]) / 10); c.restore(); }
      }
      c.restore();
    });
    // far end: fog wall
    const fg = c.createLinearGradient(0, vy - 260, 0, vy + 40); fg.addColorStop(0, 'rgba(70,70,70,0.5)'); fg.addColorStop(1, 'rgba(120,120,120,0.6)'); c.fillStyle = fg; c.fillRect(vx - 150, vy - 260, 300, 300);
    // wet cobbled ground
    const gr = [[0, 1500], [vx - 150, vy + 40], [vx + 150, vy + 40], [1080, 1500], [1080, 1920], [0, 1920]];
    path(c, gr); const gg = c.createLinearGradient(0, vy, 0, 1920); gg.addColorStop(0, '#2e2e2e'); gg.addColorStop(1, '#0a0a0a'); c.fillStyle = gg; c.fill();
    c.save(); path(c, gr); c.clip(); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2;
    for (let k = 1; k < 26; k++) { const u = Math.pow(k / 26, 1.8), yy = lp(vy + 40, 1920, u); c.beginPath(); c.moveTo(0, yy); c.lineTo(1080, yy); c.stroke(); }
    for (let k = -14; k <= 14; k++) { c.beginPath(); c.moveTo(vx + k * 22, vy + 40); c.lineTo(vx + k * 170, 1920); c.stroke(); }
    // lamp reflection streak on the wet stones
    const rx = lp(vx, lx, 1.0), rg = c.createLinearGradient(rx - 90, 0, rx + 90, 0); rg.addColorStop(0, 'rgba(255,255,240,0)'); rg.addColorStop(0.5, `rgba(255,255,240,${0.28 * (o.wet ?? 1) * (0.9 + 0.1 * Math.sin(t * 9))})`); rg.addColorStop(1, 'rgba(255,255,240,0)');
    c.fillStyle = rg; c.fillRect(rx - 90, vy + 200, 180, 1920);
    c.restore(); c.restore();
  };
  NOIR.office = (c, t, o = {}) => { NOIR.wall(c, t, Object.assign({ x: 120, y: 380, w: 820, h: 820, slats: 10 }, o)); };

  // ═════════════ weather + air ═════════════
  NOIR.rain = (c, t, o = {}) => {
    const n = o.n || 140, ang = o.ang ?? 0.18, sp = o.speed ?? 1, gy = o.ground ?? 1500, a = o.a ?? 1;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round';
    for (let layer = 0; layer < 2; layer++) {
      const L = layer ? 90 : 46, v = (layer ? 2600 : 1700) * sp, lw = layer ? 2.4 : 1.3, al = (layer ? 0.42 : 0.24) * a;
      c.strokeStyle = `rgba(230,230,225,${al})`; c.lineWidth = lw; c.beginPath();
      for (let i = 0; i < n * (layer ? 0.5 : 1); i++) {
        const k = i + layer * 1000, y = ((hs(k) * 2300 + t * v) % 2300) - 200, x = ((hs(k + 0.5) * 1400 - y * ang) % 1400 + 1400) % 1400 - 160;
        c.moveTo(x, y); c.lineTo(x - ang * L, y + L);
      }
      c.stroke();
    }
    // splashes
    if (o.ground !== false) for (let i = 0; i < 26; i++) { const ph = (t * 3 + hs(i * 7)) % 1, x = hs(i * 3.3 + Math.floor(t * 3 + hs(i * 7))) * 1080, y = gy + hs(i * 5.1) * (1920 - gy); c.strokeStyle = `rgba(230,230,225,${0.4 * (1 - ph) * a})`; c.lineWidth = 2; ellP(c, x, y, 6 + ph * 22, 2 + ph * 5); c.stroke(); }
    c.restore();
  };
  NOIR.fog = (c, t, o = {}) => {
    const y = o.y ?? 1300, h = o.h ?? 500, a = o.a ?? 0.35;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (let k = 0; k < 5; k++) { const x = ((t * (14 + k * 9) + k * 300) % 1600) - 300, yy = y + Math.sin(t * 0.3 + k) * 30 + (k - 2) * h * 0.15; const g = c.createRadialGradient(x, yy, 20, x, yy, 520); g.addColorStop(0, `rgba(200,200,195,${a * 0.5})`); g.addColorStop(1, 'rgba(200,200,195,0)'); c.fillStyle = g; c.fillRect(x - 520, yy - 520, 1040, 1040); }
    c.restore();
  };
  NOIR.smoke = (c, x, y, t, o = {}) => {
    const h = o.h || 380, a = o.a ?? 0.5, seed = o.seed || 1, w = o.w || 1;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let r = 0; r < 3; r++) {
      const pts = []; for (let k = 0; k <= 30; k++) { const u = k / 30, yy = y - u * h, amp = (8 + u * 60) * w; pts.push([x + Math.sin(u * 7 + t * 1.6 + seed + r * 1.7) * amp + nz(u * 3 + t * 0.7 + seed * 4 + r) * amp * 0.6, yy]); }
      for (const [lw, al] of [[26, 0.05], [12, 0.09], [4, 0.16]]) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = `rgba(225,225,220,${al * a * (1 - r * 0.25)})`; c.lineWidth = lw * w; c.stroke(); }
    }
    c.restore();
  };
  NOIR.lightning = (c, t, times = [], o = {}) => {
    let f = 0, tt0 = null; for (const tt of times) { const d = t - tt; if (d >= 0 && d < 0.6) { const v = Math.exp(-d * 9) + (d > 0.12 ? Math.exp(-(d - 0.12) * 12) * 0.7 : 0); if (v > f) { f = v; tt0 = tt; } } }
    if (f <= 0.01) return 0;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (f > 0.3 && tt0 !== null) { const r = NS.rng(Math.floor(tt0 * 100)); let x = o.x ?? 300 + r() * 500, y = 0; c.beginPath(); c.moveTo(x, y); while (y < (o.to || 700)) { x += (r() - 0.5) * 90; y += 40 + r() * 60; c.lineTo(x, y); } c.strokeStyle = `rgba(255,255,255,${f})`; c.lineWidth = 5; c.shadowColor = 'white'; c.shadowBlur = 30; c.stroke(); c.shadowBlur = 0; }
    c.fillStyle = `rgba(255,255,250,${0.55 * f})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    return f;
  };

  // ═════════════ cast ═════════════
  const POSES = {
    stand: ph => ({ lean: 2, th: [5, -7], kn: [3, 5], ua: [8, -6], el: [14, 10] }),
    hands: ph => ({ lean: 3, th: [6, -6], kn: [3, 4], ua: [14, -10], el: [-6, 6], pockets: true }),
    walk: ph => { const s = Math.sin(ph * TAU), k = Math.cos(ph * TAU); return { lean: 5, th: [24 * s, -24 * s], kn: [8 + 30 * Math.max(0, k), 8 + 30 * Math.max(0, -k)], ua: [-14 * s + 8, 14 * s - 4], el: [10, 10], bob: Math.abs(k) * 6, pockets: true }; },
    lean: ph => ({ lean: -7, th: [16, -2], kn: [6, 2], ua: [14, -10], el: [-6, 6], pockets: true, cross: true }),
    look: ph => ({ lean: 4, th: [5, -7], kn: [3, 5], ua: [60, -6], el: [112, 10] }),
    point: ph => ({ lean: 2, th: [8, -8], kn: [2, 4], ua: [84, -4], el: [4, 10] }),
    crouch: ph => ({ lean: 30, th: [70, 40], kn: [130, 118], ua: [48, 20], el: [36, 60] }),
  };
  const at = (p, a, L) => [p[0] + Math.sin(a * D) * L, p[1] + Math.cos(a * D) * L];
  function rig(st, dame) {
    const P = (POSES[st.pose] || POSES.stand)(st.ph || 0), TH = 146, SH = 146;
    if (st.lean !== undefined) P.lean = st.lean;
    const ext = i => Math.cos(P.th[i] * D) * TH + Math.cos((P.th[i] - P.kn[i]) * D) * SH;
    const hip = [0, -Math.max(ext(0), ext(1)) - 12 + (P.bob || 0)];
    const neck = [hip[0] + Math.sin(P.lean * D) * 190, hip[1] - Math.cos(P.lean * D) * 190];
    const sh = [neck[0] - Math.sin(P.lean * D) * 18, neck[1] + Math.cos(P.lean * D) * 18];
    const legs = [0, 1].map(i => { const k = at(hip, P.th[i], TH), a = at(k, P.th[i] - P.kn[i], SH); return { k, a, ang: P.th[i] - P.kn[i] }; });
    const arms = [0, 1].map(i => { const ua = (st.ua && st.ua[i] !== undefined) ? st.ua[i] : P.ua[i], el = (st.el && st.el[i] !== undefined) ? st.el[i] : P.el[i]; const e = at(sh, ua, 116), h = at(e, ua + el, P.pockets && i >= 0 && !st.ua ? 70 : 108); return { e, h }; });
    const head = [neck[0] + Math.sin(P.lean * D) * 48 + 4, neck[1] - Math.cos(P.lean * D) * 48];
    return { P, hip, neck, sh, legs, arms, head };
  }
  let PASS = null;   // { col } flat pass (rim / shadow)
  const fillC = (c, col) => { c.fillStyle = PASS ? PASS.col : col; c.fill(); };
  const limb = (c, p0, p1, w0, w1, col) => {
    const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), nx = -Math.sin(a), ny = Math.cos(a);
    path(c, [[p0[0] + nx * w0 / 2, p0[1] + ny * w0 / 2], [p1[0] + nx * w1 / 2, p1[1] + ny * w1 / 2], [p1[0] - nx * w1 / 2, p1[1] - ny * w1 / 2], [p0[0] - nx * w0 / 2, p0[1] - ny * w0 / 2]]); fillC(c, col);
    ellP(c, p1[0], p1[1], w1 / 2, w1 / 2); fillC(c, col);
  };
  function drawFig(c, J, st, dame, K_) {
    const { P, hip, neck, sh, legs, arms, head } = J, lean = P.lean * D, nx = Math.cos(lean), ny = Math.sin(lean);
    const T = (p, s) => [p[0] + nx * s, p[1] + ny * s];
    // far limbs, near leg
    limb(c, sh, arms[1].e, 34, 28, K_.coatD); limb(c, arms[1].e, arms[1].h, 28, 22, K_.coatD);
    limb(c, hip, legs[1].k, 46, 34, K_.legD); limb(c, legs[1].k, legs[1].a, 34, 26, K_.legD);
    const shoe = (a, col) => { c.save(); c.translate(a[0], a[1]); path(c, dame ? [[-8, -10], [10, -6], [40, 6], [40, 10], [-4, 10], [-6, 22], [-10, 22], [-12, 6]] : [[-14, -12], [12, -10], [48, 4], [50, 14], [-16, 14]]); fillC(c, col); c.restore(); };
    shoe(legs[1].a, K_.shoe);
    limb(c, hip, legs[0].k, 46, 34, K_.leg); limb(c, legs[0].k, legs[0].a, 34, 26, K_.leg); shoe(legs[0].a, K_.shoe);
    // coat (long trench / long dame coat)
    const k0 = legs[0].k, k1 = legs[1].k, len = dame ? 1.45 : 1.18;
    const hem0 = [lp(hip[0], k0[0], len) + 40, lp(hip[1], k0[1], len) + 10], hem1 = [lp(hip[0], k1[0], len) - 46, lp(hip[1], k1[1], len) + 10];
    const coat = [T(sh, 46), [neck[0] + nx * 30, neck[1] + ny * 30 - 30], [neck[0] - nx * 16, neck[1] - ny * 16 - 34], T(sh, -46), T(hip, -52), hem1, [lp(hem0[0], hem1[0], 0.5), Math.max(hem0[1], hem1[1]) + 6], hem0, T(hip, 52)];
    path(c, coat);
    if (PASS) fillC(c); else { const g = c.createLinearGradient(-80 * st.side, 0, 80 * st.side, 0); g.addColorStop(0, K_.coatD); g.addColorStop(1, K_.coat); c.fillStyle = g; c.fill(); }
    if (!PASS && K_.fold) { c.save(); path(c, coat); c.clip(); c.strokeStyle = K_.fold; c.lineWidth = 3; c.beginPath(); c.moveTo(T(sh, 10)[0], T(sh, 10)[1] + 20); c.lineTo(lp(hem0[0], hem1[0], 0.45), Math.max(hem0[1], hem1[1])); c.stroke(); c.beginPath(); c.moveTo(T(hip, -52)[0], T(hip, -52)[1] + 4); c.lineTo(T(hip, 52)[0], T(hip, 52)[1] + 4); c.lineWidth = 12; c.strokeStyle = K_.coatD; c.stroke(); c.restore(); }
    // head
    c.save(); c.translate(head[0], head[1]); c.rotate(lean * 0.5 + (st.tilt || 0) * D);
    ellP(c, 0, 0, 33, 38); fillC(c, K_.skin); path(c, [[24, -8], [43, 8], [27, 15]]); fillC(c, K_.skin); path(c, [[-12, 24], [20, 30], [10, 52], [-14, 50]]); fillC(c, K_.skin);
    if (!PASS && K_.face) { const g = c.createLinearGradient(-36, 0, 40, 0); g.addColorStop(st.side > 0 ? 0 : 1, 'rgba(0,0,0,0.75)'); g.addColorStop(st.side > 0 ? 1 : 0, 'rgba(0,0,0,0)'); ellP(c, 0, 0, 34, 39); c.fillStyle = g; c.fill(); }
    if (!dame) {
      path(c, [[-66, -22], [78, -27], [74, -12], [-62, -8]]); fillC(c, K_.hat);
      path(c, [[-38, -20], [-34, -70], [-6, -60], [14, -72], [42, -64], [46, -22]]); fillC(c, K_.hat);
      if (!PASS) { c.fillStyle = K_.band; c.fillRect(-37, -32, 82, 10); c.fillStyle = 'rgba(0,0,0,0.65)'; path(c, [[-40, -12], [60, -16], [44, 14], [-30, 10]]); c.fill(); }   // band + brim shadow over the eyes
      path(c, [[-30, 26], [-40, 60], [-6, 58]]); fillC(c, K_.coat);   // turned-up collar
    } else {
      path(c, [[-30, -10], [-44, 20], [-40, 56], [-12, 60], [-16, 20], [0, -6]]); fillC(c, K_.hat);   // waves of hair
      path(c, [[-96, -18], [86, -40], [80, -26], [-90, -4]]); fillC(c, K_.hat); path(c, [[-40, -24], [-24, -58], [30, -62], [44, -32]]); fillC(c, K_.hat);   // wide hat, tilted
      if (!PASS) { c.fillStyle = 'rgba(0,0,0,0.6)'; path(c, [[-40, -14], [64, -30], [50, 4], [-30, 8]]); c.fill(); }
    }
    c.restore();
    // near arm
    limb(c, sh, arms[0].e, 36, 30, K_.coat); limb(c, arms[0].e, arms[0].h, 30, 24, K_.coat);
    if (!P.pockets || st.ua) { ellP(c, arms[0].h[0], arms[0].h[1], 13, 13); fillC(c, K_.skin); }
  }
  const LOOKS = {
    rim: { coat: '#0c0c0c', coatD: '#080808', leg: '#0b0b0b', legD: '#060606', shoe: '#050505', skin: '#0e0e0e', hat: '#090909', band: '#151515' },
    black: { coat: '#050505', coatD: '#050505', leg: '#050505', legD: '#050505', shoe: '#050505', skin: '#050505', hat: '#050505', band: '#050505' },
    key: { coat: '#9a9a96', coatD: '#3c3c3a', leg: '#4a4a48', legD: '#2a2a28', shoe: '#111', skin: '#d8d4cc', hat: '#2a2a28', band: '#0e0e0e', fold: 'rgba(0,0,0,0.35)', face: true },
  };
  function figure(c, x, y, s, st = {}, dame = false) {
    st = Object.assign({ light: 'rim', side: 1 }, st);
    const J = rig(st, dame), K_ = Object.assign({}, LOOKS[st.light] || LOOKS.rim, st.look || {}), fl = st.flip || 1;
    c.save(); c.translate(x, y); c.scale(s * fl, s);
    if (st.light !== 'black' && !PASS) { PASS = { col: st.rimCol || 'rgba(235,235,228,0.95)' }; c.save(); c.translate(st.side * fl * 5 / s, -2 / s); drawFig(c, J, st, dame, K_); c.restore(); PASS = null; }
    drawFig(c, J, st, dame, K_);
    c.restore();
    const W_ = p => [x + p[0] * s * fl, y + p[1] * s];
    return { head: W_(J.head), hand: W_(J.arms[0].h), top: W_([J.head[0], J.head[1] - 74]) };
  }
  NOIR.detective = (c, x, y, s, st) => figure(c, x, y, s, st, false);
  NOIR.dame = (c, x, y, s, st) => figure(c, x, y, s, st, true);
  NOIR.shadowOf = fn => x => { PASS = { col: '#000' }; fn(x); PASS = null; };

  // ═════════════ props ═════════════
  NOIR.lamp = (c, x, y, h, t, o = {}) => {
    const fl = (o.flicker ?? 1) ? (hs(frameN(t)) < 0.06 ? 0.55 : 1) : 1, top = y - h;
    if ((o.cone ?? 1) > 0) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, top, 0, y + 40); g.addColorStop(0, `rgba(255,255,240,${0.38 * fl})`); g.addColorStop(1, 'rgba(255,255,240,0.02)'); path(c, [[x + 50, top + 30], [x + 120, top + 30], [x + 420, y + 40], [x - 250, y + 40]]); c.fillStyle = g; c.fill();
      const pool = c.createRadialGradient(x + 85, y + 20, 10, x + 85, y + 20, 360); pool.addColorStop(0, `rgba(255,255,240,${0.3 * fl})`); pool.addColorStop(1, 'rgba(255,255,240,0)'); c.fillStyle = pool; c.fillRect(x - 300, y - 200, 780, 400); c.restore(); }
    c.fillStyle = '#060606'; c.fillRect(x - 9, top, 18, h); c.fillRect(x - 24, y - 30, 48, 30); c.fillRect(x - 9, top, 100, 12);
    path(c, [[x + 60, top + 10], [x + 110, top + 10], [x + 124, top + 44], [x + 46, top + 44]]); fillP(c, '#080808');
    const g2 = c.createRadialGradient(x + 85, top + 46, 2, x + 85, top + 46, 90); g2.addColorStop(0, `rgba(255,255,245,${fl})`); g2.addColorStop(0.2, `rgba(255,255,240,${0.6 * fl})`); g2.addColorStop(1, 'rgba(255,255,240,0)'); c.fillStyle = g2; c.fillRect(x - 10, top - 50, 190, 190);
  };
  NOIR.door = (c, x, y, w, h, t, o = {}) => {
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#1c1c1c'); g.addColorStop(0.5, '#2c2c2c'); g.addColorStop(1, '#141414'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.strokeStyle = '#0a0a0a'; c.lineWidth = 6; c.strokeRect(x + 30, y + h * 0.56, w - 60, h * 0.38);
    const gx = x + 40, gy = y + 40, gw = w - 80, gh = h * 0.46, li = o.light ?? 1;
    const fg = c.createRadialGradient(gx + gw * 0.5, gy + gh * 0.5, 20, gx + gw * 0.5, gy + gh * 0.5, gw); fg.addColorStop(0, `rgba(230,230,222,${0.9 * li})`); fg.addColorStop(1, `rgba(140,140,135,${0.8 * li})`);
    c.fillStyle = fg; c.fillRect(gx, gy, gw, gh); c.strokeStyle = '#080808'; c.lineWidth = 10; c.strokeRect(gx, gy, gw, gh);
    if (o.text) { c.font = NOIR.font(Math.min(70, gw / o.text.length * 1.5), 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(15,15,15,0.85)'; spaced(c, o.text.toUpperCase(), gx + gw / 2, gy + gh * 0.45, 6); if (o.sub) { c.font = NOIR.serif(34, true); c.fillText(o.sub, gx + gw / 2, gy + gh * 0.68); } }
    ellP(c, x + w - 60, y + h * 0.6, 16, 16); fillP(c, '#9a9a96'); ellP(c, x + w - 64, y + h * 0.6 - 4, 6, 6); fillP(c, '#e0e0da');
  };
  NOIR.window = (c, x, y, w, h, t, o = {}) => {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0a0a0a'); g.addColorStop(1, '#242424'); c.fillStyle = g; c.fillRect(x, y, w, h);
    const blink = (o.sign ?? 1) && (Math.floor(t * 1.5) % 3 !== 2); if (blink) { const sg = c.createRadialGradient(x + w * 0.7, y + h * 0.35, 5, x + w * 0.7, y + h * 0.35, w * 0.6); sg.addColorStop(0, 'rgba(240,240,230,0.55)'); sg.addColorStop(1, 'rgba(240,240,230,0)'); c.fillStyle = sg; c.fillRect(x, y, w, h); c.font = NOIR.font(46, 900); c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,250,0.9)'; c.fillText(o.signText || 'HOTEL', x + w * 0.7, y + h * 0.36); }
    for (let i = 0; i < 40; i++) { const dx = x + hs(i) * w, sp = 60 + hs(i + 3) * 160, yy = y + ((hs(i + 7) * h + t * sp) % (h + 60)) - 30; c.strokeStyle = 'rgba(230,230,225,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(dx, yy - 26); c.quadraticCurveTo(dx + 3, yy - 10, dx, yy); c.stroke(); ellP(c, dx, yy, 4, 5); fillP(c, 'rgba(240,240,235,0.6)'); }
    c.restore();
    c.strokeStyle = '#050505'; c.lineWidth = 18; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.lineWidth = 12; c.stroke();
  };
  NOIR.cup = (c, x, y, s, t) => { c.save(); c.translate(x, y); c.scale(s, s); ellP(c, 0, 40, 80, 18); fillP(c, '#1b1b1b'); path(c, [[-46, -40], [46, -40], [36, 38], [-36, 38]]); const g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, '#d8d8d2'); g.addColorStop(1, '#555'); c.fillStyle = g; c.fill(); ellP(c, 0, -40, 46, 10); fillP(c, '#141414'); c.beginPath(); c.arc(52, -4, 20, -1.2, 1.2); strokeP(c, '#9a9a96', 8); c.restore(); NOIR.smoke(c, x, y - 40 * s, t, { h: 260 * s, w: 0.6 * s, a: 0.7 }); };
  NOIR.phone = (c, x, y, s, t, o = {}) => {
    const rg = o.ring !== undefined && t > o.ring && t < o.ring + 1.2 ? Math.sin(t * 60) * 4 : 0;
    c.save(); c.translate(x + rg, y); c.scale(s, s);
    path(c, [[-110, 60], [110, 60], [80, -40], [-80, -40]]); const g = c.createLinearGradient(-110, 0, 110, 0); g.addColorStop(0, '#2a2a2a'); g.addColorStop(0.6, '#5a5a58'); g.addColorStop(1, '#151515'); c.fillStyle = g; c.fill();
    ellP(c, 0, 12, 52, 30); fillP(c, '#cfcfca'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ellP(c, Math.cos(a) * 36, 12 + Math.sin(a) * 20, 7, 5); fillP(c, '#1a1a1a'); }
    c.save(); c.translate(0, -50 - (rg ? 6 : 0)); path(c, [[-130, 10], [-100, -20], [100, -20], [130, 10], [100, 0], [-100, 0]]); fillP(c, '#121212'); ellP(c, -118, 8, 30, 22); fillP(c, '#121212'); ellP(c, 118, 8, 30, 22); fillP(c, '#121212'); c.restore();
    c.restore();
  };
  NOIR.desk = (c, t, o = {}) => {
    const y = o.y ?? 1250;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const g = c.createLinearGradient(0, y, 0, 1920); g.addColorStop(0, '#2a2622'); g.addColorStop(1, '#0a0908'); c.fillStyle = g; c.fillRect(0, y, 1080, 1920 - y);
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2; for (let k = 0; k < 14; k++) { c.beginPath(); c.moveTo(0, y + 20 + k * 48 + Math.sin(k) * 6); c.bezierCurveTo(300, y + 10 + k * 48, 700, y + 34 + k * 48, 1080, y + 18 + k * 48); c.stroke(); }
    c.fillStyle = '#050505'; c.fillRect(0, y - 6, 1080, 10);
    const lx = o.lampX ?? 170, pool = c.createRadialGradient(540, y + 220, 40, 540, y + 220, 620); pool.addColorStop(0, `rgba(255,255,240,${0.32 * (o.lamp ?? 1)})`); pool.addColorStop(1, 'rgba(255,255,240,0)'); c.fillStyle = pool; c.fillRect(0, y, 1080, 1920 - y);
    if (o.lampX !== false) { c.fillStyle = '#0b0b0b'; c.fillRect(lx - 8, y - 260, 16, 260); ellP(c, lx, y, 70, 16); fillP(c, '#0b0b0b'); path(c, [[lx - 20, y - 300], [lx + 170, y - 330], [lx + 190, y - 250], [lx - 10, y - 230]]); fillP(c, '#1b1b1b'); const bl = c.createRadialGradient(lx + 90, y - 240, 2, lx + 90, y - 240, 120); bl.addColorStop(0, 'rgba(255,255,245,0.9)'); bl.addColorStop(1, 'rgba(255,255,240,0)'); c.fillStyle = bl; c.fillRect(lx - 40, y - 370, 260, 260); }
    c.restore();
  };
  NOIR.print = (c, x, y, s, t, o = {}) => {
    const p = o.p ?? 1, seed = o.seed || 1, r = NS.rng(seed * 101), n = 17, col = o.col || '#151515';
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) * D);
    if (o.glow) { const g = c.createRadialGradient(0, 0, 20, 0, 0, 230); g.addColorStop(0, `rgba(255,255,245,${0.35 * o.glow})`); g.addColorStop(1, 'rgba(255,255,245,0)'); c.fillStyle = g; c.fillRect(-240, -260, 480, 520); }
    ellP(c, 0, 10, 118, 160); c.clip();
    const cx = (r() - 0.5) * 30, cy = -10 + (r() - 0.5) * 30, gaps = [...Array(n)].map(() => [r() * TAU, 0.15 + r() * 0.5]);
    c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = 5.5;
    for (let k = 0; k < n; k++) {
      const u = k / n; if (u > p) break; const rx = 8 + k * 9, ry = 10 + k * 11.5, [ga, gl] = gaps[k];
      c.beginPath(); let started = false;
      for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, d = Math.abs(((a - ga + TAU) % TAU)); if (d < gl) { started = false; continue; } const w = 1 + 0.06 * Math.sin(a * 3 + seed) + 0.04 * nz(a * 2 + k); const px = cx + Math.cos(a) * rx * w + (k > 8 ? (k - 8) * 2 : 0) * Math.sin(a * 0.5), py = cy + Math.sin(a) * ry * w; if (!started) { c.moveTo(px, py); started = true; } else c.lineTo(px, py); }
      c.stroke();
    }
    c.restore();
  };
  NOIR.photo = (c, x, y, w, h, t, o = {}) => {
    c.save(); c.translate(x, y); c.rotate((o.rot || 0) * D);
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
    const ed = []; const r = NS.rng(o.seed || 3); for (let i = 0; i <= 40; i++) ed.push([-w / 2 + w * i / 40, -h / 2 + (i % 2 ? 3 : 0)]); for (let i = 0; i <= 50; i++) ed.push([w / 2 - (i % 2 ? 3 : 0), -h / 2 + h * i / 50]); for (let i = 0; i <= 40; i++) ed.push([w / 2 - w * i / 40, h / 2 - (i % 2 ? 3 : 0)]); for (let i = 0; i <= 50; i++) ed.push([-w / 2 + (i % 2 ? 3 : 0), h / 2 - h * i / 50]);
    path(c, ed); fillP(c, '#ecebe4');
    const m = 22, bh = o.label ? 70 : m; c.save(); c.beginPath(); c.rect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - m - bh); c.clip(); c.fillStyle = '#6a6a66'; c.fillRect(-w / 2, -h / 2, w, h); if (o.content) { c.translate(-w / 2 + m, -h / 2 + m); o.content(c, w - 2 * m, h - m - bh); } c.restore();
    if (o.label) { c.font = NOIR.mono(30); c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; c.fillText(o.label, 0, h / 2 - 26); }
    c.save(); c.translate(-w / 2 + 70, -h / 2 - 10); c.rotate(-0.1); rrP(c, -14, -6, 28, 90, 14); c.strokeStyle = '#b8b8b2'; c.lineWidth = 6; c.stroke(); c.restore();
    c.restore();
  };
  NOIR.flashlight = (c, t, x, y, r, o = {}) => {
    const X = typeof x === 'function' ? x(t) : x, Y = typeof y === 'function' ? y(t) : y, R = typeof r === 'function' ? r(t) : r;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(X, Y, R * 0.55, X, Y, R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${o.dark ?? 0.9})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.globalCompositeOperation = 'screen'; const h = c.createRadialGradient(X, Y, 0, X, Y, R * 0.8); h.addColorStop(0, 'rgba(255,255,240,0.22)'); h.addColorStop(1, 'rgba(255,255,240,0)'); c.fillStyle = h; c.fillRect(X - R, Y - R, R * 2, R * 2); c.restore();
  };
  NOIR.car = (c, x, y, s, t, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s * (o.flip || 1), s);
    if ((o.lights ?? 1) > 0) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(240, 0, 900, 0); g.addColorStop(0, 'rgba(255,255,240,0.45)'); g.addColorStop(1, 'rgba(255,255,240,0)'); path(c, [[230, -70], [900, -170], [900, 40], [230, -50]]); c.fillStyle = g; c.fill(); c.restore(); }
    c.beginPath(); c.moveTo(-260, -40); c.quadraticCurveTo(-270, -110, -170, -120); c.quadraticCurveTo(-120, -210, -10, -214); c.quadraticCurveTo(90, -214, 130, -130); c.quadraticCurveTo(240, -120, 250, -60); c.lineTo(250, -20); c.lineTo(-260, -20); c.closePath(); fillP(c, '#0a0a0a');
    c.strokeStyle = 'rgba(220,220,215,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-250, -70); c.quadraticCurveTo(0, -84, 240, -64); c.stroke();
    path(c, [[-140, -128], [-90, -196], [-20, -198], [-20, -128]]); fillP(c, '#2c2c2c'); path(c, [[0, -128], [0, -198], [60, -196], [100, -128]]); fillP(c, '#2c2c2c');
    [-160, 150].forEach(wx => { ellP(c, wx, -20, 48, 48); fillP(c, '#050505'); ellP(c, wx, -20, 22, 22); fillP(c, '#7a7a76'); });
    ellP(c, 238, -66, 12, 14); fillP(c, '#f6f6f0');
    c.restore();
  };

  // ═════════════ lettering ═════════════
  const flick = dt => dt < 0 ? 0 : dt > 0.14 ? 1 : (Math.floor(dt * 50) % 2 ? 0.25 : 1);
  NOIR.title = (c, str, x, y, o = {}) => {
    const t = o.t ?? 99, dt = t - (o.t0 ?? 0); if (dt < 0) return;
    const size = o.size || 130, k = dt < 0.12 ? lp(1.3, 1, dt / 0.12) : 1;
    c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = flick(dt); c.font = NOIR.font(size, 900); c.textBaseline = 'alphabetic';
    const ls = o.ls ?? size * 0.04;
    if (o.shadow !== false) { c.fillStyle = 'rgba(0,0,0,0.9)'; spaced(c, str, 7, 9, ls, o.align || 'center'); }
    c.fillStyle = o.col || pal.white; spaced(c, str, 0, 0, ls, o.align || 'center'); c.restore();
  };
  NOIR.card = (c, lines, t, o = {}) => {
    const u = o.t0 !== undefined ? cl((t - o.t0) / 0.25) : 1; if (u <= 0) return;
    const w = o.w || 860, h = o.h || 640, cx = 540, cy = o.y ?? 960;
    c.save(); c.globalAlpha = u;
    if (o.full !== false) { c.fillStyle = '#060606'; c.fillRect(cx - w / 2 - 40, cy - h / 2 - 40, w + 80, h + 80); }
    c.strokeStyle = pal.l2; c.lineWidth = 5; c.strokeRect(cx - w / 2, cy - h / 2, w, h); c.lineWidth = 2; c.strokeRect(cx - w / 2 + 16, cy - h / 2 + 16, w - 32, h - 32);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { const px = cx + sx * (w / 2 - 16), py = cy + sy * (h / 2 - 16); c.beginPath(); c.arc(px - sx * 34, py - sy * 34, 26, 0, TAU); c.lineWidth = 2; c.stroke(); path(c, [[px - sx * 34, py - sy * 60], [px - sx * 8, py - sy * 34], [px - sx * 34, py - sy * 8], [px - sx * 60, py - sy * 34]]); fillP(c, pal.l2); });
    c.fillStyle = pal.white; c.textAlign = 'center'; c.textBaseline = 'middle';
    const size = o.size || 70; lines.forEach((L, i) => { c.font = NOIR.serif(size); c.fillText(L, cx, cy + (i - (lines.length - 1) / 2) * size * 1.2 - (o.sub ? 30 : 0)); });
    if (o.sub) { c.font = NOIR.serif(size * 0.55, true); c.fillStyle = pal.l1; c.fillText(o.sub, cx, cy + h / 2 - 90); }
    c.restore();
  };
  NOIR.typed = (c, str, x, y, t, o = {}) => {
    const n = Math.floor(Math.max(0, t - (o.t0 ?? 0)) * (o.cps || 18)), s = str.slice(0, n); c.save(); c.font = NOIR.mono(o.size || 34); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = o.col || pal.l2; c.fillText(s, x, y);
    if (o.caret !== false && n < str.length + 6 && Math.floor(t * 3) % 2) c.fillRect(x + c.measureText(s).width + 4, y - (o.size || 34) * 0.8, (o.size || 34) * 0.55, (o.size || 34) * 0.95); c.restore();
  };

  // ═════════════ film gate ═════════════
  const grainT = k => NS.noiseTex('noirgrain' + k, 360, 640, (r, x, y, R) => { const v = R(); return v < 0.5 ? [0, 0, 0, Math.floor(R() * 70)] : [255, 255, 255, Math.floor(R() * 50)]; });
  NOIR.weave = t => { const f = frameN(t); return [(hs(f * 1.7) - 0.5) * 3, (hs(f * 2.3) - 0.5) * 4]; };
  NOIR.film = (c, t, o = {}) => {
    const f = frameN(t);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    // desaturate anything that slipped in colour
    c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(0, 0, 1080, 1920); c.globalCompositeOperation = 'source-over';
    if ((o.grain ?? 1) > 0) { c.globalAlpha = 0.55 * (o.grain ?? 1); const ox = Math.floor(hs(f) * 40), oy = Math.floor(hs(f + 9) * 40); c.drawImage(grainT(f % 4), -ox, -oy, 1120, 1990); c.globalAlpha = 1; }
    if ((o.flicker ?? 1) > 0) { c.fillStyle = `rgba(0,0,0,${(0.03 + 0.06 * hs(f * 3.1)) * (o.flicker ?? 1)})`; c.fillRect(0, 0, 1080, 1920); }
    if ((o.scratches ?? 1) > 0) { const n = hs(f * 5.3) < 0.35 ? 1 + Math.floor(hs(f * 7) * 2) : 0; for (let i = 0; i < n; i++) { const x = hs(f * 11 + i) * 1080; c.strokeStyle = `rgba(230,230,225,${0.15 + hs(f + i) * 0.25})`; c.lineWidth = 1 + hs(f * 13 + i) * 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (hs(f + i * 3) - 0.5) * 30, 1920); c.stroke(); }
      for (let i = 0; i < 5; i++) if (hs(f * 17 + i) < 0.4) { ellP(c, hs(f * 19 + i) * 1080, hs(f * 23 + i) * 1920, 1 + hs(f + i) * 3, 1 + hs(f + i * 2) * 3); fillP(c, hs(i + f) < 0.5 ? 'rgba(0,0,0,0.6)' : 'rgba(240,240,235,0.5)'); } }
    if ((o.vignette ?? 1) > 0) { const v = c.createRadialGradient(540, 900, 380, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${0.78 * (o.vignette ?? 1)})`); c.fillStyle = v; c.fillRect(0, 0, 1080, 1920); }
    c.restore();
  };

  // ═════════════ transitions ═════════════
  NOIR.iris = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.3; if (t < cut - dur || t > cut + dur) return;
    const u = t < cut ? 1 - eio((t - (cut - dur)) / dur) : eio((t - cut) / dur), R = 1300 * u;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, 0, 1080, 1920); c.arc(o.x ?? 540, o.y ?? 900, Math.max(0.5, R), 0, TAU, true); c.fillStyle = '#000'; c.fill('evenodd'); c.restore();
  };
  NOIR.blindsWipe = (c, t, cut, o = {}) => {
    const dur = o.dur || 0.28, n = o.n || 12; if (t < cut - dur - 0.1 || t > cut + dur + 0.1) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const sh = 1920 / n;
    for (let i = 0; i < n; i++) { const d = i * 0.008, u = t < cut ? eio((t - (cut - dur) + d) / dur) : 1 - eio((t - cut - d) / dur); if (u <= 0) continue; const hh = sh * u; c.fillStyle = '#030303'; c.fillRect(0, i * sh + (sh - hh) / 2, 1080, hh); c.fillStyle = 'rgba(200,200,195,0.18)'; c.fillRect(0, i * sh + (sh - hh) / 2, 1080, 2); }
    c.restore();
  };

  // ═════════════ captions: hard-boiled subtitles ═════════════
  const CS = NOIR.capStyle = Object.assign({ y: 270, size: 80, maxW: 900, lead: 0.28, maxWords: 5, maxLines: 2, up: false, ls: 0, gap: 0.16,
    font: (f, em) => NOIR.font(f, em ? 900 : 700) }, NOIR.capStyle || {});
  NOIR.captions = (c, t) => {
    const p = NS.phraseAt(t); if (!p) return;
    const ws = WORDS, fs = p.fs, lh = fs * 1.16, nL = p.lines.length;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const outP = cl((t - (p.end - 0.12)) / 0.12); c.globalAlpha = 1 - outP;
    const y0 = CS.y - nL * lh / 2;
    c.textBaseline = 'middle';
    p.lines.forEach((L, li) => {
      let x = 540 - p.lw[li] / 2; const y = y0 + lh * li + lh / 2;
      L.forEach(i => {
        const w = p.word(i), wd = p.mw(i), em = p.em.includes(i), ta = NS.wordT(p, i), dt = ta <= 0.001 ? 9 : t - ta;
        if (dt >= 0) {
          c.save(); c.globalAlpha *= flick(dt); c.font = CS.font(fs, em); c.textAlign = 'left';
          if (em) { const u = eo(dt / 0.12); c.fillStyle = pal.white; c.fillRect(x - fs * 0.16, y - fs * 0.6, (wd + fs * 0.32) * u, fs * 1.18); c.fillStyle = '#050505'; c.fillText(w, x, y + fs * 0.04); }
          else { c.fillStyle = 'rgba(0,0,0,0.95)'; c.fillText(w, x + 4, y + 6); c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 18; c.fillStyle = pal.white; c.fillText(w, x, y); }
          c.restore();
        }
        x += wd + p.sp;
      });
    });
    c.restore();
  };
})();
