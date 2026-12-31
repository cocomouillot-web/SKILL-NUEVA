/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "caderno" (doodle notebook). Starter skeleton: replace its beats with this script's own page. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/caderno_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.35))) - 0.05;
TIMELINE = () => [['pagina_a', 0], ['pagina_b', CUT_B]];
PHRASES = null; READOUT = null;
