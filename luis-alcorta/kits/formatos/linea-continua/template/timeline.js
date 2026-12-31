/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "linea-continua" (one-line drawing). Starter skeleton: ONE line for the whole reel, defined here and drawn by every scene.
// Replace the shapes with this script's own (one shape per idea, cued on its word: build/word_index.txt).
SCENE_FILES = ['scenes/oneline_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.4))) - 0.05;
TIMELINE = () => [['linha_a', 0], ['linha_b', CUT_B]];
PHRASES = null; READOUT = null;
