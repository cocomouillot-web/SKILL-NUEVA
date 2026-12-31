# Format: Pizarra blanca (whiteboard)

targets: mode=guidance motion=1.0 big=0.0 flat_level=0.6 flat_max=0.35 lines_s=5 helpers_s=0.2

Guidance only: these numbers come from one test reel, not from a measured set. Marker lines are thin, so `reel motion` reads low-ish (1.6 on the test reel) even while the board is busy; judge by the frames.

**When to use.** How something works, numbers and charts, a method in steps, a meeting-room explanation. It reads as an office or classroom whiteboard, bright and clean, where the chalkboard (giz) is dark and nostalgic.

**Look.** Glossy white melamine with soft reflections, faint ghosts of erased lessons, an aluminium frame and a marker tray. Dry-erase markers (black, blue, red, green) draw live with the marker visible at the tip, with slightly streaky ink. Sticky notes and cards are held by round magnets. A felt eraser wipes the board between sections. Captions are written in black marker at the top, word by word; the key word in red, then boxed or underlined.

**Engine and kit.** canvas2d + `kits/formatos/pizarra-blanca/whiteboard_kit.js` (`window.PB`). Read the header of `scenes/whiteboard_kit.js` in the project: it lists every primitive (stroke, box, circle, loop, arrow, underline, check, cross, fill, axes, bars, plot), the handwriting, the sticky notes and magnets, the whiteboard character (`PB.guy`) and the eraser transition. Background: `PB.bg.board(K, t)` in each scene's `back()`. Captions: `PB.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`. A full example (the forgetting curve) is in `kits/formatos/pizarra-blanca/ejemplo/`.

**Rules.**
- Every stroke starts on its word: `p: PB.draw(t, wordAt('x', S0), dur)`. Things are drawn, never popped in, except sticky notes and magnets, which slap on with `PB.pop`.
- Black marker for the drawing, ONE colour (red by default) for the focus of the beat; blue or green for a second idea. Colour is marker: fills are zigzag strokes (`PB.fill`), never solid paint, gradients or glow.
- Show the mechanism, not a slide of icons: a curve that drops, bars that grow, an arrow that pushes, a loop around the answer. Earlier drawings stay while the newest is drawn.
- Sticky notes carry the side facts (a number, a date, a short word). At most 2-3 on the board at once.
- Keep things alive: `PB.bob` on notes, the character's breathing, blinking and reactions (`mouth`, `brow`, `mark`), a marker that keeps writing.
- Stage reset = the eraser: `PB.eraseAt(cut)` at load time wipes the board below the captions in the 0.6 s before the cut. 1-3 times per reel, at a new section, in the pause before a sentence.
- Key content in scene y 520-1480; captions at screen y 200-420. Labels ≥ 56 px; marker lines 9-13 px.
- Key words: pick them yourself (`PB.capEm`, `PB.capCol`); `PB.keyWord(i0, i1)` when code must guess. `PB.capStyle.maxWords` 5-6 keeps the line short.
- Nothing branded: no logos, no real people, no characters from shows.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
