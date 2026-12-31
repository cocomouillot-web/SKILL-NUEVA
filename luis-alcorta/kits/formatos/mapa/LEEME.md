# Mapa antiguo: pergamino con tinta que se dibuja sola

Formato para el motor `canvas2d`. Una carta de navegar hecha a mano, con una línea roja que avanza, barcos de tinta con tripulación, grabados que cobran vida y letras escritas a pluma. Todo se dibuja con código, sin imágenes ni servicios pagos. Sirve para viajes, rutas, conquistas, migraciones, cadenas de suministro o cualquier historia que avance por un territorio.

## Archivos
- `tinta.js` (`TINTA`): el oficio de dibujar. Trazos con pulso, sombreado de grabado, alfabeto propio de pluma, manchas, inundación de tinta, cartelas, subtítulos, cámara.
- `mapa.js` (`MAPA`): arma la carta y maneja las rutas. Trae `MAPA.MUNDO`, un planisferio estilizado para cuadro vertical.
- `figuras.js` (`FIG`): barco, personaje, multitud, retrato en medallón, monstruo marino, cabeza de viento, luna con cara, pluma.
- `prueba/`: proyecto completo con otro tema y otro mapa (una isla del tesoro), 4,6 s sin voz. Cópialo como punto de partida. `prueba.jpg` es un cuadro suyo.

## Cómo hacer otro video
1. Crea el proyecto con `node tools/reel.mjs new <proyecto> --format mapa`, genera la voz y borra las escenas de la plantilla. `reel new --format` copia los archivos del kit a `scenes/`.
2. `reel.json`: `"presenter": false, "captions": false, "chrome": false, "tail": 0.3, "theme": { "grain": 0.014 }`.
3. Deja `timeline.js` como en `prueba/`, con tu escena al final de `SCENE_FILES` y sin `END_AT` (esa línea solo existe porque la prueba no tiene voz).
4. En tu escena registra `SC.mundo = { noHeadline: () => true, noChrome: true, label: '', back(T_, K, t) { ... } }`. Dibuja todo en `K`, de atrás para adelante: mapa, ruta, figuras, cartela, subtítulos, `I.vignette(K)`, inundación.
5. Toma los tiempos de `WORDS[i].s`, con los índices de `build/word_index.txt`, nunca a mano. Para dos idiomas, un objeto de índices y otro de textos por idioma, y los mismos archivos enlazados en cada proyecto.
6. Sonido: `cue(t, 'thud')` y similares, pocos. Antes de `reel export`, ejecuta `node tools/reel.mjs mix <proyecto>`.

## Piezas
**Mapa:** `const M = MAPA.build(MAPA.MUNDO)`, o pasa tus tierras: `{ lands: [{ id, wob, hills, pts }], rose: [x, y, r], rhumbs: [[x, y]] }`. Los puntos van en coordenadas de pantalla con la cámara en 1:1. Lo dibujas con `K.drawImage(M.canvas, 0, 0, 1080, 1920)` y aguanta hasta 3 de zoom. `MAPA.waves(K, M, t)` le da vida al mar.

**Ruta:** `const R = MAPA.route(puntos)`. `R.at(u)` da posición y ángulo para `u` de 0 a 1, y `R.ctrlU(i)` la fracción de cada punto. `MAPA.ink(K, R, 0, u, zoom)` es la línea roja y `MAPA.ghost(K, R, u, 1, zoom, { t })` los puntitos de lo que falta. Para cortar y seguir, usa dos rutas con un hueco entre ellas y `I.blot` en el corte.

**Cámara:** `I.track([[t, x, y, zoom], ...])`. El punto `(x, y)` queda en el centro de la pantalla. Con zoom 1 se ve la carta entera. Limita `x` e `y` para no mostrar fuera de la carta.

**Letras:** `I.letters(K, 'TEXTO', x, base, { size, p, col, halo, seed })`. `p` de 0 a 1 la escribe. El alfabeto es propio y solo tiene mayúsculas, con Á É Í Ó Ú Ñ (y À Â Ê Ô Ã Õ Ç para portugués), números y `. , : ? ¿ ' -`. Un carácter fuera de esa lista queda como espacio: agrégalo en `G`, en `tinta.js`.

**Cartela:** `I.cartela(K, ['LÍNEA 1', 'LÍNEA 2'], x, y, { p, write, t, size, cols, fit, lead })`. `p` la desenrolla y `write` escribe. Si una línea lleva tilde, usa `lead` de 1,3 o más para que no toque la de arriba.

**Subtítulos:** `I.captions(K, t, [[primera, última, [rojas]], ...])`, palabra a palabra, en una tira de papel rasgado. Corta frases cortas: la tira crece hacia arriba desde y=1398.

**Dibujo propio:** `I.ink(K, svg, { fill, w, p, wob, t, seed })` traza una forma SVG absoluta (solo M L C Q Z) con revelado y temblor. `I.hatch(K, svg, { ang, gap, from, to })` la sombrea. `I.pen` traza puntos sueltos e `I.spline` suaviza puntos de control. Así se arma cualquier objeto nuevo.

**Transiciones:** `I.flood(K, t, t0, { seed, cx, cy })` tapa con tinta antes de `t0` y destapa después. Cambia de mundo justo en `t0`: el corte queda escondido. El resto del tiempo conviene viajar con la cámara, sin cortar.

**Figuras:**
- `FIG.ship(K, x, y, s, { t, flip, tilt, patch, crew, lookout, seed })`: nao que mira a la izquierda. `patch` le remienda las velas.
- `FIG.man(K, x, y, s, { hat, beard, col, walk, armF, armB, lean, flip, hold, armor, thin, t })`: pies en `(x, y)`. `hat`: `cap`, `band`, `beret`, `morion`, `feather`. `hold`: `spear`, `sword`, `shield`. Devuelve `hand`, para ponerle algo en la mano.
- `FIG.tiny(K, x, y, s, fase)`: para multitudes en el mapa. Puedes contarlas de verdad.
- `FIG.portrait(K, x, y, R, { p, t, hat, ring, beardCol, rot })`: retrato grabado de perfil, que se dibuja con `p` y parpadea.
- `FIG.monster`, `FIG.wind`, `FIG.moon`, `FIG.quill`: monstruo que asoma, nube que sopla, luna con cara, pluma.

**Color:** `I.PAL`. El rojo es para una sola idea: la línea y la palabra que importa.

## Trucos del formato
- **Primera imagen:** arranca con el resultado ya dibujado y cuenta el recorrido después. La línea puede rebobinarse hasta el origen.
- **Grabados:** para lo que el mapa no alcanza a contar, un cuadro enmarcado arriba del mapa o una página aparte. Lo violento se sugiere y se resuelve en pocos cuadros.
- **Volver al mismo lugar:** el mismo muelle con mucha gente y después con poca dice más que un número.
- **Ritmo:** el formato va bien entre medio y lento. `reel motion` es orientativo.
- **`reel craft` da bajo aunque el trabajo sea propio:** cuenta líneas de código, y estos archivos usan líneas largas.

## Límites
- Las figuras y el barco son de época, de los siglos XV a XVII. Para otra época hay que dibujar nuevos con `I.ink`.
- El personaje siempre va de perfil y el retrato solo mira a la derecha.
- `MAPA.MUNDO` deforma a propósito el planeta para que una vuelta entera entre en vertical. No sirve para mostrar distancias reales. El Pacífico queda abajo y no hay Oceanía.
- El alfabeto no tiene minúsculas.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
