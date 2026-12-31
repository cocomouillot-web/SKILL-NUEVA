/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// This reel's own sticker art (outline 8 px, flat colour, one highlight), passed to ST.sticker. window.PR.
(() => {
  const P = ST.pal, PR = window.PR = {};
  PR.brain = (c, s = 1) => { c.save(); c.scale(s, s);
    c.beginPath(); const bumps = [[-90, -40, 70], [-30, -90, 72], [50, -80, 72], [100, -10, 66], [70, 60, 66], [-10, 70, 70], [-90, 40, 64]];
    bumps.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }); c.fillStyle = P.ink; c.save(); c.lineWidth = 16; c.strokeStyle = P.ink; c.stroke(); c.restore(); c.fillStyle = '#ff9ec7'; c.fill();
    c.strokeStyle = '#e0659b'; c.lineWidth = 8; c.lineCap = 'round'; for (const [a, b, d, e] of [[-120, -30, -40, -10], [-20, -120, 0, -30], [40, -40, 110, -30], [-60, 40, 20, 60], [60, 20, 80, 90]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 20, (b + e) / 2 - 30, d, e); c.stroke(); }
    for (const sx of [-1, 1]) { ST.ell(c, sx * 40, 0, 16, 22); c.fillStyle = P.ink; c.fill(); ST.ell(c, sx * 40 + 5, -6, 5, 5); c.fillStyle = '#fff'; c.fill(); }
    c.beginPath(); c.arc(0, 30, 26, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 9; c.strokeStyle = P.ink; c.stroke(); c.restore(); };
  PR.brainTired = (c, s = 1) => { PR.brain(c, s); c.save(); c.scale(s, s); for (const sx of [-1, 1]) { ST.ell(c, sx * 40, 0, 26, 30); c.fillStyle = '#ff9ec7'; c.fill(); c.beginPath(); c.arc(sx * 40, -6, 18, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 8; c.strokeStyle = P.ink; c.lineCap = 'round'; c.stroke(); }
    c.fillStyle = '#ff9ec7'; c.fillRect(-34, 22, 68, 40); c.beginPath(); c.moveTo(-20, 44); c.quadraticCurveTo(0, 34, 20, 44); c.lineWidth = 8; c.stroke();
    c.beginPath(); c.moveTo(96, -70); c.quadraticCurveTo(116, -40, 96, -30); c.quadraticCurveTo(76, -40, 96, -70); ST.ink(c, '#bfe6ff', 5); c.restore(); };
  PR.bell = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(-100, 80); c.quadraticCurveTo(-80, 60, -80, -10); c.bezierCurveTo(-80, -110, 80, -110, 80, -10); c.quadraticCurveTo(80, 60, 100, 80); c.closePath(); ST.ink(c, o.col || P.yellow, 8); ST.ell(c, 0, 100, 26, 22); ST.ink(c, P.orange, 8); ST.ell(c, 0, -110, 16, 16); ST.ink(c, o.col || P.yellow, 7);
    if (o.off) { c.beginPath(); c.moveTo(-120, -120); c.lineTo(120, 120); c.lineWidth = 34; c.strokeStyle = P.ink; c.lineCap = 'round'; c.stroke(); c.lineWidth = 18; c.strokeStyle = P.red; c.stroke(); } c.restore(); };
  PR.notif = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); ST.rr(c, -200, -60, 400, 120, 30); ST.ink(c, '#ffffff', 8); ST.rr(c, -180, -40, 80, 80, 20); ST.ink(c, o.col || P.red, 6);
    ST.text(c, o.n || '1', -140, 4, 52, { col: '#fff', fam: 'Anton', w: 400 }); ST.rr(c, -80, -30, 240, 20, 10); c.fillStyle = '#2b2440'; c.fill(); ST.rr(c, -80, 6, 170, 18, 9); c.fillStyle = '#b9b3cf'; c.fill(); c.restore(); };
  PR.hourglass = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); ST.rr(c, -100, -150, 200, 26, 10); ST.ink(c, P.brown, 8); ST.rr(c, -100, 124, 200, 26, 10); ST.ink(c, P.brown, 8);
    c.beginPath(); c.moveTo(-80, -124); c.lineTo(80, -124); c.quadraticCurveTo(70, -30, 12, 0); c.quadraticCurveTo(70, 30, 80, 124); c.lineTo(-80, 124); c.quadraticCurveTo(-70, 30, -12, 0); c.quadraticCurveTo(-70, -30, -80, -124); c.closePath(); ST.ink(c, '#dff6ff', 8);
    c.beginPath(); c.moveTo(-60, 116); c.quadraticCurveTo(0, 40, 60, 116); c.closePath(); c.fillStyle = P.yellow; c.fill(); c.beginPath(); c.moveTo(-50, -100); c.lineTo(50, -100); c.lineTo(0, -20); c.closePath(); c.fill(); c.restore(); };
})();
