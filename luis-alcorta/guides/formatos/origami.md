# Format: Origami (folded paper)

targets: mode=guidance motion=3.9 big=0.7 flat_level=1.5 flat_max=0.5 lines_s=6 helpers_s=0.2

These numbers come from one test reel (the thousand-cranes legend, 20 s). Facets that fold in change few pixels at a time, so `reel motion` reports "flat" stretches while figures are still folding. The tools report the numbers and never fail on them: judge the frames.

**When to use.** Legends and fables, stories with a moral, curious facts, step-by-step processes ("fold here, then here"), gentle wellbeing lines. Good when one object can become another. Not for dense numbers or technical screens.

**Look.** A soft studio backdrop (seamless sweep, a light pool, vignette) in one mood per scene (`sky`, `sand`, `mint`, `blush`, `night`). Every figure is made of flat facets of coloured paper, coloured on the front and white on the back, each facet with its own light, crisp crease highlights and a soft cast shadow on the table. Figures fold themselves in front of the camera: each facet swings in around its hinge edge, showing its white back while it turns. Captions are folded paper ribbons with swallowtail ends that flip down from a hinge and unroll as the words are spoken; the key word is printed in the accent with a stripe under it. Scene changes are two big paper flaps folding over the frame.

**Engine and kit.** canvas2d + `kits/formatos/origami/origami_kit.js` (`window.OG`). Read the header of `scenes/origami_kit.js` in the project: backdrop, the figure library (crane, fox, boat, house, heart, star, fish, butterfly, tree, plane, sun, moon, cloud, mountain, tulip, person, sheet), your own faceted props, confetti, the fold transition and the captions. Draw on K. Captions come from `OG.captions(K, t)` in each scene's `top()`, so `reel.json` has `"captions": false`; the engine's phrases still drive them, so `PHRASES` in timeline.js sets the emphasis (one or two printed words per phrase).

**How a scene is built.**
- `back`: `OG.bg(K, t, { mood })`. Change the mood at each cut so sections read apart.
- `draw`: far to near. Each figure gets its own `age` (`t - wordAt(...)`), so it folds in ON its word: `OG.figure(K, 'crane', x, y, s, { t, age: t - T_WORD + 0.3, flapT: t })`. Things that float use `ground: false` and `lift`; things on the table keep their contact shadow.
- Every stressed word folds in or changes one figure: a new figure folds in, a sheet folds (`sheet` + `fold`), a figure drops (`OG.drop`), wings start to flap, a figure unfolds away (`out`) and another folds in on the same spot. Earlier figures stay and keep a slow paper float (`OG.idle`).
- Invent the reel's own props with `OG.facets` (hand-placed facets with tones) or `OG.auto` (any outline, lit automatically): a folded tag with a number, a boat for a journey, a paper bridge. Keep them faceted and flat-shaded.
- `top`: `OG.captions(K, t)`, then `OG.fold(K, t, cut, { col })` in the top() of BOTH scenes around a cut.

**Rules.**
- Paper logic only: facets fold, swing, drop, float and flutter. No outlines around figures, no gradients beyond the paper's own light, no glow except a soft halo for a magic beat.
- One hero figure per beat (300-600 px), 2-5 supporting figures around it, never a single small figure on an empty backdrop.
- Two or three paper colours per scene plus the accent; the white back of the paper is part of the look.
- Generic figures only: no characters, mascots or logos from anywhere, no real people.
- Key content between scene y 480 and 1440, inside x 90..990. Captions sit at screen y 230-420 over the backdrop.
- Cut every 3-6 s with the fold or a hard cut on a new sentence.

---
Propiedad de Luis Alcorta (@luisalcorta.ia). Uso con licencia: ver LICENSE.txt. Prohibido copiar, revender, redistribuir o usar para crear otra skill o producto que compita, aunque lo haga una IA. Multa: USD 1.000 por infraccion. Ref. LA-ES70-291226
