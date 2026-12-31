# Kit: pantalla dividida con juego propio

Arriba se cuenta la historia. Abajo corre un juego de bloques propio, sin fin y determinista. Sirve para cualquier relato narrado, sobre todo si tiene remates.

## Qué trae
- `kit/pd_kit.js`: paleta (`PD`), letras de goma (`gummy`), sello (`pdStamp`), subtítulos sobre la costura (`pdBuildPhrases`, `pdCaptions`), barrido de hexágonos (`pdWipe`), golpe de panel (`pdKick`), montaje de cuadro (`pdSplitFrame`), reacciones (monedas, ráfagas, sudor, líneas de velocidad, burbuja de pensamiento), objetos básicos y los dos personajes: `pdGuy` (traje, sombrero, bigote, banda) y `pdFish` (pez con traje; estados, rubor, bolsa en la cabeza).
- `kit/pd_game.js`: `pdMakeGame(cfg)` y `pdMonument`.
- `kit/pd_props.js`: mano pidiendo, insignia, anzuelo, puerta con cartel, auto que se estira, calendario, reloj, flotador, polilla, techos, cielo, documento y siluetas para el monumento (`pdRowsPyramid`, `pdRowsTower`, `pdRowsArch`).
- `kit/index.html`: página del proyecto; hace esperar a la letra Nunito.
- `prueba/`: proyecto mínimo que funciona. Es el mejor punto de partida.

## Cómo hacer otro video
1. `node tools/reel.mjs new <proyecto> --format pantalla-dividida` y deja el audio y `build/words.json` de ese proyecto.
2. Copia `kit/` adentro del proyecto, reemplaza su `index.html` por `kit/index.html` y borra las escenas de plantilla.
3. Copia `reel.json` de `prueba/`, con el `name` y el `language` tuyos.
4. En `timeline.js` pon `SCENE_FILES` con los tres archivos del kit más los tuyos, `TIMELINE = () => [['split', 0]]` y `PHRASES = []`.
5. Marca cada momento por índice de palabra de `build/word_index.txt`, con una tabla por idioma: nunca segundos fijos.
6. Escribe un beat por función, `beat(c, t)`, dibujando en y de 0 a `PD.seam` (936). Elige el beat activo con una lista `[inicio, función]`.
7. Define `SC.split` con `noHeadline`, `noChrome` y `top(T, c, t)` que llame a `pdSplitFrame`, como en `prueba/prueba.js`. Al final llama a `pdBuildPhrases(palabrasEnfatizadas, indicesDeCorte)`.
8. Antes de exportar: `node tools/reel.mjs mix <proyecto>`.

## Cómo reacciona el juego
Todo se pasa a `pdMakeGame` con tiempos marcados por palabra:
- `sky`: `[t, arriba, horizonte]`. `speed`: `[t, multiplicador]`.
- `coinRain` y `blockRain`: `[t, cantidad, duración, xInicial, ancho]`.
- `night`, `wobble`, `blush`, `turbo`: listas de `[desde, hasta]`.
- `emote`: `[desde, hasta, símbolo, cantidad]`.
- `seed` cambia el recorrido, `palette` los bloques, `critter` el color del bichito y `hat: false` le saca el sombrero.
- `pdMonument` arma cualquier silueta con píldoras que caen. Se dibuja en `mid` de `pdSplitFrame`, así puede atravesar la costura.

## Reglas del formato
- Lo importante va arriba de y=1400 y entre x 60 y x 1020. El juego puede quedar tapado por debajo de 1400.
- El juego siempre usa hexágonos brillantes y colores de golosina. No agregues cubos, texturas de píxel, pasto y tierra, ni nada que se confunda con otro juego. No nombres otros juegos.
- No muestres puntajes con números en el juego: se leerían como datos del guion.
- Cortes: seco con `pdKick` dentro de una idea, `pdWipe` al cambiar de idea. No sumes un tercero.
- Pocas palabras grandes: 3 a 5 momentos por video.
- Lo específico de cada historia (como un monumento de esa historia) va en los archivos del proyecto, no en el kit.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
