/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Comic test reel: a forgotten mess that became penicillin. Four pages, cued on words.
SCENE_FILES = ['scenes/hq_kit.js', 'scenes/props.js', 'scenes/paginas.js'];
const C2 = wordAt('quando', 0, 1, frac(0.27)) - 0.06;
const C3 = wordAt('ele', C2, 1, frac(0.6)) - 0.06;
const C4 = wordAt('aquela', C3, 1, frac(0.8)) - 0.06;
TIMELINE = () => [['p1', 0], ['p2', C2], ['p3', C3], ['p4', C4]];
PHRASES = null; READOUT = null;
