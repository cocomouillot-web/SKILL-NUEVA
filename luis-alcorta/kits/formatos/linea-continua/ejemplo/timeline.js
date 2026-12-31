/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Toda grande ideia começa pequena" · one-line test reel. One scene per sentence, but ONE line across all of them (scenes/ideia.js).
SCENE_FILES = ['scenes/oneline_kit.js', 'scenes/ideia.js'];
const ID_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 6)) - 0.08;
TIMELINE = () => [['s0', 0], ['s1', ID_S(1)], ['s2', ID_S(2)], ['s3', ID_S(3)], ['s4', ID_S(4)], ['s5', ID_S(5)]];
PHRASES = null; READOUT = null;
