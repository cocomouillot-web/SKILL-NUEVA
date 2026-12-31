/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Pop-art test reel: the melted chocolate bar that led to the microwave oven. Four paintings, cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/pop_kit.js', 'scenes/quadros.js'];
const C2 = sentenceAfter(1.0) - 0.06;
const C3 = sentenceAfter(C2 + 0.8) - 0.06;
const C4 = wordAt('dois', C3, 1, sentenceAfter(C3 + 3)) - 0.06;
TIMELINE = () => [['radar', 0], ['bolso', C2], ['pipoca', C3], ['forno', C4]];
PHRASES = null; READOUT = null;
