/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "reto-neon". Starter skeleton: replace its beats with this script's own game. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/challenge_kit.js', 'scenes/inicio.js'];
const RX_CUT = sentenceAfter(Math.max(2.4, frac(0.58))) - 0.1;     // the game → the answer
TIMELINE = () => [['jogo', 0], ['resposta', RX_CUT]];
PHRASES = null; READOUT = null;
cue(RX_CUT - 0.08, 'whoosh', -5);
