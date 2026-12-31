/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Pop-up book test reel: the girl who was afraid of the dark. Four spreads, the page turns at each cut, everything cued on words.
SCENE_FILES = ['scenes/popup_kit.js', 'scenes/conto.js'];
const C1 = wordAt('Toda', 2, 1, frac(0.25)) - 0.1;
const C2 = sentenceAfter(wordAt('floresta', C1, 1, frac(0.48))) - 0.1;
const C3 = sentenceAfter(wordAt('estrelas', C2, 1, frac(0.72))) - 0.1;
TIMELINE = () => [['quarto', 0], ['livro', C1], ['dragao', C2], ['coragem', C3]];
PHRASES = [[0, 4, [4]], [5, 9, [7]], [10, 15, [15]], [16, 20, [20]], [21, 24, [22]], [25, 31, [28]], [32, 36, [36]], [37, 39, [39]]];
READOUT = null;
cue(C1 - 0.02, 'swoosh', -3); cue(C2 - 0.02, 'swoosh', -3); cue(C3 - 0.02, 'swoosh', -3);
