/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Prueba del kit: otro tema (el salto de calendario de 1752), solo con piezas del kit y sin voz.
const JUMP = wi(5);
const GAME = pdMakeGame({ seed: 23, sky: [[0, '#14A7C8', '#FFE08A'], [JUMP, '#C81F6E', '#FFD93B']], speed: [[0, 1], [JUMP, 1.6]], coinRain: [], blockRain: [[JUMP, 18, 0.5]], turbo: [[JUMP, 9]], emote: [[1.1, JUMP, '?', 3]], hat: false });
pdKick(JUMP, 1.2); cue(JUMP, 'stamp', 0);
function story(c, t) {
  pdRays(c, 540, 500, '#3C5BE0', '#3451CE', t);
  pdRoofs(c, 900, '#2A3AA8', 0);
  const j = t - JUMP, flips = t < JUMP ? t * 0.8 : 2 + E.outCubic(clamp(j / 0.5)) * 11;
  pdCalendar(c, 720, 470, 2.1, flips);
  pdClock(c, 930, 190, 90, t * (j > 0 ? 30 : 2));
  pdGuy(c, 240, 930, 1.3, { hat: 'top', suit: PD.rasp, tie: PD.lemon, look: 1, lookY: -0.3, smile: j > 0 ? 0 : 0.6, jaw: j > 0 ? 0.9 : 0, brow: j > 0 ? 1 : 0, armR: 110 + Math.sin(t * 6) * 10, handR: 'point', blink: 0 });
  if (j > 0) { pdBurst(c, 720, 470, j, { r0: 220, r1: 480, lw: 18 }); pdStamp(c, '11 DÍAS', 690, 480, j, { rot: -10, size: 128, back: PD.parch }); }
  pdAt(c, 430, 170, 0.8 + 0.2 * pdPop(t + 1), -0.02, q => gummy(q, 'Faltan días', 0, 0, { size: 112, fill: PD.lemon, max: 680 }));
}
SC.split = { noHeadline: () => true, noChrome: true, label: '', top(T, c, t) {
  pdSplitFrame(c, t, { game: GAME, story, mid: (q, u) => pdMonument(q, u, { baseY: 1096, rows: pdRowsPyramid(), t0: 1.0, t1: 3.4, ch: 30, cw: 60 }) });
} };
pdBuildPhrases([1, 5, 6]);
