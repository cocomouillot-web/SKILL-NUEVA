/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Por que o café ficou tão caro?" · editorial-collage test reel. Torn-sheet cuts into the harvest and into the price chart.
SCENE_FILES = ['scenes/collage_kit.js', 'scenes/cafe.js'];
const CE_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4)) - 0.08;
TIMELINE = () => [['caro', 0], ['seca', CE_S(1)], ['graos', CE_S(2)], ['preco', CE_S(3)], ['balcao', CE_S(4)]];
PHRASES = null; READOUT = null;
