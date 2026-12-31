/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "reto-neon" · example reel (pt-BR): "follow the red ball". Every cut is cued on a word of build/word_index.txt.
SCENE_FILES = ['scenes/challenge_kit.js', 'scenes/desafio.js'];
const RX_A = wordAt('agora', 0, 1, frac(0.25)) - 0.1;          // all balls turn the same colour
const RX_B = wordAt('pronto', RX_A, 1, frac(0.5)) - 0.1;       // where is it?
const RX_C = wordAt('era', RX_B, 1, frac(0.78)) - 0.1;         // reveal
TIMELINE = () => [['regra', 0], ['jogo', RX_A], ['escolha', RX_B], ['revela', RX_C]];
PHRASES = null; READOUT = null;
cue(RX_A - 0.08, 'whoosh', -6); cue(RX_B - 0.08, 'whoosh', -4);
