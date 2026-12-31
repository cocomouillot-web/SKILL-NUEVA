/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Por que o céu é azul?" · chalkboard test reel. One scene per sentence; cuts sit just before each sentence starts.
SCENE_FILES = ['scenes/giz_kit.js', 'scenes/ceu.js'];
const CEU_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 6)) - 0.08;
TIMELINE = () => [['hook', 0], ['luz', CEU_S(1)], ['espalha', CEU_S(2)], ['lado', CEU_S(3)], ['tarde', CEU_S(4)]];
PHRASES = null; READOUT = null;
