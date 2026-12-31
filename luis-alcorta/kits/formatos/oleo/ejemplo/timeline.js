/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "O azul mais caro" · oil-painting test reel. Brush-swipe cuts into the pigments, the mountains and the portrait.
SCENE_FILES = ['scenes/oil_kit.js', 'scenes/azul.js'];
const OL_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4)) - 0.08;
TIMELINE = () => [['tinta', 0], ['cores', OL_S(1)], ['pedra', OL_S(2)], ['ouro', OL_S(3)], ['reis', OL_S(4)]];
PHRASES = null; READOUT = null;
