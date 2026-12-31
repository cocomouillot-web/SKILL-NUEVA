/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// This reel's own props, drawn in the comic look (ink outline 6-8 px, flat colour, dot shading). Global prefix: PR.
const PR = (() => {
  const P = HQ.pal, D = Math.PI / 180, TAU = Math.PI * 2;
  const ink = HQ.ink, ell = HQ.ell;
  // petri dish seen from above at a slight angle; o: { mold 0..1, kill 0..1, t, glow 0..1, colonies }
  function dish(c, x, y, s, o = {}) {
    const t = o.t || 0, mold = o.mold || 0, kill = o.kill || 0;
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 10, 22, 230, 120); c.fillStyle = 'rgba(0,0,0,0.85)'; c.fill();
    ell(c, 0, 0, 230, 120); ink(c, '#dff3f5', 8);
    ell(c, 0, 4, 200, 100); ink(c, '#ffe08a', 6);
    c.save(); ell(c, 0, 4, 200, 100); c.clip();
    c.fillStyle = HQ.dots(c, 'rgba(180,110,0,0.22)', 7, 16); c.fillRect(-220, -110, 440, 230);
    // bacteria colonies
    const n = o.colonies || 16;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = 60 + (i * 37 % 120), bx = Math.cos(a) * r * 0.95, by = 4 + Math.sin(a) * r * 0.48;
      const d = Math.hypot(bx / 1, by * 2), dead = kill * (d < 80 + mold * 140 ? 1 : 0);
      bug(c, bx, by, 0.32, { t: t + i, dead, seed: i });
    }
    // the mould spreading from the centre
    if (mold > 0.01) {
      const R = 30 + mold * 130;
      c.fillStyle = '#e9f7d8'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, rr = R * 1.25 * (0.9 + 0.12 * Math.sin(i * 3.1 + t * 2)); c.moveTo(Math.cos(a) * rr * 1.0 + 26, Math.sin(a) * rr * 0.5 + 8); c.arc(Math.cos(a) * rr * 1.0, Math.sin(a) * rr * 0.5 + 8, 26, 0, TAU); } c.globalAlpha = 0.7; c.fill(); c.globalAlpha = 1;
      blob(c, 0, 8, R, { t, face: o.face !== false });
    }
    c.restore();
    ell(c, -70, -50, 70, 22, -0.15); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill();
    if (o.glow) { c.save(); c.globalAlpha = o.glow; c.strokeStyle = P.yellow; c.lineWidth = 12; c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.5, r0 = 260, r1 = 300 + 30 * Math.sin(t * 8 + i); c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.6); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.6); c.stroke(); } c.restore(); }
    c.restore();
  }
  // fuzzy green mould with a smug face
  function blob(c, x, y, R, o = {}) {
    const t = o.t || 0; c.save(); c.translate(x, y);
    c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, rr = R * (1 + 0.1 * Math.sin(i * 2.7 + t * 3)) * (i % 2 ? 0.92 : 1.04); const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.55; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath();
    ink(c, '#5fae3c', 6); c.save(); c.clip(); c.fillStyle = HQ.dots(c, 'rgba(10,60,10,0.3)', 7, 15); c.fillRect(-R * 1.2, -R, R * 2.4, R * 2); c.restore();
    if (o.face && R > 60) { const k = Math.min(1, R / 140); for (const sd of [-1, 1]) { ell(c, sd * 30 * k, -10 * k, 16 * k, 20 * k); ink(c, '#fff', 4); ell(c, sd * 30 * k + 4, -8 * k, 7 * k, 9 * k); c.fillStyle = P.ink; c.fill(); c.beginPath(); c.moveTo(sd * 48 * k, -36 * k); c.lineTo(sd * 14 * k, -28 * k); c.lineWidth = 6 * k; c.stroke(); } c.beginPath(); c.moveTo(-28 * k, 18 * k); c.quadraticCurveTo(0, 38 * k, 30 * k, 12 * k); c.lineWidth = 6 * k; c.stroke(); }
    c.restore();
  }
  // a purple bacterium with a face; o.dead 0..1 → X eyes, greyed
  function bug(c, x, y, s, o = {}) {
    const t = o.t || 0, dead = o.dead || 0; c.save(); c.translate(x, y + Math.sin(t * 5) * 3 * (1 - dead)); c.scale(s, s); c.rotate((o.seed || 0) * 0.7 + dead * 0.6);
    c.globalAlpha = 1 - dead * 0.35;
    c.beginPath(); c.roundRect ? c.roundRect(-60, -32, 120, 64, 32) : c.rect(-60, -32, 120, 64); ink(c, dead > 0.5 ? '#b9a9c9' : '#9b59d0', 8);
    c.lineWidth = 6; c.strokeStyle = P.ink; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 22, -32); c.lineTo(i * 22 + 6, -48 - Math.sin(t * 9 + i) * 6 * (1 - dead)); c.stroke(); }
    for (const sd of [-1, 1]) { if (dead > 0.5) { c.beginPath(); c.moveTo(sd * 22 - 9, -9); c.lineTo(sd * 22 + 9, 9); c.moveTo(sd * 22 + 9, -9); c.lineTo(sd * 22 - 9, 9); c.lineWidth = 6; c.stroke(); } else { ell(c, sd * 22, -2, 12, 14); ink(c, '#fff', 4); ell(c, sd * 22 + 2, 0, 5, 6); c.fillStyle = P.ink; c.fill(); } }
    c.restore();
  }
  function suitcase(c, x, y, s, rot = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(rot * D);
    c.beginPath(); c.moveTo(-30, 0); c.lineTo(-30, -26); c.lineTo(30, -26); c.lineTo(30, 0); c.lineWidth = 12; c.strokeStyle = P.ink; c.stroke();
    c.beginPath(); c.roundRect ? c.roundRect(-110, 0, 220, 150, 18) : c.rect(-110, 0, 220, 150); ink(c, '#c0702c', 8);
    c.fillStyle = '#8a4a1a'; c.fillRect(-60, 0, 22, 150); c.fillRect(38, 0, 22, 150);
    c.beginPath(); c.rect(-90, 40, 70, 40); ink(c, P.yellowL, 5); c.font = '900 26px Nunito'; c.fillStyle = P.ink; c.textAlign = 'center'; c.fillText('✈', -55, 70);
    c.restore();
  }
  function trash(c, x, y, s, lid = 0) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-110, -220); c.lineTo(110, -220); c.lineTo(90, 0); c.lineTo(-90, 0); c.closePath(); ink(c, '#8c99a6', 8);
    c.lineWidth = 6; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 36, -195); c.lineTo(i * 30, -20); c.stroke(); }
    c.save(); c.translate(-120, -230); c.rotate(-lid * 70 * D); c.beginPath(); c.roundRect ? c.roundRect(0, -26, 240, 30, 10) : c.rect(0, -26, 240, 30); ink(c, '#a9b5c1', 8); c.beginPath(); c.rect(100, -46, 40, 22); ink(c, '#a9b5c1', 6); c.restore();
    c.restore();
  }
  // a cluttered lab bench: stacked dishes (wobble), flasks, papers
  function bench(c, x, y, w, t, o = {}) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.rect(-w / 2, 0, w, 40); ink(c, '#9a6a3c', 7); c.beginPath(); c.rect(-w / 2 + 30, 40, 30, 300); ink(c, '#7a5230', 6); c.beginPath(); c.rect(w / 2 - 60, 40, 30, 300); ink(c, '#7a5230', 6);
    // flasks
    const flask = (fx, h, col, bub) => { c.beginPath(); c.moveTo(fx - 18, -h); c.lineTo(fx - 18, -h * 0.55); c.lineTo(fx - 60, 0); c.lineTo(fx + 60, 0); c.lineTo(fx + 18, -h * 0.55); c.lineTo(fx + 18, -h); c.closePath(); ink(c, '#e8f6fb', 7);
      c.save(); c.clip(); c.fillStyle = col; c.fillRect(fx - 70, -h * 0.4, 140, h); c.restore(); c.beginPath(); c.moveTo(fx - 18, -h); c.lineTo(fx - 18, -h * 0.55); c.lineTo(fx - 60, 0); c.lineTo(fx + 60, 0); c.lineTo(fx + 18, -h * 0.55); c.lineTo(fx + 18, -h); c.closePath(); ink(c, null, 7);
      for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3 + bub) % 1; ell(c, fx + Math.sin(u * 9 + i) * 8, -h * 0.4 - u * h * 0.9, 8 * (1 - u * 0.5), 8 * (1 - u * 0.5)); ink(c, '#fff', 4); } };
    flask(-w * 0.32, 190, '#ef4c8a', 0); flask(w * 0.36, 150, '#39c0ef', 0.4);
    // papers
    c.save(); c.translate(w * 0.12, -6); c.rotate(-0.08); c.beginPath(); c.rect(-90, -16, 180, 16); ink(c, '#fffdf0', 5); c.restore();
    // wobbling stack of dishes
    const wob = o.wob || 0;
    for (let i = 0; i < 6; i++) { const sx = Math.sin(t * 6 + i) * wob * (i * 4) + (i % 2 ? 8 : -6), sy = -18 - i * 30; c.save(); c.translate(-w * 0.05 + sx, sy); c.rotate(Math.sin(t * 6 + i * 0.7) * wob * 0.05 * i); ell(c, 0, 0, 92, 22); ink(c, '#dff3f5', 6); ell(c, 0, -4, 76, 14); ink(c, ['#ffe08a', '#d8f0b0', '#ffe08a', '#f7c6d8', '#ffe08a', '#d8f0b0'][i], 4); c.restore(); }
    c.restore();
  }
  function door(c, x, y, h, open = 0) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.rect(0, -h, h * 0.48, h); ink(c, '#3c2a1c', 8);
    c.beginPath(); c.moveTo(0, -h); c.lineTo(h * 0.48 * (1 - open * 0.8), -h - open * 30); c.lineTo(h * 0.48 * (1 - open * 0.8), open * 30); c.lineTo(0, 0); c.closePath(); ink(c, '#c98a4b', 8);
    c.beginPath(); c.arc(h * 0.4 * (1 - open * 0.8), -h * 0.48, 10, 0, TAU); ink(c, P.yellow, 4);
    c.restore();
  }
  return { dish, blob, bug, suitcase, trash, bench, door };
})();
