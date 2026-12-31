/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "A curva do esquecimento" · whiteboard test reel. Cuts sit just before sentences 1, 2 and 4.
SCENE_FILES = ['scenes/whiteboard_kit.js', 'scenes/curva.js'];
const CV_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 6)) - 0.08;
TIMELINE = () => [['hook', 0], ['curva', CV_S(1)], ['revisa', CV_S(2)], ['fim', CV_S(4)]];
PHRASES = null; READOUT = null;
