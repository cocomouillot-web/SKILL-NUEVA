/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the carrera-carriles format (pt-BR): three ways to learn the guitar, one race through a whole year.
// One race object (scenes/historia.js) for every scene, so the runners never jump at a cut; the cuts only reset the captions.
SCENE_FILES = ['scenes/race_kit.js', 'scenes/historia.js'];
const C_PRESSA = wordAt('Pressa', 0, 1, frac(0.18)) - 0.32;
const C_PERF = wordAt('Perfeição', C_PRESSA, 1, frac(0.42)) - 0.32;
const C_CONST = wordAt('Constância', C_PERF, 1, frac(0.65)) - 0.32;
const C_FIM = wordAt('fim', C_CONST, 1, frac(0.82)) - 0.32;
TIMELINE = () => [['largada', 0], ['pressa', C_PRESSA], ['perfeicao', C_PERF], ['constancia', C_CONST], ['final', C_FIM]];
PHRASES = null; READOUT = null;
[C_PRESSA, C_PERF, C_CONST, C_FIM].forEach(c => cue(c + 0.05, 'swoosh', -8));
