/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "noir" (film noir in black and white). Starter skeleton: replace its shots with this script's own story. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/noir_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.8, frac(0.35))) - 0.06;
TIMELINE = () => [['rua', 0], ['sala', CUT_B]];
PHRASES = null; READOUT = null;
