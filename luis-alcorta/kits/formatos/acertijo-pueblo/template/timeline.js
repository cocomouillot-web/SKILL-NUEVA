/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "acertijo-pueblo". Starter skeleton: replace its riddle, rules and moves with this script's own. Everything is cued on words
// (build/word_index.txt). Two scenes on one continuous stage: the riddle (with a think pause) and the solution.
SCENE_FILES = ['scenes/pueblo_kit.js', 'scenes/inicio.js'];
const AP_CUT = sentenceAfter(Math.max(2.5, frac(0.45))) - 0.08;
TIMELINE = () => [['enigma', 0], ['resposta', AP_CUT]];
PHRASES = null; READOUT = null;
cue(AP_CUT - 0.05, 'whoosh', -6);
