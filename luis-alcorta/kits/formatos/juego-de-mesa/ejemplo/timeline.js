/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Board-game test reel: your money is a board game. One board, five scenes; the camera follows the red pawn along the path.
SCENE_FILES = ['scenes/jm_kit.js', 'scenes/props.js', 'scenes/tabuleiro.js'];
const C2 = wordAt('cada', 0, 1, frac(0.15)) - 0.1;
const C3 = wordAt('mas', C2, 1, frac(0.35)) - 0.1;
const C4 = wordAt('parcelar', C3, 1, frac(0.6)) - 0.1;
const C5 = wordAt('a', wordEnd('jogar', C4, 1, frac(0.75)), 1, frac(0.76)) - 0.1;
TIMELINE = () => [['abre', 0], ['avanca', C2], ['volta', C3], ['pausa', C4], ['vence', C5]];
END_AT = VO_END + 1.1;   // let the pawn reach the trophy and the confetti fall
PHRASES = null; READOUT = null;
