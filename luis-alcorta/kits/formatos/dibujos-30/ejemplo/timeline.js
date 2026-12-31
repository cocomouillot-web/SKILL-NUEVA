/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// 1930s cartoon test reel: the people paid to wake others up. Four scenes, cued on words, iris between the 2nd and 3rd.
SCENE_FILES = ['scenes/d30_kit.js', 'scenes/props.js', 'scenes/curta.js'];
const C2 = wordAt('eles', 0, 1, frac(0.42)) - 0.08;
const C3 = wordAt('aí', C2, 1, frac(0.62)) - 0.08;
const C4 = wordAt('hoje', C3, 1, frac(0.85)) - 0.08;
TIMELINE = () => [['rua', 0], ['janela', C2], ['relogio', C3], ['quarto', C4]];
PHRASES = null; READOUT = null;
