/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the lowpoly kit (pt-BR): the water cycle, one faceted vignette per step, hard cuts, the camera always orbiting.
export default function plan() {
  return {
    beats: [
      { id: 'gota', t0: 0 },
      { id: 'vapor', at: 'O sol', transition: 'cut' },
      { id: 'nuvem', at: 'Lá em cima', transition: 'cut' },
      { id: 'montanha', at: 'A montanha', transition: 'cut' },
      { id: 'chuva', at: 'Ela fica', transition: 'cut' },
      { id: 'rio', at: 'E o rio', transition: 'cut' },
    ],
    keys: ['gota', 'sol', 'vapor', 'nuvem', 'montanha', 'pesada', 'rio'],
  };
}
