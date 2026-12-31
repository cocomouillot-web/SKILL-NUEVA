/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Todo desenho difícil começa com formas fáceis" · pencil sketchbook test reel. The eraser wipes the study page before the figure.
SCENE_FILES = ['scenes/sketch_kit.js', 'scenes/formas.js'];
const FM_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 5)) - 0.08;
TIMELINE = () => [['estudo', 0], ['figura', FM_S(1)], ['pronto', FM_S(4)]];
PHRASES = null; READOUT = null;
