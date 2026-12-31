/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O bambu chinês" · ink-and-brush test reel. An ink bloom carries the cut into the last section.
SCENE_FILES = ['scenes/sumi_kit.js', 'scenes/bambu.js'];
const BB_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 5)) - 0.08;
TIMELINE = () => [['anos', 0], ['raizes', BB_S(1)], ['sobe', BB_S(2)], ['preparo', BB_S(3)]];
PHRASES = null; READOUT = null;
