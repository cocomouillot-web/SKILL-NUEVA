/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Format "miniatura-tiltshift". Starter skeleton: two beats that prove the kit runs with any script. Replace them with this
// reel's own story told by the city (what moves, when, where). Beats are cued on WORDS; hard cuts with the clock jumping read best.
export default function plan({ sentences, end }) {
  const cut = sentences.length > 1 ? sentences[1].t0 : end * 0.5;
  return [
    { id: 'cidade', t0: 0 },
    { id: 'praca', t0: cut, transition: 'cut' },
  ];
}
