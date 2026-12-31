/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the cartoon-cenital format (pt-BR): "why fingers wrinkle in the bath". Four scenes, all cued on words.
SCENE_FILES = ['scenes/cenital_kit.js', 'scenes/historia.js'];
const EX_B = wordAt('parece', 0, 1, frac(0.24)) - 0.06;
const EX_C = wordAt('olha', EX_B, 1, frac(0.47)) - 0.06;
const EX_D = wordAt('uma', EX_C, 1, frac(0.75)) - 0.06;
TIMELINE = () => [['banho', 0], ['mito', EX_B], ['dentro', EX_C], ['pneu', EX_D]];
PHRASES = null; READOUT = null;
cue(EX_C - 0.12, 'whoosh', -4); cue(EX_D - 0.12, 'whoosh', -4);
