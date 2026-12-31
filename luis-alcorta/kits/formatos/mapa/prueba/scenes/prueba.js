/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Prueba del kit: otro tema (una isla del tesoro), con otro mapa, usando solo tinta.js, mapa.js y figuras.js. Sin voz.
(() => {
  const I = TINTA, Q = I.PAL;
  const CARTA = MAPA.build({
    lands: [
      { id: 'isla', wob: 7, hills: 22, pts: [[250, 560], [430, 470], [640, 520], [820, 650], [860, 850], [730, 990], [560, 950], [440, 1060], [280, 1000], [190, 800]] },
      { id: 'islote1', wob: 2.5, hills: 1, pts: [[150, 1160], [230, 1140], [260, 1200], [170, 1230]] },
      { id: 'islote2', wob: 2, hills: 0, pts: [[860, 1130], [930, 1110], [960, 1170], [880, 1190]] },
      { id: 'costa', wob: 6, hills: 10, pts: [[-60, 120], [420, 120], [380, 240], [240, 300], [120, 280], [-60, 420]] },
    ],
    rose: [540, 1625, 190], rhumbs: [[540, 1625], [950, 400]],
  }, { seed: 33 });
  const RUTA = MAPA.route([[300, 330], [120, 500], [110, 900], [300, 1130], [470, 1120], [560, 1040]], { seed: 4 });
  const cam = I.track([[0, 540, 960, 1], [2.6, 540, 900, 1.2], [4.6, 600, 880, 1.5]]);
  const FR = [[0, 6, [6]], [7, 12, [11]]];
  SC.mundo = {
    noHeadline: () => true, noChrome: true, label: '',
    back(T_, K, t) {
      const c = cam(t), u = E.inOutSine(clamp(t / 3.4)), a = RUTA.at(u), go = clamp((t - 3.3) / 0.3);
      K.setTransform(1, 0, 0, 1, 0, 0);
      K.save(); K.translate(540, 960); K.scale(c.z, c.z); K.translate(-c.x, -c.y);
      K.drawImage(CARTA.canvas, 0, 0, 1080, 1920);
      MAPA.waves(K, CARTA, t);
      FIG.monster(K, 800, 1120, 0.5, { t, up: E.outCubic(clamp((t - 0.6) / 0.9)) });
      MAPA.ink(K, RUTA, 0, u, c.z);
      // la X del tesoro se escribe y dos personajes la miran
      if (go > 0) { const s = E.outBack(go); K.strokeStyle = Q.red; K.lineWidth = 14; K.lineCap = 'round'; K.beginPath(); K.moveTo(640 - 30 * s, 880 - 30 * s); K.lineTo(640 + 30 * s, 880 + 30 * s); K.moveTo(640 + 30 * s, 880 - 30 * s); K.lineTo(640 - 30 * s, 880 + 30 * s); K.stroke(); }
      FIG.man(K, 470, 840, 0.95, { hat: 'feather', beard: true, flip: true, armF: 90 + Math.sin(t * 3) * 8, walk: t < 3 ? t * 7 : null, t });
      FIG.man(K, 410, 836, 0.82, { hat: 'band', col: Q.tan, flip: true, armF: 40, walk: t < 3 ? t * 7 + 1 : null, t });
      FIG.ship(K, a.x - 20, a.y + 8, 0.34, { t, flip: Math.cos(a.ang) > 0.2, seed: 3 });
      K.restore();
      I.cartela(K, ['EL TESORO', 'PERDIDO'], 540, 242, { t, size: 118, cols: [Q.ink, Q.red], lead: 1.3 });
      FIG.wind(K, 880, 560, 0.85, { t, dir: -1, p: clamp(t / 0.4) });
      I.captions(K, t, FR);
      I.vignette(K);
    },
  };
})();
