/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Origami test reel: the thousand paper cranes legend. Four stages, cued on words.
SCENE_FILES = ['scenes/origami_kit.js', 'scenes/garcas.js'];
const C1 = wordAt('Uma', 5, 1, frac(0.3)) - 0.12;
const C2 = wordAt('Depois', C1, 1, frac(0.63)) - 0.12;
const C3 = wordIndex('quando', C2 + 1) > 0 ? wi(wordIndex('quando', C2 + 1) - 1) - 0.1 : frac(0.78);
TIMELINE = () => [['lenda', 0], ['menina', C1], ['mil', C2], ['voo', C3]];
PHRASES = [[0, 4, [4]], [5, 8, [7, 8]], [9, 13, [13]], [14, 16, [15]], [17, 20, [19]], [21, 24, [21, 23]], [25, 28, [27]], [29, 33, [31, 33]], [34, 39, [37]], [40, 45, [41]]];
READOUT = null;
cue(C1 - 0.3, 'swoosh', -4); cue(C2 - 0.05, 'whoosh', -6); cue(C3 - 0.3, 'swoosh', -4);
