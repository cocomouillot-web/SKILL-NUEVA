/* Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226 */
// Lo que cambia entre idiomas vive en una tabla por escena, nunca en el código de la escena.
// tabla = { es: {...}, en: {...} }. Las marcas son índices de palabra de build/word_index.txt de cada idioma.
export const idioma = (reel) => reel?.language || 'es';
export const elegir = (reel, tabla) => tabla[idioma(reel)];

// marcas(ctx, { lunes: 111 }) -> { lunes: 35.69, lunesFin: 35.98 }: inicio y fin de cada palabra, en segundos.
export function marcas(ctx, tabla) {
  const out = {};
  for (const [nombre, i] of Object.entries(elegir(ctx.reel, tabla))) {
    out[nombre] = ctx.words[i].s;
    out[nombre + 'Fin'] = ctx.words[i].e;
  }
  return out;
}

// Para plan.js: un corte seco que empieza en una palabra. El fundido lo pone frame() en cada escena.
export const corte = (words, id, i) => ({ id, t0: words[i].s, blend: 0, transition: 'cut' });
