/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "contador-cartoon". Starter skeleton: replace its beats with this script's own story. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/contador_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.4))) - 0.08;
TIMELINE = () => [['quarto', 0], ['dados', CUT_B]];
PHRASES = null; READOUT = null;
// one entry per repetition: [time of the word that names it, n]
window.CC_COUNT = [[0.05, 1], [CUT_B + 0.1, 2]];
CC_COUNT.forEach(([t]) => cue(t, 'tick', -2));
cue(CUT_B - 0.1, 'swoosh', -6);
