/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Tinta: el oficio de dibujar a mano con código. Pergamino, trazos con pulso, sombreado de grabado, letras de pluma que se escriben solas,
// manchas, inundación de tinta, pergaminos enrollados y subtítulos. Sin nada atado a un tema. Todo determinista.
window.TINTA = (() => {
  const PAL = { ink: '#2a1a0e', sepia: '#5b3b20', tan: '#a98752', paper: '#ecdcb6', light: '#f4e8cb', land: '#e7d3a2', landD: '#d3b67c', sea: '#b9cbb1', seaD: '#9db59c', red: '#ad2417', redD: '#7c150c', gold: '#c98f22', hull: '#7b5430', flood: '#1d1108' };
  const tx = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  // ── caminos: mini SVG (M L C Q Z absolutos) → polilíneas de puntos casi equidistantes ──
  const PCACHE = new Map(), P2D = new Map();
  function path(svg) {
    let r = PCACHE.get(svg); if (r) return r;
    r = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0;
    const tk = svg.match(/[MLCQZ]|-?\d*\.?\d+/g) || []; let i = 0, cmd = '';
    const num = () => +tk[i++];
    const add = (fn, est) => { const n = Math.max(2, Math.ceil(est / 3)); for (let k = 1; k <= n; k++) cur.pts.push(fn(k / n)); };
    while (i < tk.length) {
      if (/[MLCQZ]/.test(tk[i])) cmd = tk[i++];
      if (cmd === 'M') { x = sx = num(); y = sy = num(); cur = { pts: [[x, y]], closed: false }; r.push(cur); cmd = 'L'; }
      else if (cmd === 'L') { const a = num(), b = num(), x0 = x, y0 = y; add(u => [x0 + (a - x0) * u, y0 + (b - y0) * u], Math.hypot(a - x0, b - y0)); x = a; y = b; }
      else if (cmd === 'Q') { const a = num(), b = num(), c = num(), d = num(), x0 = x, y0 = y; add(u => { const v = 1 - u; return [v * v * x0 + 2 * v * u * a + u * u * c, v * v * y0 + 2 * v * u * b + u * u * d]; }, Math.hypot(a - x0, b - y0) + Math.hypot(c - a, d - b)); x = c; y = d; }
      else if (cmd === 'C') { const a = num(), b = num(), c = num(), d = num(), e = num(), f = num(), x0 = x, y0 = y; add(u => { const v = 1 - u; return [v * v * v * x0 + 3 * v * v * u * a + 3 * v * u * u * c + u * u * u * e, v * v * v * y0 + 3 * v * v * u * b + 3 * v * u * u * d + u * u * u * f]; }, Math.hypot(a - x0, b - y0) + Math.hypot(c - a, d - b) + Math.hypot(e - c, f - d)); x = e; y = f; }
      else if (cmd === 'Z') { cur.closed = true; cur.pts.push([sx, sy]); x = sx; y = sy; cmd = ''; }
      else i++;
    }
    PCACHE.set(svg, r); return r;
  }
  const p2d = svg => { let q = P2D.get(svg); if (!q) { q = new Path2D(svg); P2D.set(svg, q); } return q; };
  const boil = (t, fps = 6) => t === undefined ? 0 : Math.floor(t * fps);   // "ebullición" de línea: el dibujo respira a 6 cuadros por segundo

  // un trazo con pulso: grosor que varía, temblor opcional, revelado p
  function pen(K, pts, o = {}) {
    const { w = 3, col = PAL.ink, p = 1, seed = 1, wob = 0, b = 0, press = 0.32, batch = 3 } = o;
    const n = Math.floor((pts.length - 1) * clamp(p)); if (n < 1) return;
    K.strokeStyle = col; K.lineCap = 'round'; K.lineJoin = 'round';
    const jx = i => wob ? noise1(i * 0.17 + seed * 3.7 + b * 5.31) * wob : 0, jy = i => wob ? noise1(i * 0.17 + seed * 9.1 + b * 7.77 + 40) * wob : 0;
    for (let i = 0; i < n; i += batch) {
      K.beginPath(); K.moveTo(pts[i][0] + jx(i), pts[i][1] + jy(i));
      const e = Math.min(n, i + batch);
      for (let k = i + 1; k <= e; k++) K.lineTo(pts[k][0] + jx(k), pts[k][1] + jy(k));
      K.lineWidth = Math.max(0.3, w * (1 - press + press * 2 * (0.5 + 0.5 * noise1(i * 0.07 + seed * 1.3))));
      K.stroke();
    }
  }
  // forma de tinta: relleno + contorno + revelado. o: fill, col, w, p, wob, t, seed
  function ink(K, svg, o = {}) {
    const { fill = null, col = PAL.ink, w = 3, p = 1, wob = 0, t, seed = 1, press = 0.32, nofill = false } = o;
    const subs = path(svg), b = boil(t);
    if (fill && !nofill && p > 0.3) { K.save(); K.globalAlpha *= clamp((p - 0.3) / 0.5); K.fillStyle = fill; K.fill(p2d(svg)); K.restore(); }
    if (!w) return;
    let tot = 0; for (const s of subs) tot += s.pts.length; let budget = tot * clamp(p);
    subs.forEach((s, i) => { if (budget <= 1) return; const q = Math.min(1, budget / s.pts.length); budget -= s.pts.length; pen(K, s.pts, { w, col, p: q, seed: seed + i * 2.3, wob, b, press }); });
  }
  // sombreado de grabado: líneas paralelas recortadas por la forma. side (0-1): la franja de la forma que se sombrea, a lo largo de la normal
  function hatch(K, svg, o = {}) {
    const { ang = 35, gap = 7, w = 1.6, col = PAL.ink, p = 1, seed = 3, from = 0, to = 1, wob = 0.8, alpha = 1 } = o;
    if (p <= 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of path(svg)) for (const q of s.pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 4, a = ang * D2R, ca = Math.cos(a), sa = Math.sin(a);
    K.save(); K.clip(p2d(svg)); K.globalAlpha *= alpha; K.strokeStyle = col; K.lineWidth = w; K.lineCap = 'round';
    const total = Math.floor(2 * R / gap), lim = Math.floor(total * clamp(p));
    for (let i = 0; i < lim; i++) {
      const u = i / total; if (u < from || u > to) continue;
      const d = -R + i * gap, mx = cx - sa * d, my = cy + ca * d, L = R * (0.82 + 0.18 * hash(i + seed));
      K.beginPath(); K.moveTo(mx - ca * L, my - sa * L);
      K.quadraticCurveTo(mx + noise1(i * 0.7 + seed) * wob * 3, my + noise1(i * 0.9 + seed + 9) * wob * 3, mx + ca * L, my + sa * L); K.stroke();
    }
    K.restore();
  }

  // ── pergamino ──
  function paperTex(w, h, o = {}) {
    const { base = PAL.paper, seed = 11, stains = 26, fibres = 900 } = o, c = tx(w, h), x = c.getContext('2d'), r = rng(seed);
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    stainsOn(x, w, h, seed, stains);
    x.globalAlpha = 0.09; x.strokeStyle = PAL.sepia; x.lineWidth = 1;
    for (let i = 0; i < fibres; i++) { const a = r() * TAU, l = 6 + r() * 26, X = r() * w, Y = r() * h; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }
    x.globalAlpha = 1; return c;
  }
  function stainsOn(x, w, h, seed, n) {
    const r = rng(seed + 5); x.save(); x.globalCompositeOperation = 'multiply';
    for (let i = 0; i < n; i++) {
      const X = r() * w, Y = r() * h, R = (0.05 + r() * 0.18) * Math.max(w, h), g = x.createRadialGradient(X, Y, R * 0.1, X, Y, R), d = 0.04 + r() * 0.1;
      g.addColorStop(0, `rgba(150,105,55,${d})`); g.addColorStop(0.7, `rgba(150,105,55,${d * 0.6})`); g.addColorStop(1, 'rgba(150,105,55,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    }
    x.restore();
  }
  // bordes quemados y grano, en espacio de pantalla, sobre todo el cuadro
  let VIG = null;
  function vignette(K, o = {}) {
    if (!VIG) {
      VIG = tx(W, H); const x = VIG.getContext('2d'), g = x.createRadialGradient(W / 2, H * 0.42, W * 0.5, W / 2, H * 0.46, H * 0.64);
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      g.addColorStop(0, 'rgba(120,80,40,0)'); g.addColorStop(0.72, 'rgba(120,80,40,0.16)'); g.addColorStop(1, 'rgba(70,40,18,0.72)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const r = rng(77); x.fillStyle = 'rgba(70,45,20,0.16)'; for (let i = 0; i < 2600; i++) x.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1 + r() * 1.6);
    }
    K.save(); K.globalCompositeOperation = 'multiply'; K.drawImage(VIG, 0, 0); K.restore();
  }

  // ── manchas ──
  function blotPts(x, y, r, seed) {
    const pts = [], n = 44; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * (0.72 + 0.34 * noise1(i * 0.42 + seed) + 0.14 * noise1(i * 1.3 + seed * 2)); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    return pts;
  }
  function blot(K, x, y, r, o = {}) {
    const { col = PAL.ink, seed = 4, drops = 7, p = 1 } = o, R = r * clamp(p);
    if (R < 0.3) return;
    K.fillStyle = col; const pts = blotPts(x, y, R, seed);
    K.beginPath(); pts.forEach((q, i) => i ? K.lineTo(q[0], q[1]) : K.moveTo(q[0], q[1])); K.closePath(); K.fill();
    for (let i = 0; i < drops; i++) { const a = hash(seed + i) * TAU, d = R * (1.15 + hash(seed + i * 3) * 1.1), s = R * (0.05 + 0.13 * hash(seed + i * 5)); K.beginPath(); K.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s, 0, TAU); K.fill(); }
  }
  // inundación de tinta entre dos mundos: cubre en [t0-d, t0], destapa en [t0, t0+d]. El corte queda escondido bajo la tinta.
  let FL = null;
  function flood(K, t, t0, o = {}) {
    const { d = 0.34, seed = 8, cx = 540, cy = 800, col = PAL.flood } = o;
    if (t < t0 - d || t > t0 + d) return;
    const cover = t < t0, q = cover ? (t - (t0 - d)) / d : (t - t0) / d, e = cover ? q * q : 1 - (1 - q) * (1 - q);
    if (!FL) FL = tx(W / 2, H / 2);
    const x = FL.getContext('2d'); x.setTransform(0.5, 0, 0, 0.5, 0, 0); x.clearRect(0, 0, W, H);
    const blobs = i => { const r = rng(seed + i * 7), X = i ? cx + (r() - 0.5) * 900 : cx, Y = i ? cy + (r() - 0.5) * 1500 : cy; return [X, Y, (i ? 330 : 720) * (0.8 + r() * 0.5), i * 3 + seed]; };
    const round = (X, Y, R, sd) => { const a = [], n = 72; for (let i = 0; i < n; i++) { const an = i / n * TAU, q = R * (0.86 + 0.13 * Math.sin(an * 3 + sd) + 0.07 * Math.sin(an * 7 + sd * 2) + 0.03 * Math.sin(an * 17 + sd * 3)); a.push([X + Math.cos(an) * q, Y + Math.sin(an) * q]); } return a; };
    const paint = (A) => { x.fillStyle = col; for (let i = 0; i < 9; i++) { const [X, Y, R, s] = blobs(i), pts = round(X, Y, Math.max(1, R * A * (i ? 1 : 1.5)), s); x.beginPath(); pts.forEach((v, k) => k ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.closePath(); x.fill(); } };
    if (cover) paint(e * 1.9);
    else { x.fillStyle = col; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-out'; paint(e * 1.9); x.globalCompositeOperation = 'source-over'; }
    K.drawImage(FL, 0, 0, W, H);
  }

  // ── letras de pluma: alfabeto propio de trazo único, con punta ancha, que se escribe solo ──
  const G = {
    A: [92, 'M8,100 L46,0 L84,100 M22,66 L70,66'], B: [90, 'M14,0 L14,100 M14,0 C60,-4 74,10 72,26 C70,42 50,48 14,48 M14,48 C66,46 84,60 82,76 C80,94 56,102 14,100'],
    C: [90, 'M80,16 C66,-4 30,-6 14,20 C0,44 4,78 26,94 C46,106 70,100 84,82'], D: [96, 'M14,0 L14,100 M14,0 C60,-4 88,18 88,50 C88,84 60,104 14,100'],
    E: [80, 'M72,2 L14,2 L14,98 L76,98 M14,48 L60,48'], F: [76, 'M72,2 L14,2 L14,100 M14,48 L60,48'],
    G: [94, 'M82,16 C66,-4 30,-6 14,20 C0,44 4,78 26,94 C48,106 72,100 84,84 L84,54 L54,54'], H: [94, 'M14,0 L14,100 M80,0 L80,100 M14,48 L80,48'],
    I: [32, 'M16,0 L16,100'], J: [62, 'M50,0 L50,74 C50,98 20,106 6,84'], K: [84, 'M14,0 L14,100 M74,0 L14,56 M32,40 L80,100'], L: [74, 'M14,0 L14,98 L70,98'],
    M: [106, 'M10,100 L18,0 L52,74 L86,0 L96,100'], N: [94, 'M14,100 L14,0 L80,100 L80,0'], O: [100, 'M50,0 C16,-2 4,26 4,50 C4,78 22,102 50,100 C82,102 96,74 96,50 C96,22 80,-2 50,0'],
    P: [84, 'M14,100 L14,0 C62,-4 80,10 78,28 C76,48 50,54 14,52'], Q: [100, 'M50,0 C16,-2 4,26 4,50 C4,78 22,102 50,100 C82,102 96,74 96,50 C96,22 80,-2 50,0 M58,76 L92,108'],
    R: [88, 'M14,100 L14,0 C62,-4 80,10 78,28 C76,48 50,54 14,52 M40,52 L84,100'], S: [84, 'M72,14 C58,-6 18,-4 14,22 C12,44 72,50 76,74 C78,98 30,108 8,84'],
    T: [84, 'M4,2 L80,2 M42,2 L42,100'], U: [94, 'M14,0 L14,66 C14,108 78,108 80,66 L80,0'], V: [88, 'M6,0 L44,100 L82,0'], W: [108, 'M6,0 L28,100 L54,30 L80,100 L102,0'],
    X: [84, 'M8,0 L76,100 M78,0 L6,100'], Y: [84, 'M6,0 L42,50 L78,0 M42,50 L42,100'], Z: [88, 'M10,2 L76,2 L8,98 L80,98'],
    0: [84, 'M42,0 C14,-2 6,28 6,50 C6,76 18,102 42,100 C68,102 78,74 78,50 C78,26 68,-2 42,0'], 1: [58, 'M16,18 L40,0 L40,100'], 2: [84, 'M10,22 C16,-8 72,-8 72,24 C72,48 30,70 8,98 L78,98'],
    3: [82, 'M12,12 C30,-8 72,-4 70,24 C68,42 48,46 34,46 C60,46 78,58 76,76 C74,104 24,106 8,84'], 4: [86, 'M58,100 L58,0 L6,70 L80,70'], 5: [82, 'M70,2 L20,2 L14,46 C30,34 72,36 74,66 C76,100 28,108 8,86'],
    6: [84, 'M66,4 C36,0 10,30 10,66 C10,92 30,102 44,100 C70,100 78,78 74,62 C68,42 30,42 12,62'], 7: [80, 'M8,2 L76,2 L30,100'], 8: [84, 'M44,48 C20,42 14,28 18,16 C26,-4 64,-4 70,16 C74,30 66,44 44,48 C16,54 6,70 12,84 C22,106 68,106 76,84 C80,70 70,54 44,48'],
    9: [84, 'M70,36 C60,58 22,58 14,36 C8,14 28,-2 44,0 C66,0 74,18 74,36 C74,70 52,98 22,98'],
    '.': [26, 'M13,94 L13,98'], ',': [28, 'M15,92 L8,112'], ':': [26, 'M13,36 L13,40 M13,92 L13,96'], '?': [72, 'M10,20 C16,-8 64,-8 64,20 C64,40 36,46 36,72 M36,94 L36,98'], '¿': [72, 'M36,0 L36,4 M36,26 C36,52 8,58 8,78 C8,106 56,106 62,78'],
    "'": [22, 'M11,0 L8,24'], '-': [50, 'M8,54 L42,54'],
  };
  const ACC = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ñ': 'N', 'Ã': 'A', 'Õ': 'O', 'Â': 'A', 'Ê': 'E', 'Ô': 'O', 'À': 'A', 'Ç': 'C' };
  const MARK = {   // portugués: tilde como la Ñ, circunflejo, grave (la aguda al revés) y cedilla bajo la línea de base
    'Ã': cx => ` M${cx - 24},-16 C${cx - 10},-30 ${cx + 8},-8 ${cx + 24},-22`, 'Õ': cx => ` M${cx - 24},-16 C${cx - 10},-30 ${cx + 8},-8 ${cx + 24},-22`,
    'Â': cx => ` M${cx - 18},-14 L${cx},-30 L${cx + 18},-14`, 'Ê': cx => ` M${cx - 18},-14 L${cx},-30 L${cx + 18},-14`, 'Ô': cx => ` M${cx - 18},-14 L${cx},-30 L${cx + 18},-14`,
    'À': cx => ` M${cx + 8},-14 L${cx - 14},-30`, 'Ç': cx => ` M${cx + 2},104 L${cx},116 C${cx + 16},114 ${cx + 18},130 ${cx - 8},132`,
  };
  const gl = ch => {
    if (MARK[ch]) { const b = G[ACC[ch]]; return [b[0], b[1] + MARK[ch](b[0] / 2)]; }
    if (ACC[ch]) { const b = G[ACC[ch]], cx = b[0] / 2; return [b[0], b[1] + (ch === 'Ñ' ? ` M${cx - 24},-16 C${cx - 10},-30 ${cx + 8},-8 ${cx + 24},-22` : ` M${cx - 8},-14 L${cx + 14},-30`)]; }
    return G[ch] || null;
  };
  const SP = 44, LS = 9;
  function measureL(s, size) { let w = 0; for (const ch of String(s)) { const g = gl(ch); w += (g ? g[0] + LS : SP); } return (w - LS) * size / 100; }
  function letters(K, s, x, y, o = {}) {
    // size = altura de mayúscula; y = línea de base
    const { size = 60, col = PAL.ink, p = 1, align = 'center', seed = 2, weight = 0.15, halo = null, jit = 1 } = o;
    s = String(s); const u = size / 100, W0 = measureL(s, size); let cx = align === 'center' ? x - W0 / 2 : align === 'right' ? x - W0 : x;
    let totLen = 0; const items = [];
    [...s].forEach((ch, i) => { const g = gl(ch); if (!g) { cx += SP * u; return; } const h = (a, b = 1) => hash(seed * 13.7 + i * a) * 2 - 1;
      const subs = path(g[1]); let len = 0; for (const q of subs) len += q.pts.length;
      items.push({ cx, subs, len, rot: h(3.1) * 0.022 * jit, dy: h(5.3) * size * 0.022 * jit, sc: 1 + h(7.9) * 0.03 * jit, i }); totLen += len; cx += (g[0] + LS) * u; });
    let budget = totLen * clamp(p); if (budget <= 0) return;
    const nib = size * weight, nx = Math.cos(-0.62) * nib * 0.5, ny = Math.sin(-0.62) * nib * 0.5;
    K.save(); K.lineCap = 'round'; K.lineJoin = 'round';
    const mapP = (it, q) => { const px = q[0] * u, py = (q[1] - 100) * u * it.sc, c = Math.cos(it.rot), sn = Math.sin(it.rot); return [it.cx + px * c - py * sn, y + it.dy + px * sn + py * c]; };
    if (halo) { K.strokeStyle = halo; K.lineWidth = nib * 2.3; let hb = budget; for (const it of items) for (const sb of it.subs) { if (hb <= 1) break; const n = Math.min(sb.pts.length, Math.floor(hb)); hb -= sb.pts.length; K.beginPath(); for (let k = 0; k < n; k++) { const m = mapP(it, sb.pts[k]); k ? K.lineTo(m[0], m[1]) : K.moveTo(m[0], m[1]); } K.stroke(); } }
    K.fillStyle = col; K.strokeStyle = col; K.lineWidth = Math.max(1, nib * 0.34);
    for (const it of items) { for (let si = 0; si < it.subs.length; si++) {
      const pts = it.subs[si].pts; if (budget <= 1) break; const n = Math.min(pts.length - 1, Math.floor(budget)); budget -= pts.length;
      let prev = mapP(it, pts[0]);
      K.beginPath(); K.moveTo(prev[0], prev[1]);
      for (let k = 1; k <= n; k++) { const c = mapP(it, pts[k]); K.lineTo(c[0], c[1]); } K.stroke();
      prev = mapP(it, pts[0]);
      for (let k = 1; k <= n; k++) { const c = mapP(it, pts[k]); K.beginPath(); K.moveTo(prev[0] + nx, prev[1] + ny); K.lineTo(c[0] + nx, c[1] + ny); K.lineTo(c[0] - nx, c[1] - ny); K.lineTo(prev[0] - nx, prev[1] - ny); K.closePath(); K.fill(); prev = c; }
    } }
    K.restore();
  }

  // ── pergamino enrollado para texto grande (cartela). p = desenrollar. Dentro va lo que dibuje `inner`. ──
  function scroll(K, cx, cy, w, h, o = {}) {
    const { p = 1, t = 0, seed = 5, rot = -0.012, inner = null, fill = PAL.light } = o; if (p <= 0) return;
    const hw = Math.max(26, w / 2 * clamp(p)), hh = h / 2, rr0 = Math.min(30, h * 0.14);
    const edge = (x0, x1, y0, sd) => { const n = 24, a = []; for (let i = 0; i <= n; i++) { const u = i / n; a.push([lerp(x0, x1, u), y0 + noise1(u * 9 + sd) * 5 + Math.sin(u * 6.28 + t * 0.9 + sd) * 2]); } return a; };
    K.save(); K.translate(cx, cy); K.rotate(rot);
    const top = edge(-hw, hw, -hh, seed), bot = edge(hw, -hw, hh, seed + 3);
    const tr = () => { K.beginPath(); top.forEach((q, i) => i ? K.lineTo(q[0], q[1]) : K.moveTo(q[0], q[1])); bot.forEach(q => K.lineTo(q[0], q[1])); K.closePath(); };
    K.save(); K.translate(8, 12); K.fillStyle = 'rgba(40,20,5,0.3)'; tr(); K.fill(); K.restore();
    K.fillStyle = fill; tr(); K.fill();
    K.save(); tr(); K.clip();
    const g = K.createLinearGradient(-hw, 0, hw, 0); g.addColorStop(0, 'rgba(120,80,40,0.28)'); g.addColorStop(0.12, 'rgba(120,80,40,0)'); g.addColorStop(0.88, 'rgba(120,80,40,0)'); g.addColorStop(1, 'rgba(120,80,40,0.28)');
    K.fillStyle = g; K.fillRect(-hw, -hh - 10, hw * 2, h + 20);
    if (inner && p > 0.05) { inner(K, hw); }
    K.restore();
    pen(K, top, { w: 3.4, seed, batch: 2 }); pen(K, bot, { w: 3.4, seed: seed + 2, batch: 2 });
    for (const sd of [-1, 1]) {     // los rollos de cada punta
      const X = sd * hw, rw = 26;
      K.fillStyle = PAL.landD; K.beginPath(); K.ellipse(X, 0, rw, hh + 14, 0, 0, TAU); K.fill();
      K.save(); K.beginPath(); K.ellipse(X, 0, rw, hh + 14, 0, 0, TAU); K.clip(); K.strokeStyle = PAL.ink; K.lineWidth = 1.5;
      for (let i = 0; i < 9; i++) { K.beginPath(); K.moveTo(X - rw, -hh - 14 + i * (h + 28) / 8); K.lineTo(X + rw, -hh - 24 + i * (h + 28) / 8); K.stroke(); } K.restore();
      K.beginPath(); K.ellipse(X, 0, rw, hh + 14, 0, 0, TAU); K.strokeStyle = PAL.ink; K.lineWidth = 3.6; K.stroke();
      K.beginPath(); K.ellipse(X, -hh - 8, rw * 0.5, 6, 0, 0, TAU); K.stroke();
    }
    K.restore();
  }
  // una cartela: líneas de texto escritas a pluma en un pergamino
  function cartela(K, lines, cx, cy, o = {}) {
    const { p = 1, write = 1, t = 0, maxW = 860, size = 118, seed = 3, cols = null, lead = 1.2, pad = 56 } = o;
    let s = size; for (const l of lines) s = Math.min(s, size * maxW / measureL(l, size));
    const sizes = lines.map(l => o.fit ? Math.min(size, size * maxW / measureL(l, size)) : s);
    const tw = Math.max(...lines.map((l, i) => measureL(l, sizes[i]))), th = sizes.reduce((a, b) => a + b * lead, 0);
    scroll(K, cx, cy, tw + pad * 2 + 30, th + 62, { p, t, seed, inner: (K) => {
      let y = -th / 2; const len = lines.reduce((a, l) => a + l.length, 0); let acc = 0;
      lines.forEach((l, i) => {
        y += sizes[i] * lead; const q = clamp((write * len - acc) / l.length); acc += l.length;
        letters(K, l, 0, y - sizes[i] * (lead - 1) * 0.5 + 2, { size: sizes[i], col: cols ? cols[i] : PAL.ink, p: q, seed: seed + i * 7, weight: 0.17 });
      });
    } });
  }

  // ── subtítulos: tira de papel rasgado, palabra a palabra, una sola palabra en rojo ──
  function captions(K, t, frases, o = {}) {
    const { y = 1398, size = 54, maxW = 890, hold = 0.35 } = o;
    let cur = null; for (const f of frases) if (t >= WORDS[f[0]].s - 0.03) cur = f;
    if (!cur) return; const i0 = cur[0], i1 = Math.min(cur[1], WORDS.length - 1), em = cur[2];
    if (t > WORDS[i1].e + hold) { const nx = frases[frases.indexOf(cur) + 1]; if (!nx || t < WORDS[nx[0]].s) { if (t > WORDS[i1].e + hold + 0.5) return; } }
    const words = []; for (let i = i0; i <= i1; i++) words.push({ s: WORDS[i].w.toUpperCase().replace(/[,:;.]+$/, ''), i });
    let sz = size; const lay = () => { const rows = [[]]; let x = 0; for (const w of words) { const L = measureL(w.s, sz); if (x + L > maxW && rows[rows.length - 1].length) { rows.push([]); x = 0; } rows[rows.length - 1].push(w); x += L + sz * 0.42; } return rows; };
    let rows = lay(); while ((rows.length > 2) && sz > 40) { sz -= 2; rows = lay(); }
    const rw = rows.map(r => r.reduce((a, w) => a + measureL(w.s, sz), 0) + (r.length - 1) * sz * 0.42), bw = Math.max(...rw) + 70, bh = rows.length * sz * 1.32 + 38, top = y - bh, enter = clamp((t - WORDS[i0].s) / 0.1);
    K.save(); K.translate(540, top + bh / 2); K.rotate((hash(i0) - 0.5) * 0.012); K.translate(-540, -(top + bh / 2));
    const X0 = 540 - bw / 2, X1 = 540 + bw / 2, tear = (x0, y0, x1, y1, sd) => { const a = []; const n = 22; for (let i = 0; i <= n; i++) { const u = i / n; a.push([lerp(x0, x1, u) + noise1(u * 21 + sd) * 3, lerp(y0, y1, u) + noise1(u * 17 + sd + 4) * 4]); } return a; };
    const edge = [...tear(X0, top, X1, top, i0), ...tear(X1, top, X1, top + bh, i0 + 2), ...tear(X1, top + bh, X0, top + bh, i0 + 3), ...tear(X0, top + bh, X0, top, i0 + 4)];
    const trace = () => { K.beginPath(); edge.forEach((q, k) => k ? K.lineTo(q[0], q[1]) : K.moveTo(q[0], q[1])); K.closePath(); };
    K.save(); K.globalAlpha = enter; K.translate(5, 8); K.fillStyle = 'rgba(40,20,5,0.3)'; trace(); K.fill(); K.restore();
    K.globalAlpha = enter; K.fillStyle = PAL.light; trace(); K.fill(); K.lineWidth = 2.4; K.strokeStyle = PAL.ink; K.stroke(); K.globalAlpha = 1;
    if (enter > 0) rows.forEach((r, ri) => { let x = 540 - rw[ri] / 2; const by = top + 19 + (ri + 1) * sz * 1.32 - sz * 0.22;
      for (const w of r) { const L = measureL(w.s, sz), W0 = WORDS[w.i], q = clamp((t - W0.s + 0.04) / Math.max(0.12, Math.min(0.32, W0.e - W0.s)));
        letters(K, w.s, x, by, { size: sz, align: 'left', p: q, seed: w.i + 1, col: (em || []).includes(w.i) ? PAL.red : PAL.ink, weight: 0.17, jit: 0.7 }); x += L + sz * 0.42; } });
    K.restore();
  }

  // cámara por claves: [[t, x, y, z], ...], con el punto (x, y) del mundo sobre la pantalla en (540, fy)
  function track(keys) {
    return t => {
      if (t <= keys[0][0]) return { x: keys[0][1], y: keys[0][2], z: keys[0][3] };
      for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t < b[0]) { const u = E.inOutCubic((t - a[0]) / (b[0] - a[0])); return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)) }; } }
      const l = keys[keys.length - 1]; return { x: l[1], y: l[2], z: l[3] };
    };
  }
  // curva suave por puntos de control (Catmull-Rom), muestreada cada `step` px
  function spline(ctrl, o = {}) {
    const { closed = false, step = 3, wob = 0, seed = 1, wobF = 0.05 } = o, out = [], n = ctrl.length, at = i => closed ? ctrl[(i + n) % n] : ctrl[clamp(i, 0, n - 1)];
    const idx = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(2, Math.round(L / step));
      idx.push(out.length);
      for (let k = 0; k < m; k++) { const u = k / m, u2 = u * u, u3 = u2 * u;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3))); }
    }
    if (!closed) { idx.push(out.length); out.push(ctrl[n - 1].slice()); } else out.push(out[0].slice());
    if (wob) out.forEach((q, i) => { const f = i * step * wobF; q[0] += (noise1(f + seed) + 0.5 * noise1(f * 3.1 + seed + 7) + 0.25 * noise1(f * 8.3 + seed + 3)) * wob; q[1] += (noise1(f + seed + 31) + 0.5 * noise1(f * 3.1 + seed + 37) + 0.25 * noise1(f * 8.3 + seed + 33)) * wob; });
    out.ctrl = idx; return out;
  }
  return { PAL, tx, path, p2d, boil, pen, ink, hatch, paperTex, stainsOn, vignette, blot, flood, letters, measureL, scroll, cartela, captions, track, spline };
})();
