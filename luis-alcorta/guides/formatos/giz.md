# Format: Quadro de giz (chalkboard)

targets: mode=guidance motion=1.0 big=0.0 flat_level=0.6 flat_max=0.35 lines_s=5 helpers_s=0.2

Guidance only: these numbers come from one test reel, not from a measured set. Chalk lines are thin, so `reel motion` reads low even when the board is busy drawing; judge by the frames. A calm stretch where a diagram is being drawn is fine.

**When to use.** Explaining how something works, science, a lesson, a curious fact. The viewer watches a teacher's diagram being built while the line is said.

**Look.** A dark green school board with smudges, old eraser arcs and faint ghosts of past lessons, a wooden frame and a chalk tray. Everything is drawn in chalk and draws itself on, stroke by stroke, with a chalk stick at the tip: diagrams, arrows, waves, stick figures, doodles. Captions are written in chalk at the top of the board, word by word, in the kit's own handwriting; the key word is in coloured chalk with an underline that draws itself.

**Engine and kit.** canvas2d + `kits/formatos/giz/giz_kit.js` (`window.GZ`). Read the header of `scenes/giz_kit.js` in the project: it lists every primitive, the stick figure, the doodles and the transitions. Background: `GZ.bg.board(K, t)` in each scene's `back()`. Captions: `GZ.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`. The kit's handwriting is a stroke font drawn in code (Latin letters with Portuguese and Spanish accents, digits, common symbols); any other character falls back to Nunito.

**Rules.**
- Every stroke starts on its word: pass `p: GZ.draw(t, wordAt('x', S0), dur)` to anything you draw. Things are drawn, never popped in. A drawing takes 0.3-0.9 s; a label 0.3-0.5 s.
- The lesson is a mechanism, not a slideshow of icons: draw what happens (light splitting, a wave bouncing, a part pushing another) and let it build on the board. Earlier drawings stay while the newest is drawn; the newest one is the only thing in coloured chalk.
- White chalk for everything, one coloured chalk (`GZ.pal.yellow`, `blue`, `pink`, `green`, `orange`, `red`) for the focus of the beat. Coloured fills are rubbed chalk (`GZ.rub`) or hatching (`GZ.hatch`), never solid paint. No gradients, glow or 3D: it is a board.
- Colour words get their own chalk, in the drawing and in the caption: "azul" in `GZ.pal.blue`, "vermelho" in `GZ.pal.red`, "laranja" in `GZ.pal.orange`. Set it per word with `GZ.capCol[wordIdx] = GZ.pal.blue` (and `GZ.capEm[wordIdx] = true`); otherwise the caption's key-word colour just rotates.
- Key words: pick them yourself (`GZ.capEm`). When code has to guess, use `GZ.keyWord(i0, i1)`: it skips weak words (por, que, de, the, of, el, la…) where the engine's `keyWordIdx` falls back to the first word of a range made only of stop words.
- Keep things alive after they are drawn: `GZ.bob`, rotating gears and sun rays (`o.t`), waves with a moving `phase`, a stick figure that breathes, blinks and reacts (`mouth`, `brow`, `mark: '!' | '?'`, `jump`).
- Stage reset = the eraser: `GZ.eraseAt(cut)` at load time wipes the board below the captions in the 0.55 s before the cut. Use it 1-3 times per reel, at a new section; other cuts are hard cuts. Nothing important may land in the wiped 0.55 s, so put that cut in the pause before a sentence.
- Key content sits in scene y 520-1480. Captions take screen y 190-420 (two lines). Labels on the board are ≥ 60 px; lines are 8-13 px wide.
- Stick figures and doodles are a starting cast: each reel still invents the diagram of its own topic with the primitives (`stroke`, `arrow`, `wave`, `circle`, `poly`, `hatch`, `axes`, `plot`, `bars`).
- Nothing branded: no logos, no real people, no characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
