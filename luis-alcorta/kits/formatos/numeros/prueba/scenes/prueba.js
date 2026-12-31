/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
(() => {
  const { COL, roller, word, slamWord, dial, persona, hit, flash, spray, tunnel, setCaps, scene, geo } = NQ;
  const n = WORDS.length, HIT = wi(Math.min(5, n - 1));        // "cien mil" más o menos a un tercio
  setCaps([[0, 8, { em: [4, 5, 6], swap: { 3: '', 4: '100.000', 5: '', 6: 'veces' } }], [8, n - 1, { em: [n - 1] }]]);
  hit(HIT, 1.6, 'boom'); flash(HIT, COL.pink, 0.4);
  scene('corazon', { color: COL.pink, in: 0, bgo: () => ({ rush: 1.4, gy: 640 }),
    draw(c, t) {
      const beat = 1 + Math.max(0, Math.sin(t * 9)) ** 6 * 0.14;
      tunnel(c, t, (k, i, x, y, s, a) => word(k, i % 2 ? '1' : '0', x, y, { size: 70 * s, color: COL.pink, a: a * 0.5, glow: 0 }), { n: 22, speed: 0.8 });
      spray(c, t, HIT, { x: 540, y: 300, n: 26, color: COL.pink, chars: ['0'], size: 80, speed: 1500, life: 0.8 });
      roller(c, t < HIT ? Math.floor(geo(1, 1e5, t / HIT)) : 1e5, 540, 300, { cur: '', size: 260, sy: 1.15, maxW: 930, color: COL.pink, s: t >= HIT ? NQ.slam(t - HIT, 1.5, 0.15).s : 1, glow: 50 });
      slamWord(c, 'LATIDOS', 540, 500, t - HIT, { size: 130, color: COL.white, from: 1.6 });
      dial(c, 800, 780, 150, { turn: t * 1.3, color: COL.pink, center: '1', sub: 'DÍA', centerSize: 120 });
      c.save(); c.translate(380, 1040); c.scale(beat, beat); persona(c, 0, 0, 1.3, t, { look: [0.7, -0.5], mouth: t > HIT ? 'o' : 'flat', brow: t > HIT ? 1 : 0, hoodie: '#8E3BFF', age: 0.25 }); c.restore();
    } });
})();
