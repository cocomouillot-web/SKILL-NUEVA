/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the hacker format (pt-BR): how a site checks a password without keeping it. Four scenes, glitch cuts.
SCENE_FILES = ['scenes/hacker_kit.js', 'scenes/senha.js'];
const C1 = sentenceAfter(3.6) - 0.08;                 // "Ele guarda um hash..."
const C2 = sentenceAfter(C1 + 3.0) - 0.08;            // "No login..."
const C3 = sentenceAfter(C2 + 4.0) - 0.08;            // "Por isso..."
const CUTS = [C1, C2, C3];
TIMELINE = () => [['login', 0], ['hash', C1], ['compara', C2], ['segredo', C3]];
PHRASES = null; READOUT = null;
CUTS.forEach(c => cue(c - 0.08, 'whoosh', -6));
