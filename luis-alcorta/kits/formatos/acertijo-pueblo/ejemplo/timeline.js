/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the acertijo-pueblo format (pt-BR): "7 L and 3 L jugs, measure exactly 1 L". Two scenes on one continuous stage:
// the riddle (rules, think pause) and the solution (four moves). The cut is on "Pronto?".
SCENE_FILES = ['scenes/pueblo_kit.js', 'scenes/acertijo.js'];
const AP_CUT = wordAt('pronto', 2, 1, frac(0.5)) - 0.08;
TIMELINE = () => [['problema', 0], ['solucao', AP_CUT]];
PHRASES = null; READOUT = null;
cue(AP_CUT - 0.05, 'whoosh', -6);
