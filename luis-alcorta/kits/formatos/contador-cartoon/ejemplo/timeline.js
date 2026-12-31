/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for "contador-cartoon" (pt-BR, 5 yawns a day). Copy this file and scenes/historia.js into a project made with
// `reel new --format contador-cartoon` to see the whole pattern run. Every cut and every tick is a word.
SCENE_FILES = ['scenes/contador_kit.js', 'scenes/historia.js'];
const HX = {
  n1: wordAt('primeira', 0, 1, frac(0.15)), n2: wordAt('segunda', 0, 1, frac(0.33)), n3: wordAt('terceira', 0, 1, frac(0.5)),
  n4: wordAt('quarta', 0, 1, frac(0.7)), n5: wordAt('quinta', 0, 1, frac(0.85)),
};
// cut on the short word before the ordinal ("A primeira", "E a quinta") so it isn't left alone in the previous scene
const hxCut = t => { let i = WORDS.findIndex(w => w.s >= t - 1e-3); while (i > 0 && cleanWord(i - 1).length <= 2 && t - WORDS[i - 1].s < 0.9) { i--; t = WORDS[i].s; } return t - 0.08; };
// scene starts as constants: the scene files read them at load time (SCENES is only built after they load)
const HCUT = [['gancho', 0], ['manha', hxCut(HX.n1)], ['almoco', hxCut(HX.n2)], ['copia', hxCut(HX.n3)], ['tedio', hxCut(HX.n4)], ['noite', hxCut(HX.n5)]];
TIMELINE = () => HCUT;
PHRASES = null; READOUT = null;
window.CC_COUNT = [[wordAt('cinco', 0, 1, 0.4), 5], [HX.n1, 1], [HX.n2, 2], [HX.n3, 3], [HX.n4, 4], [HX.n5, 5]];
CC_COUNT.forEach(([t]) => cue(t, 'tick', -1));
