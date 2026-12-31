/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "juego-de-mesa". Starter skeleton: one board, the pawn moves one stretch per beat. Replace the squares, cards and gags with
// this script's own (see ejemplo/). Cue everything on words (build/word_index.txt).
SCENE_FILES = ['scenes/jm_kit.js', 'scenes/inicio.js'];
let CUT_B = sentenceAfter(Math.max(1.6, frac(0.3))) - 0.08;
if (!(CUT_B > 1.2 && CUT_B < frac(0.72))) CUT_B = wi(Math.max(1, WORDS.findIndex(w => w.s >= frac(0.45)))) - 0.08;   // short script: cut mid-way
TIMELINE = () => [['abre', 0], ['jogo', CUT_B]];
PHRASES = null; READOUT = null;
