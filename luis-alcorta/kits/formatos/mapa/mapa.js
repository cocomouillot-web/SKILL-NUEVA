/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Mapa: arma una carta dibujada a mano (mar lavado, líneas de agua, costas con plumeado, montañitas, rumbos, marco graduado, rosa de los vientos)
// y la guarda en un lienzo grande; las rutas rojas se dibujan arriba, en vivo. MUNDO es un planisferio estilizado, vertical, para 1080x1920.
window.MAPA = (() => {
  const I = TINTA, Q = I.PAL;
  // Tierras en coordenadas de pantalla con cámara 1:1. No pretende ser exacto: es un mundo apretado para un cuadro vertical.
  const MUNDO = {
    lands: [
      { id: 'eurasia', wob: 5, hills: 46, pts: [[556, 402], [600, 394], [646, 402], [634, 366], [604, 340], [640, 300], [690, 262], [730, 200], [860, 120], [1180, 120], [1180, 560], [1120, 610], [1070, 640], [1046, 700], [1016, 752], [1002, 690], [980, 640], [952, 668], [938, 716], [916, 660], [896, 620], [868, 610], [880, 650], [846, 640], [822, 590], [846, 548], [868, 498], [862, 462], [812, 448], [792, 482], [772, 462], [752, 452], [758, 496], [738, 490], [720, 442], [694, 420], [664, 424], [660, 458], [622, 496], [582, 500], [556, 478], [550, 440]] },
      { id: 'africa', wob: 5, hills: 30, pts: [[590, 552], [640, 526], [720, 532], [806, 546], [822, 610], [858, 668], [906, 694], [872, 780], [826, 870], [786, 952], [738, 1016], [706, 1012], [688, 948], [694, 860], [684, 788], [640, 752], [590, 736], [552, 690], [544, 636], [562, 592]] },
      { id: 'sur', wob: 5, hills: 30, pts: [[176, 590], [240, 584], [312, 628], [378, 726], [372, 776], [336, 880], [292, 970], [254, 1050], [206, 1118], [178, 1100], [168, 1010], [132, 880], [96, 760], [104, 664], [132, 620]] },
      { id: 'norte', wob: 5, hills: 26, pts: [[-60, 120], [330, 120], [360, 220], [312, 300], [270, 360], [226, 376], [206, 440], [178, 500], [140, 486], [122, 540], [168, 590], [132, 620], [96, 566], [60, 500], [10, 440], [-60, 400]] },
      { id: 'fuego', wob: 2.5, hills: 0, pts: [[246, 1126], [284, 1114], [314, 1138], [288, 1166], [248, 1158]] },
      { id: 'madagascar', wob: 2.5, hills: 2, pts: [[852, 880], [878, 884], [862, 960], [836, 966]] },
      { id: 'britania', wob: 2.5, hills: 1, pts: [[586, 262], [620, 268], [612, 318], [572, 322]] },
      { id: 'caribe1', wob: 1.5, hills: 0, pts: [[222, 500], [272, 508], [266, 524], [220, 516]] },
      { id: 'caribe2', wob: 1.5, hills: 0, pts: [[296, 540], [326, 544], [320, 558], [294, 554]] },
      { id: 'sumatra', wob: 2, hills: 1, pts: [[948, 756], [972, 786], [986, 836], [966, 824], [944, 784]] },
      { id: 'fili1', wob: 2, hills: 1, pts: [[998, 762], [1022, 770], [1020, 802], [1000, 796]] },
      { id: 'fili2', wob: 1.6, hills: 0, pts: [[1006, 816], [1032, 822], [1024, 850], [1004, 838]] },
      { id: 'esp1', wob: 1.6, hills: 0, pts: [[884, 900], [912, 894], [918, 922], [892, 930]] },
      { id: 'esp2', wob: 1.4, hills: 0, pts: [[930, 930], [948, 926], [952, 948], [934, 952]] },
      { id: 'esp3', wob: 1.2, hills: 0, pts: [[866, 942], [884, 938], [888, 956], [870, 960]] },
    ],
    rose: [540, 1625, 200],
    rhumbs: [[540, 1625], [120, 1000], [1000, 340]],
  };

  function build(world = MUNDO, o = {}) {
    const { w = 1080, h = 1920, ss = 3, seed = 21 } = o, c = I.tx(w * ss, h * ss), x = c.getContext('2d'), r = rng(seed);
    x.scale(ss, ss);
    x.fillStyle = Q.sea; x.fillRect(0, 0, w, h);
    const lands = world.lands.map((L, i) => { const pts = I.spline(L.pts, { closed: true, step: 2.2, wob: L.wob, seed: seed + i * 7, wobF: 0.055 }); return Object.assign({}, L, { path: pts }); });
    const trace = (X, pts) => { X.beginPath(); pts.forEach((q, i) => i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])); X.closePath(); };
    // líneas de agua: anillos finos que abrazan la costa
    for (const [W0, col] of [[52, 0.25], [38, 0.35], [26, 0.45], [15, 0.6]]) {
      x.lineJoin = 'round';
      for (const L of lands) { trace(x, L.path); x.strokeStyle = `rgba(55,70,55,${col})`; x.lineWidth = W0 + 1.4; x.stroke(); }
      for (const L of lands) { trace(x, L.path); x.strokeStyle = Q.sea; x.lineWidth = W0; x.stroke(); }
    }
    // rumbos: las líneas de los portulanos
    x.save(); x.strokeStyle = 'rgba(70,60,40,0.22)'; x.lineWidth = 1;
    for (const [X, Y] of world.rhumbs) for (let a = 0; a < 16; a++) { const an = a / 16 * TAU; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(an) * 2400, Y + Math.sin(an) * 2400); x.stroke(); }
    x.restore();
    // tierras
    for (const L of lands) {
      trace(x, L.path); x.fillStyle = Q.land; x.fill();
      x.save(); trace(x, L.path); x.clip();
      trace(x, L.path); x.strokeStyle = 'rgba(165,120,65,0.5)'; x.lineWidth = 20; x.stroke();
      trace(x, L.path); x.strokeStyle = 'rgba(165,120,65,0.4)'; x.lineWidth = 9; x.stroke();
      // plumeado de costa: rayitas perpendiculares hacia adentro
      x.strokeStyle = Q.sepia; x.lineCap = 'round';
      const P0 = L.path; let area = 0; for (let i = 0; i < P0.length - 1; i++) area += P0[i][0] * P0[i + 1][1] - P0[i + 1][0] * P0[i][1]; const sgn = area > 0 ? 1 : -1;
      for (let i = 2; i < P0.length - 2; i += 2) { const dx = P0[i + 1][0] - P0[i - 1][0], dy = P0[i + 1][1] - P0[i - 1][1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * sgn, ny = dx / d * sgn, lit = nx * 0.6 + ny * -0.8; const l = (4 + hash(i + seed) * 6) * (lit > 0 ? 1.4 : 0.6); x.lineWidth = 0.9; x.beginPath(); x.moveTo(P0[i][0], P0[i][1]); x.lineTo(P0[i][0] + nx * l, P0[i][1] + ny * l); x.stroke(); }
      // montañitas
      const box = L.path.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [1e9, 1e9, -1e9, -1e9]);
      let made = 0, tries = 0, used = [];
      while (made < (L.hills || 0) && tries++ < 900) {
        const X = lerp(box[0], box[2], r()), Y = lerp(box[1], box[3], r()); trace(x, L.path); if (!x.isPointInPath(X * ss, Y * ss) || !x.isPointInPath((X - 14) * ss, (Y + 6) * ss) || !x.isPointInPath((X + 14) * ss, (Y + 6) * ss) || X < -10 || X > 1090) continue;
        if (used.some(u => Math.hypot(u[0] - X, u[1] - Y) < 25)) continue; used.push([X, Y]); made++;
      }
      used.sort((a, b) => a[1] - b[1]).forEach(([X, Y], i) => hill(x, X, Y, 9 + hash(i + seed) * 9, i + seed, hash(i * 3) > 0.72));
      x.restore();
      // contorno de la costa, tinta con pulso
      I.pen(x, L.path, { w: 3, seed: seed + L.id.length, press: 0.45, batch: 4 });
    }
    // olas de adorno fijas, marco, rosa
    I.stainsOn(x, w, h, seed, 30);
    // pliegues del pergamino
    for (const [a, b, c2, d2] of [[0, 640, w, 646], [0, 1280, w, 1274], [360, 0, 356, h], [720, 0, 724, h]]) { x.strokeStyle = 'rgba(70,45,20,0.16)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d2); x.stroke(); x.strokeStyle = 'rgba(255,245,215,0.3)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(a + 2, b + 2); x.lineTo(c2 + 2, d2 + 2); x.stroke(); }
    if (world.rose) rose(x, ...world.rose);
    frame(x, w, h, seed);
    const landAt = (X, Y) => { for (const L of lands) { trace(x, L.path); if (x.isPointInPath(X * ss, Y * ss)) return true; } return false; };
    // olas vivas: posiciones en el mar, lejos de la costa
    const waves = []; let g = 0;
    while (waves.length < 80 && g++ < 2500) { const X = 50 + r() * 980, Y = 90 + r() * 1760; if (landAt(X, Y) || landAt(X + 26, Y) || landAt(X - 26, Y) || landAt(X, Y - 26) || landAt(X, Y + 26)) continue; if (waves.some(v => Math.hypot(v[0] - X, v[1] - Y) < 62)) continue; waves.push([X, Y, r() * 10, 0.7 + r() * 0.7]); }
    return { canvas: c, ss, w, h, waves, landAt, lands };
  }
  function hill(x, X, Y, s, sd, tree) {
    if (tree) { x.fillStyle = Q.landD; x.strokeStyle = Q.ink; x.lineWidth = 1; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - s * 0.5); x.stroke(); x.beginPath(); x.arc(X, Y - s * 0.8, s * 0.42, 0, TAU); x.fill(); x.stroke(); return; }
    x.fillStyle = Q.land; x.strokeStyle = Q.ink; x.lineWidth = 1.4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(X - s, Y); x.quadraticCurveTo(X - s * 0.35, Y - s * 1.1, X, Y - s * 1.1); x.quadraticCurveTo(X + s * 0.45, Y - s * 1, X + s, Y); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(X - s, Y); x.quadraticCurveTo(X - s * 0.35, Y - s * 1.1, X, Y - s * 1.1); x.quadraticCurveTo(X + s * 0.45, Y - s * 1, X + s, Y); x.stroke();
    x.lineWidth = 0.8; for (let i = 0; i < 4; i++) { const u = 0.15 + i * 0.2; x.beginPath(); x.moveTo(X + s * u, Y - s * (1 - u) * 0.95); x.lineTo(X + s * (u - 0.1), Y - 1); x.stroke(); }
  }
  // rosa de los vientos, con puntas claras y oscuras
  function rose(x, X, Y, R) {
    x.save(); x.translate(X, Y);
    x.strokeStyle = Q.ink; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, R * 0.62, 0, TAU); x.stroke(); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R * 0.58, 0, TAU); x.stroke();
    const pts = (n, L, w0, rot) => { for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; x.save(); x.rotate(a);
      x.fillStyle = Q.ink; x.beginPath(); x.moveTo(0, -L); x.lineTo(w0, 0); x.lineTo(0, 0); x.closePath(); x.fill();
      x.fillStyle = Q.light; x.beginPath(); x.moveTo(0, -L); x.lineTo(-w0, 0); x.lineTo(0, 0); x.closePath(); x.fill(); x.lineWidth = 1.4; x.strokeStyle = Q.ink; x.beginPath(); x.moveTo(0, -L); x.lineTo(-w0, 0); x.lineTo(0, 0); x.closePath(); x.stroke(); x.restore(); } };
    pts(8, R * 0.56, R * 0.05, TAU / 16); pts(4, R * 0.78, R * 0.08, TAU / 8); pts(4, R, R * 0.11, 0);
    x.fillStyle = Q.red; x.beginPath(); x.arc(0, 0, R * 0.05, 0, TAU); x.fill(); x.restore();
  }
  // marco graduado, de los que tenían las cartas de navegar
  function frame(x, w, h, seed) {
    const m = 22, b = 13; x.strokeStyle = Q.ink; x.lineWidth = 3; x.strokeRect(m, m, w - m * 2, h - m * 2); x.lineWidth = 1.5; x.strokeRect(m + b, m + b, w - (m + b) * 2, h - (m + b) * 2);
    x.fillStyle = Q.ink; const seg = 60;
    for (let i = 0; i * seg < w - m * 2; i += 2) { x.fillRect(m + i * seg, m, Math.min(seg, w - m * 2 - i * seg), b); x.fillRect(m + i * seg, h - m - b, Math.min(seg, w - m * 2 - i * seg), b); }
    for (let i = 0; i * seg < h - m * 2; i += 2) { x.fillRect(m, m + i * seg, b, Math.min(seg, h - m * 2 - i * seg)); x.fillRect(w - m - b, m + i * seg, b, Math.min(seg, h - m * 2 - i * seg)); }
  }
  // ── una ruta: curva con reloj de longitud. at(u) da posición y dirección. ctrlU(i) es la fracción del punto de control i. ──
  function route(ctrl, o = {}) {
    const pts = I.spline(ctrl, { step: 2, wob: o.wob ?? 2.6, seed: o.seed ?? 5, wobF: 0.03 }); const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = acc[acc.length - 1];
    const at = u => { const d = clamp(u) * L; let a = 0, b = pts.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (acc[m] <= d) a = m; else b = m; } const f = (d - acc[a]) / Math.max(1e-6, acc[b] - acc[a]); const k = Math.max(0, a - 6), e = Math.min(pts.length - 1, b + 6); return { x: lerp(pts[a][0], pts[b][0], f), y: lerp(pts[a][1], pts[b][1], f), ang: Math.atan2(pts[e][1] - pts[k][1], pts[e][0] - pts[k][0]), i: a }; };
    return { pts, L, at, ctrlU: i => acc[pts.ctrl[Math.min(i, pts.ctrl.length - 1)]] / L };
  }
  // línea roja hasta u0..u1 con grosor estable en pantalla y sangrado de tinta. z = zoom actual
  function ink(K, R, u0, u1, z, o = {}) {
    const { col = Q.red, w = 10 } = o; if (u1 <= u0) return;
    const a = R.at(u0).i, b = R.at(u1).i, W0 = w / Math.pow(z, 0.5), sl = R.pts.slice(a, b + 1), e = R.at(u1); sl.push([e.x, e.y]);
    K.save(); K.lineCap = 'round'; K.lineJoin = 'round'; K.strokeStyle = 'rgba(150,35,20,0.2)'; K.lineWidth = W0 * 1.9; K.beginPath(); sl.forEach((q, i) => i ? K.lineTo(q[0], q[1]) : K.moveTo(q[0], q[1])); K.stroke(); K.restore();
    I.pen(K, sl, { w: W0, col, seed: 3, press: 0.2, batch: 6 });
  }
  // lo que falta: puntitos de lápiz
  function ghost(K, R, u0, u1, z, o = {}) {
    const a = R.at(u0).i, b = R.at(u1).i, { col = 'rgba(120,35,20,0.95)', w = 5.6, gap = 15, t = 0 } = o; K.save(); K.strokeStyle = col; K.lineCap = 'round'; K.lineWidth = w / Math.pow(z, 0.5); K.setLineDash([0.1, gap / Math.pow(z, 0.5)]); K.lineDashOffset = -t * 9;
    K.beginPath(); for (let i = a; i <= b; i += 2) i === a ? K.moveTo(R.pts[i][0], R.pts[i][1]) : K.lineTo(R.pts[i][0], R.pts[i][1]); K.stroke(); K.restore();
  }
  // olas vivas: rayitas de mar que se mecen, con menos o más mar según `agit`
  function waves(K, M, t, o = {}) {
    const { agit = 1, col = 'rgba(45,70,70,0.6)', w = 2 } = o; K.strokeStyle = col; K.lineWidth = w; K.lineCap = 'round';
    for (const [X, Y, ph, s] of M.waves) { const b = Math.floor((t + ph) * 3), dy = Math.sin(t * 1.6 + ph) * 3 * agit, dx = Math.sin(t * 0.8 + ph) * 3; K.beginPath(); K.moveTo(X + dx - 16 * s, Y + dy); K.quadraticCurveTo(X + dx - 8 * s, Y + dy - 7 * s * agit - noise1(b + ph) * 2, X + dx, Y + dy); K.quadraticCurveTo(X + dx + 8 * s, Y + dy + 7 * s * agit, X + dx + 16 * s, Y + dy); K.stroke(); }
  }
  return { MUNDO, build, route, ink, ghost, waves, rose };
})();
