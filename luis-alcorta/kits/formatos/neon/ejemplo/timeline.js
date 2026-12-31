/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the neon format (pt-BR): the history of the neon sign. Four scenes, each cut is a "power cut" of the signs.
SCENE_FILES = ['scenes/neon_kit.js', 'scenes/historia.js'];
const C1 = sentenceAfter(3.8) - 0.08;                 // "O gás neon..."
const C2 = sentenceAfter(C1 + 3.5) - 0.08;            // "Em poucos anos..."
const C3 = sentenceAfter(C2 + 2.5) - 0.08;            // "E até hoje..."
const CUTS = [C1, C2, C3];
TIMELINE = () => [['paris', 0], ['gas', C1], ['cidade', C2], ['anos', C3]];
PHRASES = null; READOUT = null;
CUTS.forEach(c => cue(c - 0.1, 'whoosh', -6));
