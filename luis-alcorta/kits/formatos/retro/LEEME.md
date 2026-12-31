# Videojuego retro: un juego de píxeles propio

Formato para el motor `canvas2d`. Cada video parece grabado de un juego: héroe, jefe, barras de vida, niveles y una caja de diálogo como subtítulos. Sirve para cualquier tema que se pueda contar como una pelea: un problema con nombre es el jefe, cada dato es un nivel, y lo que lo resuelve es el arma.

No es un filtro. Se dibuja de verdad a 180x320 con una paleta fija de 29 colores y se escala 6 veces sin suavizar. Sin alfa, sin rotación y sin posiciones fraccionarias: la sombra es tramado, lo que se mueve salta de a un píxel y la fuente es propia.

## Archivos
- `px_core.js` (`PX`): la consola. Paleta, rectángulos, tramado, polígonos, sprites de texto, fuente, tiempos, temblor, partículas y cortina de baldosas.
- `px_pieces.js` (`PXP`): héroe, gente, monstruo-objeto, barras, subtítulos, palabras grandes, carteles de nivel, accesorios y fondos genéricos.
- `prueba/`: proyecto completo con otro tema (el despertador). Cópialo para empezar. `prueba.jpg` es un cuadro suyo.

## Cómo hacer otro video
1. Crea el proyecto con `node tools/reel.mjs new <proyecto> --format retro`, genera la voz y borra las escenas de la plantilla. `reel new --format` copia los archivos del kit a `scenes/`.
2. `reel.json`: `"presenter": false, "captions": false, "chrome": false, "tail": 0.25, "theme": { "grain": 0 }`.
3. Deja `timeline.js` como en `prueba/`, sin `END_AT` si hay voz.
4. Escribe un plano por idea, como función `plano(t)` que dibuja todo el cuadro. Arma la tira al final:
   `SC.juego = PXP.film([[0, plano1], [wi(16), plano2]], { caps: PXP.phrases(frases), cards: [wi(29)] })`.
5. `frases`: `[[primeraPalabra, últimaPalabra]]` con índices de `build/word_index.txt`. Un tercer valor `1` oculta la caja (carteles de nivel).
6. Toma los tiempos de `wi(i)`, nunca a mano. Con dos idiomas, guarda un mapa de índices por idioma y los textos aparte. Las escenas se comparten.
7. Sonido: `cue(t, 'thud')` y similares, pocos. Antes de `reel export`, ejecuta `node tools/reel.mjs mix <proyecto>`.

## Medidas de pantalla (en píxeles del juego)
- Barras: y 18 a 34. Acción: y 44 a 190, con el piso en 190. Caja de diálogo: y 201 a 232.
- Zona segura de Instagram: arriba de y=233 y entre x=10 y x=170. Lo que queda abajo es piso.
- Texto: `sc: 1` son 42 px reales de alto y entran unos 24 caracteres por renglón. `sc: 2` y `sc: 3` son para palabras grandes. `PXP.big` saca la negrita sola si no entra.
- Ponles a las barras un fondo oscuro de y 0 a 44 si el plano no tiene techo propio.

## Piezas
**Personajes**
- `PXP.hero(t, x, y, pose, o)`: `stand`, `run`, `jump`, `cheer`, `point`, `hit`, `scared`. x es el centro, y son los pies. `flip`, `flash`, `scarf: false`, `scarfLen` y `map` para cambiar colores, por ejemplo `{ y: 't', Y: 'T', t: 'o', T: 'O' }`.
- `PXP.person(t, x, y, { hair: 'a'|'b'|'c'|'d', hc, cc, sc, pc, walk, up, flip })`: gente con cuatro peinados (`d` es gorra) y colores libres.
- `PXP.monster(t, x, y, w, h, o)`: cualquier objeto rectangular con ojos y patas. Se dibuja por tamaño, así que encoge y crece. `front(fx, fy, fw, fh)` pinta lo que el objeto es: un reloj, un libro, una factura. También `c1, c2, c3, face, angry, look, wink, mouth, eyeY, legs, walk, arms, flaps, flash`.

**Interfaz**
- `PXP.hud(t, { left, hp, right, bhp, mid })`: dos barras de vida.
- `PXP.dialog` y `PXP.phrases`: subtítulos palabra por palabra.
- `PXP.big(t, t0, líneas, y, { sc, c, cols, lh })`: palabras que caen y rebotan.
- `PXP.levelCard(t, t0, título, { scene })`: cartel de nivel.
- `PXP.damage`: número que sube. `PXP.bang`: `!` o `?` sobre una cabeza. `PXP.bar`, `PXP.tag`, `PXP.bolt`, `PXP.bigLens`.

**Fondos**
- `PXP.bands`, `clouds`, `city`, `wall`, `checker`, `bricks`.
- Mapas: `PXP.ocean`, `PXP.island` (contorno en píxeles) y `PXP.pin`.

**Efectos y dibujo propio**
- `PX.shake` y `PX.offset`, `PX.burst`, `PX.tiles`, `PX.drop`, `PX.hop`, `PX.dither`.
- `PX.def(nombre, filas)` y `PX.spr(...)`: sprites nuevos escritos como texto, una letra de la paleta por píxel y `.` transparente.
- `PX.poly`, `PX.line`, `PX.rect`, `PX.text`.

## Trucos del formato
- **La historia va en las barras.** La vida del héroe baja con cada nivel y la del jefe solo baja al final. Sin subtítulos también se entiende quién va ganando.
- **El objeto del gancho es el jefe.** Si lo primero que se ve después cobra vida, el video tiene un giro gratis.
- **Solo cifras del guion.** Nada de puntajes: en un video con datos se leen como datos. Si un número cambia, pasa directo de uno al otro con un parpadeo de `---`, sin contar los intermedios.
- **Golpes por palabra.** Temblor y partículas en la palabra acentuada, y un corte cuando hay una imagen nueva.

## Límites
- Nada de juegos reales: ni personajes, ni sprites, ni sonidos, ni pantallas. El héroe del kit es propio. No lo vistas como uno conocido.
- La fuente solo tiene mayúsculas latinas, Á É Í Ó Ú Ü Ñ (y À Â Ê Ô Ã Õ Ç para portugués), cifras y signos comunes. Otro alfabeto u otros acentos hay que agregarlos a `G` en `px_core.js`.
- No declares en tus escenas `text`, `rect` ni otros nombres sueltos sin revisar: el motor ya usa varios y el proyecto no arranca. Llama a `PX.rect`, o renómbralos al desestructurar.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
