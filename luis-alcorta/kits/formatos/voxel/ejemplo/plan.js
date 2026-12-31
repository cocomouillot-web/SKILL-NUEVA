/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Example reel for the voxel kit (pt-BR): the journey of a bread roll, one cube island per stop. Hard cuts, a fresh build
// on every beat, BLOCO carries the thing from island to island.
export default function plan() {
  return {
    beats: [
      { id: 'mesa', t0: 0 },
      { id: 'campo', at: 'Tudo começa', transition: 'cut' },
      { id: 'moinho', at: 'O grão', transition: 'cut' },
      { id: 'padaria', at: 'Na padaria', transition: 'cut' },
      { id: 'forno', at: 'Depois', transition: 'cut' },
      { id: 'paradas', at: 'São quatro', transition: 'cut' },
      { id: 'mordidas', at: 'E ele some', transition: 'cut' },
    ],
    keys: ['pãozinho', 'trigo', 'moinho', 'massa', 'forno', 'quatro', 'mordidas'],
  };
}
