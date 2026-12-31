/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ tj_kit.js · format "telejornal" · TV NEWS BROADCAST kit (window.TJ) ═══════════════════════════
// A breaking-news broadcast drawn entirely with code: studio, illustrated anchor at a desk, video wall, graphics windows, maps,
// charts, lower thirds, a scrolling ticker, LIVE / BREAKING badges and a channel bug. A fictional, generic channel: no real
// channel names, logos or people. Every function is a pure function of t (seeded noise only) and draws on K in SCREEN space.
//
// ── HOW A SCENE USES IT ── (the engine's captions, chrome and presenter are off; reel.json "captions": false)
//    SC.x = { noHeadline: () => true, noChrome: true,
//      back(T, K, t) { TJ.shot(K, t, SHOTS, () => { TJ.studio(K, t); TJ.anchorDesk(K, t, { gesture: ... }); TJ.win(K, t, {...}, fn); }); },
//      top(T, K, t)  { TJ.overlay(K, t, { lowers: LOWERS, ticker: true }); } };
//    back() = the camera layer (studio, anchor, windows). top() = the broadcast graphics layer (never moves with the camera).
//
// ── LANGUAGE ── every on-screen label is localised from reel.json "language" (pt / es / en, English fallback).
//    TJ.say(key) → keys: live breaking exclusive now news report update analysis world tech science money health sport weather
//    source today direct developing alert. Override per reel: reel.json "ui": { "tj_live": "AO VIVO" }.  TJ.channel = 'NAME'
//    replaces the channel word next to the logo mark (keep it fictional).
//
// ── CAMERA (shots) ──
//    TJ.shot(K, t, keys, fn)   draws fn under a TV camera. keys = [[t0, 'wide'|'medium'|'close'|'wall'|{x, y, z}], ...]:
//                              hard cuts between shots (like a vision mixer) + a slow push inside each shot + a tiny handheld drift.
//                              TJ.SHOTS holds the named framings (studio coordinates; 'wide' = identity).
//    TJ.punch(t, times, amp)   extra zoom bump on big words (add to a shot: {z: 1.3 + TJ.punch(t, [T1, T2])}).
//
// ── STUDIO ──
//    TJ.studio(K, t, o)        full-frame studio: ceiling rig, giant LED wall, light pillars, LED band, glossy floor with reflection.
//                              o: { wall: 'globe' | 'city' | 'grid' | 'none' | fn(K, x, y, w, h, t), alert: 0..1 (red alert lighting),
//                                   hue: 'blue' | 'red' | 'teal' }
//    TJ.desk(K, x, y, w, t)    the anchor desk (curved front, glowing logo strip, glass top). x, y = centre of the desk's top edge.
//    TJ.anchor(K, x, y, s, st) illustrated news anchor, waist up (x, y = waist centre, ~560 px tall at s = 1).
//        st: { t, look: 'a' (woman, bob, red blazer) | 'b' (man, short hair, navy suit, tie) | 'c' (woman, curls, teal blazer),
//              skin: 'light'|'medium'|'tan'|'deep'|'#hex', hair: '#hex', suit: '#hex', talk (0..1, default: auto from the voice),
//              gesture: 'desk' | 'point' | 'open' | 'paper' | 'mic', gp 0..1 (blend), side: 1 | -1 (point to screen right/left),
//              look: [-1..1, -1..1] (eyes), brow -1..1, smile -1..1, nod (deg) }
//        returns anchors { head: [x, y], hand: [x, y] } in the caller's coords.
//    TJ.anchorDesk(K, t, o)    anchor + desk + hands in the right order at the default spot. o = anchor st + { x, y, s, deskW }.
//    TJ.talk(t)                0..1 mouth opening from the voice (build/words.json).
//
// ── GRAPHICS ──
//    TJ.win(K, t, o, fn)       a broadcast graphics window (over-the-shoulder box / video wall insert / full box).
//        o: { x, y, w, h, t0, t1, label (red tag text), live: true (blinking LIVE corner), from: 'right'|'left'|'up'|'zoom', dark }
//        fn(K, x, y, w, h, lt) draws the content, clipped; lt = t - t0.
//    TJ.field(K, x, y, w, h, t, o)  a field report: street at dusk, reporter with a microphone, place + LIVE labels.
//        o: { place, look, t0 (for the talk start), talk: true|false|fn }
//    TJ.map(K, x, y, w, h, t, o)    stylised generic map (procedural land, grid, graticule).  o: { seed, pins: [{ u, v, t0, label }],
//                                   route: [[u, v], ...] + routeT0, zoom: [[t, u, v, z], ...], region: { u, v, r, t0 }, dark }
//    TJ.bars(K, x, y, w, h, t, t0, data, o)   bar chart, bars rise staggered, values roll.  data [{ label, v, hot }], o: { fmt, max }
//    TJ.lineChart(K, x, y, w, h, t, t0, values, o)  line draws on, pulsing end dot.  o: { min, max, label, fmt }
//    TJ.number(K, str, x, y, size, p, o)       count-up of every number inside str (p 0..1), Anton.  o: { color, align, glow }
//    TJ.icon(K, name, x, y, s, col, t)         chip robot phone rocket money chart alert globe lock bolt game car heart cloud
//                                              search user building satellite clock fire  (~100 px at s = 1, centred)
//    TJ.iconTile(K, name, x, y, s, t, o)       an icon on a glossy rounded tile with a glow (o: { col, tile, label }).
//    TJ.full(K, t, o, fn)      full-screen infographic (the "graphic" shot): animated background + title bar; fn(K, x, y, w, h).
//        o: { t0, t1, title, tag }
//    TJ.quote(K, t, o)         quote card: big quotation marks, text revealed line by line, attribution.  o: { t0, x, y, w, text, who }
//
// ── BROADCAST LAYER (top) ──
//    TJ.overlay(K, t, o)       bug + captions + lower thirds + ticker in one call. o: { lowers: [...], ticker: true|{...}, captions: true,
//                              bug: true, breaking: [t0, t1, text] }
//    TJ.bug(K, t, o)           channel logo top-left, LIVE pill + clock top-right.  o: { live: true, clock: [20, 58] }
//    TJ.logo(K, x, y, s, t)    the fictional channel mark (orb + swoosh) + channel word.  TJ.mark(K, x, y, r, t) the mark alone.
//    TJ.lower(K, t, o)         animated lower third. o: { t0, t1, tag (text or a say() key), title, sub, y (1150), col }
//    TJ.ticker(K, t, o)        scrolling news crawl. o: { y (1352), items: [strings] (default: the reel's own sentences), speed, label }
//    TJ.badge(K, kind, x, y, s, t, o)  'live' | 'breaking' | 'exclusive' | any text: pill with a blinking dot.
//    TJ.breaking(K, t, t0, t1, o)      big BREAKING slab that slams across the frame (hook). o: { text, sub, y }
//    TJ.captions(K, t, o)      closed-caption box (screen y 262): Inter 800 white on navy glass, key word yellow, word by word.
//        Overrides: TJ.capEm = { wordIdx: true }, TJ.capNoEm = { firstIdx: true }, TJ.capBreak = { wordIdx: true },
//        TJ.capOff = [[t0, t1], ...] (silence captions while a graphic says the words), TJ.capStyle = { y, size, maxW, maxWords }
//    TJ.sting(K, t, t0, o)     transition: angled red / white / navy bands sweep across, the mark spins in; cut under it at t0.
//                              Covers t0 - 0.28 → t0 + 0.32. Call it in top() of BOTH scenes (or of a wrapper).
//    TJ.flash(K, t, t0, a)     white camera flash.   TJ.scan(K, t, a) TV scanlines + vignette (subtle; part of overlay()).
//
// ── PALETTE ── TJ.C: navy '#061232', blue '#1747d6', cyan '#3cc8ff', red '#e3192b', gold '#ffc531', white '#f5f8ff'.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const TJ = window.TJ = {};
  const D = Math.PI / 180, TAU = Math.PI * 2, WW = 1080, HH = 1920;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const oe = x => { x = cl(x); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); };
  const io = x => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const ob = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  const spr = (dt, f = 2.4, z = 0.42) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const rg = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const winA = (t, t0, t1, a = 0.25, b = 0.25) => t1 == null ? cl((t - t0) / a) : Math.min(cl((t - t0) / a), cl((t1 - t) / b));
  TJ.u = { cl, lp, sm, oc, oe, io, ob, hs, nz, spr, rg, win: winA };

  const C = TJ.C = { navy: '#061232', navy2: '#0b1f4d', ink: '#040a1e', blue: '#1747d6', blue2: '#2a66ff', cyan: '#3cc8ff', red: '#e3192b', redD: '#a80f1d',
    gold: '#ffc531', white: '#f5f8ff', grey: '#9fb0d4', glass: 'rgba(6,16,44,0.86)' };

  // ── colour helpers ──
  const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const rgb = a => `rgb(${a.map(v => Math.round(cl(v, 0, 255))).join(',')})`;
  const shade = (c, k) => { const a = hex(c); return rgb(k < 1 ? a.map(v => v * k) : a.map(v => v + (255 - v) * (k - 1))); };
  const alpha = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
  TJ.shade = shade; TJ.alpha = alpha;

  // ── fonts ──
  const FONTS = ['400 100px Anton', '800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', '600 100px "Barlow Condensed"', '800 100px Inter', '700 100px Inter', '600 100px Inter', '700 100px "JetBrains Mono"'];
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__tj) {
      const wrapped = function (k, src) {
        if (k === '__tjfonts') return Promise.all(FONTS.map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__tj = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__tjfonts')) ASSETS.push(['__tjfonts', '']);
  } catch (e) { console.warn('tj_kit fonts: ' + e.message); }
  const FF = { anton: 'Anton, Fallback, sans-serif', barlow: '"Barlow Condensed", Fallback, sans-serif', inter: 'Inter, Fallback, sans-serif', mono: '"JetBrains Mono", Fallback, monospace' };
  TJ.F = FF;
  const font = (size, w = 800, fam = 'inter') => `${w} ${size}px ${FF[fam] || fam}`;
  TJ.font = font;
  const txt = (K, s, x, y, size, col, o = {}) => {
    K.save(); K.font = font(size, o.w ?? 800, o.fam || 'inter'); K.fillStyle = col; K.textAlign = o.align || 'left'; K.textBaseline = o.base || 'alphabetic';
    if (o.ls) K.letterSpacing = o.ls + 'px';
    if (o.shadow) { K.shadowColor = o.shadow; K.shadowBlur = o.blur ?? 12; K.shadowOffsetY = o.sy ?? 3; }
    K.fillText(s, x, y); K.restore();
  };
  const tw = (K, s, size, w = 800, fam = 'inter', ls = 0) => { K.save(); K.font = font(size, w, fam); if (ls) K.letterSpacing = ls + 'px'; const m = K.measureText(s).width; K.restore(); return m; };
  TJ.text = txt; TJ.measure = tw;
  const fit = (K, s, size, maxW, w, fam, ls) => { let z = size; while (z > 20 && tw(K, s, z, w, fam, ls) > maxW) z -= 2; return z; };
  TJ.fit = fit;

  // ── geometry ──
  const rr = (K, x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); K.beginPath(); K.moveTo(x + r, y); K.arcTo(x + w, y, x + w, y + h, r); K.arcTo(x + w, y + h, x, y + h, r); K.arcTo(x, y + h, x, y, r); K.arcTo(x, y, x + w, y, r); K.closePath(); };
  const fillRR = (K, x, y, w, h, r, f) => { rr(K, x, y, w, h, r); K.fillStyle = f; K.fill(); };
  const para = (K, x, y, w, h, sk) => { K.beginPath(); K.moveTo(x + sk, y); K.lineTo(x + w + sk, y); K.lineTo(x + w - sk, y + h); K.lineTo(x - sk, y + h); K.closePath(); };
  const vg = (K, y0, y1, stops) => { const g = K.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  const hg = (K, x0, x1, stops) => { const g = K.createLinearGradient(x0, 0, x1, 0); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  const glow = (K, x, y, r, col, a = 1) => { const g = K.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(col, a)); g.addColorStop(1, alpha(col, 0)); K.fillStyle = g; K.fillRect(x - r, y - r, r * 2, r * 2); };
  TJ.g = { rr, fillRR, para, vg, hg, glow };

  // ── language ──
  const TX = {
    pt: { live: 'AO VIVO', breaking: 'URGENTE', exclusive: 'EXCLUSIVO', now: 'AGORA', news: 'NOTÍCIAS', report: 'REPORTAGEM', update: 'ATUALIZAÇÃO', analysis: 'ANÁLISE',
      world: 'MUNDO', tech: 'TECNOLOGIA', science: 'CIÊNCIA', money: 'ECONOMIA', health: 'SAÚDE', sport: 'ESPORTE', weather: 'TEMPO', source: 'FONTE', today: 'HOJE',
      direct: 'DIRETO DE', developing: 'EM DESENVOLVIMENTO', alert: 'ALERTA' },
    es: { live: 'EN VIVO', breaking: 'ÚLTIMO MOMENTO', exclusive: 'EXCLUSIVO', now: 'AHORA', news: 'NOTICIAS', report: 'REPORTAJE', update: 'ACTUALIZACIÓN', analysis: 'ANÁLISIS',
      world: 'MUNDO', tech: 'TECNOLOGÍA', science: 'CIENCIA', money: 'ECONOMÍA', health: 'SALUD', sport: 'DEPORTES', weather: 'CLIMA', source: 'FUENTE', today: 'HOY',
      direct: 'DESDE', developing: 'EN DESARROLLO', alert: 'ALERTA' },
    en: { live: 'LIVE', breaking: 'BREAKING', exclusive: 'EXCLUSIVE', now: 'NOW', news: 'NEWS', report: 'REPORT', update: 'UPDATE', analysis: 'ANALYSIS',
      world: 'WORLD', tech: 'TECH', science: 'SCIENCE', money: 'ECONOMY', health: 'HEALTH', sport: 'SPORTS', weather: 'WEATHER', source: 'SOURCE', today: 'TODAY',
      direct: 'LIVE FROM', developing: 'DEVELOPING', alert: 'ALERT' },
  };
  const lang = () => { try { return typeof reelLang === 'function' ? reelLang() : 'en'; } catch (e) { return 'en'; } };
  TJ.say = k => { const ui = (typeof REEL !== 'undefined' && REEL && REEL.ui) || {}; if (ui['tj_' + k]) return ui['tj_' + k]; const L = TX[lang()] || TX.en; return L[k] || TX.en[k] || k; };
  TJ.channel = null;
  const upper = s => String(s).toLocaleUpperCase(lang());
  TJ.upper = upper;

  // ── words ──
  const WS = () => (typeof WORDS !== 'undefined' && WORDS) || [];
  const clean = w => String(w).replace(/^["“(¿¡]+|[.,;:?!"”)…]+$/g, '');
  TJ.words = (i0, i1) => WS().slice(Math.max(0, i0), i1 + 1).map(w => clean(w.w)).join(' ');
  TJ.talk = t => {
    const ws = WS(); let v = 0;
    for (let i = 0; i < ws.length; i++) {
      const w = ws[i]; if (w.s > t + 0.05) break; if (w.e < t - 0.05) continue;
      const d = Math.max(0.08, w.e - w.s), n = Math.max(1, Math.round(clean(w.w).length / 2.7)), u = (t - w.s) / d;
      if (u >= 0 && u <= 1) v = Math.max(v, 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * n * u)));
    }
    return v;
  };

  // ═════════════ camera ═════════════
  TJ.SHOTS = { wide: { x: 540, y: 960, z: 1 }, medium: { x: 540, y: 980, z: 1.32 }, close: { x: 540, y: 820, z: 1.85 }, wall: { x: 540, y: 700, z: 1.28 },
    left: { x: 400, y: 900, z: 1.3 }, right: { x: 680, y: 900, z: 1.3 } };
  TJ.punch = (t, times, amp = 0.05) => { let z = 0; for (const T0 of times || []) { const d = t - T0; if (d >= 0 && d < 1.2) z += amp * Math.sin(Math.min(1, d / 0.12) * Math.PI / 2) * Math.exp(-d * 4.5); } return z; };
  TJ.camAt = (t, keys) => {
    let k = keys && keys.length ? keys[0] : [0, 'wide'], kn = null;
    for (let i = 0; i < (keys || []).length; i++) if (t >= keys[i][0]) { k = keys[i]; kn = keys[i + 1] || null; }
    const s = typeof k[1] === 'string' ? TJ.SHOTS[k[1]] || TJ.SHOTS.wide : Object.assign({}, TJ.SHOTS.wide, k[1]);
    const dur = kn ? kn[0] - k[0] : 6, u = cl((t - k[0]) / Math.max(0.5, dur));
    const push = s.push ?? 0.035;
    return { x: s.x + nz(t * 0.37 + 3) * 3, y: s.y + nz(t * 0.31 + 9) * 3, z: s.z * (1 + push * sm(u)) + (s.punch ? TJ.punch(t, s.punch) : 0), r: nz(t * 0.21) * 0.0015 };
  };
  TJ.shot = (K, t, keys, fn) => {
    const c = TJ.camAt(t, keys);
    K.save(); K.translate(WW / 2, HH / 2); K.rotate(c.r); K.scale(c.z, c.z); K.translate(-c.x, -c.y);
    try { fn(c); } finally { K.restore(); }
  };

  // ═════════════ studio ═════════════
  let _rig = null;
  function rigTex() {
    if (_rig) return _rig;
    _rig = document.createElement('canvas'); _rig.width = WW; _rig.height = 360; const c = _rig.getContext('2d');
    c.strokeStyle = 'rgba(120,150,210,0.35)'; c.lineWidth = 4;
    for (const y of [70, 150]) { c.beginPath(); c.moveTo(0, y); c.lineTo(WW, y); c.stroke(); }
    c.lineWidth = 2; for (let x = 0; x < WW; x += 40) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x + 40, 150); c.moveTo(x + 40, 70); c.lineTo(x, 150); c.stroke(); }
    return _rig;
  }
  const WALL = { x: 40, y: 250, w: 1000, h: 820 };
  TJ.WALL = WALL;
  TJ.studio = (K, t, o = {}) => {
    const al = cl(o.alert || 0), hue = o.hue || 'blue';
    const base = hue === 'red' ? ['#1a0408', '#3d0a14', '#14040a'] : hue === 'teal' ? ['#02141a', '#063845', '#021219'] : ['#030a1f', '#0b1f4d', '#040c26'];
    K.fillStyle = vg(K, 0, HH, [[0, base[0]], [0.42, base[1]], [0.7, base[2]], [1, '#01040d']]); K.fillRect(0, 0, WW, HH);
    if (al > 0) { K.save(); K.globalAlpha = al * (0.55 + 0.25 * Math.sin(t * 7)); K.fillStyle = vg(K, 0, HH, [[0, '#5a0612'], [0.5, '#2a020a'], [1, '#000']]); K.fillRect(0, 0, WW, HH); K.restore(); }
    // ceiling rig + spotlights
    K.save(); K.globalAlpha = 0.9; K.drawImage(rigTex(), 0, 0); K.restore();
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 180, fl = 0.75 + 0.25 * nz(t * 0.8 + i * 3);
      K.save(); K.globalCompositeOperation = 'lighter';
      const g = K.createLinearGradient(x, 150, x + (i - 2.5) * 30, 900); g.addColorStop(0, `rgba(140,190,255,${0.16 * fl})`); g.addColorStop(1, 'rgba(140,190,255,0)');
      K.fillStyle = g; K.beginPath(); K.moveTo(x - 16, 160); K.lineTo(x + 16, 160); K.lineTo(x + 130 + (i - 2.5) * 40, 950); K.lineTo(x - 130 + (i - 2.5) * 40, 950); K.closePath(); K.fill();
      glow(K, x, 160, 46, '#bfe0ff', 0.9 * fl); K.restore();
      fillRR(K, x - 22, 140, 44, 26, 8, '#0d1430');
    }
    // LED wall frame
    const { x, y, w, h } = WALL;
    K.save(); K.shadowColor = alpha(al > 0.5 ? '#ff2a3a' : C.cyan, 0.45); K.shadowBlur = 60; fillRR(K, x - 10, y - 10, w + 20, h + 20, 22, '#0a1330'); K.restore();
    K.save(); rr(K, x, y, w, h, 14); K.clip();
    const wb = al > 0.5 ? ['#3a0610', '#7a0c1c', '#24030a'] : ['#08215e', '#0f3fae', '#061740'];
    K.fillStyle = vg(K, y, y + h, [[0, wb[0]], [0.55, wb[1]], [1, wb[2]]]); K.fillRect(x, y, w, h);
    const wall = o.wall ?? 'globe';
    if (typeof wall === 'function') wall(K, x, y, w, h, t);
    else if (wall === 'globe') wallGlobe(K, x, y, w, h, t, al);
    else if (wall === 'city') wallCity(K, x, y, w, h, t, al);
    else if (wall === 'grid') wallGrid(K, x, y, w, h, t, al);
    // scan sweep + tile seams + pixel mesh
    const sw = ((t * 0.22) % 1.6) - 0.3;
    K.save(); K.globalCompositeOperation = 'lighter'; K.fillStyle = hg(K, x + sw * w - 220, x + sw * w + 220, [[0, 'rgba(160,220,255,0)'], [0.5, 'rgba(160,220,255,0.13)'], [1, 'rgba(160,220,255,0)']]);
    K.translate(x + sw * w, y + h / 2); K.rotate(0.35); K.fillRect(-220, -h, 440, h * 2); K.restore();
    K.strokeStyle = 'rgba(0,0,0,0.35)'; K.lineWidth = 3;
    for (let i = 1; i < 4; i++) { K.beginPath(); K.moveTo(x + w * i / 4, y); K.lineTo(x + w * i / 4, y + h); K.stroke(); }
    for (let j = 1; j < 4; j++) { K.beginPath(); K.moveTo(x, y + h * j / 4); K.lineTo(x + w, y + h * j / 4); K.stroke(); }
    K.fillStyle = 'rgba(0,0,0,0.18)'; for (let yy = y; yy < y + h; yy += 6) K.fillRect(x, yy, w, 2);
    K.restore();
    // light pillars
    for (const px of [10, 1050]) {
      const pa = 0.65 + 0.35 * Math.sin(t * 1.6 + px);
      K.fillStyle = vg(K, 220, 1180, [[0, alpha(al > 0.5 ? '#ff4050' : C.cyan, 0)], [0.5, alpha(al > 0.5 ? '#ff4050' : C.cyan, 0.75 * pa)], [1, alpha(C.cyan, 0)]]);
      K.fillRect(px, 220, 20, 960);
    }
    // LED band under the wall: running dashes
    const by = 1092;
    K.fillStyle = '#050b20'; K.fillRect(0, by, WW, 34);
    K.save(); K.beginPath(); K.rect(0, by + 6, WW, 22); K.clip();
    const off = (t * 220) % 120;
    for (let xx = -120; xx < WW + 120; xx += 120) { K.fillStyle = al > 0.5 ? '#ff2a3a' : C.red; para(K, xx + off, by + 8, 56, 18, 8); K.fill(); K.fillStyle = 'rgba(255,255,255,0.85)'; para(K, xx + off + 66, by + 8, 20, 18, 8); K.fill(); }
    K.restore();
    // floor: glossy with a faded reflection of the wall + perspective lines
    const fy = 1126;
    K.fillStyle = vg(K, fy, HH, [[0, '#0a1a44'], [0.35, '#050d28'], [1, '#01030a']]); K.fillRect(0, fy, WW, HH - fy);
    K.save(); K.beginPath(); K.rect(0, fy, WW, 520); K.clip(); K.globalAlpha = 0.16; K.translate(0, fy * 2 + 4); K.scale(1, -1);
    K.fillStyle = vg(K, y, y + h, [[0, wb[0]], [1, wb[1]]]); K.fillRect(x, fy - 420, w, 420); K.restore();
    K.strokeStyle = 'rgba(90,140,255,0.18)'; K.lineWidth = 2;
    for (let i = -8; i <= 8; i++) { K.beginPath(); K.moveTo(540 + i * 40, fy); K.lineTo(540 + i * 260, HH); K.stroke(); }
    for (let j = 0; j < 7; j++) { const yy = fy + Math.pow(j / 7, 1.8) * (HH - fy); K.beginPath(); K.moveTo(0, yy); K.lineTo(WW, yy); K.stroke(); }
    // bokeh
    K.save(); K.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) { const bx = (hs(i * 3.1) * 1180 + t * (8 + hs(i) * 14)) % 1180 - 50, byy = 300 + hs(i * 7.7) * 900, r = 20 + hs(i * 5.3) * 46; glow(K, bx, byy, r, hs(i) > 0.7 ? '#ff5a6a' : '#7fc8ff', 0.1 + 0.08 * Math.sin(t + i)); }
    K.restore();
  };
  function wallGlobe(K, x, y, w, h, t, al) {
    const cx = x + w / 2, cy = y + h * 0.47, R = Math.min(w, h) * 0.4, rot = t * 0.35;
    glow(K, cx, cy, R * 1.5, al > 0.5 ? '#ff3040' : '#3cc8ff', 0.35);
    K.save(); K.beginPath(); K.arc(cx, cy, R, 0, TAU); K.fillStyle = al > 0.5 ? 'rgba(80,0,10,0.55)' : 'rgba(4,30,90,0.6)'; K.fill();
    K.strokeStyle = 'rgba(150,220,255,0.55)'; K.lineWidth = 3; K.stroke(); K.clip();
    K.lineWidth = 2; K.strokeStyle = 'rgba(150,220,255,0.35)';
    for (let i = 0; i < 12; i++) { const a = rot + i * Math.PI / 12, rx = Math.abs(Math.cos(a)) * R; K.beginPath(); K.ellipse(cx, cy, Math.max(0.5, rx), R, 0, 0, TAU); K.stroke(); }
    for (let j = -3; j <= 3; j++) { const yy = cy + j * R / 4, rx = Math.sqrt(Math.max(0, R * R - (yy - cy) * (yy - cy))); K.beginPath(); K.ellipse(cx, yy, rx, rx * 0.12, 0, 0, TAU); K.stroke(); }
    // land dots on the sphere
    for (let i = 0; i < 260; i++) {
      const lat = (hs(i * 1.7) - 0.5) * 2.6, lon = hs(i * 9.3) * TAU, land = nz(lat * 2.1 + Math.cos(lon) * 1.7 + 4) + nz(Math.sin(lon) * 2.3 + lat + 11) * 0.7;
      if (land < 0.15) continue;
      const L = lon + rot, zc = Math.cos(lat) * Math.cos(L); if (zc < 0) continue;
      const px = cx + R * Math.cos(lat) * Math.sin(L), py = cy - R * Math.sin(lat);
      K.fillStyle = `rgba(190,235,255,${0.35 + 0.6 * zc})`; K.beginPath(); K.arc(px, py, 3.5 + zc * 2.5, 0, TAU); K.fill();
    }
    K.restore();
    // orbit ring + satellites
    K.save(); K.translate(cx, cy); K.rotate(-0.35); K.strokeStyle = 'rgba(255,255,255,0.35)'; K.lineWidth = 3; K.beginPath(); K.ellipse(0, 0, R * 1.32, R * 0.32, 0, 0, TAU); K.stroke();
    for (let k = 0; k < 3; k++) { const a = t * 0.8 + k * TAU / 3; K.fillStyle = k ? '#ffffff' : C.red; K.beginPath(); K.arc(Math.cos(a) * R * 1.32, Math.sin(a) * R * 0.32, 8, 0, TAU); K.fill(); }
    K.restore();
  }
  function wallCity(K, x, y, w, h, t, al) {
    K.fillStyle = vg(K, y, y + h, [[0, al > 0.5 ? '#30040c' : '#0a1450'], [0.6, al > 0.5 ? '#8a1020' : '#3a2a8a'], [1, al > 0.5 ? '#ff5a3a' : '#e0567a']]); K.fillRect(x, y, w, h);
    glow(K, x + w * 0.7, y + h * 0.62, 160, '#ffd08a', 0.5);
    for (let layer = 0; layer < 3; layer++) {
      const base = y + h * (0.62 + layer * 0.13), col = ['#1a1f5a', '#10143e', '#070a24'][layer];
      let xx = x - 20, k = layer * 50;
      while (xx < x + w) {
        const bw = 50 + hs(k * 1.3) * 90, bh = 80 + hs(k * 2.1) * (260 - layer * 40);
        K.fillStyle = col; K.fillRect(xx, base - bh, bw, bh + 400);
        if (layer > 0) for (let wy = base - bh + 16; wy < base - 10; wy += 22) for (let wx = xx + 10; wx < xx + bw - 12; wx += 18) {
          const on = hs(k * 7 + wx * 0.3 + wy * 0.11 + Math.floor(t * 0.5 + hs(wx) * 4) * 0.37) > 0.55;
          if (on) { K.fillStyle = layer === 2 ? 'rgba(255,214,140,0.9)' : 'rgba(255,214,140,0.55)'; K.fillRect(wx, wy, 8, 11); }
        }
        xx += bw + 6; k++;
      }
    }
  }
  function wallGrid(K, x, y, w, h, t, al) {
    K.save(); K.globalAlpha = 0.5; K.strokeStyle = al > 0.5 ? '#ff5a6a' : '#5ad2ff'; K.lineWidth = 2;
    const o = (t * 40) % 60;
    for (let i = -20; i < 40; i++) { K.beginPath(); K.moveTo(x + i * 60 + o, y); K.lineTo(x + i * 60 + o - h * 0.6, y + h); K.stroke(); }
    K.restore();
    for (let i = 0; i < 18; i++) { const bx = x + 60 + (i % 6) * 160, byy = y + 120 + Math.floor(i / 6) * 220, a = 0.25 + 0.25 * Math.sin(t * 2 + i); fillRR(K, bx, byy, 120, 140, 12, `rgba(120,200,255,${a * 0.35})`); }
  }

  // ═════════════ anchor + desk ═════════════
  const SKIN = { light: ['#f3c9a6', '#dfa784'], medium: ['#dca27b', '#c2845e'], tan: ['#b97b56', '#9c6243'], deep: ['#7b4b33', '#5f3826'] };
  const LOOKS = {
    a: { fem: 1, hair: '#3a2219', hairHi: '#5e3a2a', suit: '#c81d2c', suitD: '#8f1220', shirt: '#f7f1ea', tie: null, skin: 'light', style: 'bob', earring: '#ffc531' },
    b: { fem: 0, hair: '#1f1a17', hairHi: '#3b302a', suit: '#16285e', suitD: '#0d1a40', shirt: '#eef3fb', tie: '#c81d2c', skin: 'medium', style: 'short' },
    c: { fem: 1, hair: '#1a1210', hairHi: '#3a2a22', suit: '#0f7f86', suitD: '#095a60', shirt: '#fff4e6', tie: null, skin: 'deep', style: 'curls', earring: '#f5f8ff' },
  };
  TJ.LOOKS = LOOKS;
  function skinOf(L, st) { const s = st.skin || L.skin; if (SKIN[s]) return SKIN[s]; if (/^#/.test(s)) return [s, shade(s, 0.82)]; return SKIN.light; }
  function blinkAt(t, seed) { const k = Math.floor((t + seed) / 3.3), bt = k * 3.3 + hs(k * 1.7 + seed) * 2.2 - seed; const d = Math.abs(t - bt); return d < 0.09 ? 1 - d / 0.09 : 0; }
  function limb(K, pts, w, col) { K.save(); K.strokeStyle = col; K.lineWidth = w; K.lineCap = 'round'; K.lineJoin = 'round'; K.beginPath(); K.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) K.lineTo(pts[i][0], pts[i][1]); K.stroke(); K.restore(); }
  function hand(K, x, y, r, ang, sk, kind) {
    K.save(); K.translate(x, y); K.rotate(ang);
    K.fillStyle = sk[0];
    if (kind === 'point') { fillRR(K, -r * 0.9, -r * 0.8, r * 1.7, r * 1.6, r * 0.7, sk[0]); fillRR(K, r * 0.4, -r * 0.62, r * 1.9, r * 0.5, r * 0.25, sk[0]); fillRR(K, -r * 0.6, -r * 1.05, r * 1.1, r * 0.5, r * 0.25, sk[1]); }
    else if (kind === 'open') { K.beginPath(); K.ellipse(0, 0, r * 1.1, r * 0.85, 0, 0, TAU); K.fill(); for (let i = 0; i < 4; i++) fillRR(K, r * 0.5, -r * 0.75 + i * r * 0.42, r * 1.2, r * 0.36, r * 0.18, i % 2 ? sk[1] : sk[0]); fillRR(K, -r * 0.4, -r * 1.25, r * 0.4, r * 0.9, r * 0.2, sk[0]); }
    else { K.beginPath(); K.ellipse(0, 0, r * 1.05, r * 0.8, 0, 0, TAU); K.fill(); K.fillStyle = sk[1]; K.beginPath(); K.ellipse(r * 0.35, r * 0.2, r * 0.55, r * 0.35, 0, 0, TAU); K.fill(); }
    K.restore();
  }
  TJ.anchor = (K, x, y, s, st = {}) => {
    const L = Object.assign({}, LOOKS[st.look || 'a'] || LOOKS.a, st.hair ? { hair: st.hair, hairHi: shade(st.hair, 1.25) } : {}, st.suit ? { suit: st.suit, suitD: shade(st.suit, 0.7) } : {});
    const t = st.t ?? 0, sk = skinOf(L, st), seed = (st.look || 'a').charCodeAt(0) * 0.37;
    const talk = st.talk ?? TJ.talk(t);
    const g = st.gesture || 'desk', gp = st.gp ?? 1, side = st.side ?? 1;
    const breathe = Math.sin(t * 1.7 + seed) * 2.2;
    const nod = (st.nod ?? 0) + talk * 2.2 * Math.sin(t * 5.3) + nz(t * 0.6 + seed) * 2.5;
    const out = {};
    K.save(); K.translate(x, y); K.scale(s, s);
    const by = breathe;
    // back hair
    const hx = 0, hy = -392 + by;
    if (L.style === 'bob') { K.fillStyle = L.hair; K.beginPath(); K.moveTo(-116, hy - 40); K.bezierCurveTo(-138, hy + 40, -140, hy + 120, -122, hy + 156); K.quadraticCurveTo(-110, hy + 178, -82, hy + 172); K.lineTo(82, hy + 172); K.quadraticCurveTo(110, hy + 178, 122, hy + 156); K.bezierCurveTo(140, hy + 120, 138, hy + 40, 116, hy - 40); K.closePath(); K.fill(); }
    if (L.style === 'curls') { K.fillStyle = L.hair; for (let i = 0; i < 16; i++) { const a = Math.PI * 0.95 + i / 15 * Math.PI * 1.1; K.beginPath(); K.arc(hx + Math.cos(a) * 128, hy - 10 + Math.sin(a) * 120 + (Math.sin(a) > 0.3 ? 30 : 0), 52, 0, TAU); K.fill(); } for (let i = 0; i < 6; i++) { K.beginPath(); K.arc(-120 + i * 48, hy + 120, 46, 0, TAU); K.fill(); } }
    // torso (jacket)
    const sy = -262 + by;
    K.fillStyle = L.suit; K.beginPath(); K.moveTo(-232, 40); K.bezierCurveTo(-236, -120, -230, sy + 40, -168, sy + 6); K.quadraticCurveTo(-90, sy - 14, -54, sy - 8); K.lineTo(54, sy - 8); K.quadraticCurveTo(90, sy - 14, 168, sy + 6); K.bezierCurveTo(230, sy + 40, 236, -120, 232, 40); K.closePath(); K.fill();
    K.fillStyle = L.suitD; K.beginPath(); K.moveTo(232, 40); K.bezierCurveTo(236, -120, 230, sy + 40, 168, sy + 6); K.lineTo(150, sy + 30); K.bezierCurveTo(200, sy + 80, 200, -60, 190, 40); K.closePath(); K.fill();
    // shirt / blouse V
    K.fillStyle = L.shirt; K.beginPath(); K.moveTo(-58, sy - 8); K.lineTo(58, sy - 8); K.lineTo(L.fem ? 0 : 30, sy + 170); K.lineTo(L.fem ? 0 : -30, sy + 170); K.closePath(); K.fill();
    if (L.fem) { K.fillStyle = shade(L.shirt, 0.9); K.beginPath(); K.moveTo(-58, sy - 8); K.lineTo(0, sy + 150); K.lineTo(-14, sy + 40); K.closePath(); K.fill(); }
    if (L.tie) { K.fillStyle = L.tie; K.beginPath(); K.moveTo(-15, sy + 14); K.lineTo(15, sy + 14); K.lineTo(10, sy + 32); K.lineTo(22, sy + 190); K.lineTo(0, sy + 214); K.lineTo(-22, sy + 190); K.lineTo(-10, sy + 32); K.closePath(); K.fill();
      K.strokeStyle = shade(L.tie, 0.7); K.lineWidth = 5; for (let i = 0; i < 4; i++) { K.beginPath(); K.moveTo(-14, sy + 60 + i * 34); K.lineTo(16, sy + 44 + i * 34); K.stroke(); } }
    // lapels
    K.fillStyle = L.suitD; K.beginPath(); K.moveTo(-58, sy - 8); K.lineTo(-96, sy + 6); K.lineTo(-66, sy + 70); K.lineTo(-84, sy + 92); K.lineTo(-6, sy + 196); K.closePath(); K.fill();
    K.beginPath(); K.moveTo(58, sy - 8); K.lineTo(96, sy + 6); K.lineTo(66, sy + 70); K.lineTo(84, sy + 92); K.lineTo(6, sy + 196); K.closePath(); K.fill();
    K.fillStyle = shade(L.suit, 1.15); K.beginPath(); K.moveTo(-96, sy + 6); K.lineTo(-66, sy + 70); K.lineTo(-84, sy + 92); K.lineTo(-104, sy + 40); K.closePath(); K.fill();
    // tiny mic clip on the lapel
    fillRR(K, -82, sy + 110, 14, 22, 5, '#111');
    // neck
    K.fillStyle = sk[1]; K.beginPath(); K.moveTo(-40, sy - 4); K.lineTo(-38, hy + 70); K.lineTo(38, hy + 70); K.lineTo(40, sy - 4); K.quadraticCurveTo(0, sy + (L.fem ? 50 : 22), -40, sy - 4); K.fill();
    // head
    K.save(); K.translate(0, hy + 90); K.rotate(nod * D * 0.35 + (st.tilt || 0) * D); K.translate(0, -(hy + 90));
    const fx = hx, fy = hy;
    // ears
    K.fillStyle = sk[1]; K.beginPath(); K.ellipse(fx - 94, fy + 6, 18, 28, 0, 0, TAU); K.fill(); K.beginPath(); K.ellipse(fx + 94, fy + 6, 18, 28, 0, 0, TAU); K.fill();
    if (L.earring) { K.fillStyle = L.earring; K.beginPath(); K.arc(fx - 96, fy + 38, 7, 0, TAU); K.fill(); K.beginPath(); K.arc(fx + 96, fy + 38, 7, 0, TAU); K.fill(); }
    // face
    K.fillStyle = sk[0]; K.beginPath(); K.moveTo(fx - 92, fy - 30); K.bezierCurveTo(fx - 96, fy + 70, fx - 52, fy + 118, fx, fy + 120); K.bezierCurveTo(fx + 52, fy + 118, fx + 96, fy + 70, fx + 92, fy - 30); K.bezierCurveTo(fx + 88, fy - 120, fx - 88, fy - 120, fx - 92, fy - 30); K.fill();
    K.fillStyle = alpha(sk[1], 0.55); K.beginPath(); K.moveTo(fx + 92, fy - 30); K.bezierCurveTo(fx + 96, fy + 70, fx + 52, fy + 118, fx + 10, fy + 120); K.bezierCurveTo(fx + 60, fy + 90, fx + 80, fy + 30, fx + 92, fy - 30); K.fill();
    // cheeks
    K.fillStyle = 'rgba(235,110,110,0.18)'; K.beginPath(); K.ellipse(fx - 52, fy + 46, 22, 13, 0, 0, TAU); K.fill(); K.beginPath(); K.ellipse(fx + 52, fy + 46, 22, 13, 0, 0, TAU); K.fill();
    // eyes
    const bl = Math.max(st.blink || 0, blinkAt(t, seed)), lk = st.lookAt || [0, 0];
    for (const sx of [-1, 1]) {
      const ex = fx + sx * 38, ey = fy + 2;
      if (bl > 0.6) { K.strokeStyle = '#2a1a14'; K.lineWidth = 5; K.lineCap = 'round'; K.beginPath(); K.moveTo(ex - 14, ey + 2); K.quadraticCurveTo(ex, ey + 8, ex + 14, ey + 2); K.stroke(); continue; }
      K.fillStyle = '#ffffff'; K.beginPath(); K.ellipse(ex, ey, 17, 12 * (1 - bl), 0, 0, TAU); K.fill();
      K.fillStyle = '#3b2418'; K.beginPath(); K.arc(ex + lk[0] * 6, ey + lk[1] * 4, 9, 0, TAU); K.fill();
      K.fillStyle = '#0e0806'; K.beginPath(); K.arc(ex + lk[0] * 6, ey + lk[1] * 4, 4.5, 0, TAU); K.fill();
      K.fillStyle = '#fff'; K.beginPath(); K.arc(ex + lk[0] * 6 + 3, ey + lk[1] * 4 - 3, 2.6, 0, TAU); K.fill();
      K.strokeStyle = '#2a1a14'; K.lineWidth = L.fem ? 4.5 : 3.5; K.beginPath(); K.ellipse(ex, ey, 17, 12 * (1 - bl), 0, Math.PI * 1.05, Math.PI * 1.95); K.stroke();
      if (L.fem) { K.beginPath(); K.moveTo(ex + sx * 15, ey - 7); K.lineTo(ex + sx * 22, ey - 12); K.stroke(); }
      // brows
      const br = (st.brow || 0) * 8 + talk * 2.5;
      K.strokeStyle = L.hair; K.lineWidth = L.fem ? 6 : 8; K.beginPath(); K.moveTo(ex - 18, ey - 26 - br + (sx < 0 ? 2 : 0)); K.quadraticCurveTo(ex, ey - 34 - br, ex + 18, ey - 26 - br + (sx > 0 ? 2 : 0)); K.stroke();
    }
    // nose
    K.strokeStyle = sk[1]; K.lineWidth = 5; K.lineCap = 'round'; K.beginPath(); K.moveTo(fx + 2, fy + 18); K.quadraticCurveTo(fx + 10, fy + 44, fx - 6, fy + 50); K.stroke();
    // mouth
    const my = fy + 78, mo = cl(talk) * 22, smile = st.smile ?? 0.35;
    if (mo > 2) {
      K.fillStyle = '#5a1a1e'; K.beginPath(); K.moveTo(fx - 24, my - 2); K.quadraticCurveTo(fx, my - 6 - smile * 4, fx + 24, my - 2); K.quadraticCurveTo(fx, my + mo + 4, fx - 24, my - 2); K.fill();
      K.fillStyle = '#ffffff'; K.beginPath(); K.moveTo(fx - 18, my - 2); K.quadraticCurveTo(fx, my - 5, fx + 18, my - 2); K.lineTo(fx + 15, my + Math.min(6, mo * 0.3)); K.lineTo(fx - 15, my + Math.min(6, mo * 0.3)); K.closePath(); K.fill();
    } else { K.strokeStyle = L.fem ? '#b03a48' : '#7a3a32'; K.lineWidth = L.fem ? 6 : 5; K.beginPath(); K.moveTo(fx - 22, my - smile * 2); K.quadraticCurveTo(fx, my + smile * 12, fx + 22, my - smile * 2); K.stroke(); }
    if (L.fem) { K.fillStyle = alpha('#c0394a', mo > 2 ? 0 : 0.0); }
    // front hair
    K.fillStyle = L.hair;
    if (L.style === 'bob') {
      K.beginPath(); K.moveTo(fx - 102, fy + 20); K.bezierCurveTo(fx - 118, fy - 120, fx + 92, fy - 150, fx + 108, fy - 16); K.bezierCurveTo(fx + 114, fy + 50, fx + 112, fy + 110, fx + 124, fy + 150);
      K.quadraticCurveTo(fx + 104, fy + 166, fx + 88, fy + 140); K.bezierCurveTo(fx + 92, fy + 60, fx + 88, fy - 34, fx + 26, fy - 62); K.bezierCurveTo(fx - 24, fy - 40, fx - 72, fy - 48, fx - 92, fy + 34); K.closePath(); K.fill();
      K.beginPath(); K.moveTo(fx - 100, fy - 6); K.bezierCurveTo(fx - 112, fy + 50, fx - 110, fy + 112, fx - 124, fy + 150); K.quadraticCurveTo(fx - 104, fy + 166, fx - 88, fy + 140); K.bezierCurveTo(fx - 92, fy + 80, fx - 92, fy + 30, fx - 86, fy - 6); K.closePath(); K.fill();
      K.strokeStyle = L.hairHi; K.lineWidth = 7; K.lineCap = 'round'; K.beginPath(); K.moveTo(fx - 40, fy - 88); K.quadraticCurveTo(fx + 40, fy - 104, fx + 82, fy - 40); K.stroke();
      K.lineWidth = 4; K.beginPath(); K.moveTo(fx + 100, fy + 10); K.quadraticCurveTo(fx + 104, fy + 80, fx + 112, fy + 130); K.stroke();
    } else if (L.style === 'short') {
      K.beginPath(); K.moveTo(fx - 96, fy + 4); K.bezierCurveTo(fx - 108, fy - 110, fx - 40, fy - 140, fx + 10, fy - 132); K.bezierCurveTo(fx + 80, fy - 126, fx + 110, fy - 80, fx + 96, fy + 4);
      K.lineTo(fx + 88, fy - 30); K.bezierCurveTo(fx + 60, fy - 70, fx - 10, fy - 70, fx - 60, fy - 76); K.bezierCurveTo(fx - 80, fy - 50, fx - 88, fy - 20, fx - 90, fy + 6); K.closePath(); K.fill();
      K.strokeStyle = L.hairHi; K.lineWidth = 6; K.lineCap = 'round'; K.beginPath(); K.moveTo(fx - 30, fy - 112); K.quadraticCurveTo(fx + 30, fy - 120, fx + 70, fy - 86); K.stroke();
    } else if (L.style === 'curls') {
      for (let i = 0; i < 11; i++) { const a = Math.PI * 1.08 + i / 10 * Math.PI * 0.84; K.beginPath(); K.arc(fx + Math.cos(a) * 98, fy - 22 + Math.sin(a) * 92, 36, 0, TAU); K.fill(); }
      K.fillStyle = L.hairHi; for (let i = 0; i < 5; i++) { const a = Math.PI * 1.25 + i / 4 * Math.PI * 0.5; K.beginPath(); K.arc(fx + Math.cos(a) * 100, fy - 30 + Math.sin(a) * 96, 9, 0, TAU); K.fill(); }
    }
    K.restore();
    out.head = [x, y + (hy - 10) * s];
    // arms
    const shL = [-178, sy + 40], shR = [178, sy + 40];
    const deskL = [-120, -12], deskR = [120, -12];
    const armsCol = L.suit, armsD = L.suitD;
    const drawDeskArm = (sh, hd, sx) => { limb(K, [sh, [sh[0] + sx * 34, -90], [hd[0] + sx * 10, hd[1] - 4]], 66, sx > 0 ? armsD : armsCol); };
    if (g === 'point' || g === 'open' || g === 'mic') {
      const sx = side;
      const shA = sx > 0 ? shR : shL, shB = sx > 0 ? shL : shR;
      // pointing / gesturing arm (blends from the desk pose with gp)
      const el = [lp(shA[0] + sx * 40, shA[0] + sx * 92, gp), lp(-90, sy + 150, gp)];
      const hd = g === 'mic' ? [lp(sx * 120, sx * 92, gp), lp(-12, sy + 120, gp)] : [lp(sx * 120, shA[0] + sx * 105, gp), lp(-12, sy - 10 + (g === 'open' ? 70 : 0), gp)];
      limb(K, [shA, el, hd], 64, sx > 0 ? armsD : armsCol);
      fillRR(K, hd[0] - 30, hd[1] - 30, 60, 60, 26, L.shirt);
      if (g === 'mic') { K.save(); K.translate(hd[0] + sx * 20, hd[1]); K.rotate(0.32 * sx); fillRR(K, -15, -30, 30, 120, 12, '#1a1d28'); fillRR(K, -38, -98, 76, 76, 14, C.red); TJ.mark(K, 0, -60, 22, t); K.beginPath(); K.arc(0, -126, 40, 0, TAU); K.fillStyle = '#2b2f3c'; K.fill(); K.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = -2; i <= 2; i++) K.fillRect(-32, -126 + i * 12, 64, 3); K.restore(); }
      hand(K, hd[0] + sx * 24, hd[1] - 6, 26, g === 'point' ? (sx > 0 ? -0.35 : Math.PI + 0.35) : (sx > 0 ? -0.6 : Math.PI + 0.6), sk, g === 'point' ? 'point' : g === 'mic' ? 'fist' : 'open');
      out.hand = [x + (hd[0] + sx * 60) * s, y + hd[1] * s];
      out.otherShoulder = shB; out.L = L; out.sk = sk; out.restSide = -sx;
    } else { out.L = L; out.sk = sk; out.restSide = 0; }
    K.restore();
    out._st = { x, y, s, L, sk, g, side, t };
    return out;
  };
  TJ.hands = (K, x, y, s, st = {}, a) => {
    const L = (a && a.L) || LOOKS[st.look || 'a'], sk = (a && a.sk) || skinOf(L, st), t = st.t ?? 0, g = st.gesture || 'desk', side = st.side ?? 1;
    K.save(); K.translate(x, y); K.scale(s, s);
    const tap = g === 'paper' ? Math.max(0, Math.sin(t * 9)) * 6 : 0;
    const sides = (g === 'point' || g === 'open' || g === 'mic') ? [-side] : [-1, 1];
    // papers
    if (g === 'desk' || g === 'paper') { K.save(); K.translate(0, 18 - tap); K.rotate(-0.04); fillRR(K, -110, -16, 220, 40, 4, '#ffffff'); fillRR(K, -104, -22, 214, 38, 4, '#eef1f7'); K.restore(); }
    for (const sx of sides) {
      const by = 4;
      K.fillStyle = sx > 0 ? L.suitD : L.suit; fillRR(K, sx * 120 - 46, by - 26, 92, 52, 24, sx > 0 ? L.suitD : L.suit);
      fillRR(K, sx * 82 - 16, by - 20, 32, 40, 12, L.shirt);
      K.fillStyle = sk[0]; K.beginPath(); K.ellipse(sx * 60, by + 2 - (g === 'paper' && sx > 0 ? tap : 0), 34, 22, 0, 0, TAU); K.fill();
      K.fillStyle = sk[1]; K.beginPath(); K.ellipse(sx * 46, by + 10, 14, 9, 0, 0, TAU); K.fill();
    }
    K.restore();
  };
  TJ.desk = (K, x, y, w, t, o = {}) => {
    const h = o.h ?? 420, hw = w / 2;
    // glass top
    K.fillStyle = vg(K, y - 14, y + 30, [[0, 'rgba(210,235,255,0.9)'], [1, 'rgba(80,130,220,0.85)']]);
    K.beginPath(); K.moveTo(x - hw - 30, y + 26); K.quadraticCurveTo(x, y - 30, x + hw + 30, y + 26); K.lineTo(x + hw + 24, y + 40); K.quadraticCurveTo(x, y - 10, x - hw - 24, y + 40); K.closePath(); K.fill();
    // front body
    K.fillStyle = vg(K, y, y + h, [[0, '#13306f'], [0.4, '#0a1d4a'], [1, '#050e26']]);
    K.beginPath(); K.moveTo(x - hw - 24, y + 40); K.quadraticCurveTo(x, y - 10, x + hw + 24, y + 40); K.lineTo(x + hw - 30, y + h); K.lineTo(x - hw + 30, y + h); K.closePath(); K.fill();
    // light strip + logo panel
    const pul = 0.75 + 0.25 * Math.sin(t * 2.4);
    K.save(); K.globalCompositeOperation = 'lighter';
    K.strokeStyle = alpha(C.cyan, 0.85 * pul); K.lineWidth = 6; K.beginPath(); K.moveTo(x - hw + 10, y + 96); K.quadraticCurveTo(x, y + 50, x + hw - 10, y + 96); K.stroke();
    K.strokeStyle = alpha(C.red, 0.9); K.lineWidth = 4; K.beginPath(); K.moveTo(x - hw + 30, y + 120); K.quadraticCurveTo(x, y + 76, x + hw - 30, y + 120); K.stroke();
    K.restore();
    TJ.mark(K, x, y + 210, 70, t);
    // sheen
    const sh = ((t * 0.15) % 1.4) - 0.2;
    K.save(); K.beginPath(); K.moveTo(x - hw - 24, y + 40); K.quadraticCurveTo(x, y - 10, x + hw + 24, y + 40); K.lineTo(x + hw - 30, y + h); K.lineTo(x - hw + 30, y + h); K.closePath(); K.clip();
    K.fillStyle = hg(K, x - hw + sh * w - 80, x - hw + sh * w + 80, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.08)'], [1, 'rgba(255,255,255,0)']]); K.fillRect(x - hw - 40, y - 20, w + 80, h + 40); K.restore();
  };
  TJ.anchorDesk = (K, t, o = {}) => {
    const x = o.x ?? 540, y = o.y ?? 1345, s = o.s ?? 1.06;
    const st = Object.assign({ t }, o);
    const a = TJ.anchor(K, x, y, s, st);
    TJ.desk(K, x, y + 6, o.deskW ?? 900, t, o);
    TJ.hands(K, x, y + 4, s, st, a);
    return a;
  };

  // ═════════════ the channel mark ═════════════
  TJ.mark = (K, x, y, r, t = 0) => {
    K.save(); K.translate(x, y);
    const g = K.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, '#5a9bff'); g.addColorStop(0.6, C.blue); g.addColorStop(1, '#0a2a8a');
    K.fillStyle = g; K.beginPath(); K.arc(0, 0, r, 0, TAU); K.fill();
    K.strokeStyle = 'rgba(255,255,255,0.9)'; K.lineWidth = r * 0.07;
    K.beginPath(); K.ellipse(0, 0, r * 0.42, r * 0.92, 0, 0, TAU); K.stroke();
    K.beginPath(); K.moveTo(-r * 0.92, 0); K.lineTo(r * 0.92, 0); K.stroke();
    // red swoosh
    K.rotate(-0.5 + Math.sin(t * 0.8) * 0.04); K.fillStyle = C.red; K.beginPath(); K.ellipse(0, 0, r * 1.32, r * 0.36, 0, Math.PI * 0.05, Math.PI * 0.95); K.ellipse(0, r * 0.06, r * 1.18, r * 0.24, 0, Math.PI * 0.95, Math.PI * 0.05, true); K.closePath(); K.fill();
    K.restore();
  };
  TJ.logo = (K, x, y, s = 1, t = 0) => {
    TJ.mark(K, x + 34 * s, y, 32 * s, t);
    const name = TJ.channel || TJ.say('news');
    txt(K, upper(name), x + 84 * s, y + 15 * s, 44 * s, '#ffffff', { fam: 'barlow', w: 800, ls: 1, shadow: 'rgba(0,0,0,0.5)', blur: 8 });
  };

  // ═════════════ badges, bug, clock ═════════════
  TJ.badge = (K, kind, x, y, s = 1, t = 0, o = {}) => {
    const label = upper(TX.en[kind] ? TJ.say(kind) : kind);
    const col = o.col || (kind === 'exclusive' ? C.gold : kind === 'update' ? C.blue : C.red), tc = o.tc || (col === C.gold ? '#1a1206' : '#fff');
    const size = 34 * s, wd = tw(K, label, size, 800, 'barlow', 1.5) + (kind === 'live' || o.dot ? 58 : 34) * s, hgt = 54 * s;
    const ax = o.align === 'right' ? x - wd : o.align === 'center' ? x - wd / 2 : x;
    K.save(); K.shadowColor = alpha(col, 0.55); K.shadowBlur = 18 * s; fillRR(K, ax, y - hgt / 2, wd, hgt, 8 * s, col); K.restore();
    let tx = ax + 17 * s;
    if (kind === 'live' || o.dot) { const on = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 6)); K.fillStyle = `rgba(255,255,255,${on})`; K.beginPath(); K.arc(ax + 24 * s, y, 9 * s, 0, TAU); K.fill(); tx = ax + 42 * s; }
    txt(K, label, tx, y + size * 0.36, size, tc, { fam: 'barlow', w: 800, ls: 1.5 });
    return { w: wd, h: hgt };
  };
  TJ.clock = (t, base) => { const b = base || TJ.clockStart || [20, 58]; const m = b[0] * 60 + b[1] + Math.floor(t / 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  TJ.bug = (K, t, o = {}) => {
    const y = o.y ?? 178;
    const a = cl(t / 0.35 + (o.instant ? 1 : 0)), dx = (1 - oe(a)) * -260;
    K.save(); K.globalAlpha = Math.min(1, a * 2);
    K.save(); K.translate(dx, 0); fillRR(K, 44, y - 40, 52 + tw(K, upper(TJ.channel || TJ.say('news')), 44, 800, 'barlow', 1) + 72, 80, 14, 'rgba(4,12,36,0.72)'); TJ.logo(K, 52, y, 1, t); K.restore();
    if (o.live !== false) {
      const b = TJ.badge(K, 'live', 1000 + (1 - oe(a)) * 260, y - 2, 1, t, { align: 'right' });
      txt(K, TJ.clock(t, o.clock), 1000 - b.w - 18 + (1 - oe(a)) * 260, y + 12, 34, '#ffffff', { fam: 'mono', w: 700, align: 'right', shadow: 'rgba(0,0,0,0.6)', blur: 8 });
    }
    K.restore();
  };

  // ═════════════ lower third ═════════════
  TJ.lower = (K, t, o = {}) => {
    const t0 = o.t0 ?? 0, t1 = o.t1, y = o.y ?? 1150, x = o.x ?? 50, w = o.w ?? 980;
    if (t < t0) return;
    const lt = t - t0, out = t1 != null ? cl((t - t1) / 0.3) : 0; if (out >= 1) return;
    const tag = o.tag === false ? '' : upper(o.tag ? (TX.en[o.tag] ? TJ.say(o.tag) : o.tag) : TJ.say('breaking'));
    const col = o.col || C.red;
    const pTag = oe(lt / 0.32) * (1 - io(out)), pBar = oe((lt - 0.1) / 0.45) * (1 - io(cl(out * 1.3))), pSub = oe((lt - 0.28) / 0.4) * (1 - io(cl(out * 1.6)));
    const tagW = tag ? tw(K, tag, 40, 800, 'barlow', 2) + 56 : 0, th = 64;
    const title = upper(o.title || ''), tSize = fit(K, title, 82, w - 56, 800, 'barlow', 0), barH = 104;
    K.save();
    // tag
    if (tag && pTag > 0) {
      K.save(); K.beginPath(); K.rect(x, y - th, tagW * pTag + 2, th); K.clip();
      K.shadowColor = alpha(col, 0.5); K.shadowBlur = 20; K.fillStyle = col; para(K, x, y - th, tagW, th, 0); K.fill(); K.shadowBlur = 0;
      K.fillStyle = 'rgba(255,255,255,0.18)'; K.fillRect(x, y - th, tagW, 6);
      const blink = 0.5 + 0.5 * Math.sin(lt * 7); K.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * blink})`; K.beginPath(); K.arc(x + 24, y - th / 2, 8, 0, TAU); K.fill();
      txt(K, tag, x + 40, y - th / 2 + 14, 40, '#fff', { fam: 'barlow', w: 800, ls: 2 });
      K.restore();
    }
    // title bar
    if (pBar > 0) {
      K.save(); K.beginPath(); K.rect(x, y, w * pBar, barH); K.clip();
      K.shadowColor = 'rgba(0,0,0,0.45)'; K.shadowBlur = 30; K.shadowOffsetY = 10; K.fillStyle = '#ffffff'; K.fillRect(x, y, w, barH); K.shadowColor = 'transparent';
      K.fillStyle = vg(K, y, y + barH, [[0, '#ffffff'], [1, '#dfe6f5']]); K.fillRect(x, y, w, barH);
      K.fillStyle = col; K.fillRect(x, y, 12, barH);
      const ty = y + barH / 2 + tSize * 0.36 + (1 - oe((lt - 0.2) / 0.35)) * 40;
      K.save(); K.beginPath(); K.rect(x, y, w, barH); K.clip(); txt(K, title, x + 34, ty, tSize, C.ink, { fam: 'barlow', w: 800 }); K.restore();
      // sheen
      const sh = ((lt - 0.55) % 3.2) / 0.7; if (sh > 0 && sh < 1) { K.fillStyle = hg(K, x + sh * w - 120, x + sh * w + 120, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.75)'], [1, 'rgba(255,255,255,0)']]); K.globalCompositeOperation = 'lighter'; K.fillRect(x, y, w, barH); }
      K.restore();
    }
    // sub bar
    if (o.sub && pSub > 0) {
      const sub = o.sub, sSize = fit(K, sub, 40, w - 140, 600, 'barlow', 0.5), sh = 62;
      K.save(); K.beginPath(); K.rect(x, y + barH, (w - 90) * pSub, sh); K.clip();
      K.fillStyle = vg(K, y + barH, y + barH + sh, [[0, C.navy2], [1, C.navy]]); K.fillRect(x, y + barH, w - 90, sh);
      K.fillStyle = col; K.fillRect(x, y + barH, w - 90, 4);
      txt(K, sub, x + 34, y + barH + sh / 2 + sSize * 0.36, sSize, '#e9efff', { fam: 'barlow', w: 600, ls: 0.5 });
      K.restore();
    }
    K.restore();
  };

  // ═════════════ ticker ═════════════
  TJ.tickerItems = null;
  const tickerDefault = () => { const ss = (typeof SENTENCES !== 'undefined' && SENTENCES) || []; const it = ss.map(s => upper(String(s.text || '').replace(/[.!?…]+$/, ''))).filter(Boolean); return it.length ? it : [upper(TJ.say('news'))]; };
  TJ.ticker = (K, t, o = {}) => {
    const y = o.y ?? 1352, h = 66, items = o.items || TJ.tickerItems || tickerDefault(), label = upper(o.label || TJ.say('now')), speed = o.speed ?? 170;
    const a = oe((t - (o.t0 ?? 0)) / 0.45); if (a <= 0) return;
    K.save(); K.translate(0, (1 - a) * 90); K.globalAlpha = a;
    K.fillStyle = 'rgba(2,8,26,0.92)'; K.fillRect(0, y, WW, h);
    K.fillStyle = C.gold; K.fillRect(0, y, WW, 4);
    const lw = tw(K, label, 38, 800, 'barlow', 2) + 60;
    // crawl
    K.save(); K.beginPath(); K.rect(lw, y + 4, WW - lw, h - 4); K.clip();
    K.font = font(40, 700, 'barlow'); K.letterSpacing = '0.5px';
    const gap = 70, widths = items.map(s => K.measureText(s).width), total = widths.reduce((p, q) => p + q + gap + 40, 0);
    let x0 = lw + 30 - ((t * speed) % total);
    K.textBaseline = 'middle';
    for (let rep = 0; rep < 3 && x0 < WW; rep++) for (let i = 0; i < items.length; i++) {
      if (x0 + widths[i] > lw - 50 && x0 < WW + 20) { K.fillStyle = '#ffffff'; K.fillText(items[i], x0, y + h / 2 + 3); }
      x0 += widths[i] + gap / 2; if (x0 > lw - 60 && x0 < WW + 40) { K.fillStyle = C.red; K.beginPath(); K.moveTo(x0, y + h / 2 + 2 - 9); K.lineTo(x0 + 18, y + h / 2 + 2 - 9); K.lineTo(x0 + 12, y + h / 2 + 2 + 9); K.lineTo(x0 - 6, y + h / 2 + 2 + 9); K.closePath(); K.fill(); }
      x0 += 40 + gap / 2;
    }
    K.restore();
    // label block
    K.fillStyle = C.red; para(K, -20, y, lw + 20, h, 0); K.fill();
    K.fillStyle = hg(K, lw - 30, lw + 26, [[0, 'rgba(2,8,26,0)'], [1, 'rgba(2,8,26,0.92)']]);
    txt(K, label, 26, y + h / 2 + 15, 38, '#fff', { fam: 'barlow', w: 800, ls: 2 });
    K.fillStyle = C.gold; K.beginPath(); K.moveTo(lw, y); K.lineTo(lw + 18, y); K.lineTo(lw, y + h); K.closePath(); K.fill();
    K.restore();
  };

  // ═════════════ captions (closed-caption box) ═════════════
  TJ.capEm = TJ.capEm || {}; TJ.capNoEm = TJ.capNoEm || {}; TJ.capBreak = TJ.capBreak || {}; TJ.capOff = TJ.capOff || [];
  const CAP = TJ.capStyle = { y: 244, size: 58, maxW: 900, maxWords: 6, lead: 0.18, em: C.gold };
  let PH = null;
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases(K) {
    const ws = WS(), cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []);
    const seg = i => cuts.filter(c => ws[i].s >= c - 1e-3).length;
    const clausesL = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || TJ.capBreak[i]) { clausesL.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) clausesL.push(cur);
    const chunks = [];
    for (const c of clausesL) { const n = Math.ceil(c.length / CAP.maxWords), per = Math.ceil(c.length / n); for (let k = 0; k < c.length; k += per) chunks.push(c.slice(k, k + per)); }
    const out = chunks.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => TJ.capEm[i]);
      if (!em.length && !TJ.capNoEm[i0]) { let best = -1, bs = 0; for (const i of ix) { const w = clean(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length; if (sc > bs) { bs = sc; best = i; } } if (best >= 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], show: Math.max(segStart, ws[i0].s - CAP.lead), em, seg: sg };
    });
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - ws[p.i1].e > 1.6) p.end = ws[p.i1].e + 1.0; });
    // layout
    out.forEach(p => {
      let fs = CAP.size; const words = p.ix.map(i => clean(ws[i].w));
      const lay = () => { K.save(); K.font = font(fs, 800); const sp = K.measureText(' ').width; const wd = words.map(w => K.measureText(w).width); K.restore();
        const lines = [[]]; let lw = 0; wd.forEach((w, k) => { if (lines[lines.length - 1].length && lw + sp + w > CAP.maxW - 60) { lines.push([]); lw = 0; } lines[lines.length - 1].push(k); lw += (lw ? sp : 0) + w; });
        return { sp, wd, lines }; };
      let L = lay(); while (L.lines.length > 2 && fs > 40) { fs -= 4; L = lay(); }
      p.fs = fs; p.words = words; Object.assign(p, L);
    });
    return out;
  }
  TJ.phrases = K => (PH || (PH = buildPhrases(K)));
  TJ.captions = (K, t, o = {}) => {
    if (TJ.capOff.some(([a, b]) => t >= a && t < b)) return;
    const ph = TJ.phrases(K), ws = WS(); const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, lh = fs * 1.2, y0 = o.y ?? CAP.y, padX = 32, padY = 20;
    const lineW = p.lines.map(L => L.reduce((a, k, j) => a + p.wd[k] + (j ? p.sp : 0), 0)), full = Math.max(...lineW);
    const bx = 540 - full / 2 - padX - 7;
    // the box grows with the words as they are spoken (left-aligned, like a live caption feed)
    let vis = 60, nl = 1;
    p.lines.forEach((L, li) => { let acc = 0; L.forEach((k, j) => { const u = oc((t - (ws[p.ix[k]].s - CAP.lead)) / 0.12); acc += (j ? p.sp : 0); if (u > 0) { vis = Math.max(vis, acc + p.wd[k] * u); nl = Math.max(nl, li + 1); } acc += p.wd[k]; }); });
    const bw = vis + padX * 2 + 14, bh = nl * lh + padY * 2 - (lh - fs * 1.05);
    const a = oe((t - p.show) / 0.16), ex = cl((t - (p.end - 0.1)) / 0.1);
    K.save(); K.globalAlpha = a * (1 - ex);
    K.save(); K.shadowColor = 'rgba(0,0,0,0.45)'; K.shadowBlur = 24; K.shadowOffsetY = 8; fillRR(K, bx, y0, bw, bh, 14, 'rgba(4,10,32,0.88)'); K.restore();
    fillRR(K, bx, y0, 10, bh, 4, C.red);
    K.font = font(fs, 800); K.textBaseline = 'alphabetic';
    p.lines.forEach((L, li) => {
      let xx = bx + padX + 14; const yy = y0 + padY + fs * 0.86 + li * lh;
      L.forEach((k, j) => {
        const wi_ = p.ix[k], ta = ws[wi_].s - CAP.lead, u = cl((t - ta - 0.03) / 0.12);
        if (u > 0) { K.save(); K.globalAlpha *= u * u; K.fillStyle = p.em.includes(wi_) ? CAP.em : '#ffffff'; K.fillText(p.words[k], xx, yy + (1 - u) * 10); K.restore(); }
        xx += p.wd[k] + p.sp;
      });
    });
    K.restore();
  };

  // ═════════════ breaking slab ═════════════
  TJ.breaking = (K, t, t0, t1, o = {}) => {
    if (t < t0 - 0.01 || (t1 != null && t > t1 + 0.35)) return;
    const lt = t - t0, out = t1 != null ? cl((t - t1) / 0.3) : 0, y = o.y ?? 760;
    const p = oe(lt / 0.28), shake = rg(lt - 0.12, 9, 10) * 14;
    const text = upper(o.text || TJ.say('breaking'));
    K.save(); K.translate(shake, 0);
    // stripes behind
    K.save(); K.globalAlpha = 0.9 * (1 - out); K.translate((1 - p) * -1200 + out * 1200, 0);
    K.fillStyle = C.redD; K.save(); K.translate(540, y); K.rotate(-6 * D); K.fillRect(-800, -120, 1600, 240); K.restore();
    K.fillStyle = '#ffffff'; K.save(); K.translate(540, y + 120); K.rotate(-6 * D); K.fillRect(-800, -10, 1600, 20); K.restore();
    K.restore();
    K.save(); K.translate((1 - p) * 1300 - out * 1300, 0); K.translate(540, y); K.rotate(-6 * D);
    K.shadowColor = 'rgba(0,0,0,0.5)'; K.shadowBlur = 40; K.fillStyle = C.red; K.fillRect(-800, -100, 1600, 200); K.shadowColor = 'transparent';
    K.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = -12; i < 12; i++) { K.beginPath(); K.moveTo(i * 80 + (lt * 120) % 80, -100); K.lineTo(i * 80 + 40 + (lt * 120) % 80, -100); K.lineTo(i * 80 + (lt * 120) % 80, 100); K.lineTo(i * 80 - 40 + (lt * 120) % 80, 100); K.fill(); }
    const sz = fit(K, text, 150, 940, 400, 'anton');
    txt(K, text, 0, sz * 0.36, sz, '#ffffff', { fam: 'anton', w: 400, align: 'center', ls: 2, shadow: 'rgba(0,0,0,0.35)', blur: 0, sy: 6 });
    K.restore();
    if (o.sub) { const sp = oe((lt - 0.25) / 0.3) * (1 - out); K.save(); K.globalAlpha = sp; K.translate(540, y + 168); K.rotate(-6 * D); fillRR(K, -tw(K, upper(o.sub), 44, 800, 'barlow', 1) / 2 - 24, -36, tw(K, upper(o.sub), 44, 800, 'barlow', 1) + 48, 72, 8, C.navy); txt(K, upper(o.sub), 0, 16, 44, '#fff', { fam: 'barlow', w: 800, align: 'center', ls: 1 }); K.restore(); }
    K.restore();
  };

  // ═════════════ sting transition, flash, scanlines ═════════════
  TJ.sting = (K, t, t0, o = {}) => {
    const lt = t - t0; if (lt < -0.3 || lt > 0.36) return;
    const u = cl((lt + 0.3) / 0.62);
    const bands = [[C.red, 0], ['#ffffff', 0.06], [C.navy2, 0.12], [C.blue, 0.18]];
    K.save();
    for (const [col, d] of bands) {
      const v = cl((u - d) / 0.78), a = io(v);
      const cx = lp(-900, 1980, a);
      K.fillStyle = col; K.save(); K.translate(cx, 960); K.rotate(-14 * D); K.fillRect(-520, -1400, 1040, 2800); K.restore();
    }
    const m = cl(1 - Math.abs(lt) / 0.24);
    if (m > 0) { K.save(); K.translate(540, 960); K.scale(0.6 + 0.4 * ob(m), 0.6 + 0.4 * ob(m)); K.rotate((1 - m) * 1.2); K.globalAlpha = m; TJ.mark(K, 0, 0, 120, t); K.restore(); }
    K.restore();
  };
  TJ.flash = (K, t, t0, a = 0.8) => { const d = t - t0; if (d < 0 || d > 0.35) return; K.save(); K.globalAlpha = a * Math.pow(1 - d / 0.35, 2); K.fillStyle = '#fff'; K.fillRect(0, 0, WW, HH); K.restore(); };
  let _scan = null;
  TJ.scan = (K, t, a = 1) => {
    if (!_scan) { _scan = document.createElement('canvas'); _scan.width = WW; _scan.height = HH; const c = _scan.getContext('2d'); c.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < HH; y += 4) c.fillRect(0, y, WW, 1);
      const g = c.createRadialGradient(540, 900, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); c.fillStyle = g; c.fillRect(0, 0, WW, HH); }
    K.save(); K.globalAlpha = a; K.drawImage(_scan, 0, 0); K.restore();
  };

  // ═════════════ overlay (broadcast layer in one call) ═════════════
  TJ.overlay = (K, t, o = {}) => {
    if (o.scan !== false) TJ.scan(K, t, 0.8);
    if (o.breaking) TJ.breaking(K, t, o.breaking[0], o.breaking[1], { text: o.breaking[2], sub: o.breaking[3] });
    for (const L of o.lowers || []) TJ.lower(K, t, L);
    if (o.ticker !== false) TJ.ticker(K, t, typeof o.ticker === 'object' ? o.ticker : {});
    if (o.bug !== false) TJ.bug(K, t, typeof o.bug === 'object' ? o.bug : {});
    if (o.captions !== false) TJ.captions(K, t, typeof o.captions === 'object' ? o.captions : {});
  };

  // ═════════════ graphics window ═════════════
  TJ.win = (K, t, o, fn) => {
    const t0 = o.t0 ?? 0, t1 = o.t1; if (t < t0) return null;
    const x = o.x ?? 560, y = o.y ?? 420, w = o.w ?? 460, h = o.h ?? 340, lt = t - t0;
    const out = t1 != null ? cl((t - t1) / 0.28) : 0; if (out >= 1) return null;
    const p = spr(lt, 2.2, 0.55), from = o.from || 'right';
    let dx = 0, dy = 0, sc = 1;
    if (from === 'right') dx = (1 - oe(lt / 0.4)) * 520; else if (from === 'left') dx = -(1 - oe(lt / 0.4)) * 520; else if (from === 'up') dy = -(1 - oe(lt / 0.4)) * 400; else sc = 0.6 + 0.4 * p;
    sc *= 1 - io(out) * 0.3;
    K.save(); K.globalAlpha *= (1 - out) * cl(lt / 0.12); K.translate(x + w / 2 + dx, y + h / 2 + dy); K.scale(sc, sc); K.translate(-w / 2, -h / 2);
    K.save(); K.shadowColor = alpha(C.cyan, 0.55); K.shadowBlur = 40; fillRR(K, -8, -8, w + 16, h + 16, 14, '#e9f1ff'); K.restore();
    fillRR(K, -8, -8, w + 16, h + 16, 14, vg(K, -8, h + 8, [[0, '#ffffff'], [1, '#b9c9ea']]));
    K.save(); rr(K, 0, 0, w, h, 8); K.clip(); K.fillStyle = o.dark === false ? '#e8eef9' : '#071640'; K.fillRect(0, 0, w, h);
    try { if (fn) fn(K, 0, 0, w, h, lt); } catch (e) { console.error('TJ.win content: ' + e.message); }
    // glass reflection
    K.fillStyle = 'rgba(255,255,255,0.05)'; K.beginPath(); K.moveTo(0, 0); K.lineTo(w * 0.6, 0); K.lineTo(w * 0.3, h); K.lineTo(0, h); K.fill();
    // flash on entry
    if (lt < 0.3) { K.fillStyle = `rgba(255,255,255,${0.7 * (1 - lt / 0.3)})`; K.fillRect(0, 0, w, h); }
    K.restore();
    if (o.label) { const lb = upper(o.label), lw = tw(K, lb, 32, 800, 'barlow', 1.5) + 36; const lp_ = oe((lt - 0.15) / 0.3); K.save(); K.beginPath(); K.rect(-10, -30, (lw + 10) * lp_, 60); K.clip(); fillRR(K, -10, -26, lw, 50, 6, C.red); txt(K, lb, 8, 10, 32, '#fff', { fam: 'barlow', w: 800, ls: 1.5 }); K.restore(); }
    if (o.live) TJ.badge(K, 'live', w - 12, 26, 0.7, t, { align: 'right' });
    K.restore();
    return { x, y, w, h };
  };

  // ═════════════ split screen (two boxes) + shake ═════════════
  TJ.split = (K, t, o, fnL, fnR) => {
    const t0 = o.t0 ?? 0; if (t < t0) return;
    const lt = t - t0, y = o.y ?? 440, h = o.h ?? 650, gap = 24, w = (960 - gap) / 2;
    const boxes = [[60, fnL, o.labelL, -1], [60 + w + gap, fnR, o.labelR, 1]];
    for (const [x, fn, label, dir] of boxes) {
      const p = oe((lt - (dir > 0 ? 0.12 : 0)) / 0.45), dx = (1 - p) * dir * 600;
      K.save(); K.translate(dx, 0); K.globalAlpha *= cl(p * 3);
      K.save(); K.shadowColor = 'rgba(0,0,0,0.55)'; K.shadowBlur = 30; fillRR(K, x - 6, y - 6, w + 12, h + 12, 12, '#dfe8fb'); K.restore();
      K.save(); rr(K, x, y, w, h, 6); K.clip(); K.fillStyle = '#071640'; K.fillRect(x, y, w, h); try { if (fn) fn(K, x, y, w, h, lt); } catch (e) { console.error('TJ.split: ' + e.message); } K.restore();
      if (label) { const lb = upper(label), lw = tw(K, lb, 30, 800, 'barlow', 1.5) + 30; fillRR(K, x + 12, y + 12, lw, 44, 6, 'rgba(4,12,36,0.9)'); K.fillStyle = C.red; K.fillRect(x + 12, y + 12, 6, 44); txt(K, lb, x + 30, y + 44, 30, '#fff', { fam: 'barlow', w: 800, ls: 1.5 }); }
      K.restore();
    }
  };
  TJ.inset = (K, x, y, w, h, fn, o = {}) => {   // draw a full-frame studio function scaled into a box (anchor inside a split box)
    const s = o.s ?? w / 1080 * (o.zoom ?? 1.6), cx = o.cx ?? 540, cy = o.cy ?? 980;
    K.save(); K.beginPath(); K.rect(x, y, w, h); K.clip(); K.translate(x + w / 2, y + h / 2); K.scale(s, s); K.translate(-cx, -cy); fn(K); K.restore();
  };
  TJ.shake = (t, times, amp = 18) => { let x = 0, y = 0; for (const T0 of times || []) { const d = t - T0; if (d >= 0 && d < 0.6) { const e = Math.exp(-d * 9); x += Math.sin(d * 95) * amp * e; y += Math.cos(d * 77) * amp * 0.6 * e; } } return [x, y]; };

  // ═════════════ field report ═════════════
  TJ.field = (K, x, y, w, h, t, o = {}) => {
    K.save(); K.beginPath(); K.rect(x, y, w, h); K.clip();
    K.fillStyle = vg(K, y, y + h, [[0, '#1c2a6a'], [0.45, '#7a4a8a'], [0.7, '#f08a6a'], [1, '#2a1a30']]); K.fillRect(x, y, w, h);
    // buildings
    const base = y + h * 0.78;
    for (let i = 0; i < 9; i++) {
      const bx = x + (i / 9) * w - 10 + nz(i * 3) * 10, bw = w / 9 + 14, bh = h * (0.25 + hs(i * 2.3) * 0.4);
      K.fillStyle = i % 2 ? '#26173a' : '#1d1230'; K.fillRect(bx, base - bh, bw, bh + h);
      for (let wy = base - bh + 12; wy < base - 8; wy += 18) for (let wx = bx + 8; wx < bx + bw - 8; wx += 14) if (hs(i * 13 + wx * 0.7 + wy * 0.3 + Math.floor(t * 0.4 + i) * 0.5) > 0.6) { K.fillStyle = 'rgba(255,210,140,0.85)'; K.fillRect(wx, wy, 6, 8); }
    }
    // street lights + passing car lights
    K.fillStyle = '#120a1c'; K.fillRect(x, base, w, h);
    for (let i = 0; i < 4; i++) { const lx = x + 40 + i * (w / 3.5); K.fillStyle = '#0c0614'; K.fillRect(lx, base - 150, 6, 150); glow(K, lx + 3, base - 152, 40, '#ffd58a', 0.8); }
    const cx = x + ((t * 260) % (w + 300)) - 150; glow(K, cx, base + 20, 50, '#ffffff', 0.5); glow(K, cx - 160, base + 22, 40, '#ff4040', 0.4);
    // reporter (anchor drawing, mic gesture), slightly off-centre
    K.save(); K.beginPath(); K.rect(x, y, w, h); K.clip();
    const s = h / 620, rx = x + w * 0.46, ry = y + h + 40 * s;
    const talking = o.talk === false ? 0 : (typeof o.talk === 'function' ? o.talk(t) : TJ.talk(t));
    TJ.anchor(K, rx, ry, s, { t, look: o.look || 'b', gesture: 'mic', side: -1, talk: talking, lookAt: [0, 0.1] });
    K.restore();
    // wind noise / camera bob
    K.restore();
    if (o.place) { const pl = upper(o.place), dl = upper(TJ.say('direct')); K.save(); fillRR(K, x + 16, y + 16, tw(K, dl + ' ' + pl, 30, 800, 'barlow', 1) + 32, 46, 6, 'rgba(4,12,36,0.85)'); txt(K, dl + ' ', x + 32, y + 49, 30, C.gold, { fam: 'barlow', w: 800, ls: 1 }); txt(K, pl, x + 32 + tw(K, dl + ' ', 30, 800, 'barlow', 1), y + 49, 30, '#fff', { fam: 'barlow', w: 800, ls: 1 }); K.restore(); }
  };

  // ═════════════ map ═════════════
  const h2 = (i, j) => hs(i * 57.31 + j * 131.77 + 0.5);
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lp(lp(h2(i, j), h2(i + 1, j), ux), lp(h2(i, j + 1), h2(i + 1, j + 1), ux), uy) * 2 - 1; };
  TJ.noise2 = n2;
  const landAt = (u, v, seed) => n2(u * 3.2 + seed * 7.1, v * 3.2 + seed * 3.3) * 0.62 + n2(u * 7 + seed, v * 7 - seed) * 0.28 + n2(u * 15 + 3, v * 15 + seed) * 0.12 - 0.02 - 0.35 * Math.pow(Math.max(0, Math.abs(v - 0.5) * 2 - 0.7), 2) * 8;
  TJ.landAt = landAt;
  const dotCache = {};
  function mapDots(seed, MW, MH, step) {
    const key = seed + '_' + Math.round(MW) + '_' + Math.round(MH) + '_' + step; if (dotCache[key]) return dotCache[key];
    const pts = [];
    for (let y = step / 2; y < MH; y += step) for (let x = step / 2 + ((Math.round(y / step) % 2) * step / 2); x < MW; x += step) { const v = landAt(x / MW * 1.6, y / MH * 1.1, seed); if (v > 0.06) pts.push([x, y, v]); }
    return (dotCache[key] = pts);
  }
  TJ.map = (K, x, y, w, h, t, o = {}) => {
    const seed = o.seed ?? 3, dark = o.dark !== false;
    let z = 1, fu = 0.5, fv = 0.5;
    const kk = (o.zoom || []).filter(q => t >= q[0]);
    if (kk.length) { const a = kk[kk.length - 1], b = kk.length > 1 ? kk[kk.length - 2] : [a[0], 0.5, 0.5, 1]; const u = io((t - a[0]) / 1.0); fu = lp(b[1], a[1], u); fv = lp(b[2], a[2], u); z = lp(b[3], a[3], u); }
    const MW = w * 1.25, MH = h * 1.25, step = o.step ?? 15;
    K.save(); K.beginPath(); K.rect(x, y, w, h); K.clip();
    K.fillStyle = dark ? vg(K, y, y + h, [[0, '#06204f'], [1, '#03122f']]) : vg(K, y, y + h, [[0, '#d7e7f7'], [1, '#bcd5ee']]); K.fillRect(x, y, w, h);
    glow(K, x + w / 2, y + h / 2, Math.max(w, h) * 0.7, dark ? '#1a5cff' : '#ffffff', 0.25);
    K.translate(x + w / 2, y + h / 2); K.scale(z, z); K.translate(-fu * MW, -fv * MH);
    K.strokeStyle = dark ? 'rgba(90,170,255,0.16)' : 'rgba(40,90,160,0.16)'; K.lineWidth = 2 / z;
    for (let i = 0; i <= 12; i++) { K.beginPath(); K.moveTo(i * MW / 12, 0); K.lineTo(i * MW / 12, MH); K.stroke(); }
    for (let j = 0; j <= 8; j++) { K.beginPath(); K.moveTo(0, j * MH / 8); K.lineTo(MW, j * MH / 8); K.stroke(); }
    const R = o.region, rp = R ? oe((t - (R.t0 ?? 0)) / 0.5) : 0;
    const pts = mapDots(seed, MW, MH, step), rad = step * 0.34;
    for (const [px, py, v] of pts) {
      let col = dark ? (v > 0.25 ? '#8fd0ff' : '#4f9bff') : (v > 0.25 ? '#5a6f8a' : '#8496ae');
      if (R && rp > 0 && Math.hypot(px - R.u * MW, py - R.v * MH) < R.r * MW * rp) col = (Math.sin(t * 6 + px * 0.02) > -0.3) ? '#ff3a48' : '#ff8a90';
      K.fillStyle = col; K.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }
    // route
    if (o.route && o.route.length > 1) {
      const rp = io((t - (o.routeT0 ?? 0)) / (o.routeDur ?? 1.4)); if (rp > 0) {
        K.save(); K.strokeStyle = C.gold; K.lineWidth = 6 / z; K.setLineDash([16 / z, 12 / z]); K.lineDashOffset = -t * 40 / z; K.lineCap = 'round';
        const pts = o.route.map(([u, v]) => [u * MW, v * MH]); let total = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); total += d; }
        let rem = total * rp; K.beginPath(); K.moveTo(pts[0][0], pts[0][1]); let last = pts[0];
        for (let i = 1; i < pts.length && rem > 0; i++) { const d = seglen[i - 1], f = Math.min(1, rem / d); last = [lp(pts[i - 1][0], pts[i][0], f), lp(pts[i - 1][1], pts[i][1], f)]; K.lineTo(last[0], last[1]); rem -= d; }
        K.stroke(); K.setLineDash([]); K.fillStyle = C.gold; K.beginPath(); K.arc(last[0], last[1], 10 / z, 0, TAU); K.fill(); K.restore();
      }
    }
    // pins
    for (const pn of o.pins || []) {
      const pt = t - (pn.t0 ?? 0); if (pt < 0) continue;
      const px = pn.u * MW, py = pn.v * MH, iz = 1 / z;
      for (let k = 0; k < 3; k++) { const rp = ((pt * 0.9 + k / 3) % 1); K.strokeStyle = `rgba(255,60,70,${0.8 * (1 - rp)})`; K.lineWidth = 4 * iz; K.beginPath(); K.ellipse(px, py, rp * 70 * iz, rp * 30 * iz, 0, 0, TAU); K.stroke(); }
      const drop = (1 - oe(pt / 0.35)) * -200 * iz, sq = 1 + rg(pt - 0.35, 4, 8) * 0.25;
      K.save(); K.translate(px, py + drop); K.scale(iz / sq, iz * sq);
      K.fillStyle = 'rgba(0,0,0,0.3)'; K.beginPath(); K.ellipse(0, 4 - drop / iz, 16, 6, 0, 0, TAU); K.fill();
      K.fillStyle = C.red; K.beginPath(); K.moveTo(0, 0); K.bezierCurveTo(-30, -40, -34, -80, 0, -86); K.bezierCurveTo(34, -80, 30, -40, 0, 0); K.fill();
      K.fillStyle = '#fff'; K.beginPath(); K.arc(0, -58, 12, 0, TAU); K.fill();
      K.restore();
      if (pn.label) { const lb = upper(pn.label), lp2 = oe((pt - 0.3) / 0.3); if (lp2 > 0) { K.save(); K.translate(px, py - 100 * iz); K.scale(iz * lp2, iz * lp2); const lw = tw(K, lb, 36, 800, 'barlow', 1) + 32; fillRR(K, -lw / 2, -50, lw, 48, 6, '#ffffff'); K.fillStyle = '#fff'; K.beginPath(); K.moveTo(-10, -3); K.lineTo(10, -3); K.lineTo(0, 10); K.fill(); txt(K, lb, 0, -14, 36, C.ink, { fam: 'barlow', w: 800, align: 'center', ls: 1 }); K.restore(); } }
    }
    K.restore();
  };

  // ═════════════ charts and numbers ═════════════
  TJ.number = (K, str, x, y, size, p, o = {}) => {
    const s = String(str).replace(/\d+([.,]\d+)?/g, m => { const dec = (m.match(/[.,](\d+)/) || [0, ''])[1].length, v = parseFloat(m.replace(',', '.')); const cur = v * oc(p); return dec ? cur.toFixed(dec).replace('.', m.includes(',') ? ',' : '.') : String(Math.round(cur)); });
    K.save(); if (o.glow !== false) { K.shadowColor = alpha(o.color || '#ffffff', 0.5); K.shadowBlur = 30; }
    txt(K, s, x, y, size, o.color || '#ffffff', { fam: 'anton', w: 400, align: o.align || 'center', ls: 1 }); K.restore();
  };
  TJ.bars = (K, x, y, w, h, t, t0, data, o = {}) => {
    const n = data.length, gap = w * 0.06, bw = (w - gap * (n + 1)) / n, mx = o.max ?? Math.max(...data.map(d => d.v)) * 1.12, fmt = o.fmt || (v => String(Math.round(v)));
    K.strokeStyle = 'rgba(160,190,255,0.25)'; K.lineWidth = 2; for (let j = 0; j <= 4; j++) { K.beginPath(); K.moveTo(x, y + h - j * h / 4); K.lineTo(x + w, y + h - j * h / 4); K.stroke(); }
    data.forEach((d, i) => {
      const p = spr(t - t0 - i * 0.12, 1.8, 0.5), bh = Math.max(0, (d.v / mx) * h * p), bx = x + gap + i * (bw + gap), col = d.hot ? C.red : C.cyan;
      K.fillStyle = vg(K, y + h - bh, y + h, [[0, d.hot ? '#ff5a66' : '#7ad8ff'], [1, d.hot ? C.redD : C.blue]]); K.fillRect(bx, y + h - bh, bw, bh);
      K.fillStyle = 'rgba(255,255,255,0.25)'; K.fillRect(bx, y + h - bh, bw, 6);
      if (p > 0.05) txt(K, fmt(d.v * Math.min(1, p)), bx + bw / 2, y + h - bh - 14, Math.min(48, bw * 0.5), d.hot ? '#ffffff' : '#dbe8ff', { fam: 'anton', w: 400, align: 'center' });
      txt(K, upper(d.label || ''), bx + bw / 2, y + h + 40, Math.min(32, bw * 0.34), '#cfdcff', { fam: 'barlow', w: 700, align: 'center', ls: 1 });
      if (d.hot && p > 0.9) glow(K, bx + bw / 2, y + h - bh, bw, col, 0.25 + 0.1 * Math.sin(t * 5));
    });
  };
  TJ.lineChart = (K, x, y, w, h, t, t0, vals, o = {}) => {
    const mn = o.min ?? Math.min(...vals), mx = o.max ?? Math.max(...vals), p = io((t - t0) / (o.dur ?? 1.2));
    K.strokeStyle = 'rgba(160,190,255,0.25)'; K.lineWidth = 2; for (let j = 0; j <= 4; j++) { K.beginPath(); K.moveTo(x, y + j * h / 4); K.lineTo(x + w, y + j * h / 4); K.stroke(); }
    const pts = vals.map((v, i) => [x + i / (vals.length - 1) * w, y + h - (v - mn) / ((mx - mn) || 1) * h]);
    const n = (pts.length - 1) * p, k = Math.floor(n), f = n - k;
    K.save(); K.beginPath(); K.moveTo(pts[0][0], y + h); for (let i = 0; i <= k; i++) K.lineTo(pts[i][0], pts[i][1]);
    let end = pts[k]; if (k < pts.length - 1) { end = [lp(pts[k][0], pts[k + 1][0], f), lp(pts[k][1], pts[k + 1][1], f)]; K.lineTo(end[0], end[1]); }
    K.lineTo(end[0], y + h); K.closePath(); K.fillStyle = vg(K, y, y + h, [[0, alpha(C.cyan, 0.35)], [1, alpha(C.cyan, 0)]]); K.fill();
    K.beginPath(); K.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= k; i++) K.lineTo(pts[i][0], pts[i][1]); K.lineTo(end[0], end[1]);
    K.strokeStyle = C.cyan; K.lineWidth = 7; K.lineJoin = 'round'; K.lineCap = 'round'; K.stroke(); K.restore();
    if (p > 0) { glow(K, end[0], end[1], 40, o.hot === false ? C.cyan : C.red, 0.5 + 0.3 * Math.sin(t * 6)); K.fillStyle = '#fff'; K.beginPath(); K.arc(end[0], end[1], 10, 0, TAU); K.fill(); }
    return end;
  };
  TJ.quote = (K, t, o = {}) => {
    const t0 = o.t0 ?? 0, x = o.x ?? 90, y = o.y ?? 520, w = o.w ?? 900; if (t < t0) return;
    const lt = t - t0;
    txt(K, '“', x - 10, y + 120 + (1 - oe(lt / 0.4)) * 60, 220, alpha(C.red, cl(lt / 0.3)), { fam: 'anton', w: 400 });
    const words = String(o.text || '').split(/\s+/); K.font = font(64, 800); const lines = []; let cur = '';
    for (const wd of words) { const nx = cur ? cur + ' ' + wd : wd; if (K.measureText(nx).width > w - 60 && cur) { lines.push(cur); cur = wd; } else cur = nx; } if (cur) lines.push(cur);
    lines.forEach((L, i) => { const u = oe((lt - 0.15 - i * 0.18) / 0.35); if (u > 0) { K.save(); K.globalAlpha = u; txt(K, L, x + 40 + (1 - u) * 30, y + 160 + i * 82, 64, '#ffffff', { w: 800 }); K.restore(); } });
    if (o.who) { const u = oe((lt - 0.3 - lines.length * 0.18) / 0.3); if (u > 0) { K.save(); K.globalAlpha = u; K.fillStyle = C.red; K.fillRect(x + 40, y + 160 + lines.length * 82 - 10, 60, 6); txt(K, upper(o.who), x + 120, y + 160 + lines.length * 82, 38, C.gold, { fam: 'barlow', w: 800, ls: 1 }); K.restore(); } }
  };
  TJ.full = (K, t, o, fn) => {
    const t0 = o.t0 ?? 0, t1 = o.t1; if (t < t0 || (t1 != null && t >= t1)) return;
    const lt = t - t0;
    K.fillStyle = vg(K, 0, HH, [[0, '#04103a'], [0.5, '#0a2a7a'], [1, '#020a24']]); K.fillRect(0, 0, WW, HH);
    K.save(); K.globalAlpha = 0.18; K.strokeStyle = '#6fc4ff'; K.lineWidth = 2; const off = (t * 30) % 80;
    for (let i = -30; i < 30; i++) { K.beginPath(); K.moveTo(i * 80 + off, 0); K.lineTo(i * 80 + off + 900, HH); K.stroke(); } K.restore();
    glow(K, 540, 900, 700, C.blue, 0.35);
    if (o.title) {
      const ti = upper(o.title), p = oe(lt / 0.4), sz = fit(K, ti, 92, 900, 400, 'anton');
      K.save(); K.beginPath(); K.rect(0, 450, WW * p, 160); K.clip();
      K.fillStyle = '#ffffff'; K.fillRect(60, 470, 960, 120); K.fillStyle = C.red; K.fillRect(60, 470, 14, 120);
      txt(K, ti, 100, 530 + sz * 0.36, sz, C.ink, { fam: 'anton', w: 400 }); K.restore();
      if (o.tag) TJ.badge(K, o.tag, 60, 448, 0.8, t);
    }
    try { if (fn) fn(K, 60, 630, 960, 720, lt); } catch (e) { console.error('TJ.full content: ' + e.message); }
  };

  // ═════════════ icons ═════════════
  const IC = {};
  IC.chip = (K, c) => { fillRR(K, -36, -36, 72, 72, 10, c); K.fillStyle = 'rgba(0,0,0,0.25)'; fillRR(K, -18, -18, 36, 36, 6, 'rgba(0,0,0,0.25)'); K.strokeStyle = c; K.lineWidth = 7; K.lineCap = 'round'; for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) { K.beginPath(); K.moveTo(i * 20, s * 38); K.lineTo(i * 20, s * 52); K.stroke(); K.beginPath(); K.moveTo(s * 38, i * 20); K.lineTo(s * 52, i * 20); K.stroke(); } };
  IC.robot = (K, c, t) => { fillRR(K, -44, -30, 88, 70, 18, c); K.fillStyle = '#071640'; fillRR(K, -32, -16, 64, 34, 12, '#071640'); const b = Math.abs(Math.sin(t * 2)) > 0.97 ? 0.2 : 1; K.fillStyle = '#7af0ff'; K.beginPath(); K.ellipse(-14, 1, 7, 7 * b, 0, 0, TAU); K.fill(); K.beginPath(); K.ellipse(14, 1, 7, 7 * b, 0, 0, TAU); K.fill(); K.strokeStyle = c; K.lineWidth = 6; K.beginPath(); K.moveTo(0, -30); K.lineTo(0, -46); K.stroke(); K.fillStyle = C.red; K.beginPath(); K.arc(0, -50, 7, 0, TAU); K.fill(); fillRR(K, -30, 42, 60, 12, 6, c); };
  IC.phone = (K, c) => { fillRR(K, -28, -50, 56, 100, 12, c); fillRR(K, -21, -40, 42, 74, 5, '#071640'); K.fillStyle = c; K.beginPath(); K.arc(0, 42, 4, 0, TAU); K.fill(); };
  IC.rocket = (K, c, t) => { K.save(); K.rotate(0.6); K.fillStyle = c; K.beginPath(); K.moveTo(0, -56); K.bezierCurveTo(26, -30, 22, 20, 16, 34); K.lineTo(-16, 34); K.bezierCurveTo(-22, 20, -26, -30, 0, -56); K.fill(); K.fillStyle = '#071640'; K.beginPath(); K.arc(0, -16, 10, 0, TAU); K.fill(); K.fillStyle = C.red; K.beginPath(); K.moveTo(-16, 20); K.lineTo(-32, 44); K.lineTo(-12, 36); K.fill(); K.beginPath(); K.moveTo(16, 20); K.lineTo(32, 44); K.lineTo(12, 36); K.fill(); K.fillStyle = C.gold; const f = 14 + Math.sin(t * 30) * 5; K.beginPath(); K.moveTo(-10, 36); K.lineTo(0, 36 + f + 10); K.lineTo(10, 36); K.fill(); K.restore(); };
  IC.money = (K, c) => { K.fillStyle = c; K.beginPath(); K.arc(0, 0, 46, 0, TAU); K.fill(); txt(K, '$', 0, 22, 64, '#071640', { fam: 'anton', w: 400, align: 'center' }); };
  IC.chart = (K, c) => { [[-34, 20], [-10, -4], [14, -24], [38, -44]].forEach(([x, h2], i) => fillRR(K, x - 9, h2, 18, 44 - h2, 4, i === 3 ? C.red : c)); };
  IC.alert = (K, c) => { K.fillStyle = c; K.beginPath(); K.moveTo(0, -48); K.lineTo(50, 40); K.lineTo(-50, 40); K.closePath(); K.fill(); fillRR(K, -5, -18, 10, 34, 4, '#071640'); K.fillStyle = '#071640'; K.beginPath(); K.arc(0, 28, 6, 0, TAU); K.fill(); };
  IC.globe = (K, c, t) => { K.strokeStyle = c; K.lineWidth = 6; K.beginPath(); K.arc(0, 0, 44, 0, TAU); K.stroke(); K.beginPath(); K.ellipse(0, 0, Math.abs(Math.cos(t)) * 20 + 4, 44, 0, 0, TAU); K.stroke(); K.beginPath(); K.moveTo(-44, 0); K.lineTo(44, 0); K.stroke(); };
  IC.lock = (K, c) => { K.strokeStyle = c; K.lineWidth = 10; K.beginPath(); K.arc(0, -14, 22, Math.PI, 0); K.lineTo(22, 0); K.moveTo(-22, 0); K.lineTo(-22, -14); K.stroke(); fillRR(K, -36, -4, 72, 54, 10, c); K.fillStyle = '#071640'; K.beginPath(); K.arc(0, 20, 8, 0, TAU); K.fill(); };
  IC.bolt = (K, c) => { K.fillStyle = c; K.beginPath(); K.moveTo(8, -54); K.lineTo(-30, 8); K.lineTo(-2, 8); K.lineTo(-10, 54); K.lineTo(30, -10); K.lineTo(2, -10); K.closePath(); K.fill(); };
  IC.game = (K, c) => { fillRR(K, -52, -26, 104, 56, 26, c); K.fillStyle = '#071640'; K.fillRect(-36, -4, 26, 8); K.fillRect(-27, -13, 8, 26); K.beginPath(); K.arc(24, -6, 6, 0, TAU); K.arc(36, 8, 6, 0, TAU); K.fill(); };
  IC.car = (K, c) => { K.fillStyle = c; K.beginPath(); K.moveTo(-52, 16); K.lineTo(-44, -6); K.lineTo(-26, -28); K.lineTo(24, -28); K.lineTo(40, -6); K.lineTo(52, 0); K.lineTo(52, 16); K.closePath(); K.fill(); K.fillStyle = '#071640'; K.fillRect(-22, -22, 18, 16); K.fillRect(2, -22, 20, 16); K.beginPath(); K.arc(-28, 18, 11, 0, TAU); K.arc(30, 18, 11, 0, TAU); K.fill(); };
  IC.heart = (K, c, t) => { const s = 1 + Math.max(0, Math.sin(t * 7)) * 0.08; K.scale(s, s); K.fillStyle = c; K.beginPath(); K.moveTo(0, 40); K.bezierCurveTo(-60, 0, -40, -50, 0, -20); K.bezierCurveTo(40, -50, 60, 0, 0, 40); K.fill(); };
  IC.cloud = (K, c) => { K.fillStyle = c; K.beginPath(); K.arc(-20, 6, 24, 0, TAU); K.arc(6, -10, 30, 0, TAU); K.arc(30, 8, 22, 0, TAU); K.fill(); K.fillRect(-20, 6, 50, 24); };
  IC.search = (K, c) => { K.strokeStyle = c; K.lineWidth = 10; K.beginPath(); K.arc(-8, -8, 28, 0, TAU); K.stroke(); K.lineCap = 'round'; K.lineWidth = 14; K.beginPath(); K.moveTo(14, 14); K.lineTo(40, 40); K.stroke(); };
  IC.user = (K, c) => { K.fillStyle = c; K.beginPath(); K.arc(0, -18, 22, 0, TAU); K.fill(); K.beginPath(); K.ellipse(0, 34, 40, 26, 0, Math.PI, 0); K.fill(); };
  IC.building = (K, c) => { fillRR(K, -34, -50, 68, 100, 4, c); K.fillStyle = '#071640'; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) K.fillRect(-24 + i * 18, -40 + j * 22, 10, 12); };
  IC.satellite = (K, c, t) => { K.save(); K.rotate(Math.sin(t) * 0.2); fillRR(K, -14, -14, 28, 28, 4, c); K.fillStyle = '#5aa8ff'; K.fillRect(-58, -10, 38, 20); K.fillRect(20, -10, 38, 20); K.strokeStyle = c; K.lineWidth = 4; K.beginPath(); K.moveTo(0, 14); K.lineTo(0, 30); K.stroke(); K.beginPath(); K.arc(0, 36, 8, Math.PI, 0); K.stroke(); K.restore(); };
  IC.clock = (K, c, t) => { K.strokeStyle = c; K.lineWidth = 8; K.beginPath(); K.arc(0, 0, 44, 0, TAU); K.stroke(); K.lineCap = 'round'; K.lineWidth = 7; K.beginPath(); K.moveTo(0, 0); K.lineTo(Math.cos(t * 0.5 - 1.6) * 20, Math.sin(t * 0.5 - 1.6) * 20); K.stroke(); K.strokeStyle = C.red; K.lineWidth = 4; K.beginPath(); K.moveTo(0, 0); K.lineTo(Math.cos(t * 6 - 1.6) * 34, Math.sin(t * 6 - 1.6) * 34); K.stroke(); };
  IC.fire = (K, c, t) => { const f = Math.sin(t * 12) * 3; K.fillStyle = C.red; K.beginPath(); K.moveTo(0, -54 + f); K.bezierCurveTo(30, -20, 44, 10, 30, 34); K.bezierCurveTo(16, 52, -16, 52, -30, 34); K.bezierCurveTo(-44, 10, -20, -10, 0, -54 + f); K.fill(); K.fillStyle = C.gold; K.beginPath(); K.moveTo(0, -14 - f); K.bezierCurveTo(16, 4, 20, 20, 12, 34); K.bezierCurveTo(4, 44, -4, 44, -12, 34); K.bezierCurveTo(-20, 20, -10, 4, 0, -14 - f); K.fill(); };
  TJ.ICONS = Object.keys(IC);
  TJ.icon = (K, name, x, y, s = 1, col = '#ffffff', t = 0) => { const f = IC[name] || IC.alert; K.save(); K.translate(x, y); K.scale(s, s); f(K, col, t); K.restore(); };
  TJ.iconTile = (K, name, x, y, s = 1, t = 0, o = {}) => {
    K.save(); K.translate(x, y); K.scale(s, s);
    glow(K, 0, 0, 150, o.col || C.cyan, 0.35 + 0.1 * Math.sin(t * 3));
    K.save(); K.shadowColor = 'rgba(0,0,0,0.5)'; K.shadowBlur = 30; K.shadowOffsetY = 14; fillRR(K, -90, -90, 180, 180, 40, o.tile || C.blue); K.restore();
    fillRR(K, -90, -90, 180, 180, 40, vg(K, -90, 90, [[0, shade(o.tile || C.blue, 1.35)], [1, shade(o.tile || C.blue, 0.75)]]));
    K.fillStyle = 'rgba(255,255,255,0.14)'; K.beginPath(); K.ellipse(0, -60, 80, 30, 0, 0, TAU); K.fill();
    TJ.icon(K, name, 0, 4, 1.15, '#ffffff', t);
    K.restore();
    if (o.label) { const lb = upper(o.label), z = fit(K, lb, 44, 420, 800, 'barlow', 1); txt(K, lb, x, y + 130 * s + z * 0.5, z, '#ffffff', { fam: 'barlow', w: 800, align: 'center', ls: 1, shadow: 'rgba(0,0,0,0.6)', blur: 10 }); }
  };
})();
