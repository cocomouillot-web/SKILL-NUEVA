/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Prueba del kit Viaje 3D con otro tema. Solo importa del kit: planeta con anillos, sonda, hilo, cielo, texto y subtítulos.
import * as THREE from 'three';
import { setup, frame, live, aimSun, makePlanet, makeBeam, makeDot, SIGNAL } from './kit/espacio.js';
import { makeProbe } from './kit/sonda.js';
import { typeBegin, big, captions, ink, lift, note, AMBER_T } from './kit/texto.js';
import { elegir, marcas } from './kit/guion.js';

const TEXTO = { es: { uno: 'Un año en Saturno', dos: '29 de los nuestros', nota: 'no a escala' }, en: { uno: 'One year on Saturn', dos: '29 of ours', nota: 'not to scale' } };
const CUES = { es: { saturno: 3, n29: 6 }, en: { saturno: 3, n29: 6 } };
const ACENTOS = { es: [6], en: [6] };
const LUZ = new THREE.Vector3(-0.55, 0.45, 0.7).normalize();
const CENTRO = new THREE.Vector3(0, 5, 0);
const FOV = 26;
let S = null;

export default {
  init(ctx) {
    const { sky } = setup(ctx);
    S = {
      sky,
      planeta: makePlanet(ctx, { kind: 'bandas', colors: ['#6f5a3c', '#bfa06c', '#e6d3a4', '#a98a58', '#f0e2bc'], rings: { inner: 1.3, outer: 2.25 }, tilt: 0.42 }),
      sonda: makeProbe(ctx, { mast: false, whips: false }),
      hilo: makeBeam(ctx, { color: SIGNAL, width: 3 }), punto: makeDot(ctx, { color: SIGNAL, size: 40 }),
      T: elegir(ctx.reel, TEXTO),
    };
  },
  update(ctx, t, spec) {
    if (!live(t, spec)) return;
    const { U } = ctx;
    frame(ctx, t, spec, { dipIn: 0.3, dipOut: 0, bloom: 0.45, key: 2.4 });
    typeBegin(ctx);
    const K = marcas(ctx, CUES);
    S.sky.set(0.8, 0.25, 0.7, 1.2 + t * 0.01, 0.4);
    S.planeta.place(CENTRO, 16.5, 0.8 + t * 0.09, LUZ);
    const pos = new THREE.Vector3(19 - t * 0.5, 31, 6);
    S.sonda.place(pos, new THREE.Vector3(-0.3, -0.75, 0.55).normalize(), 0.4 + t * 0.02, 0.5);
    aimSun(ctx, LUZ);
    const feed = S.sonda.feedWorld(), lejos = CENTRO.clone().add(new THREE.Vector3(5, 13, 8));
    const h = U.inv(0.5, 3.2, t);
    S.hilo.set(feed, lejos, { base: 0.08, head: h, tail: 0.3, px: 3, gain: 0.9 });
    S.punto.set(feed.clone().lerp(lejos, h), { alpha: h > 0 && h < 1 ? 1 : 0, size: 40 });
    big(ctx, 'uno', S.T.uno, { y: 268, size: 96, alpha: ink(U, t, -1, spec.t1 + 1, 0.1, 0.3) });
    big(ctx, 'dos', S.T.dos, { y: 386, size: 96, color: AMBER_T, alpha: ink(U, t, K.n29 - 0.1, spec.t1 + 1, 0.45, 0.3), rise: lift(U, t, K.n29 - 0.1) });
    note(ctx, S.T.nota, ink(U, t, 0.3, spec.t1 + 1, 0.5, 0.3));
    captions(ctx, t, { accent: ACENTOS[ctx.reel.language] });
  },
  camera(ctx, t) {
    const p = ctx.U.orbit([0, 0.5, 0], 250 - 3 * t, 8 + 1.2 * t, 20, FOV);
    p.near = 2; p.far = 3000;
    return p;
  },
};
