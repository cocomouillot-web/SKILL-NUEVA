/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "vidriera" (stained glass). Starter skeleton: replace its beats with this script's own windows. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/glass_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.4))) - 0.05;
TIMELINE = () => [['vitral_a', 0], ['vitral_b', CUT_B]];
PHRASES = null; READOUT = null;
