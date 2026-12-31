/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ───────── Kit "Números que crecen" ─────────
// Formato: fondo oscuro rico, contadores enormes que golpean, comparaciones de escala y un personaje plano.
// Todo se dibuja en la capa K, que tapa el papel y los puntos del motor canvas2d. Ver LEEME.md.
const NQ = (() => {
  const LANG = /^en/.test(REEL.language || '') ? 'en' : 'es';
  const COL = { bg0: '#04060F', bg1: '#0A1230', bg2: '#16245A', white: '#F4F7FF', dim: '#8E9BC8', faint: '#2A3768', dark: '#070B1E',
    mint: '#4FF5A2', gold: '#FFD23F', pink: '#FF5CC8', sky: '#5CD6FF', skin: '#EDB88F', skinD: '#C98A62', hoodie: '#3B6BFF' };
  const DISPLAY = 'Anton, Fallback', BODY = 'Figtree, Inter, Fallback';

  // El motor carga sus fuentes antes de READY, pero no Figtree: la sumamos a esa misma espera.
  { const m = ASSETS.map; ASSETS.map = function (f) { return [...m.call(this, f), document.fonts.load('800 60px Figtree').catch(() => {}), document.fonts.load('600 60px Figtree').catch(() => {})]; }; }

  // ── números por idioma: 1.000.000 (es) / 1,000,000 (en) ──
  const SEP = LANG === 'en' ? ',' : '.';
  const group = n => { const s = String(Math.floor(Math.abs(n))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, SEP); };
  const money = n => '$' + group(n);
  const pick = (o) => o[LANG];

  // ── color ──
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, p) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(p))).toString(16).padStart(2, '0')).join(''); };
  const alpha = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };

  // ── golpes de cámara y destellos (propios: el kit dibuja en pantalla completa, sin la zona 0.88 del motor) ──
  const HITS = [], FLASH = [];
  const hit = (t, amp = 1, sfx) => { if (!isFinite(t)) return; HITS.push({ t, amp }); if (sfx) cue(t, sfx, -3); };
  const flash = (t, col = '#FFFFFF', a = 0.5, dur = 0.16) => { if (isFinite(t)) FLASH.push({ t, col, a, dur }); };
  function shaker(t) {
    let z = 1, x = 0, y = 0;
    for (const h of HITS) { const d = t - h.t; if (d < 0 || d > 0.6) continue;
      z *= 1 + h.amp * 0.055 * Math.exp(-d * 10);
      const s = h.amp * 15 * Math.exp(-d * 13);
      x += noise1(d * 40 + h.t * 13) * s; y += noise1(d * 40 + 50 + h.t * 7) * s; }
    return { x, y, z };
  }

  // ── fondo: degradado profundo + luz que respira + dos capas de cifras que suben ──
  let digits = null;
  function digitField() {
    if (digits) return digits;
    digits = document.createElement('canvas'); digits.width = 1080; digits.height = 1320;
    const c = digits.getContext('2d'); c.font = '400 58px Anton'; c.textAlign = 'center'; c.fillStyle = '#fff';
    for (let i = 0; i < 12; i++) for (let j = 0; j < 16; j++) {
      const h = hash(i * 31 + j * 7 + 3); if (h < 0.34) continue;
      c.globalAlpha = 0.25 + hash(i + j * 13) * 0.75;
      c.fillText(String(Math.floor(hash(i * 3 + j * 91) * 10)), 46 + i * 90, 70 + j * 82.5);
    }
    return digits;
  }
  function field(c, t, a, speed, x0, scale) {
    const d = digitField(), h = d.height * scale, off = ((t * speed) % h + h) % h;
    c.save(); c.globalAlpha = a;
    for (let k = -1; k < 2; k++) c.drawImage(d, x0, off + (k - 0) * h - 0, d.width * scale, h);
    c.restore();
  }
  function bg(c, t, col = COL.sky, o = {}) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, o.top || COL.bg1); g.addColorStop(0.55, o.mid || COL.bg0); g.addColorStop(1, COL.bg0);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const px = 540 + Math.sin(t * 0.7) * 170, py = (o.gy ?? 640) + Math.cos(t * 0.5) * 110, r = 860 + Math.sin(t * 1.1) * 60;
    const l = c.createRadialGradient(px, py, 0, px, py, r);
    l.addColorStop(0, alpha(col, o.glow ?? 0.30)); l.addColorStop(0.5, alpha(col, (o.glow ?? 0.30) * 0.30)); l.addColorStop(1, alpha(col, 0));
    c.fillStyle = l; c.fillRect(0, 0, W, H);
    if (o.digits !== false) { const s = o.rush ?? 1; field(c, t, 0.045, -70 * s, -20, 1); field(c, t + 3, 0.075, -190 * s, -240, 1.45); }
    const v = c.createRadialGradient(540, 860, 520, 540, 860, 1260);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.62)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
  }

  // ── texto de pantalla: siempre Anton, con brillo, ajustado a un ancho máximo ──
  function fitSize(c, str, size, maxW, f = DISPLAY, weight = 400) {
    c.save(); c.font = `${weight} ${size}px ${f}`; const w = c.measureText(str).width; c.restore();
    return maxW && w > maxW ? size * maxW / w : size;
  }
  function word(c, str, x, y, o = {}) {
    const f = o.font || DISPLAY, weight = o.weight || 400, size = fitSize(c, str, o.size || 120, o.maxW, f, weight);
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.s !== undefined) c.scale(o.s, o.s * (o.sy || 1)); else if (o.sy) c.scale(1, o.sy);
    c.font = `${weight} ${size}px ${f}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
    c.globalAlpha *= o.a ?? 1;
    if (o.ls) c.letterSpacing = o.ls + 'px';
    if (o.outline) { c.lineJoin = 'round'; c.lineWidth = o.outline; c.strokeStyle = o.outlineCol || COL.bg0; c.strokeText(str, 0, 0); }
    if (o.glow !== 0) { c.shadowColor = alpha(o.glowCol || o.color || COL.white, o.glowA ?? 0.65); c.shadowBlur = o.glow ?? 34; }
    c.fillStyle = o.color || COL.white; c.fillText(str, 0, 0);
    c.restore();
  }
  // Entrada con golpe: dt = t - momento en que debe caer. Devuelve {s, a}; cae desde grande, rebota y queda.
  const slam = (dt, from = 1.7, dur = 0.17) => dt < 0 ? { s: from, a: 0 } : { s: 1 + (from - 1) * (1 - E.outExpo(clamp(dt / dur))) + ring(dt - dur, 2.6, 8) * -0.035 * (dt > dur ? 1 : 0), a: clamp(dt / 0.05) };
  function slamWord(c, str, x, y, dt, o = {}) { if (dt < 0) return; const q = slam(dt, o.from, o.dur); word(c, str, x, y, Object.assign({}, o, { s: q.s * (o.s || 1), a: q.a * (o.a ?? 1) })); }

  // ── contador rodante: cada dígito en su celda, con arrastre de odómetro ──
  const rollC = document.createElement('canvas'); rollC.width = 1080; rollC.height = 760; const RC = rollC.getContext('2d');
  // v: valor · o: {size, color, sy (estirado vertical), maxW, align, glow, cur, s (escala extra), plain (sin separadores)}
  function roller(c, v, x, y, o = {}) {
    const cur = o.cur ?? '$', str = cur + (o.plain ? String(Math.floor(v)) : group(v)), sy = o.sy || 1;
    let size = o.size || 200;
    RC.font = `400 ${size}px Anton`;
    let dw = RC.measureText('0').width * 1.02, sw = RC.measureText(SEP).width * 1.05, cw = cur ? RC.measureText(cur).width * 1.04 : 0;
    const nd = str.replace(/[^0-9]/g, '').length, ns = str.length - nd - cur.length;
    let tot = nd * dw + ns * sw + cw;
    if (o.maxW && tot > o.maxW) { const k = o.maxW / tot; size *= k; dw *= k; sw *= k; cw *= k; tot *= k; }
    const ch = size * 1.25;
    RC.clearRect(0, 0, 1080, 760);
    RC.font = `400 ${size}px Anton`; RC.textAlign = 'center'; RC.textBaseline = 'middle'; RC.fillStyle = o.color || COL.white;
    const cy = 380; let px = 540 - tot / 2;
    if (cur) { RC.fillText(cur, px + cw / 2, cy); px += cw; }
    let place = nd - 1;
    for (const k of str.slice(cur.length)) {
      if (!/\d/.test(k)) { RC.fillText(k, px + sw / 2, cy); px += sw; continue; }
      const pow = Math.pow(10, place), q = Math.max(0, v) / pow, d = Math.floor(q) % 10;
      const low = (Math.max(0, v) % pow) / pow, wd = 1 / pow, f = place === 0 ? (Math.max(0, v) % 1) : (low > 1 - wd ? (low - (1 - wd)) / wd : 0);   // cada dígito rueda solo en la última unidad del de abajo
      RC.save(); RC.beginPath(); RC.rect(px - 2, cy - ch / 2, dw + 4, ch); RC.clip();
      RC.fillText(String(d), px + dw / 2, cy - f * ch);
      if (f > 0.001) RC.fillText(String((d + 1) % 10), px + dw / 2, cy + (1 - f) * ch);
      RC.restore(); px += dw; place--;
    }
    c.save(); c.translate(x, y); const s = o.s ?? 1; c.scale(s, s * sy); c.globalAlpha *= o.a ?? 1;
    if (o.glow !== 0) { c.shadowColor = alpha(o.color || COL.white, o.glowA ?? 0.7); c.shadowBlur = o.glow ?? 42; }
    const ax = o.align === 'left' ? tot / 2 : o.align === 'right' ? -tot / 2 : 0;
    c.drawImage(rollC, -540 + ax, -380);
    c.restore();
    return tot * (o.s ?? 1);
  }
  // valor que sube "en escala": va de a a b repartido por órdenes de magnitud (se ve mil veces más rápido al final)
  const geo = (a, b, p) => a * Math.pow(b / a, clamp(p));

  // ── reloj de vueltas: cada vuelta completa es una unidad (un día, un año...) ──
  function dial(c, x, y, r, o = {}) {
    const col = o.color || COL.mint, turn = o.turn ?? 0;
    c.save(); c.translate(x, y);
    const g = c.createRadialGradient(0, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, COL.bg2); g.addColorStop(1, COL.dark);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.lineWidth = r * 0.03; c.strokeStyle = alpha(COL.white, 0.16); c.stroke();
    for (let i = 0; i < 60; i++) { const big = i % 5 === 0, a = i / 60 * TAU; const r1 = r * 0.93, r0 = r * (big ? 0.82 : 0.88);
      c.strokeStyle = alpha(COL.white, big ? 0.5 : 0.18); c.lineWidth = big ? r * 0.018 : r * 0.008;
      c.beginPath(); c.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); c.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); c.stroke(); }
    const fr = ((turn % 1) + 1) % 1;
    c.save(); c.strokeStyle = col; c.lineWidth = r * 0.075; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 26;
    c.beginPath(); c.arc(0, 0, r * 0.985, -Math.PI / 2, -Math.PI / 2 + (o.full ? TAU : fr * TAU)); c.stroke(); c.restore();
    const a = turn * TAU;
    c.save(); c.rotate(a); c.strokeStyle = col; c.lineWidth = r * 0.028; c.lineCap = 'round'; c.globalAlpha = 0.95;
    c.beginPath(); c.moveTo(0, r * 0.1); c.lineTo(0, -r * 0.8); c.stroke(); c.restore();
    c.restore();
    if (o.center) word(c, o.center, x, y + (o.sub ? -r * 0.12 : 0), { size: o.centerSize || r * 0.82, color: COL.white, glow: 18, maxW: r * 1.4, s: o.cs });
    if (o.sub) word(c, o.sub, x, y + r * 0.46, { size: r * 0.26, color: col, glow: 12, maxW: r * 1.3 });
  }

  // ── calendario de arrancar hojas ──
  function calendar(c, x, y, w, o = {}) {
    const h = w * 1.14, col = o.color || COL.gold, flip = o.flip ?? 0;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.s ?? 1, o.s ?? 1); c.globalAlpha *= o.a ?? 1;
    c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 22; c.shadowOffsetY = 10;
    fillRR(c, -w / 2, -h / 2, w, h, w * 0.08, '#141E4C'); c.shadowColor = 'transparent';
    c.save(); rr(c, -w / 2, -h / 2, w, h, w * 0.08); c.clip();
    c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h * 0.27); c.restore();
    for (const sx of [-0.26, 0.26]) { c.fillStyle = COL.white; c.beginPath(); c.arc(w * sx, -h / 2 + h * 0.015, w * 0.035, 0, TAU); c.fill(); }
    if (o.head) word(c, o.head, 0, -h / 2 + h * 0.145, { size: h * 0.17, color: COL.dark, glow: 0, maxW: w * 0.8 });
    if (o.num !== undefined) word(c, String(o.num), 0, h * 0.14, { size: h * 0.48, color: COL.white, glow: 0, maxW: w * 0.8 });
    if (flip > 0) { c.save(); c.translate(0, -h * 0.5); c.scale(1, Math.cos(flip * Math.PI / 2)); fillRR(c, -w / 2, 0, w, h, w * 0.08, mix('#141E4C', '#FFFFFF', flip * 0.4)); c.restore(); }
    c.restore();
  }

  // ── moneda ──
  function coin(c, x, y, r, spin = 0, col = COL.gold) {
    const sx = Math.abs(Math.cos(spin)) * 0.85 + 0.15;
    c.save(); c.translate(x, y); c.scale(sx, 1);
    c.fillStyle = mix(col, '#7A4B00', 0.45); c.beginPath(); c.arc(r * 0.09, r * 0.09, r, 0, TAU); c.fill();
    c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.strokeStyle = mix(col, '#7A4B00', 0.4); c.lineWidth = r * 0.1; c.beginPath(); c.arc(0, 0, r * 0.76, 0, TAU); c.stroke();
    c.fillStyle = mix(col, '#5A3700', 0.65); c.font = `400 ${r * 1.12}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, r * 0.05);
    c.restore();
  }

  // ── lluvia de chispas o caracteres: determinista, nace en t0 ──
  function spray(c, t, t0, o = {}) {
    const d = t - t0, life = o.life ?? 0.9; if (d < 0 || d > life) return;
    const n = o.n ?? 26, seed = o.seed ?? Math.round(t0 * 100), chars = o.chars;
    c.save();
    for (let i = 0; i < n; i++) {
      const a = (o.ang ?? 0) + (hash(seed + i) - 0.5) * (o.spread ?? TAU), v = (o.speed ?? 1100) * (0.35 + hash(seed + i * 3) * 0.8);
      const x = (o.x ?? 540) + Math.cos(a) * v * d, y = (o.y ?? 800) + Math.sin(a) * v * d + 1500 * d * d * (o.g ?? 1);
      const p = 1 - d / life; c.globalAlpha = E.outQuad(p);
      const sz = (o.size ?? 44) * (0.5 + hash(seed + i * 7) * 0.8);
      if (o.coins) coin(c, x, y, sz * 0.6, d * 12 + i, o.color || COL.gold);
      else { c.fillStyle = o.color || COL.gold; c.font = `400 ${sz}px Anton`; c.textAlign = 'center'; c.fillText(chars ? chars[i % chars.length] : '•', x, y); }
    }
    c.restore();
  }

  // ── íconos planos genéricos ──
  function moon(c, x, y, r, col = '#DDE6FF') { c.save(); c.shadowColor = col; c.shadowBlur = r * 0.7; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.shadowBlur = 0; c.globalCompositeOperation = 'source-atop'; c.fillStyle = alpha('#7E8BB8', 0.5); for (const [a, b, s] of [[-0.3, -0.25, 0.22], [0.3, 0.1, 0.16], [-0.1, 0.4, 0.13]]) { c.beginPath(); c.arc(x + a * r, y + b * r, s * r, 0, TAU); c.fill(); } c.restore(); }
  function sun(c, x, y, r, t = 0, col = COL.gold) { c.save(); c.translate(x, y); c.shadowColor = col; c.shadowBlur = r; c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = r * 0.16; c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = t * 2 + i / 10 * TAU, r0 = r * 1.3, r1 = r * (1.6 + 0.12 * Math.sin(t * 7 + i)); c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } c.restore(); }
  // tachado que se dibuja de un trazo: p 0..1
  function strike(c, x, y, r, p, col = COL.pink) {
    if (p <= 0) return;
    c.save(); c.strokeStyle = col; c.lineWidth = r * 0.14; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 24;
    c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p * 1.6)); c.stroke();
    const q = clamp((p - 0.5) * 2), k = r * 0.707; c.beginPath(); c.moveTo(x - k, y - k); c.lineTo(x - k + 2 * k * q, y - k + 2 * k * q); c.stroke();
    c.restore();
  }

  // ── pista de avance: de izquierda a derecha, con marcas ──
  function track(c, x0, x1, y, p, o = {}) {
    const col = o.color || COL.pink, h = o.h ?? 20;
    fillRR(c, x0, y - h / 2, x1 - x0, h, h / 2, alpha(COL.white, 0.14));
    c.save(); c.shadowColor = col; c.shadowBlur = 22; fillRR(c, x0, y - h / 2, Math.max(h, (x1 - x0) * clamp(p)), h, h / 2, col); c.restore();
    for (const m of o.marks || []) { const mx = lerp(x0, x1, m.p); c.fillStyle = m.color || COL.white; c.fillRect(mx - 3, y - h * 1.1, 6, h * 2.2); }
  }

  // ── comparación de escala honesta: una barra llena y otra del mismo ancho a su tamaño real ──
  function sliver(c, x, y, w, h, col) { c.save(); c.shadowColor = col; c.shadowBlur = 16; c.fillStyle = col; c.fillRect(x, y, w, Math.max(1.5, h)); c.restore(); }

  // ── onda de voz: las barras laten con la voz ──
  function wave(c, x, y, w, h, t, o = {}) {
    const n = o.n ?? 34, col = o.color || COL.white, seed = o.seed ?? 1, en = o.amp ?? 1;
    c.save(); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 12;
    for (let i = 0; i < n; i++) { const k = i / (n - 1), a = Math.sin(k * Math.PI) ** 0.7, v = (0.25 + 0.75 * Math.abs(noise1(k * 5 + t * 3.4 + seed))) * a * h * en;
      fillRR(c, x + k * w - 6, y - v / 2, 12, Math.max(10, v), 6, col); }
    c.restore();
  }

  // ── personaje: busto plano. o: {age 0..1, look:[x,y], tilt, mouth:'flat'|'smile'|'o'|'sad', tired 0..1, blink, hoodie, rim} ──
  const hairCol = age => age < 0.45 ? mix('#2B1A10', '#6E6660', age / 0.45) : mix('#6E6660', '#E8EAF2', (age - 0.45) / 0.55);
  function persona(c, x, y, s, t, o = {}) {
    const age = o.age ?? 0, look = o.look || [0, 0], mouth = o.mouth || 'flat', tired = o.tired ?? 0, hood = o.hoodie || COL.hoodie;
    const breathe = Math.sin(t * 2.6) * 3, bl = o.blink ?? (((t * 0.31 + (o.seed || 0)) % 1) < 0.035 ? 1 : 0);
    c.save(); c.translate(x, y); c.scale(s, s);
    // cuerpo
    c.save(); c.translate(0, breathe * 0.5);
    const g = c.createLinearGradient(0, -130, 0, o.fade ?? 170); g.addColorStop(0, mix(hood, '#FFFFFF', 0.12)); g.addColorStop(0.5, mix(hood, '#000000', 0.3)); g.addColorStop(1, alpha(mix(hood, '#000000', 0.5), 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(-178, 400); c.lineTo(-170, 110); c.bezierCurveTo(-170, -60, -120, -110, -48, -122); c.lineTo(48, -122); c.bezierCurveTo(120, -110, 170, -60, 170, 110); c.lineTo(178, 400); c.closePath(); c.fill();
    c.strokeStyle = mix(hood, '#000000', 0.35); c.lineWidth = 5; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 18, -92); c.lineTo(d * 26, -30); c.stroke(); }
    c.fillStyle = COL.skinD; rr(c, -36, -158, 72, 60, 24); c.fill();
    c.restore();
    // cabeza
    c.save(); c.translate(0, -225 + breathe); c.rotate((o.tilt ?? 0) * Math.PI / 180);
    if (age < 0.8) { c.fillStyle = hairCol(age); c.beginPath(); c.ellipse(0, -30, 103 - age * 8, 104 - age * 8, 0, 0, TAU); c.fill(); }
    c.fillStyle = COL.skinD; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 92, 6, 19, 26, 0, 0, TAU); c.fill(); }
    const sk = c.createLinearGradient(0, -100, 0, 110); sk.addColorStop(0, mix(COL.skin, '#FFFFFF', 0.1)); sk.addColorStop(1, COL.skin);
    c.fillStyle = sk; c.beginPath(); c.ellipse(0, 4, 92, 106, 0, 0, TAU); c.fill();
    // pelo: flequillo joven → entradas → corona blanca
    c.fillStyle = hairCol(age);
    const rec = clamp((age - 0.35) / 0.65);
    c.beginPath(); c.moveTo(-96, -6); c.bezierCurveTo(-100, -80 , -50, -116, 8, -112); c.bezierCurveTo(70, -112, 104, -66, 95, -4);
    c.bezierCurveTo(88, -38 + rec * -14, 66, -62 - rec * 22, 34, -70 - rec * 26);
    c.bezierCurveTo(4, -56 - rec * 38, -38, -52 - rec * 40, -66, -60 - rec * 18); c.bezierCurveTo(-82, -42, -90, -28, -96, -6); c.fill();
    if (age > 0.7) { c.beginPath(); c.ellipse(-90, -14, 15, 34, 0.1, 0, TAU); c.ellipse(90, -14, 15, 34, -0.1, 0, TAU); c.fill(); }
    // cejas
    c.strokeStyle = age > 0.55 ? '#D9DCE6' : '#2B1A10'; c.lineWidth = 8 + age * 3; c.lineCap = 'round';
    const browUp = (o.brow ?? 0) * 12;
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 58, -30 - browUp + tired * (d * 0)); c.quadraticCurveTo(d * 36, -40 - browUp, d * 15, -30 - browUp + tired * 6); c.stroke(); }
    // ojos
    for (const d of [-1, 1]) { const ex = d * 37, ey = -2;
      if (bl) { c.strokeStyle = '#2B1A10'; c.lineWidth = 6; c.beginPath(); c.moveTo(ex - 15, ey); c.lineTo(ex + 15, ey); c.stroke(); continue; }
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(ex, ey, 20, 22, 0, 0, TAU); c.fill();
      c.fillStyle = '#1A1230'; c.beginPath(); c.arc(ex + look[0] * 9, ey + look[1] * 9, 11, 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + look[0] * 9 + 4, ey + look[1] * 9 - 4, 3.2, 0, TAU); c.fill();
      if (tired > 0) { c.fillStyle = COL.skin; c.fillRect(ex - 22, ey - 24, 44, 24 * tired * 0.9); c.strokeStyle = COL.skinD; c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 20, ey - 24 + 24 * tired * 0.9); c.lineTo(ex + 20, ey - 24 + 24 * tired * 0.9); c.stroke();
        c.strokeStyle = alpha('#6A3F6E', 0.55 * tired); c.lineWidth = 5; c.beginPath(); c.arc(ex, ey + 12, 18, 0.25, Math.PI - 0.25); c.stroke(); }
    }
    // arrugas
    if (age > 0.3) { c.strokeStyle = alpha(COL.skinD, clamp((age - 0.3) * 2)); c.lineWidth = 4; c.lineCap = 'round';
      for (const k of [0, 1]) { c.beginPath(); c.moveTo(-34, -56 + k * 11 - rec * 8); c.quadraticCurveTo(0, -61 + k * 11 - rec * 8, 34, -56 + k * 11 - rec * 8); c.stroke(); }
      for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 40, 40); c.quadraticCurveTo(d * 54, 58, d * 44, 74); c.stroke(); } }
    // nariz y boca
    c.strokeStyle = COL.skinD; c.lineWidth = 5; c.beginPath(); c.moveTo(2, 8); c.quadraticCurveTo(14, 26, 0, 32); c.stroke();
    c.strokeStyle = '#7A2E36'; c.lineWidth = 7; c.lineCap = 'round'; c.fillStyle = '#5A1E2A';
    if (mouth === 'o') { c.beginPath(); c.ellipse(0, 62, 17, 22, 0, 0, TAU); c.fill(); }
    else if (mouth === 'smile') { c.beginPath(); c.moveTo(-30, 54); c.quadraticCurveTo(0, 84, 30, 54); c.stroke(); }
    else if (mouth === 'sad') { c.beginPath(); c.moveTo(-26, 72); c.quadraticCurveTo(0, 52, 26, 72); c.stroke(); }
    else { c.beginPath(); c.moveTo(-22, 62); c.lineTo(22, 60); c.stroke(); }
    // lentes de grande
    if (age > 0.62) { c.save(); c.globalAlpha = clamp((age - 0.62) * 5); c.strokeStyle = '#E8EAF2'; c.lineWidth = 6; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 37, -2, 29, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-8, -4); c.lineTo(8, -4); c.stroke(); c.restore(); }
    c.restore();
    c.restore();
  }
  // personaje de cuerpo entero, chico, que camina: phase avanza con la distancia; walk 0..1
  function walker(c, x, y, s, o = {}) {
    const ph = o.phase ?? 0, wk = o.walk ?? 1, age = o.age ?? 0, hood = o.hoodie || COL.hoodie, arm = o.armUp ?? 0;
    const sw = Math.sin(ph) * 30 * wk, bob = Math.abs(Math.cos(ph)) * 7 * wk;
    c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.lineCap = 'round';
    const leg = (a, col) => { c.strokeStyle = col; c.lineWidth = 19; c.beginPath(); c.moveTo(0, -78 - bob); c.lineTo(Math.sin(a * Math.PI / 180) * 80, -Math.cos(a * Math.PI / 180) * 80 + 0 - bob * 0.2); c.stroke(); };
    leg(-sw, '#1F2A5E'); leg(sw, '#2C3B7D');
    c.translate(0, -bob);
    c.strokeStyle = mix(hood, '#000000', 0.3); c.lineWidth = 17; c.beginPath(); c.moveTo(0, -150); c.lineTo(Math.sin(sw * Math.PI / 180) * 60, -92); c.stroke();
    fillRR(c, -30, -172, 60, 104, 26, hood);
    c.strokeStyle = mix(hood, '#FFFFFF', 0.08); c.lineWidth = 17; c.beginPath(); c.moveTo(0, -152); c.lineTo(arm ? 44 : -Math.sin(sw * Math.PI / 180) * 60, arm ? -250 : -92); c.stroke();
    c.fillStyle = hairCol(age); c.beginPath(); c.arc(0, -214, 41, 0, TAU); c.fill();
    c.fillStyle = COL.skin; c.beginPath(); c.arc(6, -208, 36, 0, TAU); c.fill();
    c.fillStyle = hairCol(age); c.beginPath(); c.arc(-3, -224, 37, Math.PI * 1.02, Math.PI * 1.9); c.fill();
    c.fillStyle = '#1A1230'; c.beginPath(); c.arc(20, -210, 5.5, 0, TAU); c.arc(o.look ?? 2, -210, 0.1, 0, TAU); c.fill();
    c.restore();
  }

  // ── subtítulos: Figtree 800 centrada en la franja segura; la palabra dicha aparece y la clave toma el color de la escena ──
  const CAP = { y: 1292, size: 62, maxW: 900, lh: 72 };
  let CAPS = [], capsLaid = false;
  // list: [[i0, i1, { em: [índices], swap: {índice: 'texto' | ''}, s: tiempoOpcional }], ...]
  function setCaps(list) {
    CAPS = list.map((p, n) => {
      const [i0, i1, o = {}] = p, ws = [];
      for (let i = i0; i <= i1; i++) { const w = WORDS[i]; if (!w) continue; const disp = o.swap && o.swap[i] !== undefined ? o.swap[i] : w.w.replace(/[“”]/g, '"');
        if (disp) ws.push({ i, s: w.s, e: w.e, disp, em: (o.em || []).includes(i) }); }
      return { ws, s: o.s ?? wi(i0), end: wiE(i1) };
    });
    CAPS.forEach((p, n) => { const nx = CAPS[n + 1]; p.end = nx ? Math.min(nx.s, p.end + 0.35) : p.end + 5; });
    capsLaid = false;
  }
  function layCaps() {   // se mide al primer cuadro: recién ahí la fuente está cargada
    capsLaid = true;
    const m = document.createElement('canvas').getContext('2d'); m.font = `800 ${CAP.size}px ${BODY}`; const sp = CAP.size * 0.27;
    for (const p of CAPS) { const lines = [[]]; let x = 0;
      for (const w of p.ws) { w.w = m.measureText(w.disp).width; if (x > 0 && x + w.w > CAP.maxW) { lines.push([]); x = 0; } lines[lines.length - 1].push(w); x += w.w + sp; }
      lines.forEach((l, k) => { const tot = l.reduce((a, w) => a + w.w, 0) + sp * (l.length - 1); let px = 540 - tot / 2; for (const w of l) { w.x = px; w.line = k; px += w.w + sp; } });
      p.lines = lines.length; }
  }
  function caps(c, t, col) {
    if (!capsLaid) layCaps();
    let ph = null; for (const p of CAPS) if (t >= p.s - 0.04 && t < p.end) ph = p; if (!ph) return;
    const y0 = CAP.y - (ph.lines - 1) * CAP.lh / 2;
    c.save(); c.font = `800 ${CAP.size}px ${BODY}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
    for (const pass of [0, 1]) for (const w of ph.ws) {
      const d = t - w.s + 0.04; if (d < 0 && t < ph.s + 0.0 - 0.04) continue; if (d < 0) continue;
      const a = clamp(d / 0.05), now = t >= w.s - 0.04 && t < w.e + 0.02, pop = 1 + (1 - E.outCubic(clamp(d / 0.12))) * 0.14;
      c.save(); c.globalAlpha = a; c.translate(w.x + w.w / 2, y0 + w.line * CAP.lh); c.scale(pop, pop);
      if (pass === 0) { c.strokeStyle = 'rgba(3,5,16,0.92)'; c.lineWidth = 15; c.strokeText(w.disp, -w.w / 2, 0); }
      else { c.fillStyle = (w.em || now) ? (col || COL.gold) : COL.white; if (w.em) { c.shadowColor = alpha(col || COL.gold, 0.6); c.shadowBlur = 18; } c.fillText(w.disp, -w.w / 2, 0); }
      c.restore();
    }
    c.restore();
  }

  // ── escena: fondo, cámara, entrada con corte seco y un pequeño empujón, subtítulos ──
  // o: { color (acento), draw(c, t, d) d = segundos desde que empezó la escena, bg: {...} | false, in: 1 (empujón de entrada) }
  function scene(key, o) {
    SC[key] = { noHeadline: () => true, noChrome: true, readout: null,
      back(_, c, t) {
        const st = sceneStart(key), d = t - st, col = typeof o.color === 'function' ? o.color(t, d) : (o.color || COL.gold);
        if (o.bg !== false) bg(c, t, col, typeof o.bgo === 'function' ? o.bgo(t, d) : o.bgo);
        const sh = shaker(t), push = 1 + (o.in ?? 0.07) * (1 - E.outExpo(clamp(d / 0.26)));
        c.save(); c.translate(540 + sh.x, 800 + sh.y); c.scale(sh.z * push, sh.z * push); c.translate(-540, -800);
        o.draw(c, t, d, col);
        c.restore();
        for (const f of FLASH) { const q = t - f.t; if (q >= 0 && q < f.dur) { c.fillStyle = alpha(f.col, f.a * (1 - q / f.dur)); c.fillRect(0, 0, W, H); } }
      },
      top(_, c, t) { if (o.caps !== false) caps(c, t, typeof o.color === 'function' ? o.color(t, t - sceneStart(key)) : (o.color || COL.gold)); },
    };
  }

  return { LANG, COL, DISPLAY, BODY, SEP, group, money, pick, mix, alpha, hit, flash, bg, word, fitSize, slam, slamWord, roller, geo, dial, calendar, coin, spray, moon, sun, strike, track, sliver, wave, persona, walker, setCaps, caps, scene };
})();
