/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// This reel's own pieces, engraved / printed in the newspaper look. Global prefix: PC.
const PC = (() => {
  const P = JN.pal, TAU = Math.PI * 2;
  // a grey night scene for the halftone photo: aurora curtains over a harbour town with palms
  function auroraPhoto(c, w, h, t) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#262626'); g.addColorStop(0.62, '#787878'); g.addColorStop(1, '#3a3a3a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // curtains
    for (let k = 0; k < 3; k++) {
      c.beginPath(); const base = h * (0.18 + k * 0.1);
      for (let x = -20; x <= w + 20; x += 10) { const y = base + Math.sin(x * 0.012 + t * 0.9 + k * 2) * 30 + Math.sin(x * 0.031 - t * 1.4) * 12; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); }
      for (let x = w + 20; x >= -20; x -= 10) { const y = base + h * 0.32 + Math.sin(x * 0.01 + t * 0.7 + k) * 40; c.lineTo(x, y); }
      c.closePath(); const gg = c.createLinearGradient(0, base, 0, base + h * 0.36); gg.addColorStop(0, `rgba(255,255,255,${0.98 - k * 0.2})`); gg.addColorStop(1, 'rgba(235,235,235,0)'); c.fillStyle = gg; c.fill();
    }
    for (let i = 0; i < 40; i++) { c.fillStyle = '#ddd'; c.fillRect((i * 97.3) % w, (i * 53.1) % (h * 0.4), 3, 3); }
    // sea with reflection
    c.fillStyle = '#4a4a4a'; c.fillRect(0, h * 0.72, w, h * 0.28);
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(200,200,200,${0.35 - i * 0.02})`; c.fillRect(w * 0.1 + Math.sin(t * 2 + i) * 20, h * 0.74 + i * 10, w * 0.8 - i * 30, 3); }
    // town + palms silhouettes
    c.fillStyle = '#111'; let x = 0, i = 0; while (x < w * 0.62) { const bw = 40 + (i * 37 % 50), bh = 30 + (i * 53 % 60); c.fillRect(x, h * 0.72 - bh, bw, bh + 4); if (i % 3 === 1) { c.beginPath(); c.moveTo(x - 4, h * 0.72 - bh); c.lineTo(x + bw / 2, h * 0.72 - bh - 24); c.lineTo(x + bw + 4, h * 0.72 - bh); c.fill(); } x += bw + 2; i++; }
    c.fillRect(w * 0.18, h * 0.72 - 130, 12, 50); c.beginPath(); c.arc(w * 0.18 + 6, h * 0.72 - 140, 16, 0, TAU); c.fill();
    for (const [px, ph] of [[w * 0.72, 210], [w * 0.84, 170], [w * 0.93, 230]]) { c.save(); c.translate(px, h * 0.74); c.fillStyle = '#111'; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-14, -ph * 0.5, 8, -ph); c.lineTo(14, -ph); c.quadraticCurveTo(-2, -ph * 0.5, 6, 0); c.fill(); for (let k = 0; k < 6; k++) { c.save(); c.translate(11, -ph); c.rotate(-Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t + k) * 0.04); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40, -16, 80, 12); c.quadraticCurveTo(40, -2, 0, 0); c.fill(); c.restore(); } c.restore(); }
  }
  // engraved telegraph office: desk, key and sounder, the operator recoiling, sparks + smoking paper tape
  function office(c, x, y, s, t, o = {}) {
    const sp = o.spark || 0, burn = o.burn || 0; c.save(); c.translate(x, y); c.scale(s, s);
    const sh = JN.shape, ln = JN.line;
    // back wall with window
    sh(c, [[-420, -560], [420, -560], [420, 0], [-420, 0]], P.paperL, 3); JN.tone(c, () => { c.beginPath(); c.rect(-418, -558, 836, 556); }, 0.28, 0);
    sh(c, [[150, -500], [360, -500], [360, -270], [150, -270]], P.paperL, 3); ln(c, [[255, -500], [255, -270]], 3); ln(c, [[150, -385], [360, -385]], 3);
    JN.tone(c, () => { c.beginPath(); c.rect(152, -498, 206, 226); }, 0.9, 20);
    // desk
    sh(c, [[-400, -210], [300, -210], [330, -170], [-370, -170]], P.paperL, 3); JN.tone(c, () => { c.beginPath(); c.moveTo(-400, -210); c.lineTo(300, -210); c.lineTo(330, -170); c.lineTo(-370, -170); c.closePath(); }, 0.5, 0);
    sh(c, [[-370, -170], [330, -170], [330, 0], [-370, 0]], P.paperL, 3); JN.tone(c, () => { c.beginPath(); c.rect(-368, -168, 696, 166); }, 0.7, 80);
    // telegraph key + sounder
    sh(c, [[-260, -232], [-140, -232], [-140, -212], [-260, -212]], P.ink2, 2); ln(c, [[-250, -240], [-150, -256 + Math.sin(t * 30) * 4 * sp]], 6); c.beginPath(); c.arc(-150, -258, 10, 0, TAU); c.fillStyle = P.ink; c.fill();
    sh(c, [[-80, -232], [60, -232], [60, -212], [-80, -212]], P.ink2, 2); sh(c, [[-50, -300], [30, -300], [30, -232], [-50, -232]], P.paperL, 3); JN.hatch(c, () => { c.beginPath(); c.rect(-48, -298, 76, 64); }, { ang: 90, gap: 4 });
    // paper tape curling off the desk, burning at the end
    c.beginPath(); c.moveTo(60, -222); c.bezierCurveTo(160, -230, 200, -180, 180, -120); c.bezierCurveTo(165, -70, 230, -40, 260, -60); c.lineWidth = 16; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 11; c.strokeStyle = P.paperL; c.stroke();
    for (let i = 0; i < 10; i++) { const u = i / 10, px = 60 + u * 190, py = -222 + Math.sin(u * 5) * 50 + u * 160; c.fillStyle = P.ink; c.fillRect(px, py, 6, 3); }
    if (burn > 0) { for (let i = 0; i < 6; i++) { const u = ((t * 0.5 + i / 6) % 1); c.beginPath(); c.arc(262 + Math.sin(u * 7 + i) * 26 * u, -70 - u * 260, 10 + u * 34, 0, TAU); c.strokeStyle = `rgba(29,26,22,${0.7 * (1 - u) * burn})`; c.lineWidth = 3; c.stroke(); } c.beginPath(); c.arc(262, -62, 14 * burn, 0, TAU); c.fillStyle = P.ink; c.fill(); }
    // the operator, recoiling
    JN.ill.person(c, -330 + sp * -20, -40, 0.9, { hat: 'cap', arm: sp > 0.2 ? 'up' : 'down', t, flip: 1 });
    // sparks
    if (sp > 0) {
      c.save(); c.strokeStyle = P.ink; c.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + Math.floor(t * 14) * 0.7, r0 = 30, r1 = 60 + 80 * sp * (0.5 + 0.5 * Math.sin(t * 40 + i * 3)); const cx = -10, cy = -310; c.lineWidth = 4; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); const mx = cx + Math.cos(a + 0.2) * (r0 + r1) / 2, my = cy + Math.sin(a + 0.2) * (r0 + r1) / 2; c.lineTo(mx, my); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke(); }
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + Math.floor(t * 12), r = 50 + 50 * ((t * 3 + i * 0.3) % 1); JN.hatch(c, () => { c.beginPath(); c.arc(-10 + Math.cos(a) * r, -310 + Math.sin(a) * r, 8, 0, TAU); }, { gap: 2, lw: 2 }); }
      c.restore();
    }
    c.restore();
  }
  return { auroraPhoto, office };
})();
