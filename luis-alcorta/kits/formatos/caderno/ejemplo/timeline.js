/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Três truques pra estudar" · notebook test reel. One scene per sentence.
SCENE_FILES = ['scenes/caderno_kit.js', 'scenes/estudo.js'];
const EST_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 5)) - 0.08;
TIMELINE = () => [['capa', 0], ['um', EST_S(1)], ['dois', EST_S(2)], ['tres', EST_S(3)], ['fim', EST_S(4)]];
PHRASES = null; READOUT = null;
