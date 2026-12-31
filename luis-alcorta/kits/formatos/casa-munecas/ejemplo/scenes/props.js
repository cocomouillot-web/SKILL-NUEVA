/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// This reel's own props, in the kit's style (ink 3-4 px warm brown, soft flat colours, a highlight). window.PR.
(() => {
  const P = CM.pal, PR = window.PR = {};
  // wall socket with a charger; plugged 0..1 (0 = pulled out and dropped), glow = wasted energy dripping out
  PR.socket = (c, x, y, s, t, plugged, glow) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    CM.rr(c, -34, -44, 68, 88, 12); CM.ink(c, P.white, 3.5); CM.ell(c, -12, -6, 5, 9); c.fillStyle = P.ink; c.fill(); CM.ell(c, 12, -6, 5, 9); c.fill();
    const out = 1 - plugged, dy = out * out * 160, dx = out * 40, rot = out * 0.9;
    c.save(); c.translate(dx, dy); c.rotate(rot);
    CM.rr(c, -26, -30, 52, 56, 10); CM.ink(c, '#f2f2f2', 3.5);
    c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(0, 120, 60, 140, 40, 230); c.lineWidth = 6; c.strokeStyle = '#f2f2f2'; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke();
    c.restore();
    if (glow > 0.01) { for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i / 3) % 1; CM.bolt(c, 50 + i * 16, -20 - ph * 120, 0.32 * glow * (1 - ph * 0.5), { t, col: P.yellow }); }
      const g = c.createRadialGradient(0, 0, 4, 0, 0, 90); g.addColorStop(0, `rgba(255,220,90,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,220,90,0)'); c.fillStyle = g; c.fillRect(-90, -90, 180, 180); }
    c.restore();
  };
  PR.counter = (c, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); CM.box(c, -110, -120, 220, 120, 30, o.col || '#f3c9a0'); for (const dx of [-55, 55]) { CM.rr(c, dx - 40, -100, 80, 80, 8); CM.ink(c, CM.shade(o.col || '#f3c9a0', 0.92), 3); CM.ell(c, dx, -60, 6, 6); c.fillStyle = P.ink; c.fill(); } c.restore(); };
  PR.boxes = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); CM.box(c, -120, -90, 130, 90, 26, '#d9b07c'); CM.box(c, 20, -120, 110, 120, 26, '#caa06c'); CM.box(c, -80, -170, 100, 80, 22, '#e2bd8a'); c.restore(); };
  PR.trophy = (c, x, y, s, t) => { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 3) * 0.05); CM.rr(c, -40, 30, 80, 24, 6); CM.ink(c, P.woodD, 3.5); CM.rr(c, -10, -10, 20, 44, 4); CM.ink(c, P.yellow, 3.5);
    c.beginPath(); c.moveTo(-50, -80); c.lineTo(50, -80); c.quadraticCurveTo(50, -10, 0, -6); c.quadraticCurveTo(-50, -10, -50, -80); c.closePath(); CM.ink(c, P.yellow, 3.5);
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 54, -56, 20, sd < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, sd < 0 ? Math.PI * 1.5 : Math.PI * 0.5); c.lineWidth = 7; c.strokeStyle = P.yellow; c.stroke(); }
    CM.sparkle(c, 40, -90, 0.6, t); c.restore(); };
})();
