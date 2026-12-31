# Maqueta 3D: cómo hacer otro video con este kit

Un mundo en miniatura hecho a mano, sobre una mesa de madera clara, visto desde arriba con lente tilt-shift. Motor: `stage3d`. Todo se dibuja con código: no hay imágenes, ni servicios pagos, ni textos fijos en el kit.

## La identidad, en cinco reglas
1. **Todo es un objeto de mesa.** Bloques cortados con sierra sobre una base de madera, mapas de rompecabezas, muñecos de palo, hilos de verdad.
2. **Lo invisible se vuelve un hilo.** Una ruta, un flujo o una conexión es un hilo que se desenrolla, con cuentas de luz que viajan adentro. El color del hilo es el foco. Frambuesa (`RASP`) marca lo que falla.
3. **Letras de caja de juguete** (`sticker`): redondas, con contorno tinta y sombra dura. De 3 a 5 palabras, solo en momentos clave.
4. **Subtítulos en etiqueta oscura** (`captions`), con la palabra dicha en amarillo manteca. Van en la parte baja del cuadro y terminan en y=1392.
5. **Colores de pintura, no neón.** Nada de naranja saturado. Si un papel o una pared clara se ve lavado, baja `bloom` en ese plano.

## Qué hay en `lib/`
| Archivo | Para qué |
|---|---|
| `mq_core.js` | `setup`, `frame` (lente, luz, sombra por plano), `registerSet`/`useSet`, `paint`, `woodMat`, `glow`, `makeThread`, `smoothPath`, `makeBeads`, paleta |
| `mq_toys.js` | `makePeg` (el personaje: gorra, galera, casco, bigote, capa, saluda), `makeShip`, `makePins`, `makeForest`, `makeTown` (ventanas con `lamp`), `makeTable`, `makePencil`, `makeRuler`, `makeSpool`, `makeFish`, `makeWeed`, `makeRock`, `makePuff`, `makeRing`, y las primitivas `part`, `strut`, `rbox`, `cyl`, `ball` |
| `mq_props.js` | `makeFlipCalendar` (las páginas las pasas vos), `makeScissors` |
| `mq_land.js` | `makeLandBlock`: terreno cortado con vetas de suelo; `patches` pinta campos o caminos en coordenadas del modelo |
| `mq_sea.js` | `makeSea` (modo `open` sin bordes o `block` cortado), `bedY`, `makeBedLine` (una línea en el fondo que se engancha, se corta y se iza) |
| `mq_map.js` | `makeWorldMap` (mapa de rompecabezas), `mapRoute`, `at(lon, lat)`, `onLand` |
| `mq_phone.js` | `makePhoneRig` (teléfono en mano con la pantalla como agujero real) y `doorKeys` (la caída de cámara a través de la pantalla; al revés vuelve al primer cuadro) |
| `mq_type.js` | `sticker`, `stamp`, `stampRot`, `pin3D` (etiqueta clavada a un punto 3D), `captions` |
| `beat.js` | `beat(ctx, t, spec, look, capOpts)`: look + texto + subtítulos en una llamada |

## Pasos para un video nuevo
1. `node tools/reel.mjs new <proyecto> --format maqueta` (o usa el proyecto ya creado, con su voz).
2. `reel new --format maqueta` ya copia el kit a `scenes/`.
3. En `reel.json`: `"captions": { "off": true, "style": "pill", "keys": [] }` y `"tail"` menor a 0,5 s.
4. Escribe `plan.js` con un plano por idea, cada uno clavado a una palabra de `words.json`. Dos idiomas: una tabla de índices de palabra y una de textos, nunca segundos ni frases dentro de las escenas.
5. Arma tu mundo en un archivo aparte (`world.js`): constrúyelo una vez, registra cada grupo con `registerSet`, y que cada plano pida lo que necesita con `useSet`.
6. Cada escena sigue el contrato del motor (`init`, `update`, `camera`). `prueba/scenes/pan.js` es un ejemplo completo de una sola escena.

## Lo que aprendimos a golpes
- **Corta la escena con `if (!(t >= spec.t0 && t < spec.t1)) return;`, no con `spec.on(t)`.** Los grupos comparten el origen: con `spec.on`, durante un latigazo se ven dos mundos encimados.
- **Espera la fuente antes de construir:** `await document.fonts.load('900 340px Nunito')` en el primer `init`, si dibujas texto en un canvas.
- **Hilo que tiene que verse a través del agua:** material `transparent` y `renderOrder` alto, para que no lo tiña la superficie.
- **Luz de fondo oscura para mostrar lámparas:** baja `key` y `hemi` en `frame`, y sube `lampGlow` o `bloom` un poco. Con mucho bloom, las luces tapan el mapa.
- **Tamaños:** cámara de `fov` 24 a 29, y lejos. Un encuadre vertical muestra poco ancho: un bloque de 34 de ancho pide unos 140 de distancia.
- **Sonido:** las marcas van con `ctx.sfx` (se escriben en `window.SFX`). Antes de exportar ejecuta `node tools/reel.mjs mix <proyecto>`.

## Prueba de otro tema
`prueba/` hace una escena de 4,5 s, "De dónde viene tu pan": campo de trigo, molino, camión, panadero y pueblo, sin voz y solo con el kit. El cuadro está en `prueba.jpg`. Sus `words.json` son de muestra, sin audio.
Para verla: `node tools/reel.mjs stills <proyecto> 2 --scale 1 --out f`

Límite conocido: el molino y el camión de la prueba se armaron con las primitivas del kit, dentro de la escena. Cada tema nuevo va a necesitar sus propios objetos principales, y eso es parte del trabajo.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
