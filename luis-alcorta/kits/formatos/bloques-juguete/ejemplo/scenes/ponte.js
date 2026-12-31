/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Shared set-ups for the arch-bridge reel: two piers, a deck, the arch stones (keystone last), the heavy weight block.
import * as K from './kit/bloques.js';
export const R = 3.2;                                    // arch radius (to the middle of the stones)
export function piers(x = 4.6, h = 3) { const L = []; for (const s of [-1, 1]) for (let y = 0; y < h; y++) L.push({ shape: 'cube', color: y % 2 ? K.C.white : K.C.blue, pos: [s * x, y, 0], scale: 1 }); return L; }
export function archStones() { return K.arch({ x: 0, z: 0, r: R, n: 9, depth: 1.4, colors: [K.C.red, K.C.blue, K.C.green, K.C.orange] }); }
export const ARCH_ORDER = [0, 8, 1, 7, 2, 6, 3, 5, 4];     // build from both feet, keystone last
export function bridge() { return [...archStones(), { shape: 'plank', color: K.C.white, pos: [0, R + 0.6, 0], size: [9.6, 0.45, 1.6] }]; }
export function weight() { return [{ shape: 'block', color: K.C.black, pos: [0, 0, 0], size: [1.6, 1.6, 1.6] }]; }
// the arch centre line as a curve k: 0 = left foot .. 1 = right foot (for marching arrows)
export const along = (k, y0 = 0) => { const a = Math.PI * (1 - k); return [Math.cos(a) * R, y0 + Math.sin(a) * R, 0.95]; };
