/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the noche-violeta format (pt-BR): "your brain decides before you". Four scenes, cut on sentence starts.
SCENE_FILES = ['scenes/night_kit.js', 'scenes/historia.js'];
const C1 = sentenceAfter(1.2) - 0.06;                         // "Em um estudo..."
const C2 = sentenceAfter(C1 + 1.5) - 0.06;                    // "Primeiro, ele junta padrões."
const C3 = Math.max(C2 + 2.4, wordAt('E', C2 + 2.2, 1, frac(0.85)) - 0.06);   // "E só então você sente que decidiu."
TIMELINE = () => [['mesa', 0], ['segundos', C1], ['padroes', C2], ['decidiu', C3]];
PHRASES = null; READOUT = null;
[C1, C2, C3].forEach(c => cue(c - 0.08, 'swoosh', -6));
