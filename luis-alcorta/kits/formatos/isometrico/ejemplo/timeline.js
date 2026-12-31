/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// isometrico test reel: how a parcel arrives in one day. 5 dioramas joined by turntable spins.
SCENE_FILES = ['scenes/iso_kit.js', 'scenes/entrega.js'];
const C2 = wi(12) - 0.15, C3 = wi(22) - 0.15, C4 = wi(33) - 0.15, C5 = wi(40) - 0.15;
TIMELINE = () => [['casa', 0], ['galpao', C2], ['esteira', C3], ['cidade', C4], ['manha', C5]];
PHRASES = [[0, 7, [7]], [8, 11, [11]], [12, 14, [13]], [15, 21, [16]], [22, 25, [25]], [26, 28, [28]], [29, 32, [32]], [33, 34, [34]], [35, 39, [38]], [40, 44, [42]], [45, 49, [49]]];
READOUT = null;
for (const c of [C2, C3, C4, C5]) cue(c - 0.25, 'whoosh', -7);
