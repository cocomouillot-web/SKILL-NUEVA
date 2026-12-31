/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// conversa test reel: the "new number" scam, told on mom's phone. Word indices from build/word_index.txt.
SCENE_FILES = ['scenes/cv_kit.js', 'scenes/golpe.js'];
const C_CHAT = wi(10) - 0.1;
TIMELINE = () => [['tela', 0], ['chat', C_CHAT]];
END_AT = wiE(46) + 1.9;
PHRASES = null; READOUT = null;
cue(C_CHAT - 0.05, 'whoosh', -3);
