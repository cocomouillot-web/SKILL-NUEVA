/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the vhs-glitch format (pt-BR): memory is not a recording. Three scenes; cuts glitch, the second opens rewinding.
SCENE_FILES = ['scenes/vhs_kit.js', 'scenes/historia.js'];
const C1 = sentenceAfter(1.5) - 0.08;                 // "Cada vez que você lembra..."
const C2 = sentenceAfter(C1 + 3) - 0.08;              // "Por isso, duas pessoas..."
const CUTS = [C1, C2];
TIMELINE = () => [['festa', 0], ['regrava', C1], ['duas', C2]];
PHRASES = null; READOUT = null;
CUTS.forEach(c => cue(c - 0.08, 'swoosh', -6));
