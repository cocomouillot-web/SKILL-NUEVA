/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Newspaper test reel: the solar storm of September 1859. Cued on words.
SCENE_FILES = ['scenes/jornal_kit.js', 'scenes/pecas.js', 'scenes/edicao.js'];
const C2 = wordAt('o', wordAt('terra', 0, 1, frac(0.2)), 1, frac(0.22)) - 0.06;
const C4 = wordAt('e', wordAt('papel', 0, 1, frac(0.53)), 1, frac(0.56)) - 0.06;
TIMELINE = () => [['capa', 0], ['ceu', C2], ['recorte', C4]];
PHRASES = null; READOUT = null;
