# Tablero de investigación

Formato para el motor `canvas2d`. Un corcho visto de frente, en un cuarto oscuro con una sola lámpara. La cámara viaja por un único tablero gigante: documentos, fotos, recortes y notas caen con su chinche y un hilo rojo los va uniendo. Al final se aleja y se ve todo lo armado. Todo se dibuja con código: sin imágenes, sin fuentes de afuera, sin servicios pagos.

## Archivos
- `tablero.js` (`TB`): el kit entero.
- `prueba/`: proyecto completo con otro tema, sin voz. Cópialo como punto de partida. `prueba.jpg` es un cuadro suyo.

## Cómo hacer otro video
1. Crea el proyecto con `node tools/reel.mjs new <proyecto> --format tablero` y genera la voz. Borra las escenas de la plantilla. `reel new --format` copia los archivos del kit a `scenes/`.
2. `reel.json`: `"presenter": false, "captions": false, "chrome": false, "tail": 0.3`.
3. En `timeline.js`: `SCENE_FILES = ['scenes/tablero.js', 'scenes/tu_caso.js']`, `TIMELINE = () => [['tablero', 0]]`, `PHRASES = []`.
4. Dibuja el mapa del tablero en papel antes de programar: una grilla de estaciones de unos 1000 x 1050 px, con la foto principal en el centro. El recorrido salta a la estación de al lado, nunca cruza el tablero.
5. En tu escena arma el tablero, la cámara y `SC.tablero` (ver abajo). Toma los tiempos de `wi(i)` y `wiE(i)`, con los índices de `build/word_index.txt`. Para dos idiomas: un mapa de índices y un diccionario de textos por idioma, y las mismas escenas enlazadas desde los dos proyectos.
6. Sonido: `cue(t, 'pop')` al clavar, `'stamp'` para el sello, `'thud'` para lo pesado, `'boom'` una sola vez. Antes de `reel export`, ejecuta `node tools/reel.mjs mix <proyecto>`.

## Esqueleto
```js
const B = TB.board();
B.add('foto', { x: 1600, y: 2800, r: -2, t0: -1, spr: TB.unknown('foto', 470, 590, { caption: ' ' }), py: -270,
  live(K, t, dt) { TB.questionMark(K, 0, -55, 210, 1); } });
B.add('hoja', { x: 600, y: 2800, t0: wi(20), spr: TB.calendar('hoja', 'MARTES', '12'), py: -300 });
B.thread('foto', 'hoja', { t0: wi(18), dur: 0.8, sag: 40 });
const CAM = TB.path([
  { t: 0, x: 1600, y: 2800, z: 1, sy: 800, lr: 900 },
  { t: wi(18), d: 0.9, x: 600, y: 2840, z: 1, sy: 690 },
]);
SC.tablero = { noHeadline: () => true, noChrome: true, label: '', back(T, K, t) {
  TB.frame(K, B, t, CAM, (K2, t2) => {
    TB.big(K2, ['TRES A CINCO', 'PALABRAS'], { t: t2, t0: -1, t1: 3, y: 300, size: 170 });
    TB.captions(K2, t2, [[0, 4], [5, 7], [8, 10, 'off']]);
  });
} };
```

## Piezas
**Tablero:** `TB.board()` y `B.add(id, {...})`: `x, y` centro, `r` grados, `s` escala, `t0, t1` entra y sale, `z` orden, `spr` sprite, `px, py` dónde va el chinche respecto del centro (es también el eje del balanceo), `live(K, t, dt)` lo que se mueve encima, `land: 'none'` para lo que ya estaba, `pin: false`, `sway`, `under`, `m` (margen de visibilidad: súbelo si la pieza dibuja lejos de su centro).

**Hilos:** `B.thread(a, b, { t0, dur, sag })`, con `a` y `b` como id de pieza o `[x, y]`. Crecen en `dur` segundos. `B.slack = t => 0..1` afloja todos a la vez. `TB.rope` para un hilo suelto hecho a mano, y `TB.sagPts` para sus puntos.

**Capas propias:** `B.live.push((K, t, view) => ...)` va sobre piezas e hilos. `B.under.push(...)` va sobre el corcho, debajo de todo.

**Cámara y luz:** `TB.path([{ t, d, x, y, z, sy, lr, ld, drift, ease }])`. Desde `t`, en `d` segundos, va a ese encuadre. `sy` es la altura en pantalla del foco. `lr` es el radio de la lámpara, `ld` cuánto se apaga (0 a 1). Trae un temblor mínimo y un acercamiento lento (`drift`) para que el cuadro nunca quede muerto.

**Papeles (devuelven sprite, se pintan al primer uso):** `unknown` (silueta vacía para el signo de pregunta), `mug` (silueta de archivo, con `look: { cap: 1 }` lleva gorra), `polaroid` (con `paint` para dibujar lo que quieras), `sticky`, `clipping` (recorte rasgado con `paint`), `doc`, `scrap`, `calendar`, `pad`, `ticket`, `folder`, `billSprite`, `bundle`, `stampSprite`. El primer argumento es una clave única: dos piezas con la misma clave comparten dibujo.

**Dibujos:** `sil`, `walker` (persona chica caminando), `plane` (avión genérico, con escalera y tren), `stairTip`, `parachute`, `bill`, `paper`, `lines` (renglones falsos), `foldedNote` (nota que se abre con `p` de 0 a 1).

**Marcador rojo:** `circleMark`, `crossMark`, `checkMark`, `questionMark`, con `p` de 0 a 1 para que se vayan dibujando.

**Letras:** `hand` (marcador: Nunito letra por letra con temblor, `n` = letras escritas), `label` (Barlow Condensed o Anton), `big` (Anton blanco con sombra dura, 3 a 5 palabras), `captions` (frases por índice de palabra, activa en amarillo, con el hilo rojo que corre debajo; `'off'` calla una frase cuando otra cosa la dice), `stamp` (sello que entra de golpe).

## Trucos del formato
- **Un solo mundo, sin cortes.** El hilo crece mientras la cámara viaja: el ojo lo sigue hasta lo siguiente.
- **La pieza cae mientras la cámara llega.** Si cae cuando la cámara ya está, se ve corcho vacío un momento.
- **El hilo no cruza lo que hay que leer.** El chinche suele ir arriba, así que un hilo que llega de abajo atraviesa la pieza: en ese caso, llévalo a una esquina con `[x, y]`.
- **Cierra de lejos.** Guarda para el final un alejamiento que muestre todo el tablero, con la luz solo en la foto del centro. Es la imagen para capturar de pantalla.
- **Lo que falta también se muestra.** Un rectángulo pálido con cuatro agujeros (`B.under` y `TB.hole`) dice "aquí no hay nada" sin una palabra.
- **Fondo sin datos.** Para llenar usa `doc`, `scrap`, `mug` y `sticky` vacíos: no agregan información falsa.
- **Ritmo:** el formato es lento. `reel motion` da por debajo de su objetivo y es esperable: informa el número, sin agregar movimiento falso.

## Límites
- Nada de fotos ni retratos de personas reales, ni logos, sellos o billetes que imiten a los verdaderos. El kit ya viene con piezas genéricas para evitarlo.
- `TB.frame` tapa todo con el corcho: no usa la capa de semitono del motor ni los subtítulos del motor.
- Con la cámara a más de 1,4 de zoom los sprites se ablandan. Si hace falta más, sube `RS` en `tablero.js`.
- El aspecto de `walker` es esquemático: sirve chico, no como personaje en primer plano.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
