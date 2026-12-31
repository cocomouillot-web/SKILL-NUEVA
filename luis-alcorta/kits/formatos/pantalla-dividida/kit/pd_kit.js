/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ───────────────────── Pantalla dividida · kit base ─────────────────────
// Todo se dibuja en la capa K (color plano y entintado, sin el semitono del motor canvas2d). Ver LEEME.md del kit.
const PD = {
  seam: 936,                     // y de la costura entre historia (arriba) y juego (abajo)
  ink: '#17133A', cream: '#FFF1CF', parch: '#FBE3A6', parchD: '#E9C678',
  lemon: '#FFD93B', rasp: '#E8265E', raspD: '#A9103F', aqua: '#16C9C0', aquaD: '#0B8F93', lilac: '#9B7BFF', lilacD: '#6A48D8',
  sky: '#4CC3FF', skyD: '#1F86D6', mint: '#7CE8B5', navy: '#232A7A', skin: '#F5C29A', skinD: '#D9976C', pink: '#FF8FB8', white: '#FFFDF5',
};
const PDF = '"Nunito", "Fallback"';
const PD_LANG = /^en/.test(REEL.language || '') ? 'en' : 'es';
const say = o => (typeof o === 'string' ? o : (o[PD_LANG] ?? o.es));
const pdSeed = (a, b = 0) => hash(a * 12.9898 + b * 78.233);

