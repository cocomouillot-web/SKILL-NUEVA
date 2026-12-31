/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Você não esquece as coisas por falta de memória." · kinetic-typography test reel. One mode and one colour per sentence.
SCENE_FILES = ['scenes/kinetic_kit.js', 'scenes/memoria.js'];
const KS = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 5)) - 0.08;
TIMELINE = () => [['poster', 0], ['atencao', KS(1)], ['pilha', KS(2)], ['tunel', KS(3)], ['pronto', KS(4)]];
PHRASES = null; READOUT = null;
