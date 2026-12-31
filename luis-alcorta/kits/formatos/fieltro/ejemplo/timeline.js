/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Felt test reel: the body's defence team. Four felt boards, cued on words.
SCENE_FILES = ['scenes/felt_kit.js', 'scenes/defesa.js'];
const C1 = wordAt('Quando', 1, 1, frac(0.17)) - 0.1;
const C2 = wordAt('Eles', C1, 1, frac(0.42)) - 0.1;
const C3 = wordAt('Por', C2, 1, frac(0.7)) - 0.1;
TIMELINE = () => [['corpo', 0], ['virus', C1], ['cerco', C2], ['forte', C3]];
PHRASES = [[0, 2, [1]], [3, 6, [4, 6]], [7, 10, [9]], [11, 15, [12, 13]], [16, 19, [17]], [20, 21, [21]], [22, 26, [26]], [27, 30, [29]], [31, 33, [33]], [34, 39, [39]]];
READOUT = null;
cue(C1 - 0.3, 'swoosh', -4); cue(C2 - 0.05, 'whoosh', -8); cue(C3 - 0.3, 'swoosh', -4);
