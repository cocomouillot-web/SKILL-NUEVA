/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "isometrico". Starter skeleton: two dioramas joined by a turntable spin. Replace the pieces with this script's own place.
SCENE_FILES = ['scenes/iso_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.4))) - 0.05;
TIMELINE = () => [['iso_a', 0], ['iso_b', CUT_B]];
PHRASES = null; READOUT = null;
cue(CUT_B - 0.2, 'whoosh', -6);
