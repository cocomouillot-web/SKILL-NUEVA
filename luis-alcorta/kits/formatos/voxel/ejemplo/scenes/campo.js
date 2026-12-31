/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Tudo começa num campo de trigo": rows of wheat pop up in a wave, the heads ripen from green to gold on "trigo" and
// sway; BLOCO walks the edge with a sack. Camera low along the rows.
import * as V from './kit/voxel.js';
import { stalk, head, sack, CR } from './pao.js';
const isle = V.island({ w: 18, d: 14, seed: 11, flat: true }), S = [stalk(1), stalk(2)], H = head(), sk = sack(), fence = V.model([...Array(15)].map((_, i) => [i - 7, 0, 0, i % 2 ? '#b07a45' : '#8a5a33']));
let tt, tc0;
export default {
  init(ctx, spec) {
    V.world(ctx);
    tt = spec.cue('trigo', 0.4); tc0 = spec.cue('campo', 0.2);
    ctx.sfx(tc0, 'swoosh', 0.4); ctx.sfx(tt, 'shimmer', 0.5);
  },
  update(ctx, t, spec) {
    if (!V.own(t, spec)) return;
    const U = ctx.U;
    V.frame(ctx, t, { sky: 'day', focus: [0, 2, 0] });
    V.draw(isle, { build: V.buildK(t, spec.t0 - 0.3, 0.55) });
    V.draw(fence, { pos: [0, 1, 6], build: V.buildK(t, spec.t0, 0.5) });
    const ripe = U.smooth(U.inv(tt - 0.2, tt + 0.5, t));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
      const x = -7 + i * 1.75, z = -5 + j * 1.9, b = V.buildK(t, spec.t0 + 0.1 + i * 0.06 + j * 0.03, 0.35);
      if (b <= 0) continue;
      const s = S[(i + j) % 2], sw = Math.sin(t * 2.4 + i * 0.6 + j * 0.4) * 0.35;
      V.draw(s, { pos: [x, 1, z], build: b, drop: 3 });
      V.draw(H, { pos: [x + sw, 1 + 3 + ((i + j) % 2), z], build: b, drop: 3, tint: CR.stem, tintK: 1 - ripe });
    }
    V.bloco(ctx, t, { pos: [U.lerp(-9, 3, U.inv(spec.t0, spec.t1, t)), 1, 7.5], yaw: Math.PI / 2, walk: 2.2, carry: sk });
    V.chip(ctx, 'trigo', 'trigo', { color: CR.wheat, y: 1290, alpha: V.win(t, tt, spec.t1, 0.2, 0.1), scale: 1 + 0.1 * U.pulse(t, tt, 7) });
  },
  camera(ctx, t, spec) {
    const U = ctx.U, tc = U.clamp(t, spec.t0, spec.t1), k = U.easeInOut(U.inv(spec.t0, spec.t1, tc));
    return V.drift(V.iso([0, 2.5, 0], { dist: 74 - 8 * k, az: -38 + 30 * k, el: 22 + 8 * k }), t, 0.3);
  },
};
