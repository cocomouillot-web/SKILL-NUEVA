/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════════ cv_kit.js · format "conversa" · PHONE CHAT kit (window.CV) ═══════════════════════════
// A story told as a conversation on a phone: an ORIGINAL generic messaging app (its own violet look, no real app's name, colours
// or icons), drawn entirely with code. Bubbles pop in after typing dots, the chat scrolls with a spring, voice notes play, photos
// and stickers arrive, ticks turn read, reactions pop. Emojis, avatars, photos and stickers are drawn by the kit (no emoji font).
// Every function is a pure function of t and draws on K in SCREEN space (scenes use back() / top(); reel.json "captions": false).
//
// ── HOW A SCENE USES IT ──
//    const CH = CV.chat({ contact: { name: 'Mãe', face: 'mae' }, theme: 'lilas', msgs: [
//      { from: 'them', t: wi(3), text: 'Oi! Tudo bem?' },                       // typing dots before it (0.9 s) are automatic
//      { from: 'me',   t: wi(9), sync: [9, 14] },                                // text = words 9..14, karaoke-synced to the voice
//      { from: 'them', t: wi(16), kind: 'voice', dur: 7, play: [wi(16), wi(22)] },
//      { from: 'them', t: wi(24), kind: 'sticker', e: 'laugh' },
//    ] });
//    SC.x = { noHeadline: () => true, noChrome: true, back(T, K, t) { CV.bg(K, t); CH.draw(K, t); }, top(T, K, t) { CV.captions(K, t); } };
//
// ── CHAT ── CV.chat(cfg) → { draw(K, t, o), msgs, at(i, t) (screen rect of message i), bottom, phone }
//    cfg: { contact: { name, face, status }, theme: 'lilas' | 'noite' | 'menta' | 'areia', msgs: [...], typing: 0.9 (default dots before
//           'them' messages), typeMe: true (my texts are typed in the input bar first), focus: [[t0, t1, msgIndex, zoom]],
//           shake: [t...], buzz: [t...] (phone vibrates, buzz arcs), enter: t (phone springs up from below), deleted: [[t, msgIndex]],
//           keyboard: true, header: true, wallpaper: true }
//    message fields: { from: 'them' | 'me', t, kind, text, sync: [i0, i1], typing (s, 0 = none), react: { e, t }, read (t, ticks turn
//           read; default: the next 'them' message), time ('21:14'), edited, reply: index (quotes an earlier message) }
//    kinds: 'text' (default) · 'voice' { dur (s shown), play: [t0, t1] } · 'image' { pic: 'sunset'|'city'|'dog'|'food'|'doc'|'selfie'|
//           'receipt'|'map'|fn(K, x, y, w, h, t), caption } · 'sticker' { e } · 'emoji' { e: ['laugh', 'laugh'] } (big emoji line) ·
//           'pay' { amount, label } (transfer request card) · 'link' { title, url } · 'deleted' · 'day' { text } · 'sys' { text, col } ·
//           'typing' { t, dur } (dots appear and vanish with no message: someone starts typing and gives up)
//    o (draw): { x, y, s } placement of the phone (default x 80, y 300, s 1), lock: {...} (draw the lock screen instead, see CV.lock),
//           status: t => 'text' (header status override), offline: t (header loses 'online'), over(K, t, ps), screen(K, w, h, t)
//    cfg.deleted: [[t, msgIndex], ...] a message turns into "message deleted" at t and its slot shrinks.
//
// ── PIECES ── (all usable alone)
//    CV.bg(K, t, o)                  backdrop behind the phone: soft gradient, drifting light blobs, floating drawn emojis.
//                                     o: { theme, emojis: ['laugh', ...] | false, alert: 0..1 (red pulse) }
//    CV.phone(K, x, y, s, t, fn, o)  the device (bezel, island, side keys, glass glint); fn(K, w, h) draws the screen in screen-local coords
//                                     (876 × 1640 at s = 1). o: { tilt (deg), dark }
//    CV.statusBar(K, w, t, o) · CV.header(K, w, t, contact, status, o) · CV.inputBar(K, w, y, t, o) · CV.keyboard(K, w, y, t, o)
//    CV.lock(K, w, h, t, o)          lock screen inside the phone: wallpaper, big clock, date, notification stack.
//                                     o: { notes: [{ t0, name, text, face }], clock: '21:14', date }
//    CV.notify(K, t, o)              banner dropping over the top of the screen. o: { t0, t1, name, text, face, x, y, w }
//    CV.face(K, x, y, r, look, t)    avatar: look = preset name ('mae' 'pai' 'filho' 'filha' 'amiga' 'amigo' 'chefe' 'vovo' 'anon' 'bot')
//                                     or { skin, hair, style: 'short'|'long'|'bun'|'curly'|'bald'|'cap'|'pony', bg, glasses, beard, earrings }
//    CV.emoji(K, name, x, y, size, t) drawn emoji: smile laugh rofl cry sob shock angry love think cool skull fire heart thumbs money
//                                     warn party eyes sweat side pray clap check cross 100 sleep
//    CV.sticker(K, name, x, y, size, t, t0)  big die-cut emoji sticker that bounces in.
//    CV.pic(K, kind, x, y, w, h, t)  drawn photo for image messages (see kinds above).
//    CV.bubble(K, x, y, w, h, side, col, o) raw bubble shape with its tail.   CV.ticks(K, x, y, read, col)
//    CV.captions(K, t, o)            narrator caption pill above the phone (screen y 168): Inter 800 white on dark glass, key word in the
//                                     theme accent, word by word. Silenced automatically while a synced bubble says the words.
//        Overrides: CV.capEm = { wordIdx: true }, CV.capNoEm = { firstIdx: true }, CV.capBreak = { wordIdx: true }, CV.capOff = [[t0, t1]],
//        CV.capStyle = { y, size, maxW, maxWords }
//    CV.stamp(K, text, x, y, t, t0, o)  rubber stamp slam over the phone (o: { col, rot, size }).
//    CV.glitch(K, t, t0, dur)        RGB-split glitch bands (a twist).   CV.flash(K, t, t0, a)   CV.screenOff(K, t, t0, t1)
//    CV.say(key)                     UI words in the reel's language (pt / es / en): online typing recording message today deleted
//                                     transfer pay newMessage seen tapToOpen unknown photo voice. Override: reel.json "ui": { "cv_typing": "..." }
//    CV.T                            themes: { lilas, noite, menta, areia } each { bg: [a, b], wall, doodle, me: [a, b], meText, them, themText,
//                                     accent, header, ink, sub, read }
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const CV = window.CV = {};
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
  CV.u = { cl, lp, sm, oc, oe, io, ob, hs, nz, spr, rg };

  // ── colour ──
  const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const rgb = a => `rgb(${a.map(v => Math.round(cl(v, 0, 255))).join(',')})`;
  const shade = (c, k) => { const a = hex(c); return rgb(k < 1 ? a.map(v => v * k) : a.map(v => v + (255 - v) * (k - 1))); };
  const alpha = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
  CV.shade = shade; CV.alpha = alpha;

  // ── themes ──
  const T = CV.T = {
    lilas: { bg: ['#ffd9c7', '#d9c4ff'], wall: '#f1ecff', doodle: 'rgba(120,90,220,0.10)', me: ['#7b4dff', '#a15cff'], meText: '#ffffff', them: '#ffffff', themText: '#1e1a33',
      accent: '#7b4dff', header: '#ffffff', ink: '#1e1a33', sub: '#7c7896', read: '#19c3a3', bar: '#ffffff', key: '#ffffff', kb: '#e4e0f0', dark: false },
    noite: { bg: ['#120e26', '#3a1d5c'], wall: '#14111f', doodle: 'rgba(170,140,255,0.08)', me: ['#6a3dff', '#9a4dff'], meText: '#ffffff', them: '#2a2640', themText: '#f2efff',
      accent: '#b28cff', header: '#1b1830', ink: '#f2efff', sub: '#9a94b8', read: '#3ee0c0', bar: '#1b1830', key: '#3a3652', kb: '#22202f', dark: true },
    menta: { bg: ['#d4fff0', '#c9dcff'], wall: '#eefaf6', doodle: 'rgba(20,150,120,0.10)', me: ['#0f9f8a', '#18c2a2'], meText: '#ffffff', them: '#ffffff', themText: '#12302b',
      accent: '#0f9f8a', header: '#ffffff', ink: '#12302b', sub: '#6d8a84', read: '#3a7bff', bar: '#ffffff', key: '#ffffff', kb: '#dfe9e6', dark: false },
    areia: { bg: ['#ffe9c2', '#ffc9b0'], wall: '#fbf4ea', doodle: 'rgba(200,120,40,0.10)', me: ['#ff6a3d', '#ff8f4d'], meText: '#ffffff', them: '#ffffff', themText: '#33200f',
      accent: '#ff6a3d', header: '#ffffff', ink: '#33200f', sub: '#8f7a66', read: '#2f8cff', bar: '#ffffff', key: '#ffffff', kb: '#efe6da', dark: false },
  };
  const th = n => (typeof n === 'object' && n) ? n : (T[n] || T.lilas);

  // ── fonts ──
  const FONTS = ['500 100px Inter', '600 100px Inter', '700 100px Inter', '800 100px Inter', '800 100px Nunito', '900 100px Nunito', '400 100px Anton'];
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__cv) {
      const wrapped = function (k, src) {
        if (k === '__cvfonts') return Promise.all(FONTS.map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__cv = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__cvfonts')) ASSETS.push(['__cvfonts', '']);
  } catch (e) { console.warn('cv_kit fonts: ' + e.message); }
  const FF = { inter: 'Inter, Fallback, sans-serif', nunito: 'Nunito, Fallback, sans-serif', anton: 'Anton, Fallback, sans-serif' };
  const font = (size, w = 500, fam = 'inter') => `${w} ${size}px ${FF[fam] || fam}`;
  CV.font = font;
  const txt = (K, s, x, y, size, col, o = {}) => { K.save(); K.font = font(size, o.w ?? 500, o.fam || 'inter'); K.fillStyle = col; K.textAlign = o.align || 'left'; K.textBaseline = o.base || 'alphabetic'; if (o.ls) K.letterSpacing = o.ls + 'px'; K.fillText(s, x, y); K.restore(); };
  const tw = (K, s, size, w = 500, fam = 'inter') => { K.save(); K.font = font(size, w, fam); const m = K.measureText(s).width; K.restore(); return m; };
  CV.text = txt; CV.measure = tw;
  const rr = (K, x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); K.beginPath(); K.moveTo(x + r, y); K.arcTo(x + w, y, x + w, y + h, r); K.arcTo(x + w, y + h, x, y + h, r); K.arcTo(x, y + h, x, y, r); K.arcTo(x, y, x + w, y, r); K.closePath(); };
  const fillRR = (K, x, y, w, h, r, f) => { rr(K, x, y, w, h, r); K.fillStyle = f; K.fill(); };
  const vg = (K, y0, y1, stops) => { const g = K.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  const lg = (K, x0, y0, x1, y1, stops) => { const g = K.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  const glow = (K, x, y, r, col, a = 1) => { const g = K.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(col, a)); g.addColorStop(1, alpha(col, 0)); K.fillStyle = g; K.fillRect(x - r, y - r, r * 2, r * 2); };
  const wrap = (K, s, size, w, maxW) => { K.save(); K.font = font(size, w); const words = String(s).split(/\s+/).filter(Boolean); const lines = []; let cur = '';
    for (const wd of words) { const nx = cur ? cur + ' ' + wd : wd; if (K.measureText(nx).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = nx; } if (cur) lines.push(cur);
    const widths = lines.map(L => K.measureText(L).width); K.restore(); return { lines, widths, w: Math.max(0, ...widths) }; };
  CV.g = { rr, fillRR, vg, lg, glow, wrap };

  // ── language ──
  const TX = {
    pt: { online: 'online', typing: 'digitando...', recording: 'gravando áudio...', message: 'Mensagem', today: 'Hoje', deleted: 'Mensagem apagada', transfer: 'Pedido de transferência',
      pay: 'Pagar', newMessage: 'Nova mensagem', seen: 'visto por último hoje', tapToOpen: 'toque para abrir', unknown: 'Número desconhecido', photo: 'Foto', voice: 'Mensagem de voz', now: 'agora', edited: 'editada' },
    es: { online: 'en línea', typing: 'escribiendo...', recording: 'grabando audio...', message: 'Mensaje', today: 'Hoy', deleted: 'Mensaje eliminado', transfer: 'Solicitud de transferencia',
      pay: 'Pagar', newMessage: 'Mensaje nuevo', seen: 'últ. vez hoy', tapToOpen: 'toca para abrir', unknown: 'Número desconocido', photo: 'Foto', voice: 'Mensaje de voz', now: 'ahora', edited: 'editado' },
    en: { online: 'online', typing: 'typing...', recording: 'recording audio...', message: 'Message', today: 'Today', deleted: 'Message deleted', transfer: 'Transfer request',
      pay: 'Pay', newMessage: 'New message', seen: 'last seen today', tapToOpen: 'tap to open', unknown: 'Unknown number', photo: 'Photo', voice: 'Voice message', now: 'now', edited: 'edited' },
  };
  const lang = () => { try { return typeof reelLang === 'function' ? reelLang() : 'en'; } catch (e) { return 'en'; } };
  CV.say = k => { const ui = (typeof REEL !== 'undefined' && REEL && REEL.ui) || {}; if (ui['cv_' + k]) return ui['cv_' + k]; const L = TX[lang()] || TX.en; return L[k] || TX.en[k] || k; };

  // ── words ──
  const WS = () => (typeof WORDS !== 'undefined' && WORDS) || [];
  const clean = w => String(w).replace(/^["“(]+|["”)]+$/g, '');
  CV.words = (i0, i1) => WS().slice(Math.max(0, i0), i1 + 1).map(w => clean(w.w)).join(' ').replace(/^[—–-]\s*/, '');
  CV.clock = (t, base) => { const b = base || CV.clockStart || [21, 14]; const m = b[0] * 60 + b[1] + Math.floor(t / 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  // ═════════════ emojis (drawn, never a font) ═════════════
  const EY = '#ffcf3f', EY2 = '#ffb21e', EL = '#3a2410', ER = '#e0485a';
  function faceBase(K, s, col1 = EY, col2 = EY2) {
    const g = K.createRadialGradient(-s * 0.25, -s * 0.3, s * 0.1, 0, 0, s * 0.55); g.addColorStop(0, shade(col1, 1.12)); g.addColorStop(0.7, col1); g.addColorStop(1, col2);
    K.fillStyle = g; K.beginPath(); K.arc(0, 0, s / 2, 0, TAU); K.fill();
    K.strokeStyle = alpha('#000000', 0.08); K.lineWidth = s * 0.02; K.stroke();
  }
  const dotEyes = (K, s, dy = -0.1, r = 0.065, gap = 0.17) => { K.fillStyle = EL; for (const sx of [-1, 1]) { K.beginPath(); K.ellipse(sx * s * gap, s * dy, s * r * 0.8, s * r * 1.15, 0, 0, TAU); K.fill(); } };
  const arcEyes = (K, s, dy = -0.1, up = true) => { K.strokeStyle = EL; K.lineWidth = s * 0.06; K.lineCap = 'round'; for (const sx of [-1, 1]) { K.beginPath(); if (up) K.arc(sx * s * 0.17, s * dy + s * 0.04, s * 0.08, Math.PI * 1.1, Math.PI * 1.9); else K.arc(sx * s * 0.17, s * dy - s * 0.03, s * 0.08, Math.PI * 0.1, Math.PI * 0.9); K.stroke(); } };
  const smileM = (K, s, w = 0.22, dy = 0.12) => { K.strokeStyle = EL; K.lineWidth = s * 0.055; K.lineCap = 'round'; K.beginPath(); K.arc(0, s * dy - s * 0.08, s * w, Math.PI * 0.2, Math.PI * 0.8); K.stroke(); };
  const openM = (K, s, w = 0.26, h = 0.2, dy = 0.14) => { K.fillStyle = '#5a1e14'; K.beginPath(); K.moveTo(-s * w, s * dy); K.quadraticCurveTo(0, s * dy - s * 0.04, s * w, s * dy); K.quadraticCurveTo(s * w * 0.9, s * (dy + h), 0, s * (dy + h)); K.quadraticCurveTo(-s * w * 0.9, s * (dy + h), -s * w, s * dy); K.fill();
    K.save(); K.clip(); K.fillStyle = '#fff'; K.fillRect(-s * w, s * dy - s * 0.02, s * w * 2, s * 0.07); K.fillStyle = '#ff7a8a'; K.beginPath(); K.ellipse(0, s * (dy + h), s * w * 0.6, s * h * 0.45, 0, 0, TAU); K.fill(); K.restore(); };
  const tear = (K, x, y, s, a = 1) => { K.fillStyle = `rgba(90,180,255,${a})`; K.beginPath(); K.moveTo(x, y - s * 0.09); K.bezierCurveTo(x + s * 0.07, y, x + s * 0.06, y + s * 0.08, x, y + s * 0.08); K.bezierCurveTo(x - s * 0.06, y + s * 0.08, x - s * 0.07, y, x, y - s * 0.09); K.fill(); };
  const heartP = (K, x, y, s, col) => { K.fillStyle = col; K.beginPath(); K.moveTo(x, y + s * 0.35); K.bezierCurveTo(x - s * 0.6, y - s * 0.05, x - s * 0.35, y - s * 0.55, x, y - s * 0.2); K.bezierCurveTo(x + s * 0.35, y - s * 0.55, x + s * 0.6, y - s * 0.05, x, y + s * 0.35); K.fill(); };
  const EM = {
    smile: (K, s) => { faceBase(K, s); dotEyes(K, s); smileM(K, s); K.fillStyle = 'rgba(255,110,110,0.25)'; K.beginPath(); K.arc(-s * 0.27, s * 0.06, s * 0.07, 0, TAU); K.arc(s * 0.27, s * 0.06, s * 0.07, 0, TAU); K.fill(); },
    laugh: (K, s, t) => { faceBase(K, s); arcEyes(K, s, -0.12); openM(K, s, 0.27, 0.22, 0.08); const d = (t * 1.6) % 1; tear(K, -s * 0.33, -s * 0.02 + d * s * 0.2, s, 1 - d * 0.5); tear(K, s * 0.33, -s * 0.02 + ((d + 0.5) % 1) * s * 0.2, s, 1 - ((d + 0.5) % 1) * 0.5); },
    rofl: (K, s, t) => { K.rotate(-0.5); EM.laugh(K, s, t); },
    cry: (K, s, t) => { faceBase(K, s); K.strokeStyle = EL; K.lineWidth = s * 0.05; K.lineCap = 'round'; for (const sx of [-1, 1]) { K.beginPath(); K.moveTo(sx * s * 0.08, -s * 0.2); K.lineTo(sx * s * 0.26, -s * 0.24); K.stroke(); } dotEyes(K, s, -0.07); K.beginPath(); K.arc(0, s * 0.26, s * 0.13, Math.PI * 1.15, Math.PI * 1.85); K.stroke(); tear(K, s * 0.2, s * 0.08 + ((t * 0.9) % 1) * s * 0.12, s * 1.2); },
    sob: (K, s, t) => { faceBase(K, s); arcEyes(K, s, -0.08, false); openM(K, s, 0.2, 0.16, 0.16); const f = (t * 3) % 1; K.fillStyle = 'rgba(90,180,255,0.9)'; for (const sx of [-1, 1]) { K.fillRect(sx * s * 0.17 - s * 0.04, -s * 0.06, s * 0.08, s * 0.5); K.beginPath(); K.arc(sx * s * 0.17, s * 0.44 + f * s * 0.05, s * 0.06, 0, TAU); K.fill(); } },
    shock: (K, s) => { faceBase(K, s); K.fillStyle = '#fff'; for (const sx of [-1, 1]) { K.beginPath(); K.arc(sx * s * 0.17, -s * 0.12, s * 0.11, 0, TAU); K.fill(); } K.fillStyle = EL; for (const sx of [-1, 1]) { K.beginPath(); K.arc(sx * s * 0.17, -s * 0.11, s * 0.05, 0, TAU); K.fill(); } K.fillStyle = '#5a1e14'; K.beginPath(); K.ellipse(0, s * 0.2, s * 0.1, s * 0.13, 0, 0, TAU); K.fill(); K.strokeStyle = EL; K.lineWidth = s * 0.04; K.lineCap = 'round'; for (const sx of [-1, 1]) { K.beginPath(); K.arc(sx * s * 0.17, -s * 0.3, s * 0.08, Math.PI * 1.2, Math.PI * 1.8); K.stroke(); } },
    angry: (K, s) => { faceBase(K, s, '#ff7a4a', '#e0402a'); K.strokeStyle = EL; K.lineWidth = s * 0.06; K.lineCap = 'round'; for (const sx of [-1, 1]) { K.beginPath(); K.moveTo(sx * s * 0.06, -s * 0.14); K.lineTo(sx * s * 0.28, -s * 0.24); K.stroke(); } dotEyes(K, s, -0.05, 0.055); K.beginPath(); K.arc(0, s * 0.3, s * 0.14, Math.PI * 1.15, Math.PI * 1.85); K.stroke(); },
    love: (K, s, t) => { faceBase(K, s); const b = 1 + Math.max(0, Math.sin(t * 8)) * 0.12; for (const sx of [-1, 1]) heartP(K, sx * s * 0.18, -s * 0.1, s * 0.3 * b, ER); openM(K, s, 0.22, 0.14, 0.12); },
    think: (K, s) => { faceBase(K, s); dotEyes(K, s, -0.08); K.strokeStyle = EL; K.lineWidth = s * 0.05; K.lineCap = 'round'; K.beginPath(); K.moveTo(-s * 0.26, -s * 0.28); K.quadraticCurveTo(-s * 0.17, -s * 0.34, -s * 0.08, -s * 0.28); K.stroke(); K.beginPath(); K.moveTo(s * 0.08, -s * 0.24); K.lineTo(s * 0.26, -s * 0.24); K.stroke(); K.beginPath(); K.moveTo(-s * 0.08, s * 0.18); K.lineTo(s * 0.14, s * 0.14); K.stroke(); K.fillStyle = EY2; K.beginPath(); K.ellipse(s * 0.05, s * 0.36, s * 0.16, s * 0.1, -0.3, 0, TAU); K.fill(); K.strokeStyle = shade(EY2, 0.8); K.lineWidth = s * 0.02; K.stroke(); },
    cool: (K, s) => { faceBase(K, s); K.fillStyle = '#1a1a24'; K.beginPath(); K.moveTo(-s * 0.42, -s * 0.18); K.lineTo(s * 0.42, -s * 0.18); K.lineTo(s * 0.36, -s * 0.02); K.quadraticCurveTo(s * 0.18, s * 0.06, s * 0.06, -s * 0.06); K.lineTo(-s * 0.06, -s * 0.06); K.quadraticCurveTo(-s * 0.18, s * 0.06, -s * 0.36, -s * 0.02); K.closePath(); K.fill(); K.fillStyle = 'rgba(255,255,255,0.35)'; K.fillRect(-s * 0.3, -s * 0.14, s * 0.1, s * 0.04); smileM(K, s, 0.2, 0.16); },
    skull: (K, s) => { K.fillStyle = '#f4f1ea'; K.beginPath(); K.arc(0, -s * 0.06, s * 0.4, 0, TAU); K.fill(); fillRR(K, -s * 0.22, s * 0.16, s * 0.44, s * 0.24, s * 0.06, '#f4f1ea'); K.fillStyle = '#2a2430'; for (const sx of [-1, 1]) { K.beginPath(); K.ellipse(sx * s * 0.15, -s * 0.06, s * 0.1, s * 0.12, 0, 0, TAU); K.fill(); } K.beginPath(); K.moveTo(0, s * 0.06); K.lineTo(-s * 0.05, s * 0.14); K.lineTo(s * 0.05, s * 0.14); K.fill(); for (let i = -1; i <= 1; i++) K.fillRect(i * s * 0.09 - s * 0.012, s * 0.24, s * 0.024, s * 0.14); },
    fire: (K, s, t) => { const f = Math.sin(t * 14) * s * 0.03; K.fillStyle = '#ff5a2a'; K.beginPath(); K.moveTo(0, -s * 0.5 + f); K.bezierCurveTo(s * 0.32, -s * 0.18, s * 0.42, s * 0.12, s * 0.3, s * 0.32); K.bezierCurveTo(s * 0.16, s * 0.5, -s * 0.16, s * 0.5, -s * 0.3, s * 0.32); K.bezierCurveTo(-s * 0.42, s * 0.1, -s * 0.12, -s * 0.06, 0, -s * 0.5 + f); K.fill(); K.fillStyle = '#ffc531'; K.beginPath(); K.moveTo(0, -s * 0.12 - f); K.bezierCurveTo(s * 0.16, s * 0.04, s * 0.22, s * 0.2, s * 0.14, s * 0.34); K.bezierCurveTo(s * 0.06, s * 0.44, -s * 0.06, s * 0.44, -s * 0.14, s * 0.34); K.bezierCurveTo(-s * 0.22, s * 0.2, -s * 0.1, s * 0.04, 0, -s * 0.12 - f); K.fill(); },
    heart: (K, s, t) => { const b = 1 + Math.max(0, Math.sin(t * 7)) * 0.1; heartP(K, 0, 0, s * 1.05 * b, ER); K.fillStyle = 'rgba(255,255,255,0.4)'; K.beginPath(); K.ellipse(-s * 0.2, -s * 0.18, s * 0.08, s * 0.05, -0.6, 0, TAU); K.fill(); },
    thumbs: (K, s) => { K.fillStyle = EY; K.beginPath(); K.moveTo(-s * 0.1, -s * 0.06); K.lineTo(s * 0.02, -s * 0.4); K.quadraticCurveTo(s * 0.14, -s * 0.44, s * 0.12, -s * 0.28); K.lineTo(s * 0.08, -s * 0.1); K.lineTo(s * 0.3, -s * 0.1); K.quadraticCurveTo(s * 0.4, -s * 0.06, s * 0.34, s * 0.04); K.lineTo(s * 0.3, s * 0.32); K.quadraticCurveTo(s * 0.26, s * 0.38, s * 0.16, s * 0.38); K.lineTo(-s * 0.1, s * 0.38); K.closePath(); K.fill(); fillRR(K, -s * 0.32, -s * 0.1, s * 0.2, s * 0.5, s * 0.05, '#4a7bff'); K.strokeStyle = EY2; K.lineWidth = s * 0.03; for (let i = 0; i < 3; i++) { K.beginPath(); K.moveTo(s * 0.1, s * 0.04 + i * s * 0.1); K.lineTo(s * 0.32, s * 0.04 + i * s * 0.1); K.stroke(); } },
    money: (K, s) => { K.fillStyle = '#c99a5a'; K.beginPath(); K.moveTo(-s * 0.12, -s * 0.3); K.lineTo(s * 0.12, -s * 0.3); K.lineTo(s * 0.06, -s * 0.18); K.bezierCurveTo(s * 0.46, -s * 0.08, s * 0.46, s * 0.42, 0, s * 0.42); K.bezierCurveTo(-s * 0.46, s * 0.42, -s * 0.46, -s * 0.08, -s * 0.06, -s * 0.18); K.closePath(); K.fill(); txt(K, '$', 0, s * 0.3, s * 0.42, '#3a8a3a', { w: 800, align: 'center' }); K.strokeStyle = '#8a6030'; K.lineWidth = s * 0.03; K.beginPath(); K.moveTo(-s * 0.1, -s * 0.2); K.lineTo(s * 0.1, -s * 0.2); K.stroke(); },
    warn: (K, s) => { K.fillStyle = '#ffc531'; K.lineJoin = 'round'; K.beginPath(); K.moveTo(0, -s * 0.42); K.lineTo(s * 0.46, s * 0.36); K.lineTo(-s * 0.46, s * 0.36); K.closePath(); K.fill(); K.strokeStyle = '#ffc531'; K.lineWidth = s * 0.06; K.stroke(); fillRR(K, -s * 0.04, -s * 0.16, s * 0.08, s * 0.3, s * 0.04, '#2a2010'); K.fillStyle = '#2a2010'; K.beginPath(); K.arc(0, s * 0.24, s * 0.045, 0, TAU); K.fill(); },
    party: (K, s, t) => { faceBase(K, s); arcEyes(K, s, -0.1); smileM(K, s, 0.2, 0.16); K.fillStyle = '#7b4dff'; K.beginPath(); K.moveTo(-s * 0.1, -s * 0.42); K.lineTo(s * 0.22, -s * 0.36); K.lineTo(s * 0.02, -s * 0.78); K.closePath(); K.fill(); for (let i = 0; i < 6; i++) { const a = i + t * 2; K.fillStyle = ['#ff5a7a', '#19c3a3', '#ffc531'][i % 3]; K.fillRect(Math.cos(a) * s * 0.55, Math.sin(a * 1.3) * s * 0.5, s * 0.06, s * 0.06); } },
    eyes: (K, s, t) => { const lx = Math.sin(t * 1.5) * s * 0.06; for (const sx of [-1, 1]) { K.fillStyle = '#fff'; K.beginPath(); K.ellipse(sx * s * 0.2, 0, s * 0.17, s * 0.26, 0, 0, TAU); K.fill(); K.strokeStyle = '#2a2430'; K.lineWidth = s * 0.025; K.stroke(); K.fillStyle = '#2a2430'; K.beginPath(); K.arc(sx * s * 0.2 + lx, s * 0.04, s * 0.08, 0, TAU); K.fill(); } },
    sweat: (K, s) => { faceBase(K, s); arcEyes(K, s, -0.1); smileM(K, s, 0.22, 0.14); tear(K, s * 0.3, -s * 0.26, s * 1.4); },
    side: (K, s) => { faceBase(K, s); K.fillStyle = '#fff'; for (const sx of [-1, 1]) { K.beginPath(); K.ellipse(sx * s * 0.17, -s * 0.1, s * 0.12, s * 0.07, 0, 0, TAU); K.fill(); } K.fillStyle = EL; for (const sx of [-1, 1]) { K.beginPath(); K.arc(sx * s * 0.17 + s * 0.06, -s * 0.1, s * 0.045, 0, TAU); K.fill(); } K.strokeStyle = EL; K.lineWidth = s * 0.05; K.lineCap = 'round'; K.beginPath(); K.moveTo(-s * 0.1, s * 0.2); K.lineTo(s * 0.14, s * 0.18); K.stroke(); },
    pray: (K, s) => { K.fillStyle = EY; for (const sx of [-1, 1]) { K.beginPath(); K.moveTo(0, -s * 0.4); K.quadraticCurveTo(sx * s * 0.3, -s * 0.1, sx * s * 0.24, s * 0.36); K.lineTo(0, s * 0.36); K.closePath(); K.fill(); } K.strokeStyle = EY2; K.lineWidth = s * 0.03; K.beginPath(); K.moveTo(0, -s * 0.38); K.lineTo(0, s * 0.36); K.stroke(); fillRR(K, -s * 0.28, s * 0.32, s * 0.56, s * 0.12, s * 0.04, '#4a7bff'); },
    clap: (K, s, t) => { const o = Math.abs(Math.sin(t * 9)) * s * 0.06; for (const sx of [-1, 1]) { K.save(); K.translate(sx * (s * 0.06 + o), 0); K.rotate(sx * 0.3); fillRR(K, -s * 0.16, -s * 0.36, s * 0.32, s * 0.7, s * 0.14, sx > 0 ? EY : EY2); K.restore(); } },
    check: (K, s) => { fillRR(K, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.18, '#19c38a'); K.strokeStyle = '#fff'; K.lineWidth = s * 0.12; K.lineCap = 'round'; K.lineJoin = 'round'; K.beginPath(); K.moveTo(-s * 0.2, 0); K.lineTo(-s * 0.04, s * 0.16); K.lineTo(s * 0.22, -s * 0.16); K.stroke(); },
    cross: (K, s) => { fillRR(K, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.18, '#ff3b4f'); K.strokeStyle = '#fff'; K.lineWidth = s * 0.12; K.lineCap = 'round'; K.beginPath(); K.moveTo(-s * 0.18, -s * 0.18); K.lineTo(s * 0.18, s * 0.18); K.moveTo(s * 0.18, -s * 0.18); K.lineTo(-s * 0.18, s * 0.18); K.stroke(); },
    100: (K, s) => { K.save(); K.rotate(-0.12); txt(K, '100', 0, s * 0.14, s * 0.52, '#ff3b4f', { w: 800, align: 'center', fam: 'nunito' }); K.strokeStyle = '#ff3b4f'; K.lineWidth = s * 0.05; K.beginPath(); K.moveTo(-s * 0.4, s * 0.24); K.lineTo(s * 0.4, s * 0.24); K.moveTo(-s * 0.36, s * 0.34); K.lineTo(s * 0.36, s * 0.34); K.stroke(); K.restore(); },
    sleep: (K, s, t) => { faceBase(K, s); arcEyes(K, s, -0.06, false); K.strokeStyle = EL; K.lineWidth = s * 0.05; K.beginPath(); K.arc(0, s * 0.22, s * 0.06, 0, TAU); K.stroke(); const z = (t * 0.8) % 1; txt(K, 'z', s * 0.3, -s * 0.3 - z * s * 0.2, s * 0.22, alpha('#5a6cff', 1 - z), { w: 800 }); },
  };
  CV.EMOJIS = Object.keys(EM);
  CV.emoji = (K, name, x, y, size, t = 0) => { const f = EM[name] || EM.smile; K.save(); K.translate(x, y); f(K, size, t); K.restore(); };
  CV.sticker = (K, name, x, y, size, t = 0, t0 = 0) => {
    const dt = t - t0; if (dt < 0) return;
    const p = spr(dt, 2.2, 0.38), r = (rg(dt, 2.2, 3.5) * 14 + Math.sin(t * 2.2) * 2) * D, s = size * (0.3 + 0.7 * p);
    K.save(); K.translate(x, y); K.rotate(r);
    K.save(); K.shadowColor = 'rgba(30,20,60,0.3)'; K.shadowBlur = size * 0.1; K.shadowOffsetY = size * 0.05; K.fillStyle = '#fff'; K.beginPath(); K.arc(0, 0, s * 0.6, 0, TAU); K.fill(); K.restore();
    CV.emoji(K, name, 0, 0, s, t);
    K.restore();
  };

  // ═════════════ avatars ═════════════
  const SK = { light: '#f6d2b5', fair: '#f1c4a0', medium: '#d9a074', tan: '#b97a52', deep: '#7a4a30' };
  const FACES = CV.FACES = {
    mae: { skin: 'fair', hair: '#7a5038', style: 'bun', bg: '#ffb4c8', earrings: '#ffc531', glasses: true },
    pai: { skin: 'medium', hair: '#2a211c', style: 'short', bg: '#9fd0ff', beard: true },
    filho: { skin: 'tan', hair: '#1c1512', style: 'curly', bg: '#b9f0d8' },
    filha: { skin: 'light', hair: '#c9622e', style: 'pony', bg: '#ffd88a' },
    amiga: { skin: 'deep', hair: '#1a1210', style: 'long', bg: '#d9c4ff', earrings: '#ffffff' },
    amigo: { skin: 'light', hair: '#e0b354', style: 'cap', bg: '#ffc2a8', cap: '#3a6bff' },
    chefe: { skin: 'medium', hair: '#bdbdbd', style: 'bald', bg: '#cfd6e6', glasses: true, beard: true },
    vovo: { skin: 'fair', hair: '#e8e8ee', style: 'bun', bg: '#c9f0ff', glasses: true },
    anon: { anon: true, bg: '#c8c6d4' },
    bot: { bot: true, bg: '#7b4dff' },
  };
  CV.face = (K, x, y, r, look = 'anon', t = 0) => {
    const L = typeof look === 'string' ? (FACES[look] || FACES.anon) : look;
    K.save(); K.translate(x, y); K.beginPath(); K.arc(0, 0, r, 0, TAU); K.fillStyle = L.bg || '#d9c4ff'; K.fill(); K.clip();
    if (L.anon) { K.fillStyle = '#f4f3f8'; K.beginPath(); K.arc(0, -r * 0.18, r * 0.36, 0, TAU); K.fill(); K.beginPath(); K.ellipse(0, r * 0.78, r * 0.7, r * 0.52, 0, 0, TAU); K.fill(); K.restore(); return; }
    if (L.bot) { fillRR(K, -r * 0.5, -r * 0.4, r, r * 0.8, r * 0.24, '#fff'); K.fillStyle = L.bg; K.beginPath(); K.arc(-r * 0.2, -r * 0.02, r * 0.1, 0, TAU); K.arc(r * 0.2, -r * 0.02, r * 0.1, 0, TAU); K.fill(); K.restore(); return; }
    const sk = SK[L.skin] || L.skin || SK.fair, hc = L.hair || '#3a2a20';
    // shoulders
    K.fillStyle = L.shirt || shade(L.bg || '#d9c4ff', 0.75); K.beginPath(); K.ellipse(0, r * 1.05, r * 0.78, r * 0.5, 0, 0, TAU); K.fill();
    // back hair
    K.fillStyle = hc;
    if (L.style === 'long') { K.beginPath(); K.ellipse(0, r * 0.1, r * 0.56, r * 0.72, 0, 0, TAU); K.fill(); }
    if (L.style === 'bun') { K.beginPath(); K.arc(0, -r * 0.62, r * 0.22, 0, TAU); K.fill(); }
    if (L.style === 'pony') { K.beginPath(); K.ellipse(r * 0.44, -r * 0.05, r * 0.16, r * 0.36, -0.4, 0, TAU); K.fill(); }
    // neck + head
    K.fillStyle = shade(sk, 0.9); K.fillRect(-r * 0.14, r * 0.2, r * 0.28, r * 0.4);
    K.fillStyle = sk; K.beginPath(); K.ellipse(0, -r * 0.08, r * 0.4, r * 0.46, 0, 0, TAU); K.fill();
    // front hair
    K.fillStyle = hc;
    if (L.style === 'short' || L.style === 'pony' || L.style === 'bun') { K.beginPath(); K.ellipse(0, -r * 0.36, r * 0.42, r * 0.24, 0, Math.PI, 0); K.fill(); K.beginPath(); K.moveTo(-r * 0.42, -r * 0.34); K.quadraticCurveTo(-r * 0.1, -r * 0.2, r * 0.42, -r * 0.34); K.lineTo(r * 0.42, -r * 0.4); K.lineTo(-r * 0.42, -r * 0.4); K.fill(); }
    if (L.style === 'long') { K.beginPath(); K.ellipse(0, -r * 0.34, r * 0.44, r * 0.26, 0, Math.PI, 0); K.fill(); K.beginPath(); K.moveTo(-r * 0.44, -r * 0.34); K.quadraticCurveTo(r * 0.1, -r * 0.12, r * 0.44, -r * 0.4); K.lineTo(-r * 0.4, -r * 0.5); K.fill(); }
    if (L.style === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI * 1.05 + i / 8 * Math.PI * 0.9; K.beginPath(); K.arc(Math.cos(a) * r * 0.38, -r * 0.2 + Math.sin(a) * r * 0.36, r * 0.14, 0, TAU); K.fill(); } }
    if (L.style === 'cap') { K.fillStyle = L.cap || '#3a6bff'; K.beginPath(); K.ellipse(0, -r * 0.32, r * 0.44, r * 0.3, 0, Math.PI, 0); K.fill(); fillRR(K, -r * 0.1, -r * 0.38, r * 0.64, r * 0.1, r * 0.05, shade(L.cap || '#3a6bff', 0.8)); }
    if (L.style === 'bald') { K.fillStyle = hc; K.beginPath(); K.ellipse(-r * 0.4, -r * 0.08, r * 0.06, r * 0.16, 0, 0, TAU); K.ellipse(r * 0.4, -r * 0.08, r * 0.06, r * 0.16, 0, 0, TAU); K.fill(); }
    // face
    const bl = (Math.abs(((t + (L.seed || 0)) % 3.4) - 1.7) < 0.05) ? 0.15 : 1;
    K.fillStyle = '#2a1e1a'; for (const sx of [-1, 1]) { K.beginPath(); K.ellipse(sx * r * 0.15, -r * 0.06, r * 0.045, r * 0.06 * bl, 0, 0, TAU); K.fill(); }
    K.strokeStyle = '#2a1e1a'; K.lineWidth = r * 0.05; K.lineCap = 'round'; K.beginPath(); K.arc(0, r * 0.06, r * 0.13, Math.PI * 0.2, Math.PI * 0.8); K.stroke();
    K.fillStyle = 'rgba(255,110,110,0.22)'; K.beginPath(); K.arc(-r * 0.25, r * 0.08, r * 0.07, 0, TAU); K.arc(r * 0.25, r * 0.08, r * 0.07, 0, TAU); K.fill();
    if (L.glasses) { K.strokeStyle = '#3a2a40'; K.lineWidth = r * 0.035; K.beginPath(); K.arc(-r * 0.15, -r * 0.06, r * 0.11, 0, TAU); K.moveTo(r * 0.26, -r * 0.06); K.arc(r * 0.15, -r * 0.06, r * 0.11, 0, TAU); K.moveTo(-r * 0.04, -r * 0.06); K.lineTo(r * 0.04, -r * 0.06); K.stroke(); }
    if (L.beard) { K.fillStyle = hc; K.beginPath(); K.moveTo(-r * 0.38, -r * 0.02); K.quadraticCurveTo(-r * 0.3, r * 0.42, 0, r * 0.4); K.quadraticCurveTo(r * 0.3, r * 0.42, r * 0.38, -r * 0.02); K.quadraticCurveTo(r * 0.2, r * 0.18, 0, r * 0.16); K.quadraticCurveTo(-r * 0.2, r * 0.18, -r * 0.38, -r * 0.02); K.fill(); K.strokeStyle = '#fff'; K.lineWidth = r * 0.04; K.beginPath(); K.arc(0, r * 0.1, r * 0.1, Math.PI * 0.2, Math.PI * 0.8); K.stroke(); }
    if (L.earrings) { K.fillStyle = L.earrings; K.beginPath(); K.arc(-r * 0.41, r * 0.06, r * 0.04, 0, TAU); K.arc(r * 0.41, r * 0.06, r * 0.04, 0, TAU); K.fill(); }
    K.restore();
  };

  // ═════════════ pictures for image messages ═════════════
  const PICS = {};
  PICS.sunset = (K, x, y, w, h, t) => { K.fillStyle = vg(K, y, y + h, [[0, '#ff8a6a'], [0.5, '#ffc56a'], [0.62, '#ffe0a0'], [0.63, '#3a7bd5'], [1, '#1a3a8a']]); K.fillRect(x, y, w, h); glow(K, x + w * 0.5, y + h * 0.6, w * 0.4, '#fff3c0', 0.8); K.fillStyle = '#fff3c0'; K.beginPath(); K.arc(x + w * 0.5, y + h * 0.6, w * 0.12, Math.PI, 0); K.fill(); K.fillStyle = 'rgba(255,240,200,0.6)'; for (let i = 0; i < 6; i++) K.fillRect(x + w * (0.38 + hs(i) * 0.1), y + h * (0.66 + i * 0.05), w * (0.24 - i * 0.03), 4); K.fillStyle = '#2a1e3a'; K.beginPath(); K.moveTo(x + w * 0.12, y + h); K.quadraticCurveTo(x + w * 0.16, y + h * 0.6, x + w * 0.1, y + h * 0.36); K.lineTo(x + w * 0.13, y + h * 0.36); K.quadraticCurveTo(x + w * 0.2, y + h * 0.62, x + w * 0.17, y + h); K.fill(); for (let i = 0; i < 5; i++) { K.save(); K.translate(x + w * 0.115, y + h * 0.36); K.rotate(-1.4 + i * 0.7 + Math.sin(t + i) * 0.05); K.beginPath(); K.ellipse(w * 0.09, 0, w * 0.1, w * 0.025, 0, 0, TAU); K.fill(); K.restore(); } };
  PICS.city = (K, x, y, w, h, t) => { K.fillStyle = vg(K, y, y + h, [[0, '#1a2a6a'], [1, '#6a4a9a']]); K.fillRect(x, y, w, h); for (let i = 0; i < 8; i++) { const bx = x + i * w / 8, bh = h * (0.3 + hs(i * 3) * 0.5); K.fillStyle = '#1a1430'; K.fillRect(bx, y + h - bh, w / 8 + 2, bh); for (let j = 0; j < 8; j++) if (hs(i * 7 + j) > 0.5) { K.fillStyle = '#ffd88a'; K.fillRect(bx + 8 + (j % 2) * w / 20, y + h - bh + 12 + Math.floor(j / 2) * 22, 8, 10); } } };
  PICS.dog = (K, x, y, w, h, t) => {
    K.fillStyle = vg(K, y, y + h, [[0, '#bfe6ff'], [0.7, '#e6f6ff'], [0.71, '#8ad07a'], [1, '#5aa84a']]); K.fillRect(x, y, w, h);
    const cx = x + w / 2, cy = y + h * 0.56, s = Math.min(w, h) / 300, tl = Math.sin(t * 9) * 0.4;
    K.save(); K.translate(cx, cy); K.scale(s, s);
    K.fillStyle = '#c98a4a'; K.save(); K.translate(70, 60); K.rotate(-0.6 + tl); fillRR(K, -8, -60, 16, 60, 8, '#c98a4a'); K.restore();
    K.beginPath(); K.ellipse(30, 70, 80, 50, 0, 0, TAU); K.fill();
    K.beginPath(); K.ellipse(0, -10, 72, 64, 0, 0, TAU); K.fill();
    K.fillStyle = '#7a4a22'; K.beginPath(); K.ellipse(-62, -40, 24, 50, 0.4, 0, TAU); K.fill(); K.beginPath(); K.ellipse(62, -40, 24, 50, -0.4, 0, TAU); K.fill();
    K.fillStyle = '#f4dcc0'; K.beginPath(); K.ellipse(0, 18, 40, 30, 0, 0, TAU); K.fill();
    K.fillStyle = '#2a1a10'; K.beginPath(); K.arc(-24, -18, 8, 0, TAU); K.arc(24, -18, 8, 0, TAU); K.fill(); K.beginPath(); K.ellipse(0, 6, 14, 10, 0, 0, TAU); K.fill();
    K.fillStyle = '#ff7a8a'; K.beginPath(); K.ellipse(0, 38 + Math.abs(Math.sin(t * 6)) * 4, 12, 16, 0, 0, Math.PI); K.fill();
    K.fillStyle = '#ff4a5a'; fillRR(K, -40, 46, 80, 12, 6, '#ff4a5a'); K.fillStyle = '#ffc531'; K.beginPath(); K.arc(0, 62, 9, 0, TAU); K.fill();
    K.restore();
  };
  PICS.food = (K, x, y, w, h) => { K.fillStyle = '#ffe9d0'; K.fillRect(x, y, w, h); const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.38; K.fillStyle = '#fff'; K.beginPath(); K.arc(cx, cy, r, 0, TAU); K.fill(); K.fillStyle = '#f0b44a'; K.beginPath(); K.moveTo(cx, cy); K.arc(cx, cy, r * 0.82, -0.3, 1.6); K.fill(); K.fillStyle = '#e8413a'; K.beginPath(); K.moveTo(cx, cy); K.arc(cx, cy, r * 0.72, -0.3, 1.6); K.fill(); K.fillStyle = '#ffd36a'; for (let i = 0; i < 8; i++) { K.beginPath(); K.arc(cx + Math.cos(i) * r * 0.4, cy + Math.sin(i * 1.7) * r * 0.3 + r * 0.1, r * 0.07, 0, TAU); K.fill(); } };
  PICS.doc = (K, x, y, w, h) => { K.fillStyle = '#d7dae6'; K.fillRect(x, y, w, h); K.save(); K.translate(x + w / 2, y + h / 2); K.rotate(-0.05); fillRR(K, -w * 0.32, -h * 0.4, w * 0.64, h * 0.8, 6, '#fff'); K.fillStyle = '#c6c9d8'; for (let i = 0; i < 9; i++) K.fillRect(-w * 0.25, -h * 0.3 + i * h * 0.07, w * (0.5 - (i % 3) * 0.08), 6); K.strokeStyle = '#e0485a'; K.lineWidth = 6; K.beginPath(); K.arc(w * 0.14, h * 0.24, w * 0.09, 0, TAU); K.stroke(); K.restore(); };
  PICS.receipt = (K, x, y, w, h) => { K.fillStyle = '#e8e4f4'; K.fillRect(x, y, w, h); K.save(); K.translate(x + w / 2, y + h / 2); K.rotate(0.04); K.fillStyle = '#fff'; K.beginPath(); K.moveTo(-w * 0.26, -h * 0.42); K.lineTo(w * 0.26, -h * 0.42); for (let i = 0; i <= 10; i++) K.lineTo(w * 0.26 - i * w * 0.052, h * 0.42 + (i % 2 ? -10 : 0)); K.closePath(); K.fill(); K.fillStyle = '#b8b4cc'; for (let i = 0; i < 6; i++) K.fillRect(-w * 0.2, -h * 0.3 + i * h * 0.08, w * 0.4, 5); K.fillStyle = '#1e1a33'; K.fillRect(-w * 0.2, h * 0.2, w * 0.4, 10); K.restore(); };
  PICS.map = (K, x, y, w, h, t) => { K.fillStyle = '#eef0e6'; K.fillRect(x, y, w, h); K.strokeStyle = '#ffffff'; K.lineWidth = 18; for (let i = 0; i < 4; i++) { K.beginPath(); K.moveTo(x, y + h * (0.2 + i * 0.22)); K.lineTo(x + w, y + h * (0.1 + i * 0.25)); K.stroke(); K.beginPath(); K.moveTo(x + w * (0.15 + i * 0.25), y); K.lineTo(x + w * (0.2 + i * 0.22), y + h); K.stroke(); } K.fillStyle = '#a8dca0'; fillRR(K, x + w * 0.55, y + h * 0.5, w * 0.2, h * 0.18, 10, '#a8dca0'); const b = Math.abs(Math.sin(t * 4)) * 8; K.fillStyle = '#ff3b4f'; K.beginPath(); K.moveTo(x + w / 2, y + h / 2 - b); K.bezierCurveTo(x + w / 2 - 30, y + h / 2 - 40 - b, x + w / 2 - 30, y + h / 2 - 76 - b, x + w / 2, y + h / 2 - 78 - b); K.bezierCurveTo(x + w / 2 + 30, y + h / 2 - 76 - b, x + w / 2 + 30, y + h / 2 - 40 - b, x + w / 2, y + h / 2 - b); K.fill(); K.fillStyle = '#fff'; K.beginPath(); K.arc(x + w / 2, y + h / 2 - 54 - b, 10, 0, TAU); K.fill(); };
  PICS.selfie = (K, x, y, w, h, t, o = {}) => { K.fillStyle = vg(K, y, y + h, [[0, '#ffd0b0'], [1, '#ff9ab0']]); K.fillRect(x, y, w, h); CV.face(K, x + w / 2, y + h * 0.56, Math.min(w, h) * 0.48, o.face || 'amiga', t); };
  CV.pic = (K, kind, x, y, w, h, t = 0, o = {}) => { K.save(); K.beginPath(); K.rect(x, y, w, h); K.clip(); try { if (typeof kind === 'function') kind(K, x, y, w, h, t); else (PICS[kind] || PICS.sunset)(K, x, y, w, h, t, o); } catch (e) { console.error('CV.pic: ' + e.message); } K.restore(); };

  // ═════════════ phone + chrome ═════════════
  const SW = 876, SH = 1640;
  CV.SW = SW; CV.SH = SH;
  CV.phone = (K, x, y, s, t, fn, o = {}) => {
    const bz = 22, W_ = SW + bz * 2, H_ = SH + bz * 2;
    K.save(); K.translate(x, y); K.scale(s, s); if (o.tilt) { K.translate(W_ / 2, H_ / 2); K.rotate(o.tilt * D); K.translate(-W_ / 2, -H_ / 2); }
    // shadow + body
    K.save(); K.shadowColor = 'rgba(40,20,80,0.35)'; K.shadowBlur = 80; K.shadowOffsetY = 40; fillRR(K, 0, 0, W_, H_, 110, '#141220'); K.restore();
    fillRR(K, 0, 0, W_, H_, 110, lg(K, 0, 0, W_, 0, [[0, '#2e2a3e'], [0.5, '#141220'], [1, '#2e2a3e']]));
    fillRR(K, 4, 4, W_ - 8, H_ - 8, 106, '#0c0a14');
    // side keys
    fillRR(K, -6, 300, 8, 110, 4, '#2e2a3e'); fillRR(K, -6, 440, 8, 110, 4, '#2e2a3e'); fillRR(K, W_ - 2, 360, 8, 170, 4, '#2e2a3e');
    // screen
    K.save(); rr(K, bz, bz, SW, SH, 88); K.clip(); K.translate(bz, bz);
    try { fn(K, SW, SH); } catch (e) { console.error('CV.phone screen: ' + e.message); }
    // island
    fillRR(K, SW / 2 - 110, 20, 220, 62, 31, '#05040a'); K.fillStyle = '#16142a'; K.beginPath(); K.arc(SW / 2 + 70, 51, 12, 0, TAU); K.fill();
    // glass glint
    K.fillStyle = 'rgba(255,255,255,0.05)'; K.beginPath(); K.moveTo(SW * 0.55, 0); K.lineTo(SW, 0); K.lineTo(SW, SH * 0.25); K.closePath(); K.fill();
    K.restore();
    K.restore();
  };
  CV.statusBar = (K, w, t, o = {}) => {
    const col = o.col || '#1e1a33';
    txt(K, o.clock || CV.clock(t), 72, 64, 32, col, { w: 700 });
    // signal / wifi / battery
    K.fillStyle = col; for (let i = 0; i < 4; i++) fillRR(K, w - 210 + i * 14, 62 - 8 - i * 6, 9, 8 + i * 6, 2, col);
    K.strokeStyle = col; K.lineWidth = 5; K.lineCap = 'round'; for (let i = 0; i < 3; i++) { K.beginPath(); K.arc(w - 128, 66, 8 + i * 9, -Math.PI * 0.75, -Math.PI * 0.25); K.stroke(); }
    K.lineWidth = 3; rr(K, w - 100, 44, 50, 24, 7); K.stroke(); fillRR(K, w - 96, 48, 34, 16, 4, col); fillRR(K, w - 48, 51, 5, 10, 2, col);
  };
  CV.header = (K, w, t, contact = {}, status = '', o = {}) => {
    const th_ = th(o.theme), y = 92, h = 130;
    K.fillStyle = th_.header; K.fillRect(0, 0, w, y + h);
    K.fillStyle = alpha('#000000', th_.dark ? 0.3 : 0.06); K.fillRect(0, y + h, w, 3);
    // back chevron + unread count
    K.strokeStyle = th_.accent; K.lineWidth = 7; K.lineCap = 'round'; K.lineJoin = 'round'; K.beginPath(); K.moveTo(64, y + 40); K.lineTo(40, y + 64); K.lineTo(64, y + 88); K.stroke();
    CV.face(K, 140, y + 64, 50, contact.face || 'anon', t);
    if (contact.online !== false && status && status !== '') { K.fillStyle = th_.header; K.beginPath(); K.arc(176, y + 100, 13, 0, TAU); K.fill(); K.fillStyle = '#2fd07a'; K.beginPath(); K.arc(176, y + 100, 9, 0, TAU); K.fill(); }
    const name = contact.name || CV.say('unknown'); let ns = 42; while (ns > 28 && tw(K, name, ns, 700) > w - 420) ns -= 2;
    txt(K, name, 210, y + (status ? 58 : 76), ns, th_.ink, { w: 700 });
    if (status) txt(K, status, 210, y + 100, 30, /\.\.\.$/.test(status) ? th_.accent : th_.sub, { w: 600 });
    // call icons (generic outlines)
    K.strokeStyle = th_.accent; K.lineWidth = 5; rr(K, w - 200, y + 46, 52, 38, 10); K.stroke(); K.beginPath(); K.moveTo(w - 146, y + 58); K.lineTo(w - 130, y + 48); K.lineTo(w - 130, y + 82); K.lineTo(w - 146, y + 72); K.stroke();
    K.beginPath(); K.moveTo(w - 92, y + 48); K.quadraticCurveTo(w - 96, y + 76, w - 62, y + 88); K.lineTo(w - 54, y + 76); K.lineTo(w - 66, y + 68); K.lineTo(w - 74, y + 74); K.quadraticCurveTo(w - 82, y + 68, w - 84, y + 58); K.lineTo(w - 78, y + 50); K.lineTo(w - 86, y + 40); K.closePath(); K.stroke();
  };
  CV.inputBar = (K, w, y, t, o = {}) => {
    const th_ = th(o.theme), typed = o.text || '';
    K.fillStyle = th_.bar; K.fillRect(0, y, w, 96);
    fillRR(K, 96, y + 14, w - 220, 68, 34, th_.dark ? '#2a2640' : '#f1eff8');
    // emoji + clip icons
    K.strokeStyle = th_.sub; K.lineWidth = 4.5; K.beginPath(); K.arc(140, y + 48, 18, 0, TAU); K.stroke(); K.fillStyle = th_.sub; K.beginPath(); K.arc(133, y + 43, 3, 0, TAU); K.arc(147, y + 43, 3, 0, TAU); K.fill(); K.beginPath(); K.arc(140, y + 50, 9, 0.2, Math.PI - 0.2); K.stroke();
    K.beginPath(); K.moveTo(44, y + 48); K.lineTo(72, y + 48); K.moveTo(58, y + 34); K.lineTo(58, y + 62); K.stroke();
    if (typed) {
      // long drafts scroll left so the caret stays in view; the left edge fades out instead of a hard cut
      const fieldC = th_.dark ? '#2a2640' : '#f1eff8', x0 = 176, x1 = w - 150;
      K.save(); K.beginPath(); K.rect(x0 - 8, y + 14, x1 - x0 + 22, 68); K.clip();
      const fsz = 38, tw_ = tw(K, typed, fsz, 500), off = Math.max(0, tw_ - (x1 - x0));
      txt(K, typed, x0 - off, y + 61, fsz, th_.ink, { w: 500 });
      if (Math.floor(t * 2.2) % 2 === 0) { K.fillStyle = th_.accent; K.fillRect(x0 + 4 + tw_ - off, y + 28, 4, 42); }
      if (off > 0) { const fw = 90, g = K.createLinearGradient(x0 - 8, 0, x0 - 8 + fw, 0); g.addColorStop(0, fieldC); g.addColorStop(0.35, fieldC); g.addColorStop(1, fieldC + '00'); K.fillStyle = g; K.fillRect(x0 - 8, y + 14, fw, 68); }
      K.restore();
    } else txt(K, CV.say('message'), 176, y + 61, 36, th_.sub, { w: 500 });
    // send / mic button
    const bx = w - 72, by = y + 48, pr = o.press ? 1 - 0.15 * Math.sin(cl(o.press) * Math.PI) : 1;
    K.save(); K.translate(bx, by); K.scale(pr, pr); K.fillStyle = lg(K, -36, -36, 36, 36, [[0, th_.me[0]], [1, th_.me[1]]]); K.beginPath(); K.arc(0, 0, 38, 0, TAU); K.fill();
    K.fillStyle = '#fff';
    if (typed) { K.beginPath(); K.moveTo(-14, -16); K.lineTo(18, 0); K.lineTo(-14, 16); K.lineTo(-8, 0); K.closePath(); K.fill(); }
    else { fillRR(K, -9, -20, 18, 28, 9, '#fff'); K.strokeStyle = '#fff'; K.lineWidth = 4; K.beginPath(); K.arc(0, -4, 15, 0.1, Math.PI - 0.1); K.moveTo(0, 11); K.lineTo(0, 20); K.stroke(); }
    K.restore();
  };
  const KROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  CV.keyboard = (K, w, y, t, o = {}) => {
    const th_ = th(o.theme), key = (o.key || '').toLowerCase();
    K.fillStyle = th_.kb; K.fillRect(0, y, w, 600);
    const kw = (w - 40) / 10, kh = 92;
    KROWS.forEach((row, ri) => {
      const off = ri === 0 ? 20 : ri === 1 ? 20 + kw / 2 : 20 + kw * 1.5;
      [...row].forEach((ch, ci) => {
        const kx = off + ci * kw + 5, ky = y + 20 + ri * (kh + 18), hot = key === ch;
        K.save(); K.shadowColor = 'rgba(0,0,0,0.18)'; K.shadowOffsetY = 3; fillRR(K, kx, ky, kw - 10, kh, 12, hot ? th_.accent : th_.key); K.restore();
        txt(K, ch, kx + (kw - 10) / 2, ky + kh * 0.66, 40, hot ? '#fff' : th_.ink, { w: 500, align: 'center' });
        if (hot) { K.save(); K.shadowColor = 'rgba(0,0,0,0.25)'; K.shadowBlur = 16; fillRR(K, kx - 8, ky - 110, kw + 6, 110, 16, th_.key); K.restore(); txt(K, ch, kx + (kw - 10) / 2, ky - 34, 56, th_.ink, { w: 600, align: 'center' }); }
      });
    });
    const sy = y + 20 + 3 * (kh + 18);
    fillRR(K, 20 + kw * 2.5, sy, kw * 5, kh, 12, key === ' ' ? th_.accent : th_.key);
  };

  // ═════════════ bubbles ═════════════
  CV.bubble = (K, x, y, w, h, side, col, o = {}) => {
    const r = Math.min(o.r ?? 38, h / 2), tail = o.tail !== false;
    K.beginPath();
    if (side === 'me') {
      K.moveTo(x + r, y); K.lineTo(x + w - r, y); K.arcTo(x + w, y, x + w, y + r, r); K.lineTo(x + w, y + h - (tail ? 12 : r));
      if (tail) { K.quadraticCurveTo(x + w + 2, y + h, x + w + 18, y + h + 2); K.quadraticCurveTo(x + w - 10, y + h + 6, x + w - 26, y + h - 2); K.lineTo(x + r, y + h); }
      else { K.arcTo(x + w, y + h, x + w - r, y + h, r); K.lineTo(x + r, y + h); }
      K.arcTo(x, y + h, x, y + h - r, r); K.lineTo(x, y + r); K.arcTo(x, y, x + r, y, r);
    } else {
      K.moveTo(x + w - r, y); K.lineTo(x + r, y); K.arcTo(x, y, x, y + r, r); K.lineTo(x, y + h - (tail ? 12 : r));
      if (tail) { K.quadraticCurveTo(x - 2, y + h, x - 18, y + h + 2); K.quadraticCurveTo(x + 10, y + h + 6, x + 26, y + h - 2); K.lineTo(x + w - r, y + h); }
      else { K.arcTo(x, y + h, x + r, y + h, r); K.lineTo(x + w - r, y + h); }
      K.arcTo(x + w, y + h, x + w, y + h - r, r); K.lineTo(x + w, y + r); K.arcTo(x + w, y, x + w - r, y, r);
    }
    K.closePath(); K.fillStyle = col; K.fill();
  };
  CV.ticks = (K, x, y, read, col) => { K.strokeStyle = col; K.lineWidth = 3.6; K.lineCap = 'round'; K.lineJoin = 'round'; for (const dx of read != null ? [0, 11] : [5]) { K.beginPath(); K.moveTo(x + dx - 10, y - 1); K.lineTo(x + dx - 4, y + 6); K.lineTo(x + dx + 8, y - 8); K.stroke(); } };

  // ═════════════ backdrop ═════════════
  CV.bg = (K, t, o = {}) => {
    const th_ = th(o.theme);
    K.fillStyle = lg(K, 0, 0, WW * 0.4, HH, [[0, th_.bg[0]], [1, th_.bg[1]]]); K.fillRect(0, 0, WW, HH);
    for (let i = 0; i < 6; i++) { const x = (hs(i * 3.3) * WW + Math.sin(t * 0.3 + i) * 80), y = hs(i * 7.1) * HH + Math.cos(t * 0.25 + i * 2) * 80; glow(K, x, y, 260 + hs(i) * 200, i % 2 ? '#ffffff' : th_.accent, th_.dark ? 0.12 : 0.22); }
    if (o.alert) { K.save(); K.globalAlpha = cl(o.alert) * (0.35 + 0.2 * Math.sin(t * 7)); K.fillStyle = '#ff2a4a'; K.fillRect(0, 0, WW, HH); K.restore(); }
    const ems = o.emojis === false ? [] : (o.emojis || ['laugh', 'heart', 'shock', 'fire', 'think', 'love']);
    for (let i = 0; i < Math.min(10, ems.length * 2); i++) { const x = 40 + hs(i * 5.1) * 1000, y = HH - ((t * (30 + hs(i) * 30) + hs(i * 9) * HH) % (HH + 200)) + 100, s = 54 + hs(i * 2) * 40;
      K.save(); K.globalAlpha = 0.5; K.translate(x, y); K.rotate(Math.sin(t + i) * 0.3); CV.emoji(K, ems[i % ems.length], 0, 0, s, t); K.restore(); }
  };

  // ═════════════ wallpaper doodles ═════════════
  const tileCache = {};
  function doodleTile(col) {
    if (tileCache[col]) return tileCache[col];
    const c = document.createElement('canvas'); c.width = 300; c.height = 300; const g = c.getContext('2d'); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
    const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr_ = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_); } g.closePath(); g.stroke(); };
    const heart = (x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 0.6, y - s * 0.05, x - s * 0.35, y - s * 0.55, x, y - s * 0.2); g.bezierCurveTo(x + s * 0.35, y - s * 0.55, x + s * 0.6, y - s * 0.05, x, y + s * 0.35); g.stroke(); };
    star(50, 50, 18); heart(200, 70, 34); g.beginPath(); g.arc(120, 160, 16, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(220, 180); g.quadraticCurveTo(240, 160, 260, 180); g.quadraticCurveTo(280, 200, 300, 180); g.stroke();
    g.beginPath(); g.moveTo(30, 230); g.lineTo(70, 230); g.moveTo(50, 210); g.lineTo(50, 250); g.stroke();
    star(250, 270, 12); g.beginPath(); g.arc(150, 260, 6, 0, TAU); g.fill(); g.beginPath(); g.arc(90, 90, 5, 0, TAU); g.fill();
    // a tiny chat bubble doodle
    g.beginPath(); g.moveTo(180, 230); g.lineTo(230, 230); g.quadraticCurveTo(240, 230, 240, 240); g.lineTo(240, 255); g.quadraticCurveTo(240, 265, 230, 265); g.lineTo(195, 265); g.lineTo(184, 276); g.lineTo(186, 265); g.quadraticCurveTo(170, 265, 170, 255); g.lineTo(170, 240); g.quadraticCurveTo(170, 230, 180, 230); g.stroke();
    return (tileCache[col] = c);
  }
  CV.wallpaper = (K, x, y, w, h, t, o = {}) => { const th_ = th(o.theme); K.fillStyle = th_.wall; K.fillRect(x, y, w, h); if (o.doodles !== false) { K.save(); K.beginPath(); K.rect(x, y, w, h); K.clip(); K.fillStyle = K.createPattern(doodleTile(th_.doodle), 'repeat'); K.translate(0, -((t * 6) % 300)); K.fillRect(x, y, w, h + 300); K.restore(); } };

  // ═════════════ notification banner + lock screen ═════════════
  function appIcon(K, x, y, s) { K.save(); K.translate(x, y); fillRR(K, -s / 2, -s / 2, s, s, s * 0.26, lg(K, -s / 2, -s / 2, s / 2, s / 2, [[0, '#7b4dff'], [1, '#c45cff']])); K.fillStyle = '#fff'; K.beginPath(); K.ellipse(0, -s * 0.04, s * 0.3, s * 0.24, 0, 0, TAU); K.fill(); K.beginPath(); K.moveTo(-s * 0.18, s * 0.12); K.lineTo(-s * 0.24, s * 0.3); K.lineTo(-s * 0.02, s * 0.18); K.fill(); K.fillStyle = '#7b4dff'; for (let i = -1; i <= 1; i++) { K.beginPath(); K.arc(i * s * 0.11, -s * 0.04, s * 0.04, 0, TAU); K.fill(); } K.restore(); }
  CV.appIcon = appIcon;
  CV.note = (K, x, y, w, t, o = {}) => {
    const k = o.k ?? 1, h = 150 * k;
    K.save(); K.shadowColor = 'rgba(20,10,40,0.25)'; K.shadowBlur = 30; K.shadowOffsetY = 10; fillRR(K, x, y, w, h, 36 * k, o.dark ? 'rgba(40,36,60,0.92)' : 'rgba(255,255,255,0.94)'); K.restore();
    if (o.face) CV.face(K, x + 70 * k, y + h / 2, 44 * k, o.face, t); else appIcon(K, x + 70 * k, y + h / 2, 80 * k);
    if (o.face) appIcon(K, x + 100 * k, y + h / 2 + 32 * k, 34 * k);
    const ink = o.dark ? '#f2efff' : '#1e1a33', sub = o.dark ? '#b8b2d4' : '#6a6680';
    txt(K, o.name || CV.say('newMessage'), x + 140 * k, y + 62 * k, 36 * k, ink, { w: 700 });
    txt(K, o.time || CV.say('now'), x + w - 28 * k, y + 58 * k, 26 * k, sub, { w: 500, align: 'right' });
    let s = String(o.text || ''); K.save(); K.font = font(34 * k, 500); while (s.length > 3 && K.measureText(s).width > w - 170 * k) s = s.slice(0, -2); if (s !== String(o.text || '')) s = s.replace(/\s*\S?$/, '') + '…'; K.restore();
    txt(K, s, x + 140 * k, y + 108 * k, 34 * k, ink, { w: 500 });
    return h;
  };
  CV.notify = (K, t, o = {}) => {
    const t0 = o.t0 ?? 0, t1 = o.t1; if (t < t0) return; const out = t1 != null ? oc((t - t1) / 0.35) : 0; if (out >= 1) return;
    const p = spr(t - t0, 1.8, 0.62), x = o.x ?? 120, w = o.w ?? 840, y = (o.y ?? 340) - (1 - p) * 260 - out * 300;
    K.save(); K.globalAlpha = cl((t - t0) / 0.15) * (1 - out); CV.note(K, x, y, w, t, o); K.restore();
  };
  CV.lock = (K, w, h, t, o = {}) => {
    const th_ = th(o.theme);
    K.fillStyle = lg(K, 0, 0, w * 0.3, h, [[0, o.wall1 || '#4a2a9a'], [0.6, o.wall2 || '#c45cff'], [1, '#ff9a8a']]); K.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) glow(K, hs(i * 3) * w, hs(i * 5) * h * 0.8 + Math.sin(t * 0.4 + i) * 40, 220, '#ffffff', 0.12);
    CV.statusBar(K, w, t, { col: '#ffffff', clock: ' ' });
    txt(K, o.date || '', w / 2, 230, 36, 'rgba(255,255,255,0.9)', { w: 600, align: 'center' });
    txt(K, o.clock || CV.clock(t), w / 2, 410, 190, '#ffffff', { w: 700, align: 'center', fam: 'inter' });
    let y = 520;
    for (const n of o.notes || []) { const dt = t - (n.t0 ?? 0); if (dt < 0) continue; const p = spr(dt, 2, 0.6); K.save(); K.globalAlpha = cl(dt / 0.15); K.translate(0, (1 - p) * -60); const nh = CV.note(K, 30, y, w - 60, t, Object.assign({ dark: false, k: o.noteK ?? 1.2 }, n)); K.restore(); y += (nh + 20) * cl(p * 1.3); }
    fillRR(K, w / 2 - 110, h - 140, 220, 10, 5, 'rgba(255,255,255,0.8)');
  };

  // ═════════════ the chat ═════════════
  const BF = 44, BLH = 56, PADX = 30, PADY = 22, MAXW = 600, GAP = 16;
  CV.chat = (cfg = {}) => {
    const ch = { cfg, msgs: (cfg.msgs || []).map((m, i) => Object.assign({ i, from: 'them', kind: 'text' }, m)) };
    const theme = th(cfg.theme);
    const MC = document.createElement('canvas').getContext('2d');
    // resolve text, times, typing, reads
    ch.msgs.forEach((m, i) => {
      if (m.sync && m.text == null) m.text = CV.words(m.sync[0], m.sync[1]);
      if (m.sync && m.t == null) m.t = Math.max(0, wi(m.sync[0]) - 0.12);
      if (m.t == null) m.t = i;
      if (m.kind === 'text' && m.text != null) m.text = String(m.text);
    });
    ch.msgs.forEach((m, i) => {
      if (m.typing == null) m.typing = (m.from === 'them' && ['text', 'voice', 'image', 'sticker', 'emoji', 'pay', 'link'].includes(m.kind)) ? (cfg.typing ?? 0.9) : 0;
      const prev = ch.msgs.slice(0, i).reverse().find(q => !['day', 'sys'].includes(q.kind));
      if (m.typing && prev) m.typing = Math.max(0, Math.min(m.typing, m.t - prev.t - 0.35));
      if (m.from === 'me' && m.read == null) { const nx = ch.msgs.slice(i + 1).find(q => q.from === 'them'); m.read = nx ? nx.t - (nx.typing || 0) : null; }
      if (m.from === 'me' && m.kind === 'text' && (m.typed ?? cfg.typeMe ?? true)) { const dur = Math.min(1.1, Math.max(0.45, m.text.length * 0.045)); const prevT = prev ? prev.t + 0.3 : m.t - dur; m.typeT0 = Math.max(prevT, m.t - dur); }
    });
    // measure (lazily, on the first frame: fonts are loaded by then)
    let measured = false;
    ch.measure = () => { if (measured) return; measured = true; ch.msgs.forEach(m => {
      const k = m.kind;
      if (k === 'text' || k === 'deleted') {
        const s = k === 'deleted' ? CV.say('deleted') : m.text; const W_ = wrap(MC, s, BF, 500, MAXW);
        m.lines = W_.lines; m.w = Math.max(W_.w + PADX * 2 + (m.from === 'me' ? 64 : 0), 170); m.h = W_.lines.length * BLH + PADY * 2 + 26;
        // word positions for karaoke
        if (m.sync) { MC.font = font(BF, 500); const sp = MC.measureText(' ').width; m.wpos = []; let wi_ = m.sync[0];
          W_.lines.forEach((L, li) => { let x = 0; for (const wd of L.split(' ')) { const ww = MC.measureText(wd).width; m.wpos.push({ wd, x, li, w: ww, i: wi_++ }); x += ww + sp; } }); }
      } else if (k === 'voice') { m.w = 560; m.h = 128; }
      else if (k === 'image') { m.w = 520; m.h = 380 + (m.caption ? 70 : 0) + 18; }
      else if (k === 'sticker') { m.w = 260; m.h = 260; }
      else if (k === 'emoji') { const n = (m.e || ['laugh']).length; m.w = n * 130 + 20; m.h = 150; }
      else if (k === 'pay') { m.w = 560; m.h = 300; }
      else if (k === 'link') { m.w = 600; m.h = 300; }
      else if (k === 'typing') { m.w = 180; m.h = 104; }
      else if (k === 'day' || k === 'sys') { const s = k === 'day' ? (m.text || CV.say('today')) : m.text || ''; const W_ = wrap(MC, s, 30, 600, 640); m.lines = W_.lines; m.w = W_.w + 56; m.h = W_.lines.length * 40 + 30; }
      else { m.w = 300; m.h = 100; }
    }); };
    const TH = 104; // typing bubble height
    ch.deleted = cfg.deleted || [];
    const DELH = 96;
    const slot = (m, t) => {
      if (m.kind === 'typing') { const d = m.dur ?? 1; if (t < m.t) return 0; if (t < m.t + d) return (TH + GAP) * spr(t - m.t, 2.4, 0.55); return lp(TH + GAP, 0, spr(t - m.t - d, 2.4, 0.7)); }
      const dl = ch.deleted.find(d => d[1] === m.i);
      if (dl && t >= dl[0]) return lp(m.h + GAP, DELH + GAP, spr(t - dl[0], 2.4, 0.6));
      const rx_ = m.react && t >= m.react.t ? 42 * spr(t - m.react.t, 2.4, 0.6) : 0;
      if (m.typing > 0) { const tT = m.t - m.typing; if (t < tT) return 0; if (t < m.t) return (TH + GAP) * spr(t - tT, 2.4, 0.55); return lp(TH + GAP, m.h + GAP, spr(t - m.t, 2.4, 0.5)) + rx_; }
      const base = t < m.t ? 0 : (m.h + GAP) * spr(t - m.t, 2.4, 0.5);
      return base + (m.react && t >= m.react.t ? 42 * spr(t - m.react.t, 2.4, 0.6) : 0);
    };
    ch.layout = (t, bottom) => {
      ch.measure(); const out = []; let y = bottom;
      for (let i = ch.msgs.length - 1; i >= 0; i--) { const m = ch.msgs[i], s = slot(m, t); if (s <= 0.01 && t < m.t - (m.typing || 0)) continue; out.unshift({ m, bottom: y, s }); y -= s; }
      return out;
    };
    ch.bottom = 1068;
    ch.at = (i, t, o = {}) => { const ps = o.x != null ? o : { x: 80, y: 300, s: 1 }; const L = ch.layout(t, ch.bottom).find(q => q.m.i === i); if (!L) return null; const m = L.m; const bx = m.from === 'me' ? SW - 34 - m.w : (['day', 'sys'].includes(m.kind) ? (SW - m.w) / 2 : 34);
      return { x: ps.x + (22 + bx) * ps.s, y: ps.y + (22 + L.bottom - m.h - GAP) * ps.s, w: m.w * ps.s, h: m.h * ps.s, cx: ps.x + (22 + bx + m.w / 2) * ps.s, cy: ps.y + (22 + L.bottom - GAP - m.h / 2) * ps.s }; };

    function drawMsg(K, m, x, y, t, o) {
      const age = t - m.t, me = m.from === 'me', k = m.kind;
      const delAt = ch.deleted.concat(o.deleted || []).find(d => d[1] === m.i), deleted = k === 'deleted' || (delAt && t >= delAt[0]);
      const p = spr(age, 2.6, 0.45), a = cl(age / 0.1);
      const ax = me ? x + m.w : x, ay = y + m.h;
      K.save(); K.globalAlpha *= a; K.translate(ax, ay); K.scale(0.55 + 0.45 * p, 0.55 + 0.45 * p); K.translate(-ax, -ay);
      if (deleted && (k === 'text' || k === 'deleted' || delAt)) {
        const fl = delAt ? cl((t - delAt[0]) / 0.25) : 1;
        if (fl < 1) { K.save(); K.globalAlpha *= 1 - fl; drawContent(K, m, x, y, t, o); K.restore(); }
        K.save(); K.globalAlpha *= fl; const w = Math.max(360, tw(K, CV.say('deleted'), 40, 500) + 120), bx = me ? x + m.w - w : x, h = 96;
        CV.bubble(K, bx, y + m.h - h, w, h, m.from, me ? alpha(theme.me[0], 0.35) : alpha(theme.them, 0.75));
        K.strokeStyle = theme.sub; K.lineWidth = 4; K.beginPath(); K.arc(bx + 50, y + m.h - h / 2, 15, 0, TAU); K.moveTo(bx + 40, y + m.h - h / 2 + 10); K.lineTo(bx + 60, y + m.h - h / 2 - 10); K.stroke();
        K.save(); K.font = 'italic ' + font(38, 500); K.fillStyle = theme.sub; K.fillText(CV.say('deleted'), bx + 80, y + m.h - h / 2 + 13); K.restore();
        K.restore();
      } else drawContent(K, m, x, y, t, o);
      K.restore();
    }
    function drawReact(K, m, x, y, t) {
      if (!m.react || t < m.react.t) return; const me = m.from === 'me';
      const rp = spr(t - m.react.t, 2.6, 0.4); const rx = x + 58, ry = y + m.h + 8;
      K.save(); K.translate(rx, ry); K.scale(rp, rp); K.save(); K.shadowColor = 'rgba(0,0,0,0.2)'; K.shadowBlur = 12; K.shadowOffsetY = 3; K.fillStyle = theme.dark ? '#2a2640' : '#ffffff'; K.beginPath(); K.arc(0, 0, 40, 0, TAU); K.fill(); K.restore(); CV.emoji(K, m.react.e, 0, 0, 56, t); K.restore();
    }
    function meta(K, m, x, y, t, light) {
      const me = m.from === 'me', col = light ? 'rgba(255,255,255,0.8)' : theme.sub, tm = m.time || CV.clock(m.t);
      txt(K, tm, x - (me ? 44 : 0), y, 26, col, { w: 500, align: 'right' });
      if (me) CV.ticks(K, x - 18, y - 8, (m.read != null && t >= m.read) ? 1 : null, (m.read != null && t >= m.read) ? (light ? '#b8fff0' : theme.read) : col);
    }
    function drawContent(K, m, x, y, t, o) {
      const me = m.from === 'me', k = m.kind, bcol = me ? lg(K, x, y, x + m.w, y + m.h, [[0, theme.me[0]], [1, theme.me[1]]]) : theme.them, tc = me ? theme.meText : theme.themText;
      const shadow = () => { K.shadowColor = 'rgba(40,20,80,0.12)'; K.shadowBlur = 10; K.shadowOffsetY = 3; };
      if (k === 'text') {
        K.save(); shadow(); CV.bubble(K, x, y, m.w, m.h, m.from, bcol); K.restore();
        K.font = font(BF, 500); K.textBaseline = 'alphabetic';
        if (m.wpos) { for (const wp of m.wpos) { const spoken = t >= (WS()[wp.i] ? WS()[wp.i].s - 0.05 : 0); K.fillStyle = spoken ? tc : alpha(me ? '#ffffff' : theme.themText, me ? 0.45 : 0.35); K.fillText(wp.wd, x + PADX + wp.x, y + PADY + BF * 0.95 + wp.li * BLH); } }
        else { K.fillStyle = tc; m.lines.forEach((L, li) => K.fillText(L, x + PADX, y + PADY + BF * 0.95 + li * BLH)); }
        meta(K, m, x + m.w - 24, y + m.h - 18, t, me);
      } else if (k === 'voice') {
        K.save(); shadow(); CV.bubble(K, x, y, m.w, m.h, m.from, bcol); K.restore();
        const pl = m.play ? cl((t - m.play[0]) / Math.max(0.1, m.play[1] - m.play[0])) : 0, playing = m.play && t >= m.play[0] && t <= m.play[1];
        const cx = x + 74, cy = y + 56;
        K.fillStyle = me ? '#ffffff' : theme.accent; K.beginPath(); K.arc(cx, cy, 38, 0, TAU); K.fill();
        K.fillStyle = me ? theme.me[0] : '#ffffff';
        if (playing) { K.fillRect(cx - 12, cy - 15, 9, 30); K.fillRect(cx + 4, cy - 15, 9, 30); } else { K.beginPath(); K.moveTo(cx - 10, cy - 17); K.lineTo(cx + 16, cy); K.lineTo(cx - 10, cy + 17); K.closePath(); K.fill(); }
        const n = 30, bx0 = x + 134, bw = (m.w - 134 - 40) / n;
        for (let i = 0; i < n; i++) { const hh = 10 + (hs(i * 1.7 + m.i) * 0.7 + 0.3) * 46 * (playing && Math.abs(i / n - pl) < 0.08 ? 1.15 + 0.2 * Math.sin(t * 30 + i) : 1); const on = i / n <= pl;
          K.fillStyle = on ? (me ? '#ffffff' : theme.accent) : (me ? 'rgba(255,255,255,0.45)' : alpha(theme.sub, 0.45)); fillRR(K, bx0 + i * bw, cy - hh / 2, Math.max(3, bw - 5), hh, 3, K.fillStyle); }
        K.fillStyle = me ? '#ffffff' : theme.accent; K.beginPath(); K.arc(bx0 + pl * (n * bw), cy, 11, 0, TAU); K.fill();
        const secs = Math.round((m.dur || 7) * (playing || pl > 0 ? pl : 1)); txt(K, `0:${String(secs).padStart(2, '0')}`, bx0, y + m.h - 18, 26, me ? 'rgba(255,255,255,0.85)' : theme.sub, { w: 600 });
        meta(K, m, x + m.w - 24, y + m.h - 18, t, me);
      } else if (k === 'image') {
        K.save(); shadow(); CV.bubble(K, x, y, m.w, m.h, m.from, bcol); K.restore();
        const px = x + 10, py = y + 10, pw = m.w - 20, ph = 380 - 10;
        K.save(); rr(K, px, py, pw, ph, 30); K.clip(); const rv = oc(cl((t - m.t) / 0.5)); CV.pic(K, m.pic || 'sunset', px, py, pw, ph, t, m); if (rv < 1) { K.fillStyle = `rgba(200,190,230,${1 - rv})`; K.fillRect(px, py, pw, ph); } K.restore();
        if (m.caption) txt(K, m.caption, x + PADX, y + 380 + 50, 40, tc, { w: 500 });
        if (!m.caption) { fillRR(K, x + m.w - 170, y + ph - 40, 150, 40, 20, 'rgba(0,0,0,0.35)'); txt(K, m.time || CV.clock(m.t), x + m.w - 95, y + ph - 10, 24, '#fff', { w: 600, align: 'center' }); }
        else meta(K, m, x + m.w - 24, y + m.h - 16, t, me);
      } else if (k === 'sticker') {
        CV.sticker(K, m.e || 'laugh', x + m.w / 2, y + m.h / 2, 210, t, m.t);
      } else if (k === 'emoji') {
        (m.e || ['laugh']).forEach((e, j) => { const pp = ob((t - m.t - j * 0.08) / 0.35); if (pp > 0) { K.save(); K.translate(x + 75 + j * 130, y + m.h / 2); K.scale(pp, pp); CV.emoji(K, e, 0, 0, 120, t); K.restore(); } });
      } else if (k === 'pay') {
        K.save(); shadow(); CV.bubble(K, x, y, m.w, m.h, m.from, bcol); K.restore();
        fillRR(K, x + 16, y + 16, m.w - 32, m.h - 70, 26, me ? 'rgba(255,255,255,0.16)' : (theme.dark ? '#211e33' : '#f4f1ff'));
        K.fillStyle = me ? '#ffffff' : theme.accent; K.beginPath(); K.arc(x + 76, y + 80, 34, 0, TAU); K.fill();
        K.strokeStyle = me ? theme.me[0] : '#ffffff'; K.lineWidth = 6; K.lineCap = 'round'; K.beginPath(); K.moveTo(x + 60, y + 72); K.lineTo(x + 92, y + 72); K.lineTo(x + 84, y + 64); K.moveTo(x + 92, y + 88); K.lineTo(x + 60, y + 88); K.lineTo(x + 68, y + 96); K.stroke();
        txt(K, m.label || CV.say('transfer'), x + 128, y + 90, 32, me ? 'rgba(255,255,255,0.9)' : theme.sub, { w: 600 });
        txt(K, m.amount || '', x + 40, y + 190, 72, tc, { w: 800 });
        const bp = m.payT != null && t >= m.payT; fillRR(K, x + 16, y + m.h - 70, m.w - 32, 58, 22, bp ? '#2fd07a' : (me ? '#ffffff' : theme.accent));
        txt(K, bp ? '✓' : CV.say('pay'), x + m.w / 2, y + m.h - 30, 34, bp ? '#fff' : (me ? theme.me[0] : '#ffffff'), { w: 700, align: 'center' });
      } else if (k === 'link') {
        K.save(); shadow(); CV.bubble(K, x, y, m.w, m.h, m.from, bcol); K.restore();
        fillRR(K, x + 14, y + 14, m.w - 28, 150, 24, me ? 'rgba(255,255,255,0.2)' : (theme.dark ? '#211e33' : '#ece8fa'));
        K.fillStyle = me ? '#fff' : theme.accent; K.lineWidth = 6; K.strokeStyle = K.fillStyle; K.beginPath(); K.arc(x + m.w / 2 - 18, y + 90, 24, Math.PI * 0.75, Math.PI * 1.75); K.stroke(); K.beginPath(); K.arc(x + m.w / 2 + 18, y + 90, 24, -Math.PI * 0.25, Math.PI * 0.75); K.stroke();
        txt(K, m.title || '', x + PADX, y + 214, 36, tc, { w: 700 }); txt(K, m.url || '', x + PADX, y + 258, 28, me ? 'rgba(255,255,255,0.8)' : theme.sub, { w: 500 });
      } else if (k === 'day' || k === 'sys') {
        const col = k === 'day' ? (theme.dark ? 'rgba(42,38,64,0.92)' : 'rgba(255,255,255,0.9)') : (m.col || (theme.dark ? '#3a2f12' : '#fff3c4'));
        fillRR(K, x, y, m.w, m.h, 18, col);
        m.lines.forEach((L, li) => txt(K, L, x + m.w / 2, y + 40 + li * 40, 30, k === 'day' ? theme.sub : (theme.dark ? '#ffe39a' : '#6a5420'), { w: 600, align: 'center' }));
      }
    }

    ch.draw = (K, t, o = {}) => {
      const ps = { x: o.x ?? 80, y: o.y ?? 300, s: o.s ?? 1 };
      // camera focus on a message + shake
      let cz = 1, cx = 0, cy = 0;
      for (const f of cfg.focus || []) { const [t0, t1, idx, z] = f; const u = io((t - t0) / 0.45) * (1 - io((t - t1) / 0.45)); if (u > 0) { const r = ch.at(idx, t, ps); if (r) { cz = lp(1, z || 1.3, u); cx = lp(0, 540 - r.cx, u); cy = lp(0, 820 - r.cy, u); } } }
      let shx = 0, shy = 0; for (const b0 of cfg.buzz || []) { const d = t - b0; if (d >= 0 && d < 0.7) shx += Math.sin(d * 260) * 7 * (1 - d / 0.7); }
      for (const s0 of cfg.shake || []) { const d = t - s0; if (d >= 0 && d < 0.6) { const e = Math.exp(-d * 8); shx += Math.sin(d * 90) * 22 * e; shy += Math.cos(d * 70) * 10 * e; } }
      K.save(); K.translate(540 + shx, 960 + shy); K.scale(cz, cz); K.translate(-540 + cx, -960 + cy);
      const en = cfg.enter != null ? spr(t - cfg.enter, 1.5, 0.62) : 1;
      if (en < 1) { K.translate(540, 1300); K.rotate((1 - en) * 10 * D); K.translate(-540, -1300 + (1 - en) * 1100); }
      const tilt = (o.tilt ?? 0) + Math.sin(t * 0.6) * 0.25;
      CV.phone(K, ps.x, ps.y, ps.s, t, (K2, w, h) => {
        if (o.lock) { CV.lock(K2, w, h, t, Object.assign({ theme: cfg.theme }, o.lock)); return; }
        CV.wallpaper(K2, 0, 0, w, h, t, { theme: cfg.theme, doodles: cfg.wallpaper !== false });
        // messages
        const L = ch.layout(t, ch.bottom);
        const reacts = [];
        K2.save(); K2.beginPath(); K2.rect(0, 222, w, ch.bottom + 8 - 222 + 90); K2.clip();
        for (const q of L) {
          const m = q.m, rg_ = m.react && t >= m.react.t ? 42 * spr(t - m.react.t, 2.4, 0.6) : 0, top = q.bottom - GAP - m.h - rg_; if (q.bottom < 200) continue;
          const bx = ['day', 'sys'].includes(m.kind) ? (w - m.w) / 2 : (m.from === 'me' ? w - 34 - m.w : 34);
          if (m.kind === 'typing') { if (t >= m.t && t < m.t + (m.dur ?? 1)) { const tp = spr(t - m.t, 2.6, 0.5), ty = q.bottom - GAP - TH; K2.save(); K2.translate(34, q.bottom - GAP); K2.scale(0.5 + 0.5 * tp, 0.5 + 0.5 * tp); K2.translate(-34, -(q.bottom - GAP)); CV.bubble(K2, 34, ty, 180, TH, 'them', theme.them); for (let j = 0; j < 3; j++) { const b = Math.max(0, Math.sin(t * 9 - j * 0.9)); K2.fillStyle = alpha(theme.sub, 0.5 + 0.5 * b); K2.beginPath(); K2.arc(84 + j * 38, ty + TH / 2 - b * 8, 11, 0, TAU); K2.fill(); } K2.restore(); } continue; }
          const typingNow = m.typing > 0 && t >= m.t - m.typing && t < m.t;
          if (typingNow) {
            const tp = spr(t - (m.t - m.typing), 2.6, 0.5), ty = q.bottom - GAP - TH;
            K2.save(); K2.translate(34, q.bottom - GAP); K2.scale(0.5 + 0.5 * tp, 0.5 + 0.5 * tp); K2.translate(-34, -(q.bottom - GAP));
            if (m.kind === 'voice') { CV.bubble(K2, 34, ty, 250, TH, 'them', theme.them); K2.fillStyle = '#ff3b4f'; K2.beginPath(); K2.arc(84, ty + TH / 2, 12 + Math.sin(t * 8) * 3, 0, TAU); K2.fill(); for (let j = 0; j < 8; j++) { const hh = 14 + Math.abs(Math.sin(t * 9 + j)) * 30; fillRR(K2, 114 + j * 16, ty + TH / 2 - hh / 2, 8, hh, 4, theme.accent); } }
            else { CV.bubble(K2, 34, ty, 180, TH, 'them', theme.them); for (let j = 0; j < 3; j++) { const b = Math.max(0, Math.sin(t * 9 - j * 0.9)); K2.fillStyle = alpha(theme.sub, 0.5 + 0.5 * b); K2.beginPath(); K2.arc(84 + j * 38, ty + TH / 2 - b * 8, 11, 0, TAU); K2.fill(); } }
            K2.restore();
            continue;
          }
          if (t >= m.t) { drawMsg(K2, m, bx, top, t, o); reacts.push([m, bx, top]); }
        }
        for (const [m, bx, top] of reacts) drawReact(K2, m, bx, top, t);
        K2.restore();
        // header + status
        let status = CV.say('online');
        const cur = ch.msgs.find(m => (m.typing > 0 && t >= m.t - m.typing && t < m.t) || (m.kind === 'typing' && t >= m.t && t < m.t + (m.dur ?? 1)));
        if (cur) status = cur.kind === 'voice' ? CV.say('recording') : CV.say('typing');
        if (o.offline != null && t >= o.offline) status = CV.say('seen');
        if (o.status) { const s = o.status(t); if (s != null) status = s; }
        if (cfg.contact && cfg.contact.status != null && !cur) status = cfg.contact.status;
        if (cfg.header !== false) { CV.header(K2, w, t, Object.assign({}, cfg.contact, { online: !(o.offline != null && t >= o.offline) }), status, { theme: cfg.theme }); CV.statusBar(K2, w, t, { col: theme.ink }); }
        // input bar + keyboard
        const typing = ch.msgs.find(m => m.typeT0 != null && t >= m.typeT0 && t < m.t);
        let text = '', key = '';
        if (typing) { const u = cl((t - typing.typeT0) / Math.max(0.05, typing.t - typing.typeT0 - 0.08)); const n = Math.floor(typing.text.length * u); text = typing.text.slice(0, n); key = typing.text[Math.max(0, n - 1)] || ''; }
        const sent = ch.msgs.find(m => m.typeT0 != null && t >= m.t && t < m.t + 0.25);
        CV.inputBar(K2, w, ch.bottom + 8, t, { theme: cfg.theme, text, press: sent ? (t - sent.t) / 0.25 : 0 });
        if (cfg.keyboard !== false) CV.keyboard(K2, w, ch.bottom + 110, t, { theme: cfg.theme, key: text ? key : '' });
        if (o.screen) o.screen(K2, w, h, t);
      }, { tilt });
      for (const b0 of cfg.buzz || []) { const d = t - b0; if (d < 0 || d > 0.8) continue; const a = 1 - d / 0.8; K.save(); K.strokeStyle = alpha(theme.accent, 0.8 * a); K.lineWidth = 9; K.lineCap = 'round';
        for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) { const cx_ = sd < 0 ? ps.x - 20 : ps.x + (SW + 44) * ps.s + 20, cy_ = ps.y + 520 * ps.s, r = 40 + j * 34 + d * 60; K.beginPath(); K.arc(cx_, cy_, r, sd < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, sd < 0 ? Math.PI * 1.2 : Math.PI * 0.2); K.stroke(); }
        K.restore(); }
      if (o.over) o.over(K, t, ps);
      K.restore();
    };
    return ch;
  };

  // ═════════════ captions (narrator pill) ═════════════
  CV.capEm = CV.capEm || {}; CV.capNoEm = CV.capNoEm || {}; CV.capBreak = CV.capBreak || {}; CV.capOff = CV.capOff || [];
  const CAP = CV.capStyle = { y: 168, size: 54, maxW: 940, maxWords: 6, lead: 0.18, col: '#ffffff', em: null, bg: 'rgba(24,18,44,0.9)' };
  CV.capTheme = 'lilas';
  let PH = null;
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  CV.syncedRanges = [];   // filled by CV.chat for messages with sync (the captions skip those words)
  const _chat = CV.chat;
  CV.chat = cfg => { const c = _chat(cfg); c.msgs.forEach(m => { if (m.sync) CV.syncedRanges.push([m.sync[0], m.sync[1]]); }); return c; };
  function buildPhrases(K) {
    const ws = WS(), cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []);
    const synced = i => CV.syncedRanges.some(([a, b]) => i >= a && i <= b);
    const seg = i => cuts.filter(c => ws[i].s >= c - 1e-3).length;
    const cls = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (synced(i)) { if (cur.length) cls.push(cur); cur = []; continue; }
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || CV.capBreak[i]) { cls.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) cls.push(cur);
    const chunks = []; for (const c of cls) { const n = Math.ceil(c.length / CAP.maxWords), per = Math.ceil(c.length / n); for (let k = 0; k < c.length; k += per) chunks.push(c.slice(k, k + per)); }
    const out = chunks.map((ix, n) => { const i0 = ix[0], sg = seg(i0), ss = sg > 0 ? cuts[sg - 1] : 0; let em = ix.filter(i => CV.capEm[i]);
      if (!em.length && !CV.capNoEm[i0]) { let best = -1, bs = 0; for (const i of ix) { const w = clean(ws[i].w).replace(/[.,;:?!…]+$/, ''); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length; if (sc > bs) { bs = sc; best = i; } } if (best >= 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], show: Math.max(ss, ws[i0].s - CAP.lead), em }; });
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; p.end = nx ? Math.min(nx.show, ws[p.i1].e + 1.2) : Math.min(DE + 1, ws[p.i1].e + 1.6); });
    out.forEach(p => { let fs = CAP.size; const words = p.ix.map(i => clean(ws[i].w));
      const lay = () => { K.save(); K.font = font(fs, 800); const sp = K.measureText(' ').width; const wd = words.map(w => K.measureText(w).width); K.restore(); const lines = [[]]; let lw = 0; wd.forEach((w, k) => { if (lines[lines.length - 1].length && lw + sp + w > CAP.maxW - 80) { lines.push([]); lw = 0; } lines[lines.length - 1].push(k); lw += (lw ? sp : 0) + w; }); return { sp, wd, lines }; };
      let L = lay(); while (L.lines.length > 1 && fs > 44) { fs -= 2; L = lay(); } if (L.lines.length > 1) { fs = CAP.size; L = lay(); } while (L.lines.length > 2 && fs > 38) { fs -= 4; L = lay(); } p.fs = fs; p.words = words; Object.assign(p, L); });
    return out;
  }
  CV.phrases = K => (PH || (PH = buildPhrases(K)));
  CV.captions = (K, t, o = {}) => {
    if (CV.capOff.some(([a, b]) => t >= a && t < b)) return;
    const ph = CV.phrases(K), ws = WS(); const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const em = o.em || CAP.em || th(o.theme || CV.capTheme).accent;
    const fs = p.fs, lh = fs * 1.18, y0 = o.y ?? CAP.y, padX = 34, padY = 20;
    const lineW = p.lines.map(L => L.reduce((a, k, j) => a + p.wd[k] + (j ? p.sp : 0), 0)), full = Math.max(...lineW);
    const bw = full + padX * 2, bh = p.lines.length * lh + padY * 2 - (lh - fs * 1.08), bx = 540 - bw / 2;
    const a = spr(t - p.show, 2.6, 0.55), ex = cl((t - (p.end - 0.12)) / 0.12);
    K.save(); K.globalAlpha = cl((t - p.show) / 0.1) * (1 - ex); K.translate(540, y0 + bh / 2); K.scale(0.85 + 0.15 * a, 0.85 + 0.15 * a); K.rotate((p.n % 2 ? 1.2 : -1.2) * D); K.translate(-540, -(y0 + bh / 2));
    K.save(); K.shadowColor = 'rgba(20,10,40,0.35)'; K.shadowBlur = 24; K.shadowOffsetY = 8; fillRR(K, bx, y0, bw, bh, bh > 100 ? 36 : bh / 2, CAP.bg); K.restore();
    K.font = font(fs, 800);
    p.lines.forEach((L, li) => { let xx = 540 - lineW[li] / 2; const yy = y0 + padY + fs * 0.88 + li * lh;
      L.forEach(k => { const wi_ = p.ix[k], u = cl((t - (ws[wi_].s - CAP.lead)) / 0.08); K.save(); K.globalAlpha *= 0.28 + 0.72 * u; K.fillStyle = p.em.includes(wi_) && u > 0 ? em : CAP.col; K.fillText(p.words[k], xx, yy); K.restore(); xx += p.wd[k] + p.sp; }); });
    K.restore();
  };

  // ═════════════ effects ═════════════
  CV.stamp = (K, text, x, y, t, t0, o = {}) => {
    const d = t - t0; if (d < 0) return; const p = cl(d / 0.14), s = lp(2.2, 1, oc(p)) * (1 + rg(d - 0.14, 4, 9) * 0.06), col = o.col || '#ff2a4a', size = o.size || 110;
    K.save(); K.translate(x, y); K.rotate((o.rot ?? -12) * D); K.scale(s, s); K.globalAlpha = cl(d / 0.06) * 0.95;
    K.font = font(size, 400, 'anton'); const w = K.measureText(text).width + 70, h = size * 1.35;
    K.strokeStyle = col; K.lineWidth = 12; rr(K, -w / 2, -h / 2, w, h, 18); K.stroke(); K.lineWidth = 4; rr(K, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); K.stroke();
    K.fillStyle = col; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillText(text, 0, 6);
    K.restore();
  };
  CV.flash = (K, t, t0, a = 0.7) => { const d = t - t0; if (d < 0 || d > 0.3) return; K.save(); K.globalAlpha = a * (1 - d / 0.3); K.fillStyle = '#fff'; K.fillRect(0, 0, WW, HH); K.restore(); };
  CV.screenOff = (K, t, t0, t1) => { if (t < t0 || (t1 != null && t > t1 + 0.3)) return; const a = cl((t - t0) / 0.2) * (t1 != null ? 1 - cl((t - t1) / 0.3) : 1); K.save(); K.globalAlpha = a; K.fillStyle = '#000'; K.fillRect(0, 0, WW, HH); K.restore(); };
  CV.glitch = (K, t, t0, dur = 0.35) => {
    const d = t - t0; if (d < 0 || d > dur) return; const cv = K.canvas; const n = 7;
    K.save(); for (let i = 0; i < n; i++) { const y = Math.floor(hs(i * 3.7 + Math.floor(d * 30)) * HH), h = 30 + hs(i * 5.1) * 120, dx = (hs(i * 9.3 + Math.floor(d * 30)) - 0.5) * 120;
      K.drawImage(cv, 0, y, WW, h, dx, y, WW, h); K.globalCompositeOperation = 'lighter'; K.fillStyle = i % 2 ? 'rgba(255,0,80,0.18)' : 'rgba(0,200,255,0.18)'; K.fillRect(0, y, WW, h); K.globalCompositeOperation = 'source-over'; }
    K.restore();
  };
})();
