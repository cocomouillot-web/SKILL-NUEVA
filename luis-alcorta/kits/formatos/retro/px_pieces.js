/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// ───────────────── piezas de juego reutilizables: héroe, gente, monstruos, interfaz, escenarios ─────────────────
// Nada de acá depende del tema del video. Los textos entran por parámetro.
const PXP = (() => {
  const { rect, px, box, dither, spr, def, text, width, frame, blink, stepAt, rnd, prog, hop, drop, line } = PX;

  // ── HÉROE: el comprador con la canasta de casco y el ticket de bufanda (24x32) ──
  const HEAD = [
    '......kkkkkkkkkkkk......',
    '....kkyyyyyyyyyyyykk....',
    '...kyyyYyyYyyYyyYyyyk...',
    '...kyyyYyyYyyYyyYyyyk...',
    '..kyyyyyyyyyyyyyyyyyyk..',
    '..kyyYyyYyyYyyYyyYyyyk..',
    '..kyyYyyYyyYyyYyyYyyyk..',
    '.kkkkkkkkkkkkkkkkkkkkkk.',
    '.kYYYYYYYYYYYYYYYYYYYYk.',
    '.kkkkkkkkkkkkkkkkkkkkkk.',
    '...kUUsssssssssssssUk...',
    '...kUsssskkssssskkssk...',
    '...kUsssskwssssskwssk...',
    '...kssssskkssssskkssk...',
    '...kSsssssssssssssssk...',
    '...kSmmssssskkkssmmsk...',
    '....kSSssssssssssSSk....',
    '.....kkkkkkkkkkkkkk.....',
  ];
  const BODY_ARMS = {
    down: [
      '....kwwgwwgwwgwwgwwk....',
      '...kkwwwwwwwwwwwwwwkk...',
      '..ktTttttttttttttttTtk..',
      '..ktTttttttttttttttTtk..',
      '..ksktttyyyyyyyyttttksk.',
      '..kkkttttyyyyyytttttkkk.',
      '....kTTTTTTTTTTTTTTk....',
    ],
    up: [
      'ks..kwwgwwgwwgwwgwwk..sk',
      'ktk.kwwwwwwwwwwwwwwk.ktk',
      'ktTkkttttttttttttttkkTtk',
      '.ktTttttttttttttttttTtk.',
      '..kkttttyyyyyyyytttttkk.',
      '....kttttyyyyyyttttk....',
      '....kTTTTTTTTTTTTTTk....',
    ],
    fwd: [
      '....kwwgwwgwwgwwgwwk....',
      '...kkwwwwwwwwwwwwwwkkkkk',
      '..ktTttttttttttttttttssk',
      '..ktTttttttttttttttttssk',
      '..kkktttyyyyyyyytttkkkk.',
      '....kttttyyyyyytttk.....',
      '....kTTTTTTTTTTTTTTk....',
    ],
    hit: [
      'ks...kwwgwwgwwgwwk....sk',
      '.kk..kwwwwwwwwwwwk...kk.',
      '..ktkkttttttttttkk.ktk..',
      '...kTtttttttttttttTtk...',
      '.....kttyyyyyyyttk......',
      '.....ktttyyyyytttk......',
      '.....kTTTTTTTTTTTk......',
    ],
  };
  const LEGS = {
    stand: ['....kBBBBBBkkBBBBBBk....', '....kBBBBBBkkBBBBBBk....', '....kBBBBBkkkkBBBBBk....', '...krrrrrrrkkrrrrrrrk...', '...krwwrrrrkkrwwrrrrk...', '...kkkkkkkkkkkkkkkkkk...'],
    run1: ['....kBBBBBBkBBBBBBBk....', '...kBBBBBkkkkkBBBBBBk...', '..kBBBBk.......kBBBBk...', '.krrrrrk.......krrrrrrk.', '.krwwrrk.......krwwrrrk.', '.kkkkkkk.......kkkkkkkk.'],
    run2: ['.....kBBBBBBBBBBBk......', '.....kBBBBBBBBBBk.......', '......kBBBBBBBBk........', '......krrrrrrrrrrk......', '......krwwrrrrrrrk......', '......kkkkkkkkkkkk......'],
    run3: ['....kBBBBBBBkBBBBBBk....', '...kBBBBBBkkkkkBBBBBk...', '...kBBBBk.......kBBBBk..', '..krrrrrrk.......krrrrrk', '..krwwrrrk.......krwwrrk', '..kkkkkkkk.......kkkkkkk'],
    jump: ['....kBBBBBBBBBBBBBBk....', '...kBBBBBkkkkkkBBBBBk...', '..kBBBBk........kBBBBk..', '.krrrrk..........krrrrk.', '.krwwrk..........krwwrk.', '.kkkkkk..........kkkkkk.'],
  };
  const hRow = (b, l) => [...HEAD, ...BODY_ARMS[b], ...LEGS[l]];
  for (const [n, b, l] of [['stand', 'down', 'stand'], ['run1', 'down', 'run1'], ['run2', 'down', 'run2'], ['run3', 'down', 'run3'], ['jump', 'up', 'jump'], ['cheer', 'up', 'stand'], ['point', 'fwd', 'stand'], ['pointrun', 'fwd', 'run1'], ['hit', 'hit', 'jump']]) def('hero_' + n, hRow(b, l));
  const CLOSED = HEAD.slice(); CLOSED[11] = '...kUsssssssssssssssk...'; CLOSED[12] = '...kUsssskksssssskksk...'; CLOSED[13] = '...ksssssssssssssssssk..'.slice(0, 24);
  def('hero_blink', [...CLOSED, ...BODY_ARMS.down, ...LEGS.stand]);
  const SCARED = HEAD.slice(); SCARED[11] = '...kUsskkkkssskkkksk....'.slice(0, 24); SCARED[12] = '...kUsskwwkssskwwksk....'.slice(0, 24); SCARED[13] = '...ksskwkkkssskwkkkk....'.slice(0, 24); SCARED[15] = '...kSsssssskkkkssssk....'.slice(0, 24); SCARED[16] = '....kSSssssskkssssSk....'.slice(0, 24);
  def('hero_scared', [...SCARED, ...BODY_ARMS.hit, ...LEGS.stand]);

  // bufanda de ticket: tira de papel con renglones que flamea por detrás del cuello
  function scarf(t, x, y, dir = -1, len = 14, wind = 1) {
    for (let i = 0; i < len; i++) {
      const X = x + dir * (i + 1), Y = y + Math.round(Math.sin(stepAt(t, 12) * 0.9 + i * 0.6) * Math.min(i * 0.5, 3.2) * wind) + (wind < 0.5 ? Math.floor(i * 0.7) : 0);
      rect(X, Y - 1, 1, 5, 'k'); rect(X, Y, 1, 3, i % 3 === 2 ? 'g' : 'w');
    }
  }
  // héroe completo. pose: stand, run, jump, cheer, point, hit, scared. x es el centro, y los pies. o.flip mira a la izquierda
  function hero(t, x, y, pose = 'stand', o = {}) {
    let name = 'hero_stand';
    if (pose === 'run') name = 'hero_run' + [1, 2, 3, 2][frame(t, 4, o.fps || 14)];
    else if (pose === 'stand') name = frame(t + (o.seed || 0), 40, 12) === 0 ? 'hero_blink' : 'hero_stand';
    else name = 'hero_' + pose;
    const dir = o.flip ? 1 : -1, bob = pose === 'stand' && frame(t, 2, 3) ? 1 : 0;
    if (o.scarf !== false) scarf(t, x + dir * 8, y - 13 + bob, dir, o.scarfLen || (pose === 'run' ? 16 : 10), pose === 'run' || pose === 'jump' ? 1 : 0.35);
    if (o.flash && blink(t, 16)) spr(name, x, y + bob, { flip: o.flip, map: PX.ink(name, 'w') });
    else spr(name, x, y + bob, o.map ? { flip: o.flip, map: o.map } : { flip: o.flip });
    return { head: [x, y - 32], hand: [x + (o.flip ? -11 : 11), y - 15] };
  }

  // ── GENTE: 4 peinados, ropa y piel por paleta ('H' pelo, 'C' ropa, 'Q' piel, 'P' pantalón). 18x28 ──
  const NPC_HEAD = {
    a: ['.....kkkkkkkk.....', '....kHHHHHHHHk....', '...kHHHHHHHHHHk...', '...kHHQQQQQQHHk...', '...kHQQkQQkQQHk...', '...kQQQkQQkQQQk...', '...kQQQQQQQQQQk...', '....kQQQkkQQQk....', '.....kkkkkkkk.....'],
    b: ['....kkkkkkkkkk....', '...kHHHHHHHHHHk...', '..kHHHHHHHHHHHHk..', '..kHHQQQQQQQQHHk..', '..kHQQQkQQkQQQHk..', '..kHQQQkQQkQQQHk..', '..kHQQQQQQQQQQHk..', '..kHHkQQkkQQkHHk..', '..kkk.kkkkkk.kkk..'],
    c: ['..................', '.....kkkkkkkk.....', '....kHHHHHHHHk....', '...kHQQQQQQQQHk...', '...kQQQkQQkQQQk...', '...kQQQkQQkQQQk...', '...kQQQQQQQQQQk...', '....kQQQkkQQQk....', '.....kkkkkkkk.....'],
    d: ['.....kkkkkkkk.....', '....kCCCCCCCCk....', '...kCCCCCCCCCCk...', '...kkkkkkkkkkkkkk.', '...kQQQkQQkQQQk...', '...kQQQkQQkQQQk...', '...kQQQQQQQQQQk...', '....kQQQkkQQQk....', '.....kkkkkkkk.....'],
  };
  const NPC_BODY = ['....kCCCCCCCCCk...', '...kCCCCCCCCCCCk..', '...kCCCCCCCCCCCk..', '..kCkCCCCCCCCCkCk.', '..kQkCCCCCCCCCkQk.', '...k.kCCCCCCCk.k..', '.....kPPPPPPPk....'];
  const NPC_LEG = { a: ['.....kPPPkPPPk....', '.....kPPPkPPPk....', '.....kPPPkPPPk....', '....kkkkkkkkkkk...'], b: ['.....kPPPPkPPPk...', '....kPPPk..kPPPk..', '....kPPk....kPPk..', '...kkkkk....kkkkk.'], c: ['......kPPPPPPk....', '......kPPPPPk.....', '......kPPPPPk.....', '.....kkkkkkkkk....'] };
  for (const hh of 'abcd') for (const l of 'abc') def(`npc_${hh}${l}`, [...NPC_HEAD[hh], ...NPC_BODY, ...NPC_LEG[l]]);
  const NPC_ARMS_UP = ['kQk.kCCCCCCCCCk.Qk', 'kCk.kCCCCCCCCCk.Ck', 'kCkkCCCCCCCCCCCkkC', '.kkCCCCCCCCCCCCCk.', '....kCCCCCCCCCk...', '.....kCCCCCCCk....', '.....kPPPPPPPk....'];
  for (const hh of 'abcd') def(`npc_${hh}up`, [...NPC_HEAD[hh], ...NPC_ARMS_UP, ...NPC_LEG.a]);
  // persona. o: { hair: 'a'..'d', hc, cc, sc, pc, walk, up, flip }
  function person(t, x, y, o = {}) {
    const hh = o.hair || 'a', l = o.up ? 'up' : o.walk ? ['a', 'b', 'c', 'b'][frame(t + (o.seed || 0), 4, 10)] : 'a';
    const name = `npc_${hh}${l}`;
    spr(name, x, y, { flip: o.flip, map: { H: o.hc || 'U', C: o.cc || 'b', Q: o.sc || 's', P: o.pc || 'n' } });
  }

  // ── MONSTRUO-OBJETO: cualquier objeto rectangular con ojos, patas y mala intención ──
  // x centro, y pies, w y h tamaño del cuerpo. o: { c1, c2, c3, face, look, angry, wink, mouth, legs, arms, flash, flaps, front(fx, fy, fw, fh) }
  function eye(x, y, r, look, angry, closed, side = 1) {
    if (closed) { rect(x - r, y, r * 2, 1, 'k'); rect(x - r, y - 1, r * 2, 1, 'k'); return; }
    rect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2, 'k'); rect(x - r, y - r, r * 2, r * 2, 'w');
    const pr = Math.max(1, Math.round(r * 0.62)), pad = r - pr; rect(x - pr + Math.round((look || 0) * pad), y - pr + (angry ? Math.ceil(r * 0.3) : 0), pr * 2, pr * 2, 'k');
    if (angry) for (let i = 0; i < r * 2 + 2; i++) {   // ceja en diagonal, baja hacia el centro de la cara
      const k = side > 0 ? i : r * 2 + 1 - i, drop = Math.floor(k * (r * 0.9) / (r * 2 + 1));
      rect(x - r - 1 + i, y - r - 2 + drop - 1, 1, 3 + Math.floor(r / 3), 'k');
    }
  }
  function monster(t, x, y, w, h, o = {}) {
    w = Math.max(6, Math.round(w)); h = Math.max(6, Math.round(h));
    const c1 = o.c1 || 'o', c2 = o.c2 || 'O', c3 = o.c3 || 'y', sideW = Math.max(2, Math.round(w * 0.14)), fw = w - sideW;
    const legH = o.legs === 0 ? 0 : Math.max(2, Math.round(o.legs || Math.min(9, h * 0.13)));
    const X = x - Math.floor(w / 2), Y = y - legH - h + 1;
    if (legH) {
      const st = o.walk ? frame(t, 2, 10) : 0, lw = Math.max(2, Math.round(w * 0.13));
      for (const [i, lx] of [[0, X + Math.round(fw * 0.2)], [1, X + Math.round(fw * 0.72)]]) {
        const up = o.walk && st === i ? Math.min(2, legH - 1) : 0;
        rect(lx - 1, Y + h - 1, lw + 2, legH + 1 - up, 'k'); rect(lx, Y + h, lw, legH - 1 - up, 'U');
        rect(lx - 1, y - up - 1, lw + 3, 2, 'k');
      }
    }
    if (o.arms) {
      const a = o.arms === true ? 0 : o.arms, ah = Math.max(3, Math.round(h * 0.28)), ay = Y + Math.round(h * 0.45) - a;
      rect(X - 3, ay, 4, ah, 'k'); rect(X - 2, ay + 1, 2, ah - 2, c2); rect(X + w - 1, ay, 4, ah, 'k'); rect(X + w, ay + 1, 2, ah - 2, c2);
    }
    if (o.flaps) {
      const fh = Math.max(2, Math.round(w * 0.14));
      PX.poly([[X, Y], [X + fw * 0.5, Y], [X + fw * 0.3, Y - fh], [X - fh * 0.6, Y - fh]], 'k');
      PX.poly([[X + 1, Y], [X + fw * 0.5 - 1, Y], [X + fw * 0.3, Y - fh + 1], [X - fh * 0.5 + 1, Y - fh + 1]], c2);
      PX.poly([[X + fw * 0.5, Y], [X + w, Y], [X + w + fh * 0.6, Y - fh], [X + fw * 0.7, Y - fh]], 'k');
      PX.poly([[X + fw * 0.5 + 1, Y], [X + w - 1, Y], [X + w + fh * 0.5 - 1, Y - fh + 1], [X + fw * 0.7, Y - fh + 1]], c1);
    }
    if (o.flash && blink(t, 18)) { box(X, Y, w, h, 'w', 'k'); return { x, top: Y, left: X, right: X + w, bottom: y }; }
    box(X, Y, w, h, c1); rect(X + fw, Y + 1, sideW - 1, h - 2, c2); rect(X + fw - 1, Y + 1, 1, h - 2, 'k');
    rect(X + 1, Y + 1, fw - 2, 1, c3);
    if (o.front) o.front(X + 1, Y + 1, fw - 2, h - 2);
    if (o.face) {
      const r = Math.max(2, Math.round(fw * 0.11)), ey = Y + Math.round(h * (o.eyeY || 0.3)), lk = o.look ?? 0;
      eye(X + Math.round(fw * 0.3), ey, r, lk, o.angry, false, 1);
      eye(X + Math.round(fw * 0.7), ey, r, lk, o.angry, o.wink, -1);
      if (o.mouth !== 0) {
        const mw = Math.round(fw * 0.5), mh = Math.max(2, Math.round(h * (o.mouth || 0.1))), mx = X + Math.round((fw - mw) / 2), my = ey + r + Math.max(2, Math.round(h * 0.06));
        rect(mx, my, mw, mh, 'k');
        const tw = Math.max(2, Math.round(mw / 6));
        for (let i = 1; i < mw - 1; i += tw + 1) { rect(mx + i, my + 1, tw, Math.max(1, Math.floor(mh * 0.45)), 'w'); rect(mx + i + 1, my + mh - 1 - Math.max(1, Math.floor(mh * 0.3)), Math.max(1, tw - 1), Math.max(1, Math.floor(mh * 0.3)), 'w'); }
      }
    }
    return { x, top: Y, left: X, right: X + w, bottom: y };
  }

  // ── INTERFAZ ──
  function bar(x, y, w, h, v, c = 'e', c2 = 'E', back = 'x') {
    box(x, y, w, h, back, 'w');
    const f = Math.round((w - 2) * PX.clamp(v));
    if (f > 0) { rect(x + 1, y + 1, f, h - 2, c); rect(x + 1, y + h - 2, f, 1, c2); }
  }
  // barras de vida arriba. o: { left, hp, right, bhp, mid, warn }
  function hud(t, o = {}) {
    PX.offset(0, 0);
    const Y = o.y ?? 18;
    if (o.left !== undefined) {
      text(o.left, 10, Y, { shadow: 'k' });
      const low = o.hp < 0.3 && blink(t, 6);
      bar(10, Y + 9, 62, 7, o.hp, low ? 'w' : o.hp < 0.3 ? 'r' : 'e', low ? 'g' : o.hp < 0.3 ? 'R' : 'E');
    }
    if (o.right !== undefined) {
      text(o.right, 170, Y, { align: 'r', shadow: 'k' });
      bar(108, Y + 9, 62, 7, o.bhp, 'm', 'M');
    }
    if (o.mid) text(o.mid, 90, Y, { align: 'c', shadow: 'k', c: 'y' });
  }
  // subtítulos en caja de diálogo: palabra por palabra sobre las marcas de la voz
  function phrases(list, maxW = 148) {
    return list.map(([a, b, off], n) => {
      const lines = [[]]; let lw = 0;
      for (let i = a; i <= b; i++) {
        const s = String(WORDS[i].w).toUpperCase(), ww = width(s);
        if (lw && lw + 4 + ww > maxW) { lines.push([]); lw = 0; }
        lines[lines.length - 1].push({ i, s, x: lw }); lw += (lw ? 4 : 0) + ww;
        if (lines[lines.length - 1].length > 1) lines[lines.length - 1][lines[lines.length - 1].length - 1].x = lw - ww;
      }
      return { a, b, off, lines, s: wi(a) - 0.03, next: list[n + 1] ? wi(list[n + 1][0]) - 0.03 : 1e9 };
    });
  }
  function dialog(t, list, o = {}) {
    PX.offset(0, 0);
    let cur = null; for (const p of list) if (t >= p.s) cur = p;
    if (!cur || cur.off) return;
    const x = o.x ?? 9, y = o.y ?? 201, w = o.w ?? 162, h = o.h ?? 31;
    rect(x, y, w, h, 'w'); rect(x + 1, y + 1, w - 2, h - 2, 'k'); rect(x + 2, y + 2, w - 4, h - 4, o.bg || 'n');
    const n = cur.lines.length, lh = 11, Y0 = y + Math.floor((h - (n * lh - 4)) / 2);
    cur.lines.forEach((ln, j) => {
      const X0 = x + 7;
      for (const wd of ln) {
        if (wi(wd.i) > t + 0.035) continue;
        const speaking = t < wiE(wd.i) + 0.04;
        text(wd.s, X0 + wd.x, Y0 + j * lh, { c: speaking ? 'y' : 'w', shadow: 'x' });
      }
    });
  }
  // palabras grandes que caen y rebotan; bold grueso, contorno y sombra. lines: un string o una lista
  function big(t, t0, lines, y, o = {}) {
    if (t < t0) return;
    lines = [].concat(lines);
    const sc = o.sc || 2, lh = o.lh || sc * 10, drops = o.fromTop ?? 14;
    PX.offset(o.ox || 0, o.oy || 0);
    lines.forEach((s, i) => {
      const d = o.noDrop ? 0 : drop(t, t0 + i * (o.stagger ?? 0.05), drops, 0.24);
      const col = (o.cols && o.cols[i]) || o.c || 'w';
      if (t < t0 + i * (o.stagger ?? 0.05)) return;
      const bd = (o.bold ?? 1) && width(s, sc, 1) <= 164 ? 1 : 0;
      text(s, o.x ?? 90, y + i * lh - Math.round(d), { sc, bold: bd, c: col, outline: 'x', shadow: 'x', sd: sc, align: o.align || 'c' });
    });
  }
  // número de daño que sube y se apaga parpadeando
  function damage(t, t0, s, x, y, o = {}) {
    const dt = t - t0, life = o.life || 0.9; if (dt < 0 || dt > life) return;
    if (dt > life * 0.7 && !blink(t, 14)) return;
    text(s, x, y - Math.round(Math.min(dt * 60, 16)) - Math.round(hop(t, t0, 8, 0.25)), { sc: o.sc || 2, bold: 1, c: o.c || 'r', outline: 'w', shadow: 'x', sd: 2, align: 'c' });
  }
  const bang = (t, x, y, s = '!', c = 'y') => { const h = hop(t % 0.6, 0, 3, 0.3); text(s, x, y - Math.round(h), { sc: 2, bold: 1, c, outline: 'x', align: 'c' }); };
  // cartel de nivel a pantalla completa: nombre grande y una línea donde pasa algo
  function levelCard(t, t0, title, o = {}) {
    PX.offset(0, 0);
    PX.clear(o.bg || 'x');
    for (let i = 0; i < 26; i++) { const sx = Math.round(rnd(i, 3) * 180 - (t * (8 + rnd(i, 5) * 22)) % 180 + 180) % 180, sy = Math.round(rnd(i, 7) * 320); px(sx, sy, i % 3 ? 'v' : 'p'); }
    big(t, t0 + 0.02, title, o.y ?? 96, { sc: o.sc || 3, c: o.c || 'y', fromTop: 24 });
    const gy = (o.y ?? 96) + 58;
    rect(0, gy, 180, 1, 'p'); dither(0, gy + 1, 180, 3, 'v');
    if (o.scene) o.scene(gy);
  }

  // ── ACCESORIOS ──
  def('gem', ['...kkkk...', '..kcccck..', '.kcwccack.', 'kaacccaaak', '.kaaaaaak.', '..kaaaak..', '...kaak...', '....kk....']);
  def('heart', ['.kk.kk.', 'krrkrrk', 'krwrrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...']);
  def('heart0', ['.kk.kk.', 'kddkddk', 'kdddddk', 'kdddddk', '.kdddk.', '..kdk..', '...k...']);
  def('flag', ['kk.......', 'kwkrrrrr.', 'kwkrrrrrr', 'kwkrrrrrr', 'kwkrrrr..', 'kwk......', 'kwk......', 'kwk......', 'kwk......', 'kwk......', 'kkk......']);
  def('crate', ['kkkkkkkkkkkkkkkk', 'kuuuuuuuuuuuuuuk', 'kOuUUUUUUUUUUuOk', 'kOUuUUUUUUUUuUOk', 'kOUUuUUUUUUuUUOk', 'kOUUUuUUUUuUUUOk', 'kOUUUUuUUuUUUUOk', 'kOUUUUUuuUUUUUOk', 'kOUUUUuUUuUUUUOk', 'kOUUUuUUUUuUUUOk', 'kOUUuUUUUUUuUUOk', 'kOuUUUUUUUUUUuOk', 'kuuuuuuuuuuuuuuk', 'kkkkkkkkkkkkkkkk']);
  def('lens', ['...kkkkk.....', '..kcccwck....', '.kcccwwcck...', 'kccccwcccck..', 'kcccccccccck.', 'kccccccccck..', '.kccccccck...', '..kcccccck...', '...kkkkkkkk..', '.......kOOk..', '........kOOk.', '.........kOOk', '..........kk.']);
  def('arrow_r', ['...kk.....', '...kyk....', '...kyyk...', 'kkkkyyyk..', 'kyyyyyyyk.', 'kyyyyyyyyk', 'kyyyyyyyk.', 'kkkkyyyk..', '...kyyk...', '...kyk....', '...kk.....']);
  def('arrow_d', ['..kkkkk..', '..kyyyk..', '..kyyyk..', 'kkkyyykkk', 'kyyyyyyyk', '.kyyyyyk.', '..kyyyk..', '...kyk...', '....k....']);
  def('arrow_u', ['....k....', '...krk...', '..krrrk..', '.krrrrrk.', 'krrrrrrrk', 'kkkrrrkkk', '..krrrk..', '..krrrk..', '..kkkkk..']);
  // etiqueta colgante con cualquier texto
  function tag(x, y, s, o = {}) {
    const sc = o.sc || 1, w = width(s, sc, sc > 1 ? 1 : 0) + 8, h = 7 * sc + 8, c = o.c || 'y', X = x - Math.floor(w / 2);
    if (o.string !== false) line(x, y - 8, x, y, 'k');
    box(X, y, w, h, c); rect(X + 1, y + 1, w - 2, 1, 'w'); rect(X + 1, y + h - 2, w - 2, 1, o.c2 || 'Y');
    text(s, x, y + 4, { sc, bold: !!o.bold, c: o.tc || 'k', align: 'c' });
    return { x: X, y, w, h };
  }
  // proyectil con estela de cuadrados
  function bolt(t, x, y, s, o = {}) {
    for (let i = 1; i < 6; i++) rect(x - i * 7 * (o.dir || 1), y + (i % 2 ? 2 : 5), 4 - Math.floor(i / 2), 4 - Math.floor(i / 2), i % 2 ? 'y' : 'w');
    const w = width(s, 1) + 8; box(x - w / 2, y - 3, w, 13, blink(t, 16) ? 'y' : 'w'); text(s, x, y, { c: 'k', align: 'c' });
  }

  // ── ESCENARIOS GENÉRICOS ──
  // cielo por franjas: lista de [y, color], con borde tramado entre franja y franja
  function bands(list, w = 180) {
    list.forEach(([y, c], i) => { const end = list[i + 1] ? list[i + 1][0] : 320; rect(0, y, w, end - y, c); if (list[i + 1]) dither(0, end - 2, w, 2, list[i + 1][1]); });
  }
  function clouds(t, y, n = 4, c = 'w', spd = 4) {
    for (let i = 0; i < n; i++) { const X = Math.round(((rnd(i, 2) * 240 - t * spd * (0.6 + rnd(i, 9))) % 240 + 240) % 240) - 30, Y = y + Math.round(rnd(i, 4) * 30), W = 18 + Math.round(rnd(i, 6) * 16); rect(X, Y, W, 4, c); rect(X + 4, Y - 3, W - 10, 3, c); }
  }
  function city(t, base, seed = 1, c = 'v', win = 'y', scroll = 0) {
    for (let i = -1; i < 12; i++) {
      const W = 16 + Math.round(rnd(i, seed) * 14), step = 24, H = 34 + Math.round(rnd(i, seed + 2) * 60), X = i * step - Math.round(scroll) % step;
      rect(X, base - H, W, H, c);
      for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(H / 8); b++) if (rnd(a * 7 + b * 13 + i, seed) > 0.4) rect(X + 3 + a * 5, base - H + 4 + b * 8, 2, 3, win);
    }
  }
  // piso de baldosas en dos colores
  function checker(y, c1 = 'g', c2 = 'd', size = 12, scroll = 0, h = 320 - y, line2 = 'k') {
    rect(0, y, 180, h, c1);
    const s = Math.round(scroll) % (size * 2);
    for (let j = 0; j * size < h; j++) for (let i = -2; i * size < 180 + size; i++) if ((i + j) % 2 === 0) rect(i * size - s, y + j * size, size, Math.min(size, h - j * size), c2);
    rect(0, y, 180, 1, line2); rect(0, y + 1, 180, 1, c1);
  }
  // suelo de ladrillos
  function bricks(y, c = 'u', c2 = 'U', scroll = 0, top = 'e', top2 = 'E') {
    rect(0, y, 180, 320 - y, c);
    for (let j = 0; y + j * 8 < 320; j++) { rect(0, y + j * 8, 180, 1, c2); for (let i = -1; i < 14; i++) rect(i * 16 + (j % 2 ? 8 : 0) - (Math.round(scroll) % 16), y + j * 8, 1, 8, c2); }
    if (top) { rect(0, y, 180, 4, top); rect(0, y + 4, 180, 2, top2); }
  }
  // mar animado y tierra a partir de un contorno. pts: lista de [x, y] ya en píxeles
  function ocean(t, c = 'B', c2 = 'b') {
    PX.rect(0, 0, 180, 320, c);
    for (let i = 0; i < 70; i++) { const X = Math.round(rnd(i, 1) * 180), Y = Math.round(rnd(i, 2) * 320), on = frame(t + rnd(i, 3) * 2, 2, 3); rect(X + on, Y, 4, 1, c2); }
  }
  function island(pts, land = 'e', shore = 'y', dark = 'E') {
    PX.poly(pts.map(p => [p[0], p[1] + 2]), dark);
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) PX.poly(pts.map(p => [p[0] + a, p[1] + b]), shore);
    PX.poly(pts, land);
  }
  // lupa grande con círculo pixelado y mango, para primeros planos
  function bigLens(x, y, r = 16) {
    for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= r + 2 && d > r) px(x + i, y + j, 'k');
      else if (d <= r && (i + j + 400) % 2 === 0) px(x + i, y + j, i < -r * 0.2 && j < -r * 0.2 ? 'w' : 'c');
    }
    const h = Math.round(r * 0.72); for (let i = 0; i < r; i++) rect(x + h + i, y + h + i, 4, 4, i < 2 ? 'k' : 'u');
  }
  const pin = (t, t0, x, y) => { if (t < t0) return; spr('flag', x + 3, y - Math.round(drop(t, t0, 30, 0.25))); };

  // tira de planos: shots = [[desde, fn(t), { noCaps }], ...]. Devuelve la escena para SC.<nombre>.
  // o: { caps: PXP.phrases(...), cards: [tiempos donde entra una cortina de baldosas], tileColor }
  function film(shots, o = {}) {
    return {
      noHeadline: () => true, noChrome: true,
      top(T, K, t) {
        let cur = shots[0]; for (const s of shots) if (t >= s[0]) cur = s;
        PX.offset(0, 0); PX.clear('x');
        cur[1](t);
        PX.offset(0, 0);
        if (o.caps) dialog(t, o.caps);
        for (const c of o.cards || []) PX.tiles(t, c, o.tileColor || 'x');
        PX.present(K);
      },
    };
  }
  // pared de ladrillos oscuros (interior genérico)
  function wall(y0 = 40, y1 = 190, c = 'n', c2 = 'v') {
    rect(0, y0, 180, y1 - y0, c);
    for (let j = 0; j * 12 < y1 - y0; j++) for (let i = -1; i < 13; i++) rect(i * 16 + (j % 2 ? 8 : 0) + 1, y0 + j * 12 + 1, 14, Math.min(10, y1 - y0 - j * 12 - 2), c2);
  }
  return { film, wall, bigLens, hero, scarf, person, monster, bar, hud, phrases, dialog, big, damage, bang, levelCard, tag, bolt, bands, clouds, city, checker, bricks, ocean, island, pin, eye };
})();
