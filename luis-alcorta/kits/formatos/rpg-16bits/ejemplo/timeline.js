/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the rpg-16bits format (pt-BR): sleep is your brain's save point. Four scenes; cuts are a mosaic or a power-off.
SCENE_FILES = ['scenes/rpg_kit.js', 'scenes/historia.js'];
const C1 = sentenceAfter(1.5) - 0.08;                 // "Enquanto você dorme..."
const C2 = sentenceAfter(C1 + 2.5) - 0.08;            // "Dormir menos de seis horas..."
const C3 = sentenceAfter(C2 + 1.5) - 0.08;            // "No dia seguinte..."
const CUTS = [C1, C2, C3];
TIMELINE = () => [['vila', 0], ['quarto', C1], ['batalha', C2], ['save', C3]];
PHRASES = null; READOUT = null;
cue(C1 - 0.2, 'riser', -8); cue(C3 - 0.1, 'whoosh', -6);
