/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Cartoon-host test reel: 3 mistakes that kill your phone battery. Five scenes, all cued on words.
SCENE_FILES = ['scenes/cp_kit.js', 'scenes/props.js', 'scenes/show.js'];
const C2 = wordAt('erro', wordEnd('celular', 0, 1, frac(0.18)), 1, frac(0.2)) - 0.08;   // 'erro' would also match 'erros' at word 1
const C3 = wordAt('erro', C2 + 0.5, 1, frac(0.36)) - 0.08;
const C4 = wordAt('erro', C3 + 0.5, 1, frac(0.6)) - 0.08;
const C5 = wordAt('corrige', C4, 1, frac(0.8)) - 0.08;
TIMELINE = () => [['abre', 0], ['um', C2], ['dois', C3], ['tres', C4], ['fecha', C5]];
PHRASES = null; READOUT = null;
