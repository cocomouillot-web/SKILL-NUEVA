/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// This reel's own props, drawn in the kit's style (ink outline 6-8 px, flat colour, one shade). window.PR.
(() => {
  const P = CP.pal, PR = window.PR = {};
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // a phone whose battery bar drains (lvl 0..1); low = red + blinking
  PR.phone = (c, x, y, s, lvl, t, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) * Math.PI / 180);
    CP.rr(c, -150, -270, 300, 540, 48); CP.ink(c, '#2b2540', 8);
    CP.rr(c, -126, -236, 252, 472, 28); CP.ink(c, o.screen || '#bfefff', 5);
    CP.rr(c, -40, -256, 80, 14, 7); c.fillStyle = '#4a4466'; c.fill();
    // battery icon
    const low = lvl < 0.25, blink = low ? (Math.sin(t * 14) > 0 ? 1 : 0.35) : 1;
    CP.rr(c, -90, -60, 170, 100, 20); CP.ink(c, '#fff', 8); CP.rr(c, 84, -30, 18, 40, 6); CP.ink(c, '#fff', 6);
    c.globalAlpha = blink; CP.rr(c, -78, -48, 146 * cl(lvl), 76, 12); c.fillStyle = low ? P.red : P.green; c.fill(); c.globalAlpha = 1;
    CP.text(c, Math.round(lvl * 100) + '%', 0, 120, 64, { col: low ? P.red : P.ink });
    if (o.bolt) { c.save(); c.translate(0, -10); c.scale(o.bolt, o.bolt); c.beginPath(); c.moveTo(10, -60); c.lineTo(-30, 10); c.lineTo(0, 10); c.lineTo(-10, 60); c.lineTo(30, -10); c.lineTo(0, -10); c.closePath(); CP.ink(c, P.yellow, 6); c.restore(); }
    c.restore();
  };
  // sun with a brightness slider; lvl 0..1 grows the rays
  PR.sun = (c, x, y, s, lvl, t) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    const n = 12, R = 70 + 20 * lvl; c.rotate(t * (0.4 + lvl * 1.6));
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; c.save(); c.rotate(a); CP.rr(c, -11, R + 12, 22, 30 + 60 * lvl, 11); CP.ink(c, P.yellow, 5); c.restore(); }
    c.rotate(-t * (0.4 + lvl * 1.6)); CP.ell(c, 0, 0, R, R); CP.ink(c, lvl > 0.8 ? '#ffb02e' : P.yellow, 7);
    CP.ell(c, -24, -8, 8, 12); c.fillStyle = P.ink; c.fill(); CP.ell(c, 24, -8, 8, 12); c.fill();
    c.beginPath(); c.arc(0, 10, 30, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 7; c.strokeStyle = P.ink; c.stroke();
    if (lvl > 0.85) { c.fillStyle = '#bfefff'; CP.ell(c, 62, -40, 9, 14); c.fill(); }
    c.restore();
  };
  PR.slider = (c, x, y, w, lvl) => {
    CP.rr(c, x, y - 16, w, 32, 16); CP.ink(c, '#e9e2d4', 6); CP.rr(c, x, y - 16, w * cl(lvl), 32, 16); CP.ink(c, P.orange, 6);
    CP.ell(c, x + w * cl(lvl), y, 34, 34); CP.ink(c, '#fff', 7);
  };
  // wall plug with a cable + moon/stars (charging all night)
  PR.moon = (c, x, y, s, t) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 1.5) * 0.08);
    c.beginPath(); c.arc(0, 0, 70, 0, Math.PI * 2); c.arc(30, -20, 60, 0, Math.PI * 2, true); CP.ink(c, '#fff3a0', 7);
    for (let i = 0; i < 3; i++) { const tw = 0.6 + 0.4 * Math.sin(t * 5 + i * 2); CP.star(c, 100 + i * 50, -60 + i * 46, 16 * tw + 6, '#fff3a0'); }
    c.restore();
  };
  PR.plug = (c, x, y, s, t, hot) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    CP.rr(c, -60, -70, 120, 140, 24); CP.ink(c, '#fff', 7); CP.ell(c, -20, -10, 9, 16); c.fillStyle = P.ink; c.fill(); CP.ell(c, 20, -10, 9, 16); c.fill();
    if (hot) { for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(-30 + i * 30, -90 - ph * 80); c.quadraticCurveTo(-10 + i * 30, -110 - ph * 80, -30 + i * 30, -140 - ph * 80); c.lineWidth = 7; c.strokeStyle = P.red; c.stroke(); } c.globalAlpha = 1; }
    c.restore();
  };
  // app grid: icons fly out one by one (closedAt[i] = time each icon is swiped away)
  PR.apps = (c, x, y, s, t, closedAt) => {
    const cols = [P.red, P.blue, P.green, P.yellow, P.purple, P.pink, P.orange, '#33bfe8', P.ink];
    c.save(); c.translate(x, y); c.scale(s, s);
    for (let i = 0; i < 9; i++) {
      const gx = (i % 3 - 1) * 110, gy = (Math.floor(i / 3) - 1) * 110, ct = closedAt[i], u = ct !== undefined && t > ct ? Math.min(1, (t - ct) / 0.3) : 0;
      c.save(); c.translate(gx + u * u * (i % 2 ? 600 : -600), gy - u * 120); c.rotate(u * (i % 2 ? 1 : -1)); c.globalAlpha = 1 - u * 0.8;
      CP.rr(c, -42, -42, 84, 84, 22); CP.ink(c, cols[i], 6); CP.ell(c, 0, 0, 18, 18); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill(); c.restore();
    }
    c.restore();
  };
})();
