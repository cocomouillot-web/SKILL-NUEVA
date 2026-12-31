/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the synthwave format (pt-BR): your phone vs the computer that went to the Moon. Four scenes, each cut is a grid warp.
SCENE_FILES = ['scenes/synth_kit.js', 'scenes/historia.js'];
const C1 = sentenceAfter(2.5) - 0.08;                 // "Em 1969..."
const C2 = sentenceAfter(C1 + 2) - 0.08;              // "O seu tem..."
const C3 = sentenceAfter(C2 + 1.5) - 0.08;            // "E a gente..."
const CUTS = [C1, C2, C3];
TIMELINE = () => [['lua', 0], ['memoria', C1], ['milhao', C2], ['gato', C3]];
PHRASES = null; READOUT = null;
CUTS.forEach(c => cue(c - 0.12, 'whoosh', -5));
