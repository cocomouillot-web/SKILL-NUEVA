/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Você aperta soneca..." · manga test reel. Page turns into the sleep cycle, the second alarm and the tired morning.
SCENE_FILES = ['scenes/manga_kit.js', 'scenes/soneca.js'];
const MA_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4)) - 0.08;
TIMELINE = () => [['soneca', 0], ['ciclo', MA_S(1)], ['alarme', MA_S(2)], ['cansado', MA_S(3)]];
PHRASES = null; READOUT = null;
