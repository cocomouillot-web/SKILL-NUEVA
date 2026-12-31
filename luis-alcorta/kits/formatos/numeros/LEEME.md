# Kit "Números que crecen"

Formato de reel para hablar de **escala**: contadores enormes que golpean, comparaciones de tamaño honestas, un personaje plano y fondo oscuro rico. Sirve para cualquier tema con cifras que cuestan imaginar: poblaciones, distancias, latidos, granos de arena, tiempo. Corre sobre el motor `canvas2d`, pero tapa su papel, sus puntos y su presentador: todo se dibuja en la capa `K`.

No es para gráficos de ingresos ni nada que se lea como consejo financiero.

## Qué hay
- `nq_kit.js`: núcleo.
- `nq_extra.js`: piezas extra (bloques, escalones, globo, túnel, rueda día/noche, baldosas).
- `prueba/`: proyecto mínimo con otro tema. Cópialo para empezar. `prueba.jpg` es un cuadro suyo.

## Cómo hacer otro video
1. Crear el proyecto con su voz: `audio/vo.mp3`, `build/words.json`, `build/word_index.txt`, `index.html` del motor canvas2d.
2. `reel.json`: `"presenter": false, "captions": false, "chrome": false, "tail": 0.25` y `"language": "es"` o `"en"`.
3. `timeline.js`: `SCENE_FILES` con `nq_kit.js`, `nq_extra.js` y tus escenas; `TIMELINE = () => [['clave', inicio], ...]`; `PHRASES = []; READOUT = null;`.
4. Marcas por palabra, nunca segundos a mano: `const Q = { million: wi(10), ... }`. Con dos idiomas, una tabla de índices y una de textos por idioma; las escenas se comparten. Ojo: el orden de las ideas puede cambiar entre idiomas.
5. Escenas: `NQ.scene('clave', { color, bgo, draw(c, t, d) { ... } })`. `t` es el reloj de la voz; `d`, los segundos desde el inicio de la escena.
6. Subtítulos: `NQ.setCaps([[i0, i1, { em: [índices], swap: { índice: 'texto' o '' } }], ...])`. Con `swap` los números dichos se ven en cifras.
7. Revisar con `reel stills`, `video`, `motion` y `craft`, y cerrar con `video --final` y `export`.

## Piezas
| Pieza | Para qué |
|---|---|
| `NQ.roller(c, v, x, y, {cur, size, sy, maxW, color, s})` | contador por celdas, sin saltos de ancho. `cur: ''` quita el `$`. Pásale enteros si no corre lento |
| `NQ.group(n)`, `NQ.money(n)` | separadores por idioma: 1.000.000 / 1,000,000 |
| `NQ.geo(a, b, p)` | sube por órdenes de magnitud |
| `NQ.word`, `NQ.slamWord(c, txt, x, y, dt, {...})`, `NQ.slam(dt)` | texto Anton con brillo y golpe. `dt` = t menos el momento en que cae |
| `NQ.hit(t, amp, sfx)`, `NQ.flash(t, col, a)`, `NQ.spray(c, t, t0, {...})` | golpe de cámara, destello y lluvia de caracteres o monedas. Dibuja `spray` antes del número para no taparlo |
| `NQ.dial(c, x, y, r, {turn, center, sub})` | reloj de vueltas: una vuelta es la unidad que quieras |
| `NQ.calendar`, `NQ.coin`, `NQ.sun`, `NQ.moon`, `NQ.strike` | objetos planos y tachado animado |
| `NQ.track`, `NQ.sliver`, `NQ.block`, `NQ.stairs` | pista de avance, rayita a escala real, torres y peldaños |
| `NQ.wave`, `NQ.bubble`, `NQ.tunnel`, `NQ.dayNight`, `NQ.tiles` | onda de voz, globo, túnel, paso de los días, multiplicación que no termina |
| `NQ.persona(c, x, y, s, t, {age, look, tilt, mouth, tired, brow, hoodie, fade})` | busto. `age` 0..1 envejece pelo y cara. `mouth`: flat, smile, sad, o |
| `NQ.walker(c, x, y, s, {phase, walk, age, armUp})` | cuerpo entero que camina |
| `NQ.bg(c, t, col, {...})` | fondo; `rush` cambia la velocidad de las cifras (lo aplica `scene` con `bgo`) |

Colores en `NQ.COL`. Un color por magnitud funciona bien: en el reel de ejemplo, menta, oro y rosa de menor a mayor.

## Reglas del formato
- Zona segura: contenido clave arriba de y=1400 y entre x 60 y x 1020. Los subtítulos ya van en y≈1292.
- Primero la imagen, después la cifra. Cada golpe cae en la palabra que lo dice.
- Una comparación de escala tiene que ser cierta: si algo es mil veces menor, dibújalo mil veces menor.
- Ninguna cifra en pantalla que no diga el guion. Los valores de paso de un contador corriendo no se detienen en un número.
- Sin CTA, logo ni marca dentro del formato.

## Lo que no trae
Cueva, mamut, trigo y ciudad quedaron en el reel (`nq_c.js`), porque son de ese tema. Cada video dibuja los suyos con las mismas reglas: planos, con luz y con algo moviéndose.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
