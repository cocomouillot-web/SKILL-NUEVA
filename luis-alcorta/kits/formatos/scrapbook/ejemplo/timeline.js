/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Scrapbook test reel: grandma's first trip at seventy. Four album pages, a fresh page slides over at each cut, everything cued on words.
SCENE_FILES = ['scenes/scrapbook_kit.js', 'scenes/album.js'];
const C1 = sentenceAfter(wordAt('anos', 1, 1, frac(0.3))) - 0.1;
const C2 = sentenceAfter(wordAt('mar', C1, 1, frac(0.65))) - 0.1;
const C3 = sentenceAfter(wordAt('família', C2, 1, frac(0.85))) - 0.1;
TIMELINE = () => [['viagem', 0], ['guardou', C1], ['album', C2], ['tarde', C3]];
PHRASES = [[0, 3, [1]], [4, 10, [7]], [11, 13, [12]], [14, 16, [15]], [17, 20, [18]], [21, 24, [22]], [25, 28, [28]], [29, 31, [31]], [32, 37, [37]], [38, 42, [40]]];
READOUT = null;
cue(C1 - 0.3, 'swoosh', -3); cue(C2 - 0.3, 'swoosh', -3); cue(C3 - 0.3, 'swoosh', -3);
