/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Sticker test reel: notifications steal your focus. Four scenes on four background colours, a peel-away into the payoff.
SCENE_FILES = ['scenes/st_kit.js', 'scenes/props.js', 'scenes/adesivos.js'];
const C2 = wordAt('cada', 0, 1, frac(0.25)) - 0.08;
const C3 = wordAt('três', C2, 1, frac(0.55)) - 0.08;
const C4 = wordAt('a', wordEnd('embora', C3, 1, frac(0.7)), 1, frac(0.72)) - 0.08;
TIMELINE = () => [['cerebro', 0], ['notif', C2], ['conta', C3], ['silencio', C4]];
PHRASES = null; READOUT = null;
