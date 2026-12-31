/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "carrera-carriles". Starter skeleton: replace its lanes, labels and endings with this script's own comparison.
// Everything is cued on words (build/word_index.txt). One race object for the whole reel: the runners never jump at a cut.
SCENE_FILES = ['scenes/race_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.45))) - 0.08;
TIMELINE = () => [['largada', 0], ['final', CUT_B]];
PHRASES = null; READOUT = null;
cue(0.02, 'whoosh', -4);
