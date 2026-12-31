/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O concreto romano" · mosaic test reel. Falling-tile cuts into the volcano and into the harbour.
SCENE_FILES = ['scenes/mosaic_kit.js', 'scenes/concreto.js'];
const MS_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4)) - 0.08;
TIMELINE = () => [['cimento', 0], ['vulcao', MS_S(1)], ['mar', MS_S(2)], ['portos', MS_S(3)]];
PHRASES = null; READOUT = null;
