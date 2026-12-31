/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// "Um tsunami não começa na praia" · woodblock test reel. Kasumi cloud bands carry the cuts into the sea floor and into the last wave.
SCENE_FILES = ['scenes/woodblock_kit.js', 'scenes/tsunami.js'];
const TS_S = i => (SENTENCES[i] ? SENTENCES[i].s : frac(i / 4)) - 0.08;
TIMELINE = () => [['praia', 0], ['fundo', TS_S(1)], ['alto', TS_S(2)], ['parede', TS_S(3)]];
PHRASES = null; READOUT = null;
