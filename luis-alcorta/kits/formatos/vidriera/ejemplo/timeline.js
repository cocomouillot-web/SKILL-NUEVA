/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "As histórias em vidro" · stained-glass test reel. Lead-lattice cuts into the rose window and into the dark window that the sun lights.
SCENE_FILES = ['scenes/glass_kit.js', 'scenes/vitral.js'];
const VT_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4)) - 0.08;
TIMELINE = () => [['ler', 0], ['vidro', VT_S(1)], ['metal', VT_S(2)], ['sol', VT_S(3)]];
PHRASES = null; READOUT = null;
