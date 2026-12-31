/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ───────────────────── Pantalla dividida · objetos que sirven para cualquier tema ─────────────────────
function pdRoofs(c, y, col, sp, seed = 3) {
  c.fillStyle = col; c.beginPath(); c.moveTo(-20, 1000); let x = -60 - sp;
  for (let i = 0; i < 14; i++) { const w = 90 + pdSeed(i, seed) * 90, h = 60 + pdSeed(i, seed + 1) * 120; c.lineTo(x, y - h * 0.7); c.lineTo(x + w * 0.5, y - h); c.lineTo(x + w, y - h * 0.7); if (i % 3 === 0) { c.lineTo(x + w, y - h - 30); c.lineTo(x + w + 18, y - h - 30); c.lineTo(x + w + 18, y - h * 0.7); } x += w; }
  c.lineTo(1100, 1000); c.closePath(); c.fill();
}
function pdSky(c, t, a = '#57C7F0', b = '#BDEBF3') { const g = c.createLinearGradient(0, 0, 0, PD.seam); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, PD.seam); for (let i = 0; i < 4; i++) pdCloud(c, ((pdSeed(i, 8) * 1300 + t * (18 + i * 6)) % 1300) - 110, 150 + i * 62, 0.8 + pdSeed(i, 9) * 0.6, 'rgba(255,255,255,.75)'); }
function pdFishHook(c, x, y, s, len, t) { // anzuelo con hilo que baja desde arriba
  pdLine(c, x, y - len * 1.0, x, y - 28 * s, PD.ink, 6);
  pdAt(c, x, y, s, Math.sin(t * 3) * 0.1, q => { q.beginPath(); q.moveTo(0, -30); q.lineTo(0, 16); q.arc(-22, 16, 22, 0, Math.PI * 0.9); q.lineWidth = 12; q.strokeStyle = PD.ink; q.lineCap = 'round'; q.stroke(); q.beginPath(); q.moveTo(0, -30); q.lineTo(0, 16); q.arc(-22, 16, 22, 0, Math.PI * 0.9); q.lineWidth = 6; q.strokeStyle = PD.lemon; q.stroke(); pdCirc(q, 0, -34, 9, PD.rasp, 4); });
}
function pdPalm(c, x, y, s, rub, o = {}) { // la mano pidiendo: palma arriba, dedos que frotan
  pdAt(c, x, y, s, o.rot || 0, q => {
    q.lineCap = 'round';
    const aL = -(o.arm ?? 420); pdLine(q, aL, 60, -70, 30, PD.ink, 96); pdLine(q, aL, 60, -70, 30, o.sleeve || PD.navy, 80);
    pdShape(q, r => r.roundRect(-96, -24, 44, 106, 8), PD.white, 6);
    pdShape(q, r => { r.moveTo(-60, 62); r.bezierCurveTo(30, 96, 124, 70, 150, 20); r.quadraticCurveTo(148, 0, 120, 8); r.lineTo(70, 18); r.bezierCurveTo(30, 14, -30, -2, -60, -10); r.closePath(); }, PD.skin, 7);
    const up = Math.sin(rub * 16) * 9; const lift = Math.max(0, Math.sin(rub * 16)) * 6;
    pdLine(q, 76, 14, 112, -30 + up, PD.ink, 30); pdLine(q, 76, 14, 112, -30 + up, PD.skin, 17);
    pdLine(q, 46, 12, 86, -40 + lift, PD.ink, 30); pdLine(q, 46, 12, 86, -40 + lift, PD.skin, 17);
    pdLine(q, 16, 8, 56, -38 - lift, PD.ink, 30); pdLine(q, 16, 8, 56, -38 - lift, PD.skin, 17);
    pdLine(q, -20, 8, 16, -18 - up * 0.6, PD.ink, 32); pdLine(q, -20, 8, 16, -18 - up * 0.6, PD.skin, 19);
  });
}
function pdBadge(c, x, y, s, o = {}) { // la insignia oficial
  pdAt(c, x, y, s, o.rot || 0, q => {
    pdShape(q, r => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, R = i % 2 ? 108 : 132; i ? r.lineTo(Math.cos(a) * R, Math.sin(a) * R) : r.moveTo(Math.cos(a) * R, Math.sin(a) * R); } r.closePath(); }, o.col || PD.lemon, 7);
    pdCirc(q, 0, 0, 86, pdMix(o.col || PD.lemon, PD.white, 0.45), 5);
    pdStar(q, 0, -22, 34, PD.rasp, 0, 4);
    pdLabel(q, o.word || '', 0, 44, { size: o.size || 34 });
  });
}
function pdMoth(c, x, y, s, t) { const f = Math.sin(t * 34) * 0.7; pdAt(c, x, y, s, 0, q => { for (const d of [-1, 1]) pdShape(q, r => r.ellipse(d * 19, -4, 19, 12 + f * 8, d * (0.4 + f * 0.3), 0, TAU), '#CDB8A0', 3); pdOval(q, 0, 0, 7, 13, PD.ink, 0); }); }
function pdDoor(c, x, y, w, h, sign, o = {}) { pdRR(c, x - w / 2 - 22, y - h - 22, w + 44, h + 22, 10, '#6D7CFF', 7); pdRR(c, x - w / 2, y - h, w, h, 6, '#2D2F8A', 7); pdCirc(c, x + w / 2 - 28, y - h / 2, 11, PD.lemon, 4); pdRR(c, x - w / 2 + 28, y - h + 34, w - 56, 110, 8, '#BFE7FF', 5); pdRR(c, x - 180, y - h - 96, 360, 74, 14, PD.white, 7); pdLabel(c, sign, x, y - h - 42, { size: 50 }); }
function pdLimo(c, x, y, len, t, o = {}) { // limusina: se estira con len, ventanillas con caras
  const hL = len / 2;
  c.save(); c.translate(x, y + Math.sin(t * 15) * 2);
  pdShape(c, q => { q.moveTo(-hL - 54, -36); q.quadraticCurveTo(-hL - 58, -94, -hL + 18, -100); q.lineTo(-hL + 66, -160); q.lineTo(hL - 74, -160); q.lineTo(hL - 16, -100); q.quadraticCurveTo(hL + 74, -92, hL + 80, -36); q.quadraticCurveTo(hL + 80, -10, hL + 56, -8); q.lineTo(-hL - 36, -8); q.quadraticCurveTo(-hL - 54, -8, -hL - 54, -36); q.closePath(); }, o.col || '#1E1B57', 7);
  pdLine(c, -hL - 40, -60, hL + 66, -60, PD.lemon, 6);
  const nW = Math.max(2, Math.floor((len - 90) / 118)), ww = (len - 90) / nW;
  for (let i = 0; i < nW; i++) { const wx = -hL + 56 + i * ww; pdRR(c, wx, -146, ww - 12, 56, 10, '#BFE7FF', 5); if (o.face && o.face(c, wx + (ww - 12) / 2, -120, i)) {} }
  for (const wx of [-hL + 30, hL - 20, 0]) { pdCirc(c, wx, -8, 37, PD.ink, 0); pdCirc(c, wx, -8, 19, '#E4E2F2', 4); const a = t * 26; pdLine(c, wx - Math.cos(a) * 15, -8 - Math.sin(a) * 15, wx + Math.cos(a) * 15, -8 + Math.sin(a) * 15, PD.ink, 5); }
  c.restore();
}
function pdFishFace(c, x, y, s, col, t, o = {}) { pdAt(c, x, y, s, 0, q => { pdCirc(q, 0, 0, 30, col, 5); pdCirc(q, 8, -5, 11, PD.white, 3); pdCirc(q, 11 + Math.sin(t * 3 + x) * 2, -4, 5, PD.ink, 0); pdHardHat(q, 0, -19, 0.33, o.hat); }); }
function pdCalendar(c, x, y, s, flip) { pdAt(c, x, y, s, 0, q => { pdRR(q, -100, -110, 200, 220, 16, PD.white, 7); q.fillStyle = PD.rasp; rr(q, -96, -106, 192, 54, 12); q.fill(); for (let i = 0; i < 12; i++) pdCirc(q, -66 + (i % 4) * 44, -14 + Math.floor(i / 4) * 40, 12, pdSeed(Math.floor(flip), i) < 0.14 ? PD.rasp : '#C9C6DE', 0); if (flip % 1 > 0) { const k = flip % 1; pdAt(q, 0, -56, 1, 0, r => { r.scale(1, Math.cos(k * Math.PI)); pdRR(r, -100, -2, 200, 150, 8, k < 0.5 ? PD.white : '#DDD9F2', 6); }); } }); }
function pdClock(c, x, y, r, spin) { pdCirc(c, x, y, r, PD.white, 7); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; pdLine(c, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88, PD.ink, 5); } pdLine(c, x, y, x + Math.cos(spin) * r * 0.72, y + Math.sin(spin) * r * 0.72, PD.ink, 8); pdLine(c, x, y, x + Math.cos(spin / 12) * r * 0.46, y + Math.sin(spin / 12) * r * 0.46, PD.rasp, 10); pdCirc(c, x, y, 9, PD.ink, 0); }
function pdFloat(c, x, y, s, t) { pdAt(c, x, y, s, Math.sin(t * 1.5) * 0.03, q => { pdOval(q, 0, 0, 210, 66, PD.rasp, 7); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; pdOval(q, Math.cos(a) * 150, Math.sin(a) * 44, 28, 22, PD.white, 0); } pdOval(q, 0, -6, 112, 26, '#3AB7E8', 6); }); }

