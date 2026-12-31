/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the ciencia-blanca format (pt-BR): rest between sets. Six scenes; content slides in on every cut (alternating sides).
SCENE_FILES = ['scenes/science_kit.js', 'scenes/estudo.js'];
const C1 = sentenceAfter(frac(0.17)) - 0.06;             // "Num estudo..."
const C2 = wordAt('Um', C1 + 1, 1, C1 + 3.4) - 0.06;     // "Um descansava..."
const C3 = wordAt('Mesmo', C2, 1, C2 + 3.8) - 0.06;      // "Mesmo treino..."
const C4 = wordAt('No', C3 + 0.5, 1, C3 + 2.1) - 0.06;   // "No fim..."
const C5 = wordAt('O', C4 + 1, 1, C4 + 5) - 0.06;        // "O segredo?"
TIMELINE = () => [['gancho', 0], ['estudo', C1], ['descanso', C2], ['treino', C3], ['resultado', C4], ['segredo', C5]];
PHRASES = null; READOUT = null;
[C1, C2, C3, C4, C5].forEach(c => cue(c - 0.04, 'whoosh', -7));
