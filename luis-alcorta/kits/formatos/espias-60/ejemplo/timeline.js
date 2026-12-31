/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Spy-titles test reel: the microdot. Four title cards, cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/spy_kit.js', 'scenes/cartelas.js'];
const C2 = sentenceAfter(1.0) - 0.06;
const C3 = sentenceAfter(C2 + 0.8) - 0.06;
const C4 = sentenceAfter(C3 + 0.8) - 0.06;
TIMELINE = () => [['abre', 0], ['truque', C2], ['carta', C3], ['fim', C4]];
PHRASES = null; READOUT = null;
