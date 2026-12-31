/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ───────────────── PX: una consola de juego propia sobre el motor canvas2d ─────────────────
// Todo se dibuja en un lienzo de 180x320 con una paleta fija y se escala 6 veces sin suavizar. No hay alfa, rotación ni
// posiciones fraccionarias: lo transparente se resuelve con tramado, lo que gira con otro sprite y lo que se mueve salta de a un píxel.
// Es una función pura del tiempo: nada guarda estado entre cuadros, así que se puede pedir cualquier cuadro en cualquier orden.
const PX = (() => {
  const VW = 180, VH = 320, ZOOM = 6;
  const cv = document.createElement('canvas'); cv.width = VW; cv.height = VH;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;

  const PAL = {
    k: '#14101f', n: '#231a4c', v: '#3b2b7c', p: '#6a4ac8', l: '#a48ff0', w: '#f8f3e2', g: '#bdb9cc', d: '#6d6a86',
    r: '#ea3550', R: '#961a42', o: '#ff8c2b', O: '#b6541d', y: '#ffd440', Y: '#c8981b', e: '#40d58c', E: '#178b60',
    t: '#28c6cb', T: '#128091', b: '#3b7cff', B: '#1f40a9', s: '#ffcba2', S: '#d98f66', u: '#7b4527', U: '#4b2916',
    m: '#ff7cc2', M: '#a93a86', c: '#a8f0ff', a: '#58baf1', x: '#0a0814',
  };
  const col = c => PAL[c] || c;
  let ox = 0, oy = 0;   // desplazamiento de pantalla (temblor), siempre entero
  const offset = (x = 0, y = 0) => { ox = Math.round(x); oy = Math.round(y); };

  const rect = (x, y, w, h, c) => { g.fillStyle = col(c); g.fillRect(Math.round(x) + ox, Math.round(y) + oy, Math.round(w), Math.round(h)); };
  const px = (x, y, c) => rect(x, y, 1, 1, c);
  const box = (x, y, w, h, fill, line = 'k') => { rect(x, y, w, h, line); rect(x + 1, y + 1, w - 2, h - 2, fill); };
  const clear = c => { g.fillStyle = col(c); g.fillRect(0, 0, VW, VH); };

  // sombra y luz sin alfa: tablero de ajedrez alineado a la pantalla (fase 0/1), o trama más rala (paso 2)
  function dither(x, y, w, h, c, phase = 0, step = 1) {
    x = Math.round(x); y = Math.round(y); g.fillStyle = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = x + i, Y = y + j;
      if (step === 1 ? (X + Y + phase) % 2 === 0 : (X % 2 === 0 && (Y + phase) % 2 === 0)) g.fillRect(X + ox, Y + oy, 1, 1);
    }
  }
  // polígono relleno sin antialias (mapas, siluetas)
  function poly(pts, c) {
    let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    g.fillStyle = col(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yc = y + 0.5;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) { const A = Math.round(xs[i]), B = Math.round(xs[i + 1]); if (B > A) g.fillRect(A + ox, y + oy, B - A, 1); }
    }
  }
  function line(x0, y0, x1, y1, c, dash = 0, gap = 0) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) { if (dash && i % (dash + gap) >= dash) continue; px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }
  }

  // ── sprites de texto: una fila por string, cada letra es una clave de PAL y '.' es transparente ──
  const SPR = {};
  function bake(rows, map, flip, flipY) {
    const h = rows.length, w = Math.max(...rows.map(r => r.length)), c = document.createElement('canvas'); c.width = w; c.height = h;
    const q = c.getContext('2d');
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === '.' || ch === ' ') continue; q.fillStyle = col((map && map[ch]) || ch); q.fillRect(flip ? w - 1 - i : i, flipY ? h - 1 - j : j, 1, 1); } });
    return c;
  }
  const def = (name, rows) => { SPR[name] = { rows, cache: {} }; };
  // spr(nombre, x, y, { flip, flipY, map, ax: 'c'|'l', ay: 'b'|'t' }): por defecto x es el centro e y son los pies
  function spr(name, x, y, o = {}) {
    const S = SPR[name]; if (!S) throw new Error('sprite ' + name);
    const key = (o.flip ? 'f' : '') + (o.flipY ? 'v' : '') + (o.map ? JSON.stringify(o.map) : '');
    const c = S.cache[key] || (S.cache[key] = bake(S.rows, o.map, o.flip, o.flipY));
    const X = o.ax === 'l' ? x : x - Math.floor(c.width / 2), Y = o.ay === 't' ? y : y - c.height + 1;
    g.drawImage(c, Math.round(X) + ox, Math.round(Y) + oy);
    return c;
  }
  // silueta de un color del mismo sprite (golpe, destello, sombra)
  const ink = (name, c) => { const m = {}; for (const ch of 'knvplwgdrRoOyYeEtTbBsSuUmMcaxHCPQ') m[ch] = c; return m; };

  // ── fuente propia de 5x7, solo mayúsculas ──
  const G = {
    A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.', C: '.###.|#...#|#....|#....|#....|#...#|.###.',
    D: '####.|#...#|#...#|#...#|#...#|#...#|####.', E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
    G: '.###.|#...#|#....|#.###|#...#|#...#|.###.', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#', I: '###|.#.|.#.|.#.|.#.|.#.|###',
    J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..', K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
    M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#', O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
    P: '####.|#...#|#...#|####.|#....|#....|#....', Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
    S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..', U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
    V: '#...#|#...#|#...#|#...#|.#.#.|.#.#.|..#..', W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
    Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
    0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', 1: '.#.|##.|.#.|.#.|.#.|.#.|###', 2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '####.|....#|....#|.###.|....#|....#|####.',
    4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.', 6: '.###.|#....|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|..#..|..#..|..#..',
    8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|....#|.###.',
    '.': '.|.|.|.|.|.|#', ',': '..|..|..|..|..|.#|#.', '!': '#|#|#|#|#|.|#', '?': '.###.|#...#|....#|...#.|..#..|.....|..#..', '¿': '..#..|.....|..#..|.#...|#....|#...#|.###.', '¡': '#|.|#|#|#|#|#',
    ':': '.|#|.|.|.|#|.', ';': '..|.#|..|..|..|.#|#.', '-': '...|...|...|###|...|...|...', '+': '.....|..#..|..#..|#####|..#..|..#..|.....', '%': '##..#|##..#|...#.|..#..|.#...|#..##|#..##',
    $: '..#..|.####|#.#..|.###.|..#.#|####.|..#..', '/': '....#|....#|...#.|..#..|.#...|#....|#....', "'": '#|#|.|.|.|.|.', '"': '#.#|#.#|...|...|...|...|...', '(': '.#|#.|#.|#.|#.|#.|.#', ')': '#.|.#|.#|.#|.#|.#|#.',
    '^': '..#..|.###.|#.#.#|..#..|..#..|..#..|..#..', _: '.....|.....|.....|.....|.....|.....|#####',
  };
  const ACC = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ñ: 'N', Ü: 'U', Ã: 'A', Õ: 'O', Â: 'A', Ê: 'E', Ô: 'O', À: 'A', Ç: 'C' };
  const glyphs = {}; for (const k in G) glyphs[k] = G[k].split('|');
  const gw = ch => ch === ' ' ? 3 : (glyphs[ACC[ch] || ch] || glyphs['?'])[0].length;
  function width(s, sc = 1, bold = 0) { s = String(s).toUpperCase(); let w = 0; for (const ch of s) w += (gw(ch) + 1 + bold) * sc; return Math.max(0, w - sc); }
  function rawText(s, x, y, sc, c, bold) {
    g.fillStyle = col(c); x = Math.round(x) + ox; y = Math.round(y) + oy;
    for (const ch of s) {
      if (ch === ' ') { x += 4 * sc + bold * sc; continue; }
      const base = ACC[ch] || ch, r = glyphs[base] || glyphs['?'], w = r[0].length;
      for (let j = 0; j < 7; j++) for (let i = 0; i < w; i++) if (r[j][i] === '#') g.fillRect(x + i * sc, y + j * sc, sc + bold * sc, sc);
      if (ACC[ch]) {
        const m = x + Math.floor(w / 2) * sc;
        if (ch === 'Ñ' || ch === 'Ã' || ch === 'Õ') g.fillRect(x + sc, y - 2 * sc, 3 * sc, sc);
        else if (ch === 'Â' || ch === 'Ê' || ch === 'Ô') { g.fillRect(m - sc, y - 2 * sc, sc, sc); g.fillRect(m, y - 3 * sc + (sc > 1 ? 0 : 1), sc, sc); g.fillRect(m + sc, y - 2 * sc, sc, sc); }
        else if (ch === 'À') { g.fillRect(m, y - 2 * sc, sc, sc); g.fillRect(m - sc, y - 3 * sc + (sc > 1 ? 0 : 1), sc, sc); }
        else if (ch === 'Ç') { g.fillRect(m, y + 7 * sc, sc, sc); g.fillRect(m - sc, y + 8 * sc, sc, sc); }
        else if (ch === 'Ü') { g.fillRect(x + sc, y - 2 * sc, sc, sc); g.fillRect(x + 3 * sc, y - 2 * sc, sc, sc); }
        else { g.fillRect(m, y - 2 * sc, sc, sc); g.fillRect(m + sc, y - 3 * sc + (sc > 1 ? 0 : 1), sc, sc); }
      }
      x += (w + 1 + bold) * sc;
    }
  }
  // text(cadena, x, y, { sc, c, shadow, outline, bold, align: 'l'|'c'|'r' }): y es la parte de arriba de las letras
  function text(s, x, y, o = {}) {
    s = String(s).toUpperCase();
    const sc = o.sc || 1, bold = o.bold ? 1 : 0, w = width(s, sc, bold);
    const X = o.align === 'c' ? x - Math.floor(w / 2) : o.align === 'r' ? x - w : x;
    if (o.outline) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) rawText(s, X + a, y + b, sc, o.outline, bold);
    if (o.shadow) rawText(s, X + (o.sd || 1), y + (o.sd || 1), sc, o.shadow, bold);
    rawText(s, X, y, sc, o.c || 'w', bold);
    return w;
  }

  // ── tiempo: todo es función de t y de la marca que dispara el evento ──
  const clampT = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const prog = (t, t0, d) => clampT((t - t0) / d);
  const stepAt = (t, fps = 10) => Math.floor(t * fps + 1e-6);
  const frame = (t, n, fps = 10) => ((stepAt(t, fps) % n) + n) % n;
  const blink = (t, fps = 8) => stepAt(t, fps) % 2 === 0;
  const rnd = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  // llegada con rebote y escalones visibles: devuelve el desplazamiento en píxeles (dist → 0, pasa de largo y vuelve)
  function drop(t, t0, dist, d = 0.28) {
    const p = prog(t, t0, d);
    if (t < t0) return dist;
    if (p < 0.6) { const q = p / 0.6; return dist * (1 - q * q); }
    const q = (p - 0.6) / 0.4; return -Math.abs(Math.sin(q * Math.PI)) * Math.min(5, dist * 0.2) * (1 - q);
  }
  // salto parabólico: altura en píxeles
  const hop = (t, t0, h, d = 0.42) => { const p = (t - t0) / d; return p <= 0 || p >= 1 ? 0 : 4 * h * p * (1 - p); };
  // temblor de pantalla entero y decreciente; sumá los eventos y pasalo a offset()
  function shake(t, events, amp = 3, d = 0.3) {
    let sx = 0, sy = 0;
    for (const e of events) { const dt = t - e; if (dt < 0 || dt > d) continue; const a = amp * (1 - dt / d), k = stepAt(dt, 30); sx += (k % 2 ? 1 : -1) * a; sy += (k % 3 === 0 ? 1 : -1) * a * 0.7; }
    return [Math.round(sx), Math.round(sy)];
  }
  // partículas deterministas: cuadraditos que salen de un punto y caen
  function burst(t, t0, x, y, o = {}) {
    const dt = t - t0, life = o.life || 0.7; if (dt < 0 || dt > life) return;
    const n = o.n || 14, cs = o.cols || ['y', 'w', 'o'], grav = o.grav ?? 180, sp = o.spd || 70, seed = o.seed ?? t0 * 7.3;
    for (let i = 0; i < n; i++) {
      const a = (o.up ? Math.PI : Math.PI * 2) * rnd(i, seed) + (o.up ? Math.PI : 0), v = sp * (0.35 + 0.65 * rnd(i + 40, seed)), sz = (o.size || 2) - (dt > life * 0.6 ? 1 : 0);
      if (sz <= 0) continue;
      rect(x + Math.cos(a) * v * dt, y + Math.sin(a) * v * dt + grav * dt * dt, sz, sz, cs[i % cs.length]);
    }
  }
  // cortina de baldosas en diagonal: cubre al llegar a t0 y destapa después
  function tiles(t, t0, c = 'x', cover = 0.2, reveal = 0.2, size = 20) {
    const dt = t - t0; if (dt < -cover || dt >= reveal) return;
    const cols = Math.ceil(VW / size), rows = Math.ceil(VH / size), span = cols + rows;
    const save = [ox, oy]; offset(0, 0);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const f = (i + j) / span;
      const on = dt < 0 ? (dt + cover) / cover > f : dt / reveal < f;
      if (on) rect(i * size, j * size, size, size, c);
    }
    offset(...save);
  }
  // fundido de paleta: oscurece con tramado en vez de alfa (nivel 0-3)
  function dim(level, c = 'x', x = 0, y = 0, w = VW, h = VH) {
    if (level <= 0) return;
    if (level >= 3) { rect(x, y, w, h, c); return; }
    dither(x, y, w, h, c, 0, level === 1 ? 2 : 1);
  }

  // copia el lienzo bajo a la capa de tinta del motor, sin suavizar
  function present(K) {
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.imageSmoothingEnabled = false;
    K.drawImage(cv, 0, 0, VW, VH, 0, 0, VW * ZOOM, VH * ZOOM); K.restore();
  }
  return { VW, VH, ZOOM, g, cv, PAL, col, offset, rect, px, box, clear, dither, poly, line, def, spr, ink, text, width, prog, stepAt, frame, blink, rnd, drop, hop, shake, burst, tiles, dim, present, clamp: clampT };
})();
