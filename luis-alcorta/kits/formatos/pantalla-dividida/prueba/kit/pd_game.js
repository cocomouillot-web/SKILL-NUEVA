/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ───────────────────── Pantalla dividida · el juego de bloques propio ─────────────────────
// "Saltarín": un bichito de goma corre hacia el horizonte saltando sobre un camino de prismas hexagonales.
// Es función pura del tiempo (sin Math.random ni reloj): cualquier cuadro se dibuja igual en cualquier orden.
// Nada de voxel, cubos ni texturas de píxel: hexágonos brillantes, colores de golosina, un personaje propio.
function pdMakeGame(cfg = {}) {
  const seed = cfg.seed ?? 7, Y0 = PD.seam + 4, HOR = cfg.horizon ?? 1082, RAD = 0.5, WID = RAD * Math.sqrt(3), ROW = RAD * 1.5, HOP = ROW * 2, FOC = 860, D = 4.8, CAMH = 1.36, FAR = 46;
  const PAL = cfg.palette || [['#21D4C8', '#0B8F93'], ['#FFD93B', '#D9920F'], ['#FF5F92', '#B81A58'], ['#A58BFF', '#6240D2']];
  const SKY = cfg.sky || [[0, '#3A2BBF', '#FF8FC0']];       // [t, arriba, horizonte]
  const SPEED = cfg.speed || [[0, 1]];                       // [t, multiplicador]
  const base = cfg.rows ?? 3.9;                              // filas por segundo
  const dt = 1 / 60, tot = Math.ceil((DUR_END() + 2) / dt), Zt = new Float32Array(tot + 1);
  const spAt = t => { let a = SPEED[0], b = null; for (const k of SPEED) { if (k[0] <= t) a = k; else { b = k; break; } } if (!b) return a[1]; const u = inv(a[0], b[0], t); return b[2] === 'step' ? a[1] : (u > 1 - 0.25 ? lerp(a[1], b[1], (u - 0.75) / 0.25) : a[1]); };
  Zt[0] = HOP * 40.3; for (let i = 1; i <= tot; i++) Zt[i] = Zt[i - 1] + base * ROW * spAt(i * dt) * dt;
  const zAt = t => { const f = Math.max(0, t) / dt, i = Math.min(tot - 1, Math.floor(f)); return lerp(Zt[i], Zt[i + 1], f - i); };

  const ctrl = k => { if (k <= 0) return 0; return (pdSeed(k, seed) - 0.5) * 5.2 * WID; };
  const pathX = r => { const k = Math.floor(r / 7), u = (r / 7) - k; return lerp(ctrl(k), ctrl(k + 1), u * u * (3 - 2 * u)); };
  const landX = r => Math.round(pathX(r) / WID) * WID;              // r par: centro de un hexágono
  const gapRow = r => (r % 2 !== 0) && pdSeed(Math.floor(r / 2), seed + 3) < 0.13;
  const hopOf = z => { const n = Math.floor(z / HOP), h = z / HOP - n, r0 = n * 2; return { n, h, r0, r1: r0 + 2 }; };
  const crX = z => { const q = hopOf(z), u = q.h * q.h * (3 - 2 * q.h); return lerp(landX(q.r0), landX(q.r1), u); };
  const inR = (t, L) => { for (const k of L || []) if (t >= k[0] && t < k[1]) return k; return null; };
  const envOf = (t, L, f = 0.25) => { let e = 0; for (const k of L || []) e = Math.max(e, pdEnv(t, k[0], k[1], f)); return e; };

  function skyAt(t) { let a = SKY[0], b = null; for (const k of SKY) { if (k[0] <= t) a = k; else { b = k; break; } } if (!b) return [a[1], a[2]]; const u = E.inOutQuad(inv(b[0] - 0.5, b[0], t)); return [pdMix(a[1], b[1], u), pdMix(a[2], b[2], u)]; }

  function back(c, t) {
    const z = zAt(t), cx = crX(z), [top, hor] = skyAt(t), night = envOf(t, cfg.night);
    c.save(); c.beginPath(); c.rect(0, Y0, W, H - Y0); c.clip();
    const g = c.createLinearGradient(0, Y0, 0, HOR + 30); g.addColorStop(0, top); g.addColorStop(1, hor); c.fillStyle = g; c.fillRect(0, Y0, W, H - Y0);
    const sea = c.createLinearGradient(0, HOR, 0, H); sea.addColorStop(0, hor); sea.addColorStop(0.16, pdMix(hor, top, 0.55)); sea.addColorStop(1, pdMix(top, PD.ink, 0.62)); c.fillStyle = sea; c.fillRect(0, HOR + 20, W, H);
    // destellos del mar de almíbar
    for (let i = 0; i < 30; i++) { const u = (pdSeed(i, 71) + z * 0.012 * (1 + pdSeed(i, 73))) % 1, k = u * u, y = HOR + 26 + k * (H - HOR), w = 20 + k * 180, x = ((pdSeed(i, 72) * 1400 - cx * 40 * k) % 1400 + 1400) % 1400 - 160; c.globalAlpha = 0.16 * (0.3 + k); pdRR(c, x, y, w, 3 + k * 12, 8, PD.white, 0); } c.globalAlpha = 1;
    // estrellas (de noche)
    if (night > 0) for (let i = 0; i < 26; i++) { const x = pdSeed(i, 91) * W, y = Y0 + pdSeed(i, 92) * 130; c.globalAlpha = night * (0.5 + 0.5 * Math.sin(t * 4 + i)); pdCirc(c, x, y, 2 + pdSeed(i, 93) * 3, PD.white, 0); } c.globalAlpha = 1;
    // sol de goma
    const sx = 540 - cx * 8, sy = HOR - 34 + Math.sin(t * 0.7) * 3;
    pdCirc(c, sx, sy, 74, pdMix('#FFF0A0', hor, night * 0.6), 0); c.save(); c.globalAlpha = 0.5; pdCirc(c, sx, sy, 100, pdMix('#FFF0A0', hor, 0.55), 0); c.restore(); pdCirc(c, sx, sy, 74, pdMix('#FFF0A0', hor, night * 0.6), 0);
    // lomas redondas con paralaje
    for (const [k, col, hH, sp] of [[0, pdMix(top, hor, 0.62), 30, 14], [1, pdMix(top, hor, 0.42), 18, 26]]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, HOR + 26);
      for (let x = 0; x <= W; x += 20) { const u = (x + cx * sp + z * (k ? 1.6 : 0.8)) * 0.012; c.lineTo(x, HOR + 4 - (Math.abs(Math.sin(u)) * hH + Math.abs(Math.sin(u * 0.37 + k)) * hH * 0.9)); }
      c.lineTo(W, HOR + 26); c.closePath(); c.fill();
    }
    // nubes de píldora
    for (let i = 0; i < 4; i++) { const w = 120 + pdSeed(i, 21) * 110, x = ((pdSeed(i, 22) * 1500 - t * (14 + i * 7) - cx * 30) % 1400 + 1400) % 1400 - 200, y = Y0 + 34 + pdSeed(i, 23) * 66; c.globalAlpha = 0.28 + 0.12 * (1 - night); pdRR(c, x, y, w, 30, 15, PD.white, 0); pdRR(c, x + w * 0.2, y - 18, w * 0.5, 26, 13, PD.white, 0); } c.globalAlpha = 1;
    c.restore();
  }

  function front(c, t) {
    const z = zAt(t), q0 = hopOf(z), camZ = z - D, cX = crX(z) * 0.45 + pathX(z / ROW + 5) * 0.55, night = envOf(t, cfg.night), [, hor] = skyAt(t), blush = envOf(t, cfg.blush, 0.3), wob = envOf(t, cfg.wobble, 0.3), turbo = envOf(t, cfg.turbo, 0.3);
    const sOf = dz => FOC / dz, px = (x, dz) => 540 + (x - cX) * sOf(dz), py = (y, dz) => HOR + (CAMH - y) * sOf(dz);
    c.save(); c.beginPath(); c.rect(0, Y0, W, H - Y0); c.clip();
    const rNear = Math.floor((camZ + 1.25) / ROW), rFar = Math.ceil((camZ + FAR) / ROW), land = 1 - E.outCubic(clamp(q0.h / 0.22));
    const coins = [];
    // de atrás hacia adelante
    for (let r = rFar; r >= rNear; r--) {
      const zr = r * ROW, dz = zr - camZ; if (dz < 1.2) continue;
      const band = PAL[Math.floor(r / 8) % PAL.length], rise = dz > 28 ? -Math.pow((dz - 28) / 14, 2) * 7 : 0, off = (r & 1) * WID / 2, pxr = pathX(r);
      // columnas decorativas a los costados
      for (const side of [-1, 1]) {
        if (dz < 2.2) continue;
        for (let k = 0; k < 2; k++) {
          const hs = pdSeed(r * 3 + k, seed + (side > 0 ? 4 : 5)); if (hs > 0.42) continue;
          const dist = 4.1 + k * 3 + pdSeed(r + k, seed + 8) * 2, cx = pxr + side * dist, y = -1.9 + pdSeed(r, seed + 9 + k) * 2.6 + Math.sin(t * 1.3 + r) * 0.1;
          pdHex(c, cx, y, zr, RAD * (0.9 + hs), 2.6, PAL[Math.floor(r * 0.5 + k) % PAL.length], dz, rise);
        }
      }
      if (gapRow(r)) continue;
      const hw = 2.1 * WID + pdSeed(Math.floor(r / 5), seed + 2) * 1.3 * WID;
      const c0 = Math.ceil((pxr - hw) / WID - 0.5), c1 = Math.floor((pxr + hw) / WID + 0.5);
      for (let k = c0; k <= c1; k++) {
        const x = k * WID + off; if (Math.abs(x - pxr) > hw) continue;
        const sink = dz < 2.4 ? -Math.pow((2.4 - dz) * 1.5, 2) : 0;
        const wob0 = wob * Math.sin(t * 9 + r * 1.3 + k * 2) * 0.09;
        const under = r === q0.r0 && Math.abs(x - landX(q0.r0)) < WID * 0.6 ? -0.14 * land : 0;
        const y = rise + sink + under + wob0 + Math.sin(t * 2.1 + r * 0.8 + k * 1.7) * 0.022;
        pdHex(c, x, y, zr, RAD, 0.55, band, dz, 0, under !== 0, (r + k) % 3 === 0);
      }
      // gemas
      if (r % 6 === 3 && !gapRow(r) && dz > D - 0.1) {
        const gx = crX(zr), gy = 0.86 + Math.sin(t * 3 + r) * 0.06, s = sOf(dz), X = px(gx, dz), Y = py(gy, dz) + 0, sz = s * 0.2, spin = Math.abs(Math.cos(t * 3 + r));
        if (dz < 34) pdGem(c, X, Y, sz, spin, r);
      }
      if (r % 6 === 3 && dz <= D - 0.1 && dz > D - 1.3) { const k = (D - 0.1 - dz) / 1.2, X = 540 + (crX(z) - cX) * sOf(D), Y = py(0.9, D); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, R = 30 + k * 110; pdStar(c, X + Math.cos(a) * R, Y + Math.sin(a) * R - k * 30, 15 * (1 - k), i % 2 ? PD.lemon : PD.white, a, 3); } }
    }
    // bichito
    pdCritter(c, t, z, { sOf, px, py, q0, cX });
    // lluvia de monedas / bloques que caen de la historia
    for (const e of cfg.coinRain || []) drawRain(c, t, e, 'coin');
    for (const e of cfg.blockRain || []) drawRain(c, t, e, 'block');
    if (turbo > 0) { c.globalAlpha = 0.7 * turbo; for (let i = 0; i < 16; i++) { const a = pdSeed(i, 41) * TAU, v = ((t * 2.3 + pdSeed(i, 42)) % 1), r0 = 120 + v * 620, r1 = r0 + 60 + v * 170, hy = HOR + 10; pdLine(c, 540 + Math.cos(a) * r0, hy + Math.sin(a) * r0 * 0.9, 540 + Math.cos(a) * r1, hy + Math.sin(a) * r1 * 0.9, PD.white, 3 + v * 7); } c.globalAlpha = 1; }
    if (blush > 0) { c.globalAlpha = 0.34 * blush; c.fillStyle = PD.rasp; c.fillRect(0, Y0, W, H - Y0); c.globalAlpha = 1; }
    if (night > 0) { const X = 540 + (crX(z) - cX) * sOf(D), Y = py(0.6, D); const g = c.createRadialGradient(X, Y, 120, X, Y, 460); g.addColorStop(0, 'rgba(10,7,44,0)'); g.addColorStop(1, `rgba(10,7,44,${0.84 * night})`); c.fillStyle = g; c.fillRect(0, Y0, W, H - Y0); }
    c.restore();
    function pdHex(c, x, y, zr, R, depth, band, dz, rise = 0, lit = false, alt = false) {
      y += rise; const s = FOC / dz, fog = smooth(10, 38, dz) * 0.88;
      const topC = pdMix(alt ? pdMix(band[0], PD.white, 0.14) : band[0], hor, fog), wallC = pdMix(band[1], hor, fog);
      const X = [], Y = [], Yb = [];
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * TAU / 6, wx = x + R * Math.cos(a) * 0.97, wz = zr + R * Math.sin(a) * 0.97, d = wz - camZ; if (d < 0.35) return; const k = FOC / d; X.push(540 + (wx - cX) * k); Y.push(HOR + (CAMH - y) * k); Yb.push(HOR + (CAMH - y + depth) * k); }
      const lw = clamp(s * 0.016, 0.8, 5.5);
      const ink = fog > 0.5 ? pdMix(PD.ink, hor, fog) : PD.ink;
      for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, a = Math.PI / 6 + (i + 0.5) * TAU / 6, nz = Math.sin(a), nx = Math.cos(a), mx = x + R * nx * 0.86, mz = zr + R * nz * 0.86; if ((cX - mx) * nx + (camZ - mz) * nz <= 0) continue; const sh = nx > 0 ? 0.0 : 0.1; c.beginPath(); c.moveTo(X[i], Y[i]); c.lineTo(X[j], Y[j]); c.lineTo(X[j], Yb[j]); c.lineTo(X[i], Yb[i]); c.closePath(); c.fillStyle = sh ? pdMix(wallC, PD.ink, sh) : wallC; c.fill(); c.lineWidth = lw; c.strokeStyle = ink; c.lineJoin = 'round'; c.stroke(); }
      c.beginPath(); for (let i = 0; i < 6; i++) i ? c.lineTo(X[i], Y[i]) : c.moveTo(X[i], Y[i]); c.closePath(); c.fillStyle = lit ? pdMix(topC, PD.white, 0.45) : topC; c.fill(); c.lineWidth = lw * 1.25; c.strokeStyle = ink; c.lineJoin = 'round'; c.stroke();
      if (dz < 20) { // brillo de goma
        const mx = X.reduce((a, b) => a + b) / 6, my = Y.reduce((a, b) => a + b) / 6, k = 0.58;
        c.beginPath(); for (let i = 3; i <= 6; i++) { const q = i % 6, px = mx + (X[q] - mx) * k, py = my + (Y[q] - my) * k; i === 3 ? c.moveTo(px, py) : c.lineTo(px, py); } c.lineWidth = Math.max(1, s * 0.03); c.strokeStyle = `rgba(255,255,255,${0.62 * (1 - fog)})`; c.lineCap = 'round'; c.stroke();
      }
    }
  }
  const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

  function pdGem(c, x, y, s, spin, r) {
    const w = s * (0.35 + 0.65 * spin), col = r % 12 === 3 ? '#FF5F92' : PD.lemon;
    pdShape(c, q => { q.moveTo(x, y - s * 1.15); q.lineTo(x + w, y - s * 0.35); q.lineTo(x + w, y + s * 0.35); q.lineTo(x, y + s * 1.15); q.lineTo(x - w, y + s * 0.35); q.lineTo(x - w, y - s * 0.35); q.closePath(); }, col, Math.max(1, s * 0.13));
    pdLine(c, x - w * 0.4, y - s * 0.35, x - w * 0.1, y - s * 0.75, 'rgba(255,255,255,.85)', Math.max(1, s * 0.15));
  }

  function pdCritter(c, t, z, G) {
    const { q0, px, py, sOf, cX } = G, gapHop = gapRow(q0.r0 + 1), H0 = gapHop ? 1.15 : 0.74, slow = envOf(t, cfg.wobble, 0.3), hopH = H0 * (1 - slow * 0.55);
    const air = Math.sin(Math.PI * q0.h), hy = air * hopH, x = crX(z), s = sOf(D) * 1.0, X = px(x, D), Y0g = py(0, D), Y = py(hy, D) - 4;
    const lnd = Math.exp(-q0.h * 16), toe = Math.exp(-(1 - q0.h) * 22), sq = 1 + 0.26 * lnd + 0.08 * toe - 0.12 * air, st = 1 - 0.26 * lnd - 0.08 * toe + 0.16 * air, R = s * 0.40, lean = (crX(z + 0.2) - x) * 0.55;
    c.save(); c.globalAlpha = 0.34; pdOval(c, X, Y0g + 2, R * 0.86 * (1 - air * 0.35), R * 0.26 * (1 - air * 0.35), PD.ink, 0); c.restore();
    c.save(); c.translate(X, Y); c.rotate(lean); c.scale(sq, st);
    // pies
    const kick = Math.sin(q0.h * TAU) * 14; pdOval(c, -R * 0.46, -R * 0.08 + Math.abs(kick) * 0.2, R * 0.27, R * 0.17, '#E2265E', 5); pdOval(c, R * 0.46, -R * 0.08 + Math.abs(kick) * 0.2, R * 0.27, R * 0.17, '#E2265E', 5);
    // cuerpo de goma (de espaldas al público, mira hacia el horizonte con la carita girada)
    pdShape(c, q => { q.moveTo(-R, -R * 0.9); q.bezierCurveTo(-R * 1.02, -R * 2.05, R * 1.02, -R * 2.05, R, -R * 0.9); q.bezierCurveTo(R * 1.04, -R * 0.15, -R * 1.04, -R * 0.15, -R, -R * 0.9); q.closePath(); }, cfg.critter || '#FFE14D', 7);
    pdOval(c, -R * 0.42, -R * 1.42, R * 0.22, R * 0.3, 'rgba(255,255,255,.62)', 0, PD.ink, 0.5);
    const look = clamp(lean * 3, -0.6, 0.6) + Math.sin(t * 1.3) * 0.18;
    for (const ex of [-0.33, 0.33]) { pdOval(c, R * (ex + look * 0.45), -R * 1.07, R * 0.235, R * 0.285, PD.white, 5); pdCirc(c, R * (ex + look * 0.58), -R * 1.11, R * 0.115, PD.ink, 0); }
    pdShape(c, q => { const m = R * look * 0.45; q.moveTo(m - R * 0.16, -R * 0.68); q.quadraticCurveTo(m, -R * 0.52, m + R * 0.16, -R * 0.68); }, null, 5);
    if (cfg.hat !== false) { const hy2 = -R * 1.72; pdShape(c, q => q.ellipse(0, hy2, R * 0.66, R * 0.11, 0, 0, TAU), PD.ink, 3); pdShape(c, q => { q.moveTo(-R * 0.42, hy2); q.bezierCurveTo(-R * 0.42, hy2 - R * 0.62, R * 0.42, hy2 - R * 0.62, R * 0.42, hy2); q.closePath(); }, PD.ink, 3); c.fillStyle = PD.rasp; c.fillRect(-R * 0.41, hy2 - R * 0.16, R * 0.82, R * 0.11); }
    for (const e of cfg.emote || []) { const u = t - e[0]; if (u < 0 || t > e[1]) continue; const n = e[3] || 3; for (let i = 0; i < n; i++) { const d = i * 0.28; if (u < d) continue; const p = pdPop(u - d); pdAt(c, (i - (n - 1) / 2) * R * 1.35, -R * 1.95 - (i % 2 ? R * 0.42 : 0) + Math.sin(t * 5 + i) * 5, p, Math.sin(t * 4 + i) * 0.14, q => gummy(q, e[2], 0, 0, { size: R * 0.82, fill: PD.white, side: PD.lilacD, depth: 4 })); } }
    c.restore();
    // chispas al aterrizar
    if (q0.h < 0.22) { const k = q0.h / 0.22; for (let i = 0; i < 6; i++) { const a = Math.PI + i / 5 * Math.PI, r = R * (0.7 + k * 0.8); c.globalAlpha = 1 - k; pdCirc(c, X + Math.cos(a) * r, Y0g + Math.sin(a) * r * 0.36 + 2, 8 * (1 - k), PD.white, 0); } c.globalAlpha = 1; }
  }

  function drawRain(c, t, e, kind) {
    const [t0, n = 26, spread = 1.0] = e, u0 = t - t0; if (u0 < 0 || u0 > spread + 1.6) return;
    for (let i = 0; i < n; i++) {
      const d = pdSeed(i, 61) * spread, u = u0 - d; if (u < 0 || u > 1.6) continue;
      const x = (e[3] ?? 60) + pdSeed(i, 62) * (e[4] ?? 960), landY = 1215 + pdSeed(i, 63) * 300, fall = Y0 - 40 + 1500 * u * u, t1 = Math.sqrt((landY - Y0 + 40) / 1500);
      let y = fall; if (u > t1) { const b = u - t1; y = landY - Math.max(0, 420 * b - 1500 * b * b / 1); }
      const fade = 1 - inv(1.15, 1.6, u); if (fade <= 0) continue; c.globalAlpha = fade;
      if (kind === 'coin') pdCoin(c, x, y, 18 + pdSeed(i, 64) * 18, u * 14 + i);
      else { const col = PAL[i % PAL.length][0]; pdAt(c, x, y, 1, u * (3 + pdSeed(i, 65) * 5) * (i % 2 ? 1 : -1), q => pdShape(q, r => hexPath(r, 0, 0, 24 + pdSeed(i, 66) * 22), col, 5)); }
      c.globalAlpha = 1;
    }
  }
  return { back, front, zAt, crX, HOR, Y0 };
}

