# Format: Infográfico (flat infographic poster)

targets: mode=guidance motion=2.6 big=0.4 flat_level=1.0 flat_max=0.5 lines_s=4 helpers_s=1.5

These numbers come from one test reel (daily water footprint, 23 s). The tools report them and never fail on them: judge the frames.

**When to use.** Everyday figures and comparisons, "how much / how many", the steps of a process, habits, consumption, health and environment facts: anything a printed explainer poster would show with icons and numbers. Pick `numeros` instead for one dramatic number on a dark screen; this format is many small facts that add up to a poster.

**Look.** One LONG poster on warm off-white paper with a faint 6-column grid. Flat blocks in five inks (navy text, coral, teal, mustard, sky, plus light tints), radius 18, a flat offset shadow, no outlines, no gradients. Geometric flat icons, thick rounded arrows, pictogram rows (isotype), donuts, bars, big counting numbers in Figtree 900. Each section has a coral step badge and a big title. Captions sit on a paper header band at the top: navy Figtree 900, left aligned, the key word on a coral block in white, a numbered coral dot above.

**Engine and kit.** canvas2d + `kits/formatos/infografia-flat/info_kit.js` (`window.IF`). Read the header of `scenes/info_kit.js`. Captions come from `IF.captions(K, t)` in each scene's `top()` (`reel.json` has `"captions": false`); `PHRASES` in timeline.js sets the emphasis and digit swaps (`{swap: {idx: '2.400', idx2: ''}}` for spelled-out numbers).

**How a reel is built.**
- Write ONE `poster(T, K, t)` function in `scenes/poster.js` that draws the whole poster: `IF.sheet(K, 300, end, { title, issue, foot })`, then one block per section at its own y (sections ~1100 px apart: `Y1 = 500, Y2 = 1660, ...`). Every element enters on its own word (`IF.inP(t, wi(n))` for a spring entrance, `IF.prog` for counts and wipes), so drawing the whole poster in every scene is free.
- Register every scene with the same `draw: poster` and `cam: t => ({ y: IF.scroll(t, STOPS) })`, `STOPS = [[0, 470], [CUT_B, Y2 + 110], ...]`. The cut between scenes is the camera scrolling down the poster (0.6 s): the earlier sections stay above, that is the format's transition. Cue a soft `whoosh` on each scroll.
- Layout with `IF.G(col, span)` (6 columns, margins 90): a hero block of 3-4 columns next to 1-2 narrow blocks; a full-width row of pictograms, bars or a big total under them.
- Each stressed word adds one block or changes one: a tile slides or pops in (`IF.tile(..., { from })`), its icon pops, a number counts (`IF.bigNum`), pictograms fill (`IF.isotype` with `n * progress`), a bar grows (`IF.bars` with `p` as a function per bar), an arrow draws (`IF.arrow`), a donut sweeps (`IF.donut`), a chip lands (`IF.chip`). Live bits: a clock that spins, an icon that bobs or tilts.
- Close with a total: a full-width navy block with the big number in mustard.

**Rules.**
- Flat and clean: no outlines, no gradients, no photos, no 3D. Five inks only; coral is the emphasis, navy the text.
- Numbers must be real and rounded honestly; add a footer line (`foot`) when they are estimates. Never show invented sources.
- Icons are generic (the 22 in the kit, or your own flat shapes in the same style): no brand marks.
- Text on the poster ≥ 30 px (labels), titles 60-70 px, big numbers 120-230 px. Keep content inside x 90..990.
- A section fills scene y ≈ Y+40 → Y+1000; anything below Y+1100 sits under the Instagram caption.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
