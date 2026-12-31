/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// This reel's board and its own props: the money board (squares named for the script), a credit-card square art and a
// "golden rule" card icon. Globals are prefixed jmx.
(() => {
  const P = JM.pal;
  const tiles = [];
  tiles[1] = { icon: 'coin' }; tiles[2] = { icon: 'heart' }; tiles[3] = { icon: 'coin' }; tiles[4] = { icon: 'star' };
  tiles[5] = { icon: 'coin', label: 'SALÁRIO', col: P.green }; tiles[6] = { icon: 'question', label: 'CARTA', col: P.purple };
  tiles[7] = { icon: 'card', label: 'JUROS', col: P.red }; tiles[8] = { icon: 'clock', label: 'PAUSA', col: P.blue };
  tiles[9] = { icon: 'gift' }; tiles[11] = { icon: 'cart', label: 'COMPRAS' }; tiles[12] = { icon: 'back', col: P.red };
  tiles[14] = { icon: 'home' }; tiles[15] = { icon: 'bolt' }; tiles[17] = { icon: 'star' }; tiles[19] = { icon: 'coin' };
  tiles[20] = { icon: 'fwd' }; tiles[22] = { icon: 'star', label: 'RESERVA', col: P.teal };
  window.jmxB = JM.board({ path: JM.snake({ cols: 4, rows: 6 }), tiles, title: 'o jogo do dinheiro' });
  // a generic credit card drawn for the card face (no brand, no logo)
  window.jmxCredit = (c, s = 1) => { c.save(); c.scale(s, s); c.rotate(-0.12);
    JM.rr(c, -70, -46, 140, 92, 12); c.fillStyle = '#3a3f8f'; c.fill(); JM.rr(c, -70, -46, 140, 92, 12); c.lineWidth = 5; c.strokeStyle = P.ink; c.stroke();
    c.fillStyle = '#20245a'; c.fillRect(-70, -26, 140, 18); JM.rr(c, -54, 2, 30, 22, 5); c.fillStyle = P.gold; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; for (let k = 0; k < 4; k++) JM.rr(c, -54 + k * 28, 32, 22, 7, 3), c.fill();
    c.font = JM.font(30, 400, 'Anton'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.red; c.save(); c.translate(40, 8); c.rotate(0.12); c.fillText('%', 0, 0); c.restore(); c.restore(); };
  // golden rule: a piggy jar with a 10% tag
  window.jmxJar = (c, s = 1) => { c.save(); c.scale(s, s);
    JM.rr(c, -52, -50, 104, 110, 30); c.fillStyle = 'rgba(210,235,255,0.9)'; c.fill(); c.lineWidth = 5; c.strokeStyle = P.ink; c.stroke();
    JM.rr(c, -40, -70, 80, 22, 8); c.fillStyle = P.gold; c.fill(); c.stroke(); c.fillStyle = P.ink; c.fillRect(-18, -64, 36, 6);
    for (let k = 0; k < 4; k++) { JM.ell(c, -18 + (k % 2) * 34, 40 - k * 16, 22, 9); c.fillStyle = '#f5bd32'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#b8811c'; c.stroke(); }
    JM.rr(c, 10, -30, 56, 34, 8); c.fillStyle = P.red; c.fill(); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke();
    c.font = JM.font(24, 400, 'Anton'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('10%', 38, -12); c.restore(); };
})();
