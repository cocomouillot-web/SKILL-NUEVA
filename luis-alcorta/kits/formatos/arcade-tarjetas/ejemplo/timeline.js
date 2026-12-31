/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the arcade-tarjetas format (pt-BR): three habits as three cards, from common to legendary. Five scenes, one per sentence.
SCENE_FILES = ['scenes/cards_kit.js', 'scenes/historia.js'];
const C1 = sentenceAfter(1.2) - 0.08;                 // "Carta comum..."
const C2 = sentenceAfter(C1 + 1.0) - 0.08;            // "Carta rara..."
const C3 = sentenceAfter(C2 + 1.0) - 0.08;            // "E a carta lendária..."
const C4 = sentenceAfter(C3 + 1.5) - 0.08;            // "Junte as três..."
const CUTS = [C1, C2, C3, C4];
TIMELINE = () => [['pacote', 0], ['comum', C1], ['rara', C2], ['lendaria', C3], ['colecao', C4]];
PHRASES = null; READOUT = null;
CUTS.forEach(c => cue(c - 0.05, 'swoosh', -7));
