/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Shared models for the bread reel (built once). Every model is a cube list: V.model([[x, y, z, '#hex', glow], ...]).
import * as V from './kit/voxel.js';
const C = V.C;
export const CR = { crust: '#d98a36', crustD: '#b86a24', crumb: '#f6dfae', score: '#f2bf6c', dough: '#f4e6c8', doughD: '#e8d4ad',
  brick: '#c85a3e', brickD: '#a8452f', fire: '#ff9a3c', fireL: '#ffd27a', wheat: '#f0c04a', wheatD: '#d9a12f', stem: '#9cc45a',
  awnA: '#ff6b5a', awnB: '#fff4e2', flour: '#fbf7ee', sack: '#e8dcc0', sackD: '#cbbd9c' };
export function bread({ len = 7 } = {}) {   // a roll drawn at scale 0.5 (twice the cube resolution): len = length in cubes at scale 1
  const L = [], a = len, b = 5.2, c = 5.4, inside = (x, y, z) => (x / (a + 0.5)) ** 2 + (z / b) ** 2 + ((y + 0.5) / c) ** 2 <= 1;
  for (let x = -Math.ceil(a); x <= Math.ceil(a); x++) for (let z = -6; z <= 6; z++) for (let y = 0; y <= 6; y++) {
    if (!inside(x, y, z)) continue;
    const isTop = !inside(x, y + 1, z), score = isTop && y >= 3 && Math.abs(((x + z * 0.7) % 5 + 5) % 5) < 1.2 && Math.abs(z) < 3;
    L.push([x, y, z, score ? CR.score : isTop ? CR.crust : (y === 0 ? CR.crustD : CR.crust)]);
  }
  return V.model(L);
}
export function table() {
  const L = [];
  for (let x = -5; x <= 5; x++) for (let z = -4; z <= 4; z++) L.push([x, 3, z, (x + 50) % 2 ? C.woodL : '#c48a52']);
  for (const [x, z] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) for (let y = 0; y < 3; y++) L.push([x, y, z, C.wood]);
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (x * x + z * z <= 10) L.push([x, 4, z, x * x + z * z > 6 ? '#b4bdca' : '#ccd3dd']);
  return V.model(L);
}
export function stalk(seed) {
  const L = [], h = 3 + (seed % 2);
  for (let y = 0; y < h; y++) L.push([0, y, 0, CR.stem]);
  return V.model(L);
}
export function head() { return V.model([[0, 0, 0, CR.wheat], [0, 1, 0, CR.wheatD], [0, 2, 0, CR.wheat], [0, 3, 0, CR.wheatD]]); }
export function mill() {
  const L = [];
  for (let y = 0; y < 11; y++) { const r = y < 4 ? 2 : y < 8 ? 2 : 1; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { if (Math.abs(x) < r && Math.abs(z) < r) continue; const door = z === r && x === 0 && y < 2, win = z === r && x === 0 && (y === 5 || y === 8); L.push([x, y, z, door ? C.door : win ? C.glass : (y + x + z) % 3 ? C.wall : C.wallD]); } }
  for (let s = 0; s < 3; s++) { const r = 2 - s; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) L.push([x, 11 + s, z, s % 2 ? C.roofD : C.roof]); }
  return V.model(L);
}
export function blade() {   // one sail, along +Y from the hub
  const L = [];
  for (let y = 1; y <= 7; y++) { L.push([0, y, 0, C.wood]); if (y > 2) L.push([1, y, 0, y % 2 ? '#fbf3e4' : '#efe2c8'], [2, y, 0, y % 2 ? '#efe2c8' : '#fbf3e4']); }
  return V.model(L);
}
export function sack() {
  const L = []; for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) for (let y = 0; y < 3; y++) if (!(y === 2 && Math.abs(x) + Math.abs(z) > 1)) L.push([x, y, z, y === 1 && z === 1 && x === 0 ? '#c9a24a' : (x + y) % 2 ? CR.sack : CR.sackD]);
  L.push([0, 3, 0, '#a8875a']); return V.model(L);
}
export function awning(w = 7) {
  const L = []; for (let x = -Math.floor(w / 2); x <= Math.floor(w / 2); x++) for (let z = 0; z < 2; z++) L.push([x, -z, z, (x + 50) % 2 ? CR.awnA : CR.awnB]); return V.model(L);
}
export function dough(r = 3) {
  const L = []; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) for (let y = 0; y <= r; y++) { const q = (x * x + z * z) / (r * r + 1) + (y * y) / (r * r * 0.7); if (q <= 1) L.push([x, y, z, (x + y + z) % 3 ? CR.dough : CR.doughD]); } return V.model(L);
}
export function oven() {
  const L = [], R0 = 5;
  for (let x = -R0; x <= R0; x++) for (let z = -R0; z <= R0; z++) for (let y = 0; y <= R0; y++) {
    const d = Math.sqrt(x * x + z * z + y * y * 1.1); if (d > R0 + 0.4 || d < R0 - 1.2) continue;
    const mouth = z > 0 && Math.abs(x) <= 2 && y <= 3;
    if (mouth) continue;
    L.push([x, y, z, (x + y * 2 + z) % 3 ? CR.brick : CR.brickD]);
  }
  for (let x = -R0; x <= R0; x++) for (let z = -R0; z <= R0; z++) if (x * x + z * z <= (R0 + 0.5) ** 2) L.push([x, -1, z, '#8f8a86']);
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 2; z++) if (x * x + z * z < 9) L.push([x, 0, z, (x + z) % 2 ? CR.fire : CR.fireL, 1]);
  for (let y = R0; y < R0 + 3; y++) L.push([0, y, -2, '#7d7873'], [1, y, -2, '#7d7873']);
  return V.model(L);
}
