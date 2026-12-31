/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ═══════════════════════ iso_kit.js · format "isometrico" · ISOMETRIC DIORAMA kit (window.IS) ═══════════════════════
// A floating isometric diorama on a pastel gradient: a thick base slab, solid blocks in pastel inks with three-tone shading
// and soft cast shadows, tiny people that walk, vehicles that drive, conveyors that run, flows of dots along floor paths,
// white pin labels. Pieces DROP in (bounce + shadow), GROW from the floor or POP on the words. Cuts spin the diorama on a
// turntable. True orthographic projection with a yaw angle, painter's sort per object. Pure functions of t. Draw on K.
//
// ── LOOK ── background: a soft vertical gradient (lilac → peach; IS.bg(K, t, { night }) blends to deep indigo at night).
//    Inks: IS.pal = { ink '#2b2550', slab '#f6f1ea', mint, peach, lilac, butter, sky, coral (accent), rose, leaf, grey, white }.
//    No outlines, no gradients on objects, no textures. Type: Space Grotesk 700 (captions, labels), the key word EXTRUDED
//    in coral (3D letters, dark side down-right). Labels: white rounded tags on a thin stem with a coloured dot.
//
// ── VIEW ── IS.view({ yaw: 45, s: 92, cx: 540, cy: 1060, tilt: 0.5, zk: 0.82 }) sets the camera for the next draws
//    (world units: 1 unit ≈ one floor tile; x and y on the floor, z up). IS.P(x, y, z) → [sx, sy] scene px.
//    IS.turn(t, S0, S1, o) → { yaw, k, a } turntable TRANSITION: spins in for 0.5 s after S0 and out in the 0.4 s before S1
//    (add .yaw to the view yaw, multiply s by .k, K.globalAlpha by .a). o: { inDur, outDur, deg: 70, first: true (no spin in) }
//
// ── DRAWING (scene space, in draw()) ── IS.begin(K) … add items … IS.end(K). Items are sorted back to front.
//    Floor layer (drawn first, in order): IS.slab(x, y, w, d, o) base plate { thick: 0.7, col, side, grid: true, in }
//      IS.floor(x, y, w, d, col, o) flat rect on the floor (roads, zones, water) { in, z }   IS.path(pts, col, o) thick floor
//      line through [[x, y], ...] { w: 0.18, dash: [a, b] (world units), off (dash phase), p: drawn fraction }
//      IS.flow(pts, t, o) dots / boxes moving along a floor path { n: 6, speed: 1.2 (units/s), col, r: 0.09, box: false }
//    Objects: IS.box(x, y, z, w, d, h, col, o) → o: { in: 0..1, how: 'drop'|'grow'|'pop', roof: 'gable-x'|'gable-y',
//      roofH, grid: { rows, cols, col, faces: ['+x','-y'...], inset, lit: fn(r, c) }, face: (name, quad, K) => {} decal
//      callback, shadow: true }.   IS.cyl(x, y, z, r, h, col, o) (n: 20; tanks, trunks, columns).   IS.cone(x, y, z, r, h, col, o)
//      IS.tree(x, y, o) round tree { s: 1, col, in }.   IS.person(x, y, o) little person { col, t, walk: 0..1 (leg swing),
//      dir: degrees, skin, hair, in, s: 1 }.   IS.vehicle(x, y, o) { kind: 'truck'|'van'|'car'|'robot', dir: 0|90|180|270,
//      col, cargo: col, in, lights }.   IS.house(x, y, o) small house with a gable roof { w, d, h, col, roof, in, door }.
//      IS.stack(x, y, n, o) pile of n parcels { col, s: 0.42 }.   IS.coins(x, y, h, o) stacked coin column of height h.
//    UI layer (drawn last, screen-aligned): IS.label(x, y, z, str, p, o) pin label { col (dot), h: 120 (stem px), size: 40,
//      side: 'up'|'left'|'right' }.   IS.bubble(x, y, z, str, p, o) speech/number bubble.  IS.ring(x, y, z, p, o) ping ring.
//    IS.walk(pts, t, speed, o) → { x, y, dir, moving } position along a floor path (o: { loop: true, t0, wait: [[i, secs]] })
//    IS.inP(t, t0, dur) spring 0..1 for entrances · IS.prog(t, t0, dur, ease) · IS.num(v) number with the reel's separators.
//
// ── CAPTIONS ── IS.captions(K, t) in every scene's top() (screen y 190-430, Space Grotesk ink, emphasised word extruded in
//    coral). PHRASES / captions.emphasize / swaps respected. IS.capStyle = { y, x, size, maxW }, IS.capHide(t).
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const IS = window.IS = {};
  const D = Math.PI / 180, TWO = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const io = x => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const ob = x => { x = cl(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const bounce = x => { x = cl(x); const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };
  IS.ease = { oc, io, ob, bounce };

  const pal = IS.pal = { ink: '#2b2550', slab: '#f6f1ea', slabSide: '#d9cfe8', mint: '#8fdcc0', peach: '#ffbf9e', lilac: '#b7a6ff', butter: '#ffd97a', sky: '#93cdfb', coral: '#ff6f61', rose: '#ff9fb8', leaf: '#6cc58f', grey: '#c9c4d6', white: '#ffffff', road: '#9a93b5', night: '#29235a' };
  const SG = (s, w = 700) => `${w} ${s}px "Space Grotesk", "Fallback", sans-serif`;
  const NU = (s, w = 800) => `${w} ${s}px "Nunito", "Fallback", sans-serif`;
  IS.fonts = { SG, NU };
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__is) { const w = function (k, src) { if (k === '__isfonts') return Promise.all(['700 100px "Space Grotesk"', '500 100px "Space Grotesk"', '800 100px "Nunito"', '900 100px "Nunito"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; w.__is = true; window.loadImg = w; }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__isfonts')) ASSETS.push(['__isfonts', '']);
  } catch (e) { console.warn('iso_kit fonts: ' + e.message); }
  const langNow = () => { try { return String((typeof REEL !== 'undefined' && REEL.language) || 'pt').slice(0, 2); } catch (e) { return 'pt'; } };
  IS.num = (v, dec = 0) => { const s = Math.abs(v).toFixed(dec); const [a, b] = s.split('.'); const en = langNow() === 'en'; return (v < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.') + (b ? (en ? '.' : ',') + b : ''); };
  IS.prog = (t, t0, dur = 0.6, e) => { const x = cl((t - t0) / dur); return e ? e(x) : oc(x); };
  IS.inP = (t, t0, dur = 0.5) => cl((t - t0) / dur);

  // ═════════════ colour ═════════════
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mixC = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${Math.round(lp(A[0], B[0], t))},${Math.round(lp(A[1], B[1], t))},${Math.round(lp(A[2], B[2], t))})`; };
  IS.mix = mixC;
  const CACHE = new Map();
  const shade = (col, b) => { const key = col + '|' + b.toFixed(2); let v = CACHE.get(key); if (!v) { v = b >= 0.8 ? mixC(col, '#ffffff', (b - 0.8) * 1.4) : mixC(col, pal.ink, (0.8 - b) * 0.62); if (CACHE.size > 4000) CACHE.clear(); CACHE.set(key, v); } return v; };
  IS.shade = shade;

  // ═════════════ view ═════════════
  const V = { yaw: 45, s: 92, cx: 540, cy: 1060, tilt: 0.5, zk: 0.82, ca: Math.cos(45 * D), sa: Math.sin(45 * D) };
  IS.view = (o = {}) => { Object.assign(V, { yaw: 45, s: 92, cx: 540, cy: 1060, tilt: 0.5, zk: 0.82 }, o); V.ca = Math.cos(V.yaw * D); V.sa = Math.sin(V.yaw * D); return V; };
  IS.V = V;
  const RX = (x, y) => x * V.ca - y * V.sa, RY = (x, y) => x * V.sa + y * V.ca;
  const P = IS.P = (x, y, z = 0) => [V.cx + RX(x, y) * V.s, V.cy + RY(x, y) * V.s * V.tilt - z * V.s * V.zk];
  const DEP = (x, y, z = 0) => RY(x, y) * V.zk + z * V.tilt * 0.35;
  IS.depth = DEP;
  const LIGHT = [-0.55, 0.42, 0.72];
  const bright = (nx, ny, nz) => { const rx = nx * V.ca - ny * V.sa, ry = nx * V.sa + ny * V.ca; const d = rx * LIGHT[0] + ry * LIGHT[1] + nz * LIGHT[2]; return cl(0.5 + 0.42 * d, 0.2, 1); };
  const facing = (nx, ny, nz) => { const ry = nx * V.sa + ny * V.ca; return ry * V.zk + nz * V.tilt > 1e-4; };
  // shadow direction on the floor (world), away from the light
  const SHX = 0.55, SHY = -0.2;

  IS.turn = (t, S0, S1, o = {}) => {
    const deg = o.deg ?? 70, a = o.first ? 1 : io(cl((t - S0) / (o.inDur || 0.5))), b = io(cl((t - (S1 - (o.outDur || 0.4))) / (o.outDur || 0.4)));
    const yaw = (o.first ? 0 : -(1 - a) * deg) + (o.last ? 0 : b * deg);
    const ain = cl((t - S0) / (o.inDur || 0.5) * 4), aout = 1 - cl((t - (S1 - 0.12)) / 0.12);
    return { yaw, k: (o.first ? 1 : lp(0.72, 1, a)) * (o.last ? 1 : lp(1, 0.72, b)), a: (o.first ? 1 : ain) * (o.last ? 1 : aout) };
  };

  // ═════════════ draw lists ═════════════
  let FL = [], OB = [], UI = [];
  IS.begin = () => { FL = []; OB = []; UI = []; };
  IS.end = c => {
    for (const f of FL) f(c);
    OB.sort((a, b) => a.d - b.d); for (const o of OB) o.f(c);
    for (const f of UI) f(c);
    FL = []; OB = []; UI = [];
  };
  IS.add = (depth, fn) => OB.push({ d: depth, f: fn });
  IS.addFloor = fn => FL.push(fn);
  IS.addUI = fn => UI.push(fn);
  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const fillPoly = (c, pts, col) => { poly(c, pts); c.fillStyle = col; c.fill(); c.strokeStyle = col; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke(); };
  IS.poly = poly; IS.fillPoly = fillPoly;
  const hull = pts => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } up.pop(); lo.pop(); return lo.concat(up); };
  // entrance transform: returns { dz, k (scale about base centre), hk (height factor), a (alpha), sh (shadow factor) }
  const ENT = (p, how) => {
    if (p === undefined || p >= 1) return { dz: 0, k: 1, hk: 1, a: 1, sh: 1 };
    if (p <= 0) return { dz: 0, k: 0, hk: 0, a: 0, sh: 0 };
    if (how === 'grow') return { dz: 0, k: 1, hk: Math.max(0.001, ob(p)), a: cl(p * 6), sh: oc(p) };
    if (how === 'pop') return { dz: 0, k: Math.max(0.001, ob(p)), hk: 1, a: cl(p * 5), sh: oc(p) };
    return { dz: (1 - bounce(p)) * 7, k: 1, hk: 1, a: cl(p * 5), sh: lp(0.25, 1, bounce(p)) };
  };
  IS.ENT = ENT;

  // ═════════════ meshes ═════════════
  // faces: [{ pts: [[x,y,z]...], n: [nx,ny,nz], col, name }]; drawn back to front, culled, shaded
  const drawFaces = (c, faces, o = {}) => {
    const vis = [];
    for (const f of faces) { if (!o.noCull && !facing(f.n[0], f.n[1], f.n[2])) continue; let d = 0; for (const q of f.pts) d += DEP(q[0], q[1], q[2]); vis.push([d / f.pts.length, f]); }
    vis.sort((a, b) => a[0] - b[0]);
    for (const [, f] of vis) {
      const pp = f.pts.map(q => P(q[0], q[1], q[2])); const b = f.flat ?? bright(f.n[0], f.n[1], f.n[2]);
      fillPoly(c, pp, shade(f.col, b));
      if (f.deco) f.deco(pp, c, f);
    }
  };
  IS.drawFaces = drawFaces;
  const boxFaces = (x, y, z, w, d, h, col, o = {}) => {
    const X0 = x, X1 = x + w, Y0 = y, Y1 = y + d, Z0 = z, Z1 = z + h, F = [];
    const cTop = o.top || col;
    F.push({ name: 'top', n: [0, 0, 1], col: cTop, pts: [[X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1]] });
    F.push({ name: '+x', n: [1, 0, 0], col, pts: [[X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X1, Y0, Z1]] });
    F.push({ name: '-x', n: [-1, 0, 0], col, pts: [[X0, Y1, Z0], [X0, Y0, Z0], [X0, Y0, Z1], [X0, Y1, Z1]] });
    F.push({ name: '+y', n: [0, 1, 0], col, pts: [[X1, Y1, Z0], [X0, Y1, Z0], [X0, Y1, Z1], [X1, Y1, Z1]] });
    F.push({ name: '-y', n: [0, -1, 0], col, pts: [[X0, Y0, Z0], [X1, Y0, Z0], [X1, Y0, Z1], [X0, Y0, Z1]] });
    return F;
  };
  IS.boxFaces = boxFaces;
  // bilinear point on a projected quad (a b c d = bottom-left, bottom-right, top-right, top-left)
  const QP = (q, u, v) => { const a = q[0], b = q[1], c2 = q[2], d = q[3]; const x0 = lp(a[0], b[0], u), y0 = lp(a[1], b[1], u), x1 = lp(d[0], c2[0], u), y1 = lp(d[1], c2[1], u); return [lp(x0, x1, v), lp(y0, y1, v)]; };
  IS.QP = QP;
  const subQuad = (q, u0, v0, u1, v1) => [QP(q, u0, v0), QP(q, u1, v0), QP(q, u1, v1), QP(q, u0, v1)];
  IS.subQuad = subQuad;
  const shadowPoly = (x, y, w, d, h, z0, k = 1) => { const L = h * k; const base = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]; const pts = []; for (const [a, b] of base) { pts.push(P(a, b, z0)); pts.push(P(a + SHX * L, b + SHY * L, z0)); } return hull(pts); };

  IS.box = (x, y, z, w, d, h, col, o = {}) => {
    const E = ENT(o.in, o.how); if (E.a <= 0) return;
    const cx = x + w / 2, cy = y + d / 2; const W = w * E.k, Dd = d * E.k, H = h * E.hk * E.k, X = cx - W / 2, Y = cy - Dd / 2, Z = z + E.dz;
    if (o.shadow !== false && z <= 0.01) FL.push(c => { c.save(); c.globalAlpha = 0.16 * E.sh * E.a; c.fillStyle = pal.ink; poly(c, shadowPoly(X, Y, W, Dd, H + (o.roof ? (o.roofH ?? 0.6) : 0), 0, 0.55)); c.fill(); c.restore(); });
    IS.add(DEP(cx, cy, z + h / 2) + (o.dd || 0), c => {
      c.save(); c.globalAlpha *= E.a;
      const F = boxFaces(X, Y, Z, W, Dd, H, col, o);
      if (o.roof) { F.shift(); roofFaces(F, X, Y, Z + H, W, Dd, (o.roofH ?? 0.6) * E.hk * E.k, o.roofCol || pal.coral, o.roof); }
      if (o.grid) for (const f of F) if (f.name !== 'top' && (!o.grid.faces || o.grid.faces.includes(f.name))) f.deco = (pp, cc) => gridDeco(cc, pp, o.grid, f);
      if (o.face) for (const f of F) { const prev = f.deco; f.deco = (pp, cc) => { if (prev) prev(pp, cc); o.face(f.name, pp, cc); }; }
      drawFaces(c, F);
      c.restore();
    });
  };
  const roofFaces = (F, x, y, z, w, d, rh, col, kind) => {
    if (kind === 'gable-x') { // ridge along x
      const ym = y + d / 2, nl = Math.hypot(d / 2, rh);
      F.push({ name: 'r1', n: [0, -rh / nl, (d / 2) / nl], col, pts: [[x, y, z], [x + w, y, z], [x + w, ym, z + rh], [x, ym, z + rh]] });
      F.push({ name: 'r2', n: [0, rh / nl, (d / 2) / nl], col, pts: [[x + w, y + d, z], [x, y + d, z], [x, ym, z + rh], [x + w, ym, z + rh]] });
      F.push({ name: 'g1', n: [-1, 0, 0], col: F[0].col, pts: [[x, y + d, z], [x, y, z], [x, ym, z + rh]] });
      F.push({ name: 'g2', n: [1, 0, 0], col: F[0].col, pts: [[x + w, y, z], [x + w, y + d, z], [x + w, ym, z + rh]] });
    } else {
      const xm = x + w / 2, nl = Math.hypot(w / 2, rh);
      F.push({ name: 'r1', n: [-rh / nl, 0, (w / 2) / nl], col, pts: [[x, y + d, z], [x, y, z], [xm, y, z + rh], [xm, y + d, z + rh]] });
      F.push({ name: 'r2', n: [rh / nl, 0, (w / 2) / nl], col, pts: [[x + w, y, z], [x + w, y + d, z], [xm, y + d, z + rh], [xm, y, z + rh]] });
      F.push({ name: 'g1', n: [0, -1, 0], col: F[0].col, pts: [[x, y, z], [x + w, y, z], [xm, y, z + rh]] });
      F.push({ name: 'g2', n: [0, 1, 0], col: F[0].col, pts: [[x + w, y + d, z], [x, y + d, z], [xm, y + d, z + rh]] });
    }
  };
  const gridDeco = (c, pp, g, f) => {
    if (pp.length !== 4) return; const R = g.rows || 2, C = g.cols || 3, ins = g.inset ?? 0.18;
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) {
      const u0 = (k + ins) / C, u1 = (k + 1 - ins) / C, v0 = (r + ins) / R, v1 = (r + 1 - ins) / R;
      const lit = g.lit ? g.lit(r, k, f.name) : 0; const base = typeof g.col === 'function' ? g.col(r, k, f.name) : (g.col || pal.sky);
      fillPoly(c, subQuad(pp, u0, v0 * (g.v1 ?? 1), u1, v1 * (g.v1 ?? 1)), lit ? mixC(pal.butter, '#ffffff', 0.2 * lit) : shade(base, bright(f.n[0], f.n[1], f.n[2])));
    }
  };
  IS.cyl = (x, y, z, r, h, col, o = {}) => {
    const E = ENT(o.in, o.how); if (E.a <= 0) return; const n = o.n || 20, R = r * E.k, H = h * E.hk * E.k, Z = z + E.dz;
    if (o.shadow !== false && z <= 0.01) FL.push(c => { c.save(); c.globalAlpha = 0.16 * E.sh * E.a; c.fillStyle = pal.ink; const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TWO; pts.push(P(x + Math.cos(a) * R, y + Math.sin(a) * R, 0)); pts.push(P(x + Math.cos(a) * R + SHX * H * 0.55, y + Math.sin(a) * R + SHY * H * 0.55, 0)); } poly(c, hull(pts)); c.fill(); c.restore(); });
    IS.add(DEP(x, y, z + h / 2) + (o.dd || 0), c => {
      c.save(); c.globalAlpha *= E.a; const F = [];
      for (let i = 0; i < n; i++) { const a0 = i / n * TWO, a1 = (i + 1) / n * TWO, am = (a0 + a1) / 2; F.push({ n: [Math.cos(am), Math.sin(am), 0], col, pts: [[x + Math.cos(a0) * R, y + Math.sin(a0) * R, Z], [x + Math.cos(a1) * R, y + Math.sin(a1) * R, Z], [x + Math.cos(a1) * R, y + Math.sin(a1) * R, Z + H], [x + Math.cos(a0) * R, y + Math.sin(a0) * R, Z + H]] }); }
      const top = []; for (let i = 0; i < n; i++) { const a = i / n * TWO; top.push([x + Math.cos(a) * R, y + Math.sin(a) * R, Z + H]); }
      drawFaces(c, F); fillPoly(c, top.map(q => P(q[0], q[1], q[2])), shade(o.top || col, bright(0, 0, 1)));
      if (o.bands) for (const bz of o.bands) { c.strokeStyle = shade(col, 0.45); c.lineWidth = Math.max(2, V.s * 0.03); c.beginPath(); for (let i = 0; i <= 24; i++) { const a = lp(-40, 140, i / 24) * D + (V.yaw - 45) * -D; const q = P(x + Math.cos(a) * R, y + Math.sin(a) * R, Z + H * bz); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); }
      c.restore();
    });
  };
  IS.cone = (x, y, z, r, h, col, o = {}) => {
    const E = ENT(o.in, o.how); if (E.a <= 0) return; const n = o.n || 18, R = r * E.k, H = h * E.hk * E.k, Z = z + E.dz;
    IS.add(DEP(x, y, z + h / 3) + (o.dd || 0), c => {
      c.save(); c.globalAlpha *= E.a; const F = [], sl = Math.hypot(R, H);
      for (let i = 0; i < n; i++) { const a0 = i / n * TWO, a1 = (i + 1) / n * TWO, am = (a0 + a1) / 2; F.push({ n: [Math.cos(am) * H / sl, Math.sin(am) * H / sl, R / sl], col, pts: [[x + Math.cos(a0) * R, y + Math.sin(a0) * R, Z], [x + Math.cos(a1) * R, y + Math.sin(a1) * R, Z], [x, y, Z + H]] }); }
      drawFaces(c, F); c.restore();
    });
  };
  // sphere-ish ball (screen circle with a lit cap), used for tree crowns and heads
  const ball = (c, x, y, z, r, col) => { const p = P(x, y, z), R = r * V.s * 0.95; c.fillStyle = shade(col, 0.62); c.beginPath(); c.arc(p[0], p[1], R, 0, TWO); c.fill(); c.fillStyle = shade(col, 0.86); c.beginPath(); c.arc(p[0] - R * 0.22, p[1] - R * 0.24, R * 0.74, 0, TWO); c.fill(); c.fillStyle = shade(col, 1); c.beginPath(); c.arc(p[0] - R * 0.36, p[1] - R * 0.4, R * 0.3, 0, TWO); c.fill(); };
  IS.ball = (x, y, z, r, col, o = {}) => { const E = ENT(o.in, o.how || 'pop'); if (E.a <= 0) return; IS.add(DEP(x, y, z) + (o.dd || 0), c => { c.save(); c.globalAlpha *= E.a; ball(c, x, y, z + E.dz, r * E.k, col); c.restore(); }); };
  IS.tree = (x, y, o = {}) => {
    const s = o.s || 1, E = ENT(o.in, o.how || 'pop'); if (E.a <= 0) return; const k = E.k * s;
    FL.push(c => { c.save(); c.globalAlpha = 0.14 * E.sh; c.fillStyle = pal.ink; const p = P(x + 0.35 * k, y - 0.12 * k, 0); c.beginPath(); c.ellipse(p[0], p[1], 0.42 * k * V.s, 0.2 * k * V.s, 0, 0, TWO); c.fill(); c.restore(); });
    IS.add(DEP(x, y, 0.5 * s), c => {
      c.save(); c.globalAlpha *= E.a;
      const b = P(x, y, E.dz), tp = P(x, y, 0.5 * k + E.dz); c.strokeStyle = shade('#a07a5c', 0.7); c.lineWidth = 0.1 * V.s * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(tp[0], tp[1]); c.stroke();
      ball(c, x, y, 0.85 * k + E.dz, 0.38 * k, o.col || pal.leaf); c.restore();
    });
  };

  // ═════════════ floor layer ═════════════
  IS.slab = (x, y, w, d, o = {}) => {
    const E = ENT(o.in, o.how || 'pop'); if (E.a <= 0) return; const th = (o.thick ?? 0.7), cx = x + w / 2, cy = y + d / 2, W = w * E.k, Dd = d * E.k, X = cx - W / 2, Y = cy - Dd / 2;
    FL.push(c => {
      c.save(); c.globalAlpha *= E.a;
      // soft drop shadow under the slab
      if (o.shadow !== false) { const sp = P(cx, cy, -th - 1.2), rx = (W + Dd) * 0.44 * V.s, ry = (W + Dd) * 0.11 * V.s; c.save(); c.translate(sp[0], sp[1] + V.s * 0.5); c.scale(1, ry / rx); const sg = c.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx); sg.addColorStop(0, 'rgba(43,37,80,0.16)'); sg.addColorStop(0.6, 'rgba(43,37,80,0.07)'); sg.addColorStop(1, 'rgba(43,37,80,0)'); c.fillStyle = sg; c.beginPath(); c.arc(0, 0, rx, 0, TWO); c.fill(); c.restore(); }
      const F = boxFaces(X, Y, -th, W, Dd, th, o.side || pal.slabSide, { top: o.col || pal.slab });
      F[0].flat = 0.96; drawFaces(c, F);
      if (o.grid !== false) { c.strokeStyle = 'rgba(43,37,80,0.07)'; c.lineWidth = 1.5; for (let i = 1; i < w; i++) { const a = P(X + i * E.k, Y, 0), b = P(X + i * E.k, Y + Dd, 0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } for (let j = 1; j < d; j++) { const a = P(X, Y + j * E.k, 0), b = P(X + W, Y + j * E.k, 0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
      c.restore();
    });
  };
  IS.floor = (x, y, w, d, col, o = {}) => {
    const p = o.in === undefined ? 1 : oc(o.in); if (p <= 0) return; const z = o.z || 0.005;
    const W = o.from === 'x' ? w * p : w, Dd = o.from === 'y' ? d * p : d;
    FL.push(c => { c.save(); fillPoly(c, [P(x, y, z), P(x + W, y, z), P(x + W, y + Dd, z), P(x, y + Dd, z)], o.flat ? col : shade(col, 0.95)); if (o.deco) o.deco(c, [P(x, y, z), P(x + W, y, z), P(x + W, y + Dd, z), P(x, y + Dd, z)]); c.restore(); });
  };
  const pathLen = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  const pathAt = (pts, s) => { for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (s <= l || i === pts.length - 1) { const u = l ? cl(s / l) : 0; return { x: lp(pts[i - 1][0], pts[i][0], u), y: lp(pts[i - 1][1], pts[i][1], u), dir: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) / D, i }; } s -= l; } return { x: pts[0][0], y: pts[0][1], dir: 0, i: 0 }; };
  IS.pathLen = pathLen; IS.pathAt = pathAt;
  IS.path = (pts, col, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const z = o.z || 0.01, L = pathLen(pts), w = (o.w || 0.18) * V.s;
    FL.push(c => {
      c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = o.cap || 'round'; c.lineJoin = 'round';
      if (o.dash) { c.setLineDash(o.dash.map(v => v * V.s)); c.lineDashOffset = -(o.off || 0) * V.s; }
      c.beginPath(); const N = Math.max(2, Math.ceil(L * p * 6)); for (let i = 0; i <= N; i++) { const q = pathAt(pts, L * p * i / N); const s = P(q.x, q.y, z); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); } c.stroke(); c.restore();
    });
  };
  IS.flow = (pts, t, o = {}) => {
    const L = pathLen(pts), n = o.n || 6, sp = o.speed || 1.2, a = o.a ?? 1; if (a <= 0) return;
    for (let k = 0; k < n; k++) {
      const s = ((t * sp + k * L / n) % L + L) % L, q = pathAt(pts, s), fade = cl(s / 0.4) * cl((L - s) / 0.4);
      if (o.box) IS.box(q.x - 0.16, q.y - 0.16, o.z || 0, 0.32, 0.32, 0.26, o.col || pal.peach, { shadow: false, in: 1 });
      else FL.push(c => { const p = P(q.x, q.y, (o.z || 0) + 0.02); c.save(); c.globalAlpha = a * fade; c.fillStyle = o.col || pal.coral; c.beginPath(); c.ellipse(p[0], p[1], (o.r || 0.09) * V.s, (o.r || 0.09) * V.s * V.tilt * 1.1, 0, 0, TWO); c.fill(); c.restore(); });
    }
  };
  IS.walk = (pts, t, speed = 0.9, o = {}) => {
    const L = pathLen(pts); let s = Math.max(0, (t - (o.t0 || 0)) * speed); const moving = o.loop === false ? s < L : true;
    if (o.loop === false) s = Math.min(s, L); else s = ((s % L) + L) % L;
    const q = pathAt(pts, s); return { x: q.x, y: q.y, dir: q.dir, moving, s, L };
  };

  // ═════════════ characters & props ═════════════
  const SKINS = ['#f3c9a8', '#d9a07a', '#a8714f', '#f0d2b8', '#7c5236'];
  IS.person = (x, y, o = {}) => {
    const E = ENT(o.in, o.how || 'pop'); if (E.a <= 0) return; const s = (o.s || 1) * E.k, t = o.t || 0, wk = o.walk ?? 0;
    FL.push(c => { const p = P(x, y, 0); c.save(); c.globalAlpha = 0.18 * E.sh; c.fillStyle = pal.ink; c.beginPath(); c.ellipse(p[0] + 0.06 * V.s, p[1], 0.17 * s * V.s, 0.08 * s * V.s, 0, 0, TWO); c.fill(); c.restore(); });
    IS.add(DEP(x, y, 0.4) + (o.dd || 0), c => {
      c.save(); c.globalAlpha *= E.a; const u = V.s * s, b = P(x, y, E.dz), sw = Math.sin(t * 9 + (o.ph || 0)) * wk, bob = Math.abs(Math.cos(t * 9 + (o.ph || 0))) * wk * 0.03 * u;
      const hipY = b[1] - 0.36 * u - bob; c.strokeStyle = o.legs || pal.ink; c.lineWidth = 0.075 * u; c.lineCap = 'round';
      c.beginPath(); c.moveTo(b[0] - 0.05 * u, hipY); c.lineTo(b[0] - 0.05 * u + sw * 0.09 * u, b[1] - 0.02 * u); c.moveTo(b[0] + 0.05 * u, hipY); c.lineTo(b[0] + 0.05 * u - sw * 0.09 * u, b[1] - 0.02 * u); c.stroke();
      const bw = 0.27 * u, bh = 0.38 * u, by = hipY - bh + 0.04 * u; c.fillStyle = shade(o.col || pal.coral, 0.8); rr(c, b[0] - bw / 2, by, bw, bh, bw * 0.42); c.fill();
      c.fillStyle = shade(o.col || pal.coral, 0.95); rr(c, b[0] - bw / 2, by, bw * 0.55, bh, bw * 0.42); c.fill();
      if (o.carry) { c.fillStyle = shade(o.carry, 0.85); c.fillRect(b[0] - 0.13 * u, by + bh * 0.3, 0.26 * u, 0.2 * u); c.fillStyle = shade(o.carry, 1); c.fillRect(b[0] - 0.13 * u, by + bh * 0.3, 0.26 * u, 0.06 * u); }
      const hr = 0.12 * u, hy = by - hr * 0.9; c.fillStyle = o.skin || SKINS[(o.id || 0) % SKINS.length]; c.beginPath(); c.arc(b[0], hy, hr, 0, TWO); c.fill();
      c.fillStyle = o.hair || pal.ink; c.beginPath(); c.arc(b[0], hy - hr * 0.15, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95); c.fill();
      if (o.cap) { c.fillStyle = o.cap; c.beginPath(); c.arc(b[0], hy - hr * 0.2, hr * 1.06, Math.PI, TWO); c.fill(); c.fillRect(b[0], hy - hr * 0.32, hr * 1.25, hr * 0.28); }
      c.restore();
    });
  };
  const rr = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  IS.rr = rr;
  // vehicle: built along +x then rotated by dir (0/90/180/270) around its centre (x, y)
  IS.vehicle = (x, y, o = {}) => {
    const E = ENT(o.in, o.how || 'drop'); if (E.a <= 0) return; const kind = o.kind || 'van', dir = (((o.dir || 0) % 360) + 360) % 360;
    const spec = { truck: [[-1.3, -0.42, 0.18, 1.85, 0.84, 0.95, 'cargo'], [0.62, -0.42, 0.18, 0.7, 0.84, 0.62, 'cab'], [0.62, -0.42, 0.8, 0.36, 0.84, 0.18, 'cab']],
      van: [[-0.75, -0.36, 0.16, 1.15, 0.72, 0.62, 'body'], [0.4, -0.36, 0.16, 0.42, 0.72, 0.4, 'cab']],
      car: [[-0.6, -0.32, 0.14, 1.2, 0.64, 0.3, 'body'], [-0.32, -0.3, 0.44, 0.6, 0.6, 0.24, 'cab']],
      robot: [[-0.34, -0.34, 0.06, 0.68, 0.68, 0.2, 'body']] }[kind];
    const wheels = { truck: [-0.95, 0, 0.85], van: [-0.45, 0.48], car: [-0.35, 0.35], robot: [] }[kind];
    const rot = (px, py) => { const a = dir * D, c0 = Math.cos(a), s0 = Math.sin(a); return [x + px * c0 - py * s0, y + px * s0 + py * c0]; };
    const k = E.k, dz = E.dz, len = kind === 'truck' ? 2.6 : kind === 'van' ? 1.6 : kind === 'car' ? 1.2 : 0.7, wid = kind === 'truck' ? 0.84 : 0.72;
    FL.push(c => { c.save(); c.globalAlpha = 0.17 * E.sh; c.fillStyle = pal.ink; const pts = []; for (const [px, py] of [[-len / 2 - 0.1, -wid / 2], [len / 2, -wid / 2], [len / 2, wid / 2], [-len / 2 - 0.1, wid / 2]]) { const q = rot(px * k, py * k); pts.push(P(q[0], q[1], 0)); pts.push(P(q[0] + SHX * 0.5, q[1] + SHY * 0.5, 0)); } poly(c, hull(pts)); c.fill(); c.restore(); });
    IS.add(DEP(x, y, 0.4) + (o.dd || 0), c => {
      c.save(); c.globalAlpha *= E.a; const F = [];
      // wheels: dark discs on the floor line, drawn first
      for (const wx of wheels) for (const sy of [-1, 1]) { const q = rot(wx * k, sy * (wid / 2 + 0.01) * k), p = P(q[0], q[1], 0.15 * k + dz); c.fillStyle = '#3b3560'; c.beginPath(); c.ellipse(p[0], p[1], 0.15 * k * V.s, 0.13 * k * V.s, 0, 0, TWO); c.fill(); }
      for (const [bx, by, bz, bw, bd, bh, part] of spec) {
        const corners = [[bx, by], [bx + bw, by], [bx + bw, by + bd], [bx, by + bd]].map(([px, py]) => rot(px * k, py * k));
        const xs = corners.map(q => q[0]), ys = corners.map(q => q[1]); const X0 = Math.min(...xs), Y0 = Math.min(...ys);
        const col = part === 'cargo' ? (o.cargo || pal.white) : part === 'cab' && kind !== 'robot' ? (o.col || pal.coral) : (o.col || pal.coral);
        const fs = boxFaces(X0, Y0, bz * k + dz, Math.max(...xs) - X0, Math.max(...ys) - Y0, bh * k, col);
        if (part === 'cab' && kind !== 'car') { const front = dir === 0 ? '+x' : dir === 90 ? '+y' : dir === 180 ? '-x' : '-y'; for (const f of fs) if (f.name === front || f.name === 'top') { if (f.name === front) f.deco = (pp, cc) => fillPoly(cc, subQuad(pp, 0.12, 0.45, 0.88, 0.9), '#cfe6ff'); } }
        if (part === 'cab' && kind === 'car') for (const f of fs) if (f.name !== 'top') f.deco = (pp, cc) => fillPoly(cc, subQuad(pp, 0.1, 0.2, 0.9, 0.85), '#cfe6ff');
        if (part === 'cargo' && o.stripe) for (const f of fs) if (f.name !== 'top') f.deco = (pp, cc) => fillPoly(cc, subQuad(pp, 0, 0.12, 1, 0.3), o.stripe);
        if (kind === 'robot') for (const f of fs) if (f.name === 'top') f.deco = (pp, cc) => { const m = QP(pp, 0.5, 0.5); cc.fillStyle = o.lights || pal.mint; cc.beginPath(); cc.arc(m[0], m[1], 0.07 * V.s, 0, TWO); cc.fill(); };
        F.push(...fs);
      }
      drawFaces(c, F);
      if (o.lights) for (const sy of [-1, 1]) { if (kind === 'robot') break; const q = rot((len / 2 - 0.02) * k, sy * 0.24 * k), p = P(q[0], q[1], 0.35 * k + dz); c.fillStyle = o.lights; c.globalAlpha *= 0.9; c.beginPath(); c.arc(p[0], p[1], 0.06 * V.s, 0, TWO); c.fill(); }
      c.restore();
    });
  };
  IS.house = (x, y, o = {}) => {
    const w = o.w || 1.3, d = o.d || 1.2, h = o.h || 0.9;
    IS.box(x, y, 0, w, d, h, o.col || pal.peach, { in: o.in, how: o.how || 'drop', roof: o.ridge || 'gable-x', roofH: o.roofH || 0.62, roofCol: o.roof || pal.coral, dd: o.dd,
      face: (name, q, c) => { if (name === (o.doorFace || '-y') || name === (o.doorFace2 || '-x')) { fillPoly(c, subQuad(q, 0.38, 0, 0.62, 0.62), name === (o.doorFace || '-y') ? shade(o.door || pal.ink, 0.75) : shade(pal.sky, 0.8)); } if (name === (o.winFace || '+x') || name === '-x') fillPoly(c, subQuad(q, 0.2, 0.42, 0.45, 0.78), o.lit ? mixC(pal.butter, '#ffffff', 0.2) : shade(pal.sky, 0.85)); } });
  };
  IS.stack = (x, y, n, o = {}) => { const s = o.s || 0.42, col = o.col || pal.peach; for (let i = 0; i < n; i++) { const r = i % 3, l = Math.floor(i / 3); const dx = (r === 1 ? s * 1.05 : r === 2 ? s * 0.5 : 0), dy = (r === 2 ? s * 1.05 : 0); IS.box(x + dx, y + dy, l * s * 0.8, s, s, s * 0.8, col, { in: o.in ? o.in(i) : 1, how: 'drop', shadow: l === 0, dd: l * 0.01, face: (nm, q, c) => { if (nm === 'top') { c.strokeStyle = shade('#c68f6a', 0.85); c.lineWidth = 0.05 * V.s; const a = QP(q, 0.5, 0), b = QP(q, 0.5, 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } } }); } };
  IS.coins = (x, y, h, o = {}) => { if (h <= 0.01) return; IS.cyl(x, y, 0, o.r || 0.42, h, o.col || pal.butter, { n: 22, top: mixC(o.col || pal.butter, '#ffffff', 0.25), bands: Array.from({ length: Math.max(0, Math.floor(h / 0.16)) }, (_, i) => (i + 1) * 0.16 / h).filter(v => v < 0.98), shadow: o.shadow }); };

  // ═════════════ UI layer ═════════════
  IS.label = (x, y, z, str, p = 1, o = {}) => {
    if (p <= 0) return;
    UI.push(c => {
      const a = P(x, y, z), h = o.h ?? 120, side = o.side || 'up', k = ob(cl(p * 1.4)), size = o.size || 40;
      c.save(); c.font = SG(size, 700); const tw = c.measureText(str).width, pw = tw + size * 1.25 + (o.dot === false ? -size * 0.5 : 0), ph = size * 1.6;
      let ex = a[0], ey = a[1] - h * oc(p); if (side === 'left') { ex = a[0] - h * oc(p); ey = a[1] - h * 0.35 * oc(p); } if (side === 'right') { ex = a[0] + h * oc(p); ey = a[1] - h * 0.35 * oc(p); }
      c.strokeStyle = pal.ink; c.globalAlpha *= 0.55; c.lineWidth = 2.5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(ex, ey); c.stroke(); c.globalAlpha /= 0.55;
      c.fillStyle = pal.ink; c.beginPath(); c.arc(a[0], a[1], 6, 0, TWO); c.fill();
      let bx = side === 'left' ? ex - pw : side === 'right' ? ex : ex - pw / 2, by = side === 'up' ? ey - ph : ey - ph / 2;
      if (o.align === 'left' && side === 'up') bx = ex - size * 0.6; if (o.align === 'right' && side === 'up') bx = ex - pw + size * 0.6;
      c.translate(bx + pw / 2, by + ph / 2); c.scale(k, k); c.translate(-(bx + pw / 2), -(by + ph / 2));
      c.fillStyle = 'rgba(43,37,80,0.16)'; rr(c, bx + 4, by + 7, pw, ph, ph / 2); c.fill();
      c.fillStyle = o.bg || pal.white; rr(c, bx, by, pw, ph, ph / 2); c.fill();
      if (o.dot !== false) { c.fillStyle = o.col || pal.coral; c.beginPath(); c.arc(bx + size * 0.62, by + ph / 2, size * 0.2, 0, TWO); c.fill(); }
      c.fillStyle = o.ink || pal.ink; c.textBaseline = 'middle'; c.fillText(str, bx + (o.dot === false ? size * 0.62 : size * 1.0), by + ph / 2 + size * 0.04);
      c.restore();
    });
  };
  IS.bubble = (x, y, z, str, p = 1, o = {}) => {
    if (p <= 0) return;
    UI.push(c => {
      const a = P(x, y, z), k = ob(cl(p * 1.3)), size = o.size || 64; c.save(); c.font = SG(size, 700); const tw = c.measureText(str).width, pw = tw + size * 0.9, ph = size * 1.38, bx = a[0] - pw / 2, by = a[1] - ph - size * 0.5;
      c.translate(a[0], a[1]); c.scale(k, k); c.translate(-a[0], -a[1]);
      c.fillStyle = shade(o.col || pal.coral, 0.6); rr(c, bx + 6, by + 8, pw, ph, size * 0.36); c.fill();
      c.fillStyle = o.col || pal.coral; rr(c, bx, by, pw, ph, size * 0.36); c.fill(); c.beginPath(); c.moveTo(a[0] - size * 0.22, by + ph - 1); c.lineTo(a[0], a[1] - size * 0.12); c.lineTo(a[0] + size * 0.22, by + ph - 1); c.fill();
      c.fillStyle = o.ink || pal.white; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, a[0], by + ph / 2 + size * 0.04); c.restore();
    });
  };
  IS.ring = (x, y, z, p, o = {}) => { if (p <= 0 || p >= 1) return; UI.push(c => { const a = P(x, y, z), R = (o.r || 1) * V.s * oc(p); c.save(); c.globalAlpha = (1 - p) * 0.9; c.strokeStyle = o.col || pal.coral; c.lineWidth = 5; c.beginPath(); c.ellipse(a[0], a[1], R, R * V.tilt, 0, 0, TWO); c.stroke(); c.restore(); }); };

  // ═════════════ background ═════════════
  IS.bg = (c, t, o = {}) => {
    const n = cl(o.night || 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, mixC(o.top || '#e6defc', '#1f1a4a', n)); g.addColorStop(0.55, mixC(o.mid || '#f6e6f2', '#2f2766', n)); g.addColorStop(1, mixC(o.bot || '#ffe3d1', '#463a7d', n));
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const r = c.createRadialGradient(540, 1150, 60, 540, 1150, 760); r.addColorStop(0, `rgba(255,255,255,${0.42 * (1 - n * 0.7)})`); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 1080, 1920);
    if (n > 0.02) { c.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) { const sx = (i * 257.3) % 1080, sy = 470 + ((i * 131.7) % 700), tw = 0.5 + 0.5 * Math.sin(t * 2 + i); c.globalAlpha = n * 0.55 * tw; c.fillRect(sx, sy, 3, 3); } c.globalAlpha = n; c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(860, 560, 46, 0, TWO); c.fill(); c.fillStyle = mixC('#2f2766', '#2f2766', 0); c.beginPath(); c.arc(842, 548, 40, 0, TWO); c.fill(); }
    c.restore();
  };

  // ═════════════ captions ═════════════
  const CAPS = IS.capStyle = IS.capStyle || { y: 190, x: 80, size: 76, maxW: 920, lead: 0.12 };
  IS.capHide = IS.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/[—–]+$/, ''); };
  const mc = document.createElement('canvas').getContext('2d');
  const wordW = (w, size, em) => { mc.font = SG(em ? size * 1.12 : size, 700); return mc.measureText(w).width + (em ? size * 0.12 : 0); };
  let CL = null;
  function capLayout() {
    if (CL) return CL; CL = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW; const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { CL.push(null); continue; } const em = new Set(ph.em || []); let lines, ws, sp;
      for (let k = 0; k < 6; k++) { ws = idx.map(i => wordW(capWord(i, ph), size, em.has(i))); sp = size * 0.26; lines = [[]]; let lw = 0; idx.forEach((i, j) => { const add = (lines[lines.length - 1].length ? sp : 0) + ws[j]; if (lw + add > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(j); lw += (lines[lines.length - 1].length > 1 ? sp : 0) + ws[j]; }); if (lines.length <= 3) break; size = Math.round(size * 0.9); }
      CL.push({ ph, idx, ws, lines, size, sp, em });
    }
    return CL;
  }
  IS.extrude = (c, str, x, y, size, col, o = {}) => {
    const dep = o.depth ?? Math.round(size * 0.1); c.save(); c.font = SG(size, 700); c.textBaseline = 'alphabetic';
    c.fillStyle = shade(col, 0.42); for (let i = dep; i >= 1; i--) c.fillText(str, x + i * 0.75, y + i * 0.9);
    c.fillStyle = col; c.fillText(str, x, y); c.restore();
  };
  IS.captions = (c, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || IS.capHide(t)) return;
    const L = capLayout(); let k = -1; const lead = CAPS.lead ?? 0.12;
    for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - lead) && t < it.ph.end + 0.05) k = i; }
    if (k < 0) return; const it = L[k], size = it.size, lh = size * 1.2, x0 = o.x ?? CAPS.x, y0 = o.y ?? CAPS.y, ink = o.ink || pal.ink;
    const tIn = Math.max(0, WORDS[it.idx[0]].s - lead), exitP = cl((t - (it.ph.end - 0.08)) / 0.1);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= 1 - exitP;
    it.lines.forEach((Lk, li) => {
      let xx = x0; const by = y0 + lh * li + size * 0.86;
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(tIn, WORDS[wi_].s - lead), u = cl((t - ta) / 0.2), w = it.ws[j], em = it.em.has(wi_), word = capWord(wi_, it.ph);
        if (u > 0) {
          c.save(); c.globalAlpha *= oc(u);
          if (em) { const q = ob(cl((t - ta) / 0.32)), cx = xx + w / 2, cy = by - size * 0.35; c.translate(cx, cy); c.scale(lp(0.6, 1, q), lp(0.6, 1, q)); c.translate(-cx, -cy); IS.extrude(c, word, xx, by + size * 0.04, size * 1.12, o.em || pal.coral); }
          else { c.font = SG(size, 700); c.fillStyle = ink; c.fillText(word, xx, by + (1 - oc(u)) * 16); }
          c.restore();
        }
        xx += w + it.sp;
      });
    });
    c.restore();
  };
})();
