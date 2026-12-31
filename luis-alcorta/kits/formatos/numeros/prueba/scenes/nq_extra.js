/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Piezas del kit sacadas del reel de ejemplo, ya sin textos ni temas. Cargar después de nq_kit.js. Se suman al objeto NQ.
(() => {
  const { COL, alpha, mix, word, calendar, sun, moon } = NQ;
  // bloque iluminado sobre una base común: peldaños, torres, comparaciones de tamaño
  NQ.block = (c, x, yBase, w, h, col, o = {}) => {
    const g = c.createLinearGradient(x, yBase - h, x, yBase); g.addColorStop(0, col); g.addColorStop(1, mix(col, '#050816', 0.7));
    c.save(); c.shadowColor = alpha(col, 0.5); c.shadowBlur = 40; c.fillStyle = g; c.fillRect(x, yBase - h, w, h); c.restore();
    c.fillStyle = mix(col, '#FFFFFF', 0.5); c.fillRect(x, yBase - h, w, 8);
    c.strokeStyle = alpha('#050816', 0.32); c.lineWidth = 3; const step = o.step ?? 40;
    for (let yy = yBase - h + step; yy < yBase; yy += step) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
  };
  // globo de pensamiento: lo que va adentro se dibuja después, en (x, y)
  NQ.bubble = (c, x, y, rx, ry, t, col = COL.gold) => {
    c.save(); c.fillStyle = '#0F1A44'; c.strokeStyle = alpha(col, 0.85); c.lineWidth = 7; c.shadowColor = alpha(col, 0.55); c.shadowBlur = 34;
    c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, wob = 1 + 0.018 * Math.sin(a * 5 + t * 3), bx = x + Math.cos(a) * rx * wob, by = y + Math.sin(a) * ry * wob, bb = rx * 0.27; c.moveTo(bx + bb, by); c.arc(bx, by, bb, 0, TAU); }
    c.stroke(); c.fill(); c.beginPath(); c.ellipse(x, y, rx * 1.02, ry * 1.04, 0, 0, TAU); c.fill(); c.restore();
    for (const [dx, dy, s] of [[-40, ry + 74, 34], [-74, ry + 138, 20]]) { c.save(); c.fillStyle = '#0F1A44'; c.strokeStyle = alpha(col, 0.85); c.lineWidth = 5; c.beginPath(); c.arc(x + dx, y + dy, s, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  };
  // túnel: draw(c, i, x, y, escala, alfa) se llama por cada objeto que sale del centro y pasa de largo
  NQ.tunnel = (c, t, draw, o = {}) => {
    const n = o.n ?? 26, cx = o.x ?? 540, cy = o.y ?? 820, sp = o.speed ?? 1;
    for (let i = 0; i < n; i++) { const ph = ((t * sp * 0.8 + hash(i) * 3) % 1 + 1) % 1, ang = hash(i * 5) * TAU, dist = E.inQuad(ph) * 1250 + 70;
      draw(c, i, cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 1.25, 0.25 + ph * 1.3, Math.min(1, ph * 6) * 0.82); }
  };
  // rueda día/noche: sol y luna girando detrás de la escena. turn = vueltas
  NQ.dayNight = (c, t, turn, o = {}) => {
    const a = turn * TAU, r = o.r ?? 500, cx = o.x ?? 540, cy = o.y ?? 1010;
    c.save(); c.strokeStyle = alpha(COL.white, 0.12); c.lineWidth = 5; c.setLineDash([12, 22]); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.restore();
    sun(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 66, t); moon(c, cx - Math.cos(a) * r, cy - Math.sin(a) * r, 60);
  };
  // baldosas: una que se multiplica mientras la cámara se aleja. zoom 1 → 0.05. label: texto de cada baldosa (solo si entra)
  NQ.tiles = (c, t, zoom, reveal, o = {}) => {
    const size = (o.size ?? 560) * zoom, gs = size * 1.04, cx = o.x ?? 540, cy = o.y ?? 690, col0 = o.color || COL.mint, col1 = o.color2 || COL.pink, span = Math.min(40, Math.ceil(780 / gs));
    c.save();
    for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) {
      const x = cx + i * gs, y = cy + j * gs * 0.72; if (x < -gs || x > 1080 + gs || y < -gs || y > 1920) continue;
      const center = i === 0 && j === 0, born = Math.hypot(i, j) * 0.022, a = center ? 1 : clamp((reveal - born) / 0.1) * (0.5 + 0.5 * hash(i * 71 + j * 13 + Math.floor(t * 6)));
      if (a <= 0) continue;
      c.globalAlpha = a; const col = center ? col0 : mix(col0, col1, clamp(zoom < 0.4 ? 1 - zoom * 2 : 0.2));
      fillRR(c, x - size / 2, y - size * 0.32, size, size * 0.64, size * 0.07, alpha(col, center ? 0.95 : 0.8));
      if (o.label && size > 70) { c.fillStyle = COL.dark; c.font = `400 ${size * 0.17}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.label, x, y); }
    }
    c.restore();
  };
  // subida en escalones: lista de {w, h, color}. Devuelve la x y la altura de cada uno para parar personajes encima
  NQ.stairs = (c, x0, yBase, steps, p = 1) => { let x = x0; return steps.map((s, i) => { const k = E.outBack(clamp(p * steps.length - i)); NQ.block(c, x, yBase, s.w, s.h * k, s.color, s); const r = { x, w: s.w, top: yBase - s.h * k }; x += s.w; return r; }); };
})();
