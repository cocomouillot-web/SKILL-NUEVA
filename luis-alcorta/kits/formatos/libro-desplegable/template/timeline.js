/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "libro-desplegable" (pop-up book). Starter skeleton: replace its beats with this script's own story. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/popup_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.45))) - 0.05;
TIMELINE = () => [['pagina_a', 0], ['pagina_b', CUT_B]];
PHRASES = null; READOUT = null;
cue(CUT_B - 0.05, 'swoosh', -4);
