/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Common per-frame calls of a beat: look, type, subtitles.
import { frame } from './mq_core.js';
import { typeBegin, captions } from './mq_type.js';
export const isCurrent = (t, spec) => t >= spec.t0 && t < spec.t1;
export function beat(ctx, t, spec, look = {}, capOpts = {}) {
  frame(ctx, look); typeBegin(ctx); captions(ctx, t, capOpts);
}
