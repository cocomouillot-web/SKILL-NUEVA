/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the simulacion-3d kit (pt-BR, "why the other lane always moves"). Hard cuts on words.
export default function plan({ wordAt }) {
  return [
    { id: 'faixas', t0: 0 },
    { id: 'troca', at: 'então', transition: 'cut' },
    { id: 'ondas', at: 'o trânsito', transition: 'cut' },
    { id: 'estadio', at: 'como', transition: 'cut' },
    { id: 'rotatoria', at: 'cada', transition: 'cut' },
    { id: 'fim', at: 'no fim', transition: 'cut' },
  ];
}
