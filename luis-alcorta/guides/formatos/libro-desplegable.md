# Format: Libro pop-up (pop-up book)

targets: mode=guidance motion=3.0 big=0.5 flat_level=1.2 flat_max=0.5 lines_s=6 helpers_s=0.2

These numbers come from one test reel (the girl who was afraid of the dark, 17 s). Pieces stand up with a spring and then sway gently, so `reel motion` can report calm stretches between words: the tools report the numbers and never fail on them. Judge the frames.

**When to use.** Fables and bedtime-style stories, legends, "once upon a time" hooks, stories with a moral, curious facts told as a tale, travel and places (a city, a lighthouse, a castle). Good when the story moves through places: each place is a new spread. Not for dense numbers or technical screens.

**Look.** A pop-up book open on a wooden table under a warm lamp, a cup of tea and a pencil beside it. The left page stands up as the WALL (sky, night, dusk, sea, woods, wallpaper, space), the right page lies flat as the FLOOR (grass, sand, sea, wood, snow, road, moon). Printed storybook cut-outs (flat colour, lamp shading, brown ink outline, a thin cream die-cut edge, paper fibre) stand up from the floor or pop out of the wall on their words, with a spring and a real shadow. Characters are paper puppets on brass rivets. Captions are storybook type (Playfair Display) on a cream deckled card that stands up from its bottom hinge, with an ornamented drop cap at the start of a sentence and the key word in italic accent with a flourish. Scene changes turn the page.

**Engine and kit.** canvas2d + `kits/formatos/libro-desplegable/popup_kit.js` (`window.PB`). Read the header of `scenes/popup_kit.js` in the project: table, book, the library of ~36 printed pieces, puppets (`PB.person`), paper animals (`PB.creature`), signs and number cards, pull-tabs, flaps, the turning wheel, the spring, confetti and the captions. Captions come from `PB.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`; the engine's phrases still drive them, so `PHRASES` in timeline.js sets the emphasis (one word per phrase).

**How a scene is built.**
- `back`: `PB.table(K, t, { wood })`.
- `draw`: FIRST `PB.book(K, t, { s0, s1, wall, floor })` (the first scene adds `open: true`: the book opens at frame 0). It draws the pages and turns the page at the cuts by itself. Then the pieces, far to near: wall layers (`PB.pop(K, 'moon', { y })`) and floor pieces from the back (`d` near 0) to the front (`d` near 1).
- Every stressed word stands up or changes one piece: `age: t - wordAt(...)`. A piece leaves by folding down (`out: t - tLeave`) and another stands up on the same spot. A puppet changes pose on a word (`armL/armR`, `mouth`, `look`, `hop`). A pull-tab slides (`PB.tab`), a flap lifts (`PB.flap`), the wall changes (crossfade two paints) for a transformation beat.
- Invent the reel's own pieces: pass your own art `(c, o) => {}` drawn with `PB.ink.*` (flat colour + ink outline) and a `key` to cache it. Keep them flat, printed, cut out.
- Floor pieces of a new spread should start standing up 0.3 s or more after the cut (the old page is still falling flat over the floor until then).

**Rules.**
- Paper logic only: pieces stand up, fold down, sway, slide on tabs and turn on rivets. No glow except a soft halo for a magic beat, no 3D rotation of pieces.
- One focus piece per beat (a puppet, an animal, a castle: 300-600 px), 2-5 pieces around it at other depths; never one small piece on an empty spread.
- One wall paint and one floor per spread; two or three piece colours plus the accent.
- Generic pieces only: no characters, mascots, logos or book covers from anywhere, no real people.
- Key content inside the book (scene y 470-1600, x 70-1010). Captions sit at screen y 220-430 over the table.
- One spread per 2-5 s: cut on a new sentence (`sentenceAfter`), the page turns by itself.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