// documento genérico: título, dibujo a la izquierda (o.art) y renglones. Para sellarlo, llamá a pdStamp después.
function pdDocument(c, x, y, w, h, rot, o = {}) {
  pdPaper(c, x, y, w, h, rot, { fill: o.fill || PD.parch, draw: q => {
    pdRR(q, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 8, null, 4, PD.parchD);
    if (o.title) pdLabel(q, o.title, 0, -h / 2 + 78, { size: 54, ls: 3, max: w - 80 });
    pdLine(q, -w * 0.3, -h / 2 + 96, w * 0.3, -h / 2 + 96, PD.ink, 4);
    o.art && o.art(q, -w * 0.21, h * 0.1);
    for (let i = 0; i < 5; i++) pdScribble(q, 10, -h * 0.2 + i * 42, w * 0.32 - (i === 4 ? 70 : 0), { seed: 4 + i });
    pdCirc(q, w * 0.34, -h / 2 + 76, 34, PD.rasp, 5); pdStar(q, w * 0.34, -h / 2 + 76, 21, PD.lemon, 0, 3);
  } });
}
// siluetas para pdMonument: filas de abajo hacia arriba
const pdRowsPyramid = (n = 16, base = 300) => Array.from({ length: n }, (_, i) => { const w = base * (1 - i / n) + 14; return [[-w, w]]; });
const pdRowsTower = (n = 22, base = 150) => Array.from({ length: n }, (_, i) => { const w = base * (1 - i / n * 0.45); return i % 6 === 5 ? [[-w * 1.3, w * 1.3]] : [[-w, w]]; });
const pdRowsArch = (n = 16, base = 280, leg = 90) => Array.from({ length: n }, (_, i) => (i < n * 0.65 ? [[-base, -base + leg], [base - leg, base]] : [[-base, base]]));
