/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Tablero de investigación: kit del formato. Un corcho visto de frente, en un cuarto oscuro, con una sola luz.
// Todo se dibuja con código. Sin imágenes, sin fuentes externas a la skill, sin azar real (determinista).
// API completa y receta para otros temas: LEEME.md del kit.
const TB = (() => {
  const RS = 1.45;  // resolución de los sprites (acercar la cámara hasta 1.4 no se nota)
  const INK = '#1C1711', RED = '#C4151C', REDD = '#7E0B10', CREAM = '#E4D9BE', AGED = '#D8CBA8', MANILA = '#D2B272', KRAFT = '#B58B58', NOTE = '#ECD566', SLATE = '#2A3340';
  const ANTON = 'Anton, "Fallback"', COND = '"Barlow Condensed", "Fallback"', HAND = 'Nunito, "Fallback"';

  // las fuentes del formato se cargan antes de que el motor marque READY
  { const m = ASSETS.map; ASSETS.map = function (f) { return [...m.call(this, f), ...['400 100px Anton', '800 100px "Barlow Condensed"', '700 100px "Barlow Condensed"', '800 100px Nunito', '900 100px Nunito'].map(x => document.fonts.load(x, 'ÁÉÓÑ¿?$0a').catch(() => {}))]; }; }

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  // ── sprites: se pintan una vez, con su sombra aparte para poder levantarlos ──
  const cache = {};
  function sprite(key, w, h, paint, o = {}) {   // perezoso: se pinta la primera vez que se usa, ya con las fuentes cargadas
    if (cache[key]) return cache[key];
    const pad = o.pad ?? 44; let c = null, sc = null;
    const bake = () => {
      c = mk((w + 2 * pad) * RS, (h + 2 * pad) * RS); const x = c.getContext('2d'); x.scale(RS, RS); x.translate(pad, pad); paint(x, w, h);
      sc = mk((w + 2 * pad) * 0.25, (h + 2 * pad) * 0.25); const y = sc.getContext('2d');
      y.filter = `blur(${o.blur ?? 2.4}px)`; y.drawImage(c, 0, 0, sc.width, sc.height); y.filter = 'none';
      y.globalCompositeOperation = 'source-in'; y.fillStyle = '#000'; y.fillRect(0, 0, sc.width, sc.height);
    };
    return cache[key] = { w, h, pad, get c() { if (!c) bake(); return c; }, get sc() { if (!sc) bake(); return sc; } };
  }
  function put(K, s, lift = 9, alpha = 1, shadow = 0.62) {
    const fw = s.w + 2 * s.pad, fh = s.h + 2 * s.pad;
    K.globalAlpha = alpha * shadow; K.drawImage(s.sc, -fw / 2 + lift * 0.5, -fh / 2 + lift, fw, fh);
    K.globalAlpha = alpha; K.drawImage(s.c, -fw / 2, -fh / 2, fw, fh); K.globalAlpha = 1;
  }

  // ── corcho ──
  let corkTile = null;
  function cork() {
    if (corkTile) return corkTile;
    const N = 1024, c = mk(N, N), x = c.getContext('2d'), R = rng(77);
    x.fillStyle = '#986A3E'; x.fillRect(0, 0, N, N);
    const dot = (px, py, r, col) => { x.fillStyle = col; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { x.beginPath(); x.ellipse(px + dx, py + dy, r, r * (0.55 + R() * 0.4), R() * 3, 0, TAU); x.fill(); } };
    for (let i = 0; i < 90; i++) dot(R() * N, R() * N, 40 + R() * 90, `rgba(${R() > 0.5 ? '60,34,14' : '190,140,88'},0.035)`);
    for (let i = 0; i < 2600; i++) dot(R() * N, R() * N, 1 + R() * 4.4, ['rgba(58,32,13,0.5)', 'rgba(70,40,18,0.38)', 'rgba(198,152,98,0.42)', 'rgba(222,180,124,0.3)'][Math.floor(R() * 4)]);
    return corkTile = c;
  }

  // ── papel ──
  function tornPath(x, w, h, seed, edges = 'b', amp = 7) {
    const R = rng(seed), edge = (x0, y0, x1, y1, on) => { const n = on ? Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 16) : 1, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; for (let i = 1; i <= n; i++) { const k = i / n, j = on && i < n ? (R() - 0.5) * amp : 0; x.lineTo(lerp(x0, x1, k) + nx / l * j, lerp(y0, y1, k) + ny / l * j); } };
    x.beginPath(); x.moveTo(0, 0); edge(0, 0, w, 0, edges.includes('t')); edge(w, 0, w, h, edges.includes('r')); edge(w, h, 0, h, edges.includes('b')); edge(0, h, 0, 0, edges.includes('l')); x.closePath();
  }
  function paper(x, w, h, o = {}) {
    const col = o.col || CREAM, R = rng(o.seed || 5);
    x.save(); tornPath(x, w, h, o.seed || 5, o.torn || '', o.amp || 7); x.fillStyle = col; x.fill(); x.clip();
    const g = x.createLinearGradient(0, 0, w * 0.3, h); g.addColorStop(0, 'rgba(255,248,225,0.2)'); g.addColorStop(1, 'rgba(70,45,15,0.17)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.lineWidth = 1; for (let i = 0; i < w * h / 2400; i++) { x.strokeStyle = `rgba(${R() > 0.5 ? '80,55,25' : '255,250,235'},${0.05 + R() * 0.06})`; const a = R() * w, b = R() * h, r = R() * 3; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(r) * 13, b + Math.sin(r) * 13); x.stroke(); }
    for (const f of o.folds || []) { const gr = x.createLinearGradient(0, f * h - 8, 0, f * h + 8); gr.addColorStop(0, 'rgba(255,250,235,0)'); gr.addColorStop(0.5, 'rgba(70,45,15,0.2)'); gr.addColorStop(0.53, 'rgba(255,250,235,0.26)'); gr.addColorStop(1, 'rgba(255,250,235,0)'); x.fillStyle = gr; x.fillRect(0, f * h - 8, w, 16); }
    x.restore();
  }
  // texto falso: renglones grises que parecen un documento sin decir nada
  function lines(x, x0, y0, w, n, o = {}) {
    const R = rng(o.seed || 9); x.fillStyle = o.col || 'rgba(40,30,20,0.42)';
    for (let i = 0; i < n; i++) { const lw = w * (i === n - 1 ? 0.5 + R() * 0.2 : 0.8 + R() * 0.2); x.fillRect(x0, y0 + i * (o.gap || 24), lw, o.h || 7); }
  }

  // ── letras ──
  function fit(ctx, str, fontFn, size, maxW) { ctx.font = fontFn(size); const m = ctx.measureText(str).width; return m > maxW ? size * maxW / m : size; }
  // mano: Nunito gorda, letra por letra, con temblor de marcador. n = cuántas letras van escritas.
  function hand(x, str, cx, cy, o = {}) {
    const size = o.size || 60, R = rng(o.seed || str.length * 7 + 3), f = `${o.weight || 800} ${size}px ${HAND}`, jit = o.jit ?? 1;
    x.save(); x.font = f; x.textBaseline = 'alphabetic'; x.fillStyle = o.col || INK; x.textAlign = 'left';
    const tot = x.measureText(str).width + (str.length - 1) * (o.ls || 0);
    let px = o.align === 'left' ? cx : cx - tot / 2; const n = o.n ?? str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i], cw = x.measureText(ch).width, a = (R() - 0.5) * 0.09 * jit, dy = (R() - 0.5) * size * 0.06 * jit, sc = 1 + (R() - 0.5) * 0.07 * jit;
      if (i < n) { x.save(); x.translate(px + cw / 2, cy + dy); x.rotate(a + (o.rot || 0)); x.scale(sc, sc); x.fillText(ch, -cw / 2, 0); x.restore(); }
      px += cw + (o.ls || 0);
    }
    x.restore(); return tot;
  }
  const label = (x, str, cx, cy, o = {}) => { x.save(); x.font = `${o.weight || 800} ${o.size || 40}px ${o.font || COND}`; x.textAlign = o.align || 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = o.col || INK; if (o.ls) x.letterSpacing = o.ls + 'px'; x.fillText(str, cx, cy); x.restore(); };

  // ── marcador rojo ──
  function strokeUpTo(K, pts, p, o = {}) {
    const n = Math.max(2, Math.floor(pts.length * clamp(p))); K.save(); K.lineCap = K.lineJoin = 'round'; K.strokeStyle = o.col || RED; K.lineWidth = o.w || 10; K.globalAlpha = o.a ?? 0.92;
    K.beginPath(); K.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) K.lineTo(pts[i][0], pts[i][1]); K.stroke(); K.restore();
  }
  function circleMark(K, cx, cy, rx, ry, p, o = {}) { const R = rng(o.seed || 3), j = R() * 3, pts = []; for (let i = 0; i <= 80; i++) { const a = -2 + i / 80 * TAU * 1.12, q = 1 + 0.035 * Math.sin(a * 2 + j) + i / 80 * 0.05; pts.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]); } strokeUpTo(K, pts, p, o); }
  function crossMark(K, cx, cy, s, p, o = {}) { const a = clamp(p * 2), b = clamp(p * 2 - 1); strokeUpTo(K, [[cx - s, cy - s], [lerp(cx - s, cx + s, a), lerp(cy - s, cy + s, a)]], 1, o); if (b > 0) strokeUpTo(K, [[cx + s, cy - s], [lerp(cx + s, cx - s, b), lerp(cy - s, cy + s, b)]], 1, o); }
  function checkMark(K, cx, cy, s, p, o = {}) { const P0 = [cx - s, cy], P1 = [cx - s * 0.25, cy + s * 0.7], P2 = [cx + s * 1.1, cy - s * 0.95], pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(k < 0.35 ? [lerp(P0[0], P1[0], k / 0.35), lerp(P0[1], P1[1], k / 0.35)] : [lerp(P1[0], P2[0], (k - 0.35) / 0.65), lerp(P1[1], P2[1], (k - 0.35) / 0.65)]); } strokeUpTo(K, pts, p, o); }
  function questionMark(K, cx, cy, size, p, o = {}) { if (p <= 0) return; K.save(); K.globalAlpha = clamp(p * 3); K.translate(cx, cy); K.rotate(o.rot || 0); const sc = lerp(1.25, 1, E.outBack(clamp(p))); K.scale(sc, sc); K.font = `400 ${size}px ${ANTON}`; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillStyle = o.col || RED; K.fillText('?', 0, 0); K.restore(); }

  // ── figuras ──
  function sil(x, cx, cy, s, col = '#0C1016', o = {}) {   // silueta vacía de busto
    x.fillStyle = col; x.beginPath(); x.arc(cx, cy - 66 * s, 58 * s, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(cx - 125 * s, cy + 112 * s); x.bezierCurveTo(cx - 125 * s, cy - 8 * s, cx - 56 * s, cy - 8 * s, cx, cy - 8 * s); x.bezierCurveTo(cx + 56 * s, cy - 8 * s, cx + 125 * s, cy - 8 * s, cx + 125 * s, cy + 112 * s); x.closePath(); x.fill();
    if (o.cap) { x.save(); x.translate(cx - 6 * s, cy - 120 * s); x.rotate(-0.14); x.beginPath(); x.roundRect(-38 * s, -22 * s, 76 * s, 30 * s, 7 * s); x.fill(); x.fillRect(-52 * s, 2 * s, 104 * s, 8 * s); x.restore(); }
    if (o.bun) { x.beginPath(); x.arc(cx + 52 * s, cy - 60 * s, 19 * s, 0, TAU); x.fill(); }
  }
  // persona chica de perfil, para maquetas: q = fase del paso, facing ±1
  function walker(K, x, y, h, q = 0, col = '#17130E', facing = 1) {
    const hd = h * 0.13; K.save(); K.translate(x, y); K.scale(facing, 1); K.strokeStyle = K.fillStyle = col; K.lineCap = 'round';
    const hip = -h * 0.46, sh = -h * 0.78, sw = Math.sin(q * TAU) * 0.42;
    K.lineWidth = h * 0.1; K.beginPath(); K.moveTo(0, hip); K.lineTo(Math.sin(sw) * h * 0.46, 0); K.moveTo(0, hip); K.lineTo(-Math.sin(sw) * h * 0.46, 0); K.stroke();
    K.lineWidth = h * 0.17; K.beginPath(); K.moveTo(0, hip); K.lineTo(0, sh); K.stroke();
    K.lineWidth = h * 0.075; K.beginPath(); K.moveTo(0, sh); K.lineTo(-Math.sin(sw) * h * 0.3, sh + h * 0.3); K.moveTo(0, sh); K.lineTo(Math.sin(sw) * h * 0.3, sh + h * 0.3); K.stroke();
    K.beginPath(); K.arc(0, sh - hd * 1.15, hd, 0, TAU); K.fill(); K.restore();
  }
  // avión genérico de perfil, mirando a la derecha. L = largo. stair 0..1 baja la escalera trasera.
  function plane(x, L, col = '#0F1218', o = {}) {
    x.save(); x.scale(L, L); x.fillStyle = col;
    x.beginPath(); x.moveTo(0.5, 0.022); x.quadraticCurveTo(0.47, -0.04, 0.38, -0.052); x.lineTo(-0.3, -0.052); x.lineTo(-0.44, -0.2); x.lineTo(-0.495, -0.2); x.lineTo(-0.45, -0.035); x.quadraticCurveTo(-0.5, -0.02, -0.5, -0.004); x.lineTo(-0.3, 0.04); x.lineTo(0.4, 0.052); x.quadraticCurveTo(0.48, 0.05, 0.5, 0.022); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(0.14, 0.02); x.lineTo(-0.1, 0.2); x.lineTo(-0.165, 0.2); x.lineTo(-0.03, 0.02); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-0.38, -0.05); x.lineTo(-0.53, -0.11); x.lineTo(-0.56, -0.11); x.lineTo(-0.47, -0.04); x.closePath(); x.fill();
    if (o.win) { x.fillStyle = o.win; for (let i = 0; i < 22; i++) { x.beginPath(); x.arc(0.3 - i * 0.026, -0.016, 0.0065, 0, TAU); x.fill(); } x.beginPath(); x.moveTo(0.41, -0.03); x.lineTo(0.455, -0.022); x.lineTo(0.44, -0.038); x.closePath(); x.fill(); }
    if (o.gear) { x.fillStyle = col; for (const g of [0.32, -0.04, -0.09]) { x.fillRect(g - 0.004, 0.04, 0.008, o.gear); x.beginPath(); x.arc(g, 0.04 + o.gear, 0.014, 0, TAU); x.fill(); } }
    if (o.stair) { x.save(); x.translate(-0.37, 0.033); x.rotate(-o.stair * 1.0); x.strokeStyle = o.stairCol || col; x.lineWidth = 0.012; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-0.15, 0); x.stroke(); x.lineWidth = 0.005; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(-i * 0.025, 0); x.lineTo(-i * 0.025, 0.014); x.stroke(); } x.restore(); }
    x.restore();
  }
  // punta de la escalera en coordenadas locales del avión (para colgarle cosas)
  const stairTip = (L, stair) => { const a = stair * 1.0, c = Math.cos(a), s = Math.sin(a); return [(-0.37 + -0.15 * c) * L, (0.033 + 0.15 * s) * L]; };
  function parachute(x, cx, cy, s, col = '#D7CCB2', cord = INK) {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = col; x.strokeStyle = cord; x.lineWidth = 3.4; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(-50, 0); x.bezierCurveTo(-50, -52, 50, -52, 50, 0); x.quadraticCurveTo(33, -14, 16.5, 0); x.quadraticCurveTo(0, -14, -16.5, 0); x.quadraticCurveTo(-33, -14, -50, 0); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); for (const a of [-50, -16.5, 16.5, 50]) { x.moveTo(a, 0); x.lineTo(0, 50); } x.stroke();
    x.fillStyle = cord; x.beginPath(); x.arc(0, 52, 7, 0, TAU); x.fill(); x.restore();
  }

  // ── piezas de papel ya armadas: cada una devuelve un sprite. w,h en px de mundo. ──
  function polaroid(key, w, h, o = {}) {
    return sprite(key, w, h, (x) => {
      paper(x, w, h, { col: o.frame || '#E9DFC8', seed: o.seed || 11 });
      const m = w * 0.055, ph = h - m - (o.caption ? h * 0.15 : m * 2.1);
      x.save(); x.beginPath(); x.rect(m, m, w - 2 * m, ph); x.clip();
      const g = x.createLinearGradient(0, m, 0, m + ph); g.addColorStop(0, o.bg0 || '#46525F'); g.addColorStop(1, o.bg1 || '#191F27'); x.fillStyle = g; x.fillRect(m, m, w - 2 * m, ph);
      if (o.paint) o.paint(x, m, m, w - 2 * m, ph);
      const v = x.createRadialGradient(w / 2, m + ph * 0.45, ph * 0.3, w / 2, m + ph * 0.45, ph * 0.86); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)'); x.fillStyle = v; x.fillRect(m, m, w - 2 * m, ph);
      x.fillStyle = 'rgba(255,255,255,0.05)'; x.beginPath(); x.moveTo(m, m); x.lineTo(m + (w - 2 * m) * 0.5, m); x.lineTo(m, m + ph * 0.6); x.closePath(); x.fill();
      x.restore();
      if (o.caption) hand(x, o.caption, w / 2, h - h * 0.05, { size: fit(x, o.caption, s => `800 ${s}px ${HAND}`, o.capSize || h * 0.075, w * 0.86), seed: o.seed });
    }, o);
  }
  // foto vacía del formato: silueta y signo de pregunta
  const unknown = (key, w, h, o = {}) => polaroid(key, w, h, Object.assign({ bg0: '#28313C', bg1: '#10151C', paint(x, X, Y, PW, PH) { const s = PW / 330; sil(x, X + PW / 2, Y + PH * 0.53, s, '#05070A'); } }, o));
  // silueta de archivo sin pregunta
  const mug = (key, w, h, o = {}) => polaroid(key, w, h, Object.assign({ paint(x, X, Y, PW, PH) { const s = PW / 330; sil(x, X + PW / 2, Y + PH * 0.55, s, '#0E1319', o.look || {}); } }, o));

  function sticky(key, w, h, o = {}) {
    return sprite(key, w, h, (x) => {
      paper(x, w, h, { col: o.col || NOTE, seed: o.seed || 17 });
      if (o.text) o.text.forEach((s, i) => hand(x, s, w / 2, h * 0.3 + i * (o.size || 54) * 1.2, { size: fit(x, s, q => `800 ${q}px ${HAND}`, o.size || 54, w * 0.84), seed: (o.seed || 1) + i }));
    }, o);
  }
  // recorte: papel rasgado con un dibujo adentro
  const clipping = (key, w, h, paint, o = {}) => sprite(key, w, h, (x) => { paper(x, w, h, { col: o.col || AGED, seed: o.seed || 21, torn: o.torn ?? 'tlbr', amp: o.amp || 9 }); if (paint) paint(x, w, h); }, o);
  // documento genérico (solo renglones), para llenar el fondo
  const doc = (key, w, h, o = {}) => sprite(key, w, h, (x) => { paper(x, w, h, { col: o.col || AGED, seed: o.seed || 31, folds: o.folds || [0.33, 0.66] }); x.fillStyle = 'rgba(30,20,10,0.72)'; x.fillRect(w * 0.1, h * 0.09, w * 0.42, h * 0.035); lines(x, w * 0.1, h * 0.18, w * 0.8, Math.floor(h * 0.72 / 26), { seed: o.seed || 31, gap: 26 }); }, o);
  const scrap = (key, w, h, o = {}) => sprite(key, w, h, (x) => { paper(x, w, h, { col: o.col || CREAM, seed: o.seed || 41, torn: 'tlbr' }); lines(x, w * 0.12, h * 0.2, w * 0.76, Math.floor(h * 0.62 / 22), { seed: o.seed || 41, gap: 22, h: 6 }); }, o);
  // hoja de almanaque. dibuja mes y día; el año lo escribe quien la use.
  const calendar = (key, month, day, o = {}) => sprite(key, 540, 660, (x, w, h) => {
    paper(x, w, h, { col: CREAM, seed: o.seed || 51, torn: 'b', amp: 5 });
    x.fillStyle = o.head || '#2A2520'; x.fillRect(0, 0, w, 130); x.fillStyle = '#17120D'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(34 + i * 59, 20, 8, 0, TAU); x.fill(); }
    label(x, month, w / 2, 106, { size: fit(x, month, s => `800 ${s}px ${COND}`, 76, w * 0.86), col: '#E9DFC8', ls: 2 });
    label(x, day, w / 2, 470, { font: ANTON, weight: 400, size: 320 });
  }, o);
  // hoja de libreta amarilla con renglones
  const pad = (key, w, h, o = {}) => sprite(key, w, h, (x) => {
    paper(x, w, h, { col: o.col || '#E6CF66', seed: o.seed || 61, torn: 'b', amp: 4 });
    x.strokeStyle = 'rgba(40,60,110,0.3)'; x.lineWidth = 2; for (let y = 96; y < h; y += o.rule || 72) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.strokeStyle = 'rgba(170,30,30,0.42)'; x.beginPath(); x.moveTo(70, 0); x.lineTo(70, h); x.stroke();
    x.fillStyle = '#8D7B3C'; x.fillRect(0, 0, w, 34);
  }, o);
  // billete inventado: sin retrato, sin sello, sin escudo
  function bill(x, w, h, o = {}) {
    x.save(); x.fillStyle = o.col || '#9FB08C'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3F5236'; x.lineWidth = h * 0.035; x.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h - h * 0.14);
    x.fillStyle = '#7F9570'; x.beginPath(); x.ellipse(w / 2, h / 2, h * 0.3, h * 0.36, 0, 0, TAU); x.fill(); x.strokeStyle = '#3F5236'; x.lineWidth = h * 0.02; x.stroke();
    const f = (s, a, b, sz) => label(x, s, a, b, { font: ANTON, weight: 400, size: sz, col: '#2C3D26' });
    f('$', w / 2, h * 0.66, h * 0.46); if (o.den) { f(o.den, h * 0.3, h * 0.42, h * 0.27); f(o.den, w - h * 0.3, h * 0.9, h * 0.27); }
    x.fillStyle = 'rgba(40,60,30,0.38)'; for (let i = 0; i < 3; i++) { x.fillRect(w * 0.68, h * 0.26 + i * h * 0.09, w * 0.2, h * 0.025); x.fillRect(w * 0.12, h * 0.62 + i * h * 0.09, w * 0.2, h * 0.025); }
    x.restore();
  }
  const billSprite = (key, w, h, o = {}) => sprite(key, w, h, x => bill(x, w, h, o), o);
  const bundle = (key, w, h, o = {}) => sprite(key, w, h, (x) => {
    for (let i = 6; i > 0; i--) { x.save(); x.translate(i * 2.6, i * 3.4); bill(x, w - 18, h - 22, { col: i % 2 ? '#8C9E7A' : '#A3B491' }); x.restore(); }
    bill(x, w - 18, h - 22, o); x.fillStyle = '#C8B58A'; x.fillRect((w - 18) * 0.34, -2, (w - 18) * 0.32, h - 14); x.strokeStyle = 'rgba(60,40,10,0.5)'; x.lineWidth = 2; x.strokeRect((w - 18) * 0.34, -2, (w - 18) * 0.32, h - 14);
  }, o);
  // boleto genérico. Campos sin datos. El nombre se escribe vivo con typed().
  const ticket = (key, title, o = {}) => sprite(key, 780, 330, (x, w, h) => {
    paper(x, w, h, { col: o.col || '#D9CEA2', seed: 71 });
    x.fillStyle = o.head || '#47566A'; x.fillRect(0, 0, w, 76); label(x, title, 34, 58, { size: 56, col: '#EFE6CF', align: 'left', ls: 4 });
    x.setLineDash([3, 11]); x.strokeStyle = 'rgba(30,20,10,0.65)'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * 0.74, 0); x.lineTo(w * 0.74, h); x.stroke(); x.setLineDash([]);
    lines(x, 34, 104, w * 0.63, 1, { h: 6, seed: 3 }); x.fillStyle = 'rgba(30,20,10,0.32)'; x.fillRect(34, 216, w * 0.63, 4);
    lines(x, 34, 244, w * 0.42, 2, { h: 6, gap: 26, seed: 5 }); lines(x, w * 0.78, 104, w * 0.18, 7, { h: 6, gap: 28, seed: 7 });
  }, o);
  // nota doblada: dos mitades. p=0 cerrada, p=1 abierta. La letra se ve al abrir.
  function foldedNote(K, w, h, p, lines_, o = {}) {
    const s = sprite('note-open:' + lines_.join('/'), w, h, (x) => { paper(x, w, h, { col: o.col || '#E7DFC8', seed: 81, folds: [0.5] }); const sz = o.size || h * 0.3; lines_.forEach((l, i) => hand(x, l, w / 2, h * 0.5 + (i - (lines_.length - 1) / 2) * sz * 1.12 + sz * 0.34, { size: fit(x, l, q => `900 ${q}px ${HAND}`, sz, w * 0.86), weight: 900, seed: 80 + i, col: '#141009' })); }, { pad: 44 });
    const fw = w + 2 * s.pad, fh = h + 2 * s.pad, c = Math.cos(E.inOutCubic(clamp(p)) * Math.PI), half = (top) => { K.save(); K.beginPath(); K.rect(-w / 2, top ? -h / 2 : 0, w, h / 2); K.clip(); K.drawImage(s.c, -fw / 2, -fh / 2, fw, fh); K.restore(); };
    K.save(); K.fillStyle = 'rgba(0,0,0,0.36)'; K.fillRect(-w / 2 + 7, 12, w, h / 2); K.fillRect(-w / 2 + 7, 12 - (h / 2) * clamp(-c), w, (h / 2) * clamp(-c));
    half(false);
    if (c >= 0) { K.fillStyle = '#CFC6AC'; K.fillRect(-w / 2, 0, w, (h / 2) * Math.max(0.004, c)); K.fillStyle = `rgba(30,20,10,${0.08 + (1 - c) * 0.4})`; K.fillRect(-w / 2, 0, w, (h / 2) * Math.max(0.004, c)); }
    else { K.save(); K.scale(1, Math.max(0.004, -c)); half(true); K.fillStyle = `rgba(30,20,10,${(1 + c) * 0.5})`; K.fillRect(-w / 2, -h / 2, w, h / 2); K.restore(); }
    K.restore();
  }
  // carpeta de manila. La pestaña lleva el texto que le pases.
  const folder = (key, w, h, tab, o = {}) => sprite(key, w, h + 60, (x) => {
    x.fillStyle = '#B89A5E'; x.beginPath(); x.moveTo(30, 60); x.lineTo(50, 0); x.lineTo(w * 0.42, 0); x.lineTo(w * 0.46, 60); x.lineTo(w, 60); x.lineTo(w, h + 60); x.lineTo(0, h + 60); x.lineTo(0, 60); x.closePath(); x.fill();
    if (tab) label(x, tab, 58, 46, { size: 42, align: 'left' });
    x.save(); x.translate(0, 60); paper(x, w, h, { col: MANILA, seed: o.seed || 91 }); x.restore();
    x.fillStyle = 'rgba(60,40,10,0.26)'; x.fillRect(0, 62, w, 3);
  }, o);
  // sello de goma: se pinta una vez y entra de golpe con stamp()
  const stampSprite = (key, str, o = {}) => {
    const size = o.size || 150, m = document.createElement('canvas').getContext('2d'); m.font = `400 ${size}px ${ANTON}`; const tw = m.measureText(str).width, w = tw + size * 0.7, h = size * 1.5;
    return sprite(key, w, h, (x) => {
      const col = o.col || '#B4141A'; x.strokeStyle = col; x.lineWidth = size * 0.075; x.strokeRect(size * 0.08, size * 0.08, w - size * 0.16, h - size * 0.16);
      label(x, str, w / 2, h / 2 + size * 0.42, { font: ANTON, weight: 400, size, col });
      x.globalCompositeOperation = 'destination-out'; const R = rng(o.seed || 101); for (let i = 0; i < w * h / 240; i++) { x.fillStyle = `rgba(0,0,0,${0.15 + R() * 0.6})`; x.beginPath(); x.ellipse(R() * w, R() * h, 0.8 + R() * 3.4, 0.5 + R() * 1.6, R() * 3, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over';
    }, { blur: 0.1, pad: 30 });
  };
  function stamp_(K, s, dt, o = {}) { if (dt < 0) return; const k = dt < 0.1 ? lerp(1.9, 1, E.inCubic(dt / 0.1)) : 1 + 0.03 * Math.exp(-dt * 12) * Math.sin(dt * 40); K.save(); K.globalAlpha = clamp(dt / 0.05); K.rotate((o.rot ?? -8) * D2R); K.scale(k, k); const fw = s.w + 2 * s.pad, fh = s.h + 2 * s.pad; K.drawImage(s.c, -fw / 2, -fh / 2, fw, fh); K.restore(); }

  // ── hilo y chinches ──
  function sagPts(a, b, sag, n = 26, wob = 0) { const out = []; for (let i = 0; i <= n; i++) { const k = i / n, s = Math.sin(k * Math.PI); out.push([lerp(a[0], b[0], k) + wob * s * 0.3, lerp(a[1], b[1], k) + s * sag + wob * s]); } return out; }
  function rope(K, pts, o = {}) {
    const n = pts.length - 1, f = clamp(o.p ?? 1) * n, m = Math.floor(f); if (f <= 0) return; const tip = m < n ? [lerp(pts[m][0], pts[m + 1][0], f - m), lerp(pts[m][1], pts[m + 1][1], f - m)] : null;
    const path = (dx, dy) => { K.beginPath(); K.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (let i = 1; i <= m; i++) K.lineTo(pts[i][0] + dx, pts[i][1] + dy); if (tip) K.lineTo(tip[0] + dx, tip[1] + dy); };
    const w = o.w || 7; K.save(); K.lineCap = K.lineJoin = 'round';
    path(5, 9); K.strokeStyle = 'rgba(0,0,0,0.33)'; K.lineWidth = w; K.stroke();
    path(0, 0); K.strokeStyle = o.col2 || REDD; K.lineWidth = w; K.stroke();
    path(-0.8, -1); K.strokeStyle = o.col || '#D71C22'; K.lineWidth = w * 0.58; K.stroke();
    K.restore();
  }
  function pinHead(K, x, y, s = 1, o = {}) {
    const P = sprite('pin:' + (o.col || RED), 44, 44, (c) => {
      const g = c.createRadialGradient(16, 15, 2, 22, 22, 22); g.addColorStop(0, o.hi || '#F58A84'); g.addColorStop(0.32, o.col || '#D2262B'); g.addColorStop(1, o.lo || '#7C0D10'); c.fillStyle = g; c.beginPath(); c.arc(22, 22, 21, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(15, 13, 5.2, 3.4, -0.6, 0, TAU); c.fill();
    }, { pad: 12, blur: 0.8 });
    K.save(); K.translate(x, y); K.scale(s, s); put(K, P, 4); K.restore();
  }
  function hole(K, x, y) { K.fillStyle = 'rgba(30,14,4,0.75)'; K.beginPath(); K.arc(x, y, 5, 0, TAU); K.fill(); K.fillStyle = 'rgba(220,180,130,0.25)'; K.beginPath(); K.arc(x + 1, y + 2, 5, 0, Math.PI * 0.8); K.fill(); }

  // ── tablero: mundo con piezas, hilos y capas vivas ──
  function board() {
    const b = { items: [], threads: [], live: [], under: [], byId: {}, slack: () => 0 };
    b.add = (id, o) => { const it = Object.assign({ id, x: 0, y: 0, r: 0, s: 1, px: 0, py: null, t0: -1, t1: 1e9, z: 0, sway: 1, seed: b.items.length * 3.7 + 1, pin: true }, o); if (it.py === null) { const sp = typeof it.spr === 'function' ? null : it.spr; it.py = sp ? -sp.h / 2 + 22 : -100; } b.items.push(it); b.byId[id] = it; b.items.sort((p, q) => p.z - q.z); return it; };
    b.pinOf = id => { if (Array.isArray(id)) return id; if (id.x !== undefined) return [id.x, id.y]; const it = b.byId[id]; const c = Math.cos(it.r * D2R), s = Math.sin(it.r * D2R); return [it.x + (it.px * c - it.py * s) * it.s, it.y + (it.px * s + it.py * c) * it.s]; };
    // hilo entre dos chinches (id de pieza o [x,y]). t0, dur: se va tendiendo. pinA/pinB: dibuja también el chinche de ese extremo.
    b.thread = (a, c, o = {}) => { b.threads.push(Object.assign({ a, b: c, t0: -1, dur: 0, sag: 22, seed: b.threads.length + 1 }, o)); };
    return b;
  }
  function drawItem(K, it, t) {
    const dt = t - it.t0; if (dt < 0 || t >= it.t1) return;
    const sp = typeof it.spr === 'function' ? it.spr(t) : it.spr, land = it.land === 'none' ? 1 : clamp(dt / 0.26);
    const scl = it.land === 'none' ? 1 : lerp(1.24, 1, E.outBack(land)), lift = it.land === 'none' ? (it.lift ?? 9) : lerp(54, it.lift ?? 9, E.outCubic(land)), a = it.land === 'none' ? 1 : clamp(dt / 0.07);
    const sw = (Math.sin(t * 0.8 + it.seed) * 0.28 + Math.sin(t * 1.9 + it.seed * 2) * 0.09) * it.sway + (it.land === 'none' ? 0 : ring(dt, 2.6, 4.2) * 2.4 * it.sway);
    K.save(); K.translate(it.x + (it.px * Math.cos(it.r * D2R) - it.py * Math.sin(it.r * D2R)) * it.s, it.y + (it.px * Math.sin(it.r * D2R) + it.py * Math.cos(it.r * D2R)) * it.s);
    K.rotate((it.r + sw) * D2R); K.scale(it.s * scl, it.s * scl); K.translate(-it.px, -it.py);
    if (sp) put(K, sp, lift, a);
    if (it.live) { K.globalAlpha = a; it.live(K, t, dt); K.globalAlpha = 1; }
    K.restore();
  }
  function drawBoard(K, b, t, view) {
    const vis = (x, y, m) => x > view.x0 - m && x < view.x1 + m && y > view.y0 - m && y < view.y1 + m;
    for (const u of b.under) u(K, t, view);
    for (const it of b.items) { if (it.under && it.t0 <= t && it.t1 > t && vis(it.x, it.y, it.m || 1000)) drawItem(K, it, t); }
    for (const it of b.items) { if (!it.under && it.t0 <= t && it.t1 > t && vis(it.x, it.y, it.m || 1000)) drawItem(K, it, t); }
    const sl = b.slack(t);
    for (const th of b.threads) {
      if (t < th.t0 || (th.t1 && t > th.t1)) continue;
      const A = b.pinOf(th.a), B = b.pinOf(th.b), p = th.dur ? E.inOutSine(clamp((t - th.t0) / th.dur)) : 1, len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const after = t - th.t0 - th.dur, wob = (after > 0 && after < 1.4 ? ring(after, 5, 4) * 9 : 0) + Math.sin(t * 1.3 + th.seed) * 1.6;
      rope(K, sagPts(A, B, th.sag + sl * len * 0.17 * (0.8 + 0.4 * hash(th.seed)), 26, wob), { p });
    }
    for (const l of b.live) l(K, t, view);
    // chinches: siempre arriba de los hilos
    const seen = {};
    const pinAt = (pos, key) => { if (seen[key] || !vis(pos[0], pos[1], 80)) return; seen[key] = 1; pinHead(K, pos[0], pos[1]); };
    for (const it of b.items) if (it.pin && it.t0 <= t && it.t1 > t) { const c = b.pinOf(it.id), d = t - it.t0; const q = it.land === 'none' ? 1 : clamp((d - 0.08) / 0.1); if (q > 0) { K.save(); K.globalAlpha = q; pinAt(c, it.id); K.restore(); } }
    for (const th of b.threads) if (t >= th.t0) { if (th.b && !th.noPinA) { pinAt(b.pinOf(th.a), Array.isArray(th.a) ? th.a.join() : th.a); } if (!th.noPinB && (!th.dur || t >= th.t0 + th.dur - 0.02)) pinAt(b.pinOf(th.b), Array.isArray(th.b) ? th.b.join() : th.b); }
  }

  // ── cámara: lista de movimientos sobre el mundo ──
  // keys: [{ t, d, x, y, z, sy, lr, ld, lx, ly, drift }]: desde t, en d segundos, va a ese encuadre. sy = altura en pantalla del foco.
  function path(keys) {
    const F = ['x', 'y', 'z', 'sy', 'lr', 'ld'], D = { sy: 720, lr: 1000, ld: 0, d: 0, drift: 0.006 };
    const K2 = keys.map(k => Object.assign({}, D, k)); for (let i = 1; i < K2.length; i++) for (const f of F) if (keys[i][f] === undefined) K2[i][f] = K2[i - 1][f];
    const held = (i, t) => { const k = K2[i], o = {}; for (const f of F) o[f] = k[f]; o.z *= 1 + k.drift * Math.max(0, t - (k.t + k.d)); return o; };
    return t => {
      let i = 0; for (let n = 0; n < K2.length; n++) if (t >= K2[n].t) i = n;
      const k = K2[i]; let c = held(i, t);
      if (i > 0 && t < k.t + k.d) { const a = held(i - 1, k.t), q = (k.ease || E.inOutCubic)((t - k.t) / k.d), o = {}; for (const f of F) o[f] = lerp(a[f], c[f], q); o.z = Math.exp(lerp(Math.log(a.z), Math.log(c.z), q)); c = o; }
      c.x += noise1(t * 0.31 + 3) * 4; c.y += noise1(t * 0.27 + 9) * 4; c.r = noise1(t * 0.2 + 5) * 0.0016;
      return c;
    };
  }

  // ── luz: una sola lámpara. lr = radio. ld = 0 normal, 1 apagado. ──
  function light(K, t, cx, cy, lr, ld) {
    const fl = 1 + noise1(t * 7.3) * 0.012 + noise1(t * 23) * 0.006;
    K.save(); K.globalCompositeOperation = 'multiply';
    const inner = lerp(1, 0.32, ld) * fl, c0 = `rgb(${Math.min(255, 255 * inner)},${Math.min(255, 244 * inner)},${Math.min(255, 218 * inner)})`, g = K.createRadialGradient(cx, cy, lr * 0.28, cx, cy, lr * 1.22);
    g.addColorStop(0, c0); g.addColorStop(0.55, `rgb(${122 * (1 - ld * 0.7)},${98 * (1 - ld * 0.7)},${72 * (1 - ld * 0.7)})`); g.addColorStop(1, `rgb(${30 * (1 - ld * 0.8)},${22 * (1 - ld * 0.8)},${16 * (1 - ld * 0.8)})`);
    K.fillStyle = g; K.fillRect(0, 0, W, H); K.restore();
  }
  let motes = null;
  function dust(K, t) {
    if (!motes) { const R = rng(13); motes = Array.from({ length: 34 }, () => ({ x: R() * W, y: R() * H, r: 1.2 + R() * 2.6, v: 6 + R() * 12, p: R() * TAU })); }
    K.save(); for (const m of motes) { const y = ((m.y - t * m.v) % H + H) % H, x = m.x + Math.sin(t * 0.33 + m.p) * 26; K.globalAlpha = 0.1 + 0.1 * Math.sin(t * 0.9 + m.p); K.fillStyle = '#FFE7BE'; K.beginPath(); K.arc(x, y, m.r, 0, TAU); K.fill(); } K.restore(); K.globalAlpha = 1;
  }

  // ── pasada completa de un cuadro ──
  function frame(K, b, t, cam, top) {
    const c = cam(t), sy = c.sy, z = c.z;
    K.fillStyle = '#000'; K.fillRect(0, 0, W, H);
    K.save(); K.translate(540, sy); K.rotate(c.r); K.scale(z, z); K.translate(-c.x, -c.y);
    const view = { x0: c.x - 540 / z, x1: c.x + 540 / z, y0: c.y - sy / z, y1: c.y + (H - sy) / z };
    K.fillStyle = K.createPattern(cork(), 'repeat'); K.fillRect(view.x0 - 40, view.y0 - 40, view.x1 - view.x0 + 80, view.y1 - view.y0 + 80);
    drawBoard(K, b, t, view);
    K.restore();
    light(K, t, 540, c.ly ?? sy, c.lr, c.ld); dust(K, t);
    if (top) top(K, t, c);
  }

  // ── texto grande: 3 a 5 palabras. Anton blanco con sombra dura. ──
  function big(K, lines_, o = {}) {
    const t0 = o.t0 ?? -1, t1 = o.t1 ?? 1e9, t = o.t; if (t < t0 || t >= t1) return;
    const dt = t - t0, out = clamp((t1 - t) / 0.22), size = o.size || 150, lead = o.lead || size * 1.1, maxW = o.maxW || 940;
    const a = (t0 < 0 ? 1 : clamp(dt / 0.08)) * out, k = t0 < 0 ? 1 : lerp(1.16, 1, E.outBack(clamp(dt / 0.24)));
    K.save(); K.translate(o.x ?? 540, o.y ?? 300); K.rotate((o.rot ?? -1.5) * D2R); K.scale(k, k); K.globalAlpha = a; K.textAlign = 'center'; K.textBaseline = 'alphabetic';
    lines_.forEach((l, i) => { const s = fit(K, l, q => `400 ${q}px ${ANTON}`, size, maxW); K.font = `400 ${s}px ${ANTON}`; const y = i * lead - (lines_.length - 1) * lead / 2 + s * 0.36, h = Math.max(4, s * 0.05); K.fillStyle = 'rgba(0,0,0,0.92)'; K.fillText(l, h, y + h); K.fillStyle = o.col || '#F6EFDC'; K.fillText(l, 0, y); });
    K.restore();
  }

  // ── subtítulos: frase corta, palabra activa en amarillo, y el hilo rojo que corre debajo ──
  function captions(K, t, phrases, o = {}) {
    let cur = null; for (const p of phrases) if (t >= wi(p[0]) - 0.06) cur = p;
    if (!cur || cur[2] === 'off') return; const last = wiE(cur[1]), nxt = phrases[phrases.indexOf(cur) + 1]; if (t > last + 0.5 && (!nxt || t < wi(nxt[0]) - 0.06)) return;
    const size = o.size || 84, maxW = o.maxW || 900, yBase = o.y ?? 1330, lead = size * 1.1; K.save(); K.font = `800 ${size}px ${COND}`; K.textBaseline = 'alphabetic'; K.textAlign = 'left';
    const words = []; for (let i = cur[0]; i <= cur[1]; i++) { const s = String(WORDS[i].w).replace(/[,;:]+$/, '').toUpperCase(); words.push({ s, i, w: K.measureText(s).width }); }
    const sp = size * 0.26, rows = [[]]; let rw = 0; for (const w of words) { if (rw + w.w > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push(w); rw += w.w + sp; }
    const dt = t - wi(cur[0]), up = t < 0.1 ? 0 : (1 - E.outCubic(clamp(dt / 0.14))) * 10; K.globalAlpha = t < 0.1 ? 1 : clamp(dt / 0.06 + 0.2);
    let act = null; const y0 = yBase - (rows.length - 1) * lead + up;
    rows.forEach((r, ri) => {
      const tw = r.reduce((a, w) => a + w.w, 0) + sp * (r.length - 1); let x = 540 - tw / 2; const y = y0 + ri * lead;
      for (const w of r) {
        const on = t >= WORDS[w.i].s - 0.03; K.fillStyle = 'rgba(0,0,0,0.95)'; K.fillText(w.s, x + 5, y + 5);
        K.fillStyle = !on ? 'rgba(246,239,220,0.78)' : (t < WORDS[w.i].e + 0.1 ? '#F7DF6B' : '#F6EFDC'); K.fillText(w.s, x, y);
        if (on) act = { x, w: w.w, y: y + 13 }; x += w.w + sp;
      }
    });
    if (act) { const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push([act.x + act.w * k, act.y + Math.sin(k * 7 + t * 3) * 2]); } rope(K, pts, { w: 7 }); }
    K.restore(); K.globalAlpha = 1;
  }

  return { INK, RED, REDD, CREAM, AGED, MANILA, KRAFT, NOTE, SLATE, ANTON, COND, HAND, mk, sprite, put, paper, tornPath, lines, fit, hand, label, strokeUpTo, circleMark, crossMark, checkMark, questionMark, sil, walker, plane, stairTip, parachute, polaroid, unknown, mug, sticky, clipping, doc, scrap, calendar, pad, bill, billSprite, bundle, ticket, foldedNote, folder, stampSprite, stamp: stamp_, sagPts, rope, pinHead, hole, board, drawItem, path, light, dust, frame, big, captions };
})();
