/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Otro tema con las mismas piezas: de noche, en la ciudad, el jefe es un despertador. Sin voz: las marcas son fijas.
const SUELO = 190, T_CAE = 0.9, T_SUENA = 1.25, T_CARD = 0, T_TIRA = 2.5, T_PEGA = 2.95, T_CAE2 = 3.5;
const hud = t => PXP.hud(t, { left: 'VOS', hp: t > T_SUENA + 0.1 ? 0.6 : 1, right: t >= T_CAE ? 'JEFE' : undefined, bhp: t < T_PEGA ? 1 : Math.max(0, 1 - (t - T_PEGA) * 1.8), mid: 'NIVEL 1' });
function noche(t) {
  PXP.bands([[0, 'x'], [50, 'n'], [110, 'v'], [160, 'B']]);
  for (let i = 0; i < 24; i++) if (PX.frame(t + PX.rnd(i, 2), 3, 3)) PX.px(PX.rnd(i, 1) * 180, 44 + PX.rnd(i, 3) * 80, 'w');
  PXP.city(t, SUELO - 2, 5, 'n', 'y', t * 22);
  PXP.bricks(SUELO, 'u', 'U', t * 60, 'e', 'E');
}
// el frente del monstruo es un reloj: círculo y agujas, nada del kit está atado a una caja de cereal
function reloj(t) { return (fx, fy, fw, fh) => {
  const cx = fx + fw / 2, cy = fy + fh * 0.62, r = fw * 0.3;
  for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); PX.rect(cx - w, cy + j, w * 2, 1, 'w'); }
  PX.rect(cx - 1, cy - r + 3, 2, r - 2, 'k'); PX.rect(cx, cy - 1, r - 3, 2, 'r');
}; }
function plano(t) {
  const [sx, sy] = PX.shake(t, [T_CAE + 0.18, T_PEGA, T_CAE2], 4, 0.3); PX.offset(sx, sy);
  noche(t);
  const fall = PX.drop(t, T_CAE, 190, 0.2), ring = t > T_SUENA && t < T_PEGA;
  const encoge = Math.round(PX.prog(t, T_PEGA, T_CAE2 - T_PEGA) * 6) / 6;
  const jx = ring && PX.blink(t, 15) ? 2 : 0;
  if (t < T_CAE2) {
    PXP.monster(t, 130 + jx, SUELO - Math.round(fall), 64 - encoge * 40, 76 - encoge * 50, { c1: 'r', c2: 'R', c3: 'm', face: true, angry: true, arms: !encoge, eyeY: 0.17, mouth: 0, look: -1, flash: t > T_PEGA && t < T_PEGA + 0.2, front: reloj(t) });
    if (ring) for (const [x, y] of [[92, 90], [170, 94], [96, 112], [172, 118]]) if (PX.blink(t, 10)) PX.rect(x, y, 5, 2, 'y');
  } else {
    PXP.monster(t, 130, SUELO, 14, 16, { c1: 'r', c2: 'R', legs: 2, face: true, mouth: 0, wink: true, eyeY: 0.4 });
    PX.burst(t, T_CAE2, 130, SUELO - 24, { n: 40, cols: ['r', 'y', 'w', 'm'], spd: 140, grav: 130, size: 5, life: 1.2 });
  }
  const gana = t >= T_CAE2, pose = gana ? 'cheer' : t >= T_TIRA ? 'point' : t > T_SUENA ? 'scared' : 'run';
  PXP.hero(t, 40 + Math.round(gana ? 0 : 0), SUELO - Math.round(gana ? PX.hop((t - T_CAE2) % 0.5, 0, 16, 0.5) : 0), pose, { map: { y: 't', Y: 'T', t: 'o', T: 'O' }, scarfLen: 10 });
  if (t >= T_TIRA && t < T_PEGA) PXP.bolt(t, 58 + PX.prog(t, T_TIRA, T_PEGA - T_TIRA) * 44, SUELO - 26, 'CAFÉ');
  PX.burst(t, T_PEGA, 100, SUELO - 30, { n: 16, cols: ['y', 'w', 'r'], spd: 90 });
  PX.offset(0, 0);
  if (t >= T_SUENA && t < T_CAE2) PXP.big(t, T_SUENA, '¡LUNES!', 56, { sc: 3, c: 'r', stagger: 0 });
  if (gana) PXP.big(t, T_CAE2 + 0.05, ['JEFE', 'VENCIDO'], 50, { sc: 3, cols: ['w', 'y'], lh: 25 });
  hud(t);
}
function cartel(t) { PXP.levelCard(t, 0, 'NIVEL 1', { scene: gy => { PXP.hero(t, 30 + Math.round(t * 70), gy, 'run', { map: { y: 't', Y: 'T', t: 'o', T: 'O' } }); } }); }
SC.juego = PXP.film([[0, cartel], [0.55, plano]], { caps: PXP.phrases([[0, 6], [7, 12]]), cards: [0.55] });