// ── color ──
const _rgbCache = {};
const pdRgb = h => _rgbCache[h] || (_rgbCache[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const pdMix = (a, b, k) => { const A = pdRgb(a), B = pdRgb(b); const f = i => Math.round(A[i] + (B[i] - A[i]) * k).toString(16).padStart(2, '0'); return '#' + f(0) + f(1) + f(2); };

// ── easing de animación ──
const pdPop = (dt, f = 2.6, z = 0.42) => (dt <= 0 ? 0 : spring(dt, f, z));
const pdSlam = (dt, from = 2.3, d = 0.13) => (dt <= 0 ? 0 : dt < d ? lerp(from, 1, E.inQuad(dt / d)) : 1 - ring(dt - d, 4, 9) * 0.07);
const pdOn = (t, a, b) => t >= a && (b === undefined || t < b);
const pdEnv = (t, a, b, f = 0.2) => Math.min(inv(a, a + f, t), 1 - inv(b - f, b, t));
const pdWob = (t, f = 1, a = 1, ph = 0) => Math.sin(t * TAU * f + ph) * a;

// ── trazado ──
function pdShape(c, path, fill, lw = 7, ink = PD.ink) {
  c.beginPath(); path(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = ink; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
const pdRR = (c, x, y, w, h, r, fill, lw = 7, ink = PD.ink) => { rr(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = ink; c.lineJoin = 'round'; c.stroke(); } };
const pdCirc = (c, x, y, r, fill, lw = 7, ink = PD.ink) => circle(c, x, y, r, fill, lw ? ink : null, lw);
const pdOval = (c, x, y, rx, ry, fill, lw = 7, ink = PD.ink, rot = 0) => pdShape(c, q => q.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU), fill, lw, ink);
const pdLine = (c, x1, y1, x2, y2, col = PD.ink, lw = 7) => line(c, x1, y1, x2, y2, col, lw);
function pdAt(c, x, y, s, r, fn) { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) c.scale(s, s); fn(c); c.restore(); }
function hexPath(c, x, y, r, ang = Math.PI / 6) { c.moveTo(x + r * Math.cos(ang), y + r * Math.sin(ang)); for (let i = 1; i < 6; i++) c.lineTo(x + r * Math.cos(ang + i * TAU / 6), y + r * Math.sin(ang + i * TAU / 6)); c.closePath(); }

// ── letras de goma: la voz gráfica del formato (redondas, con canto y contorno) ──
function pdFit(c, str, size, maxW, weight = 900) { c.save(); c.font = `${weight} ${size}px ${PDF}`; const w = c.measureText(str).width; c.restore(); return w > maxW ? size * maxW / w : size; }
function gummy(c, str, x, y, o = {}) {
  const size = o.max ? pdFit(c, str, o.size || 100, o.max) : (o.size || 100), depth = o.depth ?? size * 0.09;
  c.save(); c.font = `900 ${size}px ${PDF}`; c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineCap = 'round';
  c.letterSpacing = (o.ls ?? -size * 0.012) + 'px';
  c.strokeStyle = o.ink || PD.ink; c.lineWidth = size * 0.17;
  c.strokeText(str, x, y + depth); c.strokeText(str, x, y);
  c.fillStyle = o.side || PD.raspD; for (let d = depth; d > 0; d -= 2) c.fillText(str, x, y + d);
  c.fillStyle = o.fill || PD.lemon; c.fillText(str, x, y);
  c.restore();
}
function pdLabel(c, str, x, y, o = {}) { text(c, str, x, y, Object.assign({ font: PDF, weight: 900, color: PD.ink, size: 40 }, o)); }

// ── sello de goma (cacheado, con faltantes de tinta sembrados) ──
const _stampCache = {};
function _stampImg(str, col, size) {
  const k = str + col + size; if (_stampCache[k]) return _stampCache[k];
  const m = document.createElement('canvas').getContext('2d'); m.font = `900 ${size}px ${PDF}`; const tw = m.measureText(str).width;
  const cw = Math.ceil(tw + size * 1.0), ch = Math.ceil(size * 1.55), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const x = cv.getContext('2d');
  x.strokeStyle = col; x.lineJoin = 'round'; x.lineWidth = size * 0.1; rr(x, size * 0.09, size * 0.09, cw - size * 0.18, ch - size * 0.18, size * 0.24); x.stroke();
  x.lineWidth = size * 0.03; rr(x, size * 0.21, size * 0.21, cw - size * 0.42, ch - size * 0.42, size * 0.13); x.stroke();
  x.fillStyle = col; x.font = `900 ${size}px ${PDF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(str, cw / 2, ch / 2 + size * 0.05);
  x.globalCompositeOperation = 'destination-out'; const R = rng(k.length * 97 + size);
  for (let i = 0; i < (cw * ch) / 170; i++) { x.beginPath(); x.arc(R() * cw, R() * ch, 0.6 + R() * R() * size * 0.035, 0, TAU); x.fill(); }
  if (document.fonts.check(`900 ${size}px Nunito`)) _stampCache[k] = cv;   // el primer cuadro del motor puede llegar antes que la letra
  return cv;
}
function pdStamp(c, str, x, y, dt, o = {}) {
  if (dt < 0) return;
  const img = _stampImg(str, o.col || PD.rasp, o.size || 110), s = pdSlam(dt, o.from ?? 2.6);
  c.save(); c.translate(x, y); c.rotate((o.rot ?? -10) * D2R); c.scale(s, s); if (o.back) { pdRR(c, -img.width / 2 - 8, -img.height / 2 - 8, img.width + 16, img.height + 16, 34, o.back, 7); } c.globalAlpha = (o.a ?? 0.95) * inv(0, 0.05, dt); c.drawImage(img, -img.width / 2, -img.height / 2); c.restore();
}

// ── fx de reacción ──
function pdCoin(c, x, y, r, spin = 0, col = PD.lemon) {
  const k = Math.abs(Math.cos(spin)) * 0.85 + 0.15;
  pdOval(c, x, y, r * k, r, col, Math.max(2, r * 0.17));
  if (k > 0.4) { pdOval(c, x, y, r * k * 0.62, r * 0.62, null, Math.max(1.5, r * 0.1), '#D79A12'); }
}
function pdStar(c, x, y, r, col = PD.lemon, rot = 0, lw = 5) {
  pdShape(c, q => { for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? r * 0.48 : r; const px = x + Math.cos(a) * R, py = y + Math.sin(a) * R; i ? q.lineTo(px, py) : q.moveTo(px, py); } q.closePath(); }, col, lw);
}
function pdBurst(c, x, y, dt, o = {}) {
  const { n = 12, r0 = 40, r1 = 240, d = 0.45, col = PD.lemon, lw = 12, seed = 3 } = o;
  if (dt < 0 || dt > d) return; const p = E.outCubic(dt / d);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + pdSeed(i, seed) * 0.4, R0 = lerp(r0, r1 * 0.75, p), R1 = lerp(r0 + 10, r1, p); pdLine(c, x + Math.cos(a) * R0, y + Math.sin(a) * R0, x + Math.cos(a) * R1, y + Math.sin(a) * R1, col, lw * (1 - p * 0.8)); }
}
function pdCoinFan(c, x, y, dt, o = {}) {
  const { n = 14, d = 1.1, sp = 620, g = 1500, r = 26, seed = 11, up = 1 } = o; if (dt < 0 || dt > d) return;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (pdSeed(i, seed) - 0.5) * 2.2 * up, v = sp * (0.5 + pdSeed(i, seed + 1) * 0.8); pdCoin(c, x + Math.cos(a) * v * dt, y + Math.sin(a) * v * dt + g * dt * dt / 2, r * (0.7 + pdSeed(i, seed + 2) * 0.6), dt * 14 + i); }
}
function pdSweat(c, x, y, t, s = 1) { for (let i = 0; i < 3; i++) { const p = ((t * 1.6 + i / 3) % 1); pdAt(c, x + i * 26 * s - 26 * s + p * (i - 1) * 40 * s, y + p * p * 80 * s, s * (1 - p * 0.4), 0, q => pdShape(q, r => { r.moveTo(0, -18); r.quadraticCurveTo(14, 2, 0, 12); r.quadraticCurveTo(-14, 2, 0, -18); }, PD.sky, 3)); } }
function pdSpeedLines(c, t, x0, x1, y0, y1, o = {}) { const { n = 8, col = PD.white, seed = 5, dir = -1, sp = 2600 } = o; const w = x1 - x0; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, pdSeed(i, seed)), L = 80 + pdSeed(i, seed + 1) * 170, x = x0 + ((((t * sp * (0.6 + pdSeed(i, seed + 2)) * -dir + pdSeed(i, seed + 3) * w) % (w + L)) + w + L) % (w + L)) - L; pdLine(c, x, y, x + L, y, col, 7); } }
function pdThought(c, x, y, w, h, dt, tailX, tailY, fill = PD.white) {
  const s = pdPop(dt); if (s <= 0) return;
  pdAt(c, x, y, s, 0, q => {
    const R = rng(77); pdShape(q, r => { const n = 12; for (let i = 0; i <= n; i++) { const a = i / n * TAU, px = Math.cos(a) * w / 2, py = Math.sin(a) * h / 2, nr = 54 + R() * 20; r.moveTo(px + nr, py); r.arc(px, py, nr, 0, TAU); } }, fill, 7);
    pdOval(q, 0, 0, w / 2 + 30, h / 2 + 30, fill, 0);
    if (tailX !== undefined) { for (let i = 0; i < 3; i++) { const k = (i + 1) / 3.6; pdCirc(q, (tailX - x) * (0.55 + k * 0.45), (tailY - y) * (0.55 + k * 0.45), 22 - i * 6, fill, 6); } }
  });
}

// ── personaje: el señor (traje, sombrero y bigote opcionales). Origen: los pies. Mide unos 450 × s ──
function pdArm(c, x, y, ang, L, col, skin, hand = 'open', s = 1) {
  const a = ang * D2R, ex = x + Math.sin(a) * L, ey = y + Math.cos(a) * L;
  pdLine(c, x, y, ex, ey, PD.ink, 38); pdLine(c, x, y, ex, ey, col, 25);
  pdCirc(c, ex, ey, 21, skin, 6);
  if (hand === 'point') { const px = ex + Math.sin(a) * 34, py = ey + Math.cos(a) * 34; pdLine(c, ex, ey, px, py, PD.ink, 20); pdLine(c, ex, ey, px, py, skin, 9); }
  if (hand === 'palm') { pdOval(c, ex, ey, 30, 21, skin, 6, PD.ink, -a + Math.PI / 2); }
  return [ex, ey];
}
function pdGuy(c, x, y, s, o = {}) {
  const { suit = PD.navy, shirt = PD.white, tie = PD.rasp, skin = PD.skin, hat = 'bowler', hatCol = PD.ink, band = PD.rasp, stache = true, look = 0, lookY = 0, smile = 0.6, brow = 0, blink = 0, armL = 12, armR = 12, handL = 'open', handR = 'open', walk = null, lean = 0, jaw = 0, sash = false, wink = false, sad = false, flip = false } = o;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.rotate(lean * D2R);
  const sw = walk === null ? 0 : Math.sin(walk), up = walk === null ? 0 : Math.abs(Math.cos(walk)) * 8;
  c.translate(0, -up);
  for (const [lx, k] of [[-30, sw], [30, -sw]]) { const fx = lx + k * 44, fy = -Math.max(0, -k) * 22; pdLine(c, lx, -118, fx, fy - 14, PD.ink, 42); pdLine(c, lx, -118, fx, fy - 14, suit, 28); pdShape(c, q => q.ellipse(fx + 14, fy - 6, 38, 17, 0, 0, TAU), PD.ink, 0); }
  if (armL < 90 && armL >= -30) o.backL = true;
  const bodyP = q => { q.moveTo(-66, -285); q.quadraticCurveTo(-86, -180, -70, -98); q.lineTo(70, -98); q.quadraticCurveTo(86, -180, 66, -285); q.quadraticCurveTo(0, -310, -66, -285); q.closePath(); };
  pdShape(c, bodyP, suit, 7);
  pdShape(c, q => { q.moveTo(-28, -296); q.lineTo(0, -210); q.lineTo(28, -296); q.closePath(); }, shirt, 5);
  pdShape(c, q => { q.moveTo(-9, -280); q.lineTo(9, -280); q.lineTo(14, -226); q.lineTo(0, -206); q.lineTo(-14, -226); q.closePath(); }, tie, 4);
  if (sash) { c.save(); pdShape(c, bodyP); c.clip(); c.rotate(-0.55); for (const [i, col] of [[0, '#2B4FD8'], [1, PD.white], [2, PD.rasp]]) { c.fillStyle = col; c.fillRect(-160, -220 + i * 22 + 40, 330, 22); } c.restore(); pdCirc(c, 26, -215, 18, PD.lemon, 5); pdStar(c, 26, -215, 12, '#E2A30E', 0, 2); }
  const LA = pdArm(c, -62, -268, -armL, 118, suit, skin, handL), RA = armR === null ? [62, -268] : pdArm(c, 62, -268, armR, 118, suit, skin, handR);
  o.handLOut && o.handLOut(LA[0], LA[1], c); o.handROut && o.handROut(RA[0], RA[1], c);
  // cabeza
  const fx = look * 22, fy = lookY * 10;
  pdShape(c, q => q.roundRect(-20, -318, 40, 34, 8), skin, 6);
  pdOval(c, 0, -370, 84, 86, skin, 7);
  pdOval(c, 76, -362, 13, 19, skin, 5); pdOval(c, -76, -362, 13, 19, skin, 5);
  const eY = -386 + fy;
  for (const ex of [-30, 30]) {
    const closed = blink > 0.5 || (wink && ex > 0);
    if (closed) { pdShape(c, q => { q.moveTo(ex + fx - 19, eY); q.quadraticCurveTo(ex + fx, eY + (sad ? -11 : 12), ex + fx + 19, eY); }, null, 7); }
    else { pdOval(c, ex + fx, eY, 21, 25, PD.white, 5); pdCirc(c, ex + fx + look * 8, eY + lookY * 7 + 3, 11, PD.ink, 0); pdCirc(c, ex + fx + look * 8 + 3, eY + lookY * 7 - 1, 3.5, PD.white, 0); }
    const bTilt = sad ? (ex < 0 ? 8 : -8) : (ex < 0 ? -2 : 2) * brow;
    pdLine(c, ex + fx - 22, eY - 33 - brow * 7 + bTilt, ex + fx + 22, eY - 33 - brow * 7 - bTilt, PD.ink, 8);
  }
  pdOval(c, fx * 1.2, -360 + fy, 15, 18, PD.skinD, 5);
  const mY = -326 + fy;
  if (jaw > 0.1) pdOval(c, fx, mY + 2, 24, 18 * jaw + 3, PD.raspD, 5);
  else pdShape(c, q => { q.moveTo(fx - 30, mY - smile * 4); q.quadraticCurveTo(fx, mY + (sad ? -18 : smile * 24), fx + 30, mY - smile * 4); }, null, 7);
  if (stache) pdShape(c, q => { q.moveTo(fx, mY - 16); q.bezierCurveTo(fx - 18, mY - 26, fx - 44, mY - 18, fx - 62, mY - 34); q.bezierCurveTo(fx - 56, mY - 2, fx - 22, mY - 2, fx, mY - 10); q.bezierCurveTo(fx + 22, mY - 2, fx + 56, mY - 2, fx + 62, mY - 34); q.bezierCurveTo(fx + 44, mY - 18, fx + 18, mY - 26, fx, mY - 16); q.closePath(); }, PD.ink, 3);
  if (hat === 'bowler') { pdShape(c, q => { q.ellipse(0, -436, 106, 18, 0, 0, TAU); }, hatCol, 6); pdShape(c, q => { q.moveTo(-74, -438); q.bezierCurveTo(-74, -528, 74, -528, 74, -438); q.closePath(); }, hatCol, 6); c.fillStyle = band; c.fillRect(-72, -462, 144, 20); }
  if (hat === 'top') { pdShape(c, q => q.ellipse(0, -436, 108, 17, 0, 0, TAU), hatCol, 6); pdShape(c, q => q.roundRect(-64, -562, 128, 126, 8), hatCol, 6); c.fillStyle = band; c.fillRect(-62, -470, 124, 24); }
  if (hat === 'hard') pdHardHat(c, 0, -432, 1.05);
  c.restore();
}
function pdHardHat(c, x, y, s, col = PD.lemon) { pdAt(c, x, y, s, 0, q => { pdShape(q, r => { r.moveTo(-84, 0); r.bezierCurveTo(-84, -96, 84, -96, 84, 0); r.closePath(); }, col, 6); pdShape(q, r => r.roundRect(-104, -9, 208, 21, 10), col, 6); pdShape(q, r => r.roundRect(-13, -80, 26, 74, 8), pdMix(col, PD.white, 0.45), 4); }); }

// ── personaje: el pez de traje. Origen: los pies. dir 1 mira a la derecha ──
function pdFish(c, x, y, s, o = {}) {
  const { col = PD.aqua, belly = PD.cream, dir = 1, hat = 'hard', tie = PD.rasp, look = 0.3, lookY = 0, mood = 'ok', blush = 0, bag = false, walk = null, fin = 40, finHand = null, t = 0, lean = 0, glasses = false, mouth = 0, wet = false } = o;
  const body = blush ? pdMix(col, PD.rasp, blush) : col;
  c.save(); c.translate(x, y); c.scale(s * dir, s); c.rotate(lean * D2R);
  const sw = walk === null ? 0 : Math.sin(walk);
  for (const [lx, k] of [[-22, sw], [34, -sw]]) { const fx = lx + k * 32, fy = -Math.max(0, -k) * 18; pdLine(c, lx, -62, fx, fy - 10, PD.ink, 26); pdLine(c, lx, -62, fx, fy - 10, pdMix(body, PD.ink, 0.25), 15); pdShape(c, q => q.ellipse(fx + 12, fy - 5, 30, 13, 0, 0, TAU), PD.ink, 0); }
  // cola
  const tw = Math.sin(t * 7) * 12;
  pdShape(c, q => { q.moveTo(-96, -170); q.quadraticCurveTo(-170, -235 + tw, -204, -252 + tw); q.quadraticCurveTo(-178, -170, -204, -86 + tw); q.quadraticCurveTo(-170, -105 + tw, -96, -150); q.closePath(); }, pdMix(body, PD.ink, 0.15), 7);
  pdShape(c, q => { q.moveTo(-50, -280); q.quadraticCurveTo(-10, -350, 52, -306); q.lineTo(30, -270); q.closePath(); }, pdMix(body, PD.ink, 0.15), 7);
  pdOval(c, 0, -168, 118, 124, body, 7);
  c.save(); pdShape(c, q => q.ellipse(0, -168, 115, 121, 0, 0, TAU)); c.clip();
  pdOval(c, 42, -120, 88, 88, belly, 0);
  c.lineWidth = 4; c.strokeStyle = pdMix(body, PD.ink, 0.28);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const sx = -112 + k * 34 + r % 2 * 17, sy = -220 + r * 34; c.beginPath(); c.arc(sx, sy, 18, 0.2, Math.PI - 0.2); c.stroke(); }
  c.restore();
  // traje: pajarita y corbata
  if (tie) { pdShape(c, q => { q.moveTo(28, -84); q.lineTo(52, -84); q.lineTo(62, -40); q.lineTo(40, -22); q.lineTo(20, -40); q.closePath(); }, tie, 5); pdOval(c, 40, -86, 18, 11, tie, 5); }
  const ang = fin * D2R, fx0 = -24, fy0 = -130, fX = fx0 + Math.sin(ang) * 86, fY = fy0 + Math.cos(ang) * 86;
  pdShape(c, q => { q.moveTo(fx0 - 14, fy0 - 16); q.quadraticCurveTo(fX - 24, fY - 8, fX, fY); q.quadraticCurveTo(fX + 8, fY - 24, fx0 + 22, fy0 + 12); q.closePath(); }, pdMix(body, PD.ink, 0.12), 6);
  finHand && finHand(fX, fY, c);
  // cara
  if (!bag) {
    const browK = mood === 'worry' ? 12 : mood === 'angry' ? -10 : 0;
    for (const [ex, er] of [[24, 34], [88, 28]]) {
      if (mood === 'bliss') pdShape(c, q => { q.moveTo(ex - er * 0.7, -214); q.quadraticCurveTo(ex, -240, ex + er * 0.7, -214); }, null, 7);
      else { pdOval(c, ex, -218, er, er + 3, PD.white, 6); pdCirc(c, ex + look * er * 0.45, -218 + lookY * er * 0.4 + 2, er * 0.46, PD.ink, 0); pdCirc(c, ex + look * er * 0.45 + er * 0.16, -218 + lookY * er * 0.4 - 5, er * 0.15, PD.white, 0); }
      if (mood !== 'ok' && mood !== 'bliss') pdLine(c, ex - er, -262 + (ex < 50 ? -browK : browK) * 0.4 - 2, ex + er, -262 + (ex < 50 ? browK : -browK) * 0.4 - 2, PD.ink, 7);
    }
    if (blush) { pdOval(c, 16, -172, 26, 15, PD.rasp, 0); pdOval(c, 96, -176, 19, 13, PD.rasp, 0); }
    if (glasses) { pdRR(c, -6, -238, 62, 42, 12, PD.ink, 4); pdRR(c, 62, -238, 54, 42, 12, PD.ink, 4); pdLine(c, 56, -224, 62, -224, PD.ink, 7); pdLine(c, 6, -228, 26, -204, PD.lilac, 6); }
    const m = mouth || (mood === 'wow' ? 1 : 0);
    if (mood === 'worry') pdShape(c, q => { q.moveTo(48, -146); q.quadraticCurveTo(80, -170, 108, -148); }, null, 8);
    else if (m > 0.2) pdOval(c, 84, -146, 20, 12 + 16 * m, PD.raspD, 6);
    else { pdOval(c, 90, -158, 26, 11, PD.pink, 6, PD.ink, 0.1); pdOval(c, 88, -142, 24, 11, PD.pink, 6, PD.ink, -0.1); }
  } else {
    pdShape(c, q => { q.moveTo(-90, -300); q.lineTo(112, -304); q.lineTo(124, -126); q.lineTo(-104, -122); q.closePath(); }, '#D9B27C', 7);
    pdLine(c, -88, -280, 112, -284, '#B98E58', 5);
    pdOval(c, -8, -214, 22, 26, PD.ink, 0); pdOval(c, 66, -214, 22, 26, PD.ink, 0); pdCirc(c, -2, -212, 6, PD.white, 0); pdCirc(c, 72, -212, 6, PD.white, 0);
  }
  if (hat === 'hard') pdHardHat(c, 12, -272, 0.8);
  if (hat === 'top') { pdShape(c, q => q.ellipse(12, -280, 92, 14, 0, 0, TAU), PD.ink, 5); pdShape(c, q => q.roundRect(-40, -376, 104, 96, 7), PD.ink, 5); c.fillStyle = PD.lemon; c.fillRect(-38, -310, 100, 16); }
  c.restore();
}

// ── objetos genéricos ──
function pdBag(c, x, y, s, o = {}) { pdAt(c, x, y, s, o.rot || 0, q => { pdShape(q, r => { r.moveTo(-34, -96); r.quadraticCurveTo(-92, -30, -72, 34); r.quadraticCurveTo(-60, 78, 0, 78); r.quadraticCurveTo(60, 78, 72, 34); r.quadraticCurveTo(92, -30, 34, -96); r.closePath(); }, o.col || '#C99B5E', 7); pdShape(q, r => { r.moveTo(-44, -102); r.quadraticCurveTo(0, -80, 44, -102); r.lineTo(30, -74); r.quadraticCurveTo(0, -62, -30, -74); r.closePath(); }, PD.rasp, 6); pdCoin(q, 0, 14, 40, 0); }); }
function pdCase(c, x, y, s, o = {}) { pdAt(c, x, y, s, o.rot || 0, q => { pdShape(q, r => { r.moveTo(-26, -66); r.quadraticCurveTo(0, -102, 26, -66); }, null, 10); pdRR(q, -90, -62, 180, 122, 16, o.col || '#8E4A2E', 7); pdLine(q, -90, -20, 90, -20, PD.ink, 5); pdRR(q, -14, -30, 28, 22, 5, PD.lemon, 4); }); }
function pdPaper(c, x, y, w, h, r, o = {}) { pdAt(c, x, y, 1, r, q => { pdRR(q, -w / 2 + 10, -h / 2 + 12, w, h, 14, PD.ink, 0); pdRR(q, -w / 2, -h / 2, w, h, 14, o.fill || PD.parch, 7); o.draw && o.draw(q); }); }
function pdScribble(c, x, y, w, o = {}) { const R = rng(o.seed || 5); c.beginPath(); c.moveTo(x, y); const n = Math.max(3, Math.floor(w / 26)); for (let i = 1; i <= n; i++) c.lineTo(x + w * i / n, y + (R() - 0.5) * (o.amp ?? 7)); c.lineWidth = o.lw || 5; c.strokeStyle = o.col || 'rgba(23,19,58,.55)'; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
function pdCloud(c, x, y, s, col = PD.white, lw = 0) { pdAt(c, x, y, s, 0, q => pdShape(q, r => { r.moveTo(-70, 26); r.arc(-58, 0, 34, Math.PI * 0.7, -Math.PI * 0.4); r.arc(-8, -18, 44, -Math.PI * 0.85, -Math.PI * 0.1); r.arc(52, 0, 36, -Math.PI * 0.65, Math.PI * 0.55); r.closePath(); }, col, lw)); }
function pdRays(c, x, y, a, b, t, n = 14, R = 1400) { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; const rot = t * 0.12; for (let i = 0; i < n; i++) { const a0 = rot + i / n * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a0) * R, y + Math.sin(a0) * R); c.lineTo(x + Math.cos(a0 + TAU / n / 2) * R, y + Math.sin(a0 + TAU / n / 2) * R); c.closePath(); c.fill(); } }
function pdTag(c, str, x, y, dt, o = {}) { const s = pdPop(dt, 3.2, 0.4); if (s <= 0) return; pdAt(c, x, y, s, (o.rot ?? -4) * D2R, q => { const size = o.size || 62; q.font = `900 ${size}px ${PDF}`; const w = q.measureText(str).width + size * 1.1; pdRR(q, -w / 2 + 7, -size * 0.78 + 9, w, size * 1.5, size * 0.42, PD.ink, 0); pdRR(q, -w / 2, -size * 0.78, w, size * 1.5, size * 0.42, o.fill || PD.white, 7); pdLabel(q, str, 0, size * 0.28, { size, color: o.col || PD.ink }); }); }

// ── cortes: cambio con golpe de panel y barrido de bloques que suben desde la costura ──
const PD_WIPES = [], PD_KICKS = [];
const pdWipe = (t0) => { PD_WIPES.push(t0); cue(t0 - 0.16, 'whoosh', -6); };
const pdKick = (t0, amp = 1) => PD_KICKS.push([t0, amp]);
const pdShake = t => { let z = 1, x = 0, y = 0; for (const [k, a] of PD_KICKS) { const d = t - k; if (d < 0 || d > 0.5) continue; z += a * 0.045 * Math.exp(-d * 11); const sh = a * 15 * Math.exp(-d * 13); x += noise1(d * 40 + k * 9) * sh; y += noise1(d * 40 + k * 3 + 40) * sh; } return { x, y, z }; };
function pdDrawWipe(c, t) {
  const seam = PD.seam, cols = [PD.lemon, PD.aqua, PD.rasp, PD.lilac], R = 92, w = R * Math.sqrt(3), h = R * 1.5;
  for (const t0 of PD_WIPES) {
    const u = t - t0; if (u < -0.17 || u > 0.2) continue;
    for (let r = 0; r < 8; r++) for (let q = -1; q < 8; q++) {
      const x = q * w + (r % 2) * w / 2, y = seam - r * h, d = (seam - y) / seam * 0.09 + pdSeed(q, r) * 0.02;
      const s = u < 0 ? E.outCubic(inv(-0.17 + d, -0.17 + d + 0.08, u)) : 1 - E.inCubic(inv(0.01 + d, 0.01 + d + 0.1, u));
      if (s <= 0) continue;
      pdShape(c, p => hexPath(p, x, y, R * 1.08 * s), cols[Math.floor(pdSeed(q + 9, r + 3) * 4)], 6);
    }
  }
}

// ── subtítulos: píldora de goma sobre la costura, frase corta con la palabra activa encendida ──
let PD_PHRASES = [];
function pdBuildPhrases(emph = [], cuts = [], maxChars = 21, maxWords = 5) {
  const em = new Set(emph), cut = new Set(cuts), out = []; let i0 = 0;
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i].w, nx = WORDS[i + 1], len = WORDS.slice(i0, i + 1).map(q => q.w).join(' ').length, nextLen = nx ? len + nx.w.length + 1 : 0;
    if (!nx || cut.has(i + 1) || /[.?!]$/.test(w) || (/[,;:]$/.test(w) && i - i0 >= 1) || nx.s - WORDS[i].e > 0.24 || nextLen > maxChars || i - i0 + 1 >= maxWords) { out.push({ i0, i1: i, em }); i0 = i + 1; }
  }
  // una palabra suelta muy corta se une a la frase siguiente
  for (let n = out.length - 2; n >= 0; n--) if (out[n].i0 === out[n].i1 && WORDS[out[n].i0].w.length <= 3 && !/[.?!]$/.test(WORDS[out[n].i0].w)) { out[n + 1].i0 = out[n].i0; out.splice(n, 1); }
  PD_PHRASES = out.map((p, n) => Object.assign(p, { s: WORDS[p.i0].s, end: out[n + 1] ? WORDS[out[n + 1].i0].s : DUR_END() + 1 }));
}
function pdCaptions(c, t, o = {}) {
  const p = PD_PHRASES.find(q => t >= q.s - 0.1 && t < q.end - 0.1); if (!p) return;
  const size = o.size || 62, y = o.y ?? PD.seam + 4, words = WORDS.slice(p.i0, p.i1 + 1).map(q => q.w);
  c.save(); c.font = `900 ${size}px ${PDF}`; c.letterSpacing = '-0.5px';
  const gap = size * 0.27, ws = words.map(w => c.measureText(w).width), tw = ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  const k = Math.min(1, (o.maxW || 900) / tw), s = (0.82 + 0.18 * pdPop(t - p.s + 0.1, 4, 0.45)) * k;
  c.translate(540, y); c.scale(s, s);
  const padX = size * 0.52, ph = size * 1.46; pdRR(c, -tw / 2 - padX + 2, -ph / 2 + 8, tw + padX * 2, ph, ph * 0.42, PD.ink, 0); pdRR(c, -tw / 2 - padX, -ph / 2, tw + padX * 2, ph, ph * 0.42, o.fill || PD.lemon, 7);
  let x = -tw / 2; const base = size * 0.34;
  words.forEach((w, n) => {
    const wd = WORDS[p.i0 + n], active = t >= wd.s - 0.03 && (t < wd.e + 0.03 || n === words.length - 1), em = p.em.has(p.i0 + n), said = t >= wd.s - 0.03;
    const up = active ? -6 * pdPop(t - wd.s + 0.03, 5, 0.5) * Math.exp(-(t - wd.s) * 5) : 0;
    c.fillStyle = (em && said) || active ? PD.rasp : said ? PD.ink : 'rgba(23,19,58,.5)';
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(w, x, base + up); x += ws[n] + gap;
  });
  c.restore();
}

// ── escena: el motor canvas2d deja el fondo; el formato dibuja historia + costura + juego ──
function pdSplitFrame(c, t, o) {
  // o: { story(c, t), game: {back, front}, over(c, t)?, emph }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = PD.ink; c.fillRect(0, 0, W, H);
  o.game.back(c, t);
  c.save(); c.beginPath(); c.rect(0, 0, W, PD.seam); c.clip();
  const sh = pdShake(t); c.translate(540 + sh.x, PD.seam / 2 + sh.y); c.scale(sh.z, sh.z); c.translate(-540, -PD.seam / 2);
  o.story(c, t);
  c.restore();
  c.save(); c.beginPath(); c.rect(0, 0, W, PD.seam + 4); c.clip(); pdDrawWipe(c, t); c.restore();
  c.fillStyle = PD.ink; c.fillRect(0, PD.seam - 6, W, 14);
  o.mid && o.mid(c, t);
  o.game.front(c, t);
  o.over && o.over(c, t);
  pdCaptions(c, t);
  c.restore();
}
