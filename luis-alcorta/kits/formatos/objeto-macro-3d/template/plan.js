/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "objeto-macro-3d". Starter skeleton: two beats that prove the kit runs with any script. Replace them with this
// script's own object and the ONE part that explains it. Beats are cued on WORDS; hard cuts and short whips read best.
export default function plan({ sentences, end }) {
  const cut = sentences.length > 1 ? sentences[1].t0 : end * 0.5;
  return [
    { id: 'peca', t0: 0 },
    { id: 'medida', t0: cut, blend: 0.5, whip: 6 },
  ];
}
