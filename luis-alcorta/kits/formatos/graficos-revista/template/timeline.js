/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "graficos-revista". Starter skeleton: two magazine pages with one chart each; replace the data with this script's own.
SCENE_FILES = ['scenes/revista_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.45))) - 0.05;
TIMELINE = () => [['pagina_a', 0], ['pagina_b', CUT_B]];
PHRASES = null; READOUT = null;
cue(CUT_B - 0.3, 'swoosh', -5);
