/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the escritorio-90 format (pt-BR): multitasking is task switching. Four scenes; cuts are the grey shutdown veil.
SCENE_FILES = ['scenes/desk_kit.js', 'scenes/historia.js'];
const C1 = sentenceAfter(2.0) - 0.08;                 // "Mas o cérebro..."
const C2 = sentenceAfter(C1 + 2.5) - 0.08;            // "E cada troca custa caro."
const C3 = sentenceAfter(C2 + 0.8) - 0.08;            // "No fim do dia..."
const CUTS = [C1, C2, C3];
TIMELINE = () => [['janelas', 0], ['troca', C1], ['custo', C2], ['fim', C3]];
PHRASES = null; READOUT = null;
CUTS.forEach(c => cue(c - 0.05, 'click', -6));
