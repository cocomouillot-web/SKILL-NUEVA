/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel (pt-BR): "why an escalator step has grooves". Five shots, each cued on a word.
export default function plan() {
  return {
    beats: [
      { id: 'sulcos', t0: 0 },
      { id: 'pente', at: 'Lá em cima', blend: 0.5, whip: 6 },
      { id: 'tenis', at: 'Quando', blend: 0, transition: 'cut' },
      { id: 'lapis', at: 'Um lápis', blend: 0, transition: 'cut' },
      { id: 'vao', at: 'Nada', blend: 0.6, whip: 8 },
    ],
    keys: ['degrau', 'sulcos', 'pente', 'dente', 'empurra', 'tênis', 'lápis', 'vão'],
  };
}
