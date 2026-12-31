# Sombras: teatro de sombras en papel

Formato para el motor `canvas2d`. Siluetas de papel sobre varillas, contra un contraluz cálido que parpadea, dentro de un teatrito. Un solo color saturado además de la luz (el hilo, `SOM.thread`): úsalo para una sola idea por video. Todo se dibuja con código, sin imágenes ni servicios pagos.

## Archivos
- `sombras.js` (`SOM`): luz, marco, personajes articulados, decorados básicos, hilo, textos grandes, subtítulos, apagones.
- `piezas.js` (`SOMP`): utilería y decorados listos, y `SOMP.teatro`, un mini motor de escenas.
- `prueba/`: proyecto completo de ejemplo con otro tema. Cópialo como punto de partida. `prueba.jpg` es un cuadro suyo.

## Cómo hacer otro video
1. Crea el proyecto con `reel new <dir> --format sombras`, genera la voz y borra las escenas de la plantilla.
2. `reel.json`: `"presenter": false, "captions": false, "chrome": false, "tail": 0.28`.
3. Copia `sombras.js` y `piezas.js` a `scenes/` (o enlázalos) y deja `timeline.js` como en `prueba/`: `SCENE_FILES` con los dos archivos y tu escena, y `TIMELINE = () => [['teatro', 0]]`. Borra el `END_AT` de la muestra.
4. En tu escena arma `SC.teatro = SOMP.teatro(escenas, cortes, { frases, opciones })`:
   - `escenas`: `[{ from, lamp(t), cam(t), draw(K, t), top(K, t) }]`. `draw` va con la cámara; `top` queda fijo y es para el texto grande.
   - `cortes`: tiempos con apagón de lámpara. Para un corte seco, pon `from` en la escena y no lo agregues acá.
   - `frases`: `[[primeraPalabra, últimaPalabra]]`, con los índices de `build/word_index.txt`. `[a, b, null, 'off']` oculta esa frase cuando la dice un texto grande.
5. Toma los tiempos de `WORDS[i].s`, nunca a mano. Si una marca incluye un silencio previo, corrígela en tu escena con un mapa propio y pásala como `opciones.start`. No toques el audio ni `words.json`.
6. Para el sonido: `cue(t, 'thud')` y similares, pocos. Antes de `reel export`, ejecuta `node tools/reel.mjs mix <proyecto>`.

## Piezas
**Luz (`pal` en `lamp`):** `ember`, `amber`, `dusk`, `rust`, con `pal2` y `mix` para pasar de una a otra. `power` baja la lámpara: es la herramienta dramática principal.

**Personajes:** `S.figure(K, S.spec(base, extras), pose)`, con base `scholar`, `elder`, `worker`, `woman`, `lady` u `official`.
- `extras`: `robe` (`long`, `broad`, `gown`, `seated`, `tunic`), `hat` (`scholar`, `elder`, `cloth`, `bun`, `tall`, `updo`), `beard`, `eye: 0` (ojos cerrados), `hunch`.
- `pose`: `x, y, s, flip, lean, head, aF, aB, point, prop, front, rods`. Los brazos van en grados `[hombro, codo]`: 0 abajo, 90 adelante.
- Devuelve anclas (`hand`, `hand2`, `foot`, `head`) para atar hilos o colgar cosas.
- Ciclos: `S.walkLong`, `S.walkShort`, `S.runCycle`. Girar sobre la varilla: `S.turnScale`.

**Decorados:** `SOMP.flats` (`ground`, `far`, `mid`, `town`, `market`, `roofs`, `hall`, `room`) y primitivas `S.mountains`, `S.house`, `S.pagoda`, `S.roof`, `S.stall`, `S.rock`. Pinta los tuyos con `S.flat(clave, w, h, pintar, { blur })`. Más lejos es más blur y menos alpha.

**Vivas:** `S.moon` (fases y eclipse con corona), `S.lantern`, `S.willow`, `S.birds`, `S.sack`, `S.dust`.

**Utilería:** `SOMP.flower`, `onForehead`, `staff`, `book`, `carried`, `bust`, `feet`, `moonArc`, `bigShadow`.

**Hilo:** `S.thread(K, puntos, { w, p, glow })`, con puntos de `S.hang`, `S.sag` o `S.onFloor`, y `S.knot`.

**Texto:** `S.bigText` (letras de papel, 3 a 5 palabras) y `S.captions` (palabra a palabra, en la franja bajo la pantalla, arriba de y=1400).

## Trucos del formato
- **Sugerir en vez de mostrar:** `bigShadow`, un personaje que da la espalda, un eclipse. La violencia se cuenta con palabras.
- **Recuerdos adentro de la luna:** con `flats.room` y figuras chicas recortadas en el disco.
- **Un objeto que une todo:** el hilo sigue de escena en escena y cruza los cortes.
- **Ritmo:** el formato pide lentitud. `reel motion` da bajo y es esperable: informa el número, sin agregar movimiento falso.

## Límites
- Las figuras son de perfil y con vestimenta de Asia oriental. Para otra época o lugar hacen falta sombreros y túnicas nuevos: edita la copia de `sombras.js` de tu proyecto: agrégalos en `HATS` y `ROBE`, con su entrada en `LACE` y `BELT`, y revisa las piernas, que dependen de `sp.robe === 'tunic'`. O cambia las siluetas con `S.flat`. Sin ojos: `eye: null`.
- `SOMP.feet` es para primer plano, con `s` de 0,85 o más: más chico, la túnica muestra su borde superior recto.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
