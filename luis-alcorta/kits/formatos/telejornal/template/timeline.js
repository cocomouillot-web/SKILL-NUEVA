/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "telejornal". Starter skeleton: replace its beats with this script's own story. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/tj_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(2.2, frac(0.42))) - 0.05;
TIMELINE = () => [['estudio', 0], ['grafico', CUT_B]];
PHRASES = null; READOUT = null;
cue(0.02, 'impact', -4); cue(CUT_B - 0.2, 'whoosh', -3);
