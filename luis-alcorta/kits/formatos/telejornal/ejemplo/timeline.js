/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// telejornal test reel: an AI learns chess by itself. Word indices from build/word_index.txt.
SCENE_FILES = ['scenes/tj_kit.js', 'scenes/xadrez.js'];
const C_REGRAS = wi(11) - 0.1, C_DUELO = wi(19) - 0.1, C_PLACAR = wi(27) - 0.1, C_ANALISE = wi(35) - 0.1;
TIMELINE = () => [['abertura', 0], ['regras', C_REGRAS], ['duelo', C_DUELO], ['placar', C_PLACAR], ['analise', C_ANALISE]];
PHRASES = null; READOUT = null;
cue(0.02, 'impact', -2); cue(C_REGRAS - 0.2, 'whoosh', -2); cue(C_DUELO - 0.15, 'swoosh', -4); cue(C_PLACAR - 0.2, 'whoosh', -2); cue(C_ANALISE - 0.15, 'swoosh', -4);
