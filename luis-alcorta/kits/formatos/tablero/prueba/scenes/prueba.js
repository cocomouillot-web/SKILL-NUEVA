/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Prueba del kit: otro tema (el ladrón de medialunas de la oficina), solo con tablero.js. Sin voz.
(() => {
  const B = TB.board(), { label, hand } = TB;
  const lunes = [500, 500], foto = [1120, 900], plato = [460, 1240];
  // lo que ya estaba clavado
  B.add('fondoA', { x: 1500, y: 360, r: 4, z: -2, spr: TB.doc('fondoA', 460, 600, { seed: 3 }), land: 'none' });
  B.add('fondoB', { x: 60, y: 900, r: -5, z: -2, spr: TB.mug('fondoB', 320, 400, { seed: 8 }), land: 'none' });
  B.add('fondoC', { x: 1540, y: 1280, r: -3, z: -2, spr: TB.scrap('fondoC', 420, 300, { seed: 6 }), land: 'none' });
  B.add('foto', { x: foto[0], y: foto[1], r: -2, z: 2, spr: TB.unknown('foto', 450, 560, { caption: 'Ni una miga', capSize: 50 }), py: -255, land: 'none', live(K, t) { TB.questionMark(K, 0, -50, 190, 1, { rot: -0.08 }); } });
  // lo que entra mientras dura la escena
  B.add('cal', { x: lunes[0], y: lunes[1], r: 2, t0: 0.5, spr: TB.calendar('cal', 'MARTES', '12'), py: -300, live(K, t) { if (t > 1) TB.circleMark(K, 0, 12, 210, 160, (t - 1) / 0.5, { w: 12 }); } });
  B.add('plato', { x: plato[0], y: plato[1], r: -3, t0: 2.0, spr: TB.clipping('plato', 520, 320, (x, w, h) => {
    x.fillStyle = '#EDE5CF'; x.beginPath(); x.ellipse(w / 2, h * 0.56, 190, 92, 0, 0, TAU); x.fill(); x.strokeStyle = '#9D8F6E'; x.lineWidth = 6; x.beginPath(); x.ellipse(w / 2, h * 0.56, 138, 62, 0, 0, TAU); x.stroke();
    x.fillStyle = '#B97F35'; for (const [a, b] of [[0.42, 0.56], [0.6, 0.6]]) { x.beginPath(); x.arc(w * a, h * b, 7, 0, TAU); x.fill(); }
  }, { seed: 4 }), py: -130 });
  B.thread('foto', 'cal', { t0: 0.1, dur: 0.75, sag: 34 });
  B.thread('cal', 'plato', { t0: 1.5, dur: 0.6, sag: 24 });
  B.thread('foto', 'fondoA', { sag: 22 }); B.thread('fondoB', 'cal', { sag: 22 });
  const CAM = TB.path([
    { t: 0, x: foto[0] - 40, y: foto[1] - 20, z: 1.0, sy: 700, lr: 900 },
    { t: 0.15, d: 0.9, x: lunes[0] + 30, y: lunes[1] + 70, z: 1.0, sy: 660 },
    { t: 1.5, d: 0.9, x: plato[0] + 40, y: plato[1] - 80, z: 1.08, sy: 640 },
    { t: 3.0, d: 1.2, x: 760, y: 900, z: 0.62, sy: 800, lr: 760, ld: 0.1 },
  ]);
  const STAMP = TB.stampSprite('s', 'SIN PISTAS', { size: 120 });
  SC.tablero = {
    noHeadline: () => true, noChrome: true, label: '',
    back(T, K, t) {
      TB.frame(K, B, t, CAM, (K2, t2) => {
        TB.big(K2, ['¿QUIÉN', 'SE LAS COMIÓ?'], { t: t2, t0: 3.2, y: 1080, size: 150, lead: 160 });
        if (t2 >= 4.0) { K2.save(); K2.translate(540, 500); TB.stamp(K2, STAMP, t2 - 4.0, { rot: -9 }); K2.restore(); }
        TB.captions(K2, t2, [[0, 3], [4, 7], [8, 11]]);
      });
    },
  };
  cue(0.5, 'pop'); cue(2.0, 'pop'); cue(4.0, 'stamp');
})();
