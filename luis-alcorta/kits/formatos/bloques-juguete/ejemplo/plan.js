/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the bloques-juguete kit (pt-BR): why an arch bridge holds so much weight. Each beat is built on the table
// piece by piece in stop-motion; hard cuts between set-ups.
export default function plan() {
  return {
    beats: [
      { id: 'pergunta', t0: 0 },
      { id: 'viga', at: 'Comece', transition: 'cut' },
      { id: 'dobra', at: 'Coloque', transition: 'cut' },
      { id: 'arco', at: 'Agora monte', transition: 'cut' },
      { id: 'escorre', at: 'O peso', transition: 'cut' },
      { id: 'anos', at: 'Por isso', transition: 'cut' },
    ],
    keys: ['arco', 'viga', 'dobra', 'pedra', 'escorre', 'mil'],
  };
}
