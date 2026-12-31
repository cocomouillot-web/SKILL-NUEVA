/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "cartoon-presentador" (cartoon host). Starter skeleton: replace its beats with this script's own show. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/cp_kit.js', 'scenes/inicio.js'];
let CUT_B = sentenceAfter(Math.max(1.6, frac(0.3))) - 0.08;
if (!(CUT_B > 1.2 && CUT_B < frac(0.72))) CUT_B = wi(Math.max(1, WORDS.findIndex(w => w.s >= frac(0.45)))) - 0.08;   // short script: cut mid-way
TIMELINE = () => [['abre', 0], ['lista', CUT_B]];
PHRASES = null; READOUT = null;
cue(CUT_B - 0.15, 'whoosh', -4);
