/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Embroidery test reel: "one stitch a day". Four hoops, cued on words.
SCENE_FILES = ['scenes/embroidery_kit.js', 'scenes/pontos.js'];
const C1 = wordAt('É', 2, 1, frac(0.2)) - 0.1;
const C2 = wordAt('Primeiro', C1, 1, frac(0.3)) - 0.1;
const C3 = wordAt('Você', C2, 1, frac(0.58)) - 0.1;
TIMELINE = () => [['avo', 0], ['ponto', C1], ['jardim', C2], ['olhar', C3]];
PHRASES = [[0, 5, [1, 5]], [6, 8, [8]], [9, 13, [11]], [14, 17, [17]], [18, 20, [20]], [21, 24, [22, 24]], [25, 30, [28]], [31, 36, [34]], [37, 40, [40]], [41, 44, [43]]];
READOUT = null;
cue(C1 - 0.3, 'swoosh', -4); cue(C2 - 0.05, 'whoosh', -8); cue(C3 - 0.3, 'swoosh', -4);
