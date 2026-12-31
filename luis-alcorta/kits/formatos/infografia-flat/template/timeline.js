/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "infografia-flat". Starter skeleton: one long poster, two sections; replace its blocks with this script's own facts.
SCENE_FILES = ['scenes/info_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.4))) - 0.05;
TIMELINE = () => [['poster_a', 0], ['poster_b', CUT_B]];
PHRASES = null; READOUT = null;
cue(CUT_B, 'whoosh', -6);
