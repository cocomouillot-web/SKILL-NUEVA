/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the miniatura-tiltshift kit (pt-BR): one day of a city in twenty seconds. Hard cuts, the clock jumps between
// beats and races inside each one.
export default function plan() {
  return {
    beats: [
      { id: 'maquete', t0: 0 },
      { id: 'manha', at: 'Às sete', transition: 'cut' },
      { id: 'praca', at: 'Ao meio-dia', transition: 'cut' },
      { id: 'avenida', at: 'Às seis', transition: 'cut' },
      { id: 'noite', at: 'E à noite', transition: 'cut' },
      { id: 'dia', at: 'Um dia', transition: 'cut' },
    ],
    keys: ['maquete', 'carros', 'praça', 'trava', 'acende', 'vinte'],
  };
}
