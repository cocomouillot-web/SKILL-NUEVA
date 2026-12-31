# Kit Viaje 3D

La cámara viaja por el espacio a una escala que se siente real: negro total, luz dura de un solo lado, texto grande y pocos cortes. Sirve para cualquier tema donde la distancia, el tiempo o el tamaño sean la historia: planetas, sondas, señales, luz, comparaciones de escala.

Usa el motor `stage3d`. No trae cifras, textos ni escenas de ningún video. Todo se dibuja con código.

## Qué trae

| Archivo | Contenido |
|---|---|
| `kit/espacio.js` | **Fondos:** `setup` (cielo con estrellas y galaxia). **Cuerpos:** `makeEarth`, `makeSun`, `makePlanet` (roca o bandas, con anillos opcionales). **Señales:** `makeBeam` (hilo de ancho fijo con un pulso que viaja), `makeDot` (luz de tamaño fijo para lo muy lejano), `makeFront` (frente de luz), `makeTrail` (estela punteada), `makeSpecks` (partículas que dan sensación de velocidad). **Comparar:** `makeMosaic` (un total hecho de piezas iguales). **Cuadro:** `frame`, `live`, `aimSun`. **Cámara:** `frameH`, `logLerp`, `scaleJump`. **Materiales:** `canvasTex`, `fbm`. |
| `kit/sonda.js` | `makeProbe`: nave armada con piezas. Las opciones `powerArm`, `instrumentArm`, `mast`, `whips`, `disc` e `inner` ponen o sacan partes, así que con otras opciones es otra nave. Tiene `place`, `feedWorld`, `dishLight`, `xray` y `coreLevel`. Es el único personaje del formato. |
| `kit/texto.js` | `big` (palabras grandes), `captions` (subtítulos por palabra), `note` ("no a escala"), `arc` (anillo sobre un punto del espacio), `ink` y `lift` (entradas suaves). |
| `kit/guion.js` | `elegir` (textos por idioma), `marcas` (segundos de cada palabra), `corte` (para `plan.js`). |
| `ejemplo/` | Proyecto mínimo de otro tema (Saturno). Es la plantilla para copiar. |

## Cómo hacer otro video

1. **Crea el proyecto** con `node tools/reel.mjs new <carpeta> --format viaje-3d` y súmale el audio y `build/words.json`.
2. **Trae el kit** a `<carpeta>/scenes/kit/`, copiando la carpeta o con un enlace simbólico. El servidor solo sirve la carpeta del proyecto, así que tiene que quedar adentro. `ejemplo/scenes/kit` es un enlace: si comprimes el kit, verifica que siga funcionando o reemplazalo por una copia.
3. **Ajusta `reel.json`:** `"captions": { "off": true, "keys": [] }`, `"language"` y `"tail"` menor a 0,5.
4. **Escribe `plan.js`** con `corte(words, 'escena', indiceDePalabra)`. Los índices salen de `build/word_index.txt` de cada idioma. Sin barridos: el fundido a negro lo hace `frame()`.
5. **Escribe cada escena** con esta forma:
   - `init`: `setup(ctx)` y los `make...`. Se crean acá, nunca en `update`.
   - `update`: `if (!live(t, spec)) return;`, después `frame(ctx, t, spec, {...})` y `typeBegin(ctx)`. Después ubica las cosas con `place` o `set`. `frame` oculta lo que registra un reinicio, así que casi todo se ve solo si lo ubicas. `makeBeam` y `makeDot` no lo hacen: ocúltalos cuando una escena no los use, o regístralos con `onFrameReset`. Cierra con `captions(ctx, t, { accent })`.
   - `camera`: siempre con una deriva lenta. Para pensar en píxeles, unidades por píxel = `frameH(d, fov) / 1920`.
6. **Textos e índices por idioma** van en tablas `{ es: {...}, en: {...} }` con `elegir` y `marcas`. Las escenas no llevan segundos ni frases sueltas.
7. **Revisa** con `stills`, `video`, `motion` y `craft`. Cada idioma por separado.

## Reglas del formato

- **Negro de verdad:** el cielo va apagado o muy bajo cuando quieres soledad. Con galaxia alta aparece una banda que parece humo, así que úsala solo en un plano de lucimiento.
- **Un solo foco y un plano que se queda.** Mejor un salto de escala (`scaleJump`) que varios cortes.
- **Una dirección fija para "casa"** (`HOME_DIR`, abajo) hace que todos los planos coincidan.
- **Honestidad de escala:** no pongas etiquetas de distancia falsas. Si exageras tamaños, usa `note`. Si dibujas algo en proporción, calcúlalo de verdad.
- **Datos:** en pantalla solo cifras del guion.
- **Zona segura:** contenido clave arriba de y=1400 y entre x 60 y x 1020. Los subtítulos ya terminan en y=1400.
- **`reel motion` da bajo** en este formato por diseño (en el video de muestra, 2,0). Informa el número y no agregues movimiento falso.

## Cuidado

- **Una sola escena viva por cuadro:** usa cortes (`corte`, con `blend: 0`). Con `blend` mayor a 0 habría dos escenas a la vez, y `frame` no está pensado para eso.
- **`makeEarth` a tamaño chico o mediano:** los continentes son aproximados, dibujados a mano, y de cerca el halo muestra un borde marcado.
- **`makeProbe` es genérica:** con las opciones por defecto se parece a una sonda clásica de antena grande. Si tu video no habla de una nave real, cambia las piezas y no la nombres.

## Qué se probó

- `ejemplo/` es la escena de prueba de `prueba.jpg`: 4,4 s, sin voz, con marcas de palabra inventadas. Probó el renderizado a 1080x1920 en castellano. Sus textos en inglés no se renderizaron.
- Todas las piezas se cargaron y dibujaron juntas en una prueba aparte, un solo cuadro. Salvo `makePlanet`, `makeProbe`, `makeBeam` y `makeDot`, que usa la escena de `ejemplo/`, no se vieron en movimiento.
- `scaleJump` y `corte` se ejecutaron, pero sin efecto visible en esa prueba.
- Los pasos de "Cómo hacer otro video" no se probaron desde cero con `reel new`: `ejemplo/` se armó a mano.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