// Monumento de bloques: filas de píldoras que caen una a una y arman cualquier silueta. rows: [[xIzq, xDer], ...] de abajo hacia arriba.
function pdMonument(c, t, o) {
  const { x = 540, baseY, rows, t0, t1, cw = 58, ch = 34, cols = [PD.aqua, PD.lemon, '#FF5F92', PD.lilac], sway = 0 } = o;
  const n = rows.length, dt = (t1 - t0) / n;
  for (let i = 0; i < n; i++) {
    const appear = t0 + i * dt, u = t - appear; if (u < 0) break;
    const k = E.inQuad(clamp(u / 0.17)), bounce = u > 0.17 ? -Math.abs(Math.sin((u - 0.17) * 18)) * 9 * Math.exp(-(u - 0.17) * 9) : 0, y = lerp(-70, baseY - i * ch, k) + bounce, col = cols[Math.floor(i / 5) % cols.length], dk = pdMix(col, PD.ink, 0.32);
    for (const span of rows[i]) {
      const [a, b] = span, m = Math.max(1, Math.round((b - a) / cw)), w = (b - a) / m;
      for (let q = 0; q < m; q++) {
        const bx = x + a + q * w + Math.sin(t * 1.4 + i * 0.3) * sway * (i / n);
        pdRR(c, bx, y - ch + 7, w, ch, 11, dk, 5);
        pdRR(c, bx, y - ch, w, ch - 5, 11, (q + i) % 2 ? col : pdMix(col, PD.white, 0.16), 5);
        c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, bx + 7, y - ch + 6, Math.max(6, w * 0.42), 5, 2.5); c.fill();
      }
    }
  }
}
