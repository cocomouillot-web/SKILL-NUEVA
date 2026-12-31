# Format: Quadrinhos (comic book)

targets: mode=guidance motion=7.0 big=1.5 flat_level=1.0 flat_max=0.2 lines_s=6 helpers_s=0.2

These numbers are a starting guess from one test reel. The tools report them and never fail on them.

**When to use.** Stories with characters, humor, history told as an anecdote, dramatic explanations ("he almost threw it away, then...").

**Look.** A printed comic page: thick ink outlines, flat colours, Ben-Day dots, panels with hard black shadows that slide in one by one, speech and thought balloons, extruded sound-effect words on starbursts, and the voice in a yellow narration box at the top. Pages change with a page turn.

**Engine and kit.** canvas2d + `kits/formatos/hq/hq_kit.js` (`window.HQ`). Read the header of `scenes/hq_kit.js` in the project: it lists every primitive (pages, grids, panels, grounds, cast, balloons, sound effects, camera, page turn). Draw everything in `back()` (screen space); captions come from `HQ.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`.

**Rules.**
- One page per beat (2-4 s), 1-4 panels per page. Panels enter on their words, one at a time, and the earlier ones stay: the page builds up. Change page with `HQ.turn` (freeze the old page with a function that draws it at the cut).
- The kit's cast (`HQ.cast`) are original generic people. Never draw an existing hero, mascot or recognisable real person; a real historical figure is drawn as a generic cartoon (a lab coat, glasses), never as a likeness.
- Sound effects are original words that fit the story and the reel's language (FUI!, ECA!, PLIM!), one per beat at most, on the stressed word. Balloons hold 1-4 words; the narration box carries the voice.
- Each reel draws its own props for its story (a petri dish, a suitcase...) in the same style: ink outline 6-8 px, flat colour, dots for shade.
- No weapons, no gore: impacts are bursts and stars.
- Key content above y 1400 and inside x 60..1020; the bottom panel can bleed under the Instagram UI with scenery only. Faces and balloons stay above 1400.

**Example.** `kits/formatos/hq/ejemplo/` is a finished 20 s test reel (timeline.js, script.txt and its two scene files: its own props and four pages). Read it before writing the first page of a new reel; copy its patterns, not its story.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
