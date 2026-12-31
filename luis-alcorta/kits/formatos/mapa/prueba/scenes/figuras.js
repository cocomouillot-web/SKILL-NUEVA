/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Figuras: barcos de tinta con tripulación, personajes de cuerpo entero, retratos grabados en medallón, monstruo marino, cabeza de viento, luna con cara, pluma.
window.FIG = (() => {
  const I = TINTA, Q = I.PAL, b6 = t => Math.floor((t || 0) * 6);

  // ── nao: mira a la izquierda. (x, y) = línea de flotación. o: t, flip, tilt, patch (velas remendadas), crew, seed, lookout, mast (rota el palo mayor), pitch ──
  const HULL = 'M-112,-34 C-100,-20 -84,8 -62,16 L60,16 C80,12 96,-30 106,-66 L72,-66 L66,-38 L-40,-30 L-60,-44 L-94,-44 Z';
  function ship(K, x, y, s, o = {}) {
    const { t = 0, flip = false, tilt = 0, patch = false, crew = 4, seed = 1, lookout = true, sails = 1, pitch = 1, wave = true, wake = 0, dark = false } = o;
    const rock = Math.sin(t * 1.5 + seed * 2.1) * 2.6 * pitch * D2R + tilt, bob = Math.sin(t * 1.9 + seed) * 3 * pitch, wind = Math.sin(t * 1.1 + seed) * 0.5 + 0.5;
    K.save(); K.translate(x, y + bob * s); K.scale(flip ? -s : s, s); K.rotate(rock);
    const lw = 2.8, wb = 0.9, bb = b6(t + seed);
    // aparejo detrás
    K.strokeStyle = Q.ink; K.lineCap = 'round'; K.lineWidth = 1.4;
    for (const [a, b, c, d] of [[-112, -40, -58, -158], [-58, -158, -2, -210], [-2, -210, 66, -172], [66, -172, 104, -66], [-58, -158, -60, -44], [-2, -210, -40, -30], [-2, -210, 62, -38]]) { K.beginPath(); K.moveTo(a, b); K.lineTo(c, d); K.stroke(); }
    // palos
    const mast = (X, y0, y1, w) => { K.fillStyle = Q.ink; K.fillRect(X - w / 2, y1, w, y0 - y1); };
    mast(-58, -38, -160, 5); mast(-2, -30, -212, 6.5); mast(66, -50, -176, 4.5); K.strokeStyle = Q.ink; K.lineWidth = 5; K.beginPath(); K.moveTo(-100, -40); K.lineTo(-150, -66); K.stroke();
    // velas
    const sail = (X, top, bot, hw, sd) => {
      const b0 = 15 + wind * 12, d = `M${X - hw},${top} C${X - hw - b0},${lerp(top, bot, 0.35)} ${X - hw - b0},${lerp(top, bot, 0.75)} ${X - hw + 4},${bot} C${X - hw * 0.4},${bot - 15} ${X + hw * 0.4},${bot - 15} ${X + hw - 4},${bot} C${X + hw + 6},${lerp(top, bot, 0.7)} ${X + hw + 6},${lerp(top, bot, 0.3)} ${X + hw},${top} Z`;
      K.fillStyle = Q.light; K.fill(new Path2D(d)); I.hatch(K, d, { ang: 90, gap: 8, w: 1.1, from: 0.68, to: 1, seed: sd, alpha: 0.75 });
      I.pen(K, I.path(d)[0].pts, { w: lw * 0.85, seed: sd, wob: wb, b: bb });
      K.strokeStyle = Q.ink; K.lineWidth = 3; K.beginPath(); K.moveTo(X - hw - 5, top); K.lineTo(X + hw + 5, top); K.stroke();
      return d;
    };
    sail(-58, -152, -88, 26 * sails + 4, seed + 3);
    const main = sail(-2, -200, -106, 36, seed + 1);
    sail(-2, -106, -52, 44, seed + 2);
    // cruz en la vela mayor
    K.strokeStyle = Q.red; K.lineWidth = 6; K.lineCap = 'butt'; K.beginPath(); K.moveTo(-18, -172); K.lineTo(14, -130); K.moveTo(14, -172); K.lineTo(-18, -130); K.stroke(); K.lineCap = 'round';
    if (patch) { K.fillStyle = Q.landD; for (const [a, b, c, d] of [[-30, -92, 20, 18], [10, -78, 24, 14], [-28, -190, 16, 16]]) { K.fillRect(a, b, c, d); K.strokeStyle = Q.ink; K.lineWidth = 1.2; K.setLineDash([3, 3]); K.strokeRect(a, b, c, d); K.setLineDash([]); } }
    // mesana latina
    const lat = `M66,-166 L108,-86 C96,-90 78,-92 62,-92 Z`; K.fillStyle = Q.light; K.fill(new Path2D(lat)); I.pen(K, I.path(lat)[0].pts, { w: lw * 0.8, seed: seed + 5, wob: wb, b: bb });
    // gallardete
    K.strokeStyle = Q.red; K.lineWidth = 3.6; K.beginPath(); K.moveTo(-2, -212); for (let i = 1; i <= 6; i++) K.lineTo(-2 + i * 7, -214 + Math.sin(t * 6 + i + seed) * 3.2 * (i / 3)); K.stroke();
    // cofa y vigía
    K.fillStyle = Q.hull; K.fillRect(-13, -170, 22, 9); K.strokeStyle = Q.ink; K.lineWidth = 2; K.strokeRect(-13, -170, 22, 9);
    if (lookout) { K.fillStyle = Q.land; K.beginPath(); K.arc(-3, -176, 6.5, 0, TAU); K.fill(); K.stroke(); K.fillStyle = Q.ink; K.fillRect(-10, -182, 14, 3); }
    // gente en cubierta
    const heads = [[-74, -50, 'cap'], [-24, -39, 'band'], [12, -40, 'cap'], [40, -42, 'morion'], [88, -74, 'morion'], [-48, -40, 'band']];
    for (let i = 0; i < Math.min(crew, heads.length); i++) { const [hx, hy, hat] = heads[i], ly = Math.sin(t * 2.3 + i * 1.7 + seed) * 1.6; K.fillStyle = Q.land; K.strokeStyle = Q.ink; K.lineWidth = 2; K.beginPath(); K.arc(hx, hy + ly, 7.5, 0, TAU); K.fill(); K.stroke(); K.fillStyle = Q.ink; K.beginPath(); if (hat === 'morion') { K.arc(hx, hy + ly - 2, 8.5, Math.PI, 0); K.fill(); K.fillRect(hx - 11, hy + ly - 3, 22, 2.5); } else if (hat === 'cap') { K.arc(hx, hy + ly - 1, 7.5, Math.PI, 0); K.fill(); } else { K.fillRect(hx - 7.5, hy + ly - 4, 15, 3); } K.beginPath(); K.arc(hx - 3.4, hy + ly, 1.1, 0, TAU); K.fill(); }
    // casco
    K.fillStyle = Q.hull; K.fill(I.p2d(HULL));
    I.hatch(K, HULL, { ang: 3, gap: 7, w: 1.3, col: Q.ink, seed: seed + 7, alpha: 0.95 });
    I.hatch(K, HULL, { ang: 62, gap: 5.5, w: 1.1, col: Q.ink, seed: seed + 8, from: 0.45, to: 1, alpha: 0.8 });
    K.strokeStyle = Q.gold; K.lineWidth = 2.6; K.beginPath(); K.moveTo(-90, -24); K.quadraticCurveTo(-30, -14, 92, -40); K.stroke();
    I.pen(K, I.path(HULL)[0].pts, { w: lw * 1.25, seed: seed + 9, wob: wb * 0.6, b: bb });
    for (let i = 0; i < 4; i++) { K.fillStyle = Q.ink; K.fillRect(-46 + i * 28, -14 + i * -1.4, 12, 8); }
    K.restore();
    if (wave) {   // espuma de ink a la altura del agua
      K.save(); K.translate(x, y); K.scale(s, s); K.strokeStyle = Q.ink; K.lineCap = 'round'; K.fillStyle = Q.sea;
      K.lineWidth = 2.6; K.beginPath(); for (let i = -13; i <= 13; i++) { const X = i * 11, Y = 14 + Math.sin(i * 1.1 + t * 3 + seed) * 3.4; i === -13 ? K.moveTo(X, Y) : K.lineTo(X, Y); } K.stroke();
      K.lineWidth = 1.5; K.beginPath(); for (let i = -9; i <= 9; i++) { const X = i * 11 + 5, Y = 25 + Math.sin(i * 1.3 - t * 2.5 + seed) * 2.5; i === -9 ? K.moveTo(X, Y) : K.lineTo(X, Y); } K.stroke();
      K.restore();
    }
  }

  // ── personaje de cuerpo entero. (x, y) = pies. o: hat, beard, col, walk (fase), armF/armB grados desde abajo, 90 = adelante; lean; flip; hold; t; face ──
  function man(K, x, y, s, o = {}) {
    const { hat = 'cap', beard = false, col = Q.hull, skin = Q.land, walk = null, armF = 10, armB = -10, lean = 0, flip = false, hold = null, t = 0, seed = 1, armor = false, thin = false, dark = false, legsDown = false, eye = 1 } = o;
    const ink = Q.ink, lw = thin ? 2.4 : 2.8, K2 = K;
    K.save(); K.translate(x, y); K.scale(flip ? -s : s, s); K.rotate(lean * D2R);
    const sw = walk === null ? 0 : Math.sin(walk), lift = walk === null ? 0 : Math.abs(Math.cos(walk)) * 3;
    K.translate(0, -lift);
    const limb = (x0, y0, a, b, wd, c) => { const r1 = a * D2R, x1 = x0 + Math.sin(r1) * 20 * -1, y1 = y0 + Math.cos(r1) * 20, r2 = (a + b) * D2R, x2 = x1 + Math.sin(r2) * 19 * -1, y2 = y1 + Math.cos(r2) * 19; K.lineCap = 'round'; K.lineJoin = 'round'; K.strokeStyle = ink; K.lineWidth = wd + lw * 1.7; K.beginPath(); K.moveTo(x0, y0); K.lineTo(x1, y1); K.lineTo(x2, y2); K.stroke(); K.strokeStyle = c; K.lineWidth = wd; K.beginPath(); K.moveTo(x0, y0); K.lineTo(x1, y1); K.lineTo(x2, y2); K.stroke(); return [x2, y2]; };
    const hipY = -40, shY = -74, wTorso = thin ? 13 : 19;
    const foot = f => { K.strokeStyle = ink; K.lineCap = 'round'; K.lineWidth = 9.5; K.beginPath(); K.moveTo(f[0] + 3, f[1] + 1); K.lineTo(f[0] - 10, f[1] + 2); K.stroke(); };
    foot(limb(3, hipY, -sw * 26, sw > 0 ? 18 : 2, 8, Q.sepia));
    const handB = limb(4, shY + 4, armB, 18, 7, thin ? skin : col);
    foot(limb(-3, hipY, sw * 26, sw < 0 ? 18 : 2, 8, Q.sepia));
    // torso
    const tor = `M${-wTorso * 0.72},${shY - 3} C${-wTorso},${shY + 10} ${-wTorso * 0.8},${hipY - 6} ${-wTorso * 0.7},${hipY + 3} L${wTorso * 0.7},${hipY + 3} C${wTorso * 0.8},${hipY - 6} ${wTorso},${shY + 10} ${wTorso * 0.72},${shY - 3} Z`;
    K.fillStyle = armor ? '#b9b3a1' : col; K.fill(new Path2D(tor)); I.hatch(K, tor, { ang: armor ? 80 : 60, gap: armor ? 4 : 5, w: 1, from: 0.45, seed, alpha: 0.9 }); I.pen(K, I.path(tor)[0].pts, { w: lw, seed, batch: 4 });
    // cabeza con nariz grande, de perfil a la izquierda
    const hy = shY - 18, hr = 16;
    K.fillStyle = skin; K.strokeStyle = ink; K.lineWidth = lw; K.beginPath(); K.arc(0, hy, hr, 0, TAU); K.fill(); K.stroke();
    K.beginPath(); K.moveTo(-hr + 2, hy - 5); K.quadraticCurveTo(-hr - 11, hy + 3, -hr + 3, hy + 6); K.fill(); K.stroke();
    K.fillStyle = ink; K.beginPath(); K.arc(-6, hy - 3, eye ? 1.9 : 0.5, 0, TAU); K.fill();
    if (beard) { K.fillStyle = beard === true ? ink : beard; K.beginPath(); K.moveTo(-hr + 2, hy + 7); K.quadraticCurveTo(-hr + 2, hy + 26, 2, hy + 26); K.quadraticCurveTo(hr - 1, hy + 18, hr - 2, hy + 6); K.quadraticCurveTo(0, hy + 13, -hr + 2, hy + 7); K.fill(); }
    // sombreros
    K.fillStyle = ink;
    if (hat === 'morion') { K.fillStyle = '#b9b3a1'; K.strokeStyle = ink; K.lineWidth = lw; K.beginPath(); K.moveTo(-hr - 9, hy - 3); K.quadraticCurveTo(-hr, hy - 7, -hr + 3, hy - 10); K.quadraticCurveTo(0, hy - 30, hr - 3, hy - 10); K.quadraticCurveTo(hr, hy - 7, hr + 9, hy - 3); K.quadraticCurveTo(0, hy - 10, -hr - 9, hy - 3); K.closePath(); K.fill(); K.stroke(); K.lineWidth = 3; K.beginPath(); K.moveTo(-1, hy - 21); K.quadraticCurveTo(1, hy - 30, 6, hy - 22); K.stroke(); }
    else if (hat === 'beret') { K.beginPath(); K.moveTo(-hr, hy - 6); K.quadraticCurveTo(-hr - 4, hy - 24, 4, hy - 24); K.quadraticCurveTo(hr + 6, hy - 22, hr, hy - 7); K.closePath(); K.fill(); }
    else if (hat === 'cap') { K.beginPath(); K.arc(0, hy - 2, hr + 1, Math.PI, 0); K.closePath(); K.fill(); }
    else if (hat === 'band') { K.fillStyle = o.bandCol || Q.red; K.fillRect(-hr, hy - 10, hr * 2, 5); K.fillStyle = ink; K.beginPath(); K.arc(0, hy - 10, hr - 1, Math.PI, 0); K.closePath(); K.fill(); }
    else if (hat === 'feather') { K.fillStyle = ink; K.beginPath(); K.arc(0, hy - 2, hr + 1, Math.PI, 0); K.closePath(); K.fill(); K.strokeStyle = ink; K.lineWidth = 3; K.beginPath(); K.moveTo(4, hy - 16); K.quadraticCurveTo(12, hy - 34, 2, hy - 42); K.stroke(); }
    // brazo de adelante
    const handF = limb(-4, shY + 4, armF, 16 + (hold ? 8 : 0), 7, thin ? skin : col);
    K.fillStyle = skin; K.strokeStyle = ink; K.lineWidth = 2; K.beginPath(); K.arc(handF[0], handF[1], 4.4, 0, TAU); K.fill(); K.stroke();
    if (hold === 'spear') { const a = (armF - 90) * D2R; K.strokeStyle = ink; K.lineWidth = 3.4; const dx = -Math.cos(a * 0 + 0) * 0; K.beginPath(); K.moveTo(handF[0] + 28, handF[1] + 6); K.lineTo(handF[0] - 66, handF[1] - 12); K.stroke(); K.fillStyle = ink; K.beginPath(); K.moveTo(handF[0] - 66, handF[1] - 12); K.lineTo(handF[0] - 86, handF[1] - 17); K.lineTo(handF[0] - 64, handF[1] - 19); K.closePath(); K.fill(); }
    if (hold === 'sword') { K.strokeStyle = ink; K.lineWidth = 4; K.beginPath(); K.moveTo(handF[0], handF[1]); K.lineTo(handF[0] - 44, handF[1] - 28); K.stroke(); K.strokeStyle = Q.light; K.lineWidth = 1.5; K.beginPath(); K.moveTo(handF[0] - 4, handF[1] - 2); K.lineTo(handF[0] - 42, handF[1] - 27); K.stroke(); K.strokeStyle = ink; K.lineWidth = 3; K.beginPath(); K.moveTo(handF[0] - 3, handF[1] + 5); K.lineTo(handF[0] + 3, handF[1] - 6); K.stroke(); }
    if (hold === 'shield') { K.fillStyle = col; K.strokeStyle = ink; K.lineWidth = 2.8; K.beginPath(); K.ellipse(-16, shY + 16, 9, 27, 0, 0, TAU); K.fill(); K.stroke(); K.beginPath(); K.moveTo(-16, shY - 8); K.lineTo(-16, shY + 40); K.stroke(); }
    const MI = K.getTransform(), hp = MI.transformPoint({ x: handF[0], y: handF[1] });
    K.restore();
    const lp = K.getTransform().inverse().transformPoint(hp); return { hand: [lp.x, lp.y] };
  }
  // figura diminuta para multitudes en el mapa: tres toques de tinta
  function tiny(K, x, y, s, phase = 0, o = {}) {
    const leg = Math.sin(phase) * 3.4;
    K.strokeStyle = Q.ink; K.lineCap = 'round'; K.lineWidth = 2.1 * s;
    K.beginPath(); K.moveTo(x, y - 8 * s); K.lineTo(x - leg * s, y); K.moveTo(x, y - 8 * s); K.lineTo(x + leg * s, y); K.stroke();
    K.lineWidth = 3.7 * s; K.strokeStyle = o.col || Q.hull; K.beginPath(); K.moveTo(x, y - 15 * s); K.lineTo(x, y - 8 * s); K.stroke();
    K.fillStyle = Q.land; K.strokeStyle = Q.ink; K.lineWidth = 1.1 * s; K.beginPath(); K.arc(x, y - 18.5 * s, 3.2 * s, 0, TAU); K.fill(); K.stroke();
    K.fillStyle = Q.ink; K.beginPath(); K.arc(x, y - 19.4 * s, 3.3 * s, Math.PI, 0); K.fill();
  }

  // ── retrato grabado en medallón, de perfil a la derecha. o: p (se dibuja), t, hat ('morion' | 'beret'), beard, laurel, crack, grey ──
  const FACE = 'M-22,-70 C8,-80 38,-68 44,-40 C46,-30 46,-24 50,-16 C58,-2 68,8 66,15 C63,22 52,20 47,23 C49,30 49,36 45,40 C49,46 47,52 41,56 C39,72 26,86 6,86 C-14,86 -30,72 -36,52 C-44,40 -68,24 -72,0 C-78,-40 -56,-66 -22,-70 Z';
  const NECK = 'M-36,40 C-32,70 -18,90 6,92 L6,130 C-20,140 -60,140 -74,130 L-60,20 Z';
  const BEARD = 'M46,30 C48,44 46,54 40,58 C40,80 28,112 -2,116 C-26,112 -36,80 -42,36 C-28,50 -4,42 8,34 C20,26 34,26 46,30 Z';
  const STACHE = 'M51,20 C40,16 26,18 18,30 C28,38 42,36 48,30 Z';
  const HAIR = 'M-22,-70 C-58,-66 -78,-40 -72,0 C-70,16 -60,28 -50,38 C-44,20 -42,6 -38,-4 C-30,-22 -24,-30 -6,-40 C4,-46 24,-50 36,-56 C24,-70 0,-76 -22,-70 Z';
  const BERET = 'M-84,-34 C-108,-66 -76,-106 -6,-104 C44,-102 74,-82 62,-54 C30,-68 -32,-62 -84,-34 Z';
  const MORION = 'M-92,-22 C-74,-30 -68,-44 -60,-62 C-46,-98 26,-104 44,-62 C50,-48 58,-38 76,-30 C40,-48 -46,-48 -92,-22 Z';
  const CREST = 'M-36,-84 C-30,-120 18,-122 26,-80 C10,-92 -18,-94 -36,-84 Z';
  const ARMOR = 'M-104,150 C-104,104 -70,82 -30,88 C-10,110 30,110 50,92 C84,92 108,120 108,150 Z';
  const RUFF = 'M-50,74 C-34,100 28,104 50,76 C56,90 44,108 26,110 C14,120 -8,120 -24,112 C-44,112 -58,92 -50,74 Z';
  function portrait(K, x, y, R, o = {}) {
    const { p = 1, t = 0, hat = 'morion', beardCol = Q.ink, seed = 3, ring = Q.gold, tilt = 0, inner = Q.light, look = 1, rot = 0 } = o; if (p <= 0) return;
    K.save(); K.translate(x, y); K.rotate(rot); const s = R / 120; K.scale(s, s);
    // medallón
    K.fillStyle = 'rgba(30,15,5,0.3)'; K.beginPath(); K.arc(8, 12, 124, 0, TAU * clamp(p * 3)); K.fill();
    K.fillStyle = ring; K.beginPath(); K.arc(0, 0, 124, 0, TAU * clamp(p * 3)); K.fill(); K.strokeStyle = Q.ink; K.lineWidth = 4.5; K.beginPath(); K.arc(0, 0, 124, 0, TAU * clamp(p * 3)); K.stroke();
    K.fillStyle = inner; K.beginPath(); K.arc(0, 0, 106, 0, TAU * clamp(p * 3)); K.fill(); K.lineWidth = 3; K.beginPath(); K.arc(0, 0, 106, 0, TAU * clamp(p * 3)); K.stroke();
    K.lineWidth = 2; for (let i = 0; i < 52 * clamp(p * 3); i++) { const a = i / 52 * TAU; K.beginPath(); K.moveTo(Math.cos(a) * 110, Math.sin(a) * 110); K.lineTo(Math.cos(a) * 120, Math.sin(a) * 120); K.stroke(); }
    K.save(); K.beginPath(); K.arc(0, 0, 104, 0, TAU); K.clip();
    I.hatch(K, 'M-110,-110 L110,-110 L110,110 L-110,110 Z', { ang: 90, gap: 7, w: 1.3, p: clamp((p - 0.1) * 2), seed: seed + 11, alpha: 0.5 });
    const q = clamp((p - 0.2) / 0.75), bb = b6(t), W = 3.3;
    K.rotate(tilt + Math.sin(t * 0.9 + seed) * 0.012);
    K.translate(0, -8 + Math.sin(t * 1.4 + seed) * 1.2);
    if (hat === 'morion') { I.ink(K, ARMOR, { fill: '#a8a292', w: W, p: q, seed, t }); I.hatch(K, ARMOR, { ang: 75, gap: 5, w: 1.3, from: 0.4, p: q, seed }); }
    else { I.ink(K, ARMOR, { fill: Q.hull, w: W, p: q, seed, t }); I.hatch(K, ARMOR, { ang: 75, gap: 4.5, w: 1.3, from: 0.2, p: q, seed }); }
    I.ink(K, NECK, { fill: Q.land, w: W, p: q, seed: seed + 1, t }); I.hatch(K, NECK, { ang: 60, gap: 5, w: 1.2, to: 0.6, p: q, seed });
    if (o.ruff) { I.ink(K, RUFF, { fill: Q.light, w: W * 0.8, p: q, seed: seed + 8, t }); for (let i = 0; i < 7; i++) { K.strokeStyle = Q.ink; K.lineWidth = 1.5; K.beginPath(); K.moveTo(-42 + i * 14, 84 + Math.sin(i) * 5); K.lineTo(-38 + i * 13, 108 - Math.abs(i - 3) * 2); K.stroke(); } }
    I.ink(K, FACE, { fill: Q.land, w: W, p: q, seed: seed + 2, t, wob: 0.5 });
    I.hatch(K, FACE, { ang: 72, gap: 5, w: 1.25, from: 0, to: 0.42, p: q, seed: seed + 3 });
    // oreja
    I.ink(K, 'M-46,-8 C-60,-14 -60,16 -46,14 C-38,12 -40,-4 -46,-8 Z', { fill: Q.land, w: W * 0.8, p: q, seed: seed + 4 });
    I.ink(K, HAIR, { fill: Q.ink, w: 1, p: q, seed: seed + 5 });
    K.strokeStyle = Q.sepia; K.lineWidth = 1.2; for (let i = 0; i < 8; i++) { K.beginPath(); K.moveTo(-60 + i * 10, -50 + i * -1); K.quadraticCurveTo(-54 + i * 10, -30, -56 + i * 8, -8); K.stroke(); }
    I.ink(K, BEARD, { fill: beardCol, w: 2, p: q, seed: seed + 6 });
    K.strokeStyle = Q.tan; K.lineWidth = 1.1; if (q > 0.7) for (let i = 0; i < 9; i++) { K.beginPath(); K.moveTo(-28 + i * 7.5, 48 + Math.sin(i * 2) * 4); K.quadraticCurveTo(-24 + i * 6.5, 74, -18 + i * 4.4, 100 - Math.abs(i - 4) * 3); K.stroke(); }
    I.ink(K, STACHE, { fill: beardCol, w: 1.5, p: q, seed: seed + 7 });
    // ojo y ceja, con parpadeo
    const blink = (t + seed) % 3.4 < 0.13;
    if (q > 0.6) { K.strokeStyle = Q.ink; K.lineCap = 'round'; K.lineWidth = 5.5; K.beginPath(); K.moveTo(10, -28); K.quadraticCurveTo(24, -36, 40, -28); K.stroke(); K.lineWidth = 2.6;
      if (blink) { K.beginPath(); K.moveTo(14, -14); K.lineTo(36, -14); K.stroke(); }
      else { K.fillStyle = Q.light; K.beginPath(); K.moveTo(14, -14); K.quadraticCurveTo(26, -25, 38, -15); K.quadraticCurveTo(26, -8, 14, -14); K.closePath(); K.fill(); K.stroke(); K.fillStyle = Q.ink; K.beginPath(); K.arc(27 + look, -15.5, 4.3, 0, TAU); K.fill(); } }
    if (hat === 'morion') { I.ink(K, CREST, { fill: '#a8a292', w: W, p: q, seed: seed + 8, t }); I.ink(K, MORION, { fill: '#bdb7a6', w: W * 1.1, p: q, seed: seed + 9, t }); I.hatch(K, MORION, { ang: 70, gap: 5, w: 1.3, from: 0.0, to: 0.5, p: q, seed: seed + 9 }); }
    else { I.ink(K, BERET, { fill: Q.ink, w: W, p: q, seed: seed + 9, t }); K.strokeStyle = Q.sepia; K.lineWidth = 1.3; for (let i = 0; i < 10; i++) { K.beginPath(); K.moveTo(-70 + i * 13, -60 - Math.sin(i * 0.6) * 18); K.lineTo(-58 + i * 13, -86 - Math.sin(i * 0.6) * 14); K.stroke(); } }
    K.restore(); K.restore();
  }

  // ── monstruo marino: curvas de la serpiente que asoman. up 0-1 ──
  function monster(K, x, y, s, o = {}) {
    const { t = 0, up = 1, seed = 2 } = o; if (up <= 0) return;
    K.save(); K.translate(x, y); K.scale(s, s);
    K.save(); K.beginPath(); K.rect(-200, -200, 460, 200 + 2); K.clip();
    const dy = (1 - up) * 120, sway = Math.sin(t * 1.3) * 5, Hump = (X, R, sd) => { const d = `M${X - R},${dy} C${X - R},${dy - R * 1.5} ${X + R},${dy - R * 1.5} ${X + R},${dy} L${X + R * 0.62},${dy} C${X + R * 0.62},${dy - R * 0.72} ${X - R * 0.62},${dy - R * 0.72} ${X - R * 0.62},${dy} Z`; I.ink(K, d, { fill: Q.seaD, w: 3, t, seed: sd, wob: 0.7 }); I.hatch(K, d, { ang: 90, gap: 5, w: 1.3, seed: sd, alpha: 0.9 }); };
    Hump(150 + sway, 34, 3); Hump(66 + sway * 0.5, 44, 5);
    // cabeza y cuello
    const nk = `M-46,${dy} C-54,${dy - 60} -40,${dy - 104} -30,${dy - 122} L10,${dy - 96} C-4,${dy - 76} -6,${dy - 34} 4,${dy} Z`; I.ink(K, nk, { fill: Q.seaD, w: 3, t, seed: 7, wob: 0.7 }); I.hatch(K, nk, { ang: 10, gap: 6, w: 1.3, seed: 7 });
    K.translate(-16 + sway * 0.3, dy - 120); K.rotate(Math.sin(t * 1.1) * 0.08);
    const hd = 'M34,10 C14,-30 -28,-40 -68,-16 C-76,-10 -88,-8 -92,0 C-76,4 -60,2 -46,2 C-60,10 -74,20 -76,28 C-54,30 -24,26 -6,24 C10,28 24,24 34,10 Z'; I.ink(K, hd, { fill: Q.seaD, w: 3.2, t, seed: 8, wob: 0.7 }); I.hatch(K, hd, { ang: 75, gap: 6, w: 1.2, from: 0.4, seed: 8 });
    K.fillStyle = Q.light; K.strokeStyle = Q.ink; K.lineWidth = 2; K.beginPath(); K.arc(-14, -16, 8, 0, TAU); K.fill(); K.stroke(); K.fillStyle = Q.ink; K.beginPath(); K.arc(-17, -15, 3.5, 0, TAU); K.fill();
    K.fillStyle = Q.light; for (let i = 0; i < 4; i++) { K.beginPath(); K.moveTo(-74 + i * 12, 1); K.lineTo(-70 + i * 12, 10); K.lineTo(-65 + i * 12, 1); K.closePath(); K.fill(); }
    K.restore();
    K.strokeStyle = Q.ink; K.lineWidth = 2.2; K.lineCap = 'round'; for (const [a, b] of [[-70, 60], [14, 48], [96, 40], [180, 28]]) { K.beginPath(); K.moveTo(a, 2); K.quadraticCurveTo(a + b / 2, 8 + Math.sin(t * 2 + a) * 3, a + b, 2); K.stroke(); }
    K.restore();
  }

  // ── cabeza de viento: nube con cara que sopla. mira hacia dir (1 derecha, -1 izquierda) ──
  function wind(K, x, y, s, o = {}) {
    const { t = 0, dir = 1, blow = 1, p = 1 } = o; if (p <= 0) return;
    K.save(); K.translate(x, y); K.scale(dir * s * clamp(p * 1.4), s * clamp(p * 1.4));
    const c = 'M-90,30 C-120,20 -116,-22 -86,-26 C-90,-62 -40,-74 -22,-50 C-4,-84 54,-74 56,-36 C84,-40 100,-6 80,12 C96,34 62,62 36,48 C20,70 -24,68 -34,48 C-54,60 -86,52 -90,30 Z';
    I.ink(K, c, { fill: Q.light, w: 3.4, t, seed: 3, wob: 1 }); I.hatch(K, c, { ang: 25, gap: 7, w: 1.2, from: 0.66, seed: 4 });
    const pf = 1 + Math.sin(t * 5) * 0.05 * blow;
    // cara grande de perfil, con el cachete inflado
    K.fillStyle = Q.land; K.strokeStyle = Q.ink; K.lineWidth = 3.6; K.beginPath(); K.arc(16, 2, 50, 0, TAU); K.fill(); K.stroke();
    K.fillStyle = '#d9a184'; K.beginPath(); K.ellipse(38, 16, 25 * pf, 22 * pf, 0, 0, TAU); K.fill(); K.lineWidth = 2.6; K.stroke();
    K.fillStyle = Q.ink; K.beginPath(); K.ellipse(66, 16, 7 * pf, 9 * pf, 0, 0, TAU); K.fill();
    K.fillStyle = Q.light; K.beginPath(); K.arc(32, -18, 9, 0, TAU); K.fill(); K.lineWidth = 2.6; K.stroke(); K.fillStyle = Q.ink; K.beginPath(); K.arc(36, -17, 4.2, 0, TAU); K.fill();
    K.lineWidth = 5; K.lineCap = 'round'; K.beginPath(); K.moveTo(18, -34); K.quadraticCurveTo(32, -42, 48, -30); K.stroke();
    K.beginPath(); K.moveTo(50, -8); K.quadraticCurveTo(70, -4, 58, 4); K.lineWidth = 3; K.stroke();
    K.lineWidth = 3; K.lineCap = 'round'; K.strokeStyle = Q.ink;
    for (let i = 0; i < 4; i++) { const ph = (t * 1.5 + i * 0.27) % 1, X = 78 + ph * 130, a = (i - 1.5) * 12 + Math.sin(i * 3 + t * 2) * 3; K.globalAlpha = (1 - ph) * blow; K.beginPath(); K.moveTo(X, 6 + a * ph * 1.6); K.quadraticCurveTo(X + 22, 6 + a * ph * 1.6 - 9, X + 46, 6 + a * ph * 2.1); K.stroke(); } K.globalAlpha = 1;
    K.restore();
  }

  // ── luna con cara ──
  function moon(K, x, y, r, o = {}) {
    const { t = 0, phase = 0.45 } = o;
    K.save(); K.translate(x, y); K.fillStyle = Q.gold; K.strokeStyle = Q.ink; K.lineWidth = 3.2; K.beginPath(); K.arc(0, 0, r, 0, TAU); K.fill(); K.stroke();
    K.fillStyle = Q.light; K.beginPath(); K.arc(r * 0.26, -r * 0.12, r * 0.82, 0, TAU); K.save(); K.clip(); K.restore(); K.fill();
    K.lineWidth = 2.4; K.beginPath(); K.arc(r * 0.26, -r * 0.12, r * 0.82, 0, TAU); K.stroke();
    K.fillStyle = Q.ink; K.beginPath(); K.arc(r * 0.28, -r * 0.2, r * 0.07, 0, TAU); K.fill(); K.lineWidth = 2.4; K.beginPath(); K.moveTo(r * 0.04, -r * 0.2); K.quadraticCurveTo(-r * 0.22, r * 0.1, r * 0.02, r * 0.12); K.stroke(); K.beginPath(); K.arc(r * 0.28, r * 0.46, r * 0.2, Math.PI * 1.15, Math.PI * 1.85); K.stroke();
    K.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const a = 1.9 + i * 0.25; K.beginPath(); K.moveTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92); K.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62 + 2); K.stroke(); }
    K.restore();
  }
  // ── pluma que escribe. (x, y) = punta ──
  function quill(K, x, y, s, o = {}) {
    const { t = 0, rot = -0.45, col = Q.ink } = o;
    K.save(); K.translate(x, y); K.rotate(rot); K.scale(s, s);
    const f = 'M0,0 C6,-34 2,-66 -4,-90 C-30,-126 -40,-172 -24,-222 C-6,-190 28,-150 16,-96 C14,-62 8,-30 0,0 Z';
    K.save(); K.rotate(Math.sin(t * 7) * 0.02);
    I.ink(K, f, { fill: Q.light, w: 3, t, seed: 3, wob: 0.6 }); I.hatch(K, f, { ang: 70, gap: 5, w: 1.1, from: 0.45, seed: 2 });
    K.strokeStyle = Q.ink; K.lineWidth = 2.4; K.beginPath(); K.moveTo(0, 0); K.quadraticCurveTo(-2, -110, -22, -216); K.stroke();
    K.fillStyle = col; K.beginPath(); K.moveTo(0, 0); K.lineTo(3.4, -18); K.lineTo(-2.4, -18); K.closePath(); K.fill(); K.restore(); K.restore();
  }
  return { ship, man, tiny, portrait, monster, wind, moon, quill };
})();
