/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Kit test, another topic: "why the Moon seems to follow you". Only kit parts: no voice, sample words.
import { beat, makeSet, cam, go, hop, pop, bigText, ball, slab, at, group, configureCaptions, U, jit, rnd, CREAM } from './clay.js';
import { makePerson, makeThing, addFace, makeQuestion } from './cast.js';
const HOUSES = [-22, -8, 7, 21, 36, 50];
export default beat({
  inject: () => { configureCaptions({ accent: new Set([4, 7]) }); return {}; },
  build(S) {
    makeSet(S.g, { wall: '#20285e', floor: '#3a5a4a' });
    for (let i = 0; i < 40; i++) { const st = ball(0.13 + rnd(i, 2) * 0.1, '#fff4dc', { prints: 0, wob: 0 }); st.position.set((rnd(i, 3) - 0.5) * 34, 12 + rnd(i, 4) * 16, -18); S.g.add(st); }
    S.moon = group(S.g, 7, 19.5, -12); S.moon.add(ball(4.6, '#f4e6b8'));
    for (const [x, y, r] of [[-2.8, 2.2, 0.8], [2.9, 2.2, 0.55], [3.2, -1.9, 0.7]]) { const c = ball(r, '#d9c78e'); c.scale.z = 0.3; c.position.set(x, y, Math.sqrt(Math.max(0, 21 - x * x - y * y))); S.moon.add(c); }
    S.face = addFace(S.moon, { r: 4.6, eye: 0.92, gap: 0.34, color: '#f4e6b8', cheeks: '#f0b08a' });
    S.town = group(S.g);
    HOUSES.forEach((x, i) => {
      const h = 7 + (i % 3) * 2.2, c = ['#c8553d', '#4fa8a0', '#e0a43a'][i % 3];
      S.town.add(at(slab(8, h, 6, c, 0.9), x, h / 2, -6));
      const roof = at(slab(9.4, 1.3, 7, '#5c3a26', 0.5), x, h + 0.5, -6); S.town.add(roof);
      S.town.add(at(slab(2, 2.4, 0.5, '#ffd46a', 0.4), x - 1.6, h * 0.62, -2.9));
    });
    S.tower = makeThing(S.town, { profile: [[0.001, 0], [4, 0], [4.3, 0.4], [4.3, 8], [3.4, 9.6], [1.4, 10.6], [0.001, 10.8]], color: '#b6a3ea', faceY: 5.2, faceR: 4.3, eye: 1.05, cheeks: '#f49ac0', arms: true, armY: 5.2 });
    S.p = makePerson(S.g, { scale: 0.86, shirt: '#ff6f91', pants: '#2c3a6e', hairStyle: 'long', hair: '#2c1b12', skin: '#c98a5e' });
    S.q = makeQuestion(S.g, { size: 1 });
  },
  sfx(S, add) { add(0.25, 'pop', 0.5); add(2.1, 'pop', 0.6); },
  update(S, T) {
    S.town.position.x = -T * 7;
    S.tower.set({ x: 28, z: -6, look: [-0.5, 0.2], mouth: 'smile', lid: 0.2, arms: [0.3, T > 2 ? 2.4 + Math.sin(T * 14) * 0.3 : 0.3] });
    const step = Math.floor(T * 5) % 2;
    S.p.set({ x: -2.5, z: 4, y: step ? 0.32 : 0, lean: step ? 0.03 : -0.03, tilt: -0.1, nod: -0.16, arms: step ? [0.12, 0.38] : [0.38, 0.12], look: [0.7, 0.85], lid: 0.15, mouth: T > 2.1 ? 'o' : 'smile' });
    S.moon.position.set(7 + jit(T, 8, 0.02), 19.5 + jit(T, 9, 0.02), -12);
    S.face.set({ look: [-0.7, -0.7], lid: T > 2.1 ? 0.35 : 0.1, mouth: T > 2.1 ? 'smirk' : 'smile' });
    const qk = pop(T, 2.1); S.q.group.visible = qk > 0; S.q.group.position.set(-2.5, 15.2 + hop(T, 2.1, 1), 4); S.q.group.scale.setScalar(Math.max(0.001, qk));
    bigText(S.ctx, 'tt', 'Te sigue', { y: 130, size: 150, color: CREAM, edge: '#a85c28', T, k: pop(T, 2.1) });
  },
  camera(S, T) { return cam(T, [[0, [0, 11, 84], [0, 9.4, 0]], [4.4, [0, 11, 80], [0, 9.4, 0]]]); },
});
