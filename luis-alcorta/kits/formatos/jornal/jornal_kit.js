/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ jornal_kit.js · format "jornal" · OLD NEWSPAPER kit (window.JN) ═══════════════════════════
// An aged broadsheet as pure-of-t drawing functions on a canvas ctx. Draw everything on K, in SCREEN space, from the scene's
// back(T, K, t), and the captions from top(T, K, t). reel.json: "captions": false, "presenter": false.
// One ink (warm black) on yellowed newsprint, plus ONE red for stamps, circles and the key word. No colour photos, no gradients
// you can see, no glow: everything is printed.
//
// ── FONTS ── Playfair Display (headlines, masthead), Instrument Serif (body, italics), Barlow Condensed (date lines, labels).
//    JN.font(size, weight = 900, fam = 'Playfair Display', italic = false)
//
// ── PAPER ──
//    JN.desk(K, t)                    what is under the paper: dark warm table with a soft lamp pool (screen space, full frame)
//    JN.sheet(K, x, y, w, h, o)       a sheet of aged newsprint: fibre, foxing stains, darker edges, fold crease.
//                                     o: { seed, fold: true, shadow: 1, tone: 0..1 (age), torn: false, rot (deg) }
//    JN.page(K, t, o)                 a full-bleed sheet (x -20..1100) for scenes that live on the page. o as sheet.
//
// ── TYPE ON THE PAGE ──
//    JN.masthead(K, x, y, w, o)       title between thick-thin rules, motto, date line, price/edition ears. o: { title, motto,
//                                     date, left, right, size (auto-fit), t, t0 }. Default title per language (fictional).
//                                     returns the y under it.
//    JN.headline(K, lines, x, y, o)   big serif lines that STAMP in one by one (overshoot, ink ghost, settle). o: { w (fit width),
//                                     size: 130, t, t0, stagger: 0.18, times: [t per line], italic, weight: 900, cond: 0.84
//                                     (horizontal squeeze), lead: 1.0, col, red: [line indexes in red], align } → bottom y
//    JN.deck(K, str, x, y, w, o)      italic sub-headline between hairlines (o: { size: 44, t, t0, lines: 2 }) → bottom y
//    JN.kicker(K, str, x, y, o)       small spaced capitals label ("EDIÇÃO EXTRA", "TELEGRAMA") (o: { size: 30, col, box })
//    JN.columns(K, x, y, w, h, o)     columns of printed text (pseudo text in the reel's language, cached). o: { n: 2, gap: 26,
//                                     size: 23, seed, drop: 'A' (drop cap), head: 'Title' (bold column head), t, t0, speed
//                                     (lines printed per second; omit = already printed), rule: true }
//    JN.rule(K, x, y, w, kind)        'thin' | 'thick' | 'double' | 'dotted' | 'ornament'
//
// ── PICTURES ──
//    JN.photo(K, x, y, w, h, paint, o) a printed photograph: paint(ctx, w, h, t) draws a GREY scene; it is screened into real
//                                     halftone dots, grain and scratches, in a frame with a caption. o: { t, t0 (dots grow in),
//                                     cell: 7, caption, credit, frame: true, rot, contrast: 1.15 }
//    JN.hatch(K, pathFn, o)           engraving fill: parallel lines clipped to pathFn() (o: { ang: 45, gap: 7, lw: 1.6, cross,
//                                     col }). JN.tone(K, pathFn, level 0..1, ang) picks gap/cross from a tone level.
//    JN.ill.*                         engraved illustrations, (K, x, y, s, o) with x, y = base point:
//                                     sun (o.t, o.flare 0..1, face), person (o.hat: 'top'|'bowler'|'cap'|'bonnet', o.arm 'up'|'paper'
//                                     |'down', o.flip, o.t), crowd(K, x, y, w, o), building (o.w, o.h, o.cols), pole (o.h, returns
//                                     wire anchors), wires(K, pts, o: { sag, pulses: t }), house row (townRow(K, x, y, w, o)),
//                                     ship (o.t), lamp (street lamp), palm (o.t)
//
// ── RED MARKS ──
//    JN.stamp(K, str, x, y, o)        red rubber stamp that slams (worn ink). o: { t, t0, size: 70, rot: -12, shape: 'rect'|'round',
//                                     sub (small line), col }
//    JN.circle(K, cx, cy, rx, ry, p, o) red marker loop drawn with p 0..1 (o: { lw: 9, seed, col })
//    JN.underline(K, x, y, w, p, o) · JN.arrow(K, x0, y0, x1, y1, p, o) · JN.cross(K, x, y, s, p)
//    JN.clip(K, r, o, draw)           a clipping: a dashed scissor line runs around r = {x, y, w, h}, then the piece lifts off and
//                                     flies to o.to = [x, y, s, rot]. draw(K, w, h) paints its content in local coords (0,0 top-left).
//                                     o: { t, tCut, tLift, dur: 0.6, hole: true }
//
// ── CAMERA + TRANSITIONS ──
//    JN.cam(K, t, keys, fn)           slow documentary camera over the page: keys [[t, cx, cy, z], ...] glide (ease in-out, dur =
//                                     gap to the next key or 0.9 s), plus a tiny drift; runs fn inside the transform.
//    JN.spin(K, t, t0, draw, o)       the old-film spinning front page: from t0 for o.dur (0.9 s) the page (draw(ctx) paints it,
//                                     cached) spins in from the dark and lands flat. o: { turns: 2, key }
//    JN.turn(K, t, t0, draw, o)       page turn: the OLD page (draw(ctx), cached) lifts and folds away to the left. Call LAST.
//    JN.snap(key, fn)                 cached 1080×1920 canvas of fn(ctx).
//    JN.shake(t, times, amp)          [dx, dy] small jolt after a stamp/headline slam.
//
// ── CAPTIONS ── JN.captions(K, t) in every scene's top(): the voice as a pasted paper slip low on the page (screen y ≈ 1400-1590),
//    Playfair Display 800, each word printed in with a letterpress jolt, the key word in red italic. Phrases split on
//    punctuation, pauses and scene cuts.  JN.capStyle = { y: 1400, size: 62, maxW: 900 } · JN.capEm / JN.capNoEm / JN.capBreak
//    (as the paper kit) · JN.capHide(t) (default: last 0.3 s) · JN.phrases()
//
// JN.pal is the palette. Seeded randomness only (JN.rng(seed)); nothing reads the clock.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const JN = window.JN = {};
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  JN.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const spr = (dt, f = 2.4, z = 0.4) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ring = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  JN.spr = spr; JN.ring = ring; JN.eio = eio;
  const pal = JN.pal = { paper: '#e9dfc7', paperL: '#f3ecd9', paperD: '#d3c39f', ink: '#1d1a16', ink2: '#3b352d', faded: '#6b6255', red: '#c0241c', redD: '#951a14', desk: '#2a1e16' };
  JN.font = (size, weight = 900, fam = 'Playfair Display', italic = false) => `${italic ? 'italic ' : ''}${weight} ${size}px "${fam}", Fallback, serif`;
  const FB = (s, w = 700) => `${w} ${s}px "Barlow Condensed", Fallback, sans-serif`;
  const FI = (s, it = false) => `${it ? 'italic ' : ''}400 ${s}px "Instrument Serif", Fallback, serif`;

  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__jn) {
      const wrapped = function (k, src) {
        if (k === '__jnfonts') return Promise.all(['900 100px "Playfair Display"', '800 100px "Playfair Display"', '700 100px "Playfair Display"', 'italic 700 100px "Playfair Display"', 'italic 900 100px "Playfair Display"', '400 100px "Instrument Serif"', 'italic 400 100px "Instrument Serif"', '700 100px "Barlow Condensed"', '600 100px "Barlow Condensed"']
          .map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__jn = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__jnfonts')) ASSETS.push(['__jnfonts', '']);
  } catch (e) { console.warn('jornal_kit fonts: ' + e.message); }

  const LANG = () => { try { return (typeof reelLang === 'function' ? reelLang() : (REEL && REEL.language)) || 'pt'; } catch (e) { return 'pt'; } };
  const TXT = {
    pt: { title: 'Diário das Horas', motto: 'Folha independente · Notícias do mundo e da cidade', left: 'EDIÇÃO DA MANHÃ', right: 'UM EXEMPLAR', date: 'ANO XII · Nº 304' },
    es: { title: 'Diario de las Horas', motto: 'Hoja independiente · Noticias del mundo y de la ciudad', left: 'EDICIÓN DE LA MAÑANA', right: 'UN EJEMPLAR', date: 'AÑO XII · Nº 304' },
    en: { title: 'The Daily Hours', motto: 'An independent sheet · News of the world and the town', left: 'MORNING EDITION', right: 'ONE COPY', date: 'VOL. XII · No. 304' },
  };
  JN.txt = k => (TXT[LANG()] || TXT.en)[k];

  // ═════════════ paper texture (one cached canvas, sampled per sheet) ═════════════
  let TEX = null;
  function texture() {
    if (TEX) return TEX;
    const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 2100; const x = cv.getContext('2d'); const r = JN.rng(77);
    x.fillStyle = pal.paper; x.fillRect(0, 0, 1200, 2100);
    // large soft tone variations
    for (let i = 0; i < 40; i++) { const gx = r() * 1200, gy = r() * 2100, gr = 120 + r() * 380, g = x.createRadialGradient(gx, gy, 0, gx, gy, gr); const dark = r() < 0.55; g.addColorStop(0, dark ? 'rgba(150,115,60,0.10)' : 'rgba(255,250,235,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(gx - gr, gy - gr, gr * 2, gr * 2); }
    // fibres
    for (let i = 0; i < 9000; i++) { const fx = r() * 1200, fy = r() * 2100, l = 3 + r() * 12, a = r() * TAU; x.strokeStyle = r() < 0.5 ? 'rgba(90,70,40,0.10)' : 'rgba(255,255,245,0.18)'; x.lineWidth = 0.6 + r(); x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + Math.cos(a) * l, fy + Math.sin(a) * l); x.stroke(); }
    // specks
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(60,45,25,${0.08 + r() * 0.25})`; const s = r() < 0.92 ? 0.8 + r() * 1.4 : 2 + r() * 2.5; x.fillRect(r() * 1200, r() * 2100, s, s); }
    // foxing stains
    for (let i = 0; i < 22; i++) { const gx = r() * 1200, gy = r() * 2100, gr = 8 + r() * 40, g = x.createRadialGradient(gx, gy, 0, gx, gy, gr); g.addColorStop(0, 'rgba(140,90,35,0.22)'); g.addColorStop(0.7, 'rgba(140,90,35,0.10)'); g.addColorStop(1, 'rgba(140,90,35,0)'); x.fillStyle = g; x.beginPath(); x.arc(gx, gy, gr, 0, TAU); x.fill(); }
    // a couple of water rings
    for (let i = 0; i < 3; i++) { const gx = r() * 1200, gy = r() * 2100, gr = 60 + r() * 90; x.strokeStyle = 'rgba(130,95,45,0.13)'; x.lineWidth = 3 + r() * 4; x.beginPath(); x.arc(gx, gy, gr, r() * 3, r() * 3 + 4.5); x.stroke(); }
    TEX = cv; return TEX;
  }
  JN.texture = texture;

  JN.desk = (c, t) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = pal.desk; c.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(0,0,0,${0.12 + hs(i) * 0.12})`; c.lineWidth = 2 + hs(i + 3) * 5; c.beginPath(); const y = i * 78 + hs(i * 2) * 30; c.moveTo(0, y); c.bezierCurveTo(360, y + 20 * Math.sin(i), 720, y - 25, 1080, y + 10); c.stroke(); }
    const g = c.createRadialGradient(540, 820, 80, 540, 900, 1300); g.addColorStop(0, 'rgba(255,200,120,0.22)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();
  };
  JN.sheet = (c, x, y, w, h, o = {}) => {
    const seed = o.seed ?? 1, tex = texture(), ox = (hs(seed) * (1200 - Math.min(w, 1200))) | 0, oy = (hs(seed + 9) * (2100 - Math.min(h, 2100))) | 0;
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate((o.rot || 0) * D); c.translate(-w / 2, -h / 2);
    const edge = () => {
      c.beginPath();
      if (!o.torn) { c.rect(0, 0, w, h); return; }
      const r = JN.rng(seed * 31 + 7); c.moveTo(0, 0); for (let xx = 0; xx <= w; xx += 14) c.lineTo(xx, (r() - 0.5) * 6); for (let yy = 0; yy <= h; yy += 14) c.lineTo(w + (r() - 0.5) * 6, yy); for (let xx = w; xx >= 0; xx -= 14) c.lineTo(xx, h + (r() - 0.5) * 6); for (let yy = h; yy >= 0; yy -= 14) c.lineTo((r() - 0.5) * 6, yy); c.closePath();
    };
    if (o.shadow !== 0) { c.save(); c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 40 * (o.shadow ?? 1); c.shadowOffsetY = 18 * (o.shadow ?? 1); edge(); c.fillStyle = pal.paper; c.fill(); c.restore(); }
    c.save(); edge(); c.clip();
    if (w <= 1200 && h <= 2100) c.drawImage(tex, ox, oy, w, h, 0, 0, w, h);
    else { c.fillStyle = c.createPattern(tex, 'repeat'); c.fillRect(0, 0, w, h); }
    if (o.tone) { c.fillStyle = `rgba(150,110,50,${0.18 * o.tone})`; c.fillRect(0, 0, w, h); }
    // darker, browner edges
    const m = Math.min(w, h) * 0.18;
    for (const [gx0, gy0, gx1, gy1, rx, ry, rw, rh] of [[0, 0, m, 0, 0, 0, m, h], [w, 0, w - m, 0, w - m, 0, m, h], [0, 0, 0, m, 0, 0, w, m], [0, h, 0, h - m, 0, h - m, w, m]]) {
      const g = c.createLinearGradient(gx0, gy0, gx1, gy1); g.addColorStop(0, 'rgba(120,80,30,0.30)'); g.addColorStop(1, 'rgba(120,80,30,0)'); c.fillStyle = g; c.fillRect(rx, ry, rw, rh);
    }
    if (o.fold !== false && h > 500) {
      const fy = h * 0.5; const g = c.createLinearGradient(0, fy - 26, 0, fy + 26); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(90,60,25,0.16)'); g.addColorStop(0.5, 'rgba(255,255,240,0.35)'); g.addColorStop(0.56, 'rgba(90,60,25,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, fy - 26, w, 52);
    }
    if (o.content) o.content(c, w, h);
    c.restore();
    c.restore();
  };
  JN.page = (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); JN.sheet(c, -20, -20, 1120, 1960, Object.assign({ shadow: 0 }, o)); c.restore(); };

  // ═════════════ text helpers ═════════════
  const MC = document.createElement('canvas').getContext('2d');
  const fitSize = (str, font, size, w) => { MC.font = font(size); const m = MC.measureText(str).width; return m > w ? size * w / m : size; };
  JN.rule = (c, x, y, w, kind = 'thin') => {
    c.save(); c.fillStyle = pal.ink; c.strokeStyle = pal.ink;
    if (kind === 'thin') c.fillRect(x, y, w, 2);
    else if (kind === 'thick') c.fillRect(x, y, w, 7);
    else if (kind === 'double') { c.fillRect(x, y, w, 7); c.fillRect(x, y + 11, w, 2); }
    else if (kind === 'dotted') { for (let xx = x; xx < x + w; xx += 9) c.fillRect(xx, y, 4, 2); }
    else if (kind === 'ornament') { c.fillRect(x, y, w * 0.42, 2); c.fillRect(x + w * 0.58, y, w * 0.42, 2); c.font = FI(30); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('❦', x + w / 2, y + 2); }
    c.restore();
  };
  // letterpress text: slight ink spread + uneven pressure
  function press(c, str, x, y, o = {}) {
    c.save(); c.fillStyle = o.col || pal.ink; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
    if (o.cond && o.cond !== 1) { c.translate(x, y); c.scale(o.cond, 1); x = 0; y = 0; }
    c.globalAlpha = (o.alpha ?? 1) * 0.35; c.fillText(str, x + 1.2, y + 0.8);
    c.globalAlpha = (o.alpha ?? 1); c.fillText(str, x, y);
    c.restore();
  }
  JN.press = press;

  JN.masthead = (c, x, y, w, o = {}) => {
    const t = o.t ?? 1e9, t0 = o.t0 ?? -1, p = cl((t - t0) / 0.5), e = eio(p);
    const title = o.title || JN.txt('title'), size = o.size || fitSize(title, s => JN.font(s, 900), 150, w - 230);
    c.save(); c.globalAlpha = cl(p * 3);
    JN.rule(c, x, y, w, 'double');
    // ears
    const ear = (ex, lines) => { c.strokeStyle = pal.ink; c.lineWidth = 2; c.strokeRect(ex, y + 30, 120, size * 0.9); lines.forEach((l, i) => press(c, l, ex + 60, y + 30 + size * 0.9 * (0.36 + i * 0.32), { align: 'center' })); };
    c.font = FB(22, 700); ear(x, (o.left || JN.txt('left')).split(' ').reduce((a, wd) => { if (!a.length || a[a.length - 1].length + wd.length > 9) a.push(wd); else a[a.length - 1] += ' ' + wd; return a; }, []).slice(0, 3));
    ear(x + w - 120, (o.right || JN.txt('right')).split(' ').reduce((a, wd) => { if (!a.length || a[a.length - 1].length + wd.length > 9) a.push(wd); else a[a.length - 1] += ' ' + wd; return a; }, []).slice(0, 3));
    c.font = JN.font(size, 900); const ty = y + 30 + size * 0.78;
    c.save(); c.translate(x + w / 2, ty); c.scale(1 + (1 - e) * 0.08, 1 + (1 - e) * 0.08); press(c, title, 0, 0, { align: 'center' }); c.restore();
    c.font = FI(26, true); press(c, o.motto || JN.txt('motto'), x + w / 2, y + 30 + size + 28, { align: 'center', col: pal.ink2 });
    const ly = y + 30 + size + 50;
    JN.rule(c, x, ly, w, 'thin');
    c.font = FB(25, 600); press(c, o.date || JN.txt('date'), x + 8, ly + 30); press(c, o.right2 || '', x + w - 8, ly + 30, { align: 'right' });
    if (o.center) press(c, o.center, x + w / 2, ly + 30, { align: 'center' });
    JN.rule(c, x, ly + 42, w, 'double');
    c.restore();
    return ly + 60;
  };

  JN.headline = (c, lines, x, y, o = {}) => {
    const t = o.t ?? 1e9, t0 = o.t0 ?? -1, w = o.w || 960, cond = o.cond ?? 0.84, lead = o.lead || 1.0, it = !!o.italic, wt = o.weight || 900;
    let yy = y;
    lines.forEach((ln, i) => {
      const fs = Math.min(o.size || 130, fitSize(ln, s => JN.font(s, wt, 'Playfair Display', it), o.size || 130, w / cond));
      yy += fs * 0.82;
      const ti = o.times ? o.times[i] : t0 + i * (o.stagger ?? 0.18), lt = t - ti;
      if (lt >= 0) {
        const p = cl(lt / 0.11), s = p < 1 ? lp(1.45, 1, p * p) : 1 + ring(lt - 0.11, 5, 9) * 0.03;
        const cx = o.align === 'left' ? x : x + w / 2;
        c.save(); c.translate(cx, yy - fs * 0.3); c.scale(s, s); c.translate(-cx, -(yy - fs * 0.3));
        c.font = JN.font(fs, wt, 'Playfair Display', it);
        const col = (o.red || []).includes(i) ? pal.red : (o.col || pal.ink);
        if (p < 1) { c.globalAlpha = 0.25 * (1 - p); press(c, ln, cx + 8, yy + 6, { align: o.align === 'left' ? 'left' : 'center', cond, col }); c.globalAlpha = 1; }
        press(c, ln, cx, yy, { align: o.align === 'left' ? 'left' : 'center', cond, col, alpha: cl(p * 1.6) });
        c.restore();
        if (lt > 0.08 && lt < 0.6 && o.dust !== false) { const u = (lt - 0.08) / 0.52; c.save(); c.fillStyle = `rgba(40,30,20,${0.25 * (1 - u)})`; for (let k = 0; k < 16; k++) { const a = hs(k + i * 9) * TAU, d = 40 + u * 140; c.beginPath(); c.arc(cx + Math.cos(a) * (w * 0.4 + d * 0.4), yy - fs * 0.3 + Math.sin(a) * (fs * 0.4 + d * 0.3), 3 + 3 * hs(k), 0, TAU); c.fill(); } c.restore(); }
      }
      yy += fs * (lead - 0.82) + fs * 0.12;
    });
    return yy;
  };
  JN.deck = (c, str, x, y, w, o = {}) => {
    const t = o.t ?? 1e9, t0 = o.t0 ?? -1, p = cl((t - t0) / 0.35); if (p <= 0) return y;
    const size = o.size || 44, lines = JN.wrap(str, JN.font(size, 700, 'Playfair Display', true), w - 20).slice(0, o.lines || 3);
    c.save(); c.globalAlpha = p;
    JN.rule(c, x + w * 0.2, y, w * 0.6, 'thin');
    c.font = JN.font(size, 700, 'Playfair Display', true);
    lines.forEach((l, i) => press(c, l, x + w / 2, y + 16 + size * (i + 1) * 1.08, { align: 'center', col: pal.ink2 }));
    const by = y + 30 + size * lines.length * 1.08;
    JN.rule(c, x + w * 0.2, by, w * 0.6, 'thin');
    c.restore(); return by + 10;
  };
  JN.kicker = (c, str, x, y, o = {}) => {
    const size = o.size || 30; c.save(); c.font = FB(size, 700); const sp = str.split('').join(String.fromCharCode(8202));
    const w = c.measureText(sp).width;
    if (o.box) { c.fillStyle = o.col || pal.ink; c.fillRect(x - w / 2 - 16, y - size * 0.85, w + 32, size * 1.25); press(c, sp, x, y, { align: 'center', col: pal.paperL }); }
    else press(c, sp, x, y, { align: 'center', col: o.col || pal.ink });
    c.restore();
  };
  JN.wrap = (str, font, maxW) => { MC.font = font; const out = []; let line = ''; for (const w of String(str).split(/\s+/)) { const tst = line ? line + ' ' + w : w; if (MC.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; } if (line) out.push(line); return out; };

  // pseudo text: syllables per language (reads as print at phone size; carries no fake facts)
  const SYL = {
    pt: 'de,ca,do,ra,ta,men,te,co,mo,na,pre,sen,ção,vi,da,par,lo,es,tar,to,po,sa,que,ri,go,ver,nos,dia,mar,luz,cor,am,bem,cal,por,fi,ma,li,ga,ro'.split(','),
    es: 'de,ca,do,ra,ta,men,te,co,mo,na,pre,sen,ción,vi,da,par,lo,es,tar,to,po,sa,que,ri,go,ver,nos,día,mar,luz,cor,am,bien,cal,por,fi,ma,li,ga,ro'.split(','),
    en: 'the,an,ter,ing,con,tion,of,er,ly,re,com,ent,ver,mo,sta,per,ow,ed,ar,ment,un,der,pro,ble,ty,in,wa,ther,cal,ri'.split(','),
  };
  function pseudo(r, n) { const sy = SYL[LANG()] || SYL.en; const ws = []; for (let i = 0; i < n; i++) { const k = r() < 0.25 ? 1 : r() < 0.6 ? 2 : r() < 0.9 ? 3 : 4; let w = ''; for (let j = 0; j < k; j++) w += sy[(r() * sy.length) | 0]; if (r() < 0.06) w += ','; if (r() < 0.04) w += '.'; ws.push(w); } return ws; }
  const COLS = {};
  function columnCanvas(w, h, o) {
    const key = [w, h, o.n, o.gap, o.size, o.seed, o.drop, o.head, o.rule, LANG()].join('|');
    if (COLS[key]) return COLS[key];
    const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); const x = cv.getContext('2d'); const r = JN.rng(o.seed || 5);
    const n = o.n || 2, gap = o.gap || 26, cw = (w - gap * (n - 1)) / n, size = o.size || 23, lh = size * 1.18, lines = [];
    x.fillStyle = pal.ink; x.textBaseline = 'alphabetic';
    for (let ci = 0; ci < n; ci++) {
      const cx = ci * (cw + gap); let yy = 0;
      if (o.head && ci === 0) { x.font = JN.font(size * 1.25, 800); const hl = JN.wrap(o.head, x.font, cw); hl.forEach(l => { yy += size * 1.4; x.textAlign = 'center'; x.fillText(l, cx + cw / 2, yy); }); yy += size * 0.6; x.fillRect(cx + cw * 0.35, yy - size * 0.2, cw * 0.3, 1.5); yy += size * 0.3; }
      let dropH = 0;
      if (o.drop && ci === 0) { x.font = JN.font(size * 3.1, 900); x.textAlign = 'left'; x.fillText(o.drop, cx, yy + size * 2.55); dropH = 3; }
      x.font = FI(size); x.textAlign = 'left';
      let li = 0; const words = pseudo(r, 900); let wi_ = 0;
      while (yy + lh <= h) {
        yy += lh; const indent = li < dropH ? size * 2.3 : (r() < 0.07 ? size * 1.2 : 0), avail = cw - indent;
        const row = []; let wsum = 0;
        while (wi_ < words.length) { const ww = x.measureText(words[wi_]).width; if (wsum + ww + row.length * size * 0.28 > avail && row.length) break; row.push([words[wi_], ww]); wsum += ww; wi_++; }
        const lastPara = r() < 0.08; const spc = row.length > 1 && !lastPara ? (avail - wsum) / (row.length - 1) : size * 0.28;
        let xx = cx + indent; for (const [wd, ww] of row) { x.fillText(wd, xx, yy); xx += ww + spc; }
        lines.push(yy); li++;
      }
      if (o.rule !== false && ci < n - 1) { x.fillRect(cx + cw + gap / 2 - 0.75, 0, 1.5, h); }
    }
    COLS[key] = { cv, lines, lh }; return COLS[key];
  }
  JN.columns = (c, x, y, w, h, o = {}) => {
    const col = columnCanvas(w, h, o), t = o.t ?? 1e9, t0 = o.t0 ?? -1e9;
    if (t < t0) return;
    let vis = h; if (o.speed) vis = Math.min(h, (t - t0) * o.speed * col.lh);
    c.save(); c.beginPath(); c.rect(x - 4, y - 4, w + 8, vis + 4); c.clip(); c.globalAlpha = o.alpha ?? 0.92; c.drawImage(col.cv, x, y); c.restore();
  };

  // ═════════════ photo: real halftone screen ═════════════
  const PH = {};
  JN.photo = (c, x, y, w, h, paint, o = {}) => {
    const t = o.t ?? 0, t0 = o.t0 ?? -1, grow = cl((t - t0) / 0.6); if (grow <= 0) return;
    const cell = o.cell || 7, gw = Math.ceil(w / cell), gh = Math.ceil(h / cell), key = gw + 'x' + gh;
    if (!PH[key]) { const cv = document.createElement('canvas'); cv.width = gw * 4; cv.height = gh * 4; const sm = document.createElement('canvas'); sm.width = gw; sm.height = gh; PH[key] = { cv, sm }; }
    const { cv, sm } = PH[key], px = cv.getContext('2d'), sx = sm.getContext('2d');
    px.setTransform(1, 0, 0, 1, 0, 0); px.fillStyle = '#fff'; px.fillRect(0, 0, cv.width, cv.height);
    px.save(); px.scale(cv.width / w, cv.height / h); paint(px, w, h, t); px.restore();
    sx.drawImage(cv, 0, 0, gw, gh); const d = sx.getImageData(0, 0, gw, gh).data;
    const fr = o.frame !== false ? 12 : 0;
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate((o.rot || 0) * D); c.translate(-w / 2, -h / 2);
    if (fr) { c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = pal.paperL; c.fillRect(-fr, -fr, w + fr * 2, h + fr * 2); c.restore(); }
    c.fillStyle = '#ddd2b8'; c.fillRect(0, 0, w, h);
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.fillStyle = pal.ink; c.beginPath();
    const ct = o.contrast ?? 1.15, ease = eio(grow);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = (j * gw + i) * 4, lum = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255;
      let dark = cl((1 - lum - 0.5) * ct + 0.5 + (hs(i * 13.1 + j * 7.7) - 0.5) * 0.06) * ease;
      const rad = Math.sqrt(dark) * cell * 0.72; if (rad < 0.35) continue;
      const cx = (i + 0.5) * cell + (j % 2 ? cell / 2 : 0), cy = (j + 0.5) * cell;
      c.moveTo(cx + rad, cy); c.arc(cx, cy, rad, 0, TAU);
    }
    c.fill(); c.restore();
    // scratches + grain
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    const r = JN.rng((o.seed || 3) + Math.floor(t * 12)); c.strokeStyle = 'rgba(240,232,210,0.55)'; c.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { const sx2 = r() * w; c.beginPath(); c.moveTo(sx2, 0); c.lineTo(sx2 + (r() - 0.5) * 20, h); c.stroke(); }
    for (let i = 0; i < 60; i++) { c.fillStyle = r() < 0.5 ? 'rgba(240,232,210,0.5)' : 'rgba(20,15,10,0.35)'; c.fillRect(r() * w, r() * h, 2, 2); }
    const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,20,10,0.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.restore();
    c.strokeStyle = pal.ink; c.lineWidth = 2; c.strokeRect(0, 0, w, h);
    if (o.caption) { c.font = FI(30, true); const ls = JN.wrap(o.caption, c.font, w); ls.slice(0, 2).forEach((l, i) => press(c, l, 0, h + fr + 30 + i * 32, { col: pal.ink2 })); }
    if (o.credit) { c.font = FB(19, 600); press(c, o.credit.toUpperCase(), w, h + fr + 2 + 18, { align: 'right', col: pal.faded }); }
    c.restore();
  };

  // ═════════════ engraving ═════════════
  JN.hatch = (c, pathFn, o = {}) => {
    c.save(); pathFn(); c.clip();
    const ang = (o.ang ?? 45) * D, gap = o.gap || 7, R = o.r || 900, cx = o.cx || 0, cy = o.cy || 0;
    c.strokeStyle = o.col || pal.ink; c.lineWidth = o.lw || 1.6;
    const doLines = a => { c.beginPath(); const ca = Math.cos(a), sa = Math.sin(a); for (let d = -R; d <= R; d += gap) { c.moveTo(cx + ca * -R - sa * d, cy + sa * -R + ca * d); c.lineTo(cx + ca * R - sa * d, cy + sa * R + ca * d); } c.stroke(); };
    doLines(ang); if (o.cross) doLines(ang + (o.crossAng ?? 90) * D);
    c.restore();
  };
  JN.tone = (c, pathFn, level, ang = 45, o = {}) => { if (level <= 0.02) return; const gap = lp(14, 4.5, cl(level)); JN.hatch(c, pathFn, Object.assign({ ang, gap, lw: 1.4 + level * 0.8, cross: level > 0.6 }, o)); };
  const ln = (c, pts, lw = 3, col = pal.ink) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const P = pts => () => { c_.beginPath(); pts.forEach((p, i) => i ? c_.lineTo(p[0], p[1]) : c_.moveTo(p[0], p[1])); c_.closePath(); };
  let c_ = null;
  const shape = (c, pts, fill = pal.paperL, lw = 3) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = pal.ink; c.lineJoin = 'round'; c.stroke(); } };
  JN.shape = shape; JN.line = ln;
  JN.ill = {};
  JN.ill.sun = (c, x, y, s = 1, o = {}) => {
    const t = o.t || 0, fl = o.flare ?? 0.4; c.save(); c.translate(x, y); c.scale(s, s); c_ = c;
    // rays: alternating straight and wavy, engraved
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU + t * 0.05, wavy = i % 2, L = (wavy ? 300 : 250) + fl * 120 * (0.6 + 0.4 * Math.sin(t * 3 + i * 1.7));
      c.save(); c.rotate(a);
      if (wavy) { c.beginPath(); for (let k = 0; k <= 24; k++) { const u = k / 24, rr = 175 + (L - 175) * u, wv = Math.sin(u * 14 - t * 6) * 14 * (1 - u * 0.4); k ? c.lineTo(rr, wv) : c.moveTo(rr, wv); } c.lineWidth = 7 - 0; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke(); }
      else { shape(c, [[178, -16], [L, 0], [178, 16]], pal.paperL, 3); c_ = c; JN.hatch(c, () => { c.beginPath(); c.moveTo(178, -16); c.lineTo(L, 0); c.lineTo(178, 16); c.closePath(); }, { ang: 0, gap: 5, lw: 1.3 }); }
      c.restore();
    }
    // disc
    c.beginPath(); c.arc(0, 0, 175, 0, TAU); c.fillStyle = pal.paperL; c.fill(); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
    JN.hatch(c, () => { c.beginPath(); c.arc(0, 0, 172, 0, TAU); }, { ang: 0, gap: 9, lw: 1.3 });
    c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.lineWidth = 2; c.stroke();
    // flare loops (prominences) bursting from the rim
    if (fl > 0.05) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4, h = (60 + 70 * fl) * (0.7 + 0.3 * Math.sin(t * 2 + i)); c.save(); c.rotate(a); c.beginPath(); c.moveTo(168, -30); c.bezierCurveTo(168 + h, -50, 168 + h, 50, 168, 30); c.lineWidth = 5; c.strokeStyle = pal.ink; c.stroke(); c.restore(); }
    if (o.face !== false) {
      c.fillStyle = pal.paperL; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 52, -30, 26, 15, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(sd * 52, -28, 9, 0, TAU); c.fillStyle = pal.ink; c.fill(); c.fillStyle = pal.paperL; c.beginPath(); c.moveTo(sd * 22, -62); c.quadraticCurveTo(sd * 52, -80, sd * 84, -60); c.lineWidth = 5; c.stroke(); }
      c.beginPath(); c.moveTo(-6, -20); c.quadraticCurveTo(14, 20, -4, 34); c.lineWidth = 4; c.stroke();
      c.beginPath(); c.moveTo(-52, 70); c.quadraticCurveTo(0, o.angry ? 52 : 100, 52, 70); c.lineWidth = 6; c.stroke();
      JN.hatch(c, () => { c.beginPath(); c.arc(70, 40, 60, 0, TAU); }, { ang: -30, gap: 6, lw: 1.3 });
    }
    c.restore();
  };
  JN.ill.person = (c, x, y, s = 1, o = {}) => {
    const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s * (o.flip || 1), s); c_ = c;
    const coat = [[-70, -330], [70, -330], [96, -40], [60, 0], [-60, 0], [-96, -40]];
    // legs
    shape(c, [[-46, -10], [-14, -10], [-18, 90], [-50, 90]], pal.ink2, 3); shape(c, [[14, -10], [46, -10], [50, 90], [18, 90]], pal.ink2, 3);
    shape(c, [[-60, 84], [-12, 84], [-10, 102], [-70, 102]], pal.ink, 0); shape(c, [[12, 84], [60, 84], [70, 102], [10, 102]], pal.ink, 0);
    shape(c, coat, pal.paperL, 4); JN.tone(c, () => { c.beginPath(); coat.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }, 0.75, 70);
    ln(c, [[0, -320], [0, -10]], 2.5); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-10, -280 + i * 60, 5, 0, TAU); c.fillStyle = pal.ink; c.fill(); }
    // arms
    const arm = o.arm || 'down', sw = Math.sin(t * 2) * 4;
    const armPts = sd => arm === 'up' && sd > 0 ? [[sd * 66, -310], [sd * 120, -400], [sd * 130, -490 + sw]] : arm === 'paper' ? [[sd * 66, -310], [sd * 90, -220], [sd * 30, -200]] : [[sd * 66, -310], [sd * 92, -200], [sd * 90, -110 + sw]];
    for (const sd of [-1, 1]) { const pp = armPts(sd); ln(c, pp, 34); ln(c, pp, 26, pal.paperL); c_ = c; JN.hatch(c, () => { c.beginPath(); pp.forEach((p, i) => i ? c.lineTo(p[0] + 13, p[1]) : c.moveTo(p[0] + 13, p[1])); for (let i = pp.length - 1; i >= 0; i--) c.lineTo(pp[i][0] - 13, pp[i][1]); c.closePath(); }, { ang: 80, gap: 5, lw: 1.3 }); const h = pp[pp.length - 1]; c.beginPath(); c.arc(h[0], h[1], 15, 0, TAU); c.fillStyle = pal.paperL; c.fill(); c.lineWidth = 3; c.strokeStyle = pal.ink; c.stroke(); }
    if (arm === 'paper') { shape(c, [[-80, -290], [80, -290], [74, -160], [-86, -160]], pal.paperL, 3); for (let i = 0; i < 5; i++) ln(c, [[-66, -268 + i * 20], [60, -268 + i * 20]], 2); }
    // head
    c.beginPath(); c.ellipse(0, -390, 48, 58, 0, 0, TAU); c.fillStyle = pal.paperL; c.fill(); c.lineWidth = 4; c.strokeStyle = pal.ink; c.stroke();
    JN.hatch(c, () => { c.beginPath(); c.ellipse(26, -385, 26, 56, 0, 0, TAU); }, { ang: 100, gap: 4.5, lw: 1.3 });
    c.beginPath(); c.ellipse(48, -388, 9, 15, 0, 0, TAU); c.fillStyle = pal.paperL; c.fill(); c.lineWidth = 2.5; c.stroke();
    ln(c, [[-30, -414], [-8, -418]], 3.5); ln(c, [[8, -418], [30, -414]], 3.5);
    c.beginPath(); c.ellipse(-18, -400, 6, 4, 0, 0, TAU); c.ellipse(18, -400, 6, 4, 0, 0, TAU); c.fillStyle = pal.ink; c.fill();
    ln(c, [[2, -398], [-6, -368], [6, -364]], 2.5);
    c.beginPath(); c.moveTo(-30, -352); c.quadraticCurveTo(-14, -362, 0, -354); c.quadraticCurveTo(14, -362, 30, -352); c.quadraticCurveTo(14, -344, 0, -350); c.quadraticCurveTo(-14, -344, -30, -352); c.fillStyle = pal.ink; c.fill(); // moustache
    ln(c, [[-14, -338], [14, -338]], 2);
    shape(c, [[-46, -330], [46, -330], [30, -305], [-30, -305]], pal.paperL, 3);
    const hat = o.hat || 'top';
    if (hat === 'top') { shape(c, [[-76, -432], [76, -432], [70, -446], [-70, -446]], pal.ink, 2); shape(c, [[-46, -446], [46, -446], [50, -560], [-50, -560]], pal.ink2, 3); c_ = c; JN.hatch(c, () => { c.beginPath(); c.rect(-48, -556, 96, 108); }, { ang: 90, gap: 4, col: pal.paperL, lw: 0.8 }); }
    else if (hat === 'bowler') { shape(c, [[-74, -430], [74, -430], [66, -444], [-66, -444]], pal.ink, 2); c.beginPath(); c.ellipse(0, -446, 52, 50, 0, Math.PI, TAU); c.fillStyle = pal.ink2; c.fill(); c.stroke(); }
    else if (hat === 'cap') { c.beginPath(); c.ellipse(0, -440, 56, 26, 0, Math.PI, TAU); c.fillStyle = pal.ink2; c.fill(); c.stroke(); shape(c, [[10, -440], [80, -436], [70, -428], [10, -430]], pal.ink, 2); }
    else if (hat === 'bonnet') { c.beginPath(); c.arc(0, -400, 74, Math.PI * 0.9, Math.PI * 2.1); c.fillStyle = pal.paperL; c.fill(); c.lineWidth = 4; c.stroke(); c_ = c; JN.tone(c, () => { c.beginPath(); c.arc(0, -400, 74, Math.PI * 0.9, Math.PI * 2.1); c.arc(0, -400, 52, Math.PI * 2.1, Math.PI * 0.9, true); c.closePath(); }, 0.7, 30); }
    c.restore();
  };
  JN.ill.crowd = (c, x, y, w, o = {}) => {
    const n = Math.max(3, Math.round(w / 110)), t = o.t || 0;
    for (let i = 0; i < n; i++) { const xx = x + (i + 0.5) * w / n + (hs(i) - 0.5) * 30, s = (o.s || 0.55) * (0.85 + hs(i + 7) * 0.3); JN.ill.person(c, xx, y + hs(i + 3) * 20, s, { hat: ['top', 'bowler', 'cap', 'bonnet'][(i * 7 + 3) % 4], arm: (o.arms && hs(i + 11) < 0.4) ? 'up' : 'down', flip: hs(i + 5) < 0.5 ? -1 : 1, t: t + i }); }
  };
  JN.ill.building = (c, x, y, s = 1, o = {}) => {
    const w = o.w || 520, h = o.h || 420, cols = o.cols || 6; c.save(); c.translate(x, y); c.scale(s, s); c_ = c;
    shape(c, [[-w / 2 - 20, -h], [w / 2 + 20, -h], [0, -h - 120]], pal.paperL, 4); JN.tone(c, () => { c.beginPath(); c.moveTo(-w / 2, -h - 10); c.lineTo(w / 2, -h - 10); c.lineTo(0, -h - 105); c.closePath(); }, 0.35, 0);
    shape(c, [[-w / 2 - 30, -h], [w / 2 + 30, -h], [w / 2 + 30, -h + 24], [-w / 2 - 30, -h + 24]], pal.paperL, 3);
    shape(c, [[-w / 2, -h + 24], [w / 2, -h + 24], [w / 2, 0], [-w / 2, 0]], pal.paperL, 4);
    JN.tone(c, () => { c.beginPath(); c.rect(-w / 2, -h + 24, w, h - 24); }, 0.25, 0);
    for (let i = 0; i < cols; i++) { const cx = -w / 2 + 30 + i * (w - 60) / (cols - 1); shape(c, [[cx - 18, -h + 30], [cx + 18, -h + 30], [cx + 18, -40], [cx - 18, -40]], pal.paperL, 3); c_ = c; JN.hatch(c, () => { c.beginPath(); c.rect(cx + 2, -h + 32, 15, h - 74); }, { ang: 90, gap: 4, lw: 1.2 }); }
    shape(c, [[-w / 2 - 30, -40], [w / 2 + 30, -40], [w / 2 + 40, 0], [-w / 2 - 40, 0]], pal.paperL, 3); for (let i = 0; i < 3; i++) ln(c, [[-w / 2 - 40 - i * 10, i * 14], [w / 2 + 40 + i * 10, i * 14]], 2.5);
    c.restore();
  };
  JN.ill.pole = (c, x, y, s = 1, o = {}) => {
    const h = o.h || 520; c.save(); c.translate(x, y); c.scale(s, s); c_ = c;
    shape(c, [[-10, 0], [10, 0], [7, -h], [-7, -h]], pal.paperL, 3); JN.hatch(c, () => { c.beginPath(); c.rect(0, -h, 10, h); }, { ang: 90, gap: 3.5, lw: 1.2 });
    for (const yy of [-h + 30, -h + 80]) { shape(c, [[-80, yy], [80, yy], [80, yy + 12], [-80, yy + 12]], pal.paperL, 2.5); for (const xx of [-64, -22, 22, 64]) { c.beginPath(); c.arc(xx, yy - 8, 7, 0, TAU); c.fillStyle = pal.paperL; c.fill(); c.lineWidth = 2.5; c.stroke(); } }
    c.restore();
    return [-64, -22, 22, 64].flatMap(xx => [[x + xx * s, y + (-h + 22) * s], [x + xx * s, y + (-h + 72) * s]]);
  };
  JN.ill.wires = (c, pts, o = {}) => {
    const sag = o.sag ?? 40; c.save(); c.strokeStyle = pal.ink; c.lineWidth = o.lw || 2.2;
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1]); c.stroke();
      if (o.pulses !== undefined) { for (let k = 0; k < 3; k++) { const u = ((o.pulses * (o.speed || 0.8) + k / 3 + i * 0.13) % 1), qx = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * (a[0] + b[0]) / 2 + u * u * b[0], qy = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * ((a[1] + b[1]) / 2 + sag) + u * u * b[1]; c.beginPath(); c.arc(qx, qy, 7, 0, TAU); c.fillStyle = o.col || pal.red; c.fill(); for (let rr = 0; rr < 4; rr++) { const aa = rr / 4 * TAU + o.pulses * 9; c.beginPath(); c.moveTo(qx + Math.cos(aa) * 10, qy + Math.sin(aa) * 10); c.lineTo(qx + Math.cos(aa) * 18, qy + Math.sin(aa) * 18); c.strokeStyle = o.col || pal.red; c.lineWidth = 2.5; c.stroke(); } c.strokeStyle = pal.ink; c.lineWidth = o.lw || 2.2; } }
    }
    c.restore();
  };
  JN.ill.townRow = (c, x, y, w, o = {}) => {
    let xx = x, i = 0; c_ = c;
    while (xx < x + w) {
      const bw = 90 + hs(i * 3.3 + (o.seed || 0)) * 110, bh = 120 + hs(i * 5.1 + (o.seed || 0)) * 200 * (o.tall || 1), roof = hs(i * 1.7) < 0.5;
      const pts = roof ? [[xx, y], [xx, y - bh], [xx + bw / 2, y - bh - 60], [xx + bw, y - bh], [xx + bw, y]] : [[xx, y], [xx, y - bh], [xx + bw, y - bh], [xx + bw, y]];
      shape(c, pts, pal.paperL, 3); JN.tone(c, () => { c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }, o.dark ?? 0.45, 0);
      for (let wy = y - bh + 30; wy < y - 40; wy += 50) for (let wx = xx + 16; wx < xx + bw - 30; wx += 36) { c.fillStyle = (o.lit && hs(wx + wy) > 0.5) ? pal.paperL : pal.ink; c.fillRect(wx, wy, 16, 24); }
      if (hs(i * 9.1) < 0.4) { shape(c, [[xx + bw * 0.7, y - bh - (roof ? 30 : 0)], [xx + bw * 0.7 + 18, y - bh - (roof ? 30 : 0)], [xx + bw * 0.7 + 18, y - bh - 70], [xx + bw * 0.7, y - bh - 70]], pal.ink2, 2); }
      xx += bw + 6; i++;
    }
  };
  JN.ill.palm = (c, x, y, s = 1, o = {}) => {
    const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-30, -200, 20, -400); c.lineTo(36, -400); c.quadraticCurveTo(-6, -200, 14, 0); c.closePath(); c.fillStyle = pal.paperL; c.fill(); c.lineWidth = 3; c.strokeStyle = pal.ink; c.stroke();
    for (let i = 0; i < 14; i++) { ln(c, [[-14 + i * 0.5, -i * 28], [16, -i * 28 - 6]], 2); }
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45 + Math.sin(t * 1.4 + i) * 0.05; c.save(); c.translate(28, -400); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(110, -40, 210, 40); c.quadraticCurveTo(110, -10, 0, 0); c.fillStyle = pal.ink2; c.fill(); for (let k = 1; k < 9; k++) ln(c, [[k * 23, -18 + k * 3], [k * 23 + 14, 26]], 2); c.restore(); }
    c.restore();
  };
  JN.ill.lamp = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); shape(c, [[-8, 0], [8, 0], [5, -420], [-5, -420]], pal.ink2, 2); shape(c, [[-30, -420], [30, -420], [20, -490], [-20, -490]], pal.paperL, 3); shape(c, [[-36, -490], [36, -490], [0, -520]], pal.ink, 2); c.restore(); };
  JN.ill.ship = (c, x, y, s = 1, o = {}) => {
    const t = o.t || 0; c.save(); c.translate(x, y + Math.sin(t * 1.5) * 4); c.scale(s, s); c.rotate(Math.sin(t * 1.2) * 0.02); c_ = c;
    const hull = [[-260, -60], [260, -60], [210, 20], [-230, 20]]; shape(c, hull, pal.ink2, 3);
    shape(c, [[-160, -60], [140, -60], [140, -120], [-160, -120]], pal.paperL, 3); for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-130 + i * 36, -90, 8, 0, TAU); c.fillStyle = pal.ink; c.fill(); }
    shape(c, [[-40, -120], [10, -120], [14, -230], [-36, -230]], pal.paperL, 3); JN.hatch(c, () => { c.beginPath(); c.rect(-36, -228, 48, 106); }, { ang: 90, gap: 5 }); ln(c, [[-40, -200], [14, -200]], 6);
    for (let i = 0; i < 4; i++) { const u = ((t * 0.4 + i / 4) % 1); c.beginPath(); c.arc(-14 - u * 140, -250 - u * 120, 18 + u * 40, 0, TAU); c.fillStyle = `rgba(29,26,22,${0.5 * (1 - u)})`; c.fill(); }
    ln(c, [[-300, 26], [300, 26]], 2); ln(c, [[-280, 40], [-120, 40]], 2); ln(c, [[60, 38], [260, 38]], 2);
    c.restore();
  };

  // ═════════════ red marks ═════════════
  JN.stamp = (c, str, x, y, o = {}) => {
    const t = o.t ?? 1e9, t0 = o.t0 ?? -1, lt = t - t0; if (lt < 0) return;
    const size = o.size || 70, col = o.col || pal.red, round = o.shape === 'round';
    const p = cl(lt / 0.12), s = p < 1 ? lp(2.2, 1, p * p) : 1 + ring(lt - 0.12, 6, 10) * 0.04;
    c.save(); c.translate(x, y); c.rotate((o.rot ?? -12) * D); c.scale(s, s); c.globalAlpha = cl(p * 2) * 0.88;
    const key = 'st' + str + size + (o.sub || '') + round + col;
    if (!PH[key]) {
      const cv = document.createElement('canvas'), m = document.createElement('canvas').getContext('2d'); m.font = JN.font(size, 900);
      const tw = m.measureText(str).width; m.font = FB(size * 0.34, 700); const sw = o.sub ? m.measureText(o.sub).width : 0;
      const W = round ? size * 3.4 : Math.max(tw, sw) + size * 0.9, H = round ? W : size * (o.sub ? 1.75 : 1.35);
      cv.width = Math.ceil(W + 20); cv.height = Math.ceil(H + 20); const x2 = cv.getContext('2d'); x2.translate(10, 10); x2.strokeStyle = col; x2.fillStyle = col;
      if (round) { x2.lineWidth = size * 0.1; x2.beginPath(); x2.arc(W / 2, H / 2, W / 2 - 6, 0, TAU); x2.stroke(); x2.lineWidth = size * 0.04; x2.beginPath(); x2.arc(W / 2, H / 2, W / 2 - size * 0.24, 0, TAU); x2.stroke(); x2.font = JN.font(fitSize(str, s2 => JN.font(s2, 900), size, W * 0.7), 900); x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(str, W / 2, H / 2 + 4); if (o.sub) { x2.font = FB(size * 0.3, 700); x2.fillText(o.sub, W / 2, H / 2 + size * 0.62); } }
      else { x2.lineWidth = size * 0.09; x2.strokeRect(4, 4, W - 8, H - 8); x2.lineWidth = size * 0.03; x2.strokeRect(size * 0.16, size * 0.16, W - size * 0.32, H - size * 0.32); x2.font = JN.font(size, 900); x2.textAlign = 'center'; x2.textBaseline = 'alphabetic'; x2.fillText(str, W / 2, size * 1.02 + (o.sub ? 0 : 0)); if (o.sub) { x2.font = FB(size * 0.34, 700); x2.fillText(o.sub, W / 2, size * 1.48); } }
      // worn ink
      x2.globalCompositeOperation = 'destination-out'; const r = JN.rng(str.length * 17 + size);
      for (let i = 0; i < W * H / 60; i++) { x2.globalAlpha = 0.3 + r() * 0.7; x2.beginPath(); x2.arc(r() * W, r() * H, 0.6 + r() * 2.2, 0, TAU); x2.fill(); }
      for (let i = 0; i < 6; i++) { x2.globalAlpha = 0.25; x2.beginPath(); x2.ellipse(r() * W, r() * H, 10 + r() * 30, 3 + r() * 6, r() * 3, 0, TAU); x2.fill(); }
      PH[key] = cv;
    }
    const cv = PH[key]; c.drawImage(cv, -cv.width / 2, -cv.height / 2);
    c.restore();
    if (lt > 0.1 && lt < 0.5) { const u = (lt - 0.1) / 0.4; c.save(); c.fillStyle = `rgba(192,36,28,${0.5 * (1 - u)})`; for (let k = 0; k < 10; k++) { const a = hs(k + str.length) * TAU, d = size * (1.3 + u * 1.2); c.beginPath(); c.arc(x + Math.cos(a) * d * 1.4, y + Math.sin(a) * d * 0.7, 2 + 3 * hs(k * 3), 0, TAU); c.fill(); } c.restore(); }
  };
  JN.circle = (c, cx, cy, rx, ry, p, o = {}) => {
    if (p <= 0) return; const r = JN.rng(o.seed || 4), n = 90, turns = 1.12, pts = [];
    const j1 = r() * 0.08, j2 = r() * 6;
    for (let i = 0; i <= n * p; i++) { const u = i / n, a = -Math.PI * 0.62 + u * TAU * turns, k = 1 + Math.sin(u * 9 + j2) * 0.035 + u * j1; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    c.save(); c.globalAlpha = 0.86; c.strokeStyle = o.col || pal.red; c.lineCap = 'round'; c.lineJoin = 'round';
    c.lineWidth = o.lw || 9; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
    c.lineWidth = (o.lw || 9) * 0.35; c.globalAlpha = 0.5; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0] + 3, q[1] - 2) : c.moveTo(q[0] + 3, q[1] - 2)); c.stroke();
    c.restore();
  };
  JN.underline = (c, x, y, w, p, o = {}) => { if (p <= 0) return; c.save(); c.globalAlpha = 0.86; c.strokeStyle = o.col || pal.red; c.lineWidth = o.lw || 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); for (let i = 1; i <= 20 * p; i++) { const u = i / 20; c.lineTo(x + w * u, y + Math.sin(u * 5) * 3 - u * 4); } c.stroke(); c.restore(); };
  JN.arrow = (c, x0, y0, x1, y1, p, o = {}) => {
    if (p <= 0) return; const mx = (x0 + x1) / 2 + (o.bend ?? 60), my = (y0 + y1) / 2 - (o.bend ?? 60) * 0.5; c.save(); c.globalAlpha = 0.86; c.strokeStyle = o.col || pal.red; c.lineWidth = o.lw || 8; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); let ex = x0, ey = y0, px = x0, py = y0; c.moveTo(x0, y0); for (let i = 1; i <= 24 * p; i++) { const u = i / 24; px = ex; py = ey; ex = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1; ey = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1; c.lineTo(ex, ey); } c.stroke();
    if (p > 0.85) { const a = Math.atan2(ey - py, ex - px); c.beginPath(); c.moveTo(ex - Math.cos(a - 0.5) * 30, ey - Math.sin(a - 0.5) * 30); c.lineTo(ex, ey); c.lineTo(ex - Math.cos(a + 0.5) * 30, ey - Math.sin(a + 0.5) * 30); c.stroke(); }
    c.restore();
  };
  JN.cross = (c, x, y, s, p, o = {}) => { c.save(); c.globalAlpha = 0.86; c.strokeStyle = o.col || pal.red; c.lineWidth = o.lw || 10; c.lineCap = 'round'; const a = cl(p * 2), b = cl(p * 2 - 1); c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x - s + 2 * s * a, y - s + 2 * s * a); if (b > 0) { c.moveTo(x + s, y - s); c.lineTo(x + s - 2 * s * b, y - s + 2 * s * b); } c.stroke(); c.restore(); };
  JN.clip = (c, r, o = {}, draw) => {
    const t = o.t ?? 0, tc = o.tCut ?? -1, tl = o.tLift ?? tc + 0.7, dur = o.dur || 0.6;
    const per = 2 * (r.w + r.h), cut = cl((t - tc) / Math.max(0.2, tl - tc - 0.05)), lift = eio((t - tl) / dur);
    if (lift <= 0) {
      if (cut > 0) {
        c.save(); c.setLineDash([12, 9]); c.lineDashOffset = -t * 30; c.strokeStyle = pal.ink; c.lineWidth = 3; c.beginPath();
        let L = cut * per; const segs = [[r.x, r.y, r.x + r.w, r.y], [r.x + r.w, r.y, r.x + r.w, r.y + r.h], [r.x + r.w, r.y + r.h, r.x, r.y + r.h], [r.x, r.y + r.h, r.x, r.y]];
        let ex = r.x, ey = r.y; c.moveTo(r.x, r.y);
        for (const [ax, ay, bx, by] of segs) { const sl = Math.hypot(bx - ax, by - ay); if (L <= 0) break; const u = Math.min(1, L / sl); ex = ax + (bx - ax) * u; ey = ay + (by - ay) * u; c.lineTo(ex, ey); L -= sl; }
        c.stroke(); c.setLineDash([]); c.restore();
        if (cut < 1) scissors(c, ex, ey, t);
      }
      return;
    }
    // hole left in the page (darker paper underneath)
    if (o.hole !== false) { c.save(); c.fillStyle = 'rgba(60,40,20,0.55)'; c.fillRect(r.x, r.y, r.w, r.h); c.fillStyle = pal.paperD; c.fillRect(r.x + 6, r.y + 8, r.w - 6, r.h - 8); c.restore(); }
    const to = o.to || [r.x + r.w / 2, r.y + r.h / 2 - 60, 1.15, -4];
    const cx = lp(r.x + r.w / 2, to[0], lift), cy = lp(r.y + r.h / 2, to[1], lift), s = lp(1, to[2], lift) * (1 + Math.sin(lift * Math.PI) * 0.06), rot = lp(0, to[3], lift) + Math.sin(t * 1.3) * 0.6 * lift;
    c.save(); c.translate(cx, cy); c.rotate(rot * D); c.scale(s, s);
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 20 + 30 * lift; c.shadowOffsetY = 10 + 26 * lift;
    JN.sheet(c, -r.w / 2, -r.h / 2, r.w, r.h, { seed: o.seed || 11, shadow: 0, fold: false, torn: true, content: (cc, w, h) => draw && draw(cc, w, h) });
    c.restore();
  };
  function scissors(c, x, y, t) { c.save(); c.translate(x, y); c.rotate(Math.sin(t * 20) * 0.15); const op = 0.25 + 0.2 * Math.sin(t * 22); for (const sd of [-1, 1]) { c.save(); c.rotate(sd * op); c.beginPath(); c.moveTo(0, 0); c.lineTo(-56, sd * 6); c.lineTo(0, sd * 4); c.closePath(); c.fillStyle = '#b8b8b8'; c.fill(); c.strokeStyle = pal.ink; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(16, sd * 10, 14, 10, 0, 0, TAU); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke(); c.restore(); } c.restore(); }

  // ═════════════ camera + transitions ═════════════
  JN.cam = (c, t, keys, fn) => {
    let cx = 540, cy = 960, z = 1;
    if (keys && keys.length) {
      [, cx, cy, z] = keys[0];
      for (let i = 1; i < keys.length; i++) { const [kt, kx, ky, kz, kd] = keys[i]; if (t < kt) break; const u = eio((t - kt) / (kd || 0.9)); cx = lp(cx, kx, u); cy = lp(cy, ky, u); z = lp(z, kz, u); }
    }
    cx += Math.sin(t * 0.37) * 6; cy += Math.cos(t * 0.29) * 5; z *= 1 + 0.004 * Math.sin(t * 0.5);
    c.save(); c.translate(540, 960); c.scale(z, z); c.translate(-cx, -cy); fn(); c.restore();
  };
  JN.shake = (t, times = [], amp = 8) => { let dx = 0, dy = 0; for (const tt of times) { dx += ring(t - tt, 12, 10) * amp; dy += ring(t - tt - 0.015, 14, 10) * amp; } return [dx, dy]; };
  const SN = {};
  JN.snap = (key, fn) => { if (!SN[key]) { const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; fn(cv.getContext('2d')); SN[key] = cv; } return SN[key]; };
  JN.spin = (c, t, t0, draw, o = {}) => {
    const dur = o.dur || 0.9, u = (t - t0) / dur; if (u >= 1) return false;
    const img = JN.snap(o.key || ('spin' + t0.toFixed(3)), draw);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0d0b09'; c.fillRect(0, 0, 1080, 1920);
    const g = c.createRadialGradient(540, 960, 50, 540, 960, 1100); g.addColorStop(0, 'rgba(90,70,40,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    if (u > 0) {
      const e = 1 - Math.pow(1 - cl(u), 3), s = lp(0.04, 1, e), rot = (1 - e) * TAU * (o.turns || 2);
      c.translate(540, 960); c.rotate(rot); c.scale(s, s); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 50; c.drawImage(img, -540, -960);
    }
    c.restore(); return true;
  };
  JN.turn = (c, t, t0, draw, o = {}) => {
    const dur = o.dur || 0.6, u = (t - t0) / dur; if (u >= 1) return false;
    const img = JN.snap(o.key || ('turn' + t0.toFixed(3)), draw);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (u <= 0) { c.drawImage(img, 0, 0); c.restore(); return true; }
    const e = eio(u), fx = lp(1080, -320, e), sl = 220 * Math.sin(e * Math.PI) + 30, top = fx + sl, bot = fx - sl;
    c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(top, 0); c.lineTo(bot, 1920); c.lineTo(0, 1920); c.closePath(); c.clip(); c.drawImage(img, 0, 0); c.restore();
    c.save(); c.beginPath(); c.moveTo(top, 0); c.lineTo(1080, 0); c.lineTo(1080, 1920); c.lineTo(bot, 1920); c.closePath(); c.clip(); const gn = c.createLinearGradient(fx, 0, fx + 260, 0); gn.addColorStop(0, 'rgba(0,0,0,0.45)'); gn.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gn; c.fillRect(fx - sl, 0, 300 + sl * 2, 1920); c.restore();
    const fw = (1080 - fx) * (0.5 + 0.5 * e);
    c.save(); c.beginPath(); c.moveTo(top, 0); c.lineTo(top - fw, 0); c.lineTo(bot - fw, 1920); c.lineTo(bot, 1920); c.closePath(); c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 40; c.shadowOffsetX = -24; c.fillStyle = pal.paperD; c.fill(); c.shadowColor = 'transparent'; c.clip();
    c.globalAlpha = 0.14; c.translate(top + bot, 0); c.scale(-1, 1); c.drawImage(img, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    const gb = c.createLinearGradient(fx - fw, 0, fx, 0); gb.addColorStop(0, 'rgba(255,250,235,0)'); gb.addColorStop(0.75, 'rgba(255,250,235,0.3)'); gb.addColorStop(1, 'rgba(60,40,10,0.25)'); c.fillStyle = gb; c.fillRect(fx - fw - sl, 0, fw + sl * 2, 1920);
    c.restore(); c.restore(); return true;
  };

  // ═════════════ captions: a pasted paper slip ═════════════
  JN.capEm = JN.capEm || {}; JN.capNoEm = JN.capNoEm || {}; JN.capBreak = JN.capBreak || {};
  const CAPS = JN.capStyle = { y: 1400, size: 62, maxW: 900, lead: 0.28, maxWords: 7 };
  let PHR = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const capW = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []).concat(JN.cuts || []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) { if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || JN.capBreak[i] || cur.length >= CAPS.maxWords) { groups.push(cur); cur = []; } } cur.push(i); }
    if (cur.length) groups.push(cur);
    for (let k = 1; k < groups.length; k++) if (groups[k].length === 1 && groups[k - 1].length > 3 && seg(groups[k][0]) === seg(groups[k - 1][0]) && !/[.,!?;:…—]["'”’)]*$/.test(ws[groups[k - 1][groups[k - 1].length - 1]].w)) groups[k].unshift(groups[k - 1].pop());
    const out = groups.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0; let em = ix.filter(i => JN.capEm[i]);
      if (!em.length && !JN.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], seg: sg, show: Math.max(segStart, ws[i0].s - CAPS.lead), em };
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = CAPS.size; const fnt = (i, s) => JN.font(s, p.em.includes(i) ? 900 : 800, 'Playfair Display', p.em.includes(i));
      const wdOf = s => p.ix.map(i => { MC.font = fnt(i, s); return MC.measureText(capW(ws[i].w)).width; });
      MC.font = fnt(-1, fs); const sp = MC.measureText(' ').width + fs * 0.08;
      const wd = wdOf(fs), tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines; if (tot <= CAPS.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + wd[p.ix.indexOf(i)], 0) + sp * (L.length - 1)), mx = Math.max(...lw);
      if (mx > CAPS.maxW) fs = Math.floor(fs * CAPS.maxW / mx);
      p.fs = fs; p.lines = lines; p.fnt = fnt;
    });
    return out;
  }
  JN.phrases = () => (PHR || (PHR = buildPhrases()));
  JN.capHide = JN.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  JN.captions = (c, t) => {
    if (JN.capHide(t)) return;
    const ph = JN.phrases(), ws = WORDS, p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.font = p.fnt(-1, fs); const sp = c.measureText(' ').width + fs * 0.08, lh = fs * 1.16;
    const wdt = i => { c.font = p.fnt(i, fs); return c.measureText(capW(ws[i].w)).width; };
    const lw = p.lines.map(L => L.reduce((a, i) => a + wdt(i), 0) + sp * (L.length - 1));
    // the slip grows with the words already printed (eased), one line at a time
    const vis = p.lines.map(L => { let acc = 0, v = 0; L.forEach((i, k) => { const ww = wdt(i) + (k ? sp : 0), ta = Math.max(p.show, ws[i].s - CAPS.lead), u = ta <= 0.001 ? 1 : eio((t - ta) / 0.14); if (u > 0) v = acc + ww * u; acc += ww; }); return v; });
    const nl = Math.max(1, vis.filter(v => v > 0).length);
    const bw = Math.max(fs * 2.2, ...vis) + fs * 1.1, bh = nl * lh + fs * 0.7;
    const lt = t - p.show, inP = p.show <= 0.001 ? 1 : eio(lt / 0.16), outP = cl((t - (p.end - 0.1)) / 0.1);
    const y = CAPS.y, rot = (p.n % 2 ? 0.8 : -0.8);
    c.translate(540, y + bh / 2); c.rotate(rot * D); c.scale(1, inP * (1 - outP * 0.3)); c.globalAlpha = 1 - outP;
    JN.sheet(c, -bw / 2, -bh / 2, bw, bh, { seed: 40 + p.n, shadow: 0.45, fold: false, torn: true, tone: -0.2 });
    c.fillStyle = pal.ink; c.fillRect(-bw / 2 + 14, -bh / 2 + 12, bw - 28, 3); c.fillRect(-bw / 2 + 14, bh / 2 - 15, bw - 28, 3);
    c.textBaseline = 'middle';
    p.lines.forEach((L, li) => {
      if (li >= nl) return;
      let xx = -vis[li] / 2; const yy = -bh / 2 + fs * 0.35 + lh * li + lh / 2;
      L.forEach(i => {
        const w = capW(ws[i].w), wd = wdt(i), ta = Math.max(p.show, ws[i].s - CAPS.lead), dt = t - ta;
        if (dt >= 0) {
          const em = p.em.includes(i), q = ta <= 0.001 ? 1 : cl(dt / 0.09), s = 1 + (1 - q) * 0.25;
          c.save(); c.translate(xx + wd / 2, yy); c.scale(s, s); c.font = p.fnt(i, fs); c.textAlign = 'center';
          c.globalAlpha = q * 0.3; c.fillStyle = em ? pal.red : pal.ink; c.fillText(w, 1.2, 1); c.globalAlpha = q; c.fillText(w, 0, 0);
          if (em && dt > 0.1) { const u = cl((dt - 0.1) / 0.25); c.globalAlpha = 0.85; c.strokeStyle = pal.red; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-wd / 2, fs * 0.45); c.lineTo(-wd / 2 + wd * u, fs * 0.45 - u * 3); c.stroke(); }
          c.restore();
        }
        xx += wd + sp;
      });
    });
    c.restore();
  };
})();
