/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// This reel's own props, drawn like the kit (ink 6-9 px, greys only, everything breathing on the beat). window.PR.
(() => {
  const P = D30.pal, PR = window.PR = {};
  // the long knocking pole, held at (x, y), pointing at angle ang (rad), length len; a little brass knob at the tip
  PR.pole = (c, x, y, ang, len) => {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(-40, 0); c.lineTo(len, 0); c.lineWidth = 22; c.strokeStyle = P.ink; c.lineCap = 'round'; c.stroke(); c.lineWidth = 10; c.strokeStyle = P.g2; c.stroke();
    D30.ell(c, len + 6, 0, 22, 22); D30.ink(c, P.white, 7);
    c.restore();
    return [x + Math.cos(ang) * (len + 6), y + Math.sin(ang) * (len + 6)];
  };
  // bed with a striped blanket; the sleeper is drawn by the scene between bedBack and bedFront
  PR.bedBack = (c, x, y, t) => {
    c.save(); c.translate(x, y);
    D30.rr(c, -330, -330, 60, 330, 20); D30.ink(c, P.g4, 7); D30.ell(c, -300, -340, 40, 40); D30.ink(c, P.g3, 7);
    D30.rr(c, -280, -220, 620, 120, 24); D30.ink(c, P.white, 7);
    D30.ell(c, -180, -230, 110, 50); D30.ink(c, P.white, 7);
    c.restore();
  };
  PR.bedFront = (c, x, y, t) => {
    const [sx, sy] = D30.breath(t, 1.6);
    c.save(); c.translate(x, y);
    c.save(); c.translate(80, -150); c.scale(sx, sy); c.beginPath(); c.moveTo(-260, 0); c.quadraticCurveTo(-250, -110, -120, -110); c.lineTo(260, -100); c.quadraticCurveTo(300, -40, 280, 40); c.lineTo(-260, 40); c.closePath(); D30.ink(c, P.g2, 7);
    c.save(); c.clip(); c.strokeStyle = 'rgba(20,19,18,0.35)'; c.lineWidth = 14; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-260 + i * 70, -120); c.lineTo(-300 + i * 70, 60); c.stroke(); } c.restore(); c.restore();
    D30.rr(c, -300, -110, 660, 40, 12); D30.ink(c, P.g4, 7); D30.rr(c, 300, -260, 50, 260, 16); D30.ink(c, P.g4, 7);
    for (const lx of [-280, 320]) { D30.rr(c, lx, -80, 30, 80, 8); D30.ink(c, P.g5, 6); }
    c.restore();
  };
  PR.nightstand = (c, x, y) => { c.save(); c.translate(x, y); D30.rr(c, -110, -230, 220, 230, 16); D30.ink(c, P.g3, 7); D30.rr(c, -80, -170, 160, 60, 10); D30.ink(c, P.g2, 6); D30.ell(c, 0, -140, 10, 10); c.fillStyle = P.ink; c.fill(); c.restore(); };
  // a little money bag that flies away when the job vanishes
  PR.bag = (c, x, y, s, t) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(D30.tq(t) * 6) * 0.15);
    c.beginPath(); c.moveTo(-30, -70); c.quadraticCurveTo(-90, 40, 0, 50); c.quadraticCurveTo(90, 40, 30, -70); c.closePath(); D30.ink(c, P.g1, 7);
    D30.text(c, '$', 0, 0, 60, { w: 900 });
    for (const sd of [-1, 1]) { c.save(); c.translate(sd * 50, -40); c.rotate(sd * 0.4 + Math.sin(D30.tq(t) * 16) * 0.5 * sd); D30.ell(c, sd * 30, 0, 40, 16); D30.ink(c, P.white, 6); c.restore(); }
    c.restore();
  };
})();
