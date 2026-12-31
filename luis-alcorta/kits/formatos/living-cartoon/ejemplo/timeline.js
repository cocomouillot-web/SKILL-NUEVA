/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "living-cartoon" · finished example (pt-BR): "um mês sem celular". Four scenes, all cued on words.
SCENE_FILES = ['scenes/living_kit.js', 'scenes/historia.js'];
const LC_D1 = wordAt('dia', 0, 1, frac(0.22)) - 0.08;
const LC_D7 = wordAt('dia', LC_D1 + 0.3, 1, frac(0.45)) - 0.08;
const LC_D30 = wordAt('dia', LC_D7 + 0.3, 1, frac(0.68)) - 0.08;
TIMELINE = () => [['pergunta', 0], ['dia1', LC_D1], ['dia7', LC_D7], ['dia30', LC_D30]];
PHRASES = null; READOUT = null;
cue(LC_D1 - 0.08, 'whoosh', -6); cue(LC_D7 - 0.08, 'whoosh', -6); cue(LC_D30 - 0.08, 'whoosh', -6);
