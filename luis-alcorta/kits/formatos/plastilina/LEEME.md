# Plastilina: cómo hacer otro video con este kit

Un mundo de plastilina en 3D, animado cuadro a cuadro: material mate con huellas digitales, personajes redondos con caras simples y un set de cartulina de un color por capítulo. Motor: `stage3d`. Todo se dibuja con código: sin imágenes, sin servicios pagos y sin textos fijos en el kit.

## La identidad, en cinco reglas
1. **Stop-motion de verdad.** Toda animación recibe tiempo escalonado (`snap(t)`, 12 poses por segundo). La superficie "hierve" y la cámara tiembla apenas, siempre igual en cada render (determinista). Nada de latigazos ni desenfoque.
2. **El chiste es físico.** Algo cae, se aplasta o se le adelantan. Piensa la idea como una situación con personajes, no como un diagrama.
3. **Caras de reemplazo.** Las bocas se cambian (`smile`, `frown`, `flat`, `smirk`, `o`, `open`), como hacen los animadores. Párpados con `lid` (0,3 da cara de pícaro o de sueño, 1 cierra) y mirada con `look`.
4. **Un color de set por capítulo.** `makeSet({ wall, floor })`. Dentro de un capítulo, cortes secos. Para cambiar de capítulo, una bola de plastilina pasa frente a la lente (`wipe`).
5. **Poco texto.** De 3 a 5 palabras grandes con `bigText` en momentos clave. Los subtítulos ya vienen listos.

## Qué hay en `kit/`
| Archivo | Para qué |
|---|---|
| `clay.js` | `clay` (material), `beat` (envoltorio de escena), `cam`, `snap`, `jit`, `rnd`, `makeSet`, `bigText`, `labelAt`, `configureCaptions`, geometría (`ball`, `pill`, `ring`, `lathe`, `cyl`, `slab`, `tube`, `extrude`, `contact`, `at`, `group`) y animación (`pop`, `go`, `gone`, `drop`, `hop`, `hops`, `shake`, `beatNo`, `pile`) |
| `cast.js` | `addFace` (una cara para pegar en cualquier cosa), `makeThing` (cualquier objeto de revolución con cara y brazos), `makeBean` (el personaje base: con `color`, `moustache`, `hat`, `lite` para multitudes), `makePerson`, y objetos: `makeMeter`, `makeBolt`, `makeBattery`, `makeClock`, `makeBell`, `makeChair`, `makeBunting`, `makeBalloon`, `makeConfetti`, `makeDoor`, `makeQuestion`, `makeZ`, `makeNightcap`, `makePapers`, `makeStamp` |
| `cerebro.js` | `makeBrain`, opcional, para temas de cuerpo o mente |

## Pasos para un video nuevo
1. `node tools/reel.mjs new <proyecto> --format plastilina` (o usa el proyecto ya creado, con su voz).
2. `reel new --format plastilina` ya copia el kit a `scenes/`.
3. En `reel.json`: `"captions": { "off": true, "keys": [] }`, `"language"` y `"tail"` menor a 0,5 s (el kit dibuja sus propios subtítulos).
4. `plan.js`: un plano por idea, clavado a una palabra de `words.json`, siempre con `blend: 0, transition: 'cut'`. Para cambiar de capítulo agrega `wipe: '#colorDelSetQueEntra'`.
5. Dos idiomas: una carpeta compartida con las escenas, enlazadas desde cada proyecto, más un archivo con una tabla de índices de palabra y otra de textos. Nunca segundos ni frases dentro de las escenas.
6. Escenas: `export default beat({ inject, build(S), sfx(S, add), update(S, T), camera(S, T) })`. `T` ya viene escalonado. `S.g` es el grupo del plano, con el piso en y=0. `prueba/scenes/luna.js` es un ejemplo completo. Para resaltar palabras en los subtítulos: `configureCaptions({ accent: new Set([índices]) })`.
7. Sonido: marcas con `add(t, 'pop')`. Antes de exportar: `node tools/reel.mjs mix <proyecto>`.

## Convertir un objeto en personaje
```js
const frasco = makeThing(S.g, {
  profile: [[0.001, 0], [4, 0], [4.3, 0.4], [4.3, 8], [3.4, 9.6], [1.4, 10.6], [0.001, 10.8]], // de abajo hacia arriba
  color: '#b6a3ea', faceY: 5.2, faceR: 4.3, eye: 1.05, arms: true,
});
frasco.set({ x: 3, look: [-0.5, 0.2], mouth: 'smile', lid: 0.2, arms: [0.3, 2.4] });
```

## Medidas de encuadre
- Unidades en cm, `fov` 32. A distancia 80 se ven unos 26 de ancho y 46 de alto.
- **Subtítulos:** terminan en y=1392, con la primera línea cerca de y=1310. Deja el piso arriba de eso: si los pies quedan tapados, **baja la `y` del `target` de la cámara**, y la escena sube en el cuadro.
- **Texto grande:** de y=120 a y=430. Lo que esté debajo de y=1400 lo tapa Instagram, así que ahí solo va piso.

## Lo que aprendimos a golpes
- **Perfiles de `lathe` siempre de abajo hacia arriba.** Al revés, la pieza queda iluminada del lado de adentro y se ve oscura.
- **Sets y cortes:** `beat` muestra cada plano solo dentro de `[t0, t1)`, porque dos sets juntos se pisan.
- **Multitudes:** usa `makeBean({ lite: true })` y `pile(n, ...)`. Deja libre la cara de quien sea el foco, porque la pila la tapa fácil.
- **Bocas:** en superficies curvas tienen que quedar por fuera de la superficie. Si solo asoman dos puntitos, están enterradas.
- **Detalle de huellas:** se ven de cerca y se desvanecen de lejos, a propósito, para no parpadear. Un plano lejano se verá más liso.
- **`reel motion` y `reel craft` dan bajo** en este formato, porque miden otro ritmo. Informa el número sin agregar movimiento falso.

## Prueba de otro tema
`prueba/` hace una escena de unos 4,5 s, "La Luna parece seguirte": una persona camina, el pueblo pasa detrás y la Luna se queda. Sin voz y solo con el kit. El cuadro está en `prueba.jpg`. Su `words.json` es de muestra, sin audio.
Para verla: `node tools/reel.mjs stills <proyecto> 3 --scale 1 --out f`.

Límite conocido: las casas de la prueba se armaron con `slab` dentro de la escena. Cada tema nuevo va a necesitar sus objetos principales, y eso es parte del trabajo.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
